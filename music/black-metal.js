// The life of a black metal song. One tune of eight bars wears away, a note at a
// time, until hardly anything stands. Out of the ruin another tune grows, and what
// decides which of its notes live is how they sound against the first: it is a
// stranger until the two are heard together, and then each turns out to be what the
// other was missing. What of that is heard, and when, is another story in each kind.
//
// The second guitar, the ground and the feet have lives of their own by rules of
// the same names, and one set of habits: what the tune has learnt to do they do too.

import { best, IN_THREE, RHYTHMS } from "./compose.js";
import { beneath, harmonise, numbered } from "./counterpoint.js";
import { grown, unlike } from "./grow.js";
import { travelled } from "./harmony.js";
import { plaint, sour } from "./heavy.js";
import { Phrase, chordAt, hits, join, noted, onto, stack } from "./phrase.js";
import { forget, lived as wroteDown, ownRules } from "./rules.js";
import { mod, q } from "./time.js";

/** Every line is so many bars, but the feet's, which are two. */
const BARS = 8;
const sum = (x) => x.reduce((a, b) => a + b, 0), mean = (x) => sum(x) / x.length;

// ---- Moves: of one bar of a tune ----

/** Bar `k` of a line as `[{ at, long, degree }]`, put back as `f` makes it. Nothing is ever held over a bar line; and what goes past his lowest note or his highest turns back there. */
function inBar(x, k, meter, f, [low, top]) {
  const from = meter * k, own = x.events.filter((e) => e.at >= from && e.at < from + meter);
  if (!own.length) return x;
  const said = f(own.map((e) => ({ at: e.at - from, long: Number(e.dur), degree: e.degree })), k);
  return x.filter((e) => !own.includes(e)).and(said.map(({ at, long, degree }) => ({ at: q(from + at), dur: q(long), degree: degree < low ? 2 * low - degree : degree > top ? 2 * top - degree : degree, vel: 0.75 })));
}
const firstOf = (x, k, meter) => x.events.find((e) => e.at >= meter * mod(k, BARS))?.degree ?? 1;
const longest = (notes) => notes.reduce((a, b) => (b.long > a.long ? b : a));
/** A note made two, the first the longer; what lasts less than a beat is left alone. */
function split(notes, note, first, second) {
  if (note.long < 1) return notes;
  const cut = note.long === 3 ? 2 : note.long === 3 / 2 ? 1 : note.long / 2;
  return notes.flatMap((n) => (n === note ? [{ ...n, long: cut, degree: first }, { at: n.at + cut, long: n.long - cut, degree: second }] : [n]));
}

/** How unlike the eight bars before a tune may be, and still be known for the same. */
export const FOLLOWED = 0.55;

/** What can be done to a tune, a bar at a time, in bars of `meter` beats, by who has notes from here to there. */
export function moves(meter, reach = [0, 16]) {
  const one = (f) => ({ terms: 1, make: (ctx, x, k, n) => inBar(x, k, meter, (notes) => f(notes, n, { ctx, x, k }), reach) });
  return {
    // ---- It wears ----
    // Its slightest note is gone, and the one before it lasts instead.
    loses: one((notes) => {
      if (notes.length < 2) return notes;
      const weak = notes.slice(1).reduce((a, b) => (b.long + (b.at % 1 ? 0 : 0.5) < a.long + (a.at % 1 ? 0 : 0.5) ? b : a)), i = notes.indexOf(weak);
      return notes.flatMap((n, j) => (j === i ? [] : j === i - 1 ? [{ ...n, long: weak.at + weak.long - n.at }] : [n]));
    }),
    holds: one((notes) => [{ at: 0, long: meter, degree: longest(notes).degree }]),
    outlasts: one((notes, _, { x, k }) => [{ at: 0, long: meter, degree: x.events.findLast((e) => e.at < meter * (k || BARS))?.degree ?? notes[0].degree }]),
    sinks: one((notes) => { const top = Math.max(...notes.map((n) => n.degree)); return notes.map((n) => (n.degree === top ? { ...n, degree: top - 1 } : n)); }),
    breathes: one((notes) => notes.flatMap((n) => (n.at >= meter - 1 ? [] : [{ ...n, long: Math.min(n.long, meter - 1 - n.at) }]))),
    // ---- It grows ----
    stirs: one((notes, n) => { const long = longest(notes); return split(notes, long, long.degree, long.degree + n); }),
    walks: one((notes) => {
      const i = notes.findIndex((n, j) => notes[j + 1] && n.long >= 1 && [2, 3].includes(Math.abs(notes[j + 1].degree - n.degree)));
      return i < 0 ? notes : split(notes, notes[i], notes[i].degree, notes[i].degree + Math.sign(notes[i + 1].degree - notes[i].degree));
    }),
    leans: one((notes) => split(notes, notes[0], notes[0].degree + 1, notes[0].degree)),
    reaches: one((notes, n) => { const long = longest(notes); return notes.map((x) => (x === long ? { ...x, degree: x.degree + n } : x)); }),
    leads: one((notes, _, { x, k }) => {
      const to = firstOf(x, k + 1, meter), last = notes.at(-1), gap = to - last.degree;
      // (From the near side of where it goes; or, if it stands there already, from beyond.)
      const side = Math.sign(gap) || 1, from = to - side;
      return split(notes, last, last.degree, from === last.degree ? to + side : from);
    }),
    turns: one((notes) => notes.map((n) => ({ ...n, degree: 2 * notes[0].degree - n.degree }))),
    goesBack: one((notes) => { const end = notes.at(-1).at + notes.at(-1).long; return notes.map((n) => ({ ...n, at: end - n.at - n.long })).reverse(); }),
    // What another bar says, from where this one stood.
    takes: one((notes, j, { x, k }) => {
      const other = x.events.filter((e) => e.at >= meter * mod(k - j, BARS) && e.at < meter * (mod(k - j, BARS) + 1));
      return other.length ? other.map((e) => ({ at: Number(e.at) % meter, long: Number(e.dur), degree: e.degree + notes[0].degree - other[0].degree })) : notes;
    }),
    settles: one((notes, _, { ctx, k }) => notes.map((n) => (n.at % 2 === 0 || n.long >= 3 / 2 ? { ...n, degree: onto(n.degree, chordAt(ctx.way, meter * k + n.at)) } : n))),
    // ---- It remembers ----
    remembers: { terms: 2, make: (_, x, y, k) => { const is = (e) => e.at >= meter * k && e.at < meter * (k + 1); return x.filter((e) => !is(e)).and(y.events.filter(is)); } },
  };
}

// ---- Moves: of a ground, a root a bar ----

/** What can be done to roots; a hand is never laid on one that is `wrong` in this key. */
export function groundMoves(wrong) {
  const sound = (d, way) => { let r = mod(d - 1, 7) + 1; while (wrong.includes(r)) r = mod(r - 1 + way, 7) + 1; return r; };
  const one = (f) => ({ terms: 1, make: (_, x, k, n) => x.map((e, i, all) => (i === k ? { ...e, degree: f(e.degree, all, k, n) } : e)) });
  return {
    shifts: one((d, _, k, n) => sound(d + n, Math.sign(n))),
    stays: one((_, all, k) => all[mod(k - 1, BARS)].degree),
    falls: one((_, all, k) => sound(all[mod(k + 1, BARS)].degree + 4, 1)),
    trades: { terms: 1, make: (_, x, k) => x.map((e, i, all) => (i === k ? { ...e, degree: all[k + 1].degree } : i === k + 1 ? { ...e, degree: all[k].degree } : e)) },
    remembers: { terms: 2, make: (_, x, y, k) => x.map((e, i) => (i === k ? { ...e, degree: y.events[k].degree } : e)) },
  };
}

// ---- Moves: of a beat, two bars ----

const PLATES = ["ride", "hat", "open", "crash", "bell", "china"];
const every = (len, gap, from = 0) => Array.from({ length: Math.ceil((len - from) / gap) }, (_, i) => from + i * gap);
/** One limb given these strokes and no other. */
const limb = (x, hit, ats, vel = 0.72, was = [hit]) => x.filter((e) => !was.includes(e.hit)).and([...new Set(ats)].sort((a, b) => a - b).map((at) => ({ at: q(at), dur: q(1 / 4), hit, vel })));
const strokesOf = (x, hit) => x.events.filter((e) => e.hit === hit).map((e) => Number(e.at));

/** What can be done to a beat: the feet, the hand on the snare, the hand on a plate. */
export function beatMoves(meter) {
  const one = (f) => ({ terms: 1, make: (_, x, n) => f(x, n) }), len = 2 * meter;
  return {
    hurries: one((x) => {
      const feet = strokesOf(x, "kick"), more = feet.flatMap((at, i) => { const gap = (feet[i + 1] ?? len) - at; return gap > 1 / 4 && gap <= 2 ? [at + gap / 2] : []; });
      return limb(x, "kick", [...feet, ...more.filter((at) => at % (1 / 4) === 0)]);
    }),
    eases: one((x) => {
      const feet = strokesOf(x, "kick"), grid = feet.some((at) => at % (1 / 2)) ? 1 / 2 : feet.some((at) => at % 1) ? 1 : meter;
      return limb(x, "kick", feet.filter((at) => at % grid === 0));
    }),
    // Kick and snare by turns, the oldest blast; both at once; or the hands and the feet change places.
    blasts: one((x) => limb(limb(x, "kick", every(len, 1 / 2)), "snare", every(len, 1 / 2, 1 / 4))),
    hammers: one((x) => limb(limb(x, "kick", every(len, 1 / 2)), "snare", every(len, 1 / 2))),
    swaps: one((x) => x.map((e) => (e.hit === "kick" ? { ...e, hit: "snare" } : e.hit === "snare" ? { ...e, hit: "kick" } : e))),
    // One stroke a bar, half way; or two.
    lands: one((x, n) => limb(x, "snare", every(len, meter).flatMap((at) => (n === 1 ? [at + meter / 2] : meter === 4 ? [at + 1, at + 3] : [at + 1, at + 2])), 1)),
    rides: one((x, n) => limb(x, x.events.find((e) => PLATES.includes(e.hit))?.hit ?? "ride", every(len, n), 0.72, PLATES)),
    reaches: one((x, n) => x.map((e) => (PLATES.includes(e.hit) ? { ...e, hit: n } : e))),
    // The feet strike where the tune's notes begin.
    learns: { terms: 2, make: (_, x, y) => limb(x, "kick", [0, ...strokesOf(x, "kick"), ...y.events.map((e) => Number(e.at)).filter((at) => at < len && at % (1 / 4) === 0)]) },
  };
}

// ---- Rules ----

const BAR = ["one of", 0, 1, 2, 3, 4, 5, 6, 7], ROOT = ["one of", 1, 2, 3, 4, 5, 6, 7], STEP = ["one of", -1, 1];
/** A tune wears by these. */
export const WEARS = [
  { name: "a note is lost", from: "?x", to: ["loses", "?x", BAR], weight: 1.6 },
  { name: "a bar is held", from: "?x", to: ["holds", "?x", BAR] },
  { name: "a bar outlasts the next", from: "?x", to: ["outlasts", "?x", BAR] },
  { name: "its height sinks", from: "?x", to: ["sinks", "?x", BAR] },
  { name: "it stops for breath", from: "?x", to: ["breathes", "?x", BAR] },
  { name: "it settles on its ground", from: "?x", to: ["settles", "?x", BAR] },
];
/** And grows by these. */
export const GROWS = [
  { name: "a long note stirs", from: "?x", to: ["stirs", "?x", BAR, ["one of", -2, -1, 1, 2]] },
  { name: "a gap is walked", from: "?x", to: ["walks", "?x", BAR] },
  { name: "it leans and gives in", from: "?x", to: ["leans", "?x", BAR] },
  { name: "it reaches", from: "?x", to: ["reaches", "?x", BAR, ["one of", -3, -2, 2, 3, 4]] },
  { name: "a bar leads on", from: "?x", to: ["leads", "?x", BAR] },
  { name: "a bar turns over", from: "?x", to: ["turns", "?x", BAR] },
  { name: "a bar goes back", from: "?x", to: ["goesBack", "?x", BAR] },
  { name: "a bar is said elsewhere", from: "?x", to: ["takes", "?x", BAR, ["one of", 1, 2, 4]], weight: 1.4 },
  { name: "it settles on its ground", from: "?x", to: ["settles", "?x", BAR] },
];
/** Whoever remembers has the first tune back a bar at a time. */
const REMEMBERS = { name: "a bar is remembered", from: "?x", to: ["remembers", "?x", "first", BAR] };
/** The ground moves by these; a rule that has a name from above has its habit too. */
export const GROUND = [
  { name: "the ground gives way", from: "?x", to: ["shifts", "?x", ROOT, STEP] },
  { name: "the ground turns to its kin", from: "?x", to: ["shifts", "?x", ROOT, ["one of", -2, 2]] },
  { name: "a bar outlasts the next", from: "?x", to: ["stays", "?x", ROOT] },
  { name: "a bar leads on", from: "?x", to: ["falls", "?x", ROOT] },
  { name: "a bar is said elsewhere", from: "?x", to: ["trades", "?x", ["one of", 1, 2, 3, 4, 5, 6]] },
  { name: "a bar is remembered", from: "?x", to: ["remembers", "?x", "first", ROOT] },
];
/** And the drummer by these: he hears the tune, and does to his beat what it does. */
export const BEATS = [
  { name: "a note is lost", from: "?x", to: ["eases", "?x"] },
  { name: "a long note stirs", from: "?x", to: ["hurries", "?x"] },
  { name: "the feet learn the tune", from: "?x", to: ["learns", "?x", "tune"], weight: 1.5 },
  { name: "a bar is held", from: "?x", to: ["lands", "?x", 1] },
  { name: "it stops for breath", from: "?x", to: ["rides", "?x", ["one of", 1, 2]] },
  { name: "a gap is walked", from: "?x", to: ["rides", "?x", ["one of", 1 / 2, 1]] },
  { name: "it leans and gives in", from: "?x", to: ["lands", "?x", 2] },
  { name: "it reaches", from: "?x", to: ["reaches", "?x", ["one of", ...PLATES]] },
  { name: "a bar turns over", from: "?x", to: ["swaps", "?x"], weight: 0.8 },
  { name: "it blasts", from: "?x", to: ["blasts", "?x"] },
  { name: "it hammers", from: "?x", to: ["hammers", "?x"] },
];
/** At the turn one rule is born, if there is what it is made of: a bar comes back, and with it comes what this song has done most. */
export function born(habits, wears, [remembers]) {
  const whole = wears.filter((r) => Array.isArray(r.to));
  if (!whole.length || !remembers?.to) return [];
  const most = whole.reduce((a, b) => ((habits.get(b.name) ?? 0) > (habits.get(a.name) ?? 0) ? b : a));
  return [{ name: `a bar is remembered, and ${most.name}`, from: "?x", to: most.to.map((x) => (x === "?x" ? remembers.to : x)), weight: 1.8, voice: most.voice }];
}

// ---- Critics ----

/** What a line stands on at each beat, or nothing. */
function beats(line) {
  const out = Array(Math.round(Number(line.len))).fill(null);
  for (const e of line.events) for (let b = Math.ceil(e.at); b < e.at + e.dur; b++) out[b] = e.degree;
  return out;
}
/** How two steps of a key sound together, by how many lie between: seconds and sevenths rub, thirds and sixths ache well. */
const TOGETHER = [0.35, -1.2, 1, -0.1, 0.7, 1, -0.9];
/** How well two lines go together, -1 to 1; what the bar leans on counts twice. */
export function concord(a, b, meter) {
  const [x, y] = [beats(a), beats(b)];
  let [all, many] = [0, 0];
  x.forEach((d, i) => { if (d === null || y[i] === null) return; const w = i % meter === 0 ? 2 : 1; all += w * TOGETHER[mod(Math.abs(d - y[i]), 7)]; many += w; });
  return many ? all / many : 0;
}

/**
 * How good a tune is to somebody who has come for an ache: it stays in a voice's reach, touches its
 * height once and late, makes a leap good by a step, says one thing often enough to be known by it,
 * stands on its ground, and is as busy as the song `wants` it, in notes a bar.
 */
export function aching(line, { way, meter, wants, middle = 8 }) {
  const notes = line.events, d = notes.map((e) => e.degree);
  if (d.length < 3) return -20;
  const [low, high] = [Math.min(...d), Math.max(...d)], steps = d.slice(1).map((x, i) => x - d[i]), tops = notes.filter((e) => e.degree === high);
  let x = -0.9 * Math.max(0, high - low - 10) - 0.7 * Math.max(0, 4 - (high - low)) - 5 * d.filter((v) => v < 0 || v > 15).length;
  // One height, and in the second half.
  x -= 0.6 * (tops.length - 1) + (tops[0].at < line.len / 2 ? 0.8 : 0);
  x -= 7 * Math.max(0, steps.filter((s) => s === 0).length / steps.length - 0.22) + 1.2 * steps.filter((s) => Math.abs(s) > 5).length;
  steps.slice(0, -1).forEach((s, i) => { if (Math.abs(s) >= 3) x += Math.sign(steps[i + 1]) === -Math.sign(s) && Math.abs(steps[i + 1]) <= 2 ? 0.4 : -0.6; });
  // (Under this wrist a note said twice in a bar is one note, and a quick one a stutter.)
  x -= 0.6 * steps.filter((s, i) => s === 0 && notes[i + 1].at % meter !== 0).length;
  x -= 2 * Math.abs(notes.length / BARS - wants) + 0.35 * Math.max(0, Math.abs(mean(d) - middle) - 1);
  // Bars that go alike, and one or two that do not.
  const goes = Array.from({ length: BARS }, (_, b) => notes.filter((e) => e.at >= b * meter && e.at < (b + 1) * meter).map((e) => e.at % meter).join());
  const alike = BARS - new Set(goes).size, asleep = goes.filter((g) => !g.includes(",")).length;
  // When it is to be awake no bar sleeps on, one note long.
  x -= 0.8 * Math.max(0, asleep - Math.max(1, BARS - 4 * (wants - 1)));
  x += 0.45 * Math.min(4, alike) - (wants > 1.8 && alike > 5 ? 1.5 : 0);
  // What a bar begins with stands on its chord, or leans on it from one step over.
  for (const e of notes) if (e.at % meter === 0) { const off = chordAt(way, e.at).map((c) => mod(e.degree - c, 7)); x += off.includes(0) ? 0.35 : off.includes(1) ? 0.05 : -0.7; }
  return x + (mod(d.at(-1) - 1, 7) === 0 ? 2.5 : 0);
}

/** How good a ground is under a tune: it has the tune's notes, sets out from home, goes somewhere and does not run. */
export function footing(roots, tune, meter) {
  const r = roots.events.map((e) => e.degree), on = beats(tune), moved = r.filter((x, i) => i && x !== r[i - 1]).length;
  const fits = mean(on.map((d, b) => (d === null ? 0.5 : [1, 0, 0.9, 0, 0.8, 0, 0.1][mod(d - r[Math.floor(b / meter)], 7)] * (b % meter === 0 ? 1.3 : 0.9))));
  return 7 * fits + (r[0] === 1 ? 1 : 0) - 0.5 * Math.max(0, 3 - moved) - 0.4 * Math.max(0, moved - 6) + 0.4 * Math.min(4, new Set(r).size) - (r.at(-1) === r[0] ? 0.5 : 0);
}

/** How good a beat is that is to have so many strokes to a beat: two feet, two hands, something on the first beat, a snare and a plate. */
export function pounding(line, wants) {
  const has = (hit) => line.events.some((e) => e.hit === hit), at = new Map();
  for (const e of line.events) if (e.hit !== "kick") at.set(String(e.at), (at.get(String(e.at)) ?? 0) + 1);
  const plates = line.events.filter((e) => PLATES.includes(e.hit)).length / line.len, snares = strokesOf(line, "snare").length / line.len;
  return -1.8 * Math.abs(line.events.length / line.len - wants) - 3 * [...at.values()].filter((n) => n > 2).length + (line.events.some((e) => e.at.n === 0 && e.hit === "kick") ? 1 : -1)
    + (has("snare") ? 1 : -2) + (has("kick") ? 0 : -3) + (plates >= 0.5 && plates <= 2 ? 1 : -1) - (snares > 1 && wants < 3.5 ? 2 : 0) - 3 * Math.max(0, snares - 2);
}

// ---- The life ----

/** What kinds of songs there are, as far as their life goes. `loves` are the habits it is born with. */
export const NATURES = {
  // Cold and bare: two bars of riff, hacked at while they run.
  raw: { bpm: [176, 204], keys: ["minor", "phrygian", "harmonic"], meters: [4], rhythms: "sung", middle: 6, slow: 1 / 2, loves: ["a bar is said elsewhere", "a bar turns over", "a note is lost"] },
  // One long tune and hardly anything else; the night is very large.
  atmospheric: { bpm: [150, 172], keys: ["minor", "dorian", "minor"], meters: [4, 4, 3], rhythms: "broad", middle: 8, slow: 2 / 3, loves: ["a long note stirs", "a bar outlasts the next"] },
  // It only ever sinks.
  depressive: { bpm: [84, 104], keys: ["minor", "harmonic", "phrygian"], meters: [4, 4, 3], rhythms: "broad", middle: 7, slow: 2 / 3, loves: ["its height sinks", "a bar is held", "it leans and gives in"] },
  // Three to a bar, and an army of them.
  pagan: { bpm: [138, 160], keys: ["dorian", "minor", "harmonic"], meters: [3, 3, 4], rhythms: "sung", middle: 8, slow: 2 / 3, loves: ["a gap is walked", "a bar is said elsewhere"] },
};

/**
 * How a song goes, as a grammar: each act is one of what stands there, a scene with the bars it lasts if not
 * eight. In `WEAR` and `GROW` the tune is rewritten, at the first `RUIN` it breaks; what is in none of them has a tune
 * as it was, or as it became. No two kinds go to the same place:
 *
 * raw: two guitars and a drummer, from key to key and thinner each time; they stop; and there is a floor.
 * atmospheric: one storm that comes nearer for as long as one can bear it, and nothing on it changes; till a chord does.
 * depressive: what is in the storm from its first bar is heard when the rest of it has worn away. (It has grown where nobody heard it.)
 * pagan: from fire to fire, louder each time; and then they sing.
 */
const FORMS = {
  raw: {
    OPEN: ["cold.4", "wind.4", "cold.4 lone", "wind.4 lone"], WEAR: ["hack storm blows", "storm.16 hack", "hack storm.16", "storm blows storm"], RUIN: ["lone"],
    GROW: ["hack storm.16", "storm hack storm", "storm.16", "blows storm.16"], BACK: ["stop"], HOME: "floor.16", LEAVE: ["hack cut.2", "cut.2", "storm cut.2", "ring.2"],
  },
  atmospheric: {
    OPEN: ["alone", "rain", "wind.4 alone", "wind.4 rain"], WEAR: ["storm.24", "storm.32", "storm.16 crawl", "storm.24 crawl"], RUIN: ["storm", "crawl"],
    GROW: ["storm.32", "storm.24", "crawl storm.24", "storm.16 crawl storm"], BACK: ["storm", "crawl"], HOME: "light.16", LEAVE: ["going", "going.16", "going far.4", "going rain"],
  },
  depressive: {
    OPEN: ["rain", "wind.4 rain", "rain walk"], WEAR: ["storm.24", "walk storm.16", "storm walk storm", "storm.16 walk"], RUIN: ["storm", "walk", "crawl"],
    GROW: ["storm.24"], BACK: ["stop alone"], HOME: "again.16", LEAVE: ["no", "no.4", "far.4 no.4"],
  },
  pagan: {
    OPEN: ["gate dance", "fire dance", "wind.4 dance", "alone dance"], WEAR: ["storm.16 arms", "storm dance storm", "hack storm.16", "arms storm.16"], RUIN: ["fire", "ruin"],
    GROW: ["dance storm.16", "arms climb storm", "hack arms storm"], BACK: ["climb", "gate", "alone climb"], HOME: "hymn.16", LEAVE: ["fire", "gate cut.2", "ring.2", "alone"],
  },
};
const ACTS = ["OPEN", "WEAR", "RUIN", "GROW", "BACK", "HOME", "LEAVE"];
/** How many strokes, from and to, the drummer has to a beat where there is a beat, for each eight bars. */
const [WALKS, HACKS, BLASTS] = [[1.8, 2.8], [3.6, 4.8], [4.8, 6.4]];
const STROKES = { walk: [WALKS], dance: [[2.4, 3.2]], arms: [[2.2, 3]], hack: [HACKS], crawl: [WALKS], storm: [BLASTS], lone: [BLASTS], going: [BLASTS], light: [BLASTS], again: [BLASTS], hymn: [BLASTS], floor: [WALKS, BLASTS] };

/** The scenes of a song, `{ word, act, bars }`; what grows unheard is `silent`. (One draw an act, so that the tune after it is the same whatever the forms are.) */
const formed = (rand, kind) => ACTS.flatMap((act) => {
  const all = FORMS[kind][act];
  return (Array.isArray(all) ? rand.pick(all) : all).split(" ").map((said) => { const [word, bars = 8] = said.split("."); return { word, act, bars: Number(bars), silent: kind === "depressive" && act === "GROW" }; });
});

/**
 * Where chords go that know no dominant. North: a neighbour a semitone off, and what the key has in its other mode; but
 * never a great third on home. Frost: minor beside minor, a third away.
 */
const NORTH = { low: 0.5, borrowed: 0.5, moves: { 8: -0.3, 3: -0.3, 1: -0.4, 11: -0.4, 10: -0.2, 2: -0.1 } };
const FROST = { thirds: 0.2, low: 0.4, moves: { 3: -0.4, 4: -0.4, 8: -0.4, 9: -0.4, 1: -0.3, 11: -0.3 } };
/** What has to be turned in a mode for it to be the light one of the same home. */
const LIGHT = { minor: { 3: 1, 6: 1, 7: 1 }, dorian: { 3: 1, 7: 1 } };
/** A ground in the light: the same roots, but for those that would lead home (or have no fifth there), and everything over them turned. */
const lit = (roots, mode) => roots.map(({ degree, ...e }) => { const r = { 5: 3, 7: 2 }[degree] ?? degree; return { ...e, chord: [r, r + 2, r + 4], turns: LIGHT[mode] }; });

/** Two bars of raw riff that leans on the step over home, the same pushed about, and again. */
function riff(rand, meter) {
  const bar = (home) => {
    const out = [];
    for (let [degree, left] = [home, meter]; left > 0;) {
      const long = Math.min(left, rand.pick(1 / 2, 1 / 2, 1, 1, 3 / 2));
      out.push({ degree, long });
      left -= long; degree = rand.pick(home, home, home + 1, home + rand.pick(2, 3, -1, 5));
    }
    return out;
  };
  const [a, b] = best(60, () => [bar(1), bar(rand.pick(1, 6, 4))], ([a, b]) => new Set([...a, ...b].map((n) => n.degree)).size - Math.abs(a.length + b.length - 2 * meter) + (a[0].long >= 1 ? 1 : 0) + (a.some((n) => n.degree === 2) ? 1 : 0) - (a.some((n, i) => i && n.degree === a[i - 1].degree) ? 1 : 0));
  const up = (bar, n) => bar.map((x) => ({ ...x, degree: x.degree + n })), four = rand.pick([a, b, a, up(a, 1)], [a, b, b, up(a, 2)], [a, b, up(a, 3), b]);
  return noted([...four, ...four.slice(0, 3), [{ degree: 2, long: 1 }, { degree: 1, long: meter - 1 }]], meter);
}

/** So many rewritings among so many passes: few at first, and then it rushes; but never more at once than one can follow. */
function rushing(many, passes, most) {
  const w = Array.from({ length: passes }, (_, i) => (i + 1) ** 1.4);
  return w.map((x) => Math.min(most, Math.max(1, Math.round((many * x) / sum(w)))));
}

/** A line written down again as it is now, so that it can be read: bars of notes and rests. */
export function spelt(line, meter) {
  return noted(Array.from({ length: Math.round(line.len / meter) }, (_, b) => {
    const out = [];
    let at = meter * b;
    for (const e of line.events) if (e.at >= meter * b && e.at < meter * (b + 1)) { if (e.at > at) out.push({ long: e.at - at }); out.push({ long: Number(e.dur), degree: e.degree }); at = e.at + e.dur; }
    if (at < meter * (b + 1)) out.push({ long: meter * (b + 1) - at });
    return out;
  }), meter);
}
/** A beat written down again, a row to each who is struck. */
export function drawn(beat) {
  const rows = {};
  for (const e of beat.events) (rows[e.hit] ??= Array(Math.round(4 * beat.len)).fill("-"))[Math.round(4 * e.at)] = e.vel >= 0.9 ? "X" : e.vel < 0.5 ? "o" : "x";
  return hits(Object.fromEntries(Object.entries(rows).map(([hit, row]) => [hit, row.join("")])));
}
/** What a tune had that it has no more: the notes of `first` that are not in `now`. */
export const lost = (first, now) => first.filter((e) => !now.events.some((n) => n.at.is(e.at) && n.degree === e.degree));

/**
 * Those of these notes that nobody has. All are `{ from, to, tone }`, in any time and by any names for
 * a tone. Somebody has a note who sounds it for nearly half of it: a hand is never quite on the beat,
 * so whatever is asked of one moment alone is answered by chance.
 */
export const missed = (notes, sounds) => notes.filter((n) => !sounds.some((o) => o.tone === n.tone && Math.min(o.to, n.to) - Math.max(o.from, n.from) >= 0.42 * (n.to - n.from)));

/** A tune on other chords: what is leant on goes to the nearest of their notes. */
export const settled = (tune, way) => tune.map((e) => (e.at % 2 === 0 || e.dur >= 3 / 2 ? { ...e, degree: onto(e.degree, chordAt(way, e.at)) } : e));

/** What of the first tune nobody has in `len` beats, if these `lines` have less than so much of it in any eight bars; else nothing. */
export function unheard(first, lines, len, meter, least) {
  const read = (line) => line.loop(len).events.map((e) => ({ from: Number(e.at), to: e.at + e.dur, tone: mod(e.degree, 7) }));
  const gone = missed(read(first), lines.flatMap(read)), all = first.loop(len);
  const many = (notes, from) => notes.filter((n) => n.from >= from && n.from < from + BARS * meter).length;
  const thin = every(len, BARS * meter).some((from) => { const whole = many(read(first), from); return whole - many(gone, from) < least * whole; });
  return thin ? all.filter((e) => gone.some((n) => n.from === Number(e.at))) : null;
}

/**
 * The whole life: `{ kind, nature, meter, bpm, key, tonic, mode, first, last, home, scenes, habits, learnt }`.
 * Each scene has `passes`, eight bars each: `{ tune, second, way, beat, lost, by }`.
 */
function lived(rand, goBy) {
  const kind = rand.pick(Object.keys(NATURES)), nature = NATURES[kind], raw = kind === "raw", meter = rand.pick(nature.meters), bpm = rand.int(...nature.bpm);
  const tonic = rand.pick("d", "e", "f", "f#", "g", "a", "c#"), mode = rand.pick(nature.keys), key = `${tonic} ${mode}`, wrong = sour(key);
  const scenes = formed(rand, kind);

  // ---- The seeds ----
  const roots = (all) => new Phrase(all.map((degree, b) => ({ at: q(meter * b), dur: q(meter), degree, vel: 0.7 })), BARS * meter), way = (x) => numbered(x.events.map((e) => e.degree), { each: meter, meter });
  const under = (lines) => roots(harmonise(lines.events.map((e) => ({ at: Number(e.at), long: Number(e.dur), degree: e.degree })), { beats: BARS * meter, each: meter, last: [1, 4, 5, 6, 7], used: Object.fromEntries(wrong.map((d) => [d, 60])) }));
  const good = [2, 3, 4, 5, 6, 7].filter((d) => !wrong.includes(d)), away = rand.shuffle(good), setsOut = rand.pick([1, 1, away[0], away[1]], [1, away[0], away[1], away[2]], [1, away[0], 1, away[1]]);
  const sung = (meter === 3 ? IN_THREE : RHYTHMS)[nature.rhythms].filter(([one]) => one > 0);
  const first = raw ? riff(rand, meter) : plaint(rand, numbered([...setsOut, ...setsOut], { each: meter, meter }), { rhythms: sung, middle: nature.middle, meter, sighs: kind === "depressive" ? 0.7 : 0.35 });
  const ground = raw ? under(first) : roots([...setsOut, ...setsOut]);
  let now = { tune: first, second: beneath(first, way(ground)), ground, beat: drumSeed(rand, meter, first) };

  // ---- What it goes by ----
  const habits = new Map(nature.loves.map((name) => [name, 4])), learnt = { tune: [], second: [], ground: [], beat: [] };
  const MOVES = { tune: moves(meter), second: moves(meter, [-6, 16]), ground: groundMoves(wrong), beat: beatMoves(meter) }, tunes = { rules: goBy.wears };
  // What has been done over and over is left alone for a while.
  let blast = null;
  const often = new Map(), fresh = (rules) => rules.filter((x) => (often.get(x.name) ?? 0) < 3), storms = [];
  const full = first.events.length / BARS, ends = Math.min(4.2, full * rand.between(1, 1.35)), left = scenes.filter((s) => s.act === "WEAR"), right = scenes.filter((s) => s.act === "GROW");
  const passes = (all) => sum(all.map((s) => s.bars / BARS)), wears = rushing(rand.int(9, 13), passes(left), 6), grows = rushing(rand.int(15, 20), passes(right), 8);
  /** One of the voices rewritten so many times, about so far each time. */
  const goes = (voice, many, { rules, good, env = {}, far = 0.07, near = [0.01, 0.4], tries = 8, most = 1 }) => {
    const all = grown(rand, "now", { env: { now: now[voice], ...env }, way: way(now.ground), moves: MOVES[voice], rules, many: many + 1, near, reach: far * many, good, tries, habits, learnt: learnt[voice], quiet: true });
    // (No further than can be followed: what would be too much at once stops where it still is not.)
    const kept = all.slice(0, 1 + all.findLastIndex((x) => unlike(x.line, all[0].line) <= most));
    for (const x of kept) if (x.rule) wroteDown(rand, x);
    now = { ...now, [voice]: kept.at(-1).line };
    return kept.flatMap((x) => (x.by ? [x.by] : []));
  };
  /** The tune is rewritten; and then all who go with it, each once, as it has become. */
  const turn = (many, wants, strokes, { more = () => 0, recalls = 0 } = {}) => {
    const on = way(now.ground), by = many ? goes("tune", many, { rules: fresh(tunes.rules), most: FOLLOWED, env: { first }, tries: kind === "depressive" ? 18 : recalls ? 11 : 8, good: (x) => aching(x, { way: on, meter, wants, middle: nature.middle }) + more(x) }) : [];
    for (const [name, n] of often) often.set(name, n / 2);
    for (const name of by) often.set(name, (often.get(name) ?? 0) + 1);
    if (many) {
      goes("ground", 1, { rules: goBy.ground, env: { first: ground }, far: 0.05, good: (x) => footing(x, now.tune, meter) });
      const under = way(now.ground), busy = 0.7 * wants + 0.4;
      // While one guitar finds something new the other finds the old again.
      if (recalls) goes("second", recalls, { rules: goBy.remembers, env: { first }, far: 0.1, near: [0.001, 0.4], good: (x) => 2 * concord(x, now.tune, meter) - 8 * unlike(x, first) });
      else goes("second", Math.min(3, many), { rules: goBy.second, env: { first }, good: (x) => 0.6 * aching(x, { way: under, meter, wants: busy, middle: nature.middle - 3 }) + 5 * concord(x, now.tune, meter) - 2 * (unlike(x, now.tune) < 0.3) });
    }
    // (He has further to go between a walk and a storm than any tune.)
    // (In the one storm nothing changes that one can point at: it has one beat.)
    if (blast && strokes > 4) now = { ...now, beat: blast };
    else for (let i = 0; strokes && i < 4 && (i === 0 || Math.abs(now.beat.events.length / now.beat.len - strokes) > 0.9); i++) goes("beat", 1, { rules: goBy.beats, env: { tune: now.tune }, far: 0.3, near: [0.02, 0.8], good: (x) => pounding(x, strokes) + 3 * Math.min(0.5, ...storms.map((b) => unlike(x, b))) });
    if (strokes > 4) storms.push(now.beat);
    if (strokes > 4 && kind === "atmospheric") blast = now.beat;
    return { ...now, way: way(now.ground), lost: lost(first, now.tune), first, by };
  };

  // ---- And how it goes ----
  const between = (a, b, k, n) => a + ((b - a) * (k + 1)) / n, thinnest = Math.min(1.1, 0.6 * full);
  let [worn, risen, turned] = [0, 0, false];
  const told = scenes.map(({ word, act, bars, silent }) => {
    const much = rand(), strokesIn = (i) => { const all = STROKES[word], [least, most] = all?.[i % all.length] ?? [0, 0]; return least + (most - least) * much; }, strokes = strokesIn(0);
    if (act === "RUIN" && !turned) {
      // It breaks: three at once, or more if it had little time to wear; and then the rules themselves are others.
      const broken = turn(wears.length < 3 ? 5 : 3, thinnest, strokes);
      tunes.rules = [...goBy.grows, ...born(habits, goBy.wears, goBy.remembers)];
      learnt.second.length = 0;
      often.clear();
      // (Of what it learnt while it wore it keeps the last.)
      learnt.tune.splice(0, Math.max(0, learnt.tune.length - 1));
      turned = true;
      return { word, act, bars, silent, passes: [broken] };
    }
    const one = (_, i) => {
      if (act === "WEAR") return turn(wears[worn++], between(full, thinnest, worn - 1, wears.length), strokes);
      // What it becomes is chosen by the ear of the first: that is who it will meet.
      // (One that has only found the old again by half time has more to do.)
      if (act === "GROW") return turn(grows[risen++] + (2 * risen > grows.length && unlike(now.tune, first) < 0.5 ? 2 : 0), between(thinnest, ends, risen - 1, grows.length), strokes, {
        more: (x) => (4 + 8 * (risen / grows.length)) * concord(x, first, meter) + 8 * Math.min(0.65, unlike(x, first)), recalls: Math.ceil(BARS / grows.length) + 1,
      });
      return turn(0, 0, strokesIn(i));
    };
    return { word, act, bars, silent, passes: Array.from({ length: Math.ceil(bars / BARS) }, one) };
  });
  // (They meet at home, and end there, whatever lies between.)
  const last = now.tune, home = way(under(stack(first, last)).map((e, i) => (i % (BARS - 1) ? e : { ...e, degree: 1 })));
  const elsewhere = (taste, ...lines) => travelled(rand.fork("elsewhere"), stack(...lines), { mode, meter, taste, luck: 0.3 });
  const was = { tune: first, second: beneath(first, way(ground)), way: way(ground), lost: last };
  /** What a scene has of all this where the kind says otherwise. */
  const as = {
    raw: { BACK: was, HOME: { tune: first, second: last, way: home } },
    // It has long been somewhere else; and goes to the light by the two steps under it.
    atmospheric: { GROW: (p) => ({ way: elsewhere(NORTH, p.tune, p.second) }), BACK: (p) => { const goes = join(elsewhere(NORTH, p.tune, p.second).take((BARS - 2) * meter), numbered([wrong.includes(6) ? 4 : 6, 7], { each: meter, meter })); return { way: goes, tune: settled(p.tune, goes), second: settled(p.second, goes) }; }, HOME: () => ({ tune: first, second: last, way: lit(ground, mode) }), LEAVE: was },
    depressive: { OPEN: { second: last }, WEAR: { second: last }, RUIN: { second: last }, BACK: { tune: last }, HOME: (_, i) => ({ tune: first, second: last, way: i ? elsewhere(FROST, first, last) : way(ground) }), LEAVE: was },
    pagan: { BACK: was, HOME: { tune: first, second: last, way: way(ground) } },
  }[kind];
  const having = (act, p, i) => ({ ...p, ...(typeof as[act] === "function" ? as[act](p, i) : as[act]) });
  return {
    kind, nature, meter, bpm, key, tonic, mode, first, last, home, habits, learnt,
    scenes: told.map((s) => ({ ...s, passes: s.passes.map((p, i) => having(s.act, p, i)) })),
  };
}

/** Whether a life got somewhere: its last tune is another than its first, and more than was left of that. */
export const arrived = ({ first, last, scenes }) => unlike(first, last) > 0.4 && last.events.length > scenes.find((s) => s.act === "RUIN").passes[0].tune.events.length + 3;
/** A life that got somewhere: one that did not is lived again, with another chance. */
export function life(rand) {
  const asks = { "tune, while it wears": ["wears", WEARS], "tune, once it is broken": ["grows", GROWS], "second guitar": ["second", [...WEARS, ...GROWS]], "second guitar, when it remembers": ["remembers", [REMEMBERS]], ground: ["ground", GROUND], drums: ["beats", BEATS] };
  const by = Object.fromEntries(Object.entries(asks).map(([who, [name, rules]]) => [name, ownRules(rand, who, () => rules)]));
  let it = lived(rand, by);
  for (let again = 1; again < 6 && !arrived(it); again++) { forget(rand); it = lived(rand.fork(`again ${again}`), by); }
  return it;
}

/** Where the drummer begins: a foot on the first beat and where the tune's first bars begin their notes, one snare a bar, a plate. */
function drumSeed(rand, meter, tune) {
  const it = beatMoves(meter), bare = new Phrase([], 2 * meter);
  return it.reaches.make(null, it.rides.make(null, it.lands.make(null, it.learns.make(null, bare, tune), rand.pick(1, 1, 2)), 1), rand.pick("ride", "ride", "open", "hat"));
}

/** Eight bars of a beat under a tune: a crash where it sets out, a china at the tune's height, and the tune's last bar said on the skins at the end. `plain`: nothing but the beat. */
export function drummed(beat, tune, meter, runs = 1, plain = false) {
  if (plain) return drawn(beat).loop(BARS * meter);
  const len = BARS * meter, high = Math.max(...tune.events.map((e) => e.degree)), low = Math.min(...tune.events.map((e) => e.degree)), top = tune.events.find((e) => e.degree === high);
  const from = len - runs, third = (high - low) / 3 || 1, on = beats(tune.fast(1 / 4)), marks = [{ at: q(0), dur: q(meter), hit: "crash", vel: 1 }];
  if (top.at >= meter && top.at < from) marks.push({ at: top.at, dur: q(1 / 4), hit: "china", vel: 0.8 });
  let was = high;
  const run = every(runs, 1 / 4).map((at) => {
    // (What the tune said in its last bar, as fast as hands go: high on the snare, low on the floor.)
    const d = (was = on[4 * (len - meter) + Math.round((16 * at * meter) / (4 * runs))] ?? was), begins = at % 1 === 0;
    return { at: q(from + at), dur: q(1 / 4), hit: d >= high - third ? "snare" : d >= low + third ? "tom" : "floor", vel: begins ? 1 : 0.72 };
  });
  const feet = every(runs, 1 / 2).map((at) => ({ at: q(from + at), dur: q(1 / 4), hit: "kick", vel: 0.8 }));
  // (Two hands: the one that strikes a crash is not on the ride.)
  return drawn(beat).loop(len).filter((e) => e.at < from && !(PLATES.includes(e.hit) && marks.some((m) => m.at.is(e.at)))).and([...marks, ...run, ...feet]);
}
/** A tune on the skins alone: what is high in it on a tom, what is low on the floor, and a foot on each bar. */
export function skins(tune, meter) {
  const middle = mean(tune.events.map((e) => e.degree)), len = Number(tune.len);
  const said = tune.events.flatMap((e) => [{ at: e.at, dur: q(1 / 4), hit: e.degree > middle ? "tom" : "floor", vel: 0.95 }, ...(e.dur >= 1 ? [{ at: e.at.plus(e.dur).minus(1 / 4), dur: q(1 / 4), hit: "tom", vel: 0.5 }] : [])]);
  return new Phrase([...said, ...every(len, meter).map((at) => ({ at: q(at), dur: q(1 / 4), hit: "kick", vel: 1 }))].sort((a, b) => a.at - b.at), len);
}
