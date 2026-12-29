// node test/lab/keys/fit.js MINUTES SEED: the gong's row fitted to a Thai gong struck hard and half as hard (there is no other to keep back),
// no number further than three times from where it was measured.
import { distance, plays, real, unfolds } from "../../like.js";
import { THINGS, struck } from "../../../players/struck.js";
import { THAI, fetched } from "./sets.js";

const [minutes, seed] = process.argv.slice(2).map(Number), start = THINGS.gong, takes = [];
for (const r of THAI) { const path = await fetched(r); if (path) { const x = await real(path); takes.push({ midi: r.midi, vel: r.vel, seen: unfolds(x), seconds: x.length / 48000, total: 4.3 }); } }
const each = (it) => takes.map(({ seen, ...how }) => distance(seen, unfolds(plays(struck(it)(), how)))), score = (it) => each(it).reduce((a, b) => a + b, 0) / takes.length;
const spots = [...start.modes.flatMap((_, k) => [["modes", k, 1], ["modes", k, 2]]), ["mallet", 1], ...start.body.flatMap((_, k) => [["body", k, 1], ["body", k, 2]])];
const at = (it, path) => path.reduce((x, k) => x[k], it);
let r = seed * 7919 + 1;
const random = () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }, bell = () => Math.sqrt(-2 * Math.log(random() + 1e-9)) * Math.cos(6.2832 * random());
let best = start, cost = score(start), turns = 0;
const wide = spots.map(() => 0.3), first = each(start).map((d) => d.toFixed(2)).join(" ");
for (const from = Date.now(); Date.now() - from < minutes * 60000; turns++) {
  const next = structuredClone(best), some = new Set(Array.from({ length: 1 + Math.floor(random() * 3) }, () => Math.floor(random() * spots.length)));
  for (const i of some) { const path = spots[i], was = at(start, path), end = path.at(-1); at(next, path.slice(0, -1))[end] = Math.min(was * 3, Math.max(was / 3, at(next, path) * Math.exp(bell() * wide[i]))); }
  const c = score(next), won = c < cost;
  if (won) { best = next; cost = c; }
  for (const i of some) wide[i] = Math.min(0.8, Math.max(0.03, wide[i] * (won ? 1.4 : 0.93)));
}
console.log(`gong ${seed}: ${first} -> ${each(best).map((d) => d.toFixed(2)).join(" ")} (${turns} turns)\n${JSON.stringify({ modes: best.modes, mallet: best.mallet, body: best.body }, (_, v) => (typeof v === "number" ? Number(v.toPrecision(3)) : v))}`);
