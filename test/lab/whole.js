// node test/lab/whole.js OTHER FROM TO: where a breakcore song is whole, there and here.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { settled, wholeBars } from "../laws/grow-breakcore.test.js";
const [other, from, to] = process.argv.slice(2), all = [];
for (let n = Number(from); n <= to; n++) {
  const row = [];
  for (const root of [other, "."]) {
    const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), { write, perform } = await load("music/song.js"), made = write((await load("songs/breakcore.js")).default, `breakcore/${n}`), score = perform(made), bars = wholeBars(made, score);
    row.push({ first: settled(bars, score.meter === 7 ? 4 : 8) + 1, share: bars.filter(Boolean).length / bars.length, seconds: score.sounding / 48000, told: score.sections.map((s) => `${s.bar + 1} ${s.name}`).join(" | "), about: `${made.kind} ${made.bpm} ${made.key} ${made.title}` });
  }
  all.push(row);
  console.log(`LAB ${n} whole from bar ${row.map((x) => x.first).join(" now ")}, share ${row.map((x) => x.share.toFixed(2)).join(" now ")}, ${row.map((x) => x.seconds.toFixed(0)).join(" now ")} s${row[0].about === row[1].about ? "" : `, OTHER SONG: ${row.map((x) => x.about).join(" / ")}`}`);
  if (n <= 8) console.log(`  then ${row[0].told}\n  now  ${row[1].told}`);
}
for (const k of ["first", "share", "seconds"]) console.log(`LAB mean ${k}: ${[0, 1].map((i) => (all.reduce((s, r) => s + r[i][k], 0) / all.length).toFixed(2)).join(" now ")}`);
