// The scores of the old bands run in the Lab, with their own renderer in a second worktree.
import { test } from "node:test";
import assert from "node:assert/strict";
import { evened, guestOf, prepared } from "../../ear/guest.js";
import { compare, RATE } from "../by-ear.js";

test("a quiet answer in two bars is a voice, a little of the band left in the voice is not", () => {
  const n = 24 * RATE, band = new Float32Array(n), voice = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    band[i] = 0.25 * Math.sin(2 * Math.PI * 110 * t) + 0.2 * Math.exp(-24 * (t % 0.5)) * Math.sin(2 * Math.PI * 55 * t);
    if (t >= 8 && t < 12) voice[i] = 0.035 * Math.sin(2 * Math.PI * (t < 10 ? 440 : 330) * t);
  }
  const stereo = (l) => ({ l, r: l }), drums = stereo(new Float32Array(n));
  const answer = prepared(stereo(band.map((x, i) => x + voice[i])), { voice: stereo(voice), drums });
  assert.ok(answer.heard.somebody > 0.35, `singer ${answer.heard.somebody}`);
  assert.equal(answer.who.tuned, true);
  assert.ok(answer.who.heard.voice.length >= 2);
  for (const [t] of answer.who.heard.voice) {
    const at = answer.heard.beats[answer.heard.first + Math.floor(t)] / RATE;
    assert.ok(at > 6.8 && at < 12.5);
  }
  const alone = prepared(stereo(band), { voice: stereo(band.map((x) => x * 0.02)), drums });
  assert.equal(alone.heard.somebody, 0);
});

if (process.env.SCORES) for (const name of process.env.SCORES.split(",")) test(`the old score: ${name}`, async () => {
  const { truth, bpm, meter, errors, key, somebody, right } = await compare("../scores", name, false);
  assert.equal(meter, truth.meter);
  assert.ok(Math.abs(bpm / truth.bpm - 1) < 0.02, `heard ${bpm}, written ${truth.bpm}`);
  assert.equal(somebody > 0.35, !!truth.melody.length);
  assert.ok(right >= 0.5 * truth.melody.length);
  if (name !== "pop") assert.equal(key.tonic, truth.tonic);
  if (name === "spring") assert.ok(Math.max(...errors.slice(26, 29)) < 100);
  const limit = ["choir", "cradle"].includes(name) ? 80 : 50;
  assert.ok(errors.filter((x) => x < limit).length >= 0.85 * errors.length, `bars off by ${errors.join(" ")} ms`);
});

test("a scream keeps its words on the root, even between pitched phrases", () => {
  const heard = { bpm: 120, bars: 1, first: 0, tuning: 0, places: {}, somebody: 0.8, each: [{ chord: 5, sung: 0.8, loud: 0 }], words: [0, 1, 1, 0, 0, 0, 0, 0], sung: [0, 0.8, 0.8, 0.8, 0, 0, 0, 0], hits: [] };
  const scream = guestOf(heard, [[1, 0.25, 2]]);
  assert.equal(scream.tuned, false);
  assert.deepEqual(scream.heard.voice, [[0.5, 0.5, 5], [1, 1, 5]]);
  const answer = guestOf(heard, [[1, 1, 2]]);
  assert.equal(answer.tuned, true);
  assert.deepEqual(answer.heard.voice, [[0.5, 0.5, 5], [1, 1, 2]]);
});

test("a stumble where two steady tempi meet is not a change of pace in its own right", () => {
  const turn = Float64Array.from({ length: 96 }, (_, i) => 36 * 31000 + (i - 36) * (i < 36 ? 31000 : 28000));
  const lost = turn.map((x, i) => x - Math.max(0, 9000 - 1800 * Math.abs(37 - i)));
  evened(lost).forEach((x, i) => assert.ok(Math.abs(x - turn[i]) < 1200, `${i}: ${x - turn[i]}`));
  const drift = turn.map((_, i) => 31000 * i + 18000 * Math.sin(i / 15));
  evened(drift).forEach((x, i) => assert.ok(Math.abs(x - drift[i]) < 960));
});
