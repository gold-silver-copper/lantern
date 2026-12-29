// node test/lab/dubstep/mix.js WAS N...: each song of today's version and of this one, by turns: balance, loudness by scene, cost.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mean, measure } from "../../measure.js";

const [was, ...ns] = process.argv.slice(2), RATE = 48000, all = { was: [], now: [] };
const load = async (root) => { const at = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)); return { ...(await at("music/song.js")), ...(await at("engine/render.js")), made: (await at("songs/dubstep.js")).default }; };
const sides = { was: await load(was), now: await load(".") }, row = (m) => m.bands.map((x) => x.toFixed(1).padStart(6)).join("");
for (const n of ns) for (const which of n % 2 ? ["now", "was"] : ["was", "now"]) {
  const { write, perform, Renderer, made } = sides[which], song = write(made, `dubstep/${n}`), score = perform(song), player = new Renderer(score, song);
  const [L, R] = [new Float32Array(score.sounding), new Float32Array(score.sounding)], began = performance.now();
  player.fill(L, R);
  const cost = (performance.now() - began) / (L.length / RATE), m = measure(L, R), top = L.reduce((a, x, i) => Math.max(a, Math.abs(x), Math.abs(R[i])), 0);
  all[which].push({ ...m, cost });
  const loud = score.sections.map((s) => { let e = 0; for (let i = s.f; i < s.f + s.n; i++) e += L[i] ** 2 + R[i] ** 2; return `${s.name.slice(0, 7)} ${(10 * Math.log10(e / 2 / s.n)).toFixed(0)}`; });
  console.log(`${which} ${n} ${song.kind.padEnd(8)}${row(m)} | level ${m.level.toFixed(1)} top ${top.toFixed(3)} | ${cost.toFixed(0)} ms/s\n    ${loud.join("  ")}`);
}
const [a, b] = [mean(all.was), mean(all.now)], cost = (x) => x.reduce((s, m) => s + m.cost, 0) / x.length;
console.log(`\nwas ${row(a)} level ${a.level.toFixed(1)}\nnow ${row(b)} level ${b.level.toFixed(1)}\n    ${b.bands.map((x, k) => (x - a.bands[k]).toFixed(1).padStart(6)).join("")}\ncost ${(cost(all.now) / cost(all.was)).toFixed(2)} times`);
