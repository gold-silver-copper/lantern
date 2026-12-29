// What the amp's trial is built of: an amp with its knobs so, and a search that turns them.
import { Amp } from "../../../players/guitar.js";

export const RATE = 48000;
/** What the second valve and the third are driven by: the amp as it is, whose three valves clip, and the new one, whose second clips alone. */
export const OLD = [4.2, 2.6], NEW = [20, 0.81];
export const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
export const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
export const amped = (row, x, box) => { const y = Float64Array.from(x), amp = new Amp(RATE, row); if (box) amp.box = box; amp.run(y, y.length); return Float32Array.from(y); };

/** Each knob, its least and its most. */
export const TONE = [["mids", -24, 24], ["bite", -24, 24], ["thump", -12, 12], ["honk", -12, 12], ["cone", -12, 18], ["body", 0.05, 6], ["top", 2000, 11000]];
export const DRIVE = [["gain", 0.2, 1000], ["tight", 25, 500], ["boost", -12, 24], ["master", 0.05, 10]];

/** Turns the knobs of `row` that `keys` names, `tries` times, by chances of its own, and keeps what brings `loss` down. */
export function turned(row, keys, tries, loss, seed = 7) {
  let wide = 0.35, best = loss(row);
  const next = () => (seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff, bell = () => Math.sqrt(-2 * Math.log(next() + 1e-9)) * Math.cos(2 * Math.PI * next());
  for (let i = 0; i < tries; i++) {
    const other = { ...row };
    for (const [key, low, high] of keys) if (next() < 0.4) other[key] = Math.min(high, Math.max(low, low > 0 ? row[key] * Math.exp(bell() * wide) : row[key] + bell() * wide * 8));
    const l = loss(other);
    if (l < best) { row = other; best = l; wide = Math.min(0.5, wide * 1.2); } else wide = Math.max(0.03, wide * 0.985);
  }
  return [row, best];
}
