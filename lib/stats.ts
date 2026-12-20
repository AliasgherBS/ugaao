/* Ugaao — stats derived from the garden. Pure. */

import { dayKey, daysBetween } from './ids.ts';
import type { Plant, Stats } from './types.ts';

/** Plants grouped by the user's own local day, newest day first. */
export function byDay(garden: Plant[]): { day: string; plants: Plant[] }[] {
  const map = new Map<string, Plant[]>();
  for (const p of garden) {
    const key = dayKey(p.at);
    const list = map.get(key);
    if (list) list.push(p);
    else map.set(key, [p]);
  }
  return [...map.entries()]
    .map(([day, plants]) => ({ day, plants: plants.slice().sort((a, b) => b.at - a.at) }))
    .sort((a, b) => (a.day < b.day ? 1 : -1));
}

/** Recomputed from the plants themselves, which is more honest than trusting a file. */
export function summarise(garden: Plant[]): Stats {
  if (garden.length === 0) return { totalMinutes: 0, streakDays: 0, lastDay: '' };
  const totalMinutes = garden.reduce((sum, p) => sum + p.minutes, 0);
  const days = [...new Set(garden.map((p) => dayKey(p.at)))].sort();
  const lastDay = days[days.length - 1];
  let streak = 1;
  for (let i = days.length - 1; i > 0; i--) {
    if (daysBetween(days[i - 1], days[i]) === 1) streak++;
    else break;
  }
  return { totalMinutes, streakDays: streak, lastDay };
}

/** "3 hours altogether", or minutes while that is still the truthful unit. */
export function totalLabel(totalMinutes: number): string {
  if (totalMinutes < 60) return `${totalMinutes} minutes altogether`;
  const hours = totalMinutes / 60;
  const shown = hours < 10 ? Math.round(hours * 10) / 10 : Math.round(hours);
  return `${shown} hours altogether`;
}
