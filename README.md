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

None of this has been done. `gh` and `vercel` are not installed on this machine and
nobody is authenticated, so the repository does not exist on GitHub and the project does
not exist on Vercel. These are the exact remaining steps, in order, from the project
root.

The Vercel account itself is reachable and has been checked: it is the team
`aliasgherbs-projects`, the same one that hosts `ruko-zara`. There is no `ugaao`
project in it yet, so `vercel link` below will offer to create one.

One-time, if the tools are not installed:

```powershell
winget install --id GitHub.cli
```

```powershell
npm i -g vercel
```

Then:

```powershell
gh auth login
```

```powershell
vercel login
```

```powershell
gh repo create ugaao --private --source=. --remote=origin --push
```

```powershell
vercel link --yes --project ugaao
```

```powershell
vercel --prod
```

Take the production URL that last command prints, then set the one variable and redeploy
so the Open Graph image points at the right host:

```powershell
vercel env add NEXT_PUBLIC_SITE_URL production
```

```powershell
vercel --prod
```

Finally, open the production URL and run one real session end to end.
