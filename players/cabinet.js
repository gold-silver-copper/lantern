// Loudspeakers, cabinets, microphones and small rooms computed from physics
// and a seed: Thiele-Small closed or open box, internal cavity standing waves,
// causal mixed-phase cone breakup modes, near-field cone-ring integration with
// piston beaming, microphone curve and proximity, neighbour speakers, floor
// bounce and early room reflections.
//
// Broad third-octave tone and fine physical texture are separated causally:
// the physical chain produces the mixed-phase modal forest and reflections,
// its broad third-octave tilt is divided out and replaced via a minimum-phase
// cepstrum by each rig's smooth target curve and calibrated >5 kHz cliff.
//
// `Box` matches the interface behind `Amp`'s terminals in `players/amp.js`.

import { Noise, TAU, clamp, db } from "./dsp.js";
import { Convolver, realFft } from "./convolve.js";

const SOUND = 343;
const CONE_RADIUS = 0.13;
const DRY_FFT = 4096;
const RING_RHO = [0.02, 0.05, 0.08, 0.105, 0.125];
const RING_WEIGHT = [0.1, 0.19, 0.24, 0.24, 0.23];
const RING_CUT = [9500, 5200, 3300, 2200, 1600];
const AZIMUTH = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];

/**
 * Microphone transfer-function presets (HP Hz/Q, peaks, LP Hz/Q, cardioid factor).
 * Numbers from Shure SM57 datasheet, Herbst (2017) and Millot (2007/2024).
 */
const MICS = {
  sm57: { hp: [60, 0.62], peaks: [[5100, 1.1, 4.8]], lp: [13500, 0.7], cardioid: 1 },
  r121: { hp: [45, 0.65], peaks: [[160, 0.7, 2.4]], lp: [5600, 0.65], cardioid: 1.25 },
  md421: { hp: [55, 0.65], peaks: [[650, 0.9, -2.0], [4200, 1.0, 3.5]], lp: [14000, 0.7], cardioid: 0.95 },
  u87: { hp: [40, 0.7], peaks: [[7500, 0.9, 2.0]], lp: [16500, 0.7], cardioid: 0.85 },
};

/**
 * Eleven cabinet faces matching `RIGS` in `players/guitar.js`.
 * `tone` holds the smooth third-octave broad curve (starting from each rig's
 * seven-filter voicing with a calibrated 4th-order >5 kHz cliff of 18-24 dB,
 * deeper for dark doom/fuzz and never over 30 dB). `dims`, `modes`, `mic`,
 * `mic2`, `floor` and `room` generate the causal mixed-phase physical forest.
 * `load` gives electrical impedance numbers for `Power` in `players/amp.js`.
 * `right` overrides side 1 so left and right are always two cabinets or places.
 */
export const CABINETS = {
  // Tight modern 8-string: closed Mesa-style 4x12 V30, SM57 cap edge + Fredman 55 deg.
  thall: {
    layout: "4x12", dims: [0.75, 0.75, 0.34], fc: 103, qtc: 0.88, open: 0, cavQ: 6.5,
    tone: { hp: [86, 1.0], peaks: [[125, 0.9, 0.2], [430, 1.0, -2.5], [2600, 1.2, 4.2], [4300, 2.4, -2.2]], cliff: 4450 },
    modes: 40, qMin: 6, qMax: 13, drive: 0,
    mic: { type: "sm57", r: 0.22, d: 0.025, deg: 10 },
    mic2: { type: "sm57", r: 0.25, d: 0.028, deg: 55, mix: 0.35, dt: 0.00008 },
    floor: { h: 0.58, rho: 0.48 }, room: { mix: 0.14, t60: 0.055, tone: 4400 }, time: 0.075,
    load: { note: 103, q: 1.6, peak: 11.5, edge: 2100, rise: 7 },
    right: {
      tone: { hp: [88, 1.0], peaks: [[125, 0.9, 0.0], [450, 1.0, -2.8], [2700, 1.2, 3.8], [4200, 2.4, -2.0]], cliff: 4300 },
      mic: { type: "sm57", r: 0.31, d: 0.028, deg: 16 }, floor: { h: 0.55, rho: 0.42 },
    },
  },
  // Bigger scooped wall: closed Marshall 1960BV 4x12 V30/G12T-75 X-pattern, SM57 + MD421.
  wall: {
    layout: "4x12", dims: [0.76, 0.76, 0.36], fc: 96, qtc: 0.92, open: 0, cavQ: 7,
    tone: { hp: [84, 1.0], peaks: [[125, 0.9, 0.6], [430, 1.0, -3.0], [2500, 1.2, 3.5], [4150, 2.4, -2.4]], cliff: 4300 },
    modes: 40, qMin: 6, qMax: 13, drive: 0,
    mic: { type: "sm57", r: 0.3, d: 0.03, deg: 12 },
    mic2: { type: "md421", r: 0.4, d: 0.04, deg: 18, mix: 0.38, dt: 0.0001 },
    floor: { h: 0.56, rho: 0.52 }, room: { mix: 0.16, t60: 0.065, tone: 4100 }, time: 0.085,
    load: { note: 96, q: 1.6, peak: 11.5, edge: 2050, rise: 7 },
    right: {
      fc: 100,
      tone: { hp: [88, 1.0], peaks: [[125, 0.9, 0.3], [460, 1.0, -3.4], [2650, 1.2, 3.8], [4300, 2.4, -2.2]], cliff: 4450 },
      mic: { type: "sm57", r: 0.22, d: 0.032, deg: 18 },
    },
  },
  // Raw thin cold black metal: small stiff 4x12 G12T-75, single SM57 on dust cap, live room.
  black: {
    layout: "4x12", dims: [0.72, 0.72, 0.29], fc: 124, qtc: 1.0, open: 0, cavQ: 7.5,
    tone: { hp: [122, 1.05], peaks: [[125, 0.9, -2.5], [430, 1.0, -3.8], [2650, 1.2, 3.8], [4800, 2.4, -1.8]], cliff: 4750 },
    modes: 42, qMin: 6.5, qMax: 13.5, drive: 0,
    mic: { type: "sm57", r: 0.06, d: 0.045, deg: 0 },
    mic2: null,
    floor: { h: 0.55, rho: 0.7 }, room: { mix: 0.26, t60: 0.105, tone: 5400 }, time: 0.14,
    load: { note: 124, q: 1.8, peak: 10.5, edge: 2400, rise: 8 },
    right: {
      tone: { hp: [126, 1.05], peaks: [[125, 0.9, -2.8], [450, 1.0, -4.0], [2750, 1.2, 3.5], [4600, 2.4, -2.0]], cliff: 4600 },
      mic: { type: "sm57", r: 0.15, d: 0.068, deg: 9 }, floor: { h: 0.52, rho: 0.65 },
    },
  },
  // Huge dark doom: oversized 4x12 Greenback+V30, SM57 off-cap + R-121 ribbon, bottom speaker near floor.
  doom: {
    layout: "4x12", dims: [0.8, 0.84, 0.4], fc: 84, qtc: 0.8, open: 0, cavQ: 7.5,
    tone: { hp: [66, 1.0], peaks: [[125, 0.9, 3.6], [420, 1.0, -1.0], [2250, 1.2, 2.4], [3500, 2.2, -2.2]], cliff: 3600 },
    modes: 40, qMin: 6, qMax: 13, drive: 0.35,
    mic: { type: "sm57", r: 0.46, d: 0.035, deg: 20 },
    mic2: { type: "r121", r: 0.52, d: 0.06, deg: 14, mix: 0.55, dt: 0.00015 },
    floor: { h: 0.28, rho: 0.68 }, room: { mix: 0.24, t60: 0.115, tone: 3200 }, time: 0.15,
    load: { note: 84, q: 1.4, peak: 12.5, edge: 1800, rise: 6.5 },
    right: {
      dims: [0.78, 0.82, 0.38], fc: 80,
      tone: { hp: [64, 1.0], peaks: [[125, 0.9, 3.8], [400, 1.0, -0.8], [2150, 1.2, 2.2], [3400, 2.2, -2.0]], cliff: 3500 },
      mic: { type: "sm57", r: 0.54, d: 0.04, deg: 24 },
    },
  },
  // Edge-of-breakup classic rock: semi-open 2x12 Greenback, SM57 + U87 condenser.
  crunch: {
    layout: "2x12", dims: [0.7, 0.52, 0.28], fc: 92, qtc: 0.76, open: 0.42, cavQ: 6,
    tone: { hp: [84, 1.0], peaks: [[125, 0.9, 2.6], [430, 1.0, -4.5], [2500, 1.2, 3.4], [4600, 2.4, -2.0]], cliff: 4650 },
    modes: 38, qMin: 5.5, qMax: 12.5, drive: 0.22,
    mic: { type: "sm57", r: 0.26, d: 0.035, deg: 12 },
    mic2: { type: "u87", r: 0.36, d: 0.12, deg: 8, mix: 0.3, dt: 0.00025 },
    floor: { h: 0.46, rho: 0.48 }, room: { mix: 0.18, t60: 0.072, tone: 4600 }, time: 0.095,
    load: { note: 92, q: 1.35, peak: 10.5, edge: 2150, rise: 7 },
    right: {
      tone: { hp: [88, 1.0], peaks: [[125, 0.9, 2.2], [450, 1.0, -4.2], [2600, 1.2, 3.2], [4500, 2.4, -2.0]], cliff: 4550 },
      mic: { type: "sm57", r: 0.36, d: 0.042, deg: 18 }, floor: { h: 0.44, rho: 0.42 },
    },
  },
  // Two great cabinets with the middle gone: left V30 4x12 + R-121, right G12T-75 4x12 + MD421.
  hollow: {
    layout: "4x12", dims: [0.78, 0.78, 0.38], fc: 88, qtc: 0.86, open: 0, cavQ: 7,
    tone: { hp: [70, 1.0], peaks: [[125, 0.9, 3.5], [460, 0.9, -6.5], [2700, 1.2, 4.2], [4400, 2.4, -2.0]], cliff: 4450 },
    modes: 40, qMin: 6, qMax: 13, drive: 0.15,
    mic: { type: "sm57", r: 0.24, d: 0.028, deg: 10 },
    mic2: { type: "r121", r: 0.38, d: 0.055, deg: 12, mix: 0.4, dt: 0.00012 },
    floor: { h: 0.32, rho: 0.58 }, room: { mix: 0.22, t60: 0.095, tone: 4100 }, time: 0.13,
    load: { note: 88, q: 1.5, peak: 12, edge: 2000, rise: 7 },
    right: {
      dims: [0.74, 0.74, 0.34], fc: 95,
      tone: { hp: [74, 1.0], peaks: [[125, 0.9, 3.0], [500, 0.9, -6.8], [2850, 1.2, 4.0], [4550, 2.4, -2.0]], cliff: 4550 },
      mic: { type: "sm57", r: 0.2, d: 0.032, deg: 15 },
      mic2: { type: "md421", r: 0.34, d: 0.045, deg: 14, mix: 0.42, dt: 0.00011 },
    },
  },
  // Wool: dark vintage 4x12 Greenback/15"-voiced cab, ribbon R-121 + dark MD421, wooly dark cliff.
  fuzz: {
    layout: "4x12", dims: [0.76, 0.76, 0.36], fc: 90, qtc: 0.82, open: 0, cavQ: 7,
    tone: { hp: [84, 1.0], peaks: [[125, 0.9, 0.4], [440, 1.0, 2.0], [2200, 1.1, -2.4], [3000, 2.0, -2.0]], cliff: 3250 },
    modes: 38, qMin: 5.5, qMax: 12.5, drive: 0.4,
    mic: { type: "r121", r: 0.58, d: 0.05, deg: 15 },
    mic2: { type: "md421", r: 0.62, d: 0.045, deg: 22, mix: 0.35, dt: 0.00012 },
    floor: { h: 0.3, rho: 0.6 }, room: { mix: 0.2, t60: 0.08, tone: 2900 }, time: 0.11,
    load: { note: 90, q: 1.45, peak: 12, edge: 1750, rise: 6 },
    right: {
      fc: 86,
      tone: { hp: [80, 1.0], peaks: [[125, 0.9, 0.8], [420, 1.0, 1.8], [2100, 1.1, -2.6], [2950, 2.0, -2.0]], cliff: 3200 },
      mic: { type: "r121", r: 0.68, d: 0.055, deg: 25 },
    },
  },
  // Tight fist: compact closed slanted 4x12 V30, mid-forward, ultra-close SM57 + Fredman, dead room.
  chug: {
    layout: "4x12", dims: [0.74, 0.74, 0.32], fc: 108, qtc: 0.9, open: 0, cavQ: 6,
    tone: { hp: [96, 1.05], peaks: [[125, 0.9, 1.0], [460, 1.0, 2.2], [2400, 1.2, 1.5], [3900, 2.4, -2.0]], cliff: 4150 },
    modes: 40, qMin: 6, qMax: 13, drive: 0,
    mic: { type: "sm57", r: 0.28, d: 0.018, deg: 15 },
    mic2: { type: "sm57", r: 0.3, d: 0.022, deg: 55, mix: 0.3, dt: 0.00006 },
    floor: { h: 0.6, rho: 0.38 }, room: { mix: 0.1, t60: 0.045, tone: 4000 }, time: 0.065,
    load: { note: 108, q: 1.65, peak: 11.5, edge: 2100, rise: 7 },
    right: {
      tone: { hp: [100, 1.05], peaks: [[125, 0.9, 0.8], [480, 1.0, 1.8], [2500, 1.2, 1.8], [4000, 2.4, -2.0]], cliff: 4250 },
      mic: { type: "sm57", r: 0.37, d: 0.022, deg: 22 },
    },
  },
  // Down the valley: thin open-back 1x12 combo, edge at 1500 Hz, distant mic, more air than amp.
  cold: {
    layout: "1x12", dims: [0.5, 0.46, 0.24], fc: 138, qtc: 0.95, open: 0.62, cavQ: 6.5,
    tone: { hp: [152, 1.0], peaks: [[135, 0.9, -4.8], [430, 1.0, -4.5], [1600, 1.1, 2.4], [2800, 1.2, -2.2]], cliff: 4650 },
    modes: 38, qMin: 5.5, qMax: 12.5, drive: 0,
    mic: { type: "sm57", r: 0.15, d: 0.18, deg: 5 },
    mic2: null,
    floor: { h: 0.5, rho: 0.72 }, room: { mix: 0.34, t60: 0.12, tone: 5000 }, time: 0.16,
    load: { note: 138, q: 1.3, peak: 9.5, edge: 2400, rise: 7.5 },
    right: {
      tone: { hp: [158, 1.0], peaks: [[135, 0.9, -5.0], [450, 1.0, -4.2], [1500, 1.1, 2.2], [2900, 1.2, -2.4]], cliff: 4550 },
      mic: { type: "sm57", r: 0.28, d: 0.25, deg: 15 }, floor: { h: 0.46, rho: 0.68 },
    },
  },
  // Clear chord-separating chime: open-back 2x12 Alnico Blue-voiced, U87 condenser + SM57.
  ember: {
    layout: "2x12", dims: [0.68, 0.5, 0.26], fc: 88, qtc: 0.72, open: 0.52, cavQ: 6,
    tone: { hp: [76, 1.0], peaks: [[125, 0.9, -0.8], [430, 1.0, 0.8], [2600, 1.2, 3.6], [4700, 2.4, -1.8]], cliff: 4750 },
    modes: 38, qMin: 5.5, qMax: 12.5, drive: 0.18,
    mic: { type: "u87", r: 0.24, d: 0.05, deg: 8 },
    mic2: { type: "sm57", r: 0.3, d: 0.04, deg: 14, mix: 0.4, dt: 0.0001 },
    floor: { h: 0.48, rho: 0.45 }, room: { mix: 0.16, t60: 0.075, tone: 5200 }, time: 0.1,
    load: { note: 88, q: 1.3, peak: 10, edge: 2250, rise: 7 },
    right: {
      tone: { hp: [80, 1.0], peaks: [[125, 0.9, -1.0], [450, 1.0, 0.6], [2750, 1.2, 3.4], [4600, 2.4, -2.0]], cliff: 4650 },
      mic: { type: "u87", r: 0.35, d: 0.062, deg: 16 },
    },
  },
  // Singing solo: vertical closed 2x12 V30, focused midrange, SM57 + R-121.
  lead: {
    layout: "2x12", dims: [0.52, 0.74, 0.32], fc: 100, qtc: 0.84, open: 0, cavQ: 6.5,
    tone: { hp: [86, 1.0], peaks: [[125, 0.9, 2.4], [430, 1.0, -2.6], [2400, 1.15, 2.8], [4150, 2.4, -2.2]], cliff: 4300 },
    modes: 40, qMin: 6, qMax: 13, drive: 0.15,
    mic: { type: "sm57", r: 0.34, d: 0.035, deg: 15 },
    mic2: { type: "r121", r: 0.4, d: 0.05, deg: 12, mix: 0.45, dt: 0.00012 },
    floor: { h: 0.62, rho: 0.42 }, room: { mix: 0.2, t60: 0.075, tone: 4200 }, time: 0.1,
    load: { note: 100, q: 1.55, peak: 11.5, edge: 2100, rise: 7 },
    right: {
      tone: { hp: [90, 1.0], peaks: [[125, 0.9, 2.0], [450, 1.0, -2.4], [2500, 1.15, 2.5], [4050, 2.4, -2.2]], cliff: 4200 },
      mic: { type: "sm57", r: 0.44, d: 0.042, deg: 22 },
    },
  },
};

const CACHE = new Map();
const CACHE_LIMIT = 96;

/** `2 * J1(x) / x` circular piston beaming, accurate within 1e-3 without a Bessel library. */
function jinc(x) {
  const a = Math.abs(x);
  if (a < 1e-4) return 1;
  if (a <= 3) {
    const x2 = a * a;
    return 1 - x2 / 8 + (x2 * x2) / 192 - (x2 * x2 * x2) / 9216;
  }
  return (2 / a) * Math.sqrt(2 / (Math.PI * a)) * Math.cos(a - 0.75 * Math.PI);
}

const nextPow2 = (n) => { let p = 1; while (p < n) p <<= 1; return p; };

/** Resolve a rig name, `CABINETS` spec, or legacy `{ box, thump, honk, cone, top }` object into a full recipe. */
function resolveSpec(how, side) {
  const name = typeof how === "string" ? how : (how?.cab ?? how?.name ?? how?.rig);
  let base;
  if (name && Object.hasOwn(CABINETS, name)) base = CABINETS[name];
  else if (how && typeof how === "object" && how.layout && how.mic && how.tone) base = how;
  else {
    // Map legacy guitar.js / bass Amp knobs cleanly into a physical cabinet + broad tone curve.
    const hp = clamp(how?.box ?? 86, 55, 175), top = clamp(how?.top ?? 4400, 2800, 6500);
    const thump = clamp(how?.thump ?? 2, -6, 6), honk = clamp(how?.honk ?? 0, -7, 6), cone = clamp(how?.cone ?? 2, -4, 6);
    const cliff = clamp(top * 0.82, 3200, 4800);
    base = {
      layout: hp > 130 ? "1x12" : "4x12", dims: [0.75, 0.75, 0.34], fc: hp, qtc: clamp(0.84 + 0.03 * thump, 0.7, 1.05),
      open: hp > 135 ? 0.5 : 0, cavQ: 6.5,
      tone: { hp: [hp, 1.0], peaks: [[125, 0.9, thump], [430, 1.0, -2 + honk], [2500, 1.2, cone], [cliff * 0.95, 2.4, -2.0]], cliff },
      modes: 38, qMin: 6, qMax: 12.5, drive: 0,
      mic: { type: "sm57", r: 0.25, d: 0.03, deg: 12 }, mic2: null,
      floor: { h: 0.55, rho: 0.45 }, room: { mix: 0.14, t60: 0.065, tone: 4200 }, time: 0.085,
      load: { note: hp, q: 1.5, peak: 11, edge: 2100, rise: 7 },
      right: { mic: { type: "sm57", r: 0.34, d: 0.036, deg: 18 } },
    };
  }
  const merged = { ...base };
  if (how && typeof how === "object") {
    for (const [k, v] of Object.entries(how)) {
      if (v === undefined) continue;
      if (k === "box") { if (Array.isArray(v)) merged.dims = v; continue; }
      if (k === "room") { if (v && typeof v === "object") merged.room = { ...base.room, ...v }; continue; }
      if (k === "mic" || k === "floor" || k === "tone") { if (v && typeof v === "object") merged[k] = { ...base[k], ...v }; continue; }
      merged[k] = v;
    }
  }
  if (side === 1) {
    const r = merged.right;
    if (r) {
      return {
        ...merged, ...r,
        tone: r.tone ? { ...merged.tone, ...r.tone } : merged.tone,
        mic: r.mic ? { ...merged.mic, ...r.mic } : { ...merged.mic, r: clamp(merged.mic.r + 0.09, 0.04, 0.85), deg: merged.mic.deg + 6 },
        mic2: r.mic2 !== undefined ? r.mic2 : merged.mic2,
        floor: r.floor ? { ...merged.floor, ...r.floor } : merged.floor,
        room: r.room ? { ...merged.room, ...r.room } : merged.room,
      };
    }
    return { ...merged, mic: { ...merged.mic, r: clamp(merged.mic.r + 0.09, 0.04, 0.85), deg: merged.mic.deg + 6 } };
  }
  return merged;
}

/** Electrical impedance numbers `{ note, q, peak, edge, rise }` for a power amp stage. */
export function impedance(how) {
  return { ...resolveSpec(how, 0).load };
}

/** Multiply `(re[k], im[k])` in place by a causal second-order peaking EQ at `(f0, q, gainDb)`. */
function mulPeak(re, im, bins, df, f0, q, gainDb) {
  if (Math.abs(gainDb) < 0.05) return;
  const g = 10 ** (gainDb / 20), aNum = gainDb >= 0 ? g / q : 1 / q, aDen = gainDb >= 0 ? 1 / q : 1 / (g * q);
  for (let m = 0; m < bins; m++) {
    const u = (m * df) / f0, d = 1 - u * u, ni = u * aNum, di = u * aDen;
    const den = d * d + di * di;
    const hr = (d * d + ni * di) / den, hi = (ni * d - d * di) / den;
    const r = re[m], i = im[m];
    re[m] = r * hr - i * hi; im[m] = r * hi + i * hr;
  }
}

/** Multiply `(re, im)` by causal second-order LP (`high = false`) or HP (`high = true`). */
function mulBiquad(re, im, bins, df, f0, q, high) {
  for (let m = 0; m < bins; m++) {
    const u = (m * df) / f0, u2 = u * u, dr = 1 - u2, di = u / q, den = dr * dr + di * di;
    const num = high ? -u2 : 1;
    const hr = (num * dr) / den, hi = (-num * di) / den;
    const r = re[m], i = im[m];
    re[m] = r * hr - i * hi; im[m] = r * hi + i * hr;
  }
}

/** Smooth target broad magnitude curve `T[m]` (second-order HP, peaking bands, 4th-order Butterworth cliff). */
function evalBroadTarget(tone, bins, df) {
  const mag = new Float64Array(bins);
  const [hpF, hpQ] = tone.hp, cliff = tone.cliff;
  const peaks = tone.peaks.map(([f0, q, gDb]) => {
    const g = 10 ** (gDb / 20);
    return { f0, aNum: gDb >= 0 ? g / q : 1 / q, aDen: gDb >= 0 ? 1 / q : 1 / (g * q) };
  });
  for (let m = 1; m < bins; m++) {
    const f = m * df;
    const uh = f / hpF, uh2 = uh * uh;
    let p2 = (uh2 * uh2) / ((1 - uh2) * (1 - uh2) + uh2 / (hpQ * hpQ));
    for (let k = 0; k < peaks.length; k++) {
      const pk = peaks[k], u = f / pk.f0, d = 1 - u * u;
      p2 *= (d * d + (u * pk.aNum) ** 2) / (d * d + (u * pk.aDen) ** 2);
    }
    // 4th-order Butterworth cliff (24 dB/oct): gives 18-24 dB drop over 5 kHz (25-28 dB for dark fuzz/doom).
    const uc = f / cliff, uc2 = uc * uc, uc4 = uc2 * uc2;
    p2 /= 1 + uc4 * uc4;
    mag[m] = Math.sqrt(Math.max(1e-12, p2));
  }
  mag[0] = mag[1] * 0.25;
  return mag;
}

/** Evaluate near-field 5-ring Huygens sum + beaming + microphone + proximity onto `(outRe, outIm)`. */
function evalMicPath(outRe, outIm, bins, df, mic) {
  const { type, r, d, deg } = mic, prof = MICS[type] ?? MICS.sm57;
  const xm = clamp(r, 0, 1) * CONE_RADIUS, theta = (deg * Math.PI) / 180, sinT = Math.sin(theta);
  const pts = [];
  let rMin = Infinity, wSum = 0;
  for (let j = 0; j < RING_RHO.length; j++) {
    const rho = RING_RHO[j], azs = j === 0 ? [0] : AZIMUTH, w = RING_WEIGHT[j] / azs.length;
    for (let a = 0; a < azs.length; a++) {
      const dist = Math.sqrt(d * d + xm * xm + rho * rho - 2 * xm * rho * Math.cos(azs[a]));
      if (dist < rMin) rMin = dist;
      pts.push({ dist, w: w / dist, cut: RING_CUT[j] });
      wSum += w / dist;
    }
  }
  const dw = TAU * df;
  for (const p of pts) {
    const tau = (p.dist - rMin) / SOUND;
    p.w /= wSum;
    p.cs = Math.cos(dw * tau); p.sn = -Math.sin(dw * tau);
    p.cr = 1; p.ci = 0;
  }
  const fp = (SOUND * prof.cardioid) / (4 * Math.PI * (d + CONE_RADIUS));
  const proxActive = fp > 75;
  const proxRef = proxActive ? Math.hypot(1000, fp) / Math.hypot(1000, 75) : 1;

  for (let m = 0; m < bins; m++) {
    const f = m * df;
    let sr = 0, si = 0;
    for (let p = 0; p < pts.length; p++) {
      const pt = pts[p], u = f / pt.cut, inv = pt.w / (1 + u * u);
      const lr = inv, li = -inv * u;
      sr += lr * pt.cr - li * pt.ci;
      si += lr * pt.ci + li * pt.cr;
      const nr = pt.cr * pt.cs - pt.ci * pt.sn, ni = pt.cr * pt.sn + pt.ci * pt.cs;
      pt.cr = nr; pt.ci = ni;
      if ((m & 255) === 255) { const mag = 1 / Math.hypot(pt.cr, pt.ci); pt.cr *= mag; pt.ci *= mag; }
    }
    const beam = Math.max(0.22, Math.abs(jinc((TAU * f * CONE_RADIUS * sinT) / SOUND)));
    sr *= beam; si *= beam;
    if (proxActive) {
      const den = (75 * 75 + f * f) * proxRef;
      const pr = (75 * fp + f * f) / den, pi = (f * (75 - fp)) / den;
      const nr = sr * pr - si * pi, ni = sr * pi + si * pr;
      sr = nr; si = ni;
    }
    outRe[m] = sr; outIm[m] = si;
  }
  mulBiquad(outRe, outIm, bins, df, prof.hp[0], prof.hp[1], true);
  for (const [pf, pq, pg] of prof.peaks) mulPeak(outRe, outIm, bins, df, pf, pq, pg);
  mulBiquad(outRe, outIm, bins, df, prof.lp[0], prof.lp[1], false);
}

/** Synthesize one deterministic causal mixed-phase cabinet IR (`Float32Array`). */
function buildOne(spec, rate, side, seed) {
  const noise = new Noise(seed * 97 + side * 101 + 13);
  const dryBins = (DRY_FFT >> 1) + 1, df = rate / DRY_FFT, dw = TAU * df;
  const re = new Float64Array(dryBins), im = new Float64Array(dryBins);

  // 1. Causal mixed-phase cone breakup modes spanning 300-6800 Hz (keeps texture alive right up to the cliff).
  const count = spec.modes, fLow = 300, fHigh = 6800;
  const modes = [];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5 + 0.28 * noise.next()) / count;
    const f = fLow * (fHigh / fLow) ** t;
    const qRaw = spec.qMin + (spec.qMax - spec.qMin) * (0.5 + 0.5 * noise.next());
    const q = clamp(Math.min(qRaw, (0.4 * spec.time * f) / 2.2), 3.5, 13.5);
    const phi = Math.PI * noise.next();
    const amp = db(2.7 * noise.next());
    modes.push({ f, q, c: Math.cos(phi), s: Math.sin(phi), amp });
  }

  // 2. Physical acoustic path: near-field cone rings, beaming, mic 1 + mic 2, box, cavity, neighbours, floor.
  const envRe = new Float64Array(dryBins), envIm = new Float64Array(dryBins);
  evalMicPath(envRe, envIm, dryBins, df, spec.mic);
  if (spec.mic2 && spec.mic2.mix > 0) {
    const m2Re = new Float64Array(dryBins), m2Im = new Float64Array(dryBins);
    evalMicPath(m2Re, m2Im, dryBins, df, spec.mic2);
    const mix = spec.mic2.mix, norm = 1 / (1 + mix), dt = spec.mic2.dt ?? 0;
    const cs = Math.cos(dw * dt), sn = -Math.sin(dw * dt);
    let cr = 1, ci = 0;
    for (let m = 0; m < dryBins; m++) {
      const r2 = m2Re[m] * cr - m2Im[m] * ci, i2 = m2Re[m] * ci + m2Im[m] * cr;
      envRe[m] = (envRe[m] + mix * r2) * norm;
      envIm[m] = (envIm[m] + mix * i2) * norm;
      const nr = cr * cs - ci * sn, ni = cr * sn + ci * cs;
      cr = nr; ci = ni;
      if ((m & 255) === 255) { const inv = 1 / Math.hypot(cr, ci); cr *= inv; ci *= inv; }
    }
  }

  // Box high-pass + open-back rear diffraction.
  mulBiquad(envRe, envIm, dryBins, df, spec.fc, spec.qtc, true);
  if (spec.open > 0) {
    const tau = (spec.dims[0] * 0.7) / SOUND, cs = Math.cos(dw * tau), sn = -Math.sin(dw * tau);
    let cr = 1, ci = 0;
    for (let m = 0; m < dryBins; m++) {
      const u = (m * df) / 700, inv = spec.open / (1 + u * u);
      const hr = 1 - inv * (cr + u * ci), hi = -inv * (ci - u * cr);
      const r = envRe[m], i = envIm[m];
      envRe[m] = r * hr - i * hi; envIm[m] = r * hi + i * hr;
      const nr = cr * cs - ci * sn, ni = cr * sn + ci * cs;
      cr = nr; ci = ni;
      if ((m & 255) === 255) { const mag = 1 / Math.hypot(cr, ci); cr *= mag; ci *= mag; }
    }
  }

  // Internal cavity standing waves (un-damped box modes, Zollner Ch. 11.3 & 11.8).
  const [W, H, D] = spec.dims, cavModes = [];
  for (let nx = 0; nx <= 2; nx++) for (let ny = 0; ny <= 2; ny++) for (let nz = 0; nz <= 2; nz++) {
    if (nx + ny + nz === 0) continue;
    const f = (SOUND / 2) * Math.hypot(nx / W, ny / H, nz / D);
    if (f >= 180 && f <= 1150 && !cavModes.some((c) => Math.abs(c - f) / f < 0.05)) cavModes.push(f);
  }
  cavModes.sort((a, b) => a - b);
  for (let k = 0; k < Math.min(6, cavModes.length); k++) {
    const fm = cavModes[k], qc = clamp(Math.min(spec.cavQ, (0.35 * spec.time * fm) / 2.2), 2.5, 8.5);
    const dm = 0.036 + 0.012 * noise.next();
    for (let m = 0; m < dryBins; m++) {
      const u = (m * df) / fm, u2 = u * u, nr = (1 - dm) - u2, dr = (1 + dm) - u2, qi = u / qc;
      const den = dr * dr + qi * qi;
      const hr = (nr * dr + qi * qi) / den, hi = (qi * (dr - nr)) / den;
      const r = envRe[m], i = envIm[m];
      envRe[m] = r * hr - i * hi; envIm[m] = r * hi + i * hr;
    }
  }

  // Neighbour speakers in 4x12 / 2x12 + floor bounce reflection.
  const d = spec.mic.d, offs = spec.layout === "4x12" ? [[0.35, 0], [0, 0.35], [0.35, 0.35]] : spec.layout === "2x12" ? [[0.35, 0]] : [];
  const refls = offs.map(([dx, dy]) => {
    const dist = Math.hypot(d, dx, dy), tau = (dist - d) / SOUND;
    return { gain: d / dist, sinT: Math.hypot(dx, dy) / dist, cut: 0, cs: Math.cos(dw * tau), sn: -Math.sin(dw * tau), cr: 1, ci: 0 };
  });
  if (spec.floor && spec.floor.rho > 0) {
    const dist = Math.hypot(d, 2 * spec.floor.h), tau = (dist - d) / SOUND;
    refls.push({ gain: spec.floor.rho * (d / dist), sinT: 0, cut: 4500, cs: Math.cos(dw * tau), sn: -Math.sin(dw * tau), cr: 1, ci: 0 });
  }
  if (refls.length) {
    for (let m = 0; m < dryBins; m++) {
      const f = m * df;
      let rr = 1, ri = 0;
      for (let k = 0; k < refls.length; k++) {
        const rf = refls[k];
        let g = rf.gain;
        if (rf.sinT > 0) g *= Math.max(0.22, Math.abs(jinc((TAU * f * CONE_RADIUS * rf.sinT) / SOUND)));
        if (rf.cut > 0) {
          const u = f / rf.cut, inv = g / (1 + u * u);
          rr += inv * (rf.cr + u * rf.ci); ri += inv * (rf.ci - u * rf.cr);
        } else {
          rr += g * rf.cr; ri += g * rf.ci;
        }
        const nr = rf.cr * rf.cs - rf.ci * rf.sn, ni = rf.cr * rf.sn + rf.ci * rf.cs;
        rf.cr = nr; rf.ci = ni;
        if ((m & 255) === 255) { const inv = 1 / Math.hypot(rf.cr, rf.ci); rf.cr *= inv; rf.ci *= inv; }
      }
      const r = envRe[m], i = envIm[m];
      envRe[m] = r * rr - i * ri; envIm[m] = r * ri + i * rr;
    }
  }

  // 3. Sum causal breakup modes with piston base and guard any modal spike > 6.5 dB over third-octave neighbours.
  const evalAll = () => {
    for (let m = 0; m < dryBins; m++) {
      const f = m * df, up = f / 850, invP = 1 / (1 + up * up);
      let cr = invP, ci = -up * invP;
      for (let k = 0; k < modes.length; k++) {
        const md = modes[k], u = f / md.f, dr = 1 - u * u, di = u / md.q;
        const scale = md.amp / (md.q * (dr * dr + di * di));
        const nr = md.c, ni = md.s * u;
        cr += scale * (nr * dr + ni * di);
        ci += scale * (ni * dr - nr * di);
      }
      const er = envRe[m], ei = envIm[m];
      re[m] = er * cr - ei * ci; im[m] = er * ci + ei * cr;
    }
    re[0] = im[0] = im[dryBins - 1] = 0;
  };
  for (let pass = 0; pass < 3; pass++) {
    evalAll();
    const pow = new Float64Array(dryBins);
    for (let m = 0; m < dryBins; m++) pow[m] = re[m] * re[m] + im[m] * im[m];
    let damped = false;
    for (let k = 0; k < modes.length; k++) {
      const md = modes[k];
      const bLo = Math.max(1, Math.floor((md.f * 2 ** (-1 / 2)) / df));
      const bHi = Math.min(dryBins - 2, Math.ceil((md.f * 2 ** (1 / 2)) / df));
      const cLo = Math.max(1, Math.floor((md.f * 2 ** (-1 / 6)) / df));
      const cHi = Math.min(dryBins - 2, Math.ceil((md.f * 2 ** (1 / 6)) / df));
      let peak = 0, lSum = 0, lN = 0, rSum = 0, rN = 0;
      for (let m = cLo; m <= cHi; m++) if (pow[m] > peak) peak = pow[m];
      for (let m = bLo; m < cLo; m++) { lSum += pow[m]; lN++; }
      for (let m = cHi + 1; m <= bHi; m++) { rSum += pow[m]; rN++; }
      const lMean = lSum / Math.max(1, lN), rMean = rSum / Math.max(1, rN);
      const peakDb = 10 * Math.log10(peak + 1e-24);
      const linDb = 10 * Math.log10(0.5 * (lMean + rMean) + 1e-24);
      const geoDb = 5 * Math.log10(lMean + 1e-24) + 5 * Math.log10(rMean + 1e-24);
      if (peakDb - Math.min(linDb, geoDb) > 6.5) { md.amp *= 0.65; md.q = Math.max(3.5, md.q * 0.8); damped = true; }
    }
    if (!damped) break;
  }

  // 4. Separate broad tone from fine forest: divide out physical third-octave envelope and apply target
  // broad curve causally via minimum-phase cepstrum so the fine forest stays intact with zero pre-ringing.
  const pre = new Float64Array(dryBins + 1);
  for (let m = 0; m < dryBins; m++) pre[m + 1] = pre[m] + re[m] * re[m] + im[m] * im[m];
  const target = evalBroadTarget(spec.tone, dryBins, df);
  const rawLog = new Float64Array(dryBins);
  for (let m = 1; m < dryBins; m++) {
    const lo = Math.max(1, Math.min(m - 2, Math.floor(m * 0.8908987)));
    const hi = Math.min(dryBins - 1, Math.max(m + 2, Math.ceil(m * 1.122462)));
    const physRms = Math.sqrt((pre[hi + 1] - pre[lo]) / (hi - lo + 1) + 1e-24);
    rawLog[m] = Math.log(clamp(target[m] / physRms, 1e-4, 1e3));
  }
  rawLog[0] = rawLog[1];
  // Lightly smooth the log ratio across adjacent bins so its minimum-phase cepstrum stays short (< 5 ms).
  const logRe = new Float64Array(dryBins), logIm = new Float64Array(dryBins);
  logRe[0] = rawLog[0]; logRe[dryBins - 1] = rawLog[dryBins - 1];
  for (let m = 1; m < dryBins - 1; m++) logRe[m] = 0.25 * rawLog[m - 1] + 0.5 * rawLog[m] + 0.25 * rawLog[m + 1];
  const dryFft = realFft(DRY_FFT);
  const cep = new Float64Array(DRY_FFT);
  dryFft.inverse(logRe, logIm, cep);
  for (let i = 1; i < DRY_FFT >> 1; i++) cep[i] *= 2;
  for (let i = (DRY_FFT >> 1) + 1; i < DRY_FFT; i++) cep[i] = 0;
  dryFft.forward(cep, logRe, logIm);
  for (let m = 1; m < dryBins; m++) {
    const mag = Math.exp(logRe[m]), ph = logIm[m];
    const hr = mag * Math.cos(ph), hi = mag * Math.sin(ph);
    const r = re[m], i = im[m];
    re[m] = r * hr - i * hi; im[m] = r * hi + i * hr;
  }
  re[0] = im[0] = im[dryBins - 1] = 0;

  // 5. Dry IFFT + optional colored early studio room convolution.
  const dry = new Float64Array(DRY_FFT);
  dryFft.inverse(re, im, dry);

  const namedSamples = Math.max(256, Math.round(spec.time * rate));
  const length = clamp(nextPow2(namedSamples), 2048, 8192);
  const out = new Float64Array(length);
  const room = spec.room;
  if (room && room.mix > 0) {
    const rFftSize = length << 1, rBins = length + 1;
    const padDry = new Float64Array(rFftSize), padRoom = new Float64Array(rFftSize);
    const dryKeep = Math.min(length, DRY_FFT >> 1);
    for (let i = 0; i < dryKeep; i++) padDry[i] = dry[i];
    padRoom[0] = 1;
    const earlyEnd = Math.min(Math.round(0.032 * rate), Math.round(0.55 * namedSamples));
    const earlyStart = Math.round(0.0045 * rate);
    const perEarly = Math.min(0.11, (room.mix * 0.55) / Math.sqrt(12));
    for (let k = 0; k < 12; k++) {
      const frac = (k + 0.5 + 0.35 * noise.next()) / 12;
      const at = clamp(Math.round(earlyStart + frac * (earlyEnd - earlyStart)), 1, namedSamples - 1);
      padRoom[at] += (noise.next() < 0 ? -1 : 1) * perEarly * (1 - 0.5 * frac);
    }
    const tailStart = Math.round(0.011 * rate), tailEnd = Math.min(length, Math.round(0.84 * namedSamples));
    const t60 = Math.min(room.t60, 0.72 * spec.time);
    const decay = (3 * Math.LN10) / Math.max(0.015, t60 * rate);
    const lpA = 1 - Math.exp((-TAU * room.tone) / rate), hpA = 1 - Math.exp((-TAU * 130) / rate);
    let lp = 0, hp = 0;
    const tailScale = room.mix * 0.14;
    for (let i = tailStart; i < tailEnd; i++) {
      const env = Math.exp(-decay * (i - tailStart));
      lp += (noise.next() * env - lp) * lpA;
      hp += (lp - hp) * hpA;
      padRoom[i] += (lp - hp) * tailScale;
    }
    const fft = realFft(rFftSize);
    const aRe = new Float64Array(rBins), aIm = new Float64Array(rBins);
    const bRe = new Float64Array(rBins), bIm = new Float64Array(rBins);
    fft.forward(padDry, aRe, aIm);
    fft.forward(padRoom, bRe, bIm);
    for (let m = 0; m < rBins; m++) {
      const r = aRe[m] * bRe[m] - aIm[m] * bIm[m], i = aRe[m] * bIm[m] + aIm[m] * bRe[m];
      aRe[m] = r; aIm[m] = i;
    }
    const full = new Float64Array(rFftSize);
    fft.inverse(aRe, aIm, full);
    for (let i = 0; i < length; i++) out[i] = full[i];
  } else {
    for (let i = 0; i < Math.min(length, DRY_FFT); i++) out[i] = dry[i];
  }

  // 6. Smooth raised-cosine fade to zero at `namedSamples` so nothing rings past `spec.time`.
  const fadeEnd = Math.min(length, namedSamples), fadeStart = Math.round(0.8 * fadeEnd), fadeLen = Math.max(1, fadeEnd - fadeStart);
  for (let i = fadeStart; i < fadeEnd; i++) {
    const t = (i - fadeStart) / fadeLen;
    out[i] *= 0.5 * (1 + Math.cos(Math.PI * t));
  }
  for (let i = fadeEnd; i < length; i++) out[i] = 0;

  // 7. Normalize RMS gain across 150-4000 Hz to unity so all cabinets match in loudness.
  const normFft = realFft(length), nBins = (length >> 1) + 1, nDf = rate / length;
  const fRe = new Float64Array(nBins), fIm = new Float64Array(nBins);
  normFft.forward(out, fRe, fIm);
  const lo = Math.max(1, Math.round(150 / nDf)), hi = Math.min(nBins - 1, Math.round(4000 / nDf));
  let sumPow = 0;
  for (let m = lo; m <= hi; m++) sumPow += fRe[m] * fRe[m] + fIm[m] * fIm[m];
  const rms = Math.sqrt(sumPow / Math.max(1, hi - lo + 1));
  const scale = rms > 1e-12 ? 1 / rms : 1;
  const ir = new Float32Array(length);
  for (let i = 0; i < length; i++) ir[i] = out[i] * scale;
  return ir;
}

/**
 * Synthesize one or two sides of a deterministic physics-based guitar cabinet IR.
 * Cached by resolved specification so equal requests reuse the computed `Float32Array`s.
 */
export function cabinet(how = {}) {
  const rate = how.rate ?? 48000, seed = how.seed ?? 1;
  const sides = how.sides ?? (how.side !== undefined ? 1 : 2);
  const list = sides === 1 ? [how.side ?? 0] : [0, 1];
  return list.map((side) => {
    const spec = resolveSpec(how, side);
    const key = JSON.stringify({ rate, side, seed, spec });
    let ir = CACHE.get(key);
    if (!ir) {
      ir = buildOne(spec, rate, side, seed);
      if (CACHE.size >= CACHE_LIMIT) CACHE.delete(CACHE.keys().next().value);
      CACHE.set(key, ir);
    }
    return ir;
  });
}

/**
 * Optional low-frequency cone excursion shaper (Yeh, Bank & Karjalainen, DAFx-08 Eqs. 6-9).
 * Maps voltage to linear coil displacement via an Euler 2nd-order LP, applies soft asymmetric
 * Bl(x)/Cms(x) saturation, and inverts with the exact 3-tap FIR (no Nyquist pole).
 */
class Excursion {
  constructor(rate, fc, qtc, drive) {
    const th0 = (TAU * fc) / rate, inv2 = 1 / (th0 * th0), invQ = 1 / (th0 * qtc);
    this.a0 = 1 + invQ + inv2; this.a1 = -invQ - 2 * inv2; this.a2 = inv2;
    this.invA0 = 1 / this.a0; this.drive = drive;
    this.x1 = this.x2 = this.d1 = this.d2 = 0;
  }
  run(buf, n) {
    const { a0, a1, a2, invA0, drive } = this;
    let { x1, x2, d1, d2 } = this;
    for (let i = 0; i < n; i++) {
      const x = (buf[i] - a1 * x1 - a2 * x2) * invA0;
      const u = clamp(drive * x, -3, 3);
      const xd = (Math.tanh(u) + (0.06 * u * u) / (1 + u * u)) / drive;
      buf[i] = a0 * xd + a1 * d1 + a2 * d2;
      x2 = x1; x1 = x; d2 = d1; d1 = xd;
    }
    this.x1 = x1; this.x2 = x2; this.d1 = d1; this.d2 = d2;
  }
}

/** A response as far as it matters: what is cut off is 50 dB under all of it together, and the last of what stays is faded. */
function heard(ir) {
  let all = 0, left = 0, n = ir.length;
  for (const v of ir) all += v * v;
  while (n > 0 && left + ir[n - 1] ** 2 <= 1e-5 * all) left += ir[--n] ** 2;
  const out = Float32Array.from(ir.subarray(0, Math.min(ir.length, n + 128)));
  for (let i = n; i < out.length; i++) out[i] *= 0.5 + 0.5 * Math.cos((Math.PI * (i - n + 1)) / 129);
  return out;
}

/**
 * A speaker in a box behind an amplifier's terminals: matches `Box` in `players/amp.js`.
 * `run(x, n)` convolves a `Float64Array` (or `Float32Array`) in place with zero delay and
 * no heap allocations.
 */
export class Box {
  constructor(rate, how = {}, side = 0) {
    const spec = resolveSpec(how, side);
    const seed = (typeof how === "object" && how?.seed) ? how.seed : 1;
    const ask = typeof how === "string" ? { cab: how, rate, side, sides: 1, seed } : { ...how, rate, side, sides: 1, seed };
    const [ir] = cabinet(ask);
    this.ir = ir;
    this.time = spec.time;
    this.load = { ...spec.load };
    this.excursion = spec.drive > 0 ? new Excursion(rate, spec.fc, spec.qtc, spec.drive) : null;
    this.conv = new Convolver(heard(ir));
  }
  run(x, n = x.length) {
    if (this.excursion) this.excursion.run(x, n);
    this.conv.run(x, n);
  }
}
