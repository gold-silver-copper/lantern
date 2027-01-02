// node judge/faults.js LANTERN [SONG...]: is the judge to be trusted? A remix is made here from what is true of the song, as good as can be by these measures; then one fault after another is put into it, and the measure that is
// for it has to see it, and the others should not mind much.
import { mkdirSync, writeFileSync } from "node:fs";
import { songOf, SONGS, RATE } from "./songs.js";
import { heard, ready } from "./hear.js";

const [folder, ...asked] = process.argv.slice(2), f = (x, d = 2) => (x === null || x === undefined ? "-" : Number(x).toFixed(d));
/** At another speed, and so at another pitch. */
const sped = ({ l, r }, k) => { const n = Math.floor(l.length / k), one = (x) => Float32Array.from({ length: n }, (_, i) => { const p = i * k, a = Math.floor(p); return x[a] + ((x[a + 1] ?? 0) - x[a]) * (p - a); }); return { l: one(l), r: one(r) }; };
const copy = ({ l, r }) => ({ l: l.slice(), r: r.slice() });
function struck(out, at_, what, gain = 1) { const from = Math.round(at_ * RATE); if (from < 0) return; let turn = 0, seed = from % 2147483647 || 1; const n = Math.round({ kick: 0.3, snare: 0.2, hat: 0.05, bass: 0.4 }[what[0]] * RATE); for (let i = 0; i < n && from + i < out.l.length; i++) { const t = i / RATE; seed = (seed * 48271) % 2147483647; const z = seed / 1073741823.5 - 1; let x = 0; if (what[0] === "kick") { turn += (46 + 140 * Math.exp(-t / 0.018)) / RATE; x = 0.55 * Math.sin(2 * Math.PI * turn) * Math.exp(-t / 0.11) + 0.1 * z * Math.exp(-t / 0.003); } else if (what[0] === "snare") x = (0.35 * z + 0.2 * Math.sin(2 * Math.PI * 190 * t)) * Math.exp(-t / 0.06); else if (what[0] === "hat") x = 0.13 * z * Math.exp(-t / 0.014); else x = 0.3 * Math.sin(2 * Math.PI * what[1] * t) * Math.min(1, t / 0.01) * Math.exp(-t / 0.3); x *= gain * Math.min(1, i / 60, (n - i) / 400); out.l[from + i] += x; out.r[from + i] += x; } }
/** The remix that does what it should: her song, two semitones up, every other eight bars soft and bare, and then with new drums and a bass on her beats and in her key. With `cross` it has so many beats to one of hers, `behind` of a sixteenth of its own late, and `band`: when they are. */
function remixed({ song, voice, truth }, { late = 0, free = 1, off = 0, voiceless = false, chopped = false, flat = false, cross = 1, behind = 0 } = {}) {
  const k = 2 ** (2 / 12), own = copy(song); if (voiceless && voice) for (let i = 0; i < own.l.length; i++) { own.l[i] -= voice.l[i]; own.r[i] -= voice.r[i]; }
  if (chopped) { const was = copy(own), step = Math.round(0.45 * RATE), many = Math.floor(own.l.length / step); for (let j = 0; j < many; j++) { const from = ((j * 7919) % many) * step; own.l.set(was.l.subarray(from, from + step), j * step); own.r.set(was.r.subarray(from, from + step), j * step); } }
  const out = sped(own, k), beats = truth.beats.map((b) => b / k), loud = (i) => flat || Math.floor(i / (8 * truth.meter)) % 2 === 1;
  for (let i = 0; i < out.l.length; i++) { out.l[i] *= 0.45; out.r[i] *= 0.45; }
  // (Its own beats: hers, or so many to one of hers, hung on her first.)
  const place = (p) => { const a = Math.min(beats.length - 2, Math.floor(p)); return beats[a] + (p - a) * (beats[a + 1] - beats[a]); }, its = cross === 1 ? beats : Array.from({ length: Math.floor((beats.length - 1) * cross) }, (_, i) => place(i / cross) + (behind / 4) * (place((i + 1) / cross) - place(i / cross)));
  its.forEach((b, i) => {
    const next = its[i + 1] ?? b + 0.5; if (!loud(Math.floor(i / cross + 1e-6))) return;
    const when = (x) => (free === 1 ? x + late : beats[0] + (x - beats[0]) * free);
    struck(out, when(b), [i % 2 ? "snare" : "kick"]); for (const h of [0, 0.5]) struck(out, when(b + h * (next - b)), ["hat"]); if (i % 4 === 2) struck(out, when(b + 0.75 * (next - b)), ["kick"], 0.8);
    struck(out, when(b), ["bass", 440 * 2 ** ((truth.tonic + [0, 0, 7, 5][(i >> 2) % 4] + 2 + off - 45) / 12)]);
  });
  // (Soft where it is bare.)
  let j = 0; if (!flat) for (let i = 0; i < out.l.length; i++) { while (beats[j + 1] * RATE < i) j++; if (!loud(j)) { out.l[i] *= 0.28; out.r[i] *= 0.28; } }
  let peak = 0; for (const x of out.l) peak = Math.max(peak, Math.abs(x)); for (let i = 0; i < out.l.length; i++) { out.l[i] = Math.tanh((1.6 * out.l[i]) / peak) * 0.95; out.r[i] = Math.tanh((1.6 * out.r[i]) / peak) * 0.95; }
  return cross === 1 ? out : { ...out, band: { at: its, each: cross } };
}
/** As many of its beats to one of hers as `r`, or half of that where hers are quick. */
const crossed = (r, more = {}) => (s) => remixed(s, { cross: s.truth.bpm > 150 ? r / 2 : r, ...more }), unsaid = (make) => (s) => ({ ...make(s), band: null });
/** Who does not say that he plays across her is heard against her sixteenths, and no otherwise. (How that reads is no test: every beat of four against three falls on a sixteenth of hers, of three against two one in three.) */
const unheeded = (x) => x.went.cross === 0 && x.went.double === 0;
/** The good remix with a silence of `long` bars (of four of her beats, and at least `least` seconds) that begins or ends at a bar of hers. */
const silenced = (s, good, bar, long, least, before) => { const k = 2 ** (2 / 12), b = s.truth.beats.map((x) => x / k), i = bar * s.truth.meter, n = Math.max(least, long * (b[i + 4] - b[i])), [from, to] = before ? [b[i] - n, b[i]] : [b[i], b[i] + n]; return { ...each(good, (x, t) => (t > from * RATE && t < to * RATE ? 0 : x)), band: { at: b, each: 1 } }; };
const each = (x, g) => { const y = copy(x); for (let i = 0; i < y.l.length; i++) { y.l[i] = g(y.l[i], i); y.r[i] = g(y.r[i], i); } return y; };
/**
 * Each fault: how it is made, and which measures it is a test of, each with what has to be true of it beside the good one (`x` with the fault, `g` without). Where a measure does not see its fault in some song it does not judge anybody there:
 * that is written down (own.json), and the bound stays where it is.
 */
const FAULTS = {
  "drums half a sixteenth late": [(s) => remixed(s, { late: 60 / s.truth.bpm / 8 / 2 ** (2 / 12) }), { on: (x, g) => x.on < -0.2 && g.on > 0.3, low: (x, g) => x.low < -0.2 && g.low > 0.4, high: (x, g) => x.high < -0.2 && g.high > 0.4, lies: (x, g) => g.lies.says === "on" && x.lies.says === "beside" }],
  "drums a quarter of a sixteenth late": [(s) => remixed(s, { late: 60 / s.truth.bpm / 16 / 2 ** (2 / 12) }), { quarter: (x) => x.lies.says !== "on" }],
  "drums that go their own pace": [(s) => remixed(s, { free: 1.031 }), { on: (x, g) => x.on < g.on - 0.3, low: (x, g) => x.low < g.low - 0.3, high: (x, g) => x.high < g.high - 0.3, lies: (x) => x.lies.says !== "on" }],
  "a bass half a step off": [(s) => remixed(s, { off: 1 }), { bass: (x, g) => x.bass < g.bass - 0.1 }],
  "without her voice": [(s) => remixed(s, { voiceless: true }), { sings: (x, g) => g.sings >= 0.15 && x.sings < 0.65 * g.sings, whole: (x, g) => x.whole < 0.65 * g.whole }, (s) => s.voice],
  "cut to bits and dealt anew": [(s) => remixed(s, { chopped: true }), { like: (x, g) => x.like < g.like - 0.2, sings: (x, g) => x.sings < 0.65 * g.sings, whole: (x, g) => x.whole < 0.65 * g.whole }],
  "another song": [(s, o) => remixed(o), { hers: (x) => x.hers < 0.35, like: (x, g) => x.like < g.like - 0.2, hook: (x, g) => g.hook >= 0.3 && x.hook < 0.1 }],
  "no louder anywhere": [(s) => remixed(s, { flat: true }), { range: (x, g) => x.range < g.range - 2, blows: (x, g) => x.blows < g.blows }],
  "thirty clicks": [(s, o, g) => { const y = copy(g); for (let i = 0; i < 30; i++) y.l[Math.round(RATE * (3.1 + 2.3 * i))] += 0.5; return y; }, { clicks: (x, g) => x.clicks > g.clicks + 15 && g.clicks < 10 }],
  "a hole of three seconds": [(s, o, g) => each(g, (x, i) => (i > 40 * RATE && i < 43 * RATE ? 0 : x)), { hole: (x, g) => x.hole > g.hole + 1.3 }],
  // (Some of these songs hold their breath themselves, for a second: so what is asked is not by how much there is more of it.)
  "a bar's breath before a blow": [(s, o, g) => silenced(s, g, 24, 0.9, 0, true), { breath: (x, g) => x.hole <= g.hole + 0.1 && x.hole0 > x.hole && x.breaths > 0 }],
  "a bar's silence, and nothing behind it": [(s, o, g) => silenced(s, g, 17, 0.95, 1.6, false), { hole: (x, g) => x.hole >= 1.2 && x.hole > g.hole + 0.3 }],
  "three against two, and says so": [crossed(3 / 2), { cross32: (x) => x.lies.says === "on" }],
  "three against two, late": [crossed(3 / 2, { behind: 0.5 }), { cross32: (x) => x.lies.says !== "on" }],
  "three against two, and says nothing": [unsaid(crossed(3 / 2)), { cross32: unheeded }],
  "four against three, and says so": [crossed(4 / 3), { cross43: (x) => x.lies.says === "on" }],
  "four against three, late": [crossed(4 / 3, { behind: 0.5 }), { cross43: (x) => x.lies.says !== "on" }],
  "four against three, and says nothing": [unsaid(crossed(4 / 3)), { cross43: unheeded }],
  "clipped": [(s, o, g) => each(g, (x) => Math.max(-1, Math.min(1, 3 * x))), { full: (x, g) => x.full > g.full + 1000 }],
  "sped to between two keys": [(s, o, g) => sped(g, 2 ** (0.45 / 12)), { hers: (x, g) => x.hers > g.hers - 0.1, on: (x, g) => x.on > g.on - 0.2, key: (x, g) => x.key > g.key - 0.08, speed: (x, g) => Math.abs(x.speed / g.speed - 1.026) < 0.01 }],
  "fourteen dB too soft": [(s, o, g) => each(g, (x) => 0.2 * x), { lufs: (x, g) => x.lufs < g.lufs - 12 }],
};
/** What has to be right in every song, or nobody is judged at all. */
/** (The beat may be blind in a song: where strokes of hers lie close, or her sixteenths are short, the 30 ms round each that are hers leave too little.) */
const EVERYWHERE = ["hers", "like", "key", "speed", "range", "blows", "clicks", "hole", "breath", "full", "lufs"];
let bad = 0;
const names = asked.length ? asked : ["pop", "three"], row = (what, x, ok = "") => console.log(`${what.padEnd(30)} on ${f(x.on)} (low ${f(x.low)}, high ${f(x.high)}, steady ${f(x.steady)}, told ${f(x.told, 0)} s) | key ${f(x.key)} bass ${f(x.bass)} | hers ${f(x.hers)} like ${f(x.like)} voice whole ${f(x.whole, 0)} s heard ${f(x.sings)} hook ${f(x.hook)} | range ${f(x.range, 1)} blows ${x.blows} by ${f(x.rise, 1)} sub ${f(x.sub, 1)} | LUFS ${f(x.lufs, 1)} peak ${f(x.peak, 1)} clicks ${x.clicks} full ${x.full} hole ${f(x.hole, 1)} (any ${f(x.hole0, 1)}, ${x.breaths} breaths) | cross ${x.went.cross} s, as of old on ${f(x.on0)}, lies ${f(x.lies.way)} sure ${f(x.lies.sure)} ${f(x.lies.ms, 0)} ms of ${x.lies.strokes}: ${x.lies.says ?? "cannot say"} | speed ${f(x.speed)} ${ok}`);
for (const name of names) {
  const s = await songOf(folder, name), o = await songOf(folder, name === "rap" ? "heavy" : "rap"), her = ready(s, o.song); console.log(`\n${name}: "${s.title}", ${SONGS[name].says}; ${s.truth.bpm} BPM in ${s.truth.meter}, ${s.truth.key}; by chance another song is like it by ${f(her.chance)}`);
  row("(the song itself)", heard(s.song, her)); row("(another song)", heard(o.song, her));
  const good = remixed(s), g = heard(good, her), judged = {}; row("a good remix", g);
  for (const [what, [make, tests, there = () => true]] of Object.entries(FAULTS)) {
    if (!there(s)) continue;
    const made = make(s, o, good), x = heard(made, her, null, made.band ?? null), said = Object.entries(tests).filter(([k]) => !(k in g) || (g[k] !== null && g[k] !== undefined)).map(([k, seen]) => [k, seen(x, g)]); for (const [k, ok] of said) judged[k] = (judged[k] ?? true) && ok;
    row(what, x, `  ${said.map(([k, ok]) => `${k} ${ok ? "sees it" : "DOES NOT SEE IT"}`).join(", ")}`);
  }
  const not = Object.keys(judged).filter((k) => !judged[k]), wrong = not.filter((k) => EVERYWHERE.includes(k)); bad += wrong.length;
  console.log(`JUDGED ${name}: ${Object.keys(judged).filter((k) => judged[k]).join(", ")}; not judged: ${not.join(", ") || "nothing"}${wrong.length ? `; AND IT MUST BE: ${wrong.join(", ")}` : ""}`);
  const { x: _, traits: __, odds: ___, odds0: ____, went: _____, ...plain } = g; mkdirSync("out/own", { recursive: true }); writeFileSync(`out/own/${name}.json`, JSON.stringify({ song: name, judged, good: plain }));
}
console.log(`\n${bad ? `${bad} THAT MUST BE SEEN ARE NOT` : "what must be seen everywhere is seen"}`); process.exit(bad ? 1 : 0);
