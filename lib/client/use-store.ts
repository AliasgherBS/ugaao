'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Store } from '../types.ts';
import { defaultStore, getStore, subscribe, flush } from './store.ts';

/* A stable snapshot for the prerender and for hydration. The real store is read
   straight afterwards, which is why it must be the same object every time. */
const SERVER_SNAPSHOT: Store = defaultStore();

function serverSnapshot(): Store {
  return SERVER_SNAPSHOT;
}

export function useStore(): Store {
  return useSyncExternalStore(subscribe, getStore, serverSnapshot);
}

/** False during the prerender and the first paint, true once the browser owns it. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

/** Writes any pending store changes before the page goes away. */
export function useFlushOnHide(): void {
  useEffect(() => {
    const onHide = () => flush();
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
      flush();
    };
  }, []);
}
