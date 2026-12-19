/* Ugaao — generates app/apple-icon.png (180 px) from the same sprout mark as
   app/icon.svg. PLAN.md §8.9. No image library: a tiny supersampling rasteriser
   and a minimal PNG writer, so the repository carries no binary dependencies and
   the icon can always be regenerated.

   Run with: npm run make-icons
*/

import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const SIZE = 180;
const SS = 3; // supersampling factor per axis

const BG: RGB = [0xf6, 0xf4, 0xee];
const LEAF: RGB = [0x4c, 0x7a, 0x3f];

type RGB = [number, number, number];

/* ---------- geometry ---------- */

function roundedRect(x: number, y: number, r: number): boolean {
  const pad = 0;
  const min = pad;
  const max = SIZE - pad;
  if (x < min || y < min || x > max || y > max) return false;
  const cx = Math.min(Math.max(x, min + r), max - r);
  const cy = Math.min(Math.max(y, min + r), max - r);
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function capsule(
  x: number,
  y: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  w: number,
): boolean {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy;
  let t = len2 === 0 ? 0 : ((x - ax) * vx + (y - ay) * vy) / len2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const px = ax + vx * t;
  const py = ay + vy * t;
  const dx = x - px;
  const dy = y - py;
  return dx * dx + dy * dy <= (w / 2) * (w / 2);
}

function ellipse(
  x: number,
  y: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  deg: number,
): boolean {
  const a = (deg * Math.PI) / 180;
  const dx = x - cx;
  const dy = y - cy;
  const ux = dx * Math.cos(a) + dy * Math.sin(a);
  const uy = -dx * Math.sin(a) + dy * Math.cos(a);
  return (ux * ux) / (rx * rx) + (uy * uy) / (ry * ry) <= 1;
}

/** The sprout: a stem and two leaves, matching app/icon.svg. */
function inMark(x: number, y: number): boolean {
  if (capsule(x, y, 90, 152, 90, 94, 11)) return true;
  if (ellipse(x, y, 64, 84, 30, 15, -28)) return true;
  if (ellipse(x, y, 116, 76, 27, 13, 26)) return true;
  return false;
}

/* ---------- raster ---------- */

function render(): Buffer {
  const px = Buffer.alloc(SIZE * SIZE * 4);
  const step = 1 / SS;
  const samples = SS * SS;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let inBg = 0;
      let inMarkCount = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const fx = x + (sx + 0.5) * step;
          const fy = y + (sy + 0.5) * step;
          if (!roundedRect(fx, fy, 40)) continue;
          inBg++;
          if (inMark(fx, fy)) inMarkCount++;
        }
      }
      const i = (y * SIZE + x) * 4;
      if (inBg === 0) {
        px[i] = 0;
        px[i + 1] = 0;
        px[i + 2] = 0;
        px[i + 3] = 0;
        continue;
      }
      const markShare = inMarkCount / inBg;
      const colour: RGB = [
        Math.round(BG[0] + (LEAF[0] - BG[0]) * markShare),
        Math.round(BG[1] + (LEAF[1] - BG[1]) * markShare),
        Math.round(BG[2] + (LEAF[2] - BG[2]) * markShare),
      ];
      px[i] = colour[0];
      px[i + 1] = colour[1];
      px[i + 2] = colour[2];
      px[i + 3] = Math.round((inBg / samples) * 255);
    }
  }
  return px;
}

/* ---------- PNG ---------- */

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function png(pixels: Buffer, width: number, height: number): Buffer {
  const raw = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filter: none
    pixels.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type: RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'app', 'apple-icon.png');
writeFileSync(out, png(render(), SIZE, SIZE));
console.log('wrote', out);
