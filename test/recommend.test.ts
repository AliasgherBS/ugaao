/* W12 — the recommender. Every input combination of the three questions. §14.1 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { QUESTIONS, allAnswers, recommend } from '../lib/recommend.ts';
import { TECHNIQUES } from '../lib/techniques.ts';

const COMBINATIONS =
  QUESTIONS.time.options.length * QUESTIONS.head.options.length * QUESTIONS.shape.options.length;

describe('every combination', () => {
  test('there are eighteen of them, and the table covers all eighteen', () => {
    assert.equal(COMBINATIONS, 18);
    assert.equal(allAnswers().length, 18);
    assert.equal(new Set(allAnswers().map((a) => `${a.time}/${a.head}/${a.shape}`)).size, 18);
  });

  for (const answers of allAnswers()) {
    const name = `${answers.time} · ${answers.head} · ${answers.shape}`;
    test(`${name} returns a technique and a different alternative`, () => {
      const r = recommend(answers);
      assert.ok(r.technique, 'a suggestion');
      assert.ok(r.alternative, 'an alternative');
      assert.notEqual(r.technique.id, r.alternative.id, 'the alternative is actually different');
      assert.ok(
        TECHNIQUES.some((t) => t.id === r.technique.id),
        'the suggestion is a real technique from the library',
      );
      assert.ok(
        TECHNIQUES.some((t) => t.id === r.alternative.id),
        'the alternative is a real technique from the library',
      );
      assert.ok(r.why.length > 20 && r.why.endsWith('.'), 'and a reason worth reading');
    });
  }
});

describe('the answers are sensible, not arbitrary', () => {
  test('a scattered head is never sent to a ninety-minute block', () => {
    for (const a of allAnswers().filter((x) => x.head === 'scattered')) {
      const r = recommend(a);
      const minutes = r.technique.phases[0]?.minutes ?? 0;
      assert.ok(minutes <= 52, `${a.time}/${a.shape} suggested ${r.technique.name}`);
    }
  });

  test('under an hour is never given a schedule that cannot finish in one', () => {
    for (const a of allAnswers().filter((x) => x.time === 'short')) {
      const r = recommend(a);
      const first = r.technique.phases[0]?.minutes ?? 0;
      assert.ok(first <= 52, `${a.head}/${a.shape} suggested ${r.technique.name}`);
    }
  });

  test('many small things are never sent to Flowtime or a deep block', () => {
    for (const a of allAnswers().filter((x) => x.shape === 'many')) {
      const r = recommend(a);
      assert.ok(
        !['flowtime', 'deep-block'].includes(r.technique.id),
        `${a.time}/${a.head} suggested ${r.technique.name}`,
      );
    }
  });

  test('a whole day with a sharp head gets the long blocks', () => {
    assert.equal(recommend({ time: 'long', head: 'sharp', shape: 'one' }).technique.id, 'deep-block');
    assert.equal(recommend({ time: 'long', head: 'sharp', shape: 'many' }).technique.id, 'ultradian');
  });

  test('the shortest, most scattered case gets the smallest possible step', () => {
    assert.equal(recommend({ time: 'short', head: 'scattered', shape: 'one' }).technique.id, 'kaizen');
  });

  test('it is deterministic', () => {
    const a = { time: 'medium', head: 'ok', shape: 'one' } as const;
    assert.equal(recommend(a).technique.id, recommend(a).technique.id);
    assert.equal(recommend(a).technique.id, 'fifty-two-seventeen');
  });

  test('the whole library is reachable except the cards that are only reading', () => {
    const suggested = new Set<string>();
    for (const a of allAnswers()) {
      const r = recommend(a);
      suggested.add(r.technique.id);
      suggested.add(r.alternative.id);
    }
    const unreachable = TECHNIQUES.filter((t) => !suggested.has(t.id)).map((t) => t.id);
    assert.deepEqual(unreachable, ['pareto'], 'only the 80/20 card, which is not a schedule');
  });
});
