'use client';

import { useEffect } from 'react';
import { Moon, Sun } from './icons.tsx';
import { setSettings } from '../lib/client/store.ts';
import { useStore, useMounted } from '../lib/client/use-store.ts';
import type { ThemeChoice } from '../lib/types.ts';

const ORDER: ThemeChoice[] = ['system', 'light', 'dark'];
const LABEL: Record<ThemeChoice, string> = {
  system: 'following your system',
  light: 'day',
  dark: 'night',
};

/** Applies the stored choice to <html data-theme>. The pre-paint script in
    app/layout.tsx does this first, so there is never a flash. */
export function useAppliedTheme(theme: ThemeChoice): void {
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
  }, [theme]);
}

export default function ThemeToggle() {
  const store = useStore();
  const mounted = useMounted();
  const theme = store.settings.theme;
  useAppliedTheme(theme);

  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];

  return (
    <button
      type="button"
      className="btn btn-icon btn-quiet"
      onClick={() => setSettings({ theme: next })}
      aria-label={`Theme: ${LABEL[theme]}. Switch to ${LABEL[next]}.`}
      title={`Theme: ${LABEL[theme]}`}
    >
      {mounted && theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
    </button>
  );
}
