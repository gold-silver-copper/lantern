// node test/lab/heavy/cost.js GENRE FROM TO ROOT...: what a second of music costs in each
// checkout, by turns, and who costs it: three seconds of every section, weighed by how
// long it lasts. And how loud its hot sections are, whole and by bands.
import { resolve } from "node:path";
import { measure } from "../../measure.js";

const [genre, from, to, ...roots] = process.argv.slice(2), RATE = 48000, CLIP = 3 * RATE;
const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length, show = (x) => x.map((v) => v.toFixed(1).padStart(6)).join("");
const trees = await Promise.all(roots.map(async (root) => {
  const load = (file) => import(resolve(root, file));
  return { root, songs: [], hot: [], who: {}, ...(await load("music/song.js")), ...(await load("engine/render.js")), made: (await load(`songs/${genre}.js`)).default };
}));

/** Milliseconds a second in a section, and of each player. */
function costs(tree, score, song, section) {
  const start = section.f + Math.min(RATE, section.n >> 2), n = Math.min(CLIP, section.f + section.n - start);
  const player = new tree.Renderer(score, song, start), who = {}, [L, R] = [new Float32Array(n), new Float32Array(n)];
  while (player.prepare?.());
  player.fill(new Float32Array(128), new Float32Array(128));
  for (const { name, inst } of player.strips) {
    const run = inst.run.bind(inst);
    who[name] = 0;
    inst.run = (...all) => { const began = performance.now(); run(...all); who[name] += performance.now() - began; };
  }
  const began = performance.now();
  player.fill(L, R);
  const seconds = n / RATE, whole = (performance.now() - began) / seconds;
  if (section.heat >= 0.9 && n > RATE) { const m = measure(L, R); tree.hot.push([m.level, ...m.bands]); }
  return { whole, who: Object.entries(who).map(([name, ms]) => [name, ms / seconds]) };
}

for (let n = Number(from); n <= Number(to); n++) {
  const jobs = trees.map((tree) => { const song = tree.write(tree.made, `${genre}/${n}`), score = tree.perform(song); return { tree, song, score, spent: 0 }; });
  for (let i = 0; i < Math.max(...jobs.map((j) => j.score.sections.length)); i++) for (const j of jobs) {
    const section = j.score.sections[i];
    if (!section) continue;
    const { whole, who } = costs(j.tree, j.score, j.song, section), part = section.n / j.score.sounding;
    j.spent += whole * part;
    for (const [name, ms] of who) j.tree.who[name] = (j.tree.who[name] ?? 0) + ms * part;
  }
  jobs.forEach((j) => j.tree.songs.push(j.spent));
  console.log(`${n} ${jobs.map((j) => `${j.score.kind} ${j.spent.toFixed(1)}`).join(" | ")}`);
}
const first = trees[0].songs;
for (const { root, songs, hot, who } of trees) {
  const off = songs.map((x, i) => x - first[i]), spread = Math.sqrt(mean(off.map((x) => (x - mean(off)) ** 2)) / off.length);
  console.log(`\n${genre} ${root}: ${mean(songs).toFixed(1)} ms/s, ${(mean(songs) / mean(first)).toFixed(3)} times ${roots[0]} (give or take ${(spread / mean(first)).toFixed(3)})`);
  console.log(`  ${Object.entries(who).sort((a, b) => b[1] - a[1]).map(([name, ms]) => `${name} ${(ms / songs.length).toFixed(1)}`).join(", ")}`);
  console.log(`  hot: level and bands ${show(hot[0].map((_, k) => mean(hot.map((row) => row[k]))))}`);
}
