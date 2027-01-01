// What has to be true of every program: at each commit its text is JavaScript that runs, and is what one hears.
import { test } from "node:test";
import assert from "node:assert/strict";
import { WIDE, alike, order } from "../../ghost/commits.js";
import { Voice, begin, run } from "../../ghost/kit.js";
import { marked } from "../../ghost/tokens.js";
import { BASSES, HIGHEST, LOWEST, SINGS, told } from "../../ghost/song.js";
import { pack, patch, unpack } from "../../ghost/link.js";
import { held, received, resumed, touched, written } from "../../ghost/timeline.js";
import { perform, write } from "../../music/song.js";
import { asked } from "../../players/dsp.js";
import { KITS } from "../../players/drums-kits.js";
import { WRITTEN, genre, of } from "../songs.js";

/** A song as a score that knows its players; and who one of them is, by the maker's name. */
const heard = async (file, n) => { const made = await of(file, n); return { ...perform(made), made }; }, plays = ({ made, players }, p) => asked.get(made.players[players[p]].make)?.name;

/** The songs of a genre that are held to the laws: all that somebody has written, and some of those without end. */
const lawful = (song) => [...Array.from({ length: song.many }, (_, i) => i + 1), ...(song.endless ? Array.from({ length: 60 }, (_, i) => song.many + 1 + i * (i < 30 ? 1 : 7919)) : [])];

/** How many commits a song has at least: 15; or what one without end says of itself, if that is 10 or more and it lasts over 150 s. */
function least(song, n, commits) {
  const few = n > song.many ? song.endless.write(n - song.many - 1).about.few : null, number = (text, what, usual) => Number(new RegExp(`^const ${what} = ([\\d.]+)`, "m").exec(text)?.[1] ?? usual);
  return few !== null && commits.reduce((s, c) => s + (60 * c.bars * number(c.text, "meter", 4)) / number(c.text, "bpm", 120), 0) > 150 ? Math.max(10, few) : 15;
}

test("every text of every commit runs, fits the page, and does what it says", async () => {
  // (All that is wrong is told, and not only the first of it.)
  const wrong = [];
  for (const file of WRITTEN) { const song = await genre(file); for (const n of lawful(song)) {
    let told;
    try { told = song.story(`${file}/${n}`); } catch (e) { wrong.push(`${file} ${n}, "${song.programs[n - 1]?.title ?? "no end"}": ${e.message}`); continue; }
    const { title, commits } = told, wide = new Set();
    if (!(commits.length >= least(song, n, commits))) wrong.push(`${file} ${n}, "${title}": ${commits.length} commits, and not ${least(song, n, commits)}`);
    if (!commits[0].text.startsWith(`// ${title}\n`)) wrong.push(`${file} ${n}, "${title}": its first row is not // ${title}`);
    commits.forEach((c, k) => {
      const where = `${file} ${n}, "${c.why}"`;
      if (k && c.text === commits[k - 1].text) wrong.push(`${where}: nothing is changed`);
      for (const [i, row] of c.text.split("\n").entries()) if (row.length > WIDE && !wide.has(row)) { wide.add(row); wrong.push(`${where}, row ${i + 1} has ${row.length} letters of ${WIDE}: ${row}`); }
      if (c.unfinished) { if (k !== commits.length - 1) wrong.push(`${where}: only the last may be unfinished`); return; }
      begin();
      let ran;
      try { ran = run(c.text); } catch (e) { wrong.push(`${where}, row ${e.row}: ${e.message}`); return; }
      // (A file may be taken down to silence. Whoever sounds has to be lit.)
      const sounds = Object.entries(ran.names).filter(([, x]) => x instanceof Voice && !x.stopped && x.line(0, c.bars)?.events.length).map(([name]) => name);
      if (sounds.length && !ran.sites.length) wrong.push(`${where}: ${sounds.join(", ")} sound${sounds.length > 1 ? "" : "s"}, and nothing in it can be lit`);
      for (const [name, x] of Object.entries(ran.names)) if (x instanceof Voice && x.who === "drums") for (const { what } of x.drums) if (!(what in KITS[x.args[0] ?? "break"].hits)) wrong.push(`${where}: ${name}, a ${x.args[0]} kit, has no ${what}`);
    });
  } }
  assert.ok(!wrong.length, `\n${wrong.join("\n")}`);
});

test("every program is a song, its sections its commits, all that sounds is lit, and nobody sings higher than he can", async () => {
  for (const file of WRITTEN) { const song = await genre(file); for (const n of lawful(song)) {
    const score = await heard(file, n), { commits } = song.story(`${file}/${n}`), { marks, at } = JSON.parse(score.light);
    assert.deepEqual(score.sections.map((s) => s.bar), commits.map((c) => c.bar), `${file} ${n}`);
    const seconds = score.sounding / 48000;
    assert.ok(seconds > 90 && seconds < 260, `${file} ${n} lasts ${seconds.toFixed(0)} s`);
    // (What is run under other names would light nothing: a sound of a mark that is not there.)
    let dark = 0;
    score.sections.forEach((s, k) => { if (commits[k].unfinished) return; const own = new Set(at[k].filter((_, i) => i % 2 === 0)); const begun = score.events.filter((e) => e.f >= s.f && e.f < s.f + s.n && !e.tape), unlit = begun.filter((e) => !own.has(e.src?.from)).length; dark += unlit; assert.ok(!begun.length || unlit < begun.length, `${file} ${n}, "${commits[k].why}": nothing of its ${begun.length} sounds is lit`); });
    assert.ok(dark < 0.02 * score.events.length, `${file} ${n}: ${dark} of ${score.events.length} sounds light nothing`);
    for (const [k, all] of at.entries()) for (let i = 1; i < all.length; i += 2) for (const [a, b] of [...marks[all[i]].l, ...marks[all[i]].c]) assert.ok(a >= 0 && b > a && b <= commits[k].text.length, `${file} ${n}: a place outside of the text`);
    for (const e of score.events) if (e.midi !== undefined && SINGS.has(plays(score, e.p))) assert.ok(e.midi <= HIGHEST, `${file} ${n}: ${score.players[e.p]} sings ${e.midi}`);
  } }
});

test("a fork is in another key where that can be, nobody in it sings too high and no bass is too low, and its texts say what is played", async () => {
  const wrong = [];
  for (const file of WRITTEN) { const song = await genre(file); if (song.endless) continue; for (let n = 1; n <= song.many; n++) {
    const where = `${file} ${n + song.many}`, [own, fork] = [await heard(file, n), await heard(file, n + song.many)], { moves } = JSON.parse(fork.light), { commits } = song.story(`${file}/${n + song.many}`, moves), before = song.story(`${file}/${n}`).commits;
    assert.equal(JSON.parse(own.light).moves, 0);
    const of_ = (score, all) => score.events.filter((e) => e.midi !== undefined && all.has(plays(score, e.p))).map((e) => e.midi);
    const high = Math.max(...of_(fork, SINGS)), low = Math.min(...of_(fork, BASSES)), was = Math.min(...of_(own, BASSES));
    if (high > HIGHEST) wrong.push(`${where}, ${moves} away: somebody sings ${high}`);
    if (low < Math.min(LOWEST, was)) wrong.push(`${where}, ${moves} away: a bass at ${low}, and ${was} in the song it is of`);
    if (Math.abs(moves) > 5) wrong.push(`${where}: ${moves} away`);
    // (By how much everybody is higher is by how much the texts say.)
    const key = (text) => /^const key = "([^"]+)"/m.exec(text)[1];
    if (moves && !commits.every((c, k) => key(c.text) !== key(before[k].text))) wrong.push(`${where}: a text that says the old key`);
    if (of_(own, BASSES).length && low - was !== moves) wrong.push(`${where}: its bass is ${low - was} away and not ${moves}`);
  } }
  assert.ok(!wrong.length, `\n${wrong.join("\n")}`);
});

test("the beats of a bar may change in a song: bars, strokes and rounds go by those of their own commit", () => {
  const text = (meter, more = "") => `const bpm = 120\nconst key = "a minor"\nconst meter = ${meter}\nconst a = organ("flute").play([[1, ${meter}], [5, ${meter}]])\nconst d = drums("tight").kick([0, ${4 * meter}]).snare(n => n === ${4 * meter - 1})${more}`;
  const score = perform(write(told("x", { title: "x", commits: [[0, 4], [3, 3], [6, 3, "\nhush(1)"], [8, 4]].map(([bar, meter, more], i, all) => ({ bar, bars: (all[i + 1]?.[0] ?? 10) - bar, why: `w${i}`, text: text(meter, more) })) }, { master: {}, house: {} }), "x/1")), beat = (f) => f / 24000;
  assert.deepEqual(score.at.map((f) => Math.round(beat(f))), [0, 4, 8, 12, 15, 18, 21, 24, 27, 31, 35]);
  const on = (hit) => score.events.filter((e) => e.hit === hit).map((e) => Math.round(4 * beat(e.f)) / 4);
  assert.deepEqual(on("kick"), [0, 4, 8, 12, 15, 18, 21, 24, 27, 31]);
  assert.deepEqual(on("snare"), [3.75, 7.75, 11.75, 14.75, 17.75, 20.75, 23.75, 30.75, 34.75]);
  // (In the third commit the round of two bars goes on where it has got to.)
  assert.deepEqual(score.events.filter((e) => e.midi !== undefined).map((e) => [Math.round(beat(e.f)), e.midi % 12]), [[0, 9], [4, 4], [8, 9], [12, 9], [15, 4], [18, 9], [21, 4], [24, 9], [27, 9], [31, 4]]);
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

test("a chord written note for note sounds as it is written, and one that is only named lies near the one before", () => {
  const heard = (line) => { const text = `const bpm = 120\nconst key = "e minor"\nconst x = organ("flute", { octave: 2 }).play(${line})`, { events } = perform(write(told("x", { title: "x", commits: [{ bars: 2, bar: 0, why: "one", text }] }, { master: {}, house: {} }), "x/1")); return [...new Set(events.map((e) => e.f))].map((f) => events.filter((e) => e.f === f).map((e) => e.midi)); };
  assert.deepEqual(heard("[[[1, 5, 8], 4], [[6, 10, 13], 4]]"), [[40, 47, 52], [48, 55, 60]]);
  assert.deepEqual(heard("up([[[1, 5, 8], 4]], 5), [[[1, 5, 8], 4]].map(([n, beats]) => [n, beats])"), [[48, 55, 60], [40, 47, 52]]);
  const named = heard("[1, 6].map(n => chord(n))"), low = named.map((c) => c.reduce((a, b) => a + b) / 3);
  assert.ok(Math.abs(low[0] - low[1]) < 4, JSON.stringify(named));
  assert.deepEqual(heard("up([chord(1), chord(6)], 0)"), named);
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

test("what somebody has written goes into an address and comes out of it, and what is none does nothing", async () => {
  for (const file of WRITTEN) {
    const { commits } = (await genre(file)).story(`${file}/1`), base = commits[4].text, texts = [`${base}\nhush(1)`, base.replace("const heat", "const own = 1\nconst heat"), base.split("\n").slice(3).join("\n"), commits[9].text];
    for (const text of texts) { const said = await pack(base, { text, why: "somebody: x" }); assert.match(said, /^[\w-]+$/); assert.deepEqual(await unpack(base, said), { text, why: "somebody: x" }); assert.equal(await unpack(commits[2].text, said), null, "it was written over another text"); }
    const short = await pack(base, { text: texts[1], why: "somebody: heat" });
    assert.ok(short.length < 120, `${short.length} letters for one row`);
  }
  for (const said of ["", "x", "AAAA", "_".repeat(20000)]) assert.equal(await unpack("a", said), null);
  // (Something small that would unfold to something huge.)
  assert.equal(await unpack("a", await pack("a", { text: "b".repeat(3e6), why: "" })), null);
  assert.deepEqual(patch("a\nb\nc", "a\nx\ny\nc"), [[1, 1, ["x", "y"]]]);
});

test("what somebody has sent comes in where the ghost would go on, stays a while, and he goes on", () => {
  const story = [0, 4, 8].map((bar, i) => ({ bar, bars: 4, why: `w${i}`, text: `// ${i}` }));
  assert.deepEqual(received(story, 1, { text: "// theirs", why: "theirs", hash: "x" }).map((c) => [c.bar, c.bars, c.why]), [[0, 4, "w0"], [4, 4, "w1"], [8, 32, "theirs"], [40, 4, 'revert "theirs"'], [44, 4, "w2"]]);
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
