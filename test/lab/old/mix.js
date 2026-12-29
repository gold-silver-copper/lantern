// node test/lab/old/mix.js GENRE NUMBER...: songs rendered, `evening`'s and these
// by turns: the bands of each, how loud each scene is, and the work a second of it costs.
import { existsSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { resolve } from "node:path";
import { head, mean, measure } from "../../measure.js";

const [genre, ...numbers] = process.argv.slice(2), RATE = 48000, roots = ["../evening", "."].filter((r) => existsSync(r)), all = {}, costs = {};
const row = (name, m) => `${name.slice(0, 26).padEnd(26)} ${m.bands.map((x) => x.toFixed(1).padStart(6)).join("")} | ${m.wide.map((x) => x.toFixed(0).padStart(4)).join("")} | ${[m.level, m.punch, m.moved, m.range].map((x) => x.toFixed(1).padStart(6)).join("")}`;
console.log(head);
for (const n of numbers) for (const root of roots) {
  const [{ perform, write }, { Renderer }, { default: exported }] = await Promise.all(["music/song.js", "engine/render.js", `songs/${genre}.js`].map((f) => import(resolve(root, f))));
  const made = write(exported, `${genre}/${n}`), score = perform(made), [L, R] = [new Float32Array(score.sounding), new Float32Array(score.sounding)];
  let t = performance.now();
  const player = new Renderer(score, made), ready = performance.now() - t, seconds = [];
  for (let at = 0; at < L.length; at += RATE) { t = performance.now(); player.fill(L.subarray(at, at + RATE), R.subarray(at, at + RATE)); seconds.push(performance.now() - t); }
  const m = measure(L, R), cost = seconds.reduce((a, b) => a + b, 0) / seconds.length;
  (all[root] ??= []).push(m); (costs[root] ??= []).push(cost);
  console.log(row(`${root === "." ? "now" : "was"} ${n} ${score.kind}`, m));
  let peak = 0;
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const loud = score.sections.map((s) => { let e = 0; for (let i = s.f; i < s.f + s.n; i++) e += L[i] ** 2 + R[i] ** 2; return `${s.name} ${s.heat.toFixed(2)}: ${(10 * Math.log10(e / (2 * s.n) + 1e-12)).toFixed(1)}`; });
  console.log(`  ${cost.toFixed(0)} ms/s (worst ${Math.max(...seconds).toFixed(0)}), ready in ${ready.toFixed(0)} ms, peak ${peak.toFixed(2)}; ${loud.join(", ")}`);
}
const [was, now] = roots.map((r) => mean(all[r]));
for (const [i, r] of roots.entries()) console.log(row(`mean ${r}`, [was, now][i]), `${(costs[r].reduce((a, b) => a + b) / costs[r].length).toFixed(1)} ms/s`);
if (now) console.log(`change by band: ${now.bands.map((x, k) => (x - was.bands[k]).toFixed(1)).join(" ")}`);
