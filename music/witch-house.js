// Witch house's own: a tape that is copied from its copy, until the damage is the
// music; what is born of the last copy; and a spell whose letters are rewritten.
//
//   const worn = copied(rand, seed, way);           seven generations, each a copy of the one before
//   lost(seed, worn[4].line)                        what the fourth no longer says: somebody else has it
//   follows(worn, 3, beat)                          the drums, through what was done to the tune
//   const clean = born(rand, worn.at(-1), { tune: seed }, { seed, way });
//
// Damage is a program, so it can be run on anything: what became of the tune
// becomes of the beat a round or two later.

import { best, steps } from "./compose.js";
import { MOVES, RULES, grown, made, unlike } from "./grow.js";
import { lived, ownRules } from "./rules.js";
import { join, notes, phrase, rest, soundsAt, stack } from "./phrase.js";
import { least, mod, q } from "./time.js";
import { pitch } from "./song.js";

const sum = (all) => all.reduce((a, b) => a + b, 0);

// ---- What a copy does ----

/** A line heard only where another is silent, and cut off when that goes on. */
export const inGaps = (line, ghost) => ghost.map((e) => {
  if (soundsAt(line, e.at)) return null;
  const next = line.events.find((o) => o.at > e.at);
  return next ? { ...e, dur: least(e.dur, next.at.minus(e.at)) } : e;
});
const inBar = (x, bar, f) => join(x.bars().map((b, i) => (i === bar ? f(b) : b)));
/** The note of a bar that is held the longest: that one sinks. (A bass counted from its chord stays on it.) */
const sunk = (bar, by) => {
  const long = bar.events.filter((e) => e.degree !== undefined && !e.over).reduce((a, e) => (a && a.dur >= e.dur ? a : e), null);
  return bar.map((e) => (e === long ? { ...e, degree: e.degree - by, bend: -by / 2 } : e));
};

/** The moves of a tape that wears out, over those that every line has, and two for what comes after. */
export const WEAR = {
  ...MOVES,
  // Nothing is left on it from there: what was held into it ends, what began in it is gone.
  hole: { terms: 1, make: (_, x, at, wide) => x.take(at).lasting(x.len).and(x.filter((e) => e.at >= at + wide)) },
  // From one bar on, so many bars are its first beats again and again.
  stuck: { terms: 1, make: (_, x, bar, beats, many) => join(x.take(4 * bar), x.slice(4 * bar, 4 * bar + beats).loop(4 * many), x.skip(4 * (bar + many))) },
  sinks: { terms: 1, make: (_, x, bar, by) => inBar(x, bar, (b) => sunk(b, by)) },
  // Its second half at half the pace.
  drags: { terms: 1, make: (_, x) => { const [a, b] = x.slices(2); return join(a, b.fast(1 / 2).slow(2, 0.06).take(b.len)); } },
  // One bar spliced in the wrong way round.
  wrong: { terms: 1, make: (_, x, bar) => inBar(x, bar, (b) => stack(b.reverse())) },
  // The head jumps: the rest comes early, and leaves the dark at the end.
  skips: { terms: 1, make: (_, x, at, wide) => join(x.take(at), x.skip(at + wide), rest(wide)) },
  // A reel left lying prints itself through: what is to come is heard before it, where it is quiet.
  prints: { terms: 1, make: (_, x, beats) => stack(x, inGaps(stack(x), join(x.skip(beats), rest(beats)).loud(0.45))) },
  // Every note goes on until there is another, four beats at most: a hole becomes a held note.
  rings: { terms: 1, make: (_, x) => {
    const line = stack(x), next = (e) => line.events.find((o) => o.at > e.at)?.at ?? line.len;
    return line.map((e) => ({ ...e, bend: undefined, dur: least(next(e).minus(e.at), q(4)) }));
  } },
  // Each bar a step over the one before, and then home.
  climbs: { terms: 1, make: (_, x) => join(x.bars().map((b, i, all) => (i < all.length - 1 ? b.up(i) : b))) },
};

/**
 * What becomes of a tape. A damage goes on from where it is: a hole widens, what stuck stays
 * stuck, what sank sinks further. That is worth more than one hole after another.
 */
export const COPIES = [
  { name: "a hole in the tape", from: "?x", to: ["hole", "?x", ["one of", 1, 2, 3, 5, 6, 7, 9, 10, 11, 14], ["one of", 1, 2]], weight: 0.6 },
  { name: "a hole widens", from: ["hole", "?x", "?at", 1], to: ["hole", "?x", "?at", 3], weight: 3 },
  { name: "a hole swallows its bar", from: ["hole", "?x", "?at", "?wide"], to: ["hole", "?x", "?at", 4], weight: 2 },
  { name: "a bar sticks", from: "?x", to: ["stuck", "?x", ["one of", 0, 1, 2], 2, 1], weight: 1.4 },
  { name: "it sticks closer", from: ["stuck", "?x", "?bar", 2, "?many"], to: ["stuck", "?x", "?bar", 1, "?many"], weight: 2.6 },
  { name: "it stays stuck", from: ["stuck", "?x", "?bar", "?beats", 1], to: ["stuck", "?x", "?bar", "?beats", 2], weight: 2.8 },
  { name: "a note sinks", from: "?x", to: ["sinks", "?x", ["one of", 0, 1, 2, 3], 1], weight: 1.8 },
  { name: "it sinks further", from: ["sinks", "?x", "?bar", 1], to: ["sinks", "?x", "?bar", 3], weight: 2.6 },
  { name: "the reel drags", from: "?x", to: ["drags", "?x"], weight: 1.9 },
  { name: "a bar is spliced backwards", from: "?x", to: ["wrong", "?x", ["one of", 0, 1, 2, 3]], weight: 1.2 },
  { name: "the head jumps", from: "?x", to: ["skips", "?x", ["one of", 1, 3, 6, 7, 11], 1], weight: 1 },
  { name: "it prints through", from: "?x", to: ["prints", "?x", ["one of", 1, 2]], weight: 2.8 },
  { name: "the small notes are gone", from: "?x", to: ["thin", "?x", 1], weight: 1 },
];

/** What may become of the last copy: its wounds close, or are sung; and it does what no tape could. */
export const MENDS = [
  { name: "a hole closes", from: ["hole", "?x", "?at", "?wide"], to: "?x" },
  { name: "it comes unstuck", from: ["stuck", "?x", "?bar", "?beats", "?many"], to: "?x" },
  { name: "it is pulled up", from: ["sinks", "?x", "?bar", "?by"], to: "?x" },
  { name: "it runs true", from: ["drags", "?x"], to: "?x" },
  { name: "it stands up", from: "?x", to: ["up", "?x", ["one of", 1, 2]], weight: 0.7 },
  { name: "it climbs", from: "?x", to: ["climbs", "?x"], weight: 1.3 },
  { name: "the wound is said higher", from: ["sinks", "?x", "?bar", "?by"], to: ["sinks", ["up", "?x", 2], "?bar", "?by"], weight: 1 },
  { name: "the stuck bar is answered", from: ["stuck", "?x", "?bar", "?beats", "?many"], to: ["then", "?x", ["climbs", "?x"]], weight: 1.4 },
  ...RULES.filter(({ name }) => ["answers itself", "asks higher", "is dressed", "is answered", "finds its chords", "changes places"].includes(name)),
];

/** The last few things that were done to a line, as something that can be done to any. */
const wound = (term, many) => (Array.isArray(term) && many ? term.map((x, i) => (i === 1 ? wound(x, many - 1) : x)) : "?x");
/** A rule that no other song has: what happened to this tape last, sung higher as an answer. */
export const scar = (term) => ({ name: "it sings its own scar", from: "?x", to: ["then", "?x", ["up", wound(term, 3), 2]], weight: 2.4 });

// ---- Who says what is worth keeping ----

/** How many beats nobody sounds, each time that nobody does. */
export function silences(line) {
  const out = [];
  let at = 0;
  for (const e of stack(line).events) { if (e.at > at) out.push(e.at - at); at = Math.max(at, e.at + e.dur); }
  return at < line.len ? [...out, line.len - at] : out;
}
const RANGE = [-2, 12];
/** Every note where its voice has it. */
const seated = (line) => stack(line).map((e) => {
  let { degree } = e;
  while (degree > RANGE[1]) degree -= 7;
  while (degree < RANGE[0]) degree += 7;
  return degree === e.degree ? e : { ...e, degree };
});
const outside = (d) => Math.max(0, Math.max(...d) - RANGE[1]) + Math.max(0, RANGE[0] - Math.min(...d));

/**
 * A worn copy is good if there is dark in it, in one piece rather than in crumbs; if some
 * bar can still be known, though none has to be whole; if it leans on the step over home or over the fifth;
 * and if it has something to say: neither one note over and over nor hardly any.
 */
export const haunts = (seed) => {
  const face = seed.take(4);
  return (line) => {
    const { events } = stack(line), d = events.map((e) => e.degree);
    if (d.length < 4) return -9;
    const dark = silences(line), much = sum(dark) / line.len, known = 1 - Math.min(...line.bars().map((b) => unlike(b, face)));
    const stutter = Math.max(...d.map((v, i) => { const other = d.slice(i).findIndex((x) => x !== v); return other < 0 ? d.length - i : other; }));
    const leans = events.filter((e) => (e.at % 2 === 0 || e.dur >= 1) && [2, 6].includes(mod(e.degree - 1, 7) + 1)).length / d.length;
    let x = 1.8 * Math.min(0.6, known) + 1.2 * leans + 0.3 * Math.min(4, Math.max(0, ...dark));
    x -= 4 * Math.max(0, 0.12 - much) + 5 * Math.max(0, much - 0.6) + 0.4 * Math.max(0, dark.length - 4);
    x -= 0.8 * Math.max(0, stutter - 3) + 0.6 * Math.max(0, 4 - new Set(d).size) + 3 * (events.filter((e) => e.dur < 1 / 3).length / d.length);
    return x - 0.5 * Math.max(0, events[0].at - 1) - 2 * outside(d) - 0.8 * Math.max(0, stuckness(line) - 4);
  };
};

/** How many halves of a bar only say again what the half before them said. */
export function stuckness(line) {
  const says = Array.from({ length: Math.ceil(line.len / 2) }, () => "");
  for (const e of line.events) says[Math.floor(e.at / 2)] += `${e.at % 2}:${e.degree} `;
  return says.filter((x, i) => x && x === says[i - 1]).length;
}

// The same parents are compared with hundreds of children. Index their bars and held notes once.
const indexed = new WeakMap();
function timing(line) {
  if (indexed.has(line)) return indexed.get(line);
  const bars = Array.from({ length: Math.ceil(line.len / 4) }, () => new Map()), beats = [];
  for (const e of line.events) {
    bars[Math.floor(e.at / 4)]?.set(e.at % 4, e.degree);
    const end = e.at.plus(e.dur);
    for (let at = Math.ceil(e.at); at < end; at++) if (!(at in beats)) beats[at] = e.degree;
  }
  const found = { bars, beats };
  indexed.set(line, found);
  return found;
}

/**
 * Whether one line can be heard to come from another: the bar of the one that is likest a bar of
 * the other, by when it speaks and which way it goes from note to note, wherever it stands. 0 to 1.
 */
export function kinship(a, b) {
  const likest = (x, y) => {
    const both = [...x.keys()].filter((at) => y.has(at)).sort((m, n) => m - n);
    if (both.length < 2) return 0;
    const same = both.slice(1).filter((at, i) => x.get(at) - x.get(both[i]) === y.get(at) - y.get(both[i])).length / (both.length - 1);
    return (both.length / Math.max(x.size, y.size)) * (0.4 + 0.6 * same);
  };
  const others = timing(b).bars;
  return Math.max(...timing(a).bars.flatMap((x) => others.map((y) => likest(x, y))));
}

/** On how many beats, of those where both sound, two lines are a step apart. */
export function rubs(a, b) {
  const x = timing(a).beats, y = timing(b).beats, n = Math.floor(a.len);
  let both = 0, near = 0;
  for (let at = 0; at < n; at++) {
    if (x[at] === undefined || y[at] === undefined) continue;
    both++;
    if ([1, 6].includes(mod(x[at] - y[at], 7))) near++;
  }
  return near / (both || 1);
}

const RESTS = { 1: 1, 3: 0.6, 5: 0.6 };
/**
 * What is born is good if it can be sung in one breath: by step, few holes, one highest
 * place and that over the seed's, and an end at rest; if it is not the seed, and does not even
 * begin as that did; and if the seed can be heard under it, for once they are heard together.
 * It is a child all the same: a bar of it is known from the seed, and one from its `parent`, the
 * last copy. But it is not stuck as that was, and it does not get away by only going up.
 */
export const heals = (seed, parent = seed) => {
  const roof = Math.max(...seed.events.map((e) => e.degree)), face = seed.take(4);
  return (line) => {
    const { events } = stack(line), d = events.map((e) => e.degree);
    if (d.length < 5) return -9;
    const goes = steps(d), share = (f) => goes.filter(f).length / goes.length, high = Math.max(...d);
    let x = 2 * share((s) => s && Math.abs(s) <= 2) - 2.5 * share((s) => s === 0) - 3 * share((s) => Math.abs(s) > 5);
    x += (high > roof ? 0.8 : 0) - 0.3 * (d.filter((v) => v === high).length - 1) + (RESTS[mod(d.at(-1) - 1, 7) + 1] ?? 0);
    x -= 4 * Math.max(0, sum(silences(line)) / line.len - 0.2) + 2.5 * Math.max(0, d.length / line.len - 1.6) + 2 * outside(d);
    x += 1.2 * Math.min(0.7, kinship(line, seed)) + 0.8 * Math.min(0.7, kinship(line, parent));
    x -= 1.2 * Math.max(0, stuckness(line) - 1) + 0.6 * Math.max(0, sum(d) / d.length - 7);
    return x - 3 * rubs(line, seed) + 2 * Math.min(0.7, unlike(line, seed)) + 2.5 * Math.min(0.5, unlike(line.take(4), face));
  };
};

/** Whether a beat can be walked to after all that: it begins where it began, three bars of four have something, and it has not become a drill. */
export const stands = (was, is) => is.events.length > 0 && stack(is).events[0].at.is(stack(was).events[0].at)
  && is.bars().filter((b) => b.events.length).length >= 3 && is.events.length <= 1.5 * was.events.length;

// ---- Lives ----

// Different rules can give the same tree. `grown` reuses its line, so reuse its marks too.
function marks(judge) {
  const scores = new WeakMap(), distances = new WeakMap();
  const good = (line) => {
    if (!scores.has(line)) scores.set(line, judge(line));
    return scores.get(line);
  };
  const apart = (a, b) => {
    if (!distances.has(a)) distances.set(a, new WeakMap());
    const from = distances.get(a);
    if (!from.has(b)) from.set(b, unlike(a, b));
    return from.get(b);
  };
  return { good, apart };
}

const told = (life, word) => life.map((x) => ({ ...x, line: seated(x.line).means(word) }));
/** A seed and its copies, each made from the one before. `liked`: the rules that this tape has a weakness for; into `learnt` go those it is the first to know. */
export function copied(rand, seed, way, { many = 7, liked = [], learnt } = {}) {
  const copies = ownRules(rand, "the tape", () => COPIES);
  return told(grown(rand, "tune", {
    env: { tune: seed }, way, moves: WEAR, rules: [...copies, ...copies.filter((r) => liked.includes(r.name)).map((r) => ({ ...r, weight: r.weight + 0.8 }))],
    many, near: [0.03, 0.4], reach: 0.8, ...marks(haunts(seed)), falls: 2, most: 24, tries: 60, learnt,
  }), "aches");
}
/**
 * What the last copy gives birth to, step by step. First its silences ring; then its wounds
 * close or are sung, and it may answer with its own `scar`. Of what the copies have `learnt` it knows only how to take it back.
 * `seed` is what it is to go with, and not to be.
 */
export function born(rand, last, env, { seed, way, many = 5, learnt = [] }) {
  const rules = [...ownRules(rand, "what is born of it", () => MENDS), ...(Array.isArray(last.term) ? [scar(last.term)] : []), ...learnt.filter((r) => r.name.endsWith(", undone"))], { good, apart } = marks(heals(seed, last.line));
  // (Three children, and the one that did best in the end is the song's.)
  const child = best(3, () => told(grown(rand, ["rings", last.term], {
    env, way, moves: WEAR, rules, many, near: [0.08, 0.5], reach: 0.8, good, apart, falls: 1, most: 40, tries: 60, quiet: true,
  }), "sings"), (life) => good(life.at(-1).line));
  for (const x of child) if (x.rule) lived(rand, x);
  return child;
}

/** What a line no longer says: its notes where nobody strikes now. Nothing is lost, somebody else has it. */
export const lost = (seed, line) => seed.filter((e) => !line.events.some((o) => o.at.is(e.at)));

/** Run the damage on the notes with their positions on the reel still attached.
 * A splice moves a sound, not a finger: slicing and reversing carry its source along. */
export function splicer(print, key) {
  const [start] = print.events, way = start.tape.over, known = new Map();
  const tune = start.tape.beat.map((e) => ({ ...start, ...e, from: Number(e.at), original: e.degree, strength: e.vel }));
  const semis = (degree) => pitch(key, degree, 4);
  return (term) => {
    const line = made(term, { env: { tune }, moves: WEAR, way }, known);
    return seated(line).map(({ at, dur, from, original, degree, vel, strength, rev, slow, grain }) => ({
      ...start, at, dur, from, rev, vel: Math.min(1, vel / strength),
      rate: 2 ** ((semis(degree) - semis(original)) / 12), ...(slow && { slow, grain }),
    }));
  };
}

/** What was done to a tune by its `k`th copy, done to another line; or by the latest before it after which that one still stands. */
export function follows(life, k, line) {
  for (let i = Math.min(k, life.length - 1); i > 0; i--) {
    const worn = made(life[i].term, { env: { tune: line }, way: null, moves: WEAR });
    if (stands(line, worn)) return worn;
  }
  return line;
}

/** A blow wherever something was lost in any of these copies, for a scar stays; the two written bars go on, a bass under each until the next. */
export function blows(seed, copies, kicks) {
  const gone = new Set(copies.flatMap((x) => lost(seed, x).events.map((e) => Number(e.at))));
  const wounds = seed.filter((e) => gone.has(Number(e.at)) && !kicks.events.some((x) => x.at.is(e.at))).map(({ at, src }) => ({ at, src, dur: q(1 / 4), hit: "kick", vel: 1 }));
  const struck = stack(kicks, wounds);
  const low = WEAR.rings.make(null, struck).map(({ at, dur, src }) => ({ at, dur, src, degree: 1, over: true, hard: true, vel: 1 }));
  return { struck, low };
}

// ---- Spells ----

/** All the letters of a word rewritten at once, again and again from `a`: `{ a: "ab", b: "a" }` says a, ab, aba, abaab. */
export function words(rules, many) {
  const said = ["a"];
  while (said.length < many) said.push([...said.at(-1)].map((c) => rules[c]).join(""));
  return said;
}
export const backwards = (word) => [...word].reverse().join("");

/**
 * A word as it is chanted: each letter has its length, and what it says the first time, the
 * second and so on, so that one can count. What is too long for its beats is said twice as fast.
 */
export function chanted(word, letters, beats = 16) {
  const times = {};
  const text = [...word].map((c) => {
    const { long, says } = letters[c], n = times[c] ?? 0;
    times[c] = n + 1;
    return `${says[n % says.length]}:${q(long)}`;
  }).join(" ");
  const slow = notes(text).map((e, i) => ({ ...e, letter: word[i] })), line = slow.len > beats ? slow.fast(2) : slow;
  return line.len > beats ? line.take(beats) : line.lasting(beats);
}
/** The second letter of a chant, on a tom. */
export const drummed = (line) => line.filter((e) => e.letter === "b").map(({ at, src }) => ({ at, src, dur: q(1 / 4), hit: "tom", vel: 0.7 }));

/**
 * A spell: how its three letters are rewritten, and what each says. A word begins with the
 * whole word before it, for `a` always becomes `a` and something: so it grows as one listens.
 * It is good if it grows steadily and not too fast, if no letter stutters, and if it can be hummed.
 */
export const spell = (rand) => best(60, () => {
  const [a, b, c] = rand.pick([3 / 2, 1, 1 / 2], [2, 1, 3 / 2], [1, 3 / 2, 2], [3 / 2, 1 / 2, 1], [1, 1 / 2, 3 / 2]), home = rand.pick(1, 1, 5, 8);
  return {
    rules: { a: `a${rand.pick("b", "b", "bc", "c", "cb")}`, b: rand.pick("a", "c", "ac", "ca", "cb"), c: rand.pick("a", "b", "b", "ab", "ba") },
    letters: {
      a: { long: a, says: [home] },
      b: { long: b, says: rand.pick([1, 2, 3], [1, 1, 2], [1, 3, 4], [-1, -2, -3], [1, 2, 4]).map((d) => home + d) },
      c: { long: c, says: rand.pick([5, 6], [6, 5], [2, 1], [8, 5], [3, 2, 5], [6, 4]) },
    },
  };
}, ({ rules, letters }) => {
  const said = words(rules, 7), long = said.map((w) => w.length), d = chanted(said[4], letters).events.map((e) => e.degree);
  let x = -Math.abs(long[4] - 7) - 0.3 * Math.abs(long[6] - 17) - 3 * long.slice(1).filter((n, i) => n <= long[i]).length;
  x -= (3 * (said[6].match(/(.)\1/g) ?? []).length) / long[6] + 2 * (3 - new Set(said[4]).size);
  return x - 0.5 * Math.max(0, 4 - new Set(d).size) - 0.8 * steps(d).filter((s) => Math.abs(s) > 5).length + rand();
});

/** A passing clash can hide behind a drum; one that lasts half a beat cannot. */
const heldWith = (e, line) => line.filter((x) => Math.min(e.at + e.dur, x.at + x.dur) - Math.max(e.at, x.at) >= 1 / 2);

/** A remembered note can go down to the next chord tone below the tune, or keep quiet. */
function belowTune(e, against, chord, key, octave, low, clear) {
  const below = Math.min(...against) - 3;
  for (let degree = e.degree + 7 * (e.oct ?? 0); pitch(key, degree, octave) >= low; degree--) {
    const p = pitch(key, degree, octave);
    if (p <= below && chord.some((d) => (d - degree) % 7 === 0) && clear(p)) return { ...e, degree, oct: 0 };
  }
  return null;
}

/** A second tune may change octave or keep quiet. The viola remembering the seed can take a lower chord note. */
export function apartFrom(line, tune, way, key, octave, [low, high], remembers) {
  return line.map((e) => {
    const against = heldWith(e, tune).map((x) => x.midi);
    const clear = (p) => against.every((n) => ![1, 2, 13].includes(Math.abs(n - p)));
    const own = pitch(key, e.degree, octave + (e.oct ?? 0));
    if (clear(own)) return e;
    if (!remembers) {
      for (const by of [-1, 1, -2, 2]) {
        const p = own + by * 12;
        if (p >= low && p <= high && clear(p)) return { ...e, oct: (e.oct ?? 0) + by };
      }
      return null;
    }
    return belowTune(e, against, soundsAt(way, e.at).chord, key, octave, low, clear);
  });
}

/** Keep the old root where it can carry the long notes. Otherwise try the other triads of the key. */
export function roomFor(way, lines, scale) {
  const held = lines.flatMap((line) => line.loop(way.len).events.filter((e) => e.dur >= 1 / 2));
  const step = (d) => scale[mod(d - 1, 7)], span = (root, d) => mod(step(d) - step(root), 12);
  const choose = (e) => {
    const against = heldWith(e, held), long = against.filter((x) => Math.min(e.at + e.dur, x.at + x.dur) - Math.max(e.at, x.at) >= 2);
    const clear = (d) => !against.some((x) => [1, 11].includes(span(d, x.degree)));
    const safe = (d) => clear(d) && long.every((x) => span(d, x.degree) !== 6);
    const roots = [e.chord[0], 1, 5, 4, 6, 3, 7, 2].filter(clear);
    // A ninth, sixth or seventh can lie over it too. A naked tritone cannot.
    for (const root of roots) {
      if (!safe(root)) continue;
      const triad = root === e.chord[0] ? e.chord : [root, root + 2, root + 4];
      const chord = triad.filter((d) => safe(d) && ![6, 8].includes(span(root, d)));
      if (long.every((x) => chord.some((d) => span(d, x.degree) === 0) || [2, 8, 9, 10, 11].includes(span(root, x.degree)))) {
        return { ...e, chord: chord.length > 1 ? chord : [root, root + 7] };
      }
    }
    // Two long notes in succession sometimes need two chords instead of one.
    if (e.dur > 2) {
      const dur = e.dur.over(2);
      return [choose({ ...e, dur }), choose({ ...e, dur, at: e.at.plus(dur) })];
    }
    // For a suspension let the sung fourth take the place of the third.
    for (const root of roots.filter(safe)) {
      const needed = long.filter((x) => [3, 4, 5, 7].includes(span(root, x.degree))).map((x) => root + mod(x.degree - root, 7));
      if (needed.every(clear)) return { ...e, chord: [...new Set([root, ...needed, root + 7])].sort((a, b) => a - b) };
    }
    const root = roots.find(safe) ?? roots[0];
    return { ...e, chord: [root, root + 7] };
  };
  return phrase(way.events.flatMap(choose), way.len);
}

/** Only the chord actually played can carry a tritone between the two strings. */
export function remembered(line, tune, way, key, octave, low) {
  return line.map((e) => {
    const notes = heldWith(e, tune), chords = heldWith(e, way.events);
    const has = (c, p) => c.chord.some((d) => (pitch(key, d, octave) - p) % 12 === 0);
    const clear = (p) => notes.every((x) => {
      const distance = Math.abs(p - x.midi);
      if (distance % 12 !== 6 || Math.min(e.at + e.dur, x.at + x.dur) - Math.max(e.at, x.at) < 1) return ![1, 2, 13].includes(distance);
      return way.events.every((c) => Math.min(e.at + e.dur, x.at + x.dur, c.at + c.dur) <= Math.max(e.at, x.at, c.at) || (has(c, p) && has(c, x.midi)));
    });
    if (clear(pitch(key, e.degree, octave + (e.oct ?? 0)))) return e;
    return belowTune(e, notes.map((x) => x.midi), soundsAt(way, e.at).chord, key, octave, low, (p) => clear(p) && chords.every((c) => has(c, p)));
  });
}
