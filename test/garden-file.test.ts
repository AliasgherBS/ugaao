/* W15 — export and import. A garden exported from one browser imports into another,
   and a malformed file is rejected without changing anything. §9.5 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { defaultStore } from '../lib/client/store.ts';
import { fileName, importInto, merge, toFile } from '../lib/client/garden-file.ts';
import { summarise } from '../lib/stats.ts';
import type { Plant, Store } from '../lib/types.ts';

const DAY = 86_400_000;

function noon(offsetDays: number): number {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return d.getTime() + offsetDays * DAY;
}

function plant(id: string, at: number, minutes = 25): Plant {
  return {
    id,
    species: 'fern',
    growth: 1,
    minutes,
    techniqueId: 'pomodoro',
    completed: true,
    at,
  };
}

function storeWith(...plants: Plant[]): Store {
  const s = defaultStore();
  s.garden = plants;
  s.stats = summarise(plants);
  return s;
}

describe('export', () => {
  test('writes a file that says what it is', () => {
    const file = toFile(storeWith(plant('a', noon(0))));
    assert.equal(file.app, 'ugaao');
    assert.equal(file.version, 1);
    assert.equal(file.garden.length, 1);
  });

  test('the name carries the date', () => {
    assert.match(fileName(noon(0)), /^ugaao-garden-\d{4}-\d{2}-\d{2}\.json$/);
  });
});

describe('import', () => {
  test('a garden from another browser arrives whole', () => {
    const theirs = toFile(storeWith(plant('a', noon(-2)), plant('b', noon(-1))));
    const mine = storeWith(plant('c', noon(0)));
    const result = importInto(mine, JSON.stringify(theirs));
    assert.ok(result.ok);
    if (!result.ok) return;
    assert.equal(result.store.garden.length, 3);
    assert.equal(result.added, 2);
    assert.deepEqual(
      result.store.garden.map((p) => p.id),
      ['a', 'b', 'c'],
      'merged and sorted oldest first',
    );
  });

  test('importing the same file twice changes nothing the second time', () => {
    const file = JSON.stringify(toFile(storeWith(plant('a', noon(0)))));
    const first = importInto(defaultStore(), file);
    assert.ok(first.ok);
    if (!first.ok) return;
    const second = importInto(first.store, file);
    assert.ok(second.ok);
    if (!second.ok) return;
    assert.equal(second.added, 0);
    assert.equal(second.store.garden.length, 1);
  });

  test('a plant already here is never replaced by the imported copy', () => {
    const mine = storeWith(plant('a', noon(0), 25));
    const theirs = toFile(storeWith(plant('a', noon(0), 9)));
    const result = importInto(mine, JSON.stringify(theirs));
    assert.ok(result.ok);
    if (!result.ok) return;
    assert.equal(result.store.garden[0].minutes, 25);
  });

  test('stats are recomputed from the plants, not taken from the file', () => {
    const theirs = toFile(storeWith(plant('a', noon(-1), 30), plant('b', noon(0), 20)));
    const result = importInto(defaultStore(), JSON.stringify(theirs));
    assert.ok(result.ok);
    if (!result.ok) return;
    assert.equal(result.store.stats.totalMinutes, 50);
    assert.equal(result.store.stats.streakDays, 2);
  });

  test('custom techniques come across too', () => {
    const mine = defaultStore();
    const theirs = toFile({
      ...defaultStore(),
      customTechniques: [
        {
          id: 'custom-1',
          name: 'Mine',
          origin: 'Yours.',
          summary: '',
          body: '',
          caveat: null,
          phases: [{ kind: 'work', minutes: 40, label: 'focus' }],
          repeats: 1,
          longBreak: null,
          isPlanning: false,
        },
      ],
    });
    const result = importInto(mine, JSON.stringify(theirs));
    assert.ok(result.ok);
    if (!result.ok) return;
    assert.equal(result.store.customTechniques.length, 1);
  });
});

describe('a bad file changes nothing', () => {
  const mine = storeWith(plant('a', noon(0)));
  const bad: [string, string][] = [
    ['not json', 'this is not json at all'],
    ['another app', JSON.stringify({ app: 'forest', version: 1, exportedAt: 1, garden: [] })],
    ['no version', JSON.stringify({ app: 'ugaao', exportedAt: 1, garden: [] })],
    ['garden is not a list', JSON.stringify({ app: 'ugaao', version: 1, exportedAt: 1, garden: {} })],
    [
      'a plant with an unknown species',
      JSON.stringify({
        app: 'ugaao',
        version: 1,
        exportedAt: 1,
        garden: [{ ...plant('x', noon(0)), species: 'triffid' }],
      }),
    ],
    [
      'a plant with a growth out of range',
      JSON.stringify({
        app: 'ugaao',
        version: 1,
        exportedAt: 1,
        garden: [{ ...plant('x', noon(0)), growth: 4 }],
      }),
    ],
    ['an empty string', ''],
    ['a bare array', JSON.stringify([plant('x', noon(0))])],
  ];

  for (const [name, text] of bad) {
    test(name, () => {
      const result = importInto(mine, text);
      assert.equal(result.ok, false);
      if (result.ok) return;
      assert.equal(result.message, 'That file did not look right. Nothing changed.');
      assert.equal(mine.garden.length, 1, 'and the garden here is untouched');
    });
  }
});

describe('merge is pure', () => {
  test('it does not mutate the store it was given', () => {
    const mine = storeWith(plant('a', noon(0)));
    const before = mine.garden.length;
    merge(mine, toFile(storeWith(plant('b', noon(-1)))));
    assert.equal(mine.garden.length, before);
  });
});
