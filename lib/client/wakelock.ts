/* Ugaao — keep the screen on during a session, where the browser allows it.
   PLAN.md §9.1. The absence of the API causes no error and no message. */

type SentinelLike = {
  released: boolean;
  release(): Promise<void>;
  addEventListener(type: 'release', listener: () => void): void;
};

type NavigatorWithWakeLock = Navigator & {
  wakeLock?: { request(type: 'screen'): Promise<SentinelLike> };
};

export type WakeLockController = {
  request(): Promise<void>;
  release(): void;
  isSupported(): boolean;
};

export function createWakeLock(): WakeLockController {
  let sentinel: SentinelLike | null = null;
  let wanted = false;
  let listening = false;

  const api = () =>
    typeof navigator === 'undefined'
      ? undefined
      : (navigator as NavigatorWithWakeLock).wakeLock;

  async function acquire(): Promise<void> {
    const lock = api();
    if (!lock || !wanted) return;
    if (sentinel && !sentinel.released) return;
    try {
      sentinel = await lock.request('screen');
      sentinel.addEventListener('release', () => {
        sentinel = null;
      });
    } catch {
      // Denied, or the document was not visible. Nothing to say about it.
      sentinel = null;
    }
  }

  function onVisible() {
    if (document.visibilityState === 'visible' && wanted) void acquire();
  }

  return {
    isSupported: () => api() !== undefined,

    async request() {
      wanted = true;
      if (!listening && typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', onVisible);
        listening = true;
      }
      await acquire();
    },

    release() {
      wanted = false;
      if (listening && typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisible);
        listening = false;
      }
      const s = sentinel;
      sentinel = null;
      if (s && !s.released) void s.release().catch(() => undefined);
    },
  };
}
