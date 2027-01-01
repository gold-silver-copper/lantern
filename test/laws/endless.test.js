// What has to be true of songs without end, of whatever genre: a number is one song for ever, the next one is another, and there is enough to tell.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { deal } from "../../ghost/endless/deal.js";
import { TELLINGS } from "../../ghost/endless/stories.js";
import { random } from "../../music/random.js";
import { MARKED, marked } from "../marks.js";
import { WRITTEN, genre } from "../songs.js";

test("songs without end: the same number is the same song, and the next is one that has little of those before", async () => {
  for (const file of WRITTEN) {
    const song = await genre(file);
    if (!song.endless) continue;
    const { write } = song.endless;
    for (const n of [0, 7, 48213]) assert.deepEqual(write(n).commits, write(n).commits);
    const rand = random("heard"), heard = [1], threads = [], told = new Map(), shares = [];
    for (let i = 0; i < 100; i++) { const n = song.fresh(heard, rand); assert.ok(n > song.many && !heard.includes(n)); heard.unshift(n); const { thread, said } = write(n - song.many - 1).about, was = told.get(thread); threads.push(thread); if (was) shares.push(said.filter((x) => was.has(x)).length / said.length); told.set(thread, new Set(said)); }
    for (let i = 0; i < threads.length; i++) assert.ok(!threads.slice(Math.max(0, i - 20), i).includes(threads[i]), `${file}: a story comes again after ${i - threads.lastIndexOf(threads[i], i - 1)} songs (${threads.join(" ")})`);
    // (Who hears a thread again hears it told otherwise.)
    const { packs } = song.endless, story = (n) => [deal(packs.thread, n - song.many - 1, "thread"), deal(Array.from({ length: TELLINGS }, (_, i) => i), n - song.many - 1, "telling")], last = new Map(), list = [1];
    for (let i = 0; i < 400; i++) { const n = song.fresh(list, rand), [thread, telling] = story(n); assert.notEqual(last.get(thread), telling, `${file}: after ${i} songs "${thread.titles[0]}" is told again as it was the last time`); last.set(thread, telling); list.unshift(n); list.length = Math.min(list.length, 80); }
    const mean = shares.reduce((a, b) => a + b, 0) / shares.length;
    assert.ok(shares.length > 30 && mean < 1 / 4 && Math.max(...shares) < 1 / 2, `${file}: a story that comes again says ${(100 * mean).toFixed(0)} % as it did, and ${(100 * Math.max(...shares)).toFixed(0)} % at most`);
  }
});

test("every thread has three tellings of whatever can happen, and a name for all that it calls by one", async () => {
  const wrong = [];
  for (const file of WRITTEN) {
    const { endless } = await genre(file);
    if (!endless) continue;
    const { packs, plain, named } = endless, acts = Object.keys(plain);
    for (const act of acts) if (!plain[act].length) wrong.push(`${file}: nothing plain is said for "${act}"`);
    for (const thread of packs.thread) {
      const where = `${file}, "${thread.titles?.[0]}"`, lines = acts.flatMap((act) => thread[act] ?? []);
      if (!(thread.titles?.length >= TELLINGS)) wrong.push(`${where}: ${thread.titles?.length} titles`);
      for (const act of acts) if (!(thread[act]?.length >= TELLINGS)) wrong.push(`${where}: ${thread[act]?.length ?? 0} lines for "${act}"`);
      for (const name of named) if (!thread[name]?.length) wrong.push(`${where}: nothing is called "${name}"`);
      for (const name of named) if (name !== "titles") for (const x of thread[name] ?? []) if (!/^[a-zA-Z_]\w*$/.test(x)) wrong.push(`${where}: "${x}" can be nobody's name in a program`);
      for (const line of [...lines, ...(thread.titles ?? [])]) for (const [, name] of line.matchAll(/\{(\w+)\}/g)) if (!thread[name]?.length || named.has(name) || acts.includes(name)) wrong.push(`${where}: nobody is {${name}}`);
      for (const line of new Set(lines)) if (lines.indexOf(line) !== lines.lastIndexOf(line)) wrong.push(`${where}: "${line}" stands there twice`);
    }
  }
  assert.ok(!wrong.length, `\n${wrong.join("\n")}`);
});

test("songs that were there once are there as they were, letter for letter", async () => {
  // (Who means to change them writes their marks anew: node test/marks.js GENRE. Every address that somebody has sent is another song then.)
  const marks = JSON.parse(readFileSync(new URL("./marks.json", import.meta.url), "utf8"));
  for (const [file, was] of Object.entries(marks)) { const { endless } = await genre(file); assert.deepEqual(MARKED.map((n) => marked(endless.write(n))), was, file); }
});
