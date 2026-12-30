// The singers with their consonants otherwise: where Klatt (1980) has each aim (a woman's mouth a sixth
// shorter), what is shut at the back bursting as high as the vowel's second ring, a vowel that stays nasal a
// moment, and a double vowel that is held on its first half and turns at the end, as singers do.
import { readFileSync } from "node:fs";

const CONSONANTS = `const CONSONANTS = {
  m: { to: [270, 1270, 2130], voice: 0.45, nose: 1, long: 0.075 }, n: { to: [270, 1340, 2470], voice: 0.45, nose: 1, long: 0.065 }, N: { to: [270, 1990, 2850], voice: 0.45, nose: 1, long: 0.08 },
  l: { to: [310, 1050, 2880], voice: 0.6, long: 0.06 }, r: { to: [310, 1060, 1380], voice: 0.55, long: 0.07 }, w: { to: [290, 610, 2150], voice: 0.55, long: 0.07 }, j: { to: [260, 2070, 3020], voice: 0.6, long: 0.07 },
  v: { to: [220, 1100, 2080], voice: 0.4, hiss: 0.05, at: 5500, q: 0.5, long: 0.06 }, z: { to: [240, 1390, 2530], voice: 0.35, hiss: 0.22, at: 6800, q: 1.6, long: 0.075 },
  f: { to: [340, 1100, 2080], hiss: 0.09, at: 6000, q: 0.5, long: 0.08 }, s: { to: [320, 1390, 2530], hiss: 0.42, at: 7200, q: 1.8, long: 0.095 }, S: { to: [300, 1840, 2750], hiss: 0.45, at: 3300, q: 1.4, long: 0.095 }, T: { to: [320, 1290, 2540], hiss: 0.07, at: 6500, q: 0.6, long: 0.06 },
  h: { breath: 1, long: 0.055 },
  b: { to: [200, 1100, 2150], voice: 0.12, shut: 0.35, at: 900, q: 0.7, long: 0.05 }, d: { to: [200, 1600, 2600], voice: 0.12, shut: 0.45, at: 3900, q: 1, long: 0.045 }, g: { to: [200, 1990, 2850], voice: 0.12, shut: 0.45, back: true, q: 2, long: 0.05 },
  p: { to: [400, 1100, 2150], shut: 0.6, at: 900, q: 0.6, puff: 0.045, long: 0.07 }, t: { to: [400, 1600, 2600], shut: 0.8, at: 4300, q: 1, puff: 0.04, long: 0.06 }, k: { to: [300, 1990, 2850], shut: 0.8, back: true, q: 2, puff: 0.05, long: 0.065 },
};`;
/** Text of players/sung.js with those changes. */
export function other() {
  let text = readFileSync("players/sung.js", "utf8");
  const swap = (from, to) => { if (text.split(from).length !== 2) throw new Error(`not once: ${from}`); text = text.replace(from, () => to); };
  const i = text.indexOf("const CONSONANTS = {");
  text = text.slice(0, i) + CONSONANTS + text.slice(text.indexOf("\n};", i) + 3);
  swap("shut: 0, burst: 0,", "shut: 0, back: false, burst: 0,");
  swap("const lets = ({ shut, at, q, puff }) => ({", "const lets = ({ shut, at, q, puff, back }) => ({ back,");
  swap("(want.to[k] || mouth[want.vowel][k])", "(want.to[k] * (how.kind === \"man\" ? 1 : 1.16) || mouth[want.vowel][k])");
  swap("if (want.at) hiss.set(want.at, want.q);", "if (want.at || want.back) hiss.set(want.back ? clamp(1.15 * mouth[want.vowel][1], 1000, 2900) : want.at, want.q);");
  swap("Math.max(want.nose, hum), soon);", "Math.max(want.nose, hum), want.nose < now.nose ? part(0.035) : soon);");
  swap("add(k ? at + (Math.min(share - (at - i * share), 0.9) * (0.32 + 0.4 * k)) / (vowels.length - 1) : at,",
    "add(k ? Math.max(at + ((i + 1) * share - at) * 0.35 * k, (i + 1) * share - off.reduce((s, c) => s + Math.min(CONSONANTS[c].long, share * 0.22), 0) - 0.2 * (vowels.length - k)) : at,");
  return text;
}
