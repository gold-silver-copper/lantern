// How a tearout talks. It has no bars to fill. It has a cry of a few beats that one could growl after it, and
// each time that comes back a rule has been at it: it takes twice as long, hangs on its last word, bites it off,
// gives half of it to another throat. Between two cries somebody roars for as long as he has breath, slower and slower
// as he falls, or spits, or says nothing. So a sentence is as long as it is, and no bar of it is the bar before.
//
//   const life = cries(rand, notes`^1:3/2*2 ^3:1/2@bite ^5:2*3@fall ^4:1`)
//   sentence(rand, life, 46, { manner: () => ({ roar: 2, spit: 1, hole: 1 }) })      forty-six beats of it

import { SPEECH, clear, misheard, notUnder } from "./dubstep.js";
import { grown, rulebook } from "./grow.js";
import { chordAt, join, notes, phrase, rest } from "./phrase.js";
import { growing, ownRules } from "./rules.js";
import { pitch, readKey } from "./song.js";
import { least, mod, q } from "./time.js";

const over = (x, most) => Math.max(0, x - most);
/** A time that can be written down: twelfths of a beat. */
const near = (t) => q(Math.round(12 * t) / 12);
const last = (x, f) => phrase(x.events.map((e, i, all) => (i === all.length - 1 ? f(e) : e)), x.len);

// ---- What becomes of a cry ----

/** Bites in so many beats, each a little later than one waits for it. */
const slower = (e) => {
  const n = Math.min(9, Math.max(3, Math.round(2.5 * e.dur))), at = Array.from({ length: n + 1 }, (_, i) => near(e.dur * (i / n) ** 1.5));
  return at.slice(0, -1).map((t, i) => ({ ...e, at: e.at.plus(t), dur: q(Math.min(1 / 4, at[i + 1] - t)), tone: "bite", wob: undefined, bend: undefined })).filter((o) => o.dur > 0);
};
const SAID = {
  // The same word, and more time for it.
  stretched: { terms: 1, make: (_, x, by) => x.fast(q(1).over(by)) },
  // He does not let go of the last note, and it sinks.
  hangs: { terms: 1, make: (_, x, beats) => phrase(x.events.map((e, i, all) => (i === all.length - 1 ? { ...e, dur: e.dur.plus(beats), wob: e.wob ?? 3, tone: undefined, bend: -5 } : e)), x.len.plus(beats)) },
  bitten: { terms: 1, make: (_, x) => { const long = x.events.reduce((a, e) => (e.dur > a.dur ? e : a)); return phrase(x.events.flatMap((e) => (e === long && e.dur >= 1 ? slower(e) : [e])), x.len); } },
  // Somebody else has the end of it.
  handed: { terms: 1, make: (_, x) => phrase(x.events.map((e, i, all) => (2 * i >= all.length ? { ...e, m: (e.m + 1) % 3 } : e)), x.len) },
  back: { terms: 1, make: (_, x) => SPEECH.back.make({}, x) },
  // After its first word it stops, and one thinks that was all.
  chokes: { terms: 1, make: (_, x, beats) => { const { at, dur } = x.events[0], from = at.plus(dur); return join(x.take(from), rest(beats), x.skip(from)); } },
  higher: { terms: 1, make: (_, x, by) => phrase(x.events.map((e, i, all) => (2 * i >= all.length ? { ...e, degree: e.degree + by } : e)), x.len) },
  headless: { terms: 1, make: (_, x) => (x.events.length > 3 ? x.skip(x.events[1].at) : x) },
  asks: { terms: 1, make: (_, x) => last(x, (e) => ({ ...e, tone: "rise", wob: 1 / Number(e.dur), bend: 7 })) },
};
/** (Who has nothing to say has nothing done to it.) */
export const TONGUE = Object.fromEntries(Object.entries(SAID).map(([name, { terms, make }]) => [name, { terms, make: (ctx, x, ...how) => (x.events.length ? make(ctx, x, ...how) : x) }]));
const any = (...all) => ["one of", ...all];
export const MANNERS = [
  { name: "takes its time", from: "?x", to: ["stretched", "?x", any(3 / 2, 2)], weight: 1.4 },
  { name: "is in a hurry", from: "?x", to: ["stretched", "?x", any(2 / 3, 1 / 2)] },
  { name: "hangs on its last word", from: "?x", to: ["hangs", "?x", any(5 / 2, 9 / 2, 7)], weight: 1.5 },
  { name: "bites it off", from: "?x", to: ["bitten", "?x"], weight: 1.2 },
  { name: "gives it away", from: "?x", to: ["handed", "?x"], weight: 1.2 },
  { name: "says it from the end", from: "?x", to: ["back", "?x"], weight: 0.8 },
  { name: "chokes on it", from: "?x", to: ["chokes", "?x", any(1 / 2, 3 / 2)] },
  { name: "raises its voice", from: "?x", to: ["higher", "?x", any(2, 4, 7, -2)] },
  { name: "swallows the beginning", from: "?x", to: ["headless", "?x"], weight: 0.8 },
  { name: "wants to know", from: "?x", to: ["asks", "?x"] },
];
/** A cry is one if it is between three beats and thirteen, has a few words, one of them held, and not all in one throat for ever. */
export function cried(x) {
  const n = x.events.length, long = Math.max(0, ...x.events.map((e) => Number(e.dur)));
  if (!n) return -9;
  return -0.6 * over(x.len, 13) - 1.5 * over(3, x.len) - 0.35 * over(n, 14) - 1.2 * over(3, n) + (long >= 3 / 2 ? 0.7 : -0.5) + 0.3 * Math.min(3, new Set(x.events.map((e) => String(e.dur))).size) + 0.2 * new Set(x.events.map((e) => e.m)).size
    - 0.4 * over(Math.max(...x.events.map((e) => e.degree)), 11) - 0.4 * over(-3, Math.min(...x.events.map((e) => e.degree)));
}
/** How a song has the cry it is given: it begins with another word of it, and may go down where that went up. So two songs with one cry are two. */
export function owned(rand, cry) {
  const { events } = cry, first = rand.int(0, events.length - 1), goes = rand.pick((d) => d, (d) => 9 - d, (d) => ({ 1: 5, 5: 1 })[d] ?? d, (d) => ({ 1: 8, 8: 1, 3: 4, 4: 3 })[d] ?? d);
  let at = q(0);
  return phrase(events.map((_, i) => {
    const k = (first + i) % events.length, e = events[k], next = events[k + 1]?.at ?? cry.len, now = { ...e, at, degree: goes(e.degree) };
    at = at.plus(next.minus(e.at));
    return now;
  }), at);
}
/** In twelfths of a beat: a third of a third of a third nobody hears, and nobody can write it down. */
const rounded = (x) => phrase(x.events.flatMap((e) => { const at = near(e.at), dur = near(e.at.plus(e.dur)).minus(at); return dur > 0 ? [{ ...e, at, dur, ...(e.wob && { wob: Math.max(1, Math.round(12 * e.wob)) / 12 }) }] : []; }), near(x.len));
/** What is heard of a cry: when, how long, how high, from whom and in what way. Two that have this in common are one. */
export const heard = (x) => rounded(x).events.map((e) => [e.at, e.dur, e.degree, e.m, e.tone, e.bend].join()).join(" ");
/**
 * A cry and what becomes of it, one rule after another, no two the same. A life that may take back what it did goes to and fro between the two
 * that are liked best: so each step is a life of its own here, which has nothing to take back, and what has been said is no way to go. Where no
 * way is left, or the last has become too long a story, he goes on from one of those before.
 */
export function cries(rand, cry, many = 14) {
  const rules = ownRules(rand, "cry", () => rulebook(rand.fork("manners"), MANNERS, { lost: 2, bent: 3, born: 2 })), grows = growing(rand).fork("cries"), env = { cry: cry.with({ m: 0 }) };
  const all = [{ term: "cry", line: env.cry }], been = new Set([heard(env.cry)]);
  let from = all[0];
  for (let i = 0; all.length < many && i < 3 * many; i++) {
    // (The first that is judged is the one he goes on from; whatever sounds like that is no other, though it may be a hair away.)
    let asked = 0;
    const good = (x) => cried(x) - (asked++ && been.has(heard(x)) ? 9 : 0);
    const next = grown(grows.fork(i), from.term, { env, moves: TONGUE, rules, many: 2, near: [0.12, 1], reach: 0.5, good, apart: misheard, falls: 1.4, tries: 24, most: 18 })[1];
    if (next.by) { all.push(next); been.add(heard(next.line)); from = next; } else from = grows.pick(all);
  }
  return all.map((x) => rounded(x.line));
}

// ---- What is said between ----

/** One breath: so many beats of one note whose mouth goes by curves: how many turns a beat, how far off its note, what it has turned into, how torn it is, how wide open. */
export const breath = ({ long, degree = 1, wob = 3, m = 0, ...how }) => notes(`^${degree}:${q(long)}*${q(wob)}`).with({ m }).how(how);
/** Slower and slower while it falls; in steps, a gear at a time; faster and faster, and up; or it forgets itself in the middle. */
const ROARS = [
  { rate: [9, 5, 2, 1 / 2], glide: [0, 0, -4, -12], grit: [0.1, 0.5, 1], open: [0.4, 0, -0.3], degree: 8 },
  { ratio: [6, 4, 3, 2, 4 / 3, 1], glide: [0, -2, -5], grit: [0.8, 0.2, 0.9], open: [0, 0.5, 0], degree: 5 },
  { rate: [1 / 2, 1, 4, 11], glide: [0, 0, 3, 7], grit: [0, 0.3, 1], open: [-0.5, 0, 0.6], degree: 1 },
  { rate: [12, 6, 6, 1], glide: [7, 0, 0, -7], grit: [1, 0.6, 0.2], open: [0.7, 0.1, -0.4], degree: 8 },
  { ratio: [3, 6, 3 / 2, 3, 3 / 4], glide: [0], grit: [0.3, 1, 0.5], open: [0, -0.4, 0.6], degree: 1 },
];
const SPITS = [[1, 3 / 4, 1 / 2, 1 / 2, 1 / 4, 1 / 4, 1 / 4], [1 / 4, 1 / 4, 1 / 2, 3 / 4, 5 / 4], [1 / 3, 1 / 3, 1 / 3, 2 / 3, 2 / 3, 1], [1 / 2, 1 / 4, 1 / 4, 3 / 4, 1 / 4, 1 / 2]];
function spat(rand, m) {
  const gaps = rand.pick(...SPITS), down = rand.pick(-1, -1, 1, 0), from = rand.pick(8, 5, 5, 3);
  let at = q(0);
  return phrase(gaps.map((gap, i) => { const e = { at, dur: q(Math.min(1 / 4, gap)), degree: from + down * i, over: true, tone: "bite", vel: 0.85, m: i % 3 === 2 ? (m + 1) % 3 : m }; at = at.plus(q(gap)); return e; }), at);
}
/**
 * So many beats of talk. `life` are the cries, `next` which of them is to come (a sentence begins with it as it was at first, unless `known` is false), `manner` how
 * gladly it does what between them, asked for the beat it is on. What is left at the end is one roar. Gives `{ line, next, parts }`, `parts` the beats on which something new is begun.
 */
export function sentence(rand, life, beats, { next = 1, known = true, manner }) {
  const said = [], parts = [];
  let [at, m, was] = [q(0), 0, ""];
  const put = (x) => { parts.push(Number(at)); said.push(x); at = at.plus(x.len); };
  const roar = (long) => { const how = rand.pick(...ROARS); put(breath({ ...how, long, m: (m + rand.pick(1, 2)) % 3 })); };
  while (at < beats) {
    const left = q(beats).minus(at);
    // (Nobody begins what he has no time for: he roars until it is over.)
    if (left < 9) { if (left >= 2) roar(left); else put(rest(left)); break; }
    if (was !== "cry") {
      const cry = said.length || !known ? life[next++ % life.length] : life[0];
      if (cry.len <= left - 2) { put(cry); m = cry.events.at(-1)?.m ?? 0; was = "cry"; continue; }
    }
    const what = rand.pick(Object.entries(manner(at)).flatMap(([name, much]) => (name === was ? [] : Array(much).fill(name))));
    if (what === "roar") roar(least(q(rand.pick(5, 13 / 2, 7, 9, 21 / 2, 14)), left));
    else if (what === "spit") put(spat(rand, m));
    else put(rest(rand.pick(1 / 2, 1, 3 / 2, 5 / 2)));
    was = what;
  }
  return { line: join(said), next, parts };
}
/** How far a note goes down under where it is written (semitones, nothing or less). */
const sinks = (e) => Math.min(0, e.bend ?? 0, ...(e.how?.glide?.points ?? []));
/** Where a note may lie that goes down like that: it is asked for as if it were bent, and has its own way back again. */
const lying = (line, f) => { const { events } = f(line.map((e) => ({ ...e, bend: sinks(e) }))); return line.map((e, i) => ({ ...events[i], bend: e.bend })); };
/** What is held stands on the chord's own notes: a second or a sixth is only for who is quickly gone. */
const steady = (line) => line.map((e) => (e.dur < 1 ? e : { ...e, degree: e.degree - (mod(e.degree - 1, 7) === 1 || mod(e.degree - 1, 7) === 5 ? 1 : 0) }));
/**
 * What would be said in a bar just as it was in the bar before, somebody else says. It is asked of what is heard, when all have their places: so it is
 * the same whether a cry came again, a roar began on the same beat, or two notes were moved to one. Each bar is held against the one before as that is by now.
 */
export function restless(line, { key, way }) {
  const own = readKey(key), bar = (e) => Math.floor((Number(e.at) + 0.05) / 4), all = [...line.events];
  const midi = (e) => { const root = e.over ? chordAt(way, e.at)[0] : 1; return pitch(own, e.degree + root - 1, 1 + (e.oct ?? 0) - (root > 5 ? 1 : 0)); };
  let before = "";
  for (let b = 0; 4 * b < line.len; b++) {
    const here = all.map((e, i) => [e, i]).filter(([e]) => bar(e) === b), said = (by) => here.map(([e]) => `${Math.round(8 * (e.at - 4 * b))} ${midi(e)} ${(e.m + by) % 3}`).join();
    const by = here.length ? [0, 1, 2].find((x) => said(x) !== before) : 0;
    if (by) for (const [e, i] of here) all[i] = { ...e, m: (e.m + by) % 3 };
    before = said(by);
  }
  return phrase(all, line.len);
}
/** A sentence where throats can say it: from 65 Hz to 370, what is held is no semitone from who goes on `under` it, and no bar is the one before. */
export const settled = (line, { key, way, under }) => restless(lying(steady(line), (x) => clear(x, under, 36, { key, way, highest: 66 })), { key, way });

// ---- The great one ----

/** So many beats in breaths of nine bars to eighteen; what is left over goes to the last. */
function shares(rand, beats) {
  const out = [];
  let left = beats;
  while (left > 72) { const one = rand.pick(34, 38, 42, 46, 50, 54, 58); out.push(Math.min(one, left - 22)); left -= out.at(-1); }
  return left > 0 ? [...out, left] : out;
}
/**
 * All the breaths of a song's great throat, `total` beats of them, one from here to there (`whole`), whatever else there is. `roots` are what he stands on, one after
 * another; `often` how many turns a beat his mouth makes, and `goes` by what curves: `turn` from an eighth as often to eight times, `grit`, `open`; each breath has them
 * another way, and has turned into somebody else by its end. Gives `{ maw, over, under }`: his line, the chords, and the same line as those have to hear it who lie over it.
 */
export function breaths(rand, { total, whole: [from, to], roots, often, goes, key }) {
  const end = Math.min(to, total), stands = roots.split(" ").map(Number), longs = [...shares(rand, from), end - from, ...shares(rand, total - end)], at = longs.map((_, i) => longs.slice(0, i).reduce((a, b) => a + b, 0));
  const over = phrase(longs.map((long, i) => ({ at: q(at[i]), dur: q(long), chord: [0, 4, 7].map((up) => stands[i % stands.length] + up), vel: 0.7 })), total);
  const maw = join(longs.map((long, i) => {
    // (The first time as they are; then from their end; then the other way up.)
    const bent = (points) => [points, [...points].reverse(), points.map((x) => -x)][i % 3], fast = (x) => Math.max(1 / 16, Math.min(12, often * 2 ** (3 * x)));
    // His longest one falls all the way; of the others one hangs, one is pulled up and lets go, one stays.
    const glide = long === end - from ? [0, 0, -1, -4, -12] : [[0], [0, -5, 0], [0, 3, 0, -2], [0, 0, -7]][i % 4], into = rand.pick([0, 1], [0, 2, 1], [1, 0, 2], [2, 1, 0], [0, 1, 0, 2]);
    const one = breath({ long, degree: long === end - from ? 8 : 1, wob: often, rate: bent(goes.turn).map(fast), glide, into, grit: bent(goes.grit), open: bent(goes.open) });
    return lying(one, (x) => notUnder(x, 28, { key, way: over.slice(at[i], at[i] + long), highest: 52 }));
  }));
  return { maw, over, under: maw.map(({ how, ...e }) => e) };
}
