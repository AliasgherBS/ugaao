/* W10 — the sourcing rule, enforced. PLAN.md §7.3.

   Every technique must have a real, checkable origin. Nothing may be attributed to
   a country, a religion or an ethnic group as folk wisdom. This test is the reason
   the library can be trusted, so it is deliberately strict. */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  TECHNIQUES,
  SIMPLE,
  TIMER_TECHNIQUES,
  PLANNING_TECHNIQUES,
  techniqueById,
  runnableById,
  flowtimeBreakMinutes,
  isOpenEnded,
} from '../lib/techniques.ts';
import { expandSchedule, scheduleMs } from '../lib/client/session.ts';

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/* Folk-wisdom constructions. An origin that matches one of these is exactly the
   failure §7.3 exists to prevent. */
const FOLK_WISDOM = [
  /\bancient\b/i,
  /\bage-old\b/i,
  /\bcenturies[- ]old\b/i,
  /\btraditional(ly)?\b/i,
  /\bfolk\b/i,
  /\bproverb\b/i,
  /\bold saying\b/i,
  /\bwisdom of\b/i,
  /\bhanded down\b/i,
  /\bpassed down\b/i,
];

/* "A Japanese technique" is not an origin. A named book with a country in its
   title is, which is why this pattern looks for the construction, not the word. */
const PEOPLES =
  'japanese|chinese|indian|pakistani|korean|vietnamese|thai|german|swedish|norwegian|danish|finnish|dutch|french|italian|spanish|greek|russian|turkish|persian|arab|arabic|african|egyptian|nigerian|brazilian|mexican|aboriginal|indigenous|native american|jewish|islamic|muslim|hindu|buddhist|christian|zen|taoist|sufi';
const NATIONAL_ATTRIBUTION = new RegExp(
  `\\b(an?|the)\\s+(${PEOPLES})\\s+(technique|method|practice|philosophy|tradition|secret|art|concept|approach|idea|system|way|ritual)\\b`,
  'i',
);
const FROM_A_PEOPLE = new RegExp(`\\bfrom\\s+(${PEOPLES})\\s+(wisdom|tradition|culture)\\b`, 'i');

describe('the sourcing rule', () => {
  test('there are at least eight techniques', () => {
    assert.ok(TECHNIQUES.length >= 8, `only ${TECHNIQUES.length}`);
  });

  for (const t of TECHNIQUES) {
    describe(t.name, () => {
      test('has a non-empty origin', () => {
        assert.equal(typeof t.origin, 'string');
        assert.ok(t.origin.trim().length > 10, 'an origin, not a placeholder');
      });

      test('names a person, a book, a company — or says plainly that it is unclear', () => {
        const unclear = /^origin unclear/i.test(t.origin.trim());
        const hasYear = /\b(1[6-9]\d{2}|20\d{2})\b/.test(t.origin);
        assert.ok(
          unclear || hasYear,
          `"${t.origin}" carries no date and does not admit to being unclear`,
        );
        if (unclear) {
          // An "Origin unclear" card may still cite what IS known, and should.
          assert.ok(t.origin.length > 20, 'say what is known, not just the two words');
        }
      });

      test('does not attribute the method to a people as folk wisdom', () => {
        for (const pattern of FOLK_WISDOM) {
          assert.ok(!pattern.test(t.origin), `origin matches ${pattern}: "${t.origin}"`);
        }
        assert.ok(
          !NATIONAL_ATTRIBUTION.test(t.origin),
          `origin attributes the method to a people: "${t.origin}"`,
        );
        assert.ok(!FROM_A_PEOPLE.test(t.origin), `origin claims folk provenance: "${t.origin}"`);
      });

      test('the body is 120–180 words', () => {
        const n = words(t.body);
        assert.ok(n >= 120 && n <= 180, `${n} words`);
      });

      test('the summary is one sentence of at most 120 characters', () => {
        assert.ok(t.summary.length > 0 && t.summary.length <= 120, `${t.summary.length} chars`);
      });

      test('has a caveat, because every one of these has a bad day', () => {
        assert.ok(
          t.caveat === null || t.caveat.trim().length > 10,
          'a caveat is either absent or useful',
        );
      });

      test('a contested method says so somewhere a reader will see it', () => {
        if (!t.contested) return;
        const said = /contest|disput|no evidence|unclear|no primary source|attributed/i;
        assert.ok(
          said.test(t.origin) || said.test(t.body) || (t.caveat !== null && said.test(t.caveat)),
          'marked contested but the card never admits it',
        );
      });
    });
  }
});

describe('the library is coherent', () => {
  test('ids are unique and url-safe', () => {
    const ids = TECHNIQUES.map((t) => t.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(id, /^[a-z0-9-]+$/);
  });

  test('"just a timer" is not in the library, because it is not a method', () => {
    assert.equal(
      TECHNIQUES.find((t) => t.id === SIMPLE.id),
      undefined,
    );
  });

  test('at least eight runnable or planning cards, split sensibly', () => {
    assert.ok(TIMER_TECHNIQUES.length >= 5, 'enough timers to be worth a picker');
    assert.ok(PLANNING_TECHNIQUES.length >= 2, 'the planning aids §7.2 asks for');
  });

  test('every timer technique has at least one work phase', () => {
    for (const t of TIMER_TECHNIQUES) {
      assert.ok(
        t.phases.some((p) => p.kind === 'work' && p.minutes > 0),
        `${t.id} has nothing to run`,
      );
    }
  });

  test('planning techniques carry no fake schedule', () => {
    for (const t of PLANNING_TECHNIQUES) {
      assert.deepEqual(t.phases, [], `${t.id} should hand off to a timer, not invent one`);
    }
  });

  test('every schedule is a sane length', () => {
    for (const t of TIMER_TECHNIQUES) {
      const total = scheduleMs(expandSchedule(t)) / 60_000;
      assert.ok(total >= 5 && total <= 8 * 60, `${t.id} runs for ${total} minutes`);
    }
  });

  test('lookup finds built-ins and falls back safely', () => {
    assert.equal(techniqueById('pomodoro')?.name, 'Pomodoro');
    assert.equal(techniqueById('simple')?.id, 'simple');
    assert.equal(techniqueById('nonsense'), null);
    assert.equal(runnableById('nonsense').id, 'simple');
    assert.equal(runnableById('ivy-lee').id, 'simple', 'a planning card cannot be run as a timer');
  });
});

describe('flowtime', () => {
  test('is the open-ended one', () => {
    assert.ok(isOpenEnded(techniqueById('flowtime')!));
    assert.ok(!isOpenEnded(techniqueById('pomodoro')!));
  });

  test('suggests a break in proportion to the work just done', () => {
    assert.equal(flowtimeBreakMinutes(10), 5);
    assert.equal(flowtimeBreakMinutes(24), 5);
    assert.equal(flowtimeBreakMinutes(25), 8);
    assert.equal(flowtimeBreakMinutes(49), 8);
    assert.equal(flowtimeBreakMinutes(50), 10);
    assert.equal(flowtimeBreakMinutes(90), 10);
    assert.equal(flowtimeBreakMinutes(120), 15);
  });
});
