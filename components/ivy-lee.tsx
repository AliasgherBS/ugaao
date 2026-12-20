'use client';

/* Ugaao — the planning aids. §7.2: a planning technique has no schedule of its own,
   so it gets a short interactive aid and then hands off to a timer. Everything typed
   here is saved locally, like the garden, and goes nowhere. */

import { setFrog, setIvyLee } from '../lib/client/store.ts';
import { useStore } from '../lib/client/use-store.ts';

export function IvyLeeAid() {
  const store = useStore();
  const tasks = store.ivyLee;

  const set = (i: number, value: string) => {
    const next = [...tasks];
    while (next.length < 6) next.push('');
    next[i] = value;
    setIvyLee(next);
  };

  return (
    <div className="aid">
      <p className="aid-label faint">Six things for tomorrow, in order. Saved in this browser.</p>
      <ol className="aid-list">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <li key={i}>
            <span className="aid-num faint">{i + 1}</span>
            <input
              type="text"
              value={tasks[i] ?? ''}
              onChange={(e) => set(i, e.target.value)}
              placeholder={i === 0 ? 'The most important one' : ''}
              aria-label={`Task ${i + 1}`}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}

export function FrogAid() {
  const store = useStore();
  return (
    <div className="aid">
      <p className="aid-label faint">Name the one you are avoiding. Saved in this browser.</p>
      <input
        type="text"
        className="aid-frog"
        value={store.frog}
        onChange={(e) => setFrog(e.target.value)}
        placeholder="The thing you keep not doing"
        aria-label="Your frog"
      />
    </div>
  );
}
