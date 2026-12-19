'use client';

/* Ugaao — the plant. PLAN.md §8.6.

   One component per species, each a pure function of `growth`. The easing lives in
   lib/species.ts: growth is slow for the first fifteen per cent and then
   accelerates, so a seed visibly sprouts in the first two minutes and the plant is
   nearly finished for the last five.

   The droop is a rotation and a desaturation, over 1.2 s away and 0.8 s back. It
   reads as resting. Nothing here ever kills a plant. */

import { clamp01, eased, lerp, stepped } from '../../lib/species.ts';
import type { SpeciesId } from '../../lib/types.ts';
import { BASE_X, BASE_Y, VIEW_H, VIEW_W, n } from './shared.ts';
import Tulsi from './tulsi.tsx';
import MoneyPlant from './money-plant.tsx';
import Cactus from './cactus.tsx';
import Sunflower from './sunflower.tsx';
import Fern from './fern.tsx';
import Jasmine from './jasmine.tsx';

const SPECIES_COMPONENT: Record<SpeciesId, (p: { growth: number }) => React.ReactElement> = {
  tulsi: Tulsi,
  'money-plant': MoneyPlant,
  cactus: Cactus,
  sunflower: Sunflower,
  fern: Fern,
  jasmine: Jasmine,
};

export type PlantProps = {
  species: SpeciesId;
  /** raw 0..1 progress; the easing curve is applied here */
  progress: number;
  /** already-eased growth, used by the garden where progress was stored */
  growth?: number;
  drooping?: boolean;
  breathing?: boolean;
  reducedMotion?: boolean;
  className?: string;
  label?: string;
};

export function growthFor(progress: number, reducedMotion = false): number {
  const g = eased(clamp01(progress));
  return reducedMotion ? stepped(g) : g;
}

export default function Plant({
  species,
  progress,
  growth,
  drooping = false,
  breathing = true,
  reducedMotion = false,
  className,
  label,
}: PlantProps) {
  const g = growth !== undefined ? clamp01(growth) : growthFor(progress, reducedMotion);
  const Species = SPECIES_COMPONENT[species] ?? Tulsi;
  const soilR = lerp(22, 38, g);

  return (
    <svg
      /* cropped to where the plants actually are, so they fill the frame */
      viewBox={`0 ${VIEW_H - 214} ${VIEW_W} 192`}
      className={['plant', className].filter(Boolean).join(' ')}
      role="img"
      aria-label={label ?? 'Your plant'}
    >
      <g className={breathing ? 'plant-breathe' : undefined}>
        <ellipse
          cx={BASE_X}
          cy={BASE_Y + 3}
          rx={n(soilR)}
          ry={n(lerp(4, 6.5, g))}
          fill="var(--soil)"
          opacity={0.32}
        />
        <g
          className={drooping ? 'plant-body droop' : 'plant-body'}
          style={{
            transform: drooping ? 'rotate(7deg)' : 'rotate(0deg)',
            filter: drooping ? 'saturate(0.3)' : `saturate(${n(0.8 + 0.25 * g)})`,
          }}
        >
          <Species growth={g} />
        </g>
      </g>
    </svg>
  );
}
