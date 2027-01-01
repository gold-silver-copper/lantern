// Takes what is struck out of what sings. In a transform a held note is a line along time and
// a stroke is a line across all pitches: of each point of it one asks whether it stands out
// more from its neighbours in time or in pitch (Fitzgerald's medians, 2010). A drum in the
// track would fight with the breaks; so where they play there is less of it.
// And takes whoever leads out of what is under him: a voice stands in the middle of a record,
// holds notes, and does not do the same in the next bar as in this one, while a band does (after
// Rafii and Pardo, 2012). So a point that is not there in the bars most like this one is his.
// Only those places are worked on that a remix has any use for.

import { clamp } from "../players/dsp.js";
import { Fft, hann } from "./fft.js";

const N = 4096, HOP = N / 4, BINS = N / 2 + 1, HALF = 8;
/** A track is worked on in pieces of so many samples, each on its own, and each has a little of the next (`OVER`) so that one can read across. */
const PIECE = 48000 * 4, OVER = 4;

/**
 * How a singer is told from his band: between which two values of being in the middle, and of not being there in the bars most like
 * this one, he comes in; how much is let in of what the band does have; and between which pitches he is.
 */
export const TOLD = { middle: [0, 0.6], alone: [0.1, 0.5], shared: 0.3, range: [150, 230, 9000, 12000] };
/** The middle one of each and its `HALF` neighbours either way: `n` numbers from `at`, `by` apart. */
export function medians(x, at, by, n, half, out, to, step) {
  const size = 2 * half + 1, s = new Float32Array(size), value = (i) => x[at + clamp(i, 0, n - 1) * by];
  for (let j = 0; j < size; j++) s[j] = value(j - half);
  s.sort();
  for (let i = 0; i < n; i++) {
    out[to + i * step] = s[half];
    const old = value(i - half), next = value(i + half + 1);
    let k = 0;
    while (s[k] !== old) k++;
    if (next > old) while (k < size - 1 && s[k + 1] < next) { s[k] = s[k + 1]; k++; } else while (k > 0 && s[k - 1] > next) { s[k] = s[k - 1]; k--; }
    s[k] = next;
  }
}

/** What is struck in some pieces of a track (`l`, `r`), and who leads in them (`vl`, `vr`), all in steps of `grain`. `clean`: it was a net that told them apart (parts.js), and there is nothing else in either. */
export class Strokes {
  constructor(regions, share, clean = false) { this.regions = regions; this.share = share; this.clean = clean; }
  /** The piece that has a sample, or one that has none. */
  near(k) { const r = this.regions.get(Math.floor(k / PIECE)); return r ?? NONE; }
  /** The voice from one sample to another, as it stands in the middle; or a side of what is struck. */
  part(what, from, to) { return Float32Array.from({ length: to - from }, (_, i) => { const r = this.near(from + i), k = from + i - r.from; return r === NONE ? 0 : r.grain * (what === "lead" ? 0.5 * (r.vl[k] + r.vr[k]) : r[what][k]); }); }
}
const NOBODY = new Float32Array(4), NONE = { from: 0, size: 0, grain: 1, l: NOBODY, r: NOBODY, vl: NOBODY, vr: NOBODY };
export const NOTHING = new Strokes(new Map(), 0);

/**
 * `spans` are `[from, to]` in samples. `share` is how much of what is there is struck, 0 to 1. `heard` knows
 * which bars are like which; without it, or in a track of a few bars, nobody leads. `kept` are the pieces that
 * were worked out for this track before: they are used again, and the new ones are put with them.
 */
export function* struckOf({ l, r }, spans, heard = null, kept = new Map()) {
  const wanted = new Set();
  for (const [a, b] of spans) for (let k = Math.max(0, Math.floor((Math.min(a, b) - 2400) / PIECE)); k * PIECE < Math.min(l.length, Math.max(a, b) + 2400); k++) wanted.add(k);
  const all = [...wanted].filter((k) => !kept.has(k)).sort((a, b) => a - b).map((k) => [k, k * PIECE - OVER, (k + 1) * PIECE + OVER]);
  const whole = all.reduce((n, [, a, b]) => n + b - a, 0), fft = new Fft(N), window_ = hann(N), re = new Float64Array(N), im = new Float64Array(N);
  const load = (at) => { for (let i = 0; i < N; i++) { const k = at + i, there = k >= 0 && k < l.length; re[i] = there ? l[k] * window_[i] : 0; im[i] = there ? r[k] * window_[i] : 0; } fft.run(re, im); };
  // Two other places in one transform, and how much of each pitch is in both sides of them.
  const re2 = new Float64Array(N), im2 = new Float64Array(N), others = Array.from({ length: 4 }, () => new Float32Array(BINS)), lead = new Float32Array(BINS), mr = new Float64Array(BINS), mi = new Float64Array(BINS);
  const beside = (a, b, x, y) => {
    for (let i = 0; i < N; i++) { const p = a + i, q = b + i; re2[i] = p >= 0 && p < l.length ? 0.5 * (l[p] + r[p]) * window_[i] : 0; im2[i] = q >= 0 && q < l.length ? 0.5 * (l[q] + r[q]) * window_[i] : 0; }
    fft.run(re2, im2);
    for (let i = 0; i < BINS; i++) { const j = (N - i) % N; x[i] = 0.5 * Math.hypot(re2[i] + re2[j], im2[i] - im2[j]); y[i] = 0.5 * Math.hypot(im2[i] + im2[j], re2[i] - re2[j]); }
  };
  const ramp = (x, from, to) => clamp((x - from) / (to - from), 0, 1);
  // (Nobody sings under 150 Hz, and what is over 10 kHz is breath and brass.)
  const range = Float32Array.from({ length: BINS }, (_, i) => { const f = (i * 48000) / N; return ramp(f, TOLD.range[0], TOLD.range[1]) * (1 - ramp(f, TOLD.range[2], TOLD.range[3])); });
  let done = 0;
  for (const [k, a, b] of all) {
    const voice = new Float32Array(b - a), region = { from: a, size: b - a, grain: 1, l: new Float32Array(b - a), r: new Float32Array(b - a), vl: voice, vr: voice, hits: 0, sum: 0 };
    const from = a, to = b, first = Math.ceil((from - N + 1) / HOP) - HALF, many = Math.floor((to - 1) / HOP) + HALF - first + 1;
    const size = new Float32Array(many * BINS), held = new Float32Array(many * BINS), row = new Float32Array(BINS), spectra = new Float32Array(many * 2 * N);
    // (Both sides in one transform. What one mask does to it, it does to either side.)
    for (let t = 0; t < many; t++) {
      load((first + t) * HOP);
      spectra.set(re, t * 2 * N); spectra.set(im, (t * 2 + 1) * N);
      for (let i = 0; i < BINS; i++) { const j = (N - i) % N; size[t * BINS + i] = Math.sqrt(re[i] ** 2 + im[i] ** 2 + re[j] ** 2 + im[j] ** 2); }
      if (t % 16 === 0) yield (done + (0.3 * t * (to - from)) / many) / whole;
    }
    for (let i = 0; i < BINS; i++) { medians(size, i, BINS, many, HALF, held, i, BINS); if (i % 64 === 0) yield (done + (0.3 + (0.3 * i) / BINS) * (to - from)) / whole; }
    for (let t = HALF; t < many - HALF; t++) {
      const at = (first + t) * HOP;
      re.set(spectra.subarray(t * 2 * N, (t * 2 + 1) * N)); im.set(spectra.subarray((t * 2 + 1) * N, (t * 2 + 2) * N));
      medians(size, t * BINS, 1, BINS, HALF, row, 0, 1);
      const twins = heard?.twins(at + N / 2) ?? [];
      if (twins.length) { beside(twins[0] - N / 2, twins[1] - N / 2, others[0], others[1]); beside(twins[2] - N / 2, twins[3] - N / 2, others[2], others[3]); }
      for (let i = 0; i < BINS; i++) {
        const p = row[i] ** 2, h = 1.4 * held[t * BINS + i] ** 2, m = p / (p + h + 1e-12), j = (N - i) % N;
        if (twins.length) {
          const lr = 0.5 * (re[i] + re[j]), li = 0.5 * (im[i] - im[j]), rr = 0.5 * (im[i] + im[j]), ri = 0.5 * (re[j] - re[i]);
          mr[i] = 0.5 * (lr + rr); mi[i] = 0.5 * (li + ri);
          const own = Math.hypot(mr[i], mi[i]), [w, x, y, z] = [others[0][i], others[1][i], others[2][i], others[3][i]];
          // (The middle of four: all of them, but for the least and the most.)
          const usual = 0.5 * (w + x + y + z - Math.min(w, x, y, z) - Math.max(w, x, y, z)), middle = (2 * (lr * rr + li * ri)) / (lr * lr + li * li + rr * rr + ri * ri + 1e-12);
          lead[i] = ramp(middle, ...TOLD.middle) * (TOLD.shared + (1 - TOLD.shared) * ramp((own - usual) / (own + 1e-9), ...TOLD.alone)) * range[i] * (1 - m);
        }
        re[i] *= m; im[i] *= m;
        if (j !== i) { re[j] *= m; im[j] *= m; }
      }
      fft.run(im, re);
      // (Four windows, twice each, add up to one and a half.)
      for (let i = Math.max(0, from - at); i < Math.min(N, to - at); i++) { const g = window_[i] / (1.5 * N), k = at + i - a; region.l[k] += re[i] * g; region.r[k] += im[i] * g; }
      if (twins.length) {
        re2.fill(0); im2.fill(0);
        // (Evened out over three pitches, or it would chirp.)
        for (let i = 1; i < BINS - 1; i++) { const g = 0.25 * lead[i - 1] + 0.5 * lead[i] + 0.25 * lead[i + 1]; re2[i] = re2[N - i] = mr[i] * g; im2[i] = mi[i] * g; im2[N - i] = -im2[i]; }
        fft.run(im2, re2);
        for (let i = Math.max(0, from - at); i < Math.min(N, to - at); i++) voice[at + i - a] += (re2[i] * window_[i]) / (1.5 * N);
      }
      if (t % 16 === 0) yield (done + (0.6 + (0.4 * t) / many) * (to - from)) / whole;
    }
    done += to - from;
    for (let i = OVER; i < region.size - OVER && a + i < l.length; i++) { region.hits += region.l[i] ** 2 + region.r[i] ** 2; region.sum += l[a + i] ** 2 + r[a + i] ** 2; }
    kept.set(k, region);
  }
  let [hits, sum] = [0, 0];
  for (const k of wanted) { hits += kept.get(k).hits; sum += kept.get(k).sum; }
  return new Strokes(kept, sum ? hits / sum : 0, !!kept.get([...wanted][0])?.clean);
}

/** How much of all that sounds must be voice, over two seconds or over half of one, before it is held for one that sings: from none of it to all. */
const SINGS = [0.01, 0.04];
/**
 * A net knows singers, and finds nobody in a piece where a horn or a synth leads. So where none sings, whoever is guessed to lead (above)
 * (`lead`, of `guessed`) is put in the voice's place in `parts`.
 */
function led({ l, r }, { vl, vr, grain }, lead) {
  const step = 4800, many = Math.ceil(l.length / step) + 1, voice = new Float64Array(many + 1), all = new Float64Array(many + 1);
  for (let c = 0; c < many; c++) {
    let [v, a] = [0, 0];
    for (let i = c * step; i < Math.min(l.length, (c + 1) * step); i += 3) { v += (vl[i] * grain) ** 2 + (vr[i] * grain) ** 2; a += l[i] ** 2 + r[i] ** 2; }
    voice[c + 1] = voice[c] + v; all[c + 1] = all[c] + a;
  }
  const sings = Float32Array.from({ length: many }, (_, c) => { const much = (far) => { const a = Math.max(0, c - far), b = Math.min(many, c + far + 1); return (voice[b] - voice[a]) / (all[b] - all[a] + 1e-9); }; return clamp((Math.max(much(10), much(2)) - SINGS[0]) / (SINGS[1] - SINGS[0]), 0, 1); });
  for (let i = 0; i < l.length; i++) {
    const c = Math.floor(i / step), own = 1 - (sings[c] + (sings[c + 1] - sings[c]) * (i / step - c)), x = own * lead[i];
    if (x) { vl[i] = Math.max(-32767, Math.min(32767, vl[i] + x)); vr[i] = Math.max(-32767, Math.min(32767, vr[i] + x)); }
  }
}
/** Whoever leads in a whole track, as it is guessed, in steps of `grain`. (A piece at a time, and nothing else of it is kept: that would be too much.) */
export function* guessed(track, heard, grain) {
  const n = track.l.length, pieces = Math.ceil(n / PIECE), lead = new Int16Array(n);
  for (let k = 0; k < pieces; k++) {
    const from = k * PIECE, to = Math.min(n, from + PIECE), work = struckOf(track, [[from + 2400, from + PIECE - 2400]], heard);
    let now;
    while (!(now = work.next()).done) yield (k + now.value) / pieces;
    const { vl, from: at } = now.value.regions.get(k);
    for (let i = from; i < to; i++) lead[i] = Math.max(-32767, Math.min(32767, vl[i - at] / grain));
  }
  return lead;
}

/** Puts what a net has told apart (parts.js) in the place of what would be worked out here. */
function given({ l, r }, { vl, vr, dl, dr, grain }, kept) {
  const whole = { from: 0, size: l.length, grain, l: dl, r: dr, vl, vr, clean: true, hits: 0, sum: 0 };
  for (let i = 0; i < l.length; i += 7) { whole.hits += (dl[i] * grain) ** 2 + (dr[i] * grain) ** 2; whole.sum += l[i] ** 2 + r[i] ** 2; }
  for (let k = 0; k * PIECE < l.length + PIECE; k++) kept.set(k, whole);
}

/**
 * Has a whole track told apart, and writes down where in it somebody sings: `heard.sung`, how loud whoever leads is in each cell. Who
 * writes a remix can then cut where he takes breath, and take his words where he has any.
 */
export function* told(track, heard, kept, parts = null, lead = null) {
  if (parts) { led(track, parts, lead ?? (yield* guessed(track, heard, parts.grain))); given(track, parts, kept); }
  const strokes = yield* struckOf(track, [[0, heard.frames]], heard, kept), { beats } = heard, cells = heard.loud.length, sung = new Float32Array(cells), per = cells / (beats.length - 1);
  for (let c = 0; c < cells; c++) {
    const b = Math.floor(c / per), long = (beats[b + 1] - beats[b]) / per, from = Math.round(beats[b] + (c % per) * long), lead = strokes.part("lead", Math.max(0, from), Math.max(1, Math.min(heard.frames, Math.round(from + long))));
    let e = 0;
    for (const x of lead) e += x * x;
    sung[c] = Math.sqrt(e / Math.max(1, lead.length));
  }
  heard.sung = sung;
  return heard;
}
