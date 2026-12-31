// node test/lab/quarter-tones.js: how far each pitched player is off a quarter tone, in cents, against how far he is off the key under it and
// the one over it (a voice rocks, a piano is stretched: that he does everywhere). Who misses by more than six is marked.
import * as P from "../../players/index.js";
import { RATE, heard, sine } from "../laws/heard.js";

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const all = {
  "strings plucked": { harp: P.harp(), nylon: P.nylon(), steel: P.steel(), lute: P.lute(), oud: P.oud(), koto: P.koto(), kora: P.kora(), kanun: P.kanun(), sitar: P.sitar(), tambura: P.tambura() },
  keys: { piano: P.piano(), harpsichord: P.harpsichord(), clavinet: P.clavinet(), epiano: P.epiano({ tremolo: 0 }) }, organs: { principal: P.organ("principal"), flute: P.organ("flute"), reed: P.organ("reed"), accordion: P.accordion(), tonewheels: P.tonewheels() },
  winds: { flute: P.flute(), clarinet: P.clarinet(), oboe: P.oboe(), recorder: P.recorder(), ney: P.ney(), bansuri: P.bansuri(), shakuhachi: P.shakuhachi() }, brass: { horn: P.horn(), trumpet: P.trumpet(), trombone: P.trombone() },
  bowed: { violin: P.violin(), viola: P.viola(), cello: P.cello(), erhu: P.erhu() }, struck: { marimba: P.marimba(), vibraphone: P.vibraphone(), musicbox: P.musicbox(), saron: P.saron(), bonang: P.bonang(), gong: P.gong() },
  voices: { soprano: P.singer("soprano"), tenor: P.singer("tenor"), voice: P.voice("ah") }, synths: { lead: P.lead({ detune: 0 }), pad: P.pad({ detune: 0 }), haze: P.haze("warm"), bell: P.bell("glass"), acid: P.acid(), reese: P.reese({ detune: 0 }) },
};
/** Cents by which the strongest line near one of the first two harmonics is off: by whichever is stronger. */
function off(x, midi) {
  const f = hz(midi), k = sine(x, f, 0.2, 1.2) >= sine(x, 2 * f, 0.2, 1.2) ? 1 : 2;
  let [best, at] = [0, 0];
  for (let c = -80; c <= 80; c += 1) { const p = sine(x, k * f * 2 ** (c / 1200), 0.2, 1.2); if (p > best) [best, at] = [p, c]; }
  return at;
}
let families = 0;
for (const [family, players] of Object.entries(all)) {
  let missed = false;
  for (const [name, x] of Object.entries(players)) {
    const [low, between, high] = [66, 66.5, 67].map((midi) => { const [L, R] = heard(x, [{ midi, n: 1.4 * RATE }], 1.4); return off(L.map((v, i) => v + R[i]), midi); }), by = between - (low + high) / 2;
    if (Math.abs(by) > 6) missed = true;
    console.log(`${family.padEnd(16)} ${name.padEnd(12)} f# ${low}, between ${between}, g ${high}: ${by.toFixed(1)}${Math.abs(by) > 6 ? "   <- misses it" : ""}`);
  }
  if (missed) families++;
}
console.log(`${families} families have somebody who misses a quarter tone by more than 6 cents`);
