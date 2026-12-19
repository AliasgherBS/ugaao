/* Ugaao — id generation and day keys. Pure. */

/**
 * A short, sortable, collision-resistant id. `crypto.randomUUID` where it exists,
 * a timestamp plus randomness where it does not (older Safari, insecure contexts).
 */
export function newId(): string {
  const g = globalThis as { crypto?: Crypto };
  if (g.crypto && typeof g.crypto.randomUUID === 'function') {
    return g.crypto.randomUUID();
  }
  return (
    Date.now().toString(36) +
    '-' +
    Math.random().toString(36).slice(2, 10) +
    Math.random().toString(36).slice(2, 6)
  );
}

/** Local-time YYYY-MM-DD. The garden is grouped by the user's own days, not UTC. */
export function dayKey(at: number | Date = Date.now()): string {
  const d = at instanceof Date ? at : new Date(at);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Whole days between two YYYY-MM-DD keys. Returns 0 for the same day. */
export function daysBetween(a: string, b: string): number {
  const pa = Date.parse(a + 'T00:00:00');
  const pb = Date.parse(b + 'T00:00:00');
  if (Number.isNaN(pa) || Number.isNaN(pb)) return Number.NaN;
  return Math.round((pb - pa) / 86_400_000);
}

/** "Today", "Yesterday", or a plain date. */
export function dayLabel(key: string, today: string = dayKey()): string {
  const diff = daysBetween(key, today);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  const d = new Date(key + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return key;
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}
