// What makes a growl talk. A word is two beats of mouth, drawn from a grammar; a
// sentence is a tree over it: it is said, asked, told, chopped, drawled, taken out of
// one mouth and put into another. All three mouths share one line, each note with an
// `m` (whose it is), so two can never sound at once. The feet live by rules that go by
// the same names, so that they take up what the mouth got used to; and the sub runs the
// mouth's own program, one scene late, on a line of its own.

import { best } from "./compose.js";
import { BEATEN, MOVES, RULES, grown, joined, made, size, spelled } from "./grow.js";
import { ownRules, ownSeed } from "./rules.js";
import { chordAt, hits, join, notes, phrase, rest, soundsAt, stack } from "./phrase.js";
import { pitch, readKey } from "./song.js";
import { least, mod, q } from "./time.js";

/** Beats of a sentence, and of a word. */
export const SENTENCE = 16, WORD = 2;

// ---- A word ----

/** How so many beats fall apart: evenly, or in threes. */
const PARTS = {
  2: [[1, 1], [3 / 2, 1 / 2], [1 / 2, 3 / 2], [3 / 4, 3 / 4, 1 / 2], [1 / 2, 1, 1 / 2], [3 / 4, 5 / 4], [5 / 4, 3 / 4], [1 / 4, 3 / 4, 1], [1 / 2, 3 / 4, 3 / 4]],
  1.5: [[1, 1 / 2], [1 / 2, 1], [3 / 4, 3 / 4]], 1: [[1 / 2, 1 / 2], [3 / 4, 1 / 4], [1 / 4, 3 / 4]], 0.75: [[1 / 2, 1 / 4], [1 / 4, 1 / 2]], 0.5: [[1 / 4, 1 / 4]],
};
const THIRDS = { 2: [[2 / 3, 2 / 3, 2 / 3], [1, 1]], 1: [[1 / 3, 1 / 3, 1 / 3], [2 / 3, 1 / 3]] };
/** The lengths of a word: a span that is held, or falls apart again. `teeth` is how gladly it does, `threes` how often into three. */
function spans(rand, beats, { teeth, threes }, deep = 0) {
  const parts = rand.chance(threes) && THIRDS[beats] ? THIRDS[beats] : PARTS[beats];
  return parts && rand.chance(deep ? teeth / deep : 0.9) ? rand.pick(parts).flatMap((x) => spans(rand, x, { teeth, threes }, deep + 1)) : [beats];
}
/** What the end of a held note may fall into. */
const TAILS = [[1 / 4], [1 / 2], [1 / 4, 1 / 4], [3 / 4], [1 / 2, 1 / 4], [1 / 4, 1 / 2]];
/** A word that says next to nothing, two notes or one of them twice running, has a turn more: its longest note lets go early, and goes somewhere. */
function fuller(rand, word) {
  const said = word.filter((x) => x.degree), held = said.reduce((a, b) => (b.long > a.long ? b : a));
  if (said.length > 2 && !said.some((x, i) => i && ["degree", "long", "mark"].every((k) => x[k] === said[i - 1][k]))) return word;
  const beats = (tail) => tail.reduce((a, b) => a + b, 0), tails = TAILS.filter((tail) => held.long - beats(tail) >= 1 / 2);
  if (!tails.length) return word;
  const tail = rand.pick(tails), goes = rand.shuffle(["3", "4", "5", "7,", "1'"]), long = held.long - beats(tail), once = (beats) => `*${q(1 / beats)}@fall`;
  return word.flatMap((x) => (x !== held ? [x] : [{ ...x, long, mark: long < 1 && x.mark !== "@bite" ? once(long) : x.mark }, ...tail.map((beats, i) => ({ degree: goes[i], long: beats, mark: beats > 1 / 4 ? once(beats) : "@bite" }))]));
}
/** A word of two beats as text. What is long wobbles, what is short bites; one note of it leaps. Who has few teeth has few notes, and has to say more with them. `flat`: it counts from the key and not from the chord. */
export function word(rand, { teeth = 0.4, threes = 0, air = 0.1, wobs = [2, 3, 4], flat = false }) {
  // (How many notes it is to have is chance too, or every word would be the same good one. And said from its end it has to be another.)
  const many = 2 + rand.int(0, 1) + Math.round(3 * teeth * rand());
  const { lengths, silent } = best(12, () => { const lengths = spans(rand, WORD, { teeth, threes }); return { lengths, silent: lengths.map((_, i) => i > 0 && rand.chance(air)) }; }, ({ lengths, silent }) => {
    const heard = lengths.filter((_, i) => !silent[i]);
    return -Math.abs(heard.length - many) - (lengths.join() === [...lengths].reverse().join() ? 1.5 : 0) + 1.5 * Math.min(2, new Set(heard).size) - 2 * silent.filter(Boolean).length + (heard[0] >= 1 / 2 ? 0.3 : 0);
  });
  const sung = lengths.map((_, i) => i).filter((i) => i && !silent[i]), leaps = rand.pick(sung.length ? sung : [-1]), home = flat ? "" : "^";
  const word = lengths.map((long, i) => {
    if (silent[i]) return { long };
    const mark = long >= 1 ? `*${rand.pick(wobs)}` : long >= 1 / 2 && rand.chance(0.35) ? `*${q(1 / long)}@fall` : "@bite";
    return { degree: i === leaps ? rand.pick("3", "5", "1'", "5", "2", "4", "7,") : "1", long, mark };
  });
  return (teeth < 0.3 ? fuller(rand.fork("a turn more"), word) : word).map(({ degree, long, mark }) => (degree ? `${home}${degree}:${q(long)}${mark}` : `-:${q(long)}`)).join(" ");
}

// ---- What can be done to a sentence ----

/** A line a word at a time, or so many beats. */
const each = (x, beats, f) => join(x.bars(beats).map(f));
const lastly = (x, f) => x.map((e, i, all) => (i === all.length - 1 ? f(e) : e));
/** Once open in the time of a note, the way `tone` says. */
const slowly = (e, tone) => ({ ...e, tone, wob: 1 / Number(e.dur) });
const degrees = (semitones) => Math.round((7 * semitones) / 12);
const ANSWER = { asks: "tells", tells: "asks" }, OTHER = { rise: "fall", fall: "rise" };
const ONE = hits({ kick: "X" }, 4), BACK = hits({ snare: "--------X-------" });
/** Feet with their one and their snare, where they had lost them; a sentence as it is. */
const stands = (x) => (x.events[0]?.hit ? join(x.bars().map((b) => stack(b, ...(b.events.some((e) => e.hit === "kick" && e.at.is(0)) ? [] : [ONE]), ...(b.events.some((e) => e.hit === "snare") ? [] : [BACK])))) : x);
/** Where a stroke stands when a beat has three places and not four. */
const inThrees = (at) => { const beat = Math.floor(at), x = at - beat; return q(beat).plus(x < 0.2 ? 0 : x < 0.45 ? 1 / 3 : 2 / 3); };

export const SPEECH = {
  ...MOVES,
  // ---- Of a word ----
  // Its voice goes up at the end, and its mouth stays open.
  ask: { terms: 1, make: (_, x, by) => each(x, WORD, (w) => lastly(w, (e) => ({ ...slowly(e, "rise"), degree: e.degree < 6 ? e.degree + 2 : e.degree, bend: by })).means("asks")) },
  // It begins on top and comes down, and that is that.
  tell: { terms: 1, make: (_, x, by) => each(x, WORD, (w) => lastly(w.map((e, i) => (i ? e : { ...e, degree: e.degree < 6 ? e.degree + 7 : e.degree })), (e) => ({ ...slowly(e, "fall"), bend: by })).means("tells")) },
  // Teeth: what was held is bitten off again and again.
  chop: { terms: 1, make: (_, x, step) => phrase(x.events.flatMap((e) => (e.dur < 1 / 2 ? [e] : Array.from({ length: Math.ceil(e.dur / step) }, (_, i) => ({ ...e, at: e.at.plus(i * step), dur: q(1 / 4), tone: "bite", wob: undefined, bend: undefined })).filter((b) => b.at.plus(b.dur) <= e.at.plus(e.dur)))), x.len) },
  // One word in the time of two.
  drawl: { terms: 1, make: (_, x) => each(x, 2 * WORD, (b) => b.take(WORD).fast(1 / 2)) },
  quick: { terms: 1, make: (_, x, by) => x.map((e) => (e.wob ? { ...e, wob: Math.min(12, e.wob * by) } : e)) },
  // Each eight beats it is wound up, from once a beat to eight times.
  wound: { terms: 1, make: (_, x) => x.map((e) => (e.dur >= 1 / 2 ? { ...e, tone: undefined, wob: [1, 2, 3, 4, 6, 8][Math.floor((e.at % 8) * 0.75)] } : e)) },
  mouth: { terms: 1, make: (_, x) => x.map((e) => ({ ...e, m: e.m < 2 ? 1 - e.m : 2 })) },
  bark: { terms: 1, make: (_, x) => x.with({ m: 2 }) },
  // The other heckles, where there is room for it.
  heckled: { terms: 1, make: (_, x) => x.and(x.events.flatMap((e, i, all) => {
    const from = e.at.plus(e.dur), room = (all[i + 1]?.at ?? x.len) - from;
    return room >= 1 / 2 ? [{ ...e, at: from.plus(1 / 4), dur: q(1 / 4), m: e.m ? 0 : 1, tone: "bite", wob: undefined, bend: undefined, degree: e.degree + 7, vel: e.vel * 0.8 }] : [];
  })) },
  // The rhythm of its own mouth, and the notes of somebody's tune.
  hears: { terms: 2, make: (_, x, y) => x.map((e) => { const sung = soundsAt(y, mod(e.at, y.len)); return sung ? { ...e, degree: mod(sung.degree - 1, 7) + 1, oct: 0, over: undefined } : e; }) },
  // Said from its end: what fell now rises, and what was told is asked.
  back: { terms: 1, make: (_, x) => stack(x.reverse().map((e) => ({ ...e, means: ANSWER[e.means] ?? e.means, tone: OTHER[e.tone] ?? e.tone, ...(e.bend && { bend: -e.bend, degree: e.degree + degrees(e.bend) }) }))) },
  // ---- Of a sentence, of feet too ----
  // Of every so many beats the last word is another's.
  ends: { terms: 2, make: (_, x, y, beats) => each(x, beats, (b, i) => join(b.take(beats - WORD), y.slice(beats * i + beats - WORD, beats * (i + 1)))) },
  // They take turns.
  trade: { terms: 2, make: (_, x, y, beats) => each(x, beats, (b, i) => (i % 2 ? y.slice(beats * i, beats * (i + 1)) : b)) },
  threes: { terms: 1, make: (_, x) => {
    const moved = x.events.map((e) => ({ ...e, at: inThrees(e.at) })).filter((e, i, all) => !all.slice(Math.max(0, i - 4), i).some((o) => o.at.is(e.at) && o.hit === e.hit));
    return phrase(moved.map((e, i) => (e.hit ? e : { ...e, dur: least(e.dur < 1 / 3 ? q(1 / 3) : e.dur, (moved[i + 1]?.at ?? x.len).minus(e.at)) })), x.len);
  } },
  // ---- Of feet ----
  // (Whatever a bar of feet has been through, one knows where the one is and where the snare will be.)
  ...Object.fromEntries(["late", "breathes", "again", "sticks"].map((name) => [name, { ...MOVES[name], make: (...given) => stands(MOVES[name].make(...given)) }])),
  // The kick comes down where the mouth does, and leaves the snare alone.
  locks: { terms: 2, make: (_, x, y) => {
    const taken = x.events.filter((e) => e.hit === "snare"), free = (at) => !taken.some((s) => Math.abs(s.at - at) < 1 / 4);
    return stack(x.without("kick"), y.filter((e) => e.degree !== undefined && free(e.at)).map(({ at, src, m }) => ({ at, dur: q(1 / 4), src, hit: "kick", vel: m ? 0.8 : 0.95 })));
  } },
  plate: { terms: 1, make: (_, x, who) => stack(x.without(who), hits({ [who]: who === "ride" ? "x---x---x---x---" : "--x---x---x---x-" }).loop(x.len)) },
};

// ---- What a sentence may become ----

/** Of a mouth and of feet alike: what one does the others learn, for it goes by one name. */
const EMPTIES = { "is laid bare": 0.3, "holds its breath": 0.7, "comes late": 0.6 };
const SHARED = [
  // (What takes away is soon done, and seldom the better idea.)
  ...BEATEN.map((r) => ({ ...r, weight: EMPTIES[r.name] ?? r.weight })),
  { name: "stammers", from: "?x", to: ["ends", "?x", ["again", "?x", ["one of", 1 / 2, 1]], ["one of", 8, 16]] },
  { name: "gallops", from: "?x", to: ["ends", "?x", ["threes", "?x"], ["one of", 4, 8]] },
  { name: "takes turns with what it was", from: "?x", to: ["trade", "?x", ["swap", "?x"], ["one of", 2, 4]] },
  { name: "lets the other begin", from: ["trade", "?x", "?y", "?n"], to: ["trade", "?y", "?x", "?n"], weight: 0.5 },
  { name: "interrupts sooner", from: ["trade", "?x", "?y", 8], to: ["trade", "?x", "?y", 4] },
  { name: "interrupts at once", from: ["trade", "?x", "?y", 4], to: ["trade", "?x", "?y", 2] },
  { name: "says it oftener", from: ["ends", "?x", "?y", 16], to: ["ends", "?x", "?y", 8] },
  { name: "forgets how it ends", from: ["ends", "?x", "?y", "?n"], to: "?x", weight: 0.35 },
  { name: "ends every bar so", from: ["ends", "?x", "?y", 8], to: ["ends", "?x", "?y", 4] },
];
export const TALK = [
  ...SHARED,
  { name: "asks", from: "?x", to: ["ends", "?x", ["ask", "?x", ["one of", 5, 7, 12]], ["one of", 8, 16]], weight: 1.4 },
  { name: "has the answer", from: "?x", to: ["ends", "?x", ["tell", "?x", ["one of", -12, -7, -5]], 16], weight: 1.4 },
  { name: "is contradicted", from: "?x", to: ["trade", "?x", ["mouth", "?x"], ["one of", 4, 8]], weight: 1.3 },
  { name: "raises its voice", from: "?x", to: ["ends", "?x", ["up", "?x", ["one of", 2, 4, -1]], ["one of", 4, 8]] },
  { name: "is told, and asks back", from: ["tell", "?x", "?n"], to: ["ask", "?x", 7] },
  { name: "is asked, and tells", from: ["ask", "?x", "?n"], to: ["tell", "?x", -12] },
  { name: "shows its teeth", from: "?x", to: ["ends", "?x", ["chop", "?x", ["one of", 1 / 2, 3 / 4]], ["one of", 4, 8]] },
  { name: "drawls", from: "?x", to: ["trade", "?x", ["drawl", "?x"], ["one of", 4, 8]] },
  { name: "loses patience", from: "?x", to: ["quick", "?x", ["one of", 2, 3 / 2]], weight: 0.8 },
  { name: "is wound up", from: "?x", to: ["trade", "?x", ["wound", "?x"], 8] },
  { name: "is heckled", from: "?x", to: ["heckled", "?x"] },
  { name: "is barked at", from: "?x", to: ["ends", "?x", ["bark", "?x"], 16], weight: 0.9 },
  { name: "goes backwards at the end", from: "?x", to: ["then", "?x", ["back", "?x"]] },
];
/** Only when it has turned about does it listen; and here and there it finds its word again the way it was. */
const LATER = [
  { name: "hears the tune", from: "?x", to: ["ends", "?x", ["hears", "?x", "tune"], ["one of", 4, 8]], weight: 1.8 },
  { name: "finds its word again", from: "unsaid", to: "say", weight: 1.4 },
];
export const TREAD = [
  ...SHARED,
  { name: "goes where the mouth goes", from: "?x", to: ["trade", "?x", ["locks", "?x", "word"], ["one of", 4, 8]], weight: 1.4 },
  { name: "is all mouth", from: ["trade", "?x", ["locks", "?x", "word"], "?n"], to: ["locks", "?x", "word"], weight: 1.4 },
  { name: "puts a plate on it", from: "?x", to: ["plate", "?x", ["one of", "ride", "open"]], weight: 1.2 },
  { name: "comes twice as often", from: "?x", to: ["trade", "?x", ["twice", "?x"], ["one of", 4, 8]] },
  { name: "runs", from: ["trade", "?x", ["twice", "?x"], "?n"], to: ["twice", "?x"] },
];

// ---- What the floor would say of it ----

/** What is asked of one line again and again is worked out once. */
const once = (f) => { const known = new WeakMap(); return (x) => { if (!known.has(x)) known.set(x, f(x)); return known.get(x); }; };
const way = (e) => `${e.tone ?? ""}${e.wob ? Math.round(2 * Math.log2(e.wob)) : ""}${Math.sign(e.bend ?? 0)}`;
/** The notes of a sentence by the sixteenth they begin on. (What is held is heard more than what is bitten.) */
const spoken = once((x) => new Map(x.events.map((e) => [Math.round(4 * e.at), { m: e.m, degree: e.degree, way: way(e), much: 0.4 + Number(e.dur) }])));
/** How far one sentence is from another: when it is said, but also by whom, how high and with what mouth. */
export function misheard(a, b) {
  const [x, y] = [spoken(a), spoken(b)];
  let [sum, all] = [0, 0];
  for (const k of new Set([...x.keys(), ...y.keys()])) {
    const [p, r] = [x.get(k), y.get(k)], much = Math.max(p?.much ?? 0, r?.much ?? 0);
    all += much; sum += much * (!p || !r ? 1 : 0.45 * (p.m !== r.m) + 0.3 * (p.degree !== r.degree) + 0.25 * (p.way !== r.way));
  }
  return all ? sum / all : 0;
}
const struck = once((x) => new Map(x.events.map((e) => [`${e.hit}@${Math.round(12 * e.at)}`, e.hit === "kick" || e.hit === "snare" ? 3 : 1])));
/** How far some feet are from others: how much of all that is struck is struck by one of them alone; kick and snare count for more. */
export function stumbled(a, b) {
  const [x, y] = [struck(a), struck(b)];
  let [apart, all] = [0, 0];
  for (const k of new Set([...x.keys(), ...y.keys()])) { const much = x.get(k) ?? y.get(k); all += much; if (!x.has(k) || !y.has(k)) apart += much; }
  return all ? apart / all : 0;
}
const over = (x, most) => Math.max(0, x - most);
/** How different the bars of a line are: 1, all the same, to as many as there are. */
const kinds = (x) => new Set(x.bars().map((b) => b.events.map((e) => `${e.at}${e.hit ?? `${e.m}${e.degree}`}`).join())).size;
/** A sentence is one if something in it comes back, somebody answers, there is air in it, and it goes somewhere from home. */
export const telling = once((x) => {
  const all = x.events, n = all.length, share = (f) => all.filter(f).length / (n || 1);
  if (n < 4) return -8;
  const air = 1 - all.reduce((s, e) => s + Number(e.dur), 0) / x.len, much = n / (x.len / 4), d = all.map((e) => e.degree);
  let [run, longest] = [0, 0];
  for (const [i, e] of all.entries()) { run = e.dur < 0.34 && i && e.at - all[i - 1].at < 0.34 ? run + 1 : 0; longest = Math.max(longest, run); }
  return -3 * over(0.1, air) - 5 * over(air, 0.5) - 0.6 * over(3, much) - 0.4 * over(much, 9) - 0.4 * over(longest, 5)
    - (kinds(x) === 1 ? 1.2 : kinds(x) === 4 ? 0.8 : 0) - (all.some((e) => e.m === 1) && all.some((e) => e.m === 0) ? 0 : 6) - 3 * over(Math.abs(share((e) => e.m === 1) - 0.42), 0.25) - 5 * over(share((e) => e.m === 2), 0.15)
    - 2.5 * over(0.5, share((e) => mod(e.degree - 1, 7) === 0)) - 0.4 * over(Math.max(...d) - Math.min(...d), 11) - (all[0].at > 0 ? 2 : 0)
    + 0.3 * Math.min(3, new Set(all.map((e) => String(e.dur))).size) + (share((e) => e.dur >= 3 / 4) > 0.15 ? 0.5 : -0.8) + (all.at(-1).means === "tells" ? 0.5 : 0) + (all.some((e) => e.means === "asks") ? 0.4 : 0) + (all.some((e) => e.m === 2) ? 0.3 : 0);
});
/** Who has learnt to talk has more than one way to say a thing, and more to say: what is asked of the second half besides. */
const eloquent = once((x) => telling(x) + 0.22 * Math.min(12, new Set(x.events.map((e) => `${way(e)}${e.dur}`)).size) - 0.5 * over(6, x.events.length / 4));
/** Feet are feet if one knows where the one is and where the snare will be. */
export const nods = once((x) => {
  const bars = x.bars(), on = (b, hit, at) => b.events.some((e) => e.hit === hit && Math.abs(e.at - at) < 0.01), much = x.events.length / bars.length;
  const lost = bars.filter((b) => !on(b, "kick", 0)).length, bare = bars.filter((b) => !on(b, "snare", 2) && !(on(b, "snare", 1) && on(b, "snare", 3))).length;
  const snares = new Set(x.only("snare").events.map((e) => String(e.at))), both = x.only("kick").events.filter((e) => snares.has(String(e.at))).length, feet = x.only("kick").events.length / bars.length;
  return -1.5 * lost - 2 * bare - 0.5 * both - 0.15 * over(much, 22) - 0.3 * over(7, much) - 0.4 * over(feet, 6) - 0.8 * over(1.5, feet) - (kinds(x) === 4 ? 0.3 : 0);
});

/** And feet that have come so far dance: there is more of them. */
const dances = once((x) => nods(x) - 0.15 * over(14, x.events.length / 4) - 0.8 * over(2.5, x.only("kick").events.length / 4));

// ---- Feet, and what is under them ----

/** Two bars of feet: the one and the snare are given, and the rest of the kicks look for a place between them. */
export function tread(rand, { busy = 0.25, top = rand.pick(2, 2, 4, 3) }) {
  const bar = () => best(16, () => [0, ...[3, 5, 6, 7, 10, 11, 13, 14].filter(() => rand.chance(busy))], (x) => -Math.abs(x.length - 1 - 6 * busy) - 2 * x.filter((k, i) => x[i + 1] - k === 1).length + (x.some((k) => k > 8) ? 0.5 : 0));
  const row = (at) => Array.from({ length: 16 }, (_, i) => (at.includes(i) ? (i ? "x" : "X") : "-")).join(""), hat = Array.from({ length: 16 }, (_, i) => (i % top === 0 ? "x" : rand.chance(0.2) ? "o" : "-")).join("");
  return hits({ kick: `${row(bar())} ${row(bar())}`, snare: "--------X-------", hat }).loop(SENTENCE);
}
/** The last two beats before everything begins again: hands that hurry down the kit. */
export function fill(rand) {
  const strokes = Array.from({ length: 8 }, (_, i) => (rand.chance(0.35 + 0.08 * i) ? rand.pick("snare", "snare", i < 4 ? "tom" : "floor") : null));
  return hits(Object.fromEntries(["snare", "tom", "floor"].map((who) => [who, strokes.map((s, i) => (i === 7 && who === "snare" ? "4" : s === who ? "x" : "-")).join("")])));
}
/** The sub under a sentence: its own rhythm, `own`, and the mouth's note where that lasts as long; else the root, for a semitone apart down there is mud. */
export const beneath = (own, mouth, flat) => own.map(({ at, dur, src }) => {
  const sung = soundsAt(mouth, at), it = sung?.dur >= dur ? sung : { degree: 1, over: !flat };
  return { at, dur, src, degree: mod(it.degree - 1, 7) + 1, ...(it.over && { over: true }), vel: 0.85 };
});

/** A bass line of octave 1 with nothing in it under `lowest` (midi), not where a note bends to either: what is goes up an octave. A buzz under some 70 Hz is heard as puffs and not as a note, and a mouth is all buzz. */
export const notUnder = (line, lowest, { key, way }) => line.map((e) => {
  const root = e.over ? chordAt(way, e.at)[0] : 1, oct = e.oct ?? 0;
  // (Over a chord on six or seven a bass goes down to it: so it is performed.)
  const at = pitch(readKey(key), e.degree + root - 1, 1 + oct - (root > 5 ? 1 : 0), soundsAt(way, mod(e.at, way.len))?.turns) + Math.min(0, e.bend ?? 0);
  return at < lowest ? { ...e, oct: oct + Math.ceil((lowest - at) / 12) } : e;
});

// ---- A life ----

/** The program of the second drop is that of the first, rewritten: every word from its end and out of the other mouth, every question an answer. */
export const turnedAbout = (term) => (term === "say" ? "unsaid" : !Array.isArray(term) ? term
  : term[0] === "ask" || term[0] === "tell" ? [term[0] === "ask" ? "tell" : "ask", turnedAbout(term[1]), -term[2]] : term.map((x, i) => (i ? turnedAbout(x) : x)));

/** What the mouth got used to is thought of three times as often, and liked the better. */
const taught = (rules, life) => { const said = new Set(life.map((x) => x.by).filter((by) => !(by in EMPTIES))), more = rules.filter((r) => said.has(r.name)).map((r) => ({ ...r, weight: (r.weight ?? 1) + 1.5 })); return [...rules.filter((r) => !said.has(r.name)), ...more, ...more, ...more]; };
/**
 * What a song has learnt to do with a word it can do with anything: of the programs a life
 * wrote, those pieces that no rule had given it, each with a hole where its word was.
 */
function lessons(life, known, moves) {
  const pieces = (t) => (Array.isArray(t) ? [t, ...t.slice(1, 1 + SPEECH[t[0]].terms).flatMap(pieces)] : []), hollow = (t) => (Array.isArray(t) ? t.map((x, i) => (i ? hollow(x) : x)) : typeof t === "string" && WORDS.has(t) ? "?x" : t);
  const all = new Map(life.slice(1).flatMap(({ term }) => pieces(term)).filter((t) => size(t) >= 3 && size(t) <= 10).map(hollow).map((to) => [spelled(to), to]));
  // (What some rule would have written anyway, whatever its numbers, is no lesson.)
  const shape = (to) => names(to).join(), given = new Set(known.filter((r) => r.to).map((r) => shape(r.to)));
  return [...all].filter(([, to]) => names(to).length > 1 && !given.has(shape(to)) && names(to).every((m) => moves.has(m))).slice(-5).map(([text, to]) => ({ name: `its own: ${text}`, from: "?x", to, weight: 2.4 })).filter((r) => !known.some((k) => k.name === r.name));
}
const WORDS = new Set(["say", "unsaid", "beat"]), names = (t) => (Array.isArray(t) ? [t[0], ...t.slice(1).flatMap(names)] : []);
/** Moves that feet can make as well as mouths. */
const BOTH = new Set(["then", "swap", "late", "again", "sticks", "twice", "breathes", "ends", "trade", "threes", "thin"]);
/** Those rules that were used the most, the first first. */
const used = (rules, habits) => rules.filter((r, i) => habits.get(r.name) && rules.findIndex((x) => x.name === r.name) === i && !/^forgets/.test(r.name) && !(r.name in EMPTIES)).sort((a, b) => habits.get(b.name) - habits.get(a.name));
/** Rules for the second half: what it did the most it does no more by itself, but in one breath with what it did next most. */
function changed(rules, habits) {
  const [first, second] = used(rules, habits), born = second && { ...joined(first, second), weight: 2.2 };
  return [...rules.filter((r) => r !== first), ...(born ? [born, born] : [])];
}

/**
 * All that becomes of a song's material. `text` is its word, `beat` its feet, `tune` its tune
 * (eight bars), `way` the chords. `drops` and `turns` are how many scenes the mouth has in
 * each half: it goes one generation further in each. Gives the generations of all voices
 * (`talk`, `feet`, `tunes`, `low`), where the second half begins (`turn`) and it comes `home`, and
 * what rules it went by that nobody gave it (`born`).
 */
export function lived(rand, { text, beat, tune, way, flat, drops, turns, tunes }) {
  const habits = new Map(), learnt = [[], []], say = notes(text).means("snarls").with({ m: 0 }).loop(SENTENCE), env = { say, unsaid: SPEECH.back.make({}, SPEECH.mouth.make({}, say)), tune };
  // One of them says it and the other answers, sooner or later; some ask at the end, and some know.
  // (A child says its parent's first sentence, not only his word.)
  const first = ownSeed(rand, ["first sentence"], () => {
    const pair = rand.pick(["trade", "say", ["mouth", "say"], rand.pick(4, 8)], ["ends", "say", ["mouth", "say"], rand.pick(4, 8)], ["trade", ["breathes", "say"], ["mouth", "say"], 4], ["ends", ["trade", "say", ["drawl", "say"], 8], ["mouth", "say"], 8]);
    return rand.pick(pair, ["ends", pair, ["mouth", ["ask", "say", rand.pick(5, 7)]], rand.pick(8, 16)], ["ends", pair, ["tell", "say", rand.pick(-12, -7)], 16]);
  });
  const song = grown(rand.fork("tune"), "tune", { env: { tune }, way, rules: ownRules(rand, "tune", () => RULES), many: tunes, near: [0.08, 0.5], reach: 0.6, tries: 16, habits });
  const talks = ownRules(rand, "talk", () => TALK), walks = ownRules(rand, "feet", () => TREAD), later = ownRules(rand, "talk, once it has turned about", () => LATER);
  const mouth = { moves: SPEECH, near: [0.04, 0.5], apart: misheard, tries: 14, falls: 1, habits }, foot = { moves: SPEECH, near: [0.05, 0.45], good: nods, apart: stumbled, tries: 9, reach: 0.6, falls: 1, habits };
  const early = grown(rand.fork("talk"), first, { ...mouth, env, good: telling, rules: talks, leads: 0, learnt: learnt[0], many: drops + 1, reach: 0.55, most: 16 });
  const feet = grown(rand.fork("feet"), "beat", { ...foot, env: { beat, word: early[0].line }, rules: taught(walks, early), learnt: learnt[1], many: drops + 1, most: 14 });
  // It turns about: the program is rewritten, and so are the rules it is rewritten by.
  // (Out of the other mouth, unless by now that is where it was at first: whichever is further from there.)
  const turned = turnedAbout(early.at(-1).term), other = { ...env, unsaid: SPEECH.back.make({}, say) }, [after] = [env, other].sort((a, b) => { const [x, y] = [a, b].map((e) => misheard(made(turned, { env: e, moves: SPEECH }), early[0].line)); return y - x; });
  // (What the mouth has made its own the feet may do too.)
  const by = (voice, rules) => rules.map((r) => ({ ...r, voice })), own = by("talk", lessons(early, talks, new Set(Object.keys(SPEECH)))), steps = by("feet", [...lessons(feet, walks, BOTH), ...lessons(early, walks, BOTH)]);
  const thrice = (rules) => [...rules, ...rules, ...rules];
  const late = grown(rand.fork("turned"), turned, { ...mouth, env: after, good: eloquent, rules: [...changed(talks, habits), ...later, ...thrice(own), ...learnt[0]], learnt: learnt[0], many: turns + 1, reach: 0.6, most: 32, tries: 18 });
  const treads = grown(rand.fork("steps"), feet.at(-1).term, { ...foot, good: dances, env: { beat, word: late[0].line }, rules: [...taught(changed(walks, habits), late).filter((r) => !(r.name in EMPTIES)), ...thrice(steps)], learnt: learnt[1], many: turns + 1, most: 26, tries: 12 });
  // And home: the sentence it has learnt to make, and in it the word it began with, the right way round and with nothing left out.
  // (Where that has put all of it into one mouth, the other has every second bar.)
  const whole = (t) => (t === "unsaid" ? "say" : !Array.isArray(t) ? t : t[0] === "thin" ? whole(t[1]) : t.map((x, i) => (i ? whole(x) : x)));
  const found = whole(late.at(-1).term), alone = new Set(made(found, { env: after, moves: SPEECH }).events.map((e) => e.m % 2)).size < 2;
  const back = alone ? ["trade", found, ["mouth", found], 4] : found, homeward = made(back, { env: after, moves: SPEECH });
  const home = { term: back, line: homeward, by: "comes home with it", step: misheard(late.at(-1).line, homeward), far: misheard(early[0].line, homeward) };
  // (Neither the turn nor the way home is a step like the others: how far they go is told all the same.)
  const begun = (life, last, apart) => [{ ...life[0], by: "is turned about", step: apart(last.line, life[0].line) }, ...life.slice(1)];
  const talk = [...early, ...begun(late, early.at(-1), misheard), home], trodden = [...feet, ...begun(treads, feet.at(-1), stumbled)], sub = { say: notes(flat ? "1:2" : "^1:2").with({ m: 0 }).loop(SENTENCE), tune };
  const low = talk.map(({ line }, k) => beneath(made(talk[Math.max(0, k - 1)].term, { env: { ...sub, unsaid: sub.say }, moves: SPEECH }), line, flat));
  const known = new Set([...talks, ...walks, ...later].map((r) => r.name)), last = trodden.at(-1);
  return { talk, feet: [...trodden, { ...last, by: null, step: 0 }], low, tunes: song, turn: early.length, home: talk.length - 1, born: [...new Set([...early.slice(1), ...late.slice(1), ...feet.slice(1), ...treads.slice(1)].map((x) => x.by).filter((by) => by && !known.has(by)))] };
}

// ---- What a scene does with it ----

const lasts = (events) => events.reduce((n, e) => n + Number(e.dur), 0);
/** A quarrel: both have their say. Where one of them hardly has, they change places every second bar. */
export function argued(line) {
  const share = lasts(line.events.filter((e) => e.m === 1)) / lasts(line.events);
  return share > 0.3 && share < 0.7 ? line : SPEECH.trade.make({}, line, SPEECH.mouth.make({}, line), 4);
}
/** How much of what one line says another says too, at the same moment and with the same mouth. */
export const shared = (a, b) => { const [x, y] = [a, b].map(({ events }) => events.map((e) => `${e.m} ${e.degree} ${e.at}`)); return x.filter((e) => y.includes(e)).length / Math.max(x.length, y.length, 1); };
/** Chords of four notes without their root, which is for the sub: three thirds are left, and nothing in them rubs. (Of a ninth it is the third that goes, a semitone from the ninth.) */
export const rootless = (way) => way.map((e) => { const [root, ...left] = e.chord; return left.length < 3 ? e : { ...e, chord: left[2] - root === 8 ? [4, 6, 8].map((up) => root + up) : left }; });
/** A line so much too late, and what of it would still be there when a bar begins is not. */
export const behind = (line, by) => join(join(rest(by), line.take(line.len.minus(by))).bars().map((bar) => bar.filter((e) => e.at >= by)));
/** A scene in which everybody falls silent for so many of every eight beats. */
export const torn = (scene, beats) => ({ ...scene, ...Object.fromEntries(Object.entries(scene).filter(([who, x]) => x?.events && who !== "over" && who !== "air").map(([who, x]) => [who, join(x.bars(8).map((b) => b.take(8 - beats).lasting(8)))])) });
/** A tune so high that nothing of it is under home: down there a growl is a puff, and a line with one note of it elsewhere is another. */
const overHome = (tune) => { const lowest = Math.min(...tune.events.map((e) => e.degree)); return tune.up(7 * Math.max(0, Math.ceil((1 - lowest) / 7))); };
/** A tune as growls say it, a syllable a note: one asks two bars of it and goes up at the end, the other answers two and comes down. */
export const saying = (tune) => join(overHome(tune).bars(8).map((part, i) => part.means(i % 2 ? "tells" : "asks").map(({ at, dur, src, degree, means }, j, all) => {
  const e = { at, dur, src, degree, means, vel: 0.85, m: i % 2 };
  return j === all.length - 1 ? slowly(e, i % 2 ? "fall" : "rise") : dur < 1 / 2 ? { ...e, tone: "bite" } : dur < 1 ? slowly(e, "fall") : { ...e, wob: 2 };
})));
/** A tune for a sub, which slides from each note to the one that touches it. */
export const sunk = (tune) => overHome(tune).map(({ at, dur, src, degree }, i, all) => ({ at, dur, src, degree, vel: 0.9, ...(all[i + 1]?.at.is(at.plus(dur)) && { slide: true }) }));
