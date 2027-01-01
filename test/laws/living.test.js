// What has to be true of players who live, of whom others hear, of time that is a function, and of the one world they all stand in.
import { test } from "node:test";
import assert from "node:assert/strict";
import { begin, run } from "../../ghost/kit.js";
import { apart, lived, pair, still } from "../../ghost/endless/pair.js";
import { told } from "../../ghost/song.js";
import { perform, write } from "../../music/song.js";

const HEAD = `const bpm = 120\nconst key = "a minor"\n`;
/** Commits `[bars, text, more]`, played: of each player his notes, `[beat, what, beats]`. */
function played(...commits) {
  let bar = 0;
  const all = commits.map(([bars, text, more], i) => { const c = { bars, bar, why: `w${i}`, text: HEAD + text, ...more }; bar += bars; return c; }), score = perform(write(told("x", { title: "x", commits: all }, { master: {}, house: {} }), "x/1"), 48000, { still: true }), out = { light: JSON.parse(score.light) };
  for (const name of score.players) out[name] = score.events.filter((e) => score.players[e.p] === name).map((e) => [Math.round(e.f / 20) / 1200, e.midi ?? e.hit, Math.round(e.n / 20) / 1200]);
  return out;
}
const begins = (all) => all.map(([at]) => at), near = (is, want) => { assert.equal(is.length, want.length, JSON.stringify(is)); is.forEach((x, i) => assert.ok(Math.abs(x - want[i]) < 2e-3, `${x}, not ${want[i]}`)); };

const WALK = (by, more = "") => `const by = ${by}\nfunction* walk() {\n  let x = 1\n  for (;;) {\n    yield [x, 3/2]\n    x += by\n  }\n}\nconst her = organ("flute").play(walk())${more}`;

test("who lives goes on over commits and drops with what he remembers, his note over the border, and finds what the program says by then", () => {
  const { her } = played([1, WALK(1)], [1, WALK(1), { drop: true }], [1, WALK(2)]);
  near(begins(her), [0, 1.5, 3, 4.5, 6, 7.5, 9, 10.5]);
  assert.deepEqual(her.map(([, x]) => x), [69, 71, 72, 74, 76, 77, 81, 84]);
  near(her.map(([, , n]) => n), Array(7).fill(1.5).concat(1.5));
});

test("who is stopped waits and comes in again at the bar; who is born anew begins anew, and it is said", () => {
  const { her } = played([1, WALK(1)], [1, WALK(1, "\nher.stop()")], [1, WALK(1)]);
  near(begins(her), [0, 1.5, 3, 8, 9.5, 11]);
  assert.deepEqual(her.map(([, x]) => x), [69, 71, 72, 74, 76, 77]);
  const again = played([1, WALK(1)], [1, WALK(1, ".anew()")], [1, WALK(1).replace("x = 1", "x = 3")]);
  assert.deepEqual(again.her.map(([, x]) => x), [69, 71, 72, 69, 71, 72, 72, 74, 76]);
  assert.deepEqual(again.light.born, [[], ["her"], ["her"]]);
});

test("the time in which somebody was stopped is no rest of hers; and what is kept in sight has its moment too", () => {
  const text = `function* walk() { let x = 1; for (;;) yield [x++, 2] }\nfunction* all() { for (;;) yield [her.tune.length, 4] }\nconst her = organ("flute").play(walk())\nconst him = organ("flute").play(all())\nshow((n, bar) => \`\${now.bar}:\${now.beat}\`)`, { him, light } = played([1, text], [1, `${text}\nher.stop()`, { drop: true }], [1, text]);
  // (One note, then two, and the third that she has just begun.)
  assert.deepEqual(him.map(([, x]) => x), [69, 71, 72]);
  assert.deepEqual(light.sights.map(({ v }) => [v[0], v[5]]), [["0:0", "0:1.25"], ["1:0", "1:1.25"], ["2:0", "2:1.25"]]);
});

test("whoever takes a tune and changes it changes nothing of what was played, nor whoever plays a note of it himself", () => {
  const { her, him, it } = played([2, `function* walk() { let x = 1; for (;;) yield [x++ % 5 + 1, 1] }
function* takes() { for (;;) { const all = her.tune, [n, b] = all[0]; all[0][0] = 7; all.at(-1)[1] = 3; all.reverse(); yield [n, b] } }
function* plays() { for (;;) yield her.tune.at(-1) }
const her = organ("flute").play(walk())
const him = organ("flute").play(takes())
const it = organ("flute").play(plays())`]);
  assert.deepEqual(him.map(([, x]) => x), Array(8).fill(her[0][1])); near(begins(him), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(it.map(([, x]) => x), her.map(([, x]) => x)); near(begins(it), begins(her));
});

test("who is asked for a moment says what he had at it, however long ago, and nothing where he was stopped", () => {
  const text = (stop) => `function* walk() { for (let x = 1;;) { yield [x++, 3/2]; yield [rest, 1/2] } }\nconst her = organ("flute").play(walk())${stop ? ".stop()" : ""}`;
  begin(); const lives = new Map(), at = (bar) => ({ time: 4 * bar, bar, bars: 1, anew: { time: 0, bar: 0 } });
  run(text(false), "a", at(0), lives); run(text(true), "b", at(1), lives);
  const { names: { her } } = run(text(false), "c", at(2), lives), all = [0, 1, 1.5, 1.75, 2, 3, 4, 6, 7.9, 8, 9.25, 9.5, 10, 11.9, 20];
  assert.deepEqual(all.map((t) => her.at(t)), [1, 1, null, null, 2, 2, null, null, null, 3, 3, null, 4, null, null]);
  assert.deepEqual(all.map((t) => her.speaks(t)), all.map((t) => [0, 2, 8, 10].includes(t)));
});

test("two who live hear each other, each what the other has played: at the same moment the order of the text counts", () => {
  const { a, b } = played([1, `function* one() { let n = 1; for (;;) { yield [n, 1]; n = b.at() + 1 } }\nfunction* two() { for (;;) yield [a.at() + 1, 1] }\nconst a = organ("flute").play(one())\nconst b = organ("flute").play(two())`]);
  // (The first hears what the second had, for that one has not played yet; the second what the first has just begun.)
  assert.deepEqual(a.map(([, x]) => x), [69, 72, 76, 79]);
  assert.deepEqual(b.map(([, x]) => x), [71, 74, 77, 81]);
});

test("there is one clock, the song's, and the past can be asked for over a drop", () => {
  const says = `function* walk() { for (;;) yield [now.bar + 1, 2] }\nfunction* later() { for (;;) yield [now.time < 4 ? rest : her.at(now.time - 4), 2] }\nconst her = organ("flute").play(walk())\nconst him = organ("flute").play(later())\nconst d = drums("tight").kick(() => now.beat === 2 && now.bar % 2 === 1).rim(() => her.since() === 1)`, { her, him, d } = played([1, says], [1, `${says}\nconst x = 1`, { drop: true }], [1, says]);
  assert.deepEqual(her.map(([, x]) => x), [69, 69, 71, 71, 72, 72]);
  assert.deepEqual(him.map(([at, x]) => [at, x]), [[4, 69], [6, 69], [8, 71], [10, 71]]);
  near(begins(d.filter(([, x]) => x === "kick")), [6]);
  near(begins(d.filter(([, x]) => x === "rim")), [1, 3, 5, 7, 9, 11]);
});

test("a drummer who lives strikes what he yields, and is heard by it", () => {
  const { d, low } = played([1, `function* feet() { for (;;) { yield [{ kick: true, hat: 0.5 }, 1]; yield [{ hat: 1 }, 1/2] } }\nfunction* under() { for (;;) yield [d.at()?.kick ? 1 : rest, 1/2] }\nconst d = drums("tight").play(feet())\nconst low = organ("flute").play(under())`]);
  near(begins(d.filter(([, x]) => x === "kick")), [0, 1.5, 3]);
  near(begins(d.filter(([, x]) => x === "hat")), [0, 1, 1.5, 2.5, 3]);
  near(begins(low), [0, 0.5, 1.5, 2, 3, 3.5]);
});

test("what a drummer who lives thinks can be shown with one stroke of his, and with several", () => {
  const { d, light } = played([1, `function* feet() { for (let n = 0;; n++) { yield show(n, [{ kick: true, hat: 1 }, 1/2]); yield* show("two", [[{ hat: 1 }, 1/4], [null, 1/4]]) } }\nconst d = drums("tight").play(feet())`]);
  near(begins(d.filter(([, x]) => x === "kick")), [0, 1, 2, 3]);
  near(begins(d.filter(([, x]) => x === "hat")), [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]);
  assert.deepEqual([...new Set(light.marks.filter((m) => m.w).map((m) => m.w.slice(2).join(" ")))], ["0 d", "two d", "1 d", "2 d", "3 d"]);
});

test("who lives may cut a tape, piece by piece, and is heard by the eighth it is from", () => {
  const { tape, him, light } = played([1, `function* cuts() { for (let k = 0;; k++) yield k % 3 === 2 ? slice(2, { times: 2, long: 2 }) : k % 3 }\nfunction* asks() { for (;;) yield [tape.at() + 1, 1/2] }\nconst tape = drums("break").kick([0]).snare([4]).record(120)\ntape.play(cuts())\nconst him = organ("flute").play(asks())`]);
  near(begins(tape), [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]);
  assert.deepEqual(him.map(([, x]) => x), [69, 71, 72, 72, 69, 71, 72, 72]);
  assert.ok(light.at[0].length >= 16, "what it cuts is lit");
});

test("a tape that is cut by a list is heard by its eighths; of one that is cut by a rule nothing is known", () => {
  const text = (cut) => `function* asks() { for (;;) yield [tape.at() ?? rest, 1/2] }\nconst tape = drums("break").kick([0]).snare([4]).record(120)\ntape.play(${cut})\nconst him = organ("flute").play(asks())`;
  assert.deepEqual(played([1, text("[1, 2, 3, slice(5, { times: 2, long: 2 }), 4, null, 6]")]).him.map(([at, x]) => [at, x]), [[0, 69], [0.5, 71], [1, 72], [1.5, 76], [2, 76], [2.5, 74], [3.5, 77]]);
  assert.deepEqual(played([1, text("i => i")]).him, []);
});

test("a written line can be heard: its steps, where they begin, and all of it as notes", () => {
  begin();
  const { names } = run(`const a = organ("flute").play([[5, 1], [rest, 1/2], [[1, 3], 1/2]])\nconst b = organ("flute").play(a.tune.map(([n, x]) => [n && n + 2, x]))\nconst heard = [0, 0.5, 1, 1.5, 2, -0.5].map(t => a.at(t)), says = [0, 0.5, 1, 1.5, 2].map(t => a.speaks(t))\nconst d = drums("tight").kick(() => a.speaks())`);
  assert.deepEqual([...names.heard], [5, 5, null, 3, 5, 3]);
  assert.deepEqual([...names.says], [true, false, false, true, true]);
  assert.deepEqual(names.b.tune.map((x) => [...x]), [[7, 1], [null, 1 / 2], [5, 1 / 2]]);
  assert.deepEqual(names.d.line(1, 1).events.map((e) => Number(e.at)), [0, 1.5, 2, 3.5]);
  assert.throws(() => run(`const a = organ("flute").play([[5, 1]])\nconst x = a.at()`), /no now/);
  assert.throws(() => run(`const a = drums("tight").kick([0])\nconst b = a.at(0)`), /only who plays notes/);
});

test("a line goes by another clock exactly, and strokes go with a line: off the sixteenths, round after round of its own length, and through commits", () => {
  const text = (more = "") => `const riff = [[1, 3/4], [1, 1/2], [rest, 1/3]]\nconst a = organ("flute").play(timed([[1, 2], [2, 2], [3, 2]], x => 8 - (6 - x) * 2 / 3))\nconst d = drums("tight").kick(riff).hat([[1, 4/5]])${more}`, { a, d, light } = played([2, text()], [3, text("\n  .snare([8])")]), on = (hit) => begins(d.filter(([, x]) => x === hit)), round = 19 / 12;
  near(begins(a), [0, 8].flatMap((r) => [4, 16 / 3, 20 / 3].map((x) => r + x)));
  near(on("kick"), Array.from({ length: 13 }, (_, i) => [i * round, i * round + 3 / 4]).flat().filter((x) => x < 20));
  near(on("hat"), Array.from({ length: 25 }, (_, i) => i * 4 / 5));
  assert.equal(light.dials.length, 4);
  assert.throws(() => run("const a = piano().play(timed([[1, 1]], x => -x))"), /clock/);
});

test("what one says is shown where it stands: whom one hears, what is kept in sight, how deep one is", () => {
  const text = `const deep = (n, d = 1, b = 4) => n === 0 ? [[d, b]] : [0, 2].flatMap(up => deep(n - 1, d + up, b / 2))\nconst a = organ("flute").play(deep(2))\nconst b = organ("flute").play(show("x", [[1, 4]]))\nconst d = drums("tight").kick(() => a.speaks())\nshow((n, bar) => [\`\${bar}:\${n}\`, 0])`, { light } = played([1, text]), full = HEAD + text, at = ([a, b]) => full.slice(a, b);
  assert.ok(light.marks.some((m) => m.v.some((v) => at(v) === "a" && v[2] === "1")), "whom one hears");
  assert.ok(light.marks.some((m) => m.v.some((v) => v[2] === "2›1›0")), "how deep one is");
  assert.ok(light.marks.some((m) => m.w && at(m.w).startsWith("show(") && m.w[2] === "x"), "what is kept in sight");
  assert.deepEqual(light.sights[0].v.slice(0, 2), [["0:0", 0], ["0:1", 0]]);
  assert.deepEqual(light.trees[0].y.map((row) => row.length), [1, 2, 4]);
});

test("whoever does too much, or yields no note, is told so with his name for it", () => {
  const live = (body) => () => played([1, `function* f() { ${body} }\nconst a = piano().play(f())`]);
  assert.throws(live("for (;;) yield [1, 1 / 15000]"), /too much|simple fraction/);
  assert.throws(live("yield 3"), /yields a note/);
  assert.throws(live("yield [1, 0]"), /yields a note/);
});

test("a song can be played out silently, and what has become of two is told in numbers", () => {
  const text = (by) => `const by = ${by}\nfunction* walk() { let x = 1; for (;;) { yield [x, 1]; yield [x + 2, 1]; x = Math.min(5, x + by) } }\nfunction* learn() { yield [rest, 4]; for (;;) yield [her.at(), 1] }\nconst her = piano().play(walk())\nconst him = cello().play(learn())`, commits = (by) => [{ bars: 2, text: text(1) }, { bars: 4, text: text(by), drop: true }], { her, him } = lived(commits(1)), other = lived(commits(2));
  assert.deepEqual(her.slice(0, 4), [{ from: 0, to: 1, is: 1 }, { from: 1, to: 2, is: 3 }, { from: 2, to: 3, is: 2 }, { from: 3, to: 4, is: 4 }]);
  assert.deepEqual(pair(her, him, { from: 0, to: 6 }), { had: 20 / 24, steps: 20 / 24, whole: 1, beside: 0, often: 20 / 6, unlike: 3, again: 0 });
  // (From the third bar on she has come to five, and so has he.)
  assert.equal(still(him, { from: 0, to: 6, round: 1 }), 3);
  assert.equal(still(him, { from: 0, to: 3, round: 1 }), 3);
  assert.equal(apart(her, other.her, { from: 0, to: 6 }), 0);
  const slow = lived([{ bars: 1, text: text(1) }, { bars: 1, text: text(0) }]);
  assert.equal(apart(her, slow.her, { from: 0, to: 2 }), 1 / 2);
});
