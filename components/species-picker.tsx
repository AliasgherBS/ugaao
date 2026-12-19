'use client';

/* Ugaao — choose your plant. Six species, 44 px targets, the plant on screen
   changes immediately and keeps the growth it already had. */

import Plant from './plant/index.tsx';
import { SPECIES } from '../lib/species.ts';
import type { SpeciesId } from '../lib/types.ts';

export type SpeciesPickerProps = {
  value: SpeciesId;
  onChange: (id: SpeciesId) => void;
  disabled?: boolean;
};

export default function SpeciesPicker({ value, onChange, disabled }: SpeciesPickerProps) {
  return (
    <div className="species-row" role="radiogroup" aria-label="Choose your plant">
      {SPECIES.map((s) => (
        <button
          key={s.id}
          type="button"
          role="radio"
          aria-checked={s.id === value}
          aria-label={`${s.name} — ${s.character}`}
          title={s.name}
          className={s.id === value ? 'species-chip is-on' : 'species-chip'}
          onClick={() => onChange(s.id)}
          disabled={disabled}
        >
          <Plant species={s.id} progress={0} growth={0.62} breathing={false} label={s.name} />
        </button>
      ))}
    </div>
  );
}
