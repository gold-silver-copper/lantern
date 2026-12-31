// node test/bench.js [HOW-MANY GENRE...]: milliseconds of work for each second of music, by song.
import { perform, write } from "../music/song.js";
import { Renderer } from "../engine/render.js";
import { WRITTEN } from "./songs.js";

const [L, R] = [new Float32Array(48000), new Float32Array(48000)];
const [many = 3, ...asked] = process.argv.slice(2), all = [];
for (const g of asked.length ? asked : WRITTEN) for (let n = 1; n <= many; n++) {
  const made = write((await import(`../songs/${g}.js`)).default, `${g}/${n}`);
  const score = perform(made);
  const player = new Renderer(score, made);
  const costs = [];
  while (!player.over) { const t = performance.now(); player.fill(L, R); costs.push(performance.now() - t); }
  costs.sort((a, b) => a - b);
  all.push(...costs);
  const at = (p) => costs[Math.floor(p * (costs.length - 1))].toFixed(0);
  console.log(`${`${g} ${n}`.padEnd(12)} mean ${(costs.reduce((a, b) => a + b) / costs.length).toFixed(0)}  p95 ${at(0.95)}  worst ${at(1)}`);
}
console.log(`all          mean ${(all.reduce((a, b) => a + b) / all.length).toFixed(0)}`);
