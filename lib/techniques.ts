/* Ugaao — the technique library. PLAN.md §7.

   SOURCING RULE, §7.3, mandatory:
   every origin names a real, checkable source — a person, a book, a paper or a
   company, with a date. No method is attributed to a country, a religion or an
   ethnic group as folk wisdom. Where an origin could not be verified it says so,
   and where the method or its story is contested the card says that in a line.
   test/techniques.test.ts enforces all of this.

   Pure data. No browser APIs. */

import type { Technique } from './types.ts';
import { expandSchedule, scheduleMs } from './client/session.ts';

/** The default. Not part of the library, because it is not a method. */
export const SIMPLE: Technique = {
  id: 'simple',
  name: 'Just a timer',
  origin: 'No method at all.',
  summary: 'One block of time. Nothing clever.',
  body: 'A single stretch of work with nothing attached to it. Pick a length, start, stop when it ends.',
  caveat: null,
  phases: [{ kind: 'work', minutes: 25, label: 'focus' }],
  repeats: 1,
  longBreak: null,
  isPlanning: false,
};

export const TECHNIQUES: Technique[] = [
  {
    id: 'pomodoro',
    name: 'Pomodoro',
    origin:
      'Francesco Cirillo, who devised it as a university student in the late 1980s and published The Pomodoro Technique in 2006.',
    summary: 'Twenty-five minutes of work, five away, four times, then a longer break.',
    body: `Twenty-five minutes of work, then five minutes away, four times over, and then a longer break. The length is arbitrary and Cirillo has always said so: the point is not the number but the commitment that while the timer runs, the task is the only thing happening, and that an interruption you cannot avoid voids the block rather than pausing it. It suits days when starting is hard, because twenty-five minutes is a small enough promise to make. It suits work made of many small pieces, where a natural stopping point comes round often. The five minutes are meant to be spent away from the screen; spent scrolling, they restore very little. Most people who say Pomodoro does not work for them have only ever tried this one length, which was never meant to be universal.`,
    caveat:
      'your work has a long warm-up, and twenty-five minutes is just enough time to get annoyed.',
    phases: [
      { kind: 'work', minutes: 25, label: 'focus' },
      { kind: 'break', minutes: 5, label: 'break' },
    ],
    repeats: 4,
    longBreak: 15,
    isPlanning: false,
  },
  {
    id: 'fifty-two-seventeen',
    name: '52 / 17',
    origin:
      'A 2014 analysis of DeskTime time-tracking data by Julia Gifford, then at the Draugiem Group.',
    summary: 'Fifty-two minutes of work, seventeen minutes properly away.',
    body: `In 2014 the time-tracking company DeskTime looked at the ten per cent of its users who spent the most of their day inside applications it counted as productive, and found their work arrived in stretches of roughly fifty-two minutes, separated by roughly seventeen minutes away. The figure is disputed on exactly that ground: it is an average over many irregular sessions rather than a rule anyone was following, and DeskTime's own rerun in 2021 produced a different ratio, nearer 112 and 26. Treat it as a useful shape, not a law. What it is genuinely good for is work with a run-up: reading, writing, anything where the first ten minutes go on remembering where you were. Fifty-two minutes leaves room for that and still ends before attention drains, and seventeen is long enough to be a real break.`,
    caveat: 'you are interrupted every ten minutes anyway.',
    phases: [
      { kind: 'work', minutes: 52, label: 'focus' },
      { kind: 'break', minutes: 17, label: 'break' },
    ],
    repeats: 1,
    longBreak: null,
    isPlanning: false,
    contested: true,
  },
  {
    id: 'deep-block',
    name: 'Deep block',
    origin:
      'Origin unclear. The ninety-minute figure is usually traced to ultradian-rhythm claims, which are contested; the phrase deep work is Cal Newport\u2019s, from his 2016 book of that name, which argues for long uninterrupted blocks without prescribing a length.',
    summary: 'One long block — ninety minutes — and then twenty minutes properly away.',
    body: `A single long block for work that costs something to start: writing, coding, drawing, reading something difficult. The case for it is not that ninety minutes is a magic number — we could not verify that it is, and the ultradian card explains why we are sceptical — but that short blocks tax work with a long warm-up. If it takes fifteen minutes to get back into a draft, a twenty-five-minute block spends more than half of itself warming up. Ninety leaves an hour of real work after the warm-up, and twenty minutes afterwards is long enough to actually leave the desk. Use it when you have one thing to do and the time to do it. Do not use it to grind: if you are flagging at sixty minutes, stop at sixty.`,
    caveat: 'you are tired, or the work in front of you is a list of small unrelated things.',
    phases: [
      { kind: 'work', minutes: 90, label: 'focus' },
      { kind: 'break', minutes: 20, label: 'break' },
    ],
    repeats: 1,
    longBreak: null,
    isPlanning: false,
  },
  {
    id: 'flowtime',
    name: 'Flowtime',
    origin:
      'Zo\u00eb Read-Bivens, 2016, in a post on her own blog. Write-ups since agree on the name and the year; the original post is hard to find now.',
    summary: 'Work until you stop naturally, then take a break in proportion to what you did.',
    body: `Read-Bivens' objection to Pomodoro was that the timer is a tyrant: it interrupts you at twenty-five minutes whether you are stuck or flying. Flowtime turns it round. You note what you are working on and when you started, then work until you genuinely want to stop. The break is then sized to the work — roughly five minutes after a short stretch, eight after half an hour, ten after an hour, fifteen after more than ninety minutes. You also note when you stopped and why, and over a week that record tells you more about your own attention than any timer does. Here it runs as an open block with a generous ceiling: stop whenever you like, and Ugaao will tell you how long a break the method suggests.`,
    caveat:
      'you tend not to stop at all, or you are avoiding something and need a bell to make you start.',
    phases: [{ kind: 'work', minutes: 120, label: 'focus' }],
    repeats: 1,
    longBreak: null,
    isPlanning: false,
  },
  {
    id: 'timeboxing',
    name: 'Timeboxing',
    origin:
      'Scott Schultz\u2019s Rapid Iterative Production Prototyping at DuPont, 1988; described at length in James Martin\u2019s Rapid Application Development, 1991.',
    summary: 'A fixed box of time for one task. What is not done when it closes is not done.',
    body: `Timeboxing comes out of software project management, where it means fixing the time and letting the scope move rather than the other way round. Applied to one person it means deciding before you start that this task gets forty minutes, and then letting forty minutes be the answer. It is the specific cure for work that expands to fill whatever it is given: tidying a document, researching a decision you have already made, answering mail. The discipline is all in what happens at the end. If the box closes and the task is unfinished, you decide deliberately whether to give it another box or to let it go — what you do not do is drift into another hour. Choose the length honestly. A box you always overrun teaches you nothing.`,
    caveat: 'the task genuinely cannot be done badly — a tax return, a surgical checklist.',
    phases: [{ kind: 'work', minutes: 40, label: 'focus' }],
    repeats: 1,
    longBreak: null,
    isPlanning: false,
  },
  {
    id: 'kaizen',
    name: 'Kaizen — one small step',
    origin:
      'Masaaki Imai introduced kaizen to Western management in Kaizen: The Key to Japan\u2019s Competitive Success, 1986. Applying it to personal habits is Robert Maurer\u2019s, in One Small Step Can Change Your Life: The Kaizen Way.',
    summary: 'Five minutes. Small enough that refusing it would be silly.',
    body: `Kaizen means continual improvement in small increments. Masaaki Imai's 1986 book brought the industrial practice to Western management, and Robert Maurer later applied the same logic to personal change. His argument is about fear rather than time: a large goal provokes enough resistance to stop you starting, while a step small enough to seem trivial slips past it. So the session is one minute, or five, or ten — deliberately too small to dread. You are allowed to stop when it ends. Most of the time you will not, because starting was the hard part and it is now behind you. This is the technique for the day when you have opened the document four times and closed it four times. It is not for producing a lot of work. It is for producing some.`,
    caveat: 'you are already working and want a longer block. This one is for starting.',
    phases: [{ kind: 'work', minutes: 5, label: 'focus' }],
    repeats: 1,
    longBreak: null,
    isPlanning: false,
  },
  {
    id: 'ultradian',
    name: 'Ultradian rhythm',
    origin:
      'Nathaniel Kleitman\u2019s basic rest\u2013activity cycle, proposed in the early 1960s. Well evidenced for sleep; disputed for waking hours since Kripke and colleagues challenged it in 1977.',
    summary: 'Ninety on, twenty off, on the theory that attention runs in cycles. Contested.',
    body: `Kleitman, who also co-discovered REM sleep, proposed that the roughly ninety-minute cycle visible through the night continues through the day as a basic rest–activity cycle. The sleep half of that claim is solid. The waking half has been argued over since the 1970s, when Kripke and colleagues reported finding no such cycle outside sleep; later work does report ultradian cycles while awake, but attributes them to different mechanisms. The popular advice to work in ninety-minute blocks because your body insists on it goes further than the evidence does, and we would rather say so than sell it. What survives the scepticism is unobjectionable: long blocks with real breaks suit long work, and attention is not a constant. Run three across a day if the shape fits you. Do not believe it is biology.`,
    caveat: 'you want a claim you can lean on. The waking ninety-minute cycle is disputed.',
    phases: [
      { kind: 'work', minutes: 90, label: 'focus' },
      { kind: 'break', minutes: 20, label: 'break' },
    ],
    repeats: 3,
    longBreak: null,
    isPlanning: false,
    contested: true,
  },
  {
    id: 'two-minute-rule',
    name: 'The two-minute rule',
    origin: 'David Allen, Getting Things Done, 2001.',
    summary: 'If it takes less than two minutes, do it now rather than writing it down.',
    body: `Allen's rule belongs to a larger system but survives perfectly well on its own. When you are working through a pile of small undone things — a reply, a form, a bill, a bin — anything that would take less than about two minutes costs more to track than to do. Writing it down, carrying it, re-reading it later and deciding about it a second time is simply more work than the task was. So you do it, and it is gone. The rule is for processing, not for interrupting: it applies while you are going through a backlog, not while you are mid-task. Used wrongly it becomes a licence to answer every message the moment it arrives, which is the opposite of what the rest of Allen's system exists for.`,
    caveat:
      'you are using it to avoid the large thing. Small tasks are very comfortable to hide inside.',
    phases: [],
    repeats: 1,
    longBreak: null,
    isPlanning: true,
  },
  {
    id: 'ivy-lee',
    name: 'The Ivy Lee method',
    origin:
      'Attributed to the publicist Ivy Lee and to Charles M. Schwab of Bethlehem Steel, usually dated 1918. The earliest written account anyone has produced is from the 1960s, and no primary source is known.',
    summary: 'Six tasks, written the night before, in order, done one at a time.',
    body: `At the end of the day you write down the six most important things to do tomorrow — no more than six — and put them in order of importance. The next morning you start at the top and stay on that one thing until it is finished, then move to the second. Anything still undone at the end of the day moves to tomorrow's list of six. That is the whole method. Its value is not the number six; it is that the ordering decision is made the night before, by a version of you who is not yet tired and not yet avoiding anything. The famous story — a consultant, a steel magnate, a cheque for twenty-five thousand dollars — is retold everywhere and documented nowhere we could find earlier than the 1960s. We would rather you knew that.`,
    caveat: 'your day is mostly reactive and a fixed order collapses by ten in the morning.',
    phases: [],
    repeats: 1,
    longBreak: null,
    isPlanning: true,
    contested: true,
  },
  {
    id: 'eat-the-frog',
    name: 'Eat the frog',
    origin:
      'Brian Tracy, Eat That Frog!, 2001. Tracy credits the line to Mark Twain; Quote Investigator finds no evidence Twain said it, and the earliest attribution to him it located dates from 1988.',
    summary: 'Do the task you are most avoiding first, before anything easier reaches you.',
    body: `Pick the one thing you are most likely to put off — the call, the chapter, the difficult message — and do it first, before mail, before the easy wins. The case for it is about dread rather than willpower: the task does not get smaller while you avoid it, and avoiding it quietly taxes the whole morning. Tracy's book opens with the line about eating a live frog and attributes it to Mark Twain. There is no evidence Twain said it; the earliest attribution anyone has found appeared in 1988, long after his death, and the trail leads more plausibly to an eighteenth-century French writer. The advice is sound whoever said it first. Name your frog, put it at the front of the day, and give it a real block rather than the last twenty minutes.`,
    caveat:
      'the thing you are avoiding is avoidable because it should not be on the list at all.',
    phases: [],
    repeats: 1,
    longBreak: null,
    isPlanning: true,
    contested: true,
  },
  {
    id: 'pareto',
    name: 'The 80/20 observation',
    origin:
      'Vilfredo Pareto\u2019s 1896 study of income distribution; Joseph M. Juran named it the Pareto principle in his Quality Control Handbook, 1951.',
    summary: 'An observation about how outcomes are distributed. It is not a schedule.',
    body: `Pareto noticed that a small share of the population held most of the land, and Juran later generalised the shape and attached Pareto's name to it. The useful version for a working day is a question rather than a rule: of everything on this list, which one or two things actually move the outcome? The answer is often uncomfortable, because the work that matters is usually harder than the work that is merely visible. What the principle is not is a plan. It does not tell you to work a fifth of the time, and the numbers are not exact — they describe skewed distributions, they are not a law containing an eighty and a twenty. Use it before you start, to choose. Then use a timer to actually do the thing.`,
    caveat: 'you came here for a schedule. This one only helps you choose what to put in it.',
    phases: [],
    repeats: 1,
    longBreak: null,
    isPlanning: true,
  },
];

/** Techniques that can actually be run as a timer. */
export const TIMER_TECHNIQUES: Technique[] = TECHNIQUES.filter((t) => !t.isPlanning);

/** Techniques that shape what you do rather than how long. §7.2 */
export const PLANNING_TECHNIQUES: Technique[] = TECHNIQUES.filter((t) => t.isPlanning);

export const ALL_RUNNABLE: Technique[] = [SIMPLE, ...TIMER_TECHNIQUES];

export function techniqueById(id: string, custom: Technique[] = []): Technique | null {
  if (id === SIMPLE.id) return SIMPLE;
  return TECHNIQUES.find((t) => t.id === id) ?? custom.find((t) => t.id === id) ?? null;
}

export function runnableById(id: string, custom: Technique[] = []): Technique {
  const t = techniqueById(id, custom);
  if (!t || t.isPlanning || t.phases.length === 0) return SIMPLE;
  return t;
}

/** Flowtime has no fixed end: it runs open and the break is sized afterwards. */
export const OPEN_ENDED_IDS = new Set(['flowtime']);

export function isOpenEnded(t: Technique): boolean {
  return OPEN_ENDED_IDS.has(t.id);
}

/** The break Flowtime suggests for a stretch of work of this many minutes. */
export function flowtimeBreakMinutes(workedMinutes: number): number {
  if (workedMinutes < 25) return 5;
  if (workedMinutes < 50) return 8;
  if (workedMinutes <= 90) return 10;
  return 15;
}

/** One line describing what a technique will actually do. */
export function scheduleSummary(t: Technique): string {
  if (t.isPlanning) return 'A way of choosing, not a schedule.';
  if (isOpenEnded(t)) return 'Open-ended. Stop when you want to.';
  const phases = expandSchedule(t);
  const total = Math.round(scheduleMs(phases) / 60_000);
  const work = phases.filter((p) => p.kind === 'work');
  if (phases.length === 1) return `${phases[0].minutes} minutes`;
  const shape = phases[1]
    ? `${phases[0].minutes} on, ${phases[1].minutes} off`
    : `${phases[0].minutes} minutes`;
  return work.length > 1 ? `${shape}, ${work.length} times — ${total} minutes in all` : shape;
}
