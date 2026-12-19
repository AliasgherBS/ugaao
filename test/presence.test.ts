/* W5 — presence. Both signals, the 20-second grace, every transition in §9.3. */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  GRACE_MS,
  initialPresence,
  stepPresence,
  awayForMs,
  type PresenceEffect,
  type PresenceMachine,
  type PresenceSignal,
} from '../lib/client/presence.ts';

const T0 = 1_700_000_000_000;

/** Feeds a list of signals through the machine and collects what happened. */
function run(signals: PresenceSignal[], start: PresenceMachine = initialPresence()) {
  let m = start;
  const effects: PresenceEffect[] = [];
  for (const s of signals) {
    const out = stepPresence(m, s, GRACE_MS);
    m = out.machine;
    effects.push(...out.effects);
  }
  return { machine: m, effects };
}

const hide = (at: number): PresenceSignal => ({ type: 'visibility', visible: false, at });
const show = (at: number): PresenceSignal => ({ type: 'visibility', visible: true, at });
const blur = (at: number): PresenceSignal => ({ type: 'focus', focused: false, at });
const focus = (at: number): PresenceSignal => ({ type: 'focus', focused: true, at });
const tick = (at: number): PresenceSignal => ({ type: 'tick', at });

describe('the grace period is silent in both directions', () => {
  test('switching tabs for ten seconds does nothing at all', () => {
    const { machine, effects } = run([hide(T0), tick(T0 + 5_000), show(T0 + 10_000)]);
    assert.deepEqual(effects, [], 'no pause, no resume, no message');
    assert.equal(machine.state, 'present');
    assert.equal(machine.leftAt, null);
  });

  test('leaving puts the machine in grace without announcing anything', () => {
    const { machine, effects } = run([hide(T0)]);
    assert.equal(machine.state, 'grace');
    assert.equal(machine.leftAt, T0);
    assert.deepEqual(effects, []);
  });

  test('returning at nineteen seconds is still nothing', () => {
    const { effects } = run([hide(T0), tick(T0 + 19_000), show(T0 + 19_500)]);
    assert.deepEqual(effects, []);
  });
});

describe('past the grace period', () => {
  test('thirty seconds away pauses, and the pause is stamped at twenty', () => {
    const { machine, effects } = run([hide(T0), tick(T0 + 21_000)]);
    assert.equal(machine.state, 'away');
    assert.equal(effects.length, 1);
    assert.equal(effects[0].type, 'pause');
    assert.equal(effects[0].at, T0 + GRACE_MS, 'not the moment the tick noticed');
  });

  test('returning after a pause resumes, and nothing is said either way', () => {
    const { machine, effects } = run([hide(T0), tick(T0 + 25_000), show(T0 + 40_000)]);
    assert.deepEqual(
      effects.map((e) => [e.type, e.at]),
      [
        ['pause', T0 + GRACE_MS],
        ['resume', T0 + 40_000],
      ],
    );
    assert.equal(machine.state, 'present');
  });

  test('a throttled tab that never ticks still pauses at the right moment', () => {
    // Background tabs can go a whole minute without a timer callback. The pause is
    // reconstructed on return, from when the user actually left.
    const { effects } = run([hide(T0), show(T0 + 300_000)]);
    assert.deepEqual(
      effects.map((e) => [e.type, e.at]),
      [
        ['pause', T0 + GRACE_MS],
        ['resume', T0 + 300_000],
      ],
      'the four minutes forty seconds past the grace are the only time lost',
    );
  });

  test('a pause is only ever emitted once', () => {
    const { effects } = run([
      hide(T0),
      tick(T0 + 21_000),
      tick(T0 + 22_000),
      tick(T0 + 60_000),
      tick(T0 + 120_000),
    ]);
    assert.equal(effects.filter((e) => e.type === 'pause').length, 1);
  });
});

describe('both signals, because neither alone is enough', () => {
  test('switching to another app with the browser still visible is caught', () => {
    // visibilitychange does not fire here. Only the window blur does.
    const { machine, effects } = run([blur(T0), tick(T0 + 30_000)]);
    assert.equal(machine.visible, true, 'the tab never became hidden');
    assert.equal(machine.state, 'away');
    assert.equal(effects[0].type, 'pause');
  });

  test('clicking back into the window resumes', () => {
    const { machine, effects } = run([blur(T0), tick(T0 + 30_000), focus(T0 + 45_000)]);
    assert.equal(machine.state, 'present');
    assert.equal(effects[1].type, 'resume');
  });

  test('a brief blur — a bookmark bar, an OS notification — is absorbed', () => {
    const { effects } = run([blur(T0), focus(T0 + 1_200)]);
    assert.deepEqual(effects, []);
  });

  test('presence needs both: hidden and focused is still away', () => {
    const { machine } = run([hide(T0), tick(T0 + 30_000), focus(T0 + 31_000)]);
    assert.equal(machine.state, 'away', 'the tab is still hidden');
  });

  test('both signals arriving together do not leave twice', () => {
    const { machine, effects } = run([blur(T0), hide(T0 + 50), tick(T0 + 30_000)]);
    assert.equal(machine.leftAt, T0, 'the first signal is the moment they left');
    assert.equal(effects.filter((e) => e.type === 'pause').length, 1);
  });

  test('both signals returning together do not resume twice', () => {
    const { effects } = run([
      blur(T0),
      hide(T0 + 10),
      tick(T0 + 30_000),
      show(T0 + 50_000),
      focus(T0 + 50_010),
    ]);
    assert.equal(effects.filter((e) => e.type === 'resume').length, 1);
  });
});

describe('what the UI needs', () => {
  test('awayForMs is zero while present', () => {
    assert.equal(awayForMs(initialPresence(), T0), 0);
  });

  test('awayForMs counts from the moment they left, through the grace', () => {
    const { machine } = run([hide(T0)]);
    assert.equal(awayForMs(machine, T0 + 8_000), 8_000);
  });

  test('a machine that starts hidden begins in grace, not present', () => {
    const m = initialPresence(false, true);
    assert.equal(m.state, 'grace');
  });

  test('leaving and returning repeatedly stays consistent', () => {
    let m = initialPresence();
    for (let i = 0; i < 5; i++) {
      const away = stepPresence(m, hide(T0 + i * 100_000), GRACE_MS);
      const back = stepPresence(away.machine, show(T0 + i * 100_000 + 30_000), GRACE_MS);
      m = back.machine;
      assert.equal(away.effects.length, 0, 'leaving says nothing');
      assert.deepEqual(
        back.effects.map((e) => e.type),
        ['pause', 'resume'],
      );
    }
    assert.equal(m.state, 'present');
  });
});
