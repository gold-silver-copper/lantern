// The life of a black metal song. One tune of eight bars wears away, a note at a
// time, until hardly anything stands; what it has lost others pick up. Out of the
// ruin another tune grows, and what decides which of its notes live is how they
// sound against the first: it is a stranger until the two are heard together, and
// then each turns out to be what the other was missing.
//
// The second guitar, the ground and the feet have lives of their own by rules of
// the same names, and one set of habits: what the tune has learnt to do they do too.

import { best, IN_THREE, RHYTHMS } from "./compose.js";
import { beneath, harmonise, numbered } from "./counterpoint.js";
import { grown, unlike } from "./grow.js";
import { plaint, sour } from "./heavy.js";
import { Phrase, chordAt, hits, join, noted, onto } from "./phrase.js";
import { turns } from "./random.js";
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
  raw: { keys: ["minor", "phrygian", "harmonic"], rhythms: "sung", middle: 6, loves: ["a bar is said elsewhere", "a bar turns over", "a note is lost"] },
  // One long tune and hardly anything else; the night is very large.
  atmospheric: { keys: ["minor", "dorian", "minor"], rhythms: "broad", middle: 8, loves: ["a long note stirs", "a bar outlasts the next"] },
  // It only ever sinks.
  depressive: { keys: ["minor", "harmonic", "phrygian"], rhythms: "broad", middle: 7, loves: ["its height sinks", "a bar is held", "it leans and gives in"] },
  // A dance or a march.
  pagan: { keys: ["dorian", "minor", "harmonic"], rhythms: "sung", middle: 8, loves: ["a gap is walked", "a bar is said elsewhere"] },
};

/** Each has a bar to start from. In the form a slash parts the acts, a comma parts alternatives. */
export const CHARACTERS = [
  {
    name: "splinters", kind: "raw", meter: 4, bpm: [182, 196], kit: "cellar",
    takes: [
      { beat: { kick: "X-----x-X-x-----", snare: "----X-------X---", open: "x---x---x---x---" },
        form: "hack/hack storm,storm hack/ruin/hack storm hack,storm.16 hack/bones.4/home.16/cut.2" },
      { beat: { kick: "X-----x-X-----x-", snare: "----X-------X---", hat: "x-x-X-x-x-x-X-x-" },
        form: "bones.4 storm/hack.16 storm/ruin/storm hack.16/cold.4/home.16/cut.2", hand: { rhythm: "X-----x-X---x-x-", throat: "growl" } },
      { beat: { kick: "X-x---x-X-------", snare: "----X-----o-X---", ride: "X---x---X---x---" },
        form: "cold.4 hack/storm.16 hack/ruin/hack storm.16/bones.4/home.16/bones.4 cut.2", hand: { rhythm: "X-x-----X-----x-", throat: "howl" } },
    ],
  },
  {
    name: "vault", kind: "atmospheric", meter: 4, bpm: [112, 126], kit: "hall",
    takes: [
      { beat: { kick: "X-------x-----x-", snare: "--------X-------", bell: "x---o---x---o---" },
        form: "pipes.4 walk/walk storm.16,storm.16 walk/ruin/climb storm.16,walk climb storm/pipes.4/home.16/ring.2,far.4" },
      { beat: { kick: "X-----x-----x---", snare: "--------X-----o-", ride: "X-------x---o---" },
        form: "soar/storm walk storm/ruin/walk storm.16/alone.4/home.16/pipes.4 ring.2", low: ["X-----x-----x---", 0, 4, 0], hand: { rhythm: "X-------x-------", beside: "cello" } },
      { beat: { kick: "X---x-----x-----", snare: "--------X-------", open: "x-----o-x-----o-" },
        form: "gate.4 storm/climb storm.16/ruin/soar climb storm/pipes.4/home.16/alone.4", hand: { rhythm: "X---------x---x-", beside: "monks" } },
    ],
  },
  {
    name: "bridle", kind: "pagan", meter: 4, bpm: [147, 161], kit: "metal",
    takes: [
      { beat: { kick: "X-xxX-xxX-xxX-xx", snare: "----X-------X---", ride: "X---x---X---x---" },
        form: "dance/storm.16 sworn,sworn storm.16/fire/dance storm.16,sworn dance storm/climb/home.16/ring.2,gate cut.2" },
      { beat: { kick: "X-xxX---X-xxX-x-", snare: "----X-------X---", hat: "X-x-x-x-X-x-x-x-" },
        form: "fire.4 sworn/dance storm sworn/ruin/soar storm.16/gate.4/home.16/dance cut.2", hand: { rhythm: "X-xxX---X-xxX---", beside: "pipes" } },
      { beat: { kick: "Xxx-Xxx-X---Xxx-", snare: "----X-------X---", open: "X---x---x---x---" },
        form: "gate.4 soar/storm dance storm/fire/climb dance storm/fire.4/home.16/ring.2", hand: { rhythm: "Xxx-X---X---Xxx-", beside: "accordion" } },
    ],
  },
  {
    name: "glass", kind: "depressive", meter: 4, bpm: [80, 89], kit: "room",
    takes: [
      { beat: { kick: "X---------x-----", snare: "--------x-------", ride: "x-----o-x-----o-" },
        form: "rain.4 walk/walk storm,storm walk/ruin/walk storm,storm.16/alone.4/home.16/far.4" },
      { beat: { kick: "X-----o-----x---", snare: "--------x-------", hat: "x---o---x---o---" },
        form: "alone.4 storm/storm.16/ruin/climb storm/rain.4/home.16/ring.2", low: ["X-----------x---", 0, 7], hand: { rhythm: "X---------x-----", beside: "violin" } },
      { beat: { kick: "X-------o-----x-", snare: "--------X-----o-", bell: "x-------o-------" },
        form: "walk/climb storm/ruin/storm walk/alone.4/home.16/rain.4", low: ["X-------x-----x-", 0, 4, 7], hand: { rhythm: "X-----x-X-------", beside: "cello" } },
    ],
  },
  {
    name: "razor", kind: "raw", meter: 4, bpm: [194, 207], kit: "blast",
    takes: [
      { beat: { kick: "x-x-x-x-x-x-x-x-", snare: "-x-x-x-x-x-x-x-x", ride: "x-x-x-x-x-x-x-x-" },
        form: "cold.4 storm.16/hack storm.16,storm.16 hack/ruin/hack storm.16,storm.16 hack/cold.4/floor.16/bones.4 cut.2,cut.2" },
      { beat: { kick: "X-x-x-x-X-x-x-x-", snare: "X-x-x-x-X-x-x-x-", open: "x---x---x---x---" },
        form: "storm/hack storm hack/ruin/storm.16 hack/bones.4/floor.16/cut.2", hand: { rhythm: "X---x---X---x---", throat: "howl" } },
      { beat: { kick: "X-x-x-x-X-x-xxxx", snare: "-x-x-x-x-x-x-x-x", china: "X-------x-------" },
        form: "bones.4 hack/storm.16 hack/ruin/hack.16 storm/cold.4/home.16/ring.2", hand: { rhythm: "X-----x---x-----", throat: "growl" } },
    ],
  },
  {
    name: "rowan", kind: "pagan", keys: ["minor", "harmonic", "phrygian"], meter: 3, bpm: [129, 143], kit: "wood",
    takes: [
      { beat: { kick: "X-------X-x-", snare: "----x---X---", hat: "X-x-x-x-X-x-" },
        form: "fire.4 dance/dance storm.16,storm dance storm/ruin/sworn dance storm,dance storm.16/fire.4/home.16/dance ring.2,fire" },
      { beat: { kick: "X-----x-X---", snare: "----x---X-o-", ride: "X---x---X---" },
        form: "dance/storm sworn storm/fire/soar dance storm/gate.4/home.16/fire", low: ["X-----x-X---", 0, 7, 4], hand: { rhythm: "X-----x-X---", beside: "violin" } },
      { beat: { kick: "X-x-----X---", snare: "----o-o-X---", open: "X-------X---" },
        form: "gate.4 sworn/dance sworn storm/ruin/dance climb storm/fire.4/home.16/ring.2", low: ["X-x-----X---", 0, 4, 0], hand: { rhythm: "X---x-x-X-x-", beside: "accordion" } },
    ],
  },
  {
    name: "drift", kind: "atmospheric", meter: 4, bpm: [164, 177], kit: "studio",
    takes: [
      { beat: { kick: "X---x---X---x---", snare: "--x---x---x---x-", open: "x---x---x---x---" },
        form: "wind.4 walk/storm.16 walk storm,walk storm.16/ruin/climb storm.16,walk storm.16/climb/home.16/rain,far.4" },
      { beat: { kick: "X---x---X-x-x---", snare: "--x---x---x---x-", ride: "X-x-x-x-X-x-x-x-" },
        form: "rain.4 soar/walk storm climb/ruin/soar storm.16/wind.4/home.16/alone", low: ["X---x---X-x-x---", 0, 7, 4, 7, 0], hand: { rhythm: "X---x-x-X-----x-", beside: "piano" } },
      { beat: { kick: "X--xx---X---x--x", snare: "--x---x---x---x-", hat: "x---x---x---x---" },
        form: "storm/climb storm.16 walk/ruin/walk storm climb storm/rain.4/home.16/ring.2", low: ["X---x---X-----x-", 0, 4, 0, 7], hand: { rhythm: "X-----x-----x---", beside: "violin" } },
    ],
  },
  {
    name: "mill", kind: "depressive", keys: ["phrygian", "harmonic"], meter: 4, bpm: [92, 101], kit: "press",
    takes: [
      { beat: { kick: "XxxxXxxxXxxxXxxx", snare: "--------X-------", china: "X-------x-------" },
        form: "storm/walk storm,storm.16/storm/climb storm,storm walk/alone/home.16/cut.2,alone.4" },
      { beat: { kick: "XxxxXxxxX---Xxxx", snare: "--------X-----o-", ride: "X---x---X---x---" },
        form: "cold.4 soar/storm walk/ruin/storm.16/alone.4/home.16/ring.2", low: ["X-x-X-x-X---X-x-", 0, 0, 0, 0, 7, 0, 0], hand: { rhythm: "X---x---X-------", beside: "cello" } },
      { beat: { kick: "XxxxX---XxxxX-xx", snare: "--------X-------", bell: "x-x-x-x-X-x-x-x-" },
        form: "walk/climb storm/storm/walk storm/alone.4/home.16/cut.2", low: ["X-x-X---X-x-X---", 0, 0, 4, 0, 0, 4], hand: { rhythm: "X-----x---x-----", beside: "organ" } },
    ],
  },
  {
    name: "flint", kind: "raw", meter: 4, bpm: [158, 171], kit: "room",
    takes: [
      { beat: { kick: "X-x-----x-x---x-", snare: "----X-------X---", hat: "X-x-X-x-X-x-X-x-" },
        form: "bones.4 hack/storm hack storm,hack storm.16/ruin/hack storm.16,storm hack storm/bones.4/home.16/cut.2,bones.4 cut.2" },
      { beat: { kick: "X---x-x-X-----x-", snare: "----X----o--X---", open: "X---x---X---x---" },
        form: "hack/storm.16 hack/ruin/hack storm hack/cold.4/home.16/bones.4 cut.2", hand: { rhythm: "X---x-x-X---x---", throat: "shriek" } },
      { beat: { kick: "X-x---x---x-x---", snare: "----X-------X-o-", ride: "X---x-x-X---x-x-" },
        form: "cold.4 storm/hack.16 storm/ruin/storm.16 hack/bones.4/home.16/ring.2", low: ["X-x---x---x-x---", 0, 0, 7, 4, 0], hand: { rhythm: "X-x---x---x---x-", throat: "howl" } },
    ],
  },
  {
    name: "wake", kind: "depressive", meter: 3, bpm: [86, 97], kit: "march",
    takes: [
      { beat: { kick: "X-------x---", snare: "----x-----oo", ride: "x---o---o---" },
        form: "alone.4 walk/storm walk,walk storm/ruin/climb storm.16,storm.16/alone/home.16/far.4,alone.4" },
      { beat: { kick: "X-----x-----", snare: "----X---o-oo", hat: "x---o---o---" },
        form: "gate.4 storm/walk climb storm/ruin/storm walk/alone.4/home.16/ring.2", low: ["X-----x-----", 0, 4], hand: { rhythm: "X-----x---x-", beside: "monks" } },
      { beat: { kick: "X---o---X---", snare: "--ooX-------", bell: "x-------o---" },
        form: "soar/climb storm/ruin/storm.16 walk/gate.4/home.16/alone.4", low: ["X---o---X---", 0, 7, 4], hand: { rhythm: "X---x---x-x-", beside: "piano" } },
    ],
  },
  {
    name: "muster", kind: "pagan", meter: 4, bpm: [120, 135], kit: "march",
    takes: [
      { beat: { kick: "X-------X---x---", snare: "----X-oo----X-oo", open: "x-------x-------" },
        form: "sworn/soar storm sworn,storm.16 sworn/fire/dance climb storm,sworn storm.16/gate/home.16/fire,ring.2" },
      { beat: { kick: "X---x---X-------", snare: "--ooX-------X-oo", hat: "X---o---x---o---" },
        form: "gate.4 dance/sworn dance storm/ruin/storm.16 sworn/fire.4/home.16/ring.2", hand: { rhythm: "X---x---X-----x-", beside: "violin" } },
      { beat: { kick: "X-----x-X-----x-", snare: "----X---oo--X---", ride: "X-------x-------" },
        form: "fire.4 soar/storm sworn storm/fire/sworn climb storm/gate.4/home.16/dance cut.2", low: ["X-----x-X-----x-", 0, 4, 7, 4], hand: { rhythm: "X-----x-X-------", beside: "pipes" } },
    ],
  },
  {
    name: "aurora", kind: "atmospheric", meter: 3, bpm: [150, 165], kit: "hall",
    takes: [
      { beat: { kick: "X-x---X-x---", snare: "------X-----", ride: "X-x-x-X-x-x-" },
        form: "soar/soar storm.16,storm.16 walk/ruin/walk climb storm.16,soar storm.16/wind.4/home.16/alone,ring.2 far.4" },
      { beat: { kick: "X---x-X---x-", snare: "------X---o-", open: "X-----x-----" },
        form: "wind.4 storm/climb walk storm/ruin/soar climb storm/rain.4/home.16/ring.2", low: ["X---x-X---x-", 0, 4, 7, 4], hand: { rhythm: "X---x-X-----", beside: "organ" } },
      { beat: { kick: "X-x---X---xx", snare: "------X-----", bell: "x-x-x-X-x-x-" },
        form: "rain.4 walk/storm.16 climb/ruin/storm walk storm/wind.4/home.16/far.4", low: ["X-x---X-----", 0, 7, 4], hand: { rhythm: "X-----X-x-x-", beside: "cello" } },
    ],
  },
];
const ACTS = ["OPEN", "WEAR", "RUIN", "GROW", "BACK", "HOME", "LEAVE"];
const formed = (rand, form) => form.split("/").flatMap((choices, i) => rand.pick(choices.split(",")).split(" ").map((said) => {
  const [word, bars = 8] = said.split(".");
  return { word, act: ACTS[i], bars: Number(bars) };
}));

/**
 * How long each scene of a life is played for, in bars: near what its form says, and mostly not that. A tune that is said once goes on a little
 * into its second time; one that is said twice may be broken off before its end, or begun once more. All of a song is about as long as it was.
 */
export function stretched(rand, scenes) {
  let more = 0;
  return scenes.map(({ word, bars }) => {
    const by = bars < 4 ? [0] : bars === 4 ? [-1, 1, 2] : bars === 8 ? [0, 1, 2, 3] : ["home", "floor"].includes(word) ? [1, 2, 3] : [-3, -2, 2, 3, 5];
    // (Whoever has taken his time makes it good.)
    const own = rand.shuffle(by).toSorted((a, b) => (more > 4 ? a - b : more < -2 ? b - a : 0))[0];
    more += own;
    return bars + own;
  });
}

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

/** What of the first tune nobody has in `len` beats, if these `lines` have less than so much of it in any eight bars; else nothing. */
export function unheard(first, lines, len, meter, least) {
  const read = (line) => line.loop(len).events.map((e) => ({ from: Number(e.at), to: e.at + e.dur, tone: mod(e.degree, 7) }));
  const gone = missed(read(first), lines.flatMap(read)), all = first.loop(len);
  const many = (notes, from) => notes.filter((n) => n.from >= from && n.from < from + BARS * meter).length;
  const thin = every(len, BARS * meter).some((from) => { const whole = many(read(first), from); return whole - many(gone, from) < least * whole; });
  return thin ? all.filter((e) => gone.some((n) => n.from === Number(e.at))) : null;
}

/**
 * The whole life: `{ character, kind, nature, meter, bpm, key, tonic, mode, first, last, scenes, habits, learnt }`.
 * Each scene has `passes`, eight bars each: `{ tune, second, way, beat, lost, by }`.
 */
function lived(rand, goBy, character) {
  const { kind, meter, form } = character, nature = NATURES[kind], raw = kind === "raw", bpm = rand.int(...character.bpm);
  const tonic = rand.pick("d", "e", "f", "f#", "g", "a", "c#"), mode = rand.pick(character.keys ?? nature.keys), key = `${tonic} ${mode}`, wrong = sour(key);
  const scenes = formed(rand, form);

  // ---- The seeds ----
  const roots = (all) => new Phrase(all.map((degree, b) => ({ at: q(meter * b), dur: q(meter), degree, vel: 0.7 })), BARS * meter), way = (x) => numbered(x.events.map((e) => e.degree), { each: meter, meter });
  const under = (lines) => roots(harmonise(lines.events.map((e) => ({ at: Number(e.at), long: Number(e.dur), degree: e.degree })), { beats: BARS * meter, each: meter, last: [1, 4, 5, 6, 7], used: Object.fromEntries(wrong.map((d) => [d, 60])) }));
  const good = [2, 3, 4, 5, 6, 7].filter((d) => !wrong.includes(d)), away = rand.shuffle(good), setsOut = rand.pick([1, 1, away[0], away[1]], [1, away[0], away[1], away[2]], [1, away[0], 1, away[1]]);
  const sung = (meter === 3 ? IN_THREE : RHYTHMS)[nature.rhythms].filter(([one]) => one > 0);
  const song = character.name === "rowan" ? { shape: "insists", leap: 0.12, sighs: 0.15 }
    : character.name === "mill" ? { shape: rand.pick("sinks", "falls"), leap: 0.18, sighs: 0.7 } : { sighs: kind === "depressive" ? 0.7 : 0.35 };
  const first = raw ? riff(rand, meter) : plaint(rand, numbered([...setsOut, ...setsOut], { each: meter, meter }), { rhythms: sung, middle: nature.middle, meter, ...song });
  const ground = raw ? under(first) : roots([...setsOut, ...setsOut]);
  const pulse = hits(character.beat).loop(2 * meter), density = pulse.events.length / pulse.len;
  const feet = strokesOf(pulse, "kick"), hands = strokesOf(pulse, "snare").join();
  let now = { tune: first, second: beneath(first, way(ground)), ground, beat: pulse };

  // ---- What it goes by ----
  const habits = new Map(nature.loves.map((name) => [name, 4])), learnt = { tune: [], second: [], ground: [], beat: [] };
  const MOVES = { tune: moves(meter), second: moves(meter, [-6, 16]), ground: groundMoves(wrong), beat: beatMoves(meter) }, tunes = { rules: goBy.wears };
  // What has been done over and over is left alone for a while.
  const often = new Map(), fresh = (rules) => rules.filter((x) => (often.get(x.name) ?? 0) < 3);
  const full = first.events.length / BARS, ends = Math.min(4.2, full * rand.between(1, 1.35)), left = scenes.filter((s) => s.act === "WEAR"), right = scenes.filter((s) => s.act === "GROW");
  const passes = (all) => sum(all.map((s) => s.bars / BARS)), wears = rushing(rand.int(9, 13), passes(left), 6), grows = rushing(rand.int(15, 20), passes(right), 8);
  /** One of the voices rewritten so many times, about so far each time. */
  const goes = (voice, many, { rules, good, env = {}, far = 0.07, near = [0.01, 0.4], tries = 8, most = 1 }) => {
    const all = grown(rand, "now", { env: { now: now[voice], ...env }, way: way(now.ground), moves: MOVES[voice], rules, many: many + 1, near, falls: voice === "beat" ? 2 : Infinity, reach: far * many, good, tries, habits, learnt: learnt[voice], quiet: true });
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
    // Fill in between the feet or change plates, but keep the backbeat and the gait.
    if (strokes) goes("beat", 1, { rules: goBy.beats, env: { tune: now.tune }, far: 0.15, near: [0.02, 0.6], good: (x) => {
      const kicks = strokesOf(x, "kick");
      if (strokesOf(x, "snare").join() !== hands || !feet.every((at) => kicks.includes(at))) return -Infinity;
      return pounding(x, strokes) - 3 * unlike(x, pulse);
    } });
    return { ...now, way: way(now.ground), lost: lost(first, now.tune), first, by };
  };

  // ---- And how it goes ----
  const between = (a, b, k, n) => a + ((b - a) * (k + 1)) / n, thinnest = Math.min(1.1, 0.6 * full);
  let [worn, risen, turned] = [0, 0, false];
  const told = scenes.map(({ word, act, bars }) => {
    const strokes = act === "OPEN" ? 0 : density + (["storm", "hack", "home", "floor"].includes(word) ? 0.6 : 0);
    if (act === "RUIN" && !turned) {
      // It breaks: three at once, or more if it had little time to wear; and then the rules themselves are others.
      const broken = turn(wears.length < 3 ? 5 : 3, thinnest, strokes);
      tunes.rules = [...goBy.grows, ...born(habits, goBy.wears, goBy.remembers)];
      learnt.second.length = 0;
      often.clear();
      // (Of what it learnt while it wore it keeps the last.)
      learnt.tune.splice(0, Math.max(0, learnt.tune.length - 1));
      turned = true;
      return { word, act, bars, passes: [broken] };
    }
    const one = () => {
      if (act === "WEAR") return turn(wears[worn++], between(full, thinnest, worn - 1, wears.length), strokes);
      // What it becomes is chosen by the ear of the first: that is who it will meet.
      // (One that has only found the old again by half time has more to do.)
      if (act === "GROW") return turn(grows[risen++] + (2 * risen > grows.length && unlike(now.tune, first) < 0.5 ? 2 : 0), between(thinnest, ends, risen - 1, grows.length), strokes, {
        more: (x) => (4 + 8 * (risen / grows.length)) * concord(x, first, meter) + 8 * Math.min(0.65, unlike(x, first)), recalls: Math.ceil(BARS / grows.length) + 1,
      });
      return turn(0, 0, strokes);
    };
    return { word, act, bars, passes: Array.from({ length: Math.ceil(bars / BARS) }, one) };
  });
  // What was learnt comes home as it was learnt, on the chords it had, and what became of it is beside it. (In what sinks that is in the storm from the first.)
  const last = now.tune, was = { tune: first, way: way(ground), lost: last }, hidden = kind === "depressive" && { second: last };
  const as = { WEAR: hidden, RUIN: hidden, BACK: !hidden && { ...was, second: beneath(first, way(ground)) }, HOME: { ...was, second: last } };
  return {
    character, kind, nature, meter, bpm, key, tonic, mode, first, last, habits, learnt,
    scenes: told.map((s) => ({ ...s, passes: s.passes.map((p) => ({ ...p, ...as[s.act] })) })),
  };
}

/** Whether a life got somewhere: its last tune is another than its first, and more than was left of that. */
export function arrived({ first, last, scenes }) {
  const ruin = scenes.find((s) => s.act === "RUIN").passes[0];
  return unlike(first, last) > 0.4 && last.events.length > ruin.tune.events.length + 3
    && ruin.tune.events.length < first.events.length && ruin.lost.events.length > 0
    && first.events.every((e) => e.degree >= 0 && e.degree <= 16);
}
/** A life that got somewhere: one that did not is lived again, with another chance. */
export function life(rand) {
  const asks = { "tune, while it wears": ["wears", WEARS], "tune, once it is broken": ["grows", GROWS], "second guitar": ["second", [...WEARS, ...GROWS]], "second guitar, when it remembers": ["remembers", [REMEMBERS]], ground: ["ground", GROUND], drums: ["beats", BEATS] };
  const by = Object.fromEntries(Object.entries(asks).map(([who, [name, rules]]) => [name, ownRules(rand, who, () => rules)]));
  const n = /\/(\d+)$/.exec(rand.seed)?.[1];
  const base = n ? CHARACTERS[mod(Number(n) - 1, CHARACTERS.length)] : rand.fork("character").pick(CHARACTERS);
  const { beat, way, voice } = turns(Number(n) || 1), takes = base.takes;
  const character = { ...base, beat: takes[beat].beat, feet: beat && (takes[beat].low ?? [takes[beat].beat.kick, 0]), form: takes[way].form, hand: takes[voice].hand };
  let it = lived(rand, by, character);
  for (let again = 1; again < 6 && !arrived(it); again++) { forget(rand); it = lived(rand.fork(`again ${again}`), by, character); }
  return it;
}

/** How many bars a drummer says one thing for, sentence after sentence, until so many are over: hardly ever as many as the tune has. */
export function sentences(rand, bars) {
  const out = [];
  for (let left = bars; left > 0;) { const n = rand.pick([5, 6, 7, 9, 10, 11, 13].filter((x) => left === x || left - x >= 3).concat(left < 8 ? left : [])); out.push(n); left -= n; }
  return out;
}
/**
 * So many bars of the beats of these `passes`, each under its tune and round again. The drummer has sentences of his own, `says`, so many bars
 * each: a crash where one sets out, and at its end what the tune said in that very bar, on the skins. A china is at each tune's height.
 */
export function drumming(passes, bars, meter, runs = 1, says = [bars]) {
  const each = BARS * meter, len = bars * meter, marks = [], runsOut = [], shut = [];
  const tunes = passes.map(({ tune }) => { const d = tune.events.map((e) => e.degree), high = Math.max(...d), low = Math.min(...d); return { high, low, third: (high - low) / 3 || 1, on: beats(tune.fast(1 / 4)), top: tune.events.find((e) => e.degree === high) }; });
  let end = 0;
  for (const n of says) {
    marks.push({ at: q(end), dur: q(meter), hit: "crash", vel: 1 });
    end += n * meter;
    const from = end - runs, bar = end / meter - 1, { high, low, third, on } = tunes[Math.floor(bar / BARS) % tunes.length];
    let was = high;
    shut.push([from, end]);
    // (As fast as hands go: what is high on the snare, what is low on the floor.)
    for (const at of every(runs, 1 / 4)) {
      const d = (was = on[4 * meter * (bar % BARS) + Math.round((4 * at * meter) / runs)] ?? was);
      runsOut.push({ at: q(from + at), dur: q(1 / 4), hit: d >= high - third ? "snare" : d >= low + third ? "tom" : "floor", vel: at % 1 === 0 ? 1 : 0.72 });
      if (at % (1 / 2) === 0) runsOut.push({ at: q(from + at), dur: q(1 / 4), hit: "kick", vel: 0.8 });
    }
  }
  const filled = (at) => shut.some(([a, b]) => at >= a && at < b);
  for (let k = 0; k * each < len; k++) { const { top } = tunes[k % tunes.length], at = top.at.plus(k * each); if (top.at >= meter && at < len && !filled(at) && !marks.some((m) => m.at.is(at))) marks.push({ at, dur: q(1 / 4), hit: "china", vel: 0.8 }); }
  // (Two hands: the one that strikes a crash is not on the ride.)
  return join(Array.from({ length: Math.ceil(bars / BARS) }, (_, k) => drawn(passes[k % passes.length].beat).loop(each))).take(len)
    .filter((e) => !filled(e.at) && !(PLATES.includes(e.hit) && marks.some((m) => m.at.is(e.at)))).and([...marks, ...runsOut]);
}
/** A tune on the skins alone: what is high in it on a tom, what is low on the floor, and a foot on each bar. */
export function skins(tune, meter) {
  const middle = mean(tune.events.map((e) => e.degree)), len = Number(tune.len);
  const said = tune.events.flatMap((e) => [{ at: e.at, dur: q(1 / 4), hit: e.degree > middle ? "tom" : "floor", vel: 0.95 }, ...(e.dur >= 1 ? [{ at: e.at.plus(e.dur).minus(1 / 4), dur: q(1 / 4), hit: "tom", vel: 0.5 }] : [])]);
  return new Phrase([...said, ...every(len, meter).map((at) => ({ at: q(at), dur: q(1 / 4), hit: "kick", vel: 1 }))].sort((a, b) => a.at - b.at), len);
}
