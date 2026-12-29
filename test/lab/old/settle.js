// node test/lab/old/settle.js ROOT GENRE NUMBER...: the first two seconds of each scene gone to,
// against the same played to, in dB, for all and for each player: as it is; with the clock of the
// room's slow movement set to where it would be; and without room or echo, the player alone.
import { resolve } from "node:path";

const [root, genre, ...numbers] = process.argv.slice(2), RATE = 48000;
const [{ write, perform }, { Renderer }, { default: exported }] = await Promise.all(["music/song.js", "engine/render.js", `songs/${genre}.js`].map((f) => import(resolve(root, f))));
const level = (r) => { const L = new Float32Array(2 * RATE), R = new Float32Array(2 * RATE); r.fill(L, R); return 10 * Math.log10(L.reduce((s, x, i) => s + x * x + R[i] * R[i], 0) / L.length + 1e-9); };
const clocked = (r) => { (r.reverb ?? r.room).t = r.at; return r; };

for (const n of numbers) {
  const made = write(exported, `${genre}/${n}`), score = perform(made);
  const dry = { ...made, players: Object.fromEntries(Object.entries(made.players).map(([w, p]) => [w, { ...p, room: -60, echo: -60 }])) };
  console.log(`${root}: ${n} ${score.title}, ${score.bpm} bpm; as it is / room in step / dry`);
  for (const who of [null, ...score.players]) {
    const own = { ...score, events: score.events.filter((e) => !who || score.players[e.p] === who) }, wet = new Renderer(own, made), bare = new Renderer(own, dry), out = [];
    let at = 0;
    for (const s of score.sections.slice(1, 7)) {
      for (const r of [wet, bare]) r.fill(new Float32Array(s.f - at), new Float32Array(s.f - at));
      at = s.f + 2 * RATE;
      const [a, b] = [level(wet), level(bare)];
      out.push(a < -70 ? "-" : [level(new Renderer(own, made, s.f)) - a, level(clocked(new Renderer(own, made, s.f))) - a, level(new Renderer(own, dry, s.f)) - b].map((x) => x.toFixed(2)).join("/"));
    }
    console.log(`  ${(who ?? "all").padEnd(8)} ${out.join("  ")}`);
  }
}
