'use client';

/* Ugaao — build your own. W13.
   Work minutes, break minutes, cycles, long break. Saved locally with everything
   else, and it runs exactly like a built-in one. */

import { useState } from 'react';
import { newId } from '../lib/ids.ts';
import { removeCustomTechnique, saveCustomTechnique } from '../lib/client/store.ts';
import { scheduleSummary } from '../lib/techniques.ts';
import type { Technique } from '../lib/types.ts';

export type CustomTechniqueProps = {
  custom: Technique[];
  onSaved: (t: Technique) => void;
  onClose: () => void;
};

function build(name: string, work: number, brk: number, cycles: number, long: number): Technique {
  const phases: Technique['phases'] = [{ kind: 'work', minutes: work, label: 'focus' }];
  if (brk > 0) phases.push({ kind: 'break', minutes: brk, label: 'break' });
  return {
    id: 'custom-' + newId().slice(0, 8),
    name: name.trim() || 'Yours',
    origin: 'Yours. You made this one.',
    summary: `${work} on${brk > 0 ? `, ${brk} off` : ''}${cycles > 1 ? `, ${cycles} times` : ''}.`,
    body: '',
    caveat: null,
    phases,
    repeats: cycles,
    longBreak: long > 0 ? long : null,
    isPlanning: false,
  };
}

function clampInt(value: string, min: number, max: number, fallback: number): number {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export default function CustomTechnique({ custom, onSaved, onClose }: CustomTechniqueProps) {
  const [name, setName] = useState('');
  const [work, setWork] = useState(30);
  const [brk, setBrk] = useState(6);
  const [cycles, setCycles] = useState(2);
  const [long, setLong] = useState(15);

  const preview = build(name, work, brk, cycles, long);

  return (
    <div className="card builder">
      <div className="recommender-head">
        <h3>Build your own</h3>
        <button type="button" className="link-btn" onClick={onClose}>
          Close
        </button>
      </div>

      <label className="field">
        <span className="faint">Call it</span>
        <input
          type="text"
          value={name}
          maxLength={32}
          placeholder="Yours"
          onChange={(e) => setName(e.target.value)}
        />
      </label>

      <div className="field-row">
        <label className="field">
          <span className="faint">Work</span>
          <input
            type="number"
            min={1}
            max={180}
            value={work}
            onChange={(e) => setWork(clampInt(e.target.value, 1, 180, 30))}
          />
        </label>
        <label className="field">
          <span className="faint">Break</span>
          <input
            type="number"
            min={0}
            max={60}
            value={brk}
            onChange={(e) => setBrk(clampInt(e.target.value, 0, 60, 5))}
          />
        </label>
        <label className="field">
          <span className="faint">Cycles</span>
          <input
            type="number"
            min={1}
            max={8}
            value={cycles}
            onChange={(e) => setCycles(clampInt(e.target.value, 1, 8, 1))}
          />
        </label>
        <label className="field">
          <span className="faint">Long break</span>
          <input
            type="number"
            min={0}
            max={60}
            value={long}
            onChange={(e) => setLong(clampInt(e.target.value, 0, 60, 0))}
          />
        </label>
      </div>

      <p className="faint">{scheduleSummary(preview)}</p>

      <button
        type="button"
        className="btn"
        onClick={() => {
          const t = build(name, work, brk, cycles, long);
          saveCustomTechnique(t);
          onSaved(t);
        }}
      >
        Save and use it
      </button>

      {custom.length > 0 && (
        <div className="builder-saved">
          <p className="faint">Yours so far</p>
          <ul>
            {custom.map((t) => (
              <li key={t.id}>
                <span>{t.name}</span>
                <span className="faint">{scheduleSummary(t)}</span>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => removeCustomTechnique(t.id)}
                  aria-label={`Delete ${t.name}`}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
