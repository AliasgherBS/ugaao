# Ugaao — end-to-end build plan

> **Grow something while you work.**
> Pick a plant. Pick how you want to work. Stay in the tab, and it grows. Leave, and it doesn't.

Version 1.0 · Written 20 December 2026 · Owner: Ali Asghar (team Aalo'es)
Status: **approved for build. No further sign-off required.**

**Naming note, decided and not open:** the product is called **Ugaao** (اگاؤ — "grow it"). The local folder is `focus-forest` and stays that way; the GitHub repository and Vercel project are both `ugaao`. A folder name differing from a repository name is normal and causes no problem. Do not rename the folder.

---

## 0. How to use this document

Written for an autonomous build session. Every decision that would normally need a human is already made and recorded here. **Do not stop to ask for approval.** Work through §14 in order and ship.

1. If this document specifies something, follow it.
2. If it does not, pick the simplest option consistent with what is already built, record it in `DECISIONS.md`, and continue.
3. The only human steps are the two authentication commands in §13.1.

**One research obligation that cannot be skipped, and cannot be satisfied by guessing: §7.3. Every technique in the library must have a verifiable origin. Do not invent a cultural attribution.**

---

## 1. The product in one paragraph

Ugaao is a focus timer that runs in a browser tab. You choose a plant and a way of working — twenty-five minutes on and five off, or ninety minutes in one block, or six tasks listed the night before — and press start. A quiet, generated forest plays. The plant grows while you stay in the tab and stops growing when you leave it. At the end you keep the plant. Over days the plants become a garden you did not have to sign up for, because everything is stored in your own browser. Alongside the timer sits a small library of ways people have worked well, each one explained in a card and each one runnable as a timer with one tap.

## 2. Why this and not something else

Be clear-eyed. **This is the most crowded space of the four ideas.** Forest has tens of millions of installs, and there are hundreds of Pomodoro timers. Building another one and hoping it looks nicer is not a plan. Three things make this version defensible, and all three come from the medium rather than the decoration:

**1. The browser tab is the correct place for this, and nobody has built it there properly.** Forest's genius was punishing you for leaving the app — but it is a phone app, and your phone is not where your work is. When you are studying or writing, the distraction and the work are *the same device, often the same window*. A tab that notices you left it is a truer version of the original idea than the phone app was. That is not a port; it is the mechanic landing where it belongs.

**2. There is no sign-up, no install, and no store.** It opens from a link on a laptop in a university library, and it works. That is the entire reason this is viable for a browser-only event.

**3. The technique library is the part nobody else has.** Every competitor ships one timer and assumes you already know what Pomodoro is. Ugaao's premise is that most people have heard of one method and would use a better-fitting one if anyone explained it in sixty seconds. The library is the reason to come back after the novelty of the plant wears off.

**Honest weakness, recorded up front:** originality scores lowest of the four ideas on the Banao rubric, because the shape of the product is familiar on sight. It compensates on *Design* (20) and *Execution* (30), where it has the highest ceiling of the four, and on *Problem and market* (20), where it is the strongest of the four. Build it to be the best-looking thing in the competition, because that is where its points are.

## 3. Audience

| Persona | Who | Where | What they need |
| --- | --- | --- | --- |
| **The student in exam season** | 17–24, laptop open, phone face-down, six tabs of notes | University library, bedroom at 1 a.m. | A reason not to open the seventh tab |
| **The remote worker** | 22–35, works from home, no one watching | A desk at home | Structure that is not a manager |
| **The person who has tried Pomodoro and bounced off it** | Anyone | Anywhere | To find out that 25/5 is not the only option and was never meant to be universal |
| **The person who just wants the plant** | Anyone | Anywhere | A small, pretty, undemanding thing. This is a real and valid user; do not design them away. |

**Explicit non-audience:** anyone who needs team features, task management, time tracking for billing, or integrations. Ugaao has none of those and will not get them.

## 4. The thirty-second loop

```
  1. Open the link. A plant is already sitting there, waiting.
  2. Pick a plant from a row of six.          (tap)
  3. Pick how you want to work:               (tap)
        [ Just a timer ]  [ Pomodoro 25/5 ]  [ Deep block 90 ]  [ more... ]
  4. Press start.
  5. The ambience fades in. The plant begins to grow.
  6. Stay in the tab -> it grows.
     Leave the tab   -> it pauses and droops, with 20 seconds of grace.
  7. The timer ends. The plant blooms. It is added to your garden.
  8. Break phase starts automatically if the technique has one.
  9. Your garden is on the same page, below. It is yours, in this browser,
     with no account.
```

**Time from landing to a running timer: under 15 seconds.**

### 4.1 Journeys, screen by screen

**First visit, cold:**

| Step | Screen | What happens | Failure handling |
| --- | --- | --- | --- |
| U1 | `/` idle | A half-grown plant is already on screen, breathing. Below it: the species row, the technique picker, Start. No modal, no tour, no cookie banner. | — |
| U2 | `/` idle | "Preview a session" runs the compressed 30-second arc (W20). The resulting plant is not kept. | — |
| U3 | `/` idle | Pick a species. The plant on screen changes immediately, still at the same idle growth. | — |
| U4 | `/` idle | Pick a technique, or open the recommender's three questions, or leave the default (Just a timer, 25 minutes). | — |
| U5 | `/` session | Start. `AudioContext` is created on this tap, ambience fades in over 600 ms, wake lock requested, session mode dims everything else. | Audio blocked or unsupported → the session runs silently, the sound icon shows the muted state, no error is shown. Wake lock absent → ignored silently. |
| U6 | `/` session | The plant grows on the eased curve. The favicon tracks progress. The timer counts down in tabular monospace. | Tab throttled → time is still correct, because it is computed from `Date.now()`. |
| U7 | `/` session | User leaves the tab. 20 seconds of silence. Then droop, freeze, audio suspend. | Returning at any point resumes with no message either way. |
| U8 | `/` phase change | A work phase ends. The ambience shifts, the label changes to `break`, the next phase starts automatically. | — |
| U9 | `/` done | The plant blooms. "Done. 25 minutes." It drops into the garden with a 600 ms settle. | Storage unavailable → the plant shows in memory and a single calm line says nothing is being saved. |
| U10 | `/` idle | Garden and stats below, updated. Share card available for the session just finished. | — |

**Returning visit:** the garden, streak and settings load from `localStorage`; the last-used species and technique are pre-selected, so a returning user's path from landing to running is two taps — Start, and nothing else.

**From a shared technique link (`/ways/[id]`):** the card is the whole page, readable without scrolling on a phone. Its "Work this way" button navigates to `/` with that technique pre-selected and the picker already closed.

## 5. What is genuinely original

| # | Thing | Why it is not just decoration |
| --- | --- | --- |
| 1 | **The tab is the vessel.** Growth is tied to the Page Visibility and window focus state. Leaving the tab stops growth; coming back within the grace period resumes it. | This is Forest's core mechanic relocated to the device where the work and the distraction actually live. On a laptop it is a stronger idea than on a phone. |
| 2 | **The ambience is generated, not downloaded.** Wind, rain and bird calls are synthesised in the browser with the Web Audio API — filtered noise, randomised envelopes, no audio files at all. | Zero download, zero licensing risk, infinite non-looping variation, and it is a genuinely impressive technical detail a judge can be told about in one line. |
| 3 | **A library of ways to work, each runnable in one tap.** Not an article. Each technique is a card you can read in forty seconds and then *run as a timer immediately*, with its own phase structure. | Every competitor ships one method. The library turns a timer into something you return to. |
| 4 | **No account, ever.** The garden lives in the browser. Export and import it as a small file if you want it elsewhere. | It makes the product openable from a cold link in one second, which is the whole requirement of the event and a real advantage afterwards. |

## 6. Scope

### 6.1 In scope for v1

- Six plant species with parametric SVG growth from seed to bloom.
- Timer with a technique system: single block, and multi-phase cycles with automatic transitions.
- At least **eight techniques** in the library, each with a card and a runnable configuration.
- Custom technique builder: work minutes, break minutes, cycles, long break.
- Generated forest ambience with a volume control and three presets (Forest, Rain, Quiet).
- Tab-presence mechanic with a grace period and an honest, forgiving failure state.
- A garden of completed plants, persisted in `localStorage`, grouped by day.
- Streak counter and total focused time.
- Export and import the garden as a JSON file.
- A shareable end-of-session card as a downloadable image.
- Screen Wake Lock during a session where supported.
- Full responsive behaviour, phone to laptop.
- Light and dark, following the system, both fully designed.

### 6.2 Explicitly out of scope

- Accounts, cloud sync, login of any kind.
- Social features, friends, shared rooms, leaderboards.
- Task lists, to-dos, projects, tags, billing or reporting.
- Blocking websites. A browser tab cannot do it, and pretending otherwise is dishonest.
- Notifications when the tab is closed.
- Native apps or an app store listing.
- Music, lyrics, or any copyrighted audio.

### 6.3 v1.1 shortlist (record, do not build)

Optional cloud backup behind a single code; a shared "study room" where two people grow one plant; seasonal species; an installable PWA with offline support; a weekly summary card.

## 7. The technique library

### 7.1 Why it exists

Most people know one technique, were taught it badly, and concluded that focus techniques do not work for them. The library's job is to let someone discover in forty seconds that a different shape of session might suit them, and then try it with one tap. **The reading is useless without the one-tap run.** Every card ends in a button that starts that technique immediately.

### 7.2 The technique model

```ts
type Technique = {
  id: string;
  name: string;
  origin: string;          // who, where, when — verifiable, see §7.3
  summary: string;         // one sentence, max 120 chars
  body: string;            // 120-180 words: what it is, who it suits, how to run it
  caveat: string | null;   // when it does NOT suit you — always included if true
  phases: Phase[];         // the runnable schedule
  repeats: number;         // how many times phases loop before a long break
  longBreak: number | null;// minutes
  isPlanning: boolean;     // true for methods that structure work rather than time it
};

type Phase = {
  kind: 'work' | 'break';
  minutes: number;
  label: string;
};
```

A **planning technique** (`isPlanning: true`) has no meaningful phase structure of its own — the Ivy Lee method or the 80/20 rule shape *what* you do, not *how long*. These render as cards with a short interactive aid (for Ivy Lee, six text fields that save locally) and then hand off to a timer technique of the user's choice. Do not force a fake schedule onto them.

### 7.3 Sourcing rule — mandatory, not optional

Ali's brief asks for "techniques from different cultures and around the world". That instinct is right and the execution is dangerous: it is very easy to attach an invented folk origin to a productivity method, and a confidently wrong cultural claim is worse than no claim.

**The rule for this build:**

1. Every technique's `origin` field must name a **real, checkable source** — a named person, a published book or paper, a company, with a date.
2. If an origin cannot be verified in two minutes of searching, the technique ships with `origin: "Origin unclear"` and nothing more. That is an acceptable, honest outcome.
3. **Never attribute a method to a country, religion, or ethnic group as folk wisdom.** "A Japanese technique" is not an origin; "Kaizen, from post-war Japanese manufacturing practice, popularised in the West by Masaaki Imai's 1986 book" is.
4. If a technique is contested or is largely a marketing coinage, the card says so in one line. Honesty here is a feature of the product, not a compromise.

A build session that cannot verify an origin should **drop the technique rather than invent one**, and note the drop in `DECISIONS.md`.

### 7.4 The starting set

Ship at least eight. These are the candidates; verify each origin per §7.3 and drop any that fail.

| Technique | Shape | Suits |
| --- | --- | --- |
| **Pomodoro** | 25 work / 5 break, ×4, then 15 | The default. Short tasks, easily distracted days. |
| **52/17** | 52 work / 17 break | Longer tasks where 25 minutes is just enough time to get annoyed. |
| **Deep block** | 90 work / 20 break | Writing, coding, anything with a long warm-up cost. |
| **Flowtime** | Open-ended work, break proportional to the work just done | People who hate being interrupted mid-flow by a bell. |
| **Timeboxing** | A fixed box per task, no cycles | Tasks that expand to fill available time. |
| **Two-minute rule** | Planning aid, no timer | Clearing a backlog of tiny undone things. |
| **Ivy Lee method** | Planning aid: six tasks, ordered, the night before | People who lose the first hour deciding what to do. |
| **Eat the frog** | Planning aid: hardest task first | Chronic avoiders of one specific task. |
| **Kaizen / one small step** | 1–10 minute sessions | Starting at all, on days when starting is the problem. |
| **Ultradian rhythm** | 90 on / 20 off, aligned to natural energy cycles | Whole-day planning. Flag clearly as a contested model. |

The 80/20 rule is a **planning card**, not a timer, and its card must say plainly that it is an observation about distributions, not a schedule.

### 7.5 The recommender — deliberately not AI

A short three-question form: *How long do you have? · How is your head today? · Is this one big thing or many small things?* Answers map through a small decision table in `lib/recommend.ts` to one suggested technique and one alternative.

**This is rule-based on purpose, and that is a decision, not a shortcut.** A nine-cell lookup table is instant, free, works offline, is deterministic, is testable, and gives a better answer than a model would for a question with nine possible inputs. Calling a language model here would add latency, cost and a failure mode in exchange for nothing. Do not replace it with an AI call.

## 8. Design

### 8.1 Design principle

This is the one of the four apps that must be **beautiful rather than clever**, because that is where its marks are. The screen is looked at for twenty-five minutes at a time, often in peripheral vision, often at night. Therefore: low contrast at rest, no hard edges, nothing that blinks, nothing that moves quickly, and a single focal point — the plant.

Everything that is not the plant or the time remaining must be able to fade. During a running session the interface reduces to three things: the plant, the time, and a way to stop.

### 8.2 Layout

| Viewport | Behaviour |
| --- | --- |
| ≤ 479 px | Single column. Plant fills the upper 55% of the viewport. Timer beneath. Garden and library on scroll. |
| 480–767 px | Same, larger plant, 32 px gutters. |
| 768–1023 px | Plant and timer centred in a 600 px column. Garden becomes a 4-column grid. Library 2 columns. |
| ≥ 1024 px | Two zones: plant and timer centred at 680 px; garden and library below in 6 and 3 columns. The session view still centres and dims everything else. |

**Session mode is a distinct visual state at every size**: the page background darkens by 6%, the garden and library sections drop to 20% opacity and become non-interactive, and the plant scales up by 8%. Leaving session mode reverses it over 600 ms.

### 8.3 Wireframes

**Phone, idle:**
```
+-----------------------------+
|  ugaao              [o/O]   |  logo, theme toggle
+-----------------------------+
|                             |
|                             |
|          \ | /              |
|           \|/               |  the plant, SVG, at rest
|            |                |  ~45% of viewport height
|           _|_               |
|          \___/              |
|                             |
|      Choose your plant      |
|   (o) (o) (o) (o) (o) (o)   |  six species, 44px each
|                             |
|   +---------------------+   |
|   |  How do you want    |   |
|   |  to work?           |   |
|   |  [ Just a timer  v ]|   |
|   |  25 minutes         |   |
|   +---------------------+   |
|                             |
|   [        Start        ]   |  56px
|                             |
|  ---------------------------|
|  Your garden   4 today      |
|  (o)(o)(o)(o)               |
|  ---------------------------|
|  Ways to work           >   |
+-----------------------------+
```

**Phone, session running:**
```
+-----------------------------+
|                             |
|                             |
|          \ | /              |
|          \\|//              |  plant, grown ~40%, gently breathing
|           \|/               |
|            |                |
|           _|_               |
|          \___/              |
|                             |
|                             |
|         14:32               |  48px, tabular, light weight
|         focus               |  13px, muted
|                             |
|      .-----------.          |  thin progress arc, not a bar
|                             |
|                             |
|   [ ~ ] sound     [ stop ]  |  44px, low contrast
|                             |
|  (everything else at 20%)   |
+-----------------------------+
```

**Phone, left the tab:**
```
|          \ | /              |
|           \|/               |  plant droops 8deg, colour desaturates
|            |                |  over 1.2s
|                             |
|         14:32               |  time frozen, not counting
|      paused — come back     |  15px, warm, not scolding
```

**Laptop, library card:**
```
+-------------------------------------------+
|  52 / 17                                  |  24px
|  From a 2014 analysis of DeskTime data    |  13px muted, the origin
|                                           |
|  Fifty-two minutes of work, seventeen     |
|  minutes properly away. Longer than a     |  15px, 150-180 words
|  pomodoro, which suits work that needs    |
|  a run-up...                              |
|                                           |
|  Not for you if: you are interrupted      |  caveat, in --warn-ink
|  every ten minutes anyway.                |
|                                           |
|  [ Work this way ]                        |  starts it immediately
+-------------------------------------------+
```

### 8.4 Colour

Both themes are fully designed. The system preference decides, with a manual override stored locally.

**Light (day):**

| Token | Hex |
| --- | --- |
| `--bg` | `#F6F4EE` |
| `--surface` | `#FFFFFF` |
| `--line` | `#E3DFD3` |
| `--text` | `#1F2419` |
| `--text-soft` | `#5E6657` |
| `--text-faint` | `#9AA193` |
| `--leaf` | `#4C7A3F` |
| `--leaf-soft` | `#E8F0E3` |
| `--soil` | `#8A6A4B` |
| `--bloom` | `#E8845B` |
| `--warn-ink` | `#8A6A1E` |

**Dark (night):**

| Token | Hex |
| --- | --- |
| `--bg` | `#12150F` |
| `--surface` | `#1A1E16` |
| `--line` | `#2B3126` |
| `--text` | `#E9EDE3` |
| `--text-soft` | `#9AA193` |
| `--text-faint` | `#636B5C` |
| `--leaf` | `#7FB06A` |
| `--leaf-soft` | `#1F2A1B` |
| `--soil` | `#A68257` |
| `--bloom` | `#F09A72` |
| `--warn-ink` | `#C9A54E` |

Implement as a single `:root` block plus `@media (prefers-color-scheme: dark)` and a `[data-theme]` override. **No colour may be hardcoded in a component.** During a session, apply a `--dim` multiplier rather than swapping tokens.

### 8.5 Type

```css
--font: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
--font-time: ui-monospace, "SF Mono", "Cascadia Mono", Menlo, monospace;
```

The timer uses the monospace stack with `font-variant-numeric: tabular-nums` and a **light weight (300)** at a large size — a heavy timer feels like a deadline, which is the opposite of the intended feeling.

Scale: 48 (timer) / 32 / 24 / 20 / 17 / 15 / 13 / 11 px. Body line height 1.6 in the library cards, which are the only place in the app with real reading.

### 8.6 The plants

Six species, each a parametric SVG driven by a single `growth` value from 0 to 1.

| Species | Character | Bloom at 1.0 |
| --- | --- | --- |
| Tulsi | Upright, many small leaves | Tiny flower spike |
| Money plant | Trailing, broad leaves | Extra trailing vine |
| Cactus | Squat, slow, with ribs | One red flower on top |
| Sunflower | Tall single stem | Head opens |
| Fern | Unfurling fronds | Last frond unfurls |
| Jasmine (chambeli) | Branching, delicate | White blossoms open |

**Implementation rule:** each species is one component exporting `({ growth, theme }) => <svg>`. Growth drives stem height, leaf count, leaf scale and colour saturation through pure functions — **no keyframe animation libraries, no sprite sheets, no Lottie.** A plant at `growth = 0.5` must be a sensible-looking half-grown plant, not a half-faded full plant.

Growth is **not linear with time**: use `growth = eased(elapsed / total)` with a curve that is slow in the first 15% and accelerates — a seed that visibly sprouts in the first two minutes gives an early reward, and a plant that is nearly finished for the last five minutes gives a reason to stay.

Idle breathing: a 4-second `scale(1 → 1.012 → 1)` on the whole plant, paused under `prefers-reduced-motion`.

### 8.7 Ambience — generated, not downloaded

All audio is synthesised with the Web Audio API. **No audio files ship with this app.** Three presets:

| Preset | Composition |
| --- | --- |
| **Forest** | Brown noise through a low-pass filter at ~600 Hz with a slow LFO on cutoff (wind), plus occasional short sine-blip envelopes at randomised intervals of 4–20 s and randomised pitch in a pentatonic set (birds) |
| **Rain** | White noise through a band-pass at ~1.2 kHz with light shimmer, plus rare low-passed noise bursts (distant thunder) at 40–120 s intervals |
| **Quiet** | Nothing. Silence is a valid and popular choice; make it one tap, not a volume slider dragged to zero. |

Rules: the `AudioContext` is created **only on the Start tap**, because browsers require a user gesture. Volume is a single slider, default 40%, stored locally. Audio suspends when the tab is hidden and resumes on return. A 600 ms fade in and out — a hard cut is jarring. Everything is randomised so nothing ever audibly loops.

### 8.8 Icons

Inline SVG, 24×24, 1.5 stroke (the lightest of the four apps), round caps, `currentColor`. Set: `Play`, `Pause`, `Stop`, `Sound`, `SoundOff`, `Sun`, `Moon`, `Book` (library), `Leaf`, `Download`, `Upload`, `Settings`, `ChevronDown`, `Check`, `Spinner`.

### 8.9 Favicon and identity

Mark: a single sprout — two leaves and a stem — in `--leaf` on `--bg`. Produce `app/icon.svg`, `app/apple-icon.png` (180 px, generated, committed), `app/manifest.ts` with `theme_color: #4C7A3F`, `display: standalone`.

**The favicon changes during a session**: a small generated canvas favicon shows the progress arc, so a user with the tab in the background can see progress from the tab strip. This is a genuinely useful touch and takes about twenty lines.

### 8.10 Accessibility

Tap targets 44 px. Both themes meet 4.5:1 for body text — verify `--text-faint` in both and darken or lighten if it fails. The timer is announced via `aria-live="polite"` only at phase changes, never every second. `prefers-reduced-motion: reduce` stops the breathing, the growth transition becomes stepped at 5% intervals, and the arc stops animating. Audio never autoplays. Every control is keyboard reachable, and `Space` toggles start and pause.

## 9. Architecture

### 9.1 Stack

Next.js 16 App Router, React 19, TypeScript strict, hand-written CSS, deployed on Vercel from GitHub.

**There is no backend, no database and no model call in v1.** That is the architecture, stated plainly. The entire app is a static build plus client-side state. Consequences, all good: it costs nothing to run, it loads in well under a second, it works on a bad connection, it has no privacy surface worth worrying about, and it cannot break because a service is down.

| Concern | Choice |
| --- | --- |
| Persistence | `localStorage`, one versioned key |
| Timing | `Date.now()` anchors, never accumulated ticks |
| Audio | Web Audio API, synthesised |
| Presence | Page Visibility API + `window` focus/blur |
| Screen | Wake Lock API where supported |
| Share card | Client-side canvas → PNG |
| Analytics | Vercel Web Analytics, page counts only |

### 9.2 Timing — the one thing that is easy to get wrong

Browsers throttle `setInterval` in background tabs, sometimes to once per minute. A timer that counts ticks will be wrong, and this is the single most common bug in every timer app ever built.

**The rule: state holds `startedAt`, `pausedAccumulatedMs` and `phaseIndex`. Remaining time is always computed as a function of `Date.now()`.** The interval exists only to trigger a re-render, never to advance the clock. A 1-second interval that fires late, or not at all, changes nothing about correctness.

Phase transitions are likewise computed, not scheduled. If a user returns to a throttled tab after six minutes and two phases have elapsed, the app resolves to the correct current phase on the next render.

### 9.3 Presence — the mechanic, and its honest limits

Growth pauses when the user leaves. Detection uses **both** signals, because neither alone is sufficient:

- `document.visibilitychange` — fires on tab switch and on minimise. Does **not** fire when the user switches to another application while the browser window remains visible.
- `window` `blur` / `focus` — fires when the window loses focus, which catches the case above, but also fires for harmless things like clicking a browser bookmark bar or an OS notification.

**Decided policy, which is forgiving on purpose:**

| Event | Behaviour |
| --- | --- |
| Tab hidden or window blurred | A 20-second grace timer starts. Nothing visible changes yet. |
| Returns within 20 s | Nothing happened. No message, no penalty, no acknowledgement. |
| Still away after 20 s | Growth pauses, the plant droops and desaturates over 1.2 s, the timer freezes, audio suspends. |
| Returns after pausing | The plant lifts back up over 800 ms and the timer resumes. The lost time is lost; the plant is not. |
| Away for the remainder of the phase | The session ends as **incomplete**. The plant is still added to the garden, drawn at the growth it reached, and labelled by its minutes. |

**There is no punishment and no dead plant.** This is a deliberate departure from Forest, and it is the right call: a wilted, judgemental plant makes people close the tab and not come back. A half-grown plant in the garden that honestly records nine minutes of work is a better object and a kinder product.

State the limitation plainly in the app's own "how it works" line: *"We can tell when you leave this tab. We cannot tell what you do on your phone, and we are not going to pretend otherwise."* That honesty is worth more than a fake accountability claim.

### 9.4 Data model

```ts
const STORAGE_KEY = 'ugaao.v1';

type Store = {
  version: 1;
  garden: Plant[];
  settings: Settings;
  customTechniques: Technique[];
  ivyLee: string[];            // the six-task planning aid, max 6
  stats: { totalMinutes: number; streakDays: number; lastDay: string };
};

type Plant = {
  id: string;
  species: SpeciesId;
  growth: number;              // 0..1 reached
  minutes: number;             // actual focused minutes
  techniqueId: string;
  completed: boolean;
  at: number;                  // epoch ms
};

type Settings = {
  theme: 'system' | 'light' | 'dark';
  ambience: 'forest' | 'rain' | 'quiet';
  volume: number;              // 0..1
  defaultSpecies: SpeciesId;
  defaultTechniqueId: string;
  wakeLock: boolean;
};
```

**Storage rules:** one key, one version field, and a migration function that runs on load. Writes are debounced to 500 ms and always wrapped in `try/catch` — private browsing modes throw on write, and the app must keep working in memory when they do. A corrupt store is reset to defaults with a one-line notice, never a crash.

### 9.5 Export and import

Because there is no account, losing the browser profile loses the garden. The answer is a visible, one-tap **Export garden** that downloads `ugaao-garden-YYYY-MM-DD.json`, and an **Import** that validates with zod and merges by plant id. This takes an hour to build and is the difference between a toy and something a person trusts.

### 9.6 AI: none in v1, and that is the decision

There is no model call in this product. The recommender is a lookup table (§7.5), the technique content is written by hand, the plants are SVG, and the audio is synthesised.

This is recorded as a deliberate decision rather than an omission, for three reasons: it keeps the shared $4 monthly OpenAI budget entirely available to the other projects; it removes every runtime failure mode; and nothing in the product would be better for having a model in it. **Do not add an AI feature to this app to make it feel modern.** If a future version wants one, the candidate is a weekly written reflection on the garden, and it belongs in v1.1.

## 10. Public interface

There are no API endpoints. This section exists to say so explicitly, so a build session does not invent any.

| Route | Rendering | Purpose |
| --- | --- | --- |
| `/` | Static | The whole app: plant, timer, garden, library |
| `/ways/[id]` | Static, generated per technique | A deep link to one technique card, so a card can be shared |
| `/about` | Static | How it works, the honesty note from §9.3, privacy |

`/ways/[id]` is statically generated for every technique at build time via `generateStaticParams`, which also gives the app real pages for search engines — the only organic acquisition channel it has.

**Service levels**, such as they are: first contentful paint under 0.8 s, LCP under 1.2 s, total JS under 120 KB gzipped, zero network requests after load, works fully offline once loaded.

## 11. Codebase structure

```
focus-forest/                          (local folder; repo is `ugaao`)
├── app/
│   ├── layout.tsx
│   ├── globals.css                    Both themes, all tokens
│   ├── page.tsx                       The app
│   ├── icon.svg
│   ├── apple-icon.png
│   ├── manifest.ts
│   ├── opengraph-image.tsx
│   ├── about/page.tsx
│   └── ways/[id]/page.tsx             generateStaticParams over the library
├── components/
│   ├── icons.tsx
│   ├── plant/
│   │   ├── index.tsx                  Species switch, growth easing
│   │   ├── tulsi.tsx
│   │   ├── money-plant.tsx
│   │   ├── cactus.tsx
│   │   ├── sunflower.tsx
│   │   ├── fern.tsx
│   │   └── jasmine.tsx
│   ├── species-picker.tsx
│   ├── technique-picker.tsx           Dropdown + custom builder
│   ├── timer-display.tsx              Monospace, tabular, progress arc
│   ├── session-controls.tsx           Start, pause, stop, sound
│   ├── garden.tsx                     Grid of plants by day
│   ├── stats-strip.tsx                Streak, total minutes
│   ├── library.tsx                    Technique cards
│   ├── technique-card.tsx             Card with "Work this way"
│   ├── recommender.tsx                Three questions, table lookup
│   ├── ivy-lee.tsx                    Six-task planning aid
│   ├── share-card.tsx                 Canvas export
│   └── theme-toggle.tsx
├── lib/
│   ├── techniques.ts                  The library data, §7.4, with origins
│   ├── recommend.ts                   The lookup table, §7.5
│   ├── species.ts                     Species metadata and growth curves
│   ├── types.ts
│   └── ids.ts
├── lib/client/
│   ├── store.ts                       localStorage, versioned, migrating
│   ├── session.ts                     The timer state machine (§9.2)
│   ├── presence.ts                    Visibility + focus, grace period (§9.3)
│   ├── audio.ts                       Web Audio ambience generator (§8.7)
│   ├── wakelock.ts                    Wake Lock with graceful absence
│   ├── favicon.ts                     Canvas progress favicon
│   └── card.ts                        Share-card renderer
├── scripts/make-icons.ts
├── test/
│   ├── session.test.ts                Timing correctness under throttling
│   ├── presence.test.ts               Grace period, all transitions
│   ├── store.test.ts                  Migration, corruption, quota failure
│   ├── recommend.test.ts              Every input combination
│   └── techniques.test.ts             Every technique has a verified origin
├── DECISIONS.md
├── PLAN.md
├── AGENTS.md
└── README.md
```

### 11.1 Module boundaries

`lib/*` is pure, dependency-free TypeScript that runs anywhere and is fully unit-testable. `lib/client/*` touches browser APIs and is imported only from client components. `components/*` imports from both but contains no timing or storage logic of its own. There is no server code at all, which makes the boundary trivial to hold: **if a file imports a Node API, it is in the wrong repository.**

## 12. Repository, hosting and environment

### 12.1 One-time human prerequisites

```powershell
gh auth login
```

```powershell
npm i -g vercel; vercel login
```

### 12.2 Repository

```powershell
cd D:\WORK\BanaoHackathon\focus-forest
```

```powershell
npx create-next-app@latest . --typescript --app --no-src-dir --no-tailwind --eslint --use-npm --yes
```

```powershell
git init; git add -A; git commit -m "Scaffold Ugaao"
```

```powershell
gh repo create ugaao --private --source=. --remote=origin --push
```

### 12.3 Vercel

```powershell
vercel link --yes --project ugaao
```

No Upstash, no Blob store, no OpenAI key. **The only environment variable is `NEXT_PUBLIC_SITE_URL`**, set manually to the production URL for Open Graph. There is no `.env.local` to pull and nothing secret in this project — which is itself worth noting in the README.

## 13. Work items

### Phase 1 — Foundations

**W1. Scaffold and repository.** §12.2, strip boilerplate, add `AGENTS.md`. *Done when:* dev server runs and the repo exists.

**W2. Tokens, both themes.** `app/globals.css`, `app/layout.tsx`, `components/theme-toggle.tsx`, `components/icons.tsx`. Every token in §8.4, both themes, system-following with a stored override. *Done when:* a tokens page renders correctly in both themes and switching is instant with no flash.

**W3. Store.** `lib/client/store.ts`, `test/store.test.ts`. Versioned key, debounced writes, migration hook, `try/catch` on every access, in-memory fallback, corrupt-store reset.
*Done when:* the app works with `localStorage` disabled entirely, and a deliberately corrupted store resets cleanly.

### Phase 2 — The timer, correct before it is pretty

**W4. Session state machine.** `lib/client/session.ts`, `test/session.test.ts`. `Date.now()` anchors per §9.2, multi-phase techniques, pause and resume, phase resolution after a long gap.
*Done when:* a test that simulates a 6-minute gap with no ticks resolves to the correct phase and remaining time, and a real 25-minute session in a background tab finishes within 1 second of accurate.

**W5. Presence.** `lib/client/presence.ts`, `test/presence.test.ts`. Both signals, 20-second grace, every transition in §9.3.
*Done when:* switching tabs for 10 s does nothing, 30 s pauses, returning resumes, and switching to another app with the browser still visible is also caught.

**W6. Timer display.** `components/timer-display.tsx`, `session-controls.tsx`. Monospace tabular time, progress arc, keyboard `Space`.
*Done when:* a full technique with multiple phases runs visibly correctly, including automatic transitions.

### Phase 3 — The plant and the ambience

**W7. Plants.** `components/plant/*`, `lib/species.ts`. Six species, parametric growth, eased curve per §8.6, idle breathing, droop state.
*Done when:* every species looks deliberate at `growth` 0, 0.25, 0.5, 0.75 and 1.0, and the droop reads as resting rather than dying.

**W8. Ambience.** `lib/client/audio.ts`. Three presets per §8.7, synthesised only, gesture-gated, fades, suspend on hide.
*Done when:* Forest runs for ten minutes with no audible loop, no audio file exists in the repository, and the tab makes no sound before the user presses start.

**W9. Progress favicon and wake lock.** `lib/client/favicon.ts`, `lib/client/wakelock.ts`.
*Done when:* the tab icon shows progress in a background tab, and the absence of the Wake Lock API causes no error anywhere.

### Phase 4 — The library and the garden

**W10. Technique library data.** `lib/techniques.ts`, `test/techniques.test.ts`. At least eight techniques, each with a verified origin per §7.3, a 120–180 word body, and a caveat where one is true. **Verify every origin. Drop any that cannot be verified and record the drop.**
*Done when:* the test asserts that every technique has a non-empty origin, and that no origin names a country, religion or ethnic group as a folk source.

**W11. Library UI.** `components/library.tsx`, `technique-card.tsx`, `app/ways/[id]/page.tsx`. Cards, deep links, static generation, and a "Work this way" button that starts the technique immediately.
*Done when:* tapping a card's button starts that technique within one second, and every technique has its own statically generated page.

**W12. Recommender and planning aids.** `lib/recommend.ts`, `components/recommender.tsx`, `ivy-lee.tsx`, `test/recommend.test.ts`. The three-question table, and the planning aids for Ivy Lee and Eat the Frog.
*Done when:* every input combination returns a sensible technique plus an alternative, with a test per combination.

**W13. Custom technique builder.** `components/technique-picker.tsx`. Work minutes, break minutes, cycles, long break, saved locally.
*Done when:* a custom technique survives a reload and runs identically to a built-in one.

**W14. Garden and stats.** `components/garden.tsx`, `stats-strip.tsx`. Plants grouped by day, streak, total minutes, incomplete plants drawn at the growth they reached.
*Done when:* a week of mixed complete and incomplete sessions renders legibly on a 360 px screen.

**W15. Export and import.** Per §9.5, with zod validation on import and a merge by id.
*Done when:* a garden exported from one browser imports correctly into another, and a malformed file is rejected with one calm line.

### Phase 5 — Presentation

**W16. Share card.** `components/share-card.tsx`, `lib/client/card.ts`. The plant, the minutes, the technique name, the date.
*Done when:* the PNG is legible after WhatsApp compression and looks like something a person would post.

**W17. About page, OG, manifest, icons.** `app/about/page.tsx` carrying the honesty note from §9.3 verbatim in the product's own voice, plus the privacy line: nothing leaves your browser.
*Done when:* Lighthouse SEO and PWA checks are clean.

**W18. Responsive, theme and device pass.** 360, 390, 414, 768, 1024, 1280, 1440 px, both themes, plus a real Android and a real iPhone. Check the plant's proportions at every size and the timer at night in dark mode.
*Done when:* no horizontal scroll anywhere, and the session view reads correctly in a dark room at arm's length.

**W19. Production deploy and a real session.** Deploy, then **run one genuine, uninterrupted 25-minute session on the production URL** and look at the result. Not a 25-second test with the clock mocked.
*Done when:* the session completes correctly, the plant is in the garden, the ambience never looped audibly, and the tab favicon tracked progress throughout.

## 14. Testing and quality

### 14.1 Automated

| File | Covers |
| --- | --- |
| `test/session.test.ts` | Timing under simulated throttling, long gaps, multi-phase resolution, pause arithmetic |
| `test/presence.test.ts` | Grace period, both signals, every transition in §9.3 |
| `test/store.test.ts` | Migration, corruption, quota exceeded, disabled storage |
| `test/recommend.test.ts` | Every input combination of the three questions |
| `test/techniques.test.ts` | Every technique has a verified origin; no folk attributions |

`node:test` with `--experimental-strip-types`, matching Ruko Zara; test import paths end in `.ts`.

### 14.2 Manual checklist

1. A real 25-minute session, start to finish, without touching anything.
2. Switch tabs for 10 seconds mid-session — confirm nothing happens.
3. Switch tabs for 40 seconds — confirm the pause and the return.
4. Switch to another application with the browser still visible — confirm it is caught.
5. Minimise for five minutes and return — confirm the time is correct, not drifted.
6. A full Pomodoro cycle with automatic break transitions.
7. Both themes, in a dark room and in daylight.
8. Audio for ten minutes — listen for a loop.
9. Private browsing mode — confirm the app still works.
10. Export, clear site data, import, confirm the garden returns.
11. A 360 px screen with reduced motion on.
12. Offline after first load.

### 14.3 Performance budget

Total JS under 120 KB gzipped. LCP under 1.2 s. **Zero network requests after the initial load** — verify in the network tab, with a running session, that nothing is fetched. That property is unusual enough to be worth mentioning on the about page.

## 15. Copy

### 15.1 Voice

Calm, plain, unhurried. Never motivational, never a coach, never an exclamation mark. The app does not congratulate you and does not scold you. It states what happened. Where it has a limitation, it says so.

### 15.2 The deck

| Key | Copy |
| --- | --- |
| `tagline` | Grow something while you work. |
| `sub` | Pick a plant, pick a way of working, and stay in the tab. |
| `species.prompt` | Choose your plant |
| `technique.prompt` | How do you want to work? |
| `technique.simple` | Just a timer |
| `start` | Start |
| `pause` | Pause |
| `resume` | Resume |
| `stop` | Stop |
| `phase.work` | focus |
| `phase.break` | break |
| `phase.longBreak` | long break |
| `away.grace` | *(nothing — the grace period is silent by design)* |
| `away.paused` | Paused — come back when you can. |
| `away.returned` | *(nothing — resuming is silent too)* |
| `done.complete` | Done. {minutes} minutes. |
| `done.partial` | {minutes} minutes. It counts. |
| `garden.title` | Your garden |
| `garden.today` | {n} today |
| `garden.empty` | Nothing here yet. Grow one. |
| `stats.streak` | {n} days in a row |
| `stats.total` | {n} hours altogether |
| `library.title` | Ways to work |
| `library.sub` | Eight ways people have worked well. Each one runs here in a tap. |
| `card.cta` | Work this way |
| `card.caveat` | Not for you if: |
| `recommender.q1` | How long do you have? |
| `recommender.q2` | How is your head today? |
| `recommender.q3` | One big thing, or many small ones? |
| `recommender.result` | Try {technique}. Or {alternative} if that does not fit. |
| `export` | Export garden |
| `import` | Import garden |
| `import.bad` | That file did not look right. Nothing changed. |
| `storage.off` | Your browser is not saving anything. The timer still works. |
| `honesty` | We can tell when you leave this tab. We cannot tell what you do on your phone, and we are not going to pretend otherwise. |

### 15.3 About page

Three short sections: **How it works** (the tab mechanic and the honesty line verbatim), **Where your garden lives** (your browser, nothing leaves it, no account, export it if you want a copy), **Where these techniques come from** (each one is attributed, and where an origin is unclear we say so).

## 16. Pitch and promotion

### 16.1 Positioning

**One line:** "Grow something while you work."
**Longer:** "A focus timer that lives in a browser tab, where your work and your distractions actually are. No account, no install, nothing leaves your browser — and a small library of ways to work that each run with one tap."

### 16.2 For judges opening a cold link

This app demos itself better than any of the other three, because a single person alone is the entire intended audience. Requirements for the landing state:

1. **A plant is already on screen, half-grown and breathing, before any interaction.** The product's whole feeling is communicated in one second.
2. The Start button is above the fold at every viewport size.
3. A judge who presses Start hears the ambience and sees growth within five seconds.
4. For a judge who will not wait 25 minutes: a **"preview a session" control** that runs a compressed 30-second version showing growth, a phase change, the away-droop and the bloom. This is the single most valuable addition for judging and is work item W20 below — add it.
5. The library is visible on first scroll, which is what signals that this is more than a timer.

**W20. Preview mode.** A 30-second compressed demonstration triggered from the landing state, running the full arc: grow, phase change, leave-and-droop, return, bloom, garden. Clearly labelled as a preview; the resulting plant is **not** added to the garden.
*Done when:* a stranger who presses it understands the entire product in thirty seconds without reading anything.

### 16.3 Thirty-second reel script

| Time | Shot | Caption |
| --- | --- | --- |
| 0–4 s | A laptop with eleven tabs open, cursor drifting | "You know how this goes." |
| 4–9 s | Ugaao opened, a plant chosen, Start pressed, ambience fading in | "Pick a plant. Press start." |
| 9–15 s | Time-lapse of the plant growing, tab favicon ticking | — |
| 15–21 s | The cursor switches tabs; the plant droops; the cursor comes back; it lifts | "It knows when you leave." |
| 21–26 s | The library scrolling past — eight cards, each with a button | "And eight ways to work, not just the one everyone quotes." |
| 26–30 s | The garden, a week of plants, and the mark | "Ugaao. Grow something while you work." |

Shoot on a laptop screen, not a phone — this is the one of the four that is a desktop product first.

### 16.4 Award targeting

| Award | Fit | Emphasise |
| --- | --- | --- |
| Main placing on **Design** (20) and **Execution** (30) | Strongest of the four | The plants, both themes, the generated audio |
| **Shut up and take my money** | Weak — it is free and has no paid tier | Do not chase this one |
| **Solo carry** | Fits if Ali builds it alone | — |
| **Why didn't I think of that** | Weak, the form is familiar | Lead instead with the tab mechanic and the generated audio |

Be honest internally: this app will not win Originality. It is here to win Design and Execution, and to be the one a judge keeps open after they have finished judging.

### 16.5 Distribution

Exam season, shared in university group chats as a link rather than an install. The `/ways/[id]` pages are the only organic search surface any of these four apps has — "what is the 52/17 method" is a real query with real volume, and each card is a static page that can answer it.

## 17. Risks

| Risk | Likelihood | Answer |
| --- | --- | --- |
| It looks like every other Pomodoro timer | **High — the central risk** | Design is the whole budget here. The plants, both themes and the generated audio have to be visibly better than the category, not equal to it. |
| Timer drifts in a background tab | High if built naively | §9.2. Compute from `Date.now()`, never accumulate ticks. Tested explicitly. |
| Presence detection fires on harmless window blurs | Medium | The 20-second silent grace period absorbs almost all of them. |
| The honesty about not tracking the phone reads as a weakness | Low | It reads as trustworthy. Competitors overclaim; saying the true thing plainly is a differentiator. |
| Audio annoys someone in a library | Medium | Quiet is one tap, volume defaults to 40%, nothing plays before Start. |
| Garden lost when browser data is cleared | Medium | Export and import, surfaced visibly, not buried in settings. |
| Inventing cultural origins for techniques | **Medium, and the most damaging if it happens** | §7.3 is mandatory. Drop a technique rather than invent its origin. |
| A judge will not sit through 25 minutes | Certain | Preview mode, W20. |

## 18. Definition of done

A stranger on a laptop can, cold:

1. Understand the product within five seconds of the page loading.
2. Watch a 30-second preview that shows the whole arc.
3. Start a real session, hear generated ambience, and see the plant grow.
4. Leave the tab for a minute, come back, and find a paused plant and an honest message.
5. Complete a session and see the plant in a garden that survives a reload.
6. Read a technique card, verify its origin is a real citation, and start that technique in one tap.
7. Export their garden and import it into a different browser.

And: `npm run build` green, `npm test` green, zero network requests after load, zero audio files in the repository, zero secrets anywhere, `DECISIONS.md` complete including every dropped technique and why.

## 19. Decisions already made — do not ask

| Question | Answer |
| --- | --- |
| What is it called? | **Ugaao.** Folder `focus-forest`, repo and Vercel project `ugaao`. |
| Framework and styling? | Next.js 16, hand-written CSS, both themes. |
| Backend? Database? | **None.** Static build plus `localStorage`. §9.1. |
| Any AI? | **None in v1.** The recommender is a lookup table. §9.6. |
| Accounts or sync? | No. Export and import instead. |
| Audio files? | **None.** Everything is synthesised with Web Audio. §8.7. |
| How many plant species? | Six, parametric SVG, no animation library. |
| Does the plant die if you leave? | **No.** It droops and pauses, and is still kept. §9.3. |
| Grace period? | 20 seconds, silent in both directions. |
| How is time kept? | `Date.now()` anchors. Never accumulated ticks. §9.2. |
| Dark mode? | Yes, fully designed, system-following with an override. |
| How many techniques at launch? | At least eight, every origin verified. §7.3. |
| Can techniques be invented or AI-written? | No. Hand-written, cited, or dropped. |
| Can users build their own schedule? | Yes — work, break, cycles, long break. |
| Does a judge have to wait 25 minutes? | No. Preview mode, W20. |
| Does anything leave the browser? | No. Say so plainly on the about page. |

Anything else: simplest option, record it in `DECISIONS.md`, keep going.
