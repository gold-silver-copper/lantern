// node test/lab/witch-house/text.js N...: songs as text: each scene, and each round of it as every voice has it.
// node test/lab/witch-house/text.js --lives N...: tapes as programs: each copy, its rule, its line.
import { join, random, spelled } from "../../../music/index.js";
import { ground, omen } from "../../../music/old.js";
import { born, copied, kinship, rubs, spell, stuckness, words } from "../../../music/witch-house.js";
import { perform, write } from "../../../music/song.js";
import exported from "../../../songs/witch-house.js";
const args = process.argv.slice(2), NAMES = "c c# d eb e f f# g ab a bb b".split(" ");
if (args[0] === "--lives") {
  const learnt = new Set(), used = new Map(), ends = [];
  for (let i = 1; i <= 200; i++) {
    const rand = random(`text/${i}`), all = omen(rand), tune = join(all.take(12), all.skip(28)), under = (x) => ground(x, "phrygian", 4), new_ = [];
    const worn = copied(rand, tune, under(tune), { learnt: new_ }), clean = born(rand, worn.at(-1), { tune }, { seed: tune, way: under(worn.at(-1).line), learnt: new_ });
    { const { line } = clean.at(-1), d = line.events.map((e) => e.degree); ends.push([kinship(line, tune), kinship(line, worn.at(-1).line), stuckness(line), stuckness(worn.at(-1).line), rubs(line, tune), d.reduce((a, b) => a + b, 0) / d.length]); }
    for (const r of new_) learnt.add(r.name);
    for (const { by } of [...worn, ...clean]) if (by) used.set(by, (used.get(by) ?? 0) + 1);
    if (args.slice(1).includes(String(i))) for (const x of [...worn, ...clean]) console.log(`${(x.by ?? "-").padEnd(60)} ${x.step.toFixed(2)} ${x.far.toFixed(2)}  ${x.line.events.map((e) => `${e.at}|${e.degree}:${e.dur}`).join(" ")}\n     ${spelled(x.term)}`);
  }
  ["kin to the seed", "kin to the last copy", "halves stuck", "halves stuck in the last copy", "rubs against the seed", "mean degree"].forEach((what, i) => { const all = ends.map((x) => x[i]).sort((a, b) => a - b); console.log(`${what}: ${(all.reduce((a, b) => a + b, 0) / all.length).toFixed(2)}, from ${all[0].toFixed(2)} to ${all.at(-1).toFixed(2)}, one in ten over ${all[180].toFixed(2)} and under ${all[20].toFixed(2)}`); });
  console.log(`${learnt.size} rules were born in 200 lives; used:`); for (const [by, n] of [...used].sort((a, b) => b[1] - a[1]).slice(0, 50)) console.log(`${n} ${by}`);
  for (let i = 1; i <= 8; i++) { const s = spell(random(`text/${i}`)); console.log(JSON.stringify(s), words(s.rules, 7).join(" ")); }
} else for (const n of args) {
  const s = perform(write(exported, `witch-house/${n}`));
  console.log(`\n=== ${n}: ${s.title}, ${s.kind}, ${s.key}, ${s.bpm}`);
  for (const x of s.sections) {
    console.log(`${(x.f / 48000).toFixed(0)} s  ${x.name}, ${x.bars} bars, heat ${x.heat}`);
    for (let b = x.bar; b < x.bar + x.bars; b += 4) s.players.forEach((who, p) => {
      const to = Math.min(b + 4, x.bar + x.bars), own = s.events.filter((e) => e.p === p && e.f >= s.at[b] - 200 && e.f < s.at[to] - 200), place = (e) => { let bar = s.at.findLastIndex((f) => f <= e.f + 200); return `${bar - b + 1}.${((4 * (e.f - s.at[bar])) / (s.at[bar + 1] - s.at[bar]) + 1).toFixed(1)}`; };
      if (!own.length) return;
      if (own.some((e) => e.hit)) for (const hit of new Set(own.map((e) => e.hit))) console.log(`    ${`${who} ${hit}`.padEnd(13)} ${own.filter((e) => e.hit === hit).map(place).join(" ")}`);
      else console.log(`    ${who.padEnd(13)} ${own.map((e) => (e.tape ? "tape" : `${place(e)}${NAMES[Math.round(e.midi) % 12]}${Math.floor(e.midi / 12) - 1}`)).join(" ")}`);
    });
  }
}
