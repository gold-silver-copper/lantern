// A song that somebody has brought, made ready: on a tape with its own beats laid over it, for who plays it; and as what is known of it, for who writes a program from it. That is all numbers and words, and
// so it may go where texts are run, while the song itself does not.

import { KINDS, SCALES } from "./chords.js";
import { RATE, LONGEST } from "./file.js";
import { HOP, standing, strokes } from "./beat.js";
import { hear } from "./hear.js";
import { at, clamp, middle, quantile, rms } from "./looks.js";
import { taped } from "./tape.js";

/** The fewest seconds that can be taken apart: what is shorter goes round. */
const SHORTEST = 16;
/** How loud each of the tape is while it is heard (RMS), so that one song is as loud as another. */
const LOUD = { all: 0.2, voice: 0.15, drums: 0.17, bed: 0.13, band: 0.16, groove: 0.16 };

/** So long as it has to be, and no longer than it is listened to. */
const fitted = (x) => {
  if (x.length > LONGEST * RATE) return x.subarray(0, LONGEST * RATE);
  if (!x.length || x.length >= SHORTEST * RATE) return x;
  const n = Math.ceil((SHORTEST * RATE) / x.length), out = new x.constructor(x.length * n);
  for (let i = 0; i < n; i++) out.set(x, i * x.length);
  return out;
};
/** How loud something is while it sounds at all. */
const sounding = (x) => { const each = 4800, all = []; for (let i = 0; i + each <= x.length; i += each) all.push(rms(x, i, i + each)); const top = quantile(all, 0.95), on = all.filter((y) => y > 0.15 * top); return on.length ? Math.sqrt(on.reduce((s, y) => s + y * y, 0) / on.length) : 0; };

/**
 * `song` is `{ l, r }` at 48 kHz, `parts` `{ voice: { l, r }, drums: { l, r } }` as a net has told them apart, or nothing: then they are guessed at. Gives `{ tape, his }`: the tape for the players, and all that
 * is known of the song. `tell(part, words)` hears how far it is.
 */
export function prepared({ l, r = l }, parts = null, tell = () => {}) {
  const song = { l: fitted(l), r: l === r ? fitted(l) : fitted(r) }, own = parts && { voice: { l: fitted(parts.voice.l), r: fitted(parts.voice.r) }, drums: { l: fitted(parts.drums.l), r: fitted(parts.drums.r) } };
  const heard = hear(song, own, tell), { beats, bars, meter, grid, tune } = heard, first = bars[0], who = heard.sung ? "voice" : "bed";
  const tape = taped(heard.song, { voice: heard.voice, drums: heard.drums }), less = (...w) => middle(heard.song, ...w);
  const sides = { all: middle(heard.song), voice: middle(heard.voice), drums: middle(heard.drums), bed: less(heard.voice, heard.drums), band: less(heard.voice), groove: less(heard.drums) };
  const gains = Object.fromEntries(Object.entries(sides).map(([k, x]) => { const is = sounding(x); return [k, is > 1e-4 ? clamp(LOUD[k] / is, 0.2, k === "voice" || k === "all" ? 6 : 4) : 0]; }));
  // (Where the song itself is struck, by its halves of a beat: there the tape is laid on our beat anew.)
  const row = standing(strokes(rms(sides.drums) > 0.05 * rms(sides.all) ? sides.drums : sides.all).all), halves = Float32Array.from({ length: 2 * beats.length }, (_, h) => { const k = h >> 1, a = beats[Math.min(k, beats.length - 1)], b = beats[Math.min(k + 1, beats.length - 1)], f = (h & 1 ? (a + b) / 2 : a) / HOP; return Math.max(at(row, f - 2), at(row, f - 1), at(row, f), at(row, f + 1), at(row, f + 2)); }), top = quantile(halves, 0.985) || 1;
  const form = heard.form, place = (p) => ({ bar: Math.round((p.beat - first) / meter) + 1, beat: p.beat - first, bars: p.bars }), hook = form.hook, inside = (b) => b >= hook.beat - 1 && b < hook.beat + 8 * meter;
  const words = tune.filter((e) => e.sure > 0.2 && e.long / grid >= 1 / 4).map((e) => ({ from: e.at / grid - first, long: e.long / grid, midi: e.midi, sure: Math.round(100 * e.sure) / 100, hook: inside(e.at / grid) }));
  Object.assign(tape, { beats: Float64Array.from(beats), first, tuning: clamp(heard.tuning, -0.5, 0.5), gains, hits: halves.map((x) => Math.min(1, x / top)), words, who });
  const his = {
    bpm: heard.bpm, seconds: heard.seconds, meter, beats: beats.length - 1 - first, tonic: heard.key.tonic, mode: heard.key.mode, minor: heard.key.minor, tuning: heard.tuning, sung: heard.sung, guess: heard.guess, threefold: heard.threefold, sure: heard.sure,
    chords: heard.chords.slice(first).map(({ root, kind, sure }) => [root, kind, Math.round(100 * sure) / 100]), tune: words,
    places: Object.fromEntries(["hook", "verse", "other", "quiet", "again"].map((k) => [k, place(form[k])])), loud: Array.from(heard.loud.slice(first), (x) => Math.round(1000 * x) / 1000), sings: Array.from(heard.sings.slice(first), (x) => Math.round(100 * x) / 100),
    kick: heard.pattern.kick, snare: heard.pattern.snare,
  };
  return { tape, his };
}
export { KINDS, SCALES };
