// Metal: plates with hundreds of modes, a pair of them that shut on each
// other, small ones that jingle, and a bent rod. Each gives the two sides of
// one stroke, as those of drums-head.js do.

import { Noise, clamp, soft } from "./dsp.js";
import { burst, dice, falls, heard, mode, near, pair, ringing } from "./drums-ring.js";

/** Where a plate's six numbers of a kind are given, Hz. */
const AT = [250, 600, 1400, 3200, 7000, 13000];
/** Such a number at any pitch, by octaves between two of them. */
function curve(values, f) {
  const i = AT.findIndex((at) => f < at);
  if (i < 0) return values[5];
  if (i === 0) return values[0];
  return values[i - 1] + ((values[i] - values[i - 1]) * Math.log(f / AT[i - 1])) / Math.log(AT[i] / AT[i - 1]);
}

/** A plate's own modes: about as many in each stretch of pitch (as thin plates have), each as loud as it is and heard from its own side. */
function bronze({ of, low, gap, high = 15500 }) {
  const die = dice(of), modes = [];
  for (let f = low; f < high;) {
    const turn = die() * 1.57, side = die() < 0.5 ? -1 : 1;
    modes.push({ f, loud: 10 ** ((5 * near(die) - 2) / 20), l: Math.cos(turn), r: Math.sin(turn) * (f < 700 ? 1 : side), long: 1 + 0.3 * near(die) });
    // (Low ones come in close pairs, as a round plate has them; high up none can be told from the next, and fewer do.)
    f += gap * (1 + f / 5000) * (die() < 0.3 ? 0.12 : 0.35 + 1.75 * die());
  }
  return modes;
}

/** What is never the same for longer than a moment: noise under so many Hz, as strong as 1. */
function unrest(n, rate, hz, seed) {
  const x = new Float32Array(n), noise = new Noise(seed), a = 1 - Math.exp((-2 * Math.PI * hz) / rate);
  let [p, q, e] = [0, 0, 1e-12];
  for (let i = -2000; i < n; i++) { p += (noise.next() - p) * a; q += (p - q) * a; if (i >= 0) { x[i] = q; e += q * q; } }
  const g = 1 / Math.sqrt(e / n);
  for (let i = 0; i < n; i++) x[i] *= g;
  return x;
}

/** Strong vibration smears the lines. As it dies the plate's own pitches
 * come through again. Follow the energy of each group over 15 ms; mix
 * equal power, with the scattered share proportional to amplitude. */
function settle(L, R, x, y, rate, g, wild, late) {
  const step = Math.max(1, Math.round(rate * 0.001)), energy = new Float64Array(Math.ceil(x.length / step));
  let e = 0, peak = 1e-20;
  for (let i = 0, j = 0; i < x.length; i += step, j++) {
    const end = Math.min(i + step, x.length);
    let sum = 0;
    for (let k = i; k < end; k++) sum += x[k] * x[k] + y[k] * y[k];
    e += (sum - e) / 15;
    energy[j] = e;
    if (e > peak) peak = e;
  }
  let a = 1, b = 0;
  for (let i = 0, j = 0; i < x.length; i += step, j++) {
    const next = wild * Math.sqrt(Math.sqrt(energy[j] / peak)), end = Math.min(i + step, x.length);
    const da = (Math.sqrt(1 - next * next) - a) / step, db = (next - b) / step;
    for (let k = i; k < end; k++) {
      a += da; b += db;
      L[k] += x[k] * (a + b * g[k]); R[k] += y[k] * (a + b * g[k < late ? k : k - late]);
    }
  }
}

/** How many parts of a plate wander each by itself. */
const PARTS = 7;
/**
 * One stroke on a cymbal, onto two microphones. `direct` is how loud the stick
 * leaves the modes at each of AT (dB), `fed` how loud they become as a hard
 * stroke's energy climbs from the low ones (Woodhouse shows it on a cymbal: the
 * harder it is hit the higher; the power of the force, `climb`, is fitted), in
 * `rise` seconds at 1 kHz; `ring` seconds to -60 dB. `soft` is how much of the
 * top a soft stroke lacks, dB an octave over 600 Hz: neither the stick nor what
 * climbs reaches as far (Iowa's crashes and chinas: half as bright soft as
 * hard). `stick` is the stick's own noise, duller too when it is laid on softly
 * and stays.
 *
 * A plate driven hard is in chaos (Chaigne, Touze and Thomas 2005): its high
 * modes take from each other and give, no two alike, and each is no line but a
 * band. `chaos` is how much of them that is, and how many Hz wide.
 */
function plate(rate, d, vel, seed) {
  const { direct, fed, ring, rise, climb, soft: lacks, stick: [gain, from, to, t60], chaos: [wild, wide] } = d;
  const die = dice(seed + 900), lows = [], highs = Array.from({ length: PARTS }, () => []), more = climb * 20 * Math.log10(Math.max(0.03, vel));
  let count = 0;
  for (const m of bronze(d)) {
    const dull = m.f > 600 ? lacks * (1 - vel) * Math.log2(m.f / 600) : 0, own = m.loud * (1 + 0.22 * near(die)) * 0.03;
    const a = own * 10 ** ((curve(direct, m.f) - dull) / 20), b = own * 10 ** ((curve(fed, m.f) + more - dull) / 20);
    const long = Math.max(0.03, curve(ring, m.f) * clamp(m.long, 0.4, 2)), turn = die(), modes = m.f < 900 ? lows : highs[count++ % PARTS];
    // What the stick leaves dies; what the others feed it is once more as much of it, less the same that dies while it is reached.
    // (Up the plate that takes longer: the energy goes from each to the next.)
    const k = b > a * 0.03 ? b / a : 0, [l, r] = [a * m.l, a * m.r];
    modes.push(mode(m.f, l * (1 + k), r * (1 + k), long, turn));
    if (k) modes.push(mode(m.f, -l * k, -r * k, 1 / (1 / long + 1 / (6.9 * (rise * (m.f / 1000) ** 0.35))), turn));
  }
  const longest = (modes) => modes.reduce((t, m) => Math.max(t, m.t60), 0);
  const n = Math.round(Math.min(d.lasts ?? 6, longest([...lows, ...highs.flat()]) * 1.3 + 0.05) * rate), [L, R] = pair(n);
  const b = wild * vel ** 0.4, part = pair(n);
  highs.forEach((some, k) => {
    if (!b) { ringing(L, R, rate, some); return; }
    const end = Math.min(n, Math.round(longest(some) * 1.35 * rate)), [x, y] = part.map((v) => v.subarray(0, end).fill(0)), g = unrest(end, rate, wide, seed + 41 + 7 * k);
    ringing(x, y, rate, some, 72);
    // (Each side hears it a moment apart.)
    settle(L, R, x, y, rate, g, b, 23 + 5 * k);
  });
  ringing(L, R, rate, lows);
  burst([L, R], rate, seed, { low: from, high: Math.max(from * 1.5, to * vel ** 1.2), t60, gain: gain * (0.35 + 0.65 * vel), side: 0.4 });
  // (What still rings where the recording ends is let go slowly; and metal is not still in no time: the stick is on it for a fraction of a millisecond.)
  const end = Math.round(n * 0.18), start = Math.round(0.0004 * rate);
  for (const x of [L, R]) {
    for (let i = 0; i < end; i++) x[n - 1 - i] *= i / end;
    for (let i = 0; i < start && i < n; i++) x[i] *= i / start;
  }
  return [L, R];
}

/** What two plates lying on each other say while they ring: they touch where the low modes shut the gap, and each touch is a crackle. */
function chatter(L, R, rate, seed, { gain, t60, tight, low, at }) {
  const n = Math.min(L.length, Math.round(t60 * 1.3 * rate)), die = new Noise(seed + 333), [a, b, c] = [at, at * 1.37, at * 1.93].map((f) => (2 * Math.PI * f) / rate);
  const fall = falls(t60, rate), lp = Math.exp((-2 * Math.PI * low) / rate);
  let [e, was, p, q] = [gain, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    const gap = (Math.sin(a * i) + 0.7 * Math.sin(b * i + 1) + 0.6 * Math.sin(c * i + 2)) / 2.3, shut = Math.max(0, gap - tight * 0.6);
    // (A touch is short and sharp: what changes of the noise, not the noise.)
    const u = die.next() * shut, x = Math.fround((u - was) * e), y = Math.fround(die.next() * shut * e * 0.6);
    was = u; e *= fall;
    p = x + (p - x) * lp; q = y + (q - y) * lp;
    L[i] += x - p + (y - q); R[i] += x - p - (y - q);
  }
}

/** A plate; hats have a second one (`touching`), and what shuts on air pushes it (`air`: how loud, at what pitch, how long and how late). */
export function metal(rate, d, vel, seed) {
  const [L, R] = plate(rate, d, vel, seed);
  if (d.touching) chatter(L, R, rate, seed, { ...d.touching, gain: d.touching.gain * vel ** 0.5 });
  if (d.air) { const [gain, hz, t60, at] = d.air; burst([L, R], rate, seed * 3, { low: hz * 0.7, high: hz * 1.5, t60, rise: 0.002, gain, at }); }
  for (const x of [L, R]) {
    if (d.trash) for (let i = 0; i < x.length; i++) x[i] = soft(x[i] * d.trash * vel) / (d.trash * vel) ** 0.7;
    heard(x, rate, [["high", d.cut ?? 60, 0.7], ["shelf", 9000, 0.7, d.top ?? 0]]);
  }
  return [L, R];
}

/**
 * A tambourine: pairs of small plates on pins round a hoop. A stroke throws
 * them all; each lands when it does, and bounces, less each time.
 */
export function tambourine(rate, { pairs, bounce, first, wait, long, dark, skin, skinHz, low, thick, bright }, vel, seed) {
  const own = dice(17), die = dice(seed), [L, R] = pair(Math.round(1.1 * rate));
  for (let who = 0; who < pairs; who++) {
    const turn = own() * 1.57;
    // (Each cup rings at a few pitches of its own, most between 4 and 11 kHz.)
    const cups = [1, 1.03, 1.47, 1.53, 2.05, 2.55, 2.7].map((r) => {
      const f = low * r * (0.96 + 0.13 * own()) * (0.985 + 0.03 * own());
      const a = 0.05 * (0.4 + own()) * r ** -dark * (r > 1.6 ? thick : 1) * r ** ((-bright * (1 - vel)) / 6.02);
      return { f, l: a * Math.cos(turn), r: a * Math.sin(turn), t60: long * (0.6 + 0.8 * own()) * r ** -0.5 };
    });
    let at = first * die() * 1.6, hard = vel * (0.5 + die()), gap = wait * (0.6 + 0.9 * die()) * (0.6 + 0.6 * vel);
    const hits = [];
    for (let k = 0; k < 14 && hard > 0.004; k++) { hits.push({ at, hard }); at += gap; gap *= 0.86 + 0.2 * die(); hard *= bounce * (0.7 + 0.6 * die()); }
    for (const { f, l, r, t60 } of cups) {
      const q = falls(t60, rate), w = (2 * Math.PI * f) / rate, c = 2 * q * Math.cos(w), d = q * q, s = Math.sin(w);
      let [a, b, i] = [0, 0, 0];
      const ring = (to) => { for (; i < to && i < L.length; i++) { const x = c * a - d * b; b = a; a = x; L[i] += x * l; R[i] += x * r; } };
      hits.forEach((hit, k) => { ring(Math.round(hit.at * rate)); a += s * hit.hard * (0.7 + 0.6 * ((k * 0.618 + f * 0.01) % 1)); });
      ring(i + Math.round(t60 * 1.2 * rate));
    }
  }
  burst([L, R], rate, seed, { low: skinHz, high: skinHz * 7, t60: 0.035, gain: skin * vel });
  return [L, R];
}

/** A steel rod bent in three, struck by another: what one of 9 inches rings at, `[Hz, dB, seconds]`, measured. */
const ROD = [[1265, -20, 2.5], [1443, -2, 9], [2700, -9, 2.4], [3037, -27, 1.4], [3243, -11, 1.8], [3732, -9, 1.8], [3791, -18, 5], [3983, 0, 3.6], [5444, -13, 1.6], [6541, -20, 0.9], [6631, -13, 1.4], [7481, -15, 1.5], [7948, -17, 1.2], [9240, -17, 1.1], [10410, -15, 1], [11574, -14, 1], [11819, -9, 1.6], [12930, -13, 0.8], [14217, -13, 0.7], [15715, -14, 0.5]];
export function triangle(rate, { hush, tilt, low, bright, tick }, vel, seed) {
  const die = dice(seed), modes = [];
  for (const [f, loud, t] of ROD) {
    const a = 0.1 * 10 ** ((loud + tilt * Math.log2(f / 4000) + (f < 2000 ? low : 0) - bright * (1 - vel) * Math.max(0, Math.log2(f / 3000)) + 1.6 * near(die)) / 20), turn = 0.3 + 0.9 * die();
    // (In two planes at once, a few Hz apart: how it shimmers.)
    modes.push(mode(f, a * Math.cos(turn), a * Math.sin(turn), t * hush, die()), mode(f * (1 + 0.0004 + 0.0009 * die()), a * 0.45 * Math.sin(turn), -a * 0.45 * Math.cos(turn), t * hush * 0.85, die()));
  }
  const [L, R] = pair(Math.round(7 * Math.min(1, hush * 1.2) * rate));
  ringing(L, R, rate, modes, 74);
  burst([L, R], rate, seed, { low: 5000, high: 17000, t60: 0.006, gain: tick * vel, side: 0.3 });
  return [L, R];
}
