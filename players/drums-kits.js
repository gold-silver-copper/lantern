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
  d, send: d.send, takes: 3, down: 66, ...more,
  make(rate, vel, seed) {
    const { d } = this, [L, R] = plate(rate, d, vel, seed, d.lasts);
    if (d.touching) chatter(L, R, rate, seed, { ...d.touching, gain: d.touching.gain * vel ** 0.5 });
    if (d.air) { const [gain, hz, t60, late = 0] = d.air; const y = new Float32Array(L.length); burst(y, y, rate, seed * 3, { low: hz * 0.7, high: hz * 1.5, t60, rise: 0.002, gain: gain * 0.5, at: late }); for (let i = 0; i < y.length; i++) { L[i] += y[i]; R[i] += y[i]; } }
    if (d.trash) for (const x of [L, R]) for (let i = 0; i < x.length; i++) x[i] = soft(x[i] * d.trash * vel) / (d.trash * vel) ** 0.7;
    for (const x of [L, R]) heard(x, rate, [["high", d.cut ?? 60, 0.7]]);
    return [L, R];
  },
});
const mono = (f, more = {}) => ({ takes: 4, wide: 0, ...more, make(rate, vel, seed, midi) { const x = f(rate, vel, seed, midi); return this.wide ? sides(x, rate, this.wide, seed) : [x, x]; } });
/** One sound over another. */
const both = (a, b, k) => (rate, vel, seed) => { const [x, y] = [a(rate, vel, seed), b(rate, vel, seed)], long = x.length >= y.length ? Float32Array.from(x) : Float32Array.from(y, (v) => v * k); if (long.length === x.length && x.length >= y.length) for (let i = 0; i < y.length; i++) long[i] += y[i] * k; else for (let i = 0; i < x.length; i++) long[i] += x[i]; return long; };

// ---- What was fitted ----
const wired = (loud, more) => ({ loud, slack: 0.002, spring: 210, keeps: 0.3, even: 0.58, low: 500, high: 6200, lift: 0.006, body: 0, tune: 400, ...more });
const F = {
  snare: { hz: 197, ring: 0.244, damp: 0, air: 0.0226, at: 0.451, touch: 0.000571, tilt: -9, bend: 0.116, split: 0.00289, stick: [0.573, 556, 16000, 0.0032], chest: [0.0955, 78.6, 1970, 0.0493], wires: { loud: 18.8, slack: 0.0004, spring: 177, keeps: 0.544, even: 0.597, low: 250, high: 6230, lift: 0.009, body: -3.79, tune: 400 }, ears: [37.2, -1.53, 5.06, -6.33, -5.78], send: 0.286 },
  kick: { hz: 54, ring: 0.42, damp: 0.9, air: 0.15, at: 0.14, touch: 0.002, slow: 0.35, tilt: 0, bend: 0.3, settle: 0.02, split: 0.003, stick: [0.6, 2500, 7000, 0.02], chest: [0.35, 80, 320, 0.09], ears: [32, 2, -8, -3, 3], send: 0.12, wide: 0.04, wires: wired(0.6, { slack: 0.006, lift: 0.004, tune: 300 }) },
  tom: { hz: 108, ring: 1.61, damp: 0.227, air: 0, at: 0.185, touch: 0.0057, tilt: -5, bend: 0.4, split: 0.01, stick: [0.112, 299, 4930, 0.0239], chest: [0.264, 105, 898, 0.344], ears: [109, 0.0595, -9.49, -2.26, 3.14], send: 0.0815, wires: wired(0.6, { slack: 0.006, lift: 0.004, tune: 300 }) },
  floor: { hz: 75.1, ring: 2.39, damp: 0.6, air: 0, at: 0.471, touch: 0.0058, tilt: -3.81, bend: 0.274, split: 0.0119, stick: [0.208, 2280, 3390, 0.0865], chest: [0.611, 90.9, 711, 0.243], ears: [152, 7.12, -7.92, -4.19, -4.81], send: 0.818, wires: wired(0.6, { slack: 0.006, lift: 0.004, tune: 300 }) },
  hat: { of: 11, low: 60, gap: 22.3, direct: [-9.27, -10.9, -11.9, -11.5, -12.2, -14.6], fed: [-34, -28.4, -22.4, -15.2, -3.66, -0.502], ring: [0.34, 0.317, 0.36, 0.327, 0.254, 0.239], rise: 0.0039, climb: 0.63, soft: 2.73, stick: [5, 150, 800, 0.0183], touching: { gain: 0.00175, t60: 0.152, tight: 0.473, low: 1730, at: 373 }, send: 0.173, chaos: [0.95, 90] },
  open: { of: 11, low: 244, gap: 24, direct: [-13, -16.5, -20.8, -16.9, -13.2, -6.31], fed: [-25.3, -15.5, -18, -16.1, -6, -8.55], ring: [0.94, 1.8, 2, 2.49, 1.71, 1.4], rise: 0.00536, climb: 0.573, soft: 9, stick: [2.08, 384, 9000, 0.008], touching: { gain: 0.0493, t60: 0.651, tight: 0.0241, low: 1500, at: 238 }, send: 0.725, chaos: [0.95, 90] },
  foot: { of: 11, low: 330, gap: 30, direct: [-16, -18, -16, -10, -8, -8], fed: [-24, -24, -18, -10, -6, -6], ring: [0.3, 0.3, 0.28, 0.24, 0.2, 0.17], rise: 0.012, climb: 1, soft: 1, stick: [0.05, 300, 9000, 0.02], air: [1, 210, 0.05, 0.004], touching: { gain: 0.05, t60: 0.12, tight: 0.2, low: 3000, at: 330 }, send: 0.3, chaos: [0.95, 90] },
  ride: { of: 21, low: 300, gap: 22, direct: [-22, -16, -18, -8, -8, -4], fed: [-24, -20, -22, -14, -16, -18], ring: [7, 6.5, 5.5, 4, 2, 0.8], rise: 0.03, climb: 1, soft: 1.5, stick: [1, 600, 14000, 0.02], send: 0.3, chaos: [0.6, 90] },
  bell: { of: 21, low: 300, gap: 34, direct: [-16, -12, -10, 0, -6, -10], fed: [-34, -34, -30, -24, -26, -28], ring: [6, 6, 5, 3.4, 1.7, 0.7], rise: 0.03, climb: 1, soft: 2, stick: [1, 900, 12000, 0.012], send: 0.3, chaos: [0.3, 90] },
  crash: { of: 17, low: 190, gap: 18.7, direct: [-12.1, -12, -13, -11, -13, -15], fed: [-13, -8, -3.89, 0, -6.54, -18.5], ring: [5, 6.1, 4.6, 3.45, 2.4, 1.2], rise: 0.0231, climb: 1.11, soft: 2.41, stick: [2.6, 150, 9000, 0.0353], send: 0.515, lasts: 4.6, chaos: [0.8, 90] },
  china: { of: 19, low: 140, gap: 26.1, direct: [-21.5, -14.1, -7.67, -5.31, -6.98, -15.6], fed: [-28.7, -14, -2, -6.75, -15.7, -24.1], ring: [5.28, 3.51, 2.6, 2.73, 2.32, 0.855], rise: 0.003, climb: 0, soft: 0, stick: [0.891, 150, 800, 0.0763], trash: 3.58, send: 1.15, lasts: 3, chaos: [0.8, 90] },
  rim: { hz: 430, ring: 0.12, damp: 0.1, air: 0, at: 0.6, touch: 0.0003, tilt: 0, bend: 0, split: 0.02, stick: [0.8, 700, 6000, 0.05], chest: [0.4, 300, 2500, 0.09], ears: [90, 0, 0, 0, 0], send: 0.35 },
  field: { hz: 170, ring: 0.7, damp: 0.5, air: 0.05, at: 0.5, touch: 0.0008, tilt: -2, bend: 0.05, split: 0.006, stick: [0.2, 500, 5000, 0.006], chest: [0.3, 120, 1700, 0.35], wires: wired(16), ears: [45, 0, 1, -2, -4], send: 0.5 },
  bass: { hz: 60, ring: 3.2, damp: 0.6, air: 0.1, at: 0.3, touch: 0.004, slow: 0.4, tilt: -2, bend: 0.03, split: 0.006, stick: [0.05, 300, 2500, 0.05], chest: [0.1, 80, 500, 0.4], ears: [24, 0, 0, 0, 0], send: 0.5 },
  kettle: { ring: 2.6, touch: 0.002, slow: 0.55, thump: 1, tilt: -1, bend: 0.006, high: 1.5, sheen: 0.3, thud: [0.08, 150, 1800, 0.1], ears: [30, 0, 0, -2, 0], send: 0.45 },
  pair: { of: 31, low: 170, gap: 18, direct: [-14, -14, -16, -14, -15, -13], fed: [-16, -10, -8, 0, -2, -4], ring: [4.5, 4.6, 4.4, 3.8, 2.4, 1.2], rise: 0.03, climb: 1.4, soft: 3, stick: [0.2, 300, 12000, 0.1], air: [1, 200, 0.12, 0.012], send: 0.5, lasts: 5, chaos: [0.95, 90] },
  suspended: { of: 33, low: 320, gap: 21, direct: [-6, -4, -12, -22, -32, -36], fed: [-14, -8, -4, 2, -8, -20], ring: [8, 8, 7.5, 6, 3.5, 1.6], rise: 0.15, climb: 2, soft: 5, stick: [0.02, 200, 3000, 0.03], send: 0.5, lasts: 6, chaos: [0.6, 90] },
  tam: { of: 41, low: 62, gap: 13, high: 9000, direct: [-4, -8, -16, -26, -36, -44], fed: [-4, -2, -4, -8, -18, -34], ring: [20, 14, 9, 5, 2.4, 1], rise: 0.35, climb: 1.6, soft: 4, stick: [0.03, 80, 900, 0.08], send: 0.6, lasts: 9, chaos: [0.6, 90] },
  tambourine: { pairs: 14, bounce: 0.55, first: 0.004, wait: 0.017, long: 0.3, dark: 0, skin: 0.5, skinHz: 450, low: 4000, thick: 1, send: 0.4 },
  triangle: { hush: 1, tilt: 0, low: 0, bright: 2.5, tick: 0.05, send: 0.4 },
  conga: { hz: 160, ring: 0.9, damp: 0.8, air: 0.1, at: 0.5, touch: 0.0014, slow: 0.4, tilt: -4, bend: 0.03, split: 0.006, stick: [0.2, 700, 5000, 0.02], chest: [0.1, 90, 900, 0.09], ears: [40, 0, 0, 0, 0], send: 0.3 },
  slap: { hz: 215, ring: 0.3, damp: 0.3, air: 0.1, at: 0.85, touch: 0.0003, tilt: 1, bend: 0.02, split: 0.01, stick: [1.4, 1500, 8000, 0.05], chest: [0.3, 300, 2500, 0.08], ears: [70, 0, 0, 0, 0], send: 0.35 },
  davul: { hz: 66, ring: 1.3, damp: 0.6, air: 0.15, at: 0.3, touch: 0.002, slow: 0.4, tilt: -1, bend: 0.06, split: 0.006, stick: [0.2, 400, 3500, 0.02], chest: [0.2, 90, 900, 0.15], ears: [30, 0, 0, 0, 0], send: 0.4 },
  frame: { hz: 90, ring: 2.2, damp: 0.6, air: 0.25, at: 0.6, touch: 0.0014, slow: 0.4, tilt: -1, bend: 0.04, split: 0.008, stick: [0.2, 700, 5000, 0.02], chest: [0.1, 200, 1500, 0.1], ears: [35, 0, 0, 0, 0], send: 0.35 },
  doum: { hz: 128, ring: 1, damp: 1, air: 0.1, at: 0.15, touch: 0.0016, slow: 0.4, tilt: -2, bend: 0.03, split: 0.004, stick: [0.15, 700, 4000, 0.02], chest: [0.15, 90, 700, 0.07], ears: [45, 0, 0, 0, 0], send: 0.3 },
  tek: { hz: 380, ring: 0.3, damp: 0.5, air: 0.05, at: 0.85, touch: 0.0004, tilt: 0, bend: 0.01, split: 0.012, stick: [0.4, 1500, 8000, 0.03], chest: [0.2, 400, 2500, 0.08], ears: [90, 0, 0, 0, 0], send: 0.35 },
  claps: { many: 9, spread: 0.028, dull: 1, t60: 0.045 },
  shaker: { long: 0.05, hz: 3200, width: 3, tick: 0.012, crisp: 0.5 },
  breakSnare: { hz: 197, ring: 0.36, damp: 0.149, air: 0, at: 0.284, touch: 0.000891, tilt: -9, bend: 0.06, split: 0.006, stick: [3.88, 256, 11900, 0.003], chest: [0.12, 290, 2010, 0.16], wires: { loud: 11.1, slack: 0.000654, spring: 224, keeps: 0.3, even: 0.632, low: 250, high: 5250, lift: 0.009, body: -6.62, tune: 400 }, ears: [72.6, 3.06, -0.435, -8.5, -5.82], send: 0.0461 },
  metalKick: { hz: 43.4, ring: 0.291, damp: 0.835, air: 0, at: 0.319, touch: 0.00176, slow: 0.329, tilt: -0.678, bend: 0.00472, settle: 0.08, split: 0.000706, stick: [0.206, 150, 2360, 0.036], chest: [0.425, 60, 792, 0.182], ears: [15, 1.97, -12, -9, 0.428], send: 0.269, wide: 0.04, wires: wired(0.6, { slack: 0.006, lift: 0.004, tune: 300 }) },
  metalSnare: { hz: 187, ring: 0.236, damp: 0.139, air: 0.0231, at: 0.269, touch: 0.0002, tilt: -8.17, bend: 0.0455, split: 0.00546, stick: [0.0237, 979, 5220, 0.00594], chest: [0.12, 610, 2870, 0.156], wires: { loud: 13.7, slack: 0.00171, spring: 210, keeps: 0.369, even: 0.578, low: 250, high: 6170, lift: 0.00608, body: -6.33, tune: 439 }, ears: [115, -5.66, 5.45, -5.57, -4.08], send: 0.341 },
};

/** A crowd's hands: each a hollow between two palms that rings once (Repp 1987: from 700 to 2300 Hz, by how they are held). */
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
const GAIN = { kick: 0.42, snare: 0.38, ghost: 0.3, rim: 0.14, hat: 0.075, open: 0.095, foot: 0.06, ride: 0.07, bell: 0.08, crash: 0.155, china: 0.18, tom: 0.27, floor: 0.3 };
/** The drums all rock kits have, from what they are made of. */
const rock = (name, d, gains = {}) => {
  const g = (hit) => ({ gain: (gains[hit] ?? 1) * GAIN[hit], side: SIDE[hit] ?? 0 });
  return {
    kick: skin(d.kick, { ...g("kick"), takes: 5, group: "kick", stops: 0.03 }),
    snare: skin(d.snare, { ...g("snare"), takes: 6, gated: true }), ghost: skin(d.ghost ?? from(d.snare, { at: 0.55 }), { ...g("ghost"), takes: 5 }),
    rim: skin(d.rim ?? F.rim, g("rim")), tom: skin(d.tom, g("tom")), floor: skin(d.floor, g("floor")),
    hat: metal(d.hat, { ...g("hat"), takes: 5, group: "hat", stops: 0.05 }), open: metal(d.open, { ...g("open"), group: "hat", stops: 0.05 }), foot: metal(d.foot, { ...g("foot"), group: "hat", stops: 0.05 }),
    ride: metal(d.ride, g("ride")), bell: metal(d.bell, g("bell")), crash: metal(d.crash, { ...g("crash"), takes: 2 }), china: metal(d.china, { ...g("china"), takes: 2 }),
  };
};
const plates = { hat: F.hat, open: F.open, foot: F.foot, ride: F.ride, bell: F.bell, crash: F.crash, china: F.china };

/** Thin and cold: a small snare cranked up, a damped kick that is mostly its beater, no lows from any microphone. */
const cold = {
  kick: from(F.metalKick ?? F.kick, { hz: 58, ring: times(0.7), ears: [55, -2, -9, 1, 5], send: 0.16 }),
  snare: from(F.metalSnare ?? F.snare, { hz: times(1.32), ring: times(0.7), ears: ([low, a, b, c, d]) => [150, a - 4, b - 1, c + 2, d + 2], send: 0.7 }),
  rim: F.rim, tom: from(F.tom, { hz: times(1.12), ears: ([, a, b, c, d]) => [85, a - 2, b, c + 1, d + 2], send: 0.6 }), floor: from(F.floor, { hz: times(1.1), ears: ([, a, b, c, d]) => [70, a - 2, b, c + 1, d + 2], send: 0.6 }),
  hat: from(F.hat, { cut: 400, send: 0.5 }), open: from(F.open, { cut: 400, send: 0.5 }), foot: from(F.foot, { cut: 200, send: 0.5 }),
  ride: from(F.ride, { cut: 400, send: 0.5 }), bell: from(F.bell, { cut: 400, send: 0.5 }), crash: from(F.crash, { cut: 350, send: 0.55 }), china: from(F.china, { cut: 300, send: 0.55 }),
};
/** Big: heads low and slack for their pitch, pressed hard into a desk. */
const huge = {
  kick: from(F.metalKick ?? F.kick, { hz: 52, ring: times(1.15), bend: 0.9, settle: 0.022, drive: 2.2, ears: ([, a, b, c, d]) => [28, a + 3, b, c, d + 1], send: 0.02 }),
  snare: from(F.metalSnare ?? F.snare, { ring: times(1.25), drive: 2.4, ears: ([low, a, b, c, d]) => [70, a, b + 2, c, d], send: 1 }),
  rim: F.rim, tom: from(F.tom, { hz: times(0.86), drive: 1.6, send: 0.12 }), floor: from(F.floor, { hz: times(0.82), drive: 1.6, send: 0.12 }),
  hat: from(F.hat, { cut: 500, send: 0.06 }), open: from(F.open, { cut: 500, send: 0.08 }), foot: from(F.foot, { cut: 200, send: 0.06 }), ride: from(F.ride, { cut: 400, send: 0.1 }), bell: from(F.bell, { cut: 400, send: 0.1 }), crash: from(F.crash, { cut: 200, send: 0.25 }), china: from(F.china, { cut: 200, send: 0.25 }),
};

export { F };
export const KITS = {
  studio: { room: { seconds: 0.55, size: 0.36, dark: 0.35, much: 1 }, hits: rock("studio", { ...F, ...plates }) },
  metal: { room: { seconds: 0.7, size: 0.5, dark: 0.3, much: 1, squash: 0 }, hits: rock("metal", { ...F, ...plates, kick: F.metalKick ?? F.kick, snare: F.metalSnare ?? F.snare }) },
  break: { room: { seconds: 0.4, size: 0.34, dark: 0.35, much: 1 }, hits: rock("break", { ...F, ...plates, snare: F.breakSnare ?? F.snare }) },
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
