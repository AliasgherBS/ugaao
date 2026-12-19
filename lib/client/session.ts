/* Ugaao — the timer. PLAN.md §9.2.

   The rule: state holds `startedAt`, `pausedAccumulatedMs` and `phaseIndex`.
   Remaining time is always computed as a function of `Date.now()`. The interval in
   the UI exists only to trigger a re-render; it never advances the clock. A tick
   that fires late, or not at all, changes nothing about correctness.

   Nothing in this file touches a browser API. It takes `now` as an argument so the
   tests can drive it to any point in time. */

import type { Phase, SpeciesId, Technique } from '../types.ts';
import { clamp01 } from '../species.ts';

export type SessionStatus = 'running' | 'paused' | 'done';
export type PauseReason = 'user' | 'away';
export type EndReason = 'complete' | 'stopped' | 'abandoned';

export type Session = {
  techniqueId: string;
  techniqueName: string;
  species: SpeciesId;
  /** the fully expanded schedule: repeats unrolled, long break appended */
  phases: Phase[];
  /** epoch ms at which phase 0 began */
  startedAt: number;
  /** total ms spent paused and already closed out */
  pausedAccumulatedMs: number;
  /** epoch ms at which the current pause began, or null */
  pausedAt: number | null;
  pausedBy: PauseReason | null;
  /** last resolved phase, kept so the UI can notice a transition */
  phaseIndex: number;
  status: SessionStatus;
  endedAt: number | null;
  endReason: EndReason | null;
  /** >1 compresses the schedule. 1 for a real session; W20 preview uses more. */
  speed: number;
  /** a preview is never added to the garden */
  preview: boolean;
};

export type Resolved = {
  phaseIndex: number;
  phase: Phase | null;
  phaseElapsedMs: number;
  phaseRemainingMs: number;
  phaseTotalMs: number;
  /** effective session time, excluding every paused stretch */
  elapsedMs: number;
  totalMs: number;
  /** effective time spent inside work phases only */
  workElapsedMs: number;
  totalWorkMs: number;
  /** 0..1, linear. The easing for the drawing happens in lib/species.ts */
  progress: number;
  finished: boolean;
};

export const MS_PER_MIN = 60_000;

/* ---------- the schedule ---------- */

/**
 * Unrolls a technique into a flat list of phases. The trailing break of the last
 * cycle becomes the long break where the technique has one, so Pomodoro is
 * 25/5 ×4 with the fourth break lengthened, not 25/5 ×4 plus a spare break.
 */
export function expandSchedule(t: Pick<Technique, 'phases' | 'repeats' | 'longBreak'>): Phase[] {
  const out: Phase[] = [];
  const repeats = Math.max(1, Math.round(t.repeats || 1));
  for (let i = 0; i < repeats; i++) {
    for (const p of t.phases) out.push({ ...p });
  }
  if (t.longBreak && t.longBreak > 0 && out.length > 0) {
    const last = out[out.length - 1];
    const long: Phase = { kind: 'break', minutes: t.longBreak, label: 'long break' };
    if (last.kind === 'break') out[out.length - 1] = long;
    else out.push(long);
  }
  return out;
}

export function scheduleMs(phases: Phase[]): number {
  return phases.reduce((sum, p) => sum + p.minutes * MS_PER_MIN, 0);
}

export function workMs(phases: Phase[]): number {
  return phases.reduce((sum, p) => (p.kind === 'work' ? sum + p.minutes * MS_PER_MIN : sum), 0);
}

/* ---------- starting, pausing, stopping ---------- */

export function startSession(opts: {
  technique: Technique;
  species: SpeciesId;
  now: number;
  speed?: number;
  preview?: boolean;
}): Session {
  const phases = expandSchedule(opts.technique);
  return {
    techniqueId: opts.technique.id,
    techniqueName: opts.technique.name,
    species: opts.species,
    phases: phases.length > 0 ? phases : [{ kind: 'work', minutes: 25, label: 'focus' }],
    startedAt: opts.now,
    pausedAccumulatedMs: 0,
    pausedAt: null,
    pausedBy: null,
    phaseIndex: 0,
    status: 'running',
    endedAt: null,
    endReason: null,
    speed: opts.speed && opts.speed > 0 ? opts.speed : 1,
    preview: opts.preview === true,
  };
}

export function pauseSession(s: Session, now: number, reason: PauseReason = 'user'): Session {
  if (s.status !== 'running') return s;
  return { ...s, status: 'paused', pausedAt: now, pausedBy: reason };
}

export function resumeSession(s: Session, now: number): Session {
  if (s.status !== 'paused' || s.pausedAt === null) return s;
  const paused = Math.max(0, now - s.pausedAt);
  return {
    ...s,
    status: 'running',
    pausedAccumulatedMs: s.pausedAccumulatedMs + paused,
    pausedAt: null,
    pausedBy: null,
  };
}

export function endSession(s: Session, now: number, reason: EndReason): Session {
  if (s.status === 'done') return s;
  const closed = s.status === 'paused' ? resumeSession(s, now) : s;
  return { ...closed, status: 'done', endedAt: now, endReason: reason };
}

/** Records the resolved phase so a caller can tell a transition happened. */
export function withPhaseIndex(s: Session, phaseIndex: number): Session {
  return s.phaseIndex === phaseIndex ? s : { ...s, phaseIndex };
}

/* ---------- resolution, always from `now` ---------- */

/** Session time that has actually run, with every paused stretch removed. */
export function effectiveElapsedMs(s: Session, now: number): number {
  const end = s.status === 'done' && s.endedAt !== null ? s.endedAt : now;
  const openPause = s.pausedAt !== null ? Math.max(0, end - s.pausedAt) : 0;
  const raw = end - s.startedAt - s.pausedAccumulatedMs - openPause;
  return Math.max(0, raw) * s.speed;
}

/**
 * Where the session is right now. Phase transitions are computed, never scheduled:
 * returning to a throttled tab after six minutes resolves straight to the correct
 * phase on the next render.
 */
export function resolve(s: Session, now: number): Resolved {
  const total = scheduleMs(s.phases);
  const totalWork = workMs(s.phases);
  const elapsed = Math.min(effectiveElapsedMs(s, now), total);
  const finished = effectiveElapsedMs(s, now) >= total;

  let acc = 0;
  let index = s.phases.length - 1;
  for (let i = 0; i < s.phases.length; i++) {
    const dur = s.phases[i].minutes * MS_PER_MIN;
    if (elapsed < acc + dur || i === s.phases.length - 1) {
      index = i;
      break;
    }
    acc += dur;
  }
  if (finished) {
    acc = total - s.phases[s.phases.length - 1].minutes * MS_PER_MIN;
    index = s.phases.length - 1;
  }

  const phase = s.phases[index] ?? null;
  const phaseTotalMs = phase ? phase.minutes * MS_PER_MIN : 0;
  const phaseElapsedMs = Math.min(Math.max(0, elapsed - acc), phaseTotalMs);

  let work = 0;
  for (let i = 0; i < index; i++) {
    if (s.phases[i].kind === 'work') work += s.phases[i].minutes * MS_PER_MIN;
  }
  if (phase && phase.kind === 'work') work += phaseElapsedMs;

  return {
    phaseIndex: index,
    phase,
    phaseElapsedMs,
    phaseRemainingMs: Math.max(0, phaseTotalMs - phaseElapsedMs),
    phaseTotalMs,
    elapsedMs: elapsed,
    totalMs: total,
    workElapsedMs: work,
    totalWorkMs: totalWork,
    progress: totalWork > 0 ? clamp01(work / totalWork) : clamp01(elapsed / (total || 1)),
    finished,
  };
}

/**
 * §9.3, last row: a user who is away for the remainder of the current phase has
 * ended the session. Called when they come back, with the moment they left.
 */
export function awayOutlastedPhase(s: Session, leftAt: number, now: number): boolean {
  if (s.pausedAt === null) return false;
  const atLeaving = resolve({ ...s, status: 'running', pausedAt: null }, leftAt);
  const awayMs = Math.max(0, now - s.pausedAt);
  return awayMs >= atLeaving.phaseRemainingMs;
}

/** Whole focused minutes actually worked. Breaks never count. */
export function focusedMinutes(s: Session, now: number): number {
  return Math.round(resolve(s, now).workElapsedMs / MS_PER_MIN);
}

/* ---------- display ---------- */

/** mm:ss, or h:mm:ss past an hour. Always two digits on the seconds. */
export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return (h > 0 ? `${h}:` : '') + `${mm}:${String(sec).padStart(2, '0')}`;
}

export function phaseLabel(phase: Phase | null): string {
  if (!phase) return '';
  return phase.label || (phase.kind === 'work' ? 'focus' : 'break');
}
