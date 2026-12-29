// node test/lab/club/read.js GENRE N...: the lines of songs as text.
import { perform, write } from "../../../music/song.js";
const [g, ...ns] = process.argv.slice(2);
const made = (await import(`../../../songs/${g}.js`)).default;
const full = process.env.FULL;
for (const n of ns) {
  const m = write(made, `${g}/${n}`), s = perform(m);
  console.log(`\n## ${g} ${n} ${m.title}, ${m.kind} ${m.bpm} ${m.key} sw ${m.swing}`);
  const shown = new Set();
  for (const x of s.sections) {
    console.log(`-- ${x.name} ${x.bars} h${x.heat}`);
    s.players.forEach((w, p) => {
      if (!full && !["hook", "low", "tune"].includes(w) ) return;
      const t = [...new Set(s.events.filter((e) => e.p === p && e.f >= x.f && e.f < x.f + x.n).map((e) => (e.hit ? `${e.hit}: ` : "") + e.src?.text))].filter((t) => { const k = w + t; if (shown.has(k)) return false; shown.add(k); return true; });
      if (t.length) console.log(`   ${w}: ${t.join("\n        ")}`);
    });
  }
}
