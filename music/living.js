// A mind for a tune. It has an idea, says it aloud and is judged by those who would
// have to play it: whoever has the tune asks if it can be sung, whoever knew it as it
// was if it is still that tune, whoever is under it if there is ground to stand on.
// What two of three are for is kept. In the middle of a song the rules themselves are
// turned round, one is born of all it has done so far, and the tune becomes two.
//
//   mind(rand, ["seed", "kept", "ask", "kept"], { theme, home, seeds: { beat, low } })
//
// gives what happened, word by word, and plays nothing: how that sounds is the song's.

import { steps } from "./compose.js";
import { under } from "./counterpoint.js";
import { lived, ownRules, stillThere } from "./rules.js";
import { MOVES as PLAIN, RULES as USUAL, BEATEN, joined, made, rewritten, rulebook, singable, size, unlike } from "./grow.js";
import { chordAt, join } from "./phrase.js";
import { pitch, readKey } from "./song.js";
import { mod, q } from "./time.js";

const degrees = (line) => line.events.map((e) => e.degree).filter((d) => d !== undefined);
const mean = (all) => all.reduce((a, b) => a + b, 0) / (all.length || 1);
/** So many beats later, and what falls out at the end comes in at the beginning. */
const later = (x, beats) => PLAIN.late.make(null, x, -beats);

// ---- What can be done to a line ----

/** A move done inside the bars there are, each by itself. */
const inside = (which) => ({ terms: 1, make: (ctx, x, name, ...more) => join(x.bars().map((bar, i) => (which(i) ? MOVES[name].make(ctx, bar, ...more) : bar))) });
/** One beat of a bar made something else of: `f(beat)`. */
const one = (f) => ({ terms: 1, make: (_, x, at, ...more) => join(x.take(at), f(x.slice(at, at + 1), ...more), x.skip(at + 1)) });

export const MOVES = {
  ...PLAIN,
  each: inside(() => true), other: inside((i) => i % 2 === 1),
  // ---- Of a tune ----
  climbs: { terms: 1, make: (_, x, n) => join(x.bars().map((bar, i, all) => bar.up(i === all.length - 1 ? 0 : n * (i % 4)))) },
  floods: { terms: 1, make: (_, x) => x.map((e, i, [first]) => ({ ...e, degree: first.degree + i })) },
  folds: { terms: 1, make: (_, x) => { const middle = mean(degrees(x)); return x.map((e) => (e.degree < middle - 1 ? { ...e, degree: e.degree + 7 } : e)); } },
  // From its highest note on it stays there.
  clings: { terms: 1, make: (_, x) => { const top = x.events.reduce((a, e) => (a && a.degree >= e.degree ? a : e), null); return x.map((e) => (e.at < top.at ? e : e === top ? { ...e, dur: x.len.minus(e.at) } : null)); } },
  // ---- Of its time ----
  stammers: { terms: 1, make: (_, x) => join(x.take(1), x.take(1), x.take(x.len.minus(2))) },
  slips: { terms: 1, make: (_, x, beats) => join(x.bars().map((bar, i) => later(bar, beats * (i % 4)))) },
  // It begins again before it is done, sooner and sooner.
  hurries: { terms: 1, make: (_, x) => {
    const half = x.len.over(2), again = [];
    let left = Number(half);
    for (const beats of [4, 3, 3, 2, 2, 1, 1]) if (left > 0) { again.push(x.take(Math.min(beats, left))); left -= beats; }
    return join(x.take(half), again);
  } },
  /** Bars of one and of another, a bit of `mask` for each: 1 is the other's. */
  mixes: { terms: 2, make: (_, x, y, mask) => { const theirs = y.loop(x.len).bars(); return join(x.bars().map((bar, i) => ((mask >> i) & 1 ? theirs[i] : bar))); } },
  // ---- Of one beat of a bar ----
  stutters: one((beat, times) => beat.take(1 / times).loop(1)),
  shuts: one((beat) => beat.take(0).lasting(1)),
  flips: one((beat) => beat.reverse()),
  sinks: one((beat, semis) => beat.pitch(semis)),
  trades: { terms: 1, make: (_, x, a, b) => join(x.take(a), x.slice(b, b + 1), b > a + 1 && x.slice(a + 1, b), x.slice(a, a + 1), x.skip(b + 1)) },
};

// ---- What may be thought of ----

/** Of a tune. Half of them are about its bars, and four about what it has thought already. */
export const THOUGHTS = [
  ...USUAL,
  { name: "says every bar backwards", from: "?x", to: ["each", "?x", "back"] },
  { name: "turns every other bar over", from: "?x", to: ["other", "?x", "turn"] },
  { name: "trades the halves of its bars", from: "?x", to: ["each", "?x", "swap"] },
  { name: "says every other bar twice as fast", from: "?x", to: ["other", "?x", "twice"] },
  { name: "climbs as it goes", from: "?x", to: ["climbs", "?x", ["one of", 1, 1, 2]] },
  { name: "runs up and forgets to come down", from: "?x", to: ["other", "?x", "floods"] },
  { name: "is high where it was low", from: "?x", to: ["folds", "?x"] },
  { name: "stammers", from: "?x", to: ["other", "?x", "stammers"] },
  { name: "cannot let go", from: "?x", to: ["other", "?x", "clings"] },
  { name: "cannot wait", from: "?x", to: ["hurries", "?x"] },
  { name: "slips a little further each bar", from: "?x", to: ["slips", "?x", ["one of", 1 / 2, 1]] },
  { name: "remembers how it began", from: "?x", to: ["mixes", "?x", "seed", ["one of", 0b00010001, 0b00110000, 0b01000100]] },
  { name: "lets its halves talk", from: ["then", "?x", "?y"], to: ["mixes", "?x", "?y", 0b10101010] },
  { name: "is late only the second time", from: ["late", "?x", "?n"], to: ["then", "?x", ["late", "?x", "?n"]] },
  { name: "does it only every other bar", from: ["each", "?x", "?how"], to: ["other", "?x", "?how"] },
  { name: "does it in every bar", from: ["other", "?x", "?how"], to: ["each", "?x", "?how"] },
];
/** Of whatever is struck. */
export const STROKES = [
  ...BEATEN,
  { name: "trips", from: "?x", to: ["other", "?x", "stutters", ["one of", 1, 2, 3], ["one of", 2, 2, 3]] },
  { name: "rolls into the next", from: "?x", to: ["other", "?x", "stutters", 3, 4] },
  { name: "trades two beats", from: "?x", to: ["other", "?x", "trades", ["one of", 0, 1], ["one of", 2, 3]] },
  { name: "holds its tongue", from: "?x", to: ["other", "?x", "shuts", ["one of", 1, 3]] },
  { name: "says every other bar twice as fast", from: "?x", to: ["other", "?x", "twice"] },
];

/** What needs steps to go up and down, or time to go back in: nothing a drum could do. */
const SUNG = new Set(["up", "turn", "back", "dress", "fits", "sung", "climbs", "floods", "folds", "clings"]);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const bare = (x) => (!Array.isArray(x) ? x : SUNG.has(x[0]) || SUNG.has(x[2]) ? bare(x[1]) : x.map(bare));
/** A rule of the tune as a drum understands it, or nothing where nothing of it is left. */
export function struck(rule) {
  if (rule.both) { const [a, b] = rule.both.map(struck); return a && b ? { ...rule, both: [a, b] } : a ?? b; }
  const [from, to] = [bare(rule.from), bare(rule.to)];
  return same(from, to) ? null : { ...rule, from, to };
}

// ---- The rules turned round ----

const names = (x) => new Set(JSON.stringify(x).match(/\?\w+/g));
/** What was drawn when a rule was used, whatever it was. */
const wild = (x, at = "") => (!Array.isArray(x) ? x : x[0] === "one of" ? `?drawn${at}` : x.map((y, i) => wild(y, `${at}${i}`)));
/** What it did, it takes away again, wherever in a tree that stands by now: so the first thought may go, and the last stay without it. */
export function unlearned(rule) {
  if (rule.undoes) return rule.undoes;
  const name = `no longer ${rule.name}`;
  if (rule.both) { const [a, b] = rule.both.map(unlearned); return a && b && { name, both: [b, a], undoes: rule, voice: rule.voice }; }
  const from = wild(rule.to);
  return [...names(rule.from)].every((n) => names(from).has(n)) ? { name, from, to: rule.from, undoes: rule, voice: rule.voice } : null;
}
/** Moves whose last number has a way it goes. */
const GOES = new Set(["up", "climbs", "late", "slips", "answers"]);
const minus = (n) => (Array.isArray(n) ? n.map((x) => (typeof x === "number" ? -x : x)) : -n);
const facing = (x) => (!Array.isArray(x) ? x : x.map((y, i) => (GOES.has(x[0]) && i === x.length - 1 && !names(y).size ? minus(y) : facing(y))));
/** What has no such number is done in a mirror: to the tune upside down, or from its end to its beginning, and that turned back again. */
const MIRRORS = [["turn", "upside down", ["folds", "floods", "clings", "dress"]], ["back", "from the end", ["then", "hurries", "sticks", "stammers", "breathes", "twice", "answers"]]];
const filled = (x, how) => (x === "?x" ? [how, "?x"] : Array.isArray(x) ? x.map((y) => filled(y, how)) : x);
/** Down where it went up, early where it came late, at the beginning what it did at the end. */
export function opposite(rule) {
  if (rule.faces) return rule.faces;
  if (rule.both || rule.undoes) return null;
  const to = facing(rule.to);
  if (!same(to, rule.to)) return { ...rule, name: `${rule.name}, the other way`, to, faces: rule };
  const [how, said] = MIRRORS.find(([, , moves]) => moves.some((move) => JSON.stringify(to).includes(`"${move}"`))) ?? [];
  return how && rule.from === "?x" ? { ...rule, name: `${rule.name}, ${said}`, to: [how, filled(to, how)], faces: rule } : null;
}
export const turnedRound = (rules) => rules.flatMap((rule) => [unlearned(rule), opposite(rule)]).filter(Boolean);

/** What a tree of the tune is made of: how it began, and what its two lives made together. No voice but the tune has the second. */
const MATERIAL = /"(seed|met)"/g;
/** All that was done to it, as one thing that can be done to anything. */
export const born = (term, name) => ({ name, from: "?x", to: JSON.parse(JSON.stringify(term).replace(MATERIAL, '"?x"')) });

// ---- Who judges ----

/** What a tune is known by: how it goes on from step to step, turned over or said backwards too. */
const shapes = (line) => { const goes = steps(degrees(line)); return goes.slice(1).map((b, i) => { const a = goes[i]; return [[a, b], [-a, -b], [b, a], [-b, -a]].map(String).sort()[0]; }); };
/** Of a bar, how much would sound with the one chord that suits it best. */
const ground = (bar) => {
  const all = bar.events.reduce((s, e) => s + Number(e.dur), 0);
  return all ? Math.max(...[1, 2, 3, 4, 5, 6, 7].map((root) => bar.events.reduce((s, e) => s + ([0, 2, 4].includes(mod(e.degree - root, 7)) ? Number(e.dur) : 0), 0))) / all : 0.5;
};
/** Three who play it: what each finds in it, the least he puts up with, and how he says no. */
export const JUDGES = {
  // (One note again and again is easy, and nothing to sing; nor is a hole of more than three beats, or what no tongue could say.)
  tune: { no: "nobody could sing that", least: 0, finds: (line) => {
    const goes = steps(degrees(line)), { events } = line, hole = Math.max(0, ...events.map((e, i) => (events[i + 1]?.at ?? line.len) - e.at - e.dur));
    return singable(line) - 6 * Math.max(0, goes.filter((s) => s === 0).length / (goes.length || 1) - 0.22) - Math.max(0, hole - 3) - (events.some((e) => e.dur < 1 / 4) ? 2 : 0);
  } },
  second: { no: "that is another tune", least: 0.15, finds: (line, seed) => { const own = new Set(shapes(seed)), all = shapes(line); return all.length ? all.filter((x) => own.has(x)).length / all.length : 0; } },
  low: { no: "there is nothing to stand on", least: 0.5, finds: (line) => mean(line.bars().map(ground)) },
};
/** What he who has to sing it can bear at all: under that, two others may want it as they like. */
export const bears = (line) => JUDGES.tune.finds(line) > JUDGES.tune.least - 0.5;
/** Each idea with who is for it: a judge is for the better half of what he is shown, and for none of it if it is all bad. */
export function judged(ideas, seed) {
  const votes = ideas.map(() => ({}));
  for (const [who, { finds, least }] of Object.entries(JUDGES)) {
    const found = ideas.map(({ line }) => finds(line, seed)), middle = [...found].sort((a, b) => a - b)[found.length >> 1];
    found.forEach((x, i) => { votes[i][who] = x >= middle && x >= least; });
  }
  return ideas.map((x, i) => ({ ...x, votes: votes[i], ayes: Object.values(votes[i]).filter(Boolean).length }));
}
/** (A piece of tape is the beat of the bar it was cut from: what was struck on two is no one.) */
const struckBy = (e) => e.hit ?? (e.tape ? `tape ${Math.round(4 * e.from) % 8}` : "note");
const counted = (line) => { const out = {}; for (const e of line.events) out[struckBy(e)] = (out[struckBy(e)] ?? 0) + 1; return out; };
/** When it is struck in each of its bars, as text. */
const rhythms = (line) => { const out = Array(Math.ceil(line.len / 4)).fill(""); for (const e of line.events) out[Math.floor(e.at / 4)] += ` ${e.at % 4}`; return out; };
/**
 * How well a beat or a low line still does its work: on the one, its hard strokes where they were and by
 * whom they were, nobody in it far busier or idler than he was, and not four bars that have nothing to do with each other.
 */
export function drives(line, seed) {
  const there = new Set(line.events.map((e) => `${e.at} ${struckBy(e)}`)), bars = rhythms(line);
  const one = seed.events.filter((e) => e.at.is(0)).map(struckBy), hard = seed.events.filter((e) => e.vel >= 0.9), [now, was] = [counted(line), counted(seed)];
  const strays = mean(Object.keys(was).map((who) => { const by = Math.log2((now[who] ?? 0.25) / was[who]); return Math.max(0, by - 1.3, -by - 0.7); }));
  return 2 * mean(bars.map((_, i) => (one.some((who) => there.has(`${4 * i} ${who}`)) ? 1 : 0))) + (hard.length ? mean(hard.map((e) => (there.has(`${e.at} ${struckBy(e)}`) ? 1 : 0))) : 0.5)
    - 1.5 * strays - (new Set(bars).size === bars.length ? 0.5 : 0);
}

// ---- Two at once ----

/** Which step is there at each half of a beat. */
const sampled = (line) => { const out = Array(2 * Number(line.len)).fill(null); for (const e of line.events) for (let t = Math.ceil(2 * e.at); t < 2 * e.at.plus(e.dur); t++) out[t] = e.degree; return out; };
/** Seconds and sevenths rub, thirds and sixths are sweet, an octave says little. */
const SWEET = [0.1, -1, 1, 0.2, 0.7, 1, -1];
/** How well two lines go together, -1 to 1: where one is silent the other has room. */
export const agrees = (a, b) => { const y = sampled(b); return mean(sampled(a).map((d, i) => (d === null && y[i] === null ? 0 : d === null || y[i] === null ? 0.4 : SWEET[mod(d - y[i], 7)]))); };
/** A line moved out of another's way, a step or two where they would rub, onto the chord if it can be. */
export const beside = (line, other, way) => line.map((e) => {
  const end = e.at.plus(e.dur), there = other.events.filter((o) => o.at < end && o.at.plus(o.dur) > e.at);
  const rubs = (d) => there.reduce((s, o) => s + ([1, 6].includes(mod(d - o.degree, 7)) ? Math.min(end, o.at.plus(o.dur)) - Math.max(e.at, o.at) : 0), 0);
  const cost = (d) => 2 * rubs(d) + 0.3 * Math.abs(d - e.degree) + (chordAt(way, e.at).some((c) => mod(c - d, 7) === 0) ? 0 : 0.2);
  return { ...e, degree: rubs(e.degree) ? [0, -1, 1, -2, 2].map((by) => e.degree + by).reduce((a, d) => (cost(d) < cost(a) ? d : a)) : e.degree };
});
/** Whether two steps of a scale are a semitone apart, in whatever octaves. */
export const grates = (scale, a, b) => [1, 11].includes(mod(scale[mod(a - 1, 7)] - scale[mod(b - 1, 7)], 12));
/** Chords that leave out what would grate under a note that is held in one of these `lines`: it is never the tune that gives way. */
export const yielding = (way, lines, scale) => way.map((e) => {
  const end = e.at.plus(e.dur), held = lines.flatMap((line) => line.loop(way.len).events.filter((o) => o.dur >= 1 && o.at < end && o.at.plus(o.dur) > e.at));
  const free = (d) => !held.some((o) => grates(scale, d, o.degree)), left = e.chord.filter(free);
  if (left.length === e.chord.length) return e;
  const one = left[0] ?? [1, 5, 4, 2, 6, 3, 7].find(free) ?? e.chord[0];
  return { ...e, chord: left.length > 1 ? left : [one, one + 7] };
});
/** A line where somebody can play it, `[low, high]` in MIDI: by octaves, all of it if that will do. */
export function seated(line, key, { octave }, [low, high]) {
  const own = readKey(key), at = (e, by) => pitch(own, e.degree, octave + (e.oct ?? 0) + by), out = (by) => line.events.filter((e) => at(e, by) < low || at(e, by) > high).length;
  const by = [0, -1, 1].reduce((a, b) => (out(b) < out(a) ? b : a));
  return line.map((e) => { const p = at(e, by); return { ...e, oct: (e.oct ?? 0) + by + (p > high ? -Math.ceil((p - high) / 12) : p < low ? Math.ceil((low - p) / 12) : 0) }; });
}
/** A tune kept where it is heard, whatever is done to it. */
const within = (line) => {
  const middle = mean(degrees(line)), up = middle < 1.5 ? 7 : middle > 9.5 ? -7 : 0;
  return line.map((e) => { const d = e.degree + up; return { ...e, degree: d > 12 ? d - 7 * Math.ceil((d - 12) / 7) : d < -2 ? d + 7 * Math.ceil((-2 - d) / 7) : d }; });
};

// ---- Another metre ----

/** A line whose bars are cut into the beats of `from`, told in bars cut into those of `to`: each piece lasts as long as the one that stands in its place. */
export function retimed(line, from, to) {
  const ends = (cuts) => cuts.reduce((all, x) => [...all, all.at(-1).plus(x)], [q(0)]), [a, b] = [ends(from), ends(to)];
  const goes = (t) => { const bar = Math.floor(t / a.at(-1)), left = t.minus(a.at(-1).times(bar)), k = from.length - 1 - a.slice(0, -1).reverse().findIndex((x) => x <= left); return b.at(-1).times(bar).plus(b[k]).plus(left.minus(a[k]).times(q(to[k]).over(from[k]))); };
  return line.map((e) => { const at = goes(e.at); return { ...e, at, dur: goes(e.at.plus(e.dur)).minus(at) }; }).lasting(goes(line.len));
}
/** Strokes on the sixteenths there are, each of them once: hands that walk do not limp. */
export const onGrid = (line) => {
  const seen = new Set(), step = q(1 / 4);
  return line.map((e) => { const at = step.times(Math.round(4 * e.at)), key = `${at} ${e.hit}`; if (at >= line.len || seen.has(key)) return null; seen.add(key); return { ...e, at, dur: step }; });
};

// ---- Thinking ----

/** A piece of tape is known by where it is from, as a stroke is by who is struck. */
const known = (line) => (line.events[0]?.tape ? line.map((e) => ({ ...e, hit: `${Math.round(4 * e.from) % 32} ${e.rev} ${e.rate}` })) : line);
/** How far two lines are apart, of strokes, of tape or of notes. */
export const apart = (a, b) => unlike(known(a), known(b));
/** What the rules make of a line in so many tries, each idea once, and none too near to it to be heard or too far to be followed. (`most` is how big a tree may get, but for what a big one needs to go on.) */
export function ideas(rand, from, rules, { ctx, lines = new Map(), near = [0.1, 0.5], tries = 24, most = 30, shape = (x) => x }) {
  const found = new Map();
  for (let i = 0; i < tries && rules.length; i++) {
    // (To some rules he leans more than to others.)
    const [one, two] = [rand.pick(rules), rand.pick(rules)], by = rand() * ((one.weight ?? 1) + (two.weight ?? 1)) < (one.weight ?? 1) ? one : two, term = rewritten(rand, from.term, by, ctx.moves);
    if (!term || size(term) > Math.max(most, size(from.term) + 12) || found.has(JSON.stringify(term))) continue;
    const line = shape(made(term, ctx, lines)), step = apart(line, from.line);
    if (line.events.length && step >= near[0] && step <= near[1]) found.set(JSON.stringify(term), { term, line, by, step });
  }
  return [...found.values()];
}
const ALTERNATE = 0b10101010;

/**
 * What becomes of a tune, `theme` over the chords `home`, and of the lines in `seeds` that go
 * with it, while a story is told: `[{ word, was, now, may, two }]`, a step for each word. `now` is a
 * generation: `{ name, term, line, way, up, by, step, n, voices }`, `up` how many semitones from home.
 * `may` is an idea with its `votes`, `two` a tune's two lives. `sour` are the roots no chord is to be built on, if it can be helped.
 */
export function mind(rand, words, { theme, home, seeds = {}, strokes = STROKES, sour = [], does = "does it all at once" }) {
  const habits = new Map(), often = (rule) => 0.25 * Math.log(1 + (habits.get(rule.name) ?? 0)), taste = Object.fromEntries([...[1, 3, 4, 6].map((root) => [root, root === 1 ? rand.between(0, 0.8) : rand.between(-0.4, 0.4)]), ...sour.map((root) => [root, 4])]);
  const makes = words.filter((w) => ["kept", "turned", "born", "met"].includes(w)).length, chordsUnder = (line) => under(line, { each: 4, taste });
  const own = Object.fromEntries(Object.entries({ tune: theme, ...seeds }).map(([who, seed]) => [who, { ctx: { env: { seed }, way: who === "tune" ? home : null, moves: MOVES }, lines: new Map() }]));
  // (No two begin with the same rules; what is done in a way of its own is still called what it is.)
  let rules = ownRules(rand, "tune", () => rulebook(rand, THOUGHTS, { lost: 5, bent: 4, born: 2 }).map((rule) => ({ ...rule, name: rule.name.replace(", its own way", "") }))), now = { name: "a seed", term: "seed", line: theme, way: home, up: 0, by: null, step: 0, n: 0, voices: Object.fromEntries(Object.entries(seeds).map(([who, line]) => [who, { term: "seed", line, by: null }])) };
  strokes = ownRules(rand, "beat", () => strokes);
  const thoughts = stillThere(rand, "tune", THOUGHTS);
  let asked = null, two = null;
  const life = [now], much = theme.events.length, notes = (line) => line.events.map((e) => `${e.at} ${e.degree}`).join();

  /**
   * Ideas for a tune, judged, those he likes best first: as far from the seed as it is time to be, the first two bars as much as
   * all of it, for by those it is known; a little busier each time; and nowhere he has been.
   */
  const thinks = (from = rules, { near, at = now, tries, most } = {}) => {
    const been = new Set(life.map((g) => notes(g.line))), k = life.length / makes, liked = new Map();
    for (const x of ideas(rand, at, from, { ...own.tune, near, tries, most, shape: within })) {
      const far = apart(x.line, theme), begins = apart(x.line.take(8), theme.take(8));
      if (far >= 0.08 && !been.has(notes(x.line))) liked.set(x, -3 * Math.abs((far + begins) / 2 - 0.25 - 0.55 * k) - Math.abs(x.line.events.length / much - 1 - 0.4 * k) + often(x.by) + 0.6 * rand());
    }
    return judged([...liked.keys()].sort((a, b) => liked.get(b) - liked.get(a)), theme);
  };
  const still = () => ({ ...now, by: { name: "keeps still" }, step: 0, votes: Object.fromEntries(Object.keys(JUDGES).map((who) => [who, true])), ayes: 3 });
  /**
   * An idea that two are for and he can bear who sings it, the rather if that is true too: he thinks again until there is one, longer
   * each time, daring more, and at last of whatever anybody ever thought (`spare`). If there is none, the tune stays what it is.
   */
  const kept = ({ from = rules, spare = thoughts, most, rather = () => true } = {}) => {
    for (let i = 0; i < 6; i++) {
      const all = thinks(i < 3 ? from : [...from, ...spare], { near: i < 2 ? [0.12, 0.5] : [0.08, 0.6], most, tries: 18 + 8 * i }).filter((x) => x.ayes >= 2 && bears(x.line));
      if (all.length) return all.find(rather) ?? all[0];
    }
    return still();
  };
  /** What goes with the tune learns from it, one at a time: the beat what it did last, the low end what it did before that. */
  const learns = (who, voice, by) => {
    const lesson = by && struck(by), seed = own[who].ctx.env.seed, least = drives(seed, seed) - 0.6, wants = 0.15 + (0.45 * life.length) / makes;
    const all = ideas(rand, voice, [...strokes, ...(lesson ? Array(strokes.length >> 1).fill(lesson) : [])], { ...own[who], near: [0.05, 0.55], tries: 10 });
    // (It has to do the work it did at first, whatever is made of it: if nothing does, it stays as it was.)
    const scored = all.map((x) => ({ x, does: drives(x.line, seed) })).filter(({ does }) => does >= least)
      .map(({ x, does }) => ({ x, good: does - 2 * Math.abs(apart(x.line, seed) - wants) + often(x.by) + (x.by === lesson ? 1 : 0) + 0.3 * rand() }));
    return scored.length ? scored.reduce((a, b) => (b.good > a.good ? b : a)).x : { ...voice, by: null };
  };
  const goOn = (x) => {
    const { by } = x, before = now.by, climb = rand.pick(2, 3, 5), n = life.length;
    now = {
      name: by.name, term: x.term, line: x.line, way: x.way ?? chordsUnder(x.line), by, step: x.step, n,
      up: n > 1 && now.up + climb <= 7 && rand.chance(0.45) ? now.up + climb : now.up,
      voices: Object.fromEntries(Object.entries(now.voices).map(([who, voice], late) => [who, n % 2 === late ? voice : learns(who, voice, life.at(-1 - late)?.by)])),
    };
    life.push(now);
    for (const [who, voice] of Object.entries(now.voices)) if (voice.by && voice !== life.at(-2).voices[who]) lived(rand, { ...voice, rule: { ...voice.by, voice: "beat" } });
    if (by.to || by.both) lived(rand, { ...x, rule: { voice: "tune", ...by } });
    habits.set(by.name, (habits.get(by.name) ?? 0) + 1);
    // Two that followed each other can be done in one breath.
    if (before && before !== by && !before.both && !by.both && by.to && before.to) rules = [...rules, joined(before, by)];
  };

  const acts = {
    ask: () => { const it = kept({ rather: (x) => x.ayes === 2 }); asked = { ...it, way: chordsUnder(it.line) }; return { may: asked }; },
    kept: () => { goOn(asked ?? kept()); asked = null; },
    // All he has done to the seed, once more, and to what it has become.
    born: () => {
      const all = life.filter(({ term }) => size(term) >= 3 && size(term) <= 14).map(({ term }) => born(term, does)), it = all.length ? kept({ from: all, spare: [], most: 60 }) : still();
      goOn(it.step ? it : kept());
    },
    // The rules themselves: what each did it now takes away, or does the other way, those first that have made the song what it is. Afterwards half of the old ones are gone for good.
    turned: () => {
      const used = turnedRound(life.map((g) => g.by).filter((by) => by?.to || by?.both)), round = [...used, ...used, ...turnedRound(rules)];
      strokes = [...rand.shuffle(strokes).slice(0, strokes.length >> 1), ...turnedRound(strokes)];
      goOn(kept({ from: round, spare: turnedRound(thoughts) }));
      rules = [...round, ...stillThere(rand, "tune", rand.shuffle(THOUGHTS).slice(0, THOUGHTS.length >> 1))];
    },
    // One goes on by the rules, the other by the same rules turned round, two steps each: of all such pairs the one that sounds best together, and is two.
    parted: () => {
      const lives = (rules) => {
        const begins = [{}, { near: [0.08, 0.75], tries: 60 }].reduce((all, how) => (all.length ? all : thinks(rules, how).filter((x) => bears(x.line))), []).slice(0, 3), all = begins.flatMap((x) => [x, ...thinks(rules, { at: x, tries: 12 }).filter((y) => bears(y.line)).slice(0, 1).map((y) => ({ ...y, by: x.by }))]);
        return all.length ? all : [still()];
      };
      const [ones, others] = [lives(rules), lives(turnedRound(rules))];
      const pairs = ones.flatMap((a) => others.map((b) => ({ a, b, good: 2 * agrees(a.line, b.line) + 2 * Math.min(0.7, apart(a.line, b.line)) + 0.2 * (a.ayes + b.ayes) })));
      const { a, b } = pairs.reduce((x, y) => (y.good > x.good ? y : x)), way = chordsUnder(a.line);
      two = [a, { ...b, line: beside(b.line, a.line, way) }].map((x) => ({ ...x, way }));
      return { two };
    },
    // What they are together is a thing of its own from now on, whatever it was made of.
    met: () => {
      const line = MOVES.mixes.make(null, two[0].line, two[1].line, ALTERNATE);
      own.tune.ctx.env.met = line;
      goOn({ term: "met", line, by: { name: "is two at once" }, step: apart(line, now.line), way: two[0].way });
      return { two };
    },
  };
  return words.map((word, i) => { const was = now, more = acts[word]?.(); return { word, was, now, ...more }; });
}

/** The place of so many beats where two tunes differ most and both say something. */
export function differ(a, b, beats) {
  const places = Array.from({ length: Number(a.len) / beats }, (_, i) => { const [x, y] = [a, b].map((line) => line.slice(beats * i, beats * (i + 1))); return { at: beats * i, far: Math.min(x.events.length, y.events.length) < 2 ? 0 : apart(x, y) }; });
  return places.reduce((x, y) => (y.far > x.far ? y : x)).at;
}
/** A story from a grammar: a word that is in it becomes one of its lines, until none is left. */
export const spoken = (rand, grammar, word = "song") => (grammar[word] ? rand.pick(grammar[word]).split(" ").flatMap((w) => spoken(rand, grammar, w)) : [word]);
