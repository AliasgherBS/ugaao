'use client';

/* Ugaao — your garden. Plants grouped by day, newest first. An unfinished session
   is drawn at the growth it actually reached and labelled by its minutes: a
   half-grown plant that honestly records nine minutes is a better object than a
   dead one. §9.3, §14 */

import { useEffect, useState } from 'react';
import Plant from './plant/index.tsx';
import StatsStrip from './stats-strip.tsx';
import { Download, Upload } from './icons.tsx';
import { byDay } from '../lib/stats.ts';
import { dayKey, dayLabel } from '../lib/ids.ts';
import { techniqueById } from '../lib/techniques.ts';
import type { Plant as PlantRecord, Stats, Technique } from '../lib/types.ts';

export type GardenProps = {
  garden: PlantRecord[];
  stats: Stats;
  custom: Technique[];
  onPick: (p: PlantRecord) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  importError: string | null;
};

export default function Garden({
  garden,
  stats,
  custom,
  onPick,
  onExport,
  onImport,
  importError,
}: GardenProps) {
  const days = byDay(garden);
  /* The prerender has no clock of its own; the day is decided in the browser. */
  const [today, setToday] = useState('');
  useEffect(() => setToday(dayKey()), []);
  const todayCount = days.find((d) => d.day === today)?.plants.length ?? 0;

  return (
    <section className="section" id="garden">
      <div className="section-head">
        <h2>Your garden</h2>
        <StatsStrip stats={stats} today={todayCount} />
      </div>

      {days.length === 0 ? (
        <p className="faint garden-empty">Nothing here yet. Grow one.</p>
      ) : (
        days.map(({ day, plants }) => (
          <div key={day} className="garden-day">
            <p className="faint garden-day-label">
              {dayLabel(day, today)} · {plants.length}
            </p>
            <div className="garden-grid">
              {plants.map((p) => {
                const t = techniqueById(p.techniqueId, custom);
                const name = t?.name ?? 'a timer';
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="garden-plant"
                    onClick={() => onPick(p)}
                    title={`${p.minutes} minutes · ${name}${p.completed ? '' : ' · stopped early'}`}
                  >
                    <Plant
                      species={p.species}
                      progress={0}
                      growth={p.growth}
                      breathing={false}
                      label={`${p.species}, ${p.minutes} minutes`}
                    />
                    <span className="garden-min faint">
                      {p.minutes}
                      <span className="garden-unit">m</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))
      )}

      <div className="garden-actions">
        <button type="button" className="btn btn-quiet" onClick={onExport}>
          <Download size={18} />
          Export garden
        </button>
        <label className="btn btn-quiet import-btn">
          <Upload size={18} />
          Import garden
          <input
            type="file"
            accept="application/json,.json"
            className="visually-hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImport(file);
              e.target.value = '';
            }}
          />
        </label>
      </div>
      {importError && <p className="faint notice">{importError}</p>}
      <p className="faint garden-note">
        The garden lives in this browser. Nothing leaves it, and there is no account to
        lose. Export it if you want a copy.
      </p>
    </section>
  );
}
