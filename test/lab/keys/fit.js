// node test/lab/keys/fit.js worn|tamtam|scrape MINUTES SEED: fits numbers of a player, then says what the unfitted recordings make of it.
import { mkdirSync, writeFileSync } from "node:fs";
import { distance, plays, real, unfolds } from "../../like.js";
import { EXAM, FITS, fetched, held, players } from "./sets.js";

const [what, minutes, seed] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])], o = await players("now");
const known = async (refs) => { const all = []; for (const r of refs) { const path = await fetched(r); if (path) { const x = await real(path); all.push({ ...r, seen: unfolds(x), seconds: held(x, true), total: Math.min(4.3, x.length / 48000 + 0.1) }); } } return all; };
const score = (make, refs) => refs.reduce((s, r) => { const d = distance(r.seen, unfolds(plays(make, { midi: r.midi, vel: r.vel, seconds: r.seconds, total: r.total }))); return s + (Number.isFinite(d) ? d : 40); }, 0) / refs.length;
const exam = (name) => known(EXAM.find((e) => e.name.startsWith(name)).refs);

if (what === "scrape") {
  const [fit, kept] = [await known(FITS.harpsichord), await exam("harpsichord")];
  for (const scrape of [0, 0.02, 0.05, 0.1, 0.2, 0.4]) { const p = o.harpsichord({ own: { scrape } }); console.log(`scrape ${scrape}: fitted makers ${score(p, fit).toFixed(2)}, the fifth ${score(p, kept).toFixed(2)}`); }
  process.exit(0);
}
// Each number: where it is, and between what it may be.
const tables = { worn: { stiff: [1e8, 1e14], dulls: [1200, 14000], prompt: [0.3, 8], after: [1, 40], left: [0.04, 0.6], layer: [0.3, 5], knock: [0.05, 30], board: [0.005, 3] }, tamtam: { hears: [0.25, 2.5] } }[what];
const ones = { worn: { uneven: [0.5, 4], thud: [5e-5, 5e-3] }, tamtam: { feed: [5, 50000], rings: [8, 45], falls: [0.45, 0.8] } }[what];
const start = structuredClone(what === "worn" ? { ...o.GRAND, ...o.UPRIGHT } : o.PLATES.tamtam), spots = [];
for (const [k, ends] of Object.entries(tables)) start[k].forEach((_, i) => spots.push({ get: (x) => x[k][i][1], set: (x, v) => { x[k][i][1] = v; }, ends }));
for (const [k, ends] of Object.entries(ones)) spots.push({ get: (x) => x[k], set: (x, v) => { x[k] = v; }, ends });
if (what === "tamtam") { for (const x of start.hears) x[1] = 1; spots.push({ get: (x) => x.mallet[1], set: (x, v) => { x.mallet[1] = v; }, ends: [0.0012, 0.012] }); }
const make = (own) => (what === "worn" ? o.piano({ worn: 0.3, own }) : o.tamtam({ own })), [fit, kept] = [await known(FITS[what]), await exam(what === "worn" ? "piano worn" : "tamtam")];
let r = seed * 7919 + 1;
const random = () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }, bell = () => Math.sqrt(-2 * Math.log(random() + 1e-9)) * Math.cos(6.2832 * random());
let best = start, cost = score(make(best), fit), turns = 0;
const first = `${cost.toFixed(2)}, unfitted ${score(make(best), kept).toFixed(2)}`, wide = spots.map(() => 0.4);
for (const from = Date.now(); Date.now() - from < minutes * 60000; turns++) {
  // (A few numbers at a time, each by as much as has helped it before.)
  const next = structuredClone(best), some = new Set(Array.from({ length: 1 + Math.floor(random() * 3) }, () => Math.floor(random() * spots.length)));
  for (const i of some) { const { get, set, ends: [a, b] } = spots[i]; set(next, Math.min(b, Math.max(a, get(next) * Math.exp(bell() * wide[i])))); }
  const c = score(make(next), fit), won = c < cost;
  if (won) { best = next; cost = c; }
  for (const i of some) wide[i] = Math.min(1, Math.max(0.03, wide[i] * (won ? 1.4 : 0.93)));
}
const said = Object.fromEntries([...Object.keys(tables), ...Object.keys(ones), ...(what === "tamtam" ? ["mallet"] : [])].map((k) => [k, best[k]]));
console.log(`${what} ${seed}: ${first} -> ${cost.toFixed(2)}, unfitted ${score(make(best), kept).toFixed(2)} (${turns} turns)\n${JSON.stringify(said, (_, v) => (typeof v === "number" ? Number(v.toPrecision(3)) : v))}`);
mkdirSync("out", { recursive: true }); writeFileSync(`out/${what}-${seed}.json`, JSON.stringify(said));
