/* Sunflower — one tall stem, a few broad leaves, and a head that opens at the end. */

import { clamp01, lerp } from '../../lib/species.ts';
import { BASE_X, BASE_Y, curve, leafPath, n, wobble, type PlantProps } from './shared.ts';

export default function Sunflower({ growth: g }: PlantProps) {
  const h = lerp(14, 150, g);
  const topY = BASE_Y - h;
  const lean = wobble(5) * 5 * g;
  const headX = BASE_X + lean;
  const open = clamp01((g - 0.5) / 0.5);
  const headR = lerp(2, 15, open);
  const petalLen = lerp(0, 17, open);
  const leaves = g < 0.3 ? 1 : g < 0.62 ? 2 : 3;

  return (
    <g>
      <path
        d={curve(BASE_X, BASE_Y, BASE_X + lean * 0.3, BASE_Y - h * 0.6, headX, topY)}
        stroke="var(--leaf)"
        strokeWidth={n(lerp(2, 4.6, g))}
        strokeLinecap="round"
        fill="none"
      />
      {Array.from({ length: leaves }, (_, i) => {
        const t = (i + 1) / (leaves + 1.1);
        const y = BASE_Y - h * t * 0.86;
        const x = BASE_X + lean * t * t;
        const dir = i % 2 === 0 ? -1 : 1;
        const scale = lerp(0.5, 1, g);
        return (
          <path
            key={i}
            d={leafPath(x, y, dir * 42 * scale, -14 * scale, 13 * scale)}
            fill="var(--leaf)"
            opacity={0.9}
          />
        );
      })}
      {open > 0 && (
        <g>
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return (
              <ellipse
                key={i}
                cx={n(headX + Math.cos(a) * (headR + petalLen * 0.52))}
                cy={n(topY + Math.sin(a) * (headR + petalLen * 0.52))}
                rx={n(petalLen * 0.55)}
                ry={n(petalLen * 0.26)}
                transform={`rotate(${n((a * 180) / Math.PI)} ${n(headX + Math.cos(a) * (headR + petalLen * 0.52))} ${n(topY + Math.sin(a) * (headR + petalLen * 0.52))})`}
                fill="var(--bloom)"
                opacity={0.95}
              />
            );
          })}
          <circle cx={n(headX)} cy={n(topY)} r={n(headR)} fill="var(--soil)" />
          <circle cx={n(headX)} cy={n(topY)} r={n(headR * 0.55)} fill="var(--soil)" opacity={0.75} />
        </g>
      )}
    </g>
  );
}
