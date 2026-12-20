'use client';

/* Ugaao — the whole app. PLAN.md §4, §8.2, §9.

   Everything here is client state. There is no server, no database and no model
   call: the garden lives in localStorage and nothing leaves the browser. */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Plant, { growthFor } from './plant/index.tsx';
import SpeciesPicker from './species-picker.tsx';
import TechniquePicker from './technique-picker.tsx';
import TimerDisplay from './timer-display.tsx';
import SessionControls from './session-controls.tsx';
import ThemeToggle from './theme-toggle.tsx';
import SoundSettings from './sound-settings.tsx';
import Library from './library.tsx';
import Garden from './garden.tsx';
import ShareCard from './share-card.tsx';
import Recommender from './recommender.tsx';
import CustomTechnique from './custom-technique.tsx';
import { Leaf } from './icons.tsx';
import {
  addPlant,
  getStore,
  isPersistent,
  replaceStore,
  setSettings,
  wasCorrupt,
} from '../lib/client/store.ts';
import { download, importInto, toFile } from '../lib/client/garden-file.ts';
import { useFlushOnHide, useMounted, useStore } from '../lib/client/use-store.ts';
import {
  awayOutlastedPhase,
  endSession,
  expandSchedule,
  pauseSession,
  phaseLabel,
  resolve,
  resumeSession,
  scheduleMs,
  startSession,
  type Session,
} from '../lib/client/session.ts';
import { watchPresence } from '../lib/client/presence.ts';
import { createAmbience, type AmbienceController } from '../lib/client/audio.ts';
import { createFavicon, type FaviconController } from '../lib/client/favicon.ts';
import { createWakeLock, type WakeLockController } from '../lib/client/wakelock.ts';
import { SIMPLE, flowtimeBreakMinutes, isOpenEnded, runnableById } from '../lib/techniques.ts';
import { newId } from '../lib/ids.ts';
import type { Ambience, Plant as PlantRecord, SpeciesId, Technique } from '../lib/types.ts';

const IDLE_GROWTH = 0.45;

/* W20 — the whole arc in thirty seconds, for anyone who will not wait 25 minutes.
   Two work phases so a phase change is visible, and the schedule is compressed by
   the session machine's own speed multiplier rather than by a different clock. */
const PREVIEW_MS = 30_000;
const PREVIEW_TECHNIQUE: Technique = {
  id: 'preview',
  name: 'Preview',
  origin: 'A demonstration, not a method.',
  summary: 'The whole arc in thirty seconds.',
  body: '',
  caveat: null,
  phases: [
    { kind: 'work', minutes: 25, label: 'focus' },
    { kind: 'break', minutes: 5, label: 'break' },
  ],
  repeats: 2,
  longBreak: null,
  isPlanning: false,
};
const PREVIEW_AWAY_AT = 16_000;
const PREVIEW_BACK_AT = 20_500;
const AMBIENCE_ORDER: Ambience[] = ['forest', 'rain', 'quiet'];

type Finished = {
  minutes: number;
  growth: number;
  species: SpeciesId;
  techniqueName: string;
  completed: boolean;
  preview: boolean;
  flowtimeBreak: number | null;
  plantId: string | null;
};

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);
  return reduced;
}

export default function App() {
  const store = useStore();
  const mounted = useMounted();
  const reducedMotion = usePrefersReducedMotion();
  useFlushOnHide();

  const [session, setSession] = useState<Session | null>(null);
  /* 0 until the browser owns the page: a prerender must not read the clock. */
  const [now, setNow] = useState(0);
  const [finished, setFinished] = useState<Finished | null>(null);
  const [away, setAway] = useState(false);
  const [panel, setPanel] = useState<'none' | 'recommender' | 'builder'>('none');
  const [importError, setImportError] = useState<string | null>(null);
  const [shared, setShared] = useState<PlantRecord | null>(null);
  /* A mirror of the session for callbacks that outlive a render — the presence
     watcher and the one-second tick. Written in an effect, never during render. */
  const sessionRef = useRef<Session | null>(null);
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const ambience = useRef<AmbienceController | null>(null);
  const favicon = useRef<FaviconController | null>(null);
  const wakeLock = useRef<WakeLockController | null>(null);

  const settings = store.settings;
  const [species, setSpecies] = useState<SpeciesId>(settings.defaultSpecies);
  const [techniqueId, setTechniqueId] = useState<string>(settings.defaultTechniqueId);

  /* The stored defaults arrive one render after hydration. */
  const hydrated = useRef(false);
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    setNow(Date.now());
    const s = getStore().settings;
    setSpecies(s.defaultSpecies);
    setTechniqueId(s.defaultTechniqueId);
    const fromLink = new URLSearchParams(window.location.search).get('t');
    if (fromLink) {
      const t = runnableById(fromLink, getStore().customTechniques);
      if (t.id !== SIMPLE.id || fromLink === SIMPLE.id) setTechniqueId(t.id);
    }
  }, []);

  const technique: Technique = useMemo(
    () => runnableById(techniqueId, store.customTechniques),
    [techniqueId, store.customTechniques],
  );

  const running = session !== null && session.status !== 'done';
  const resolved = session ? resolve(session, now) : null;

  /* The interval exists only to trigger a re-render. §9.2 */
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [running]);

  const finish = useCallback(
    (reason: 'complete' | 'stopped' | 'abandoned', at?: number) => {
      const current = sessionRef.current;
      if (!current || current.status === 'done') return;
      const endAt =
        at ??
        (reason === 'complete'
          ? current.startedAt + current.pausedAccumulatedMs + scheduleMs(current.phases) / current.speed
          : Date.now());
      ambience.current?.stop();
      ambience.current = null;
      wakeLock.current?.release();
      favicon.current?.restore();

      const ended = endSession(current, endAt, reason);
      const r = resolve(ended, endAt);
      const minutes = Math.round(r.workElapsedMs / 60_000);
      const growth = growthFor(r.progress, reducedMotion);
      let plantId: string | null = null;

      if (!ended.preview && minutes >= 1) {
        const record: PlantRecord = {
          id: newId(),
          species: ended.species,
          growth,
          minutes,
          techniqueId: ended.techniqueId,
          completed: reason === 'complete',
          at: endAt,
        };
        plantId = record.id;
        addPlant(record);
      }

      setFinished({
        minutes,
        growth,
        species: ended.species,
        techniqueName: ended.techniqueName,
        completed: reason === 'complete',
        preview: ended.preview,
        flowtimeBreak: isOpenEnded(technique) ? flowtimeBreakMinutes(minutes) : null,
        plantId,
      });
      setSession(null);
      setAway(false);
    },
    [reducedMotion, technique],
  );

  /* A finished session is noticed on the next render, not on a scheduled callback. */
  useEffect(() => {
    if (!session || session.status === 'done') return;
    if (resolve(session, now).finished) finish('complete');
  }, [session, now, finish]);

  /* Presence — the mechanic. §9.3 */
  useEffect(() => {
    if (!running) return;
    const watcher = watchPresence(
      (effect) => {
        const current = sessionRef.current;
        if (!current || current.status === 'done') return;
        if (effect.type === 'pause') {
          if (current.status === 'running') {
            setSession(pauseSession(current, effect.at, 'away'));
            setAway(true);
            ambience.current?.suspend();
          }
          return;
        }
        if (current.pausedBy !== 'away') return;
        if (awayOutlastedPhase(current, effect.leftAt, effect.at)) {
          finish('abandoned', effect.at);
          return;
        }
        setSession(resumeSession(current, effect.at));
        setAway(false);
        ambience.current?.resume();
      },
      () => setNow(Date.now()),
    );
    return () => watcher.stop();
  }, [running, finish]);

  const start = useCallback(
    (over?: { technique?: Technique; speed?: number; preview?: boolean }) => {
      const t = over?.technique ?? technique;
      setFinished(null);
      setAway(false);
      setNow(Date.now());
      setSession(
        startSession({
          technique: t,
          species,
          now: Date.now(),
          speed: over?.speed,
          preview: over?.preview,
        }),
      );
      if (!over?.preview) {
        setSettings({ defaultSpecies: species, defaultTechniqueId: t.id });
      }

      window.scrollTo({ top: 0, behavior: 'auto' });

      const current = getStore().settings;
      ambience.current = createAmbience();
      void ambience.current.start(current.ambience, current.volume);
      if (current.wakeLock) {
        wakeLock.current = wakeLock.current ?? createWakeLock();
        void wakeLock.current.request();
      }
      favicon.current = favicon.current ?? createFavicon();
    },
    [species, technique],
  );

  const togglePause = useCallback(() => {
    const current = sessionRef.current;
    if (!current || current.status === 'done') return;
    if (current.status === 'paused') {
      setSession(resumeSession(current, Date.now()));
      setAway(false);
      ambience.current?.resume();
    } else {
      setSession(pauseSession(current, Date.now(), 'user'));
      ambience.current?.suspend();
    }
  }, []);

  /* Space starts and pauses, unless the user is typing or on a control. §8.10 */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.key !== ' ') return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button') return;
      if (el?.isContentEditable) return;
      e.preventDefault();
      if (sessionRef.current && sessionRef.current.status !== 'done') togglePause();
      else start();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [start, togglePause]);

  /* The preview acts out leaving the tab, because that is the part a stranger has
     to see to understand the product. It really pauses: nothing here is faked. */
  useEffect(() => {
    if (!session?.preview) return;
    const away = setTimeout(() => {
      const current = sessionRef.current;
      if (!current || current.status !== 'running') return;
      setSession(pauseSession(current, Date.now(), 'away'));
      setAway(true);
      ambience.current?.suspend();
    }, PREVIEW_AWAY_AT);
    const back = setTimeout(() => {
      const current = sessionRef.current;
      if (!current || current.status !== 'paused') return;
      setSession(resumeSession(current, Date.now()));
      setAway(false);
      ambience.current?.resume();
    }, PREVIEW_BACK_AT);
    return () => {
      clearTimeout(away);
      clearTimeout(back);
    };
    /* Deliberately not keyed on status: the pause itself must not restart the script. */
  }, [session?.preview, session?.startedAt]);

  /* Session mode: the page darkens, everything but the plant and the time fades. */
  useEffect(() => {
    document.documentElement.style.setProperty('--bg-shade', running ? '0.06' : '0');
    return () => document.documentElement.style.setProperty('--bg-shade', '0');
  }, [running]);

  useEffect(() => {
    if (!running) return;
    ambience.current?.setPreset(settings.ambience);
  }, [running, settings.ambience]);

  useEffect(() => {
    if (!running) return;
    ambience.current?.setVolume(settings.volume);
  }, [running, settings.volume]);

  useEffect(() => {
    if (!running || !resolved) {
      favicon.current?.restore();
      return;
    }
    favicon.current?.update(resolved.progress, session?.status === 'paused');
    /* The progress number is the dependency, not the object it came from: `resolved`
       is rebuilt every tick and would redraw the icon sixty times a minute. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, resolved?.progress, session?.status]);

  useEffect(() => {
    return () => {
      ambience.current?.stop();
      wakeLock.current?.release();
      favicon.current?.restore();
    };
  }, []);

  const cycleAmbience = useCallback(() => {
    const i = AMBIENCE_ORDER.indexOf(getStore().settings.ambience);
    setSettings({ ambience: AMBIENCE_ORDER[(i + 1) % AMBIENCE_ORDER.length] });
  }, []);

  const growth = resolved
    ? growthFor(resolved.progress, reducedMotion)
    : finished
      ? finished.growth
      : IDLE_GROWTH;

  const shownSpecies = session ? session.species : finished ? finished.species : species;
  const storageOff = mounted && !isPersistent();
  const storeReset = mounted && wasCorrupt();

  return (
    <div className={running ? 'app in-session' : 'app'}>
      <header className="topbar">
        <a className="wordmark" href="/">
          uga<span>a</span>o
        </a>
        <div className="topbar-right">
          <a className="btn btn-quiet btn-small" href="/about">
            About
          </a>
          <ThemeToggle />
        </div>
      </header>

      <section className="stage">
        <div className="plant-stage">
          <Plant
            species={shownSpecies}
            progress={0}
            growth={growth}
            drooping={away}
            breathing={!reducedMotion}
            reducedMotion={reducedMotion}
            label={`${shownSpecies} plant, ${Math.round(growth * 100)} per cent grown`}
          />
        </div>

        {running && resolved ? (
          <>
            <TimerDisplay
              remainingMs={resolved.phaseRemainingMs}
              phaseLabel={phaseLabel(resolved.phase)}
              phaseProgress={
                resolved.phaseTotalMs > 0 ? resolved.phaseElapsedMs / resolved.phaseTotalMs : 0
              }
              paused={session?.status === 'paused' && !away}
              away={away}
              reducedMotion={reducedMotion}
            />
            {session?.preview && <p className="preview-flag faint">Preview — this one is not kept.</p>}
            <SessionControls
              paused={session?.status === 'paused'}
              ambience={settings.ambience}
              onPauseToggle={togglePause}
              onStop={() => finish('stopped')}
              onAmbienceToggle={cycleAmbience}
              stopLabel={technique && isOpenEnded(technique) ? 'Done' : 'Stop'}
            />
          </>
        ) : (
          <div className="idle">
            {finished && (
              <div className="done-note" role="status">
                <p className="done-line">
                  {finished.preview
                    ? 'That was the thirty-second version.'
                    : finished.completed
                      ? `Done. ${finished.minutes} minutes.`
                      : `${finished.minutes} minutes. It counts.`}
                </p>
                {finished.flowtimeBreak !== null && (
                  <p className="faint">
                    Flowtime suggests a {finished.flowtimeBreak} minute break now.
                  </p>
                )}
                {finished.preview && (
                  <p className="faint">
                    A real session runs at real speed, and the plant is kept. Nothing from this
                    one was.
                  </p>
                )}
                {finished.plantId && (
                  <button
                    type="button"
                    className="link-btn centred"
                    onClick={() => {
                      const p = getStore().garden.find((x) => x.id === finished.plantId);
                      if (p) setShared(p);
                    }}
                  >
                    Save a card for this one
                  </button>
                )}
                {!finished.preview && finished.minutes < 1 && (
                  <p className="faint">Too short to record. Nothing was added to the garden.</p>
                )}
              </div>
            )}

            <p className="species-prompt faint">Choose your plant</p>
            <SpeciesPicker value={species} onChange={setSpecies} />

            <TechniquePicker
              value={technique.id}
              custom={store.customTechniques}
              onChange={setTechniqueId}
              onCustomise={() => setPanel(panel === 'builder' ? 'none' : 'builder')}
            />

            <button
              type="button"
              className="link-btn centred"
              onClick={() => setPanel(panel === 'recommender' ? 'none' : 'recommender')}
            >
              Not sure? Answer three questions
            </button>

            {panel === 'recommender' && (
              <Recommender
                onChoose={(t) => {
                  if (!t.isPlanning) setTechniqueId(t.id);
                  setPanel('none');
                  if (t.isPlanning) {
                    document.getElementById('ways')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                onClose={() => setPanel('none')}
              />
            )}

            {panel === 'builder' && (
              <CustomTechnique
                custom={store.customTechniques}
                onSaved={(t) => {
                  setTechniqueId(t.id);
                  setPanel('none');
                }}
                onClose={() => setPanel('none')}
              />
            )}

            <button type="button" className="btn btn-primary" onClick={() => start()}>
              <Leaf size={20} />
              Start
            </button>

            <button
              type="button"
              className="btn btn-quiet centred"
              onClick={() =>
                start({
                  technique: PREVIEW_TECHNIQUE,
                  speed: scheduleMs(expandSchedule(PREVIEW_TECHNIQUE)) / PREVIEW_MS,
                  preview: true,
                })
              }
            >
              Preview a session — thirty seconds
            </button>

            <SoundSettings
              ambience={settings.ambience}
              volume={settings.volume}
              onAmbience={(a) => setSettings({ ambience: a })}
              onVolume={(v) => setSettings({ volume: v })}
            />

            {storageOff && (
              <p className="faint notice">Your browser is not saving anything. The timer still works.</p>
            )}
            {storeReset && !storageOff && (
              <p className="faint notice">Your saved garden could not be read, so it was reset.</p>
            )}
          </div>
        )}
      </section>

      <div className={running ? 'sections dimmed' : 'sections'} aria-hidden={running}>
        <Garden
          garden={store.garden}
          stats={store.stats}
          custom={store.customTechniques}
          onPick={setShared}
          onExport={() => download(toFile(getStore()))}
          onImport={async (file) => {
            setImportError(null);
            try {
              const result = importInto(getStore(), await file.text());
              if (!result.ok) {
                setImportError(result.message);
                return;
              }
              replaceStore(result.store);
            } catch {
              setImportError('That file did not look right. Nothing changed.');
            }
          }}
          importError={importError}
        />

        <Library
          onRun={(t) => {
            setTechniqueId(t.id);
            start({ technique: t });
          }}
          onPlan={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
        />
      </div>

      {shared && (
        <ShareCard plant={shared} custom={store.customTechniques} onClose={() => setShared(null)} />
      )}
    </div>
  );
}
