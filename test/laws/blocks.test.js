// The blocks that songs without end are built of (ghost/endless/): what they say beforehand is what is heard when their text is run.
import { test } from "node:test";
import assert from "node:assert/strict";
import { odd, turn } from "../../ghost/endless/clocks.js";
import { WIDE } from "../../ghost/endless/deal.js";
import { lamps, lively, load } from "../../ghost/endless/machines.js";
import { told } from "../../ghost/song.js";
import { random } from "../../music/random.js";
import { perform, write } from "../../music/song.js";

/** A text for so many bars, or several of them: when each of its players begins a note, in beats, and what. */
export function heard(...commits) {
  let bar = 0;
  const all = commits.map(([bars, text, more], i) => { const c = { bars, bar, why: `w${i}`, text: `const bpm = 120\nconst key = "a minor"\n${text}`, ...more }; bar += bars; return c; }), score = perform(write(told("x", { title: "x", commits: all }, { master: {}, house: {} }), "x/1"), 48000, { still: true }), out = {};
  for (const name of score.players) out[name] = score.events.filter((e) => score.players[e.p] === name).map((e) => [e.f / 24000, e.midi ?? e.hit]);
  return out;
}
/** Where the notes of a line begin, in beats; silence left out. */
const begins = (line) => { let at = 0; return line.flatMap(([n, b]) => { const was = at; at += b; return n === null ? [] : [was]; }); };
const near = (is, want) => { assert.equal(is.length, want.length, JSON.stringify([is, want])); is.forEach((x, i) => assert.ok(Math.abs(x - want[i]) < 2e-3, `${x}, not ${want[i]}`)); }, at = (all) => all.map(([t]) => t);

test("a riff that is no whole bar long meets the bar again when it is said, and a drum goes with it", () => {
  for (let i = 0; i < 12; i++) {
    const r = odd(random(`odd/${i}`)), { low, d } = heard([r.bars + 1, `const riff = (root = 1) =>\n  ${r.rows()}\nconst low = organ("flute").play(riff())\nconst d = drums("tight").kick(riff())`]), own = begins(r.notes());
    assert.equal(r.lengths.reduce((a, b) => a + b, 0) + (r.gap ? 1 / 2 : 0), r.beats);
    near(at(d), at(low)); near(at(low).slice(0, own.length), own);
    const on = (bar) => at(low).some((t) => Math.abs(t - 4 * bar) < 1e-3) && at(low).filter((t) => t >= 4 * bar - 1e-3).slice(0, own.length).every((t, k) => Math.abs(t - 4 * bar - own[k]) < 2e-3 || t > 4 * r.bars + 4);
    assert.ok(on(r.bars), `${r.steps} steps do not meet after ${r.bars} bars`);
    for (let bar = 1; bar < r.bars; bar++) assert.ok(!Number.isInteger((4 * bar) / r.beats));
  }
});

test("a tempo that turns: what was the pulse is the beat", () => {
  for (let i = 0; i < 12; i++) {
    const t = turn(random(`turn/${i}`), 140), before = 60 / 140, after = 60 / t.bpm;
    assert.ok(t.bpm >= 60 && t.bpm <= 220); assert.ok(Math.abs(before * t.pulse[0][1] - after) < 1e-9);
    assert.ok(Math.abs(eval(t.says) - t.bpm) < 1e-9); assert.deepEqual(eval(t.rows), t.pulse);
  }
  assert.equal(turn(random("x"), 140, { low: 139, high: 141 }), null);
});

const fits = (code) => code.split("\n").forEach((row) => assert.ok(row.length <= WIDE, `${row.length}: ${row}`));

test("a machine is heard only if it is neither dead nor noise", () => {
  const of = (many, f) => Array.from({ length: many }, (_, k) => Array.from({ length: 8 }, (_, i) => f(k, i))), rand = random("noise");
  assert.equal(lively(of(32, () => 0)).why, "dead"); assert.equal(lively(of(32, () => 1)).why, "dead"); assert.equal(lively(of(32, (k, i) => (i % 2 ? 1 : 0))).why, "dead"); assert.equal(lively(of(32, (k, i) => ((k + i) % 2 ? 1 : 0))).why, "dead");
  assert.equal(lively(of(32, () => rand())).why, "noise");
  // (Coins that are tossed are noise, however short the rows: that is what this is for.)
  for (const cells of [6, 8, 12, 16]) { let passed = 0; for (let t = 0; t < 50; t++) passed += lively(Array.from({ length: 32 }, () => Array.from({ length: cells }, () => (rand() < 0.5 ? 1 : 0)))).why === ""; assert.ok(passed <= 1, `${passed} of 50 tosses for ${cells} cells pass for a machine`); }
  assert.equal(lively(of(32, (k, i) => ((k + i) % 8 < 3 ? 1 : 0))).why, "", "what wanders is alive");
});

test("a row of lamps, and a number made of itself, do in a song what has been said of them", () => {
  for (let i = 0; i < 16; i++) {
    const cells = [8, 6, 10, 12, 16][i % 5], m = lamps(random(`lamps/${i}`), { cells }); assert.ok(m, `${cells} cells`); fits(m.code); assert.ok(!m.others.includes(m.law));
    for (const law of [m.law, m.others[0]]) {
      const { d } = heard([4, `${m.code}\nconst ${m.letter} = ${law}\nfunction* mill(${m.it} = ${m.born}) { for (;;) for (const x of ${m.step}) yield [{ kick: x }, 1/4] }\nconst d = drums("tight").play(mill())`]), own = m.run(law, Math.ceil(64 / cells)).flat().slice(0, 64);
      near(at(d ?? []), own.flatMap((x, k) => (x ? [k / 4] : [])));
    }
  }
  for (let i = 0; i < 12; i++) {
    const m = load(random(`load/${i}`)), { a } = heard([4, `const ${m.letter} = ${m.load}\nfunction* f() { for (let x = ${m.first};;) { ${m.rows}; yield [Math.floor(8 * x) + 1, 1/2] } }\nconst a = organ("flute").play(f())`]), scale = [69, 71, 72, 74, 76, 77, 79, 81];
    assert.deepEqual(a.map(([, x]) => x), m.run(m.load, 32).map((x) => scale[Math.floor(8 * x)])); assert.ok(m.round(m.calm) <= 8 && m.round(m.wild) === Infinity && m.round(m.load) > 3, `${m.calm} ${m.wild} ${m.load}`);
  }
});
