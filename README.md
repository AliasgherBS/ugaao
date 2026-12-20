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

## To go live

None of this has been done, and the tooling assumed by the usual recipe is not here.
Checked on this machine: no `gh` on PATH and nothing under `winget list --id GitHub.cli`,
no global `vercel`, no `~/.vercel`, no `%APPDATA%\GitHub CLI`, and no git remote on this
repository.

The Vercel account itself is fine. It is the team `aliasgherbs-projects`, the same one
that hosts `ruko-zara`. There is no `ugaao` project in it yet.

### 1. The GitHub repository, by hand

There is no GitHub CLI and no token, so the repository has to be created in the browser:
open <https://github.com/new>, name it `ugaao`, make it private, and create it **empty** —
no README, no `.gitignore`, no licence, or the first push will be rejected.

Then, from the project root. Note the branch here is `master`, not `main`:

```powershell
git remote add origin https://github.com/<your-username>/ugaao.git
```

```powershell
git push -u origin master
```

### 2. Vercel, with npx

No global install is needed — `npx` runs the CLI straight from the registry:

```powershell
npx vercel login
```

```powershell
npx vercel link --yes --project ugaao
```

```powershell
npx vercel --prod
```

### 3. The one environment variable

Take the production URL that `--prod` prints, then set `NEXT_PUBLIC_SITE_URL` to it and
redeploy, so the Open Graph image and the canonical URL point at the real host rather
than the `ugaao.vercel.app` fallback baked into `app/layout.tsx`:

```powershell
npx vercel env add NEXT_PUBLIC_SITE_URL production
```

```powershell
npx vercel --prod
```

It is not a secret. It is a public URL, and it is the only environment variable this
project has.

### 4. Then actually use it

Open the production URL, pick a plant, and run one real twenty-five minute session end to
end — staying in the tab, then deliberately leaving it for half a minute to watch the
plant droop and the clock hold. That last part has never been seen through to completion
by anything but a human, because the app pauses for an unattended browser by design.
