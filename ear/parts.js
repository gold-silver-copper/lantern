// Takes a band apart. SCNet (Tong and others, 2024) has heard some hundred songs and the tracks they were mixed from, and says of
// each point of a spectrum how much of it is drums, bass, voice and the rest. What it needs round it is here: a song goes
// in eleven seconds at a time, each a little over the next, at the rate it learnt at, and comes back as its voice and its drums.

import { Fft } from "./fft.js";
import { RATE, Resampler } from "./file.js";

/** The rate it was taught at, and what it is given at once: so many samples, filled up to whole steps, as so many looks of so many pitches. */
const OWN = 44100, LONG = 485100, N = 4096, HOP = 1024, LOOKS = 476, BINS = N / 2 + 1, MIDDLE = N / 2;
/** Samples two pieces share, over which one goes into the other. */
const LAP = 44100, STEP = LONG - LAP;
/** How long the net is let begin with a piece, in ms. */
const BEGINS = 100;
/** Its parts, in its order: drums, bass, other, voice; and those that are asked for. */
const DRUMS = 0, VOICE = 3;
/** A part is kept in 16 bits, for four sides of a whole song are much: a sample is so many of its steps. */
export const GRAIN = 1 / 8192;

/** A piece of two sides as what the net reads: `[left, its other half, right, its other half]`, pitch by pitch and look by look. */
export function looked(l, r, fft, out) {
  const re = new Float64Array(N), im = new Float64Array(N), size = LOOKS * HOP - HOP, one = BINS * LOOKS;
  // (Before its beginning and after its end it is read backwards.)
  const at = (x, i) => { const k = i < 0 ? -i : i >= size ? 2 * size - 2 - i : i; return x[k] ?? 0; };
  for (let t = 0; t < LOOKS; t++) {
    for (let i = 0; i < N; i++) { const k = t * HOP - MIDDLE + i; re[i] = at(l, k); im[i] = at(r, k); }
    fft.run(re, im);
    for (let f = 0; f < BINS; f++) {
      const g = (N - f) % N, k = f * LOOKS + t;
      out[k] = (re[f] + re[g]) / 128; out[one + k] = (im[f] - im[g]) / 128; out[2 * one + k] = (im[f] + im[g]) / 128; out[3 * one + k] = (re[g] - re[f]) / 128;
    }
  }
  return out;
}
/** One part of what it says, `[left, right]` as sound again. */
export function sounded(said, part, fft) {
  const re = new Float64Array(N), im = new Float64Array(N), l = new Float32Array(LONG), r = new Float32Array(LONG), one = BINS * LOOKS, from = 4 * part * one;
  for (let t = 0; t < LOOKS; t++) {
    for (let f = 0; f < BINS; f++) {
      const k = from + f * LOOKS + t, a = said[k], b = f % MIDDLE ? said[one + k] : 0, c = said[2 * one + k], d = f % MIDDLE ? said[3 * one + k] : 0, g = (N - f) % N;
      // (Both sides in one transform: the left is its real part, and the right its imaginary.)
      re[f] = a - d; im[f] = b + c; re[g] = a + d; im[g] = c - b;
    }
    fft.run(im, re);
    for (let i = Math.max(0, MIDDLE - t * HOP); i < N && t * HOP - MIDDLE + i < LONG; i++) { const k = t * HOP - MIDDLE + i; l[k] += re[i]; r[k] += im[i]; }
  }
  // Over each sample stand four looks, but for the first of all.
  for (let i = 0; i < LONG; i++) { const many = Math.min(4, 3 + Math.floor(i / HOP)), last = Math.max(0, Math.ceil((i + MIDDLE + 1) / HOP) - LOOKS), g = 1 / (64 * (many - last)); l[i] *= g; r[i] *= g; }
  return [l, r];
}

/**
 * The voice and the drums of a track at 48 kHz, each side in 16 bits: `{ vl, vr, dl, dr }`. `run(spec)` is the net: it takes `[4, 2049, 476]` numbers and
 * promises `[16, 2049, 476]`. `tell` hears how far it is, 0 to 1.
 */
export function apart(song, run, tell = () => {}) {
  return assembled(song, (windows) => serial(windows, run), tell);
}

/** One session: let the next piece begin while the last is made sound of. */
export async function* serial(windows, run) {
  const fft = new Fft(N), spec = new Float32Array(4 * BINS * LOOKS);
  const ask = async ([l, r]) => run(looked(l, r, fft, spec));
  let next = ask(windows[0]);
  for (let i = 0; i < windows.length; i++) {
    const said = await next;
    if (windows[i + 1]) { next = ask(windows[i + 1]); next.catch(() => {}); await new Promise((done) => setTimeout(done, BEGINS)); }
    yield [...sounded(said, VOICE, fft), ...sounded(said, DRUMS, fft)];
  }
}

/** One CPU session. Its spectra never leave its worker. */
export function reader(run) {
  const fft = new Fft(N), spec = new Float32Array(4 * BINS * LOOKS);
  return async ([l, r]) => {
    looked(l, r, fft, spec);
    const said = sane(spec, await run(spec));
    return [...sounded(said, VOICE, fft), ...sounded(said, DRUMS, fft)];
  };
}

/** Only finished windows, in order, reach the overlap and the resampler. */
export async function assembled({ l, r }, pieces, tell) {
  const down = new Resampler(RATE, OWN, 2, Math.ceil((l.length * OWN) / RATE)), most = 1 << 16;
  for (let at = 0; at < l.length; at += most) down.push([l.subarray(at, at + most), r.subarray(at, at + most)]);
  const [a, b] = down.done(), up = new Resampler(OWN, RATE, 4, l.length, { kind: Int16Array, gain: 1 / GRAIN }), windows = [];
  for (let from = 0; from === 0 || from + LAP < a.length; from += STEP) windows.push([a.subarray(from, from + LONG), b.subarray(from, from + LONG)]);
  let carried = null, done = 0;
  for await (const now of pieces(windows)) {
    if (carried) now.forEach((x, s) => { for (let i = 0; i < LAP; i++) x[i] = carried[s][i] + (x[i] - carried[s][i]) * (i / LAP); });
    carried = now.map((x) => x.slice(STEP));
    up.push(now.map((x) => x.subarray(0, STEP)));
    if (++done < windows.length) tell(up.at / l.length, up.out, up.at);
  }
  up.push(carried);
  const [vl, vr, dl, dr] = up.done();
  tell(1);
  return { vl, vr, dl, dr };
}

/** What it says, if it can be true: the parts of a band are together about what it was: 0.74 alike as a rule, for each look at them is weighted otherwise than it was given. (There are chips that reckon wrong and do not say so.) */
export function sane(spec, said) {
  const one = spec.length;
  let [xy, xx, yy] = [0, 0, 0];
  for (let i = 0; i < one; i += 31) { const x = spec[i], y = said[i] + said[one + i] + said[2 * one + i] + said[3 * one + i]; xy += x * y; xx += x * x; yy += y * y; }
  if (!Number.isFinite(yy) || (xx > 1e-3 && !(xy > 0.4 * Math.sqrt(xx * yy)))) throw new Error("what it says cannot be true");
  return said;
}
