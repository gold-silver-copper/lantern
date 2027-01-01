// One piece of tape being played. It is read off whatever recordings lie together on it (the song, its voice, a break), at any speed and either way
// round, sliding from one speed to another; or drawn out or pressed together with its pitch left alone, by small pieces that are each laid
// where they go on best with the last (Verhelst and Roelands 1993).


/** A sound `t` of the way from its sample `k` to the next, by the four about it. */
export function between(x, k, t) {
  const a = x[k ? k - 1 : 0], b = x[k], c = x[k + 1], d = x[k + 2 < x.length ? k + 2 : k + 1];
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}
/** Samples from one of those pieces to the next, over which one goes into the other; how far one is moved to fit, how coarsely that is looked for. */
const HALF = 1100, REACH = 640, COARSE = 16, THIN = 9;
const OVER = Float32Array.from({ length: HALF }, (_, i) => 0.5 - 0.5 * Math.cos((Math.PI * (i + 0.5)) / HALF));
const near = new Float32Array(Math.ceil(HALF / THIN)), field = new Float32Array(4 * HALF + 2 * REACH + 64);
/** The most samples one is asked for at once. */
const BLOCK = 128;
const u = new Float32Array(BLOCK), v = new Float32Array(BLOCK), w1 = new Float32Array(BLOCK), w2 = new Float32Array(BLOCK);

export class Cut {
  /**
   * `tapes` are `[{ l, r, g }]`, played together. `from` and `rate`: where it begins and how fast it is read, backwards if that is under nothing; `ends`, the rate it has come to by its end.
   * `way`, if given, is where on the tape it has to be at so many evenly spaced moments, the first and the last among them: then `rate` is only its pitch.
   * `n` frames after `wait` more, let in over `into`, out over `out`. `gate` is `[frames, how much of them is open]`; `crush` holds each sample for so many.
   */
  constructor(tapes, { from = 0, rate = 1, ends = rate, way = null, n, wait = 0, into = 64, out = 96, gain = 1, pan = 0, gate = null, crush = 1 }) {
    this.tapes = tapes; this.from = from; this.rate = rate; this.bend = (ends - rate) / (2 * n); this.way = way; this.n = n; this.i = -wait; this.into = into; this.out = Math.min(out, n >> 1) || 1;
    this.gl = gain * Math.min(1, 1 - pan); this.gr = gain * Math.min(1, 1 + pan); this.gate = gate; this.open = 1; this.crush = crush;
    this.now = way ? way[0] : 0; this.last = -1; this.age = 0;
    // A cut that is longer than its tape ends where that does.
    const last = tapes[0].l.length - 3, there = (i) => { const at = this.place(i); return at >= 0 && at <= last; };
    if (!way && !there(n)) { let [a, z] = [0, n]; while (z - a > 32) { const m = (a + z) >> 1; if (there(m)) a = m; else z = m; } this.n = Math.max(1, a); }
  }
  place(i) { return this.from + i * (this.rate + this.bend * i); }
  /** Lets go of it, so many frames from now, within `edge`. */
  stop(wait, edge) { const n = Math.max(1, this.i + wait + edge); if (n < this.n) { this.n = n; this.out = edge; } }

  /** Adds itself to `L`, `R`, and what goes to the room and the echo to those. Says whether there is more. */
  run(L, R, offset, frames) {
    let from = 0;
    if (this.i < 0) { from = Math.min(frames, -this.i); this.i += from; }
    const many = Math.min(frames - from, this.n - this.i);
    if (many <= 0) return this.i < this.n;
    if (this.way) this.pressed(many); else this.straight(many);
    const { gl, gr, n, into, out, gate } = this;
    let { i, open } = this;
    for (let k = 0; k < many; k++, i++) {
      let g = 1;
      if (i < into) g = i / into;
      if (n - i < out) g *= (n - i) / out;
      if (gate) { open += ((i % gate[0] < gate[0] * gate[1] ? 1 : 0) - open) * 0.02; g *= open; }
      const x = u[k] * g * gl, y = v[k] * g * gr, at = offset + from + k;
      L[at] += x; R[at] += y;
    }
    this.i = i; this.open = open;
    return i < n;
  }

  /** As the hand moves it. */
  straight(many) {
    const { rate, bend, crush, tapes, from, i } = this;
    u.fill(0, 0, many); v.fill(0, 0, many);
    for (const { l, r, g } of tapes) {
      if (rate === 1 && !bend && crush === 1 && Number.isInteger(from) && from + i >= 0 && from + i + many <= l.length) { const at = from + i; for (let k = 0; k < many; k++) { u[k] += l[at + k] * g; v[k] += r[at + k] * g; } continue; }
      const last = l.length - 3;
      for (let k = 0; k < many; k++) {
        const j = i + k, p = from + j * (rate + bend * j);
        if (p < 0 || p > last) continue;
        if (crush > 1) { const q = Math.floor(p / crush) * crush; u[k] += l[q] * g; v[k] += r[q] * g; continue; }
        const q = p | 0, t = p - q;
        u[k] += between(l, q, t) * g; v[k] += between(r, q, t) * g;
      }
    }
  }

  /** Where on the tape it should be after so many frames. */
  should(i) { const { way, n } = this, x = Math.min(1, i / n) * (way.length - 1), k = Math.min(way.length - 2, x | 0); return way[k] + (way[k + 1] - way[k]) * (x - k); }
  /** By pieces whose pitch is left alone. */
  pressed(many) {
    for (let done = 0; done < many;) {
      if (this.age === HALF) { this.last = this.now + HALF * this.rate; this.now = this.fits(this.should(this.i + done), this.last); this.age = 0; }
      const k = Math.min(many - done, HALF - this.age);
      this.piece(this.now, this.age, k, w1, w2);
      if (this.last >= 0) {
        for (let j = 0; j < k; j++) { const g = OVER[this.age + j]; u[done + j] = w1[j] * g; v[done + j] = w2[j] * g; }
        this.piece(this.last, this.age, k, w1, w2);
        for (let j = 0; j < k; j++) { const g = 1 - OVER[this.age + j]; u[done + j] += w1[j] * g; v[done + j] += w2[j] * g; }
      } else for (let j = 0; j < k; j++) { u[done + j] = w1[j]; v[done + j] = w2[j]; }
      this.age += k; done += k;
    }
  }
  piece(at, age, many, x, y) {
    x.fill(0, 0, many); y.fill(0, 0, many);
    for (const { l, r, g } of this.tapes) for (let j = 0, last = l.length - 3; j < many; j++) { const p = at + (age + j) * this.rate; if (p < 0 || p > last) continue; const q = p | 0, t = p - q; x[j] += between(l, q, t) * g; y[j] += between(r, q, t) * g; }
  }
  /** The place near `want` from which the tape goes on most like it would have from `goes`. */
  fits(want, goes) {
    if (Math.abs(want - goes) < 24) return goes;
    const { rate, tapes } = this, many = near.length, base = Math.floor(want) - REACH, long = Math.min(field.length, Math.ceil(2 * REACH + HALF * Math.abs(rate) + 8));
    near.fill(0); field.fill(0, 0, long);
    for (const { l, r, g } of tapes) {
      const end = l.length;
      for (let k = 0; k < many; k++) { const q = Math.round(goes + k * THIN * rate); if (q >= 0 && q < end) near[k] += (l[q] + r[q]) * g; }
      for (let k = Math.max(0, -base); k < long && base + k < end; k++) field[k] += (l[base + k] + r[base + k]) * g;
    }
    const like = (d) => { let [xy, yy] = [0, 1e-9]; for (let k = 0; k < many; k++) { const y = field[(d + k * THIN * rate) | 0]; xy += near[k] * y; yy += y * y; } return xy / Math.sqrt(yy); };
    let [best, who] = [-Infinity, REACH];
    // (Of two that fit as well, the one that is nearer to where it should be.)
    for (let d = 0; d <= 2 * REACH; d += COARSE) { const x = like(d) * (1 - (0.15 * Math.abs(d - REACH)) / REACH); if (x > best) { best = x; who = d; } }
    const mid = who; best = -Infinity;
    for (let d = Math.max(0, mid - COARSE); d <= Math.min(2 * REACH, mid + COARSE); d += 2) { const x = like(d); if (x > best) { best = x; who = d; } }
    return base + who;
  }
}
