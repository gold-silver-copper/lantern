// What rings when it is struck. A thing has modes, each a sine that dies at its
// own pace; a mallet is a mass on a spring that stiffens as it is squeezed, and
// its push over the moment it lies there is what drives them all. So a soft
// mallet, long on the bar, cannot ring a high mode, and a harder stroke is
// brighter: nothing scales a mode by hand.

import { Noise, clamp, hz, keep, player, sine } from "./dsp.js";

/** Read between the points of `[[x, y], ...]`, evenly in ratios. */
export function along(table, x) {
  let k = 1;
  if (x <= table[0][0]) return table[0][1];
  while (k < table.length && table[k][0] < x) k++;
  if (k === table.length) return table[k - 1][1];
  const [[a, p], [b, q]] = [table[k - 1], table[k]], t = (x - a) / (b - a);
  return p * (q / p) ** t;
}
/** A number from -1 to 1 that belongs to these two for good. */
export const own = (a, b = 0) => { const s = new Noise(Math.round(a * 977 + b * 131071) + 7); s.next(); s.next(); return s.next(); };

/** How much of a push there is at `f` Hz. */
export function strength(force, f, rate) {
  const w = (2 * Math.PI * f) / rate, [c, s] = [Math.cos(w), Math.sin(w)];
  let [p, q, a, b] = [1, 0, 0, 0];
  for (const x of force) { a += x * p; b += x * q; const r = p * c - q * s; q = p * s + q * c; p = r; }
  return Math.hypot(a, b);
}

/** Modes that ring together: each a point that turns and shrinks a little every sample. */
export class Bank {
  constructor(most) {
    this.n = 0; this.most = most;
    for (const k of ["c", "s", "re", "im", "push", "l", "r"]) this[k] = new Float64Array(most + 4);
  }
  /** A mode at `f` Hz that falls 60 dB in `t60` s, moved by as much as `push`, heard by `l` and `r`. */
  add(rate, f, t60, push, l, r) {
    if (this.n >= this.most || !(f > 0 && f < rate * 0.46)) return;
    const k = this.n++, w = (2 * Math.PI * f) / rate, m = keep(Math.max(1e-4, t60) / 6.907755, rate);
    this.c[k] = m * Math.cos(w); this.s[k] = m * Math.sin(w);
    this.re[k] = this.im[k] = 0;
    this.push[k] = push; this.l[k] = l; this.r[k] = r;
  }
  /** No mode rings longer than `t60` s from here on, one at `f` Hz `(1 + f / dull)` times less. */
  damp(rate, t60, dull = 1e9) {
    const { c, s } = this;
    for (let k = 0; k < this.n; k++) {
      const was = Math.hypot(c[k], s[k]), f = (Math.atan2(s[k], c[k]) * rate) / (2 * Math.PI);
      const by = Math.min(1, keep(t60 / (1 + f / dull) / 6.907755, rate) / was);
      c[k] *= by; s[k] *= by;
    }
  }
  /** Forgets the modes too faint to be heard. Whether any is left. */
  rest(still = 2e-10) {
    const { c, s, re, im, push, l, r } = this;
    for (let k = this.n - 1; k >= 0; k--) {
      if ((re[k] * re[k] + im[k] * im[k]) * (l[k] * l[k] + r[k] * r[k]) > still) continue;
      const j = --this.n;
      c[k] = c[j]; s[k] = s[j]; re[k] = re[j]; im[k] = im[j]; push[k] = push[j]; l[k] = l[j]; r[k] = r[j];
    }
    return this.n > 0;
  }
  /** Rings on, pushed by `x` from its `at`th (while it lasts), added to `L` and `R`. */
  run(x, at, L, R, from, to) {
    if (x && at < x.length) { const mid = Math.min(to, from + x.length - at); this.driven(x, at - from, L, R, from, mid); from = mid; }
    if (from < to) this.free(L, R, from, to);
  }
  // (Four at a time: the machine does them side by side. Past the last they are nothing.)
  driven(x, o, L, R, from, to) {
    const { c, s, re, im, push, l, r, n } = this;
    for (let k = n; k < n + 4; k++) c[k] = s[k] = re[k] = im[k] = push[k] = l[k] = r[k] = 0;
    for (let k = 0; k < n; k += 2) {
      const c0 = c[k], s0 = s[k], p0 = push[k], l0 = l[k], r0 = r[k], c1 = c[k + 1], s1 = s[k + 1], p1 = push[k + 1], l1 = l[k + 1], r1 = r[k + 1];
      let a0 = re[k], b0 = im[k], a1 = re[k + 1], b1 = im[k + 1];
      for (let i = from; i < to; i++) {
        const v = x[i + o], x0 = c0 * a0 - s0 * b0 + p0 * v, x1 = c1 * a1 - s1 * b1 + p1 * v;
        b0 = s0 * a0 + c0 * b0; b1 = s1 * a1 + c1 * b1; a0 = x0; a1 = x1;
        L[i] += b0 * l0 + b1 * l1; R[i] += b0 * r0 + b1 * r1;
      }
      re[k] = a0; im[k] = b0; re[k + 1] = a1; im[k + 1] = b1;
    }
  }
  free(L, R, from, to) {
    const { c, s, re, im, l, r, n } = this;
    for (let k = n; k < n + 4; k++) c[k] = s[k] = re[k] = im[k] = l[k] = r[k] = 0;
    for (let k = 0; k < n; k += 4) {
      const c0 = c[k], s0 = s[k], l0 = l[k], r0 = r[k], c1 = c[k + 1], s1 = s[k + 1], l1 = l[k + 1], r1 = r[k + 1];
      const c2 = c[k + 2], s2 = s[k + 2], l2 = l[k + 2], r2 = r[k + 2], c3 = c[k + 3], s3 = s[k + 3], l3 = l[k + 3], r3 = r[k + 3];
      let a0 = re[k], b0 = im[k], a1 = re[k + 1], b1 = im[k + 1], a2 = re[k + 2], b2 = im[k + 2], a3 = re[k + 3], b3 = im[k + 3];
      for (let i = from; i < to; i++) {
        const x0 = c0 * a0 - s0 * b0, x1 = c1 * a1 - s1 * b1, x2 = c2 * a2 - s2 * b2, x3 = c3 * a3 - s3 * b3;
        b0 = s0 * a0 + c0 * b0; b1 = s1 * a1 + c1 * b1; b2 = s2 * a2 + c2 * b2; b3 = s3 * a3 + c3 * b3;
        a0 = x0; a1 = x1; a2 = x2; a3 = x3;
        L[i] += b0 * l0 + b1 * l1 + b2 * l2 + b3 * l3; R[i] += b0 * r0 + b1 * r1 + b2 * r2 + b3 * r3;
      }
      re[k] = a0; im[k] = b0; re[k + 1] = a1; im[k + 1] = b1; re[k + 2] = a2; im[k + 2] = b2; re[k + 3] = a3; im[k + 3] = b3;
    }
  }
}

/**
 * The push of a mallet (N, a sample each) that comes at `speed` m/s: `mass` kg
 * on a spring of `stiff` N/m^power (Hertz) that keeps some of what squeezes it
 * (`keeps`, s/m). What it meets gives way by `gives` m/s a newton. On a string
 * the push runs off both ways and comes back turned over from the near end after
 * `near` samples and from the far one after `far`.
 */
export function blow({ speed, mass, stiff, power, keeps = 0.1, gives = 0, near = 0, far = 0, longest = 0.03 }, rate) {
  const n = Math.ceil(longest * rate), force = new Float64Array(n), steps = 24, dt = 1 / (rate * steps);
  const [left, right] = [new Float64Array(n), new Float64Array(n)];
  let [squeeze, v, closing, end] = [0, speed, speed, n];
  for (let i = 0; i < n; i++) {
    const a = near && i >= near ? -left[i - near] : 0, b = far && i >= far ? -right[i - far] : 0;
    let sum = 0;
    for (let k = 0; k < steps; k++) {
      const f = squeeze > 0 ? stiff * squeeze ** power * clamp(1 + keeps * closing, 0.4, 1.8) : 0;
      sum += f; v -= (f / mass) * dt;
      closing = v - a - b - f * gives;
      squeeze += closing * dt;
    }
    force[i] = sum / steps;
    if (!Number.isFinite(force[i])) { force[i] = 0; end = i; break; }
    left[i] = force[i] * gives + b; right[i] = force[i] * gives + a;
    if (squeeze <= 0 && v <= 0) { end = i + 1; break; }
  }
  return force.subarray(0, end);
}

/**
 * What a thing is. `modes` are [times the note, how loud, seconds to -60 dB, how
 * the loudness and the seconds lean with the pitch (powers), how far apart its two
 * are (a share of the pitch; nothing is round)], said at the note `at`. `mallet` is its
 * head's kg, the seconds it lies on a rigid thing at 1 m/s and how that leans with the
 * pitch, and Hertz's power. `even` is how much harder a player strikes what is higher (a power). `body` is what is knocked along with it: Hz, seconds, level.
 */
export const THINGS = {
  // Rosewood arched until its overtones are two octaves and a third over that up, a tube under each bar.
  marimba: { at: 60, even: 0.6, modes: [[1, 1, 3.81, 0, 1.24], [3.95, 0.582, 0.525, 0.263, 1.04], [9.8, 2.94, 0.194, -0.566, 0.552], [16.5, 1.66, 0.109, 0.163, 0.901]], mallet: [0.03, 0.00101, 0.06, 2.3], body: [[180, 0.163, 0.0105], [420, 0.179, 0.00641], [950, 0.145, 0.0356]], trim: -7.5 },
  // Aluminium, the same arch; a disc turns in the mouth of each tube and lets the note out twice a turn.
  vibraphone: { at: 60, even: 0.2, modes: [[1, 1, 13.5, 0, 0.454], [3.98, 0.126, 3.29, 0.0037, 0.862], [9.9, 4, 0.619, -0.69, 1.15], [17, 0.882, 1.27, -1.6, 1.49]], mallet: [0.03, 6.41e-4, -0.0946, 2], body: [[240, 0.119, 0.00473], [900, 0.197, 0.0372]], stops: 0.12, motor: 0.32, trim: -7.9 },
  // Plain steel bars: a free beam's modes.
  glockenspiel: { at: 84, modes: [[1, 1, 6.01, 0, 0.586], [2.72, 0.124, 1.24, 1.4, 1.36], [5.2, 0.496, 0.6, 1.6, 0.137], [8.4, 0.414, 0.958, 1.05, 0.25], [12.2, 0.3, 0.631, 1.6, 0.246]], mallet: [0.012, 1.18e-4, 0.469, 1.5], body: [[700, 0.0391, 0.0139], [2100, 0.0315, 0.0929]], trim: -8.2 },
  // Rosewood again, arched less: its overtone is a twelfth, its mallet hard.
  xylophone: { at: 72, even: 0.6, modes: [[1, 1, 1.3, 0, 0.945], [3, 0.25, 0.283, -0.192, 0.95], [6.1, 4, 0.0901, -1.43, 0.739], [9.6, 0.436, 0.0828, -1.26, 0.644]], mallet: [0.025, 1.79e-4, 0.131, 1.6], body: [[300, 0.0258, 0.0421], [820, 0.0916, 0.0225], [1700, 0.0743, 0.0709]], trim: -3.9 },
  // Rough bars over gourds, each with a web on a hole that slaps when it is loud.
  balafon: { at: 60, even: 0.5, modes: [[1, 1, 1.17, 0, 0.382], [2.9, 0.43, 0.434, -0.8, -0.158], [5.6, 0.332, 0.574, -0.345, 0.0314], [9.2, 4, 0.112, 0.13, 1]], mallet: [0.03, 3.52e-4, 0.03, 1.8], body: [[210, 0.0109, 0.152], [530, 0.0643, 0.0628], [1250, 0.409, 0.142]], buzz: 0.35, trim: -6 },
  // The teeth of a steel comb: rods held at one end, plucked by a pin, on a small box.
  musicbox: { at: 84, modes: [[1, 1, 3, 0, 0.7, 0.0004], [2.002, 0.05, 1.5, 0, 0.7], [6.27, 0.3, 0.6, 0, 0.6], [17.5, 0.16, 0.15, 0, 0.5]], mallet: [0.004, 0.0001, 0, 1.5], body: [[620, 0.03, 0.03], [1450, 0.03, 0.05], [2900, 0.02, 0.05]], trim: -4.3 },
  // A steel drum's dent, hammered until its next modes are its octave and twelfth: they take over from it.
  steelpan: { at: 66, modes: [[1, 1, 1.1, 0, 0.5, 0.0008], [2.003, 0.7, 0.9, 0, 0.5, 0.001], [3.01, 0.25, 0.5, 0, 0.5], [4.02, 0.2, 0.4, 0, 0.5], [5.13, 0.08, 0.25, 0, 0.5], [6.9, 0.05, 0.18, 0, 0.5]], late: [0, 0.018, 0.012, 0.01], mallet: [0.025, 0.0011, -0.3, 2.2], body: [[340, 0.12, 0.02], [760, 0.1, 0.02], [1500, 0.08, 0.02]], trim: 1.2 },
  // A brass tube struck at its cap. The note is not one of its modes: an ear hears it in the third to fifth, which lie at 2, 3 and 4 of it.
  tubular: { at: 66, even: 0.4, modes: [[0.63, 0.06, 5.18, 0, -0.2], [1.23, 0.115, 13.4, 0.8, -0.2, 6e-4], [2, 0.414, 19.9, -0.117, 1, 5e-4], [2.95, 0.809, 10.5, -0.407, 1, 4e-4], [4.05, 1.16, 4.51, -0.562, 1, 3e-4], [5.3, 0.532, 3.12, -0.8, 1], [6.65, 0.598, 2.21, -0.8, 1], [8.1, 0.42, 1.55, -0.8, 1], [9.7, 0.625, 1.38, -0.8, 1], [11.4, 0.469, 1.07, -0.8, 1], [13.3, 0.342, 1.23, 0.235, 0.909], [15.2, 0.619, 0.915, 0.8, 0.298]], mallet: [0.2, 3.67e-4, 0.335, 1.8], body: [[900, 0.6, 0.0476], [2400, 0.0134, 0.00993]], trim: -10.9 },
  // A founder's five (hum, prime, tierce, quint, nominal) and the rim's row over them (two bells of Szeged's cathedral).
  churchbell: { at: 60, modes: [[0.5, 0.35, 26, 0, 1, 0.0012], [1, 0.25, 9.6, 0, 1, 0.001], [1.19, 0.25, 11.4, 0, 1, 0.003], [1.5, 0.04, 4.5, 0, 1], [2, 1, 8, 0, 1, 0.0008], [2.63, 0.063, 4.6, 0, 1], [3, 0.31, 5.7, 0, 1, 0.0006], [4.16, 0.35, 4.6, 0, 1, 0.0006], [5.42, 0.31, 3.4, 0, 1], [6.76, 0.1, 2.5, 0, 1], [8.15, 0.063, 1.8, 0, 1]], mallet: [8, 0.0016, -1, 3], trim: -10.3 },
  // A bowl beaten by hand: every mode a pair that beats (three bowls measured).
  bowl: { at: 60, modes: [[1, 1, 26, 0, 0.5, 0.008], [2.82, 0.6, 19, 0, 0.5, 0.005], [5.26, 0.4, 11, 0, 0.5, 0.004], [8.2, 0.25, 7.7, 0, 0.5, 0.003], [11.6, 0.15, 4, 0, 0.5, 0.003]], mallet: [0.05, 0.0014, -0.3, 2.2], trim: -11.7 },
  saron: { at: 72, modes: [[1, 1, 3.2, 0, 0.6, 0.004], [2.71, 0.35, 1.2, 0, 0.6], [5.2, 0.2, 0.5, 0, 0.6], [8.4, 0.1, 0.25, 0, 0.5]], mallet: [0.12, 0.00035, 0, 1.5], body: [[260, 0.06, 0.05], [640, 0.05, 0.04]], stops: 0.1, pair: 5, trim: -0.5 },
  bonang: { at: 72, modes: [[1, 1, 1.5, 0, 0.5, 0.002], [2.42, 0.3, 0.6, 0, 0.5], [3.2, 0.16, 0.4, 0, 0.5], [4.6, 0.09, 0.25, 0, 0.5]], mallet: [0.08, 0.0011, -0.3, 2], body: [[400, 0.05, 0.03]], pair: 4, trim: 2.8 },
  kempul: { at: 55, modes: [[1, 1, 3.5, 0, 0.5, 0.005], [2.02, 0.4, 1.6, 0, 0.5, 0.003], [2.9, 0.16, 0.9, 0, 0.5], [4.3, 0.06, 0.5, 0, 0.5]], mallet: [0.25, 0.003, -0.5, 2.5], trim: -3.6 },
};
/** How hard a mallet comes at full loudness (m/s). */
const SPEED = 3;

function mallet([mass, contact, lean, power], times, vel) {
  const lies = contact * times ** lean;
  return { speed: SPEED * vel, mass, power, stiff: ((power + 1) * mass) / (2 * (lies / 2.9) ** (power + 1)), keeps: 0.2, longest: 0.02 };
}

/** One of `THINGS`, a bar a note: struck again it is the same bar, and what rings goes on. */
const struck = (kind, how, fixed) => {
  const { ring = 1, hard = 1, motor = 5.2, pedal = false, wide = 0.5, own: built = {}, ...strip } = how;
  return player(({ rate }) => {
    const it = { ...THINGS[kind], ...built }, bars = [], body = new Bank(8), knocks = new Float64Array(4096), grain = new Noise(kind.length);
    const [a, b] = [new Float64Array(4096), new Float64Array(4096)];
    for (const [f, t, loud] of it.body ?? []) body.add(rate, f, t, 1, loud * (1 + 0.3 * own(f)), loud * (1 - 0.3 * own(f)));
    const base = hz(it.at), damped = pedal ? 0 : it.stops;
    let [turns, quiet] = [0, 1e9];
    const make = (m) => {
      const f = hz(m), times = f / base, pan = clamp((m - it.at) / 40, -0.6, 0.6) * wide, tube = it.motor ? new Bank(4) : null, bank = new Bank(40);
      it.modes.forEach(([ratio, loud, secs, gl, rl, apart = 0], k) => {
        const side = clamp(pan + 0.25 * wide * own(m, k + 3), -0.8, 0.8), gain = loud * times ** gl * (1 + 0.15 * own(m, k + 20));
        const at = f * ratio * (k && !apart ? 1 + 0.004 * own(m, k + 40) : 1), rings = secs * times ** -rl * ring * (1 + 0.12 * own(m, k + 60));
        const to = k === 0 && tube ? tube : bank;
        const pair = (at, gain) => {
          if (!apart) to.add(rate, at, rings, 1, gain * (1 - side), gain * (1 + side));
          else { to.add(rate, at * (1 - apart * 0.3), rings, 1, gain * 0.68 * (1 - side), gain * 0.68 * (1 + side)); to.add(rate, at * (1 + apart * 0.7), rings * 0.85, 1, gain * 0.32 * (1 + side), gain * 0.32 * (1 - side)); }
          // (What comes into a mode from another grows before it dies.)
          if (it.late?.[k]) to.add(rate, at, it.late[k] * 6.9, -1, gain * 0.9 * (1 - side), gain * 0.9 * (1 + side));
        };
        if (it.pair) { pair(at - it.pair / 2, gain * 0.55); pair(at + it.pair / 2, gain * 0.45); } else pair(at, gain);
      });
      return { m, bank, tube, times, damped: false, force: null, at: 0, left: 0, held: false };
    };
    return {
      note(e) {
        const vel = clamp(e.vel, 0.02, 1);
        // (One a hand was laid on dies away by itself, and its bar is taken anew.)
        let bar = bars.find((b) => b.m === e.midi && !b.damped);
        if (!bar) bars.push((bar = make(e.midi)));
        const id = (e.f % 9973) + e.midi;
        const [mass, contact, lean, power] = it.mallet;
        const force = blow(mallet([mass, (contact / hard) * (1 + 0.12 * own(id, 1)), lean, power], bar.times, vel), rate);
        // (What rings short is struck a little harder, that no end of the keys is lost: `even`.)
        const by = bar.times ** (it.even ?? 0) / (rate * mass * SPEED * 1.8);
        for (let i = 0; i < force.length; i++) force[i] *= by;
        // (No stroke lands where the last did.)
        for (const bank of [bar.bank, bar.tube]) if (bank) for (let k = 1; k < bank.n; k++) bank.push[k] = Math.sign(bank.push[k]) * (1 + 0.22 * own(id, k + 5));
        Object.assign(bar, { force, at: 0, left: e.n, held: true });
        if (bars.length > 28) { const old = bars.find((b) => !b.damped); if (old && old !== bar) { old.damped = true; old.bank.damp(rate, 0.15); old.tube?.damp(rate, 0.15); } }
      },
      run(L, R, from, to) {
        const n = to - from;
        let [any, kept] = [false, 0];
        turns = (turns + (motor * n) / rate) % 1;
        for (const bar of bars) {
          const { force, bank, tube } = bar;
          if (bar.at < force.length) { any = true; const k = Math.min(n, force.length - bar.at); for (let i = 0; i < k; i++) knocks[i] += force[bar.at + i] * (1 + 0.8 * grain.next()); }
          bank.run(force, bar.at, L, R, from, to);
          if (tube) {
            a.fill(0, 0, n); b.fill(0, 0, n);
            tube.run(force, bar.at, a, b, 0, n);
            const g0 = 1 - it.motor * (1 + sine(turns + 1 - (motor * n) / rate)), g1 = 1 - it.motor * (1 + sine(turns));
            for (let i = 0; i < n; i++) { const g = g0 + ((g1 - g0) * i) / n; L[from + i] += a[i] * g; R[from + i] += b[i] * g; }
          }
          if (it.buzz) this.slaps(bar, L, R, from, to);
          bar.at += n;
          if (bar.held && (bar.left -= n) <= 0) { bar.held = false; if (damped) { bar.damped = true; bank.damp(rate, damped, 3000); tube?.damp(rate, damped); } }
          if ((bar.at & 2047) < n && bar.at > force.length) { bank.rest(); tube?.rest(); }
          if (bank.n || tube?.n) bars[kept++] = bar;
        }
        bars.length = kept;
        if (body.n && (any || quiet < rate * 0.6)) { quiet = any ? 0 : quiet + n; body.run(knocks, 0, L, R, from, to); knocks.fill(0, 0, n); }
      },
      /** A web over a hole in the gourd: lifted by its sound, it slaps back on the wood. */
      slaps(bar, L, R, from, to) {
        const { re, im } = bar.bank, [c, s] = [bar.bank.c[0], bar.bank.s[0]];
        if (!bar.bank.n) return;
        // (It hears the bar's lowest mode: where that was in this stretch is worked back from where it is.)
        let [x, y] = [re[0], im[0]];
        for (let i = to - 1; i >= from; i--) {
          const over = Math.abs(y) - 0.16, z = over > 0 ? Math.min(over, 0.5) * it.buzz * (0.6 + 0.4 * grain.next()) * (y > 0 ? 1 : -0.4) : 0;
          L[i] += z; R[i] += z;
          const m = c * c + s * s, u = (c * x + s * y) / m;
          y = (c * y - s * x) / m; x = u;
        }
      },
    };
  }, { trim: THINGS[kind].trim, ...fixed, ...strip });
};

const of = (kind, fixed) => (how = {}) => struck(kind, how, fixed);
export const marimba = of("marimba", { octave: 4, level: -5, room: -15 });
/** Its motor turns `motor` times a second (0: the discs stand open). With `pedal` nothing is damped. */
export const vibraphone = ({ motor = 5.2, ...how } = {}) => struck("vibraphone", { motor, ...how, ...(motor ? {} : { own: { motor: 0, ...how.own } }) }, { octave: 4, level: -6, room: -13 });
export const glockenspiel = of("glockenspiel", { octave: 6, level: -9, room: -14 });
export const xylophone = of("xylophone", { octave: 5, level: -7, room: -15 });
export const balafon = of("balafon", { octave: 4, level: -6, room: -16 });
export const musicbox = of("musicbox", { octave: 6, level: -7, room: -14, loose: 0.006 });
export const steelpan = of("steelpan", { octave: 5, level: -6, room: -15 });
export const tubular = of("tubular", { octave: 4, level: -8, room: -11 });
export const churchbell = of("churchbell", { octave: 3, level: -7, room: -9 });
export const bowl = of("bowl", { octave: 4, level: -7, room: -12 });
export const saron = of("saron", { octave: 5, level: -7, room: -15 });
export const bonang = of("bonang", { octave: 5, level: -7, room: -15 });
export const kempul = of("kempul", { octave: 3, level: -6, room: -14 });

// ---- Gongs ----

/**
 * A plate so thin that it stretches as it swings. What brings it back grows with the
 * cube of its swing, and that cube is what sets its higher modes going: struck
 * softly it hums, struck hard its energy climbs and the whole plate comes alight a
 * while after the stroke. Three crowds of modes, each driven by the cube of the ones under it.
 */
export const PLATES = {
  // A flat tam-tam with no pitch: its size is its note. Crowds: how many, from and to (times the note), seconds at each end.
  tamtam: { crowds: [[22, 1, 9, 15, 14.6], [36, 8, 36, 7.59, 20], [60, 32, 190, 1, 0.502]], drive: [0.0367, 0.00568], loud: [1.15, 0.927, 4.55], taps: 5.69e-5, glide: 0, mallet: [1, 0.00377, 0, 2.4], trim: -11.4 },
  // A bossed one: its maker tunes the second to the octave, and two more lie near its twelfth over that (a Thai gong's, measured). It sinks to its note as it calms.
  gong: { tuned: [[1, 1, 22], [1.6, 0.142, 8.09], [2, 0.471, 6.4], [2.05, 0.866, 0.7], [2.09, 1.21, 3.56], [2.6, 0.113, 8.83], [5.19, 0.263, 5.23], [6, 3, 2.36], [6.28, 1.34, 3.34], [6.48, 1.25, 0.7], [6.79, 3, 0.7], [7.54, 0.988, 0.7]], crowds: [[0, 1, 1, 1, 1], [26, 7, 20, 1.5, 0.9], [30, 18, 50, 1, 0.5]], drive: [0.0391, 0.00478], loud: [1, 0.584, 1.72], taps: 0.00175, glide: 0.012, mallet: [0.6, 0.00118, 0, 2.4], trim: -20.1 },
};
const plate = (kind, how, fixed) => {
  const { hard = 1, ring = 1, own: built = {}, ...strip } = how;
  return player(({ rate }) => {
    const it = { ...PLATES[kind], ...built }, plates = [];
    const buf = [0, 1, 2, 3].map(() => new Float64Array(4096));
    const make = (m) => {
      const f = hz(m), banks = it.crowds.map(([n]) => new Bank(Math.max(32, n + 4)));
      for (const [k, [ratio, loud, secs]] of (it.tuned ?? []).entries()) for (const s of [-1, 1]) banks[0].add(rate, f * ratio * (1 + s * 0.0016 * (k ? own(k, 3) : 1)), secs * ring, 1, loud * (0.5 + 0.2 * s), loud * (0.5 - 0.2 * s));
      it.crowds.forEach(([n, from, to, first, last], b) => {
        for (let k = 0; k < n; k++) {
          // (A plate has as many modes in every hundred hertz: they lie ever closer to the ear.)
          const x = (k + 0.5 + 0.45 * own(k, b + 11)) / n, y = x ** 0.8, side = 0.7 * own(k, b + 31), loud = (it.loud[b] / Math.sqrt(n)) * (1 + 0.5 * own(k, b + 51));
          banks[b].add(rate, f * from * (to / from) ** (b ? y : x), first * (last / first) ** x * ring * (1 + 0.3 * own(k, b + 71)), 1 + 0.4 * own(k, b + 91), loud * (1 - side), loud * (1 + side));
        }
      });
      const low = banks[0], turns = Float64Array.from({ length: low.n }, (_, k) => Math.atan2(low.s[k], low.c[k])), keeps = Float64Array.from({ length: low.n }, (_, k) => Math.hypot(low.s[k], low.c[k]));
      return { m, banks, turns, keeps, force: null, at: 0, strain: 0 };
    };
    return {
      note(e) {
        let one = plates.find((p) => p.m === e.midi);
        if (!one) plates.push((one = make(e.midi)));
        const vel = clamp(e.vel, 0.02, 1), [mass, contact, lean, power] = it.mallet;
        const force = blow({ ...mallet([mass, (contact / hard) * (1 + 0.1 * own(e.f % 9973, 1)), lean, power], 1, vel), longest: 0.04 }, rate);
        for (let i = 0; i < force.length; i++) force[i] /= rate * mass * SPEED * 1.8;
        Object.assign(one, { force, at: 0 });
      },
      run(L, R, from, to) {
        const n = to - from, [a, b, x, y] = buf;
        let kept = 0;
        for (const one of plates) {
          const [low, mid, high] = one.banks;
          if (it.glide) {
            const by = 1 + it.glide * one.strain;
            for (let k = 0; k < Math.min(low.n, one.turns.length); k++) { low.c[k] = one.keeps[k] * Math.cos(one.turns[k] * by); low.s[k] = one.keeps[k] * Math.sin(one.turns[k] * by); }
          }
          a.fill(0, 0, n); b.fill(0, 0, n);
          low.run(one.force, one.at, a, b, 0, n);
          let e = 0;
          for (let i = 0; i < n; i++) { const v = (a[i] + b[i]) * 0.5; e += v * v; x[i] = (it.drive[0] * v * v * v) / (1 + 2 * v * v) + (one.at + i < one.force.length ? one.force[one.at + i] * it.taps : 0); L[from + i] += a[i]; R[from + i] += b[i]; a[i] = v * 0.3; b[i] = 0; }
          one.strain += (Math.min(1.5, (e / n) * 4) - one.strain) * 0.06;
          y.fill(0, 0, n);
          const c = buf[1]; c.fill(0, 0, n);
          mid.run(x, 0, y, c, 0, n);
          for (let i = 0; i < n; i++) { L[from + i] += y[i]; R[from + i] += c[i]; const v = (y[i] + c[i]) * 1.5 + a[i]; x[i] = (it.drive[1] * v * v * v) / (1 + 2 * v * v); }
          high.run(x, 0, L, R, from, to);
          one.at += n;
          const hot = e / n > 1e-9 || one.at < one.force.length;
          if (hot || one.at % 4096 >= n || mid.rest() || high.rest()) plates[kept++] = one;
        }
        plates.length = kept;
      },
    };
  }, { trim: PLATES[kind].trim, ...fixed, ...strip });
};
/** A flat gong of no one pitch: the lower its note the bigger it is. */
export const tamtam = (how = {}) => plate("tamtam", how, { octave: 2, level: -7, room: -9 });
/** A bossed gong, which has one. */
export const gong = (how = {}) => plate("gong", how, { octave: 2, level: -7, room: -10 });
