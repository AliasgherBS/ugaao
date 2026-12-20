'use client';

/* Ugaao — ways to work. Every card runs here in a tap. §7.1, §11 */

import TechniqueCard from './technique-card.tsx';
import { FrogAid, IvyLeeAid } from './ivy-lee.tsx';
import { TECHNIQUES } from '../lib/techniques.ts';
import type { Technique } from '../lib/types.ts';

export type LibraryProps = {
  onRun: (t: Technique) => void;
  onPlan: () => void;
};

export default function Library({ onRun, onPlan }: LibraryProps) {
  return (
    <section className="section" id="ways">
      <div className="section-head">
        <h2>Ways to work</h2>
        <p className="faint">
          {TECHNIQUES.length} ways people have worked well. Each one runs here in a tap.
        </p>
      </div>
      <div className="library-grid">
        {TECHNIQUES.map((t) => (
          <TechniqueCard
            key={t.id}
            technique={t}
            onRun={() => onRun(t)}
            onPlan={onPlan}
          >
            {t.id === 'ivy-lee' && <IvyLeeAid />}
            {t.id === 'eat-the-frog' && <FrogAid />}
          </TechniqueCard>
        ))}
      </div>
      <p className="faint library-foot">
        Every origin above is a real citation. Where one could not be verified the card says
        so rather than inventing a story. <a href="/about">More on that</a>.
      </p>
    </section>
  );
}
