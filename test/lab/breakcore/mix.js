// node test/lab/breakcore/mix.js OLD N...: another version's songs and this one's by turns: bands, loudness by section, cost.
import { resolve } from "node:path";
import { measure, mean } from "../../measure.js";
const [old, ...ns] = process.argv.slice(2), sides = {}, all = {}, costs = {};
for (const [name, root] of [["old", resolve(old)], ["new", process.cwd()]]) { sides[name] = { ...(await import(`${root}/music/song.js`)), ...(await import(`${root}/engine/render.js`)), song: (await import(`${root}/songs/breakcore.js`)).default }; all[name] = []; costs[name] = []; }
const row = (m) => m.bands.map((x) => x.toFixed(1).padStart(6)).join("") + ` | ${[m.level, m.punch, m.range].map((x) => x.toFixed(1).padStart(6)).join("")}`;
for (const n of ns) for (const [name, { song, write, perform, Renderer }] of Object.entries(sides)) {
  const made = write(song, `breakcore/${n}`), s = perform(made), L = new Float32Array(s.sounding), R = new Float32Array(s.sounding), t = performance.now();
  new Renderer(s, made).fill(L, R);
  const cost = ((performance.now() - t) * s.rate) / s.sounding, m = measure(L, R);
  all[name].push(m); costs[name].push(cost);
  console.log(`${n} ${name} ${s.kind} cost ${cost.toFixed(0)}\n   ${row(m)}\n   ${s.sections.map((x) => { let e = 0; for (let i = x.f; i < x.f + x.n; i++) e += (L[i] ** 2 + R[i] ** 2) / 2; return `${x.name} ${(10 * Math.log10(e / x.n)).toFixed(0)}`; }).join(", ")}`);
}
for (const name of Object.keys(sides)) console.log(`MEAN ${name} cost ${(costs[name].reduce((a, b) => a + b) / costs[name].length).toFixed(0)} ${row(mean(all[name]))}`);
