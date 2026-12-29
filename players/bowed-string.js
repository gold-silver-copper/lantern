// A bowed string as the bridge feels it, and the same string plucked.
//
// Under a bow a string has one corner, which runs round it once a period
// (Helmholtz). The hair holds the string and lets it go as the corner passes, and
// what the bridge feels is a ramp that falls back at each letting go: a saw. All
// that makes it a bow is in when and how it lets go, so that is what is played
// here, one letting go after the other: a start lets go twice a period or more
// until the string has settled, no two periods are quite as long, a harder bow
// makes the corner sharper, and the rosin hisses while the string slides. The hair lies
// at a place: partials with a node there it hardly moves, those between it moves more,
// and as the bow wanders, they come and go.

import { Noise, clamp } from "./dsp.js";

const LATE = 2;
/** How much of a partial is missing where the bow lies on its node (the rest is what the hair's width leaves). */
const NODE = 0.3;
/** A step made round over four samples (the integral of a cubic B-spline), less the step. */
function round(x) {
  const a = x < 0 ? -x : x;
  if (a >= 2) return 0;
  let s;
  if (a >= 1) { const u = 2 - a; s = (u * u * u * u) / 24; }
  else { const u = 1 - a; s = 1 / 24 + (u + u * u * (1.5 + u - 0.75 * u * u)) / 6; }
  return x < 0 ? s : -s;
}

export class Bowed {
  constructor(rate, seed) {
    this.rate = rate; this.noise = new Noise(seed);
    this.soon = new Float64Array(8); this.at = 0;
    this.phase = 0.5; this.fell = 0; this.next = 1; this.grid = 1; this.half = 0; this.left = 1; this.creak = 0;
    this.y1 = this.y2 = 0; this.n1 = 0; this.slides = 0;
    this.amp = 0; this.step = 0.01; this.open1 = this.open2 = 0.5;
    // What a hand sets: hz, how loud, how sharp the corner is (Hz), how rough the start still is, the rosin, and how hard the hair has just come down.
    this.hz = 200; this.loud = 0; this.corner = 4000; this.rough = 0; this.hiss = 0.01; this.uneven = 0.001; this.place = 0.11; this.tap = 0;
    this.past = new Float64Array(2048); this.now = 0; this.was = 0.11;
  }
  /** From where its hand was to where it is, over the samples from `from` to `to`, added to `out`. */
  run(out, from, to) {
    const { soon, noise, rate, uneven, rough, creak, hiss, past } = this;
    const n = to - from;
    const toStep = this.hz / rate, more = (toStep - this.step) / n, louder = (this.loud - this.amp) / n;
    const a1 = 1 - Math.exp((-6.2832 * clamp(this.corner, 60, rate * 0.4)) / rate), a2 = 1 - Math.exp((-6.2832 * clamp(this.corner * 1.9, 60, rate * 0.45)) / rate);
    const fades = Math.exp(-1 / (0.006 * rate)), dies = 1 - clamp(9 * toStep, 0.001, 0.2);
    const moves = (this.place - this.was) / n;
    let { phase, fell, next, grid, half, left, y1, y2, n1, slides, amp, step, at, was, now, tap } = this;
    for (let i = from; i < to; i++) {
      step += more; amp += louder; phase += step;
      if (half && phase >= half) {
        // (A letting go too many: the string was not yet carried all the way.)
        const x = (phase - half) / step, by = grid - fell - left;
        for (let k = 0; k < 4; k++) soon[(at + k) & 7] -= by * round(x + k - LATE);
        fell += by; half = 0; slides = 1;
      } else if (phase >= next) {
        const x = Math.min(1, (phase - next) / step);
        for (let k = 0; k < 4; k++) soon[(at + k) & 7] -= left * round(x + k - LATE);
        fell += left; slides = 1;
        // (Pressed hard at a start, the hair holds on past the corner's coming: a period too long, and a creak.)
        const over = creak > 0.02 ? creak * (0.5 + 0.5 * noise.next()) : 0;
        grid += 1 + over; left = 1 + over;
        next = grid + uneven * noise.next() + 0.09 * rough * noise.next();
        if (rough > 0.02) {
          const split = rough * (0.35 + 0.3 * noise.next());
          if (split > 0.02) { half = grid - 0.5 + 0.28 * noise.next(); left -= split; }
        }
        // (Kept small, or its last digits would go.)
        if (grid > 64) { phase -= 64; fell -= 64; next -= 64; grid -= 64; if (half) half -= 64; }
      }
      const saw = phase - fell - 0.5;
      // (Two samples late, so that a step can be round before it falls.)
      soon[(at + LATE) & 7] += saw;
      const late = soon[at]; soon[at] = 0;
      past[now] = late; was += moves;
      const back = Math.min(2040, was / step), whole = back | 0, there = past[(now - whole) & 2047];
      const other = there + (past[(now - whole - 1) & 2047] - there) * (back - whole);
      now = (now + 1) & 2047;
      slides *= dies;
      n1 = noise.next();
      const x = (late - NODE * other + n1 * hiss * (0.35 + slides)) * amp + n1 * tap;
      tap *= fades;
      y1 += (x - y1) * a1; y2 += (y1 - y2) * a2;
      out[i] += y2;
      at = (at + 1) & 7;
    }
    this.phase = phase; this.fell = fell; this.next = next; this.grid = grid; this.half = half; this.left = left; this.at = at;
    this.y1 = y1; this.y2 = y2; this.n1 = n1; this.slides = slides; this.amp = this.loud; this.step = toStep; this.now = now; this.tap = tap; this.was = this.place;
  }
}

/** The same string under a finger: pulled aside, let go, and heard until it is still. */
export class Plucked {
  constructor(rate, lowest, seed) {
    this.rate = rate; this.line = new Float32Array(2 ** Math.ceil(Math.log2(rate / lowest + 8)));
    this.noise = new Noise(seed); this.at = 0; this.on = false; this.d1 = this.last = this.thud = this.soft = 0;
  }
  /** `ring` in seconds to -60 dB, `dull` how much of its top is lost each time round, `tip` how round the finger is (0..1). */
  pluck({ hz, vel, ring, dull, tip, where, thud }) {
    const { line, rate, noise } = this, mask = line.length - 1, long = rate / hz, n = Math.floor(long);
    this.dull = dull; this.lose = 10 ** (-3 / (hz * ring)); // (What the loop's filter holds back at the note's own pitch is taken off its length.)
    const w = 6.283185307 / long;
    this.long = long - Math.atan2(dull * Math.sin(w), 1 - dull * Math.cos(w)) / w - 0.5;
    // What the bridge feels of a string let go at one place: up while the corner is between, down for the rest.
    const cut = where * n, turn = 1 - Math.exp(-1 / (0.6 + tip * n * 0.06));
    let [a, b] = [0, 0];
    for (let go = 0; go < 2; go++) for (let i = 0; i < n; i++) {
      const x = (i < cut ? 1 - where : -where) + 0.05 * noise.next();
      a += (x - a) * turn; b += (a - b) * turn;
      if (go) { const k = (this.at - n + i) & mask; line[k] = line[k] * 0.15 + b * vel; }
    }
    this.thud = thud * vel; this.on = true; this.loud = 1; this.t = 0; this.out = 1;
  }
  run(out, from, to) {
    const { line, noise } = this, mask = line.length - 1, whole = Math.floor(this.long), part = this.long - whole, fades = Math.exp(-1 / (0.006 * this.rate));
    let { at, d1, last, thud, soft, loud } = this, peak = 0;
    for (let i = from; i < to; i++) {
      const a = line[(at - whole + 1) & mask], b = line[(at - whole) & mask], c = line[(at - whole - 1) & mask], d = line[(at - whole - 2) & mask];
      const x = b + 0.5 * part * (c - a + part * (2 * a - 5 * b + 4 * c - d + part * (3 * (b - c) + d - a)));
      d1 = x + (d1 - x) * this.dull;
      const y = (d1 + last) * 0.5 * this.lose;
      last = d1; line[at] = y + 1e-20; at = (at + 1) & mask;
      soft += (noise.next() - soft) * 0.2; thud *= fades; loud *= this.out;
      out[i] += (x + soft * thud) * loud;
      const h = x < 0 ? -x : x; if (h > peak) peak = h;
    }
    this.at = at; this.d1 = d1; this.last = last; this.thud = thud; this.soft = soft; this.loud = loud;
    if (peak * loud < 2e-5) this.on = false;
  }
}
