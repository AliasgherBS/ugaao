/* Ugaao — export and import. PLAN.md §9.5.

   There is no account, so losing the browser profile loses the garden. The answer
   is a visible one-tap export and an import that validates before it touches
   anything. A malformed file changes nothing and says one calm line. */

import { z } from 'zod';
import { summarise } from '../stats.ts';
import { SPECIES_IDS } from '../species.ts';
import type { Plant, Store, Technique } from '../types.ts';
import { dayKey } from '../ids.ts';

export const FILE_VERSION = 1;

const plantSchema = z.object({
  id: z.string().min(1),
  species: z.enum(SPECIES_IDS as [string, ...string[]]),
  growth: z.number().min(0).max(1),
  minutes: z.number().int().min(0).max(24 * 60),
  techniqueId: z.string().min(1),
  completed: z.boolean(),
  at: z.number().int().positive(),
});

const phaseSchema = z.object({
  kind: z.enum(['work', 'break']),
  minutes: z.number().int().min(1).max(24 * 60),
  label: z.string(),
});

const techniqueSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  origin: z.string(),
  summary: z.string(),
  body: z.string(),
  caveat: z.string().nullable(),
  phases: z.array(phaseSchema),
  repeats: z.number().int().min(1).max(24),
  longBreak: z.number().int().min(0).max(24 * 60).nullable(),
  isPlanning: z.boolean(),
});

export const gardenFileSchema = z.object({
  app: z.literal('ugaao'),
  version: z.literal(FILE_VERSION),
  exportedAt: z.number().int().positive(),
  garden: z.array(plantSchema),
  customTechniques: z.array(techniqueSchema).optional(),
});

export type GardenFile = z.infer<typeof gardenFileSchema>;

export function toFile(store: Store): GardenFile {
  return {
    app: 'ugaao',
    version: FILE_VERSION,
    exportedAt: Date.now(),
    garden: store.garden,
    customTechniques: store.customTechniques,
  };
}

export function fileName(at: number = Date.now()): string {
  return `ugaao-garden-${dayKey(at)}.json`;
}

/** Merges by plant id. Importing the same file twice changes nothing. */
export function merge(store: Store, file: GardenFile): Store {
  const seen = new Map<string, Plant>();
  for (const p of store.garden) seen.set(p.id, p);
  for (const p of file.garden as Plant[]) if (!seen.has(p.id)) seen.set(p.id, p);
  const garden = [...seen.values()].sort((a, b) => a.at - b.at);

  const techniques = new Map<string, Technique>();
  for (const t of store.customTechniques) techniques.set(t.id, t);
  for (const t of (file.customTechniques ?? []) as Technique[]) {
    if (!techniques.has(t.id)) techniques.set(t.id, t);
  }

  return {
    ...store,
    garden,
    customTechniques: [...techniques.values()],
    stats: summarise(garden),
  };
}

export type ImportResult =
  | { ok: true; store: Store; added: number }
  | { ok: false; message: string };

export function importInto(store: Store, text: string): ImportResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, message: 'That file did not look right. Nothing changed.' };
  }
  const parsed = gardenFileSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: 'That file did not look right. Nothing changed.' };
  }
  const before = store.garden.length;
  const next = merge(store, parsed.data);
  return { ok: true, store: next, added: next.garden.length - before };
}

/** Client-only: triggers the download. */
export function download(file: GardenFile): void {
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName(file.exportedAt);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
