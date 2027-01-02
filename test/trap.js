// node test/trap.js LABEL N...: songs of the endless trap, whole, as files in out/trap; and how long its 808 sounds in the blows, how often it strikes in a bar, and how loud each commit is.
import { mkdirSync, writeFileSync } from "node:fs";
import { Renderer } from "../engine/render.js";
import { wav } from "../engine/wav.js";
import { perform, write } from "../music/song.js";
import song from "../songs/trap.js";

const [label, ...all] = process.argv.slice(2), RATE = 48000;
mkdirSync("out/trap", { recursive: true });
for (const n of all.map(Number)) {
  const made = write(song, `trap/${n}`), score = perform(made), it = new Renderer(score, made), l = new Float32Array(score.frames), r = new Float32Array(score.frames);
  for (let f = 0; f < l.length; f += RATE) it.fill(l.subarray(f, Math.min(l.length, f + RATE)), r.subarray(f, Math.min(l.length, f + RATE)));
  const { commits, title } = song.story(`trap/${n}`), low = new Set(score.players.flatMap((p, i) => (new RegExp(`^const ${p.replace(/_\d+$/, "")} = sub808\\(`, "m").test(commits.map((c) => c.text).join("\n")) ? [i] : [])));
  let on = 0, whole = 0, struck = 0, bars = 0; for (const s of score.sections.filter((s) => s.heat >= 0.95)) { whole += s.n; bars += s.bars; for (const e of score.events) if (low.has(e.p) && e.f < s.f + s.n && e.f + e.n > s.f) { on += Math.min(s.f + s.n, e.f + e.n) - Math.max(s.f, e.f); if (e.f >= s.f) struck++; } }
  const db = (s) => { let e = 0; for (let i = s.f; i < s.f + s.n; i++) e += l[i] ** 2 + r[i] ** 2; return (10 * Math.log10(e / (2 * s.n) + 1e-12)).toFixed(0); };
  console.log(`TRAP ${label} ${n} "${title}": the 808 sounds ${((100 * on) / whole).toFixed(0)} % of the blows, ${(struck / bars).toFixed(1)} strokes a bar; ${score.sections.map((s, i) => `${commits[i].drop ? "+" : ""}${db(s)}`).join(" ")}`);
  writeFileSync(`out/trap/${n} ${label} ${title}.wav`, new Uint8Array(wav([[l, r]], RATE)));
}
