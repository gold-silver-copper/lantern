// node test/lab/thall/told.js OTHER: is each number still that song (kind, pace, name, key, seed), how long is it, and ten of them told.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { nods } from "../../../music/thall.js";

const MANY = 116, all = [];
for (const root of [process.argv[2], "."]) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), [{ write, perform }, file, { random }] = await Promise.all([load("music/song.js"), load("songs/thall.js"), load("music/random.js")]);
  all.push(Array.from({ length: MANY }, (_, i) => { const t = performance.now(), made = write(file.default, `thall/${i + 1}`), score = perform(made), ms = performance.now() - t; return { made, score, ms, it: file.material(random(`thall/${i + 1}`)) }; }));
}
const [was, is] = all, what = (x) => [x.made.title, x.made.kind, x.made.bpm, x.made.key, x.it.seed.cell, x.it.tunes[0].line.events.map((e) => e.degree).join()].join(" / ");
const other = is.flatMap((x, i) => (what(x) === what(was[i]) ? [] : [`${i + 1}: ${what(was[i])} is now ${what(x)}`]));
console.log(`${other.length} of ${MANY} are another song${other.length ? `:\n${other.slice(0, 10).join("\n")}` : ""}`);
for (const kind of ["void", "doom", "swarm", "ruin"]) { const s = is.filter((x) => x.made.kind === kind).map((x) => x.score.sounding / x.score.rate); console.log(`${kind}: ${s.length} songs, ${Math.min(...s).toFixed(0)} to ${Math.max(...s).toFixed(0)} s`); }
const ms = is.map((x) => x.ms).sort((a, b) => a - b), old = was.map((x) => x.ms).sort((a, b) => a - b);
console.log(`written in ${ms[58].toFixed(0)} ms, ${ms.at(-1).toFixed(0)} at worst; before ${old[58].toFixed(0)}, ${old.at(-1).toFixed(0)}`);
const seen = new Set(), row = (line, long) => { const out = Array(16 * long).fill("."); for (const e of line.loop(4 * long).events) out[Math.round(4 * e.at)] = e.hit ? "x" : e.mute ? "x" : (e.semis ?? e.degree ?? 0).toString(36); return out.join("").replace(/(.{16})(?=.)/g, "$1 "); };
for (const [i, { made, score }] of is.entries()) {
  if (seen.has(made.kind) || i > 100) continue;
  seen.add(made.kind);
  console.log(`\n==== thall ${i + 1}: ${made.title}, ${made.kind}, ${made.bpm} bpm, ${made.key}`);
  [...made.form()].forEach((s, k) => {
    console.log(`${(score.sections[k].f / score.rate).toFixed(0)}s ${s.name} (${s.bars} bars, heat ${s.heat}${s.pace ? `, pace ${Number(s.pace).toFixed(2)}` : ""}): ${Object.keys(s).filter((w) => s[w]?.events).join(" ")}`);
    for (const who of [s.riff ? "riff" : "wall", "lead", "far", "drums"]) if (s[who]) console.log(`   ${who.padEnd(5)} ${row(who === "drums" ? s.drums.filter((e) => e.hit === "snare" && e.vel > 0.5) : s[who], Math.min(8, s.bars))}`);
    if (s.riff) console.log(`   falls ${s.riff.events.filter((e) => e.bend).map((e) => `${e.at}:${e.bend}`).slice(0, 12).join(" ")}`);
    if (s.over) console.log(`   over  ${s.over.events.map((e) => `${e.chord.join("+")}${e.turns ? JSON.stringify(e.turns) : ""}`).join(" | ")}`);
  });
}
console.log(`\nnods: seeds ${(is.reduce((s, x) => s + nods(x.it.seed.text), 0) / MANY).toFixed(2)}`);
