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

import { Noise, TAU, clamp, keep } from "./dsp.js";

/** Samples a step is late, so that it can be round before it falls. */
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

/** How much of the way a low-pass at `f` Hz goes in a sample. */
const opens = (f, rate) => 1 - Math.exp((-TAU * f) / rate);

export class Bowed {
  // What a hand sets: how high (Hz), how loud, how sharp the corner is (Hz), where the hair lies (of the string),
  // how rough the start still is, how uneven the periods, the rosin, and how hard the hair has just come down.
  hz = 200; loud = 0; corner = 4000; place = 0.11; rough = 0; uneven = 0.001; hiss = 0.01; tap = 0;
  // Where the hand was when it was last looked at.
  step = 0.01; amp = 0; was = 0.11;
  // Periods since the string was last let go for good; when it is next, and (0: not at all) a little too early,
  // by how much then, and how much of it is gone.
  phase = 0.5; next = 1; early = 0; split = 0; gone = 0;
  // How much it still slides; two low-passes; the samples to come and those that were.
  slides = 0; y1 = 0; y2 = 0; now = 0;
  soon = new Float64Array(8); past = new Float64Array(2048);
  constructor(rate, seed) { this.rate = rate; this.noise = new Noise(seed); }

  /** From where its hand was to where it is, over the samples from `from` to `to`, added to `out`. */
  run(out, from, to) {
    const { soon, past, noise, rate, uneven, rough, hiss } = this, n = to - from, toStep = this.hz / rate;
    const more = (toStep - this.step) / n, louder = (this.loud - this.amp) / n, moves = (this.place - this.was) / n;
    const a1 = opens(Math.min(this.corner, rate * 0.4), rate), a2 = opens(Math.min(this.corner * 1.9, rate * 0.45), rate);
    const fades = keep(0.006, rate), dies = 1 - clamp(9 * toStep, 0.001, 0.2);
    let { phase, next, early, split, gone, slides, y1, y2, now, amp, step, was, tap } = this;
    for (let i = from; i < to; i++) {
      step += more; amp += louder; was += moves; phase += step;
      const due = early || next;
      if (phase >= due) {
        const by = early ? split : 1 - gone, x = Math.min(1, (phase - due) / step);
        for (let k = 0; k < 4; k++) soon[(now + k) & 7] -= by * round(x + k - LATE);
        slides = 1;
        if (early) { gone = split; early = 0; }
        else {
          phase -= 1; gone = 0;
          next = 1 + uneven * noise.next() + 0.09 * rough * noise.next();
          // (A letting go too many: the string is not yet carried all the way.)
          split = rough > 0.02 ? rough * (0.35 + 0.3 * noise.next()) : 0;
          if (split > 0.02) early = 0.5 + 0.28 * noise.next();
        }
      }
      soon[(now + LATE) & 7] += phase - gone - 0.5;
      const saw = soon[now & 7];
      soon[now & 7] = 0; past[now] = saw;
      const back = Math.min(2040, was / step), whole = back | 0, there = past[(now - whole) & 2047];
      const other = there + (past[(now - whole - 1) & 2047] - there) * (back - whole);
      now = (now + 1) & 2047;
      slides *= dies;
      const rub = noise.next(), x = (saw - NODE * other + rub * hiss * (0.35 + slides)) * amp + rub * tap;
      tap *= fades;
      y1 += (x - y1) * a1; y2 += (y1 - y2) * a2;
      out[i] += y2;
    }
    this.phase = phase; this.next = next; this.early = early; this.split = split; this.gone = gone;
    this.slides = slides; this.y1 = y1; this.y2 = y2; this.now = now; this.tap = tap;
    this.amp = this.loud; this.step = toStep; this.was = this.place;
  }
}

/** The same string under a finger: pulled aside, let go, and heard until it is still. */
export class Plucked {
  // Whether it sounds, and how loud; how long the string is (samples); what is lost of all and of its top each time round.
  on = false; loud = 0; long = 0; lose = 0; dull = 0;
  // Where in the line it is; its two low-passes; the thud of the finger and its noise.
  at = 0; top = 0; last = 0; thud = 0; soft = 0;
  constructor(rate, lowest, seed) {
    this.rate = rate; this.line = new Float32Array(2 ** Math.ceil(Math.log2(rate / lowest + 8))); this.noise = new Noise(seed);
  }
  /** `ring` in seconds to -60 dB, `dull` how much of its top is lost each time round, `tip` how round the finger is (0..1). */
  pluck({ hz, vel, ring, dull, tip, where }) {
    const { line, rate, noise } = this, long = rate / hz, n = Math.floor(long), w = TAU / long;
    this.dull = dull; this.lose = 10 ** (-3 / (hz * ring));
    // (What the loop's filter holds back at the note's own pitch is taken off its length.)
    this.long = long - Math.atan2(dull * Math.sin(w), 1 - dull * Math.cos(w)) / w - 0.5;
    // What the bridge feels of a string let go at one place: up while the corner is between, down for the rest.
    const turn = 1 - Math.exp(-1 / (0.6 + tip * n * 0.06));
    let [a, b] = [0, 0];
    for (let i = -n; i < n; i++) {
      const x = ((i + n) % n < where * n ? 1 - where : -where) + 0.05 * noise.next();
      a += (x - a) * turn; b += (a - b) * turn;
      // (The first time round is for the filter to settle.)
      if (i >= 0) { const k = (this.at - n + i) & (line.length - 1); line[k] = line[k] * 0.15 + b * vel; }
    }
    this.thud = 0.5 * vel; this.on = true; this.loud = 1;
  }
  run(out, from, to) {
    const { line, noise, rate, dull, lose } = this, mask = line.length - 1, whole = Math.floor(this.long), part = this.long - whole;
    const fades = keep(0.006, rate), tires = keep(60, rate);
    let { at, top, last, thud, soft, loud } = this, peak = 0;
    for (let i = from; i < to; i++) {
      const a = line[(at - whole + 1) & mask], b = line[(at - whole) & mask], c = line[(at - whole - 1) & mask], d = line[(at - whole - 2) & mask];
      const x = b + 0.5 * part * (c - a + part * (2 * a - 5 * b + 4 * c - d + part * (3 * (b - c) + d - a)));
      top = x + (top - x) * dull;
      line[at] = (top + last) * 0.5 * lose + 1e-20;
      last = top; at = (at + 1) & mask;
      soft += (noise.next() - soft) * 0.2; thud *= fades; loud *= tires;
      out[i] += (x + soft * thud) * loud;
      peak = Math.max(peak, Math.abs(x));
    }
    this.at = at; this.top = top; this.last = last; this.thud = thud; this.soft = soft; this.loud = loud;
    this.on = peak * loud >= 2e-5;
  }
}
