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
import { makeKnife } from "../remix/knife.js";
import { marked, tops } from "./tokens.js";

// ---- Where things came from ----
// A mark says nothing of what is computed: it is remembered beside the value it is of.

/** Of an array: the site it was written at (`site`), what was being called meanwhile (`within`), and the note it was made of (`of`). */
const OWN = new WeakMap(), HEARD = Symbol("heard");
// (A note that is heard of somebody carries its mark itself: a tune is asked for very often, and all of its notes are new each time, so that whoever changes them changes nothing of what was played.)
const MARKS = { get: (x) => OWN.get(x) ?? x?.[HEARD], has: (x) => OWN.has(x) || x?.[HEARD] !== undefined, set: (x, mark) => OWN.set(x, mark) };
/** Of a function: its site, and what was being called when it was made. */
const SITES = new WeakMap();
/** What is being called just now, the last first: `{ call | fn, inputs, first, up }`. */
let within = null;
const inside = (more, f) => { const node = { ...more, up: within }, was = within; within = node; try { return f(node); } finally { within = was; } };
const under = (mark, node) => { for (let x = mark?.within; x; x = x.up) if (x === node) return true; return false; };
/** Whether an array is one note, and no line of them and no list of numbers. */
export const isNote = (x) => Array.isArray(x) && x.length >= 2 && typeof x[1] === "number" && (x[0] === null || typeof x[0] === "number" || Array.isArray(x[0]) && x[0].every((y) => typeof y === "number") || x[0]?.degree !== undefined) && !x.slice(2).some((y) => typeof y === "number");
/** Whether it is one stroke of a drummer who lives: `[{ kick: true }, 1/4]`. */
const isStroke = (x) => Array.isArray(x) && typeof x[1] === "number" && !!x[0] && typeof x[0] === "object" && !Array.isArray(x[0]);
/** What a call has given: that it was asked for here is remembered of each note in it. */
function given(x, node) {
  if (typeof x?.next === "function") SITES.set(x, { site: node.call });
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
  $h: (site, x) => { if (!(x instanceof Voice)) return x; const tells = (what) => (...all) => { x.asked = true; const y = x[what](...all), is = what === "at" ? y : x.at(...all); for (let n = within; n; n = n.up) (n.ears ??= new Map()).set(site, is); return y; }; return { at: tells("at"), speaks: tells("speaks"), since: tells("since") }; },
};
/** Where the text that is run stands in its song: `time` and `bar` are its first, in beats and bars of the song, `bars` how many it has; and `anew`, `{ time, bar }`, where all rounds last began. */
const FIRST = { time: 0, bar: 0, bars: 16, anew: { time: 0, bar: 0 } };
/** That, with the `meter` of the text and what its names stand for (`names`). */
let world = { ...FIRST, meter: 4, names: {} };
/** What the names at the top of a program stand for just now. There is one world for all texts of a song: whoever lives on from an older text finds in it what the new one says. */
const WORLD = Object.create(null);
const stand = (names) => { for (const x in WORLD) delete WORLD[x]; Object.assign(WORLD, names); };
/** Something asked in the world of a text, as it was there. */
export function amid(at, f) { if (at === world) return f(); const was = world, names = { ...WORLD }; world = at; stand(at.names); try { return f(); } finally { world = was; stand(names); } }
/** The moment for which somebody is asked what he does, while he is: its beat in the song. */
let now = null;
export const asked = (time, f) => { const was = now; now = time; try { return f(); } finally { now = was; } };
/** What a rule gives at a step of a bar (bars since all began anew), and its mark, with what it has heard. */
const ruled = (f, at, step, bar, mark) => inside({}, (node) => { const is = asked(at.anew.time + at.meter * bar + step, f); return [is, node.ears ? { ...mark, ears: node.ears } : mark]; });
/** Where a function that calls itself has got to: each of its calls that this was made in, the outermost first, or nothing. (Of several the deepest.) */
function dived(mark) {
  const all = new Map();
  for (let m = mark; m; m = m.of) for (const from of [m.within, m.was]) for (let x = from; x; x = x.up) if (x.inputs) (all.get(x.fn) ?? all.set(x.fn, new Set()).get(x.fn)).add(x);
  const deepest = [...all.values()].reduce((a, b) => (b.size > a.size ? b : a), new Set());
  return deepest.size > 1 ? [...deepest].reverse() : null;
}
/** A mark as places: what is written (`at`), who asked (`by`), what each input is (`has`: site, which, value; the first of a function that calls itself is a list, a value for each depth), and what was heard (`ears`: site, value). */
export function placed(mark) {
  const at = [], by = [], has = [], ears = new Map(mark?.ears);
  const look = (m) => {
    if (!m) return;
    if (m.of) look(m.of);
    if (m.site !== undefined) at.push(m.part === undefined ? m.site : [m.site, m.part]);
    for (const from of [m.within, m.was]) for (let x = from; x; x = x.up) {
      for (const [site, is] of x.ears ?? []) if (!ears.has(site)) ears.set(site, is);
      if (x.call !== undefined) { if (!by.includes(x.call)) by.push(x.call); }
      else x.inputs?.forEach((v, i) => { if (["number", "string"].includes(typeof v) && !has.some(([f, k]) => f === x.fn && k === i)) has.push([x.fn, i, v]); });
    }
  };
  look(mark);
  const deep = dived(mark);
  if (deep) {
    for (let x = deep.at(-1); x; x = x.up) if (x.first?.site !== undefined && !at.includes(x.first.site)) at.push(x.first.site);
    for (const x of has) if (x[0] === deep[0].fn && x[1] === 0) x[2] = deep.map((d) => d.inputs[0]);
  }
  return { at, by, has, ears };
}

// ---- Notes ----

/** A number as one writes it: a third is 1/3; of several, one after another. */
export const value = (x) => { if (Array.isArray(x)) return x.map(value).join("›"); if (typeof x !== "number" || Number.isInteger(x)) return String(x); for (let d = 2; d <= 16; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return `${Math.round(x * d)}/${d}`; return x.toFixed(2); };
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
/** A line of notes as the engine has it, each with its mark, and as hard as `vel` where nothing is said of that. */
function line(notes, vel = 0.75) {
  const events = [];
  let at = q(0);
  for (const note of notes) {
    if (!isNote(note)) fail(`a note is [degree, beats], and this is ${shown(note)}`);
    const [first, beats, ...more] = note, { valueOf: _, degree = first, ...own } = first !== null && typeof first === "object" && !Array.isArray(first) ? first : {}, dur = q(beats);
    if (!(beats >= 0)) fail(`a note cannot last ${beats} beats`);
    if (degree !== null && !(Array.isArray(degree) ? degree.length && degree.every(Number.isFinite) : Number.isFinite(degree))) fail(`${shown(degree)} is no degree of a key`);
    if (degree !== null) events.push({ at, dur, ...(Array.isArray(degree) ? { chord: degree, vel: 0.7, ...(!NEAR.has(degree) && { spelt: true }) } : { degree, vel }), ...own, ...Object.assign({}, ...more.map((x) => x?.is ?? x)), src: lit(MARKS.get(note)) });
    at = at.plus(dur);
  }
  return phrase(events, at);
}
/**
 * A line as another clock has it: `when` says at which beat of ours each beat of its own falls, at any speed or bent. What he waits for before he begins is a rest.
 * `timed(tune, x => 32 - (32 - x) / 2)` goes twice as fast, and is over at beat 32. (Both times of each note are remembered, for who shows a dial.)
 */
function timed(notes, when) {
  let x = 0;
  const time = [], first = when(0);
  const all = (isNote(notes) ? [notes] : notes).map((note) => {
    const [n, b, ...more] = note, from = when(x), to = when(x + b), one = [n, to - from, ...more];
    if (!(to >= from)) fail(`no clock goes back, and this one is at ${from} and then at ${to}`);
    time.push([from, x]); x += b;
    if (MARKS.has(note)) MARKS.set(one, MARKS.get(note));
    return one;
  });
  if (first < 0) fail(`this clock would have to begin ${-first} beats ago`);
  const out = first > 0 ? [[null, first], ...all] : all;
  MARKS.set(out, { ...MARKS.get(notes), time: [...time, [when(x), x]] });
  return out;
}
/** What `.play` was given, one after another: lines, single notes, and functions that give each bar its own. */
const ROUND = 16;
function played(all) {
  const { meter } = world;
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
/** The strokes of one drum in so many bars from bar `from` on. A line of notes is a stroke where each begins, on a sixteenth or not, round after round of its own length: `.kick(riff)`, `.hat([[1, 4/5]])`. `since` says at which bar a line has begun. */
function strokes(what, how, from, bars, at, since) {
  const { meter } = at, events = [], steps = 4 * meter;
  for (const x of how) {
    if (typeof x === "function") {
      const mark = { ...SITES.get(x), step: 4 };
      for (let i = 0; i < steps * bars; i++) { const n = i % steps, bar = from + Math.floor(i / steps), [is, own] = ruled(() => x(n, bar), at, n / 4, bar, mark); events.push(...struck(what, is, i / 4, own)); }
    } else if (Array.isArray(x) && x.length && x.every(isNote)) {
      const all = line(x, LOUD), gone = all.len > 0 ? meter * (from - since(what, x, Number(all.len), MARKS.get(x)?.time)) : fail(`.${what} is given a line that lasts no time`);
      for (const e of all.events) for (let at = e.at.plus(all.len.times(Math.ceil((gone - e.at) / all.len))).minus(gone); at < meter * bars; at = at.plus(all.len)) events.push({ at, dur: e.dur < 1 / 4 ? e.dur : q(1 / 4), hit: what, vel: e.vel, src: e.src });
    } else {
      const list = typeof x === "number" ? [x] : x;
      if (!Array.isArray(list) || !list.every((y) => Number.isInteger(y) && y >= 0)) fail(`.${what} wants a function of the step, step => step % 4 === 0, a list of steps, or a line of notes`);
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
let activeSong = null;
export const setSong = (info) => (activeSong = info ?? null);
export const getSong = () => activeSong ?? globalThis.__song ?? null;

const slice = (from, { times = 1, back = false, up = 0, climb = 0, long = 1, loud = 1, slow = 1, runs = null, crush = 1 } = {}) => ({ [PIECE]: true, from, times, back, up, climb, long, loud, slow, runs, crush });
const TIMES = 256;
function ofSong(reel, s, mark) {
  const len = q(s.long).over(2), each = len.over(s.times), { slow, up, climb, times } = s, src = lit(mark);
  if (!(s.long > 0 && s.long <= 512)) fail(`a piece of tape lasts so many eighths, and not ${shown(s.long)}`);
  if (!(times >= 1 && times <= TIMES)) fail(`a piece is repeated 1 to ${TIMES} times, and not ${shown(times)}`);
  if (!(slow >= 1 / 8 && slow <= 16)) fail(`a tape is slowed 1/8 to 16 times, and not ${shown(slow)}`);
  if (s.runs && !(Array.isArray(s.runs) && s.runs.length === 2 && s.runs.every((x) => x >= 0 && x <= 4))) fail("a tape runs from one speed to another, [1, 0]");
  return phrase(Array.from({ length: times }, (_, i) => ({
    at: each.times(i), dur: each, tape: reel, from: s.from / 2, rate: 1, rev: !!s.back, slow,
    up: up + (climb * i) / times,
    vel: Math.min(1, s.loud * (times > 3 ? 0.62 + (0.38 * (i + 1)) / times : 1)),
    ...(s.runs && { runs: s.runs }), ...(s.crush > 1 && { crush: s.crush }), src,
  })), len);
}
function piece(reel, x, mark) {
  if (Array.isArray(x)) return join(...x.map((y, k) => piece(reel, y, ofList(x, y, k) ?? mark)));
  const s = typeof x === "number" ? slice(x) : x;
  if (x === null) return silent(1 / 2);
  if (!s?.[PIECE] || !Number.isFinite(s.from)) fail(`a tape is played by its eighths, 0 to 15, or by slice(3, { times: 4 }), and not by ${shown(x)}`);
  if (reel.song) return ofSong(reel, s, mark);
  const len = q(s.long).over(2), at = q(s.from).over(2), loop = reel.loop(Math.max(32, Math.ceil(Number(at) + Number(len))));
  let cut = loop.slice(at, at.plus(len.over(s.slow)));
  if (s.slow !== 1) cut = cut.slow(s.slow, 0.05).map((e) => ({ ...e, dur: e.dur.times(s.slow) })).lasting(len);
  if (s.back) cut = cut.reverse();
  if (s.up) cut = cut.pitch(s.up);
  const one = cut.take(len.over(s.times));
  // (A roll is played: it grows.)
  return join(...Array.from({ length: s.times }, (_, i) => one.pitch((s.climb * i) / s.times).loud(s.loud * (s.times > 3 ? 0.6 + (0.4 * (i + 1)) / s.times : 1)))).map((e) => ({ ...e, src: lit(mark) }));
}
function cutUp(reel, all) { return join(...all.flatMap((x) => { const list = Array.isArray(x) ? x : [x]; return list.map((y, k) => piece(reel, y, ofList(list, y, k))); })); }
/** A tape that is cut by a rule, `(i, bar) => …` for each eighth, in so many bars from bar `from` on. */
function cutBy(reel, f, from, bars, at) {
  const mark = { ...SITES.get(f), step: 2 }, many = 2 * at.meter;
  return join(...Array.from({ length: many * bars }, (_, k) => { const i = k % many, bar = from + Math.floor(k / many); return piece(reel, ...ruled(() => f(i, bar), at, i / 2, bar, mark)); }));
}

// ---- Players ----

const DRUMS = "kick snare ghost rim hat open foot ride bell crash china tom floor clap snap perc cow bass roll timpani cymbal suspended swell tambourine triangle tamtam frame davul darbuka conga claps shaker rise fall boom".split(" ");
/** What is drawn over a line, once round; and what is turned at the desk, for as long as it stands there. */
export const DRAWN = ["open", "grit", "turn", "rate", "glide", "into", "bright", "force", "rock", "air", "rings"], KNOBS = ["filter", "level", "pan", "room", "echo"];

/** Somebody who plays. All that he is asked for changes him, and gives him back. */
export class Voice {
  constructor(who, args, reel = null) { Object.assign(this, { who, args, reel, world, notes: null, given: [], stream: null, rule: null, drums: [], drawn: [], knobs: new Map(), said: {}, stopped: false }); }
  /** Lines one after another, round and round: arrays of notes, or `bar => notes`; or a generator, `play(walk())`: a player who lives (see `live`). Of a tape: its eighths, or `(i, bar) => eighth`, or a generator of them. */
  play(...all) {
    const [x] = all, one = all.length === 1;
    Object.assign(this, { given: all, known: null, notes: null, stream: one && typeof x?.next === "function" ? x : null, rule: this.reel && one && typeof x === "function" ? x : null });
    if (!this.stream && !this.rule) this.notes = this.reel ? cutUp(this.reel, all) : played(all);
    return this;
  }
  /** One who lives is born again at every commit in which this stands. */
  anew() { this.reborn = true; return this; }
  /** These lines at once with those that are there. */
  and(...all) { const more = this.reel ? cutUp(this.reel, all) : played(all); this.known = null; this.notes = this.notes ? stack(this.notes, more.loop(this.notes.len)) : more; return this; }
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

  // ---- What others hear of him ----
  /** His notes, `{ from, to, is, src }`: in beats of his line, or of the song for who lives, as far as he has played. `is` is a step, of a chord the highest; of a drummer who lives his strokes, `{ kick: true }`; of a tape the eighth it is from (of one that is cut by a rule nothing is known beforehand). */
  get heard() {
    if (this.life) return this.life.past;
    if (this.rule) return [];
    if (!this.notes) fail("only who plays notes can be listened to, and only once he plays");
    return (this.known ??= this.notes.events.map((e) => ({ from: Number(e.at), to: Number(e.at.plus(e.dur)), is: e.tape ? Math.floor(2 * e.from + 1e-6) : e.chord ? Math.max(...e.chord) : e.degree, src: e.src })).sort((a, b) => a.from - b.from));
  }
  /** How many beats his line is long. */
  get beats() { return this.tune.reduce((n, [, b]) => n + b, 0); }
  /** His line as it is written, `[[1, 1/2], [null, 1], ...]`, to be mapped and turned as any other; of one who lives all that he has ever played. (The time in which he was stopped is no rest of his.) */
  /** Current song position (eighth & bar in original song) for a song-reel voice at remix beat `t`. */
  songPos(t) {
    const info = getSong();
    if (!this.reel?.song || !info) return null;
    const evs = this.life ? this.life.past : this.notes?.events;
    let songBeat = t / (this.reel.each ?? 1) + (info.first ?? 0);
    if (evs?.length) {
      let e = null;
      if (this.life) {
        for (let i = evs.length - 1; i >= 0; i--) if (evs[i].from <= t + 1e-6) { if (evs[i].to > t + 1e-6) e = evs[i]; break; }
        if (e && typeof e.is === "number") songBeat = (e.is / 2 + (t - e.from)) / (this.reel.each ?? 1) + (info.first ?? 0);
      } else {
        for (let i = evs.length - 1; i >= 0; i--) {
          const a = Number(evs[i].at), d = Number(evs[i].dur);
          if (a <= t + 1e-6) { if (a + d > t + 1e-6) e = evs[i]; break; }
        }
        if (e) {
          const off = (t - Number(e.at)) / (e.slow ?? 1);
          const pos = e.rev ? e.from + Number(e.dur) / (e.slow ?? 1) - off : e.from + off;
          songBeat = pos / (this.reel.each ?? 1) + (info.first ?? 0);
        }
      }
    }
    const h = Math.max(0, Math.min((info.words?.length ?? 1) - 1, Math.round(2 * songBeat)));
    const b = Math.max(0, Math.min((info.chords?.length ?? 1) - 1, Math.floor((songBeat - (info.first ?? 0)) / (info.meter || 4))));
    return { info, h, b };
  }
  get tune() {
    this.asked = true;
    if (this.reel?.song && getSong()) {
      const info = getSong();
      return (info.chords ?? [1]).slice(0, Math.min(32, info.chords?.length ?? 1)).map((d) => [d, info.meter || 4]);
    }
    const out = [], rest = (from, to) => { if (to > from + 1e-9) out.push([null, to - from]); };
    let at = 0;
    for (const { from, to, is, src } of this.heard) {
      if (to <= from || (!this.life && from < at - 1e-9)) continue;
      if (!this.life) rest(at, from);
      const note = [is, to - from]; if (src) note[HEARD] = sounds[src.from];
      out.push(note); at = to;
    }
    if (!this.life) rest(at, Number(this.notes.len));
    return out;
  }
  /** A beat in what is heard of him: of his line, round and round; or of the song, for who lives. Without one it is now. */
  when(beat) {
    if (beat === undefined && now === null) fail("there is no now here: say at which beat, her.at(3)");
    if (this.life || this.rule) return beat ?? now;
    const t = beat ?? now - world.anew.time, long = (this.heard, Number(this.notes.len));
    return ((t % long) + long) % long;
  }
  /** What he has at a beat, or now: a step, or `null` where he is silent. (Who is asked for the very moment and comes later in the text has not played it yet: he has what he had.) */
  at(beat) {
    if (this.reel?.song && getSong()) {
      this.asked = true;
      const p = this.songPos(this.notes || this.life ? this.when(beat) : (beat ?? now ?? 0));
      if (!p) return null;
      const { info, h, b } = p;
      if (this.reel.part === "voice" && info.sings && (info.sung?.[b] ?? 0) < 0.12 && (info.words?.[h] ?? 0) < 0.18) return null;
      return info.chords?.[b] ?? 1;
    }
    const t = this.when(beat), all = this.heard;
    // (Of one who lives each note is over before the next: where one was over by then, all before it were.)
    for (let i = all.length - 1; i >= 0; i--) if (all[i].from <= t + 1e-6) { if (all[i].to > t + 1e-6) return all[i].is ?? null; if (this.life) break; }
    return (this.life?.waits && t >= this.life.end - 1e-6 ? all.at(-1)?.is : null) ?? null;
  }
  /** How many beats ago, counted from a beat or from now, his last note began. */
  since(beat) {
    if (this.reel?.song && getSong()) {
      this.asked = true;
      const p = this.songPos(this.notes || this.life ? this.when(beat) : (beat ?? now ?? 0));
      if (!p) return Infinity;
      const { info, h } = p, src = this.reel.part === "drums" ? info.hits : info.sings ? info.words : info.hits, thr = this.reel.part === "drums" ? 0.35 : info.sings ? 0.32 : 0.38;
      for (let d = 0; d <= 32 && h - d >= 0; d++) if ((src?.[h - d] ?? 0) > thr) return d / 2;
      return Infinity;
    }
    const t = this.when(beat), last = this.heard.findLast((e) => e.from <= t + 1e-6 && e.is !== null); return last ? t - last.from : this.life || this.rule ? Infinity : t + Number(this.notes.len) - (this.heard.at(-1)?.from ?? -Infinity);
  }
  /** Whether a note of his begins there, or now. */
  speaks(beat) {
    if (this.reel?.song && getSong()) {
      this.asked = true;
      const p = this.songPos(this.notes || this.life ? this.when(beat) : (beat ?? now ?? 0));
      if (!p) return false;
      const { info, h } = p;
      return this.reel.part === "drums" ? (info.hits?.[h] ?? 0) > 0.35 : info.sings ? (info.words?.[h] ?? 0) > 0.32 : (info.hits?.[h] ?? 0) > 0.38;
    }
    const t = this.when(beat), all = this.heard; for (let i = all.length - 1; i >= 0 && !(t - all[i].from >= 1e-6); i--) if (Math.abs(all[i].from - t) < 1e-6 && all[i].is !== null) return true; return false;
  }

  /** The hours of his line, or of one that he strikes, if it goes by another clock. */
  get hours() { return [this.given[0], ...this.drums.flatMap(({ how }) => how)].map((x) => x && typeof x === "object" && MARKS.get(x)?.time).find(Boolean); }
  /** Where a function that calls itself made his line, of several the deepest: `{ beats, rows }`, a row for each depth, in it `[from, to]` for each call, from 0 to 1. Nothing, if none did. */
  get tree() {
    let best = null;
    for (const all of [this.given.flatMap((x) => (Array.isArray(x) ? (isNote(x) ? [x] : x) : [null])), ...this.drums.flatMap(({ how }) => how)]) {
      if (!Array.isArray(all) || !all.length || !all.every(isNote)) continue;
      const rows = [], beats = all.reduce((n, x) => n + x[1], 0);
      let at = 0;
      for (const x of all) { dived(MARKS.get(x))?.forEach((call, k) => { const row = (rows[k] ??= new Map()); row.set(call, [row.get(call)?.[0] ?? at / beats, (at + x[1]) / beats]); }); at += x[1]; }
      if (rows.length > (best?.rows.length ?? 1)) best = { beats, rows: rows.map((row) => [...row.values()]) };
    }
    return best;
  }
  /** What he plays: `from` is the bar it is, counted from where all began anew, for who strikes by the bar; `since(what, notes, beats, time)` the bar at which a line of so many beats that he strikes has begun. */
  line(from, bars, since = () => 0) { return amid(this.world, () => this.lined(from, bars, since)); }
  lined(from, bars, since) {
    if (this.rule) return cutBy(this.reel, this.rule, from, bars, this.world);
    if (!this.drums.length) return this.notes;
    return stack(...this.drums.map(({ what, how }) => strokes(what, how, from, bars, this.world, since)));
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

let hushed = 0, sights = [];
const up = (notes, by) => { const one = (note) => { const more = [note[0] === null ? null : Array.isArray(note[0]) ? (NEAR.has(note[0]) ? near : (x) => x)(note[0].map((d) => d + by)) : note[0] + by, ...note.slice(1)]; if (MARKS.has(note)) MARKS.set(more, MARKS.get(note)); return more; }; return isNote(notes) ? one(notes) : notes.map(one); };
export const KIT = {
  ...makers, ...HOW,
  rest: null,
  /** Three steps of the key that stand on `root`, wherever they lie nearest to the chord before. (`[[1, 5, 8], 4]` lies where it is written.) */
  chord: (root, beats = 4, ...more) => [near([root, root + 2, root + 4]), beats, ...more],
  up, slice, timed,
  /** The dropped song as a tape: "all", "voice", "drums", "bed", "band", or "groove". */
  tape: (part = "all", opts = {}) => {
    const info = getSong(), { each = info?.each ?? 1, ...rest } = opts ?? {};
    return new Voice("reel", [part, rest], { song: true, part, each });
  },
  /** Eighth index of bar `n` (1-based) in the dropped song. */
  bar: (n = 1) => Math.max(0, Math.round((n - 1) * 2 * (getSong()?.meter ?? world.meter) * (getSong()?.each ?? 1))),
  /** Play `bars` bars of a song tape continuously from eighth `at`. */
  run: (at = 0, bars = 4, opts = {}) => slice(at, { long: bars * 2 * world.meter, ...opts }),
  /** Shift a relative list of cuts by eighth `at`. */
  from: (at, cuts) => cuts.map((x) => (x === null ? null : typeof x === "number" ? slice(at + x) : x?.[PIECE] ? { ...x, from: at + x.from } : x)),
  /** Amenable's knife tricks ("stairs", "staggers", "mirrors", "thumbs", "zooms", "deals", "threes", "sprints"). */
  knife: makeKnife(slice),
  /** The dropped song as a live player & harmonic source. */
  song: {
    get bpm() { return getSong()?.bpm ?? 120; },
    get key() { return getSong()?.key ?? "a minor"; },
    get meter() { return getSong()?.meter ?? 4; },
    get bars() { return getSong()?.bars ?? 16; },
    get sings() { return !!getSong()?.sings; },
    get hook() { return getSong()?.hook ?? 1; },
    get verse() { return getSong()?.verse ?? 1; },
    get other() { return getSong()?.other ?? 1; },
    get quiet() { return getSong()?.quiet ?? 1; },
    get chords() { return getSong()?.chords ?? [1]; },
    get bass() { return getSong()?.bass ?? [1]; },
    bar: (n = 1) => Math.max(0, Math.round((n - 1) * 2 * (getSong()?.meter ?? world.meter) * (getSong()?.each ?? 1))),
    get voice() {
      for (const v of Object.values(world.names ?? {})) if (v instanceof Voice && v.reel?.song && v.reel.part === "voice" && !v.stopped) return v;
      for (const v of Object.values(world.names ?? {})) if (v instanceof Voice && v.reel?.song && !v.stopped) return v;
      const info = getSong();
      return new Voice("reel", ["voice", {}], { song: true, part: "voice", each: info?.each ?? 1 });
    },
  },
  /** The moment, for who lives and for every rule of strokes or cuts: `now.time` in beats and `now.bar` in bars since the song began, `now.beat` how far into the bar. */
  now: {
    get time() { return now ?? fail("there is no now here: it is for who lives, and for rules"); },
    get bar() { return Math.floor((this.time - world.anew.time) / world.meter + 1e-9) + world.anew.bar; },
    get beat() { const t = this.time - world.anew.time; return t - world.meter * Math.floor(t / world.meter + 1e-9); },
  },
  /** Kept in sight beside its row: `show((n, bar) => …)` for each sixteenth, or `show(bar => …)`, a text or `[text, which letter]`; `show(value, notes)` for as long as those notes sound: of one who lives beside his name, for a function may be lived by several. */
  show: (what, notes) => {
    const site = within?.call;
    if (notes === undefined) { sights.push({ site, fn: SITES.get(what)?.site, what }); return what; }
    const one = (note) => { const copy = Array.isArray(note) ? [...note] : typeof note === "number" ? slice(note) : { ...note }; MARKS.set(copy, { ...MARKS.get(note), show: [site, String(value(what))] }); return copy; };
    return isNote(notes) || isStroke(notes) || !Array.isArray(notes) ? one(notes) : notes.map(one);
  },
  /** So many strokes in the time of one. */
  roll: (times, vel = 0.75) => ({ [ROLL]: true, times, vel }),
  room: (is = {}) => ({ desk: "room", is }), echo: (is = {}) => ({ desk: "echo", is }),
  /** The last so many beats of this commit nobody plays. */
  hush: (beats) => { hushed = beats; },
  Math: Object.freeze(Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(Math), random: { value: () => fail("a song is the same whenever it is played: there is no Math.random here") } })),
};
/** Calls that say nothing by being lit. */
const SILENT = new Set([...Object.keys(makers), ...Object.keys(HOW), "tape", "slice", "roll", "room", "echo", "hush"]);

// ---- Running it ----

/** The row a fault is on, by its stack. */
const rowOf = (e, file) => { const m = new RegExp(`${file}:(\\d+)`).exec(String(e?.stack ?? "")); return m ? Number(m[1]) : null; };
/** The rows that stand before a text when it is run: each browser counts its own. */
let before = null;
const ahead = () => (before ??= (() => { try { new Function("x", `with ({}) {\nx();\n}\n//# sourceURL=ghost-ahead.js`)(() => { throw new Error("here"); }); } catch (e) { return (rowOf(e, "ghost-ahead\\.js") ?? 4) - 1; } return 3; })());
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

/** The beats a bar has in a text. */
export const metred = (text) => Number(/^const meter = ([\d.]+)/m.exec(text)?.[1] ?? 4);
/** Before the first text of a song: nothing has sounded yet. Gives the list that the sounds of all its texts go into. */
export const begin = () => (sounds = []);

// ---- Who lives ----
/** The most that the living may do in one commit. */
const STEPS = 50000;
/**
 * Players who are generators play together, in the order of time; at the same moment in that of the text. Each yields a note; on drums `[{ kick: true, hat: 0.7 }, 1/4]`; of a tape a piece, `3` or `slice(2, { times: 4 })`. He goes on through commits and drops, his
 * note over their borders, for as long as his function and its call stand there letter for letter: what else the program says he finds as it is by then. `.stop()` lets him wait, and he goes on at the bar where it is
 * gone. Else he is born anew, as he is by `.anew()`. What he has played is kept by his name (`lives`), whoever he is: who listens hears it, now or from before. Gives the names of those who lived and begin anew.
 */
function live({ names, sites }, text, lives) {
  const due = [], { time, bars, meter } = world, start = q(time), end = start.plus(meter * bars), born = [];
  let steps = 0;
  for (const [name, voice] of Object.entries(names)) {
    if (!(voice instanceof Voice) || !voice.stream || voice.life) continue;
    const call = SITES.get(voice.stream)?.site, here = sites[call], asks = here ? text.slice(here.at, here.end) : name, key = `${statement(text, /^[\w$]+/.exec(asks)?.[0])}:${asks}`;
    const life = lives.get(name) ?? { past: [], events: [], end: start, on: false };
    if (life.key !== key || voice.reborn) { if (lives.has(name)) born.push(name); Object.assign(life, { key, it: voice.stream, on: false }); }
    lives.set(name, (voice.life = life)); voice.played = [];
    // (Who comes in, or in again, comes in at the bar; who was there has his note to its end.)
    if (!life.on || life.end < start) { const last = life.past.at(-1); if (last?.to > time) last.to = time; life.end = start; }
    life.on = !voice.stopped;
    if (life.on) { life.waits = true; due.push({ name, voice, call, life }); }
  }
  for (let next; (next = due.reduce((a, d) => (d.life.end < end && (!a || d.life.end < a.life.end) ? d : a), null));) {
    if (++steps > STEPS) fail("somebody who lives does too much in one commit");
    const { name, voice, call, life } = next, at = life.end, from = Number(at), [{ done, value: note }, ears] = asked(from, () => inside({ call }, (node) => [life.it.next(), node.ears]));
    if (done) { life.end = end; life.waits = false; continue; }
    const { reel } = voice, mark = { ...(note && typeof note === "object" && MARKS.get(note)), lives: name, ...(ears && { ears }) }, src = sounds.length;
    if (!reel && (!Array.isArray(note) || !(note[1] > 0))) fail(`who lives yields a note that lasts, and this is ${shown(note)}`);
    const cut = reel && piece(reel, note, mark.site === undefined ? { ...mark, within: { call } } : mark), [what, beats] = reel ? [note?.from ?? note, cut.len] : note;
    if (reel) voice.played.push(...cut.events.map((e) => ({ ...e, at: e.at.plus(at) })));
    else if (voice.who === "drums") for (const [hit, how] of Object.entries(what ?? {})) voice.played.push(...struck(hit, how, from, mark));
    else {
      MARKS.set(note, mark);
      for (const { ...e } of line([note]).events) {
        for (const k of DRAWN) if (e[k] !== undefined) { e.how = { ...e.how, [k]: { points: points(e[k], 16), from: 0, to: 1 } }; delete e[k]; }
        voice.played.push({ ...e, at });
      }
    }
    life.end = at.plus(beats);
    life.past.push({ from, to: Number(life.end), is: reel || voice.who === "drums" ? what : Array.isArray(what) ? Math.max(...what) : what?.degree ?? what, ...(sounds.length > src && { src: { from: src } }) });
  }
  for (const { life } of due) life.waits = false;
  return born;
}
/** What a program says under a name, to where its next thing begins. */
function statement(text, name) { const rows = text.split("\n"), from = rows.findIndex((r) => new RegExp(`^(const|let|var|class|function\\*?)\\s+${name}\\b`).test(r)); let to = from + 1; while (to < rows.length && !/^[\w$/]/.test(rows[to])) to++; return rows.slice(Math.max(0, from), to).join("\n").trim(); }

/** A program's names, and the program with its own names set in the world and not in itself: no row moves. */
function opened(code) {
  const all = tops(code);
  let out = "", at = 0;
  for (const t of all) {
    const own = ["function", "class"].includes(t.is);
    out += code.slice(at, t.at) + (own ? `;${t.names[0]} = ` : `;(${code.slice(t.at + t.is.length, t.end)})`);
    at = own ? t.at : t.end;
  }
  return [[...new Set(all.flatMap((t) => t.names))], out + code.slice(at)];
}

/** A text run: `{ names, sites, hush, shown, born }`, all that it made by its name. `where` it stands in its song is as in `FIRST`, `lives` who lives in it; `born` are those who lived before it and begin anew in it. What goes wrong is told with its `row`. */
export function run(text, file = "program", where = FIRST, lives = new Map()) {
  world = { ...where, meter: metred(text), names: {} };
  let code = text, sites = [], names;
  try { ({ code, sites } = marked(text, SILENT)); } catch { /* It is run without marks: whether it is JavaScript is not for them to say. */ }
  const kit = { ...KIT, ...HOOKS }, own = Object.keys(kit);
  const go = (code) => {
    hushed = 0; sights = []; within = null; now = null;
    [names, code] = opened(code);
    stand(Object.fromEntries(names.map((x) => [x, undefined])));
    new Function("$world", ...own, `with ($world) {\n${code}\n}\n//# sourceURL=${file}.js`)(WORLD, ...own.map((x) => kit[x]));
    return (world.names = { ...WORLD });
  };
  // (What is wrong is told of the text as it stands, without our marks; and if it is our marks that are wrong, it is run without them.)
  try {
    let it;
    try { it = { names: go(code), sites, hush: hushed, sights, world }; } catch { it = { names: go(text), sites: [], hush: hushed, sights: [], world }; }
    return { ...it, born: live(it, text, lives) };
  } catch (e) { const row = e instanceof SyntaxError ? slip(text) : rowOf(e, `${file}\\.js`); throw Object.assign(e instanceof Error ? e : new Error(String(e)), { row: row === null || e instanceof SyntaxError ? row : row - ahead() }); }
}
