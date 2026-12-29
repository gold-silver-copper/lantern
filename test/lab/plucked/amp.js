// node test/lab/plucked/amp.js x none: the amp whose second valve clips alone against the one whose three clip a little.
// First on a real guitar's notes, direct and through two real rigs (FreePats' FSBS, CC0): each amp may turn its knobs as
// often on half the notes, and is told on the other half. Then each rig's knobs are turned until a riff has the balance it
// had with the old amp; the rows go into players/guitar.js here, for test/lab/plucked/heard.js to hear.
import { readFileSync, writeFileSync } from "node:fs";
import { distance, onset, real, unfolds } from "../../like.js";
import { cut, pack } from "../../like/plucked.js";
import { measure } from "../../measure.js";
import { Amp, guitar } from "../../../players/guitar.js";

const RATE = 48000, OLD = [4.2, 2.6], NEW = [20, 0.81];
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
const amped = (row, x) => { const y = Float64Array.from(x); new Amp(RATE, row).run(y, y.length); return Float32Array.from(y); };

/** Turns the knobs of `row` that `keys` names, `tries` times, by chances of its own, and keeps what brings `loss` down. */
function turned(row, keys, tries, loss) {
  let seed = 7, wide = 0.35, best = loss(row);
  const next = () => (seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff, bell = () => Math.sqrt(-2 * Math.log(next() + 1e-9)) * Math.cos(2 * Math.PI * next());
  for (let i = 0; i < tries; i++) {
    const other = { ...row };
    for (const [key, low, high] of keys) if (next() < 0.4) other[key] = Math.min(high, Math.max(low, low > 0 ? row[key] * Math.exp(bell() * wide) : row[key] + bell() * wide * 8));
    const l = loss(other);
    if (l < best) { row = other; best = l; wide = Math.min(0.5, wide * 1.2); } else wide = Math.max(0.03, wide * 0.985);
  }
  return [row, best];
}
const TONE = [["mids", -14, 14], ["bite", -14, 14], ["thump", -9, 9], ["honk", -9, 9], ["cone", -8, 14], ["body", 0.05, 4], ["top", 2500, 9000]];
const DRIVE = [["gain", 0.3, 300], ["tight", 30, 400], ["boost", -2, 18], ["master", 0.1, 5]];
const CRUNCH = { gain: 6.6, tight: 85, boost: 2.7, mids: -1, bite: 1.6, body: 0.72, thump: 3, honk: -3.9, cone: 3.5, top: 6500, master: 1.12 };

const NOTES = ["C2_s1_01", "C3_s2_01", "A2_s2_01", "D3_s3_01", "D3_s3_soft_01", "C#4_s5_01", "B3_s5_soft_01", "C2_s1_soft_01", "C5_s6_01", "B3_s5_01"];
const note = async (rig, n) => real(await cut(`amp-${rig}-${n}`, pack(rig, `bridge/${n}.flac`), 2.5));
for (const rig of ["dist1", "dist2"]) {
  const pairs = [];
  for (const n of NOTES) pairs.push({ x: await note("direct", n), seen: unfolds(await note(rig, n)) });
  const off = (row, some) => mean(some.map(({ x, seen }) => distance(seen, unfolds(onset(amped(row, x))))));
  const [learnt, kept] = [0, 1].map((k) => pairs.filter((_, i) => i % 2 === k));
  for (const [name, start] of [["three valves clip", { ...CRUNCH, stages: OLD }], ["one valve clips  ", { ...CRUNCH, stages: NEW, gain: 4.4, boost: 9, master: 0.8 }]]) {
    const [row, best] = turned(start, [...DRIVE, ...TONE], 500, (r) => off(r, learnt));
    console.log(`${rig}, ${name}: learnt ${best.toFixed(2)}, kept back ${off(row, kept).toFixed(2)}  ${JSON.stringify(row, (_, v) => (typeof v === "number" ? +v.toPrecision(3) : v))}`);
  }
}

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
  console.log(`${kind.padEnd(7)} off by ${far(now).map((v) => v.toFixed(1)).join(" ")} dB in ${before.length} bands; crest ${crest(was).toFixed(1)} and ${crest(y).toFixed(1)}\n  ${kind}: { ${Object.entries(now).map(([k, v]) => `${k}: ${v}`).join(", ")} },`);
}
writeFileSync(file, source);
writeFileSync(new URL("../../../out/guitar-amp.js", import.meta.url), source);
