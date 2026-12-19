/* Ugaao — shared geometry for the plants. PLAN.md §8.6.

   Every species is a pure function of one `growth` value between 0 and 1. No
   animation library, no sprite sheets: just arithmetic and path strings. */

export const VIEW_W = 200;
export const VIEW_H = 240;
export const BASE_X = 100;
export const BASE_Y = 206;

export type PlantProps = {
  /** 0..1, already eased by the caller */
  growth: number;
};

export function n(v: number): number {
  return Math.round(v * 100) / 100;
}

/** An almond leaf from (x, y) to (x + dx, y + dy), bulging `w` either side. */
export function leafPath(x: number, y: number, dx: number, dy: number, w: number): string {
  const ex = x + dx;
  const ey = y + dy;
  const mx = x + dx / 2;
  const my = y + dy / 2;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  return [
    `M${n(x)} ${n(y)}`,
    `Q${n(mx + nx * w)} ${n(my + ny * w)} ${n(ex)} ${n(ey)}`,
    `Q${n(mx - nx * w)} ${n(my - ny * w)} ${n(x)} ${n(y)}`,
    'Z',
  ].join(' ');
}

/** A quadratic curve, used for stems and vines. */
export function curve(
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
): string {
  return `M${n(x1)} ${n(y1)} Q${n(cx)} ${n(cy)} ${n(x2)} ${n(y2)}`;
}

/** Point along a quadratic curve at t. */
export function onCurve(
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  t: number,
): [number, number] {
  const u = 1 - t;
  return [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2];
}

/** Deterministic jitter, so a plant looks hand-grown but never changes between renders. */
export function wobble(seed: number): number {
  const s = Math.sin(seed * 12.9898) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}
