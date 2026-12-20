'use client';

/* Ugaao — three questions and a lookup table. §7.5.
   Deliberately not a model call: instant, offline, deterministic, and better. */

import { useState } from 'react';
import { QUESTIONS, recommend, type Answers, type HowLong, type HowSharp, type Shape } from '../lib/recommend.ts';
import type { Technique } from '../lib/types.ts';

export type RecommenderProps = {
  onChoose: (t: Technique) => void;
  onClose: () => void;
};

export default function Recommender({ onChoose, onClose }: RecommenderProps) {
  const [time, setTime] = useState<HowLong | null>(null);
  const [head, setHead] = useState<HowSharp | null>(null);
  const [shape, setShape] = useState<Shape | null>(null);

  const complete = time !== null && head !== null && shape !== null;
  const result = complete ? recommend({ time, head, shape } as Answers) : null;

  return (
    <div className="card recommender">
      <div className="recommender-head">
        <h3>Three questions</h3>
        <button type="button" className="link-btn" onClick={onClose}>
          Close
        </button>
      </div>

      <Row
        prompt={QUESTIONS.time.prompt}
        options={QUESTIONS.time.options}
        value={time}
        onChange={setTime}
      />
      <Row
        prompt={QUESTIONS.head.prompt}
        options={QUESTIONS.head.options}
        value={head}
        onChange={setHead}
      />
      <Row
        prompt={QUESTIONS.shape.prompt}
        options={QUESTIONS.shape.options}
        value={shape}
        onChange={setShape}
      />

      {result && (
        <div className="recommender-result" role="status">
          <p>
            Try <strong>{result.technique.name}</strong>. Or {result.alternative.name} if that
            does not fit.
          </p>
          <p className="faint">{result.why}</p>
          <div className="recommender-actions">
            <button type="button" className="btn" onClick={() => onChoose(result.technique)}>
              {result.technique.isPlanning ? 'Read it' : `Use ${result.technique.name}`}
            </button>
            <a className="btn btn-quiet" href={`/ways/${result.technique.id}`}>
              What is it?
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

function Row<T extends string>({
  prompt,
  options,
  value,
  onChange,
}: {
  prompt: string;
  options: readonly { value: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="recommender-row">
      <legend className="faint">{prompt}</legend>
      <div className="segmented">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className={o.value === value ? 'seg is-on' : 'seg'}
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
