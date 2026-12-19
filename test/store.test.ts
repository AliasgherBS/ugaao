/* W3 — the store. Migration, corruption, quota exceeded, storage disabled entirely. */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import {
  STORAGE_KEY,
  defaultStore,
  migrate,
  load,
  getStore,
  update,
  flush,
  isPersistent,
  wasCorrupt,
  addPlant,
  setSettings,
  __resetForTests,
} from '../lib/client/store.ts';
import type { Plant } from '../lib/types.ts';

class FakeStorage {
  map = new Map<string, string>();
  throwOnWrite = false;
  throwOnRead = false;
  writes = 0;

  getItem(k: string): string | null {
    if (this.throwOnRead) throw new Error('read blocked');
    return this.map.has(k) ? (this.map.get(k) as string) : null;
  }
  setItem(k: string, v: string): void {
    if (this.throwOnWrite) {
      const e = new Error('QuotaExceededError');
      e.name = 'QuotaExceededError';
      throw e;
    }
    this.writes += 1;
    this.map.set(k, v);
  }
  removeItem(k: string): void {
    this.map.delete(k);
  }
  clear(): void {
    this.map.clear();
  }
  key(): string | null {
    return null;
  }
  get length(): number {
    return this.map.size;
  }
}

function install(storage: FakeStorage | undefined) {
  Object.defineProperty(globalThis, 'localStorage', {
    value: storage,
    configurable: true,
    writable: true,
  });
}

function plant(at: number, minutes = 25): Plant {
  return {
    id: 'p' + at,
    species: 'tulsi',
    growth: 1,
    minutes,
    techniqueId: 'pomodoro',
    completed: true,
    at,
  };
}

const DAY = 86_400_000;
/** Noon on a fixed local day, so day boundaries never depend on the test clock. */
function noon(offsetDays: number): number {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return d.getTime() + offsetDays * DAY;
}

beforeEach(() => {
  __resetForTests();
  install(new FakeStorage());
});

describe('migrate', () => {
  test('an empty object becomes a usable default store', () => {
    const s = migrate({});
    assert.equal(s.version, 1);
    assert.deepEqual(s.garden, []);
    assert.equal(s.settings.volume, 0.4);
  });

  test('rejects things that are not objects', () => {
    assert.throws(() => migrate(null));
    assert.throws(() => migrate('nope'));
    assert.throws(() => migrate([1, 2, 3]));
    assert.throws(() => migrate(42));
  });

  test('keeps good plants and drops broken ones', () => {
    const s = migrate({
      version: 1,
      garden: [
        plant(5),
        { id: 'x', species: 'not-a-plant', at: 1 },
        { species: 'tulsi', at: 1 },
        null,
        'rubbish',
        plant(1),
      ],
    });
    assert.equal(s.garden.length, 2);
    assert.deepEqual(
      s.garden.map((p) => p.at),
      [1, 5],
      'surviving plants are sorted oldest first',
    );
  });

  test('clamps growth and volume into range', () => {
    const s = migrate({
      garden: [{ ...plant(1), growth: 9 }],
      settings: { volume: -3 },
    });
    assert.equal(s.garden[0].growth, 1);
    assert.equal(s.settings.volume, 0);
  });

  test('ignores unknown settings values and keeps the defaults', () => {
    const s = migrate({ settings: { theme: 'neon', ambience: 'jazz', defaultSpecies: 'oak' } });
    assert.equal(s.settings.theme, 'system');
    assert.equal(s.settings.ambience, 'forest');
    assert.equal(s.settings.defaultSpecies, 'tulsi');
  });

  test('a store from a future version keeps what this build understands', () => {
    const s = migrate({ version: 99, garden: [plant(3)], stats: { totalMinutes: 60 } });
    assert.equal(s.version, 1);
    assert.equal(s.garden.length, 1);
    assert.equal(s.stats.totalMinutes, 60);
  });

  test('caps the Ivy Lee list at six', () => {
    const s = migrate({ ivyLee: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] });
    assert.equal(s.ivyLee.length, 6);
  });

  test('drops custom techniques with no phases', () => {
    const s = migrate({
      customTechniques: [
        { id: 'ok', phases: [{ kind: 'work', minutes: 10, label: 'focus' }] },
        { id: 'empty', phases: [] },
        { phases: [{ kind: 'work', minutes: 10 }] },
      ],
    });
    assert.equal(s.customTechniques.length, 1);
    assert.equal(s.customTechniques[0].id, 'ok');
  });
});

describe('load', () => {
  test('reads a stored store back', () => {
    const s = new FakeStorage();
    const saved = defaultStore();
    saved.garden.push(plant(10));
    s.map.set(STORAGE_KEY, JSON.stringify(saved));
    install(s);
    const loaded = load();
    assert.equal(loaded.garden.length, 1);
    assert.equal(wasCorrupt(), false);
  });

  test('a corrupt store resets cleanly instead of crashing', () => {
    const s = new FakeStorage();
    s.map.set(STORAGE_KEY, '{ this is not json');
    install(s);
    const loaded = load();
    assert.deepEqual(loaded.garden, []);
    assert.equal(wasCorrupt(), true, 'the app can say one calm line about it');
    assert.equal(s.map.has(STORAGE_KEY), false, 'the bad value is cleared');
  });

  test('a store that is valid JSON but the wrong shape also resets', () => {
    const s = new FakeStorage();
    s.map.set(STORAGE_KEY, '"a string"');
    install(s);
    assert.deepEqual(load().garden, []);
    assert.equal(wasCorrupt(), true);
  });

  test('works with localStorage missing entirely', () => {
    install(undefined);
    const loaded = load();
    assert.equal(loaded.version, 1);
    assert.equal(isPersistent(), false, 'and knows it is not saving');
  });

  test('works when reading throws', () => {
    const s = new FakeStorage();
    s.throwOnRead = true;
    install(s);
    assert.equal(load().version, 1);
    assert.equal(isPersistent(), false);
  });

  test('reports non-persistent when writes are refused', () => {
    const s = new FakeStorage();
    s.throwOnWrite = true;
    install(s);
    load();
    assert.equal(isPersistent(), false);
  });
});

describe('writing', () => {
  test('update emits to subscribers and flush persists', () => {
    const s = new FakeStorage();
    install(s);
    load();
    setSettings({ volume: 0.8 });
    flush();
    const raw = JSON.parse(s.map.get(STORAGE_KEY) as string);
    assert.equal(raw.settings.volume, 0.8);
  });

  test('writes are debounced — many updates, one write', async () => {
    const s = new FakeStorage();
    install(s);
    load();
    s.writes = 0;
    for (let i = 0; i < 20; i++) update((cur) => ({ ...cur, frog: 'task ' + i }));
    assert.equal(s.writes, 0, 'nothing written yet');
    flush();
    assert.equal(s.writes, 1, 'exactly one write for twenty updates');
    assert.equal(JSON.parse(s.map.get(STORAGE_KEY) as string).frog, 'task 19');
  });

  test('quota exceeded does not throw and the store still works in memory', () => {
    const s = new FakeStorage();
    install(s);
    load();
    s.throwOnWrite = true;
    setSettings({ volume: 0.1 });
    assert.doesNotThrow(() => flush());
    assert.equal(isPersistent(), false);
    assert.equal(getStore().settings.volume, 0.1, 'memory is still correct');
  });

  test('the whole app works with storage disabled', () => {
    install(undefined);
    load();
    addPlant(plant(noon(0)));
    assert.doesNotThrow(() => flush());
    assert.equal(getStore().garden.length, 1);
    assert.equal(getStore().stats.totalMinutes, 25);
  });
});

describe('streaks', () => {
  test('a first session starts the streak at one', () => {
    load();
    addPlant(plant(noon(0)));
    assert.equal(getStore().stats.streakDays, 1);
  });

  test('two sessions on the same day do not count twice', () => {
    load();
    addPlant(plant(noon(0)));
    addPlant(plant(noon(0) + 3600_000));
    assert.equal(getStore().stats.streakDays, 1);
    assert.equal(getStore().stats.totalMinutes, 50);
  });

  test('consecutive days extend the streak', () => {
    load();
    addPlant(plant(noon(-2)));
    addPlant(plant(noon(-1)));
    addPlant(plant(noon(0)));
    assert.equal(getStore().stats.streakDays, 3);
  });

  test('a missed day starts again at one', () => {
    load();
    addPlant(plant(noon(-5)));
    addPlant(plant(noon(-4)));
    addPlant(plant(noon(0)));
    assert.equal(getStore().stats.streakDays, 1);
  });
});
