/* Fern — fronds that unfurl one after another. A frond still curled keeps its
   crozier; the last one opens only at the very end. */

import { clamp01, lerp } from '../../lib/species.ts';
import { BASE_X, BASE_Y, curve, leafPath, n, onCurve, type PlantProps } from './shared.ts';

const FRONDS = 5;

export default function Fern({ growth: g }: PlantProps) {
  return (
    <g>
      {Array.from({ length: FRONDS }, (_, i) => {
        // Each frond starts later than the last, so growth reads as unfurling.
        const start = (i / FRONDS) * 0.72;
        const u = clamp01((g - start) / 0.28);
        if (i > 0 && u <= 0) return null;
        const spread = (i - (FRONDS - 1) / 2) / ((FRONDS - 1) / 2); // -1..1
        const len = lerp(14, 104, u);
        const tipX = BASE_X + spread * len * 0.62;
        const tipY = BASE_Y - len * (1 - Math.abs(spread) * 0.22);
        const cx = BASE_X + spread * len * 0.16;
        const cy = BASE_Y - len * 0.72;
        const pinnae = Math.max(2, Math.round(lerp(2, 8, u)));
        const curled = u < 0.65;

        return (
          <g key={i}>
            <path
              d={curve(BASE_X, BASE_Y, cx, cy, tipX, tipY)}
              stroke="var(--leaf)"
              strokeWidth={n(lerp(1.2, 2.4, u))}
              strokeLinecap="round"
              fill="none"
            />
            {Array.from({ length: pinnae }, (_, k) => {
              const t = 0.18 + (k / pinnae) * 0.78;
              const [px, py] = onCurve(BASE_X, BASE_Y, cx, cy, tipX, tipY, t);
              const size = lerp(13, 4, t) * lerp(0.5, 1, u);
              return (
                <g key={k}>
                  <path
                    d={leafPath(px, py, -size, -size * 0.5, size * 0.33)}
                    fill="var(--leaf)"
                    opacity={0.88}
                  />
                  <path
                    d={leafPath(px, py, size, -size * 0.5, size * 0.33)}
                    fill="var(--leaf)"
                    opacity={0.88}
                  />
                </g>
              );
            })}
            {curled && (
              <circle
                cx={n(tipX)}
                cy={n(tipY)}
                r={n(lerp(4.5, 2, u))}
                fill="none"
                stroke="var(--leaf)"
                strokeWidth={1.8}
                strokeLinecap="round"
                opacity={0.9}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}
