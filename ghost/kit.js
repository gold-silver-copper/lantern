// What a program finds when it is run, and the running of it. A program is JavaScript and nothing else: notes are arrays, strokes
// are functions of the step and the bar, curves are functions of t, motifs are functions with inputs.
//
//   const ask = (end = 8) => [[5, 3/2], [6, 1/2], [end, 2]]
//   const hook = bell("dark")
//     .play(ask(3), ask(8))
//     .filter(t => 0.5 + t / 2)

import * as MAKERS from "../players/index.js";
import { q } from "../music/time.js";
import { Phrase, join, phrase, rest as silent, stack, tape } from "../music/phrase.js";
import { marked } from "./tokens.js";

// ---- Where things came from ----
// A mark says nothing of what is computed: it is remembered beside the value it is of.

/** Of an array: the site it was written at (`site`), what was being called meanwhile (`within`), and the note it was made of (`of`). */
const MARKS = new WeakMap();
/** Of a function: its site, and what was being called when it was made. */
const SITES = new WeakMap();
/** What is being called just now, the last first: `{ call | fn, inputs, first, up }`. */
let within = null;
const inside = (more, f) => { const node = { ...more, up: within }, was = within; within = node; try { return f(node); } finally { within = was; } };
const under = (mark, node) => { for (let x = mark?.within; x; x = x.up) if (x === node) return true; return false; };
/** Whether an array is one note, and no line of them and no list of numbers. */
export const isNote = (x) => Array.isArray(x) && x.length >= 2 && typeof x[1] === "number" && (x[0] === null || typeof x[0] === "number" || Array.isArray(x[0]) && x[0].every((y) => typeof y === "number") || x[0]?.degree !== undefined) && !x.slice(2).some((y) => typeof y === "number");
/** What a call has given: that it was asked for here is remembered of each note in it. */
function given(x, node) {
  if (!Array.isArray(x)) return x;
  const one = (note) => { if (!note || typeof note !== "object" || under(MARKS.get(note), node)) return note; const more = Array.isArray(note) ? [...note] : { ...note }; MARKS.set(more, { ...MARKS.get(note), within: node, was: MARKS.get(note)?.within }); return more; };
  if (isNote(x)) return one(x);
  const all = x.map(one);
  MARKS.set(all, { ...MARKS.get(x), within: under(MARKS.get(x), node) ? MARKS.get(x).within : node });
  return all;
}
const HOOKS = {
  $a: (site, x) => { MARKS.set(x, { site, within, of: within?.first }); return x; },
  $c: (site, f) => inside({ call: site }, (node) => given(f(), node)),
  $f: (site, f) => { const g = (...all) => inside({ fn: site, first: MARKS.get(all[0]) }, () => f(...all)); SITES.set(g, { site, within }); return g; },
  $v: (inputs, f) => { if (within) within.inputs = inputs; return f?.(); },
};
/** Where a function that calls itself has got to: what it was called with at each depth, the outermost first, or nothing. (Of several the deepest.) */
function dived(mark) {
  const all = new Map();
  for (let m = mark; m; m = m.of) for (const from of [m.within, m.was]) for (let x = from; x; x = x.up) if (x.inputs) { const own = all.get(x.fn) ?? all.set(x.fn, new Set()).get(x.fn); own.add(x); }
  const deepest = [...all.values()].reduce((a, b) => (b.size > a.size ? b : a), new Set());
  return deepest.size > 1 ? [...deepest].reverse() : null;
}
/** A mark as places: what is written (`at`), who asked (`by`), and what each input is (`has`: site, which, value; the first of a function that calls itself is a list, a value for each depth). */
export function placed(mark) {
  const at = [], by = [], has = [];
  const look = (m) => {
    if (!m) return;
    if (m.of) look(m.of);
    if (m.site !== undefined) at.push(m.part === undefined ? m.site : [m.site, m.part]);
    for (const from of [m.within, m.was]) for (let x = from; x; x = x.up) {
      if (x.call !== undefined) { if (!by.includes(x.call)) by.push(x.call); }
      else x.inputs?.forEach((v, i) => { if (["number", "string"].includes(typeof v) && !has.some(([f, k]) => f === x.fn && k === i)) has.push([x.fn, i, v]); });
    }
  };
  look(mark);
  const deep = dived(mark);
  // (And what it has gone through on its way there, one thing at each depth.)
  if (deep) for (let x = deep.at(-1); x; x = x.up) if (x.first?.site !== undefined && !at.includes(x.first.site)) at.push(x.first.site);
  if (deep) has.forEach((x) => { if (x[0] === deep[0].fn && x[1] === 0) x[2] = deep.map((d) => d.inputs[0]); });
  return { at, by, has };
}

// ---- Notes ----

/** What is said of a note behind its beats: `[1, 5/2, hard]`, `[8, 1, slide, bend(-12)]`, or of its degree: `[hard(1), 5/2]`. */
const how = (is) => Object.assign((degree) => said(degree, is), { is }), told = (make) => (a, b) => (b === undefined ? { ...make(a) } : said(a, make(b)));
/** A degree with something said of it; reckoned with, it is the degree. (And more may be said of that: `hard(slide(1))`.) */
const said = (degree, is) => ({ ...(degree?.degree !== undefined && degree), degree: degree?.degree ?? degree, ...is, valueOf() { return this.degree; } });
const HOW = {
  hard: how({ hard: true, vel: 1 }), slide: how({ slide: true }), mute: how({ mute: true }), sharp: how({ semis: 1 }), flat: how({ semis: -1 }),
  bend: told((semitones) => ({ bend: semitones })), shake: told((times) => ({ wob: times })), soft: told((much) => ({ vel: much })), say: told((word) => ({ tone: word })), pick: told((times) => ({ tone: "tremolo", wob: times })),
};
/** Every sound that is made of a program, by its number: the mark it has. */
let sounds = [];
const lit = (mark) => { if (!mark) return undefined; const n = sounds.push(mark) - 1; return { by: "mark", text: "", from: n, to: n }; };
const fail = (why) => { throw new TypeError(why); };
const shown = (x) => { try { const t = JSON.stringify(x); return t && t.length > 40 ? `${t.slice(0, 40)}…` : t; } catch { return String(x); } };
/** Chords that are only named, by their root: they may lie wherever is nearest to the one before. Any other sounds as it is written. */
const NEAR = new WeakSet(), near = (degrees) => { NEAR.add(degrees); return degrees; };
/** A line of notes as the engine has it, each with its mark. */
function line(notes) {
  const events = [];
  let at = q(0);
  for (const note of notes) {
    if (!isNote(note)) fail(`a note is [degree, beats], and this is ${shown(note)}`);
    const [first, beats, ...more] = note, { valueOf: _, degree = first, ...own } = first !== null && typeof first === "object" && !Array.isArray(first) ? first : {}, dur = q(beats);
    if (!(beats >= 0)) fail(`a note cannot last ${beats} beats`);
    if (degree !== null && !(Array.isArray(degree) ? degree.length && degree.every(Number.isFinite) : Number.isFinite(degree))) fail(`${shown(degree)} is no degree of a key`);
    if (degree !== null) events.push({ at, dur, ...(Array.isArray(degree) ? { chord: degree, vel: 0.7, ...(!NEAR.has(degree) && { spelt: true }) } : { degree, vel: 0.75 }), ...own, ...Object.assign({}, ...more.map((x) => x?.is ?? x)), src: lit(MARKS.get(note)) });
    at = at.plus(dur);
  }
  return phrase(events, at);
}
/** What `.play` was given, one after another: lines, single notes, and functions that give each bar its own. */
const ROUND = 16;
let meter = 4;
function played(all) {
  return join(...all.map((x) => {
    if (typeof x === "function") { const out = []; for (let at = 0; at < meter * ROUND;) { const bar = line([x(Math.round(at / meter))].flatMap((y) => (isNote(y) ? [y] : y))); if (!(bar.len > 0)) fail("a function that plays gives notes that last"); out.push(bar); at += Number(bar.len); } return join(...out).take(meter * ROUND); }
    if (!Array.isArray(x)) fail(`.play is given ${shown(x)}: it wants notes, [[1, 2], [5, 2]]`);
    return line(isNote(x) ? [x] : x);
  }));
}

// ---- Strokes ----

const ROLL = Symbol("roll");
const LOUD = 0.72;
/** One step of a sixteenth, by what was said of it: nothing, a stroke, how hard, or a roll. */
function struck(what, x, at, mark) {
  if (!x) return [];
  if (x[ROLL]) { const { times, vel } = x, each = q(1 / 4).over(times); return Array.from({ length: times }, (_, k) => ({ at: q(at).plus(each.times(k)), dur: each, hit: what, vel: vel * (0.62 + (0.38 * (k + 1)) / times), src: lit(mark) })); }
  const vel = x === true ? LOUD : Number(x);
  if (!(vel > 0 && vel <= 1)) fail(`.${what}: a stroke is true, false, or how hard it is from 0 to 1, and not ${shown(x)}`);
  return [{ at: q(at), dur: q(1 / 4), hit: what, vel, src: lit(mark) }];
}
/** The strokes of one drum in so many bars from bar `from` on. */
function strokes(what, how, from, bars, meter) {
  const events = [], steps = 4 * meter;
  for (const x of how) {
    if (typeof x === "function") {
      const mark = { ...SITES.get(x), step: 4 };
      for (let i = 0; i < steps * bars; i++) events.push(...struck(what, x(i % steps, from + Math.floor(i / steps)), i / 4, mark));
    } else if (Array.isArray(x) && x.length && x.every(isNote)) {
      // (A line of notes: each is a stroke where it begins, on the sixteenths or off them, and harder or softer if that is said of it.)
      const own = line(x), end = meter * bars, start = from * meter;
      if (!(own.len > 0)) fail(`.${what} is given a line that does not last`);
      for (const e of own.events) for (let at = e.at.plus(own.len.times(Math.ceil((start - e.at) / own.len))).minus(start); at < end; at = at.plus(own.len)) events.push({ at, dur: e.dur < 1 / 4 ? e.dur : q(1 / 4), hit: what, vel: "vel" in e && e.vel !== 0.75 ? e.vel : LOUD, src: e.src });
    } else {
      const list = typeof x === "number" ? [x] : x;
      if (!Array.isArray(list) || !list.every((y) => Number.isInteger(y) && y >= 0)) fail(`.${what} wants a function of the step, step => step % 4 === 0, or a list of steps`);
      const long = 2 ** Math.ceil(Math.log2(Math.max(1, Math.ceil((Math.max(0, ...list) + 1) / steps)))), mark = MARKS.get(list);
      for (let bar = 0; bar < bars; bar++) list.forEach((step, k) => { if (Math.floor(step / steps) === (from + bar) % long) events.push(...struck(what, true, meter * bar + (step % steps) / 4, mark ? { ...mark, part: k } : undefined)); });
    }
  }
  return phrase(events.sort((a, b) => a.at - b.at), meter * bars);
}

// ---- Tapes ----

/** A piece of a tape: from which eighth on, and what is done to it. */
const PIECE = Symbol("piece");
/** What a tape's list has at `k`: the list's own mark, or that of the call that gave the piece. */
const ofList = (list, y, k) => { const mark = MARKS.get(list), own = y && typeof y === "object" ? MARKS.get(y) : null; return own ? { ...own, ...(mark?.site !== undefined && { site: mark.site, part: k }) } : mark?.site !== undefined ? { ...mark, part: k } : mark; };
const slice = (from, { times = 1, back = false, up = 0, climb = 0, long = 1, loud = 1, slow = 1 } = {}) => ({ [PIECE]: true, from, times, back, up, climb, long, loud, slow });
function piece(reel, x, mark) {
  const s = typeof x === "number" ? slice(x) : x;
  if (x === null) return silent(1 / 2);
  if (!s?.[PIECE] || !Number.isFinite(s.from)) fail(`a tape is played by its eighths, 0 to 15, or by slice(3, { times: 4 }), and not by ${shown(x)}`);
  const len = q(s.long).over(2), at = q(s.from).over(2), loop = reel.loop(Math.max(32, Math.ceil(Number(at) + Number(len))));
  let cut = loop.slice(at, at.plus(len.over(s.slow)));
  if (s.slow !== 1) cut = cut.slow(s.slow, 0.05).map((e) => ({ ...e, dur: e.dur.times(s.slow) })).lasting(len);
  if (s.back) cut = cut.reverse();
  if (s.up) cut = cut.pitch(s.up);
  const one = cut.take(len.over(s.times));
  // (A roll is played: it grows.)
  return join(...Array.from({ length: s.times }, (_, i) => one.pitch((s.climb * i) / s.times).loud(s.loud * (s.times > 3 ? 0.6 + (0.4 * (i + 1)) / s.times : 1)))).map((e) => ({ ...e, src: lit(mark) }));
}
function cutUp(reel, all) {
  return join(...all.map((x) => {
    if (typeof x === "function") { const mark = { ...SITES.get(x), step: 2 }, many = 2 * meter; return join(...Array.from({ length: many * ROUND }, (_, i) => piece(reel, x(i % many, Math.floor(i / many)), mark))); }
    const list = Array.isArray(x) ? x : [x];
    return join(...list.map((y, k) => piece(reel, y, ofList(list, y, k))));
  }));
}

// ---- Players ----

const DRUMS = "kick snare ghost rim hat open foot ride bell crash china tom floor clap snap perc cow bass roll timpani cymbal suspended swell tambourine triangle tamtam frame davul darbuka conga claps shaker rise fall boom".split(" ");
/** What is drawn over a line, once round; and what is turned at the desk, for as long as it stands there. */
export const DRAWN = ["open", "grit", "turn", "rate", "glide", "into", "bright", "force", "rock", "air", "rings"], KNOBS = ["filter", "level", "pan", "room", "echo"];

/** Somebody who plays. All that he is asked for changes him, and gives him back. */
export class Voice {
  constructor(who, args, reel = null) { Object.assign(this, { who, args, reel, meter, notes: null, told: [], drums: [], drawn: [], knobs: new Map(), said: {}, stopped: false }); }
  /** Lines one after another, round and round: arrays of notes, or `bar => notes`. Of a tape: its eighths. */
  play(...all) { this.told = all; this.notes = this.reel ? cutUp(this.reel, all) : played(all); return this; }
  /** These lines at once with those that are there. */
  and(...all) { const more = this.reel ? cutUp(this.reel, all) : played(all); this.notes = this.notes ? stack(this.notes, more.loop(this.notes.len)) : more; return this; }
  /** Every note picked so many times a beat for as long as it lasts. */
  pick(times = 4) { Object.assign(this.said, { tone: "tremolo", wob: times, means: "storms" }); return this; }
  /** How it is meant: "sings", "aches", "speaks", "breathes", "rages", "shines". */
  means(word) { this.said.means = word; return this; }
  /** Silent from here on. */
  stop() { this.stopped = true; return this; }
  /** Two bars of these drums on tape, to be cut: `at` how fast they were played. */
  record(at = null, how = {}) {
    if (this.who !== "drums") fail("only drums are recorded");
    return new Voice("drums", this.args, tape(this.line(0, 2), this.args[0], { bpm: at, ...how }));
  }
  /** Where a function that calls itself made his line, of several the deepest: `{ fn, beats, rows }`, a row for each depth, in it `[from, to]` for each call, from 0 to 1. Nothing, if none did. */
  get tree() {
    let best = null;
    for (const all of [this.told.flatMap((x) => (Array.isArray(x) ? (isNote(x) ? [x] : x) : [null])), ...this.drums.flatMap(({ how }) => how)]) {
      if (!Array.isArray(all) || !all.length || !all.every((x) => isNote(x))) continue;
      const rows = [], beats = all.reduce((n, x) => n + x[1], 0);
      let at = 0, fn = null;
      for (const x of all) { dived(MARKS.get(x))?.forEach((call, k) => { fn ??= call.fn; const row = (rows[k] ??= new Map()); row.set(call, [row.get(call)?.[0] ?? at / beats, (at + x[1]) / beats]); }); at += x[1]; }
      if (rows.length > (best?.rows.length ?? 1)) best = { fn, beats, rows: rows.map((row) => [...row.values()]) };
    }
    return best;
  }
  /** What he plays: `from` is the bar it is, counted from where all began anew, for who strikes by the bar. */
  line(from, bars) {
    if (!this.drums.length) return this.notes;
    return stack(...this.drums.map(({ what, how }) => strokes(what, how, from, bars, this.meter)));
  }
}
for (const what of DRUMS) Voice.prototype[what] = function (...how) { if (!how.length) fail(`.${what} is not told when`); this.drums.push({ what, how }); return this; };
for (const what of DRAWN) Voice.prototype[what] = function (...how) { this.drawn.push({ what, how, site: SITES.get(how[0])?.site }); return this; };
for (const what of KNOBS) Voice.prototype[what] = function (how) { if (!["number", "function"].includes(typeof how) && !Array.isArray(how)) fail(`.${what} is a number, or a function of t`); this.knobs.set(what, { how, site: SITES.get(how)?.site }); return this; };
// (A tune played by a bell and a stroke on one are two things.)
const makers = Object.fromEntries(Object.keys(MAKERS).filter((name) => !["player", "Poly"].includes(name)).map((name) => [name, (...args) => new Voice(name, args)]));

/** A curve as points: a number, a list, or a function of t asked at `many` places. */
export function points(how, many) {
  const all = typeof how === "function" ? Array.from({ length: many + 1 }, (_, i) => Number(how(i / many))) : [how].flat();
  if (!all.length || !all.every(Number.isFinite)) fail(`a curve gives numbers, and not ${shown(all.find((x) => !Number.isFinite(x)))}`);
  return all;
}

// ---- The kit ----

let hushed = 0;
const up = (notes, by) => { const one = (note) => { const more = [note[0] === null ? null : Array.isArray(note[0]) ? (NEAR.has(note[0]) ? near : (x) => x)(note[0].map((d) => d + by)) : note[0] + by, ...note.slice(1)]; if (MARKS.has(note)) MARKS.set(more, MARKS.get(note)); return more; }; return isNote(notes) ? one(notes) : notes.map(one); };
export const KIT = {
  ...makers, ...HOW,
  rest: null,
  /** Three steps of the key that stand on `root`, wherever they lie nearest to the chord before. (`[[1, 5, 8], 4]` lies where it is written.) */
  chord: (root, beats = 4, ...more) => [near([root, root + 2, root + 4]), beats, ...more],
  up, slice,
  /** So many strokes in the time of one. */
  roll: (times, vel = 0.75) => ({ [ROLL]: true, times, vel }),
  room: (is = {}) => ({ desk: "room", is }), echo: (is = {}) => ({ desk: "echo", is }),
  /** The last so many beats of this commit nobody plays. */
  hush: (beats) => { hushed = beats; },
  Math: Object.freeze(Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(Math), random: { value: () => fail("a song is the same whenever it is played: there is no Math.random here") } })),
};
/** Calls that say nothing by being lit. */
const SILENT = new Set([...Object.keys(makers), ...Object.keys(HOW), "slice", "roll", "room", "echo", "hush"]);

// ---- Running it ----

const HEAD = "return (() => {";
/** The row a fault is on, by its stack. */
const rowOf = (e, file) => { const m = new RegExp(`${file}:(\\d+)`).exec(String(e?.stack ?? "")); return m ? Number(m[1]) : null; };
/** The rows that stand before a text when it is run: each browser counts its own. */
let before = null;
const ahead = () => (before ??= (() => { try { new Function("x", `${HEAD}\nx();\n})();\n//# sourceURL=ghost-ahead.js`)(() => { throw new Error("here"); }); } catch (e) { return (rowOf(e, "ghost-ahead\\.js") ?? 4) - 1; } return 3; })());
/** Where a text stops being JavaScript: the first of its statements that is none. (No browser says it of a text that is given to it so.) */
function slip(text) {
  const rows = text.split("\n"), starts = rows.map((x, i) => (/^[A-Za-z_$]/.test(x) ? i : -1)).filter((i) => i >= 0);
  const reads = (code) => { try { new Function(code); return true; } catch { return false; } };
  for (const [k, from] of starts.entries()) {
    const own = rows.slice(from, starts[k + 1] ?? rows.length);
    if (reads(own.join("\n"))) continue;
    // (In a chain each row that begins with a dot is a thing of its own.)
    for (let i = 1; i < own.length; i++) if (/^\s*\./.test(own[i])) { let j = i + 1; while (j < own.length && !/^\s*\./.test(own[j])) j++; if (!reads(`x\n${own.slice(i, j).join("\n")}`)) return from + i + 1; }
    return from + 1;
  }
  return null;
}

/** Before the first text of a song: nothing has sounded yet. Gives the list that the sounds of all its texts go into. */
export const begin = () => (sounds = []);
/** A text run: `{ names, sites, hush }`, all that it made by its name. What goes wrong is told with its `row`. */
export function run(text, file = "program") {
  const names = [...new Set([...text.matchAll(/^(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]))];
  let code = text, sites = [];
  try { ({ code, sites } = marked(text, SILENT)); } catch { /* It is run without marks: whether it is JavaScript is not for them to say. */ }
  const kit = { ...KIT, ...HOOKS }, own = Object.keys(kit), build = (code) => new Function(...own, `${HEAD}\n${code}\nreturn { ${names.join(", ")} };\n})();\n//# sourceURL=${file}.js`);
  const go = (code) => { hushed = 0; within = null; return build(code)(...own.map((x) => kit[x])); };
  meter = Number(/^const meter = ([\d.]+)/m.exec(text)?.[1] ?? 4);
  // (What is wrong is told of the text as it stands, without our marks; and if it is our marks that are wrong, it is run without them.)
  try { return { names: go(code), sites, hush: hushed }; } catch { /* Once more. */ }
  try { return { names: go(text), sites: [], hush: hushed }; }
  catch (e) { const row = e instanceof SyntaxError ? slip(text) : rowOf(e, `${file}\\.js`); throw Object.assign(e instanceof Error ? e : new Error(String(e)), { row: row === null || e instanceof SyntaxError ? row : row - ahead() }); }
}
