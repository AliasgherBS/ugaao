/* Ugaao — the share card. PLAN.md §9.1, W16.

   Client-side canvas only: the plant that is already on the page is serialised,
   its tokens resolved to real colours, and drawn into a square image with the
   minutes, the technique and the date. Nothing is uploaded anywhere. */

const SIZE = 1080;

function token(name: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/** `var(--leaf)` means nothing inside an <img>, so resolve every token first. */
function resolveTokens(svg: SVGSVGElement): SVGSVGElement {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const cache = new Map<string, string>();
  const value = (expr: string): string => {
    const match = /^var\((--[a-z0-9-]+)\)$/i.exec(expr.trim());
    if (!match) return expr;
    const key = match[1];
    if (!cache.has(key)) cache.set(key, token(key, '#4c7a3f'));
    return cache.get(key) as string;
  };
  const walk = (el: Element) => {
    for (const attr of ['fill', 'stroke']) {
      const v = el.getAttribute(attr);
      if (v && v.startsWith('var(')) el.setAttribute(attr, value(v));
    }
    const style = el.getAttribute('style');
    if (style) el.setAttribute('style', style.replace(/var\((--[a-z0-9-]+)\)/g, (m) => value(m)));
    for (const child of Array.from(el.children)) walk(child);
  };
  walk(clone);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.removeAttribute('class');
  return clone;
}

function svgToImage(svg: SVGSVGElement, width: number, height: number): Promise<HTMLImageElement> {
  const clone = resolveTokens(svg);
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  const text = new XMLSerializer().serializeToString(clone);
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('plant could not be drawn'));
    img.src = url;
  });
}

export type CardInput = {
  svg: SVGSVGElement;
  minutes: number;
  technique: string;
  at: number;
  completed: boolean;
};

export async function renderCard(input: CardInput): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('no canvas');

  const bg = token('--bg', '#f6f4ee');
  const text = token('--text', '#1f2419');
  const soft = token('--text-soft', '#5e6657');
  const faint = token('--text-faint', '#677060');
  const leaf = token('--leaf', '#4c7a3f');
  const line = token('--line', '#e3dfd3');

  g.fillStyle = bg;
  g.fillRect(0, 0, SIZE, SIZE);

  const plant = await svgToImage(input.svg, 760, 730);
  g.drawImage(plant, (SIZE - 760) / 2, 80, 760, 730);

  g.strokeStyle = line;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(120, 836);
  g.lineTo(SIZE - 120, 836);
  g.stroke();

  const sans = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  g.textAlign = 'center';

  g.fillStyle = text;
  g.font = `300 108px ${sans}`;
  g.fillText(`${input.minutes} minutes`, SIZE / 2, 920);

  g.fillStyle = soft;
  g.font = `400 36px ${sans}`;
  const when = new Date(input.at).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  g.fillText(`${input.technique} · ${when}`, SIZE / 2, 972);

  if (!input.completed) {
    g.fillStyle = faint;
    g.font = `400 30px ${sans}`;
    g.fillText('stopped early — it still counts', SIZE / 2, 1014);
  }

  g.fillStyle = leaf;
  g.font = `500 32px ${sans}`;
  g.fillText('ugaao', SIZE / 2, 1052);

  return canvas;
}

export function downloadCanvas(canvas: HTMLCanvasElement, name: string): void {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }, 'image/png');
}
