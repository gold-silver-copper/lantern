// A mind for a tune. It has an idea, says it aloud and is judged by those who would
// have to play it: whoever has the tune asks if it can be sung, whoever knew it as it
// was if it is still that tune, whoever is under it if there is ground to stand on.
// What two of three are for is kept. In the middle of a song the rules themselves are
// turned round, one is born of all it has done so far, and the tune becomes two.
//
//   mind(rand, ["seed", "ask", "yes", "kept"], { theme, home, seeds: { beat, low } })
//
// gives what happened, word by word, and plays nothing: how that sounds is the song's.

import { steps } from "./compose.js";
import { room } from "./cut.js";
import { chordOn, travelled } from "./harmony.js";
import { lived, ownRules, stillThere } from "./rules.js";
import { MOVES as PLAIN, RULES as USUAL, BEATEN, joined, made, rewritten, rulebook, singable, size, unlike } from "./grow.js";
import { chordAt, join, phrase, rest, stack } from "./phrase.js";
import { SCALES, pitch, readKey } from "./song.js";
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
const struckBy = (e) => e.hit ?? (e.tape ? "tape" : "note");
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
/** How high a step is in a mode, in semitones over home, where a chord may have turned it. */
const high = (d, mode, turns) => mod(SCALES[mode][mod(d - 1, 7)] + (turns?.[mod(d - 1, 7) + 1] ?? 0), 12);
/** Whether a step lies a semitone beside a note of a chord, and is none of it. */
const grates = (d, { chord, turns }, mode) => !chord.some((c) => mod(c - d, 7) === 0) && chord.some((c) => [1, 11].includes(mod(high(c, mode, turns) - high(d, mode, turns), 12)));
/** What of a line lies while something lasts, and for how many beats. */
const meets = (e, line) => { const end = e.at.plus(e.dur); return line.events.filter((o) => o.at < end && o.at.plus(o.dur) > e.at).map((o) => ({ o, long: Math.min(end, o.at.plus(o.dur)) - Math.max(e.at, o.at) })); };
/** A line moved out of another's way, a step or two where they would rub, onto the chord if it can be; and with a `mode` out of the chords' way too. */
export const beside = (line, other, way, mode = null) => line.map((e) => {
  const there = meets(e, other), under = mode ? meets(e, way.loop(line.len)) : [];
  const rubs = (d) => there.reduce((s, { o, long }) => s + ([1, 6].includes(mod(d - o.degree, 7)) ? long : 0), 0) + under.reduce((s, { o, long }) => s + (grates(d, o, mode) ? long : 0), 0);
  const cost = (d) => 2 * rubs(d) + 0.3 * Math.abs(d - e.degree) + (chordAt(way, e.at).some((c) => mod(c - d, 7) === 0) ? 0 : 0.2);
  return { ...e, degree: rubs(e.degree) ? [0, -1, 1, -2, 2].map((by) => e.degree + by).reduce((a, d) => (cost(d) < cost(a) ? d : a)) : e.degree };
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

// ---- What is kept back ----

/** A line that does not say how it ends: in its last bar nobody comes to rest on the first step. */
export function unsaid(line) {
  const last = line.events.at(-1);
  return last && last.at >= line.len.minus(4) && mod(last.degree - 1, 7) === 0 ? unsaid(line.filter((e) => e !== last)) : line;
}
/** How badly notes sit with a chord, in beats: what is a semitone beside it counts three times. */
const rubs = (notes, chord, mode) => notes.reduce((s, e) => s + (grates(e.degree, chord, mode) ? 3 : chord.chord.some((c) => mod(c - e.degree, 7) === 0) ? 0 : 1) * e.dur, 0);
/** The seed's own chords made whole: they are led home, for the first time, and are there with the last note of the `theme`. */
export function whole(theme, home, mode) {
  const lead = chordOn(7, "seventh", mode), { at: lands } = theme.events.at(-1), cost = (from) => rubs(theme.events.filter((e) => e.at >= from && e.at < lands), lead, mode) / (lands - from) - 0.1 * (lands - from);
  const from = [24, 26, 27, 28, 57 / 2, 29].filter((at) => at < lands).reduce((a, at) => (cost(at) < cost(a) ? at : a)), ways = home.loop(32);
  return join(ways.take(from), phrase([{ at: q(0), dur: lands.minus(from), vel: 0.7, ...lead }], lands.minus(from)), phrase([{ at: q(0), dur: ways.len.minus(lands), vel: 0.7, chord: [1, 3, 5] }], ways.len.minus(lands)));
}
/** Whether a chord is that which leads home: on the fifth as it stands, with the step under home raised. */
export const leadsHome = (e) => !!e?.chord && mod(e.chord[0], 7) === 5 && !e.turns?.[5] && e.turns?.[7] === 1;
/** A bar at somebody else's door: the chord that leads to any step but home, and nobody goes in. `bar` is what is sung there. */
export function door(rand, bar, mode) {
  const all = SCALES[mode].slice(1).map((root) => chordOn(root + 7, "seventh", mode)).map((it) => ({ it, cost: rubs(bar.events, it, mode) + rand() })), { it } = all.reduce((a, b) => (b.cost < a.cost ? b : a));
  return phrase([{ at: q(0), dur: q(4), vel: 0.7, ...it }], 4);
}
/** A low line that goes with the chords: what it holds over a change it says again on the new one. */
export const stepped = (low, way) => { const [line, ways] = [low, way].map((x) => x.loop(32)); return join(ways.events.map(({ at, dur }) => line.slice(at, at.plus(dur)))); };
/** Something in a length of its own, round and round against everybody's bar, `till` it is where they are; then what comes `after`. */
export const askew = (piece, till, after) => join(piece.loop(till), after.loop(32).skip(till));
/** A drummer who only puts in a word: the first beat of a bar, and the end of it where the tune leaves him room. */
export const putsIn = (beat, tune) => join(beat.loop(32).bars().map((bar, i) => join(bar.take(1), rest(1), room(tune, i) >= 1 ? bar.skip(2) : rest(2))));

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
/** Bars that are remembered as they are now and not as they were; never the first. */
const WRONG = [0b01101010, 0b00101110, 0b11100010, 0b01010110];
const ALTERNATE = 0b10101010;

/**
 * What becomes of a tune, `theme` over the chords `home`, and of the lines in `seeds` that go
 * with it, while a story is told: `[{ word, was, now, may, two, back }]`, a step for each word.
 * `now` is a generation: `{ name, term, line, way, up, by, step, won, round, n, voices }`, `up` how
 * many semitones from home, `won` which of the judges it has on its side, `round` whether the rules have
 * been turned. `may` is an idea with its `votes`, `two` a tune's two lives, `back` what is taken back.
 * Each idea has chords that argue for it, by the `taste` of its kind; they never close.
 */
export function mind(rand, words, { theme, home, seeds = {}, strokes = STROKES, does = "does it all at once", mode = "minor", taste = {} }) {
  const habits = new Map(), often = (rule) => 0.25 * Math.log(1 + (habits.get(rule.name) ?? 0)), luck = [0, 1, 2, 3].reduce((sum) => sum + rand.between(0.1, 0.2), 0);
  const makes = words.filter((w) => ["kept", "turned", "born", "quick", "met"].includes(w)).length;
  let ways = 0;
  /** (Once the rules are turned they change twice a bar.) */
  const chordsUnder = (line, ends = null) => { const own = rand.fork(`way ${ways++}`); return travelled(own, line, { mode, taste, luck, each: turned ? 2 : 4, ends: ends ?? own.pick("open", "open", "evaded"), half: own.pick("open", null) }); };
  const own = Object.fromEntries(Object.entries({ tune: theme, ...seeds }).map(([who, seed]) => [who, { ctx: { env: { seed }, way: who === "tune" ? home : null, moves: MOVES }, lines: new Map() }]));
  // (No two begin with the same rules; what is done in a way of its own is still called what it is.)
  let rules = ownRules(rand, "tune", () => rulebook(rand, THOUGHTS, { lost: 5, bent: 4, born: 2 }).map((rule) => ({ ...rule, name: rule.name.replace(", its own way", "") }))), now = { name: "a seed", term: "seed", line: theme, way: home, up: 0, by: null, step: 0, won: [], round: false, n: 0, voices: Object.fromEntries(Object.entries(seeds).map(([who, line]) => [who, { term: "seed", line, by: null }])) };
  strokes = ownRules(rand, "beat", () => strokes);
  const thoughts = stillThere(rand, "tune", THOUGHTS);
  let asked = null, two = null, turned = false;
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
  const still = () => ({ ...now, by: { name: "keeps still" }, step: 0, votes: {}, ayes: 0 });
  /**
   * An idea of which this is true, the rather if that is too: he thinks again until there is one, longer each time, daring more, and
   * at last of whatever anybody ever thought (`spare`). If there is none, the tune stays what it is.
   */
  const sought = (test, { from = rules, spare = thoughts, near = [0.12, 0.5], far = 0.6, most, rather = test } = {}) => {
    for (let i = 0; i < 6; i++) {
      const all = thinks(i < 3 ? from : [...from, ...spare], { near: i < 2 ? near : [0.08, far], most, tries: 18 + 8 * i }), it = all.find((x) => test(x) && rather(x)) ?? all.find(test);
      if (it) return it;
    }
    return still();
  };
  const passes = (x) => x.ayes >= 2 && bears(x.line), kept = (how) => sought(passes, how), refused = () => sought((x) => x.ayes < 2, { near: [0.2, 0.7], far: 0.9, rather: (x) => x.ayes === 1 });
  const withChords = (x) => ({ ...x, way: chordsUnder(x.line) });
  /** What goes with the tune learns from it, one at a time: the beat what it did last, the low end what it did before that. */
  const learns = (who, voice, by) => {
    const lesson = by && struck(by), seed = own[who].ctx.env.seed, was = drives(voice.line, seed), wants = 0.15 + (0.45 * life.length) / makes;
    const all = ideas(rand, voice, [...strokes, ...(lesson ? Array(strokes.length >> 1).fill(lesson) : [])], { ...own[who], near: [0.05, 0.55], tries: 10 });
    // (The best there is may still be bad: then it stays as it was.)
    const scored = all.map((x) => ({ x, does: drives(x.line, seed) })).filter(({ does }) => does >= was - 0.6 && does >= 1.2)
      .map(({ x, does }) => ({ x, good: does - 2 * Math.abs(apart(x.line, seed) - wants) + often(x.by) + (x.by === lesson ? 1 : 0) + 0.3 * rand() }));
    return scored.length ? scored.reduce((a, b) => (b.good > a.good ? b : a)).x : { ...voice, by: null };
  };
  const goOn = (x, more = {}) => {
    const { by } = x, before = now.by, climb = rand.pick(2, 3, 5), n = life.length;
    now = {
      name: by.name, term: x.term, line: x.line, way: x.way ?? chordsUnder(x.line), by, step: x.step, n, round: turned,
      // (Who is for it is won over, and stays.)
      won: [...new Set([...now.won, ...Object.keys(x.votes ?? {}).filter((who) => x.votes[who])])],
      up: n > 1 && now.up + climb <= 7 && rand.chance(0.45) ? now.up + climb : now.up,
      voices: Object.fromEntries(Object.entries(now.voices).map(([who, voice], late) => [who, n % 2 === late ? voice : learns(who, voice, life.at(-1 - late)?.by)])), ...more,
    };
    life.push(now);
    for (const [who, voice] of Object.entries(now.voices)) if (voice.by && voice !== life.at(-2).voices[who]) lived(rand, { ...voice, rule: { ...voice.by, voice: "beat" } });
    if (by.to || by.both) lived(rand, { ...x, rule: { voice: "tune", ...by } });
    habits.set(by.name, (habits.get(by.name) ?? 0) + 1);
    // Two that followed each other can be done in one breath.
    if (before && before !== by && !before.both && !by.both && by.to && before.to) rules = [...rules, joined(before, by)];
  };

  /** Something breaks, and who was won over is gone. */
  const leave = () => { now = { ...now, won: [] }; };
  const acts = {
    ask: (next) => { asked = withChords(next === "yes" ? kept({ rather: (x) => x.ayes === 2 }) : refused()); return { may: asked }; },
    yes: () => ({ may: asked }),
    // (Refused twice, and nobody is left.)
    no: (next) => { const may = asked; asked = null; if (next === "turned") leave(); return { may }; },
    kept: () => { goOn(asked ?? kept()); asked = null; },
    // All he has done to the seed, once more, and to what it has become.
    born: () => {
      const all = life.filter(({ term }) => size(term) >= 3 && size(term) <= 14).map(({ term }) => born(term, does));
      const it = all.length ? sought(passes, { from: all, most: 60 }) : still();
      goOn(it.step ? it : kept());
    },
    // It runs away with itself, and who goes with it cannot follow.
    quick: () => { goOn(kept({ near: [0.18, 0.5] }), { voices: now.voices, up: now.up }); },
    regret: () => ({ may: withChords(refused()) }),
    stuck: () => leave(), doubts: () => leave(),
    // How it began is remembered with what became of it in it: and that is what it is from now on.
    forgets: () => { const term = ["mixes", "seed", now.term, rand.pick(WRONG)], line = within(made(term, own.tune.ctx, own.tune.lines)); goOn({ term, line, by: { name: "remembers it wrong" }, step: apart(line, now.line) }, { won: [], up: 0 }); },
    undoes: () => { const back = life.slice(1).reverse().slice(0, 5); now = { ...back.at(-1), won: [] }; return { back }; },
    // The rules themselves: what each did it now takes away, or does the other way, those first that have made the song what it is. Afterwards half of the old ones are gone for good.
    turned: () => {
      const used = turnedRound(life.map((g) => g.by).filter((by) => by?.to || by?.both)), round = [...used, ...used, ...turnedRound(rules)];
      strokes = [...rand.shuffle(strokes).slice(0, strokes.length >> 1), ...turnedRound(strokes)];
      turned = true;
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
      const { a, b } = pairs.reduce((x, y) => (y.good > x.good ? y : x)), way = chordsUnder(stack(a.line, b.line), "evaded");
      two = [a, { ...b, line: beside(b.line, a.line, way, mode) }].map((x) => ({ ...x, way }));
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
  return words.map((word, i) => { const was = now, more = acts[word]?.(words[i + 1]); return { word, was, now, ...more }; });
}

/** The place of so many beats where two tunes differ most and both say something. */
export function differ(a, b, beats) {
  const places = Array.from({ length: Number(a.len) / beats }, (_, i) => { const [x, y] = [a, b].map((line) => line.slice(beats * i, beats * (i + 1))); return { at: beats * i, far: Math.min(x.events.length, y.events.length) < 2 ? 0 : apart(x, y) }; });
  return places.reduce((x, y) => (y.far > x.far ? y : x)).at;
}
/** A story from a grammar: a word that is in it becomes one of its lines, until none is left. */
export const spoken = (rand, grammar, word = "song") => (grammar[word] ? rand.pick(grammar[word]).split(" ").flatMap((w) => spoken(rand, grammar, w)) : [word]);
