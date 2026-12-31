// Phrases: immutable lists of events with a length in beats. Everything a song
// does to a phrase is a function from a phrase to a phrase.
//
//   notes`5:3 4:1 | 3:2 1:2`       degrees of the key and their beats
//   hits({ kick: "x---x---" })     a sixteenth a character
//   chords`i VI | iv v`            the bar shared among its chords
//   tape(beat, kit)                a beat as one recording, to be cut; or tape(line, player)
//
// An event keeps `src`, the place in the text that wrote it, through every
// change: that is how a page lights what sounds.

import { Q, ZERO, q, least, mod, most } from "./time.js";

/** The most events one phrase may hold: a loop gone wrong is told, not waited for. */
const MOST = 50000;

const near = (x, parts) => Math.round(x * parts) / parts;
/** An event no finer than it can be written down. */
const plain = (e) => ({
  ...e, vel: near(e.vel, 100), ...(e.semis !== undefined && { semis: near(e.semis, 100) }), ...(e.rate !== undefined && { rate: 2 ** (Math.round(1200 * Math.log2(e.rate)) / 1200) }), ...(e.tape && { from: near(e.from, 960) }),
  ...(e.how && { how: Object.fromEntries(Object.entries(e.how).map(([name, g]) => [name, { ...g, from: near(g.from, 1e6), to: near(g.to, 1e6) }])) }),
});

/** Gestures by their names: in what order they were drawn nobody hears, and so two that differ in nothing else are the same. */
export const named = (how) => Object.fromEntries(Object.entries(how).sort(([a], [b]) => (a < b ? -1 : 1)));

/** An event from `a` to `b` of the way through it, its gestures with it: what is cut in two is played as it would have been. */
export const part = (e, a, b) => (e.how ? { ...e, how: Object.fromEntries(Object.entries(e.how).map(([name, { from, to, ...g }]) => [name, { points: g.points, from: from + (to - from) * a, to: from + (to - from) * b, ...(g.smooth && { smooth: true }) }])) } : e);

export class Phrase {
  constructor(events, len, runs = false) {
    this.len = q(len);
    if (!(this.len >= 0)) throw new RangeError(`a phrase cannot last ${this.len} beats`);
    if (events.length > MOST) throw new RangeError(`a phrase of ${events.length} events is too long`);
    this.events = Object.freeze(events.map(Object.freeze));
    if (runs) this.runs = true;
    Object.freeze(this);
  }

  /** Each event changed, or left out where `f` gives nothing. */
  map(f) {
    return new Phrase(this.events.map((e, i, all) => f(e, i, all)).filter(Boolean), this.len);
  }
  filter(f) { return new Phrase(this.events.filter(f), this.len); }
  with(more) { return this.map((e) => ({ ...e, ...more })); }
  /** As it is heard, and can be written down: in order, how hard in hundredths, how high in cents, a place on a tape in 960ths of a beat; what lasts no time is not heard. */
  plain() { return new Phrase(this.events.filter((e) => e.dur > 0).map(plain).sort((a, b) => a.at - b.at), this.len); }

  // ---- Time ----
  late(beats) { return this.map((e) => ({ ...e, at: e.at.plus(beats) })).lasting(this.len.plus(beats)); }
  lasting(beats) { return new Phrase(this.events, beats); }

  /** From one beat to another. What is held into it is struck again there. */
  slice(from, to = this.len) {
    [from, to] = [most(q(from), ZERO), q(to)];
    const events = [];
    for (const e of this.events) {
      const end = e.at.plus(e.dur);
      if (from >= to || e.at >= to || end <= from || (e.hit && e.at < from)) continue;
      const [a, b] = [most(e.at, from), least(end, to)];
      const cut = { ...(e.hit ? e : part(e, (a - e.at) / e.dur, (b - e.at) / e.dur)), at: a.minus(from), dur: e.hit ? e.dur : b.minus(a) };
      if (e.tape) cut.from = e.from + (e.rate / (e.slow ?? 1)) * (e.rev ? end - b : a - e.at);
      events.push(cut);
    }
    return new Phrase(events, most(to.minus(from), ZERO));
  }
  take(beats) { return this.slice(0, beats); }
  skip(beats) { return this.slice(beats); }
  slices(n) {
    const each = this.len.over(n);
    return Array.from({ length: n }, (_, i) => this.slice(each.times(i), each.times(i + 1)));
  }
  bars(beats = 4) { return this.slices(Math.max(1, Math.ceil(this.len / beats))); }

  /** Round and round until it is `beats` long. */
  loop(beats) {
    beats = q(beats);
    if (this.len.n === 0) return rest(beats);
    if (this.len.is(beats)) return this;
    const events = [];
    for (let at = ZERO; at < beats; at = at.plus(this.len)) {
      const left = beats.minus(at);
      const part = left < this.len ? this.take(left) : this;
      for (const e of part.events) events.push({ ...e, at: e.at.plus(at) });
      if (events.length > MOST) break;
    }
    return new Phrase(events, beats);
  }
  /** So many times in the time of one, a tape at the same pitch. */
  again(n) { return this.take(this.len.over(n)).loop(this.len); }
  fast(k) {
    k = q(k);
    return new Phrase(this.events.map((e) => ({ ...e, at: e.at.over(k), dur: e.dur.over(k) })), this.len.over(k));
  }
  reverse() {
    return this.map((e) => ({
      ...part(e, 1, 0),
      at: most(this.len.minus(e.at).minus(e.dur), ZERO),
      ...((e.tape || e.hit) && { rev: !e.rev }),
    })).and([]);
  }

  // ---- Notes ----
  up(steps) { return this.map((e) => ("degree" in e ? { ...e, degree: e.degree + steps } : e)); }
  octave(n) { return this.map((e) => ({ ...e, oct: (e.oct ?? 0) + n })); }
  /** Upside down about a degree. */
  mirror(about = 3) {
    return this.map((e) => ("degree" in e ? { ...e, degree: 2 * about - e.degree } : e));
  }
  /** Louder or softer, by so many times. */
  loud(k) { return this.map((e) => ({ ...e, vel: Math.min(1, e.vel * k) })); }
  /** A hit's or a tape's speed, by so many semitones. (A note has none: it goes `up`.) */
  pitch(semis) { return this.map((e) => (e.hit || e.tape ? { ...e, rate: (e.rate ?? 1) * 2 ** (semis / 12) } : e)); }
  /** A tape heard through too few numbers: every so many samples one. */
  crush(n) { return this.map((e) => (e.tape ? { ...e, crush: n } : e)); }
  /** A tape so many times slower and as high as it was, by grains of so many seconds. */
  slow(k, grain = 0.05) { return this.map(({ slow = 1, grain: was, ...e }) => (e.tape && slow * k !== 1 ? { ...e, slow: slow * k, grain } : e)); }
  /** Each note cut to so much of itself. */
  short(k) { return this.map((e) => ({ ...part(e, 0, k), dur: e.dur.times(k) })); }
  /** These events too. */
  and(events) { return new Phrase([...this.events, ...(events.events ?? events)].sort((a, b) => a.at - b.at), this.len); }
  only(...hits) { return this.filter((e) => hits.includes(e.hit)); }
  without(...hits) { return this.filter((e) => !hits.includes(e.hit)); }

  // ---- How it is played ----
  /** What it means, a word of `MEANS` in play.js: who performs it finds the gestures. */
  means(word) { return this.with({ means: word }); }
  /** Gestures drawn over all of it: `line.how({ rock: [0, 1, 0.3] })`. Numbers from -1 to 1, evenly apart; 0 is a player's own way. */
  how(gestures, more = {}) {
    return this.map((e) => ({ ...e, how: { ...e.how, ...Object.fromEntries(Object.entries(gestures).map(([name, points]) => [name, { points, from: e.at / this.len, to: e.at.plus(e.dur) / this.len, ...more }])) } }));
  }
  /** The same without a corner at any point: a curve through them that goes no higher and no lower than they do. (A `rate` goes by octaves as it is.) */
  curve(gestures) { return this.how(gestures, { smooth: true }); }

  // ---- Chords ----
  roots() {
    return this.map(({ chord, turns, ...e }) => (chord ? { ...e, degree: chord[0] } : e));
  }
  /** Each chord one note at a time; past its highest it goes on an octave up, in a scale of seven steps. */
  arp(step = 1 / 2, order = [0, 1, 2, 3, 2, 1]) {
    step = q(step);
    const events = [];
    for (const { chord, turns, ...e } of this.events) {
      if (!chord) continue;
      const n = Math.ceil(e.dur / step);
      for (let i = 0; i < n; i++) {
        const k = order[i % order.length];
        const degree = chord[k % chord.length] + 7 * Math.floor(k / chord.length);
        events.push({ ...part(e, (i * step) / e.dur, ((i + 1) * step) / e.dur), at: e.at.plus(step.times(i)), dur: step, degree });
      }
    }
    return new Phrase(events, this.len);
  }
  /** The chords struck in a rhythm: `way.struck("x--x--x-")`. */
  struck(rhythm) {
    const when = hits({ x: rhythm }).loop(this.len);
    const events = [];
    when.events.forEach((w) => {
      const c = soundsAt(this, w.at);
      if (c) events.push({ ...part(c, (w.at - c.at) / c.dur, (w.at - c.at + w.dur) / c.dur), at: w.at, dur: w.dur, vel: w.vel, src: w.src });
    });
    return new Phrase(events, this.len);
  }
}

export const phrase = (events, len) => new Phrase(events, len);
export const rest = (beats) => new Phrase([], beats);

const all = (parts) => parts.flat(2).filter(Boolean);

/**
 * A line that runs through sections: it begins where it is first named and goes on by the song's beat, round after round of its
 * own length, through every section that names this very line; its notes are whole over the borders. Said last: what is changed
 * after it is a line like any other. `const low = through(notes`1:52 5:28`)`, and then `low` in each section.
 */
export const through = (line) => new Phrase(line.events, line.len, true);

/** One after another. */
export function join(...parts) {
  let at = ZERO;
  const events = [];
  for (const p of all(parts)) {
    for (const e of p.events) events.push({ ...e, at: e.at.plus(at) });
    at = at.plus(p.len);
  }
  return new Phrase(events, at);
}

/** All at once, as long as the longest. */
export function stack(...parts) {
  const ps = all(parts);
  const len = ps.reduce((n, p) => most(n, p.len), ZERO);
  return new Phrase(ps.flatMap((p) => p.events).sort((a, b) => a.at - b.at), len);
}

// ---- Notation ----

/** The text of a template, and its words with where they stand. */
function words(strings, values) {
  const text = String.raw({ raw: strings.raw ?? [strings] }, ...values);
  const found = [...text.matchAll(/\S+/g)].map((m) => ({ word: m[0], from: m.index }));
  return { text, found };
}

const whole = (at, text, word, beats) => {
  if (at.n % (beats * at.d) !== 0) {
    throw new SyntaxError(`the bar line at beat ${at} is not on a bar: ${word} in \`${text.trim()}\``);
  }
};

/** What may stand after any note or chord: its octave, its beats, and how it is played. */
const AFTER = /('+|,+)?(?::([\d./]+))?((?:[!~_]|%\d+|>-?[\d.]+|\*[\d./]+|@[a-z]+)*)$/.source;
/** Steps of the key that a chord turns, for all who play over it: `(#7)`, `(b2b6)`. */
const TURNS = /(?:\(((?:[#b][1-7])+)\))?/.source;
const NOTE = new RegExp(`^(\\^)?(-?\\d+(?:\\+-?\\d+)*)([#b](?:\\d+(?:\\.\\d+)?|\\.\\d+)?)?${TURNS}${AFTER}`), CHORD = new RegExp(`^([ivIV]+)(7|9|sus2|sus4|5)?${TURNS}${AFTER}`);
const REST = /^[-.](?::([\d./]+))?$/;

const NUMERALS = ["i", "ii", "iii", "iv", "v", "vi", "vii"];
const OVER = { 7: [0, 2, 4, 6], 9: [0, 2, 6, 8], sus2: [0, 1, 4], sus4: [0, 3, 4], 5: [0, 4, 7] };

/** A word as an event without its time, and its beats if it says any; or nothing if it is no note. */
function sounded(word) {
  const [note, chord] = [NOTE.exec(word), CHORD.exec(word)];
  if (!note && !chord) return null;
  const [turns, octaves, lasts, marks] = (note ?? chord).slice(note ? 4 : 3), e = {};
  if (note) {
    const [, over, degrees, sharp] = note, all = degrees.split("+").map(Number);
    if (all.length > 1) e.chord = all; else [e.degree] = all;
    if (over) e.over = true;
    if (sharp) e.semis = (sharp[0] === "#" ? 1 : -1) * Number(sharp.slice(1) || 1);
  } else {
    const root = NUMERALS.indexOf(chord[1].toLowerCase()) + 1;
    if (!root) return null;
    e.chord = (OVER[chord[2]] ?? [0, 2, 4]).map((d) => root + d);
  }
  if (turns) { if (!e.chord) return null; e.turns = Object.fromEntries([...turns.matchAll(/([#b])(\d)/g)].map(([, way, step]) => [step, way === "#" ? 1 : -1])); }
  const hard = marks.includes("!"), [bend, wob, tone, vel] = [/>(-?[\d.]+)/, /\*([\d./]+)/, /@([a-z]+)/, /%(\d+)/].map((x) => x.exec(marks)?.[1]);
  e.vel = vel ? Number(vel) / 100 : hard ? 1 : e.chord ? 0.7 : 0.75;
  if (octaves) e.oct = octaves[0] === "'" ? octaves.length : -octaves.length;
  if (hard) e.hard = true;
  if (marks.includes("~")) e.slide = true;
  if (marks.includes("_")) e.mute = true;
  if (bend) e.bend = Number(bend);
  if (wob) e.wob = Number(q(wob));
  if (tone) e.tone = tone;
  return { e, lasts };
}

/**
 * Degrees of the key: `5:3/2` lasts three halves of a beat (one if it says
 * nothing), `'` and `,` are an octave up and down, `#` and `b` a semitone (`#7`
 * seven, `b.5` a quarter tone), `1+3+5` a chord, `5+7+9(#7)` one that turns a step of the key for all who play over it. `!` is struck hard, `%40` so hard of a hundred, `~`
 * slides into the next note, `_` is muted, `>-12` bends by so many semitones, `*3`
 * wobbles three times a beat, `@bite` says how a mouth goes, `^1` counts from the chord.
 * `-` is a rest; `|` has to stand on a bar.
 */
const read = (beats) => (strings, ...values) => {
  const { text, found } = words(strings, values);
  const events = [];
  let at = ZERO;
  for (const { word, from } of found) {
    if (word === "|") { whole(at, text, word, beats); continue; }
    const silent = REST.exec(word);
    if (silent) { at = at.plus(silent[1] ?? 1); continue; }
    const m = /^[ivIV]/.test(word) ? null : sounded(word);
    if (!m) throw new SyntaxError(`notes cannot read "${word}" in \`${text.trim()}\``);
    const dur = q(m.lasts ?? 1);
    events.push({ at, dur, ...m.e, src: { by: "notes", text, from, to: from + word.length } });
    at = at.plus(dur);
  }
  return new Phrase(events, at);
};

const FRETS = "0123456789abcdefghijklmn";

/**
 * A riff on the lowest string, a sixteenth a character: a digit (then `a`,
 * `b`, ...) is the fret, left to ring; `x` is the open string under the palm,
 * `X` the same struck hard; `-` goes on with what sounds, `.` stops it; `v`
 * is the open string let fall, `s` one that squeals two octaves up.
 */
export function riff(text, step = 1 / 4) {
  step = q(step);
  const events = [];
  let [at, last] = [ZERO, null];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === " " || c === "|") continue;
    const src = { by: "riff", text, from: i, to: i + 1 };
    if (c === "-") { if (last) last.dur = last.dur.plus(step); }
    else if (c === ".") last = null;
    else {
      const fret = FRETS.indexOf(c);
      if (fret < 0 && !"xXvs".includes(c)) throw new SyntaxError(`riff cannot read "${c}" in "${text}"`);
      last = { at, dur: step, degree: 1, semis: Math.max(0, fret), vel: c === "x" ? 0.7 : 0.9, src };
      if (c === "x" || c === "X") last.mute = true;
      if (c === "X") { last.hard = true; last.vel = 1; }
      if (c === "v") last.bend = -7;
      if (c === "s") { last.semis = 31; last.bend = -2; last.tone = "squeal"; }
      events.push(last);
    }
    at = at.plus(step);
  }
  return new Phrase(events, at);
}

/**
 * Chords of the key by their numerals (`i VI | iv v7`); the key says which are minor.
 * Those of a bar share it, unless one of them says its beats: `i:3/2 -:1/2 VI:2`. What
 * is not of the key is said of its steps: `V7(#7)`, `II(b2)`.
 */
const harmony = (beats) => (strings, ...values) => {
  const { text, found } = words(strings, values);
  const bars = [[]];
  for (const w of found) w.word === "|" ? bars.push([]) : bars.at(-1).push(w);
  const events = [];
  let at = ZERO;
  bars.forEach((bar, k) => {
    if (k) whole(at, text, "|", beats);
    const timed = bar.some(({ word }) => word.includes(":")), share = q(beats).over(bar.length || 1);
    if (!bar.length) at = at.plus(beats);
    for (const { word, from } of bar) {
      const silent = REST.exec(word), m = silent ? null : sounded(word);
      if (!silent && !m?.e.chord) throw new SyntaxError(`chords cannot read "${word}" in \`${text.trim()}\``);
      const dur = timed ? q((silent ? silent[1] : m.lasts) ?? 1) : share;
      if (m) events.push({ at, dur, ...m.e, src: { by: "chords", text, from, to: from + word.length } });
      at = at.plus(dur);
    }
  });
  return new Phrase(events, at);
};
export const notes = read(4);
export const chords = harmony(4);
/** `notes` and `chords` for bars of another length: `const { notes, chords } = inBars(3)`. */
export const inBars = (beats) => ({ notes: read(beats), chords: harmony(beats) });

/** Bars of notes, `{ long, degree }` or without a degree a rest, written down and read. */
export const noted = (bars, meter = 4) => read(meter)(bars.map((bar) => bar.map(({ long, degree }) => `${degree ?? "-"}:${q(long)}`).join(" ")).join(" | "));

/** The note or chord of a phrase that sounds at a beat. */
export const soundsAt = (line, at) => line.events.find((e) => e.at <= at && at < e.at.plus(e.dur));
/** The chord of a phrase of chords at a beat, as degrees; the phrase goes round. */
export const chordAt = (way, at) => soundsAt(way, mod(at, way.len))?.chord ?? [1, 3, 5];
/** The note of a chord nearest to a degree: of two as near the lower, or with `way` 1 the higher. */
export function onto(degree, chord, way = -1) {
  for (let d = 0; d < 7; d++) for (const x of [degree + d * way, degree - d * way]) if (chord.some((c) => mod(c - x, 7) === 0)) return x;
  return degree;
}

const STROKES = { x: 0.72, X: 1, o: 0.34 };

/**
 * Strokes by who is struck, a sixteenth a character: `x`, `X` hard, `o` a
 * ghost, `2` to `8` a roll of so many in that step, `-` nothing. Spaces are
 * for the eye. The shorter rows go round until the longest is over. `own` are other
 * letters, each how hard it strikes, of a hundred, and how many semitones it is up or down:
 * `{ a: 78, b: "40 60'2 80,3" }`; what stands apart shares the step.
 */
export function hits(rows, step = 1 / 4, own = {}) {
  step = q(step);
  const read = Object.entries(rows).map(([hit, text]) => {
    const events = [];
    let at = ZERO;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (/[\s|]/.test(c)) continue;
      const src = { by: "hits", text, from: i, to: i + 1 };
      if (Object.hasOwn(own, c)) {
        const all = String(own[c]).split(" "), each = step.over(all.length);
        all.forEach((word, k) => {
          const m = /^(?:-|(\d+)(?:'([\d.]+)|,([\d.]+))?)$/.exec(word);
          if (!m) throw new SyntaxError(`hits cannot read "${word}" in its letter "${c}"`);
          const semis = Number(m[2] ?? 0) - Number(m[3] ?? 0);
          if (m[1]) events.push({ at: at.plus(each.times(k)), dur: each, hit, vel: Number(m[1]) / 100, ...(semis && { rate: 2 ** (semis / 12) }), src });
        });
      } else if (c in STROKES) events.push({ at, dur: step, hit, vel: STROKES[c], src });
      else if (c >= "2" && c <= "8") {
        const each = step.over(Number(c));
        for (let k = 0; k < Number(c); k++) {
          events.push({ at: at.plus(each.times(k)), dur: each, hit, vel: 0.45 + (0.3 * (k + 1)) / Number(c), src });
        }
      } else if (c !== "-") throw new SyntaxError(`hits cannot read "${c}" in "${text}" (${hit})`);
      at = at.plus(step);
    }
    return new Phrase(events, at);
  });
  const len = read.reduce((n, p) => most(n, p.len), ZERO);
  return stack(read.map((p) => p.loop(len)));
}

/** How often a copy may be made from its copy. */
const COPIES = 8;
/**
 * A beat played by a kit, or a line by any player, and recorded: one event to be cut, turned round and
 * sped up. Recorded at `bpm`, it is played as fast as the song is, and as high. A line has its pitches from the
 * `key` (the section's, if none is said) and from the chords it is `over`. Cuts of tapes by a `deck()` are a copy: what
 * `worn` and `room` do is done to it once more, and to a copy of that again, up to so many times.
 */
export function tape(line, who, { bpm = null, worn = 0.4, room = 0.3, over = null, key = null } = {}) {
  const beat = line.plain(), how = { bpm, worn: near(worn, 100), room: near(room, 100) };
  const cuts = beat.events.filter((e) => e.tape), copy = cuts.length && 1 + Math.max(...cuts.map((e) => e.tape.copy ?? 0));
  if (copy && (cuts.length < beat.events.length || typeof who === "string" || over || key)) throw new TypeError("a copy is of cuts and nothing else, by a deck: tape(cut(print, \"ab cd\"), deck())");
  if (copy > COPIES) throw new RangeError(`a copy of a copy, ${copy} times over: ${COPIES} are the most`);
  if (typeof who === "string" ? over || key : typeof who?.make !== "function" || !(beat.len > 0) || !(over === null || over instanceof Phrase)) throw new TypeError("a tape is of a beat by a kit, tape(beat, \"break\"), or of a line by a player, tape(line, cello(), { over: chords })");
  const reel = Object.freeze({ beat, ...(typeof who === "string" ? { kit: who } : { player: who, over: over?.plain() ?? null, key }), ...(copy && { copy }), ...how });
  return new Phrase([{ at: ZERO, dur: beat.len, tape: reel, from: 0, rate: 1, rev: false, vel: 1 }], beat.len);
}

export { Q };
