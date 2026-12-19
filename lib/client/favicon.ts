/* Ugaao — the tab icon tracks the session. PLAN.md §8.9.

   A background tab is exactly where this is useful: the progress arc is visible
   in the tab strip while the user is doing something else. About twenty lines of
   canvas, drawn in the theme's own colours. */

const SIZE = 32;

type Saved = { link: HTMLLinkElement; href: string; type: string };

function token(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

export type FaviconController = {
  update(progress: number, paused?: boolean): void;
  restore(): void;
  isSupported(): boolean;
};

export function createFavicon(): FaviconController {
  let canvas: HTMLCanvasElement | null = null;
  let saved: Saved[] = [];
  let made: HTMLLinkElement | null = null;
  let lastDrawn = -1;

  function links(): HTMLLinkElement[] {
    return Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'));
  }

  function ensure(): HTMLLinkElement[] {
    const found = links();
    if (found.length > 0) {
      if (saved.length === 0) {
        saved = found.map((link) => ({ link, href: link.href, type: link.type }));
      }
      return found;
    }
    if (!made) {
      made = document.createElement('link');
      made.rel = 'icon';
      document.head.appendChild(made);
    }
    return [made];
  }

  return {
    isSupported() {
      return typeof document !== 'undefined' && typeof HTMLCanvasElement !== 'undefined';
    },

    update(progress, paused = false) {
      if (typeof document === 'undefined') return;
      const p = Math.max(0, Math.min(1, progress));
      const step = Math.round(p * 64);
      if (step === lastDrawn && !paused) return;
      lastDrawn = step;

      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.width = SIZE;
        canvas.height = SIZE;
      }
      const g = canvas.getContext('2d');
      if (!g) return;

      const bg = token('--bg', '#f6f4ee');
      const line = token('--line', '#e3dfd3');
      const leaf = token('--leaf', '#4c7a3f');

      g.clearRect(0, 0, SIZE, SIZE);
      g.fillStyle = bg;
      g.beginPath();
      g.roundRect(0, 0, SIZE, SIZE, 7);
      g.fill();

      const cx = SIZE / 2;
      const cy = SIZE / 2;
      const r = 11.5;
      g.lineWidth = 3.4;
      g.lineCap = 'round';
      g.strokeStyle = line;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.stroke();

      g.strokeStyle = leaf;
      g.globalAlpha = paused ? 0.45 : 1;
      g.beginPath();
      g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
      g.stroke();
      g.globalAlpha = 1;

      g.fillStyle = leaf;
      g.beginPath();
      g.arc(cx, cy, 3.2, 0, Math.PI * 2);
      g.fill();

      const href = canvas.toDataURL('image/png');
      for (const link of ensure()) {
        link.type = 'image/png';
        link.href = href;
      }
    },

    restore() {
      lastDrawn = -1;
      for (const s of saved) {
        s.link.href = s.href;
        if (s.type) s.link.type = s.type;
        else s.link.removeAttribute('type');
      }
      saved = [];
      if (made) {
        made.remove();
        made = null;
      }
    },
  };
}
