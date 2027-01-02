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
// Leakage follows the band. A quiet singer need only come through for a few phrases.
function sings(song, { voice, grain }) {
  const power = ({ l, r }, from) => {
    let s = 0;
    for (let i = from; i < Math.min(l.length, from + RATE / 4); i += 7) s += l[i] ** 2 + r[i] ** 2;
    return s;
  };
  let all = 0, part = 0, often = 0, n = 0;
  for (let i = 0; i < song.l.length; i += RATE / 4) {
    const a = power(song, i), v = power(voice, i) * grain ** 2;
    all += a; part += v; n++; if (v > 0.012 * a) often++;
  }
  return part > 0.004 * all || (part > 0.0005 * all && often > 0.045 * n);
}

// Where the two steady tempi on either side meet on a beat, recover the strokes lost in the turn.
function joined(beats, raw) {
  const line = (i, start) => {
    const row = beats.slice(i + start, i + start + 16), y = row.reduce((s, x) => s + x, 0) / 16;
    const pace = row.reduce((s, x, j) => s + (j - 7.5) * (x - y), 0) / 340;
    const error = Math.max(...row.map((x, j) => Math.abs(x - y - pace * (j - 7.5))));
    return { pace, error, at: y - pace * (start + 7.5) };
  };
  const out = Float64Array.from(beats);
  for (let i = 20; i + 28 <= beats.length; i++) {
    const a = line(i, -20), b = line(i, 12), pace = Math.min(a.pace, b.pace);
    if (Math.abs(a.pace - b.pace) < 0.055 * pace || Math.max(a.error, b.error) > 0.06 * pace) continue;
    if (Math.abs(a.at - b.at) > 0.06 * pace) continue;
    const at = (a.at + b.at) / 2, place = (k) => at + k * (k < 0 ? a.pace : b.pace);
    // A gradual drift can also fit both lines. Require a jump within a single bar, in the same direction.
    let leap = 0;
    for (let j = i - 5; j <= i + 5; j++) {
      const before = (raw[j] - raw[j - 2]) / 2, after = (raw[j + 2] - raw[j]) / 2;
      leap = Math.max(leap, (after - before) * Math.sign(b.pace - a.pace));
    }
    if (leap < 0.05 * pace) continue;
    let miss = 0;
    for (let k = -4; k < 12; k++) miss = Math.max(miss, Math.abs(beats[i + k] - place(k)));
    if (miss < 0.12 * pace || miss > 0.42 * pace) continue;
    for (let k = -4; k < 12; k++) out[i + k] = place(k);
    i += 15;
  }
  return out;
}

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
  return joined(now, all);
}

/**
 * `song` is `{ l, r }` at 48 kHz, `parts` nothing or `{ voice: { l, r }, drums: { l, r }, grain? }` in steps of `grain`. Gives `{ how, heard, tape, who }`: whether the voice was told apart ("net") or guessed at ("ear"), what is known of it, what a machine plays (`score.tape`), and what a program is told (`guest`). Its inputs stay as they are.
 */
export function prepared({ l, r = l }, parts = null, tell = () => {}) {
  return separated(studied({ l, r }, tell), parts, tell);
}

/** The song made even, and its clock as far as it is known before anybody has told its parts: what is shared by both passes. */
export function studied({ l, r = l }, tell = () => {}) {
  const own = { l: fitting(l), r: fitting(r) }, clean = through(cleaned(own), tell, 0, 0.03), off = clean.l.byteOffset / 4, n = clean.l.length;
  const grid = through(listen(clean), tell, 0.03, 0.4); grid.beats = evened(grid.beats);
  return { clean, grid, off, n };
}

/**
 * The lead, words and places with either the guess or the finished stems. With these its key and its first beat are listened for once more, in the band without the voice. But a take that is playing cannot change either: `kept`, the key it was begun in, has all of it told by that key and by the
 * clock of the first pass.
 */
export function separated({ clean, grid: first, off, n }, parts, tell = () => {}, kept = null) {
  const cut = (x) => (x.length >= off + n ? x : fitting(x, x.constructor)).subarray(off, off + n);
  const told = parts && { voice: { l: cut(parts.voice.l), r: cut(parts.voice.r) }, drums: { l: cut(parts.drums.l), r: cut(parts.drums.r) }, grain: (parts.grain ?? 1) * clean.gain };
  // (A net knows singers only: where it has found nobody, he who leads is guessed at.)
  const nobody = told && !sings(clean, told);
  let grid = first;
  if (kept) grid = Object.assign(Object.create(first), { kept }); else if (told && !nobody) { grid = through(listen(clean, told), tell, 0.03, 0.4); grid.beats = evened(grid.beats); }
  const guess = !told || nobody ? guessed(clean, (x) => tell(0.4 + 0.25 * x)) : null;
  const pieces = told && nobody ? { voice: { l: guess.voice.l.map((x) => x / told.grain), r: guess.voice.r.map((x) => x / told.grain) }, drums: told.drums, grain: told.grain } : told ?? guess;
  const tape = taped(clean, pieces), { line, ...heard } = listened(tape, grid, nobody, (x) => tell(0.65 + 0.25 * x));
  const tune = tuneOf(line, heard.key);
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
/** What a take that is playing is told once the stems are there: as it would be by `full`, if that has the same clock and the same key as `begun`; or it is listened for by those. Gives `{ who, lies }`: `lies` is where her syllables are on the tape, by that clock. */
export function toTake(source, begun, full, parts, tell) {
  const [a, b] = [begun, full], same = a.heard.key.tonic === b.heard.key.tonic && a.heard.key.mode === b.heard.key.mode && a.tape.first === b.tape.first && Math.abs(a.tape.tuning - b.tape.tuning) < 0.02 && a.tape.beats.length === b.tape.beats.length && a.tape.beats.every((x, i) => Math.abs(x - b.tape.beats[i]) < 48);
  const { who, tape } = same ? full : separated(source, parts, tell, a.heard.key);
  return { who, lies: { who: tape.who, words: tape.words } };
}
/** What a program is told of a song: numbers and words, a few thousand of them. */
export function guestOf({ bpm, bars, key, first, each, places, words, hits, tops, tuning, sung, somebody }, tune) {
  const halves = 8 * bars, from = 2 * first, near = (x) => Math.round(100 * x) / 100, lead = [];
  const sings = somebody > 0.35, active = (h) => sung[from + h] > 0.55 * somebody;
  let voiced = 0;
  if (sings) for (let h = 0; h < halves; h++) if (active(h)) voiced += 0.5;
  const sustained = tune.reduce((n, [, b]) => n + (b >= 0.5 ? b : 0), 0);
  const tuned = sings && sustained >= Math.max(1, voiced * 0.2);
  // Where a scream has no pitch the band follows its syllables on the chord's root.
  let next = 0, filling = false;
  for (let c = 0; c < halves * 2;) {
    const at = c / 4, h = c >> 1, note = tune[next];
    if (tuned && note && note[0] === at) {
      lead.push(note.slice(0, 3)); c += note[1] * 4; next++; filling = false; continue;
    }
    const d = sings ? active(h) && each[h >> 3].chord : tops[from + h];
    if (d) {
      const last = lead.at(-1), begins = sings && !(c % 2) && words[from + h] > 0.35;
      if (filling && !begins && last[2] === d) last[1] += 0.25;
      else lead.push([at, 0.25, d]);
    }
    filling = !!d; c++;
  }
  // Where she sings by herself she has to sing, and where it ends something has to sound.
  const sure = { ...Object.fromEntries(Object.entries(places).map(([name, { bar }]) => [name, bar])) }, best = (long, worth) => { let top = -Infinity, at = 0; for (let b = 0; b + long <= bars || !b; b++) { const own = each.slice(b, b + long), x = worth(own, b); if (x > top) { top = x; at = b; } } return at + 1; };
  sure.aloud = best(Math.min(8, bars), (own, b) => own.reduce((a, x) => a + Math.min(0.6, x.sung), 0) + 2 * Math.min(...own.map((x) => Math.min(0.4, x.sung))) + (b % 4 ? 0 : 0.4) + (b % 2 ? 0 : 0.2));
  // The height of it, where it is loudest for eight bars: that need not be what comes again. (A song keeps its greatest for late: of two as loud it is the later one.)
  sure.height = best(Math.min(8, bars), (own, b) => own.reduce((a, x) => a + x.loud, 0) / own.length + 0.15 * Math.min(10, Math.max(0, own[0].loud - (each[b - 1]?.loud ?? own[0].loud))) - (b % 4 ? 1.5 : 0) + (1.5 * b) / bars);
  sure.end = best(Math.min(4, bars), (own, b) => (own.every((x) => x.loud > -14) ? b : b - 1000));
  return {
    bpm: bpm * 2 ** (-tuning / 12), bars, key, tuned, chords: each.map((b) => b.chord), words: Array.from({ length: halves }, (_, h) => near(words[from + h] ?? 0)), places: sure,
    heard: { voice: lead, band: each.map((b, i) => [4 * i, 4, b.chord]), drums: Array.from({ length: halves }, (_, h) => h).filter((h) => (hits[from + h] ?? 0) > 0.4).map((h) => [h / 2, 1 / 2, { [h % 4 === 2 ? "snare" : "kick"]: true }]) },
  };
}
