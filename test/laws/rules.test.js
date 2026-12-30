// A song's rules are what it was written by: given back they give that song, taken away they are not used, changed they are heard.
import { test } from "node:test";
import assert from "node:assert/strict";
import { RULES } from "../../music/grow.js";
import { readRule, ruled, spelledRule } from "../../music/rules.js";
import { perform, write } from "../../music/song.js";
import { SONGS } from "../../songs/index.js";
import { differ } from "../written.js";

const SHOWN = ["breakcore", "dungeon-synth", "living", "witch-house", "thall", "trap", "dubstep", "baroque", "black-metal"];
const file = async (text) => ({ ...(await import(`data:text/javascript,${encodeURIComponent(text)}`)).default });
const song = async (genre, n, how) => { const made = write((await import(`../../songs/${genre}.js`)).default, `${genre}/${n}`, how), score = perform(made); return { made, score, rules: ruled(made) }; };
const within = (rule) => [rule, ...(rule.both ?? []).flatMap(within)];
/** The rules of a voice that a song has used, by name. */
const used = ({ book }, voice) => new Set(book.lives.flatMap(({ rule }) => within(rule)).filter((r) => r.voice === voice).map((r) => r.name));

test("a rule is the same when its text is read", () => {
  const same = ({ from, to, both }) => JSON.stringify(both ? both.map(({ from, to }) => [from, to]) : [from, to]);
  for (const r of [...RULES, { name: "a", from: ["?move", "?x"], to: "?x" }, { name: "c", both: [RULES[0], RULES[11]] }]) {
    const again = readRule(r.name, spelledRule(r));
    assert.equal(same(again), same(r), spelledRule(r));
    assert.equal(spelledRule(again), spelledRule(r));
  }
  assert.deepEqual(readRule("x", 'x -> rolls(x, "6/"|"^", 1/2) ×0.35'), { name: "x", from: "?x", to: ["rolls", "?x", ["one of", "6/", "^"], 0.5], weight: 0.35 });
});

test("what cannot be read is told, with the rule's name", () => {
  for (const [text, says] of [["x → up(x", /"r": there should be a \) at its end/], ["x → up(y)", /nobody says what y is/], ["x up(x)", /there should be a → before "up"/], ["x → up(x) x", /nothing may stand after/], ["x → $", /cannot be read from/], [7, /a rule is a text/]]) assert.throws(() => readRule("r", text), says);
});

test("with its own rules given back a song is the same song", async () => {
  for (const genre of SHOWN) for (let n = 1; n <= 4; n++) {
    const own = await song(genre, n), rules = await file(own.rules);
    assert.ok(Object.keys(rules).length, `${genre} shows no rules`);
    const again = await song(genre, n, { rules });
    assert.equal(differ(own.score, again.score), "", `${genre} ${n}`);
    // In whatever order they stand.
    const turned = Object.fromEntries(Object.entries(rules).reverse().map(([who, all]) => [who, Object.fromEntries(Object.entries(all).reverse())]));
    assert.equal(differ(own.score, (await song(genre, n, { rules: turned })).score), "", `${genre} ${n}, the rules the other way round`);
  }
});

test("a rule that is taken away is never used, and one that is changed is heard", async () => {
  for (const genre of SHOWN) {
    let heard = 0;
    for (let n = 1; n <= 3; n++) {
      const own = await song(genre, n), rules = await file(own.rules);
      for (const voice of Object.keys(rules)) {
        const [name] = [...used(own.made, voice)].filter((x) => x in rules[voice]);
        if (!name) continue;
        const { [name]: gone, ...left } = rules[voice], without = await song(genre, n, { rules: { ...rules, [voice]: left } });
        // (A song that was only remembered would have used none, and proved nothing.)
        assert.ok(without.made.book.lives.length, `${genre} ${n} was not written anew`);
        assert.ok(!used(without.made, voice).has(name), `${genre} ${n}: ${voice} still "${name}"`);
        const other = Object.entries(left).find(([, text]) => text.startsWith("x → "));
        if (other && differ(own.score, (await song(genre, n, { rules: { ...rules, [voice]: { ...rules[voice], [name]: other[1] } } })).score)) heard++;
        break;
      }
    }
    assert.ok(heard >= 2, `${genre}: of three songs ${heard} are others when a rule they went by is another`);
  }
});

test("what a song made of its rules by itself is told too", async () => {
  for (const genre of SHOWN) for (let n = 1; n <= 3; n++) {
    const { made: { book }, rules } = await song(genre, n);
    for (const { rule } of book.lives) if (book.rules.has(rule.voice)) assert.ok(rules.includes(rule.name) || rules.includes(JSON.stringify(rule.name).slice(1, -1)), `${genre} ${n}: "${rule.name}" was used and is not told`);
  }
});

test("a voice without any rule stays as it is, and nothing breaks", async () => {
  for (const genre of SHOWN) {
    const own = await song(genre, 2), rules = await file(own.rules);
    const still = await song(genre, 2, { rules: Object.fromEntries(Object.keys(rules).map((voice) => [voice, {}])) });
    assert.ok(still.score.events.length > 100, genre);
  }
});

test("where a genre does not say its rules there are none to show", async () => {
  for (const { file: genre } of SONGS) if (!SHOWN.includes(genre)) assert.equal((await song(genre, 1)).rules, "", genre);
});
