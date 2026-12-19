/* Cactus — squat and slow, with ribs, two arms late on and one red flower at the top. */

import { lerp } from '../../lib/species.ts';
import { BASE_X, BASE_Y, n, type PlantProps } from './shared.ts';

export default function Cactus({ growth: g }: PlantProps) {
  const h = lerp(18, 112, g);
  const w = lerp(16, 46, g);
  const top = BASE_Y - h;
  const armAt = (frac: number) => BASE_Y - h * frac;
  const leftArm = g > 0.42;
  const rightArm = g > 0.62;
  const armW = w * 0.42;
  const bloom = g > 0.96;

  return (
    <g>
      {leftArm && (
        <path
          d={`M${n(BASE_X - w / 2 + 2)} ${n(armAt(0.52))} h${n(-w * 0.52)} V${n(armAt(0.78))}`}
          stroke="var(--leaf)"
          strokeWidth={n(armW)}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )}
      {rightArm && (
        <path
          d={`M${n(BASE_X + w / 2 - 2)} ${n(armAt(0.66))} h${n(w * 0.46)} V${n(armAt(0.88))}`}
          stroke="var(--leaf)"
          strokeWidth={n(armW)}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )}
      <rect
        x={n(BASE_X - w / 2)}
        y={n(top)}
        width={n(w)}
        height={n(h)}
        rx={n(w / 2)}
        fill="var(--leaf)"
      />
      {[-1, 0, 1].map((i) => (
        <line
          key={i}
          x1={n(BASE_X + i * w * 0.26)}
          y1={n(top + w * 0.45)}
          x2={n(BASE_X + i * w * 0.26)}
          y2={n(BASE_Y - w * 0.3)}
          stroke="var(--leaf-soft)"
          strokeWidth={1.2}
          strokeLinecap="round"
          opacity={0.55}
        />
      ))}
      {Array.from({ length: Math.round(lerp(2, 7, g)) }, (_, i) => {
        const y = top + w * 0.5 + i * ((h - w) / Math.max(1, Math.round(lerp(2, 7, g))));
        return (
          <g key={i} stroke="var(--leaf-soft)" strokeWidth={1.1} strokeLinecap="round">
            <line x1={n(BASE_X - w / 2)} y1={n(y)} x2={n(BASE_X - w / 2 - 4)} y2={n(y - 2.5)} />
            <line x1={n(BASE_X + w / 2)} y1={n(y)} x2={n(BASE_X + w / 2 + 4)} y2={n(y - 2.5)} />
          </g>
        );
      })}
      {bloom && (
        <g>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
            return (
              <ellipse
                key={i}
                cx={n(BASE_X + Math.cos(a) * 5)}
                cy={n(top - 3 + Math.sin(a) * 5)}
                rx={4.2}
                ry={2.6}
                transform={`rotate(${n((a * 180) / Math.PI)} ${n(BASE_X + Math.cos(a) * 5)} ${n(top - 3 + Math.sin(a) * 5)})`}
                fill="var(--bloom)"
              />
            );
          })}
          <circle cx={BASE_X} cy={n(top - 3)} r={2.6} fill="var(--soil)" />
        </g>
      )}
    </g>
  );
}
