/* Ugaao — shared types. PLAN.md §7.2, §9.4. Pure, no browser APIs. */

export type SpeciesId =
  | 'tulsi'
  | 'money-plant'
  | 'cactus'
  | 'sunflower'
  | 'fern'
  | 'jasmine';

export type PhaseKind = 'work' | 'break';

export type Phase = {
  kind: PhaseKind;
  minutes: number;
  label: string;
};

export type Technique = {
  id: string;
  name: string;
  /** who, where, when — verifiable. §7.3 */
  origin: string;
  /** one sentence, max 120 chars */
  summary: string;
  /** 120–180 words */
  body: string;
  /** when it does NOT suit you — always included if true */
  caveat: string | null;
  /** the runnable schedule */
  phases: Phase[];
  /** how many times phases loop before a long break */
  repeats: number;
  /** minutes */
  longBreak: number | null;
  /** true for methods that structure work rather than time it */
  isPlanning: boolean;
  /** true where the method itself, or its origin, is contested. §7.3 rule 4 */
  contested?: boolean;
};

export type Plant = {
  id: string;
  species: SpeciesId;
  /** 0..1 reached */
  growth: number;
  /** actual focused minutes */
  minutes: number;
  techniqueId: string;
  completed: boolean;
  /** epoch ms */
  at: number;
};

export type Ambience = 'forest' | 'rain' | 'quiet';
export type ThemeChoice = 'system' | 'light' | 'dark';

export type Settings = {
  theme: ThemeChoice;
  ambience: Ambience;
  /** 0..1 */
  volume: number;
  defaultSpecies: SpeciesId;
  defaultTechniqueId: string;
  wakeLock: boolean;
};

export type Stats = {
  totalMinutes: number;
  streakDays: number;
  /** YYYY-MM-DD */
  lastDay: string;
};

export type Store = {
  version: 1;
  garden: Plant[];
  settings: Settings;
  customTechniques: Technique[];
  /** the six-task planning aid, max 6 */
  ivyLee: string[];
  frog: string;
  stats: Stats;
};
