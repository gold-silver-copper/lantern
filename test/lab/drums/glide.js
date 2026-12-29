// node test/lab/drums/glide.js OTHER...: how sharp a low drum is as it is struck
// and how it settles: each real one, this checkout's and others', heard alike.
// Cents over the pitch it has from half a second on, so many ms after the stroke.

import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { OutOfReach, plays, real } from "../../like.js";
import fitted from "../../like/drums.js";
import held from "../../like/drums-held.js";

const RATE = 48000, AT = [20, 30, 40, 60, 80, 120, 160, 250];
const kits = await Promise.all([process.cwd(), ...process.argv.slice(2)].map(async (root) => (await import(pathToFileURL(`${resolve(root)}/players/drums.js`))).drums));

/** Turns and size of `f` in a sound about `t` seconds, through a window `wide` seconds. */
function turned(x, f, t, wide) {
  const n = Math.round(wide * RATE), from = Math.round(t * RATE) - (n >> 1), w = (2 * Math.PI * f) / RATE;
  let [a, b] = [0, 0];
  for (let i = 0; i < n; i++) { const v = (x[from + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)); a += v * Math.cos(w * (from + i)); b -= v * Math.sin(w * (from + i)); }
  return { turn: Math.atan2(b, a) / (2 * Math.PI), size: Math.hypot(a, b) };
}
/** The strongest pitch from 0.5 to 0.9 s: what is left when it has settled. */
function rest(x) {
  let [best, at] = [0, 60];
  for (let f = 45; f < 330; f *= 1.002) { const { size } = turned(x, f, 0.7, 0.4); if (size > best) [best, at] = [size, f]; }
  return at;
}
/** How fast its phase runs there, against the phase of its pitch at rest; through four of its waves, that no other mode is let in. */
function glide(x) {
  const f = rest(x), wide = 4 / f, step = 0.004;
  return [f, ...AT.map((ms) => {
    const [a, b] = [-1, 1].map((s) => turned(x, f, ms / 1000 + (s * step) / 2, wide)), d = b.turn - a.turn;
    return 1200 * Math.log2(Math.max(0.5, 1 + (d - Math.round(d)) / step / f));
  })];
}
const told = (who, v) => console.log(`  ${who.padEnd(44)}${v.map((q, i) => q.toFixed(0).padStart(i ? 6 : 5)).join("")}`);
const middle = (all) => [...all].sort((a, b) => a - b)[all.length >> 1];

for (const r of [...fitted, ...held].filter((q) => /^(tom|floor|timpani|bass)/.test(q.name))) {
  console.log(`${r.name}: at rest, Hz; cents over it after ${AT.join(", ")} ms`);
  const all = [[], ...kits.map(() => [])];
  for (const { path, ...said } of r.refs) {
    try {
      const x = await real(path);
      if (x.length < RATE) { console.log(`  ${path.split("/").pop()} is too short`); continue; }
      [x, ...kits.map((d) => plays(d(r.kit), { seconds: 1, ...said, total: 1.2 }))].forEach((v, i) => { all[i].push(glide(v)); if (!i) told(path.split("/").pop(), all[0].at(-1)); });
    } catch (e) { if (!(e instanceof OutOfReach)) throw e; console.log(`  left out: ${e.message}`); }
  }
  if (all[0].length) all.forEach((v, i) => told(["middle of the real", "ours", ...process.argv.slice(2)][i], v[0].map((_, k) => middle(v.map((q) => q[k])))));
}
