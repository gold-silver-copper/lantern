// Lines that rewrite themselves: every one is a line, each step can be followed, and it gets somewhere.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, notes } from "../../music/phrase.js";
import { BEATEN, MOVES, RULES, grown, joined, made, matched, rewritten, size, spelled, undone, unlike } from "../../music/grow.js";
import { random } from "../../music/random.js";

const tune = notes`5:3/2 6:1/2 8:2 | 7:1 6:1 5:2 | 4:1 5:1/2 6:1/2 9:2 | 8:3 -:1`, way = chords`i | VI | iv | v`;
const beat = hits({ kick: "X-----x-X-------", snare: "----X-------X--o", hat: "x-x-x-x-x-x-x-x-" }).loop(16);
const lives = (start, env, many, more = {}) => Array.from({ length: 60 }, (_, i) => grown(random(`life/${i}`), start, { env, way, many, ...more }));

test("whatever is written is a line as long as the first", () => {
  const rand = random("trees");
  for (let i = 0; i < 400; i++) {
    let term = "tune";
    for (let k = 0; k < 6; k++) term = rewritten(rand, term, rand.pick(RULES)) ?? term;
    const line = made(term, { env: { tune }, way });
    assert.ok(line.len.is(tune.len), spelled(term));
    for (const e of line.events) assert.ok(e.at >= 0 && e.at < line.len && e.dur > 0 && (e.degree === undefined || Number.isInteger(e.degree)), spelled(term));
  }
  assert.throws(() => made(["fly", "tune"], { env: { tune } }), /no move called "fly"/);
  assert.throws(() => made("song", { env: { tune } }), /no material called "song"/);
});

test("a rule is matched as it is written, and can be joined and undone", () => {
  assert.deepEqual(matched(["then", "?x", "?x"], ["then", "a", "a"]), { "?x": "a" });
  assert.equal(matched(["then", "?x", "?x"], ["then", "a", "b"]), null);
  const swaps = RULES.find((r) => r.name === "is stood on its head"), turns = RULES[0], rand = random("x");
  assert.deepEqual(rewritten(rand, ["then", "a", "b"], swaps), ["then", "b", "a"]);
  assert.deepEqual(rewritten(rand, "a", joined(turns, swaps)), ["then", ["turn", "a"], "a"]);
  assert.deepEqual(rewritten(rand, ["then", "b", "a"], undone(swaps)), ["then", "a", "b"]);
  assert.equal(undone(turns), null);
});

test("each step can be followed, and it gets far", () => {
  for (const [start, env, more] of [["tune", { tune }, {}], ["beat", { beat }, { good: () => 0, rules: BEATEN }]]) {
    const all = lives(start, env, 7, more);
    for (const life of all) {
      assert.equal(life.length, 7);
      life.slice(1).forEach((x, i) => { assert.ok(unlike(x.line, life[i].line) <= 0.45 + 1e-9, spelled(x.term)); assert.ok(size(x.term) <= 18); });
    }
    const mean = (f) => all.reduce((s, x) => s + f(x), 0) / all.length;
    assert.ok(mean((l) => l.at(-1).far) > 0.5, `${start}: ${mean((l) => l.at(-1).far)}`);
    assert.ok(mean((l) => l.at(-1).far) > mean((l) => l[2].far) + 0.1, start);
    assert.ok(mean((l) => l.slice(1).filter((x) => !x.by).length) < 0.6, `${start} stands still`);
    // No two songs go the same way.
    assert.ok(new Set(all.map((l) => spelled(l.at(-1).term))).size > 55, start);
    assert.ok(new Set(all.flatMap((l) => l.map((x) => x.by))).size > RULES.length, "rules are made of rules");
  }
});

test("what one life has learnt another can begin with", () => {
  const learnt = [], habits = new Map();
  grown(random("one"), "tune", { env: { tune }, way, many: 9, learnt, habits });
  assert.ok(learnt.length > 0 && learnt.every((r) => (r.both || r.from) && !RULES.includes(r)));
  const names = new Set(learnt.map((r) => r.name)), after = Array.from({ length: 40 }, (_, i) => grown(random(`two/${i}`), "tune", { env: { tune }, way, many: 7, learnt: [...learnt], habits }));
  assert.ok(after.some((life) => life.some((x) => names.has(x.by))), "it is used");
});

test("a bad idea is not taken for being the best there was", () => {
  // Whoever changes anything does worse: so nobody does, and it is tried again each time.
  const good = (line) => (line === tune ? 0 : -3), stays = grown(random("no"), "tune", { env: { tune }, way, many: 6, good, falls: 1 });
  assert.ok(stays.every((x) => x.term === "tune"));
  assert.ok(grown(random("no"), "tune", { env: { tune }, way, many: 6, good }).some((x) => x.by));
});

test("the same seed is the same life, and every move is used", () => {
  const two = [0, 1].map(() => grown(random("twin"), "tune", { env: { tune }, way, many: 8 }).map((x) => x.term));
  assert.deepEqual(...two);
  const used = new Set(lives("tune", { tune }, 9).flatMap((l) => JSON.stringify(l.map((x) => x.term)).match(/"\w+"/g).map((x) => x.slice(1, -1))));
  for (const name of ["then", "up", "turn", "late", "thin", "swap", "dress", "answers"]) assert.ok(used.has(name), name);
  assert.ok(Object.values(MOVES).every((m) => m.terms >= 1));
});
