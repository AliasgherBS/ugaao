/* Jasmine (chambeli) — branching and delicate, with white blossoms at the end. */

import { clamp01, lerp } from '../../lib/species.ts';
import { BASE_X, BASE_Y, curve, leafPath, n, onCurve, wobble, type PlantProps } from './shared.ts';

type Branch = { x1: number; y1: number; cx: number; cy: number; x2: number; y2: number; depth: number };

function grow(g: number): Branch[] {
  const h = lerp(16, 86, g);
  const main: Branch = {
    x1: BASE_X,
    y1: BASE_Y,
    cx: BASE_X + wobble(1) * 6,
    cy: BASE_Y - h * 0.6,
    x2: BASE_X + wobble(2) * 5,
    y2: BASE_Y - h,
    depth: 0,
  };
  const out = [main];
  const forkOne = clamp01((g - 0.28) / 0.3);
  const forkTwo = clamp01((g - 0.58) / 0.34);
  if (forkOne > 0) {
    for (const dir of [-1, 1] as const) {
      const len = lerp(6, 56, forkOne);
      out.push({
        x1: main.x2,
        y1: main.y2,
        cx: main.x2 + dir * len * 0.5,
        cy: main.y2 - len * 0.5,
        x2: main.x2 + dir * len * 0.78,
        y2: main.y2 - len * 0.62,
        depth: 1,
      });
    }
  }
  if (forkTwo > 0) {
    for (const parent of out.filter((b) => b.depth === 1)) {
      for (const dir of [-1, 1] as const) {
        const len = lerp(5, 34, forkTwo);
        out.push({
          x1: parent.x2,
          y1: parent.y2,
          cx: parent.x2 + dir * len * 0.5,
          cy: parent.y2 - len * 0.45,
          x2: parent.x2 + dir * len * 0.72,
          y2: parent.y2 - len * 0.6,
          depth: 2,
        });
      }
    }
  }
  return out;
}

export default function Jasmine({ growth: g }: PlantProps) {
  const branches = grow(g);
  const bloomStrength = clamp01((g - 0.82) / 0.18);

  return (
    <g>
      {branches.map((b, i) => (
        <g key={i}>
          <path
            d={curve(b.x1, b.y1, b.cx, b.cy, b.x2, b.y2)}
            stroke="var(--leaf)"
            strokeWidth={n(lerp(2.8, 1.1, b.depth / 2))}
            strokeLinecap="round"
            fill="none"
          />
          {Array.from({ length: 3 }, (_, k) => {
            const t = 0.3 + k * 0.26;
            const [px, py] = onCurve(b.x1, b.y1, b.cx, b.cy, b.x2, b.y2, t);
            const dir = k % 2 === 0 ? -1 : 1;
            const size = lerp(16, 8, b.depth / 2) * lerp(0.55, 1, g);
            return (
              <path
                key={k}
                d={leafPath(px, py, dir * size, -size * 0.45, size * 0.3)}
                fill="var(--leaf)"
                opacity={0.9}
              />
            );
          })}
        </g>
      ))}
      {bloomStrength > 0 &&
        branches
          .filter((b) => b.depth === (branches.some((x) => x.depth === 2) ? 2 : 1))
          .map((b, i) => (
            <g key={'f' + i} opacity={n(bloomStrength)}>
              {[0, 1, 2, 3, 4].map((p) => {
                const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
                const r = 3.4 * bloomStrength;
                return (
                  <circle
                    key={p}
                    cx={n(b.x2 + Math.cos(a) * r)}
                    cy={n(b.y2 + Math.sin(a) * r)}
                    r={n(2.5 * bloomStrength)}
                    fill="var(--petal)"
                  />
                );
              })}
              <circle cx={n(b.x2)} cy={n(b.y2)} r={n(1.6 * bloomStrength)} fill="var(--warn-ink)" />
            </g>
          ))}
    </g>
  );
}
