/* Money plant — a short crown with broad trailing leaves on vines. */

import { lerp } from '../../lib/species.ts';
import { BASE_X, BASE_Y, curve, leafPath, n, onCurve, wobble, type PlantProps } from './shared.ts';

type Vine = { dir: 1 | -1; spread: number; drop: number; seed: number };

export default function MoneyPlant({ growth: g }: PlantProps) {
  const crownY = BASE_Y - lerp(10, 54, g);
  const bloom = g > 0.96;

  const vines: Vine[] = [
    { dir: -1, spread: 0.95, drop: 0.85, seed: 1 },
    { dir: 1, spread: 1, drop: 1, seed: 2 },
    { dir: -1, spread: 0.55, drop: 0.5, seed: 3 },
  ];
  if (bloom) vines.push({ dir: 1, spread: 0.68, drop: 0.62, seed: 4 });

  return (
    <g>
      <path
        d={curve(BASE_X, BASE_Y, BASE_X, BASE_Y - 20, BASE_X, crownY)}
        stroke="var(--leaf)"
        strokeWidth={n(lerp(2, 4, g))}
        strokeLinecap="round"
        fill="none"
      />
      {vines.map((v) => {
        const len = lerp(8, 78, g) * v.spread;
        const x2 = BASE_X + v.dir * len;
        const y2 = crownY + lerp(4, 44, g) * v.drop;
        const cx = BASE_X + v.dir * len * 0.55;
        const cy = crownY - lerp(2, 22, g) * v.spread;
        const leaves = Math.max(1, Math.round(lerp(1, 4, g)));
        return (
          <g key={v.seed}>
            <path
              d={curve(BASE_X, crownY, cx, cy, x2, y2)}
              stroke="var(--leaf)"
              strokeWidth={n(lerp(1.2, 2.2, g))}
              strokeLinecap="round"
              fill="none"
              opacity={0.85}
            />
            {Array.from({ length: leaves }, (_, i) => {
              const t = (i + 1) / (leaves + 0.4);
              const [px, py] = onCurve(BASE_X, crownY, cx, cy, x2, y2, t);
              const scale = lerp(0.45, 1, g) * (0.75 + 0.25 * t);
              const len2 = 26 * scale;
              const tilt = 0.55 + wobble(v.seed * 7 + i) * 0.25;
              return (
                <path
                  key={i}
                  d={leafPath(px, py, v.dir * len2 * 0.55, len2 * tilt, 10 * scale)}
                  fill="var(--leaf)"
                  opacity={0.92}
                />
              );
            })}
          </g>
        );
      })}
      <ellipse
        cx={BASE_X}
        cy={n(crownY - 2)}
        rx={n(lerp(3, 7, g))}
        ry={n(lerp(2, 4, g))}
        fill="var(--leaf)"
      />
    </g>
  );
}
