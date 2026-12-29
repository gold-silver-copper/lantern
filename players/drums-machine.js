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
const pole = (hz, rate) => 1 - Math.exp((-2 * Math.PI * Math.min(hz, rate * 0.45)) / rate);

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
  const knob = 10000 * (1 - tone), top = pole(1e7 / (2 * Math.PI * (220 + (10000 * knob) / (10000 + knob))), rate), out = pole(3.4, rate);
  const [byShelf, byKick, byLeak] = [1 - keep(67.3e-6, rate), 1 - keep(0.033, rate), keep(0.07, rate)];
  let [shelf, kick, x, y, middle, sighs, lp, dc] = [0, 0, 0, 0, 0, sigh, 0, 0];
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
    if (!on) { const u = 14.315 * (-0.556 - half); sighs *= byLeak; leak = (sighs * 859.9 * (u > 30 ? u : Math.log1p(Math.exp(u)))) / 14.315; }
    const ground = on ? SLACK + attack * (TIGHT - SLACK) : SLACK;
    const a = fed - BRIDGE, b = ground + fed - BRIDGE, drives = (ground + fed) * into - BRIDGE * again - leak;
    const rx = x + m * (a * x + b * y) + step * drives, ry = y - m * BRIDGE * (x + y);
    const c = 1 - m * a, d = 1 + m * BRIDGE, whole = c * d + m * m * BRIDGE * b;
    x = (rx * d + m * b * ry) / whole; y = (c * ry - m * BRIDGE * rx) / whole;
    lp += top * (pulse * click + x + y - lp); dc += out * (lp - dc);
    return soft((lp - dc) * gain * push) / soft(push);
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
const filter = (rate, f, q) => { const s = new Svf(rate); s.set(f, q); return s; };

/** Its hats: the squares through a band that rings, an amplifier that swings one way, and what is above. No noise. */
export function hat808(rate, { decay, tone = 7100 }, vel, seed) {
  const metal = squares(rate, seed, SQUARES, 1), [band, high] = [filter(rate, tone, 4.5), filter(rate, tone, 0.6)];
  const f = falls(decay, rate);
  let e = 1.3;
  return made(rate, decay * 1.15, () => { band.run(metal()); high.run(swing(band.band / 4.5, (e *= f))); return high.high * 1.8; });
}
/** Its cymbal: the same squares, a low band that rings on and a high one that does not. */
export function cymbal808(rate, { decay, tone }, vel, seed) {
  const metal = squares(rate, seed, SQUARES, 1), [low, up, high] = [filter(rate, 3440, 3), filter(rate, 7100, 3.5), filter(rate, 2600, 0.6)];
  const [f, g] = [falls(decay, rate), falls(decay * 0.4, rate)];
  let [a, b] = [1.3 * (1 - 0.5 * tone), 1.3 * (0.5 + 0.5 * tone)];
  return made(rate, decay * 1.1, () => { const m = metal(); low.run(m); up.run(m); high.run(swing(low.band / 3, (a *= f)) + swing(up.band / 3.5, (b *= g))); return high.high; });
}
/** Its cowbell: two of the squares, a knock and a ring. */
export function cow808(rate, { decay = 0.45, tune = 1 }, vel, seed) {
  const metal = squares(rate, seed, SQUARES.slice(4), tune), band = filter(rate, 2640 * tune ** 0.5, 1.6), [f, g] = [falls(0.03, rate), falls(decay, rate)];
  let [a, b] = [0.65, 0.35];
  return made(rate, decay, () => { band.run(metal()); return (band.band / 1.6) * ((a *= f) + (b *= g)) * 1.4; });
}
/** Its snare: two Ts (180 and 330 Hz) and a snappy that is noise cut one way. */
export function snare808(rate, { hz, tone = 0.5, decay, snappy }, vel, seed) {
  const noise = new Noise(seed + 40), ring = (f, s) => Math.max(0.5, (Math.PI * f * s) / 6.9);
  const [low, high, hiss] = [filter(rate, hz, ring(hz, decay)), filter(rate, hz * 1.833, ring(hz * 1.833, decay * 0.3)), filter(rate, hz * 10, 1.1)];
  const air = pole(9000, rate), long = 6.9 * decay * (0.16 + 0.08 * snappy), f = falls(long, rate);
  let [e, lp] = [1, 0];
  return made(rate, Math.max(decay, long) * 1.1, (t) => {
    const pulse = t < 0.001 ? 1 : t < 0.0011 ? -0.5 : 0;
    low.run(pulse); high.run(pulse);
    const shell = low.band * (1.1 - 0.7 * tone) * 0.9 + high.band * (0.35 + 0.7 * tone) * 0.9;
    hiss.run(Math.max(0, noise.next())); lp += air * (hiss.high - lp);
    return soft(shell * (0.8 + 0.5 * vel) * 1.6) * (1 - 0.45 * snappy) + 1.5 * snappy * (e *= f) * lp;
  });
}
/** Hands: bursts of noise a hundredth of a second apart through one band, and one that rings on. */
export function claps808(rate, { tone = 1200, decay, gap = 0.0105, bursts = 4, q = 2, drive = 1.6 }, vel, seed) {
  const noise = new Noise(seed + 80), band = filter(rate, tone, q), top = filter(rate, tone * 3.2, 0.7), die = dice(seed);
  const at = Array.from({ length: bursts }, (_, i) => i * gap * (1 + 0.06 * (die() - 0.5)));
  return made(rate, decay * 1.1 + bursts * gap, (t) => {
    let e = 0;
    for (let i = 0; i < bursts; i++) if (t >= at[i]) e = i === bursts - 1 ? Math.max(e, 10 ** ((-3 * (t - at[i])) / decay) * 0.8) : 10 ** ((-3 * (t - at[i])) / (2.5 * gap));
    const n = noise.next(); band.run(n); top.run(n);
    return soft((band.band / q * 1.9 + top.high * 0.12) * e * drive);
  });
}

/** The 909's drum: a triangle rounded to nearly a sine, begun high and swept onto its note. */
function swept(rate, hz, depth, sweep, decay) {
  const [f, g] = [falls(sweep, rate), falls(decay, rate)];
  let [p, s, e] = [0, 1, 1];
  return () => {
    p = (p + (hz * (1 + depth * (s *= f))) / rate) % 1;
    const tri = p < 0.25 ? 4 * p : p < 0.75 ? 2 - 4 * p : 4 * p - 4;
    return (soft(1.5 * tri) / soft(1.5)) * (e *= g);
  };
}
/** Its bass drum and toms. */
export function kick909(rate, { hz, decay, punch, click, drive = 0.3 }, vel, seed) {
  const body = swept(rate, hz, 6 * punch * (0.5 + 0.5 * vel), 0.09, decay), noise = new Noise(seed), a = pole(6000, rate), f = falls(0.012, rate), push = 1 + 2 * drive;
  let [e, lp] = [click, 0];
  return made(rate, decay * 1.2, () => { lp += a * (noise.next() - lp); return soft(body() * push) / soft(push) + lp * (e *= f); });
}
/** Its snare. */
export function snare909(rate, { hz, tone, snappy }, vel, seed) {
  const [low, high] = [swept(rate, hz, 0.6, 0.03, 0.16), swept(rate, hz * 1.62, 0.6, 0.03, 0.09)], noise = new Noise(seed + 9), a = pole(7000, rate), bright = filter(rate, 2800, 0.8);
  const long = 0.14 + 0.12 * tone, [f, g] = [falls(0.7 * long, rate), falls(long, rate)];
  let [lp, d, e] = [0, 1, 1];
  return made(rate, long * 1.15, () => {
    const n = noise.next(); lp += a * (n - lp); bright.run(n);
    return soft(1.4 * ((0.6 * low() + 0.4 * high()) * (1 - 0.4 * snappy) + (0.35 * lp * (d *= f) + 0.9 * bright.high * (e *= g)) * snappy));
  });
}
/** Its metal: three squares, each times a saw far above it: a field of partials with no pitch. (The machine plays six bits of a real one.) */
export function metal909(rate, { decay, cut = 6000, ring = 9500, tune = 1 }, vel, seed) {
  const die = dice(seed), at = [[200, 7530], [510, 8075], [730, 10500]].map(([a, b]) => [die(), die(), (a * tune) / rate, (b * tune) / rate]);
  const [high, bell] = [filter(rate, cut * (1 + 0.5 * vel), 1.2), filter(rate, ring, 5)], [f, g] = [falls(0.6 * decay, rate), falls(decay, rate)];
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
