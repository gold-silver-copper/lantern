// node judge/faults.js LANTERN [SONG...]: is the judge to be trusted? A remix is made here from what is true of the song, as good as can be by these measures; then one fault after another is put into it, and the measure that is
// for it has to see it, and the others should not mind much.
import { songOf, SONGS, RATE } from "./songs.js";
import { heard, ready } from "./hear.js";

const [folder, ...asked] = process.argv.slice(2), f = (x, d = 2) => (x === null || x === undefined ? "-" : Number(x).toFixed(d));
/** At another speed, and so at another pitch. */
const sped = ({ l, r }, k) => { const n = Math.floor(l.length / k), one = (x) => Float32Array.from({ length: n }, (_, i) => { const p = i * k, a = Math.floor(p); return x[a] + ((x[a + 1] ?? 0) - x[a]) * (p - a); }); return { l: one(l), r: one(r) }; };
const copy = ({ l, r }) => ({ l: l.slice(), r: r.slice() });
function struck(out, at_, what, gain = 1) { const from = Math.round(at_ * RATE); if (from < 0) return; let turn = 0, seed = from % 2147483647 || 1; const n = Math.round({ kick: 0.3, snare: 0.2, hat: 0.05, bass: 0.4 }[what[0]] * RATE); for (let i = 0; i < n && from + i < out.l.length; i++) { const t = i / RATE; seed = (seed * 48271) % 2147483647; const z = seed / 1073741823.5 - 1; let x = 0; if (what[0] === "kick") { turn += (46 + 140 * Math.exp(-t / 0.018)) / RATE; x = 0.55 * Math.sin(2 * Math.PI * turn) * Math.exp(-t / 0.11) + 0.1 * z * Math.exp(-t / 0.003); } else if (what[0] === "snare") x = (0.35 * z + 0.2 * Math.sin(2 * Math.PI * 190 * t)) * Math.exp(-t / 0.06); else if (what[0] === "hat") x = 0.13 * z * Math.exp(-t / 0.014); else x = 0.3 * Math.sin(2 * Math.PI * what[1] * t) * Math.min(1, t / 0.01) * Math.exp(-t / 0.3); x *= gain * Math.min(1, i / 60); out.l[from + i] += x; out.r[from + i] += x; } }
/** The remix that does what it should: her song, two semitones up, every other eight bars soft and bare, and then with new drums and a bass on her beats and in her key. */
function remixed({ song, voice, truth }, { late = 0, free = 1, off = 0, voiceless = false, chopped = false, flat = false } = {}) {
  const k = 2 ** (2 / 12), own = copy(song); if (voiceless && voice) for (let i = 0; i < own.l.length; i++) { own.l[i] -= voice.l[i]; own.r[i] -= voice.r[i]; }
  if (chopped) { const was = copy(own), step = Math.round(0.45 * RATE), many = Math.floor(own.l.length / step); for (let j = 0; j < many; j++) { const from = ((j * 7919) % many) * step; own.l.set(was.l.subarray(from, from + step), j * step); own.r.set(was.r.subarray(from, from + step), j * step); } }
  const out = sped(own, k), beats = truth.beats.map((b) => b / k), loud = (i) => flat || Math.floor(i / (8 * truth.meter)) % 2 === 1;
  for (let i = 0; i < out.l.length; i++) { out.l[i] *= 0.45; out.r[i] *= 0.45; }
  beats.forEach((b, i) => {
    const next = beats[i + 1] ?? b + 0.5; if (!loud(i)) return;
    const when = (x) => (free === 1 ? x + late : beats[0] + (x - beats[0]) * free);
    struck(out, when(b), [i % 2 ? "snare" : "kick"]); for (const h of [0, 0.5]) struck(out, when(b + h * (next - b)), ["hat"]); if (i % 4 === 2) struck(out, when(b + 0.75 * (next - b)), ["kick"], 0.8);
    struck(out, when(b), ["bass", 440 * 2 ** ((truth.tonic + [0, 0, 7, 5][(i >> 2) % 4] + 2 + off - 45) / 12)]);
  });
  // (Soft where it is bare.)
  let j = 0; if (!flat) for (let i = 0; i < out.l.length; i++) { while (beats[j + 1] * RATE < i) j++; if (!loud(j)) { out.l[i] *= 0.28; out.r[i] *= 0.28; } }
  let peak = 0; for (const x of out.l) peak = Math.max(peak, Math.abs(x)); for (let i = 0; i < out.l.length; i++) { out.l[i] = Math.tanh((1.6 * out.l[i]) / peak) * 0.95; out.r[i] = Math.tanh((1.6 * out.r[i]) / peak) * 0.95; }
  return out;
}
const each = (x, g) => { const y = copy(x); for (let i = 0; i < y.l.length; i++) { y.l[i] = g(y.l[i], i); y.r[i] = g(y.r[i], i); } return y; };
/** Each fault, and what has to be true of what is measured, beside the good one. */
const FAULTS = {
  "drums half a sixteenth late": [(s) => remixed(s, { late: 60 / s.truth.bpm / 8 / 2 ** (2 / 12) }), (x, g) => x.on < -0.2],
  "drums that go their own pace": [(s) => remixed(s, { free: 1.031 }), (x, g) => x.on < g.on - 0.3],
  "a bass half a step off": [(s) => remixed(s, { off: 1 }), (x, g) => x.bass < g.bass - 0.1],
  "without her voice": [(s) => remixed(s, { voiceless: true }), (x, g, s) => !s.voice || (x.whole < 0.5 * g.whole && x.sings < g.sings - 0.1)],
  "cut to bits and dealt anew": [(s) => remixed(s, { chopped: true }), (x, g) => (x.hers < g.hers - 0.3 || x.like < g.like - 0.2) && (g.whole === null || x.whole < 0.5 * g.whole)],
  "another song": [(s, o) => remixed(o), (x, g) => x.hers < 0.35 && x.like < g.like - 0.05],
  "no louder anywhere": [(s) => remixed(s, { flat: true }), (x, g) => x.range < g.range - 2 && x.blows < g.blows],
  "thirty clicks": [(s, o, g) => { const y = copy(g); for (let i = 0; i < 30; i++) y.l[Math.round(RATE * (3.1 + 2.3 * i))] += 0.5; return y; }, (x, g) => x.clicks > g.clicks + 15],
  "a hole of three seconds": [(s, o, g) => each(g, (x, i) => (i > 40 * RATE && i < 43 * RATE ? 0 : x)), (x, g) => x.hole > g.hole + 1.3],
  "clipped": [(s, o, g) => each(g, (x) => Math.max(-1, Math.min(1, 3 * x))), (x, g) => x.full > g.full + 1000],
  "sped to between two keys": [(s, o, g) => sped(g, 2 ** (0.45 / 12)), (x, g) => x.hers > g.hers - 0.1 && x.on > g.on - 0.2 && x.key > g.key - 0.08 && Math.abs(x.speed / g.speed - 1.026) < 0.01],
  "fourteen dB too soft": [(s, o, g) => each(g, (x) => 0.2 * x), (x, g) => x.lufs < g.lufs - 12],
};
let bad = 0;
const names = asked.length ? asked : ["pop", "three"], row = (what, x, ok = "") => console.log(`${what.padEnd(30)} on ${f(x.on)} (low ${f(x.low)}, high ${f(x.high)}, steady ${f(x.steady)}, told ${f(x.told, 0)} s) | key ${f(x.key)} bass ${f(x.bass)} | hers ${f(x.hers)} like ${f(x.like)} voice whole ${f(x.whole, 0)} s heard ${f(x.sings)} hook ${f(x.hook)} | range ${f(x.range, 1)} blows ${x.blows} by ${f(x.rise, 1)} sub ${f(x.sub, 1)} | LUFS ${f(x.lufs, 1)} peak ${f(x.peak, 1)} clicks ${x.clicks} full ${x.full} hole ${f(x.hole, 1)} | speed ${f(x.speed)} ${ok}`);
for (const name of names) {
  const s = await songOf(folder, name), o = await songOf(folder, name === "rap" ? "heavy" : "rap"), her = ready(s, o.song); console.log(`\n${name}: "${s.title}", ${SONGS[name].says}; ${s.truth.bpm} BPM in ${s.truth.meter}, ${s.truth.key}; by chance another song is like it by ${f(her.chance)}`);
  row("(the song itself)", heard(s.song, her)); row("(another song)", heard(o.song, her));
  const good = remixed(s), g = heard(good, her); row("a good remix", g, `${g.on > 0.5 && g.low > 0.4 && g.bass > 0.85 && g.hers > 0.7 && Math.abs(g.speed - 1.122) < 0.03 ? "" : (bad++, "  NOT SEEN AS GOOD")}`);
  for (const [what, [make, seen]] of Object.entries(FAULTS)) {
    if (what === "without her voice" && !s.voice) continue; const x = heard(make(s, o, good), her), ok = seen(x, g, s); if (!ok) bad++; row(what, x, ok ? "  seen" : "  NOT SEEN"); }
}
console.log(`\n${bad ? `${bad} NOT SEEN` : "every fault is seen"}`); process.exit(bad ? 1 : 0);
