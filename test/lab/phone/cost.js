// node test/lab/phone/cost.js [GENRE...]: three whole songs of each genre, second by second: what each player
// costs, and when a machine so many times slower than this one runs out of the six seconds it has in hand.
import { performance } from "node:perf_hooks";
import { SONGS } from "../../../songs/index.js";
import { perform, write } from "../../../music/song.js";
import { Renderer } from "../../../engine/render.js";

const RATE = 48000, AHEAD = 6, READY = 0.5, FACTORS = [2, 3, 4, 5, 6, 8, 10];
const genres = process.argv.length > 2 ? process.argv.slice(2) : SONGS.filter((s) => s.numbered).map((s) => s.file);
const mean = (all) => all.reduce((a, b) => a + b, 0) / (all.length || 1), at = (all, p) => [...all].sort((a, b) => a - b)[Math.floor(p * (all.length - 1))];

/** Seconds lost, and the least in hand after the first ten, if each second of sound took `factor` times what it takes here. */
function runs(costs, factor) {
  let [have, lost, least] = [READY, 0, AHEAD];
  costs.forEach((ms, s) => {
    const took = (factor * ms) / 1000;
    // (Who has six in hand waits until there is room.)
    have = Math.min(have, AHEAD - 1) - took;
    if (have < 0) { lost -= have; have = 0; }
    have += 1;
    if (s > 10) least = Math.min(least, have);
  });
  return { lost, least };
}

const L = new Float32Array(RATE), R = new Float32Array(RATE);
const dear = [];
for (const genre of genres) {
  const { default: exported } = await import(`../../../songs/${genre}.js`);
  for (const n of [1, 2, 3]) {
    let t = performance.now();
    const made = write(exported, `${genre}/${n}`), score = perform(made), wrote = performance.now() - t;
    t = performance.now();
    const player = new Renderer(score, made), set = performance.now() - t, costs = [], spent = player.strips.map(() => 0), by = [];
    player.strips.forEach((s, i) => { const { run } = s; s.run = (...all) => { const t = performance.now(), on = run.apply(s, all); spent[i] += performance.now() - t; return on; }; });
    while (!player.over) {
      spent.fill(0);
      t = performance.now();
      player.fill(L, R);
      costs.push(performance.now() - t); by.push([...spent]);
      // (What is done ahead when there is time, is done between.)
      player.prepare();
    }
    const top = costs.indexOf(Math.max(...costs)), section = score.sections.findLast((x) => x.f <= top * RATE)?.name;
    console.log(`\n${genre} ${n} (${made.kind || "-"}): written in ${wrote.toFixed(0)} ms, set up in ${set.toFixed(0)}; ${costs.length} s, ms a second: mean ${mean(costs).toFixed(0)}, p95 ${at(costs, 0.95).toFixed(0)}, dearest ${costs[top].toFixed(0)} at ${top} s ("${section}")`);
    console.log(`   slower by: ${FACTORS.map((f) => { const { lost, least } = runs(costs, f); return `x${f} ${lost ? `LOSES ${lost.toFixed(1)} s` : `least ${least.toFixed(1)} s`}`; }).join("; ")}`);
    const each = player.strips.map((s, i) => ({ who: s.name, mean: mean(by.map((x) => x[i])), p95: at(by.map((x) => x[i]), 0.95), top: by[top][i] })).sort((a, b) => b.mean - a.mean);
    console.log(`   by player, mean/p95/in the dearest second: ${each.map((x) => `${x.who} ${x.mean.toFixed(0)}/${x.p95.toFixed(0)}/${x.top.toFixed(0)}`).join(", ")}, the desk ${(mean(costs) - each.reduce((s, x) => s + x.mean, 0)).toFixed(0)}`);
    for (const x of each) dear.push({ genre, n, ...x });
  }
}
console.log(`\nthe dearest players: ${dear.sort((a, b) => b.p95 - a.p95).slice(0, 25).map((x) => `${x.genre} ${x.n} ${x.who} ${x.mean.toFixed(0)}/${x.p95.toFixed(0)}`).join("; ")}`);
