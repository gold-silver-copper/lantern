// What has to be true of every program: at each commit its text is JavaScript that runs, and is what one hears.
import { test } from "node:test";
import assert from "node:assert/strict";
import { WIDE, alike, order } from "../../ghost/commits.js";
import { Voice, begin, run } from "../../ghost/kit.js";
import { marked } from "../../ghost/tokens.js";
import { told } from "../../ghost/song.js";
import { held, resumed, touched, written } from "../../ghost/timeline.js";
import { perform, write } from "../../music/song.js";
import { KITS } from "../../players/drums-kits.js";
import { WRITTEN, genre, of } from "../songs.js";

/** The highest that anybody sings, and who does. */
const HIGHEST = 86, SINGS = new Set(["voice", "singer", "choir", "witch", "monks", "shout", "scream", "talkbox"]);

test("every text of every commit runs, fits the page, and does what it says", async () => {
  for (const file of WRITTEN) { const song = await genre(file); for (let n = 1; n <= song.many; n++) {
    const { title, commits } = song.story(`${file}/${n}`);
    assert.ok(commits.length >= 15 && commits[0].text.startsWith(`// ${title}\n`), `${file} ${n}, "${title}": ${commits.length} commits`);
    commits.forEach((c, k) => {
      const where = `${file} ${n}, "${c.why}"`;
      assert.ok(!k || c.text !== commits[k - 1].text, `${where}: nothing is changed`);
      for (const [i, row] of c.text.split("\n").entries()) assert.ok(row.length <= WIDE, `${where}, row ${i + 1} has ${row.length} letters: ${row}`);
      if (c.unfinished) { assert.equal(k, commits.length - 1, `${where}: only the last may be unfinished`); return; }
      begin();
      const { names, sites } = run(c.text);
      assert.ok(sites.length, `${where}: nothing in it can be lit`);
      for (const [name, x] of Object.entries(names)) if (x instanceof Voice && x.who === "drums") for (const { what } of x.drums) assert.ok(what in KITS[x.args[0] ?? "break"].hits, `${where}: ${name}, a ${x.args[0]} kit, has no ${what}`);
    });
  } }
});

test("every program is a song, its sections its commits, all that sounds is lit, and nobody sings higher than he can", async () => {
  for (const file of WRITTEN) { const song = await genre(file); for (let n = 1; n <= song.many; n++) {
    const score = perform(await of(file, n)), { commits } = song.story(`${file}/${n}`), { marks, at } = JSON.parse(score.light);
    assert.deepEqual(score.sections.map((s) => s.bar), commits.map((c) => c.bar), `${file} ${n}`);
    const seconds = score.sounding / 48000;
    assert.ok(seconds > 100 && seconds < 260, `${file} ${n} lasts ${seconds.toFixed(0)} s`);
    // (What is run under other names would light nothing: a sound of a mark that is not there.)
    let dark = 0;
    score.sections.forEach((s, k) => { if (commits[k].unfinished) return; const own = new Set(at[k].filter((_, i) => i % 2 === 0)); for (const e of score.events) if (e.f >= s.f && e.f < s.f + s.n && !e.tape && !own.has(e.src?.from)) dark++; });
    assert.ok(dark < 0.02 * score.events.length, `${file} ${n}: ${dark} of ${score.events.length} sounds light nothing`);
    for (const [k, all] of at.entries()) for (let i = 1; i < all.length; i += 2) for (const [a, b] of [...marks[all[i]].l, ...marks[all[i]].c]) assert.ok(a >= 0 && b > a && b <= commits[k].text.length, `${file} ${n}: a place outside of the text`);
    const sings = new Set();
    for (const c of commits) if (!c.unfinished) { begin(); for (const [name, x] of Object.entries(run(c.text).names)) if (x instanceof Voice && SINGS.has(x.who)) sings.add(name); }
    for (const e of score.events) if (e.midi !== undefined && sings.has(score.players[e.p].replace(/_\d+$/, ""))) assert.ok(e.midi <= HIGHEST, `${file} ${n}: ${score.players[e.p]} sings ${e.midi}`);
  } }
});

test("marks change nothing: a program with them gives what it gives without", () => {
  const text = `const ask = (end = 8, up = 0) =>\n  [[5, 3/2], [6, 1/2], [end, 2]].map(([n, b]) => [n + up, b])\nconst twice = line => [...line, ...line]\nconst all = twice(ask(3))\n  .concat(ask(...[10, 2]))\nconst last = all[all.length - 1][0], pick = (n, bar) => { const x = [n, bar]; return x[1] ? n : 0 }\nconst seen = [pick(4, 1), pick(4, 0), last, all.length]`;
  const plain = new Function(`${text}\nreturn { all, seen }`)(), { code } = marked(text), { names } = run(text);
  assert.equal(code.split("\n").length, text.split("\n").length);
  assert.deepEqual(names.all.map((x) => [...x]), plain.all);
  assert.deepEqual([...names.seen], plain.seen);
});

test("what is wrong is told with its row, and chance is not to be had", () => {
  const says = (text, what, row) => assert.throws(() => run(text), (e) => { assert.match(e.message, what); assert.equal(e.row, row, e.message); return true; });
  says(`const a = 1\nconst b = bell("dark")\n  .play([[1, 2]])\n  .plya(3)`, /plya/, 4);
  says(`const a = 1\nconst b = (2 +\nconst c = 3`, /./, 2);
  says(`const a = 1\n\nconst b = bell().play([[1]])`, /a note is/, 3);
  says(`const a = Math.random()`, /Math\.random/, 1);
  says(`const d = drums().kick(n => 7)\nconst x = nobody`, /nobody/, 2);
});

test("a line that a commit leaves alone goes on through it, and what is changed comes in where the bar has got to", () => {
  const text = (end) => `const bpm = 120\nconst key = "a minor"\nconst a = organ("flute").play([[1, 12]])\nconst b = organ("flute").play([[1, 1], [2, 1], [3, 1], [${end}, 1]])`;
  const song = write(told("x", { title: "x", commits: [{ bars: 1, bar: 0, why: "one", text: text(4) }, { bars: 2, bar: 1, why: "two", text: text(5) }] }, { master: {}, house: {} }), "x/1"), { events } = perform(song);
  assert.equal(events.filter((e) => e.p === 0).length, 1);
  assert.deepEqual(events.filter((e) => e.p === 1).map((e) => e.midi % 12), [9, 11, 0, 2, 9, 11, 0, 4, 9, 11, 0, 4]);
});

test("a visitor's hand: the ghost waits, what was written is heard, and he goes on where he was on the bar he would have", () => {
  const story = [0, 4, 8, 12].map((bar, i) => ({ bar, bars: 4, why: `w${i}`, text: `// ${i}` })), wait = held(story, 6);
  assert.deepEqual(wait.map((c) => [c.bar, c.bars]), [[0, 4], [4, 66]]);
  const own = written(wait, 9, { text: "// you", why: "you: x" });
  assert.deepEqual(own.map((c) => [c.bar, c.bars]), [[0, 4], [4, 5], [9, 64]]);
  const back = resumed(own, 15, story, 1, "you: x");
  assert.deepEqual(back.map((c) => [c.bar, c.bars, c.why]), [[0, 4, "w0"], [4, 5, "w1"], [9, 6, "you: x"], [15, 1, 'revert "you: x"'], [16, 4, "w2"], [20, 4, "w3"]]);
  assert.deepEqual(resumed(wait, 7, story, 1, "").map((c) => [c.bar, c.bars]), [[0, 4], [4, 4], [8, 4], [12, 4]]);
  assert.equal(touched("const a = 1\nconst b = x()\n  .y(1)", "const a = 1\nconst b = x()\n  .y(2)\nc.stop()"), "b, c");
});

test("the next song is never much like the one before, and all come round", async () => {
  for (const file of WRITTEN) {
    const song = await genre(file), seen = [];
    for (let n = 1, i = 0; i < song.many; i++, n = song.next(n)) seen.push(n);
    assert.deepEqual([...seen].sort((a, b) => a - b), Array.from({ length: song.many }, (_, i) => i + 1), file);
    assert.equal(song.next(seen.at(-1)), song.many + 1);
    if (song.many >= 6) order(song.programs).forEach((a, i, all) => { const x = alike(song.programs[a], song.programs[all[(i + 1) % all.length]]); assert.ok(x < 0.6, `${file}: ${a + 1} and the one after it are ${x.toFixed(2)} alike`); });
  }
});
