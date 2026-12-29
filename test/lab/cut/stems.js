// node test/lab/cut/stems.js N...: whose the treble of breakcore is. The old songs (../was) and
// the new ones, both on the players of now, each part heard alone: dB in each band, not against the whole.
import { resolve } from "node:path";
import { measure } from "../../measure.js";

const PARTS = { drums: (who, p) => p.drums, low: (who) => who === "low", tune: (who) => who === "tune", others: (who, p) => !p.drums && who !== "low" && who !== "tune", all: () => true };
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
for (const root of [resolve("../was"), process.cwd()]) {
  const [{ write, perform }, { Renderer }, song] = await Promise.all(["music/song.js", "engine/render.js", "songs/breakcore.js"].map((x) => import(`${root}/${x}`)));
  for (const [part, of] of Object.entries(PARTS)) {
    const rows = process.argv.slice(2).map((n) => {
      const made = write(song.default, `breakcore/${n}`), score = perform(made), [L, R] = [new Float32Array(score.sounding), new Float32Array(score.sounding)];
      new Renderer({ ...score, events: score.events.filter((e) => of(score.players[e.p], made.players[score.players[e.p]])) }, made).fill(L, R);
      const m = measure(L, R);
      return m.bands.map((x) => x + m.level);
    });
    console.log(`${root.split("/").at(-1).padEnd(8)} ${part.padEnd(7)} ${rows[0].map((_, k) => mean(rows.map((r) => r[k])).toFixed(1).padStart(6)).join("")}`);
  }
}
