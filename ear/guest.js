// A song somebody has dropped, got ready: made even, taken apart, listened to; and then what of it a program is told, and what a tape machine is given.

import { SCALES, cleaned, listen } from "./listen.js";
import { listened } from "./places.js";
import { guessed } from "./split.js";
import { taped } from "./tape.js";
import { tuneOf } from "./tune.js";

const RATE = 48000, LONGEST = 480, SHORTEST = 16;
/** What takes long is a generator that says how far it is. */
function through(work, tell, from, to) { for (let now; ;) { now = work.next(); if (now.done) return now.value; tell(from + (to - from) * Math.min(1, now.value ?? 0)); } }
/** As much of a sound as is used: eight minutes; what is very short goes round. */
function fitting(x, kind = Float32Array) {
  const most = LONGEST * RATE, n = Math.min(x.length, most), times = n < SHORTEST * RATE ? Math.ceil((SHORTEST * RATE) / Math.max(1, n)) : 1, out = new kind(n * times);
  for (let i = 0; i < times; i++) out.set(x.subarray(0, n), i * n);
  return out;
}
const power = ({ l, r }, by = 7) => { let s = 0; for (let i = 0; i < l.length; i += by) s += l[i] * l[i] + r[i] * r[i]; return s / Math.max(1, l.length / by); };

/**
 * Beats as somebody nods to them: each on the line through those about it, for a soft stroke may come early or late and the beat does not. Who lies far off has little to say; so the tempo may still turn within a few beats. A machine's stay where they are.
 */
export function evened(beats) {
  const all = Array.from(beats), far = 8;
  let now = all, sure = all.map(() => 1);
  for (let turn = 0; turn < 4; turn++) {
    now = all.map((_, i) => {
      let [w, x, y, xx, xy] = [0, 0, 0, 0, 0];
      for (let j = Math.max(0, i - far); j <= Math.min(all.length - 1, i + far); j++) { const u = j - i, v = all[j] - all[i], g = sure[j] * Math.exp(-0.5 * (u / 3.2) ** 2); w += g; x += g * u; y += g * v; xx += g * u * u; xy += g * u * v; }
      const d = w * xx - x * x;
      return all[i] + (d > 1e-9 ? (y * xx - x * xy) / d : 0);
    });
    sure = all.map((b, i) => 1 / (1 + ((b - now[i]) / 500) ** 2));
  }
  // (Where the tempo springs no line goes through: there a beat is moved by a fiftieth of a second at most.)
  now = now.map((x, i) => all[i] + Math.max(-960, Math.min(960, x - all[i])));
  return Float64Array.from(now);
}

/**
 * `song` is `{ l, r }` at 48 kHz, `parts` nothing or `{ voice: { l, r }, drums: { l, r }, grain? }` in steps of `grain`. Gives `{ how, heard, tape, who }`: whether the voice was told apart ("net") or guessed at ("ear"), what is known of it, what a machine plays (`score.tape`), and what a program is told (`guest`). Its inputs stay as they are.
 */
export function prepared({ l, r = l }, parts = null, tell = () => {}) {
  return separated(studied({ l, r }, tell), parts, tell);
}

/** The immutable clock and cleaned song shared by both passes. */
export function studied({ l, r = l }, tell = () => {}) {
  const own = { l: fitting(l), r: fitting(r) }, raw = Float32Array.from({ length: 64 }, (_, i) => own.l[Math.floor(((i + 1) * own.l.length) / 66)]), whole = own.l.length;
  const clean = through(cleaned(own), tell, 0, 0.03), off = clean.l.byteOffset / 4, n = clean.l.length;
  // (How much louder it has been made: its parts have to be by as much, or nothing would be left when they are taken from it.)
  let gain = 1, most = 0; raw.forEach((x, i) => { if (Math.abs(x) > most) { most = Math.abs(x); gain = own.l[Math.floor(((i + 1) * whole) / 66)] / x; } });
  const grid = through(listen(clean), tell, 0.03, 0.4); grid.beats = evened(grid.beats);
  return { clean, grid, off, n, gain };
}

/** The lead, words and places with either the guess or the finished stems. */
export function separated({ clean, grid, off, n, gain }, parts, tell = () => {}) {
  const cut = (x) => (x.length >= off + n ? x : fitting(x, x.constructor)).subarray(off, off + n);
  const told = parts && { voice: { l: cut(parts.voice.l), r: cut(parts.voice.r) }, drums: { l: cut(parts.drums.l), r: cut(parts.drums.r) }, grain: (parts.grain ?? 1) * gain };
  // (A net knows singers only: where it has found nobody, he who leads is guessed at.)
  const nobody = told && power(told.voice) * told.grain ** 2 < 0.004 * power(clean), guess = !told || nobody ? guessed(clean, (x) => tell(0.4 + 0.25 * x)) : null;
  const pieces = told && nobody ? { voice: { l: guess.voice.l.map((x) => x / told.grain), r: guess.voice.r.map((x) => x / told.grain) }, drums: told.drums, grain: told.grain } : told ?? guess;
  const tape = taped(clean, pieces), heard = listened(tape, grid, (x) => tell(0.65 + 0.25 * x));
  if (nobody) heard.somebody = Math.min(heard.somebody, 0.3);
  const tune = heard.somebody > 0.35 ? tuneOf(tape.v, heard) : [];
  tell(1);
  return { how: told ? "net" : "ear", heard, tape: { ...tape, beats: Float64Array.from(heard.beats), first: heard.first, tuning: heard.tuning, gains: heard.gains, hits: heard.hits, ...syllables(heard, tune) }, who: guestOf(heard, tune) };
}
/** Her syllables, for who plays on them: `words`, each `{ from, long, midi, sure, hook }` in her beats, and which part of the tape they are on, `who`. Of a song that nobody sings it is whoever leads, on all but the voice and the drums. */
function syllables({ key, bars, places, tops, first }, tune) {
  const scale = SCALES[key.mode], midi = (d) => 60 + key.tonic + scale[(((d - 1) % 7) + 7) % 7] + 12 * Math.floor((d - 1) / 7), from = 4 * (places.hook.bar - 1), inside = (b) => b >= from - 1 && b < from + 32;
  if (tune.length > bars / 4) return { who: "voice", words: tune.map(([a, b, d, m = 1]) => ({ from: a, long: b, midi: midi(d), sure: Math.min(1, 0.4 + m), hook: inside(a) })) };
  const words = []; for (let h = 0; h < 8 * bars; h++) { const d = tops[2 * first + h] ?? 0, last = words.at(-1); if (!d) continue; if (last && last.midi === midi(d) && last.from + last.long === h / 2) last.long += 1 / 2; else words.push({ from: h / 2, long: 1 / 2, midi: midi(d), sure: 0.5, hook: inside(h / 2) }); }
  return { who: "bed", words };
}
/** What a program is told of a song: numbers and words, a few thousand of them. */
export function guestOf({ bpm, bars, key, first, each, places, words, hits, tops, tuning }, tune) {
  const halves = 8 * bars, from = 2 * first, near = (x) => Math.round(100 * x) / 100, lead = [];
  if (tune.length > bars / 4) lead.push(...tune.map(([a, b, d]) => [a, b, d]));
  else for (let h = 0; h < halves; h++) { const d = tops[from + h] ?? 0, last = lead.at(-1); if (!d) continue; if (last && last[2] === d && last[0] + last[1] === h / 2) last[1] += 1 / 2; else lead.push([h / 2, 1 / 2, d]); }
  // Where she sings by herself she has to sing, and where it ends something has to sound.
  const sure = { ...Object.fromEntries(Object.entries(places).map(([name, { bar }]) => [name, bar])) }, best = (long, worth) => { let top = -Infinity, at = 0; for (let b = 0; b + long <= bars || !b; b++) { const own = each.slice(b, b + long), x = worth(own, b); if (x > top) { top = x; at = b; } } return at + 1; };
  sure.aloud = best(Math.min(8, bars), (own, b) => own.reduce((a, x) => a + Math.min(0.6, x.sung), 0) + 2 * Math.min(...own.map((x) => Math.min(0.4, x.sung))) + (b % 4 ? 0 : 0.4) + (b % 2 ? 0 : 0.2));
  sure.end = best(Math.min(4, bars), (own, b) => (own.every((x) => x.loud > -14) ? b : b - 1000));
  return {
    bpm: bpm * 2 ** (-tuning / 12), bars, key, chords: each.map((b) => b.chord), words: Array.from({ length: halves }, (_, h) => near(words[from + h] ?? 0)), places: sure,
    heard: { voice: lead, band: each.map((b, i) => [4 * i, 4, b.chord]), drums: Array.from({ length: halves }, (_, h) => h).filter((h) => (hits[from + h] ?? 0) > 0.4).map((h) => [h / 2, 1 / 2, { [h % 4 === 2 ? "snare" : "kick"]: true }]) },
  };
}
