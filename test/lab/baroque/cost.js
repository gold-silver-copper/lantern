// node test/lab/baroque/cost.js ROOT GENRE N...: the work a second of each song costs, and what
// each of its players costs alone; then the mean of each kind of song.
import { performance } from "node:perf_hooks";
import { resolve } from "node:path";

const [root, genre, ...numbers] = process.argv.slice(2), RATE = 48000, kinds = {};
const [{ perform, write }, { Renderer }, { default: exported }] = await Promise.all(["music/song.js", "engine/render.js", `songs/${genre}.js`].map((f) => import(resolve(root, f))));
const [L, R] = [new Float32Array(RATE), new Float32Array(RATE)];
const cost = (score, made) => {
  const player = new Renderer(score, made);
  let spent = 0, seconds = 0;
  for (; seconds * RATE < score.sounding; seconds++) { const t = performance.now(); player.fill(L, R); spent += performance.now() - t; }
  return spent / seconds;
};
for (const n of numbers) {
  const made = write(exported, `${genre}/${n}`), score = perform(made), all = cost(score, made), desk = cost({ ...score, events: [] }, made);
  const each = score.players.map((who, p) => [who, cost({ ...score, events: score.events.filter((e) => e.p === p) }, made) - desk]).sort((a, b) => b[1] - a[1]);
  (kinds[score.kind] ??= []).push(all);
  console.log(`${n} ${score.kind}: ${all.toFixed(1)}; room and desk ${desk.toFixed(1)}, ${each.map(([who, x]) => `${who} ${x.toFixed(1)}`).join(", ")}; ${[...new Set(score.sections.map((s) => s.name))].join(", ")}`);
}
for (const [kind, own] of Object.entries(kinds)) console.log(`${root} ${kind}: ${(own.reduce((a, b) => a + b) / own.length).toFixed(1)} ms/s, ${own.length} songs`);
