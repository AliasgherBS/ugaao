/* Ugaao — the ambience, synthesised. PLAN.md §8.7.

   No audio files ship with this app, and none may ever be added. Everything here
   is filtered noise and randomised envelopes built with the Web Audio API:
   zero download, zero licensing risk, and nothing that can audibly loop, because
   nothing is a loop.

   The AudioContext is created on the Start tap and never before, because browsers
   require a user gesture and because a page that makes a sound before you ask it
   to is rude. Audio that is blocked or unsupported is not an error: the session
   simply runs in silence. */

import type { Ambience } from '../types.ts';

const FADE_MS = 600;

type Ctx = AudioContext;

function getCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

/** Two noise buffers of unrelated lengths, so their sum never repeats to the ear. */
function noiseBuffer(ctx: Ctx, seconds: number, brown: boolean): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.018 * white) / 1.018;
      data[i] = last * 3.2;
    } else {
      data[i] = white;
    }
  }
  // Taper the very ends so the loop point has nothing to click on.
  const taper = Math.min(2000, Math.floor(len / 20));
  for (let i = 0; i < taper; i++) {
    const k = i / taper;
    data[i] *= k;
    data[len - 1 - i] *= k;
  }
  return buf;
}

function looper(ctx: Ctx, buffer: AudioBuffer, rate: number): AudioBufferSourceNode {
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  src.playbackRate.value = rate;
  return src;
}

function lfo(ctx: Ctx, hz: number, depth: number, target: AudioParam, offset?: number) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = hz;
  const gain = ctx.createGain();
  gain.gain.value = depth;
  osc.connect(gain).connect(target);
  if (offset !== undefined) target.value = offset;
  osc.start();
  return { osc, gain };
}

export type AmbienceController = {
  /** Called from the Start tap. Resolves even when audio is unavailable. */
  start(preset: Ambience, volume: number): Promise<boolean>;
  setPreset(preset: Ambience): void;
  setVolume(volume: number): void;
  suspend(): void;
  resume(): void;
  stop(): void;
  isRunning(): boolean;
  isAvailable(): boolean;
};

export function createAmbience(): AmbienceController {
  let ctx: Ctx | null = null;
  let master: GainNode | null = null;
  let voice: { stop(): void } | null = null;
  let preset: Ambience = 'forest';
  let volume = 0.4;
  let running = false;
  let blocked = false;
  let timers: ReturnType<typeof setTimeout>[] = [];

  const clearTimers = () => {
    for (const t of timers) clearTimeout(t);
    timers = [];
  };

  const later = (ms: number, fn: () => void) => {
    const t = setTimeout(() => {
      timers = timers.filter((x) => x !== t);
      fn();
    }, ms);
    timers.push(t);
  };

  const target = () => volume * (preset === 'quiet' ? 0 : 1);

  function fadeTo(value: number, ms = FADE_MS) {
    if (!ctx || !master) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
    master.gain.linearRampToValueAtTime(Math.max(0.0001, value), t + ms / 1000);
  }

  /* ---------- the two voices ---------- */

  function buildForest(c: Ctx, out: GainNode) {
    const wind = c.createBiquadFilter();
    wind.type = 'lowpass';
    wind.frequency.value = 600;
    wind.Q.value = 0.6;

    const windGain = c.createGain();
    windGain.gain.value = 0.55;

    const a = looper(c, noiseBuffer(c, 7.3, true), 1);
    const b = looper(c, noiseBuffer(c, 11.7, true), 0.87);
    a.connect(wind);
    b.connect(wind);
    wind.connect(windGain).connect(out);
    a.start();
    b.start();

    // Wind: a slow sweep of the cutoff, and a slower swell in level.
    const l1 = lfo(c, 0.047, 260, wind.frequency, 620);
    const l2 = lfo(c, 0.019, 170, wind.frequency);
    const l3 = lfo(c, 0.028, 0.14, windGain.gain, 0.5);

    // Birds: short blips at randomised intervals and randomised pitch.
    const PENTATONIC = [1046.5, 1174.7, 1396.9, 1568.0, 1864.7, 2093.0];
    const chirp = () => {
      if (!running) return;
      const notes = 1 + Math.floor(Math.random() * 3);
      const base = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
      for (let i = 0; i < notes; i++) {
        const when = c.currentTime + i * (0.07 + Math.random() * 0.09);
        const osc = c.createOscillator();
        osc.type = 'sine';
        const f = base * (1 + (Math.random() - 0.5) * 0.08);
        osc.frequency.setValueAtTime(f, when);
        osc.frequency.exponentialRampToValueAtTime(f * (1 + Math.random() * 0.25), when + 0.05);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, when);
        g.gain.exponentialRampToValueAtTime(0.045 + Math.random() * 0.03, when + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, when + 0.09 + Math.random() * 0.08);
        osc.connect(g).connect(out);
        osc.start(when);
        osc.stop(when + 0.3);
      }
      later(4000 + Math.random() * 16000, chirp);
    };
    later(2500 + Math.random() * 6000, chirp);

    return {
      stop() {
        for (const n of [a, b]) {
          try {
            n.stop();
          } catch {
            /* already stopped */
          }
        }
        for (const l of [l1, l2, l3]) {
          try {
            l.osc.stop();
          } catch {
            /* already stopped */
          }
        }
      },
    };
  }

  function buildRain(c: Ctx, out: GainNode) {
    const body = c.createBiquadFilter();
    body.type = 'bandpass';
    body.frequency.value = 1200;
    body.Q.value = 0.55;

    const shimmer = c.createBiquadFilter();
    shimmer.type = 'highpass';
    shimmer.frequency.value = 5200;

    const bodyGain = c.createGain();
    bodyGain.gain.value = 0.5;
    const shimmerGain = c.createGain();
    shimmerGain.gain.value = 0.1;

    const a = looper(c, noiseBuffer(c, 6.7, false), 1);
    const b = looper(c, noiseBuffer(c, 9.1, false), 0.93);
    a.connect(body);
    b.connect(body);
    b.connect(shimmer);
    body.connect(bodyGain).connect(out);
    shimmer.connect(shimmerGain).connect(out);
    a.start();
    b.start();

    const l1 = lfo(c, 0.033, 260, body.frequency, 1180);
    const l2 = lfo(c, 0.012, 0.1, bodyGain.gain, 0.46);
    const l3 = lfo(c, 0.021, 0.04, shimmerGain.gain, 0.09);

    // Distant thunder: a low-passed swell, rarely.
    const thunder = () => {
      if (!running) return;
      const when = c.currentTime + 0.05;
      const src = looper(c, noiseBuffer(c, 3.1, true), 0.6);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 110;
      const g = c.createGain();
      const peak = 0.22 + Math.random() * 0.2;
      const len = 2.2 + Math.random() * 2.4;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(peak, when + 0.5 + Math.random() * 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, when + len);
      src.connect(lp).connect(g).connect(out);
      src.start(when);
      src.stop(when + len + 0.2);
      later(40000 + Math.random() * 80000, thunder);
    };
    later(20000 + Math.random() * 40000, thunder);

    return {
      stop() {
        for (const n of [a, b]) {
          try {
            n.stop();
          } catch {
            /* already stopped */
          }
        }
        for (const l of [l1, l2, l3]) {
          try {
            l.osc.stop();
          } catch {
            /* already stopped */
          }
        }
      },
    };
  }

  function build() {
    if (!ctx || !master) return;
    voice?.stop();
    voice = null;
    clearTimers();
    if (preset === 'forest') voice = buildForest(ctx, master);
    else if (preset === 'rain') voice = buildRain(ctx, master);
  }

  return {
    async start(nextPreset, nextVolume) {
      preset = nextPreset;
      volume = nextVolume;
      const Ctor = getCtor();
      if (!Ctor) {
        blocked = true;
        return false;
      }
      try {
        if (!ctx) {
          ctx = new Ctor();
          master = ctx.createGain();
          master.gain.value = 0.0001;
          master.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') await ctx.resume();
        running = true;
        build();
        fadeTo(target());
        return true;
      } catch {
        blocked = true;
        running = false;
        return false;
      }
    },

    setPreset(next) {
      if (next === preset) return;
      preset = next;
      if (!ctx || !running) return;
      if (next === 'quiet') {
        fadeTo(0, FADE_MS);
        later(FADE_MS + 40, () => {
          voice?.stop();
          voice = null;
        });
        return;
      }
      fadeTo(0, FADE_MS / 2);
      later(FADE_MS / 2 + 30, () => {
        build();
        fadeTo(target(), FADE_MS / 2);
      });
    },

    setVolume(next) {
      volume = Math.max(0, Math.min(1, next));
      if (running) fadeTo(target(), 120);
    },

    suspend() {
      if (!ctx || !running) return;
      fadeTo(0, 300);
      later(340, () => {
        void ctx?.suspend().catch(() => undefined);
      });
    },

    resume() {
      if (!ctx || !running) return;
      void ctx.resume().catch(() => undefined);
      fadeTo(target(), 500);
    },

    stop() {
      running = false;
      clearTimers();
      fadeTo(0, FADE_MS);
      const closing = ctx;
      const dying = voice;
      voice = null;
      setTimeout(() => {
        dying?.stop();
        void closing?.close().catch(() => undefined);
      }, FADE_MS + 60);
      ctx = null;
      master = null;
    },

    isRunning: () => running,
    isAvailable: () => !blocked && getCtor() !== null,
  };
}
