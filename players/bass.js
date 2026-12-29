// Basses, each one line at a time: the 808, the wobble and its growls, the reese.

import { Half, Svf, blep, clamp, hz, keep, player, sine, soft } from "./dsp.js";

/**
 * The 808: one long sine, driven until a telephone can hear it. A note marked
 * `~` slides into the next, which is not struck again.
 */
export const sub808 = ({ drive = 2.2, ring = 1.1, glide = 0.07, ...strip } = {}) => player(({ rate }) => {
  let [turns, f, to, amp, level, left, t, bend, target] = [0, 50, 50, 0, 0, 0, 1, 0, 1];
  let tied = false;
  let dull = 0;
  const move = keep(glide, rate);
  const [fade, die] = [keep(0.012, rate), keep(ring, rate)];
  return {
    note(e) {
      target = hz(e.midi);
      if (!tied || left <= 0) { f = target; level = e.vel; t = 0; }
      to = target; left = e.n; tied = !!e.slide;
      bend = e.bend ? { from: target, to: target * 2 ** (e.bend / 12), n: e.n, i: 0 } : 0;
    },
    run(L, R, from, end) {
      if (left <= 0 && amp < 1e-5) return;
      for (let i = from; i < end; i++) {
        if (bend) {
          const x = clamp((bend.i++ / bend.n - 0.25) / 0.6, 0, 1);
          to = bend.from + (bend.to - bend.from) * x * x * (3 - 2 * x);
        }
        f = to + (f - to) * move;
        const s = t++ / rate;
        turns += (f * (1 + 1.4 * Math.exp(-s / 0.011))) / rate;
        if (turns > 1) turns -= 1;
        level *= die;
        const want = left-- > 0 ? level : 0;
        amp = want + (amp - want) * (want > amp ? 0.985 : fade);
        const x = sine(turns);
        const y = soft((x + 0.16 * x * x) * drive * (0.35 + 0.65 * amp)) * amp;
        dull += (y - dull) * 0.32;
        L[i] += dull; R[i] += dull;
      }
    },
  };
}, { octave: 1, level: -3, ...strip });

const VOWELS = { oo: [310, 870], oh: [430, 820], ah: [760, 1180], eh: [560, 1850], ee: [290, 2300] };

/** Four ways to bend one beating oscillator; `open` is how far the filter goes. */
const WUBS = {
  // Round and low: the filter does the talking.
  deep: { fm: 0.35, ratio: 1, saw: 0.5, low: 85, open: 1500, res: 1.5, mouth: 0, drive: 1.7, air: 0.2 },
  // A saw with its mouth moving.
  yoi: { fm: 1.6, ratio: 1, saw: 0.8, low: 170, open: 5200, res: 1.6, mouth: 1.1, drive: 2.6, from: "oo", to: "ah", air: 0.5 },
  // Metal, further from the note.
  growl: { fm: 3.4, ratio: 2, saw: 0.45, low: 240, open: 7400, res: 1.2, mouth: 0.9, drive: 3.4, from: "oh", to: "ee", air: 0.7 },
  // Short square barks.
  bark: { fm: 0.9, ratio: 0.5, saw: 1, low: 120, open: 3000, res: 3.2, mouth: 0.5, drive: 3, from: "ah", to: "oo", air: 0.35 },
  // Everything at once.
  tear: { fm: 5.5, ratio: 1.5, saw: 0.8, low: 420, open: 9000, res: 0.9, mouth: 0.6, drive: 4.6, from: "eh", to: "ah", air: 0.8 },
};

/**
 * The wobble. `*3` on a note is three turns of its mouth a beat; without one it
 * opens once and closes. Its sub is a plain sine of its own, in the middle.
 */
export const wobble = (kind = "yoi", { sub = 0.75, wide = 0.35, ...strip } = {}) => player(({ rate, bpm }) => {
  const w = WUBS[kind];
  if (!w) throw new RangeError(`no wobble "${kind}" (there are ${Object.keys(WUBS).join(", ")})`);
  const over = 2 * rate;
  const [cut, m1, m2, side, body] = [new Svf(over), new Svf(over), new Svf(over), new Svf(rate), new Svf(rate)];
  const [half, low] = [new Half(), { turns: 0, amp: 0 }];
  side.set(500, 0.6); body.set(95, 0.7);
  const [a, b] = [VOWELS[w.from ?? "oh"], VOWELS[w.to ?? "ah"]];
  let [f, to, left, long, amp, vel, t, wob, hot, bend, tied] = [50, 50, 0, 1, 0, 0, 0, 0, 0.7, 0, false];
  let [p, q, r, m, back, fmTo] = [0, 0.3, 0.6, 0, 0, w.fm];
  const slide = keep(0.028, over);
  return {
    note(e) {
      to = hz(e.midi);
      if (!tied) { f = to; t = 0; p = 0; m = 0; }
      [left, long, vel, wob, hot, bend, tied] = [e.n, e.n, e.vel, e.wob ?? 0, e.heat, e.bend ?? 0, !!e.slide];
      fmTo = w.fm * (e.hard ? 1.35 : 1);
    },
    run(L, R, from, end) {
      if (left <= 0 && amp < 1e-4) return;
      let mouth = 0;
      for (let i = from; i < end; i++) {
        const s = t / rate;
        if (!(t & 15)) {
          const turn = (s * wob * bpm) / 60;
          mouth = wob ? (0.5 - 0.5 * sine(turn + 0.25)) ** 1.25 : Math.min(1, s / 0.035) * Math.exp(-Math.max(0, s - 0.06) / Math.max(0.09, (long / rate) * 0.55));
          cut.set(w.low + (w.open - w.low) * mouth * (0.45 + 0.55 * hot), w.res);
          if (w.mouth) {
            m1.set(a[0] + (b[0] - a[0]) * mouth, 5);
            m2.set(a[1] + (b[1] - a[1]) * mouth, 6);
          }
          if (bend) to *= 2 ** ((bend / 12) * (16 / long));
        }
        t++;
        const want = left-- > 0 ? vel : 0;
        amp += (want - amp) * (want > amp ? 0.012 : 0.006);
        let [x, y] = [0, 0];
        for (let k = 0; k < 2; k++) {
          f = to + (f - to) * slide;
          const step = f / over;
          m += step * w.ratio; if (m >= 1) m -= 1;
          p += step; if (p >= 1) p -= 1;
          q += step * 1.0043; if (q >= 1) q -= 1;
          r += step * 0.9951; if (r >= 1) r -= 1;
          back = sine(p + 2 + (0.35 + 0.65 * mouth) * 0.16 * fmTo * sine(m) + 0.05 * back);
          const saws = 2 * (p + q + r) - 3 - blep(p, step) - blep(q, step * 1.0043) - blep(r, step * 0.9951);
          const raw = back * 0.9 + saws * 0.36 * w.saw;
          const z = cut.run(raw);
          let v = z + cut.band * 0.25;
          if (w.mouth) { m1.run(raw); m2.run(raw); v = v * 0.62 + (m1.band * 0.34 + m2.band * 0.26) * w.mouth; }
          v = soft(v * w.drive);
          k ? (y = v) : (x = v);
        }
        const v = half.run(x, y) * amp;
        side.run(v);
        // (The two sides differ over 500 Hz only: under that a floor is in mono.)
        const apart = side.high * wide * sine(s * 0.7 + 0.1);
        low.turns += f / rate; if (low.turns > 1) low.turns -= 1;
        low.amp += (want - low.amp) * 0.004;
        const under = sine(low.turns) * low.amp * sub;
        body.run(v);
        const mid = body.high;
        L[i] += mid * 0.8 + apart + under; R[i] += mid * 0.8 - apart + under;
      }
    },
  };
}, { octave: 1, level: -7, room: -30, duck: 0.55, ...strip });

/** Three saws that beat against each other under a slow filter. */
export const reese = ({ detune = 0.0065, open = 900, drive = 2, sub = 0.6, ...strip } = {}) => player(({ rate }) => {
  const [l, r] = [new Svf(rate), new Svf(rate)];
  let [f, to, left, amp, vel, t, a, b, c, s, tied, hot] = [50, 50, 0, 0, 0, 0, 0, 0.33, 0.66, 0, false, 0.7];
  const slide = keep(0.035, rate);
  return {
    note(e) {
      to = hz(e.midi);
      if (!tied) f = to;
      [left, vel, tied, hot] = [e.n, e.vel, !!e.slide, e.heat];
    },
    run(L, R, from, end) {
      if (left <= 0 && amp < 1e-4) return;
      for (let i = from; i < end; i++, t++) {
        if (!(t & 31)) {
          const x = open * (0.35 + hot) * (1 + 0.55 * sine((t / rate) * 0.31));
          l.set(x, 1.1); r.set(x * 1.08, 1.1);
        }
        f = to + (f - to) * slide;
        const want = left-- > 0 ? vel : 0;
        amp += (want - amp) * (want > amp ? 0.01 : 0.004);
        const [u, v, w] = [f / rate, (f * (1 + detune)) / rate, (f * (1 - detune)) / rate];
        a += u; if (a >= 1) a -= 1;
        b += v; if (b >= 1) b -= 1;
        c += w; if (c >= 1) c -= 1;
        s += u; if (s >= 1) s -= 1;
        const [x, y, z] = [2 * a - 1 - blep(a, u), 2 * b - 1 - blep(b, v), 2 * c - 1 - blep(c, w)];
        const under = sine(s) * sub;
        L[i] += (soft(l.run(x * 0.6 + y * 0.8) * drive) * 0.6 + under) * amp;
        R[i] += (soft(r.run(x * 0.6 + z * 0.8) * drive) * 0.6 + under) * amp;
      }
    },
  };
}, { octave: 1, level: -9, duck: 0.4, ...strip });
