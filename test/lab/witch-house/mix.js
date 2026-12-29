// node test/lab/witch-house/mix.js OTHER N...: bands, level and work of the same numbers in another checkout and here.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { head, mean, measure } from "../../measure.js";
const [other, ...numbers] = process.argv.slice(2), sums = new Map();
const show = (name, m, ms) => console.log(`${name.padEnd(26)} ${m.bands.map((x) => x.toFixed(0).padStart(4)).join("")} | ${m.wide.map((x) => x.toFixed(0).padStart(4)).join("")} | ${[m.level, m.punch, m.moved, m.range].map((x) => x.toFixed(1).padStart(6)).join("")}  ${ms.toFixed(0)} ms/s`);
console.log(head);
for (const n of numbers) for (const root of [other, "."]) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), { write, perform } = await load("music/song.js"), { default: exported } = await load("songs/witch-house.js"), { Renderer } = await load("engine/render.js");
  const made = write(exported, `witch-house/${n}`), s = perform(made), [L, R] = [new Float32Array(s.frames), new Float32Array(s.frames)], player = new Renderer(s, made), t = performance.now();
  for (let i = 0; i < s.frames; i += 48000) player.fill(L.subarray(i, i + 48000), R.subarray(i, i + 48000));
  const ms = (performance.now() - t) / (s.frames / 48000), m = measure(L, R), db = (x) => { let e = 0; for (let i = x.f; i < x.f + x.n; i++) e += L[i] ** 2 + R[i] ** 2; return (10 * Math.log10(e / x.n / 2 + 1e-12)).toFixed(0); };
  show(`${root === "." ? "new" : "old"} ${n} ${s.kind}`, m, ms); console.log(`    ${s.sections.map((x) => `${x.name} ${db(x)}`).join(", ")}`);
  sums.set(root, [...(sums.get(root) ?? []), [m, ms]]);
}
for (const [root, all] of sums) show(root === "." ? "mean, new" : "mean, old", mean(all.map(([m]) => m)), all.reduce((a, [, ms]) => a + ms, 0) / all.length);
