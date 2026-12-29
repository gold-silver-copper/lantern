// node test/lab/drums/held.js OTHER [ROWS]: how near each drum is to real ones,
// in another checkout and in this. First strokes nothing was fitted to, then the
// fitted ones; and how sharp the low drums start, real and ours.

import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { compare, plays, real } from "../../like.js";
import fitted from "../../like/drums.js";
import held from "../../like/drums-held.js";

const RATE = 48000, [other, only = "."] = process.argv.slice(2), asked = (rows) => rows.filter((r) => new RegExp(only).test(r.name));
const [was, now] = await Promise.all([resolve(other), process.cwd()].map(async (root) => (await import(pathToFileURL(`${root}/players/drums.js`))).drums));
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;

for (const [title, rows] of [["held back", held], ["fitted", fitted]]) {
  console.log(`${title.padEnd(18)}   was    now  theirs  ratios`);
  const all = [];
  for (const r of asked(rows)) {
    const [a, b] = [await compare({ ...r, player: was(r.kit) }), await compare({ ...r, player: now(r.kit) })];
    all.push([a.mine, b.mine, a.theirs]);
    console.log(r.name.padEnd(18), ...all.at(-1).map((v) => v.toFixed(2).padStart(6)), ` ${(a.mine / a.theirs).toFixed(2)} ${(b.mine / a.theirs).toFixed(2)}  of ${r.refs.length}`);
  }
  const [a, b, c] = [0, 1, 2].map((i) => mean(all.map((v) => v[i])));
  console.log("mean".padEnd(18), ...[a, b, c].map((v) => v.toFixed(2).padStart(6)), ` ${(a / c).toFixed(2)} ${(b / c).toFixed(2)}`);
}

/** The strongest pitch from one second to another, between two pitches, `step` cents fine. */
function strongest(x, from, to, low, high, step) {
  let [best, at] = [0, low];
  for (let f = low; f < high; f *= 2 ** (step / 1200)) {
    const w = (2 * Math.PI * f) / RATE;
    let [a, b] = [0, 0];
    for (let i = Math.round(from * RATE); i < Math.min(x.length, to * RATE); i++) { a += x[i] * Math.cos(w * i); b += x[i] * Math.sin(w * i); }
    if (a * a + b * b > best) [best, at] = [a * a + b * b, f];
  }
  return at;
}
/** Cents the first quarter second lies over what is left from half a second on. */
const glide = (x) => { const rest = strongest(x, 0.5, 0.9, 40, 400, 6); return 1200 * Math.log2(strongest(x, 0.02, 0.27, rest * 0.96, rest * 1.3, 2) / rest); };
console.log("starts sharp by, cents: each real one, ours was, ours now");
for (const r of asked([...fitted, ...held]).filter((q) => /tom|floor|bass|timpani|davul|frame|conga|snare/.test(q.name))) {
  const row = [];
  for (const { path, ...said } of r.refs) {
    const x = await real(path);
    if (x.length > 0.9 * RATE) row.push([x, ...[was, now].map((d) => plays(d(r.kit), { seconds: 1, ...said, total: 1.2 }))].map((v) => glide(v).toFixed(0)).join("/"));
  }
  console.log(r.name.padEnd(18), row.join("  ") || "none is long enough");
}
