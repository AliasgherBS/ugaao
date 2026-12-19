/* Ugaao — localStorage, versioned and migrating. PLAN.md §9.4.
   One key. One version field. Every access wrapped. In-memory fallback when the
   browser refuses to store anything, because private modes throw on write. */

import type { Plant, Settings, Store, Technique } from '../types.ts';
import { isSpeciesId } from '../species.ts';
import { dayKey, daysBetween } from '../ids.ts';

export const STORAGE_KEY = 'ugaao.v1';
export const STORAGE_VERSION = 1 as const;
const WRITE_DEBOUNCE_MS = 500;

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  ambience: 'forest',
  volume: 0.4,
  defaultSpecies: 'tulsi',
  defaultTechniqueId: 'simple',
  wakeLock: true,
};

export function defaultStore(): Store {
  return {
    version: STORAGE_VERSION,
    garden: [],
    settings: { ...DEFAULT_SETTINGS },
    customTechniques: [],
    ivyLee: [],
    frog: '',
    stats: { totalMinutes: 0, streakDays: 0, lastDay: '' },
  };
}

/* ---------- validation and migration ---------- */

function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

function str(v: unknown, fallback: string): string {
  return typeof v === 'string' ? v : fallback;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function sanitisePlant(raw: unknown): Plant | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || r.id.length === 0) return null;
  if (!isSpeciesId(r.species)) return null;
  const at = num(r.at, NaN);
  if (!Number.isFinite(at)) return null;
  return {
    id: r.id,
    species: r.species,
    growth: clamp01(num(r.growth, 0)),
    minutes: Math.max(0, Math.round(num(r.minutes, 0))),
    techniqueId: str(r.techniqueId, 'simple'),
    completed: r.completed === true,
    at,
  };
}

function sanitiseSettings(raw: unknown): Settings {
  const d = { ...DEFAULT_SETTINGS };
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, unknown>;
  if (r.theme === 'light' || r.theme === 'dark' || r.theme === 'system') d.theme = r.theme;
  if (r.ambience === 'forest' || r.ambience === 'rain' || r.ambience === 'quiet') {
    d.ambience = r.ambience;
  }
  d.volume = clamp01(num(r.volume, d.volume));
  if (isSpeciesId(r.defaultSpecies)) d.defaultSpecies = r.defaultSpecies;
  d.defaultTechniqueId = str(r.defaultTechniqueId, d.defaultTechniqueId);
  d.wakeLock = r.wakeLock !== false;
  return d;
}

function sanitisePhases(raw: unknown): Technique['phases'] {
  if (!Array.isArray(raw)) return [];
  const out: Technique['phases'] = [];
  for (const p of raw) {
    if (!p || typeof p !== 'object') continue;
    const r = p as Record<string, unknown>;
    const kind = r.kind === 'break' ? 'break' : 'work';
    const minutes = Math.max(1, Math.round(num(r.minutes, 25)));
    out.push({ kind, minutes, label: str(r.label, kind) });
  }
  return out;
}

export function sanitiseTechnique(raw: unknown): Technique | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || r.id.length === 0) return null;
  const phases = sanitisePhases(r.phases);
  if (phases.length === 0) return null;
  return {
    id: r.id,
    name: str(r.name, 'Custom'),
    origin: str(r.origin, 'Yours'),
    summary: str(r.summary, ''),
    body: str(r.body, ''),
    caveat: typeof r.caveat === 'string' ? r.caveat : null,
    phases,
    repeats: Math.max(1, Math.round(num(r.repeats, 1))),
    longBreak:
      typeof r.longBreak === 'number' && Number.isFinite(r.longBreak)
        ? Math.max(0, Math.round(r.longBreak))
        : null,
    isPlanning: r.isPlanning === true,
  };
}

/**
 * Takes anything at all and returns a usable Store. Throws only if the input is so
 * far from a store that resetting is the honest answer — the caller catches that and
 * resets with a one-line notice rather than crashing.
 */
export function migrate(raw: unknown): Store {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('not a store');
  }
  const r = raw as Record<string, unknown>;
  const version = num(r.version, 0);
  if (version > STORAGE_VERSION) {
    // Written by a newer build. Keep what we understand rather than destroying it.
    // (No such version exists yet; this is the hook §9.4 asks for.)
  }
  const base = defaultStore();
  const garden = Array.isArray(r.garden)
    ? (r.garden.map(sanitisePlant).filter(Boolean) as Plant[])
    : [];
  const customTechniques = Array.isArray(r.customTechniques)
    ? (r.customTechniques.map(sanitiseTechnique).filter(Boolean) as Technique[])
    : [];
  const ivyLee = Array.isArray(r.ivyLee)
    ? r.ivyLee.filter((t): t is string => typeof t === 'string').slice(0, 6)
    : [];
  const statsRaw = (r.stats ?? {}) as Record<string, unknown>;
  return {
    version: STORAGE_VERSION,
    garden: garden.sort((a, b) => a.at - b.at),
    settings: sanitiseSettings(r.settings),
    customTechniques,
    ivyLee,
    frog: str(r.frog, ''),
    stats: {
      totalMinutes: Math.max(0, Math.round(num(statsRaw.totalMinutes, base.stats.totalMinutes))),
      streakDays: Math.max(0, Math.round(num(statsRaw.streakDays, base.stats.streakDays))),
      lastDay: str(statsRaw.lastDay, base.stats.lastDay),
    },
  };
}

/* ---------- the live store ---------- */

type Listener = () => void;

let state: Store = defaultStore();
let loaded = false;
let writable = true;
let wasReset = false;
let timer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<Listener>();

function storage(): Storage | null {
  try {
    const s = (globalThis as { localStorage?: Storage }).localStorage;
    if (!s) return null;
    return s;
  } catch {
    // Accessing localStorage itself throws when cookies are blocked entirely.
    return null;
  }
}

/** Reads once per session. Safe to call repeatedly. */
export function load(): Store {
  if (loaded) return state;
  loaded = true;
  const s = storage();
  if (!s) {
    writable = false;
    return state;
  }
  let raw: string | null = null;
  try {
    raw = s.getItem(STORAGE_KEY);
  } catch {
    writable = false;
    return state;
  }
  if (raw === null) {
    // Nothing stored yet. Confirm we can actually write before promising to.
    writable = probeWrite(s);
    return state;
  }
  try {
    state = migrate(JSON.parse(raw));
  } catch {
    state = defaultStore();
    wasReset = true;
    try {
      s.removeItem(STORAGE_KEY);
    } catch {
      /* nothing to do */
    }
  }
  writable = probeWrite(s);
  return state;
}

function probeWrite(s: Storage): boolean {
  try {
    s.setItem(STORAGE_KEY + '.probe', '1');
    s.removeItem(STORAGE_KEY + '.probe');
    return true;
  } catch {
    return false;
  }
}

export function getStore(): Store {
  return loaded ? state : load();
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function emit() {
  for (const fn of listeners) fn();
}

/** Replaces the store and schedules a debounced write. */
export function update(fn: (current: Store) => Store): Store {
  const next = fn(getStore());
  if (next === state) return state;
  state = next;
  emit();
  scheduleWrite();
  return state;
}

function scheduleWrite() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(flush, WRITE_DEBOUNCE_MS);
}

/** Writes now. Called on a debounce, on page hide, and directly from tests. */
export function flush(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  const s = storage();
  if (!s) {
    writable = false;
    return;
  }
  try {
    s.setItem(STORAGE_KEY, JSON.stringify(state));
    writable = true;
  } catch {
    // Quota exceeded, or a private mode that refuses writes. The app keeps working
    // from memory and says so once, calmly. §9.4
    writable = false;
  }
}

/** False when nothing is being saved — the app says so in one line. */
export function isPersistent(): boolean {
  if (!loaded) load();
  return writable;
}

/** True when a corrupt store was found and reset on load. */
export function wasCorrupt(): boolean {
  return wasReset;
}

/** Test seam only: forget everything this module has cached. */
export function __resetForTests(): void {
  if (timer) clearTimeout(timer);
  timer = null;
  state = defaultStore();
  loaded = false;
  writable = true;
  wasReset = false;
  listeners.clear();
}

/* ---------- derived writes ---------- */

export function setSettings(patch: Partial<Settings>): Store {
  return update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

/**
 * Adds a finished plant and advances the stats. The streak counts calendar days
 * with at least one session: a day already counted does not count twice, and a gap
 * of more than one day starts again at 1.
 */
export function addPlant(plant: Plant): Store {
  return update((s) => {
    const today = dayKey(plant.at);
    const last = s.stats.lastDay;
    let streak = s.stats.streakDays;
    if (last === today) {
      streak = Math.max(1, streak);
    } else if (last && daysBetween(last, today) === 1) {
      streak = streak + 1;
    } else {
      streak = 1;
    }
    return {
      ...s,
      garden: [...s.garden, plant],
      stats: {
        totalMinutes: s.stats.totalMinutes + plant.minutes,
        streakDays: streak,
        lastDay: today,
      },
    };
  });
}

export function setIvyLee(tasks: string[]): Store {
  return update((s) => ({ ...s, ivyLee: tasks.slice(0, 6) }));
}

export function setFrog(text: string): Store {
  return update((s) => ({ ...s, frog: text }));
}

export function saveCustomTechnique(t: Technique): Store {
  return update((s) => {
    const rest = s.customTechniques.filter((c) => c.id !== t.id);
    return { ...s, customTechniques: [...rest, t] };
  });
}

export function removeCustomTechnique(id: string): Store {
  return update((s) => ({
    ...s,
    customTechniques: s.customTechniques.filter((c) => c.id !== id),
  }));
}

/** Replaces the whole store — used by import, which has already validated. */
export function replaceStore(next: Store): Store {
  return update(() => next);
}
