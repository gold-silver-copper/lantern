// node test/lab/club/cost.js GENRE N...: who takes how much of the work of a song, in ms for each second.
import { perform, write } from "../../../music/song.js";
import { Renderer } from "../../../engine/render.js";
const [genre, ...ns] = process.argv.slice(2), { default: made } = await import(`../../../songs/${genre}.js`);
for (const n of ns) {
  const song = write(made, `${genre}/${n}`), score = perform(song), player = new Renderer(score, song), spent = {};
  for (const { name, inst } of player.strips) { const run = inst.run.bind(inst); spent[name] = 0; inst.run = (...a) => { const t = performance.now(); run(...a); spent[name] += performance.now() - t; }; }
  const [L, R] = [new Float32Array(48000), new Float32Array(48000)], seconds = Math.floor(score.sounding / 48000);
  for (let s = 0; s < seconds; s++) player.fill(L, R);
  console.log(`${genre} ${n} ${song.kind}: ${Object.entries(spent).sort((a, b) => b[1] - a[1]).map(([w, ms]) => `${w} ${(ms / seconds).toFixed(1)}`).join("  ")}`);
}
