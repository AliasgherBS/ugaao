/* Tulsi — upright, many small opposite leaves, a tiny flower spike at the top. */

import { lerp } from '../../lib/species.ts';
import { BASE_X, BASE_Y, curve, leafPath, n, wobble, type PlantProps } from './shared.ts';

export default function Tulsi({ growth: g }: PlantProps) {
  const h = lerp(12, 132, g);
  const topY = BASE_Y - h;
  const pairs = Math.max(1, Math.round(lerp(1, 6, g)));
  const stemW = lerp(1.8, 3.6, g);
  const lean = wobble(3) * 4 * g;

  const leaves = [];
  for (let i = 0; i < pairs; i++) {
    const t = (i + 1) / (pairs + 0.6);
    const y = BASE_Y - h * t;
    const x = BASE_X + lean * t * t;
    const taper = 1 - i * 0.09;
    const scale = lerp(0.5, 1, g) * taper;
    const len = 34 * scale;
    const rise = -len * 0.45;
    const w = 7.5 * scale;
    for (const dir of [-1, 1] as const) {
      leaves.push(
        <path
          key={`${i}-${dir}`}
          d={leafPath(x, y, dir * len, rise, w)}
          fill="var(--leaf)"
          opacity={0.9}
        />,
      );
    }
  }

  const bloom = g > 0.96;

  return (
    <g>
      <path
        d={curve(BASE_X, BASE_Y, BASE_X + lean * 0.3, BASE_Y - h * 0.55, BASE_X + lean, topY)}
        stroke="var(--leaf)"
        strokeWidth={n(stemW)}
        strokeLinecap="round"
        fill="none"
      />
      {leaves}
      {bloom && (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <circle
              key={i}
              cx={n(BASE_X + lean + wobble(i + 9) * 2)}
              cy={n(topY - 2 - i * 4.5)}
              r={n(3 - i * 0.45)}
              fill="var(--bloom)"
              opacity={0.85}
            />
          ))}
        </g>
      )}
    </g>
  );
}
