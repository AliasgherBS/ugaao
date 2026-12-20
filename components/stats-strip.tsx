'use client';

/* Ugaao — two numbers, stated plainly. No congratulation. */

import { totalLabel } from '../lib/stats.ts';
import type { Stats } from '../lib/types.ts';

export default function StatsStrip({ stats, today }: { stats: Stats; today: number }) {
  if (stats.totalMinutes === 0 && stats.streakDays === 0) return null;
  return (
    <div className="stats-strip faint">
      {stats.streakDays > 0 && <span>{stats.streakDays} days in a row</span>}
      <span>{totalLabel(stats.totalMinutes)}</span>
      {today > 0 && <span>{today} today</span>}
    </div>
  );
}
