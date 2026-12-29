// node test/lab/winds/rock.js BASE: whether `rock` reaches the sound: how many cents from top to
// bottom a long note goes, and how many dB, asked for none of it, for his own, half and all.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { plays } from "../../like.js";

const RATE = 48000, HOP = 0.005, NOTES = { flute: 74, oboe: 70, shakuhachi: 74, ney: 74, bansuri: 72, trombone: 53 };
const load = (root) => Promise.all(["winds", "brass"].map((f) => import(pathToFileURL(`${resolve(root)}/players/${f}.js`)))).then(([a, b]) => ({ ...a, ...b }));
/** From the lowest to the highest twentieth of what a harmonic does between 0.8 and 2.2 s: cents, and dB. */
function sways(x, midi) {
  const f = 440 * 2 ** ((midi - 69) / 12), wide = Math.round(RATE * Math.max(0.03, 5 / f)), cents = [], loud = [];
  const sine = (t, k) => { let [a, b] = [0, 0]; const w = (2 * Math.PI * k * f) / RATE, from = Math.round(t * RATE) - (wide >> 1); for (let i = 0; i < wide; i++) { const y = x[from + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / wide)); a += y * Math.cos(w * (from + i)); b -= y * Math.sin(w * (from + i)); } return [Math.hypot(a, b), Math.atan2(b, a)]; };
  const k = [1, 2, 3].sort((a, b) => sine(1.5, b)[0] - sine(1.5, a)[0])[0];
  let last = null;
  for (let t = 0.8; t < 2.2; t += HOP) {
    const [strong, phase] = sine(t, k);
    if (last !== null) { let step = (phase - last) / (2 * Math.PI); step -= Math.round(step); cents.push(1200 * Math.log2(1 + step / HOP / (k * f))); }
    last = phase; loud.push(20 * Math.log10(strong));
  }
  return [cents, loud].map((all) => { all.sort((a, b) => a - b); return all[Math.floor(all.length * 0.95)] - all[Math.floor(all.length * 0.05)]; });
}
for (const root of [process.argv[2], "."]) {
  const players = await load(root);
  for (const [name, midi] of Object.entries(NOTES)) {
    const said = [-1, 0, 0.5, 1].map((v) => { const [c, d] = sways(plays(players[name](), { midi, vel: 0.6, seconds: 2.4, how: { rock: { points: [v], from: 0, to: 1 } } }), midi); return `${v}: ${c.toFixed(0)} cents ${d.toFixed(1)} dB`; });
    console.log(`${root === "." ? "now   " : "before"} ${name.padEnd(11)} ${said.join("   ")}`);
  }
}
