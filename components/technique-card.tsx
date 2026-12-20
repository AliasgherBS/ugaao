/* Ugaao — one technique, read in forty seconds and runnable in one tap. §7.1, §8.3.

   The origin line sits directly under the name, because it is the point: every one
   of these is attributed, and where the attribution is shaky the card says so. */

import type { Technique } from '../lib/types.ts';
import { scheduleSummary } from '../lib/techniques.ts';


export type TechniqueCardProps = {
  technique: Technique;
  /** a link, for the statically generated page */
  href?: string;
  /** a button, for the library on the app page */
  onRun?: () => void;
  onPlan?: () => void;
  compact?: boolean;
  children?: React.ReactNode;
};

export default function TechniqueCard({
  technique: t,
  href,
  onRun,
  onPlan,
  compact = false,
  children,
}: TechniqueCardProps) {
  const shape = scheduleSummary(t);
  return (
    <article className={compact ? 'tcard tcard-compact' : 'tcard'}>
      <h3 className="tcard-name">{t.name}</h3>
      <p className="tcard-origin faint">{t.origin}</p>
      <p className="tcard-shape">{shape}</p>
      <p className="tcard-body">{t.body}</p>
      {t.caveat && (
        <p className="tcard-caveat">
          <span>Not for you if:</span> {t.caveat}
        </p>
      )}
      {children}
      <div className="tcard-actions">
        {t.isPlanning ? (
          onPlan ? (
            <button type="button" className="btn" onClick={onPlan}>
              Pick a timer
            </button>
          ) : (
            <a className="btn" href="/">
              Pick a timer
            </a>
          )
        ) : href ? (
          <a className="btn" href={href}>
            Work this way
          </a>
        ) : (
          <button type="button" className="btn" onClick={onRun}>
            Work this way
          </button>
        )}
      </div>
    </article>
  );
}
