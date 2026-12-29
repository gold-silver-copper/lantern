// node test/lab/keys/exam.js: `evening` and now on recordings nothing was fitted to, and what the law tests say in numbers.
import { distance, plays, real, unfolds } from "../../like.js";
import { heard, rms } from "../../laws/heard.js";
import { EXAM, fetched, held, players } from "./sets.js";

const versions = { evening: await players("evening"), now: await players("now") };
for (const { name, make, struck, refs } of EXAM) {
  const sum = { evening: 0, now: 0 }, better = [];
  let n = 0;
  for (const r of refs) {
    const path = await fetched(r);
    if (!path) continue;
    const x = await real(path), seen = unfolds(x), d = {};
    for (const [v, all] of Object.entries(versions)) {
      d[v] = distance(seen, unfolds(plays(make(all), { midi: r.midi, vel: r.vel, seconds: held(x, struck), total: Math.min(4.3, x.length / 48000 + 0.1) })));
      sum[v] += d[v];
    }
    n++; better.push(`${r.midi}/${r.vel}: ${d.evening.toFixed(1)}>${d.now.toFixed(1)}`);
  }
  console.log(`${name.padEnd(30)} evening ${(sum.evening / n).toFixed(2)}  now ${(sum.now / n).toFixed(2)}  (${n})   ${better.join("  ")}`);
}
// How much louder a tam-tam's top is struck hard, and when; a repeat against the first; the organ's steps from key to key.
const over = (x) => { const y = Float64Array.from(x); for (let k = 0; k < 4; k++) { let [was, z] = [0, 0]; for (let i = 0; i < y.length; i++) { z = 0.75 * (z + y[i] - was); was = y[i]; y[i] = z; } } return y; };
for (const [v, all] of Object.entries(versions)) {
  const top = (vel) => { const y = over(heard(all.tamtam(), [{ midi: 40, vel }], 1.6)[0]); return [[0.03, 0.09], [0.1, 0.2], [0.3, 0.6], [1, 1.5]].map(([a, b]) => (20 * Math.log10(rms(y, a, b) + 1e-9)).toFixed(0)).join(" "); };
  console.log(`tamtam over 2.5 kHz, ${v}: hard ${top(1)}   middling ${top(0.6)}   soft ${top(0.25)}`);
  for (const stop of ["principal", "reed", "full"]) { const l = []; for (let m = 36; m <= 90; m++) { const [L, R] = heard(all.organ(stop), [{ midi: m, n: 28800 }], 0.6); l.push(10 * Math.log10(rms(L, 0.1, 0.55) ** 2 + rms(R, 0.1, 0.55) ** 2)); } const d = l.slice(1).map((x, i) => Math.abs(x - l[i])); console.log(`organ ${stop}, ${v}: worst step ${Math.max(...d).toFixed(1)} dB, usual ${Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length).toFixed(2)}`); }
}
