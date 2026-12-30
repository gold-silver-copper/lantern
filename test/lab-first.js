// The first bars of the first drop, song by song: node test/lab-first.js FROM TO. (To be deleted.)
import { perform, write } from "../music/song.js";
import { random } from "../music/random.js";
import dubstep, { CHARACTERS, material } from "../songs/dubstep.js";
const [from, to] = process.argv.slice(2).map(Number), NAMES = "c c# d d# e f f# g g# a a# b".split(" ");
for (let n = from; n <= to; n++) {
  const { c, text } = material(random(`dubstep/${n}`)), s = perform(write(dubstep, `dubstep/${n}`)), at = s.sections.find((x) => x.name === "drop");
  console.log(`\n${n}: ${s.kind}, "${Object.keys(CHARACTERS).find((x) => CHARACTERS[x] === c)}", ${s.key}, ${s.bpm} bpm, ${c.kit}; before it ${s.sections.slice(0, s.sections.indexOf(at)).map((x) => `${x.name} ${x.bars}`).join(", ")}; the drop at bar ${at.bar + 1}; ${text}`);
  const own = s.events.filter((e) => e.f >= at.f - 200 && e.f < at.f + 8 * s.perBeat - 200), place = (e) => Math.max(0, (e.f - at.f) / s.perBeat);
  for (const hit of new Set(own.filter((e) => e.hit && s.players[e.p] === "drums").map((e) => e.hit))) { const row = Array(32).fill("-"); for (const e of own) if (e.hit === hit) row[Math.min(31, Math.round(4 * place(e)))] = e.vel > 0.9 ? "X" : e.vel < 0.45 ? "o" : "x"; console.log(`   ${hit.padEnd(7)} ${row.slice(0, 16).join("")} ${row.slice(16).join("")}`); }
  for (const who of s.players.filter((x) => !/drums|air|word/.test(x))) { const mine = own.filter((e) => s.players[e.p] === who); if (mine.length) console.log(`   ${who.padEnd(7)} ${mine.map((e) => `${(1 + place(e)).toFixed(2).replace(/\.?0+$/, "")}:${NAMES[e.midi % 12]}${Math.floor(e.midi / 12) - 1}${e.wob ? `*${e.wob}` : ""}`).join(" ")}`); }
}
