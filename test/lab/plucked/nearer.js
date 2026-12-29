// node test/lab/plucked/nearer.js x none: which amp comes nearer to real ones. Each may turn its knobs as often as the other
// on half the notes, three times from the same place by other chances, and the best of the three is told on the other half.
// The rigs: two that FreePats' FSBS went through (CC0), and the Marshall JVM 410H the new amp was made after (Miklanek and
// others, Zenodo 7970723, CC BY 4.0). The new one goes to the owner's ears if it is nearer in the mean over the two it was
// not made after, and on neither further by more than 0.5.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { constants, inflateRawSync } from "node:zlib";
import { filters } from "../../../players/guitar.js";
import { distance, onset, real, unfolds } from "../../like.js";
import { cut, pack } from "../../like/plucked.js";
import { decode } from "../../measure.js";
import { DRIVE, NEW, OLD, RATE, TONE, amped, mean, turned } from "./turned.js";

const CRUNCH = { gain: 6.6, tight: 85, boost: 2.7, mids: -1, bite: 1.6, body: 0.72, thump: 3, honk: -3.9, cone: 3.5, top: 6500, master: 1.12 };
const AMPS = [["old: three valves clip", { ...CRUNCH, stages: OLD }], ["new: one valve clips  ", { ...CRUNCH, stages: NEW, gain: 4.4 }]];
function judged(rig, pairs, keys, heard, more = {}) {
  const off = (row, some) => mean(some.map(({ x, seen }) => distance(seen, unfolds(heard(row, x)))));
  const [learnt, kept] = [0, 1].map((k) => pairs.filter((_, i) => i % 2 === k));
  return AMPS.map(([name, start]) => {
    const [row, best] = [7, 77, 777].map((seed) => turned({ ...start, ...more }, keys, 350, (r) => off(r, learnt), seed)).sort((a, b) => a[1] - b[1])[0], told = off(row, kept);
    console.log(`${rig}, ${name}: as it stood ${off({ ...start, ...more }, kept).toFixed(2)}, learnt ${best.toFixed(2)}, KEPT BACK ${told.toFixed(2)}  ${JSON.stringify(row, (_, v) => (typeof v === "number" ? +v.toPrecision(3) : v))}`);
    return told;
  });
}

const NOTES = ["C2_s1_01", "C3_s2_01", "A2_s2_01", "D3_s3_01", "D3_s3_soft_01", "C#4_s5_01", "B3_s5_soft_01", "C2_s1_soft_01", "C5_s6_01", "B3_s5_01"];
const note = async (rig, n) => real(await cut(`amp-${rig}-${n}`, pack(rig, `bridge/${n}.flac`), 2.5));
// (All is fetched before anything is worked at: a connection left alone for minutes breaks.)
const rigs = { dist1: [], dist2: [] };
for (const [rig, pairs] of Object.entries(rigs)) for (const n of NOTES) pairs.push({ x: await note("direct", n), seen: unfolds(await note(rig, n)) });

/** The first nine million bytes of a file in the Marshall's archive, by where it lies there; nothing if they are refused. */
async function part(name, at) {
  const file = `refs/jvm/${name}.wav`;
  if (existsSync(file)) return file;
  await new Promise((go) => setTimeout(go, 10000));
  const answer = await fetch("https://zenodo.org/api/records/7970723/files/MarshallJVM410H.zip/content", { headers: { Range: `bytes=${at}-${at + 9000000}` } });
  if (answer.status !== 206) { await answer.body?.cancel(); console.log(`the Marshall is left out: ${name}: ${answer.status}`); return null; }
  const bytes = Buffer.from(await answer.arrayBuffer()), from = 30 + bytes.readUInt16LE(26) + bytes.readUInt16LE(28);
  mkdirSync("refs/jvm", { recursive: true });
  writeFileSync(file, inflateRawSync(bytes.subarray(from), { finishFlush: constants.Z_SYNC_FLUSH }));
  return file;
}
/** Two seconds of every four and a half, where he plays: what went in, a fifth of a second before too, and what came out. */
async function marshall() {
  const into = await part("B5_M5_T5_G5-input", 2746458307), out = into && (await part("B5_M5_T5_G5-speakerout", 2842523817));
  if (!out) return null;
  const [[x], [y]] = [into, out].map(decode);
  let [best, late] = [0, 0];
  for (let l = -3000; l <= 3000; l++) { let s = 0; for (let i = 3000; i < 300000; i += 3) s += x[i] * y[i + l]; if (Math.abs(s) > best) [best, late] = [Math.abs(s), l]; }
  return Array.from({ length: 11 }, (_, k) => Math.round((1.5 + 4.4 * k) * RATE)).filter((a) => a + late + 2 * RATE < Math.min(x.length, y.length) && Math.hypot(...x.subarray(a, a + 2 * RATE)) / Math.sqrt(2 * RATE) > 0.02)
    .map((a) => ({ x: x.subarray(a - 9600, a + 2 * RATE), seen: unfolds(y.slice(a + late, a + late + 2 * RATE)) }));
}
const passages = await marshall().catch((e) => { console.log(`the Marshall is left out: ${e.message}`); return null; });

const told = Object.entries(rigs).map(([rig, pairs]) => judged(rig, pairs, [...DRIVE, ...TONE], (row, x) => onset(amped(row, x))));
const [old, now] = [0, 1].map((k) => mean(told.map((t) => t[k]))), worst = Math.max(...told.map(([a, b]) => b - a));
console.log(`the two it was not made after: old ${old.toFixed(2)}, new ${now.toFixed(2)}, on the worst ${worst.toFixed(2)} further: ${now < old && worst <= 0.5 ? "to the owner's ears" : "it rests"}`);
// (Its head was recorded without a box: a little air and no floor in its place.)
if (passages?.length) judged("the Marshall", passages, [...DRIVE, ["mids", -24, 24], ["bite", -24, 24], ["body", 0.05, 6], ["air", -12, 18], ["low", 20, 200]], (row, x) => amped(row, x, filters(RATE, ["shelf", 3000, 0.6, row.air], ["high", row.low, 0.7])).slice(9600), { air: 6, low: 60 });
