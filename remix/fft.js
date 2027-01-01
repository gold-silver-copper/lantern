// A Fourier transform of a power of two, in place: two steps of halving at once, so that numbers are fetched half as often.
export class Fft {
  constructor(n) {
    this.n = n;
    this.turned = new Uint32Array(n);
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      this.turned[i] = j;
    }
    // The turns of each pair of steps, one after another as they are used. (Of an odd number of steps the first is done alone.)
    this.odd = Math.log2(n) % 2 === 1; this.steps = [];
    for (let h = this.odd ? 2 : 1; h < n; h *= 4) this.steps.push([2 * h, 4 * h].flatMap((round) => [Math.cos, (x) => -Math.sin(x)].map((f) => Float64Array.from({ length: h }, (_, k) => f((2 * Math.PI * k) / round)))));
  }
  /** Forward. With `im` and `re` changed for each other it is the inverse, `n` times too loud. */
  run(re, im) {
    const { n, turned, steps } = this;
    for (let i = 0; i < n; i++) {
      const j = turned[i];
      if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    let h = 1;
    if (this.odd) { for (let i = 0; i < n; i += 2) { const x = re[i + 1], y = im[i + 1]; re[i + 1] = re[i] - x; im[i + 1] = im[i] - y; re[i] += x; im[i] += y; } h = 2; }
    for (const [c1, s1, c2, s2] of steps) { fused(re, im, n, h, c1, s1, c2, s2); h *= 4; }
  }
}
function fused(re, im, n, h, c1, s1, c2, s2) {
  for (let i = 0; i < n; i += 4 * h) for (let k = 0, a = i, b = i + h, c = b + h, d = c + h; k < h; k++, a++, b++, c++, d++) {
    const u = c1[k], v = s1[k], w = c2[k], z = s2[k];
    const bx = re[b] * u - im[b] * v, by = re[b] * v + im[b] * u, dx = re[d] * u - im[d] * v, dy = re[d] * v + im[d] * u;
    const px = re[a] + bx, py = im[a] + by, qx = re[a] - bx, qy = im[a] - by, rx = re[c] + dx, ry = im[c] + dy, sx = re[c] - dx, sy = im[c] - dy;
    const tx = rx * w - ry * z, ty = rx * z + ry * w, ox = sx * w - sy * z, oy = sx * z + sy * w;
    // (The other half of the second step is a quarter turn further on.)
    re[a] = px + tx; im[a] = py + ty; re[c] = px - tx; im[c] = py - ty;
    re[b] = qx + oy; im[b] = qy - ox; re[d] = qx - oy; im[d] = qy + ox;
  }
}
export const hann = (n) => Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
