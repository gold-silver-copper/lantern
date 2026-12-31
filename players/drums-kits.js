// The kits, as they are read by drums.js. Of each drum: which of the makers
// makes it (`make`) of what (`d`), and how it is played. The numbers of a drum
// are fitted to recordings of several of its kind, struck soft to hard
// (test/like/drums.js), and changed from there where a kit wants another.
//
// How it is played: `gain` its loudness at full force, `side` where it stands
// (-1 to 1), `takes` how many of each strength are made (4), `forces` at which
// strengths, if not all, `down` how many dB under its top it is given up (72).
// What sounds of a `group` is stopped by the next of it, in `stops` seconds;
// of one drum `most` ring on together (9). A `steady` one is a circuit: no
// stroke strays. One that is `gated` opens the room's gate. `pitch` is the
// note of one that can be tuned, `voices` say by force which other it is, and
// a `roll` is strokes `of` another. `d.send` is how much of it the room hears.

import { bridged, boxed, claps808, cow808, cymbal808, gabber909, hat808, kick909, metal909, snare808, snare909 } from "./drums-machine.js";
import { clapping, kettle, shaken, skin } from "./drums-head.js";
import { metal, tambourine, triangle } from "./drums-plate.js";

// ---- What was fitted ----
const F = {
  snare: { point: 0.3, shell: true, more: 0.022, hz: 191, ring: 0.244, damp: 0, air: 0.0226, at: 0.376, touch: 0.000564, tilt: -9, bend: 0.166, split: 0.00722, stick: [0.0302, 154, 10400, 0.00774], chest: [0.145, 107, 4120, 0.0706], wires: { loud: 18.8, slack: 0.0004, spring: 177, keeps: 0.546, even: 0.584, low: 250, high: 6230, lift: 0.009, body: -1.74, tune: 477 }, ears: [38.7, -7.08, 5.72, -9, -7.35], send: 0.367 },
  kick: { point: 0.24, hz: 54, ring: 0.42, damp: 0.9, air: 0.15, at: 0.14, touch: 0.002, slow: 0.35, tilt: 0, bend: 0.3, settle: 0.02, split: 0.003, stick: [0.6, 2500, 7000, 0.02], chest: [0.35, 80, 320, 0.09], ears: [32, 2, -8, -3, 3], send: 0.12, wide: 0.04, wires: { loud: 0.6, slack: 0.006, spring: 210, keeps: 0.3, even: 0.58, low: 500, high: 6200, lift: 0.004, body: 0, tune: 300 } },
  tom: { more: 0.6, hz: 108, ring: 1.61, damp: 0.227, air: 0.064, at: 0.325, touch: 0.0057, tilt: -5, bend: 0.345, split: 0.01, stick: [0.112, 367, 4930, 0.0239], chest: [0.264, 239, 898, 0.344], ears: [109, 0.71, -8.15, -2.02, 0.97], send: 0.03, wires: { loud: 0.389, slack: 0.00944, spring: 113, keeps: 0.3, even: 0.517, low: 500, high: 3640, lift: 0.004, body: 1.45, tune: 150 } },
  floor: { more: 4.33, hz: 76, ring: 2.3, damp: 0.445, air: 0.000194, at: 0.439, touch: 0.0058, tilt: -5.62, bend: 0.405, settle: 0.0383, split: 0.0111, stick: [0.208, 3000, 3270, 0.0865], chest: [0.72, 218, 754, 0.217], ears: [160, 7.46, -4, -6.66, -5.26], send: 0.549, wires: { loud: 0.19, slack: 0.0122, spring: 643, keeps: 0.16, even: 0.603, low: 762, high: 7670, lift: 0.00152, body: 0, tune: 1330 } },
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
  kettle: { ring: 1.41, touch: 0.000263, slow: 1.2, thump: 0.133, tilt: 0.471, bend: 0.285, high: 1.55, sheen: 0.654, thud: [0.0299, 80, 3050, 0.3], ears: [83.9, 8, -3.24, 1.74, 9], send: 0.45 },
  pair: { of: 31, low: 257, gap: 18, direct: [-7.72, -14.6, -16, -19.6, -26, -34.1], fed: [-11.6, -8.77, -1.78, 8, 6.55, 4.16], ring: [4.5, 4.6, 4.4, 3.8, 2.02, 1.2], rise: 0.0173, climb: 0.64, soft: 2.79, stick: [0.518, 150, 800, 0.1], air: [5.29, 140, 0.12, 0.02], send: 0.5, lasts: 5, chaos: [0.967, 20] },
  suspended: { of: 33, low: 303, gap: 45, direct: [-6, 8, -22.1, -35.1, -32.4, -45], fed: [4.41, -2.25, 0.0966, 4.8, -8, -28.5], ring: [8.96, 6.53, 7.5, 6, 4.45, 3.9], rise: 0.153, climb: 2.32, soft: 7.09, stick: [0.003, 150, 1760, 0.003], send: 1.49, lasts: 6, chaos: [0.999, 400] },
  tam: { of: 41, low: 67.4, gap: 13, high: 9450, direct: [-4.29, 5, -16, -35, -45, -45], fed: [-4, -4.84, -4, -8, -18, -31.1], ring: [13.4, 12.7, 9, 5, 2.4, 1], rise: 0.213, climb: 2.84, soft: 4, stick: [0.0296, 150, 800, 0.065], send: 0.867, lasts: 9, chaos: [0, 29.6] },
  tambourine: { bright: 5.25, pairs: 16, bounce: 0.828, first: 0.00461, wait: 0.021, long: 0.11, dark: -0.0282, skin: 1.73, skinHz: 284, low: 4090, thick: 1.25, send: 0.4 },
  triangle: { hush: 0.689, tilt: 9, low: -5.52, bright: 3.06, tick: 0.002, send: 0.4 },
  conga: { more: 0.0356, hz: 154, ring: 0.27, damp: 0.421, air: 0.0244, at: 0.614, touch: 0.00234, slow: 0.242, tilt: -5.5, bend: 0, split: 0.000919, stick: [0.0246, 5900, 5110, 0.0812], chest: [0.268, 60, 718, 0.167], ears: [17.8, 1.74, -0.25, -9, 5.43], send: 0.902 },
  slap: { hz: 215, ring: 0.3, damp: 0.3, air: 0.1, at: 0.85, touch: 0.0003, tilt: 1, bend: 0.02, split: 0.01, stick: [1.4, 1500, 8000, 0.05], chest: [0.3, 300, 2500, 0.08], ears: [70, 0, 0, 0, 0], send: 0.35 },
  davul: { more: 0.481, hz: 70.7, ring: 0.39, damp: 0.518, air: 0, at: 0.02, touch: 0.00236, slow: 1.2, tilt: -0.105, bend: 0.101, split: 0.00246, stick: [0.0686, 641, 1470, 0.0217], chest: [0.0676, 683, 1490, 0.337], ears: [157, 4.69, -9.74, -1.46, -4.56], send: 0.7 },
  frame: { more: 0.709, hz: 89.9, ring: 1.57, damp: 0.6, air: 0.154, at: 0.109, touch: 0.000863, slow: 0.05, tilt: -0.705, bend: 0.17, split: 0.0242, stick: [0.0169, 361, 16000, 0.00843], chest: [0.114, 294, 3370, 0.223], ears: [114, 1.97, -12, -1.29, 1.14], send: 0.545 },
  doum: { more: 0.0265, hz: 143, ring: 1.15, damp: 1.73, air: 0.4, at: 0.24, touch: 0.000629, slow: 0.05, tilt: -9, bend: 0.03, split: 0.0186, stick: [0.15, 1580, 1560, 0.0337], chest: [0.135, 60, 1190, 0.171], ears: [77.8, -1.17, -12, -0.0934, 2.67], send: 0.0453 },
  tek: { more: 1.79, hz: 268, ring: 0.265, damp: 0.308, air: 0.144, at: 0.797, touch: 0.000818, tilt: 0.867, bend: 0.0413, split: 0.00153, stick: [1.29, 4920, 16000, 0.00937], chest: [0.232, 772, 6000, 0.0385], ears: [103, 8, -3.64, -4.13, -7.74], send: 0.317 },
  claps: { many: 16, spread: 0.046, dull: 0.847, t60: 0.15, send: 0.4 },
  shaker: { long: 0.0462, hz: 5170, width: 1.5, tick: 0.282, crisp: 0.25, send: 0.25 },
  breakSnare: { point: 0.35, shell: true, more: 0.605, hz: 197, ring: 0.355, damp: 0.132, air: 0, at: 0.255, touch: 0.000891, tilt: -9, bend: 0.0394, split: 0.006, stick: [4.18, 256, 4590, 0.00599], chest: [0.161, 287, 2010, 0.126], wires: { loud: 10.5, slack: 0.00377, spring: 173, keeps: 0.272, even: 0.685, low: 250, high: 4970, lift: 0.00878, body: -8, tune: 400 }, ears: [71.5, 2.23, 0.943, -8.88, -5.26], send: 0.03 },
  metalKick: { point: 0.4, more: 0.02, hz: 43.4, ring: 0.291, damp: 0.737, air: 0, at: 0.344, touch: 0.00176, slow: 0.425, tilt: -0.678, bend: 0.00472, settle: 0.0424, split: 0.00161, stick: [0.249, 515, 2360, 0.036], chest: [0.523, 71.6, 792, 0.182], ears: [15, 2.39, -12, -8.86, 0.159], send: 0.269, wide: 0.04, wires: { loud: 0.6, slack: 0.00181, spring: 453, keeps: 0.554, even: 0.487, low: 284, high: 6200, lift: 0.00381, body: -4.89, tune: 485 } },
  metalSnare: { point: 0.5, shell: true, more: 0.628, hz: 183, ring: 0.236, damp: 0.139, air: 0.0231, at: 0.254, touch: 0.000203, tilt: -8.64, bend: 0.0455, split: 0.00546, stick: [0.0237, 974, 5810, 0.00645], chest: [0.12, 610, 2680, 0.156], wires: { loud: 12.8, slack: 0.00257, spring: 181, keeps: 0.37, even: 0.559, low: 250, high: 8200, lift: 0.00663, body: -5.6, tune: 439 }, ears: [131, -5.45, 5.25, -5.17, -3.25], send: 0.343 },
};

// ---- The drums all rock kits have ----
/** (A plate rings long and is costly to make: fewer takes, and fewer strengths.) */
const PLATE = { make: metal, takes: 3, down: 66, forces: [0.25, 0.5, 0.75, 1] };
/** A rock kit's: soft, plain and hard; what lies between is that recording, louder or softer. */
const KEPT = { ...PLATE, forces: [0.25, 0.6, 1] };
const HAT = { ...KEPT, side: 0.3, group: "hat", stops: 0.05 };
const ROCK = {
  kick: { make: skin, gain: 0.42, takes: 5, group: "kick", stops: 0.03 },
  snare: { make: skin, gain: 0.38, takes: 6, gated: true },
  ghost: { make: skin, gain: 0.3, takes: 5 },
  rim: { make: skin, gain: 0.14, side: 0.05 },
  tom: { make: skin, gain: 0.27, side: 0.22 },
  floor: { make: skin, gain: 0.3, side: -0.35 },
  hat: { ...HAT, gain: 0.083, takes: 5 },
  open: { ...HAT, gain: 0.12, takes: 2 },
  foot: { ...HAT, gain: 0.06 },
  ride: { ...KEPT, gain: 0.08, side: -0.35 },
  bell: { ...KEPT, gain: 0.085, side: -0.32, takes: 2 },
  crash: { ...KEPT, gain: 0.175, side: 0.38 },
  china: { ...KEPT, gain: 0.2, side: -0.45 },
};
// Metres from the throne: across, forward, above the floor. Rim and ghosts share the snare.
const SNARE = [0.18, 0.4, 0.72], HEADS = { kick: [0, 0.72, 0.28], snare: SNARE, ghost: SNARE, rim: SNARE, tom: [0.24, 0.79, 0.97], floor: [-0.5, 0.39, 0.7] };
/** Those, made of `d`; a ghost is the snare nearer its rim. */
const rock = (d, overheads = true) => Object.fromEntries(Object.entries(ROCK).map(([hit, played]) => {
  const drum = hit === "ghost" ? { ...d.snare, at: 0.55 } : d[hit];
  const position = HEADS[hit], spill = position === SNARE ? HEADS.tom : SNARE;
  return [hit, { ...played, d: position && overheads ? { ...drum, position, spill } : drum }];
}));
/** A drum so many times as high and as long, its microphone's low cut and the rest of its ears so many dB on. */
const tuned = (d, hz, ring, low, ears, more) => ({ ...d, hz: d.hz * hz, ring: d.ring * ring, ears: [low, ...ears.map((by, i) => d.ears[i + 1] + by)], ...more });
/** Plates with all under `cut` Hz left out, and as much `send`: `{ hit: [cut, send] }`. */
const thinned = (all) => Object.fromEntries(Object.entries(all).map(([hit, [cut, send]]) => [hit, { ...F[hit], cut, send }]));

/** Thin and cold: a small snare cranked up, a damped kick that is mostly its beater, no lows from any microphone. */
const COLD = {
  kick: { ...F.metalKick, hz: 58, ring: F.metalKick.ring * 0.7, ears: [55, -2, -9, 1, 5], send: 0.16 },
  snare: tuned(F.metalSnare, 1.32, 0.7, 150, [-4, -1, 2, 2], { send: 0.7 }),
  rim: F.rim,
  tom: tuned(F.tom, 1.12, 1, 85, [-2, 0, 1, 2], { send: 0.6 }),
  floor: tuned(F.floor, 1.1, 1, 70, [-2, 0, 1, 2], { send: 0.6 }),
  ...thinned({ hat: [400, 0.5], open: [400, 0.5], foot: [200, 0.5], ride: [400, 0.5], bell: [400, 0.5], crash: [350, 0.55], china: [300, 0.55] }),
};
/** Big: heads low and slack for their pitch, pressed hard into a desk. */
const HUGE = {
  kick: tuned({ ...F.metalKick, hz: 52 }, 1, 1.15, 28, [3, 0, 0, 1], { bend: 0.9, settle: 0.022, punch: 1.17, drive: 2.2, send: 0.02 }),
  snare: tuned(F.metalSnare, 1, 1.25, 70, [0, 2, 0, 0], { drive: 2.4, send: 1 }),
  rim: F.rim,
  tom: { ...F.tom, hz: F.tom.hz * 0.86, drive: 1.6, send: 0.12 },
  floor: { ...F.floor, hz: F.floor.hz * 0.82, drive: 1.6, send: 0.12 },
  ...thinned({ hat: [500, 0.06], open: [500, 0.08], foot: [200, 0.06], ride: [400, 0.1], bell: [400, 0.1], crash: [200, 0.25], china: [200, 0.25] }),
};
const huge = rock(HUGE);

/** How far each plate's lows are cut, against what is asked of all of them. */
const PLATES = { hat: 1, open: 1, foot: 0.5, ride: 1, bell: 1, crash: 0.8, china: 0.7 };
/** All of a kit's plates: nothing under `cut` Hz, `send` to the room, ringing `ring` times as long, so many dB on at each pitch they are given at (`tilt`: 250 Hz to 13 kHz), struck by a stick `stick` times as bright; `dull` is what more of its top a soft stroke lacks (dB an octave), `rub` how much is left of two plates' touching. */
const plates = (cut, send, { ring = 1, tilt = [0, 0, 0, 0, 0, 0], stick = 1, dull = 0, rub = 1, ...more } = {}) => Object.fromEntries(Object.entries(PLATES).map(([hit, part]) => {
  const d = F[hit], tilted = (all) => all.map((by, i) => by + tilt[i]), [gain, from, to, t60] = d.stick;
  return [hit, {
    ...more, ...d, cut: cut * part, send, direct: tilted(d.direct), fed: tilted(d.fed), ring: d.ring.map((t) => t * ring), stick: [gain, from, to * stick, t60], soft: d.soft + dull,
    ...(d.touching && { touching: { ...d.touching, gain: d.touching.gain * rub, t60: d.touching.t60 * ring } }),
  }];
}));
/** A microphone an inch from small, damped, tightly tuned drums: all box and knock. */
const CLOSE = {
  kick: tuned(F.kick, 1.2, 0.5, 45, [0, 6, 4, -2], { send: 0.3 }),
  snare: tuned(F.breakSnare, 1.15, 0.5, 110, [-1, 2, 6, 1], { send: 0.35 }),
  rim: tuned(F.rim, 1.1, 0.7, 120, [0, 0, 2, 2], { send: 0.35 }),
  tom: tuned(F.tom, 1.25, 0.35, 90, [0, 3, 2, 0], { send: 0.3 }),
  floor: tuned(F.floor, 1.2, 0.35, 65, [0, 3, 2, 0], { send: 0.3 }),
  ...plates(350, 0.2, { ring: 0.5, tilt: [0, 0, 0, 0, -1, -2] }),
};
/** Drums for a great cold room: deep and hard, and over soon, for the stone rings on for them. (The feet are nearly kept out of it.) */
const STONE = {
  kick: tuned(F.metalKick, 1.15, 1.2, 34, [1, 4, 3, 3], { send: 0.12 }),
  snare: tuned(F.metalSnare, 0.92, 1, 110, [0, -3, 3, 4], { send: 0.36 }),
  rim: tuned(F.rim, 1, 1, 90, [0, 0, 1, 2], { send: 0.4 }),
  tom: tuned(F.tom, 0.95, 1.1, 60, [0, 0, 1, 2], { send: 0.35 }),
  floor: tuned(F.floor, 0.95, 1.1, 48, [0, 0, 1, 2], { send: 0.3 }),
  ...plates(300, 0.25, { tilt: [-3, -2, 0, 1, 1, 1] }),
};
/** All into one cheap microphone that is far too near: no top, no floor, and torn. */
const DULL = {
  kick: tuned(F.kick, 0.95, 0.8, 50, [3, 6, 0, -12], { stick: [0.3, 900, 3000, 0.02], drive: 3.5, send: 0.4 }),
  snare: tuned(F.breakSnare, 0.92, 0.9, 130, [0, 5, 6, -9], { wires: { ...F.breakSnare.wires, high: 3500 }, drive: 4, send: 0.45 }),
  rim: tuned(F.rim, 0.9, 1, 150, [0, 4, 4, -8], { drive: 3, send: 0.4 }),
  tom: tuned(F.tom, 0.95, 0.7, 70, [0, 6, 3, -10], { drive: 3, send: 0.4 }),
  floor: tuned(F.floor, 0.95, 0.6, 60, [0, 5, 3, -10], { drive: 3, send: 0.4 }),
  ...plates(450, 0.4, { ring: 0.8, tilt: [0, 3, 4, 0, -9, -16], stick: 0.4, dull: 2, rub: 0.15, trash: 2 }),
};
const cellar = rock(DULL, false);
// The cellar kick stood 4 dB above the metal one. Match the kick to the others (Lab, heavy-sounds).
cellar.kick.gain = 0.26;
/** Nothing damped: heads that sing, wires that hang and rattle on, dark thin plates. */
const LOOSE = {
  kick: tuned(F.kick, 0.92, 2, 30, [1, 5, 0, -5], { damp: 0.7, stick: [0.3, 1200, 4500, 0.02], send: 0.25 }),
  snare: tuned(F.snare, 0.72, 3.2, 60, [9, 2, 0, -5], { damp: 0.1, wires: { ...F.snare.wires, slack: 0.00025, spring: 90, keeps: 0.64, high: 4500 }, send: 0.35 }),
  rim: tuned(F.rim, 0.85, 1.6, 60, [0, 2, 0, -2], { send: 0.35 }),
  tom: tuned(F.tom, 0.78, 1.2, 50, [2, 3, 0, -2], { send: 0.3 }),
  floor: tuned(F.floor, 0.8, 1.15, 40, [1, 3, 0, -2], { send: 0.3 }),
  ...plates(180, 0.3, { tilt: [2, 2, 0, -3, -6, -9], stick: 0.55 }),
};
/** Struck by a machine: a click with a thump under it, a small steel shell choked at once, plates held shut. */
const CLICKED = {
  kick: tuned(F.metalKick, 1.4, 0.45, 42, [2, -2, 6, 8], { bend: 0.35, settle: 0.018, stick: [1.1, 2600, 8500, 0.009], send: 0.03 }),
  snare: tuned(F.metalSnare, 1.6, 0.45, 170, [-4, 0, 5, 3], { chest: [0.1, 900, 3500, 0.06], wires: { ...F.metalSnare.wires, slack: 0.005, keeps: 0.22 }, send: 0.5 }),
  rim: tuned(F.rim, 1.3, 0.5, 200, [0, 0, 4, 4], { send: 0.2 }),
  tom: tuned(F.tom, 1.1, 0.25, 80, [1, -3, 4, 6], { send: 0.08 }),
  floor: tuned(F.floor, 1.1, 0.2, 60, [1, -3, 4, 6], { send: 0.08 }),
  ...plates(700, 0.06, { ring: 0.35, tilt: [-10, -8, -3, 1, 2, 1], dull: 1, rub: 0.2 }),
};
const clicked = rock(CLICKED);

// ---- The machines' ----
const circuit = (played, d, ...parts) => ({ make: boxed, ...played, d: { ...d, parts } });
const SHUT = { group: "hat", stops: 0.02 };
/** (A circuit that has no noise in it is the same each time.) */
const SAME = { steady: true, takes: 1 };

/** Each kit's drums and the room it stands in: seconds, size, how dark, how `much` is heard, pressed how flat (`squash`), after how long a `gate` shuts it, and how `wide` the kit stands in it (0.4; at 0 there is one microphone). */
export const KITS = {
  studio: { room: { seconds: 0.55, size: 0.36, dark: 0.35, much: 1 }, hits: rock(F) },
  metal: { room: { seconds: 0.7, size: 0.5, dark: 0.3, much: 1 }, hits: rock({ ...F, kick: F.metalKick, snare: F.metalSnare }) },
  break: { room: { seconds: 0.4, size: 0.34, dark: 0.35, much: 1 }, hits: rock({ ...F, snare: F.breakSnare }) },
  march: { room: { seconds: 1.1, size: 0.7, dark: 0.35, much: 1 }, hits: {
    snare: { make: skin, d: F.field, gain: 0.34, takes: 6 },
    bass: { make: skin, d: F.bass, gain: 0.36 },
    timpani: { make: kettle, d: F.kettle, gain: 0.34, pitch: 48, takes: 3 },
    cymbal: { ...PLATE, d: F.pair, gain: 0.19, takes: 2 },
    suspended: { ...PLATE, d: F.suspended, gain: 0.13, takes: 2, most: 14 },
    tamtam: { ...PLATE, d: F.tam, gain: 0.22, takes: 1 },
    // (Two hands, each stroke let bounce; a cymbal's roll is felt that wakes the plate from below.)
    roll: { roll: { of: "snare", every: 0.047, from: 0.6, to: 0.95 } },
    swell: { roll: { of: "suspended", every: 0.083, from: 0.14, to: 1, bow: 1.5 } },
    tambourine: { make: tambourine, d: F.tambourine, gain: 0.1, side: 0.25 },
    triangle: { make: triangle, d: F.triangle, gain: 0.055, takes: 3, side: -0.25 },
  } },
  // Black metal: a snare all crack, a kick all point, and everything heard from the other end of a cold room.
  blast: { room: { seconds: 1.25, size: 0.85, dark: 0.3, much: 1.5, squash: 0.6 }, hits: rock(COLD) },
  // A floor of people waits for two blows: the snare's room is shut as it blooms.
  heavy: { room: { seconds: 1.4, size: 0.75, dark: 0.22, much: 2.2, squash: 0.5, gate: 0.27 }, hits: {
    ...huge,
    hat: { ...huge.hat, gain: 1.25 * huge.hat.gain },
    open: { ...huge.open, gain: 1.25 * huge.open.gain },
    clap: circuit({ gain: 0.25, gated: true }, { send: 0.5, wide: 0.5 }, [1, claps808, { tone: 1250, decay: 0.24, bursts: 5, gap: 0.008, q: 1.6 }]),
  } },
  // Nothing but the drums, and walls near enough to touch.
  room: { room: { seconds: 0.2, size: 0.28, dark: 0.5, much: 1.1, squash: 0.3 }, hits: rock(CLOSE) },
  // Stone. What it answers is long but well under the stroke, and pressed, so that many strokes do not pile up in it.
  hall: { room: { seconds: 2.6, size: 1.15, dark: 0.15, much: 1.3, squash: 0.9, wide: 0.8 }, hits: rock(STONE) },
  // Under a house: one microphone, turned up too far, that ducks at each stroke and comes back.
  cellar: { room: { seconds: 0.55, size: 0.42, dark: 0.65, much: 1.5, squash: 1.6, wide: 0 }, hits: cellar },
  // A room of boards.
  wood: { room: { seconds: 0.95, size: 0.62, dark: 0.45, much: 1.1 }, hits: rock(LOOSE) },
  // No air: a snare's room is let in for a moment and shut. (The foot is a machine's: no stroke of it strays.)
  press: { room: { seconds: 0.32, size: 0.34, dark: 0.08, much: 1.8, squash: 0.8, gate: 0.07 }, hits: { ...clicked, kick: { ...clicked.kick, steady: true } } },
  // An 808, with a 909's ride and china: nothing here was ever struck.
  machine: { room: { seconds: 0.5, size: 0.5, dark: 0.4, much: 0.4 }, hits: {
    kick: circuit({ ...SAME, gain: 0.5, group: "kick", stops: 0.012 }, { send: 0.05 }, [1, bridged, { hz: 50, decay: 0.75, tone: 0.75, sigh: 1.1, drive: 0.55 }]),
    snare: circuit({ gain: 0.4 }, { send: 0.25, wide: 0.06 }, [1, snare808, { hz: 186, tone: 0.55, decay: 0.24, snappy: 0.72 }], [0.28, claps808, { decay: 0.2 }]),
    ghost: circuit({ gain: 0.3 }, { send: 0.2 }, [1, snare808, { hz: 190, tone: 0.6, decay: 0.14, snappy: 0.6 }]),
    clap: circuit({ gain: 0.27 }, { send: 0.4, wide: 0.25 }, [1, claps808, { decay: 0.34 }], [0.4, snare808, { hz: 205, decay: 0.16, snappy: 0.7 }]),
    snap: circuit({ gain: 0.145, side: -0.15 }, { send: 0.4, wide: 0.2 }, [1, claps808, { tone: 2100, decay: 0.07, gap: 0.006, bursts: 2, q: 3 }]),
    // (A rim shot is two Ts into a hard edge.)
    rim: circuit({ ...SAME, gain: 0.15, side: 0.1 }, { send: 0.3, pressed: [3, 0.6] }, [0.6, bridged, { hz: 455, decay: 0.05, attack: 0, sigh: 0, tone: 1 }], [1, bridged, { hz: 1390, decay: 0.035, attack: 0, sigh: 0, tone: 1 }]),
    perc: circuit({ gain: 0.16, side: -0.42 }, { send: 0.3 }, [1, bridged, { hz: 250, stray: 6, decay: 0.24, attack: 0.25, sigh: 0.2, tone: 0.8, click: 0.4 }]),
    cow: circuit({ gain: 0.2, side: 0.3 }, { send: 0.2 }, [1, cow808, {}]),
    tom: circuit({ ...SAME, gain: 0.28, side: 0.3 }, { send: 0.2 }, [1, bridged, { hz: 122, decay: 0.42, attack: 0.35, sigh: 0.3, click: 0.3 }]),
    floor: circuit({ ...SAME, gain: 0.3, side: -0.3 }, { send: 0.2 }, [1, bridged, { hz: 82, decay: 0.55, attack: 0.35, sigh: 0.3, click: 0.3 }]),
    hat: circuit({ ...SHUT, gain: 0.085, side: 0.22, takes: 5 }, { send: 0.1 }, [1, hat808, { decay: 0.075 }]),
    foot: circuit({ ...SHUT, gain: 0.06, side: 0.22 }, { send: 0.1 }, [1, hat808, { decay: 0.045, tone: 6400 }]),
    open: circuit({ ...SHUT, gain: 0.1, side: 0.26 }, { send: 0.15, wide: 0.08 }, [1, hat808, { decay: 0.55 }]),
    ride: circuit({ gain: 0.07, side: -0.34 }, { send: 0.15, wide: 0.12 }, [1, metal909, { decay: 1.7, cut: 3200, ring: 5600, tune: 0.8 }]),
    bell: circuit({ gain: 0.09, side: -0.3 }, { send: 0.2 }, [1, cow808, { decay: 0.9, tune: 1.5 }]),
    crash: circuit({ gain: 0.16, side: 0.3, takes: 2 }, { send: 0.3, wide: 0.2 }, [1, cymbal808, { decay: 2.6, tone: 0.55 }]),
    china: circuit({ gain: 0.17, side: -0.4, takes: 2 }, { send: 0.3, wide: 0.2 }, [1, metal909, { decay: 1.3, cut: 2100, ring: 3600, tune: 0.55 }]),
  } },
  // One drum that is the whole song, and a 909 about it.
  gabber: { room: { seconds: 0.35, size: 0.4, dark: 0.3, much: 0.5 }, hits: {
    kick: circuit({ gain: 0.62, takes: 2, group: "kick", stops: 0.01 }, { send: 0.12 }, [1, gabber909, { hz: 54, decay: 0.95, punch: 1, click: 0.9, drive: 0.6 }]),
    snare: circuit({ gain: 0.4 }, { send: 0.4, wide: 0.1, pressed: [2.4, 0.7] }, [1, snare909, { hz: 200, tone: 0.6, snappy: 0.75 }]),
    ghost: circuit({ gain: 0.3 }, { send: 0.3 }, [1, snare909, { hz: 205, tone: 0.2, snappy: 0.6 }]),
    clap: circuit({ gain: 0.27 }, { send: 0.4, wide: 0.3 }, [1, claps808, { tone: 1100, gap: 0.007, bursts: 5, decay: 0.22, q: 3, drive: 2.6 }]),
    rim: circuit({ ...SAME, gain: 0.15 }, { send: 0.3 }, [1, bridged, { hz: 1390, decay: 0.05, attack: 0, sigh: 0, tone: 1, drive: 1 }]),
    hat: circuit({ ...SHUT, gain: 0.08, side: 0.2, takes: 5 }, { send: 0.15 }, [1, metal909, { decay: 0.075 }]),
    foot: circuit({ ...SHUT, gain: 0.055, side: 0.2 }, { send: 0.15 }, [1, metal909, { decay: 0.045 }]),
    open: circuit({ ...SHUT, gain: 0.1, side: 0.2 }, { send: 0.15, wide: 0.1 }, [1, metal909, { decay: 0.42 }]),
    ride: circuit({ gain: 0.07, side: -0.3 }, { send: 0.2, wide: 0.12 }, [1, metal909, { decay: 1.9, cut: 3200, ring: 5600, tune: 0.8 }]),
    bell: circuit({ gain: 0.07, side: -0.3 }, { send: 0.2 }, [1, metal909, { decay: 1.2, cut: 2600, ring: 4100, tune: 0.66 }]),
    crash: circuit({ gain: 0.16, side: 0.3, takes: 2 }, { send: 0.3, wide: 0.25 }, [1, metal909, { decay: 2.6, cut: 2600, ring: 4800, tune: 0.7 }]),
    china: circuit({ gain: 0.17, side: -0.35, takes: 2 }, { send: 0.3, wide: 0.25, pressed: [3, 0.6] }, [1, metal909, { decay: 1.4, cut: 1900, ring: 3300, tune: 0.5 }]),
    tom: circuit({ gain: 0.28, side: 0.25 }, { send: 0.2, pressed: [2, 0.7] }, [1, kick909, { hz: 130, decay: 0.34, punch: 0.16, click: 0.25 }]),
    floor: circuit({ gain: 0.3, side: -0.25 }, { send: 0.2, pressed: [2, 0.7] }, [1, kick909, { hz: 88, decay: 0.42, punch: 0.16, click: 0.25 }]),
  } },
  hand: { room: { seconds: 0.5, size: 0.4, dark: 0.35, much: 1 }, hits: {
    frame: { make: skin, d: F.frame, gain: 0.27 },
    davul: { make: skin, d: F.davul, gain: 0.33 },
    conga: { make: skin, d: F.conga, gain: 0.24 },
    slap: { make: skin, d: F.slap, gain: 0.22 },
    darbuka: { make: skin, d: F.doum, gain: 0.26, voices: (vel) => (vel > 0.85 ? "darbuka" : vel > 0.45 ? "tek" : "ka") },
    tek: { make: skin, d: F.tek, gain: 0.18 },
    ka: { make: skin, d: F.tek, gain: 0.15 },
    claps: { make: clapping, d: F.claps, gain: 0.2, takes: 5 },
    shaker: { make: shaken, d: F.shaker, gain: 0.075, takes: 6, side: 0.2 },
  } },
};

// ---- The same, otherwise ----

/** A machine's drums with some of their numbers changed: `{ clap: { decay: 0.2 } }` is of its first circuit, and `beside` how much is left of the others; `gain` and `send` are the drum's own. */
const turned = (hits, more) => ({ ...hits, ...Object.fromEntries(Object.entries(more).map(([hit, { gain, send, wide, beside = 1, ...numbers }]) => {
  const { d, ...played } = hits[hit], [[much, circuit_, own], ...others] = d.parts;
  return [hit, { ...played, ...(gain && { gain: played.gain * gain }), d: { ...d, ...(send !== undefined && { send }), ...(wide !== undefined && { wide }), parts: [[much, circuit_, { ...own, ...numbers }], ...others.map(([share, ...what]) => [share * beside, ...what])] } }];
})) });
const { hits: MACHINE } = KITS.machine;
Object.assign(KITS, {
  // Short and close: a blow, a crack, and nothing after them.
  tight: { room: { seconds: 0.28, size: 0.3, dark: 0.35, much: 0.25 }, hits: turned(MACHINE, {
    kick: { hz: 56, decay: 0.34, drive: 0.7 }, snare: { hz: 212, decay: 0.15, snappy: 0.8, send: 0.12 }, clap: { tone: 1450, decay: 0.16, gap: 0.007, send: 0.2 },
    hat: { decay: 0.042 }, open: { decay: 0.26 }, rim: { send: 0.12 }, perc: { hz: 330, decay: 0.12 },
  }) },
  // Off a tape somebody has had in his car: low, dull and pushed.
  dusty: { room: { seconds: 0.4, size: 0.4, dark: 0.65, much: 0.5, squash: 0.45 }, hits: turned(MACHINE, {
    kick: { hz: 46, decay: 0.55, drive: 1 }, snare: { hz: 168, decay: 0.2, tone: 0.7, snappy: 0.55 }, clap: { tone: 760, decay: 0.2, drive: 1.1, air: 0.015, beside: 0.25, gain: 1.15 },
    hat: { tone: 5200, decay: 0.06, gain: 1.15 }, open: { tone: 5200, decay: 0.4 }, perc: { hz: 190, decay: 0.3 },
  }) },
  // In a hall with nobody in it.
  wide: { room: { seconds: 1.3, size: 0.8, dark: 0.3, much: 0.8 }, hits: turned(MACHINE, {
    kick: { hz: 49, decay: 0.95 }, snare: { hz: 190, decay: 0.32, send: 0.5, wide: 0.2 }, clap: { tone: 1050, decay: 0.42, bursts: 5, gap: 0.011, send: 0.7, wide: 0.5 },
    hat: { decay: 0.09, send: 0.2 }, open: { decay: 0.7, send: 0.3 }, snap: { send: 0.7, decay: 0.12 }, rim: { send: 0.6 }, perc: { hz: 270, decay: 0.34, send: 0.5 },
  }) },
});
const { hits: HEAVY } = KITS.heavy, heavy = (more) => ({ ...HEAVY, ...Object.fromEntries(Object.entries(rock({ ...HUGE, ...more })).filter(([hit]) => hit in more || (hit === "ghost" && more.snare))) });
Object.assign(KITS, {
  // The same two blows in a small dead room.
  "tight-heavy": { room: { seconds: 0.5, size: 0.4, dark: 0.25, much: 1.5, squash: 0.4, gate: 0.14 }, hits: heavy({ kick: { ...HUGE.kick, hz: 56, ring: HUGE.kick.ring * 0.75 }, snare: { ...HUGE.snare, hz: HUGE.snare.hz * 1.13, ring: HUGE.snare.ring * 0.75 } }) },
  // A cellar, and smoke: nobody hits hard, and the room does not shut.
  dub: { room: { seconds: 1.7, size: 0.7, dark: 0.55, much: 1.3 }, hits: heavy({ kick: { ...HUGE.kick, hz: 47, drive: 1.3 }, snare: { ...HUGE.snare, hz: HUGE.snare.hz * 0.9, drive: 1.2, send: 0.7 }, ...thinned({ hat: [900, 0.12], open: [900, 0.16] }) }) },
  // A snare like a door of iron.
  steel: { room: { seconds: 1.2, size: 0.6, dark: 0.12, much: 2, squash: 0.7, gate: 0.34 }, hits: heavy({ snare: { ...tuned(HUGE.snare, 1.35, 1.1, 120, [-4, -1, 3, 5]), drive: 2.4 }, ...thinned({ china: [260, 0.3], crash: [260, 0.3] }) }) },
});
