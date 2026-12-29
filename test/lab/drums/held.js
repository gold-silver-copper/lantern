// node test/lab/drums/held.js OTHER [ROWS]: how near each drum is to real ones,
// in another checkout and in this. First strokes nothing was fitted to, then the
// fitted ones.

import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { compare } from "../../like.js";
import fitted from "../../like/drums.js";
import held from "../../like/drums-held.js";

const [other, only = "."] = process.argv.slice(2), asked = (rows) => rows.filter((r) => new RegExp(only).test(r.name));
const [was, now] = await Promise.all([resolve(other), process.cwd()].map(async (root) => (await import(pathToFileURL(`${root}/players/drums.js`))).drums));
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;

for (const [title, rows] of [["held back", held], ["fitted", fitted]]) {
  console.log(`${title.padEnd(18)}   was    now  theirs  ratios`);
  const all = [];
  for (const r of asked(rows)) {
    const [a, b] = [await compare({ ...r, player: was(r.kit) }), await compare({ ...r, player: now(r.kit) })];
    if (a.missing) { console.log(`${r.name.padEnd(18)} left out: ${a.missing}`); continue; }
    all.push([a.mine, b.mine, a.theirs]);
    console.log(r.name.padEnd(18), ...all.at(-1).map((v) => v.toFixed(2).padStart(6)), ` ${(a.mine / a.theirs).toFixed(2)} ${(b.mine / a.theirs).toFixed(2)}  of ${r.refs.length}`);
  }
  const [a, b, c] = [0, 1, 2].map((i) => mean(all.map((v) => v[i])));
  console.log("mean".padEnd(18), ...[a, b, c].map((v) => v.toFixed(2).padStart(6)), ` ${(a / c).toFixed(2)} ${(b / c).toFixed(2)}`);
}
