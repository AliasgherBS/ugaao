# Decisions

`PLAN.md` is the specification. Where it already decided something, it wins and the
decision is not repeated here. This file records the choices the plan left open, the
places where two of its own rules pulled against each other, and every judgement made
about the sourcing rule in §7.3.

Each entry says what was chosen and why, so that a later change is an argument with a
recorded position rather than a guess about what someone meant.

---

## 1. Techniques and their origins (§7.3)

The rule: every technique needs a real, checkable origin — a named person, book or
company, with a date. No method is ever attributed to a country, religion or ethnic
group as folk wisdom. An origin that cannot be verified ships as `Origin unclear`, or
the technique is dropped and the drop is recorded here.

### 1.1 Nothing was dropped

Eleven techniques are in the library and all eleven shipped. **No technique was dropped
for want of an origin.** One ships as `Origin unclear`, and three carry a `contested`
flag that puts the dispute in the card itself rather than in a footnote.

### 1.2 Origin unclear — one

**Deep block.** The ninety-minute block is folklore built on top of ultradian-rhythm
claims that are themselves contested. The phrase *deep work* is Cal Newport's, from his
2016 book of that name, but that book argues for long uninterrupted blocks **without
prescribing a length**, so it cannot be cited as the source of ninety minutes. Rather
than drop a block length that people plainly find useful, the card opens with
`Origin unclear` and then says exactly what *is* known and who said it. The about page
lists it as unclear, reading that status from the data rather than from prose, so the two
cannot drift apart.

### 1.3 Contested, and the card says so — three

- **52 / 17.** A 2014 analysis of DeskTime time-tracking data by Julia Gifford, then at
  the Draugiem Group. It is a software company's analysis of its own users, not a study;
  DeskTime's own 2021 rerun produced 112/26 instead. The card opens with the dispute
  rather than burying it.
- **Ultradian rhythm.** Nathaniel Kleitman's basic rest–activity cycle, early 1960s. Well
  evidenced for sleep; disputed for waking hours since Kripke and colleagues challenged it
  in 1977. Both halves of that are in the card.
- **The Ivy Lee method.** Attributed to Ivy Lee and Charles M. Schwab of Bethlehem Steel
  and usually dated 1918. The earliest written account anyone has produced dates from the
  1960s — Scott Cutlip's *The Unseen Power* is the usual citation — and no primary source
  is known. The card says the story may be a story.

### 1.4 Dates that were checked and corrected

- **Flowtime** is Zoë Read-Bivens, **2016**, not 2015. Write-ups since agree on the name
  and the year; the original blog post is hard to find now, and the card says so.
- **Timeboxing** is Scott Schultz's Rapid Iterative Production Prototyping at DuPont,
  1988, described at length in James Martin's *Rapid Application Development*, 1991. It is
  not an Agile invention and is not dated to the 1990s here.
- **Kaizen.** Masaaki Imai's 1986 book carries the date. Robert Maurer's *One Small Step
  Can Change Your Life: The Kaizen Way* is credited for the personal-habit application
  **with no year**, because its publication year could not be verified to the standard the
  rest of the file is held to. A missing year is better than a wrong one.
- **Eat the frog.** Brian Tracy, *Eat That Frog!*, 2001. Tracy credits the line to Mark
  Twain; Quote Investigator finds no evidence Twain said it and dates the earliest
  attribution to 1988. The card credits Tracy and says the Twain line is not Twain's.

### 1.5 Where the rule bit

`kaizen` is a Japanese word and the technique is named with it. It is credited to **Masaaki
Imai and his 1986 book**, which is a named person with a date, not to Japan, Japanese
industry or Japanese culture. The same test was applied to every card: if the origin line
could be rewritten as "an old <nationality> practice", it was not good enough.

### 1.6 The test enforces this

`test/techniques.test.ts` holds 87 assertions, including: every technique has an origin
containing either a four-digit year or the exact words `Origin unclear`; no origin
mentions a country, nationality or religion as the source; every `contested: true`
technique's body admits the dispute; every caveat says when the method does **not** suit
you. A new technique cannot be added without clearing them.

---

## 2. Product decisions the plan left open

| Decision | Choice | Why |
| --- | --- | --- |
| Sessions shorter than one minute of work | Not added to the garden | A plant for eight seconds of work would make the garden a lie. The plan says the plant is always kept (§9.3); below a minute there is nothing to keep. |
| The recommender's table | 18 cells, not 9: time × head × shape | Three questions with 3 × 2 × 3 answers. Nine cells would have ignored a whole question. |
| The recommender's output | One technique, plus one `why` line | A ranked list is another decision to make, which is what the asker was trying to avoid. |
| Flowtime in the runnable timer | Special-cased by id, with a 120-minute ceiling | It is the one open-ended method; it needs an end so the plant can finish and the tab can be closed. |
| The technique picker | A native `<select>` | It is a long list that needs grouping, a keyboard, and no bugs. A hand-built dropdown would have been all three of those problems. |
| Planning aids (Ivy Lee, eat the frog) | Stored, not timed | They structure work; they do not time it. They get their own small panels and their own fields in the store. |
| `Just a timer` | Not in the library | It is not a technique and has no origin, so it has no library card. It is the default choice in the picker. |

---

## 3. Visual decisions

| Decision | Choice | Why |
| --- | --- | --- |
| `--text-faint` | Light `#677060`, dark `#7a836f`, not §8.4's `#9AA193` / `#636B5C` | §8.10 asks for a 4.5:1 contrast check. The specified values fail it in both themes. The check wins over the swatch. |
| A new token, `--petal` | Light `#ffffff`, dark `#edf1e6` | Jasmine blossoms were invisible against the light background. No colour is hardcoded in a component (§8.4), so the fix had to be a token. |
| The plant stage height | 34vh on a phone, 42vh above 768px, stepping down again below 860px and 700px of viewport height — not §8.2's 55% | §16.2 asks for the Start button above the fold **at every viewport size**, and that requirement wins. Measured at 360×640, 375×812, 390×844, 414×736, 768×1024, 1024×768, 1280×800 and 1440×900: Start is above the fold at all of them. |
| Stylesheet | One file, `app/globals.css` | No UI library and no CSS modules were asked for; one file keeps every token in one place where the no-hardcoded-colour rule can be checked by reading. |
| Navigation | Plain `<a href>`, not `next/link` | `next/link` prefetches, which is a network request after load. The app has four pages and no need for them. |

---

## 4. Data and architecture decisions

| Decision | Choice | Why |
| --- | --- | --- |
| `frog: string` added to the store | Beyond §9.4's shape | Eat the frog needs somewhere to put the frog. One field, migrated like the rest. |
| `contested?: boolean` added to `Technique` | Beyond §7.2's shape | §7.3 needs a machine-readable way to say "this one is disputed" so the about page and the tests can both read it. |
| Import validation | zod | Imported files are the only untrusted input in the app. Hand-rolled validation for a nested shape is where the bug would have been. |
| Import failure message | "That file did not look right. Nothing changed." | §16 asks for calm. No stack trace, no blame, and the garden is genuinely untouched. |
| Local module imports | Explicit `.ts` / `.tsx` extensions | So `node --experimental-strip-types` runs the tests against the same source files the app uses, with no build step and no second copy of the code. |
| Writes to `localStorage` | Debounced 500 ms, flushed on hide | A write per tick would be wasteful; a lost session would be worse. |
| Two tabs open at once | Last tab to be hidden wins | There is no cross-tab merge. The plan does not ask for one, and the honest simple behaviour is better than a half-working sync. Export exists for anyone who cares. |
| `cacheComponents` | Turned **off** in `next.config.ts` | The scaffold turns it on. With it on, `dynamicParams = false` is rejected, so `/ways/[id]` becomes a partially prerendered route: a technique id that does not exist renders the not-found page but answers **200**, and answering at all needs a server. §9.1 asks for a static build and nothing else, so the flag goes. All eleven technique pages are static files and an unknown id is a real 404. The hydration guards it forced (a mount effect for the clock and for the day key) were kept: they are correct either way. |
| Two ESLint rules turned off | `@next/next/no-html-link-for-pages` and `react-hooks/set-state-in-effect`, each with its reason in `eslint.config.mjs` | The first forbids the plain anchors that keep the app off the network; the second forbids the mount effects that `cacheComponents` requires. Both rules are wrong for this app, and the config says why rather than leaving eleven red errors to be ignored. |
| `app/plant-check/` | Deleted after use | A local-only page that rendered all six species at five growth values side by side. It did its job and was never committed. |

---

## 5. Build-order decisions

- **W10 (the share card) was brought forward before W6.** The card renderer needed the
  plant SVGs settled, and settling them early made the timer work that followed simpler.
- **Commits are grouped where work items are inseparable** (W2+W3, W8+W9, W11–W13,
  W14–W16, W17+W18). Each commit message says which items it covers.

---

## 6. What was not done, and why

- **No GitHub repository.** `gh` is not installed and nobody is authenticated. §12.2's
  `gh repo create` was skipped. The work is committed locally.
- **No Vercel project and no production deployment.** `vercel` is not installed and nobody
  is authenticated. §12.3 was skipped in full. `README.md` ends with the exact commands.
- **No real phone or tablet.** W18 was done against emulated viewports at the sizes §13
  lists, in both themes. A real Android and a real iPhone have not touched this build.
