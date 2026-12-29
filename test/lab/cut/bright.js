// node test/lab/cut/bright.js MANY PARTS ROOT...: breakcore's bands (dB, not against the whole) in its hot sections
// alone, the mean of so many songs and how sure it is; with `parts` each part of the band by itself as well.
import { resolve } from "node:path";
import { measure } from "../../measure.js";

const [many, parts, ...roots] = process.argv.slice(2), OWN = ["low", "tune", "other", "bed", "word", "air"];
const PARTS = { all: () => true, drums: (who, p) => p.drums, ...Object.fromEntries(OWN.map((x) => [x, (who) => who === x])), guests: (who, p) => !p.drums && !OWN.includes(who) };
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
const sure = (all) => Math.sqrt(mean(all.map((x) => (x - mean(all)) ** 2)) / (all.length - 1));
for (const root of roots.map((r) => resolve(r))) {
  const [{ write, perform }, { Renderer }, song] = await Promise.all(["music/song.js", "engine/render.js", "songs/breakcore.js"].map((x) => import(`${root}/${x}`)));
  for (const [part, of] of Object.entries(PARTS).slice(0, parts === "parts" ? 99 : 1)) {
    const rows = [];
    for (let n = 1; n <= +many; n++) {
      const made = write(song.default, `breakcore/${n}`), score = perform(made), events = score.events.filter((e) => of(score.players[e.p], made.players[score.players[e.p]]));
      const hot = score.sections.filter((s) => s.heat >= 0.9), inHot = events.filter((e) => hot.some((s) => e.f >= s.f && e.f < s.f + s.n));
      if (!inHot.length) continue;
      const [L, R] = [new Float32Array(score.sounding), new Float32Array(score.sounding)];
      new Renderer({ ...score, events }, made).fill(L, R);
      const [l, r] = [L, R].map((x) => Float32Array.from(hot.flatMap((s) => [...x.subarray(s.f, s.f + s.n)])));
      const m = measure(l, r);
      rows.push({ kind: made.kind, bands: m.bands.map((x) => x + m.level) });
    }
    const line = (name, some) => console.log(`${root.split("/").at(-1).padEnd(8)} ${name.padEnd(8)} ${String(some.length).padStart(3)} ${some[0].bands.map((_, k) => mean(some.map((x) => x.bands[k])).toFixed(1).padStart(6)).join("")}  +-${some[0].bands.map((_, k) => sure(some.map((x) => x.bands[k])).toFixed(1).padStart(4)).join("")}`);
    line(part, rows);
    if (part === "all") for (const kind of new Set(rows.map((x) => x.kind))) line(kind, rows.filter((x) => x.kind === kind));
  }
}
