// node test/lab/baroque/read.js [N]: lives of subjects, each generation with its rule; and N songs, scene by scene as they are written.
import { lineage } from "../../../music/baroque.js";
import { subject } from "../../../music/counterpoint.js";
import { spelled } from "../../../music/grow.js";
import { random } from "../../../music/random.js";
import { write } from "../../../music/song.js";
import baroque from "../../../songs/baroque.js";

const said = (line) => line.map((n) => `${n.degree}${n.sharp ? "#" : ""}:${n.long.toFixed(2).replace(/\.?0+$/, "")}`).join(" ");
for (let n = 1; n <= 4; n++) {
  const rand = random(`life/${n}`);
  console.log(`\nLIFE ${n}`);
  lineage(rand, subject(rand), {}).forEach((x, i) => console.log(`${i} ${x.by ?? "-"} (step ${x.step.toFixed(2)}, far ${x.far.toFixed(2)})\n    ${said(x.line)}\n    ${spelled(x.term)}`));
}
const uses = {};
for (let n = 1; n <= 100; n++) { const rand = random(`life/${n}`); for (const { by } of lineage(rand, subject(rand), {})) if (by) uses[by] = (uses[by] ?? 0) + 1; }
console.log(`\nRULES of 100 lives: ${Object.entries(uses).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([by, n]) => `${by} ${n}`).join("; ")}; ${Object.keys(uses).length} in all`);
let passacaglias = 0;
for (let n = 1; n <= 100; n++) {
  let s;
  try { s = write(baroque, `baroque/${n}`); } catch (why) { console.log(`\nSONG ${n}: ${why.stack.slice(0, 600)}`); continue; }
  // (So many as they come, and three passacaglias.)
  if (n > Number(process.argv[2] ?? 10) && !(s.kind === "passacaglia" && passacaglias++ < 3)) continue;
  console.log(`\nSONG ${n}: ${s.title}, ${s.bpm} bpm`);
  for (const x of s.form()) {
    console.log(`  ${x.name}, ${x.bars} bars, heat ${x.heat}`);
    for (const who of Object.keys(s.players)) { const text = x[who]?.events?.[0]?.src?.text; if (text && x[who].events[0].degree !== undefined && !x[who].events[0].chord) console.log(`    ${who}: ${text}`); }
  }
}
