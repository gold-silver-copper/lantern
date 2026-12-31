// What trap knows of rewriting itself. A hum of three notes, an 808 under it,
// hats, a knock and the roots of four chords each are a program that is rewritten
// from scene to scene; each hears what the others are just then, and what one has
// learnt the others are the likelier to do.
//
//   const five = band(rand, { env, voices, about });   about: { hum, scale, kind }
//   five.grow(0.2);  five.now().tune.line               a step of about that much
//   five.turn();                                       the beat switch
//   five.home();                                       back, with all it has learnt
//
// At the switch a program stays and what it is about is another thing: the 808
// may do in one blow what the tune took half a song to learn, and the other way about.
// What was done most is forbidden from there on.

import { best } from "./compose.js";
import { holes } from "./club.js";
import { LEADS, MOVES, joined, made, rewritten, size, undone, unlike } from "./grow.js";
import { Phrase, join, noted, notes, onto, rest, soundsAt } from "./phrase.js";
import { lived, ownRules } from "./rules.js";
import { pitch, readKey } from "./song.js";
import { least, mod, q } from "./time.js";

// ---- Moves ----

/** What begins in each bar. */
const barred = (x) => Array.from({ length: Math.ceil(x.len / 4) }, (_, b) => x.events.filter((e) => e.at >= 4 * b && e.at < 4 * b + 4));
/** Some bars through `f`, which is told where the bar begins: `which` names them, 24 is the second and the fourth. An empty one stays so. */
const each = (x, which, f) => new Phrase(barred(x).flatMap((own, b) => (own.length && String(which).includes(b + 1) ? f(own, 4 * b) : own)), x.len);
const last = (own, f) => own.map((e, i) => (i === own.length - 1 ? f(e) : e));
/** A note without what it was told of how it goes on: none of that holds for a stroke cut out of it. */
const bare = ({ slide, bend, hard, how, rev, ...e }) => e;
/** All but what begins from one beat to another; what sounds into it stops there. */
const cleared = (x, from, to) => x.filter((e) => e.at < from || e.at >= to).map((e) => (e.at < from && e.at.plus(e.dur) > from ? { ...e, dur: q(from).minus(e.at) } : e));

/** From beat `at`, for `long` beats, what sounded there `n` times a beat: a hat's roll goes up or down by `lean` semitones, a tune's by a step or two. */
function rolls(_, x, at, long, n, lean) {
  const said = x.events.findLast((e) => e.at <= at) ?? x.events[0], many = Math.round(long * n);
  if (!said) return x;
  const goes = (part) => (said.hit ? { rate: 2 ** ((lean * part) / 12) } : said.over ? {} : { degree: said.degree + Math.round((lean * part) / 4) });
  return cleared(x, at, at + long).and(Array.from({ length: many }, (_, i) => ({
    ...bare(said), ...goes(i / many), at: q(at).plus(q(i).over(n)), dur: q(1).over(n), vel: 0.5 + (0.35 * (i + 1)) / many, ...(i === 0 && said.hard && { hard: true }),
  })));
}

/** Those of every genre, and trap's. */
export const TRAP = {
  ...MOVES,
  rolls: { terms: 1, make: rolls },
  // A roll asks; half a line later another answers, thicker or thinner, and leans the other way.
  replies: { terms: 1, make: (_, x, at, long, n, lean) => rolls(_, rolls(_, x, at, long, n, lean), mod(at + 8, 16), long, n === 3 ? 4 : n === 4 ? 6 : 3, -lean) },
  // Half a bar in triplets, round and round what the bar has.
  threes: { terms: 1, make: (_, x, which) => each(x, which, (own, from) => {
    const six = Array.from({ length: 6 }, (_, i) => ({ ...bare(own[i % own.length]), at: q(from).plus(q(i).over(3)), dur: q(1).over(3), ...(i === 0 && own[0].hard && { hard: true }) }));
    return [...six, ...own.filter((e) => e.at >= from + 2)];
  }) },
  // It begins so many beats later, or before the one; no note of it is cut.
  starts: { terms: 1, make: (_, x, by) => x.map((e) => { const at = q(mod(Number(e.at.plus(by)), Number(x.len))); return { ...e, at, dur: least(e.dur, x.len.minus(at)) }; }).and([]) },
  drops: { terms: 1, make: (_, x, which, nth) => each(x, which, (own) => (own.length > 1 ? own.filter((_, i) => i !== nth % own.length) : own)) },
  // A leap of an octave at the end of a bar; of a hat, that it opens.
  pops: { terms: 1, make: (_, x, which) => each(x, which, (own) => last(own, (e) => (e.hit === "hat" ? { ...e, hit: "open" } : e.hit ? { ...e, rate: 1.5 * (e.rate ?? 1) } : { ...e, degree: e.degree + 7 }))) },
  ends: { terms: 1, make: (_, x, which, on) => each(x, which, (own) => last(own, (e) => (e.degree === undefined ? e : { ...e, degree: onto(e.degree, [on]) }))) },
  // Its first beats again and again; or only half of it is said.
  sticks: { terms: 1, make: (_, x, which, beats) => each(x, which, (own, from) => {
    const said = own.filter((e) => e.at < from + beats).map((e) => (e.at.plus(e.dur) > from + beats ? { ...e, dur: q(from + beats).minus(e.at) } : e));
    return said.length ? Array.from({ length: 4 / beats }, (_, k) => said.map((e) => ({ ...e, at: e.at.plus(k * beats) }))).flat() : own;
  }) },
  breathes: { terms: 1, make: (_, x, which) => each(x, which, (own, from) => { const said = own.filter((e) => e.at < from + 2); return said.length ? said.map((e) => (e.at.plus(e.dur) > from + 2 ? { ...e, dur: q(from + 2).minus(e.at) } : e)) : own; }) },
  // Two steps up (`by` 1) or down (-1) to what the next bar begins with, where nothing begins in the last beat.
  leads: { terms: 1, make: (_, x, which, by) => each(x, which, (own, from) => {
    const next = x.events.find((e) => e.at >= from + 4) ?? x.events[0], till = from + 3;
    if (own.some((e) => e.at >= till)) return own;
    return [...own.map((e) => (e.at.plus(e.dur) > till ? { ...e, dur: q(till).minus(e.at) } : e)), ...[2, 1].map((far, i) => ({ ...bare(next), at: q(till).plus(q(i).over(2)), dur: q(1 / 2), degree: next.degree - by * far, vel: 0.6 + 0.1 * i }))];
  }) },
  // Onto the chords there are then: `y` has their roots.
  fits: { terms: 2, make: (_, x, y) => x.map((e) => {
    const root = y.events.findLast((r) => r.at <= mod(e.at, y.len))?.degree;
    return root && !e.over && (e.at % 2 === 0 || e.dur >= 1) ? { ...e, degree: onto(e.degree, [root, root + 2, root + 4]) } : e;
  }) },
  // ---- Of an 808 ----
  slides: { terms: 1, make: (_, x, which) => each(x, which, (own) => own.map((e, i) => (own[i + 1] && own[i + 1].degree !== e.degree ? { ...e, dur: own[i + 1].at.minus(e.at), slide: true } : e))) },
  falls: { terms: 1, make: (_, x, which, by) => each(x, which, (own, from) => last(own, (e) => ({ ...e, dur: q(from + 4).minus(e.at), bend: by }))) },
  // Silent where the other speaks, but for the first of a bar.
  leaves: { terms: 2, make: (_, x, y) => x.filter((e) => e.at % 4 === 0 || !y.events.some((o) => o.at.is(e.at))) },
  // Where the other holds his breath, two notes, the first slid into the second.
  fills: { terms: 2, make: (_, x, y, from, to) => holes(y).filter(([at]) => at % 4 && at % 0.5 === 0)
    .reduce((line, [at]) => cleared(line, at, at + 1).and(notes(`^${from}:1/2~ ^${to}:1/2`).events.map((e) => ({ ...e, at: e.at.plus(at) }))), x) },
  // Some bars are the other's own, as low as this one is, each note slid out of the one before.
  quotes: { terms: 2, make: (_, x, y, which) => each(x, which, (own, from) => {
    const said = y.slice(from, from + 4).events, down = 7 * Math.floor((Math.min(...said.map((e) => e.degree)) - 1) / 7);
    if (said.length < 2) return own;
    const slid = (e, next) => next?.at.is(e.at.plus(e.dur)) && next.degree !== e.degree;
    return said.map((e, i) => ({ at: e.at.plus(from), dur: e.dur, src: e.src, vel: 0.9, degree: e.degree - down, ...(i === 0 && { hard: true }), ...(slid(e, said[i + 1]) && { slide: true }) }));
  }) },
  // ---- Of hats ----
  hush: { terms: 1, make: (_, x, at, long) => x.filter((e) => e.at % 4 < at || e.at % 4 >= at + long) },
  // ---- Of roots ----
  goes: { terms: 1, make: (_, x, bar, by) => x.map((e) => (Math.floor(e.at / 4) === bar ? { ...e, degree: mod(e.degree - 1 + by, 7) + 1 } : e)) },
};

// ---- Rules ----

const rule = (who, name, from, to, weight = 1) => ({ who: who.split(" "), name, from, to, weight });
/** `tune`, `low` and `way` in a rule are what those are when it is used, `tune0` how the tune was at first. */
export const RULES = [
  rule("tune", "asks", "?x", ["ends", "?x", ["one of", 24, 13], ["one of", 2, 4, 5, 7]]),
  rule("tune", "comes home", "?x", ["ends", "?x", 4, ["one of", 1, 1, 5]]),
  rule("tune", "says it from elsewhere", "?x", ["then", "?x", ["up", "?x", ["one of", 1, 2, -1, -2, 3]]]),
  rule("tune", "says it upside down", "?x", ["then", "?x", ["turn", "?x"]]),
  rule("tune", "finds its chords", "?x", ["fits", "?x", "way"]),
  rule("tune", "is dressed", "?x", ["dress", "?x"]),
  rule("tune", "remembers", "?x", ["answers", "?x", "tune0", ["one of", 0, 0, 2, 7]]),
  rule("tune", "takes the 808's feet", "?x", ["then", "?x", ["sung", "?x", "low"]]),

  rule("low", "leaves the tune its room", "?x", ["leaves", "?x", "tune"]),
  rule("low", "answers the tune", "?x", ["fills", "?x", "tune", ["one of", 8, 5, 3], ["one of", 1, -2]]),
  rule("low", "sings the tune", "?x", ["quotes", "?x", "tune", ["one of", 4, 3, 24]]),
  rule("low", "walks as the tune does", "?x", ["then", "?x", ["sung", "?x", "tune"]]),
  rule("low", "slides", "?x", ["slides", "?x", ["one of", 13, 24, 4, 1234]]),
  rule("low", "falls", "?x", ["falls", "?x", ["one of", 24, 4, 2], ["one of", -12, -7, -5]]),

  rule("hats", "rolls", "?x", ["rolls", "?x", ["one of", 1, 3, 7, 7, 11, 15, 15], ["one of", 1 / 2, 1, 1], ["one of", 3, 4, 6, 8], ["one of", -7, -4, 5, 9]]),
  rule("hats", "holds its breath before the clap", "?x", ["hush", "?x", ["one of", 1, 3 / 2, 5 / 2], ["one of", 1 / 2, 1]]),
  rule("hats", "runs", "?x", ["then", "?x", ["twice", "?x"]]),
  rule("hats talk", "speaks as the tune does", "?x", ["then", "?x", ["sung", "?x", "tune"]]),
  rule("talk", "speaks as the 808 does", "?x", ["then", "?x", ["sung", "?x", "low"]]),

  rule("tune low talk", "rolls", "?x", ["rolls", "?x", ["one of", 3, 7, 11, 15], ["one of", 1 / 2, 1], ["one of", 3, 4], ["one of", -7, -4, 5, 9]]),
  rule("tune low hats talk", "answers its roll", ["rolls", "?x", "?at", "?long", "?n", "?lean"], ["replies", "?x", "?at", "?long", "?n", "?lean"], 1.6),
  rule("tune low hats talk", "goes in threes", "?x", ["threes", "?x", ["one of", 24, 4, 13, 3]]),
  rule("tune low hats talk", "leaves a word out", "?x", ["drops", "?x", ["one of", 24, 4, 13, 3], ["one of", 1, 2, 3]], 0.4),
  rule("tune low hats talk", "leaps", "?x", ["pops", "?x", ["one of", 24, 4, 13, 1]]),
  rule("tune low hats talk", "changes its end", "?x", ["sticks", "?x", ["one of", 4, 4, 24, 2], ["one of", 1, 2]]),
  rule("tune low talk", "holds its breath", "?x", ["breathes", "?x", ["one of", 24, 4, 3]], 0.6),
  rule("tune low", "runs up to it", "?x", ["leads", "?x", ["one of", 4, 2, 24, 13], ["one of", 1, 1, -1]], 1.4),
  rule("tune talk", "comes late", "?x", ["late", "?x", ["one of", 1 / 2, 1, 2]]),
  rule("tune low hats talk way", "changes places", "?x", ["swap", "?x"]),
  rule("tune low hats talk", "is stood on its head", ["then", "?x", "?y"], ["then", "?y", "?x"]),
  rule("tune low hats talk way", "forgets", ["?move", "?x"], "?x", 0.35),

  rule("way", "goes to a relative", "?x", ["goes", "?x", ["one of", 1, 2, 3], ["one of", -2, 2]]),
  rule("way", "turns round by a fourth", "?x", ["goes", "?x", 3, ["one of", -3, 3]]),
];

/** A tree with one of its words put for another. */
const put = (term, word, by) => (term === word ? by : Array.isArray(term) ? term.map((x) => put(x, word, by)) : term);

// ---- What is asked of them ----

const steps = (d) => d.slice(1).map((x, i) => x - d[i]);
const mean = (all) => all.reduce((a, b) => a + b, 0) / (all.length || 1);
/** By how much something is under a least or over a most. */
const outside = (x, least, most) => Math.max(0, least - x, x - most);
/** The part of it that is said again: bars whose rhythm another has too. */
const again = (bars) => {
  const said = bars.map((b) => b.map((e) => e.at % 4).join());
  return said.filter((s, i) => s && said.some((o, k) => k !== i && o === s)).length / said.length;
};

/** Bars in which next to nothing is left. */
const worn = (bars) => bars.filter((b) => b.length < 2).length;
/** The most times on end that one note is said, rolls aside. */
function hammered(all) {
  let [run, most] = [0, 0];
  all.forEach((e, i) => { run = e.dur >= 1 / 3 && e.degree === all[i - 1]?.degree ? run + 1 : 1; most = Math.max(most, run); });
  return most;
}

/** For each bar's chord, how badly each step of the key sits on it: a semitone beside one of its notes hurts. */
export function rubs(way, scale) {
  const apart = (a, b) => { const x = mod(a - b, 12); return Math.min(x, 12 - x); };
  return way.events.map(({ degree: root }) => scale.map((s) => {
    const near = Math.min(...[0, 2, 4].map((d) => apart(s, scale[mod(root - 1 + d, 7)])));
    return near === 1 ? 3 : near ? 0.7 : 0;
  }));
}
const hurts = (x, sour) => x.events.reduce((s, e) => s + sour[Math.floor(e.at / 4) % sour.length][mod(e.degree - 1, 7)] * Math.min(2, e.dur) * (e.at % 2 === 0 || e.dur >= 1 ? 1 : 0.4), 0) / x.len;

/** The steps of a bar, notes said again left out. */
const figure = (bar) => steps(bar.map((e) => e.degree)).filter((s) => s);
/** Whether the three notes are in a bar, whatever was done to them: from elsewhere, upside down or backwards. */
function signed(bar, [a, b]) {
  const all = figure(bar), ways = [[a, b], [-a, -b], [b, a], [-b, -a]], is = (x, y) => mod(x - y, 7) === 0;
  return all.slice(1).some((s, i) => ways.some(([x, y]) => is(all[i], x) && is(s, y)));
}
/** What one hums an hour later: the three notes are still in it, it says things twice, and it shuts its mouth. */
function hummable(x, { hum, sour, kind }) {
  const all = x.events, bars = barred(x), d = all.map((e) => e.degree), goes = steps(d), sign = figure(barred(hum)[0]);
  if (all.length < 4) return -20;
  const air = holes(x).reduce((s, [, long]) => s + long, 0) / x.len, quick = all.filter((e) => e.dur < 1 / 3).length, high = Math.max(...d), low = Math.min(...d);
  let good = 3 * Math.min(0.75, again(bars)) + 2 * Math.min(0.75, bars.filter((b) => signed(b, sign)).length / bars.length);
  good -= 2.5 * hurts(x, sour) + 4 * outside(air, kind.air, 0.7) + 1.5 * outside(all.length / x.len, kind.much - 0.2, kind.much + 0.5) + 0.2 * Math.max(0, quick - 7) + 1.2 * worn(bars);
  good -= 0.5 * outside(high - low, 3, 9) + 0.5 * outside(mean(d), kind.middle - 3, kind.middle + 3) + 2 * Math.max(0, high - kind.middle - 8) + 2 * Math.max(0, kind.middle - 8 - low);
  // (An octave is a leap one can sing.)
  good -= 0.7 * goes.filter((s) => Math.abs(s) > 5 && Math.abs(s) !== 7).length + 0.5 * outside(new Set(d.map((v) => mod(v, 7))).size, 3, 6);
  good -= 0.8 * Math.max(0, hammered(all) - 2);
  return good + (sour.at(-1)[mod(d.at(-1) - 1, 7)] === 0 ? 0.5 : 0);
}
/** What a trunk asks of an 808: the one, not the clap, a tune of its own, and the other's holes. */
function heavy(x, { tune, kind: { low } }) {
  const bars = barred(x), all = x.events, d = all.map((e) => e.degree), hard = all.filter((e) => e.hard), off = all.filter((e) => e.at % 4);
  if (all.length < 3) return -20;
  const meets = off.filter((e) => tune.events.some((o) => o.at.is(e.at))).length / (off.length || 1), slides = all.filter((e) => e.slide).length / all.length;
  let good = -5 * Math.max(0, 0.75 - hard.filter((e) => e.at % 4 === 0).length / bars.length) - 0.8 * hard.filter((e) => e.at % 4 === 2).length;
  good -= 0.6 * outside(all.length / bars.length, 1 + 2 * low.busy, 3 + 3 * low.busy) + 0.5 * bars.reduce((s, b) => s + Math.max(0, b.filter((e) => e.hard).length - 3), 0) + (low.busy > 0.2 ? 0.8 : 0.3) * worn(bars) + 0.4 * Math.max(0, hammered(all) - 4);
  good -= 2.5 * outside(slides, low.slide - 0.1, low.slide + 0.15) + 0.25 * all.filter((e) => e.dur < 1 / 3).length + 0.8 * outside(Math.max(...d), 3, 13) + 0.8 * outside(Math.min(...d), -3, 2);
  return good + 2 * low.leaves * (1 - meets) + 0.3 * Math.min(5, new Set(d).size) + 1.5 * Math.min(0.5, again(bars)) - 0.2 * steps(d).filter((s) => Math.abs(s) > 7).length;
}
/** What a hand on the hats is asked: that one can count by it, that it asks and answers where a line turns, and is no machine gun. */
function ticking(x, { kind }) {
  const all = x.events, rolled = all.filter((e) => e.dur < 1 / 4), beats = rolled.reduce((s, e) => s + Number(e.dur), 0), struck = new Set(all.map((e) => Number(e.at)));
  const counts = Array.from({ length: 2 * x.len }, (_, i) => i / 2).filter((at) => struck.has(at)).length / (2 * x.len);
  let good = -outside(all.length / x.len, kind.ticks - 0.8, kind.ticks + 1.4) - outside(beats, 0.5, 3) - 4 * Math.max(0, kind.counts - counts) - holes(x).reduce((s, [, long]) => s + Math.max(0, long - 1), 0);
  for (const half of [0, 8]) good += rolled.some((e) => e.at >= half + 6 && e.at < half + 8) ? 0.6 : 0;
  return good - 0.25 * rolled.filter((e) => e.at % 4 >= 2 && e.at % 4 < 3).length - 0.4 * Math.max(0, all.filter((e) => e.hit === "open").length - 3);
}
/** Of who knocks: seldom, never over the clap, and off the beat. */
const knocking = (x) => -0.4 * outside(x.events.length, 3, 12) - 0.8 * x.events.filter((e) => e.at % 4 === 2).length + mean(x.events.map((e) => (e.at % 1 ? 1 : 0))) - 0.1 * x.events.filter((e) => e.dur < 1 / 4).length;
/** Of roots: that the tune still sits on their chords, that each has its fifth, and that they set out from home or a third under it. */
function rooted(x, { tune, scale }) {
  const d = x.events.map((e) => e.degree), broken = d.filter((r) => mod(scale[mod(r + 3, 7)] - scale[r - 1], 12) !== 7).length;
  return -3 * hurts(tune, rubs(x, scale)) - 3 * broken - (d[0] === 1 || d[0] === 6 ? 0 : 2) - (d.includes(1) ? 0 : 1) - 0.8 * Math.max(0, 2 - new Set(d).size);
}
/** Who judges whom. */
export const JUDGES = { tune: hummable, low: heavy, hats: ticking, talk: knocking, way: rooted };

// ---- Seeds ----

/** Roots whose chords stand: where a step has no true fifth in this key, the one a third under it, that shares two of its notes; for the second the one over it. */
export const standing = (roots, scale) => roots.map((e) => {
  const stands = (d) => mod(scale[mod(d + 3, 7)] - scale[mod(d - 1, 7)], 12) === 7, d = e.degree, step = (x) => mod(x - 1, 7) + 1;
  return stands(d) ? e : { ...e, degree: (d === 2 ? [4, 7] : [step(d - 2), step(d + 2)]).find(stands) ?? 1 };
});

const FIGURES = { 3: ["abc"], 4: ["aabc", "abcb", "abbc", "abca", "abac"], 5: ["aabcb", "abcab", "ababc", "abcbc", "aabbc"] };
/** A bar of three notes, said in one of `strokes` strokes of some of these lengths (`longs`), about `off` of them off the beat, that sits on all of the chords `way`. */
export function hummed(rand, way, scale, { longs, strokes, middle, off }) {
  const sour = rubs(way, scale), ends = ({ lead, long }) => lead + long.reduce((s, x) => s + x, 0);
  const make = () => {
    const long = Array.from({ length: rand.pick(strokes) }, () => rand.pick(longs)), lead = rand.chance(0.25) ? 1 / 2 : 0;
    const a = middle + rand.pick(-2, -1, 0, 0, 1, 2), b = a + rand.pick(-4, -3, -2, -1, -1, 1, 1, 2, 3, 4), c = b + rand.pick(-3, -2, -2, -1, 1, 2, 2, 3);
    return { long, lead, d: [...rand.pick(FIGURES[long.length])].map((x) => ({ a, b, c })[x]), luck: 2 * rand() };
  };
  const good = (one) => {
    const { long, lead, d, luck } = one, leaps = steps(d).filter((s) => Math.abs(s) > 2).length;
    if (ends(one) > 3.5 || new Set(d).size < 3) return -Infinity;
    let [at, bad, early] = [lead, 0, 0];
    long.forEach((x, i) => { bad += mean(sour.map((bar) => bar[mod(d[i] - 1, 7)])) * x; early += at % 1 ? 1 : 0; at += x; });
    return luck - 0.8 * bad - Math.abs(early - off) + (leaps === 1 ? 1 : leaps ? -1.5 : 0) + (long.at(-1) === Math.max(...long) ? 0.8 : 0) - (new Set(long).size === 1 ? 0.8 : 0) - Math.abs(4 - at - 1.25);
  };
  const one = best(150, make, good);
  return noted([[...(one.lead ? [{ long: one.lead }] : []), ...one.long.map((long, i) => ({ long, degree: one.d[i] })), { long: 4 - ends(one) }]]);
}

/** A rhythm struck on something. */
export const beaten = (line, hit) => line.map(({ at, dur, src }) => ({ at, dur: q(1 / 4), src, hit, vel: at % 1 === 0 ? 0.72 : 0.6 }));

// ---- Growing together ----

/** How unlike two lines are, with how their notes slide and fall. */
function apart(a, b) {
  const [x, y] = [a, b].map((line) => new Set(line.events.filter((e) => e.slide || e.bend).map((e) => `${e.at} ${!!e.slide} ${e.bend}`)));
  const other = [...x].filter((s) => !y.has(s)).length + [...y].filter((s) => !x.has(s)).length;
  return unlike(a, b) + (0.4 * other) / Math.max(1, a.events.length, b.events.length);
}

/** How much worse than it was a line may do. */
const FALLS = 1;
/** How great a tree may be, how often one tries, and how small and how great a step may be. */
const MOST = 32, TRIES = 9, NEAR = 0.05, FAR = 0.45;
/** Who may be handed whose program at the switch. */
const HANDED = { tune: "low", low: "tune" };

/**
 * Voices that grow side by side, `way`, `tune` and `low` among them. Each of `voices` has its `leaf`,
 * a word of `env`, a `term` to begin with and `turns`, what else its program might be about after the
 * switch. `about` is told to whoever judges, `leans` is how much a rule is to its kind's liking, by its
 * name. `now()` is each as it is, `{ term, line, by, step, far }`, `by` the name of the rule.
 */
export function band(rand, { env: seeds, voices, about, leans = {} }) {
  const env = { ...seeds }, ctx = { env, moves: TRAP }, known = new Map(), habits = new Map(), lives = {}, rules = {}, most = {}, who = Object.keys(voices), led = new Set();
  let turned = false;
  const says = (term) => made(term, ctx, known), age = (x) => lives[x].at(-1);
  const hears = (x, one) => { (lives[x] ??= []).push(one); env[`${x}${lives[x].length - 1}`] = one.line; };
  for (const x of who) {
    hears(x, { term: voices[x].term, line: says(voices[x].term), by: null, step: 0, far: 0 });
    rules[x] = ownRules(rand, x, () => RULES.filter((r) => r.who.includes(x)));
    most[x] = MOST;
  }
  const now = () => Object.fromEntries(who.map((x) => [x, age(x)]));
  let sour = rubs(age("way").line, about.scale);
  /** Who judges a voice, told what is heard now. */
  const judge = (x) => { const heard = { ...about, ...Object.fromEntries(who.map((y) => [y, age(y).line])), sour }; return (line) => JUDGES[x](line, heard); };
  /** A voice made another at one blow, whichever of these goes best: `far` from `from` and hardly nearer than `least`, and well in the ears of its judge. */
  function becomes(x, all, from, far, least = 0) {
    const good = judge(x), before = age(x).line, off = (line) => { const is = unlike(line, from); return 3 * Math.abs(is - far) + (is < least ? 3 : 0); };
    const one = best(all.length, (i) => ({ ...all[i], line: says(all[i].term) }), ({ line }) => good(line) - off(line) + rand());
    hears(x, { ...one, step: unlike(one.line, before), far: unlike(one.line, lives[x][0].line) });
    if (x === "way") sour = rubs(one.line, about.scale);
    // (A greater program has to have room to go on.)
    most[x] = Math.max(MOST, size(one.term) + 12);
  }
  /** A tree or a rule that names who is heard now. */
  const named = (term) => ["tune", "low", "way"].reduce((t, x) => put(t, x, `${x}${lives[x].length - 1}`), term);
  const meant = (r) => (r.both ? { ...r, both: r.both.map(meant) } : { ...r, to: named(r.to) });

  function step(x, much) {
    const { term, line, by: before } = age(x), first = lives[x][0].line, been = lives[x].slice(0, -1), good = judge(x);
    // (To stay as it is, is a choice too, if all else is worse.)
    const was = good(line);
    let kept = { score: was - 5 * much };
    // (What is this song's alone, a child's, is tried first once it is another song, or half way, until it has been done.)
    const mine = (turned || lives[x].length > 6) && !led.has(x) && rules[x].find((r) => r.kin === "own"), ahead = mine ? TRIES : 0;
    for (let i = 0; i < TRIES + ahead && rules[x].length; i++) {
      const by = i < ahead ? mine : rand.pick(rules[x]), leads = mine && by === mine, next = rewritten(rand, term, meant(by), TRAP), luck = 0.5 * rand();
      if (!next || size(next) > most[x]) continue;
      const said = says(next), does = good(said), liked = 0.4 * ((by.weight ?? 1) * (leans[by.name] ?? 1) - 1) + 0.25 * Math.log(1 + (habits.get(by.name) ?? 0));
      const near = does + liked + luck - 0.03 * size(next);
      // (What cannot win any more is not measured: `far` is worth 1.2 at the most.)
      if (does < was - (leads ? 2 : 1) * FALLS || (!leads && near + 1.2 <= kept.score)) continue;
      const goes = apart(said, line);
      if (goes < NEAR || goes > (leads ? 1.5 : 1) * FAR) continue;
      const far = unlike(said, first), score = near - 5 * Math.abs(goes - much) + 1.2 * far + (leads ? LEADS : 0);
      if (score > kept.score && !been.some((o) => apart(o.line, said) < NEAR)) kept = { score, by, one: { term: next, line: said, by: by.name, step: unlike(said, line), far } };
    }
    const { one, by } = kept;
    if (!one) { hears(x, { ...age(x), by: null, step: 0 }); return; }
    hears(x, one);
    if (mine && by === mine) led.add(x);
    lived(rand, { ...one, rule: by });
    if (x === "way") sour = rubs(one.line, about.scale);
    habits.set(by.name, (habits.get(by.name) ?? 0) + 1);
    // Two that came one after the other are one from now on; and what was done can be undone.
    const did = rules[x].find((r) => r.name === before);
    for (const more of [did && did !== by && !did.both && !by.both && joined(did, by), undone(by)]) if (more && !rules[x].some((r) => r.name === more.name)) rules[x].push(more);
  }

  /** Each program about another thing, or somebody else's about its own; what was done the most is over, and all that the other did till now is a rule. */
  function turn() {
    turned = true;
    const programs = Object.fromEntries(who.map((x) => [x, age(x).term])), tired = [...habits].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name]) => name);
    for (const x of who) {
      const { leaf, turns } = voices[x], other = HANDED[x], theirs = other && ((by) => put(programs[other], voices[other].leaf, by));
      const all = turns.map((on) => ({ by: "is about something else", term: put(programs[x], leaf, named(on)) }));
      if (theirs && Array.isArray(programs[other])) all.push({ by: `does what the ${other} had learnt`, term: theirs(leaf) });
      becomes(x, all, age(x).line, 0.55);
      rules[x] = rules[x].filter((r) => !tired.includes(r.name));
      if (theirs && size(theirs("?x")) < 9) rules[x].push({ name: `all that the ${other} had learnt`, from: "?x", to: theirs("?x"), weight: 2, voice: x });
    }
  }
  // (A tune that comes home as it left has learnt nothing.)
  /** The first half as it was at first, the second as it came to be: that is the song one knows, and one hears where it has been. */
  function home() {
    for (const x of ["way", "tune", "low"]) {
      const [first, ...since] = lives[x];
      becomes(x, since.slice(-8).map(({ term }) => ({ by: "is home again, with all it has learnt", term: ["then", first.term, term] })), first.line, 0.4, x === "tune" ? 0.25 : 0);
    }
  }
  return { now, habits, turn, home, grow(much, some = who) { for (const x of some) step(x, much); } };
}

// ---- As it is played ----

/** A line that keeps its `face`: every other bar is as it was born; and between them it is what it has become, if it `may`. */
export const faced = (x, face, may = () => true) => join(face.bars().map((own, b) => { const now = x.slice(4 * b, 4 * b + 4); return b % 2 && may(now) ? now : own; }));
/** Whether an 808 strikes the one of a bar. */
export const onTheOne = (bar) => bar.events.some((e) => e.at.is(0) && e.hard);

/** An 808 in its own octave: a bar that it has from the tune goes down whole, or, where that would be too deep, by its high notes. (The leaps of its own lines, which count from the chord, are its to make.) */
export const deep = (x) => each(x, 1234, (own) => {
  const theirs = own.filter((e) => !e.over).map((e) => e.degree), whole = Math.max(...theirs) > 8 && Math.min(...theirs) >= 5;
  return own.map((e) => (e.over ? e : whole ? { ...e, degree: e.degree - 7 } : e.degree > 8 ? { ...e, degree: e.degree - 7 * Math.ceil((e.degree - 8) / 7) } : e));
});
/** An 808 is struck on the one, with every foot, and when a blow has been carried on for two beats; between those it may slide into what follows at once and is another note. */
export function struck(x) {
  let blow = 0, tied = false;
  return x.map(({ slide, ...e }, i, all) => {
    const next = all[i + 1];
    if (!tied) blow = Number(e.at);
    tied = !!slide && !!next && next.at.is(e.at.plus(e.dur)) && !next.hard && next.at % 4 !== 0 && next.at - blow < 2 && !(next.degree === e.degree && next.over === e.over);
    return tied ? { ...e, slide } : e;
  });
}
/** A line that goes between two, a new one in the middle of every bar: a line for each, and its last note apart. */
export function handed(x) {
  const end = x.events.at(-1), first = new Set(barred(x).flatMap((own, b) => own.filter((_, i) => (b + (2 * i >= own.length ? 1 : 0)) % 2 === 0)));
  return [x.filter((e) => e !== end && first.has(e)), x.filter((e) => e !== end && !first.has(e)), end];
}

// ---- What quotes ----

/**
 * What was said in one of `lines` where `line` is silent now: in every other hole, the first
 * at `from`, the last two notes before that place, up by `up`; each of the lines has a word of its own.
 */
export function quoting(line, lines, { up = 0, words = null, from = 0 } = {}) {
  const said = holes(line).filter((_, i) => i % 2 === from).flatMap(([at, long], i) => {
    const which = i % lines.length, two = lines[which].events.filter((e) => e.at < at).slice(-2), tone = words && { tone: words[which % words.length] };
    let next = q(at + (long > 3 / 2 ? 1 / 2 : 0));
    return two.map((e, k) => {
      const one = { at: next, dur: q(Math.min(k ? 1 : 1 / 2, e.dur)), src: e.src, vel: k ? 0.85 : 0.7, degree: e.degree + up, ...tone };
      next = next.plus(one.dur);
      return one;
    }).filter((e) => e.at.plus(e.dur) <= at + long);
  });
  return rest(line.len).and(said);
}

/** Another line put to a tune, to be heard with it: where the two rub least, and silent where they still would. */
export function together(tune, line, scale) {
  const semis = (d) => scale[mod(d - 1, 7)] + 12 * Math.floor((d - 1) / 7), HURT = { 1: 1, 11: 1, 6: 0.5, 2: 0.25, 10: 0.25 };
  const both = (a, b) => Math.max(0, Math.min(a.at.plus(a.dur), b.at.plus(b.dur)) - Math.max(a.at, b.at));
  const rub = (x) => tune.events.reduce((s, a) => s + x.events.reduce((t, b) => t + both(a, b) * (HURT[mod(semis(a.degree) - semis(b.degree), 12)] ?? 0), 0), 0);
  const all = [0, 2, 1].flatMap((late) => [0, -7, 2, -2].map((up) => ({ line: TRAP.late.make(null, line, late).up(up), cost: (late ? 0.4 : 0) + (up % 7 ? 0.8 : up ? 0.15 : 0) })));
  const placed = best(all.length, (i) => all[i], (x) => -rub(x.line) - x.cost).line;
  return placed.filter((b) => !tune.events.some((a) => both(a, b) > 0 && HURT[mod(semis(a.degree) - semis(b.degree), 12)] === 1));
}

/** How many bars a note may be held. */
const HELD = [5, 6, 7, 9, 11, 13];
/**
 * One line over many scenes, of notes that are held for five bars to thirteen: each is where it rubs least against all the chords that go by under it and against
 * what the tune holds, and if it can one of the three that the tune is made of (`hum`). It may be held from one key into another. It begins within the first
 * seven bars and ends with the last scene.
 */
export function sustained(rand, scenes, { key, octave, hum }) {
  const beats = scenes.flatMap((s) => {
    const own = readKey(s.key ?? key), len = 4 * s.bars, way = s.over.loop(len), tune = (s.hook ?? s.box ?? rest(4)).loop(len);
    return Array.from({ length: len }, (_, b) => {
      const { chord = [], turns } = soundsAt(way, b) ?? {}, sung = soundsAt(tune, b), high = (d) => pitch(own, d, octave, turns);
      return { high, chord: chord.map(high), sung: sung?.dur >= 1 ? [high(sung.degree)] : [] };
    });
  });
  const total = beats.length, own = new Set(hum.events.map((e) => mod(e.degree, 7))), out = [];
  const rubs = (midi) => { const near = (x) => [1, 11].includes(mod(midi - x, 12)); return ({ chord, sung }) => (chord.some(near) ? 1 : 0) + (sung.some(near) ? 0.4 : 0); };
  let at = rand.int(3, 27), last = null;
  while (at < total) {
    // (Who would leave less than five bars stays to the end.)
    const left = total - at, longs = left < 40 ? [left] : HELD.map((x) => 4 * x), all = [];
    for (const dur of longs) for (let degree = 1; degree < 10; degree++) {
      const midi = beats[at].high(degree), rub = beats.slice(at, at + dur).reduce((sum, b) => sum + rubs(midi)(b), 0) / dur, far = last ? Math.abs(midi - last.midi) : 0;
      all.push({ dur, degree, midi, good: rand() - 8 * rub + (own.has(mod(degree, 7)) ? 0.6 : 0) + 0.03 * (dur / 4) - (last && !far ? 1.2 : 0) - 0.3 * Math.max(0, far - 5) - (last?.dur === dur ? 0.6 : 0) });
    }
    last = all.reduce((a, b) => (b.good > a.good ? b : a));
    // (Now and then he takes a breath.)
    const breath = last.dur < left ? rand.pick(0, 1, 2, 3) : 0;
    out.push({ at: q(at), dur: q(last.dur), degree: last.degree, vel: 0.75, src: hum.events[0].src });
    at += last.dur + breath;
  }
  return rest(total).and(out);
}
