// node test/lab/keys/gong.js TREE...: the Thai gong's recordings against the gong of each checkout: how unlike, how far its
// note and the two over it sink from the first half second to the fourth (cents), and how high twelve fast strokes pile up.
import { resolve } from "node:path";
import { distance, plays, real, unfolds } from "../../like.js";
import { heard, off } from "../../laws/heard.js";
import { THAI, fetched } from "./sets.js";

const HZ = 440 * 2 ** ((60.3 - 69) / 12);
const sinks = (x) => [1, 2, 6].map((k) => (off(x, k * HZ, 0.05, 0.55) - off(x, k * HZ, 3, 4)).toFixed(0)).join("/");
const takes = [];
for (const r of THAI) { const path = await fetched(r); if (path) { const x = await real(path); takes.push({ ...r, x }); console.log(`real ${r.vel}: sinks ${sinks(x)} cents`); } }
for (const tree of process.argv.slice(2)) {
  const { gong } = await import(`${resolve(tree)}/players/struck.js`), said = [];
  for (const { x, midi, vel } of takes) { const y = plays(gong(), { midi, vel, seconds: 4.2, total: 4.2 }); said.push(`${vel}: unlike ${distance(unfolds(x), unfolds(y)).toFixed(2)}, sinks ${sinks(y)}`); }
  const [L, R] = heard(gong(), Array.from({ length: 12 }, (_, k) => ({ midi: 48, at: k * 0.09, n: 4000, vel: 0.5 + 0.04 * k })), 2);
  console.log(`${tree}: ${said.join("   ")}   highest ${([...L, ...R].reduce((a, v) => Math.max(a, Math.abs(v)), 0) * 10 ** (gong().trim / 20)).toFixed(2)}`);
}
