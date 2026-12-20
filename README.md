# Ugaao

A focus timer that grows a plant while you work.

Pick a plant, pick a way of working, press start. The plant grows while you stay in the
tab and stops growing while you are away. It never dies, and whatever you grew is yours
to keep.

The local folder is `focus-forest`. The product, the repository and the Vercel project
are **Ugaao**. `PLAN.md` is the specification; `DECISIONS.md` records every choice the
plan left open.

## What it is

- **Eleven ways to work**, each with a real, checkable origin — a named person, book or
  company, with a date. Where an origin cannot be verified it says `Origin unclear`, and
  where a method is disputed the card says so. No method is attributed to a country, a
  religion or a culture as folk wisdom.
- **Six plants**, drawn as parametric SVG from a single `growth` value. No sprite sheets,
  no animation library.
- **Forest and rain ambience**, synthesised in the browser with the Web Audio API.
  There are no audio files in this repository and there is nothing to download.
- **A garden** of everything you have grown, held in this browser, exportable as a file.

## What it is not

There is no backend, no database, no API route, no account and no model call. The whole
app is a static build plus `localStorage`. Nothing you type or grow leaves your browser
unless you export it yourself.

## Running it

```
npm install
npm run dev      # http://localhost:3000
npm run build    # production build; must be green
npm test         # node:test, 193 tests; must be green
npm run lint
npm run make-icons   # regenerates app/apple-icon.png from scripts/make-icons.ts
```

The tests run straight against the TypeScript sources with
`node --test --experimental-strip-types`, which is why local imports carry explicit
`.ts` extensions.

## How it is laid out

```
app/              Pages. No server code anywhere in this repository.
components/       Presentation only; no timing and no storage logic.
lib/              Pure TypeScript. No browser APIs. Unit tested.
lib/client/       The parts that touch the browser: storage, audio, timing, presence.
scripts/          A dependency-free PNG writer for the app icons.
test/             node:test suites.
```

If a file in here ever imports a Node API, it is in the wrong repository.

## Three things worth knowing before changing it

1. **Time comes from `Date.now()`.** State holds `startedAt`; the remaining time is
   always computed. The one-second interval exists only to trigger a re-render. Never
   accumulate time from ticks.
2. **Leaving is forgiven for twenty seconds, silently, in both directions.** The grace
   period is in `lib/client/presence.ts`, the state machine is pure, and it is tested.
3. **No colour is hardcoded in a component.** Every colour is a token in
   `app/globals.css`, and both themes carry every token.

## Environment

One variable, and it is not a secret:

```
NEXT_PUBLIC_SITE_URL=https://<your-production-url>
```

It is used only to build absolute Open Graph URLs. There is no `.env.local` to pull,
no key to rotate and nothing in this repository that needs protecting.

## Live

**<https://ugaao.vercel.app>**

Deployed from this folder on 2026-12-20, to the Vercel team `aliasgherbs-projects` —
the same account that hosts `ruko-zara`. The upload goes straight from disk, so there is
no GitHub repository behind it and none is required.

To redeploy after a change, from the project root:

```powershell
vercel --prod --yes
```

### What was checked on the live site

- `/`, `/about`, `/ways/pomodoro` and `/ways/kaizen` all answer 200; an id that does not
  exist, such as `/ways/not-a-real-method`, answers a real **404** rather than a soft one.
  That is what turning `cacheComponents` off bought, and it holds in production.
- `/manifest.webmanifest`, `/icon.svg` and `/opengraph-image` all serve.
- Seven resources on load, **no third-party hosts**, and still seven after running a whole
  session through to the end: nothing is fetched once the page is up.
- No console output of any kind.
- A preview session ran end to end — phase, counting clock, progress arc, a plant drawing
  itself, and the favicon swapping to a generated PNG — then stopped cleanly and wrote
  nothing to `localStorage`, which is what "this one is not kept" is supposed to mean.

### `NEXT_PUBLIC_SITE_URL` is deliberately not set

The fallback in `app/layout.tsx` is `https://ugaao.vercel.app`, which is exactly the
production host Vercel assigned. The Open Graph tag on the live page already reads
`https://ugaao.vercel.app/opengraph-image`, so setting the variable would change nothing.
It is worth setting only if the site ever moves to a custom domain:

```powershell
vercel env add NEXT_PUBLIC_SITE_URL production
```

## Still to do

**A GitHub repository.** There is no `gh` on this machine and no token, so the repo has
to be made by hand: open <https://github.com/new>, name it `ugaao`, private, and create it
**empty** — no README, no `.gitignore`, no licence, or the first push is rejected. Then,
noting that the branch here is `master` and not `main`:

```powershell
git remote add origin https://github.com/<your-username>/ugaao.git
```

```powershell
git push -u origin master
```

Vercel does not need this. It is for the code having somewhere to live.

**One real twenty-five minute session.** Open the live URL, pick a plant, start, and stay
in the tab — then leave it for half a minute to watch the plant droop and the clock hold.
Nothing but a person can finish that: the app pauses for an unattended browser on purpose,
which is the one part of it that cannot be tested automatically.

**A real phone.** The responsive pass was done on emulated viewports from 360px up, never
on actual hardware.
