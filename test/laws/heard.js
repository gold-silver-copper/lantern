// What the laws of the keyboards and the struck listen with.

export const RATE = 48000;
/** A foot on the right pedal; and a player with his always there. */
export const RINGS = { rings: { points: [1], from: 0, to: 1 } };
export const pedalled = (p) => ({ ...p, make: (at) => { const it = p.make(at); return { run: it.run, note: (e) => it.note({ ...e, how: RINGS }) }; } });
/** Events played by a player, dry: its two sides. */
export function heard(player, events, seconds) {
  const one = player.make({ rate: RATE, bpm: 120 }), n = Math.round(seconds * RATE), [L, R] = [new Float32Array(n), new Float32Array(n)];
  const all = events.map((e) => ({ p: 0, vel: 0.75, heat: 0.7, n: RATE, ...e, f: Math.round((e.at ?? 0) * RATE) })).sort((a, b) => a.f - b.f);
  one.ready?.(all);
  let k = 0;
  for (let i = 0; i < n;) {
    while (k < all.length && all[k].f <= i) one.note(all[k++]);
    const to = Math.min(n, i + 128, k < all.length ? all[k].f : n);
    one.run(L, R, i, to); i = to;
  }
  return [L, R];
}
export const rms = (x, a, b) => { let s = 0; for (let i = Math.round(a * RATE); i < b * RATE; i++) s += x[i] ** 2; return Math.sqrt(s / ((b - a) * RATE)); };
/** How strong a sine at `f` is from `a` to `b` seconds. */
export function sine(x, f, a, b) {
  const [from, n, w] = [Math.round(a * RATE), Math.round((b - a) * RATE), (2 * Math.PI * f) / RATE];
  let [c, s] = [0, 0];
  for (let i = 0; i < n; i++) { const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n); c += x[from + i] * h * Math.cos(w * i); s += x[from + i] * h * Math.sin(w * i); }
  return Math.hypot(c, s) / n;
}
/** Cents by which the strongest sine near `f` is off it. */
export function off(x, f, a = 0.1, b = 1.1) {
  let [best, at] = [0, 0];
  for (let c = -40; c <= 40; c++) { const p = sine(x, f * 2 ** (c / 1200), a, b); if (p > best) [best, at] = [p, c]; }
  return at;
}
/** How bright: the mean difference from sample to sample against the mean sample. */
export const bright = (x, a, b) => { let [d, s] = [0, 0]; for (let i = Math.round(a * RATE) + 1; i < b * RATE; i++) { d += (x[i] - x[i - 1]) ** 2; s += x[i] ** 2; } return Math.sqrt(d / s); };
