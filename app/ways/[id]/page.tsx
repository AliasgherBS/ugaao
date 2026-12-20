import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TechniqueCard from '../../../components/technique-card.tsx';
import { TECHNIQUES } from '../../../lib/techniques.ts';

type Params = { params: Promise<{ id: string }> };

/* The eleven ids are the only ones there will ever be, so anything else is a 404
   rather than a server render. */
export const dynamicParams = false;

export function generateStaticParams() {
  return TECHNIQUES.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const t = TECHNIQUES.find((x) => x.id === id);
  if (!t) return { title: 'Not found' };
  return {
    title: t.name,
    description: `${t.summary} ${t.origin}`,
    openGraph: { title: `${t.name} — Ugaao`, description: t.summary },
  };
}

export default async function WayPage({ params }: Params) {
  const { id } = await params;
  const t = TECHNIQUES.find((x) => x.id === id);
  if (!t) notFound();

  return (
    <main className="shell">
      <header className="topbar">
        <a className="wordmark" href="/">
          uga<span>a</span>o
        </a>
        <a className="btn btn-quiet btn-small" href="/#ways">
          All ways to work
        </a>
      </header>
      <div className="way-page">
        <TechniqueCard technique={t} href={`/?t=${t.id}`} />
        <p className="faint way-foot">
          Ugaao is a focus timer that runs in a browser tab. Pick a plant, pick a way of
          working, and stay in the tab. <a href="/">Open it</a>.
        </p>
      </div>
    </main>
  );
}
