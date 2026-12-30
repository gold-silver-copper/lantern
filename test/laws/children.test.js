// A child of two songs is theirs: it begins as they did, becomes what neither was, and is the same whenever it is asked for.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parentsOf } from "../../music/children.js";
import { ruled } from "../../music/rules.js";
import { bred, perform, write } from "../../music/song.js";
import { written } from "../../music/written.js";
import { SONGS } from "../../songs/index.js";
import { able, measured } from "../children.js";
import { differ, read } from "../written.js";

const BREED = SONGS.filter((s) => s.breeds).map((s) => s.file);
const genre = async (name) => (await import(`../../songs/${name}.js`)).default;
/** Three songs of a genre that can have children, by their numbers. */
const three = (exported, name) => [2, 4, 7].map((i) => able(exported, name, 8)[i].number);

test("an address says whose child it is", () => {
  assert.equal(parentsOf("trap/7"), null);
  assert.deepEqual(parentsOf("trap/7x31"), ["trap/7", "trap/31"]);
  assert.deepEqual(parentsOf("trap/7x31x12"), ["trap/7x31", "trap/12"]);
  assert.throws(() => parentsOf("trap/1x2x3x4x5"), /at most 4 parents/);
  assert.throws(() => parentsOf("trap/7x31x7"), /no child with itself/);
});

test("the same address is the same song, and its sibling another", async () => {
  for (const name of BREED) {
    const exported = await genre(name), [p, r] = three(exported, name), [a, b, c] = [`${p}x${r}`, `${p}x${r}`, `${r}x${p}`].map((n) => perform(write(exported, `${name}/${n}`)));
    assert.equal(differ(a, b), "", name);
    assert.notEqual(differ(a, c), "", name);
    // To be asked for its parents changes neither of them.
    const parents = [p, r].map((n) => write(exported, `${name}/${n}`)), before = parents.map((x) => perform(x));
    assert.equal(differ(perform(bred(exported, `${name}/${p}x${r}`, parents)), a), "", name);
    parents.forEach((x, i) => assert.equal(differ(perform(x), before[i]), "", name));
  }
});

test("a child's text and its rules are its own", async () => {
  for (const name of BREED) for (const pick of [([a, b]) => `${a}x${b}`, ([, b, c]) => `${b}x${c}`, (all) => all.join("x")]) {
    const exported = await genre(name), n = pick(three(exported, name)), song = write(exported, `${name}/${n}`), score = perform(song), rules = ruled(song);
    assert.equal(differ(score, perform(await read(written(song)))), "", `${name} ${n}`);
    const back = (await import(`data:text/javascript,${encodeURIComponent(rules)}`)).default;
    assert.equal(differ(score, perform(write(exported, `${name}/${n}`, { rules: { ...back } }))), "", `${name} ${n}, by its own rules`);
    for (const who of [...song.book.parents.of.map((x) => `From ${x}.`), "Its own:"]) assert.ok(rules.includes(who), `${name} ${n}: ${who}`);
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

test("a song without what its genre lives by has no child, and it is said why", async () => {
  const exported = await genre("witch-house"), numbers = Array.from({ length: 30 }, (_, i) => i + 1), of = (is) => numbers.find((n) => (write(exported, `witch-house/${n}`).kind === "hex") === is);
  for (const pair of [[of(true), of(false)], [of(false), of(true)]]) assert.throws(() => write(exported, `witch-house/${pair.join("x")}`), /hex has no tape/);
});
