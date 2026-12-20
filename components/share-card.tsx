'use client';

/* Ugaao — a card you might actually post. W16.
   The plant on screen is the plant in the image: it is serialised straight out of
   the page. Nothing is uploaded. */

import { useEffect, useRef, useState } from 'react';
import Plant from './plant/index.tsx';
import { Download } from './icons.tsx';
import { downloadCanvas, renderCard } from '../lib/client/card.ts';
import { techniqueById } from '../lib/techniques.ts';
import type { Plant as PlantRecord, Technique } from '../lib/types.ts';

export type ShareCardProps = {
  plant: PlantRecord;
  custom: Technique[];
  onClose: () => void;
};

export default function ShareCard({ plant, custom, onClose }: ShareCardProps) {
  const holder = useRef<HTMLDivElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const techniqueName = techniqueById(plant.techniqueId, custom)?.name ?? 'a timer';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const save = async () => {
    const svg = holder.current?.querySelector('svg');
    if (!svg) return;
    setBusy(true);
    setFailed(false);
    try {
      const canvas = await renderCard({
        svg: svg as SVGSVGElement,
        minutes: plant.minutes,
        technique: techniqueName,
        at: plant.at,
        completed: plant.completed,
      });
      downloadCanvas(canvas, `ugaao-${plant.minutes}-minutes.png`);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="sheet-backdrop" onClick={onClose} role="presentation">
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label="This session"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-plant" ref={holder}>
          <Plant
            species={plant.species}
            progress={0}
            growth={plant.growth}
            breathing={false}
            label={`${plant.species}, ${plant.minutes} minutes`}
          />
        </div>
        <p className="sheet-minutes">{plant.minutes} minutes</p>
        <p className="faint">
          {techniqueName} ·{' '}
          {new Date(plant.at).toLocaleDateString(undefined, {
            day: 'numeric',
            month: 'long',
          })}
          {plant.completed ? '' : ' · stopped early'}
        </p>
        <div className="sheet-actions">
          <button type="button" className="btn" onClick={save} disabled={busy}>
            <Download size={18} />
            {busy ? 'Drawing…' : 'Save as an image'}
          </button>
          <button type="button" className="btn btn-quiet" onClick={onClose}>
            Close
          </button>
        </div>
        {failed && <p className="faint notice">That image could not be drawn here.</p>}
      </div>
    </div>
  );
}
