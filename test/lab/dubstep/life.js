// node test/lab/dubstep/life.js WAS [N...]: a hundred songs of today's version and of this one side by side; then some as text, each generation with its rule.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spelled } from "../../../music/grow.js";
import { misheard, nods, telling } from "../../../music/dubstep.js";
import { random } from "../../../music/random.js";
import { material } from "../../../songs/dubstep.js";

const [was, ...asked] = process.argv.slice(2), mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), show = (x) => x.toFixed(2).padStart(6);
const alike = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / Math.max(1, a.size + b.size - n); };
const pairs = (all) => mean(all.flatMap((a, i) => all.slice(0, i).map((b) => alike(a, b))));
const middle = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
for (const root of [was, "."]) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), { write, perform } = await load("music/song.js"), { default: made } = await load("songs/dubstep.js"), songs = [], spent = [];
  for (let n = 1; n <= 100; n++) {
    const cpu = process.cpuUsage(), song = write(made, `dubstep/${n}`), s = perform(song), { user, system } = process.cpuUsage(cpu);
    spent.push((user + system) / 1000);
    const mouths = s.players.filter((who) => song.players[who].duck === 0.55);
    const heard = (x, test, what) => new Set(s.events.filter((e) => e.f >= x.f && e.f < x.f + x.n && test(s.players[e.p])).map((e) => `${what(e)}@${Math.round((4 * (e.f - x.f)) / s.perBeat)}`));
    const hot = s.sections.filter((x) => x.heat === 1 && x.bars === 8), says = hot.map((x) => heard(x, (w) => mouths.includes(w), (e) => `${mouths.indexOf(s.players[e.p])} ${e.midi - Math.min(...s.events.filter((o) => mouths.includes(s.players[o.p])).map((o) => o.midi))}`));
    songs.push({ says, form: new Set(s.sections.map((x, i) => `${i}${x.name}${x.bars}`)), first: heard(hot[0], (w) => mouths.includes(w), () => ""), last: heard(hot.at(-1), (w) => mouths.includes(w), () => ""), feet: heard(hot.at(-1), (w) => w === "drums", (e) => e.hit), tune: heard(s.sections.find((x) => s.events.some((e) => s.players[e.p] === "tune" && e.f >= x.f && e.f < x.f + x.n)), (w) => w === "tune", () => ""), name: s.sections.map((x) => x.name + x.bars).join(" "), sec: s.sounding / s.rate });
  }
  console.log(`\n${root}: ${new Set(songs.map((x) => x.name)).size} forms, ${Math.min(...songs.map((x) => x.sec)).toFixed(0)} to ${Math.max(...songs.map((x) => x.sec)).toFixed(0)} s; written in ${middle(spent).toFixed(0)} ms, at most ${Math.max(...spent.slice(3)).toFixed(0)} (CPU)`);
  console.log(`  neighbouring drops unlike ${show(mean(songs.flatMap(({ says }) => says.slice(1).map((x, i) => 1 - alike(x, says[i])))))}, first and last drop unlike ${show(mean(songs.map(({ says }) => 1 - alike(says[0], says.at(-1)))))}`);
  for (const what of ["form", "tune", "first", "last", "feet"]) console.log(`  songs alike in ${what.padEnd(6)} ${show(pairs(songs.map((x) => x[what])))}`);
}
const all = Array.from({ length: 100 }, (_, i) => material(random(`dubstep/${i + 1}`))), halves = (x, turn) => x.filter((_, k) => k && k !== turn && k < x.length - 1);
console.log(`\nof this one: a step ${show(mean(all.flatMap(({ talk, turn }) => halves(talk, turn).map((x) => x.step))))} (feet ${show(mean(all.flatMap(({ feet, turn }) => halves(feet, turn).map((x) => x.step))))}), the turn ${show(mean(all.map(({ talk, turn }) => misheard(talk[turn - 1].line, talk[turn].line))))}, the end from the beginning ${show(mean(all.map(({ talk }) => misheard(talk[0].line, talk.at(-1).line))))}; stood still ${show(mean(all.map(({ talk, turn }) => halves(talk, turn).filter((x) => !x.by).length)))} times`);
console.log(`  the critic says ${show(mean(all.map(({ talk }) => telling(talk[0].line))))} of the first, ${show(mean(all.map(({ talk }) => telling(talk.at(-1).line))))} of the last; of feet ${show(mean(all.map(({ feet }) => nods(feet[0].line))))} and ${show(mean(all.map(({ feet }) => nods(feet.at(-1).line))))}`);
/** Of the words of a sentence, how many have the rhythm of the first word of all, said forwards; and how many from its end. */
const beats = (w) => w.events.map((e) => Math.round(12 * e.at)).sort((x, y) => x - y).join(), known = (line, word) => mean(line.bars(2).map((w) => Number(beats(w) === beats(word))));
for (const [name, k] of [["first", () => 0], ["one after the turn", ({ turn }) => turn], ["last before home", ({ home }) => home - 1], ["one it comes home with", ({ home }) => home]]) {
  const share = (f) => mean(all.map((x) => known(x.talk[k(x)].line, f(x.talk[0].line.take(2)))));
  console.log(`  of the words in the ${name}: ${show(share((w) => w))} go as the very first did, ${show(share((w) => w.reverse()))} so from their end; ${show(mean(all.map((x) => x.talk[k(x)].line.events.length)))} notes`);
}
const count = new Map();
for (const { talk, feet } of all) for (const [who, x] of [["mouth", talk], ["feet", feet]]) for (const { by } of x) if (by) count.set(`${who} ${by}`, (count.get(`${who} ${by}`) ?? 0) + 1);
console.log(`  ${new Set(all.flatMap((x) => x.born)).size} rules were born and used, ${show(mean(all.map((x) => x.born.length)))} a song, by ${all.filter((x) => x.born.length).length} of 100 songs\n${[...count].sort((a, b) => b[1] - a[1]).slice(0, 70).map(([x, n]) => `  ${String(n).padStart(3)} ${x}`).join("\n")}`);
/** Sixteen steps a bar: whose mouth, `a` and `b`, `!` the third's; `-` goes on. */
const drawn = (line) => { const row = Array(64).fill("."); for (const e of line.events) { const at = Math.min(63, Math.round(4 * e.at)); for (let k = at; k < Math.min(64, Math.round(4 * e.at.plus(e.dur))); k++) row[k] = k === at ? "ab!"[e.m] : "-"; } return row.join("").replace(/(.{16})(?=.)/g, "$1 | ").replace(/([^ |]{8})(?=[^ |])/g, "$1 "); };
const beaten = (line, who) => { const row = Array(64).fill("."); for (const e of line.events) if (e.hit === who) row[Math.min(63, Math.round(4 * e.at))] = "x"; return row.join("").replace(/(.{16})(?=.)/g, "$1 | ").replace(/([^ |]{8})(?=[^ |])/g, "$1 "); };
const pitches = (line) => line.events.map((e) => `${e.degree}${e.wob ? `*${+e.wob.toFixed(1)}` : ""}${e.bend ? `>${e.bend}` : ""}${e.tone ? e.tone[0] : ""}`).join(" ");
for (const n of asked) {
  const { kind, text, life, talk, feet, tunes, turn, born } = material(random(`dubstep/${n}`));
  console.log(`\n## ${n} ${kind}: ${text}\n   ${life.map((x) => x.name + (x.bars || "")).join(" ")}\n   born: ${born.join("; ")}`);
  const { default: dubstep } = await import("../../../songs/dubstep.js"), { perform, write } = await import("../../../music/song.js"), score = perform(write(dubstep, `dubstep/${n}`));
  console.log(`   "${score.title}", ${score.bpm} bpm, ${score.key}: ${score.sections.map((x) => `${x.name} ${Math.floor(x.f / score.rate / 60)}:${String(Math.floor(x.f / score.rate) % 60).padStart(2, "0")}`).join(", ")}`);
  talk.forEach((x, k) => console.log(`${k === turn ? "   ---- the same program, every word from its end ----\n" : ""}${String(k).padStart(2)} ${x.by ?? "as it is"} (${x.step.toFixed(2)}, says ${telling(x.line).toFixed(1)})\n   ${spelled(x.term)}\n   ${drawn(x.line)}\n   ${pitches(x.line)}\n   feet: ${feet[k].by ?? "-"} (${nods(feet[k].line).toFixed(1)})\n   k ${beaten(feet[k].line, "kick")}\n   s ${beaten(feet[k].line, "snare")}`));
  tunes.forEach((x, k) => console.log(` tune ${k} ${x.by ?? ""}: ${spelled(x.term)}\n   ${x.line.events.map((e) => `${e.degree}@${+Number(e.at).toFixed(2)}`).join(" ")}`));
}
