// The amps by themselves, fed with what the hands give them:
// node test/lab/amp.js parts [KIND...]   how large the signal is after each part of an amp: where it clips, and what its power valves get
// node test/lab/amp.js folds             what each brings that was never played, at twice and at four times the rate, and what that costs; and the old amp
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Amp } from "../../players/amp.js";
import { Box, impedance } from "../../players/cabinet.js";
import { RIGS, guitar } from "../../players/guitar.js";
import { AMPS, STROKES, played } from "./heavy-sounds.js";

const RATE = 48000, PIECE = 32;
/** The last commit with the amp there was before: three valves alike and a power amp that is one curve. */
const BEFORE = "2295290";
/** What a file of that commit gives. */
export async function before(path) {
  const root = fileURLToPath(new URL("../../", import.meta.url)), there = join(tmpdir(), `lantern-${BEFORE}`);
  if (!existsSync(there)) { const r = spawnSync("git", ["worktree", "add", "--detach", there, BEFORE], { cwd: root, encoding: "utf8" }); if (r.status) throw new Error(r.stderr); }
  return import(pathToFileURL(join(there, path)));
}
/** What the strings of a rig's first take give its amp when `events` are played, and that amp's own setting. */
export function direct(kind, events, seconds) {
  const run = Amp.prototype.run, takes = new Map();
  Amp.prototype.run = function (x, n) { if (!takes.has(this)) takes.set(this, []); takes.get(this).push(x.slice(0, n)); run.call(this, x, n); };
  try { played(guitar(kind), events, seconds); } finally { Amp.prototype.run = run; }
  return Float64Array.from([...takes.values()][0].flatMap((x) => [...x]));
}
/** What an amp makes of a signal: at the speaker's terminals, or `heard` of a box after them. */
export function through(amp, x, box) {
  const out = Float64Array.from(x), piece = new Float64Array(PIECE);
  for (let i = 0; i < out.length; i += PIECE) {
    const n = Math.min(PIECE, out.length - i);
    for (let k = 0; k < n; k++) piece[k] = out[i + k];
    amp.run(piece, n); box?.run(piece, n);
    for (let k = 0; k < n; k++) out[i + k] = piece[k];
  }
  return out;
}

/** What folds back when an amp is given 2.5 kHz as hard as a string can swing, dB against the tone and its own partials, all of it up to 8 kHz: `[of it, the loudest one, its Hz]`. (Twice the rate folds at 48 and 96 kHz: whatever it brings lies on a multiple of 500 Hz, and what belongs there on one of 2500.) */
export function folded(amp, box, f = 2500) {
  const y = through(amp, Float64Array.from({ length: 1.5 * RATE }, (_, i) => Math.sin((2 * Math.PI * f * i) / RATE)), box), from = RATE, n = RATE / 2;
  let [own, strange, worst, at] = [0, 0, 0, 0];
  for (let k = 500; k <= 8000; k += 500) {
    let [a, b] = [0, 0];
    for (let i = 0; i < n; i++) { const w = (2 * Math.PI * k * i) / RATE; a += y[from + i] * Math.cos(w); b += y[from + i] * Math.sin(w); }
    const e = a * a + b * b;
    if (k % f === 0) own += e; else { strange += e; if (e > worst) [worst, at] = [e, k]; }
  }
  return [10 * Math.log10(strange / own + 1e-20), 10 * Math.log10(worst / own + 1e-20), at];
}

/** The amp and the box of a rig. */
export const rigged = (kind, more) => [new Amp(RATE, { ...RIGS[kind], ...more, load: impedance({ cab: kind }) }), new Box(RATE, { cab: kind })];

function parts(kinds) {
  for (const kind of kinds.length ? kinds : [...AMPS.old, ...AMPS.now, "lead"]) for (const how of Object.keys(STROKES)) {
    const x = direct(kind, STROKES[how], 1), amp = rigged(kind)[0], sizes = amp.parts.map(() => ({ peak: 0, sum: 0, n: 0 }));
    amp.parts.forEach((part, k) => {
      const run = part.run;
      part.run = (y, n) => { run.call(part, y, n); for (let i = 0; i < n; i++) { sizes[k].peak = Math.max(sizes[k].peak, Math.abs(y[i])); sizes[k].sum += y[i] ** 2; } sizes[k].n += n; };
    });
    through(amp, x);
    console.log(`${kind.padEnd(8)}${how.padEnd(12)}in ${Math.max(...x.map(Math.abs)).toFixed(2)}  ${amp.parts.map((part, k) => `${part.constructor.name} ${sizes[k].peak.toPrecision(3)}/${Math.sqrt(sizes[k].sum / sizes[k].n).toPrecision(2)}`).join("  ")}`);
  }
}

/** What folds in every amp, the old and the new. */
async function folds() {
  const old = await before("players/amp.js");
  const say = ([all, worst, at]) => `${all.toFixed(0)} dB, the loudest ${worst.toFixed(0)} at ${at} Hz`;
  const x = Float64Array.from({ length: 4 * RATE }, (_, i) => Math.sin((2 * Math.PI * 82 * i) / RATE)), cost = (amp) => { through(amp, x); const t = performance.now(); through(amp, x); return ((performance.now() - t) / 4).toFixed(1); };
  // (A box is linear and folds nothing; but it can take the tone away and leave what lies beside it.)
  for (const kind of Object.keys(RIGS)) for (const times of [2, 4]) { const [, box] = rigged(kind), amp = () => rigged(kind, { times })[0]; console.log(`${kind.padEnd(8)}at ${times} times the rate ${say(folded(amp()))}; behind its box ${say(folded(amp(), box))}; ${cost(amp())} ms a second`); }
  // (Of the old ones, the one that was driven the hardest and the riff's.)
  for (const [name, how] of [["fuzz", { gain: 70, tight: 55, mids: 6, bite: -5, body: 0.6 }], ["thall", { gain: 20, tight: 190, boost: 6, mids: 1.5, bite: 0.5, body: 0.4 }]]) console.log(`${name} before: ${say(folded(new old.Amp(RATE, how)))}`);
}

if (process.argv[1]?.endsWith("lab/amp.js")) {
  const work = { parts, folds }[process.argv[2] ?? "parts"];
  if (!work) throw new Error("parts or folds");
  await work(process.argv.slice(3));
}
