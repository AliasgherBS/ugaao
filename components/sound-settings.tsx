'use client';

/* Ugaao — three presets and one slider. §8.7.
   Quiet is one tap, not a slider dragged to zero. */

import type { Ambience } from '../lib/types.ts';

const PRESETS: { id: Ambience; label: string }[] = [
  { id: 'forest', label: 'Forest' },
  { id: 'rain', label: 'Rain' },
  { id: 'quiet', label: 'Quiet' },
];

export type SoundSettingsProps = {
  ambience: Ambience;
  volume: number;
  onAmbience: (a: Ambience) => void;
  onVolume: (v: number) => void;
};

export default function SoundSettings({
  ambience,
  volume,
  onAmbience,
  onVolume,
}: SoundSettingsProps) {
  return (
    <div className="sound-row">
      <div className="segmented" role="radiogroup" aria-label="Ambience">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={p.id === ambience}
            className={p.id === ambience ? 'seg is-on' : 'seg'}
            onClick={() => onAmbience(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <label className="volume">
        <span className="visually-hidden">Volume</span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={Math.round(volume * 100)}
          onChange={(e) => onVolume(Number(e.target.value) / 100)}
          disabled={ambience === 'quiet'}
          aria-label="Volume"
        />
      </label>
    </div>
  );
}
