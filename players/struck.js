// What rings when it is struck. A thing has modes, each a sine that dies at its
// own pace; a mallet is a mass on a spring that stiffens as it is squeezed, and
// its push over the moment it lies there is what drives them all. So a soft
// mallet, long on the bar, cannot ring a high mode, and a harder stroke is
// brighter: nothing scales a mode by hand.

import { Noise, Poly, clamp, hz, keep, player, sine } from "./dsp.js";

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
    this.n = 0; this.all = 0; this.most = most;
    this.sets = ["c", "s", "re", "im", "push", "l", "r", "base"].map((k) => (this[k] = new Float64Array(most + 4)));
  }
  /** A mode at `f` Hz that falls 60 dB in `t60` s, moved by as much as `push`, heard by `l` and `r`. */
  add(rate, f, t60, push, l, r) {
    if (this.n >= this.most || !(f > 0 && f < rate * 0.46)) return;
    const k = this.n++, w = (2 * Math.PI * f) / rate, m = keep(Math.max(1e-4, t60) / 6.907755, rate);
    this.c[k] = m * Math.cos(w); this.s[k] = m * Math.sin(w);
    this.re[k] = this.im[k] = 0;
    this.push[k] = this.base[k] = push; this.l[k] = l; this.r[k] = r;
    this.all = this.n;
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
  /** Lays the modes too faint to be heard to sleep, behind the ones that ring. Whether any rings. */
  rest(still = 1e-9) {
    const { re, im, l, r, sets } = this;
    for (let k = this.n - 1; k >= 0; k--) {
      if ((re[k] * re[k] + im[k] * im[k]) * (l[k] * l[k] + r[k] * r[k]) > still) continue;
      const j = --this.n;
      re[k] = im[k] = 0;
      for (const x of sets) { const y = x[k]; x[k] = x[j]; x[j] = y; }
    }
    return this.n > 0;
  }
  /** What rings, `by` times as much. */
  hush(by) { for (let k = 0; k < this.n; k++) { this.re[k] *= by; this.im[k] *= by; } }
  /** Struck: what slept can ring again. No stroke lands where the last did: each mode is moved up to `by` more or less. */
  wake(by, id) {
    this.n = this.all;
    for (let k = 0; k < this.n; k++) this.push[k] = this.base[k] * (1 + by * own(id, k + 5));
  }
  /** Rings on, pushed by `x` from its `at`th (while it lasts), added to `L` and `R`. */
  run(x, at, L, R, from, to) {
    if (x && at < x.length) { const mid = Math.min(to, from + x.length - at); this.driven(x, at - from, L, R, from, mid); from = mid; }
    if (from < to) this.free(L, R, from, to);
  }
  // (Four at a time: the machine does them side by side. Past the last are only sleepers, or nothing.)
  driven(x, o, L, R, from, to) {
    const { c, s, re, im, push, l, r, n } = this;
    for (let k = 0; k < n; k += 4) {
      const c0 = c[k], s0 = s[k], p0 = push[k], l0 = l[k], r0 = r[k], c1 = c[k + 1], s1 = s[k + 1], p1 = push[k + 1], l1 = l[k + 1], r1 = r[k + 1];
      const c2 = c[k + 2], s2 = s[k + 2], p2 = push[k + 2], l2 = l[k + 2], r2 = r[k + 2], c3 = c[k + 3], s3 = s[k + 3], p3 = push[k + 3], l3 = l[k + 3], r3 = r[k + 3];
      let a0 = re[k], b0 = im[k], a1 = re[k + 1], b1 = im[k + 1], a2 = re[k + 2], b2 = im[k + 2], a3 = re[k + 3], b3 = im[k + 3];
      for (let i = from; i < to; i++) {
        const v = x[i + o], x0 = c0 * a0 - s0 * b0 + p0 * v, x1 = c1 * a1 - s1 * b1 + p1 * v, x2 = c2 * a2 - s2 * b2 + p2 * v, x3 = c3 * a3 - s3 * b3 + p3 * v;
        b0 = s0 * a0 + c0 * b0; b1 = s1 * a1 + c1 * b1; b2 = s2 * a2 + c2 * b2; b3 = s3 * a3 + c3 * b3;
        a0 = x0; a1 = x1; a2 = x2; a3 = x3;
        L[i] += b0 * l0 + b1 * l1 + b2 * l2 + b3 * l3; R[i] += b0 * r0 + b1 * r1 + b2 * r2 + b3 * r3;
      }
      re[k] = a0; im[k] = b0; re[k + 1] = a1; im[k + 1] = b1; re[k + 2] = a2; im[k + 2] = b2; re[k + 3] = a3; im[k + 3] = b3;
    }
  }
  free(L, R, from, to) {
    const { c, s, re, im, l, r, n } = this;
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

/** A place for one block of sound (the engine asks for no more than 128 frames at once). */
export const block = () => new Float64Array(128);

/**
 * The keys, bars or strings of an instrument that sound: each a bank of modes, the push of its last
 * stroke, and whether it is still held. A note may be several (`part`): a harpsichord's strings, a
 * vibraphone's bar and what its tube hears. `make(m, part, event)` gives one, still: `{ bank, ... }`.
 * `damper(m)` says how soon it dies once let go of: seconds to -60 dB, and the pitch (Hz) over which
 * sooner; or nothing, if it has none. `lands()` is told when one falls. With `pedal` they wait for the next chord.
 */
export class Keys {
  constructor(rate, { make, damper = () => null, lands = () => {}, pedal = false }) {
    Object.assign(this, { rate, make, damper, lands, pedal });
    this.all = []; this.last = -Infinity;
  }
  /** Before the strokes of a chord at frame `f`: the pedal comes up for a moment. Whether it did. */
  chord(f) {
    const up = this.pedal && f - this.last > 0.03 * this.rate;
    this.last = f;
    if (up) for (const key of this.all) if (!key.held) this.fall(key);
    return up;
  }
  /** Strikes a note with the push that `force(key)` gives; no mode is met twice alike, but `by` more or less. */
  strike(e, force, by, part = 0) {
    let key = this.all.find((k) => k.m === e.midi && k.part === part && !k.off);
    if (!key) this.all.push((key = { ...this.make(e.midi, part, e), m: e.midi, part, off: false }));
    Object.assign(key, { force: force(key), at: 0, left: e.n, held: true });
    key.bank.wake(by, (e.f % 9973) + e.midi + part);
  }
  stop(key, damper) { key.off = true; key.bank.damp(this.rate, ...damper); }
  fall(key) {
    const damper = !key.off && this.damper(key.m);
    if (damper) { this.stop(key, damper); this.lands(); }
  }
  /** `n` frames have been played: who was held long enough is let go of, and who is silent is forgotten. */
  pass(n) {
    let kept = 0;
    for (const key of this.all) {
      key.at += n;
      if (key.held && (key.left -= n) <= 0) { key.held = false; if (!this.pedal) this.fall(key); }
      if (key.at >= key.force.length && (key.at & 1023) < n) key.bank.rest();
      if (key.bank.n) this.all[kept++] = key;
    }
    this.all.length = kept;
  }
}

/** A thud or a click: noise behind a gate that shuts by `fades` a sample, `open` how much of its top gets through. */
export class Tap {
  constructor(seed, open, fades) { this.noise = new Noise(seed); this.open = open; this.fades = fades; this.level = this.y = 0; }
  hit(level) { this.level = Math.max(this.level, level); }
  next() { this.y += (this.noise.next() * this.level - this.y) * this.open; this.level *= this.fades; return this.y; }
}

/** What is knocked along: a board, a case, a frame. Resonances (Hz, seconds to -60 dB, level), `wide` how unlike its sides are; it sleeps once a knock is 90 dB down. */
export class Case {
  constructor(rate, modes, { wide = 0.3, tap = null } = {}) {
    this.bank = new Bank(modes.length); this.knocks = block(); this.tap = tap;
    for (const [f, t, a] of modes) this.bank.add(rate, f, t, 1, a * (1 + wide * own(f)), a * (1 - wide * own(f)));
    this.long = 1.5 * rate * Math.max(0, ...modes.map(([, t]) => t)); this.since = Infinity;
  }
  /** A stroke's push reaches it, `by` times as hard; with `grain`, roughly. */
  knock({ force, at }, n, by, grain = null) {
    if (at >= force.length) return;
    this.since = 0;
    for (let i = 0, k = Math.min(n, force.length - at); i < k; i++) this.knocks[i] += force[at + i] * by * (grain ? 1 + 0.8 * grain.next() : 1);
  }
  run(L, R, from, to) {
    const { knocks, tap } = this;
    if (tap?.level > 1e-7) { this.since = 0; for (let i = 0; i < to - from; i++) knocks[i] += tap.next(); }
    if (this.since > this.long) return;
    this.since += to - from;
    this.bank.run(knocks, 0, L, R, from, to);
    knocks.fill(0);
  }
}

/** The longest a mallet stays (s). */
const LONGEST = 0.03;
/**
 * The push of a mallet (N, a sample each) that comes at `speed` m/s: `mass` kg
 * on a spring of `stiff` N/m^power (Hertz) that keeps some of what squeezes it
 * (`keeps`, s/m). What it meets gives way by `gives` m/s a newton. On a string
 * the push runs off both ways and comes back turned over from the near end after
 * `near` samples and from the far one after `far`.
 */
export function blow({ speed, mass, stiff, power, keeps = 0.1, gives = 0, near = 0, far = 0 }, rate) {
  const n = Math.ceil(LONGEST * rate), force = new Float64Array(n), steps = 24, dt = 1 / (rate * steps);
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
 * are (a share of the pitch; nothing is round; under 0 they set out against each other, and the mode swells before it dies)], said at the note `at`. `mallet` is its
 * head's kg, the seconds it lies on a rigid thing at 1 m/s and how that leans with the
 * pitch, and Hertz's power. `even` is how much harder a player strikes what is higher (a power). `body` is what is knocked along with it: Hz, seconds, level.
 */
const THINGS = {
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
  // The teeth of a steel comb: rods held at one end, plucked by a pin, on a small box. Nearly a pure note each, its octave and twelfth
  // 20 to 45 dB under it (the box does not follow it evenly), and the high ones soon gone (a box measured at eight teeth: 3 to 4 s at 1 kHz, 0.8 at 2.2).
  musicbox: { at: 84, modes: [[1, 1, 3.4, 0, 1.5, 0.0004], [2.002, 0.05, 2.2, 0, 1.3], [3.004, 0.018, 1.8, 0, 1.2], [6.27, 0.16, 0.5, 0, 0.6], [17.5, 0.1, 0.12, 0, 0.5]], mallet: [0.004, 0.0001, 0, 1.5], body: [[620, 0.03, 0.03], [1450, 0.03, 0.05], [2900, 0.02, 0.05]], trim: -3.4 },
  // A steel drum's dent, hammered until its next modes are its octave and twelfth: they take over from it.
  steelpan: { at: 66, modes: [[1, 1, 1.1, 0, 0.5, 0.0008], [2.003, 0.7, 0.9, 0, 0.5, 0.001], [3.01, 0.25, 0.5, 0, 0.5], [4.02, 0.2, 0.4, 0, 0.5], [5.13, 0.08, 0.25, 0, 0.5], [6.9, 0.05, 0.18, 0, 0.5]], late: [0, 0.018, 0.012, 0.01], mallet: [0.025, 0.0011, -0.3, 2.2], body: [[340, 0.12, 0.02], [760, 0.1, 0.02], [1500, 0.08, 0.02]], trim: 1.2 },
  // A brass tube struck at its cap. The note is not one of its modes: an ear hears it in the third to fifth, which lie at 2, 3 and 4 of it.
  tubular: { at: 66, even: 0.4, modes: [[0.63, 0.06, 5.18, 0, -0.2], [1.23, 0.115, 13.4, 0.8, -0.2, 6e-4], [2, 0.414, 19.9, -0.117, 1, 5e-4], [2.95, 0.809, 10.5, -0.407, 1, 4e-4], [4.05, 1.16, 4.51, -0.562, 1, 3e-4], [5.3, 0.532, 3.12, -0.8, 1], [6.65, 0.598, 2.21, -0.8, 1], [8.1, 0.42, 1.55, -0.8, 1], [9.7, 0.625, 1.38, -0.8, 1], [11.4, 0.469, 1.07, -0.8, 1], [13.3, 0.342, 1.23, 0.235, 0.909], [15.2, 0.619, 0.915, 0.8, 0.298]], mallet: [0.2, 3.67e-4, 0.335, 1.8], body: [[900, 0.6, 0.0476], [2400, 0.0134, 0.00993]], trim: -10.9 },
  // A founder's five (hum, prime, tierce, quint, nominal) and the rim's row over them (two bells of Szeged's cathedral).
  churchbell: { at: 60, modes: [[0.5, 0.35, 26, 0, 1, 0.0012], [1, 0.25, 9.6, 0, 1, 0.001], [1.19, 0.25, 11.4, 0, 1, 0.003], [1.5, 0.04, 4.5, 0, 1], [2, 1, 8, 0, 1, 0.0008], [2.63, 0.063, 4.6, 0, 1], [3, 0.31, 5.7, 0, 1, 0.0006], [4.16, 0.35, 4.6, 0, 1, 0.0006], [5.42, 0.31, 3.4, 0, 1], [6.76, 0.1, 2.5, 0, 1], [8.15, 0.063, 1.8, 0, 1]], mallet: [8, 0.0016, -1, 3], trim: -10.3 },
  // A bowl beaten by hand: every mode a pair that beats (three bowls measured).
  bowl: { at: 60, modes: [[1, 1, 26, 0, 0.5, 0.008], [2.82, 0.6, 19, 0, 0.5, 0.005], [5.26, 0.4, 11, 0, 0.5, 0.004], [8.2, 0.25, 7.7, 0, 0.5, 0.003], [11.6, 0.15, 4, 0, 0.5, 0.003]], mallet: [0.05, 0.0014, -0.3, 2.2], trim: -11.7 },
  // A bell with no flare, swung at by a log: a crash of the whole shell, then a few low modes that ring for half a minute. Its two halves
  // are not alike, so each is a pair that beats, and the lowest swells for three seconds (Chomei-ji's bell, measured; Hojobo's lie at 1, 2.19 and 2.75: Nakanishi and others, 2004).
  templebell: { at: 50, modes: [[1, 1.4, 34, 0, 0.7, -0.001], [2.36, 0.525, 26, 0, 0.7, 0.0012], [2.91, 0.477, 6, 0, 0.7, 0.0095], [3.24, 0.15, 7.3, 0, 0.7, 0.0053], [3.34, 0.586, 9.5, 0, 0.7], [5.71, 0.2, 8, 0, 0.6], [5.98, 0.124, 6, 0, 0.6], [7.21, 0.135, 5, 0, 0.6, 0.003], [7.56, 0.233, 4, 0, 0.6], [9.6, 0.226, 2, 0, 0.6], [12.1, 0.173, 1.4, 0, 0.6], [15.3, 0.237, 1, 0, 0.6], [19.4, 0.293, 0.7, 0, 0.5], [24.6, 0.385, 0.5, 0, 0.5], [31, 0.628, 0.4, 0, 0.5], [39, 0.308, 0.3, 0, 0.5], [48, 0.0123, 0.25, 0, 0.5]], mallet: [10, 3.73e-4, -0.7, 1.5], body: [[310, 0.25, 0.982], [900, 0.5, 0.058], [2300, 0.5, 0.191]], trim: -15.5 },
  // The gamelan's, as eight microphones round each heard them (Hohl, Graz 2008). A bronze slab: three partials as loud as each other,
  // the upper two gone in two seconds while the note rings on.
  saron: { at: 78, modes: [[1, 1, 14, 0, 0.6, 0.0006], [2, 0.12, 3, 0, 0.6], [2.43, 0.15, 2.2, 0, 0.6], [2.58, 0.8, 2.2, 0, 0.6], [3, 0.08, 1.6, 0, 0.6], [3.23, 0.12, 1.5, 0, 0.6], [4, 0.06, 1.2, 0, 0.5], [4.67, 0.15, 1.2, 0, 0.5], [4.84, 0.6, 1.6, 0, 0.5]], mallet: [0.12, 0.00035, 0, 1.5], body: [[260, 0.06, 0.05], [640, 0.05, 0.04]], stops: 0.1, pair: 5, trim: -5.8 },
  // A kettle on cords: two more partials within a fifth of the note, the upper one loud at the stroke and soon gone.
  bonang: { at: 78, modes: [[1, 1, 3.2, 0, 0.6, 0.0015], [1.386, 0.3, 2.6, 0, 0.6], [1.508, 0.75, 0.7, 0, 0.6], [3.84, 0.2, 0.6, 0, 0.5], [4.07, 0.15, 0.5, 0, 0.5], [4.24, 0.12, 0.45, 0, 0.5]], mallet: [0.08, 0.0008, -0.3, 2], body: [[400, 0.05, 0.03]], pair: 4, trim: -1.3 },
  // A hanging gong: its second lies flat of the octave, and the octave its own swing makes beats with it.
  kempul: { at: 43, modes: [[1, 1, 9, 0, 0.5, 0.004], [1.917, 0.8, 6, 0, 0.5], [2, 0.22, 4.5, 0, 0.5], [5.8, 0.2, 2.4, 0, 0.5], [6.3, 0.16, 2, 0, 0.5], [6.67, 0.14, 1.8, 0, 0.5], [8.27, 0.1, 0.8, 0, 0.5], [8.85, 0.08, 0.7, 0, 0.5], [10.3, 0.06, 0.6, 0, 0.5]], mallet: [0.25, 0.003, -0.5, 2.5], trim: -8.6 },
};
/** How hard a mallet comes at full loudness (m/s). */
const SPEED = 3;

/** A mallet as `blow` wants it: how stiff it is follows from the seconds it lies on a rigid thing at 1 m/s. */
export function mallet([mass, contact, lean, power], times, vel) {
  const lies = contact * times ** lean;
  return { speed: SPEED * vel, mass, power, stiff: ((power + 1) * mass) / (2 * (lies / 2.9) ** (power + 1)), keeps: 0.2 };
}
/** What a stroke gives a thing `times` as high as the one its mallet is said for, against a full one. No two lie there as long. */
function stroke({ mallet: [mass, contact, lean, power], even = 0 }, times, e, hard, rate) {
  const lies = (contact / hard) * (1 + 0.12 * own((e.f % 9973) + e.midi, 1));
  // (What rings short is struck a little harder, that no end of the keys is lost: `even`.)
  const by = times ** even / (rate * mass * SPEED * 1.8);
  return blow(mallet([mass, lies, lean, power], times, clamp(e.vel, 0.02, 1)), rate).map((x) => x * by);
}

/**
 * The sines a mode is made of: how far off its pitch (of `apart`), how much of it, how long, and which way it sets out.
 * One; a pair that beats, as nothing is round; or a pair that sets out against each other, so that the mode swells before it dies.
 */
const [ONE, BEATS, SWELLS] = [[[0, 1, 1, 1]], [[-0.3, 0.68, 1, 1], [0.7, 0.32, 0.85, 1]], [[-0.5, 0.5, 1, 1], [0.5, 0.5, 0.93, -0.88]]];

/**
 * One of `THINGS`, a bar a note: struck again it is the same bar, and what rings goes on. With `pedal` nothing is damped;
 * a `motor` turns so many times a second (0: its discs stand open).
 */
const struck = (kind, fixed) => ({ ring = 1, hard = 1, motor = 5.2, pedal = false, wide = 0.5, ...strip } = {}) => player(({ rate }) => {
  const it = THINGS[kind], swings = motor ? it.motor ?? 0 : 0, base = hz(it.at), pairs = it.pair ? [[-it.pair / 2, 0.55], [it.pair / 2, 0.45]] : [[0, 1]];
  const box = new Case(rate, it.body ?? []), grain = new Noise(kind.length), web = new Noise(kind.length + 1), [a, b] = [block(), block()];
  // (What hangs under a bar, a tube or a gourd, hears its lowest mode alone: that is then a part of its own.)
  const parts = swings || it.buzz ? [0, 1] : [0];
  const make = (m, part) => {
    const f = hz(m), times = f / base, pan = clamp((m - it.at) / 40, -0.6, 0.6) * wide, bank = new Bank(40);
    it.modes.forEach(([ratio, loud, secs, gl, rl, apart = 0], k) => {
      if (parts.length > 1 && (k === 0) !== (part === 1)) return;
      const side = clamp(pan + 0.25 * wide * own(m, k + 3), -0.8, 0.8), gain = loud * times ** gl * (1 + 0.15 * own(m, k + 20));
      const at = f * ratio * (k && !apart ? 1 + 0.004 * own(m, k + 40) : 1), rings = secs * times ** -rl * ring * (1 + 0.12 * own(m, k + 60));
      const sines = !apart ? ONE : apart > 0 ? BEATS : SWELLS, late = it.late?.[k];
      const add = (f, t60, push, gain, side) => bank.add(rate, f, t60, push, gain * (1 - side), gain * (1 + side));
      for (const [way, share] of pairs) {
        sines.forEach(([off, much, long, push], j) => add((at + way) * (1 + Math.abs(apart) * off), rings * long, push, gain * share * much, j ? -side : side));
        // (What comes into a mode from another grows before it dies.)
        if (late) add(at + way, late * 6.9, -1, gain * share * 0.9, side);
      }
    });
    return { bank, times };
  };
  const bars = new Keys(rate, { make, damper: () => it.stops && !pedal && [it.stops, 3000] });
  let turns = 0;
  return {
    note(e) { for (const part of parts) bars.strike(e, ({ times }) => stroke(it, times, e, hard, rate), part ? 0.05 : 0.22, part); },
    run(L, R, from, to) {
      const n = to - from, was = turns;
      turns = (turns + (motor * n) / rate) % 1;
      const g0 = 1 - swings * (1 + sine(was)), g1 = 1 - swings * (1 + sine(turns));
      for (const bar of bars.all) {
        const { bank, force, at, part } = bar;
        if (!part) { box.knock(bar, n, 1, grain); bank.run(force, at, L, R, from, to); continue; }
        a.fill(0); b.fill(0);
        bank.run(force, at, a, b, 0, n);
        for (let i = 0; i < n; i++) {
          const g = g0 + ((g1 - g0) * i) / n, y = (a[i] + b[i]) / 2, over = it.buzz ? Math.min(Math.abs(y) - 0.16, 0.5) : 0;
          // A web over a hole in the gourd: lifted by its sound, it slaps back on the wood.
          const slap = over > 0 ? over * it.buzz * (0.6 + 0.4 * web.next()) * (y > 0 ? 1 : -0.4) : 0;
          L[from + i] += a[i] * g + slap; R[from + i] += b[i] * g + slap;
        }
      }
      bars.pass(n);
      box.run(L, R, from, to);
    },
  };
}, { trim: THINGS[kind].trim, ...fixed, ...strip });

export const marimba = struck("marimba", { octave: 4, level: -5, room: -15 });
export const vibraphone = struck("vibraphone", { octave: 4, level: -6, room: -13 });
export const glockenspiel = struck("glockenspiel", { octave: 6, level: -9, room: -14 });
export const xylophone = struck("xylophone", { octave: 5, level: -7, room: -15 });
export const balafon = struck("balafon", { octave: 4, level: -6, room: -16 });
export const musicbox = struck("musicbox", { octave: 6, level: -7, room: -14, loose: 0.006 });
export const steelpan = struck("steelpan", { octave: 5, level: -6, room: -15 });
export const tubular = struck("tubular", { octave: 4, level: -8, room: -11 });
export const churchbell = struck("churchbell", { octave: 3, level: -7, room: -9 });
export const templebell = struck("templebell", { octave: 3, level: -7, room: -9 });
export const bowl = struck("bowl", { octave: 4, level: -7, room: -12 });
export const saron = struck("saron", { octave: 5, level: -7, room: -15 });
export const bonang = struck("bonang", { octave: 5, level: -7, room: -15 });
export const kempul = struck("kempul", { octave: 3, level: -6, room: -14 });

// ---- Gongs ----

/**
 * A plate so thin that it stretches as it swings. Its modes then feed one another, and
 * what a beater gives the low ones climbs through the others long after the stroke. How
 * is Humbert, Josserand, Touze and Cadot's equation (2017): energy runs from each band of
 * modes to the next by the square of what is there and by how much less the next has
 * (`feed`), so that a soft stroke hums and a hard one comes alight, its front rising as
 * the cube root of time. Each band loses its own the faster the higher it lies, as the
 * frequency to the power 0.6 (the same authors' steel plates): `rings` is seconds to
 * -60 dB at 100 Hz. `hears` is how well the air takes each pitch (Hz).
 */
const PLATES = {
  // A flat tam-tam with no one pitch: its size is its note.
  tamtam: { modes: 132, top: 12000, close: 1, feed: 122, rings: 33.9, falls: 0.538, hears: [[60, 2.14], [200, 1.47], [1000, 0.18], [4000, 4.54], [12000, 0.3]], mallet: [1, 0.00425, 0, 2.4], trim: -2.7 },
  // A bossed one: its maker tunes the second to the octave, and two more lie near its twelfth over that (a Thai gong's, measured). It sinks to its note as it calms.
  gong: { tuned: [[1, 1, 22], [1.6, 0.142, 8], [2, 0.47, 6.4], [2.05, 0.87, 1.2], [2.09, 1.2, 3.6], [2.6, 0.11, 8.8], [5.19, 0.26, 5.2], [6, 2.4, 2.4], [6.28, 0.9, 3.3], [6.48, 1.2, 1.5], [6.79, 1.6, 1.5], [7.54, 0.6, 1.5]], modes: 56, top: 9000, close: 4, feed: 3, rings: 8, falls: 0.6, hears: [[60, 1], [1000, 0.5], [9000, 0.3]], glide: 0.012,
    // Under C3 it is the great gong of a gamelan (Hohl's, on 46 Hz): the first two are nearly all of it, nothing over 2 kHz, and its slow beat
    // is the flat second against the octave its own swing makes.
    great: { top: 2200, mallet: [0.6, 0.004, 0, 2.4], tuned: [[1, 1, 16], [1.89, 0.75, 11], [2, 0.3, 8], [5.78, 0.22, 5], [9.35, 0.14, 3.5], [12.5, 0.12, 2.6], [13.5, 0.1, 2.4], [14.2, 0.1, 2.2]] }, mallet: [0.6, 0.0012, 0, 2.4], trim: -12.3 },
};
const BANDS = 14;
/** How much of its swing a plate keeps under the beater (an estimate). */
const BEATER = 0.85;
/** Below which note a gong is a great one. */
const GREAT = 48;

/** Where the modes of a plate lie from `first` up: as many in every hundred hertz. Low down all of them are here, up high one stands for many. */
function crowd({ modes, top, close }, f, first) {
  const at = [];
  let x = first;
  for (let k = 0, full = false; !full; k++) {
    at.push(x * (1 + 0.006 * own(k, 11)));
    x += f * close * (0.55 + 0.3 * own(k, 12));
    full = x * 1.02 ** (modes - k) > top * 0.98 || k > modes * 0.35;
  }
  const rest = modes - at.length;
  for (let j = 1; j <= rest; j++) at.push(x * ((top * 0.98) / x) ** ((j - 0.5 + 0.4 * own(j, 13)) / rest));
  return at.sort((a, b) => a - b);
}

/** A plate as it hangs: its crowd of modes by bands, and after them in the bank those that are tuned. */
class Plate {
  constructor(kind, rate, m, ring, wide) {
    const it = (this.it = { tuned: [], glide: 0, ...PLATES[kind], ...(m < GREAT ? PLATES[kind].great : {}) });
    const f = hz(m), first = f * (it.tuned.length ? 7.8 : 1), at = crowd(it, f, first), bank = (this.bank = new Bank(at.length + 2 * it.tuned.length));
    this.rate = rate; this.m = m;
    // The bands, each as wide in ratio as the next; which modes are theirs; what they hold, what runs into each from the one before, how soon they lose it.
    this.ends = Float64Array.from({ length: BANDS + 1 }, (_, b) => first * (it.top / first) ** (b / BANDS));
    this.from = Int32Array.from(this.ends, (end) => at.filter((g) => g < end).length);
    this.w = new Float64Array(BANDS); this.flow = new Float64Array(BANDS + 1);
    this.loss = Float64Array.from({ length: BANDS }, (_, b) => (13.8 / it.rings / ring) * (Math.sqrt(this.ends[b] * this.ends[b + 1]) / 100) ** it.falls);
    at.forEach((g, k) => {
      const alone = (at[Math.min(k + 1, at.length - 1)] - at[Math.max(0, k - 1)]) / (1.2 * f * it.close), side = 0.7 * own(k, 31) * wide;
      const loud = (along(it.hears, g) * (1 + 0.5 * own(k, 51))) / Math.sqrt(12);
      bank.add(rate, g, 60, (1 + 0.4 * own(k, 91)) * Math.sqrt(clamp(alone, 1, 3)) * (f / g) ** 0.5, loud * (1 - side), loud * (1 + side));
    });
    this.crowd = bank.n;
    it.tuned.forEach(([ratio, loud, secs], k) => {
      for (const s of [-1, 1]) bank.add(rate, f * ratio * (1 + s * 0.0016 * (k ? own(k, 3) : 1)), secs * ring, 1, loud * (0.5 + 0.2 * s), loud * (0.5 - 0.2 * s));
    });
    // How far each mode turns in a sample (and its cosine and sine), how much it keeps; and how far the plate is stretched, which sharpens it.
    this.turn = Float64Array.from({ length: bank.n }, (_, k) => Math.atan2(bank.s[k], bank.c[k])); this.keeps = Float64Array.from({ length: bank.n }, (_, k) => Math.hypot(bank.s[k], bank.c[k]));
    this.cos = this.turn.map(Math.cos); this.sin = this.turn.map(Math.sin);
    this.strain = 0;
  }
  strike(e, hard) {
    // (A padded beater lies on it for a moment, and takes some of what it was doing.)
    this.bank.hush(BEATER);
    this.force = stroke(this.it, 1, e, hard, this.rate);
    this.at = 0;
  }
  /** What the modes from `a` to `b` hold. */
  holds(a, b) {
    const { re, im } = this.bank;
    let e = 0;
    for (let k = a; k < b; k++) e += re[k] * re[k] + im[k] * im[k];
    return e;
  }
  /** Energy runs from band to band for a block of `n`, and each loses its own. */
  feeds(n) {
    const { bank: { c, s, n: modes }, w, flow, loss, from, it, crowd, turn, keeps, cos, sin, ends } = this, dt = n / this.rate, wide = Math.log(ends[1] / ends[0]);
    const tuned = this.holds(crowd, modes);
    let all = 0;
    for (let b = 0; b < BANDS; b++) all += w[b] = this.holds(from[b], from[b + 1]);
    // (The tuned ones light the crowd over them.)
    const lit = Math.min(0.02 * tuned, it.feed * 1000 * tuned * tuned * tuned * dt * 0.05);
    flow[0] = lit * 0.3;
    for (let b = 1; b < BANDS; b++) {
      // (Energy a hertz, against the lowest band's: what runs over goes by its cube.)
      const x = (w[b - 1] * ends[0]) / ends[b - 1], y = (w[b] * ends[0]) / ends[b], mean = (x + y) * 0.5;
      flow[b] = clamp(it.feed * 1000 * mean * mean * (x - y) / wide * dt, -0.3 * w[b], 0.3 * w[b - 1]);
    }
    for (let b = 0; b < BANDS; b++) {
      const was = w[b] + 1e-14, is = Math.max(1e-16, was + flow[b] - flow[b + 1]) * Math.exp(-loss[b] * dt), by = Math.exp((0.5 * Math.log(is / was)) / n);
      for (let k = from[b]; k < from[b + 1]; k++) { c[k] = by * cos[k]; s[k] = by * sin[k]; }
    }
    const bent = 1 + it.glide * this.strain;
    for (let k = crowd; k < modes; k++) { c[k] = keeps[k] * Math.cos(turn[k] * bent); s[k] = keeps[k] * Math.sin(turn[k] * bent); }
    // (A full stroke stretches it by some quarter of a semitone.)
    this.strain += (Math.min(1.5, (all + tuned) * 0.1) - this.strain) * 0.06;
  }
  /** Rings on for a block. Whether it still sounds. */
  run(L, R, from, to) {
    const { bank, force } = this, { re, im, l, r, n } = bank;
    this.feeds(to - from);
    bank.run(force, this.at, L, R, from, to);
    this.at += to - from;
    if (this.at < force.length) return true;
    let still = 0;
    for (let k = 0; k < n; k++) still += (re[k] * re[k] + im[k] * im[k]) * (l[k] * l[k] + r[k] * r[k]);
    return still > 1e-9;
  }
}
const plate = (kind, fixed) => ({ hard = 1, ring = 1, wide = 1, ...strip } = {}) => player(({ rate }) => {
  const plates = new Poly((e) => new Plate(kind, rate, e.midi, ring, wide), Infinity);
  return {
    note(e) {
      const hangs = (p) => p.m === e.midi;
      if (!plates.voices.some(hangs)) plates.note(e);
      plates.voices.find(hangs).strike(e, hard);
    },
    run(L, R, from, to) { plates.run(L, R, from, to); },
  };
}, { trim: PLATES[kind].trim, ...fixed, ...strip });
/** A flat gong of no one pitch: the lower its note the bigger it is. */
export const tamtam = plate("tamtam", { octave: 2, level: -7, room: -9 });
/** A bossed gong, which has one. */
export const gong = plate("gong", { octave: 2, level: -7, room: -10 });
