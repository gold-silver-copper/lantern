// A song's rules are what it was written by: given back they give that song, taken away they are not used, changed they are heard.
import { test } from "node:test";
import assert from "node:assert/strict";
import { RULES, grown, rulebook } from "../../music/grow.js";
import { chords, notes } from "../../music/phrase.js";
import { ownRules, readRule, ruled, spelledRule } from "../../music/rules.js";
import { perform, song as made, write } from "../../music/song.js";
import { cello } from "../../players/index.js";
import { differ } from "../written.js";

const file = async (text) => ({ ...(await import(`data:text/javascript,${encodeURIComponent(text)}`)).default });
const TUNE = notes`5:3/2 6:1/2 8:2 | 7:1 6:1 5:2 | 4:1 5:1/2 6:1/2 9:2 | 8:3 -:1`, WAY = chords`i | VI | iv | v`;
/** A genre as small as one can be that goes by rules: one tune, and what becomes of it. */
const small = (rand) => {
  const rules = ownRules(rand, "tune", () => rulebook(rand.fork("rules"), RULES)), life = grown(rand.fork("life"), "tune", { env: { tune: TUNE }, way: WAY, rules, many: 7 });
  return made({ title: "a small one", players: { x: cello() } }, function* () { for (const { line } of life) yield { bars: 4, over: WAY, x: line }; });
};
const song = (n, how) => { const one = write(small, `small/${n}`, how), score = perform(one); return { made: one, score, rules: ruled(one) }; };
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
  for (let n = 1; n <= 8; n++) {
    const own = song(n), rules = await file(own.rules);
    assert.ok(Object.keys(rules).length, "it shows no rules");
    assert.equal(differ(own.score, song(n, { rules }).score), "", `${n}`);
    // In whatever order they stand.
    const turned = Object.fromEntries(Object.entries(rules).map(([who, all]) => [who, Object.fromEntries(Object.entries(all).reverse())]));
    assert.equal(differ(own.score, song(n, { rules: turned }).score), "", `${n}, the rules the other way round`);
  }
});

test("a rule that is taken away is never used, and one that is changed is heard", async () => {
  let heard = 0;
  for (let n = 1; n <= 12; n++) {
    const own = song(n), { tune } = await file(own.rules), [name] = [...used(own.made, "tune")].filter((x) => x in tune), { [name]: gone, ...left } = tune, without = song(n, { rules: { tune: left } });
    assert.ok(without.made.book.lives.length, `${n} was not written anew`);
    assert.ok(!used(without.made, "tune").has(name), `${n}: still "${name}"`);
    const [, other] = Object.entries(left).find(([, text]) => text.startsWith("x → "));
    if (differ(own.score, song(n, { rules: { tune: { ...tune, [name]: other } } }).score)) heard++;
  }
  assert.ok(heard >= 8, `of twelve songs ${heard} are others when a rule they went by is another`);
});

test("what a song made of its rules by itself is told too", () => {
  for (let n = 1; n <= 12; n++) {
    const { made: { book }, rules } = song(n);
    for (const { rule } of book.lives) if (book.rules.has(rule.voice)) assert.ok(rules.includes(rule.name) || rules.includes(JSON.stringify(rule.name).slice(1, -1)), `${n}: "${rule.name}" was used and is not told`);
  }
});

test("a voice without any rule stays as it is, and nothing breaks", () => {
  const still = song(2, { rules: { tune: {} } }), bare = song(2).score.events;
  assert.ok(still.score.events.length > 20 && still.made.book.lives.length === 0 && bare.length > 20);
});
