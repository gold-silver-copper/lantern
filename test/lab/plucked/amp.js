// node test/lab/plucked/amp.js: each rig's tone knobs are turned until a riff has with the new amp the balance it has with
// the old; the rows go into players/guitar.js here, for test/lab/plucked/heard.js to hear, and into out/.
import { readFileSync, writeFileSync } from "node:fs";
import { measure } from "../../measure.js";
import { Amp, guitar } from "../../../players/guitar.js";
import { NEW, OLD, RATE, TONE, amped, rms, turned } from "./turned.js";

/** What reaches the amp of a rig that plays some of everything: palmed strokes, open notes, fifths, a line. */
function dry(kind, base) {
  const got = [], run = Amp.prototype.run, player = guitar(kind, { pan: 0.5 }).make({ rate: RATE, bpm: 120 }), L = new Float32Array(128), R = new Float32Array(128);
  Amp.prototype.run = (x, n) => { for (let i = 0; i < n; i++) got.push(x[i]); };
  const events = [[0, 0.11, [0], true], [0.12, 0.11, [0], true], [0.24, 0.11, [0], true], [0.36, 0.6, [0]], [1, 0.9, [0, 7, 12]], [2, 0.11, [0], true], [2.12, 0.11, [0], true], [2.25, 0.7, [5, 12]], [3, 0.5, [12]], [3.5, 0.5, [15]], [4, 0.9, [3, 10, 15]], [5, 0.9, [7]]]
    .flatMap(([at, long, notes, mute]) => notes.map((up) => ({ f: Math.round((at * RATE) / 128) * 128, n: Math.round(long * RATE), midi: base + up, vel: 0.8, heat: 0.9, mute })));
  for (let at = 0; at < 6 * RATE; at += 128) { for (const e of events) if (e.f === at) player.note(e); player.run(L, R, 0, 128); }
  Amp.prototype.run = run;
  return Float64Array.from(got);
}
const file = new URL("../../../players/guitar.js", import.meta.url);
let source = readFileSync(file, "utf8");
for (const [kind, base] of Object.entries({ thall: 28, wall: 28, black: 45, doom: 31, crunch: 40, lead: 57 })) {
  const text = source.match(new RegExp(`\\n  ${kind}: (\\{ gain: .*\\}),\\n`))[1], row = Function(`return ${text}`)(), x = dry(kind, base);
  const was = amped({ ...row, stages: OLD }, x), before = measure(was, was).bands;
  const start = { mids: 0, bite: 0, body: 1, thump: 3.5, honk: 0, cone: 1.5, top: 4400, ...row, stages: NEW, gain: row.gain * 0.67, boost: 12.2, master: 0.71 };
  const far = (r) => { const y = amped(r, x); return measure(y, y).bands.map((v, k) => (before[k] > -50 ? v - before[k] : 0)); };
  const [found] = turned(start, TONE, 400, (r) => far(r).reduce((s, v) => s + v * v, 0));
  const now = Object.fromEntries(Object.entries(found).filter(([k]) => k !== "stages").map(([k, v]) => [k, typeof v === "number" ? +v.toPrecision(3) : v]));
  const y = amped({ ...now, stages: NEW }, x);
  now.trim = Math.round(2 * (row.trim + 20 * Math.log10(rms(was) / rms(y)))) / 2;
  source = source.replace(text, `{ ${Object.entries(now).map(([k, v]) => `${k}: ${v}`).join(", ")} }`);
  const crest = (z) => 20 * Math.log10(z.reduce((m, v) => Math.max(m, Math.abs(v)), 0) / rms(z));
  console.log(`${kind.padEnd(7)} off by ${far({ ...now, stages: NEW }).map((v) => v.toFixed(1)).join(" ")} dB in ${before.length} bands; crest ${crest(was).toFixed(1)} and ${crest(y).toFixed(1)}\n  ${kind}: { ${Object.entries(now).map(([k, v]) => `${k}: ${v}`).join(", ")} },`);
}
writeFileSync(file, source);
writeFileSync(new URL("../../../out/guitar-amp.js", import.meta.url), source);
