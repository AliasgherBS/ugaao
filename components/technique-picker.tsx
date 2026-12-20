'use client';

/* Ugaao — how do you want to work?

   A native select, deliberately: it is keyboard reachable, it uses the platform's
   own picker on a phone, it costs no JavaScript, and nothing about a custom
   dropdown would serve the user better here. The line beneath it says what the
   chosen technique will actually do. */

import type { Technique } from '../lib/types.ts';
import { SIMPLE, TIMER_TECHNIQUES, scheduleSummary } from '../lib/techniques.ts';
import { ChevronDown } from './icons.tsx';

export type TechniquePickerProps = {
  value: string;
  custom: Technique[];
  onChange: (id: string) => void;
  onCustomise: () => void;
  disabled?: boolean;
};

export default function TechniquePicker({
  value,
  custom,
  onChange,
  onCustomise,
  disabled,
}: TechniquePickerProps) {
  const all = [SIMPLE, ...TIMER_TECHNIQUES, ...custom];
  const chosen = all.find((t) => t.id === value) ?? SIMPLE;

  return (
    <div className="picker">
      <label className="picker-label" htmlFor="technique">
        How do you want to work?
      </label>
      <div className="picker-field">
        <select
          id="technique"
          value={chosen.id}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
        >
          <option value={SIMPLE.id}>{SIMPLE.name}</option>
          <optgroup label="Ways to work">
            {TIMER_TECHNIQUES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </optgroup>
          {custom.length > 0 && (
            <optgroup label="Yours">
              {custom.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </optgroup>
          )}
        </select>
        <ChevronDown size={18} className="picker-chevron" />
      </div>
      <p className="picker-note faint">{scheduleSummary(chosen)}</p>
      <button type="button" className="link-btn" onClick={onCustomise} disabled={disabled}>
        Build your own
      </button>
    </div>
  );
}
