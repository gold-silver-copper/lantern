// A child of two songs is theirs: it begins as they did, becomes what neither was, and is the same whenever it is asked for.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parentsOf } from "../../music/children.js";
import { ruled } from "../../music/rules.js";
import { bred, perform, write } from "../../music/song.js";
import { written } from "../../music/written.js";
import { SONGS } from "../../songs/index.js";
import { measured } from "../children.js";
import { differ, read } from "../written.js";

const BREED = SONGS.filter((s) => s.breeds).map((s) => s.file);
const genre = async (name) => (await import(`../../songs/${name}.js`)).default;

test("an address says whose child it is", () => {
  assert.equal(parentsOf("trap/7"), null);
  assert.deepEqual(parentsOf("trap/7x31"), ["trap/7", "trap/31"]);
  assert.deepEqual(parentsOf("trap/7x31x12"), ["trap/7x31", "trap/12"]);
  assert.throws(() => parentsOf("trap/1x2x3x4x5"), /at most 4 parents/);
  assert.throws(() => parentsOf("trap/7x31x7"), /no child with itself/);
});

test("the same address is the same song, and its sibling another", async () => {
  for (const name of BREED) {
    const exported = await genre(name), [a, b, c] = ["7x31", "7x31", "31x7"].map((n) => perform(write(exported, `${name}/${n}`)));
    assert.equal(differ(a, b), "", name);
    assert.notEqual(differ(a, c), "", name);
    // To be asked for its parents changes neither of them.
    const parents = [7, 31].map((n) => write(exported, `${name}/${n}`)), before = parents.map((x) => perform(x));
    assert.equal(differ(perform(bred(exported, `${name}/7x31`, parents)), a), "", name);
    parents.forEach((x, i) => assert.equal(differ(perform(x), before[i]), "", name));
  }
});

test("a child's text and its rules are its own", async () => {
  for (const name of BREED) for (const n of ["7x31", "3x5", "7x31x12"]) {
    const exported = await genre(name), song = write(exported, `${name}/${n}`), score = perform(song), rules = ruled(song);
    assert.equal(differ(score, perform(await read(written(song)))), "", `${name} ${n}`);
    const back = (await import(`data:text/javascript,${encodeURIComponent(rules)}`)).default;
    assert.equal(differ(score, perform(write(exported, `${name}/${n}`, { rules: { ...back } }))), "", `${name} ${n}, by its own rules`);
    for (const who of [...song.book.parents.of.map((x) => `From ${x}.`), "Its own:"]) assert.ok(rules.includes(who), `${name} ${n}: ${who}`);
  }
});

test("nor does a child lose its text where its parents turn a knob over many bars", async () => {
  // (Such a note has a slice of a line from one place to another; what a player does within one note goes from its beginning to its end.)
  const turns = ({ events }) => events.some(({ how = {} }) => ["bright", "grit", "open"].some((knob) => how[knob] && how[knob].to - how[knob].from < 0.99 && new Set(how[knob].points).size > 1));
  for (const name of ["dubstep", "trap", "dungeon-synth"]) {
    const exported = await genre(name), some = [];
    for (let n = 1; some.length < 3 && n <= 60; n++) if (turns(perform(write(exported, `${name}/${n}`)))) some.push(n);
    assert.equal(some.length, 3, `${name}: hardly any turns a knob`);
    let children = 0;
    for (const a of some) for (const b of some) if (a !== b) {
      const song = write(exported, `${name}/${a}x${b}`), score = perform(song);
      if (turns(score)) children++;
      assert.equal(differ(score, perform(await read(written(song)))), "", `${name} ${a}x${b}`);
    }
    assert.ok(children > 0, `${name}: no child has it from its parents`);
  }
});

test("a child begins with one parent's tune and the other's beat, and becomes neither in what it lives by", async () => {
  for (const name of BREED) {
    const m = await measured(name);
    assert.ok(m.tune > 0.95, `${name}: only ${m.tune} begin with the first one's tune`);
    assert.ok(m.beat >= 0.9, `${name}: only ${m.beat} with the second one's beat`);
    assert.ok(m.far >= 0.75, `${name}: of ${m.far} what it lives by goes further than half the way between strangers`);
    assert.ok(m.used >= 0.75, `${name}: ${m.used} use the rule that is theirs alone`);
    assert.equal(m.same + m.siblings, 0, `${name}: some are a parent, or their own sibling`);
  }
});
