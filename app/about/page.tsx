import type { Metadata } from 'next';
import { TECHNIQUES } from '../../lib/techniques.ts';

export const metadata: Metadata = {
  title: 'How it works',
  description:
    'How Ugaao knows you left the tab, where your garden lives, and where the techniques come from.',
};

export default function About() {
  const unclear = TECHNIQUES.filter((t) => /^origin unclear/i.test(t.origin));
  const contested = TECHNIQUES.filter((t) => t.contested);

  return (
    <main className="shell">
      <header className="topbar">
        <a className="wordmark" href="/">
          uga<span>a</span>o
        </a>
        <a className="btn btn-quiet btn-small" href="/">
          Open the timer
        </a>
      </header>

      <article className="prose">
        <h1>How it works</h1>

        <p>
          Ugaao is a focus timer that runs in a browser tab. You pick a plant, pick a way of
          working, and press start. The plant grows while you stay in the tab and stops
          growing when you leave it.
        </p>

        <p className="honesty">
          We can tell when you leave this tab. We cannot tell what you do on your phone, and
          we are not going to pretend otherwise.
        </p>

        <p>
          Leaving is forgiven for twenty seconds, silently, in both directions — a glance at
          a bookmark bar or a notification costs you nothing. Past that, the plant droops, the
          timer freezes and the sound stops. When you come back it lifts again and the clock
          resumes. The time you were away is lost. The plant is not. Nothing here dies, and
          nothing scolds you: a session you stopped at nine minutes is kept as a half-grown
          plant that honestly records nine minutes.
        </p>

        <p>
          The time is computed from the clock, not counted in ticks, so a tab left in the
          background for twenty minutes comes back showing the right number.
        </p>

        <h2>Where your garden lives</h2>

        <p>
          In this browser, and nowhere else. There is no account, no sign-up and no server:
          the whole app is a static page and everything it remembers is stored by your own
          browser, on your own machine. Nothing leaves it. We could not read your garden if we
          wanted to.
        </p>

        <p>
          After the page has loaded, Ugaao makes no network requests at all. The sound is not
          downloaded — it is synthesised in the browser out of filtered noise, which is why
          there is not a single audio file in this project and why the forest never repeats
          itself.
        </p>

        <p>
          The cost of having no account is that clearing your browser data clears your garden.
          So there is an <strong>Export garden</strong> button under the garden that saves a
          small file, and an <strong>Import</strong> that reads it back — in this browser or
          any other.
        </p>

        <h2>Where these techniques come from</h2>

        <p>
          Every technique in the library is attributed to a real, checkable source: a named
          person, a book, a paper or a company, with a date. It is very easy to attach an
          invented folk origin to a productivity method, and a confidently wrong cultural
          claim is worse than no claim, so we do not make any. Nothing here is described as
          ancient wisdom from anywhere.
        </p>

        {unclear.length > 0 && (
          <p>
            Where we could not verify an origin, the card says{' '}
            <em>Origin unclear</em> and gives what is actually known instead:{' '}
            {unclear.map((t) => t.name).join(', ')}.
          </p>
        )}

        <p>
          Where a method or its story is contested, the card says so in a line rather than
          quietly repeating it: {contested.map((t) => t.name).join(', ')}. The Ivy Lee story
          has no primary source anyone has produced. The ninety-minute waking cycle is
          disputed. Mark Twain almost certainly never said anything about frogs.
        </p>

        <h2>What it does not do</h2>

        <p>
          No accounts, no sync, no friends, no leaderboards, no task lists, no reporting, and
          no blocking of other websites — a browser tab cannot do that, and pretending
          otherwise would be dishonest. There is no artificial intelligence in it either: the
          recommender is a lookup table with eighteen cells, which is faster, free, works
          offline and gives a better answer.
        </p>

        <p className="faint">
          Ugaao — اگاؤ, &ldquo;grow it&rdquo;. Built by team Aalo&rsquo;es.
        </p>
      </article>
    </main>
  );
}
