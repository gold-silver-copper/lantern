// node test/lab/club/mix.js GENRE N...: each song and the same number of `evening`, by
// turns: balance, loudness by section, the highest sample, and what they cost.
import { measure, mean } from "../../measure.js";

const [genre, ...ns] = process.argv.slice(2), RATE = 48000;
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));
const load = async (root) => ({
  ...(await import(new URL("music/song.js", root))), ...(await import(new URL("engine/render.js", root))), made: (await import(new URL(`songs/${genre}.js`, root))).default,
});
const both = { now: await load(new URL("../../../", import.meta.url)), evening: await load(new URL("../../../../evening/", import.meta.url)) };
const all = { now: [], evening: [] };
const row = (m) => `${m.bands.map((x) => x.toFixed(1).padStart(6)).join("")} | level ${m.level.toFixed(1)} punch ${m.punch.toFixed(1)} moved ${m.moved.toFixed(1)} range ${m.range.toFixed(1)}`;

for (const n of ns) for (const which of n % 2 ? ["now", "evening"] : ["evening", "now"]) {
  const { write, perform, Renderer, made } = both[which];
  const song = write(made, `${genre}/${n}`), score = perform(song);
  const [L, R] = [new Float32Array(score.sounding), new Float32Array(score.sounding)];
  const player = new Renderer(score, song), costs = [];
  for (let at = 0; at < L.length; at += RATE) { const t = performance.now(); player.fill(L.subarray(at, at + RATE), R.subarray(at, at + RATE)); costs.push(performance.now() - t); }
  const cost = costs.reduce((a, b) => a + b) / (L.length / RATE);
  let top = 0;
  for (let i = 0; i < L.length; i++) { const x = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (!(x <= top)) top = x; }
  const loud = score.sections.map((s) => { let e = 0; for (let i = s.f; i < s.f + s.n; i++) e += L[i] ** 2 + R[i] ** 2; return [s.heat, db(Math.sqrt(e / 2 / s.n)), s.name]; });
  const level = (test) => { const x = loud.filter(([h]) => test(h)); return x.reduce((a, [, l]) => a + l, 0) / x.length; };
  const m = measure(L, R);
  all[which].push({ ...m, cost });
  console.log(`${which.padEnd(8)} ${genre} ${n} ${song.kind.padEnd(9)} ${row(m)} | top ${top.toFixed(3)} | ${cost.toFixed(0)} ms/s | hot over cool ${(level((h) => h >= 0.9) - level((h) => h <= 0.4)).toFixed(1)}\n         ${loud.map(([, l, w]) => `${w.slice(0, 6)} ${l.toFixed(0)}`).join("  ")}`);
}
const median = (x) => { const y = [...x].sort((p, q) => p - q); return (y[(y.length - 1) >> 1] + y[y.length >> 1]) / 2; };
const mid = (which) => all[which][0].bands.map((_, k) => median(all[which].map((m) => m.bands[k])));
const [p, q] = [mid("now"), mid("evening")];
console.log(`\nMEDIAN DIFF  ${p.map((x, k) => (x - q[k]).toFixed(1).padStart(6)).join("")}`);
const [a, b] = [mean(all.now), mean(all.evening)], cost = (x) => x.reduce((s, m) => s + m.cost, 0) / x.length;
console.log(`\nMEAN now     ${row(a)}\nMEAN evening ${row(b)}\nDIFFERENCE   ${a.bands.map((x, k) => (x - b.bands[k]).toFixed(1).padStart(6)).join("")}\nWIDTH DIFF   ${a.wide.map((x, k) => (x - b.wide[k]).toFixed(1).padStart(6)).join("")}\nCOST now ${cost(all.now).toFixed(0)}, evening ${cost(all.evening).toFixed(0)} ms/s: ${(cost(all.now) / cost(all.evening)).toFixed(2)} times`);
