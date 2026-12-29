// node test/lab/old/settle.js ROOT GENRE NUMBER...: each scene's first two seconds, gone to and
// played to: how far apart in dB, for the whole and for each player alone.
import { resolve } from "node:path";
const [root, genre, ...numbers] = process.argv.slice(2), RATE = 48000;
const [{ write, perform }, { Renderer }, { default: exported }] = await Promise.all(["music/song.js", "engine/render.js", `songs/${genre}.js`].map((f) => import(resolve(root, f))));
const level = (r, n) => { const L = new Float32Array(n), R = new Float32Array(n); r.fill(L, R); return 10 * Math.log10(L.reduce((s, x, i) => s + x * x + R[i] * R[i], 0) / n + 1e-9); };
for (const n of numbers) {
  const made = write(exported, `${genre}/${n}`), score = perform(made);
  console.log(`${n} ${score.title}, ${score.bpm} bpm`);
  for (const who of [null, ...score.players]) {
    const p = score.players.indexOf(who), own = { ...score, events: score.events.filter((e) => !who || e.p === p) }, through = new Renderer(own, made), out = [];
    let at = 0;
    for (const s of score.sections.slice(1, 7)) {
      through.fill(new Float32Array(s.f - at), new Float32Array(s.f - at));
      const [a, b] = [level(new Renderer(own, made, s.f), 2 * RATE), level(through, 2 * RATE)];
      at = s.f + 2 * RATE;
      out.push(b < -70 ? "-" : `${(a - b).toFixed(2)} (at ${b.toFixed(0)})`);
    }
    console.log(`  ${(who ?? "all").padEnd(8)} ${out.join("  ")}`);
  }
}
