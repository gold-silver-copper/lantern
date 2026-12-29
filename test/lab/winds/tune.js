// node test/lab/winds/tune.js BASE: whether the gaida's new spectrum moves its pitch, or only the
// reading of it: each note's strongest line, as the law had it, and its mean pitch, here and in BASE.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { plays } from "../../like.js";

const RATE = 48000, HOP = 96;
const power = (x, from, n, hertz) => { let [a, b] = [0, 0]; const w = (2 * Math.PI * hertz) / RATE; for (let i = from; i < from + n; i++) { const y = x[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * (i - from)) / n)); a += y * Math.cos(w * i); b -= y * Math.sin(w * i); } return [a * a + b * b, Math.atan2(b, a)]; };
function readings(of, midi) {
  const x = plays(of, { midi, vel: 0.7, seconds: 2.2, total: 2.2 }), f = 440 * 2 ** ((midi - 69) / 12);
  let [best, line] = [0, 0];
  for (let c = -30; c <= 30; c += 2) { const p = [1, 2, 3].reduce((sum, k) => sum + power(x, 28800, 72000, k * f * 2 ** (c / 1200))[0], 0); if (p > best) [best, line] = [p, c]; }
  const means = [1, 2, 3].map((k) => { let [turned, last] = [0, null]; for (let at = 28800; at <= 100800; at += HOP) { const phase = power(x, at - 720, 1440, k * f)[1]; if (last !== null) { const step = (phase - last) / (2 * Math.PI); turned += step - Math.round(step); } last = phase; } return (1200 * Math.log2(1 + turned / 1.5 / (k * f))).toFixed(2); });
  return `strongest line ${line}, mean of harmonics 1, 2, 3: ${means.join(", ")}`;
}
for (const root of [process.argv[2], "."]) {
  const { gaida } = await import(pathToFileURL(`${resolve(root)}/players/winds.js`));
  for (const midi of [62, 68, 74, 80]) console.log(`${root === "." ? "here" : "base"} note ${midi}: ${readings(gaida({ drone: false }), midi)}`);
}
