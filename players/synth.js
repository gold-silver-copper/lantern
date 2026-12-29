// Synthesisers that never pretended to be anything else: an acid bass, seven
// saws, pads that breathe, rave stabs, sirens and a drone.

import { Noise, Poly, Svf, blep, clamp, hz, keep, player, sine, soft } from "./dsp.js";

/** Four poles in a ladder that feed back through a soft clip: at full resonance it sings by itself. */
export class Ladder {
  constructor(rate) { this.rate = rate; this.a = this.b = this.c = this.d = 0; this.set(1000, 0); }
  set(f, res) { this.g = 1 - Math.exp((-2 * Math.PI * clamp(f, 10, this.rate * 0.42)) / this.rate); this.res = res; this.up = 1 + res * 0.5; }
  run(x) {
    const { g } = this;
    // (The last pole as it will be, not as it was: or the top of its range goes out of tune.)
    const y = soft((x - this.res * (this.d + g * (this.c - this.d) * 0.6)) * this.up * 0.8) * 1.25;
    this.a += g * (y - this.a); this.b += g * (this.a - this.b); this.c += g * (this.b - this.c); this.d += g * (this.c - this.d);
    return this.d;
  }
}

/** Two sides late by a little that never stays the same, three times over: an ensemble. */
export class Ensemble {
  constructor(rate, deep = 1) {
    this.line = new Float32Array(4096); this.at = 0; this.t = 0; this.rate = rate; this.deep = deep;
    this.late = new Float64Array(3).fill(520); this.step = new Float64Array(3);
  }
  /** One sound in, added to both sides. */
  run(x, L, R, i, much = 1) {
    const { line, at, late, step } = this;
    line[at] = x;
    // (Where each will be 16 samples on; between, a straight line.)
    if (!(this.t & 15)) {
      const s = (this.t + 16) / this.rate;
      for (let k = 0; k < 3; k++) step[k] = (520 + this.deep * (150 * sine(s * 0.61 + k / 3) + 22 * sine(s * 5.7 + k / 3)) - late[k]) / 16;
    }
    this.t++;
    let l = 0, r = 0;
    for (let k = 0; k < 3; k++) {
      const m = (late[k] += step[k]), w = m | 0;
      const a = line[(at - w + 4096) & 4095], b = line[(at - w + 4095) & 4095], y = a + (b - a) * (m - w);
      if (k === 0) l += y; else if (k === 1) r += y; else { l += y * 0.5; r += y * 0.5; }
    }
    this.at = (at + 1) & 4095;
    L[i] += (x * 0.45 + l * 0.7) * much; R[i] += (x * 0.45 + r * 0.7) * much;
  }
}

/**
 * The silver box: one saw or square, a ladder that an envelope opens, notes that
 * slide (`~`) and notes that are leant on (`!`), which open it further each time
 * they come close together.
 */
export const acid = ({ wave = "saw", open = 320, res = 0.82, env = 0.7, decay = 0.28, drive = 2.6, ...strip } = {}) => player(({ rate }) => {
  const ladder = new Ladder(rate), floor = new Svf(rate);
  floor.set(38, 0.7);
  let [p, f, to, left, amp, e, accent, tied, vel, t, fall] = [0, 50, 50, 0, 0, 0, 0, false, 0, 0, 0];
  const slide = keep(0.045, rate);
  const seen = { pitch: 0, on: 0, mouth: 0 };
  return {
    seen,
    note(x) {
      to = hz(x.midi);
      if (!tied || left <= 0) { f = to; e = 1; accent = x.hard ? Math.min(1.6, accent + 1) : accent * 0.4; fall = keep(x.hard ? decay * 0.55 : decay, rate); }
      [left, vel, tied, t] = [x.n, x.vel, !!x.slide, 0];
      seen.pitch = x.midi; seen.on = 1;
    },
    run(L, R, from, end) {
      if (left <= 0 && amp < 1e-5) { seen.on = 0; seen.mouth = 0; return; }
      for (let i = from; i < end; i++, t++) {
        f = to + (f - to) * slide;
        e *= fall;
        if (!(t & 7)) { const o = Math.min(1, e * (0.55 + 0.45 * accent)); ladder.set(open * 2 ** (env * 5.2 * o + 0.6 * accent * e), 3.9 * res * (1 + 0.06 * accent)); seen.mouth = o; }
        const step = f / rate;
        p += step; if (p >= 1) p -= 1;
        const q = p < 0.5 ? p + 0.5 : p - 0.5;
        const x = wave === "square" ? ((p < 0.5 ? 1 : -1) + blep(p, step) - blep(q, step)) * 0.6 : 1 - 2 * p + blep(p, step);
        const want = left-- > 0 ? 0.6 + 0.4 * vel + 0.25 * accent : 0;
        amp += (want - amp) * (want > amp ? 0.02 : 0.006);
        floor.run(soft(ladder.run(x * 0.8) * drive * amp));
        const y = floor.high * 0.8;
        L[i] += y; R[i] += y;
      }
      if (left <= 0) seen.on *= 0.8;
    },
  };
}, { octave: 2, level: -5, trim: -9.5, echo: -18, duck: 0.35, ...strip });

/** How far each of the seven stands off, and how loud the outer ones are, as the first of its kind had them. */
const OFF = [0, -0.11002313, -0.06288439, -0.01952356, 0.01991221, 0.06216538, 0.10745242];
/** Seven saws: the middle one, and three on either side of it, spread to both ears; a high-pass goes with the note. */
export const supersaw = ({ detune = 0.35, mix = 0.7, open = 9000, attack = 0.004, release = 0.16, env = 0, decay = 0.4, ...strip } = {}) => player(({ rate }) => {
  const spread = 0.02 + 0.98 * detune ** 2 * 1.4;
  const outer = -0.73764 * mix * mix + 1.2841 * mix + 0.044372, inner = -0.55366 * mix + 0.99785;
  return new Poly((e) => {
    const f = hz(e.midi), n0 = new Noise((e.f % 9973) + Math.round(e.midi * 7));
    const ph = Float64Array.from({ length: 7 }, () => 0.5 + 0.5 * n0.next()), st = Float64Array.from(OFF, (o) => (f * (1 + o * spread)) / rate);
    const [lo, ro, hl, hr] = [new Svf(rate), new Svf(rate), new Svf(rate), new Svf(rate)];
    hl.set(f * 0.92, 0.7); hr.set(f * 0.92, 0.7);
    const [rise, end] = [1 - keep(attack, rate), 1 - keep(release, rate)];
    let [amp, n] = [0, 0];
    const gain = e.vel * 0.3;
    return { run(L, R, from, to) {
      for (let i = from; i < to; i++, n++) {
        if (!(n & 31)) { const c = Math.min(16000, open * (0.35 + 0.75 * e.heat) * (env ? 1 - env + env * Math.exp(-n / rate / decay) : 1)); lo.set(c, 0.8); ro.set(c, 0.8); }
        let [l, r] = [0, 0];
        const bent = e.bend ? 2 ** ((e.bend / 12) * clamp((n / e.n - 0.3) / 0.6, 0, 1)) : 1;
        for (let k = 0; k < 7; k++) {
          const step = st[k] * bent;
          let p = ph[k] + step; if (p >= 1) p -= 1;
          ph[k] = p;
          const x = (2 * p - 1 - blep(p, step)) * (k ? outer : inner);
          if (k === 0) { l += x * 0.7; r += x * 0.7; } else if (k & 1) { l += x; r += x * 0.25; } else { r += x; l += x * 0.25; }
        }
        amp += n < e.n ? (1 - amp) * rise : -amp * end;
        hl.run(lo.run(l * gain)); hr.run(ro.run(r * gain));
        L[i] += hl.high * amp; R[i] += hr.high * amp;
      }
      return n < e.n || amp > 1e-4;
    } };
  }, 12);
}, { octave: 4, level: -6, trim: 0.7, room: -14, echo: -18, duck: 0.4, cut: 150, ...strip });

const HAZES = {
  // Two saws and a square under them, through a slow filter and an ensemble.
  warm: { saw: 1, square: 0.35, sub: 0.3, noise: 0, open: 1100, res: 0.9, move: 0.5 },
  // Breath and a few high partials.
  air: { saw: 0.35, square: 0, sub: 0, noise: 0.55, open: 4200, res: 0.7, move: 0.3 },
  // A cellar.
  dark: { saw: 1, square: 0.6, sub: 0.7, noise: 0.05, open: 380, res: 1.2, move: 0.8 },
  // Strings out of a machine of 1974.
  strings: { saw: 1, square: 0, sub: 0, noise: 0.02, open: 3600, res: 0.6, move: 0.1, high: 240 },
  // Glass that is bowed.
  glass: { saw: 0, square: 0, sub: 0.2, noise: 0.06, open: 6000, res: 0.7, move: 0.4, sines: 1 },
};
/** A pad that breathes: `warm`, `air`, `dark`, `strings`, `glass`. */
export const haze = (kind = "warm", { attack = 0.6, release = 1.1, open = 1, ...strip } = {}) => player(({ rate }) => {
  const w = HAZES[kind];
  if (!w) throw new RangeError(`no haze "${kind}" (there are ${Object.keys(HAZES).join(", ")})`);
  const wide = new Ensemble(rate), all = new Float32Array(128), top = new Svf(rate);
  top.set(w.high ?? 60, 0.7);
  const voices = new Poly((e) => {
    const f = hz(e.midi), breath = new Noise(Math.round(e.midi * 13) + 1), lid = new Svf(rate), band = new Svf(rate);
    band.set(f * 2.01, 6);
    const [rise, end] = [1 - keep(attack, rate), 1 - keep(release, rate)], k0 = (e.midi * 0.37) % 1;
    let [p, q, s, u, amp, n] = [k0, (k0 + 0.4) % 1, 0, 0.2, 0, 0];
    const b = (f * 1.0031) / rate, c = (f * 0.5) / rate, d = (f * 1.0006) / rate, loud = e.vel * 0.4;
    let a = b, m2 = 0, m3 = 0, m5 = 0;
    return { run(L, R, from, to) {
      for (let i = from; i < to; i++, n++) {
        // (All that moves slowly is looked at now and then.)
        if (!(n & 31)) {
          const t = n / rate;
          lid.set(clamp(w.open * open * (0.4 + 0.9 * e.heat) * (0.7 + f / 700) * 2 ** (w.move * sine(t * 0.13 + k0)), 80, 15000), w.res);
          a = (f * 0.9972 * (1 + 0.0009 * sine(t * 0.7 + k0))) / rate;
          if (w.sines) { m2 = 0.1 * sine(t * 0.9); m3 = 0.16 * (0.6 + 0.4 * sine(t * 0.37)); m5 = 0.08 * (0.5 + 0.5 * sine(t * 0.51)); }
        }
        let x = 0;
        if (w.saw) {
          p += a; if (p >= 1) p -= 1; q += b; if (q >= 1) q -= 1;
          x = w.saw * (2 * (p + q) - 2 - blep(p, a) - blep(q, b)) * 0.4;
        }
        if (w.square || w.sub) {
          s += c; if (s >= 1) s -= 1;
          if (w.square) x += w.square * ((s < 0.5 ? 1 : -1) + blep(s, c) - blep(s < 0.5 ? s + 0.5 : s - 0.5, c)) * 0.3;
          if (w.sub) x += w.sub * sine(s) * 0.6;
        }
        if (w.sines) { u += d; if (u >= 1) u -= 1; x += w.sines * (sine(u) + 0.35 * sine(u * 2 + m2 + 1) + m3 * sine(u * 3) + m5 * sine(u * 5)) * 0.6; }
        if (w.noise) { band.run(breath.next()); x += w.noise * band.band * 1.6; }
        amp += n < e.n ? (1 - amp) * rise : -amp * end;
        L[i] += lid.run(x) * amp * loud;
      }
      return n < e.n || amp > 1e-4;
    } };
  }, 16);
  const none = new Float32Array(128);
  let quiet = 1e9;
  return {
    note(e) { voices.note(e); quiet = 0; },
    run(L, R, from, to) {
      if (!voices.voices.length && (quiet += to - from) > 8192) return;
      all.fill(0, from, to);
      voices.run(all, none, from, to);
      for (let i = from; i < to; i++) { top.run(all[i]); wide.run(top.high, L, R, i); }
    },
  };
}, { octave: 3, level: -10, trim: { warm: 7, air: 9, dark: 5, strings: 9, glass: 4.5 }[kind], room: -10, duck: 0.3, cut: 130, ...strip });

const STABS = {
  // A minor chord out of a sampler, played with one finger.
  rave: { partials: [0, 3, 7, 12], open: 3200, env: 0.75, decay: 0.22, square: 0.3, drive: 1.6 },
  hoover: { partials: [0, 0, 12, -12], open: 5200, env: 0.2, decay: 0.7, square: 0.9, drive: 2.2, bend: 5, wobble: 0.012 },
  organ: { partials: [0, 12, 19, 24], open: 2400, env: 0.5, decay: 0.12, sines: true, drive: 1.3 },
  brass: { partials: [0, 0.08, 12, 7], open: 2600, env: -0.6, decay: 0.09, square: 0, drive: 1.8 },
};
/** One key, a whole chord: `rave`, `hoover`, `organ`, `brass`. */
export const stab = (kind = "rave", { release = 0.12, ...strip } = {}) => player(({ rate }) => {
  const w = STABS[kind];
  if (!w) throw new RangeError(`no stab "${kind}" (there are ${Object.keys(STABS).join(", ")})`);
  return new Poly((e) => {
    const base = hz(e.midi), lids = [new Svf(rate), new Svf(rate)], m = w.partials.length;
    const ph = Float64Array.from({ length: 2 * m }, (_, i) => (i * 0.37) % 1), end = 1 - keep(release, rate);
    let [amp, n] = [0, 0];
    return { run(L, R, from, to) {
      for (let i = from; i < to; i++, n++) {
        const t = n / rate;
        if (!(n & 15)) { const x = Math.exp(-t / w.decay), c = clamp(w.open * (0.4 + 0.8 * e.heat) * (w.env >= 0 ? 1 - w.env + w.env * x : 1 + w.env * x), 90, 15000); lids[0].set(c, 1.5); lids[1].set(c * 1.04, 1.5); }
        const bent = (w.bend ? 2 ** ((-w.bend / 12) * Math.exp(-t / 0.05)) : 1) * (1 + (w.wobble ?? 0) * sine(t * 6.1)) * (e.bend ? 2 ** ((e.bend / 12) * clamp(n / e.n, 0, 1)) : 1);
        let [l, r] = [0, 0];
        for (let k = 0; k < m; k++) for (let s = 0; s < 2; s++) {
          const j = 2 * k + s, step = (base * bent * 2 ** (w.partials[k] / 12) * (1 + (s ? 0.0035 : -0.0035))) / rate;
          let p = ph[j] + step; if (p >= 1) p -= 1;
          ph[j] = p;
          let x = w.sines ? sine(p) + 0.3 * sine(p * 2) : 2 * p - 1 - blep(p, step);
          if (w.square) { const q = p < 0.5 ? p + 0.5 : p - 0.5; x += w.square * ((p < 0.5 ? 1 : -1) + blep(p, step) - blep(q, step)) * 0.6; }
          if (s) r += x; else l += x;
        }
        amp += n < e.n ? (1 - amp) * 0.03 : -amp * end;
        const g = (amp * e.vel) / m;
        L[i] += soft(lids[0].run(l * 0.5) * w.drive) * g * 1.4; R[i] += soft(lids[1].run(r * 0.5) * w.drive) * g * 1.4;
      }
      return n < e.n || amp > 1e-4;
    } };
  }, 10);
}, { octave: 4, level: -7, trim: { rave: -1, hoover: -0.5, organ: -2.5, brass: -2.7 }[kind], room: -13, echo: -15, duck: 0.35, cut: 150, ...strip });

/** Somebody at the sound desk leans on a button: `dub`, `air`, `rave`. */
export const siren = (kind = "dub", strip = {}) => player(({ rate }) => new Poly((e) => {
  const f = hz(e.midi), lid = new Svf(rate), end = 1 - keep(0.08, rate);
  let [p, amp, n] = [0, 0, 0];
  return { run(L, R, from, to) {
    for (let i = from; i < to; i++, n++) {
      const t = n / rate, x = n / e.n;
      const go = kind === "air" ? 2 ** (-1.6 + 1.6 * Math.min(1, t / 1.8) - Math.max(0, x - 0.7) * 3) : kind === "rave" ? 2 ** (0.5 * sine(t * 3.1)) : 2 ** ((((t * 5.2) % 1) - 0.5) * (0.4 + 0.9 * x));
      if (!(n & 31)) lid.set(kind === "air" ? 2400 : 3800, 1.4);
      const step = (f * go) / rate;
      p += step; if (p >= 1) p -= 1;
      const q = p < 0.5 ? p + 0.5 : p - 0.5;
      amp += n < e.n ? (e.vel - amp) * 0.004 : -amp * end;
      const y = lid.run(((p < 0.5 ? 1 : -1) + blep(p, step) - blep(q, step)) * 0.45) * amp * 0.5;
      L[i] += y; R[i] += y;
    }
    return n < e.n || amp > 1e-4;
  } };
}, 2), { octave: 5, level: -12, trim: -2, room: -12, echo: -8, cut: 200, ...strip });

/** A ground tone that is never the same twice: beating saws, a resonance that wanders over their overtones. */
export const drone = ({ open = 500, ...strip } = {}) => player(({ rate }) => new Poly((e) => {
  const f = hz(e.midi), ladders = [new Ladder(rate), new Ladder(rate)], ph = Float64Array.from([0, 0.3, 0.6, 0.9, 0.2, 0.5]);
  const tune = [0.5, 1, 1.0021, 0.9984, 1.4983, 2.0007].map((k) => (f * k) / rate), [rise, end] = [1 - keep(1.4, rate), 1 - keep(1.8, rate)];
  let [amp, n] = [0, 0];
  return { run(L, R, from, to) {
    for (let i = from; i < to; i++, n++) {
      const t = n / rate;
      if (!(n & 63)) ladders.forEach((x, k) => x.set(open * (0.5 + e.heat) * 2 ** (1.1 * sine(t * 0.047 + 0.3 * k) + 0.5 * sine(t * 0.113)), 2.4));
      let [l, r] = [0, 0];
      for (let k = 0; k < 6; k++) { let p = ph[k] + tune[k]; if (p >= 1) p -= 1; ph[k] = p; const x = 2 * p - 1 - blep(p, tune[k]); if (k & 1) l += x; else r += x; if (k < 2) { l += x * 0.4; r += x * 0.4; } }
      amp += n < e.n ? (e.vel - amp) * rise : -amp * end;
      L[i] += ladders[0].run(l * 0.35) * amp; R[i] += ladders[1].run(r * 0.35) * amp;
    }
    return n < e.n || amp > 1e-4;
  } };
}, 4), { octave: 2, level: -12, trim: 7, room: -10, cut: 40, ...strip });
