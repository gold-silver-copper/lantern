// What deep dubstep thinks with. Nobody in it counts to four. A song is one length of time, and
// whoever plays is laid into it from some bar to some other, round and round in a line of his own
// length: five bars of a sub, seven of a tune, three of a hand on a drum meet otherwise every time.
// ("All the elements circle. You hear something and you know at another point in the tune it's going
// to circle back around": Burial to Blackdown, 2006.) Only when all of it lies there is it cut into scenes.
//
// Over it stands one mouth that has a sentence of a few words, each of them many bars long. It is
// written `1:17opens*1 5:6shivers*2 -:3`: a degree, its bars, what the mouth does all that while, and
// how often a beat it turns. From drop to drop that sentence is rewritten by rules.

import { RULES, grown, rulebook, singable } from "./grow.js";
import { Phrase, join, notes, rest } from "./phrase.js";
import { growing, ownRules } from "./rules.js";
import { mod, q } from "./time.js";

/** The beats of a bar. */
export const BAR = 4;

// ---- What a mouth does through one word ----

/**
 * Its gestures from the first moment to the last, evenly spread. `open` and `grit`: how far it opens and how hard it is torn (-1 to 1);
 * `rate`: how many times as fast as is written it turns; `into`: how much of its other kind it has become (0 to 1); `glide`: semitones off its note.
 */
export const WAYS = {
  // Shut for longer than one likes, and then all of it.
  opens: { open: [-1, -0.95, -0.85, -0.6, -0.2, 0.4, 1], grit: [-0.8, -0.8, -0.6, -0.3, 0, 0.5], into: [0, 0, 0, 0.3, 1] },
  shuts: { open: [1, 0.5, 0, -0.5, -0.8, -0.95], grit: [0.4, 0, -0.5, -0.8], into: [1, 0.4, 0, 0] },
  breathes: { open: [-1, -0.3, 0.8, 0.3, -0.9, -0.2, 1, -0.6], grit: [-0.6, 0.1, -0.3, 0.3], into: [0, 0.4, 0, 0.7, 0] },
  // From next to nothing to a flutter.
  shivers: { rate: [1 / 4, 1 / 4, 1 / 2, 1, 2, 4], open: [-0.6, 0, 0.5], into: [0, 0.5] },
  // And back: it runs down like something heavy.
  sinks: { rate: [4, 3, 3 / 2, 1, 1 / 2, 1 / 4], open: [0.8, 0.3, -0.2, -0.7], grit: [0.4, 0, -0.5], into: [0.8, 0] },
  waits: { open: [-1, -1, -0.95, -0.9, -0.95, -0.7], grit: [-1, -0.8], rate: [1 / 2, 1 / 2, 1] },
  tears: { grit: [-0.5, 0, 0.7, 1], open: [-0.4, 0.3, 0.8], into: [0.2, 1] },
  // Five times open and shut, whatever the bars do.
  circles: { open: [-0.8, 0.6, -0.7, 0.7, -0.5, 0.9, -0.6, 1, -0.3, 0.8, -0.9], rate: [1, 3 / 2, 1, 2, 1], into: [0, 1, 0, 1] },
  // Its note itself gives way, and comes home.
  leans: { glide: [0, 0, -2, 0, 0, -5, 0], open: [-0.5, 0.2, -0.3, 0.6], rate: [1, 1 / 2, 1] },
};
const NAMES = Object.keys(WAYS), TURNS = [1 / 4, 1 / 2, 3 / 4, 1, 3 / 2, 2, 3];
/** The bars a word of a sentence may have, and how often a beat a mouth can turn at all. */
const [SHORT, LONG] = [2, 32], RATE = [1 / 16, 12];

const WORD = /^(-|\d+):(\d+)(?:([a-z]+)(?:\*(\d+(?:\/\d+)?))?(?:@([a-z]+))?)?$/;
/** A sentence out of its text: a line of long notes, each with the way it `goes`. */
export function sentence(text) {
  let at = q(0);
  const events = [];
  for (const word of text.trim().split(/\s+/)) {
    const m = WORD.exec(word);
    if (!m || (m[1] !== "-" && !WAYS[m[3]])) throw new SyntaxError(`a mouth cannot read "${word}" in "${text}"`);
    const dur = q(BAR * Number(m[2]));
    if (m[1] !== "-") events.push({ at, dur, degree: Number(m[1]), vel: 0.8, goes: m[3], wob: Number(q(m[4] ?? 1)), ...(m[5] && { tone: m[5] }) });
    at = at.plus(dur);
  }
  return new Phrase(events, at);
}
/** A sentence as it is played: as notation, with the gestures of each word drawn over all of it. Where word follows word it is one breath. */
export function spoken(line) {
  let text = "", at = q(0);
  line.events.forEach((e, i) => {
    if (e.at > at) text += `-:${e.at.minus(at)} `;
    at = e.at.plus(e.dur);
    text += `${e.degree}:${e.dur}*${q(e.wob)}${e.tone ? `@${e.tone}` : ""}${line.events[i + 1]?.at.is(at) ? "~" : ""} `;
  });
  const said = notes(text + (at < line.len ? `-:${line.len.minus(at)}` : ""));
  return said.map((e, i) => {
    // (Its rate first: that goes by octaves, and the rest without a corner.)
    const drawn = Object.entries(WAYS[line.events[i].goes]).sort(([x], [y]) => (y === "rate") - (x === "rate")).map(([name, points]) => [name, name === "rate" ? points.map((x) => Math.min(RATE[1], Math.max(RATE[0], x * e.wob))) : points]);
    return { ...e, how: Object.fromEntries(drawn.map(([name, points]) => [name, { points, from: 0, to: 1, ...(name !== "rate" && { smooth: true }) }])) };
  });
}

// ---- How a sentence is rewritten ----

const bars = (e) => Math.round(e.dur / BAR);
/** Words one after another again, with their rests, and as many bars as there were. */
function told(all, len) {
  let at = q(0);
  const events = [];
  for (const { long, word } of all) { const dur = q(BAR * long); if (word) events.push({ ...word, at, dur }); at = at.plus(dur); }
  return new Phrase(events, at).loop(len);
}
/** The words of a sentence and the rests between them, each with its bars. */
function parts(line) {
  const out = [];
  let at = 0;
  for (const e of line.events) {
    if (e.at > at) out.push({ long: Math.round((e.at - at) / BAR) });
    out.push({ long: bars(e), word: e });
    at = Number(e.at.plus(e.dur));
  }
  if (line.len > at) out.push({ long: Math.round((line.len - at) / BAR) });
  return out;
}
/** Something done to one word, whichever `i` comes to. */
const one = (f) => ({ terms: 1, make: (_, x, i, ...more) => {
  const all = parts(x), words = all.flatMap(({ word }, k) => (word ? [k] : [])), k = words[mod(i, words.length)];
  return words.length ? told(f(all, k, ...more), x.len) : x;
} });
const but = (all, k, more) => all.map((x, i) => (i === k ? { ...x, word: { ...x.word, ...more } } : x));
/** So many steps faster or slower. */
const turned = (wob, by) => TURNS[Math.max(0, Math.min(TURNS.length - 1, TURNS.indexOf(TURNS.reduce((a, b) => (Math.abs(b - wob) < Math.abs(a - wob) ? b : a))) + by))];

export const MOVES = {
  // It stays, and whoever comes next has to wait; one that is gone before its time makes room.
  lingers: one((all, k, n) => {
    const next = k + 1 < all.length ? k + 1 : k - 1, by = all[next] ? Math.max(SHORT - all[k].long, Math.min(n, all[next].long - SHORT, LONG - all[k].long)) : 0;
    return all.map((x, i) => (i === k ? { ...x, long: x.long + by } : i === next ? { ...x, long: x.long - by } : x));
  }),
  goes: one((all, k, n) => but(all, k, { goes: NAMES[mod(NAMES.indexOf(all[k].word.goes) + n, NAMES.length)] })),
  turns: one((all, k, by) => but(all, k, { wob: turned(all[k].word.wob, by) })),
  // Home, or the fifth over it.
  moves: one((all, k) => but(all, k, { degree: all[k].word.degree === 1 ? 5 : 1 })),
  // One word in two, never in the middle.
  parts: one((all, k, n) => {
    const { long, word } = all[k], first = Math.max(SHORT, Math.min(long - SHORT, Math.round(long / 2) + n));
    return long < 2 * SHORT + 1 ? all : all.toSpliced(k, 1, { long: first, word }, { long: long - first, word: { ...word, goes: NAMES[mod(NAMES.indexOf(word.goes) + 3, NAMES.length)] } });
  }),
  // Two words in one breath.
  joins: one((all, k) => (all[k + 1]?.word && all[k].long + all[k + 1].long <= LONG ? all.toSpliced(k, 2, { long: all[k].long + all[k + 1].long, word: all[k].word }) : all)),
  hushes: one((all, k, n) => (all[k].long - n < SHORT ? all : all.toSpliced(k, 1, { long: all[k].long - n, word: all[k].word }, { long: n }))),
  // The last word first.
  backs: { terms: 1, make: (_, x) => told(parts(x).reverse(), x.len) },
};
const ANY = ["one of", 0, 1, 2, 3];
/** What a mouth may do with what it has said. */
export const SAYS = [
  { name: "a word lingers", from: "?x", to: ["lingers", "?x", ANY, ["one of", 1, 2, 3, 5]], weight: 1.4 },
  { name: "a word is cut short", from: "?x", to: ["lingers", "?x", ANY, ["one of", -1, -2, -3]] },
  { name: "it goes another way", from: "?x", to: ["goes", "?x", ANY, ["one of", 1, 2, 3, 4, 5]], weight: 1.3 },
  { name: "it turns more slowly", from: "?x", to: ["turns", "?x", ANY, ["one of", -1, -2]] },
  { name: "it turns faster", from: "?x", to: ["turns", "?x", ANY, ["one of", 1, 2]] },
  { name: "it goes to the fifth, or home", from: "?x", to: ["moves", "?x", ANY], weight: 0.7 },
  { name: "a word falls in two", from: "?x", to: ["parts", "?x", ANY, ["one of", -3, -1, 1, 2]] },
  { name: "two words are one breath", from: "?x", to: ["joins", "?x", ANY], weight: 1.2 },
  { name: "it stops to listen", from: "?x", to: ["hushes", "?x", ANY, ["one of", 1, 2]], weight: 0.8 },
  { name: "the last word first", from: "?x", to: ["backs", "?x"], weight: 0.8 },
];

/** How far apart two sentences are, 0 to 1, bar by bar: which note, which way, how fast. */
export function apart(x, y) {
  const at = (line, b) => line.events.find((e) => e.at <= BAR * b && e.at.plus(e.dur) > BAR * b), many = Math.round(Math.max(x.len, y.len) / BAR);
  let sum = 0;
  for (let b = 0; b < many; b++) {
    const [p, r] = [at(x, b), at(y, b)];
    if (!p !== !r) sum += 1;
    else if (p) sum += (p.degree === r.degree ? 0 : 0.3) + (p.goes === r.goes ? 0 : 0.4) + (p.wob === r.wob ? 0 : 0.15) + (p.at.is(r.at) ? 0 : 0.15);
  }
  return sum / many;
}
/** How good a sentence is: one word of it is longer than anybody expects, no two are alike, and hardly any is as long as people count. */
export function patient(x) {
  const all = x.events.map(bars), long = Math.max(0, ...all), said = all.reduce((a, b) => a + b, 0) / (x.len / BAR);
  if (all.length < 2) return -4;
  return 0.12 * Math.min(20, long) - 0.5 * Math.max(0, 16 - long) - 0.4 * all.filter((n) => n % 4 === 0).length - 0.5 * Math.max(0, all.length - 5) - 0.8 * all.filter((n) => n < 4).length
    + 0.25 * new Set(all).size + 0.3 * new Set(x.events.map((e) => e.goes)).size - 4 * Math.max(0, 0.75 - said);
}

/** What becomes of a song's two lines: its mouth's sentence, from drop to drop, and its tune, each time it comes back. */
export function lives(rand, { says, tune, way, drops, times }) {
  const grows = growing(rand), habits = new Map(), book = (who, rules) => ownRules(rand, who, () => rulebook(rand.fork(`${who}'s rules`), rules, { lost: 2, bent: 2, born: 1 }));
  const mouth = grown(grows.fork("mouth"), "says", { env: { says: sentence(says) }, moves: MOVES, rules: book("mouth", SAYS), many: drops, near: [0.08, 0.6], reach: 0.6, good: patient, apart, falls: 1.5, habits });
  const tunes = grown(grows.fork("tune"), "tune", { env: { tune }, way, rules: book("tune", RULES), many: times, near: [0.06, 0.4], reach: 0.5, good: singable, falls: 0.6 });
  return { mouth, tunes };
}

// ---- One length of time ----

/** Who plays when, in a song of so many bars. */
export class Ground {
  constructor(long) { this.long = long; this.who = new Map(); }
  line(who) { return this.who.get(who) ?? rest(BAR * this.long); }
  /** Lays a line, round and round, from one bar to another; what he had there is gone. */
  lay(who, line, from, to = this.long) {
    [from, to] = [Math.max(0, from), Math.min(this.long, to)];
    if (to > from) { const was = this.line(who); this.who.set(who, join(was.slice(0, BAR * from), line.loop(BAR * (to - from)), was.slice(BAR * to))); }
    return this;
  }
  /** He holds his breath from one beat to another. */
  hush(who, from, to) { const was = this.line(who); this.who.set(who, join(was.slice(0, from), rest(to - from), was.slice(to))); return this; }
  /** Whether he is heard at all from one bar to another. */
  has(who, from, to) { return this.line(who).events.some((e) => e.at < BAR * to && e.at.plus(e.dur) > BAR * from); }
}
