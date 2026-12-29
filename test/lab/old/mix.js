// node test/lab/old/mix.js GENRE NUMBER...: songs rendered, `evening`'s and these
// by turns: the bands of each, how loud each scene is, and the work a second of it costs.
import { existsSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { resolve } from "node:path";
import { head, mean, measure } from "../../measure.js";

const [genre, ...numbers] = process.argv.slice(2), RATE = 48000, roots = ["../evening", "."].filter((r) => existsSync(r)), all = {};
const row = (name, m) => `${name.slice(0, 26).padEnd(26)} ${m.bands.map((x) => x.toFixed(1).padStart(6)).join("")} | ${m.wide.map((x) => x.toFixed(0).padStart(4)).join("")} | ${[m.level, m.punch, m.moved, m.range].map((x) => x.toFixed(1).padStart(6)).join("")}`;
console.log(head);
for (const n of numbers) for (const root of roots) {
  const [{ perform, write }, { Renderer }, { default: exported }] = await Promise.all(["music/song.js", "engine/render.js", `songs/${genre}.js`].map((f) => import(resolve(root, f))));
  const made = write(exported, `${genre}/${n}`), score = perform(made), [L, R] = [new Float32Array(score.sounding), new Float32Array(score.sounding)];
  let t = performance.now();
  const player = new Renderer(score, made), ready = performance.now() - t, seconds = [];
  for (let at = 0; at < L.length; at += RATE) { t = performance.now(); player.fill(L.subarray(at, at + RATE), R.subarray(at, at + RATE)); seconds.push(performance.now() - t); }
  const m = measure(L, R), cost = seconds.reduce((a, b) => a + b, 0) / seconds.length;
  (all[root] ??= []).push({ m, cost, kind: score.kind });
  console.log(row(`${root === "." ? "now" : "was"} ${n} ${score.kind}`, m));
  let peak = 0;
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const loud = score.sections.map((s) => { let e = 0; for (let i = s.f; i < s.f + s.n; i++) e += L[i] ** 2 + R[i] ** 2; return `${s.name} ${s.heat.toFixed(2)}: ${(10 * Math.log10(e / (2 * s.n) + 1e-12)).toFixed(1)}`; });
  console.log(`  ${cost.toFixed(0)} ms/s (worst ${Math.max(...seconds).toFixed(0)}), ready in ${ready.toFixed(0)} ms, peak ${peak.toFixed(2)}; ${loud.join(", ")}`);
}
// Alike with alike: the mean of a kind, there and here, and what is between them.
for (const kind of ["", ...new Set(Object.values(all).flat().map((x) => x.kind))]) {
  const sides = roots.map((r) => (all[r] ?? []).filter((x) => !kind || x.kind === kind));
  sides.forEach((own, i) => { if (own.length) console.log(row(`${i ? "now" : "was"}: ${own.length} ${kind || "of all"}`, mean(own.map((x) => x.m))), `${(own.reduce((a, x) => a + x.cost, 0) / own.length).toFixed(1)} ms/s`); });
  if (sides.length === 2 && sides.every((own) => own.length)) { const [a, b] = sides.map((own) => mean(own.map((x) => x.m))); console.log(`  change by band: ${b.bands.map((x, k) => (x - a.bands[k]).toFixed(1)).join(" ")}`); }
}
