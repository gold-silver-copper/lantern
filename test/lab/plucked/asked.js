// node test/lab/plucked/asked.js OTHER: what test/same.js does not ask of the plucked players
// (chords, strokes over and over, every tone, a pan, a slur into a chord), here against there:
// how loud the difference is under the sound itself, in dB. And how many tokens each file has.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const RATE = 48000, roots = [process.cwd(), resolve(process.argv[2])];
const [ours, theirs] = await Promise.all(roots.map((root) => import(pathToFileURL(`${root}/players/index.js`))));
const line = (tone, more) => [40, 43, 47, 45].map((midi, i) => ({ f: 64 + i * 24000, n: 24000, midi, tone, vel: 0.5 + 0.15 * i, ...more }));
const chord = (tone, more) => line(tone, more).flatMap((e) => [0, 7, 12].map((up) => ({ ...e, midi: e.midi + up })));
const ASKED = {
  chords: chord(), "chords muted": chord(undefined, { mute: true }), "chords slurred": chord(undefined, { slide: true }), slurred: line(undefined, { slide: true }), bent: line(undefined, { bend: 3 }),
  tremolo: line("tremolo", { wob: 4 }), "tremolo chords": chord("tremolo", { wob: 3 }), squeal: line("squeal", { bend: -2 }),
  ...Object.fromEntries(["tasto", "pont", "up", "mute", "pick", "finger"].map((tone) => [tone, line(tone)])),
};
const heard = (of, events) => {
  const inst = of.make({ rate: RATE, bpm: 170 }), n = 4 * RATE, L = new Float32Array(n), R = new Float32Array(n);
  inst.ready?.(events);
  let at = 0;
  for (const e of [...events.map((e) => ({ heat: 0.8, ...e })), { f: n }]) {
    while (at < e.f) { const to = Math.min(e.f, (Math.floor(at / 128) + 1) * 128); inst.run(L, R, at, to); at = to; }
    if (e.n) inst.note(e);
  }
  return [L, R];
};
const kinds = ["thall", "wall", "black", "doom", "crunch", "lead"].flatMap((k) => [["guitar", k, {}], ["guitar", k, { pan: 0.5 }]]);
const boxes = ["harp", "nylon", "steel", "lute", "oud", "koto", "kora", "kanun", "tambura", "sitar", "tanpura", "clean", "bass"].flatMap((k) => [[k, {}], [k, { pan: -0.5 }]]);
for (const [name, ...how] of [...kinds, ...boxes, ["bass", { grit: 0 }], ["clean", { bright: 0.9 }]]) {
  const off = [];
  for (const [what, events] of Object.entries(ASKED)) {
    const [a, b] = [ours, theirs].map((all) => heard(all[name](...how), events));
    let [most, peak] = [0, 0];
    a.forEach((side, k) => side.forEach((x, i) => { most = Math.max(most, Math.abs(x - b[k][i])); peak = Math.max(peak, Math.abs(b[k][i])); }));
    if (!(most === 0)) off.push(`${what} ${(20 * Math.log10(most / peak)).toFixed(0)} dB`);
  }
  console.log(`${off.length ? "differs" : "same   "} ${name} ${how.map((x) => JSON.stringify(x)).join(" ")}  ${off.join(", ")}`);
}

const TOKEN = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`|[\w$]*\d[\w$]*(?:\.\d+)?(?:e[-+]?\d+)?|[\w$]+|\.\.\.|=>|\*\*|\?\?=?|\?\.|[-+*/|&^%]=|\+\+|--|[=!]==?|[<>]=|<<=?|>>>?=?|&&|\|\||\S/g;
for (const file of ["guitar", "plucked"]) console.log(file, "tokens", ...roots.map((root) => readFileSync(`${root}/players/${file}.js`, "utf8").match(TOKEN).filter((t) => !/^\/[/*]/.test(t)).length), "(here, there)");
