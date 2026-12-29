// node test/lab/heavy/read.js ROOT GENRE N: a song as its players' lines, a bar a row.
import { resolve } from "node:path";
const [root, genre, n, only] = process.argv.slice(2);
const { perform, write } = await import(resolve(root, "music/song.js"));
const { default: made } = await import(resolve(root, `songs/${genre}.js`));
const song = write(made, `${genre}/${n}`), s = perform(song), N = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const name = (m) => `${N[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;
console.log(s.title, "|", s.kind, s.bpm, s.key, (s.sounding / 48000).toFixed(0) + " s");
for (const x of s.sections) {
  console.log(`\n## ${x.name} (${x.bars}) heat ${x.heat} at ${(x.f / 48000).toFixed(0)}s, ${(x.n / x.bars / 48000).toFixed(2)}s a bar`);
  s.players.forEach((who, p) => {
    if (only && !only.split(",").includes(who)) return;
    const rows = [];
    for (let b = x.bar; b < x.bar + x.bars; b++) {
      const len = s.at[b + 1] - s.at[b], g = 4 * s.meter, es = s.events.filter((e) => e.p === p && e.f >= s.at[b] - 700 && e.f < s.at[b + 1] - 700);
      if (es[0]?.hit) { const by = {}; for (const e of es) { const k = Math.round((g * (e.f - s.at[b])) / len); (by[e.hit] ??= Array(g).fill("-"))[k] = e.vel < 0.45 ? "o" : e.vel > 0.85 ? "X" : "x"; } rows.push(Object.entries(by).map(([h, v]) => `${h} ${v.join("")}`).join("  ")); }
      else { let last = -1, t = ""; for (const e of es) { const k = +((s.meter * (e.f - s.at[b])) / len).toFixed(2); t += k === last ? `+${name(e.midi)}` : ` ${k}:${name(e.midi)}${e.mute ? "x" : ""}${e.tone ? "@" + e.tone.slice(0, 5) : ""}${e.bend ? ">" + e.bend : ""}${e.slide ? "~" : ""}`; last = k; } rows.push(t); }
    }
    if (rows.some(Boolean)) { console.log(`${who}:`); rows.forEach((r, i) => { const w = rows.indexOf(r); console.log(`   ${String(i + 1).padStart(2)} ${w < i && r ? `= ${w + 1}` : r}`); }); }
  });
}
