// node test/lab/trap/story.js NUMBER...: a song as text, each age of it, the rule that made it and its line.
import { life } from "../../../songs/trap.js";
import trap from "../../../songs/trap.js";
import { perform, write } from "../../../music/song.js";
import { random } from "../../../music/random.js";
import { spelled } from "../../../music/grow.js";

const bars = (x, f) => x.bars().map((b) => b.events.map(f).join(" ") || "-").join(" | ");
const note = (e) => `${e.at}=${e.degree}:${e.dur}${e.hard ? "!" : ""}${e.slide ? "~" : ""}${e.bend ? `>${e.bend}` : ""}`;
const SHOWS = {
  way: (x) => x.events.map((e) => e.degree).join(" "), tune: (x) => bars(x, note), low: (x) => bars(x, note),
  hats: (x) => x.bars().map((b) => { const row = Array(16).fill(0), sign = Array(16).fill("x"); for (const e of b.events) { const i = Math.min(15, Math.floor(4 * e.at + 1e-6)); row[i]++; if (e.hit === "open") sign[i] = "O"; } return row.map((n, i) => (n > 1 ? n : n ? sign[i] : "-")).join(""); }).join(" "),
};
SHOWS.talk = SHOWS.hats;
for (const n of process.argv.slice(2)) {
  const made = write(trap, `trap/${n}`), score = perform(made), { ages, order, habits } = life(random(`trap/${n}`).fork("life"));
  console.log(`\n######## trap ${n}: ${made.title}, ${made.kind}, ${made.key}, ${made.bpm} bpm, ${(score.sounding / score.rate).toFixed(0)} s`);
  let last = {};
  ages.forEach((all, i) => {
    const x = score.sections[i];
    console.log(`\n---- ${order[i]} "${x.name}" at ${(x.f / score.rate).toFixed(0)} s: ${score.players.filter((_, p) => score.events.some((e) => e.p === p && e.f >= x.f && e.f < x.f + x.n)).join(", ")}`);
    for (const age of all) for (const [who, one] of Object.entries(age)) {
      if (last[who] === one) continue;
      last[who] = one;
      console.log(`${who.padEnd(4)} ${one.by ?? "as it is"} (${one.step.toFixed(2)}, ${one.far.toFixed(2)} from the first)\n       ${spelled(one.term)}\n       ${SHOWS[who](one.line)}`);
    }
  });
  console.log(`habits: ${[...habits].sort((a, b) => b[1] - a[1]).map(([x, k]) => `${x} ${k}`).join("; ")}`);
}
