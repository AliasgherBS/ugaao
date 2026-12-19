'use client';

/* Ugaao — what you can do while a session runs. Low contrast, 44 px targets.
   During a session the interface is the plant, the time, and a way to stop. */

import { Pause, Play, Sound, SoundOff, Stop } from './icons.tsx';
import type { Ambience } from '../lib/types.ts';

export type SessionControlsProps = {
  paused: boolean;
  ambience: Ambience;
  onPauseToggle: () => void;
  onStop: () => void;
  onAmbienceToggle: () => void;
  stopLabel?: string;
};

export default function SessionControls({
  paused,
  ambience,
  onPauseToggle,
  onStop,
  onAmbienceToggle,
  stopLabel = 'Stop',
}: SessionControlsProps) {
  const quiet = ambience === 'quiet';
  return (
    <div className="session-controls">
      <button
        type="button"
        className="btn btn-quiet"
        onClick={onAmbienceToggle}
        aria-label={quiet ? 'Sound is off. Turn it on.' : `Sound: ${ambience}. Turn it off.`}
      >
        {quiet ? <SoundOff size={20} /> : <Sound size={20} />}
        <span className="controls-label">{quiet ? 'quiet' : ambience}</span>
      </button>
      <button
        type="button"
        className="btn btn-quiet"
        onClick={onPauseToggle}
        aria-label={paused ? 'Resume' : 'Pause'}
      >
        {paused ? <Play size={20} /> : <Pause size={20} />}
        <span className="controls-label">{paused ? 'Resume' : 'Pause'}</span>
      </button>
      <button type="button" className="btn btn-quiet" onClick={onStop} aria-label={stopLabel}>
        <Stop size={20} />
        <span className="controls-label">{stopLabel}</span>
      </button>
    </div>
  );
}
