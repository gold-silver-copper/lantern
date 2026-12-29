// Drums with skins: a head's modes, struck where and as hard and with what it
// is; the head under it; wires that lie on that and are thrown.

import { Biquad, clamp } from "./dsp.js";
import { Modes, bent, burst, dice, near, pushed } from "./drums-ring.js";

/** The modes of a round skin: lines across it, and where its Bessel function is nothing at the rim (their pitches are as these). */
const SKIN = [
  [0, 2.405], [1, 3.832], [2, 5.136], [0, 5.520], [3, 6.380], [1, 7.016], [4, 7.588], [2, 8.417], [0, 8.654], [5, 8.771], [3, 9.761], [6, 9.936], [1, 10.173], [4, 11.065],
  [7, 11.086], [2, 11.620], [0, 11.792], [8, 12.225], [5, 12.339], [3, 13.015], [1, 13.324], [9, 13.354], [6, 13.589], [4, 14.373], [10, 14.476], [2, 14.796], [7, 14.821],
  [0, 14.931], [11, 15.590], [5, 15.700], [8, 16.038], [3, 16.223], [1, 16.471], [12, 16.698], [6, 17.004], [9, 17.241], [4, 17.616], [13, 17.801], [2, 17.960], [0,
  18.071], [7, 18.288], [10, 18.433],
];
/** J of order m at x, by its integral (even steps are exact for so smooth a thing). */
function bessel(m, x) {
  let s = 0;
  for (let k = 0; k < 32; k++) { const t = ((k + 0.5) * Math.PI) / 32; s += Math.cos(m * t - x * Math.sin(t)); }
  return s / 32;
}
/** How large each mode is made to be alike in energy, and the largest any of its order is. */
const EVEN = SKIN.map(([m, z]) => 1 / Math.abs(bessel(m + 1, z)));

/**
 * One stroke on a drum, as one good microphone hears it.
 * `hz` the lowest mode, `ring` its seconds to -60 dB and `damp` how much
 * sooner the higher go (as a power of pitch); `air` how much the air a head
 * carries lowers its low modes; `at` where it is struck (0 middle, 1 rim);
 * `touch` seconds the stick stays at a middling force; `tilt` how much more of
 * the high modes is heard, dB an octave; `bend` how much sharper a full stroke
 * starts; `under` the lower head: `[ratio, loud, ring]`.
 * `stick` is the stroke's own noise and `chest` that of shell and air: `[gain,
 * low, high, seconds]`. `more` is how much is heard of the modes past counting.
 */
export function head(rate, d, vel, seed, seconds) {
  const { hz, ring, damp = 0.6, air = 0.1, at = 0.3, touch = 0.0008, tilt = 0, bend = 0, settle = 0.04, under, split = 0.006, top = 7, floor = 0.02, force = 1, more = 0.6 } = d;
  const n = Math.round((seconds ?? Math.min(6, ring * 1.4 + 0.1)) * rate);
  const x = new Float32Array(n), die = dice(seed);
  const hit = clamp(at + 0.07 * near(die), 0.02, 0.94), pitch = hz * (1 + 0.0035 * near(die));
  // (A soft stroke stays longer: so a mallet does on a membrane reckoned in full, Bilbao, Torin and Chatziioannou 2012. How much longer is fitted.)
  const long = touch * (d.slow ? Math.max(0.08, vel) ** -d.slow : 1.45 - 0.75 * vel) * (1 + 0.08 * near(die));
  const modes = new Modes(700), first = SKIN[0][1];
  const load = 1 - air;
  SKIN.forEach(([m, z], k) => {
    const r = z / first;
    if (r > top) return;
    const f = (pitch * r * (1 - air * Math.exp((1 - r) / 0.9))) / load;
    const shape = bessel(m, z * hit) * EVEN[k];
    const a = 0.12 * shape * pushed(f, long) * r ** (tilt / 6.02) * (1 + 0.12 * near(die));
    const t = Math.max(floor, ring * r ** -damp * (m === 0 && k ? 0.7 : 1));
    const lean = split * (0.5 + ((k * 0.618) % 1)), turn = 0.02 * near(die);
    // (No head is even all round: each mode with a line across is two, a little apart, and they beat.)
    if (m && r < 3.6 && split) { modes.add(f * (1 - lean), a * 0.62, 0, t, turn); modes.add(f * (1 + lean), a * 0.38 * (0.6 + 0.8 * die()), 0, t * 0.93, turn); }
    else modes.add(f, a, 0, t, turn);
  });
  // Over those the skin has hundreds, too near each other to be told apart: some stand for all, to where a stick can reach.
  for (let r = 7.9; pitch * r < 9000; r *= 1.02 + 0.045 * die()) {
    const f = (pitch * r) / load;
    modes.add(f, 0.12 * more * (die() < 0.5 ? -1 : 1) * (0.5 + die()) * pushed(f, long) * (r / 7.9) ** 0.5 * r ** (tilt / 6.02), 0, Math.max(floor, ring * r ** -damp * (0.7 + 0.6 * die())), 0.05 * die());
  }
  if (under) for (const [r, loud, long] of under) modes.add(pitch * r, 0.12 * loud * (1 + 0.15 * near(die)), 0, long, 0.02 * near(die));
  modes.ring(x, new Float32Array(n), rate);
  const y = bent(x, rate, bend * vel * vel * (0.85 + 0.3 * die()), settle);
  const hard = vel ** (force - 1);
  for (const [k, noise] of [d.stick, d.chest].entries()) if (noise) {
    const [gain, low, high, t60, rise = k ? 0.003 : 0.0005] = noise;
    burst(y, y, rate, seed * 7 + k * 31, { low, high: high * (0.6 + 0.5 * vel), t60: t60 * (0.92 + 0.16 * die()), rise, gain: 0.5 * gain * hard * (1 + 0.1 * near(die)) });
  }
  return y;
}

/**
 * A snare's wires on its lower head, which moves as `x` does (times `vel`).
 * Each of these points of a wire is held to the head by its own tension; the
 * head throws it, it flies and it lands, and each landing is a tick. Nothing
 * else makes the sound: why it comes late, why it follows the drum's own swing,
 * why a soft stroke has more of it for its drum and why it stops before the
 * drum does (Bilbao 2012; Torin 2016, whose wires first land 7 ms after the stroke).
 */
export function wires(x, rate, w, vel, seed) {
  const { loud, slack = 0.012, spring = 210, keeps = 0.35, even = 0.6, low = 900, high = 7500, many = 22, lift = 0.0016, body = 0, tune = 420 } = w;
  const n = Math.min(x.length, Math.round((w.seconds ?? 0.9) * rate)), die = dice(seed + 500), dt = 1 / rate;
  const out = new Float32Array(n), h = new Float32Array(n);
  // The lower head: the air in the drum hands it the slow part of the upper one's motion, a little late.
  const soft = new Biquad(rate, "low", tune, 0.7), late = Math.round(lift * rate);
  let top = 1e-9;
  for (let i = late; i < n; i++) { h[i] = soft.run(x[i - late]) * vel; const a = Math.abs(h[i]); if (a > top) top = a; }
  let quiet = n;
  while (quiet > 1 && Math.abs(h[quiet - 1]) < 1e-5) quiet--;
  const k = (2 * Math.PI * spring) ** 2, w0 = 2 * Math.PI * 200;
  for (let j = 0; j < many; j++) {
    // (No two points are held alike.)
    const hold = slack * (0.25 + 1.9 * die()) * w0 * w0 * 0.02, kk = k * (0.6 + 0.8 * die());
    const back = keeps * (0.5 + die());
    let [z, v, was, sign] = [0, 0, 0, (die() < 0.5 ? -1 : 1) * (0.6 + 0.8 * die())];
    for (let i = 0; i < quiet; i++) {
      const now = h[i], up = (now - was) * rate;
      v -= (hold + kk * (z > 0 ? z : 0)) * dt;
      z += v * dt;
      if (z <= now) {
        const hit = up - v;
        if (hit > 0) { if (hit > 0.5) { sign = -sign; out[i] += sign * hit ** even; } v = up + back * hit; }
        z = now;
      }
      was = now;
    }
  }
  // Each tick is heard through the coil's own band.
  const ears = [new Biquad(rate, "high", low, 0.6), new Biquad(rate, "low", high, 0.65), new Biquad(rate, "peak", 4600, 0.7, body)];
  for (let i = 0; i < n; i++) out[i] = ears[2].run(ears[1].run(ears[0].run(out[i]))) * loud * 0.0009;
  return out;
}

// A kettle holds air under its skin, and that and the air above draw the modes
// that swing from side to side into a chord: 1, 1.5, 2 (measured by
// Christian and others in 1984, as Woodhouse gives it), and in the recordings here 1.49, 1.95, 2.40, 2.87. Those with a ring standing still
// push air the same way all over and are gone at once: only a thump.
const KETTLE = [[1, 1, 1], [1.497, 0.62, 1.55], [1.965, 0.5, 1.9], [2.43, 0.3, 1.8], [2.88, 0.2, 1.6], [3.36, 0.14, 1.3], [3.84, 0.1, 1.1]];
const THUMP = [[0.86, 0.75, 0.2], [1.74, 0.42, 0.16], [2.62, 0.3, 0.13], [3.55, 0.2, 0.1], [4.6, 0.2, 0.09], [5.7, 0.16, 0.08], [7.1, 0.13, 0.07]];
/** A kettle drum on `hz`, struck a quarter of the way in from the rim. */
export function kettle(rate, hz, k, vel, seed, seconds) {
  const { ring = 2.6, touch = 0.0021, slow = 0.55, thump = 1, tilt = 0, thud, bend = 0.006, high = 1.5, sheen = 0.1 } = k;
  const die = dice(seed), modes = new Modes(400), long = touch * Math.max(0.06, vel) ** -slow * (180 / hz) ** 0.3 * (1 + 0.08 * near(die));
  const own = ring * (140 / hz) ** 0.7, at = 0.94 + 0.12 * die();
  const add = (r, a, t) => {
    const f = hz * r, loud = 0.4 * a * pushed(f, long) * r ** (tilt / 6.02) * (1 + 0.14 * near(die)), lean = 0.0012 + 0.0016 * die();
    // (Where it is struck neither of a pair is quite missed: it hardly beats.)
    modes.add(f * (1 - lean), loud * 0.8, 0, t, 0.02 * near(die)); modes.add(f * (1 + lean), loud * 0.2 * at, 0, t * 0.9, 0.02 * near(die));
  };
  for (const [r, a, t] of KETTLE) add(r, a, own * t);
  for (const [r, a, t] of THUMP) add(r, a * thump, t * (150 / hz) ** 0.5);
  for (let r = 4.3; hz * r < 7000; r *= 1.035 + 0.05 * die()) add(r, sheen * (4 / r) ** high, Math.max(0.05, own * 0.8 * (4 / r) ** 1.1));
  const n = Math.round((seconds ?? Math.min(7, own * 1.9)) * rate), x = new Float32Array(n);
  modes.ring(x, new Float32Array(n), rate);
  const y = bent(x, rate, bend * vel * vel, 0.12);
  if (thud) burst(y, y, rate, seed, { low: thud[1], high: thud[2] * (0.5 + 0.6 * vel), t60: thud[3], gain: 0.5 * thud[0] * vel ** 0.6 });
  return y;
}
