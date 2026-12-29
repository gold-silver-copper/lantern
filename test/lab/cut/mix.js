// node test/lab/cut/mix.js GENRE N...: each song of `evening` and of now by turns,
// from the sound: loudness by section, bands, and what it costs. `was`, if it is
// there, is the songs of `evening` with the players of now.
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { measure, mean } from "../../measure.js";

const [genre, ...ns] = process.argv.slice(2);
const load = async (root) => ({ ...(await import(`${root}/music/song.js`)), ...(await import(`${root}/engine/render.js`)), ex: (await import(`${root}/songs/${genre}.js`)).default });
const sides = { evening: await load(resolve("../evening")), ...(existsSync("../was") && { was: await load(resolve("../was")) }), now: await load(resolve(".")) };
const row = (m) => `${m.bands.map((x) => x.toFixed(1).padStart(6)).join("")} | ${[m.level, m.punch, m.moved, m.range].map((x) => x.toFixed(1).padStart(6)).join("")}`;
const av = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), all = {}, costs = {}, wrote = {};
for (const name of Object.keys(sides)) for (const x of [all, costs, wrote]) x[name] = [];

// Writing, warm, by turns.
for (let n = 1; n <= 60; n++) for (const [name, { ex, write, perform }] of Object.entries(sides)) {
  const t = performance.now();
  perform(write(ex, `${genre}/${n}`));
  if (n > 5) wrote[name].push(performance.now() - t);
}
for (const [name, w] of Object.entries(wrote)) console.log(`${genre} ${name} writes in ${av(w).toFixed(0)} ms, ${Math.max(...w).toFixed(0)} at most`);

for (const n of ns) for (const [name, { ex, write, perform, Renderer }] of Object.entries(sides)) {
  const made = write(ex, `${genre}/${n}`), s = perform(made), t = performance.now(), r = new Renderer(s, made);
  const [L, R] = [new Float32Array(s.sounding), new Float32Array(s.sounding)];
  r.fill(L, R);
  const cost = (performance.now() - t) / (s.sounding / s.rate), m = measure(L, R);
  const levels = s.sections.map((x) => { let e = 0; for (let i = x.f; i < x.f + x.n; i++) e += (L[i] ** 2 + R[i] ** 2) / 2; return [x.heat, 10 * Math.log10(e / x.n), x.name]; });
  const [hot, cool] = [levels.filter(([h]) => h >= 0.9), levels.filter(([h]) => h <= 0.4)].map((x) => av(x.map(([, l]) => l)));
  all[name].push(m); costs[name].push(cost);
  console.log(`${genre} ${n} ${name} ${s.kind} cost ${cost.toFixed(0)} hot-cool ${(hot - cool).toFixed(1)}\n   ${row(m)}\n   ${levels.map(([, l, w]) => `${w} ${l.toFixed(0)}`).join(", ")}`);
}
for (const name of Object.keys(sides)) console.log(`MEAN ${genre} ${name.padEnd(7)} cost ${av(costs[name]).toFixed(0)} ${row(mean(all[name]))}`);
console.log(`COST ${genre} ${(av(costs.now) / av(costs.evening)).toFixed(2)} times evening`);
