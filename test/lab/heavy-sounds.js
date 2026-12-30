// The kits and amps of heavy music, dry, one beside the other:
// node test/lab/heavy-sounds.js sounds   how loud each is, where it lies and how long it lasts
// node test/lab/heavy-sounds.js same     whether those there were before are, sample by sample, what they were
// node test/lab/heavy-sounds.js cost     milliseconds of work: to make a kit's strokes, and for a second of playing
// node test/lab/heavy-sounds.js tried    other settings of ember beside its own, each held against every amp
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { drums } from "../../players/drums.js";
import { guitar } from "../../players/guitar.js";
import { level } from "../level.js";
import { measure } from "../measure.js";

const RATE = 48000, BLOCK = 128;
/** What each new one is held against. */
export const KITS = { old: ["metal", "blast"], now: ["room", "hall", "cellar", "wood", "press"] };
export const AMPS = { old: ["thall", "wall", "black", "doom", "crunch"], now: ["hollow", "fuzz", "chug", "cold", "ember"] };
/** (A stroke comes after a moment: the first window of a measurement hears nothing of its own beginning.) */
const AFTER = 0.05;
export const STROKES = {
  "low E": [{ midi: 28, n: 1.5 }], "palm mute": [{ midi: 28, n: 0.5, mute: true }], "power chord": [28, 35, 40].map((midi) => ({ midi, n: 1.5 })),
};

/** What a player makes of these events (`f`, `n` in seconds) by itself. */
export function played(of, events, seconds) {
  const inst = of.make({ rate: RATE, bpm: 120 }), n = Math.round(seconds * RATE), [L, R] = [new Float32Array(n), new Float32Array(n)];
  const all = events.map((e) => ({ heat: 0.8, vel: 0.8, ...e, f: Math.round((e.f ?? AFTER) * RATE), n: Math.round((e.n ?? 0.25) * RATE) }));
  inst.ready?.(all);
  let next = 0;
  for (let i = 0; i < n; i += BLOCK) {
    let from = i;
    const end = Math.min(n, i + BLOCK);
    while (next < all.length && all[next].f < end) { const e = all[next++]; if (e.f > from) { inst.run(L, R, from, e.f); from = e.f; } inst.note(e); }
    if (from < end) inst.run(L, R, from, end);
  }
  return [L, R];
}

/** Hz in the middle of each of `measure`'s bands, and what is as good as nothing in one (dB). */
const MIDDLE = [39, 85, 173, 354, 707, 1414, 2828, 5657, 11314], NOTHING = -50;
/** A stroke in numbers: `loud` its loudest 40 ms (dB, its lows for less, as in level.js), `peak`, its `bands` (dB of the whole), their `centre` (Hz, by octaves), and the seconds until it stays 20 and 40 dB under its loudest. */
export function numbers([L, R]) {
  const step = Math.round(0.005 * RATE), each = [], bands = measure(L, R).bands.map((x) => Math.max(NOTHING, x));
  let [low, e, peak] = [0, 0, 0];
  for (let i = 0; i < L.length; i++) {
    const x = (L[i] + R[i]) / 2;
    low += (x - low) * 0.02; e += (x - low * 0.6) ** 2 + ((L[i] - R[i]) / 2) ** 2; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    if (i % step === step - 1) { each.push(e / step); e = 0; }
  }
  const forty = each.map((_, i) => each.slice(i, i + 8).reduce((a, b) => a + b) / 8), top = Math.max(...each);
  const falls = (by) => Math.max(0.005, (each.findLastIndex((x) => x > top * 10 ** (-by / 10)) + 1) * 0.005 - AFTER);
  const share = bands.map((x) => 10 ** (x / 10)), all = share.reduce((a, b) => a + b);
  return { loud: 10 * Math.log10(Math.max(...forty) + 1e-12), peak, bands, centre: 2 ** (share.reduce((s, p, k) => s + p * Math.log2(MIDDLE[k]), 0) / all), short: falls(20), long: falls(40) };
}
/** How far two of those are apart: dB between their bands, in the mean, and how many times as long one lasts. */
export const apart = (a, b) => ({ spectrum: Math.sqrt(a.bands.reduce((s, x, k) => s + (x - b.bands[k]) ** 2, 0) / a.bands.length), decay: Math.max(a.long / b.long, b.long / a.long) });
export const stroke = (kit, hit, vel = 0.8) => numbers(played(drums(kit), [{ hit, vel }], 4));
export const strummed = (kind, how, strip) => numbers(played(guitar(kind, strip), STROKES[how], 2));
/** How much a snare stands out of its own blast: its first 25 ms against the 15 before the next, dB, at so many strokes a second. */
export function standsOut(kit, often = 14) {
  const [L, R] = played(drums(kit), Array.from({ length: 28 }, (_, i) => ({ hit: "snare", f: AFTER + i / often })), AFTER + 28 / often);
  const power = (from, to) => { let e = 0; for (let i = Math.round(from * RATE); i < to * RATE; i++) e += L[i] ** 2 + R[i] ** 2; return e / (to - from); };
  let [stroke_, gap] = [0, 0];
  for (let i = 12; i < 27; i++) { const at = AFTER + i / often; stroke_ += power(at, at + 0.025); gap += power(at + 1 / often - 0.016, at + 1 / often - 0.001); }
  return 10 * Math.log10(stroke_ / gap);
}
/** What an amp adds between the notes of a third (E and G sharp) against those two, dB: how little of a chord can be read. */
export function between(kind, strip) {
  const [x] = played(guitar(kind, strip), [40, 44].map((midi) => ({ midi, n: 1.5 })), 1.5), [e, g] = [40, 44].map((midi) => 440 * 2 ** ((midi - 69) / 12)), from = Math.round(0.4 * RATE), n = RATE;
  const at = (f) => { let [a, b] = [0, 0]; for (let i = 0; i < n; i++) { const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n), w = (2 * Math.PI * f * i) / RATE; a += x[from + i] * h * Math.cos(w); b += x[from + i] * h * Math.sin(w); } return a * a + b * b; };
  return 10 * Math.log10((at(2 * e - g) + at(2 * g - e)) / (at(e) + at(g)));
}

const row = (name, { loud, peak, centre, short, long, bands }) => console.log(`${name.padEnd(9)}${loud.toFixed(1).padStart(7)}${peak.toFixed(2).padStart(6)}${centre.toFixed(0).padStart(7)}${short.toFixed(3).padStart(8)}${long.toFixed(3).padStart(8)}  ${bands.map((x) => x.toFixed(0).padStart(4)).join("")}`);
const HEAD = `${"".padEnd(9)}${"loud".padStart(7)}${"peak".padStart(6)}${"centre".padStart(7)}${"-20 dB".padStart(8)}${"-40 dB".padStart(8)}  ${["25", "60", "120", "250", "500", "1k", "2k", "4k", "8k"].map((x) => x.padStart(4)).join("")}`;
function sounds() {
  const table = (what, names, of) => {
    console.log(`\n${what}\n${HEAD}`);
    const all = new Map([...names.old, ...names.now].map((name) => [name, of(name)]));
    for (const [name, n] of all) row(name, n);
    for (const name of names.now) console.log(`  ${name.padEnd(8)}${names.old.map((old) => { const { spectrum, decay } = apart(all.get(name), all.get(old)); return `${old} ${spectrum.toFixed(1)} dB, x${decay.toFixed(1)}`; }).join("; ")}`);
  };
  for (const hit of ["kick", "snare"]) table(hit, KITS, (kit) => stroke(kit, hit));
  console.log("\na snare over its own blast, dB");
  for (const kit of [...KITS.old, ...KITS.now]) console.log(`${kit.padEnd(9)}${[10, 14, 16].map((often) => `${often} a second ${standsOut(kit, often).toFixed(1)}`).join("   ")}`);
  for (const how of Object.keys(STROKES)) table(how, AMPS, (kind) => strummed(kind, how));
  console.log("\nlevel as test/level.js has it (-17 within 1.5), the trim that would make it so, and what is torn between the notes of a third");
  for (const kind of [...AMPS.old, ...AMPS.now]) { const of = guitar(kind), is = level(of); console.log(`${kind.padEnd(9)}${is.toFixed(1).padStart(7)}   trim ${of.trim} -> ${(of.trim - 17 - is).toFixed(1)}   ${between(kind).toFixed(1)} dB`); }
}

/** What of ember's numbers is another in each. */
const TRIED = {
  "as it is": {},
  "half the gain": { head: ["marshall", { gain: 0.003, bright: false, treble: 0.6, middle: 0.8, low: 0.4, presence: 0.4, master: 12 }] },
  "twice the gain": { head: ["marshall", { gain: 0.012, bright: false, treble: 0.6, middle: 0.8, low: 0.4, presence: 0.4, master: 3 }] },
  "power amp at rest": { head: ["marshall", { gain: 0.006, bright: false, treble: 0.6, middle: 0.8, low: 0.4, presence: 0.4, master: 2 }] },
  "warmer": { head: ["marshall", { gain: 0.006, bright: false, treble: 0.4, middle: 1, low: 0.6, presence: 0.2, master: 6 }] },
  "more air": { head: ["marshall", { gain: 0.006, bright: false, treble: 0.8, middle: 0.6, low: 0.3, presence: 0.8, master: 6 }] },
};
function tried() {
  const others = [...AMPS.old, ...AMPS.now].filter((kind) => kind !== "ember"), all = (kind, strip) => Object.keys(STROKES).map((how) => strummed(kind, how, strip)), known = others.map((kind) => all(kind));
  console.log(`between two notes, wall ${between("wall").toFixed(1)} dB`);
  for (const [name, rig] of Object.entries(TRIED)) {
    const of = guitar("ember", { rig }), is = level(of), each = all("ember", { rig });
    // (As the law has it: the mean of the three strokes.)
    const far = known.map((other) => each.reduce((s, it, j) => s + apart(it, other[j]).spectrum, 0) / each.length);
    console.log(`\n${name} ${JSON.stringify(rig)}\n  ${is.toFixed(1)} dB, trim ${of.trim} -> ${(of.trim - 17 - is).toFixed(1)}; between two notes ${between("ember", { rig }).toFixed(1)} dB\n  ${others.map((kind, k) => `${kind} ${far[k].toFixed(1)}`).join("  ")}\n${HEAD}`);
    Object.keys(STROKES).forEach((how, k) => row(how.slice(0, 8), each[k]));
  }
}

/** The commit these were added to. */
const BEFORE = "eff1629";
async function same() {
  const root = fileURLToPath(new URL("../../", import.meta.url)), there = join(tmpdir(), `lantern-${BEFORE}`);
  if (!existsSync(there)) { const r = spawnSync("git", ["worktree", "add", "--detach", there, BEFORE], { cwd: root, encoding: "utf8" }); if (r.status) throw new Error(r.stderr); }
  const load = (path) => import(pathToFileURL(join(there, path))), [{ KITS: kits }, was, { guitar: amp }] = await Promise.all(["players/drums-kits.js", "players/drums.js", "players/guitar.js"].map(load));
  let differ = 0;
  const check = (what, a, b, events, seconds) => {
    const [x, y] = [a, b].map((of) => played(of, events, seconds)), strips = [a, b].map(({ make, can, ...strip }) => JSON.stringify(strip));
    const wrong = strips[0] !== strips[1] || x.some((side, k) => side.some((v, i) => v !== y[k][i]));
    if (wrong) differ++;
    console.log(`${wrong ? "DIFFERS" : "same   "} ${what}`);
  };
  for (const [kit, { hits }] of Object.entries(kits)) check(kit, drums(kit), was.drums(kit), Object.keys(hits).flatMap((hit, k) => [0.3, 0.7, 1].map((vel, i) => ({ hit, vel, n: 0.3, f: AFTER + 0.4 * (3 * k + i) }))), Object.keys(hits).length * 1.2 + 3);
  const line = [{ midi: 28 }, { midi: 28, mute: true }, { midi: 40, slide: true }, { midi: 45 }, { midi: 40, tone: "tremolo", wob: 4 }, { midi: 52, tone: "squeal" }, { midi: 33, bend: -5 }].map((e, k) => ({ n: 0.7, ...e, f: AFTER + 0.7 * k }));
  for (const kind of [...AMPS.old, "lead"]) check(kind, guitar(kind), amp(kind), [...line, ...[28, 35, 40].map((midi) => ({ midi, f: 5, n: 1 }))], 7);
  process.exitCode = differ ? 1 : 0;
}

/** Eight seconds of riff: open, muted, short, and a chord. */
export const RIFF = Array.from({ length: 16 }, (_, i) => (i % 4 === 3 ? [28, 35, 40] : [28]).map((midi) => ({ midi, mute: i % 4 === 1, f: i / 2, n: i % 4 === 2 ? 0.25 : 0.5 }))).flat();
function cost() {
  const middle = (all) => all.sort((a, b) => a - b)[all.length >> 1], timed = (work) => { const t = performance.now(); work(); return performance.now() - t; };
  const HITS = ["kick", "snare", "ghost", "rim", "hat", "open", "foot", "ride", "bell", "crash", "china", "tom", "floor"];
  // (Every stroke a song could ask for is made before it is played, so that the two are told apart.)
  const make = (kit) => timed(() => { for (const { make: one } of drums(kit).make({ rate: RATE, bpm: 120 }).ready(HITS.flatMap((hit) => [0.12, 0.24, 0.36, 0.5, 0.66, 0.82, 1].map((vel) => ({ hit, vel, f: 0, n: 1 }))))) one(); });
  const beat = Array.from({ length: 8 * 14 }, (_, i) => [{ hit: "kick" }, { hit: i % 2 ? "snare" : "hat" }, ...(i % 28 ? [] : [{ hit: "crash" }])].map((e) => ({ ...e, f: i / 14 }))).flat();
  const say = (names, of) => {
    // (By turns, so that a slow minute of the machine is everybody's.)
    const all = [...names.old, ...names.now], spent = new Map(all.map((name) => [name, []]));
    for (let k = 0; k < 7; k++) for (const name of all) spent.get(name).push(of(name) / 8);
    const each = all.map((name) => [name, middle(spent.get(name))]), mean = (some) => some.reduce((s, name) => s + Object.fromEntries(each)[name], 0) / some.length;
    for (const [name, ms] of each) console.log(`${name.padEnd(9)}${ms.toFixed(2).padStart(8)} ms a second`);
    console.log(`new against old: ${(mean(names.now) / mean(names.old)).toFixed(2)}`);
  };
  make("studio");
  for (const kit of [...KITS.old, ...KITS.now]) console.log(`${kit.padEnd(9)}${make(kit).toFixed(0).padStart(8)} ms to make every stroke of it`);
  say(KITS, (kit) => { played(drums(kit), beat, 8); return timed(() => played(drums(kit), beat, 8)); });
  say(AMPS, (kind) => timed(() => played(guitar(kind), RIFF, 8)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const work = { sounds, same, cost, tried }[process.argv[2] ?? "sounds"];
  if (!work) throw new Error("sounds, same, cost or tried");
  await work();
}
