// Whoever has a tune or a chord.

import { Noise, Poly, Svf, blep, clamp, hz, keep, player, sine, soft } from "./dsp.js";

const place = (e, wide) => {
  const x = Math.sin(e.midi * 12.9898) * wide;
  return [Math.min(1, 1 - x), Math.min(1, 1 + x)];
};

/** Bells by two sines on each other: `glass`, `dark`, `box`, `cow`, `keys`. */
const BELLS = {
  glass: { ratio: 3.51, index: 0.42, dies: 0.22, ring: 1.3, second: 2.0, amount: 0.25 },
  dark: { ratio: 1.41, index: 0.34, dies: 0.4, ring: 1.7, second: 2.76, amount: 0.3 },
  box: { ratio: 7.02, index: 0.16, dies: 0.05, ring: 0.6, second: 4.1, amount: 0.12 },
  cow: { ratio: 1.504, index: 0.5, dies: 0.03, ring: 0.42, second: 1.504, amount: 0.9 },
  keys: { ratio: 1, index: 0.24, dies: 0.6, ring: 1.2, second: 14, amount: 0.05 },
};
export const bell = (kind = "glass", { wide = 0.55, ...strip } = {}) => player(({ rate }) => {
  const b = BELLS[kind];
  if (!b) throw new RangeError(`no bell "${kind}" (there are ${Object.keys(BELLS).join(", ")})`);
  return new Poly((e) => {
    const f = hz(e.midi);
    const [l, r] = place(e, wide);
    const ring = b.ring * clamp((440 / f) ** 0.35, 0.5, 1.6);
    const [die, fall, quick] = [keep(ring, rate), keep(b.dies, rate), keep(ring * 0.3, rate)];
    const out = keep(0.12, rate);
    let [p, m, s, amp, index, over, n] = [0, 0, 0, e.vel ** 1.3 * 0.42, b.index * (0.4 + 0.8 * e.vel * e.heat), b.amount, 0];
    return { run(L, R, from, to) {
      for (let i = from; i < to; i++, n++) {
        m += (f * b.ratio) / rate; p += f / rate; s += (f * b.second) / rate;
        if (p > 64) p -= 64;
        const x = (sine(p + 8 + index * sine(m)) + over * sine(s)) * amp * Math.min(1, n / 60);
        index *= fall; amp *= n > e.n + 0.25 * rate ? out : die; over *= quick;
        L[i] += x * l; R[i] += x * r;
      }
      return amp > 2e-5;
    } };
  });
}, { octave: 4, level: -5, trim: { dark: -1, box: 2, cow: 3, keys: 1 }[kind] ?? 0, room: -14, echo: -20, loose: 0.004, ...strip });

/** Saws side by side, each a little off: pads and leads. */
function saws({ rate }, { voices, detune, open, attack, release, wide, drive = 0, shape = "saw", vibrato = 0, fall = 0 }) {
  return new Poly((e) => {
    const f = hz(e.midi);
    const [ph, st, gl, gr] = [0, 1, 2, 3].map(() => new Float64Array(voices));
    for (let k = 0; k < voices; k++) {
      const x = voices === 1 ? 0 : (2 * k) / (voices - 1) - 1;
      ph[k] = (k * 0.618 + e.midi * 0.13) % 1;
      st[k] = (f * (1 + x * detune)) / rate;
      gl[k] = Math.sqrt(0.5 * (1 - x * wide)); gr[k] = Math.sqrt(0.5 * (1 + x * wide));
    }
    const [lf, rf] = [new Svf(rate), new Svf(rate)];
    const [rise, end] = [1 - keep(attack, rate), 1 - keep(release, rate)];
    const gain = (e.vel * 0.5) / Math.sqrt(voices);
    const square = shape === "square";
    let [amp, n, bent] = [0, 0, 1];
    return { run(L, R, from, to) {
      for (let i = from; i < to; i++, n++) {
        if (!(n & 31)) {
          const lit = fall ? 0.25 + 0.75 * Math.exp(-n / rate / fall) : 1;
          const c = clamp(open * lit * (0.4 + 0.8 * e.heat) * (0.6 + f / 900), 120, 16000);
          lf.set(c, 0.8); rf.set(c, 0.8);
          bent = 1 + vibrato * sine((n / rate) * 5.6) * clamp(n / rate / 0.3 - 0.5, 0, 1);
          if (e.bend) bent *= 2 ** ((e.bend / 12) * clamp((n / e.n - 0.4) / 0.5, 0, 1));
        }
        let [l, r] = [0, 0];
        for (let k = 0; k < voices; k++) {
          const step = st[k] * bent;
          let p = ph[k] + step; if (p >= 1) p -= 1;
          ph[k] = p;
          let x;
          if (square) { const q = p < 0.5 ? p + 0.5 : p - 0.5; x = ((p < 0.5 ? 1 : -1) + blep(p, step) - blep(q, step)) * 0.7; }
          else x = 2 * p - 1 - blep(p, step);
          l += x * gl[k]; r += x * gr[k];
        }
        amp += n < e.n ? (1 - amp) * rise : -amp * end;
        l = lf.run(l * gain); r = rf.run(r * gain);
        if (drive) { l = soft(l * drive) / Math.sqrt(drive); r = soft(r * drive) / Math.sqrt(drive); }
        L[i] += l * amp; R[i] += r * amp;
      }
      return n < e.n || amp > 1e-4;
    } };
  }, 16);
}
export const pad = ({ open = 1300, detune = 0.006, attack = 0.5, release = 0.7, ...strip } = {}) => player(
  (at) => saws(at, { voices: 4, detune, open, attack, release, wide: 1 }),
  { octave: 3, level: -10, trim: 2.5, room: -12, duck: 0.35, cut: 140, ...strip });
export const lead = ({ open = 4200, shape = "saw", voices = 5, detune = 0.008, drive = 0, fall = 0, ...strip } = {}) => player(
  (at) => saws(at, { voices, detune, open, attack: 0.004, release: 0.09, wide: 1, drive, shape, vibrato: 0.004, fall }),
  { octave: 4, level: -6, trim: shape === "square" ? -3 : -1.5, room: -15, echo: -17, duck: 0.25, cut: 160, ...strip });

/** A plucked string: a burst of noise going round a delay as long as its note. */
export const pluck = ({ bright = 0.6, ring = 2.2, ...strip } = {}) => player(({ rate }) => new Poly((e) => {
  const f = hz(e.midi);
  const [l, r] = place(e, 0.55);
  // (The loop's filter is half a sample late, and the reading between two the rest.)
  const long = rate / f - 0.5;
  const line = new Float32Array(Math.max(2, Math.floor(long)) + 2);
  const n = new Noise(Math.round(e.midi * 31 + e.f % 97));
  let dull = 0;
  for (let i = 0; i < line.length; i++) { dull += (n.next() - dull) * (0.25 + 0.7 * bright * e.vel); line[i] = dull; }
  const whole = Math.floor(long), part = long - whole;
  const lose = 10 ** (-3 / (f * ring * clamp((330 / f) ** 0.5, 0.4, 2)));
  let [at, last, i0, amp, lowCut] = [0, 0, 0, e.vel * 0.7, 0];
  const out = keep(0.06, rate);
  return { run(L, R, from, to) {
    const size = line.length;
    for (let i = from; i < to; i++, i0++) {
      const a = line[(at - whole + size) % size], b = line[(at - whole - 1 + size) % size];
      const x = a + (b - a) * part;
      line[at] = (x + last) * 0.5 * lose; last = x;
      if (++at === size) at = 0;
      lowCut += (x - lowCut) * 0.004;
      if (i0 > e.n) amp *= out;
      const y = (x - lowCut) * amp;
      L[i] += y * l; R[i] += y * r;
    }
    return amp > 1e-4 && i0 < ring * 3 * rate;
  } };
}), { octave: 3, level: -5, trim: 11, room: -16, echo: -22, loose: 0.005, ...strip });
