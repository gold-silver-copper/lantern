// The amps by themselves, fed with what the hands give them:
// node test/lab/amp.js parts [KIND...]   how large the signal is after each part of an amp: where it clips, and what its power valves get
// node test/lab/amp.js times [KIND...]   what each part costs, in a version before and now, and how far apart the two sound
// node test/lab/amp.js fronts [KIND...]  how much brighter a chug begins than it goes on, after each part, and with each suspect taken away
// node test/lab/amp.js folds             what each brings that was never played, at twice and at four times the rate, and what that costs; and the old amp
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Amp } from "../../players/amp.js";
import { Box, impedance } from "../../players/cabinet.js";
import { RIGS, guitar } from "../../players/guitar.js";
import { measure } from "../measure.js";
import { Biquad } from "../../players/dsp.js";
import { AMPS, RIFF, STROKES, played } from "./heavy-sounds.js";

const RATE = 48000, PIECE = 32;
/** The last commit with the amp there was before: three valves alike and a power amp that is one curve. */
const BEFORE = "2295290";
/** What a file of that commit gives, or of another. */
export async function before(path, commit = BEFORE) {
  const root = fileURLToPath(new URL("../../", import.meta.url)), there = join(tmpdir(), `lantern-${commit}`);
  if (!existsSync(there)) { const r = spawnSync("git", ["worktree", "add", "--detach", there, commit], { cwd: root, encoding: "utf8" }); if (r.status) throw new Error(r.stderr); }
  return import(pathToFileURL(join(there, path)));
}
/** Record the first take on the event clock. A resting hand skips the amp, even before the first note. */
function recorded(kind, events, seconds, strip) {
  const of = guitar(kind, strip), x = new Float64Array(Math.round(seconds * RATE)), run = Amp.prototype.run;
  let first, frame;
  Amp.prototype.run = function (block, n) {
    first ??= this;
    if (this === first) { x.set(block.subarray(0, n), frame); frame += n; }
    run.call(this, block, n);
  };
  try {
    const [heard] = played({ make(desk) {
      const inst = of.make(desk);
      return { ...inst, run(L, R, from, to) { frame = from; inst.run(L, R, from, to); } };
    } }, events, seconds);
    return { x, heard };
  } finally { Amp.prototype.run = run; }
}
/** What the strings of the first take give the amp, including rests. */
export function direct(kind, events, seconds, strip) { return recorded(kind, events, seconds, strip).x; }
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

/** The last commit in which every part took as long as it liked. */
const SLOW = "43ef39c";
/** Milliseconds a second of riff costs in one version, two takes: all of it, and how much of that is strings, amp and box; and each part of its amps. */
function timed({ String_, guitar: plays }, { Amp: Head }, { Box: Cab }, kind) {
  const spent = new Map(), all = () => { const t = performance.now(); played(plays(kind), RIFF, 8); return (performance.now() - t) / 8; };
  all();
  const whole = Math.min(all(), all(), all()), watched = [[String_.prototype, "add", "strings"], [Head.prototype, "run", "amp"], [Cab.prototype, "run", "box"]].map(([on, what, name]) => {
    const run = on[what];
    on[what] = function (...given) {
      if (name === "amp" && !this.watched) {
        this.watched = true;
        const seen = new Map();
        for (const part of this.parts) { const own = part.run, is = part.constructor.name, k = (seen.get(is) ?? 0) + 1; seen.set(is, k); part.run = function (x, n) { const t = performance.now(); own.call(part, x, n); const label = `${is} ${k}`; spent.set(label, (spent.get(label) ?? 0) + performance.now() - t); }; }
      }
      const t = performance.now();
      run.apply(this, given);
      spent.set(name, (spent.get(name) ?? 0) + performance.now() - t);
    };
    return () => { on[what] = run; };
  });
  all();
  for (const undo of watched) undo();
  return { whole, spent: new Map([...spent].map(([name, ms]) => [name, ms / 8])) };
}
/** How far `y` is from `x`, dB: its furthest sample against the largest of `x`, moved by what part of a sample fits best; that part; and the band that differs the most, dB and Hz from. */
function differ(x, y) {
  const n = x.length - 8, far = (by) => {
    const k = Math.floor(by), d = by - k, [a, b, c, e] = [(-d * (d - 1) * (d - 2)) / 6, ((d + 1) * (d - 1) * (d - 2)) / 2, (-(d + 1) * d * (d - 2)) / 2, ((d + 1) * d * (d - 1)) / 6];
    let [most, sum] = [0, 0];
    for (let i = 4; i < n; i++) { const v = a * y[i + k - 1] + b * y[i + k] + c * y[i + k + 1] + e * y[i + k + 2] - x[i]; sum += v * v; if (Math.abs(v) > most) most = Math.abs(v); }
    return [sum, most];
  };
  let [least, best, most] = [Infinity, 0, 0];
  for (let by = -1; by <= 1; by += 1 / 32) { const [sum, m] = far(by); if (sum < least) [least, best, most] = [sum, by, m]; }
  const [a, b] = [x, y].map((s) => { const f = Float32Array.from(s); return measure(f, f).bands; }), lows = [25, 60, 120, 250, 500, 1000, 2000, 4000, 8000];
  const bands = a.map((v, i) => [Math.abs(v - b[i]), lows[i]]).filter((_, i) => a[i] > -45).sort((p, q) => q[0] - p[0]);
  return `furthest sample ${(20 * Math.log10(most / x.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-12))).toFixed(0)} dB, ${best.toFixed(2)} of a sample off; bands within ${bands[0][0].toFixed(2)} dB (${bands[0][1]} Hz)`;
}
async function times(kinds) {
  const files = ["players/guitar.js", "players/amp.js", "players/cabinet.js"], old = await Promise.all(files.map((path) => before(path, SLOW))), now = await Promise.all(files.map((path) => import(`../../${path}`)));
  for (const kind of kinds.length ? kinds : Object.keys(RIGS)) {
    const [was, is] = [old, now].map((version) => timed(...version, kind)), of = (name) => `${name} ${(was.spent.get(name) ?? 0).toFixed(1)} > ${(is.spent.get(name) ?? 0).toFixed(1)}`;
    console.log(`${kind}: ${was.whole.toFixed(0)} > ${is.whole.toFixed(0)} ms a second; ${["strings", "amp", "box"].map(of).join(", ")}`);
    for (const [name, { spent }] of [["before", was], ["now", is]]) console.log(`  ${name.padEnd(7)}${[...spent].filter(([k]) => !["strings", "amp", "box"].includes(k)).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(", ")}`);
    const x = direct(kind, RIFF, 8), load = impedance({ cab: kind });
    console.log(`  ${differ(through(new old[1].Amp(RATE, { ...old[0].RIGS[kind], load }), x), through(new Amp(RATE, { ...RIGS[kind], load }), x))}`);
  }
}

function edge(x, rate) {
  const y = Float64Array.from(x);
  for (const [kind, f] of [["high", 2000], ["high", 2000], ["low", 6000], ["low", 6000]]) { const q = new Biquad(rate, kind, f); for (let i = 0; i < y.length; i++) y[i] = q.run(y[i]); }
  return y;
}
/** Level from 2 to 6 kHz in the first 10 ms against 35 to 45 ms, dB over all strokes at `at` seconds. */
function front(x, at, rate = RATE) {
  const y = edge(x, rate);
  const lies = (from) => at.reduce((s, t) => { for (let i = Math.round((t + from) * rate); i < (t + from + 0.01) * rate; i++) s += y[i] ** 2; return s; }, 0);
  return 10 * Math.log10((lies(0) + 1e-20) / (lies(0.035) + 1e-20));
}
/** All parts of an amp, those within others too. */
const within = (parts) => parts.flatMap((part) => [part, ...within([...(part.parts ?? []), ...(part.ways ?? []).flat()])]);
function fronts(kinds) {
  const at = Array.from({ length: 8 }, (_, i) => 0.05 + i * 0.4), chugs = at.map((f) => ({ midi: 28, mute: true, f, n: 0.35 })), say = (v) => v.toFixed(1);
  for (const kind of kinds.length ? kinds : ["thall", "chug", "wall", "doom", "black"]) {
    // (One guitarist alone is never late.)
    const { x, heard } = recorded(kind, chugs, 3.3, { pan: -0.5 }), [amp] = rigged(kind), lines = new Map();
    for (const [k, part] of amp.parts.entries()) { const own = part.run; lines.set(`${k + 1} ${part.constructor.name}`, []); part.run = function (y, n) { own.call(part, y, n); lines.get(`${k + 1} ${part.constructor.name}`).push(y.slice(0, n)); }; }
    const out = through(amp, x);
    console.log(`${kind}: string ${say(front(x, at))}; ${[...lines].map(([name, some]) => `${name} ${say(front(some.flatMap((y) => [...y]), at, 2 * RATE))}`).join(", ")}; terminals ${say(front(out, at))}, box ${say(front(heard, at))}`);
    for (const [name, how] of [["mute", { mute: true }], ["open", {}], ["tremolo", { tone: "tremolo", wob: 4 }]]) {
      const take = name === "mute" ? { x, heard } : recorded(kind, chugs.map(({ f, n, midi }) => ({ f, n, midi, ...how })), 3.3, { pan: -0.5 });
      const times = name === "tremolo" ? at.flatMap((f) => [f, f + 0.125, f + 0.25]) : at;
      for (const [stage, signal] of [["string", take.x], ["box", take.heard]]) {
        const y = edge(signal, RATE), levels = Array.from({ length: 61 }, (_, k) => {
          let sum = 0;
          for (const t of times) {
            const start = Math.round(t * RATE) + (k - 10) * 48;
            for (let i = start; i < start + 48; i++) sum += y[i] ** 2;
          }
          return 10 * Math.log10(sum / (48 * times.length) + 1e-15);
        });
        console.log(`${kind} ${name} ${stage} front ${say(front(signal, times))} dB, peak ${levels.indexOf(Math.max(...levels)) - 10} ms, 2–6 kHz dB each ms -10..50: ${levels.map(say).join(" ")}`);
      }
    }
    // Each suspect by itself, and what might mend it: behind the box, and at the terminals.
    const valves = (a) => within(a.parts).filter((p) => p.constructor.name === "Valve"), power = (a) => a.parts.filter((p) => p.constructor.name === "Power");
    const tried = {
      "as it is": () => {},
      ...Object.fromEntries(valves(rigged(kind)[0]).map((_, k) => [`valve ${k + 1} not charged`, (a) => { valves(a)[k].fill = 0; }])),
      "no valve charged": (a) => { for (const v of valves(a)) v.fill = 0; },
      "power not charged": (a) => { for (const v of power(a)) v.fill = 0; },
      "nothing charged": (a) => { for (const v of [...valves(a), ...power(a)]) v.fill = 0; },
      "no sag": (a) => { for (const v of power(a)) v.sag = 0; },
      "charged half as fast": (a) => { for (const v of [...valves(a), ...power(a)]) v.fill /= 2; },
      "a quarter as fast": (a) => { for (const v of [...valves(a), ...power(a)]) v.fill /= 4; },
      "gone twice as fast": (a) => { for (const v of valves(a)) v.leak *= 2; for (const v of power(a)) v.drain *= 2; },
      "half the drive of the power": (a) => { for (const v of power(a)) v.drive /= 2; },
      "half the string": () => 0.5, "a quarter of it": () => 0.25,
    };
    for (const [name, how] of Object.entries(tried)) { const [a, b] = rigged(kind), less = how(a) ?? 1, y = through(a, x.map((v) => v * less), b); console.log(`  ${name.padEnd(28)}${say(front(y, at))}`); }
  }
}

if (process.argv[1]?.endsWith("lab/amp.js")) {
  const work = { parts, folds, times, fronts }[process.argv[2] ?? "parts"];
  if (!work) throw new Error("parts, folds, times or fronts");
  await work(process.argv.slice(3));
}
