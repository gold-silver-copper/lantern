// What has to be true of an amp, whatever it sounds like.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CABINETS } from "../../players/cabinet.js";
import { RIGS, guitar } from "../../players/guitar.js";
import { folded, rigged, through } from "../lab/amp.js";
import { played } from "../lab/heavy-sounds.js";

const RATE = 48000, KINDS = Object.keys(RIGS), dB = (x) => 20 * Math.log10(x + 1e-15);
const rms = (x, a, b) => { let s = 0; for (let i = Math.round(a * RATE); i < b * RATE; i++) s += x[i] ** 2; return Math.sqrt(s / ((b - a) * RATE)); };
const top = (x, a, b) => { let m = 0; for (let i = Math.round(a * RATE); i < b * RATE; i++) m = Math.max(m, Math.abs(x[i])); return m; };

test("a high tone torn as far as it goes brings no others with it", () => {
  const not = KINDS.flatMap((kind) => { const [is] = folded(...rigged(kind)); return is < -50 ? [] : [`${kind}: ${is.toFixed(0)} dB`]; });
  assert.deepEqual(not, []);
});

test("an amp is still until it is played, and begins without a jump", () => {
  for (const kind of KINDS) {
    assert.equal(top(through(rigged(kind)[0], new Float64Array(4800)), 0, 0.1) < 1e-9, true, `${kind} makes a sound of its own`);
    const [x] = played(guitar(kind), [{ midi: 33, n: 1 }], 1), jump = (a, b) => { let m = 0; for (let i = Math.round(a * RATE) + 2; i < b * RATE; i++) m = Math.max(m, Math.abs(x[i] - 2 * x[i - 1] + x[i - 2])); return m; };
    // (The first stroke may be the hardest thing in it, but not another kind of thing.)
    assert.ok(jump(0, 0.055) <= 2.5 * jump(0.06, 0.4), `${kind} begins with a jump of ${jump(0, 0.055)}, and sounds with ${jump(0.06, 0.4)}`);
  }
});

test("an amp does not whistle, and comes to rest", () => {
  for (const kind of KINDS) {
    // A hard stroke and then nothing: whatever is still in it dies, and nothing goes on by itself.
    const x = Float64Array.from({ length: 5 * RATE }, (_, i) => (i < 0.5 * RATE ? 1.5 * Math.sin((2 * Math.PI * 82 * i) / RATE) * Math.exp(-i / 9000) : 0));
    const [amp, box] = rigged(kind), y = through(amp, x, box);
    assert.ok(y.every(Number.isFinite), `${kind} gives numbers`);
    assert.ok(dB(rms(y, 4.5, 5)) < dB(rms(y, 0, 0.5)) - 90, `${kind}: ${(dB(rms(y, 4.5, 5)) - dB(rms(y, 0, 0.5))).toFixed(0)} dB four seconds after`);
  }
});

test("a blow does not choke an amp for longer than a chug", () => {
  for (const kind of KINDS) {
    // One tone twice, the second time after a blow ten times as large.
    const tone = (blow) => Float64Array.from({ length: RATE }, (_, i) => 0.3 * Math.sin((2 * Math.PI * 110 * i) / RATE) * (blow && i >= 0.4 * RATE && i < 0.42 * RATE ? 10 : 1));
    const [calm, struck] = [false, true].map((blow) => through(rigged(kind)[0], tone(blow)));
    const lost = dB(rms(struck, 0.8, 1)) - dB(rms(calm, 0.8, 1));
    assert.ok(Math.abs(lost) < 1.5, `${kind} is ${lost.toFixed(1)} dB off 400 ms after a blow`);
  }
});

test("after the gate there is nothing", () => {
  for (const kind of KINDS) {
    // (But what its box still had in it.)
    const [x] = played(guitar(kind), [{ midi: 33, n: 0.5 }], 1), over = 0.56 + RIGS[kind].shut + CABINETS[kind].time;
    assert.ok(dB(top(x, over, 1)) < dB(top(x, 0.05, 0.5)) - 80, `${kind}: ${dB(top(x, over, 1)).toFixed(0)} dB when all is over`);
  }
});
