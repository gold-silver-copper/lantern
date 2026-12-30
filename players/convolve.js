// Zero-delay convolution in plain JavaScript. The first 64 taps run directly
// sample by sample, so any slice of 1 to 128 frames gives the exact same
// output with no added latency; the tail runs in two overlap-save frequency
// delay lines (64- and 512-sample blocks).

import { TAU } from "./dsp.js";

const FFTS = new Map();

/** Real-to-complex radix-2 FFT of power-of-two `size` (>= 4), using an N/2 complex pack. */
export class RealFft {
  constructor(size) {
    if (size < 4 || (size & (size - 1)) !== 0) throw new RangeError(`FFT size must be a power of 2 >= 4, got ${size}`);
    const m = size >> 1, bits = Math.log2(m) | 0;
    this.size = size; this.m = m;
    this.rev = new Int32Array(m);
    for (let i = 0; i < m; i++) {
      let r = 0, x = i;
      for (let b = 0; b < bits; b++) { r = (r << 1) | (x & 1); x >>= 1; }
      this.rev[i] = r;
    }
    this.cos = new Float64Array(m >> 1); this.sin = new Float64Array(m >> 1);
    for (let k = 0; k < m >> 1; k++) { const a = (TAU * k) / m; this.cos[k] = Math.cos(a); this.sin[k] = Math.sin(a); }
    this.ucos = new Float64Array(m); this.usin = new Float64Array(m);
    for (let k = 0; k < m; k++) { const a = (Math.PI * k) / m; this.ucos[k] = Math.cos(a); this.usin[k] = Math.sin(a); }
    this.zr = new Float64Array(m); this.zi = new Float64Array(m);
  }
  /** In-place radix-2 decimation-in-time on bit-reversed `(zr, zi)` of length `m`. */
  core() {
    const { m, cos, sin, zr, zi } = this;
    // (The first two rounds at once: they only add, and turn by a quarter.)
    if (m >= 4) for (let i = 0; i < m; i += 4) {
      const ar = zr[i], ai = zi[i], br = zr[i + 1], bi = zi[i + 1], cr = zr[i + 2], ci = zi[i + 2], dr = zr[i + 3], di = zi[i + 3];
      const pr = ar + br, pi = ai + bi, qr = ar - br, qi = ai - bi, sr = cr + dr, si = ci + di, tr = ci - di, ti = dr - cr;
      zr[i] = pr + sr; zi[i] = pi + si; zr[i + 1] = qr + tr; zi[i + 1] = qi + ti; zr[i + 2] = pr - sr; zi[i + 2] = pi - si; zr[i + 3] = qr - tr; zi[i + 3] = qi - ti;
    }
    for (let len = m >= 4 ? 8 : 2; len <= m; len <<= 1) {
      const half = len >> 1, step = m / len;
      for (let i = 0; i < m; i += len) {
        for (let j = 0; j < half; j++) {
          const wr = cos[j * step], wi = -sin[j * step], p = i + j, q = p + half;
          const tr = wr * zr[q] - wi * zi[q], ti = wr * zi[q] + wi * zr[q];
          zr[q] = zr[p] - tr; zi[q] = zi[p] - ti;
          zr[p] += tr; zi[p] += ti;
        }
      }
    }
  }
  /** Forward real FFT: `x[0..size-1]` into `outRe[0..m]`, `outIm[0..m]`. */
  forward(x, outRe, outIm) {
    const { m, rev, ucos, usin, zr, zi } = this;
    for (let k = 0; k < m; k++) { const r = rev[k]; zr[r] = x[k << 1]; zi[r] = x[(k << 1) | 1]; }
    this.core();
    outRe[0] = zr[0] + zi[0]; outIm[0] = 0;
    outRe[m] = zr[0] - zi[0]; outIm[m] = 0;
    const q = m >> 1;
    outRe[q] = zr[q]; outIm[q] = -zi[q];
    for (let k = 1; k < q; k++) {
      const j = m - k, c = ucos[k], s = usin[k];
      const ar = 0.5 * (zr[k] + zr[j]), ai = 0.5 * (zi[k] - zi[j]);
      const br = 0.5 * (zi[k] + zi[j]), bi = -0.5 * (zr[k] - zr[j]);
      const tr = c * br + s * bi, ti = c * bi - s * br;
      outRe[k] = ar + tr; outIm[k] = ai + ti;
      outRe[j] = ar - tr; outIm[j] = -ai + ti;
    }
  }
  /** Inverse real FFT: `inRe[0..m]`, `inIm[0..m]` into `out[0..size-1]`. */
  inverse(inRe, inIm, out) {
    const { m, rev, ucos, usin, zr, zi } = this;
    zr[rev[0]] = 0.5 * (inRe[0] + inRe[m]); zi[rev[0]] = -0.5 * (inRe[0] - inRe[m]);
    const q = m >> 1;
    zr[rev[q]] = inRe[q]; zi[rev[q]] = inIm[q];
    for (let k = 1; k < q; k++) {
      const j = m - k, c = ucos[k], s = usin[k];
      const pr = 0.5 * (inRe[k] + inRe[j]), pi = 0.5 * (inIm[k] - inIm[j]);
      const qr = 0.5 * (inRe[k] - inRe[j]), qi = 0.5 * (inIm[k] + inIm[j]);
      const u = s * qr + c * qi, v = c * qr - s * qi;
      const rk = rev[k], rj = rev[j];
      zr[rk] = pr - u; zi[rk] = -(pi + v);
      zr[rj] = pr + u; zi[rj] = -(-pi + v);
    }
    this.core();
    const inv = 1 / m;
    for (let k = 0; k < m; k++) { out[k << 1] = zr[k] * inv; out[(k << 1) | 1] = -zi[k] * inv; }
  }
}

/** Shared `RealFft` instance for a given power-of-two size. */
export function realFft(size) {
  let fft = FFTS.get(size);
  if (!fft) { fft = new RealFft(size); FFTS.set(size, fft); }
  return fft;
}

/** One uniform overlap-save frequency delay line covering `count` partitions of `block` taps from `start`. */
class Fdl {
  constructor(ir, start, block, count) {
    this.block = block; this.count = count; this.bins = block + 1;
    this.fft = realFft(block << 1);
    this.hRe = []; this.hIm = [];
    this.xRe = []; this.xIm = [];
    const pad = new Float64Array(block << 1);
    for (let p = 0; p < count; p++) {
      pad.fill(0);
      const from = start + p * block, end = Math.min(ir.length, from + block);
      for (let i = from; i < end; i++) pad[i - from] = ir[i];
      const re = new Float64Array(this.bins), im = new Float64Array(this.bins);
      this.fft.forward(pad, re, im);
      this.hRe.push(re); this.hIm.push(im);
      this.xRe.push(new Float64Array(this.bins)); this.xIm.push(new Float64Array(this.bins));
    }
    this.frame = new Float64Array(block << 1);
    this.accRe = new Float64Array(this.bins); this.accIm = new Float64Array(this.bins);
    this.tmp = new Float64Array(block << 1);
    this.out = new Float64Array(block);
    this.pos = 0; this.slot = 0;
  }
  reset() {
    this.frame.fill(0); this.out.fill(0); this.pos = 0; this.slot = 0;
    for (let p = 0; p < this.count; p++) { this.xRe[p].fill(0); this.xIm[p].fill(0); }
  }
  /** Compute the next `block` tail samples once `frame[block..2*block-1]` is full. */
  step() {
    const { block, count, bins, fft, hRe, hIm, xRe, xIm, frame, accRe, accIm, tmp, out } = this;
    const slot = this.slot;
    fft.forward(frame, xRe[slot], xIm[slot]);
    frame.copyWithin(0, block);
    let s = slot;
    {
      const xr = xRe[s], xi = xIm[s], hr = hRe[0], hi = hIm[0];
      for (let k = 0; k < bins; k++) { accRe[k] = xr[k] * hr[k] - xi[k] * hi[k]; accIm[k] = xr[k] * hi[k] + xi[k] * hr[k]; }
    }
    for (let p = 1; p < count; p++) {
      if (--s < 0) s = count - 1;
      const xr = xRe[s], xi = xIm[s], hr = hRe[p], hi = hIm[p];
      for (let k = 0; k < bins; k++) { accRe[k] += xr[k] * hr[k] - xi[k] * hi[k]; accIm[k] += xr[k] * hi[k] + xi[k] * hr[k]; }
    }
    fft.inverse(accRe, accIm, tmp);
    for (let i = 0; i < block; i++) out[i] = tmp[block + i];
    this.slot = slot + 1 === count ? 0 : slot + 1;
  }
}

const HEAD = 64, STAGE2 = 512;

/**
 * Exact zero-latency convolver for an impulse response `ir`. Runs in place on
 * any slice of a typed array with no heap allocation in `run`.
 */
export class Convolver {
  constructor(ir) {
    this.length = ir.length;
    this.hRev = new Float64Array(HEAD);
    const headEnd = Math.min(HEAD, ir.length);
    for (let i = 0; i < headEnd; i++) this.hRev[HEAD - 1 - i] = ir[i];
    this.ring = new Float64Array(HEAD << 1);
    this.rPos = 0;
    this.s1 = ir.length > HEAD ? new Fdl(ir, HEAD, HEAD, Math.min(7, Math.ceil((ir.length - HEAD) / HEAD))) : null;
    this.s2 = ir.length > STAGE2 ? new Fdl(ir, STAGE2, STAGE2, Math.ceil((ir.length - STAGE2) / STAGE2)) : null;
  }
  reset() {
    this.ring.fill(0); this.rPos = 0;
    if (this.s1) this.s1.reset();
    if (this.s2) this.s2.reset();
  }
  /** Convolves `x[0..n-1]` in place. */
  run(x, n = x.length) {
    const { hRev, ring, s1, s2 } = this;
    let rPos = this.rPos;
    for (let i = 0; i < n; i++) {
      const sample = x[i];
      ring[rPos] = ring[rPos + HEAD] = sample;
      const base = rPos + 1;
      let y = 0;
      for (let j = 0; j < HEAD; j += 4) {
        y += ring[base + j] * hRev[j] + ring[base + j + 1] * hRev[j + 1]
          + ring[base + j + 2] * hRev[j + 2] + ring[base + j + 3] * hRev[j + 3];
      }
      if (s1) {
        y += s1.out[s1.pos];
        s1.frame[HEAD + s1.pos] = sample;
        if (++s1.pos === HEAD) { s1.pos = 0; s1.step(); }
      }
      if (s2) {
        y += s2.out[s2.pos];
        s2.frame[STAGE2 + s2.pos] = sample;
        if (++s2.pos === STAGE2) { s2.pos = 0; s2.step(); }
      }
      x[i] = y;
      rPos = (rPos + 1) & (HEAD - 1);
    }
    this.rPos = rPos;
  }
}
