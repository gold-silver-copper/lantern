// node test/lab/breakcore/print.js N...: songs as what they are: every generation, the rule that made it, and its line; and how often each rule was used.
import { spelled, unlike } from "../../../music/grow.js";
import { random } from "../../../music/random.js";
import { differ } from "../../../music/breakcore.js";
import breakcore, { decided, lives } from "../../../songs/breakcore.js";
import { perform, write } from "../../../music/song.js";

const text = (e) => (e.hit ? `${e.hit}${e.dur.is(1 / 2) ? "" : `:${e.dur}`}` : `${e.over ? "^" : ""}${e.degree}${"'".repeat(Math.max(0, e.oct ?? 0))}${",".repeat(Math.max(0, -(e.oct ?? 0)))}:${e.dur}`);
const line = (x, meter) => x.bars(meter).map((bar) => { let at = 0; return [...bar.events].sort((a, b) => a.at - b.at).map((e) => { const gap = e.at - at; at = Number(e.at.plus(e.dur)); return `${gap > 0.01 ? `-:${gap} ` : ""}${text(e)}`; }).join(" "); }).join(" | ");
for (const n of process.argv.slice(2)) {
  const rand = random(`breakcore/${n}`), about = decided(rand), t = performance.now(), it = lives(rand.fork("lives"), about);
  console.log(`\n==== ${n}: ${about.kind}, ${about.bpm}, ${about.key}, ${about.guest.name}; ${about.scenes.join(" ")}; lives in ${(performance.now() - t).toFixed(0)} ms, ${it.learnt.length} rules born`);
  const clock = (f) => `${Math.floor(f / 48000 / 60)}:${String(Math.floor(f / 48000) % 60).padStart(2, "0")}`;
  console.log(`when  ${perform(write(breakcore, `breakcore/${n}`)).sections.map((x) => `${clock(x.f)} ${x.name}`).join(" / ")}`);
  for (const [i, { beat, kit }] of it.beats.entries()) console.log(`${i ? "the other" : "the break"} (${kit})  ${[...new Map(beat.events.map((e) => [e.hit, e.src.text]))].map(([h, x]) => `${h} ${x}`).join("   ")}`);
  for (const who of ["knives", "tunes", "lows"]) it[who].forEach((x, i) => {
    const far = who === "knives" ? differ(x.heard, it.knives[0].heard) : unlike(x.line, it[who][0].line);
    if (who === "knives" && i === it.early + 1) console.log("   ---- the rules change, and the knife cuts its own tape ----");
    console.log(`${who.slice(0, -1)} ${i}  ${x.by ?? (i ? "(stands still)" : "(the seed)")}  step ${(who === "knives" && i ? differ(x.heard, it.knives[i - 1].heard) : x.step).toFixed(2)} from home ${far.toFixed(2)}\n   ${spelled(x.term)}\n   ${line(who === "tunes" ? it.sung[i] : x.line, it.M)}${who === "tunes" ? `\n   over ${it.overs[i].events[0].src.text}` : ""}`);
  });
}
const used = { knives: new Map(), tunes: new Map(), lows: new Map() };
for (let n = 1; n <= 100; n++) { const rand = random(`breakcore/${n}`), it = lives(rand.fork("lives"), decided(rand)); for (const [who, m] of Object.entries(used)) for (const x of it[who].slice(1)) m.set(x.by, (m.get(x.by) ?? 0) + 1); }
for (const [who, m] of Object.entries(used)) console.log(`\n${who}: ${[...m].sort((a, b) => b[1] - a[1]).slice(0, 45).map(([r, k]) => `${r} ${k}`).join(" / ")}`);
