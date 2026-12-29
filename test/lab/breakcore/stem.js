// node test/lab/breakcore/stem.js N...: what a listener gets. The drums alone, rendered: how unlike "worse" is to the first scene with
// the break in it, and two loud scenes in a row to each other. A sound is told by how it swells in three bands on each sixteenth.
// Known beside it: the first bar of the tape against the same when it comes round (alike), and one song against another.
import { Renderer } from "../../../engine/render.js";
import { perform, write } from "../../../music/song.js";
import { Svf } from "../../../players/dsp.js";
import exported from "../../../songs/breakcore.js";

const RATE = 48000, mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), round = (x) => x.toFixed(2);
/** Three bands of a scene's drums, so many sixteenths from its beginning: how much louder each is than just before. */
function swells(sound, from, step, many) {
  const out = [];
  for (const [low, high] of [[30, 140], [180, 1200], [4000, 14000]]) {
    const a = new Svf(RATE), b = new Svf(RATE), level = new Float64Array(many + 1);
    a.set(low, 0.7); b.set(high, 0.7);
    for (let k = -1; k < many; k++) { let e = 0; for (let i = Math.round(from + k * step); i < Math.round(from + (k + 1) * step); i++) { a.run(sound[i] ?? 0); b.run(a.high); if (i > from + k * step + 60) e += b.low ** 2; } level[k + 1] = 10 * Math.log10(e / step + 1e-7); }
    out.push(Array.from({ length: many }, (_, k) => Math.max(0, level[k + 1] - level[k])));
  }
  return out;
}
/** 0: the same; 1: no more alike than chance. */
const apart = (x, y) => mean(x.map((a, i) => { const b = y[i], [p, r] = [mean(a), mean(b)]; let [xy, xx, yy] = [0, 0, 0]; a.forEach((v, k) => { xy += (v - p) * (b[k] - r); xx += (v - p) ** 2; yy += (b[k] - r) ** 2; }); return 1 - xy / Math.sqrt(xx * yy || 1); }));
const all = { "the first and worse": [], "two in a row": [], "known alike": [], "another song": [] };
let before = null;
for (const n of process.argv.slice(2)) {
  const made = write(exported, `breakcore/${n}`), score = perform(made), p = score.players.indexOf("drums"), L = new Float32Array(score.sounding), step = score.perBeat / 4, many = 16 * score.meter;
  new Renderer({ ...score, events: score.events.filter((e) => e.p === p) }, made).fill(L, new Float32Array(score.sounding));
  const loud = score.sections.filter((x) => x.heat >= 0.55 && x.bars * score.meter >= 16 && x.name !== "caught" && x.name !== "half of it" && score.events.some((e) => e.p === p && e.f >= x.f && e.f < x.f + 9999));
  const sound = (x, from = 0, long = many) => swells(L, x.f + from * step, step, long), first = loud.find((x) => x.bars * score.meter >= 28) ?? loud[0], worse = score.sections.find((x) => x.name === "worse");
  const hot = loud.filter((x) => x.heat >= 0.85), row = hot.slice(1).map((x, i) => apart(sound(x), sound(hot[i])));
  const got = { "the first and worse": apart(sound(first), sound(worse)), "two in a row": mean(row), ...(score.meter === 4 && first.name === "as it was taped" && { "known alike": apart(sound(first, 0, 16), sound(first, 32, 16)) }), ...(before && { "another song": apart(sound(first), before) }) };
  before = sound(first);
  for (const [k, v] of Object.entries(got)) all[k].push(v);
  console.log(`${n} ${score.kind}: ${Object.entries(got).map(([k, v]) => `${k} ${round(v)}`).join(", ")}`);
  // The same two scenes written out, a sixteenth a character: feet, and hands.
  for (const x of [first, worse]) {
    const rows = { kick: Array(many).fill("-"), snare: Array(many).fill("-") };
    for (const e of score.events) if (e.p === p && e.tape && e.f >= x.f - 9 && e.f < x.f + many * step) {
      const speed = e.rate / (e.slow ?? 1), span = (e.n / score.perBeat) * speed;
      for (const h of e.tape.beat.events) { const d = h.at - e.from, hit = h.hit === "bass" ? "kick" : h.hit; if (h.vel < 0.5 || !(hit in rows) || d < -0.01 || d >= span - 0.01) continue; const k = Math.floor(((e.f - x.f) / score.perBeat + (e.rev ? Math.max(0, span - d - speed / 4) : d) / speed) * 4 + 0.05); if (k < many) rows[hit][k] = e.rev ? "<" : e.rate > 1.2 ? "^" : e.rate < 0.85 ? "v" : e.crush ? "#" : "x"; }
    }
    for (const [who, row] of Object.entries(rows)) console.log(`   ${who === "kick" ? x.name.padEnd(28).slice(0, 28) : "".padEnd(28)} ${who.padEnd(5)} ${row.join("").replace(new RegExp(`(.{${4 * score.meter}})`, "g"), "$1 ")}`);
  }
}
for (const [k, v] of Object.entries(all)) console.log(`MEAN ${k}: ${round(mean(v))} of ${v.length}`);
