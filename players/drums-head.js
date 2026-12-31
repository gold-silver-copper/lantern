// What is struck on a skin: a head's modes, struck where and as hard and with
// what it is; wires that lie under it and are thrown; a kettle. And what hands
// do by themselves: clap, and shake a box of seeds.
//
// Each takes the rate, what it is, how hard (0 to 1) and a seed that no two
// strokes share, and gives the two sides of one stroke.

import { Biquad, Svf, clamp, hz as pitchOf } from "./dsp.js";
import { burst, dice, falls, heard, mode, near, overheads, pair, pushed, recorded, ringing, sides, slackened } from "./drums-ring.js";

/** J of order m at x, by its integral (even steps are exact for so smooth a thing). */
function bessel(m, x) {
  let s = 0;
  for (let k = 0; k < 32; k++) { const t = ((k + 0.5) * Math.PI) / 32; s += Math.cos(m * t - x * Math.sin(t)); }
  return s / 32;
}
/** The modes of a round skin to seven times its lowest: lines across it, where its Bessel function is nothing at the rim (their pitches are as these), and what makes each alike in energy. */
const SKIN = [
  [0, 2.405], [1, 3.832], [2, 5.136], [0, 5.52], [3, 6.38], [1, 7.016], [4, 7.588], [2, 8.417], [0, 8.654], [5, 8.771], [3, 9.761],
  [6, 9.936], [1, 10.173], [4, 11.065], [7, 11.086], [2, 11.62], [0, 11.792], [8, 12.225], [5, 12.339], [3, 13.015], [1, 13.324], [9, 13.354],
  [6, 13.589], [4, 14.373], [10, 14.476], [2, 14.796], [7, 14.821], [0, 14.931], [11, 15.59], [5, 15.7], [8, 16.038], [3, 16.223], [1, 16.471], [12, 16.698],
].map(([m, z]) => ({ m, z, r: z / 2.405, even: 1 / Math.abs(bessel(m + 1, z)) }));
/** The shortest anything on a skin rings, seconds. */
const LEAST = 0.02;

/**
 * One stroke on a head, as one good microphone hears it.
 * `hz` the lowest mode, `ring` its seconds to -60 dB and `damp` how much
 * sooner the higher go (as a power of pitch); `air` how much the air a head
 * carries lowers its low modes; `at` where it is struck (0 middle, 1 rim);
 * `touch` seconds the stick stays at a middling force, and `slow` how much
 * longer a soft one does; `tilt` how much more of the high modes is heard, dB
 * an octave; `bend` how much sharper a full stroke starts and `settle` how
 * soon that is over; `split` how far apart a pair of modes lies.
 * `stick` is the stroke's own noise and `chest` that of shell and air: `[gain,
 * low, high, seconds]`. `more` is how much is heard of the modes past counting.
 */
function head(rate, d, vel, seed) {
  const { hz, ring, damp, air, at, touch, slow, tilt, bend, settle = 0.04, split, more = 0.6 } = d;
  const n = Math.round((d.lasts ?? Math.min(6, ring * 1.4 + 0.1)) * rate), die = dice(seed), modes = [];
  const hit = clamp(at + 0.07 * near(die), 0.02, 0.94), pitch = hz * (1 + 0.0035 * near(die)), load = 1 - air;
  // (A soft stroke stays longer: so a mallet does on a membrane reckoned in full, Bilbao, Torin and Chatziioannou 2012. How much longer is fitted.)
  const long = touch * (slow ? Math.max(0.08, vel) ** -slow : 1.45 - 0.75 * vel) * (1 + 0.08 * near(die));
  SKIN.forEach(({ m, z, r, even }, k) => {
    const f = (pitch * r * (1 - air * Math.exp((1 - r) / 0.9))) / load, shape = bessel(m, z * hit) * even;
    const a = 0.12 * shape * pushed(f, long) * r ** (tilt / 6.02) * (1 + 0.12 * near(die));
    const t = Math.max(LEAST, ring * r ** -damp * (m === 0 && k ? 0.7 : 1));
    const lean = split * (0.5 + ((k * 0.618) % 1)), turn = 0.02 * near(die);
    // (No head is even all round: each mode with a line across is two, a little apart, and they beat.)
    if (m && r < 3.6) modes.push(mode(f * (1 - lean), a * 0.62, 0, t, turn), mode(f * (1 + lean), a * 0.38 * (0.6 + 0.8 * die()), 0, t * 0.93, turn));
    else modes.push(mode(f, a, 0, t, turn));
  });
  // Over those the skin has hundreds, too near each other to be told apart: some stand for all, to where a stick can reach.
  for (let r = 7.9; pitch * r < 9000; r *= 1.02 + 0.045 * die()) {
    const f = (pitch * r) / load;
    modes.push(mode(f, 0.12 * more * (die() < 0.5 ? -1 : 1) * (0.5 + die()) * pushed(f, long) * (r / 7.9) ** 0.5 * r ** (tilt / 6.02), 0, Math.max(LEAST, ring * r ** -damp * (0.7 + 0.6 * die())), 0.05 * die()));
  }
  const x = new Float32Array(n);
  ringing(x, x, rate, modes);
  const y = slackened(x, rate, bend * vel * vel * (0.85 + 0.3 * die()), settle);
  // (Added in two halves, and to stay so: wires bounce on this, and the last bit of it decides which way each of them goes.)
  [d.stick, d.chest].forEach(([gain, low, high, t60], k) => burst([y, y], rate, seed * 7 + k * 31, {
    low, high: high * (0.6 + 0.5 * vel), t60: t60 * (0.92 + 0.16 * die()), rise: k ? 0.003 : 0.0005, gain: 0.5 * gain * (1 + 0.1 * near(die)),
  }));
  return y;
}

/** The short modes under the stick or beater. Centres from Mynett's kick EQ;
 * `point` says how much of the first 5 ms they add, in amplitude. */
function impact(x, rate, point, vel, seed) {
  const die = dice(seed + 171), modes = [], tip = new Float32Array(Math.min(x.length, Math.round(rate * 0.02)));
  for (const side of [-1, 1]) {
    const spread = side * (0.03 + 0.02 * die());
    modes.push(mode(3620 * (1 + spread), 1, 0, 0.013, die()), mode(7220 * (1 + spread), 0.6 * vel, 0, 0.008, die()));
  }
  ringing(tip, tip, rate, modes);
  let body = 0, click = 0;
  for (let i = 0; i < tip.length; i++) {
    tip[i] *= Math.min(1, i / (rate * 0.00025));
    if (i < rate * 0.005) { body += x[i] ** 2; click += tip[i] ** 2; }
  }
  const gain = point * vel ** 1.5 * Math.sqrt(body / (click || 1));
  for (let i = 0; i < tip.length; i++) x[i] += gain * tip[i];
}

/** The shell carries the blow to the rim of the lower skin. Its first mode
 * with a diameter moves the two sides against one another (Reid). */
function across(x, rate, { hz, chest }) {
  const shell = new Svf(rate, Math.sqrt(chest[1] * chest[2]), 3), skin = new Svf(rate, hz * SKIN[1].r, 2);
  const late = Math.round(rate * 0.001), out = new Float32Array(x.length);
  const echo = new Float32Array(late);
  for (let i = 0; i < x.length; i++) {
    skin.run(x[i]); shell.run(x[i]);
    out[i] = 0.35 * skin.band / 2;
    x[i] += echo[i % late]; echo[i % late] = 0.12 * shell.band / 3;
  }
  return out;
}

/**
 * A snare's wires on its lower head, driven in common by `x` and oppositely by `tilt`.
 * Each of these points of a wire is held to the head by its own tension; the
 * head throws it, it flies and it lands, and each landing is a tick. Nothing
 * else makes the sound: why it comes late, why it follows the drum's own swing,
 * why a soft stroke has more of it for its drum and why it stops before the
 * drum does (Bilbao 2012; Torin 2016, whose wires first land 7 ms after the stroke).
 */
function wires(x, tilt, rate, { loud, slack, spring, keeps, even, low, high, lift, body, tune }, vel, seed) {
  const n = Math.min(x.length, Math.round(0.9 * rate)), die = dice(seed + 500), dt = 1 / rate, [out, h] = pair(n);
  // The lower head: the air in the drum hands it the slow part of the upper one's motion, a little late.
  const slowly = new Biquad(rate, "low", tune, 0.7), late = Math.round(lift * rate);
  for (let i = late; i < n; i++) h[i] = slowly.run(x[i - late]) * vel;
  let quiet = n;
  while (quiet > late && Math.abs(h[quiet - 1]) < 1e-5 && (!tilt || Math.abs(tilt[quiet - 1 - late]) < 1e-5)) quiet--;
  const k = (2 * Math.PI * spring) ** 2, w0 = 2 * Math.PI * 200;
  for (let j = 0; j < 22; j++) {
    // (No two points are held alike.)
    const hold = slack * (0.25 + 1.9 * die()) * w0 * w0 * 0.02, kk = k * (0.6 + 0.8 * die()), back = keeps * (0.5 + die());
    let [z, v, was, sign] = [0, 0, 0, (die() < 0.5 ? -1 : 1) * (0.6 + 0.8 * die())];
    const place = vel * (2 * j / 21 - 1);
    for (let i = late; i < quiet; i++) {
      const now = tilt ? h[i] + place * tilt[i - late] : h[i], up = (now - was) * rate;
      v -= (hold + kk * (z > 0 ? z : 0)) * dt;
      z += v * dt;
      if (z <= now) {
        const hit = up - v;
        if (hit > 0) { if (hit > 0.5) { sign = -sign; out[i] += sign * hit ** even * loud * 0.0009; } v = up + back * hit; }
        z = now;
      }
      was = now;
    }
  }
  // Each tick is heard through the coil's own band.
  return heard(out, rate, [["high", low, 0.6], ["low", high, 0.65], ["peak", 4600, 0.7, body]]);
}

/** A drum with a skin, and with wires if it has them. */
export function skin(rate, d, vel, seed) {
  const x = head(rate, d, vel, seed);
  const tilt = d.shell ? across(x, rate, d) : null;
  if (d.wires) wires(x, tilt, rate, d.wires, vel, seed).forEach((v, i) => { x[i] += v; });
  recorded(x, rate, d);
  if (d.point) impact(x, rate, d.point, vel, seed);
  return d.position ? overheads(x, rate, d) : sides(x, rate, d.wide ?? 0.12, seed);
}

// A kettle holds air under its skin, and that and the air above draw the modes
// that swing from side to side into a chord: 1, 1.5, 2 (measured by Christian
// and others in 1984, as Woodhouse gives it), and in the recordings here 1.49,
// 1.95, 2.40, 2.87. Those with a ring standing still push air the same way all
// over and are gone at once: only a thump.
const KETTLE = [[1, 1, 1], [1.497, 0.62, 1.55], [1.965, 0.5, 1.9], [2.43, 0.3, 1.8], [2.88, 0.2, 1.6], [3.36, 0.14, 1.3], [3.84, 0.1, 1.1]];
const THUMP = [[0.86, 0.75, 0.2], [1.74, 0.42, 0.16], [2.62, 0.3, 0.13], [3.55, 0.2, 0.1], [4.6, 0.2, 0.09], [5.7, 0.16, 0.08], [7.1, 0.13, 0.07]];
/** A kettle drum on the note `midi`, struck a quarter of the way in from the rim. */
export function kettle(rate, d, vel, seed, midi) {
  const { ring, touch, slow, thump, tilt, thud: [gain, low, over, t60], bend, high, sheen } = d, hz = pitchOf(midi);
  const die = dice(seed), modes = [], long = touch * Math.max(0.06, vel) ** -slow * (180 / hz) ** 0.3 * (1 + 0.08 * near(die));
  const own = ring * (140 / hz) ** 0.7, at = 0.94 + 0.12 * die();
  const add = (r, a, t) => {
    const f = hz * r, loud = 0.4 * a * pushed(f, long) * r ** (tilt / 6.02) * (1 + 0.14 * near(die)), lean = 0.0012 + 0.0016 * die();
    // (Where it is struck neither of a pair is quite missed: it hardly beats.)
    modes.push(mode(f * (1 - lean), loud * 0.8, 0, t, 0.02 * near(die)), mode(f * (1 + lean), loud * 0.2 * at, 0, t * 0.9, 0.02 * near(die)));
  };
  for (const [r, a, t] of KETTLE) add(r, a, own * t);
  for (const [r, a, t] of THUMP) add(r, a * thump, t * (150 / hz) ** 0.5);
  for (let r = 4.3; hz * r < 7000; r *= 1.035 + 0.05 * die()) add(r, sheen * (4 / r) ** high, Math.max(0.05, own * 0.8 * (4 / r) ** 1.1));
  const x = new Float32Array(Math.round(Math.min(7, own * 1.9) * rate));
  ringing(x, x, rate, modes);
  const y = slackened(x, rate, bend * vel * vel, 0.12);
  burst([y], rate, seed, { low, high: over * (0.5 + 0.6 * vel), t60, gain: gain * vel ** 0.6 });
  return sides(recorded(y, rate, d), rate, 0.1, seed);
}

/** A crowd's hands: each a hollow between two palms that rings once (from 700 to 2200 Hz here, by how they are held: a guess, then fitted). */
export function clapping(rate, { many, spread, dull, t60 }, vel, seed) {
  const die = dice(seed), both = pair(Math.round(0.45 * rate));
  for (let k = 0; k < many; k++) {
    const pan = 0.7 * (2 * die() - 1), at = 0.002 + spread * die() * (0.6 + 0.8 * die()), hz = 700 * 3.1 ** die(), gain = (1 + 1.6 * die()) / Math.sqrt(many);
    burst(both, rate, seed * 31 + k, { low: hz * 0.75, high: hz * 1.5, t60: t60 * (0.7 + 0.6 * die()), gain, at, pan });
    burst(both, rate, seed * 37 + k, { low: 1800, high: 9000 * dull, t60: 0.011, gain: gain * (0.35 + 0.5 * vel), at, pan });
  }
  return both;
}

/** Seeds in a box, thrown at its wall: they come over a tenth of a second and each is a tick. */
export function shaken(rate, { long, hz, width, tick, crisp }, vel, seed) {
  const die = dice(seed), both = pair(Math.round((long * 3.2 + 0.15) * rate)), many = Math.round((260 * long) / 0.075);
  for (let k = 0; k < many; k++) {
    const i = Math.round(long * (0.95 + 0.42 * near(die) + (k % 9 === 0 ? 1.2 * die() : 0)) * rate);
    if (i <= 0 || i >= both[0].length) continue;
    const h = (die() - 0.5) * (0.3 + die());
    for (const x of both) x[i] += h * (0.4 + 1.2 * die());
  }
  const fall = falls(tick, rate), noise = dice(seed + 5);
  for (const x of both) {
    let e = 0;
    for (let i = 0; i < x.length; i++) { e = e * fall + Math.abs(x[i]); x[i] = x[i] * crisp + e * (noise() - 0.5); }
    heard(x, rate, [["high", hz * (0.85 + 0.2 * vel), 0.8], ["low", hz * width * (0.7 + 0.4 * vel), 0.7]]);
  }
  return both;
}
