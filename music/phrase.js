// Phrases: immutable lists of events with a length in beats. Everything a song
// does to a phrase is a function from a phrase to a phrase.
//
//   notes`5:3 4:1 | 3:2 1:2`       degrees of the key and their beats
//   hits({ kick: "x---x---" })     a sixteenth a character
//   chords`i VI | iv v`            the bar shared among its chords
//   tape(beat, kit)                a beat as one recording, to be cut
//
// An event keeps `src`, the place in the text that wrote it, through every
// change: that is how a page lights what sounds.

import { Q, ZERO, q, least, mod, most } from "./time.js";

/** The most events one phrase may hold: a loop gone wrong is told, not waited for. */
const MOST = 50000;

/** An event from `a` to `b` of the way through it, its gestures with it: what is cut in two is played as it would have been. */
export const part = (e, a, b) => (e.how ? { ...e, how: Object.fromEntries(Object.entries(e.how).map(([name, { points, from, to }]) => [name, { points, from: from + (to - from) * a, to: from + (to - from) * b }])) } : e);

export class Phrase {
  constructor(events, len) {
    this.len = q(len);
    if (!(this.len >= 0)) throw new RangeError(`a phrase cannot last ${this.len} beats`);
    if (events.length > MOST) throw new RangeError(`a phrase of ${events.length} events is too long`);
    this.events = Object.freeze(events.map(Object.freeze));
    Object.freeze(this);
  }

  /** Each event changed, or left out where `f` gives nothing. */
  map(f) {
    return new Phrase(this.events.map((e, i, all) => f(e, i, all)).filter(Boolean), this.len);
  }
  filter(f) { return new Phrase(this.events.filter(f), this.len); }
  with(more) { return this.map((e) => ({ ...e, ...more })); }

  // ---- Time ----
  late(beats) { return this.map((e) => ({ ...e, at: e.at.plus(beats) })).lasting(this.len.plus(beats)); }
  lasting(beats) { return new Phrase(this.events, beats); }

  /** From one beat to another. What is held into it is struck again there. */
  slice(from, to = this.len) {
    [from, to] = [most(q(from), ZERO), q(to)];
    const events = [];
    for (const e of this.events) {
      const end = e.at.plus(e.dur);
      if (e.at >= to || end <= from || (e.hit && e.at < from)) continue;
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
  /** A hit's or a tape's speed, by so many semitones. */
  pitch(semis) { return this.map((e) => ({ ...e, rate: (e.rate ?? 1) * 2 ** (semis / 12) })); }
  /** A tape heard through too few numbers: every so many samples one. */
  crush(n) { return this.map((e) => (e.tape ? { ...e, crush: n } : e)); }
  /** A tape so many times slower and as high as it was, by grains of so many seconds. */
  slow(k, grain = 0.05) { return this.map((e) => (e.tape ? { ...e, slow: (e.slow ?? 1) * k, grain } : e)); }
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
  how(gestures) {
    return this.map((e) => ({ ...e, how: { ...e.how, ...Object.fromEntries(Object.entries(gestures).map(([name, points]) => [name, { points, from: e.at / this.len, to: e.at.plus(e.dur) / this.len }])) } }));
  }

  // ---- Chords ----
  roots() {
    return this.map(({ chord, ...e }) => (chord ? { ...e, degree: chord[0] } : e));
  }
  /** Each chord one note at a time. */
  arp(step = 1 / 2, order = [0, 1, 2, 3, 2, 1]) {
    step = q(step);
    const events = [];
    for (const { chord, ...e } of this.events) {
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

const NOTE = /^(\^)?(-?\d+)([#b])?('+|,+)?(?::([\d./]+))?((?:!|~|>-?\d+|\*[\d./]+|@[a-z]+)*)$/;
const REST = /^[-.](?::([\d./]+))?$/;

/**
 * Degrees of the key: `5:3/2` lasts three halves of a beat (one if it says
 * nothing), `'` and `,` are an octave up and down, `#` and `b` a semitone.
 * `!` is struck hard, `~` slides into the next note, `>-12` bends by so many
 * semitones, `*3` wobbles three times a beat, `@bite` says how a mouth goes,
 * `^1` counts from the chord.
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
    const m = NOTE.exec(word);
    if (!m) throw new SyntaxError(`notes cannot read "${word}" in \`${text.trim()}\``);
    const [, over, degree, sharp, octaves, lasts, marks] = m;
    const [hard, slide] = [marks.includes("!"), marks.includes("~")];
    const [bend, wob, tone] = [/>(-?\d+)/, /\*([\d./]+)/, /@([a-z]+)/].map((x) => x.exec(marks)?.[1]);
    const dur = q(lasts ?? 1);
    const e = { at, dur, degree: Number(degree), vel: hard ? 1 : 0.75, src: { text, from, to: from + word.length } };
    if (over) e.over = true;
    if (sharp) e.semis = sharp === "#" ? 1 : -1;
    if (octaves) e.oct = octaves[0] === "'" ? octaves.length : -octaves.length;
    if (hard) e.hard = true;
    if (slide) e.slide = true;
    if (bend) e.bend = Number(bend);
    if (wob) e.wob = Number(q(wob));
    if (tone) e.tone = tone;
    events.push(e);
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
    const src = { text, from: i, to: i + 1 };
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

const NUMERALS = ["i", "ii", "iii", "iv", "v", "vi", "vii"];

/** Chords of the key by their numerals (`i VI | iv v7`); the key says which are minor. */
const harmony = (beats) => (strings, ...values) => {
  const { text, found } = words(strings, values);
  const bars = [[]];
  for (const w of found) w.word === "|" ? bars.push([]) : bars.at(-1).push(w);
  const events = [];
  bars.forEach((bar, k) => bar.forEach(({ word, from }, i) => {
    const m = /^([ivIV]+)(7|9|sus2|sus4|5)?$/.exec(word);
    const root = m ? NUMERALS.indexOf(m[1].toLowerCase()) + 1 : 0;
    if (!root) throw new SyntaxError(`chords cannot read "${word}" in \`${text.trim()}\``);
    const over = { 7: [0, 2, 4, 6], 9: [0, 2, 6, 8], sus2: [0, 1, 4], sus4: [0, 3, 4], 5: [0, 4, 7] }[m[2]] ?? [0, 2, 4];
    const dur = q(beats).over(bar.length);
    events.push({
      at: q(beats).times(k).plus(dur.times(i)), dur, vel: 0.7,
      chord: over.map((d) => root + d), src: { text, from, to: from + word.length },
    });
  }));
  return new Phrase(events, q(beats).times(bars.length));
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
 * for the eye. The shorter rows go round until the longest is over.
 */
export function hits(rows, step = 1 / 4) {
  step = q(step);
  const read = Object.entries(rows).map(([hit, text]) => {
    const events = [];
    let at = ZERO;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === " " || c === "|") continue;
      const src = { text, from: i, to: i + 1 };
      if (c in STROKES) events.push({ at, dur: step, hit, vel: STROKES[c], src });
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

/**
 * A beat played by a kit and recorded: one event to be cut, turned round and
 * sped up. Recorded at `bpm`, it is played as fast as the song is, and as high.
 */
export function tape(beat, kit, { bpm = null, worn = 0.4, room = 0.3 } = {}) {
  const reel = Object.freeze({ beat, kit, bpm, worn, room });
  return new Phrase([{ at: ZERO, dur: beat.len, tape: reel, from: 0, rate: 1, rev: false, vel: 1 }], beat.len);
}

export { Q };
