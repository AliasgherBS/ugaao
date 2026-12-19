<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:ugaao -->

## Ugaao — project rules

The product is **Ugaao**. The local folder is `focus-forest` and stays that way; the
repository and Vercel project are `ugaao`. Do not rename the folder.

`PLAN.md` is the specification and the authority. `DECISIONS.md` records every choice
the plan left open.

Hard rules, all of them from `PLAN.md`:

1. **No backend, no database, no API routes, no model call.** Static build plus
   `localStorage`. (§9.1, §9.6)
2. **No audio files anywhere in this repository.** All ambience is synthesised with the
   Web Audio API. (§8.7)
3. **Time is computed from `Date.now()`**, never accumulated from ticks. The interval
   exists only to trigger a re-render. (§9.2)
4. **Every technique needs a real, checkable origin** — a named person, book or company,
   with a date. Never attribute a method to a country, religion or ethnic group as folk
   wisdom. Unverifiable origins ship as `Origin unclear` or the technique is dropped and
   the drop recorded in `DECISIONS.md`. (§7.3)
5. **No colour is hardcoded in a component.** Everything comes from the tokens in
   `app/globals.css`. (§8.4)
6. **The plant never dies.** Leaving pauses growth after a silent 20-second grace period;
   the plant is always kept. (§9.3)
7. No animation library, no sprite sheets, no UI library. Plants are parametric SVG.

### Module boundaries

- `lib/*` — pure, dependency-free TypeScript. Unit tested. No browser APIs.
- `lib/client/*` — touches browser APIs. Imported only from client components.
- `components/*` — no timing or storage logic of its own.
- There is no server code. If a file imports a Node API, it is in the wrong repository.

Imports between local modules carry an explicit `.ts`/`.tsx` extension so that
`node --experimental-strip-types` can run the tests directly against the same sources.

### Commands

```
npm run dev     # local dev server
npm run build   # production build, must be green
npm test        # node:test, must be green
```

<!-- END:ugaao -->
