// What has to be true of the brass alone; what it shares with the woodwinds is in winds.test.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import { horn, trombone, trumpet, tuba } from "../../players/brass.js";
import { flute } from "../../players/winds.js";
import { plays } from "../like.js";

const RATE = 48000;
/** How loud a stretch of 0.5 s is between two pitches, in dB. */
function between(x, low, high, from = 0.6) {
  let e = 0;
  const n = 4096, at = Math.round(from * RATE);
  for (let k = Math.ceil((low * n) / RATE); k < (high * n) / RATE; k++) { let [a, b] = [0, 0]; for (let i = 0; i < n; i++) { const y = x[at + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)); a += y * Math.cos((2 * Math.PI * k * i) / n); b += y * Math.sin((2 * Math.PI * k * i) / n); } e += a * a + b * b; }
  return 10 * Math.log10(e + 1e-20);
}
const top = (x, deep = 1) => between(x, 2500 / deep, 8000 / deep) - between(x, 100 / deep, 1500 / deep);

test("brass brightens more with force than a flute", () => {
  // (Each where its own top is: a tuba is an octave and a half under a trumpet.)
  const more = (of, midi, deep) => top(plays(of, { midi, vel: 0.95, seconds: 1.2 }), deep) - top(plays(of, { midi, vel: 0.35, seconds: 1.2 }), deep);
  const least = more(flute(), 67);
  for (const [name, of, midi, deep] of [["horn", horn(), 60, 1.5], ["trumpet", trumpet(), 67, 1], ["trombone", trombone(), 55, 1.5], ["tuba", tuba(), 46, 2.6]]) assert.ok(more(of, midi, deep) > least, `${name}: ${more(of, midi, deep)} dB, a flute ${least}`);
});

test("mutes thin it out, and one there is not is refused", () => {
  const open = plays(trumpet(), { midi: 65, seconds: 1.2 });
  for (const mute of ["straight", "harmon"]) assert.ok(top(plays(trumpet({ mute }), { midi: 65, seconds: 1.2 })) > top(open) + 8, mute);
  assert.throws(() => trumpet({ mute: "hat" }), /no mute "hat"/);
});

test("a fall falls", () => {
  const x = plays(trombone(), { midi: 58, seconds: 1, tone: "fall" });
  assert.ok(between(x, 200, 260, 0.2) > between(x, 120, 200, 0.2) + 15);
  assert.ok(between(x, 120, 200, 0.78) > between(x, 215, 260, 0.78), "it is under its note at the end");
});
