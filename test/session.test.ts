/* W4 — the timer. Timing under simulated throttling, long gaps, multi-phase
   resolution, pause arithmetic. PLAN.md §9.2, §14.1. */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  MS_PER_MIN,
  expandSchedule,
  scheduleMs,
  workMs,
  startSession,
  pauseSession,
  resumeSession,
  endSession,
  effectiveElapsedMs,
  resolve,
  awayOutlastedPhase,
  focusedMinutes,
  formatRemaining,
} from '../lib/client/session.ts';
import type { Technique } from '../lib/types.ts';

const T0 = 1_700_000_000_000;
const min = (n: number) => n * MS_PER_MIN;

function technique(over: Partial<Technique> = {}): Technique {
  return {
    id: 'test',
    name: 'Test',
    origin: 'Test',
    summary: '',
    body: '',
    caveat: null,
    phases: [{ kind: 'work', minutes: 25, label: 'focus' }],
    repeats: 1,
    longBreak: null,
    isPlanning: false,
    ...over,
  };
}

const pomodoro = technique({
  id: 'pomodoro',
  phases: [
    { kind: 'work', minutes: 25, label: 'focus' },
    { kind: 'break', minutes: 5, label: 'break' },
  ],
  repeats: 4,
  longBreak: 15,
});

function start(t: Technique = technique(), now = T0, speed = 1) {
  return startSession({ technique: t, species: 'tulsi', now, speed });
}

describe('the schedule', () => {
  test('a single block expands to itself', () => {
    const phases = expandSchedule(technique());
    assert.equal(phases.length, 1);
    assert.equal(scheduleMs(phases), min(25));
  });

  test('pomodoro unrolls to four work phases with the last break lengthened', () => {
    const phases = expandSchedule(pomodoro);
    assert.deepEqual(
      phases.map((p) => `${p.kind}:${p.minutes}`),
      ['work:25', 'break:5', 'work:25', 'break:5', 'work:25', 'break:5', 'work:25', 'break:15'],
      'not 25/5 four times plus a spare break',
    );
    assert.equal(workMs(phases), min(100));
    assert.equal(scheduleMs(phases), min(130));
  });

  test('a long break is appended when the cycle does not end in one', () => {
    const phases = expandSchedule(
      technique({ phases: [{ kind: 'work', minutes: 50, label: 'focus' }], repeats: 2, longBreak: 20 }),
    );
    assert.deepEqual(
      phases.map((p) => `${p.kind}:${p.minutes}`),
      ['work:50', 'work:50', 'break:20'],
    );
  });
});

describe('resolution is a function of now, never of ticks', () => {
  test('remaining time at the start is the whole block', () => {
    const s = start();
    const r = resolve(s, T0);
    assert.equal(r.phaseRemainingMs, min(25));
    assert.equal(r.finished, false);
    assert.equal(r.progress, 0);
  });

  test('ten minutes in, fifteen remain', () => {
    const r = resolve(start(), T0 + min(10));
    assert.equal(r.phaseRemainingMs, min(15));
    assert.equal(r.workElapsedMs, min(10));
    assert.ok(Math.abs(r.progress - 0.4) < 1e-9);
  });

  test('a six-minute gap with no ticks resolves to the correct phase', () => {
    // Nothing is called between these two points: the tab was throttled.
    const s = start(pomodoro);
    const r = resolve(s, T0 + min(32));
    assert.equal(r.phaseIndex, 2, 'the second work phase');
    assert.equal(r.phase?.kind, 'work');
    assert.equal(r.phaseElapsedMs, min(2));
    assert.equal(r.phaseRemainingMs, min(23));
    assert.equal(r.workElapsedMs, min(27));
  });

  test('a gap that skips several phases still lands correctly', () => {
    const r = resolve(start(pomodoro), T0 + min(94));
    // 25+5+25+5+25+5 = 90 → phase 6 (the fourth work block), 4 minutes in
    assert.equal(r.phaseIndex, 6);
    assert.equal(r.phase?.kind, 'work');
    assert.equal(r.phaseElapsedMs, min(4));
  });

  test('irregular ticks never drift, because nothing accumulates', () => {
    const s = start();
    const ticks = [0, 1, 999, 60_000, 61_000, 300_000, 900_123, 1_499_999];
    for (const offset of ticks) {
      const r = resolve(s, T0 + offset);
      assert.equal(
        r.phaseRemainingMs,
        min(25) - offset,
        `remaining is exactly derived at +${offset}ms`,
      );
    }
  });

  test('a 25-minute session finishes within a second of accurate', () => {
    const s = start();
    assert.equal(resolve(s, T0 + min(25) - 1000).finished, false);
    assert.equal(resolve(s, T0 + min(25)).finished, true);
    assert.equal(resolve(s, T0 + min(25) + 500).finished, true);
    assert.equal(resolve(s, T0 + min(25) + 500).phaseRemainingMs, 0);
  });

  test('time past the end does not overrun the schedule', () => {
    const r = resolve(start(pomodoro), T0 + min(600));
    assert.equal(r.elapsedMs, min(130));
    assert.equal(r.workElapsedMs, min(100));
    assert.equal(r.progress, 1);
    assert.equal(r.phaseIndex, 7, 'parked on the long break, not past the array');
  });

  test('progress counts work time only, so it holds still through a break', () => {
    const s = start(pomodoro);
    const atEndOfWork = resolve(s, T0 + min(25));
    const midBreak = resolve(s, T0 + min(27));
    const endOfBreak = resolve(s, T0 + min(30));
    assert.equal(atEndOfWork.workElapsedMs, min(25));
    assert.equal(midBreak.workElapsedMs, min(25));
    assert.equal(endOfBreak.workElapsedMs, min(25));
    assert.equal(midBreak.phase?.kind, 'break');
  });
});

describe('pause arithmetic', () => {
  test('a pause freezes the clock and the lost time is lost', () => {
    let s = start();
    s = pauseSession(s, T0 + min(5));
    // Ten minutes pass while paused.
    assert.equal(effectiveElapsedMs(s, T0 + min(15)), min(5), 'frozen at five minutes');
    assert.equal(resolve(s, T0 + min(15)).phaseRemainingMs, min(20));
    s = resumeSession(s, T0 + min(15));
    assert.equal(effectiveElapsedMs(s, T0 + min(20)), min(10));
    // The session now ends ten minutes later in wall-clock terms than it would have.
    assert.equal(resolve(s, T0 + min(35)).finished, true);
    assert.equal(resolve(s, T0 + min(34)).finished, false);
  });

  test('two pauses accumulate', () => {
    let s = start();
    s = resumeSession(pauseSession(s, T0 + min(2)), T0 + min(4));
    s = resumeSession(pauseSession(s, T0 + min(6)), T0 + min(9));
    assert.equal(s.pausedAccumulatedMs, min(5));
    assert.equal(effectiveElapsedMs(s, T0 + min(10)), min(5));
  });

  test('pausing an already paused session changes nothing', () => {
    const s = pauseSession(start(), T0 + min(1));
    assert.equal(pauseSession(s, T0 + min(3)), s);
  });

  test('resuming a running session changes nothing', () => {
    const s = start();
    assert.equal(resumeSession(s, T0 + min(1)), s);
  });

  test('ending while paused does not retroactively count the pause', () => {
    let s = pauseSession(start(), T0 + min(8));
    s = endSession(s, T0 + min(40), 'stopped');
    assert.equal(focusedMinutes(s, T0 + min(99)), 8);
  });

  test('a finished session freezes at its end time', () => {
    const s = endSession(start(), T0 + min(12), 'stopped');
    assert.equal(effectiveElapsedMs(s, T0 + min(900)), min(12));
  });
});

describe('away for the remainder of the phase', () => {
  test('a short absence does not outlast the phase', () => {
    const left = T0 + min(5);
    const s = pauseSession(start(), left, 'away');
    assert.equal(awayOutlastedPhase(s, left, left + min(3)), false);
  });

  test('an absence longer than the rest of the phase ends the session', () => {
    const left = T0 + min(5);
    const s = pauseSession(start(), left, 'away');
    assert.equal(awayOutlastedPhase(s, left, left + min(21)), true);
  });

  test('the plant still records the minutes that were actually worked', () => {
    const left = T0 + min(9);
    let s = pauseSession(start(), left, 'away');
    s = endSession(s, left + min(40), 'abandoned');
    assert.equal(focusedMinutes(s, left + min(40)), 9);
    assert.ok(resolve(s, left + min(40)).progress > 0, 'a half-grown plant, not a dead one');
  });
});

describe('compressed time (W20 preview)', () => {
  test('speed multiplies elapsed time without touching the schedule', () => {
    const s = start(technique(), T0, min(25) / 30_000); // 25 minutes in 30 seconds
    assert.equal(resolve(s, T0 + 15_000).progress, 0.5);
    assert.equal(resolve(s, T0 + 30_000).finished, true);
  });

  test('a compressed pomodoro still passes through every phase', () => {
    const s = start(pomodoro, T0, min(130) / 30_000);
    assert.equal(resolve(s, T0 + 1_000).phase?.kind, 'work');
    assert.equal(resolve(s, T0 + 6_300).phase?.kind, 'break');
    assert.equal(resolve(s, T0 + 30_000).finished, true);
  });
});

describe('formatting', () => {
  test('counts down in mm:ss', () => {
    assert.equal(formatRemaining(min(25)), '25:00');
    assert.equal(formatRemaining(min(14) + 32_000), '14:32');
    assert.equal(formatRemaining(1), '0:01');
    assert.equal(formatRemaining(0), '0:00');
    assert.equal(formatRemaining(-50), '0:00');
  });

  test('grows an hours field only when it is needed', () => {
    assert.equal(formatRemaining(min(90)), '1:30:00');
    assert.equal(formatRemaining(min(59) + 59_000), '59:59');
  });

  test('a part second still shows as the second it is in', () => {
    assert.equal(formatRemaining(900), '0:01', 'never flashes 0:00 while time remains');
  });
});
