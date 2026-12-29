// The kits: what each drum is made of, how it is tuned and damped, and how a
// record of it is made. The numbers of a drum are fitted to recordings of
// several of its kind, struck soft to hard (test/like/drums.js), and changed
// from there where a kit wants another.

import { Room, soft } from "./dsp.js";
import { bridged, claps808, cow808, cymbal808, hat808, kick909, metal909, snare808, snare909 } from "./drums-machine.js";
import { head, kettle, wires } from "./drums-head.js";
import { chatter, plate, tambourine, triangle } from "./drums-plate.js";
import { burst, dice, heard, near } from "./drums-ring.js";

/** A stroke from one microphone near and two far: what those add is only how the sides differ, so that in one channel it is as it was. */
function sides(x, rate, wide, seed) {
  const n = x.length, L = new Float32Array(n), R = new Float32Array(n), [a, b, c] = [0.0013, 0.0041, 0.0097].map((s, k) => Math.round(s * rate * (1 + 0.03 * ((seed + k) % 5))));
  let low = 0;
  for (let i = 0; i < n; i++) {
    const s = ((i >= a ? x[i - a] : 0) - 0.8 * (i >= b ? x[i - b] : 0) + 0.6 * (i >= c ? x[i - c] : 0)) * wide;
    low += (s - low) * 0.03;
    L[i] = x[i] + s - low; R[i] = x[i] - s + low;
  }
  return [L, R];
}
/** Its microphone and what it runs into: `[low cut, dB at 90 Hz, at 350, at 1300, over 5000]`, and how hard it is driven. */
function recorded(x, rate, d) {
  const [low, a, b, c, top] = d.ears ?? [30, 0, 0, 0, 0];
  heard(x, rate, [["high", low, 0.7], ["peak", 90, 0.9, a], ["peak", 350, 0.8, b], ["peak", 1300, 0.8, c], ["shelf", 5000, 0.7, top]]);
  if (d.drive) for (let i = 0; i < x.length; i++) x[i] = soft(x[i] * d.drive) / d.drive ** 0.6;
  return x;
}

/** A drum with a skin, and with wires if it has them. */
export const skin = (d, more = {}) => ({
  d, send: d.send, ...more,
  make(rate, vel, seed) {
    const { d } = this, x = head(rate, d, vel, seed, d.lasts);
    if (d.wires) { const w = wires(x, rate, d.wires, vel, seed); for (let i = 0; i < w.length; i++) x[i] += w[i]; }
    recorded(x, rate, d);
    return sides(x, rate, d.wide ?? 0.12, seed);
  },
});
/** A plate; hats have a second one (`touching`). */
export const metal = (d, more = {}) => ({
  d, send: d.send, takes: 3, down: 66, forces: [0.25, 0.5, 0.75, 1], ...more,
  make(rate, vel, seed) {
    const { d } = this, [L, R] = plate(rate, d, vel, seed, d.lasts);
    if (d.touching) chatter(L, R, rate, seed, { ...d.touching, gain: d.touching.gain * vel ** 0.5 });
    if (d.air) { const [gain, hz, t60, late = 0] = d.air; const y = new Float32Array(L.length); burst(y, y, rate, seed * 3, { low: hz * 0.7, high: hz * 1.5, t60, rise: 0.002, gain: gain * 0.5, at: late }); for (let i = 0; i < y.length; i++) { L[i] += y[i]; R[i] += y[i]; } }
    if (d.trash) for (const x of [L, R]) for (let i = 0; i < x.length; i++) x[i] = soft(x[i] * d.trash * vel) / (d.trash * vel) ** 0.7;
    for (const x of [L, R]) heard(x, rate, [["high", d.cut ?? 60, 0.7], ["shelf", 9000, 0.7, d.top ?? 0]]);
    return [L, R];
  },
});
const mono = (f, more = {}) => ({ takes: 4, wide: 0, ...more, make(rate, vel, seed, midi) { const x = f(rate, vel, seed, midi); return this.wide ? sides(x, rate, this.wide, seed) : [x, x]; } });
/** One sound over another. */
const both = (a, b, k) => (rate, vel, seed) => { const [x, y] = [a(rate, vel, seed), b(rate, vel, seed)], long = x.length >= y.length ? Float32Array.from(x) : Float32Array.from(y, (v) => v * k); if (long.length === x.length && x.length >= y.length) for (let i = 0; i < y.length; i++) long[i] += y[i] * k; else for (let i = 0; i < x.length; i++) long[i] += x[i]; return long; };

// ---- What was fitted ----
const wired = (loud, more) => ({ loud, slack: 0.002, spring: 210, keeps: 0.3, even: 0.58, low: 500, high: 6200, lift: 0.006, body: 0, tune: 400, ...more });
const F = {
  snare: { more: 0.022, hz: 191, ring: 0.244, damp: 0, air: 0.0226, at: 0.376, touch: 0.000564, tilt: -9, bend: 0.166, split: 0.00722, stick: [0.0302, 154, 10400, 0.00774], chest: [0.145, 107, 4120, 0.0706], wires: { loud: 18.8, slack: 0.0004, spring: 177, keeps: 0.546, even: 0.584, low: 250, high: 6230, lift: 0.009, body: -1.74, tune: 477 }, ears: [38.7, -7.08, 5.72, -9, -7.35], send: 0.367 },
  kick: { hz: 54, ring: 0.42, damp: 0.9, air: 0.15, at: 0.14, touch: 0.002, slow: 0.35, tilt: 0, bend: 0.3, settle: 0.02, split: 0.003, stick: [0.6, 2500, 7000, 0.02], chest: [0.35, 80, 320, 0.09], ears: [32, 2, -8, -3, 3], send: 0.12, wide: 0.04, wires: wired(0.6, { slack: 0.006, lift: 0.004, tune: 300 }) },
  tom: { more: 0.6, hz: 108, ring: 1.61, damp: 0.227, air: 0.064, at: 0.325, touch: 0.0057, tilt: -5, bend: 0.345, split: 0.01, stick: [0.112, 367, 4930, 0.0239], chest: [0.264, 239, 898, 0.344], ears: [109, 0.71, -8.15, -2.02, 0.97], send: 0.03, wires: { loud: 0.389, slack: 0.00944, spring: 113, keeps: 0.3, even: 0.517, low: 500, high: 3640, lift: 0.004, body: 1.45, tune: 150 } },
  floor: { more: 2.95, hz: 75.1, ring: 2.39, damp: 0.629, air: 0, at: 0.471, touch: 0.0058, tilt: -3.81, bend: 0.274, split: 0.0119, stick: [0.208, 2280, 3390, 0.0865], chest: [0.611, 285, 711, 0.243], ears: [160, 7.77, -7.92, -6.12, -6.98], send: 0.818, wires: { loud: 0.202, slack: 0.006, spring: 652, keeps: 0.3, even: 0.586, low: 762, high: 6200, lift: 0.0015, body: 0, tune: 150 } },
  hat: { top: 4, of: 11, low: 60, gap: 22.7, direct: [-9.27, -10.9, -12.9, -12.8, -12.2, -9.04], fed: [-34, -28.4, -22, -15.5, -8.92, -2.82], ring: [0.388, 0.259, 0.267, 0.374, 0.295, 0.239], rise: 0.003, climb: 0.893, soft: 2.06, stick: [0.0144, 250, 1010, 0.0119], touching: { gain: 0.00559, t60: 0.05, tight: 0, low: 2910, at: 875 }, send: 0.337, chaos: [0.999, 400] },
  open: { top: 3.5, of: 11, low: 244, gap: 25, direct: [-13, -16.5, -20.8, -18.1, -13.1, -6.31], fed: [-20.2, -15.5, -11.8, -9.1, -6, -8.87], ring: [1.15, 1.8, 2.38, 2.49, 1.71, 1.4], rise: 0.003, climb: 1.5, soft: 5, stick: [0.003, 218, 7600, 0.00738], touching: { gain: 0.0877, t60: 0.695, tight: 0, low: 1660, at: 238 }, send: 0.472, chaos: [0.606, 400] },
  foot: { of: 11, low: 285, gap: 35.8, direct: [-15.6, -17.8, -16, -10.5, -4.84, -1.6], fed: [-24.8, -18.4, -9.83, -1.18, -0.623, 1.38], ring: [0.491, 0.259, 0.205, 0.266, 0.296, 0.272], rise: 0.0513, climb: 0, soft: 3.11, stick: [0.00447, 171, 1450, 0.003], air: [6, 210, 0.0888, 0.00604], touching: { gain: 0.00204, t60: 3, tight: 0.574, low: 1680, at: 733 }, send: 0.555, chaos: [0.755, 400] },
  ride: { top: 3, of: 21, low: 300, gap: 41.3, direct: [-0.628, -14.6, -18, -10.2, -2.98, -4], fed: [-36, -25.7, -18.8, -17.2, -16, -16.1], ring: [21, 8.75, 5.5, 4, 1.59, 0.677], rise: 0.003, climb: 1.57, soft: 0, stick: [1, 150, 14000, 0.0214], send: 1.04, chaos: [0.283, 75.8] },
  bell: { of: 21, low: 300, gap: 25.9, direct: [1.38, -16.9, -6.48, 8, 0.683, -0.725], fed: [-30.6, -30, -29.7, -30.2, -28.3, -28], ring: [8.05, 4.95, 3.09, 1.45, 0.635, 0.21], rise: 0.018, climb: 3, soft: 4.83, stick: [1, 150, 6830, 0.0519], send: 0.244, chaos: [0.0965, 81.2] },
  crash: { top: 4, of: 17, low: 185, gap: 17.6, direct: [-12.1, -12, -13, -11, -13, -15], fed: [-13, -8, -3.89, -0.434, -6.54, -18.5], ring: [6, 6.1, 2.76, 3.45, 3.24, 0.627], rise: 0.0105, climb: 0.36, soft: 1.99, stick: [2.6, 150, 9000, 0.0571], send: 1.02, lasts: 5, chaos: [0.999, 142] },
  china: { top: 3, of: 19, low: 146, gap: 23.1, direct: [-19.8, -14.1, -7.67, -5.31, -6.98, -15.6], fed: [-28.7, -17.3, -3, -6.75, -15.5, -24.1], ring: [3.72, 3.18, 3.2, 3.03, 1.83, 2.12], rise: 0.0032, climb: 0.24, soft: 3.08, stick: [0.467, 157, 800, 0.1], trash: 4.03, send: 0.532, lasts: 5, chaos: [0.624, 164] },
  rim: { more: 0.233, hz: 301, ring: 0.198, damp: 0.27, air: 0, at: 0.405, touch: 0.0002, tilt: -6.69, bend: 0.0656, split: 0.0129, stick: [1.48, 6000, 5000, 0.15], chest: [2.07, 165, 1860, 0.122], ears: [28.8, 8, -0.251, -8.66, -9.28], send: 0.902 },
  field: { more: 0.02, hz: 119, ring: 0.482, damp: 0.502, air: 0, at: 0.5, touch: 0.00119, tilt: -9, bend: 0.158, split: 0.00689, stick: [0.00532, 244, 3200, 0.00794], chest: [0.3, 60, 1700, 0.35], wires: { loud: 10.1, slack: 0.00107, spring: 131, keeps: 0.584, even: 0.623, low: 313, high: 5200, lift: 0.00872, body: 0.155, tune: 154 }, ears: [15.6, 0.65, 3.21, -0.691, -2.9], send: 0.668 },
  bass: { more: 0.6, hz: 68.5, ring: 3.07, damp: 0.59, air: 0.0606, at: 0.373, touch: 0.00398, slow: 0.439, tilt: -2.38, bend: 0.0998, split: 0.00784, stick: [0.00814, 150, 847, 0.0119], chest: [0.207, 74.8, 500, 0.0638], ears: [19.2, -1.08, -12, 2.04, -3.84], send: 1.01 },
  kettle: { ring: 1.41, touch: 0.000263, slow: 1.2, thump: 0.133, tilt: 0.471, bend: 0.285, high: 1.55, sheen: 0.654, thud: [0.0299, 80, 3050, 0.3], ears: [83.9, 8, -3.24, 1.74, 9], send: 0.475 },
  pair: { of: 31, low: 257, gap: 18, direct: [-7.72, -14.6, -16, -19.6, -26, -34.1], fed: [-11.6, -8.77, -1.78, 8, 6.55, 4.16], ring: [4.5, 4.6, 4.4, 3.8, 2.02, 1.2], rise: 0.0173, climb: 0.64, soft: 2.79, stick: [0.518, 150, 800, 0.1], air: [5.29, 140, 0.12, 0.02], send: 0.5, lasts: 5, chaos: [0.967, 20] },
  suspended: { of: 33, low: 303, gap: 45, direct: [-6, 8, -22.1, -35.1, -32.4, -45], fed: [4.41, -2.25, 0.0966, 4.8, -8, -28.5], ring: [8.96, 6.53, 7.5, 6, 4.45, 3.9], rise: 0.153, climb: 2.32, soft: 7.09, stick: [0.003, 150, 1760, 0.003], send: 1.49, lasts: 6, chaos: [0.999, 400] },
  tam: { of: 41, low: 67.4, gap: 13, high: 9450, direct: [-4.29, 5, -16, -35, -45, -45], fed: [-4, -4.84, -4, -8, -18, -31.1], ring: [13.4, 12.7, 9, 5, 2.4, 1], rise: 0.213, climb: 2.84, soft: 4, stick: [0.0296, 150, 800, 0.065], send: 0.867, lasts: 9, chaos: [0, 29.6] },
  tambourine: { bright: 5.25, pairs: 15.8, bounce: 0.828, first: 0.00461, wait: 0.021, long: 0.11, dark: -0.0282, skin: 1.73, skinHz: 284, low: 4090, thick: 1.25, send: 0.0946 },
  triangle: { hush: 0.689, tilt: 9, low: -5.52, bright: 3.06, tick: 0.002, send: 1.28 },
  conga: { more: 0.0356, hz: 154, ring: 0.27, damp: 0.421, air: 0.0244, at: 0.614, touch: 0.00234, slow: 0.242, tilt: -5.5, bend: 0, split: 0.000919, stick: [0.0246, 5900, 5110, 0.0812], chest: [0.268, 60, 718, 0.167], ears: [17.8, 1.74, -0.25, -9, 5.43], send: 0.902 },
  slap: { hz: 215, ring: 0.3, damp: 0.3, air: 0.1, at: 0.85, touch: 0.0003, tilt: 1, bend: 0.02, split: 0.01, stick: [1.4, 1500, 8000, 0.05], chest: [0.3, 300, 2500, 0.08], ears: [70, 0, 0, 0, 0], send: 0.35 },
  davul: { more: 0.481, hz: 70.7, ring: 0.39, damp: 0.518, air: 0, at: 0.02, touch: 0.00236, slow: 1.2, tilt: -0.105, bend: 0.101, split: 0.00246, stick: [0.0686, 641, 1470, 0.0217], chest: [0.0676, 683, 1490, 0.337], ears: [157, 4.69, -9.74, -1.46, -4.56], send: 0.7 },
  frame: { more: 0.709, hz: 89.9, ring: 1.57, damp: 0.6, air: 0.154, at: 0.109, touch: 0.000863, slow: 0.05, tilt: -0.705, bend: 0.17, split: 0.0242, stick: [0.0169, 361, 16000, 0.00843], chest: [0.114, 294, 3370, 0.223], ears: [114, 1.97, -12, -1.29, 1.14], send: 0.545 },
  doum: { more: 0.0265, hz: 143, ring: 1.15, damp: 1.73, air: 0.4, at: 0.24, touch: 0.000629, slow: 0.05, tilt: -9, bend: 0.03, split: 0.0186, stick: [0.15, 1580, 1560, 0.0337], chest: [0.135, 60, 1190, 0.171], ears: [77.8, -1.17, -12, -0.0934, 2.67], send: 0.0453 },
  tek: { more: 1.79, hz: 268, ring: 0.265, damp: 0.308, air: 0.144, at: 0.797, touch: 0.000818, tilt: 0.867, bend: 0.0413, split: 0.00153, stick: [1.29, 4920, 16000, 0.00937], chest: [0.232, 772, 6000, 0.0385], ears: [103, 8, -3.64, -4.13, -7.74], send: 0.317 },
  claps: { many: 16, spread: 0.046, dull: 0.847, t60: 0.15 },
  shaker: { long: 0.0462, hz: 5170, width: 1.5, tick: 0.282, crisp: 0.25 },
  breakSnare: { more: 0.605, hz: 197, ring: 0.355, damp: 0.132, air: 0, at: 0.255, touch: 0.000891, tilt: -9, bend: 0.0394, split: 0.006, stick: [4.18, 256, 4590, 0.00599], chest: [0.161, 287, 2010, 0.126], wires: { loud: 10.5, slack: 0.00377, spring: 173, keeps: 0.272, even: 0.685, low: 250, high: 4970, lift: 0.00878, body: -8, tune: 400 }, ears: [71.5, 2.23, 0.943, -8.88, -5.26], send: 0.03 },
  metalKick: { more: 0.02, hz: 43.4, ring: 0.291, damp: 0.737, air: 0, at: 0.344, touch: 0.00176, slow: 0.425, tilt: -0.678, bend: 0.00472, settle: 0.0424, split: 0.00161, stick: [0.249, 515, 2360, 0.036], chest: [0.523, 71.6, 792, 0.182], ears: [15, 2.39, -12, -8.86, 0.159], send: 0.269, wide: 0.04, wires: { loud: 0.6, slack: 0.00181, spring: 453, keeps: 0.554, even: 0.487, low: 284, high: 6200, lift: 0.00381, body: -4.89, tune: 485 } },
  metalSnare: { more: 0.628, hz: 183, ring: 0.236, damp: 0.139, air: 0.0231, at: 0.254, touch: 0.000203, tilt: -8.64, bend: 0.0455, split: 0.00546, stick: [0.0237, 974, 5810, 0.00645], chest: [0.12, 610, 2680, 0.156], wires: { loud: 12.8, slack: 0.00257, spring: 181, keeps: 0.37, even: 0.559, low: 250, high: 6240, lift: 0.00663, body: -5.6, tune: 439 }, ears: [131, -5.45, 5.25, -5.17, -3.25], send: 0.343 },
};

/** A crowd's hands: each a hollow between two palms that rings once (from 700 to 2200 Hz here, by how they are held: a guess, then fitted). */
function clapping(rate, { many, spread, dull = 1, t60 = 0.045 }, vel, seed) {
  const die = dice(seed), n = Math.round(0.45 * rate), [L, R] = [new Float32Array(n), new Float32Array(n)];
  for (let k = 0; k < many; k++) {
    const x = new Float32Array(n), side = 2 * die() - 1, at = 0.002 + spread * die() * (0.6 + 0.8 * die()), hz = 700 * 3.1 ** die(), g = (0.5 + 0.8 * die()) / Math.sqrt(many);
    burst(x, x, rate, seed * 31 + k, { low: hz * 0.75, high: hz * 1.5, t60: t60 * (0.7 + 0.6 * die()), gain: g, at });
    burst(x, x, rate, seed * 37 + k, { low: 1800, high: 9000 * dull, t60: 0.011, gain: g * (0.35 + 0.5 * vel), at });
    for (let i = 0; i < n; i++) { L[i] += x[i] * (1 - 0.7 * side); R[i] += x[i] * (1 + 0.7 * side); }
  }
  return [L, R];
}
/** Seeds in a box, thrown at its wall: they come over a tenth of a second and each is a tick. */
function shaken(rate, { long = 0.075, hz = 3200, width = 3, tick = 0.012, crisp = 0.5 }, vel, seed) {
  const die = dice(seed), n = Math.round((long * 3.2 + 0.15) * rate), x = new Float32Array(n), y = new Float32Array(n);
  const many = Math.round(260 * long / 0.075);
  for (let k = 0; k < many; k++) { const t = long * (0.95 + 0.42 * near(die) + (k % 9 === 0 ? 1.2 * die() : 0)); const i = Math.round(t * rate); if (i > 0 && i < n) { const h = (die() - 0.5) * (0.3 + die()); x[i] += h * (0.4 + 1.2 * die()); y[i] += h * (0.4 + 1.2 * die()); } }
  const fall = 10 ** (-3 / (tick * rate)), noise = dice(seed + 5);
  for (const z of [x, y]) { let e = 0; for (let i = 0; i < n; i++) { const h = z[i]; e = e * fall + Math.abs(h); z[i] = h * crisp + e * (noise() - 0.5); } heard(z, rate, [["high", hz * (0.85 + 0.2 * vel), 0.8], ["low", hz * width * (0.7 + 0.4 * vel), 0.7]]); }
  return [x, y];
}

/** A drum changed from another: what is named in `more` is set, and a function changes what was there. */
export function from(d, more) {
  const out = structuredClone(d);
  for (const [k, v] of Object.entries(more)) out[k] = typeof v === "function" ? v(out[k]) : v && typeof v === "object" && !Array.isArray(v) && out[k] ? from(out[k], v) : v;
  return out;
}
const times = (k) => (v) => (Array.isArray(v) ? v.map((x) => x * k) : v * k);

// ---- Where they sit, for whoever plays them ----
const SIDE = { hat: 0.3, open: 0.3, foot: 0.3, ride: -0.35, bell: -0.32, crash: 0.38, china: -0.45, tom: 0.22, floor: -0.35, rim: 0.05 };
const GAIN = { kick: 0.42, snare: 0.38, ghost: 0.3, rim: 0.14, hat: 0.083, open: 0.12, foot: 0.06, ride: 0.08, bell: 0.085, crash: 0.175, china: 0.2, tom: 0.27, floor: 0.3 };
/** The drums all rock kits have, from what they are made of. */
const rock = (name, d, gains = {}) => {
  const g = (hit) => ({ gain: (gains[hit] ?? 1) * GAIN[hit], side: SIDE[hit] ?? 0 });
  return {
    kick: skin(d.kick, { ...g("kick"), takes: 5, group: "kick", stops: 0.03 }),
    snare: skin(d.snare, { ...g("snare"), takes: 6, gated: true }), ghost: skin(d.ghost ?? from(d.snare, { at: 0.55 }), { ...g("ghost"), takes: 5 }),
    rim: skin(d.rim ?? F.rim, g("rim")), tom: skin(d.tom, g("tom")), floor: skin(d.floor, g("floor")),
    hat: metal(d.hat, { ...g("hat"), takes: 5, group: "hat", stops: 0.05 }), open: metal(d.open, { ...g("open"), takes: 2, group: "hat", stops: 0.05 }), foot: metal(d.foot, { ...g("foot"), group: "hat", stops: 0.05 }),
    ride: metal(d.ride, g("ride")), bell: metal(d.bell, { ...g("bell"), takes: 2 }), crash: metal(d.crash, { ...g("crash"), takes: 2 }), china: metal(d.china, { ...g("china"), takes: 2 }),
  };
};
const plates = { hat: F.hat, open: F.open, foot: F.foot, ride: F.ride, bell: F.bell, crash: F.crash, china: F.china };

/** Thin and cold: a small snare cranked up, a damped kick that is mostly its beater, no lows from any microphone. */
const cold = {
  kick: from(F.metalKick, { hz: 58, ring: times(0.7), ears: [55, -2, -9, 1, 5], send: 0.16 }),
  snare: from(F.metalSnare, { hz: times(1.32), ring: times(0.7), ears: ([low, a, b, c, d]) => [150, a - 4, b - 1, c + 2, d + 2], send: 0.7 }),
  rim: F.rim, tom: from(F.tom, { hz: times(1.12), ears: ([, a, b, c, d]) => [85, a - 2, b, c + 1, d + 2], send: 0.6 }), floor: from(F.floor, { hz: times(1.1), ears: ([, a, b, c, d]) => [70, a - 2, b, c + 1, d + 2], send: 0.6 }),
  hat: from(F.hat, { cut: 400, send: 0.5 }), open: from(F.open, { cut: 400, send: 0.5 }), foot: from(F.foot, { cut: 200, send: 0.5 }),
  ride: from(F.ride, { cut: 400, send: 0.5 }), bell: from(F.bell, { cut: 400, send: 0.5 }), crash: from(F.crash, { cut: 350, send: 0.55 }), china: from(F.china, { cut: 300, send: 0.55 }),
};
/** Big: heads low and slack for their pitch, pressed hard into a desk. */
const huge = {
  kick: from(F.metalKick, { hz: 52, ring: times(1.15), bend: 0.9, settle: 0.022, drive: 2.2, ears: ([, a, b, c, d]) => [28, a + 3, b, c, d + 1], send: 0.02 }),
  snare: from(F.metalSnare, { ring: times(1.25), drive: 2.4, ears: ([low, a, b, c, d]) => [70, a, b + 2, c, d], send: 1 }),
  rim: F.rim, tom: from(F.tom, { hz: times(0.86), drive: 1.6, send: 0.12 }), floor: from(F.floor, { hz: times(0.82), drive: 1.6, send: 0.12 }),
  hat: from(F.hat, { cut: 500, send: 0.06 }), open: from(F.open, { cut: 500, send: 0.08 }), foot: from(F.foot, { cut: 200, send: 0.06 }), ride: from(F.ride, { cut: 400, send: 0.1 }), bell: from(F.bell, { cut: 400, send: 0.1 }), crash: from(F.crash, { cut: 200, send: 0.25 }), china: from(F.china, { cut: 200, send: 0.25 }),
};

export { F };
export const KITS = {
  studio: { room: { seconds: 0.55, size: 0.36, dark: 0.35, much: 1 }, hits: rock("studio", { ...F, ...plates }) },
  metal: { room: { seconds: 0.7, size: 0.5, dark: 0.3, much: 1, squash: 0 }, hits: rock("metal", { ...F, ...plates, kick: F.metalKick, snare: F.metalSnare }) },
  break: { room: { seconds: 0.4, size: 0.34, dark: 0.35, much: 1 }, hits: rock("break", { ...F, ...plates, snare: F.breakSnare }) },
  march: { room: { seconds: 1.1, size: 0.7, dark: 0.35, much: 1 }, hits: {
    snare: skin(F.field, { gain: 0.34, takes: 6 }), bass: skin(F.bass, { gain: 0.36 }),
    timpani: { d: F.kettle, send: 0.45, gain: 0.34, pitch: 48, takes: 3, make(rate, vel, seed, midi) { return sides(recorded(kettle(rate, 440 * 2 ** ((midi - 69) / 12), this.d, vel, seed), rate, this.d), rate, 0.1, seed); } },
    cymbal: metal(F.pair, { gain: 0.19, takes: 2 }), suspended: metal(F.suspended, { gain: 0.13, takes: 2, most: 14 }), tamtam: metal(F.tam, { gain: 0.22, takes: 1 }),
    // (Two hands, each stroke let bounce; a cymbal's roll is felt that wakes the plate from below.)
    roll: { roll: { of: "snare", every: 0.047, from: 0.6, to: 0.95, bow: 1 } }, swell: { roll: { of: "suspended", every: 0.083, from: 0.14, to: 1, bow: 1.5 } },
    tambourine: { d: F.tambourine, send: 0.4, gain: 0.1, takes: 4, side: 0.25, make(rate, vel, seed) { return tambourine(rate, this.d, vel, seed); } },
    triangle: { d: F.triangle, send: 0.4, gain: 0.055, takes: 3, side: -0.25, make(rate, vel, seed) { return triangle(rate, this.d, vel, seed); } },
  } },
  // Black metal: a snare all crack, a kick all point, and everything heard from the other end of a cold room.
  blast: { room: { seconds: 1.25, size: 0.85, dark: 0.3, much: 1.5, squash: 0.6 }, hits: rock("blast", cold) },
  // A floor of people waits for two blows: the snare's room is shut as it blooms.
  heavy: { room: { seconds: 1.4, size: 0.75, dark: 0.22, much: 2.2, squash: 0.5, gate: 0.27 }, hits: {
    ...rock("heavy", huge, { hat: 1.25, open: 1.25 }),
    clap: mono((rate, vel, seed) => claps808(rate, { tone: 1250, decay: 0.24, bursts: 5, gap: 0.008, q: 1.6 }, vel, seed), { gain: 0.25, wide: 0.5, send: 0.5, gated: true }),
  } },
  // An 808, with a 909's ride and china: nothing here was ever struck.
  machine: { room: { seconds: 0.5, size: 0.5, dark: 0.4, much: 0.4 }, hits: {
    kick: mono((rate, vel) => bridged(rate, { hz: 50, decay: 0.75, tone: 0.75, sigh: 1.1, drive: 0.55 }, vel), { gain: 0.5, steady: true, takes: 1, group: "kick", stops: 0.012, send: 0.05 }),
    snare: mono(both((r, v, s) => snare808(r, { hz: 186, tone: 0.55, decay: 0.24, snappy: 0.72 }, v, s), (r, v, s) => claps808(r, { decay: 0.2 }, v, s), 0.28), { gain: 0.4, send: 0.25, wide: 0.06 }),
    ghost: mono((r, v, s) => snare808(r, { hz: 190, tone: 0.6, decay: 0.14, snappy: 0.6 }, v, s), { gain: 0.3, send: 0.2 }),
    clap: mono(both((r, v, s) => claps808(r, { decay: 0.34 }, v, s), (r, v, s) => snare808(r, { hz: 205, decay: 0.16, snappy: 0.7 }, v, s), 0.4), { gain: 0.27, send: 0.4, wide: 0.25 }),
    snap: mono((r, v, s) => claps808(r, { tone: 2100, decay: 0.07, gap: 0.006, bursts: 2, q: 3 }, v, s), { gain: 0.145, side: -0.15, send: 0.4, wide: 0.2 }),
    // (A rim shot is two Ts, 455 and 1667 Hz, into a hard edge.)
    rim: mono((r, v) => { const a = bridged(r, { hz: 455, decay: 0.05, attack: 0, sigh: 0, tone: 1 }, v), b = bridged(r, { hz: 1390, decay: 0.035, attack: 0, sigh: 0, tone: 1 }, v); return a.map((x, i) => soft((0.6 * x + (b[i] ?? 0)) * 3) * 0.6); }, { gain: 0.15, side: 0.1, steady: true, takes: 1, send: 0.3 }),
    perc: mono((r, v, s) => bridged(r, { hz: 250 + 6 * (s % 3), decay: 0.24, attack: 0.25, sigh: 0.2, tone: 0.8, click: 0.4 }, v), { gain: 0.16, side: -0.42, send: 0.3 }),
    cow: mono((r, v, s) => cow808(r, {}, v, s), { gain: 0.2, side: 0.3, send: 0.2 }),
    tom: mono((r, v) => bridged(r, { hz: 122, decay: 0.42, attack: 0.35, sigh: 0.3, click: 0.3 }, v), { gain: 0.28, side: 0.3, steady: true, takes: 1, send: 0.2 }),
    floor: mono((r, v) => bridged(r, { hz: 82, decay: 0.55, attack: 0.35, sigh: 0.3, click: 0.3 }, v), { gain: 0.3, side: -0.3, steady: true, takes: 1, send: 0.2 }),
    hat: mono((r, v, s) => hat808(r, { decay: 0.075 }, v, s), { gain: 0.085, side: 0.22, group: "hat", stops: 0.02, takes: 5, send: 0.1 }),
    foot: mono((r, v, s) => hat808(r, { decay: 0.045, tone: 6400 }, v, s), { gain: 0.06, side: 0.22, group: "hat", stops: 0.02, send: 0.1 }),
    open: mono((r, v, s) => hat808(r, { decay: 0.55 }, v, s), { gain: 0.1, side: 0.26, group: "hat", stops: 0.02, send: 0.15, wide: 0.08 }),
    ride: mono((r, v, s) => metal909(r, { decay: 1.7, cut: 3200, ring: 5600, tune: 0.8 }, v, s), { gain: 0.07, side: -0.34, send: 0.15, wide: 0.12 }),
    bell: mono((r, v, s) => cow808(r, { decay: 0.9, tune: 1.5 }, v, s), { gain: 0.09, side: -0.3, send: 0.2 }),
    crash: mono((r, v, s) => cymbal808(r, { decay: 2.6, tone: 0.55 }, v, s), { gain: 0.16, side: 0.3, takes: 2, send: 0.3, wide: 0.2 }),
    china: mono((r, v, s) => metal909(r, { decay: 1.3, cut: 2100, ring: 3600, tune: 0.55 }, v, s), { gain: 0.17, side: -0.4, takes: 2, send: 0.3, wide: 0.2 }),
  } },
  // One drum that is the whole song: a 909's, through too much of everything, twice.
  gabber: { room: { seconds: 0.35, size: 0.4, dark: 0.3, much: 0.5 }, hits: {
    kick: mono((rate, vel, seed) => {
      const x = kick909(rate, { hz: 54, decay: 0.95, punch: 1, click: 0.9, drive: 0.6 }, vel, seed), fade = 10 ** (-3 / (0.62 * rate));
      let [low, e] = [0, 1];
      // (Into a desk's input, a filter that leaves its middle, and in again: the tail is a square that growls, and it still falls.)
      heard(x, rate, [["peak", 210, 1, 7], ["shelf", 3500, 0.7, -5]]);
      for (let i = 0; i < x.length; i++) { const u = soft(x[i] * (3 + 5 * vel)); low += (u - low) * 0.008; e *= i > 0.2 * rate ? fade : 1; x[i] = soft((u - 0.35 * low) * 2.6 + 0.12) * e; }
      heard(x, rate, [["high", 34, 0.8], ["peak", 1700, 0.8, 3], ["low", 9500, 0.7]]);
      return x;
    }, { gain: 0.62, takes: 2, group: "kick", stops: 0.01, send: 0.12 }),
    snare: mono((r, v, s) => snare909(r, { hz: 200, tone: 0.6, snappy: 0.75 }, v, s).map((x) => soft(x * 2.4) * 0.7), { gain: 0.4, send: 0.4, wide: 0.1 }),
    ghost: mono((r, v, s) => snare909(r, { hz: 205, tone: 0.2, snappy: 0.6 }, v, s), { gain: 0.3, send: 0.3 }),
    clap: mono((r, v, s) => claps808(r, { tone: 1100, gap: 0.007, bursts: 5, decay: 0.22, q: 3, drive: 2.6 }, v, s), { gain: 0.27, send: 0.4, wide: 0.3 }),
    rim: mono((r, v) => bridged(r, { hz: 1390, decay: 0.05, attack: 0, sigh: 0, tone: 1, drive: 1 }, v), { gain: 0.15, steady: true, takes: 1, send: 0.3 }),
    hat: mono((r, v, s) => metal909(r, { decay: 0.075 }, v, s), { gain: 0.08, side: 0.2, group: "hat", stops: 0.02, takes: 5, send: 0.15 }),
    foot: mono((r, v, s) => metal909(r, { decay: 0.045 }, v, s), { gain: 0.055, side: 0.2, group: "hat", stops: 0.02, send: 0.15 }),
    open: mono((r, v, s) => metal909(r, { decay: 0.42 }, v, s), { gain: 0.1, side: 0.2, group: "hat", stops: 0.02, send: 0.15, wide: 0.1 }),
    ride: mono((r, v, s) => metal909(r, { decay: 1.9, cut: 3200, ring: 5600, tune: 0.8 }, v, s), { gain: 0.07, side: -0.3, send: 0.2, wide: 0.12 }),
    bell: mono((r, v, s) => metal909(r, { decay: 1.2, cut: 2600, ring: 4100, tune: 0.66 }, v, s), { gain: 0.07, side: -0.3, send: 0.2 }),
    crash: mono((r, v, s) => metal909(r, { decay: 2.6, cut: 2600, ring: 4800, tune: 0.7 }, v, s), { gain: 0.16, side: 0.3, takes: 2, send: 0.3, wide: 0.25 }),
    china: mono((r, v, s) => metal909(r, { decay: 1.4, cut: 1900, ring: 3300, tune: 0.5 }, v, s).map((x) => soft(x * 3) * 0.6), { gain: 0.17, side: -0.35, takes: 2, send: 0.3, wide: 0.25 }),
    tom: mono((r, v, s) => kick909(r, { hz: 130, decay: 0.34, punch: 0.16, click: 0.25 }, v, s).map((x) => soft(x * 2) * 0.7), { gain: 0.28, side: 0.25, send: 0.2 }),
    floor: mono((r, v, s) => kick909(r, { hz: 88, decay: 0.42, punch: 0.16, click: 0.25 }, v, s).map((x) => soft(x * 2) * 0.7), { gain: 0.3, side: -0.25, send: 0.2 }),
  } },
  hand: { room: { seconds: 0.5, size: 0.4, dark: 0.35, much: 1 }, hits: {
    frame: skin(F.frame, { gain: 0.27 }), davul: skin(F.davul, { gain: 0.33 }), conga: skin(F.conga, { gain: 0.24 }), slap: skin(F.slap, { gain: 0.22 }),
    darbuka: skin(F.doum, { gain: 0.26, by: (vel) => (vel > 0.85 ? "darbuka" : vel > 0.45 ? "tek" : "ka") }), tek: skin(F.tek, { gain: 0.18 }), ka: skin(F.tek, { gain: 0.15 }),
    claps: { d: F.claps, send: 0.4, gain: 0.2, takes: 5, make(rate, vel, seed) { return clapping(rate, this.d, vel, seed); } },
    shaker: { d: F.shaker, send: 0.25, gain: 0.075, takes: 6, side: 0.2, make(rate, vel, seed) { return shaken(rate, this.d, vel, seed); } },
  } },
};
