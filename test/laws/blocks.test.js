// The blocks that songs without end are built of (ghost/endless/): what they say beforehand is what is heard when their text is run.
import { test } from "node:test";
import assert from "node:assert/strict";
import { begins, canon, odd, turn } from "../../ghost/endless/clocks.js";
import { WIDE, num } from "../../ghost/endless/deal.js";
import { house, word } from "../../ghost/endless/selves.js";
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
const near = (is, want) => { assert.equal(is.length, want.length, JSON.stringify([is, want])); is.forEach((x, i) => assert.ok(Math.abs(x - want[i]) < 2e-3, `${x}, not ${want[i]}`)); }, at = (all) => all.map(([t]) => t);

test("a canon: each of its voices comes in when it is said, and all of them are at the end together", () => {
  const line = [[5, 3 / 2], [6, 1 / 2], [8, 2], [7, 1], [5, 1], [3, 2]];
  for (let i = 0; i < 12; i++) {
    const rush = i % 3 === 2, c = canon(random(`canon/${i}`), { line, voices: 3, rush });
    assert.equal(c.bars, 4); assert.equal(c.times, 2); assert.deepEqual([...c.enters].sort((a, b) => a - b), c.enters); assert.equal(c.enters[0], 0);
    const all = heard([c.bars, `${c.helpers.clock.code}\nconst tune = [${line.map(([n, b]) => `[${n}, ${num(b)}]`).join(", ")}]\n${c.rates.map((_, k) => `const v${k} = organ("flute").play(${c.call(k)})`).join("\n")}`]);
    for (const [k, rate] of c.rates.entries()) {
      const [a, b = 1] = rate.split("/").map(Number), own = begins([...line, ...line]).map((x) => (rush ? 16 - (16 - x) ** 2 / 16 / (a / b) : 16 - ((16 - x) * b) / a));
      near(at(all[`v${k}`]), own);
      assert.equal(Math.floor(own[0] / 4 + 1e-9), c.enters[k]);
    }
  }
  assert.equal(canon(random("x"), { beats: 7, meter: 4, least: 1 }).bars, 7, "a line of seven beats fills seven bars of four");
  assert.equal(canon(random("x"), { beats: 7.3, meter: 4 }), null);
});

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

const fits = (code) => code.split("\n").forEach((row) => assert.ok(row.length <= WIDE, `${row.length}: ${row}`)), lasts = (notes) => notes.reduce((n, [, b]) => n + b, 0);

test("a house in which every room is the house: at each depth it gives what is said, as a tune and as strokes, and its smallest change is heard at every depth", () => {
  for (let i = 0; i < 16; i++) {
    const h = house(random(`house/${i}`)), play = (code, n) => heard([4, `${code}\nconst a = organ("flute").play(${h.call(n)})\nconst d = drums("tight").kick(${h.call(Math.min(h.deepest, n + 1))})`]);
    fits(h.code); assert.ok(h.deepest >= 2, `${h.deepest}`);
    for (let n = 0; n <= Math.min(3, h.deepest); n++) {
      assert.ok(Math.abs(lasts(h.given(n)) - 16) < 1e-9);
      const { a, d } = play(h.code, n); near(at(a), begins(h.given(n))); near(at(d), begins(h.given(Math.min(h.deepest, n + 1))));
    }
    for (const { from, to, given } of h.changes) { assert.equal(h.code.split(from).length, 2, from); const code = h.code.replace(from, () => to); fits(code); const { a } = play(code, 2); near(at(a), begins(given(2))); assert.notDeepEqual(a, play(h.code, 2).a); }
    const form = h.form(96); assert.equal(form.reduce((n, x) => n + x.bars, 0), 96); assert.ok(form.every((x) => x.bars >= 2 && Number.isInteger(x.bars) && x.rooms.length === 2)); assert.ok(form.length >= 6);
  }
});

test("a word that grows by its rules gives the lengths that are said, for a drum and for who plays", () => {
  for (let i = 0; i < 12; i++) {
    const w = word(random(`word/${i}`), { steps: i % 2 ? [1, 3, 5] : null }), n = w.aged(8), long = w.beats(n); fits(w.code); assert.ok(long >= 8 && long < 40, `${long}`);
    const { a, d } = heard([Math.ceil(long / 4), `${w.code}\nconst a = organ("flute").play(${w.line(n)})\nconst d = drums("tight").rim(${w.line(n)})`]);
    const own = begins(w.given(n)); near(at(a).slice(0, own.length), own); near(at(d).slice(0, own.length), own); assert.equal(new Set(a.map(([, x]) => x)).size > 1, i % 2 === 1);
  }
});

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
