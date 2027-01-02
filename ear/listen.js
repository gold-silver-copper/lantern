// Hears a track as somebody does who is about to cut it up: where its beat is, though it
// drifts; which beat is the first; where things are struck; its key and what its bass
// stands on. All of it on one grid of beats, so that whoever writes need not know of samples.
//
// Whatever takes long here is a generator that yields how far it is, 0 to 1. Who runs it may stop.

import { Biquad, clamp } from "../players/dsp.js";
import { Fft, hann } from "./fft.js";
import { RATE, SHORTEST, Unfit } from "./file.js";

/** Samples from one look to the next, and looks a second. */
const HOP = 480, LOOKS = RATE / HOP;
const N = 2048, BANDS = 32;
/** The beats a minute it may have. One twice or half as fast is the same to a remix. */
const SLOWEST = 62, FASTEST = 205;
/** How loud every track is made (RMS of what is not silence) before it is worked on. */
export const LEVEL = 0.14;
/** Cells of a beat that are told apart. */
export const CELLS = 4;

const mean = (all) => { let s = 0; for (const x of all) s += x; return all.length ? s / all.length : 0; };
const middle = (all) => { const s = Float64Array.from(all).sort(); return s.length ? s[s.length >> 1] : 0; };

// ---- Before anything: as loud as any other, and nothing but the track ----

/** Rid of what is no number, of an offset and of silence at both ends, and brought to `LEVEL`. In place, as far as it can be. */
export function* cleaned({ l, r }) {
  const sides = l === r ? [l] : [l, r];
  let peak = 0;
  for (const x of sides) {
    let sum = 0;
    for (let i = 0; i < x.length; i++) { if (!(Math.abs(x[i]) < 1e4)) x[i] = 0; sum += x[i]; }
    const off = sum / Math.max(1, x.length);
    for (let i = 0; i < x.length; i++) { x[i] -= off; peak = Math.max(peak, Math.abs(x[i])); }
    yield 0.3;
  }
  if (peak < 1e-4) throw new Unfit("There is nothing to hear in that file: it is silent from end to end.");
  const heard = Math.max(1e-4, peak * 0.004), loud = (i) => sides.some((x) => Math.abs(x[i]) > heard);
  let from = 0, to = l.length;
  while (!loud(from)) from++;
  while (!loud(to - 1)) to--;
  // (A loop may begin or end with a rest, and is as long as it is.)
  from = from > RATE / 4 ? from - 240 : 0; to = l.length - to > RATE / 4 ? to + 2400 : l.length;
  if (to - from < SHORTEST * RATE) throw new Unfit("That is too short to cut up. It takes a second of sound at the least.");
  const cut = sides.map((x) => x.subarray(from, to));
  // Its loudness is that of its louder parts: a long quiet beginning does not make it louder.
  const block = Math.min(19200, cut[0].length), levels = [];
  for (let at = 0; at + block <= cut[0].length; at += block) {
    let e = 0;
    for (const x of cut) for (let i = at; i < at + block; i++) e += x[i] * x[i];
    levels.push(e / (block * cut.length));
  }
  const top = Math.max(...levels), gain = LEVEL / Math.sqrt(mean(levels.filter((e) => e > top * 0.02)));
  const edge = Math.min(192, cut[0].length >> 2);
  for (const x of cut) {
    for (let i = 0; i < x.length; i++) x[i] *= gain;
    for (let i = 0; i < edge; i++) { x[i] *= i / edge; x[x.length - 1 - i] *= i / edge; }
    yield 0.8;
  }
  return { l: cut[0], r: cut[1] ?? cut[0], gain };
}

/** One side to listen to. (Two that are each other's opposite would leave nothing in the middle.) */
function* single({ l, r }) {
  if (l === r) return l;
  const mid = new Float32Array(l.length);
  let [m, s] = [0, 0];
  for (let i = 0; i < l.length; i++) { mid[i] = 0.5 * (l[i] + r[i]); m += mid[i] ** 2; s += (0.5 * (l[i] - r[i])) ** 2; }
  yield 0;
  return m > 0.15 * s ? mid : l;
}

// ---- What is struck ----

const EDGES = Array.from({ length: BANDS + 1 }, (_, k) => 40 * (16000 / 40) ** (k / BANDS));
/** Look by look: how much begins (`struck`), how much of that is low (`low`), how loud and how bright it is, and the bands it was read from. */
function* looked(x, from, to) {
  const looks = Math.floor(x.length / HOP) + 1, bands = new Float32Array(looks * BANDS), rms = new Float32Array(looks), bright = new Float32Array(looks);
  const fft = new Fft(N), window_ = hann(N), re = new Float64Array(N), im = new Float64Array(N);
  const bins = EDGES.map((f) => (f * N) / RATE);
  for (let t = 0; t < looks; t += 2) {
    // (Two looks in one transform: one is its real part, one its imaginary.)
    for (let i = 0; i < N; i++) {
      const a = t * HOP - N / 2 + i, b = a + HOP;
      re[i] = a >= 0 && a < x.length ? x[a] * window_[i] : 0; im[i] = b >= 0 && b < x.length ? x[b] * window_[i] : 0;
    }
    fft.run(re, im);
    for (let who = 0; who < 2 && t + who < looks; who++) {
      let [all, up] = [0, 0];
      for (let k = 0; k < BANDS; k++) {
        let e = 0;
        const last = Math.max(Math.ceil(bins[k]), Math.ceil(bins[k + 1]) - 1);
        for (let i = Math.ceil(bins[k]); i <= last; i++) {
          const j = N - i;
          e += who ? ((im[i] + im[j]) ** 2 + (re[i] - re[j]) ** 2) / 4 : ((re[i] + re[j]) ** 2 + (im[i] - im[j]) ** 2) / 4;
        }
        bands[(t + who) * BANDS + k] = Math.log1p(40 * Math.sqrt(e) / 64);
        all += e; up += e * k;
      }
      bright[t + who] = all ? up / all / BANDS : 0;
      let e = 0, n = 0;
      for (let i = Math.max(0, (t + who) * HOP - HOP / 2); i < Math.min(x.length, (t + who) * HOP + HOP / 2); i++) { e += x[i] * x[i]; n++; }
      rms[t + who] = Math.sqrt(e / Math.max(1, n));
    }
    if (t % 200 === 0) yield from + ((to - from) * t) / looks;
  }
  const struck = new Float32Array(looks), low = new Float32Array(looks), crack = new Float32Array(looks), lows = EDGES.findIndex((f) => f > 150);
  // What is louder than it was 20 ms ago, in its own band and in those beside it: a voice that slides is not struck.
  for (let t = 2; t < looks; t++) for (let k = 0; k < BANDS; k++) {
    const now = bands[t * BANDS + k], p = (t - 2) * BANDS + k;
    const was = Math.max(bands[p], k ? bands[p - 1] : 0, k < BANDS - 1 ? bands[p + 1] : 0);
    if (now > was) { struck[t] += now - was; if (k < lows) low[t] += now - was; else if (EDGES[k] < 4500) crack[t] += now - was; }
  }
  return { looks, bands, rms, bright, struck: standing(struck), low: standing(low), crack: standing(crack) };
}
/** What stands out of the second about it, in units of how much all of it strays. */
function standing(x) {
  const n = x.length, half = 50, sums = new Float64Array(n + 1), out = new Float32Array(n);
  for (let i = 0; i < n; i++) sums[i + 1] = sums[i] + x[i];
  let e = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - half), b = Math.min(n, i + half + 1);
    out[i] = Math.max(0, x[i] - (sums[b] - sums[a]) / (b - a));
    e += out[i] ** 2;
  }
  const by = Math.sqrt(e / n) || 1;
  for (let i = 0; i < n; i++) out[i] /= by;
  return out;
}

// ---- Its beat ----

/** Beats a minute that are thought of, a hundredth apart. */
const BELOW = Math.floor(Math.log(70 / SLOWEST) / 0.01);
const PACES = Array.from({ length: BELOW + Math.ceil(Math.log(FASTEST / 70) / 0.01) + 1 }, (_, i) => 70 * Math.exp(0.01 * (i - BELOW)));
/** Looks from beat to beat, for each look. A pace may drift, but it does not jump. */
function* paced(struck, from, to) {
  const wide = Math.min(struck.length, 8 * LOOKS), every = LOOKS, times = Math.max(1, Math.ceil((struck.length - wide) / every) + 1);
  const longest = Math.min(wide - 1, Math.ceil((4 * 60 * LOOKS) / SLOWEST) + 2), alike = new Float64Array(longest + 1);
  const at = (lag) => { const k = lag | 0; return k + 1 > longest ? 0 : alike[k] + (alike[k + 1] - alike[k]) * (lag - k); };
  const best = new Float64Array(PACES.length), came = [];
  for (let w = 0; w < times; w++) {
    const begin = Math.max(0, Math.min(w * every, struck.length - wide));
    for (let lag = 1; lag <= longest; lag++) {
      let s = 0;
      for (let i = begin; i + lag < begin + wide; i++) s += struck[i] * struck[i + lag];
      alike[lag] = s / (wide - lag);
    }
    let still = 0;
    for (let i = begin; i < begin + wide; i++) still += struck[i] ** 2;
    still = still / wide || 1;
    const said = PACES.map((bpm) => {
      const lag = (60 * LOOKS) / bpm;
      return (at(lag) + 0.7 * at(2 * lag) + 0.35 * at(3 * lag) + 0.5 * at(4 * lag) + 0.35 * at(lag / 2)) / still - 0.25 * Math.log2(bpm / 108) ** 2;
    });
    const last = Float64Array.from(best), back = new Uint8Array(PACES.length);
    for (let k = 0; k < PACES.length; k++) {
      let [top, who] = [-Infinity, k];
      for (let d = w ? -4 : 0; d <= (w ? 4 : 0); d++) if (last[k + d] !== undefined) { const x = last[k + d] - 0.02 * d * d; if (x > top) { top = x; who = k + d; } }
      best[k] = top + said[k]; back[k] = who;
    }
    came.push(back);
    if (w % 4 === 0) yield from + ((to - from) * w) / times;
  }
  const path = (k) => {
    const way = new Float64Array(times);
    for (let w = times - 1; w >= 0; w--) { way[w] = (60 * LOOKS) / PACES[k]; k = came[w][k]; }
    const out = new Float32Array(struck.length);
    for (let i = 0; i < out.length; i++) { const w = clamp((i - wide / 2) / every, 0, times - 1), j = Math.min(w | 0, times - 1), next = way[Math.min(times - 1, j + 1)]; out[i] = way[j] + (next - way[j]) * (w - j); }
    return out;
  };
  const first = best.indexOf(Math.max(...best)), period = path(first), by = PACES[first] < 108 ? 2 : 0.5;
  const near = PACES[first] * by, choices = PACES.map((bpm, i) => Math.abs(bpm / near - 1) < 0.08 ? best[i] : -Infinity);
  const other = best.indexOf(Math.max(...choices));
  if (other < 0) return { period };
  const rival = path(other);
  // An octave rival that merged into the first path has no independent tempo there.
  for (let i = 0; i < rival.length; i++) if (Math.abs(rival[i] * by / period[i] - 1) > 0.08) rival[i] = period[i] / by;
  return { period, rival };
}

/** The looks its beats fall on: each where something is struck, and as far from the last as the pace says. */
function* beaten(struck, period, from, to, anchored = false) {
  const n = struck.length, best = new Float32Array(n), back = new Int32Array(n).fill(-1);
  for (let t = 0; t < n; t++) {
    const p = period[t], a = Math.max(0, Math.round(t - 2 * p)), b = Math.round(t - p / 2);
    let [top, who] = [anchored && t < 3 ? 30 : 0, -1];
    // A return to tempo may land between two soft beats. Their offbeat can still be quite clear.
    for (let i = a; i <= b; i++) {
      const mid = (t + i) >> 1, half = Math.max(struck[mid], 0.8 * (struck[mid - 1] ?? 0), 0.8 * (struck[mid + 1] ?? 0));
      const x = best[i] + 0.42 * half - (anchored ? 550 : 115) * Math.log((t - i) / p) ** 2;
      if (x > top) { top = x; who = i; }
    }
    best[t] = top + struck[t] + 0.5 * ((struck[t - 1] ?? 0) + (struck[t + 1] ?? 0)); back[t] = who;
    if (t % 2000 === 0) yield from + ((to - from) * t) / n;
  }
  const beats = [];
  let t = n - 1;
  for (let i = Math.max(0, Math.round(n - 1.2 * period[n - 1])); i < n; i++) if (best[i] >= best[t]) t = i;
  for (; t >= 0; t = back[t]) beats.push(t);
  return beats.reverse();
}

/** The sample something is struck at, near `at`: where the sound rises the most, to a thousandth of a second. */
function attackNear(x, at, reach) {
  const step = 48, from = Math.max(0, Math.round(at - reach) - 6 * step), many = Math.floor((Math.min(x.length, at + reach + 6 * step) - from) / step);
  if (many < 12) return null;
  const e = new Float64Array(many);
  let all = 0;
  for (let k = 0; k < many; k++) { let s = 0; for (let i = from + k * step; i < from + (k + 1) * step; i++) s += x[i] * x[i]; e[k] = Math.sqrt(s / step); all += e[k]; }
  const least = 0.05 * (all / many) + 1e-5;
  let [top, who] = [0, -1];
  for (let k = 5; k < many - 4; k++) {
    const now = Math.max(e[k], e[k + 1], e[k + 2], e[k + 3]), was = (e[k - 1] + e[k - 2] + e[k - 3] + e[k - 4]) / 4, rise = Math.log((now + least) / (was + least)) * now;
    if (rise > top) { top = rise; who = k; }
  }
  if (who < 0) return null;
  // (It was looked for a little ahead: on to where it is.)
  const loud = Math.max(e[who], e[who + 1], e[who + 2], e[who + 3]);
  while (e[who] < 0.3 * loud) who++;
  return { at: from + who * step, rise: top };
}

/**
 * The one pace, and the one place to begin at, under which the most is struck: `{ pace, from, hit }` in looks, near the pace that was
 * found. A machine is out by nothing at the end of a song, so paces are tried that differ by less than a look there.
 */
function steady(struck, near) {
  const n = struck.length, wide = Float32Array.from(struck, (x, i) => Math.max(x, 0.8 * (struck[i - 1] ?? 0), 0.8 * (struck[i + 1] ?? 0)));
  const hits = (pace, from) => { let [s, m] = [0, 0]; for (let t = from; t < n - 0.5; t += pace) { s += wide[Math.round(t)] ?? 0; m++; } return s / Math.max(1, m); };
  let best = { pace: near, from: 0, hit: -1 };
  const search = (paces, froms) => { for (const pace of paces) for (const from of froms(pace)) { const hit = hits(pace, from); if (hit > best.hit) best = { pace, from, hit }; } };
  const about = (x, by, many) => Array.from({ length: 2 * many + 1 }, (_, i) => x + ((i - many) * by) / many), fine = (0.8 * near) / n;
  search(about(near, 0.025 * near, Math.ceil((0.025 * near) / fine)), (pace) => Array.from({ length: Math.ceil(pace) }, (_, i) => i));
  const { pace, from } = best;
  search(about(pace, fine, 6), () => about(from, 1, 4).filter((x) => x >= 0));
  return best;
}

/** Beats as samples: put where things are struck, evenly if whoever played it was a machine, and gone on with to both ends. */
function gridOf(x, looks, period, struck) {
  let beats = looks.map((t) => t * HOP);
  if (beats.length < 2) { const p = period[0] * HOP; beats = [beats[0] ?? 0, (beats[0] ?? 0) + p]; }
  if (beats.length > 7) {
    // Whoever follows each stroke hits more than a machine that goes straight on, and yet the machine is right: of a hundred songs made on one
    // nearly all came out at a whole number of beats a minute, or a half, with half as many hits. Nobody who plays by hand does that. So such a
    // pace is believed for little, and any other only if it does about as well as one who follows.
    const own = mean(looks.map((t) => Math.max(struck[t], 0.8 * (struck[t - 1] ?? 0), 0.8 * (struck[t + 1] ?? 0)))), found = middle(looks.slice(1).map((t, i) => t - looks[i]));
    const bpm = (pace) => (60 * LOOKS) / pace, set = ({ pace }) => Math.abs(2 * bpm(pace) - Math.round(2 * bpm(pace))) < 0.04, first = steady(struck, found), tried = [first];
    // (A beat and a half is easily taken for a beat, where a tune goes in threes over it: then the pace is two thirds of a whole number.)
    if (!set(first)) for (const by of [4 / 3, 2 / 3]) if (bpm(first.pace * by) > 60 && bpm(first.pace * by) < 180) tried.push(steady(struck, first.pace * by));
    const one = tried.find((x) => set(x) && x.hit > 0.47 * own) ?? (first.hit > 0.8 * own ? first : null);
    if (one) {
      // A machine apparently running at a half-integer pace may be striking every other beat.
      const double = set(one) && Math.abs(bpm(one.pace) % 1 - 0.5) < 0.03 && bpm(one.pace) < 112;
      let pace = one.pace, from = one.from;
      if (double) {
        pace /= 2;
        const phases = [from % pace, (from + pace / 2) % pace];
        const score = (start) => {
          let sum = 0;
          for (let t = start; t < struck.length; t += pace) {
            const i = Math.round(t); sum += Math.max(struck[i] ?? 0, struck[i - 1] ?? 0, struck[i + 1] ?? 0);
          }
          return sum * (Math.min(start, pace - start) < 2 ? 1.3 : 1);
        };
        from = score(phases[0]) >= score(phases[1]) ? phases[0] : phases[1];
      }
      beats = Array.from({ length: Math.floor((struck.length - 1 - from) / pace) + 1 }, (_, i) => (from + i * pace) * HOP);
    }
  }
  const late = middle(beats.map((b) => { const a = attackNear(x, b, 1600); return a ? a.at - b : 0; }));
  beats = beats.map((b) => b + late);
  const first = middle(beats.slice(1, 9).map((b, i) => b - beats[i])), last = middle(beats.slice(-8).map((b, i, all) => (i ? b - all[i - 1] : first)));
  while (beats[0] - first > -0.25 * first) beats.unshift(beats[0] - first);
  while (beats.at(-1) < x.length - 0.25 * last) beats.push(beats.at(-1) + last);
  return Float64Array.from(beats);
}

/** A loop is so many beats and no more: which, if it is one. */
function loopOf(frames, grid) {
  const beats = (frames * (grid.length - 1)) / (grid.at(-1) - grid[0]), seconds = frames / RATE, near = Math.round(beats);
  if (seconds > 34) return 0;
  if (seconds < 2.5) return seconds < 1.6 ? 2 : 4;
  // (Whole bars. The more of them there are the better its pace is known, and the likelier a song ends near one by chance.)
  return near >= 4 && near % 4 === 0 && Math.abs(beats - near) < (near > 16 ? 0.025 : 0.08) ? near : 0;
}

// ---- Its notes ----

/** The scales a track may be in, and how gladly one believes it of each: what is rare has to be plain to hear. */
export const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], harmonic: [0, 2, 3, 5, 7, 8, 11], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], mixolydian: [0, 2, 4, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11] };
const BELIEVED = { major: 0, minor: 0, harmonic: -0.03, dorian: -0.04, phrygian: -0.04, mixolydian: -0.04, lydian: -0.04 };
// Krumhansl's profiles vote for home and the third; the notes of the song decide its mode.
const PROFILE = { major: [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], minor: [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17] };
/** How much of each note there is in a scale: its home, its fifth and its third before the others, and of what is not in it still a little. */
const weightsOf = (scale) => Array.from({ length: 12 }, (_, i) => (i === 0 ? 6.3 : i === 7 ? 5 : i === scale[2] ? 4.6 : scale.includes(i) ? 3.4 : 2));
export function like(a, b) {
  let [x, y, z] = [0, 0, 0];
  for (let i = 0; i < a.length; i++) { x += a[i] * b[i]; y += a[i] * a[i]; z += b[i] * b[i]; }
  return y && z ? x / Math.sqrt(y * z) : 0;
}

/** Which of the twelve notes sound in each beat, above and in the bass; how far it is tuned from ours; and how much of it is notes at all. */
function* sung(x, beats, from, to) {
  const BY = 8, rate = RATE / BY, M = 2048, hop = 600, small = new Float32Array(Math.floor(x.length / BY));
  const taps = 65, low = Float64Array.from({ length: taps }, (_, i) => { const u = i - 32, w = 0.54 + 0.46 * Math.cos((Math.PI * u) / 33); return w * (u ? Math.sin((Math.PI * u) / (BY * 1.15)) / (Math.PI * u) : 1 / (BY * 1.15)); });
  for (let i = 0; i < small.length; i++) { let s = 0; for (let k = 0; k < taps; k++) s += (x[i * BY + k - 32] ?? 0) * low[k]; small[i] = s; if (i % 60000 === 0) yield from + (0.4 * (to - from) * i) / small.length; }
  const fft = new Fft(M), window_ = hann(M), re = new Float64Array(M), im = new Float64Array(M), many = Math.ceil(small.length / hop), peaks = [], tonal = new Float32Array(many);
  let [cs, sn] = [0, 0];
  for (let t = 0; t < many; t++) {
    for (let i = 0; i < M; i++) { re[i] = (small[t * hop - M / 2 + i] ?? 0) * window_[i]; im[i] = 0; }
    fft.run(re, im);
    const mag = (i) => Math.hypot(re[i], im[i]), here = [], stand = [];
    let all = 1e-9, top = 0;
    for (let i = 12; i < 720; i++) { const m = mag(i); all += m * m; if (m > top) top = m; }
    let [before, now] = [mag(11), mag(12)];
    for (let i = 12; i < 720; i++) {
      const after = mag(i + 1);
      if (now > before && now >= after && now > 0.04 * top) {
        const [a, b, c] = [before, now, after].map((m) => Math.log(m + 1e-9)), d = clamp((0.5 * (a - c)) / (a - 2 * b + c || -1), -0.5, 0.5);
        const midi = 69 + 12 * Math.log2(((i + d) * rate) / M / 440), much = Math.sqrt(now);
        here.push(midi, much); stand.push(before * before + now * now + after * after);
        // (Low down a bin is as wide as a note: what is read there says nothing of the tuning.)
        if (midi > 55) { cs += much * Math.cos(2 * Math.PI * midi); sn += much * Math.sin(2 * Math.PI * midi); }
      }
      before = now; now = after;
    }
    // (A few notes hold nearly all there is; of noise the eight loudest places hold little.)
    peaks.push(here); tonal[t] = Math.min(1, stand.sort((a, b) => b - a).slice(0, 8).reduce((a, b) => a + b, 0) / all);
    if (t % 100 === 0) yield from + (to - from) * (0.4 + (0.6 * t) / many);
  }
  const tuning = Math.atan2(sn, cs) / (2 * Math.PI), count = beats.length - 1;
  const chroma = Array.from({ length: count }, () => new Float32Array(12)), bass = Array.from({ length: count }, () => new Float32Array(12)), pure = new Float32Array(count);
  for (let b = 0; b < count; b++) {
    const a = clamp(Math.round(beats[b] / BY / hop + 0.6), 0, many - 1), z = clamp(Math.round(beats[b + 1] / BY / hop), a + 1, Math.max(a + 1, many));
    for (let t = a; t < z; t++) {
      const here = peaks[t] ?? [];
      for (let i = 0; i < here.length; i += 2) {
        const midi = here[i] - tuning, pc = ((Math.round(midi) % 12) + 12) % 12;
        if (midi > 48) chroma[b][pc] += here[i + 1];
        if (midi < 57) bass[b][pc] += here[i + 1] * (midi < 45 ? 1 : 0.6);
      }
      pure[b] += (tonal[t] ?? 0) / (z - a);
    }
  }
  return { chroma, bass, pure, tuning };
}

export function keyOf(chroma, bass, line = []) {
  const summed = (rows) => { const all = new Float32Array(12); for (const c of rows) { const sum = mean(c) || 1; for (let i = 0; i < 12; i++) all[i] += c[i] / sum; } return all; }, off = (v) => { const m = mean(v); return Array.from(v, (x) => x - m); };
  const own = off(summed(chroma)), low = off(summed(bass)), feet = off([1, 0, 0.1, 0.2, 0, 0.25, 0, 0.6, 0.15, 0, 0.15, 0]);
  const tune = new Float64Array(12);
  for (const [, n, midi] of line) tune[midi % 12] += Math.min(1, n);
  // A single long note tells little of the scale. A thin line leaves the choice to the band.
  const voice = off(tune.map(Math.sqrt)), trust = Math.min(1, mean(tune) / 2, tune.filter((x) => x > 0.5).length / 6);
  // Bass notes at a phrase boundary, and especially at the ends of the song, often give away home.
  const ends = bass.filter((row, i) => i % 16 === 0 || i % 16 === 15);
  const sounding = bass.filter((row) => row.some((n) => n > 0));
  const edge = off(summed([...sounding.slice(0, 4), ...sounding.slice(-4)])), phrases = off(summed(ends));
  let best = { tonic: 9, mode: "minor", sure: -1 };
  // (Two keys may have the same notes: which of them is home, a bass says.)
  for (const [mode, scale] of Object.entries(SCALES)) for (let k = 0; k < 12; k++) {
    const at = (p) => p.map((_, i) => p[(i - k + 12) % 12]), home = at(scale[2] === 3 ? PROFILE.minor : PROFILE.major);
    const inKey = off(at(Array.from({ length: 12 }, (_, i) => Number(scale.includes(i)))));
    const chords = like(own, off(at(weightsOf(scale)))), root = like(low, at(feet));
    const sung = like(voice, inKey), band = like(own, inKey);
    const cadence = 0.2 * like(edge, at(feet)) + 0.1 * like(phrases, at(feet));
    const sure = 0.35 * chords + 0.45 * like(own, off(home)) + 0.4 * root + 0.3 * band + 0.55 * trust * sung + cadence + BELIEVED[mode];
    if (sure > best.sure) best = { tonic: k, mode, sure };
  }
  return best;
}

// ---- How low it lives ----

/** How much of a sound lies under 60 Hz, in dB. (A quarter of it is looked at.) */
export function depth(l, r) {
  const under = [new Biquad(RATE, "low", 60), new Biquad(RATE, "low", 60)];
  let [low, all] = [1e-9, 1e-9];
  for (let at = 0; at + 4800 <= l.length; at += 19200) for (let i = at; i < at + 4800; i++) { const x = l[i] + r[i]; low += under[1].run(under[0].run(x)) ** 2; all += x * x; }
  return 10 * Math.log10(low / all);
}

// ---- All of it ----

/** How much it counts for the first beat that the parts of a song begin with it. */
export const PARTS = 6;
/**
 * How many beats its bars have, four or three, and which is the first: something low falls on it, the notes change with it, and in
 * four what cracks does so one and three beats later. It is in three if every third beat stands out from the others much more
 * than every fourth does.
 */
function barsOf(seen, chroma, beats) {
  const many = beats.length - 1, low = [], crack = [], turns = [];
  for (let b = 0; b < many; b++) {
    const t = Math.round(beats[b] / HOP), near = (x) => Math.max(0, ...[-2, -1, 0, 1, 2].map((d) => x[t + d] ?? 0));
    low.push(Math.min(3, near(seen.low))); crack.push(Math.max(0, Math.min(3, near(seen.crack)) - 0.5 * low[b]));
    // (Two beats against two: a chord mostly lasts that long, and a tune over it would change with every one.)
    const two = (k) => chroma[k].map((x, i) => x + chroma[k + 1][i]);
    turns.push(b > 1 && b + 1 < many ? 1 - like(two(b), two(b - 2)) : 0);
  }
  // Where it is suddenly louder or softer for two bars a part of it begins; and parts begin with a bar, whatever the drums do in it.
  const power = new Float64Array(many + 1), jumps = [];
  for (let b = 0; b < many; b++) { let e = 0; for (let t = Math.round(beats[b] / HOP); t < beats[b + 1] / HOP; t++) e += (seen.rms[t] ?? 0) ** 2; power[b + 1] = power[b] + e; }
  const jump = (b) => (b < 8 || b + 8 > many ? 0 : Math.abs(10 * Math.log10((power[b + 8] - power[b] + 1e-4) / (power[b] - power[b - 8] + 1e-4))));
  for (let b = 8; b + 8 <= many; b++) { const x = jump(b); let top = x > 1.5; for (let d = -6; d <= 6 && top; d++) if (jump(b + d) > x) top = false; if (top) jumps.push([b, Math.min(8, x)]); }
  // So with its chords: where for two bars there are others than before. (But a tune often leads into its bar, and comes a beat before it.)
  const moves = [], sum = (a, z) => { const v = new Float32Array(12); for (let k = a; k < z; k++) for (let i = 0; i < 12; i++) v[i] += chroma[k][i]; return v; }, news = Float32Array.from({ length: many }, (_, b) => (b < 8 || b + 8 > many ? 0 : 1 - like(sum(b, b + 8), sum(b - 8, b))));
  for (let b = 8; b + 8 <= many; b++) if (news[b] > 0.06 && news.subarray(Math.max(0, b - 6), b + 7).every((x) => x <= news[b])) moves.push([b, Math.min(4, 12 * news[b])]);
  const parts = (meter, first) => {
    let [on, all] = [0, 6];
    for (const [b, x] of jumps) { all += x; if ((b - first + meter) % meter === 0) on += x; }
    for (const [b, x] of moves) { const from = (b - first + meter) % meter; all += x; on += from === 0 ? x : from === meter - 1 ? 0.6 * x : 0; }
    return on / all;
  };
  const about = (all, meter, first) => { let [on, n, off, m] = [0, 0, 0, 0]; all.forEach((x, b) => { if ((b - first + meter) % meter === 0) { on += x; n++; } else { off += x; m++; } }); return on / Math.max(1, n) - off / Math.max(1, m); };
  // (Its parts say which beat is the first, but not how many there are: of three beats each has more of them by chance than of four.)
  const best = (meter) => { const all = Array.from({ length: meter }, (_, first) => about(low, meter, first) + 5 * about(turns, meter, first) + (meter === 4 ? 0.4 * (about(crack, 4, (first + 1) % 4) + about(crack, 4, (first + 3) % 4)) : 0)), whole = all.map((x, i) => x + PARTS * parts(meter, i) + (i === 0 && Math.abs(beats[0]) < 0.15 * (beats[1] - beats[0]) ? 2 : 0)), first = whole.indexOf(Math.max(...whole)); return { meter, first, much: Math.max(...all) }; };
  const four = best(4), three = best(3);
  return many > 24 && three.much > 0.35 && three.much > 1.5 * four.much ? three : four;
}

/** A track that has been listened to: its grid, and what is to be found on it. Places on it are beats, from the first beat of its first whole bar. */
export class Heard {
  constructor(all) { Object.assign(this, all); }
  /** Beats there are, and whole bars. */
  get count() { return this.beats.length - 1; }
  get bars() { return Math.max(1, Math.floor((this.count - this.first) / 4)); }
  /** A place anywhere, brought to one there is: past the end of a track it begins again. */
  within(beat) { const n = 4 * this.bars; return this.count < 4 ? ((beat % this.count) + this.count) % this.count : ((beat % n) + n) % n; }
  /** The sample a place is at. (A little before the first and after the last beat are places too.) */
  at(beat) {
    const { beats } = this, x = beat + this.first, k = clamp(Math.floor(x), 0, beats.length - 2);
    return beats[k] + (beats[k + 1] - beats[k]) * (x - k);
  }
  cell(beat) { return clamp(Math.floor((beat + this.first) * CELLS + 1e-6), 0, this.struck.length - 1); }
  /** Where to cut so that the stroke at a place is whole: a little before it, or at the place itself if nothing is struck. */
  attack(beat) { const c = this.cell(beat); return this.struck[c] > 0.8 ? this.attacks[c] - 48 : this.at(beat); }
  /** The same place in the four bars near it that have most of its notes; or nothing, if there are not as many. */
  twins(sample) {
    const { beats, first, bars } = this;
    if (bars < 6) return [];
    this.kin ??= Array.from({ length: bars }, (_, bar) => {
      const face = (b) => Float32Array.from({ length: 48 }, (_, i) => this.of("chroma", 4 * b + (i / 12 | 0))[i % 12]), own = face(bar);
      return Array.from({ length: bars }, (_, b) => b).filter((b) => b !== bar && Math.abs(b - bar) <= 12).map((b) => [b, like(own, face(b))]).sort((x, y) => y[1] - x[1]).slice(0, 4).map(([b]) => b);
    });
    let [a, z] = [0, beats.length - 1];
    while (z - a > 1) { const m = (a + z) >> 1; if (beats[m] <= sample) a = m; else z = m; }
    const place = a - first + (sample - beats[a]) / (beats[a + 1] - beats[a]), bar = clamp(Math.floor(place / 4), 0, bars - 1);
    return this.kin[bar].map((b) => Math.round(this.at(place + 4 * (b - bar))));
  }
  /** One of the values each beat has (`chroma`, `bass`, `pure`). */
  of(what, beat) { return this[what][clamp(Math.floor(beat + this.first + 1e-6), 0, this[what].length - 1)]; }
}

/**
 * Listens to a cleaned track.
 * @returns {Heard}
 */
export function* listen({ l, r }, parts) {
  const x = yield* single({ l, r }), seen = yield* looked(x, 0, 0.35);
  const { period, rival } = yield* paced(seen.struck, 0.35, 0.55);
  const found = yield* beaten(seen.struck, period, 0.55, 0.6);
  let grid = gridOf(x, found, period, seen.struck);
  const loop = loopOf(x.length, grid);
  if (!loop && rival && grid.length > 24) {
    const other = yield* beaten(seen.struck, rival, 0.6, 0.63);
    const second = gridOf(x, other, rival, seen.struck);
    grid = preferred(grid, second, seen);
    // A run of syncopated strokes can draw a fast pulse off its eighth. Try following it from the first attack with less give.
    const step = (grid.at(-1) - grid[0]) / (grid.length - 1);
    if (step < 0.4 * RATE && grid[0] > 0.25 * step) {
      const distance = (path) => Math.abs(mean(path) * HOP - step);
      const pace = distance(period) < distance(rival) ? period : rival;
      if (distance(pace) < 0.08 * step) {
        const fixed = yield* beaten(seen.struck, pace, 0.63, 0.65, true);
        const next = gridOf(x, fixed, pace, seen.struck);
        if (Math.abs(next[0]) < 0.12 * step && Math.abs(next.length - grid.length) <= 3) grid = next;
      }
    }
  }
  const there = loop ? Float64Array.from({ length: loop + 1 }, (_, i) => (i * x.length) / loop) : grid;
  // Its notes are read a quarter of a beat at a time, so that they can be put together again for beats of another length.
  const quarters = Float64Array.from({ length: 4 * (there.length - 1) + 1 }, (_, i) => { const k = Math.min(there.length - 2, i >> 2); return there[k] + ((there[k + 1] - there[k]) * (i - 4 * k)) / 4; });
  // The lead can dwell on one note of the chord for a whole verse. Ask the rest of the band where home is.
  let band = x;
  if (parts) {
    const { voice, grain } = parts;
    let all = 0, rest = 0;
    for (let i = 0; i < x.length; i += 7) {
      all += x[i] ** 2; rest += (x[i] - 0.5 * grain * (voice.l[i] + voice.r[i])) ** 2;
    }
    if (rest > 0.02 * all) band = x.map((v, i) => v - 0.5 * grain * (voice.l[i] + voice.r[i]));
  }
  const notes = yield* sung(band, quarters, 0.65, 0.95);
  const laid = (from, long) => {
    const many = Math.floor((quarters.length - 1 - from) / long), sum = (rows) => Array.from({ length: many }, (_, b) => { const out = new Float32Array(12); for (let q = 0; q < long; q++) for (let i = 0; i < 12; i++) out[i] += rows[from + b * long + q][i]; return out; });
    return { beats: Float64Array.from({ length: many + 1 }, (_, b) => quarters[from + b * long]), chroma: sum(notes.chroma), bass: sum(notes.bass), pure: Float32Array.from({ length: many }, (_, b) => { let p = 0; for (let q = 0; q < long; q++) p += notes.pure[from + b * long + q] / long; return p; }) };
  };
  // (A bar of three is laid over four beats: so every bar of it is one of ours, and it goes three against four.)
  const four = laid(0, 4), { meter, first: one } = !loop && four.beats.length > 8 ? barsOf(seen, four.chroma, four.beats) : { meter: 4, first: 0 };
  const { beats, chroma, bass, pure } = meter === 3 ? laid(4 * one, 3) : four, first = meter === 3 ? 0 : one, { tuning } = notes;
  const cells = (beats.length - 1) * CELLS;
  const [attacks, struck, low, loud, bright] = [new Float64Array(cells), new Float32Array(cells), new Float32Array(cells), new Float32Array(cells), new Float32Array(cells)];
  for (let c = 0; c < cells; c++) {
    const b = Math.floor(c / CELLS), long = (beats[b + 1] - beats[b]) / CELLS, at = beats[b] + (c % CELLS) * long, t = Math.round(at / HOP);
    for (let d = -3; d <= 4; d++) { struck[c] = Math.max(struck[c], seen.struck[t + d] ?? 0); low[c] = Math.max(low[c], seen.low[t + d] ?? 0); }
    const a = struck[c] > 0.8 ? attackNear(x, at, 1700) : null;
    attacks[c] = clamp(a?.at ?? at, 0, x.length - 1);
    const n = Math.max(1, Math.round(long / HOP));
    for (let i = 0; i < n; i++) { loud[c] += (seen.rms[t + i] ?? 0) ** 2 / n; bright[c] += (seen.bright[t + i] ?? 0) / n; }
    loud[c] = Math.sqrt(loud[c]);
    if (c % 200 === 0) yield 0.95 + (0.05 * c) / cells;
  }
  const on = Array.from(beats, (b) => Math.max(0, ...[-2, -1, 0, 1, 2].map((d) => seen.struck[Math.round(b / HOP) + d] ?? 0)));
  const bpm = (60 * RATE * (beats.length - 1)) / (beats.at(-1) - beats[0]);
  // How much the beat can be heard: with none this is about what any other look has.
  return new Heard({ frames: x.length, deep: depth(l, r), beats, first, meter, loop, bpm, sure: mean(on), key: keyOf(chroma, bass), tuning, chroma, bass, pure, attacks, struck, low, loud, bright });
}

// Compare both eighths of a possible beat. Where the kick is on one, a snare often answers on two and four.
function preferred(first, second, seen) {
  if (Math.max(first.length, second.length) < 1.8 * Math.min(first.length, second.length)) return first;
  const near = (row, b) => {
    const i = Math.round(b / HOP);
    return Math.min(5, Math.max(row[i] ?? 0, row[i - 1] ?? 0, row[i + 1] ?? 0, row[i - 2] ?? 0, row[i + 2] ?? 0));
  };
  const read = (grid) => {
    const kick = [0, 0, 0, 0], snare = [0, 0, 0, 0], counts = [0, 0, 0, 0], beats = [0, 0];
    for (const [i, b] of grid.entries()) {
      const low = near(seen.low, b), high = near(seen.crack, b), j = i % 4;
      counts[j]++; kick[j] += low; snare[j] += Math.max(0, high - 0.5 * low); beats[i % 2] += near(seen.struck, b);
    }
    for (let j = 0; j < 4; j++) { kick[j] /= counts[j]; snare[j] /= counts[j]; }
    const bars = kick.map((x, j) => x + 0.5 * (snare[(j + 1) % 4] + snare[(j + 3) % 4]));
    const bar = Math.max(...bars) - mean(bars), hit = (beats[0] + beats[1]) / grid.length, both = Math.min(...beats) / (Math.max(...beats) || 1);
    const start = Math.abs(grid[0]) / (grid[1] - grid[0]), score = hit + 0.5 * bar + (start < 0.12 ? 0.9 : 0);
    return { grid, hit, both, bar, score };
  };
  const phase = (grid) => {
    const half = Array.from(grid.slice(1), (x, i) => (x + grid[i]) / 2);
    if (half[0] > 0.75 * (half[1] - half[0])) half.unshift(2 * half[0] - half[1]);
    const on = read(grid), off = read(Float64Array.from(half));
    return off.score > on.score + 0.15 ? off : on;
  };
  const slower = first.length < second.length, a = phase(slower ? first : second), b = phase(slower ? second : first);
  if (b.both < 0.5 && a.bar > b.bar && a.hit > b.hit) return a.grid;
  return !slower || b.both > 0.55 && b.hit > 0.7 * a.hit && (b.bar > 0.75 * a.bar || b.both > 0.8) ? b.grid : a.grid;
}
