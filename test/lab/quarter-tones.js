// node test/lab/quarter-tones.js: how far each pitched player is off quarter tones, in cents, against how far he is off the keys. Six of each, and
// the middle one of them: a voice rocks about its pitch and a kettle beats, on the keys as between them, and that is no miss. Who is off by more than six is marked.
import * as P from "../../players/index.js";
import { RATE, heard } from "../laws/heard.js";

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const all = {
  "strings plucked": { harp: P.harp(), nylon: P.nylon(), steel: P.steel(), lute: P.lute(), oud: P.oud(), koto: P.koto(), kora: P.kora(), kanun: P.kanun(), sitar: P.sitar(), tambura: P.tambura() },
  keys: { piano: P.piano(), harpsichord: P.harpsichord(), clavinet: P.clavinet(), epiano: P.epiano({ tremolo: 0 }) }, organs: { principal: P.organ("principal"), flute: P.organ("flute"), reed: P.organ("reed"), accordion: P.accordion(), tonewheels: P.tonewheels() },
  winds: { flute: P.flute(), clarinet: P.clarinet(), oboe: P.oboe(), recorder: P.recorder(), ney: P.ney(), bansuri: P.bansuri(), shakuhachi: P.shakuhachi() }, brass: { horn: P.horn(), trumpet: P.trumpet(), trombone: P.trombone() },
  bowed: { violin: P.violin(), viola: P.viola(), cello: P.cello(), erhu: P.erhu() }, struck: { marimba: P.marimba(), vibraphone: P.vibraphone(), musicbox: P.musicbox(), saron: P.saron(), bonang: P.bonang(), gong: P.gong() },
  voices: { soprano: P.singer("soprano"), tenor: P.singer("tenor"), voice: P.voice("ah") }, synths: { lead: P.lead({ detune: 0 }), pad: P.pad({ detune: 0 }), haze: P.haze("warm"), bell: P.bell("glass"), acid: P.acid(), reese: P.reese({ detune: 0 }) },
};
/** Cents a note is off in the mean of a second and a half: how far the strongest of its first three harmonics turns against one in tune. (The tallest line of its spectrum may be the edge of a vibrato.) */
function off(x, midi, from = 0.25, long = 1.5, hop = 0.004) {
  const f = hz(midi), wide = Math.round(Math.max(0.03, 5 / f) * RATE);
  const line = (hertz, t) => { let [a, b] = [0, 0]; const w = (2 * Math.PI * hertz) / RATE, at = Math.round(t * RATE) - (wide >> 1); for (let i = 0; i < wide; i++) { const y = x[at + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / wide)); a += y * Math.cos(w * (at + i)); b -= y * Math.sin(w * (at + i)); } return [Math.hypot(a, b), Math.atan2(b, a)]; };
  const loud = [1, 2, 3].map((k) => line(k * f, from + 0.4)[0]), k = 1 + loud.indexOf(Math.max(...loud)), hops = Math.round(long / hop);
  let [turned, last] = [0, line(k * f, from)[1]];
  for (let i = 1; i <= hops; i++) { const phase = line(k * f, from + i * hop)[1], step = (phase - last) / (2 * Math.PI); turned += step - Math.round(step); last = phase; }
  return 1200 * Math.log2(1 + turned / (hops * hop) / (k * f));
}
const middle = (all) => { const x = all.toSorted((a, b) => a - b); return (x[(x.length - 1) >> 1] + x[x.length >> 1]) / 2; }, KEYS = [60, 62, 64, 65, 67, 69];
let families = 0;
for (const [family, players] of Object.entries(all)) {
  let missed = false;
  for (const [name, x] of Object.entries(players)) {
    const at = (more) => KEYS.map((key) => { const [L, R] = heard(x, [{ midi: key + more, n: 1.9 * RATE }], 1.9); return off(L.map((v, i) => v + R[i]), key + more); });
    let row;
    try { const [on, between] = [at(0), at(0.5)], by = middle(between) - middle(on); row = `on the keys ${middle(on).toFixed(1)}, between them ${middle(between).toFixed(1)} (${between.map((c) => c.toFixed(0)).join(" ")})${Math.abs(by) > 6 ? "   <- misses them" : ""}`; missed ||= Math.abs(by) > 6; }
    catch (e) { row = `refuses: ${e.message}`; }
    console.log(`${family.padEnd(16)} ${name.padEnd(12)} ${row}`);
  }
  if (missed) families++;
}
console.log(`${families} families have somebody who misses quarter tones by more than 6 cents`);
