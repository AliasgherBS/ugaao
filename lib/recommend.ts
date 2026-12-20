/* Ugaao — the recommender. PLAN.md §7.5.

   Rule-based on purpose, and that is a decision rather than a shortcut. Three
   questions with three, three and two answers make eighteen combinations. A lookup
   table over eighteen cases is instant, free, offline, deterministic and testable,
   and gives a better answer than a model would. Do not replace it with an AI call. */

import type { Technique } from './types.ts';
import { TECHNIQUES, techniqueById } from './techniques.ts';

export type HowLong = 'short' | 'medium' | 'long';
export type HowSharp = 'scattered' | 'ok' | 'sharp';
export type Shape = 'one' | 'many';

export type Answers = { time: HowLong; head: HowSharp; shape: Shape };

export type Recommendation = {
  technique: Technique;
  alternative: Technique;
  why: string;
};

export const QUESTIONS = {
  time: {
    prompt: 'How long do you have?',
    options: [
      { value: 'short' as const, label: 'Under an hour' },
      { value: 'medium' as const, label: 'A couple of hours' },
      { value: 'long' as const, label: 'Most of the day' },
    ],
  },
  head: {
    prompt: 'How is your head today?',
    options: [
      { value: 'scattered' as const, label: 'Scattered' },
      { value: 'ok' as const, label: 'All right' },
      { value: 'sharp' as const, label: 'Sharp' },
    ],
  },
  shape: {
    prompt: 'One big thing, or many small ones?',
    options: [
      { value: 'one' as const, label: 'One big thing' },
      { value: 'many' as const, label: 'Many small ones' },
    ],
  },
};

type Cell = [first: string, alternative: string, why: string];

/* time → head → shape */
const TABLE: Record<HowLong, Record<HowSharp, Record<Shape, Cell>>> = {
  short: {
    scattered: {
      one: ['kaizen', 'pomodoro', 'On a scattered day the problem is starting, so start small.'],
      many: ['two-minute-rule', 'kaizen', 'Clear the small things in one pass before they pile up.'],
    },
    ok: {
      one: ['pomodoro', 'timeboxing', 'A short promise is easy to keep, and you have time for one.'],
      many: ['timeboxing', 'pomodoro', 'Small tasks expand to fill the time; give each one a box.'],
    },
    sharp: {
      one: ['timeboxing', 'pomodoro', 'You are sharp and short of time: fix the time, let the scope move.'],
      many: ['two-minute-rule', 'timeboxing', 'Sharp and short is the right state for clearing a backlog.'],
    },
  },
  medium: {
    scattered: {
      one: ['pomodoro', 'kaizen', 'Twenty-five minutes is a small enough promise for a bad day.'],
      many: ['pomodoro', 'timeboxing', 'Short cycles give you a stopping point every half hour.'],
    },
    ok: {
      one: ['fifty-two-seventeen', 'pomodoro', 'Long enough for a run-up, short enough to finish before attention drains.'],
      many: ['pomodoro', 'timeboxing', 'Many small things suit many small blocks.'],
    },
    sharp: {
      one: ['flowtime', 'deep-block', 'You are flying. A bell at twenty-five minutes would only interrupt you.'],
      many: ['timeboxing', 'fifty-two-seventeen', 'Decide what each one gets before you start, and hold to it.'],
    },
  },
  long: {
    scattered: {
      one: ['eat-the-frog', 'pomodoro', 'All day and one dreaded thing: do it first, before anything easier reaches you.'],
      many: ['ivy-lee', 'pomodoro', 'Six things, in order, decided before you start.'],
    },
    ok: {
      one: ['fifty-two-seventeen', 'deep-block', 'A whole day is a sequence of blocks, not one long push.'],
      many: ['ivy-lee', 'fifty-two-seventeen', 'The hard part of a long day is the order. Fix that first.'],
    },
    sharp: {
      one: ['deep-block', 'flowtime', 'One long block for work that costs something to start.'],
      many: ['ultradian', 'timeboxing', 'Long blocks with real breaks, three times across the day.'],
    },
  },
};

export function recommend(answers: Answers): Recommendation {
  const cell = TABLE[answers.time][answers.head][answers.shape];
  const technique = techniqueById(cell[0]);
  const alternative = techniqueById(cell[1]);
  if (!technique || !alternative) {
    // Unreachable: the table is checked by test/recommend.test.ts.
    return { technique: TECHNIQUES[0], alternative: TECHNIQUES[1], why: '' };
  }
  return { technique, alternative, why: cell[2] };
}

/** Every combination, for the test. */
export function allAnswers(): Answers[] {
  const out: Answers[] = [];
  for (const time of ['short', 'medium', 'long'] as HowLong[]) {
    for (const head of ['scattered', 'ok', 'sharp'] as HowSharp[]) {
      for (const shape of ['one', 'many'] as Shape[]) out.push({ time, head, shape });
    }
  }
  return out;
}
