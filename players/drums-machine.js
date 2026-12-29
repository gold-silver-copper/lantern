// The two drum machines, each voice the circuit that made it: Roland's TR-808
// (filters on the edge of ringing, kicked by a pulse; six squares for metal)
// and TR-909 (oscillators swept down onto their note). All are the owner's own
// models in Rust, written again; those name as their sources Werner, Abel and
// Smith (DAFx-14) for the bass drum and Emilie Gillet's Plaits (MIT) for the
// snare and the metal.
//
// Each takes the rate, its knobs, how hard (0 to 1) and a seed, and gives one
// channel; `boxed` makes a drum of one or more.

import { Noise, Svf, blep, clamp, keep, soft } from "./dsp.js";
import { dice, falls, heard, sides } from "./drums-ring.js";

const made = (rate, seconds, f) => {
  const out = new Float32Array(Math.round(seconds * rate)), dt = 1 / rate;
  for (let i = 0; i < out.length; i++) out[i] = f(i * dt);
  return out;
};
/** A capacitor let go: from `level`, 60 dB less each `s` seconds. */
const fading = (rate, s, level = 1) => { const fall = falls(s, rate); return () => (level *= fall); };
/** A resistor into a capacitor: what lies over `hz` is lost. */
const smooth = (rate, hz) => { const a = 1 - Math.exp((-2 * Math.PI * Math.min(hz, rate * 0.45)) / rate); let y = 0; return (x) => (y += a * (x - y)); };
/** A filter that rings. */
const tuned = (rate, f, q) => { const s = new Svf(rate); s.set(f, q); return s; };

// The bridged T: C41 = C42 = 15 nF, R167 1M, R165 47k, R166 6.8k, R170 470k,
// R161 1M; each conductance over that capacitance, with the attack's transistor
// off and on. It rings at 49.4 Hz.
const [SLACK, TIGHT, BRIDGE, HOME] = [1447.7, 10012, 66.6667, 49.443];

/**
 * The 808's bass drum, tom and conga: a T that rings, a millisecond's pulse
 * into it, a transistor that shorts one of its resistors for 6 ms (2.6 times as
 * high), a capacitor that kicks it again as that lets go, and the leak through
 * the transistor's junction that holds the pitch up a while: its sigh. (No two
 * takes are quite on one pitch where `stray`, in Hz, says so.)
 */
export function bridged(rate, { hz = HOME, decay = 0.6, tone = 0.5, attack = 1, sigh = 1, drive = 0.2, click = 1, stray = 0 }, vel, seed) {
  const speed = (hz + stray * (seed % 3)) / HOME, fed = Math.max(0, 2 * (BRIDGE - 6.908 / decay / speed));
  const height = 4 + 10 * vel, gain = 1 / (0.92 * height);
  const knob = 10000 * (1 - tone), top = smooth(rate, 1e7 / (2 * Math.PI * (220 + (10000 * knob) / (10000 + knob)))), under = smooth(rate, 3.4), leaks = fading(rate, 0.07 * 6.908, sigh);
  const byShelf = 1 - keep(67.3e-6, rate), byKick = 1 - keep(0.033, rate);
  let [shelf, kick, x, y, middle] = [0, 0, 0, 0, 0];
  const push = 1 + 3 * drive, step = speed / rate, m = 0.5 * step;
  return made(rate, decay * 1.25 + 0.03, (t) => {
    const trigger = t < 0.001 ? height : 0, on = t < 0.006 / speed;
    shelf += byShelf * (trigger * 0.95511 - shelf); shelf = Math.min(shelf, trigger + 0.71);
    const pulse = trigger - shelf, supply = on ? 15 : 0;
    kick = Math.max(kick, supply - 0.71);
    const again = supply - kick;
    kick += byKick * again;
    const into = pulse / speed, mid = into + y, half = 1.5 * mid - 0.5 * middle;
    middle = mid;
    let leak = 0;
    if (!on) { const u = 14.315 * (-0.556 - half); leak = (leaks() * 859.9 * (u > 30 ? u : Math.log1p(Math.exp(u)))) / 14.315; }
    const ground = on ? SLACK + attack * (TIGHT - SLACK) : SLACK;
    const a = fed - BRIDGE, b = ground + fed - BRIDGE, drives = (ground + fed) * into - BRIDGE * again - leak;
    const rx = x + m * (a * x + b * y) + step * drives, ry = y - m * BRIDGE * (x + y);
    const c = 1 - m * a, d = 1 + m * BRIDGE, whole = c * d + m * m * BRIDGE * b;
    x = (rx * d + m * b * ry) / whole; y = (c * ry - m * BRIDGE * rx) / whole;
    const v = top(pulse * click + x + y);
    return soft((v - under(v)) * gain * push) / soft(push);
  });
}

const swing = (x, gain) => { x *= x > 0 ? 4 : 0.1; return (x / (1 + Math.abs(x)) + 0.1) * gain; };
const SQUARES = [205.3, 304.4, 369.6, 522.7, 540, 800];
/** Six Schmitt triggers that share no pitch and never stop: no two strokes catch them alike. */
function squares(rate, seed, pitches, tune) {
  const die = dice(seed), at = pitches.map(() => die());
  return () => {
    let s = 0;
    for (let i = 0; i < pitches.length; i++) {
      const step = (pitches[i] * tune) / rate, p = (at[i] = (at[i] + step) % 1);
      s += (p < 0.5 ? 1 : -1) + blep(p, step) - blep((p + 0.5) % 1, step);
    }
    return s / pitches.length;
  };
}

/** Its hats: the squares through a band that rings, an amplifier that swings one way, and what is above. No noise. */
export function hat808(rate, { decay, tone = 7100 }, vel, seed) {
  const metal = squares(rate, seed, SQUARES, 1), band = tuned(rate, tone, 4.5), high = tuned(rate, tone, 0.6), e = fading(rate, decay, 1.3);
  return made(rate, decay * 1.15, () => { band.run(metal()); high.run(swing(band.band / 4.5, e())); return high.high * 1.8; });
}
/** Its cymbal: the same squares, a low band that rings on and a high one that does not. */
export function cymbal808(rate, { decay, tone }, vel, seed) {
  const metal = squares(rate, seed, SQUARES, 1), low = tuned(rate, 3440, 3), up = tuned(rate, 7100, 3.5), high = tuned(rate, 2600, 0.6);
  const long = fading(rate, decay, 1.3 * (1 - 0.5 * tone)), short = fading(rate, decay * 0.4, 1.3 * (0.5 + 0.5 * tone));
  return made(rate, decay * 1.1, () => { const m = metal(); low.run(m); up.run(m); high.run(swing(low.band / 3, long()) + swing(up.band / 3.5, short())); return high.high; });
}
/** Its cowbell: two of the squares, a knock and a ring. */
export function cow808(rate, { decay = 0.45, tune = 1 }, vel, seed) {
  const metal = squares(rate, seed, SQUARES.slice(4), tune), band = tuned(rate, 2640 * tune ** 0.5, 1.6), knock = fading(rate, 0.03, 0.65), ring = fading(rate, decay, 0.35);
  return made(rate, decay, () => { band.run(metal()); return (band.band / 1.6) * (knock() + ring()) * 1.4; });
}
/** Its snare: two Ts (180 and 330 Hz) and a snappy that is noise cut one way. */
export function snare808(rate, { hz, tone = 0.5, decay, snappy }, vel, seed) {
  const noise = new Noise(seed + 40), shell = (f, s) => tuned(rate, f, Math.max(0.5, (Math.PI * f * s) / 6.9)), low = shell(hz, decay), high = shell(hz * 1.833, decay * 0.3);
  const hiss = tuned(rate, hz * 10, 1.1), air = smooth(rate, 9000), long = 6.9 * decay * (0.16 + 0.08 * snappy), e = fading(rate, long);
  return made(rate, Math.max(decay, long) * 1.1, (t) => {
    const pulse = t < 0.001 ? 1 : t < 0.0011 ? -0.5 : 0;
    low.run(pulse); high.run(pulse); hiss.run(Math.max(0, noise.next()));
    const shells = low.band * (1.1 - 0.7 * tone) * 0.9 + high.band * (0.35 + 0.7 * tone) * 0.9;
    return soft(shells * (0.8 + 0.5 * vel) * 1.6) * (1 - 0.45 * snappy) + 1.5 * snappy * e() * air(hiss.high);
  });
}
/** Hands: bursts of noise a hundredth of a second apart through one band, and one that rings on. */
export function claps808(rate, { tone = 1200, decay, gap = 0.0105, bursts = 4, q = 2, drive = 1.6 }, vel, seed) {
  const noise = new Noise(seed + 80), band = tuned(rate, tone, q), top = tuned(rate, tone * 3.2, 0.7), die = dice(seed);
  // (How loud since each clap: the last rings on, and is never under what is left of those before.)
  const at = Array.from({ length: bursts }, (_, i) => i * gap * (1 + 0.06 * (die() - 0.5))), since = (t, long) => 10 ** ((-3 * t) / long);
  return made(rate, decay * 1.1 + bursts * gap, (t) => {
    let e = 0;
    at.forEach((from, i) => { if (t >= from) e = i < bursts - 1 ? since(t - from, 2.5 * gap) : Math.max(e, 0.8 * since(t - from, decay)); });
    const n = noise.next(); band.run(n); top.run(n);
    return soft((band.band / q * 1.9 + top.high * 0.12) * e * drive);
  });
}

/** The 909's drum: a triangle rounded to nearly a sine, begun high and swept onto its note. */
function swept(rate, hz, depth, sweep, decay) {
  const over = fading(rate, sweep), e = fading(rate, decay);
  let p = 0;
  return () => {
    p = (p + (hz * (1 + depth * over())) / rate) % 1;
    const tri = p < 0.25 ? 4 * p : p < 0.75 ? 2 - 4 * p : 4 * p - 4;
    return (soft(1.5 * tri) / soft(1.5)) * e();
  };
}
/** Its bass drum and toms. */
export function kick909(rate, { hz, decay, punch, click, drive = 0.3 }, vel, seed) {
  const body = swept(rate, hz, 6 * punch * (0.5 + 0.5 * vel), 0.09, decay), noise = new Noise(seed), knock = smooth(rate, 6000), e = fading(rate, 0.012, click), push = 1 + 2 * drive;
  return made(rate, decay * 1.2, () => soft(body() * push) / soft(push) + knock(noise.next()) * e());
}
/** Its snare. */
export function snare909(rate, { hz, tone, snappy }, vel, seed) {
  const long = 0.14 + 0.12 * tone, low = swept(rate, hz, 0.6, 0.03, 0.16), high = swept(rate, hz * 1.62, 0.6, 0.03, 0.09);
  const noise = new Noise(seed + 9), dull = smooth(rate, 7000), bright = tuned(rate, 2800, 0.8), short = fading(rate, 0.7 * long), e = fading(rate, long);
  return made(rate, long * 1.15, () => {
    const n = noise.next();
    bright.run(n);
    return soft(1.4 * ((0.6 * low() + 0.4 * high()) * (1 - 0.4 * snappy) + (0.35 * dull(n) * short() + 0.9 * bright.high * e()) * snappy));
  });
}
/** Its metal: three squares, each times a saw far above it: a field of partials with no pitch. (The machine plays six bits of a real one.) */
export function metal909(rate, { decay, cut = 6000, ring = 9500, tune = 1 }, vel, seed) {
  const die = dice(seed), at = [[200, 7530], [510, 8075], [730, 10500]].map(([a, b]) => [die(), die(), (a * tune) / rate, (b * tune) / rate]);
  const [high, bell] = [tuned(rate, cut * (1 + 0.5 * vel), 1.2), tuned(rate, ring, 5)], [f, g] = [falls(0.6 * decay, rate), falls(decay, rate)];
  let e = 1;
  return made(rate, decay * 1.1, () => {
    let m = 0;
    for (const s of at) {
      s[0] = (s[0] + s[2]) % 1; s[1] = (s[1] + s[3]) % 1;
      m += ((s[0] < 0.5 ? 1 : -1) + blep(s[0], s[2]) - blep((s[0] + 0.5) % 1, s[2])) * (2 * s[1] - 1 - blep(s[1], s[3]));
    }
    high.run(m / 3); bell.run(high.high);
    e *= e > 0.5 ? f : g;
    return clamp((high.high + 0.05 * vel * bell.band) * e * 0.9, -1, 1);
  });
}

/** That bass drum through too much of everything, twice: a desk's input, a filter that leaves its middle, and in again. The tail is a square that growls, and it still falls. */
export function gabber909(rate, d, vel, seed) {
  const x = kick909(rate, d, vel, seed), fade = falls(0.62, rate);
  let [low, e] = [0, 1];
  heard(x, rate, [["peak", 210, 1, 7], ["shelf", 3500, 0.7, -5]]);
  for (let i = 0; i < x.length; i++) {
    const u = soft(x[i] * (3 + 5 * vel));
    low += (u - low) * 0.008; e *= i > 0.2 * rate ? fade : 1;
    x[i] = soft((u - 0.35 * low) * 2.6 + 0.12) * e;
  }
  return heard(x, rate, [["high", 34, 0.8], ["peak", 1700, 0.8, 3], ["low", 9500, 0.7]]);
}

/** Circuits as one drum: `parts` are `[loud, which, its knobs]`, together, `pressed` into an edge (how hard, and how loud after), `wide` between the sides. */
export function boxed(rate, { parts, pressed, wide }, vel, seed) {
  const made = parts.map(([loud, circuit, knobs]) => [loud, circuit(rate, knobs, vel, seed)]);
  const sum = new Float64Array(Math.max(...made.map(([, x]) => x.length))), out = new Float32Array(sum.length);
  for (const [loud, x] of made) for (let i = 0; i < x.length; i++) sum[i] += loud * x[i];
  for (let i = 0; i < out.length; i++) out[i] = pressed ? soft(sum[i] * pressed[0]) * pressed[1] : sum[i];
  return sides(out, rate, wide, seed);
}
