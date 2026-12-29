// node test/lab/dungeon/read.js FROM TO: dungeon synth songs as text: each scene, when it is, and who plays what.
import { random } from "../../../music/random.js";
import { perform, write } from "../../../music/song.js";
import dungeonSynth from "../../../songs/dungeon-synth.js";

const [from = 1, to = 10] = process.argv.slice(2).map(Number);
const said = (line, meter, bars) => line.take(meter * Math.min(16, bars)).bars(meter).map((bar) => bar.events.map((e) => `${e.hit ?? (e.chord ? `[${e.chord}]` : e.degree)}${e.oct ? (e.oct > 0 ? "'" : ",") : ""}${e.hit ? `@${e.at}` : `:${e.dur}`}`).join(" ")).join(" | ");
for (let n = from; n <= to; n++) {
  const made = write(dungeonSynth, `dungeon-synth/${n}`), score = perform(made);
  console.log(`\n==== ${n}: ${made.title}, a ${made.kind} in ${made.key}, ${made.meter}/4 at ${made.bpm}, ${(score.sounding / 48000).toFixed(0)} s`);
  [...made.form({ rand: random("x") })].forEach((s, i) => {
    console.log(`\n${(score.sections[i].f / 48000).toFixed(0)}s  ${s.name}  (${s.key ?? made.key}, ${s.bars} bars, heat ${s.heat})`);
    for (const [who, line] of Object.entries(s)) if (line?.events && who !== "over" && line.events.some((e) => e.means && e.means !== "speaks")) console.log(`  ${who.padEnd(8)} ${said(line, made.meter, s.bars)}`);
    if (s.over) console.log(`  chords   ${s.over.take(made.meter * Math.min(16, s.bars)).events.map((e) => `[${e.chord}]`).join(" ")}`);
  });
}
