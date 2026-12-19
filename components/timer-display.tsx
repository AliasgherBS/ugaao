'use client';

/* Ugaao — the time. PLAN.md §8.3, §8.5, §8.10.
   Monospace, tabular, light weight at a large size: a heavy timer feels like a
   deadline. The arc is thin and shows the current phase, not the whole session.
   Only the phase label is announced, never the seconds. */

import { formatRemaining } from '../lib/client/session.ts';

const R = 86;
const ARC_LEN = Math.PI * R;

export type TimerDisplayProps = {
  remainingMs: number;
  phaseLabel: string;
  phaseProgress: number;
  paused?: boolean;
  away?: boolean;
  reducedMotion?: boolean;
};

export default function TimerDisplay({
  remainingMs,
  phaseLabel,
  phaseProgress,
  paused = false,
  away = false,
  reducedMotion = false,
}: TimerDisplayProps) {
  const p = reducedMotion ? Math.round(phaseProgress * 20) / 20 : phaseProgress;
  return (
    <div className="timer">
      <div className="timer-time" aria-hidden="true">
        {formatRemaining(remainingMs)}
      </div>
      <div className="timer-phase" aria-live="polite">
        {away ? 'paused — come back when you can.' : paused ? 'paused' : phaseLabel}
      </div>
      <svg className="timer-arc" viewBox="0 0 200 104" aria-hidden="true">
        <path
          d={`M14 98 A ${R} ${R} 0 0 1 186 98`}
          fill="none"
          stroke="var(--line)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d={`M14 98 A ${R} ${R} 0 0 1 186 98`}
          fill="none"
          stroke="var(--leaf)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={ARC_LEN}
          strokeDashoffset={ARC_LEN * (1 - Math.max(0, Math.min(1, p)))}
          style={{ transition: reducedMotion ? 'none' : 'stroke-dashoffset 900ms linear' }}
          opacity={away ? 0.4 : 1}
        />
      </svg>
    </div>
  );
}
