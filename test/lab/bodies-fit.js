// node test/lab/bodies-fit.js x ROW [MINUTES]: turns the numbers of a row of players/plucked.js until its notes are as near as they get to the row's
// recordings of test/like/plucked.js (never to those that are kept), by test/like.js and test/lab/bodies.js together; on all cores, each its own way.
// (The `x` stands where that file expects a word that names no row.)
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { Worker, parentPort, workerData } from "node:worker_threads";
import { ROWS, strung } from "../../players/plucked.js";
import { Noise } from "../../players/dsp.js";
import { distance, unfolds } from "../like.js";
import { gap, notes, ours, seen } from "./bodies.js";

/** What may be turned, from where to where; `body` and `crowd` for all. */
const TOP = { "crowd.holds": [15, 90], "crowd.much": [0.05, 4], "crowd.straight": [0.1, 1.2], "crowd.many": [0.012, 0.03], over: [2500, 15000], direct: [0.1, 1.2], wear: [0.8, 14], ring: [1, 8], long: [1.2, 5], share: [0.08, 0.8], knock: [0.02, 0.8], nail: [0.002, 0.6], "slip.0": [1e-4, 2e-3], "slip.1": [1e-5, 6e-4] };
const TURNS = {
  nylon: TOP, steel: TOP,
  // (A harpist plucks between a third and two fifths of the way along, and slips off in 1.2 to 6 ms: Chadefaux. These stay there.)
  harp: { ...TOP, at: [0.31, 0.42], "slip.0": [6e-4, 1.8e-3], "slip.1": [3e-4, 8e-4], pulls: [0.02, 8], answers: [0.01, 3], wears: [0.02, 0.8] },
};
const get = (row, path) => path.split(".").reduce((o, k) => o[k], row), put = (row, path, v) => { const all = path.split("."), last = all.pop(); all.reduce((o, k) => o[k], row)[last] = v; };

if (workerData) {
  const { name, minutes, id, turns } = workerData, { default: rows } = await import(`../like/plucked.js`);
  const all = (await Promise.all(rows.map(notes))).flat(), chance = new Noise(id * 71 + 5), gauss = () => { let s = 0; for (let i = 0; i < 12; i++) s += chance.next(); return s / 2; };
  const judge = (row) => all.reduce((sum, n) => {
    const y = ours(strung(row), n), s = seen(y, n.f), far = distance(n.unfolds, unfolds(y)) + 0.35 * gap(s.between, n.seen.between) + 0.15 * gap(s.dies, n.seen.dies) + 0.15 * gap(s.falls, n.seen.falls) + 0.15 * Math.abs(s.uneven - n.seen.uneven);
    return sum + (Number.isFinite(far) ? far : 99);
  }, 0) / all.length;
  const ways = [...Object.entries(turns), ...ROWS[name].body.flatMap(([f], i) => [[`body.${i}.0`, [f * 0.9, f * 1.1]], [`body.${i}.1`, [4, 60]], [`body.${i}.2`, [0.02, 4]]])];
  let best = structuredClone(ROWS[name]), much = judge(best), wide = 0.3, tries = 0;
  const first = much, end = performance.now() + minutes * 60000;
  // (Some of the numbers at a time, further while that helps and nearer when it does not.)
  while (performance.now() < end) {
    const it = structuredClone(best), some = Math.max(0.12, 0.6 * wide);
    for (const [path, [a, b]] of ways) if (Math.abs(chance.next()) < some) put(it, path, Math.min(b, Math.max(a, get(it, path) * Math.exp(wide * 0.8 * gauss() * Math.min(1, Math.log(b / a))))));
    const is = judge(it);
    tries++;
    if (is < much) { best = it; much = is; wide = Math.min(0.8, wide * 1.35); } else wide = Math.max(0.03, wide * 0.93);
  }
  parentPort.postMessage({ first, much, tries, best });
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const name = process.argv[3], minutes = Number(process.argv[4] ?? 30);
  // (Fetched once, before all want it.)
  await import("../like/plucked.js");
  const done = await Promise.all(Array.from({ length: availableParallelism() }, (_, id) => new Promise((yes, no) => new Worker(fileURLToPath(import.meta.url), { argv: process.argv.slice(2, 4), workerData: { name, minutes, id, turns: TURNS[name] } }).on("message", yes).on("error", no))));
  done.sort((a, b) => a.much - b.much);
  const short = (_, v) => (typeof v === "number" ? Number(v.toPrecision(3)) : v);
  for (const { first, much, tries, best } of done) console.log(`${name}: ${first.toFixed(2)} to ${much.toFixed(2)} in ${tries} tries\n${JSON.stringify(best, short)}`);
}
