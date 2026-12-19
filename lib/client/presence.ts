/* Ugaao — the mechanic. PLAN.md §9.3.

   Two signals, because neither alone is enough:
     visibilitychange — tab switch and minimise, but not switching to another app
                        while the browser window stays visible
     focus / blur     — catches that, but also fires for harmless things like
                        clicking the bookmark bar

   So: present means visible AND focused, and a 20-second grace period absorbs the
   harmless cases. The grace is silent in both directions — nothing is announced
   when you leave, and nothing is announced when you come back.

   The machine below is pure. The wiring at the bottom is the only part that needs
   a browser, which is what lets every transition in §9.3 be tested. */

export const GRACE_MS = 20_000;

export type PresenceState = 'present' | 'grace' | 'away';

export type PresenceMachine = {
  state: PresenceState;
  visible: boolean;
  focused: boolean;
  /** when the user left: the moment either signal went false */
  leftAt: number | null;
};

export type PresenceSignal =
  | { type: 'visibility'; visible: boolean; at: number }
  | { type: 'focus'; focused: boolean; at: number }
  | { type: 'tick'; at: number };

/** `at` is the exact moment the effect should take, not when it was noticed. */
export type PresenceEffect =
  | { type: 'pause'; at: number; leftAt: number }
  | { type: 'resume'; at: number; leftAt: number };

export function initialPresence(visible = true, focused = true): PresenceMachine {
  return {
    state: visible && focused ? 'present' : 'grace',
    visible,
    focused,
    leftAt: null,
  };
}

/**
 * One signal in, the next machine and any effects out.
 *
 * The pause effect is stamped `leftAt + grace`, never the moment the tick noticed
 * it. A background tab may only get one timer callback a minute; the arithmetic
 * must not care.
 */
export function stepPresence(
  m: PresenceMachine,
  signal: PresenceSignal,
  grace: number = GRACE_MS,
): { machine: PresenceMachine; effects: PresenceEffect[] } {
  const next: PresenceMachine = { ...m };
  if (signal.type === 'visibility') next.visible = signal.visible;
  if (signal.type === 'focus') next.focused = signal.focused;

  const here = next.visible && next.focused;
  const effects: PresenceEffect[] = [];

  if (!here) {
    if (m.state === 'present') {
      next.state = 'grace';
      next.leftAt = signal.at;
    } else if (next.leftAt !== null && signal.at - next.leftAt >= grace && next.state === 'grace') {
      next.state = 'away';
      effects.push({ type: 'pause', at: next.leftAt + grace, leftAt: next.leftAt });
    }
    return { machine: next, effects };
  }

  // Back, by whichever signal arrived last.
  if (m.state === 'present') return { machine: next, effects };

  const leftAt = next.leftAt ?? signal.at;
  const awayFor = signal.at - leftAt;

  if (m.state === 'grace' && awayFor < grace) {
    // Nothing happened. No message, no penalty, no acknowledgement. §9.3
    next.state = 'present';
    next.leftAt = null;
    return { machine: next, effects };
  }

  if (m.state === 'grace') {
    // The grace ran out while the tab was throttled and no tick arrived.
    effects.push({ type: 'pause', at: leftAt + grace, leftAt });
  }
  effects.push({ type: 'resume', at: signal.at, leftAt });
  next.state = 'present';
  next.leftAt = null;
  return { machine: next, effects };
}

/** How long the user has been gone, for the droop animation. 0 when present. */
export function awayForMs(m: PresenceMachine, now: number): number {
  if (m.state === 'present' || m.leftAt === null) return 0;
  return Math.max(0, now - m.leftAt);
}

/* ---------- the browser wiring ---------- */

export type PresenceWatcher = {
  stop(): void;
  /** current machine, for the UI */
  get(): PresenceMachine;
};

/**
 * Subscribes to both signals and a slow tick. The tick is only there to notice the
 * grace period expiring while the user is away; it carries no timing weight.
 */
export function watchPresence(
  onEffect: (effect: PresenceEffect, machine: PresenceMachine) => void,
  onChange?: (machine: PresenceMachine) => void,
  grace: number = GRACE_MS,
): PresenceWatcher {
  let machine = initialPresence(
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden',
    typeof document === 'undefined' ? true : document.hasFocus(),
  );

  const apply = (signal: PresenceSignal) => {
    const { machine: next, effects } = stepPresence(machine, signal, grace);
    const changed = next.state !== machine.state;
    machine = next;
    for (const e of effects) onEffect(e, machine);
    if (changed && onChange) onChange(machine);
  };

  const onVisibility = () =>
    apply({ type: 'visibility', visible: document.visibilityState !== 'hidden', at: Date.now() });
  const onFocus = () => apply({ type: 'focus', focused: true, at: Date.now() });
  const onBlur = () => apply({ type: 'focus', focused: false, at: Date.now() });
  const tick = setInterval(() => apply({ type: 'tick', at: Date.now() }), 1000);

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('focus', onFocus);
  window.addEventListener('blur', onBlur);

  return {
    stop() {
      clearInterval(tick);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('blur', onBlur);
    },
    get: () => machine,
  };
}
