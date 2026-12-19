/* Ugaao — species metadata and the growth curve. PLAN.md §8.6. Pure. */

import type { SpeciesId } from './types.ts';

export type SpeciesMeta = {
  id: SpeciesId;
  name: string;
  character: string;
  bloom: string;
};

export const SPECIES: SpeciesMeta[] = [
  {
    id: 'tulsi',
    name: 'Tulsi',
    character: 'Upright, many small leaves',
    bloom: 'A tiny flower spike',
  },
  {
    id: 'money-plant',
    name: 'Money plant',
    character: 'Trailing, broad leaves',
    bloom: 'An extra trailing vine',
  },
  {
    id: 'cactus',
    name: 'Cactus',
    character: 'Squat, slow, with ribs',
    bloom: 'One red flower on top',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    character: 'Tall single stem',
    bloom: 'The head opens',
  },
  {
    id: 'fern',
    name: 'Fern',
    character: 'Unfurling fronds',
    bloom: 'The last frond unfurls',
  },
  {
    id: 'jasmine',
    name: 'Jasmine',
    character: 'Branching, delicate',
    bloom: 'White blossoms open',
  },
];

export const SPECIES_IDS: SpeciesId[] = SPECIES.map((s) => s.id);

export function isSpeciesId(value: unknown): value is SpeciesId {
  return typeof value === 'string' && SPECIES_IDS.includes(value as SpeciesId);
}

export function speciesMeta(id: SpeciesId): SpeciesMeta {
  return SPECIES.find((s) => s.id === id) ?? SPECIES[0];
}

/**
 * Growth is not linear with time. §8.6: slow for the first 15%, then accelerating,
 * so a seed visibly sprouts early and the plant is nearly finished near the end.
 *
 * Shape: a gentle S that spends its first sixth creeping, then climbs.
 * eased(0) === 0 and eased(1) === 1 exactly.
 */
export function eased(t: number): number {
  const x = clamp01(t);
  // slow start: x^1.9 dominates early; smooth finish: blended with a cubic ease-out
  const slow = Math.pow(x, 1.9);
  const fast = 1 - Math.pow(1 - x, 2.4);
  const blend = smoothstep(0.15, 0.95, x);
  return clamp01(slow * (1 - blend) + fast * blend);
}

/**
 * Under `prefers-reduced-motion` growth is stepped at 5% intervals (§8.10) so that
 * nothing appears to move continuously.
 */
export function stepped(value: number, step = 0.05): number {
  return clamp01(Math.round(clamp01(value) / step) * step);
}

export function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  if (v < 0) return 0;
  if (v > 1) return 1;
  return v;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}
