// node test/lab/cut/costs.js KIND [MANY]: who costs what in living's songs of a kind, `evening` and
// now: ms of work for each second of the song, each player alone; and once more, when his strokes are made.
import { resolve } from "node:path";

const [kind, many = "6"] = process.argv.slice(2);
for (const root of [resolve("../evening"), process.cwd()]) {
  const [{ write, perform }, { Renderer }, song] = await Promise.all(["music/song.js", "engine/render.js", "songs/living.js"].map((x) => import(`${root}/${x}`)));
  const all = [];
  for (let n = 1; all.length < +many; n++) { const made = write(song.default, `living/${n}`); if (made.kind === kind) all.push([n, made, perform(made)]); }
  console.log(`\n${root.split("/").at(-1)}: ${all.map(([n]) => n).join(" ")}`);
  const time = (made, score, events) => { const L = new Float32Array(score.sounding), t = performance.now(); new Renderer({ ...score, events }, made).fill(L, new Float32Array(score.sounding)); return ((performance.now() - t) * score.rate) / score.sounding; };
  for (const who of [null, ...all[0][2].players, "second"].filter((x, i, a) => a.indexOf(x) === i)) {
    const rows = all.filter(([, , s]) => who === null || s.players.includes(who)).map(([, made, score]) => {
      const p = score.players.indexOf(who), own = score.events.filter((e) => who === null || e.p === p);
      return [0, 1].map(() => time(made, score, own)).concat(new Set(own.map((e) => `${e.hit}`)).size, own.reduce((s, e) => s + e.n, 0) / score.sounding);
    });
    if (rows.length) console.log(`${(who ?? "ALL").padEnd(8)} ${rows.map(([a, b]) => `${a.toFixed(0)}/${b.toFixed(0)}`.padStart(9)).join("")}   mean ${[0, 1].map((k) => (rows.reduce((s, r) => s + r[k], 0) / rows.length).toFixed(1)).join("/")}, sounding ${(rows.reduce((s, r) => s + r[3], 0) / rows.length).toFixed(2)}, drums ${Math.max(...rows.map((r) => r[2]))}`);
  }
}
