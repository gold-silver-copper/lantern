// node test/lab/old/read.js GENRE NUMBER...: songs as notes, a line a player and
// scene, in out/read-GENRE-NUMBER.txt: beat:note/beats.
import { mkdirSync, writeFileSync } from "node:fs";
import { perform, write } from "../../../music/song.js";

const [genre, ...numbers] = process.argv.slice(2), NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const { default: exported } = await import(`../../../songs/${genre}.js`), round = (x) => Math.round(x * 12) / 12, short = (x) => String(Number(x.toFixed(2)));
mkdirSync("out", { recursive: true });
for (const n of numbers) {
  const s = perform(write(exported, `${genre}/${n}`)), out = [`${n} ${s.title} (${s.kind}) ${s.key}, ${s.bpm} bpm, ${s.meter} in a bar`];
  for (const x of s.sections) {
    out.push(`\n--- ${x.name}, ${x.bars} bars, heat ${x.heat}`);
    s.players.forEach((who, p) => {
      const bars = Array.from({ length: x.bars }, () => []);
      for (const e of s.events) if (e.p === p && e.f >= x.f - 900 && e.f < x.f + x.n - 900) {
        let b = 0; while (b + 1 < x.bars && s.at[x.bar + b + 1] <= e.f + 1500) b++;
        const beat = (s.at[x.bar + b + 1] - s.at[x.bar + b]) / s.meter, at = short(Math.max(0, round((e.f - s.at[x.bar + b]) / beat))), what = e.midi === undefined ? e.hit ?? "tape" : NAMES[e.midi % 12] + (Math.floor(e.midi / 12) - 1), last = bars[b].at(-1);
        if (last?.at === at) last.what += `+${what}`; else bars[b].push({ at, what, long: e.midi === undefined ? "" : `/${short(round(e.n / beat))}`, tone: e.tone ? `@${e.tone}` : "" });
      }
      // (A bar that is the one before is not written twice.)
      const said = bars.map((b) => b.map((e) => `${e.at}:${e.what}${e.long}${e.tone}`).join(" "));
      if (said.some(Boolean)) out.push(`${who.padEnd(8)} ${said.map((t, i) => (t && t === said[i - 1] ? "%" : t || "-")).join(" | ")}`);
    });
  }
  writeFileSync(`out/read-${genre}-${n}.txt`, `${out.join("\n")}\n`);
  console.log(out[0]);
}
