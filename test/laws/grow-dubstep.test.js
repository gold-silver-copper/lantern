// A growl that learns to talk: each sentence comes from the one before, the last is far from the first, and the critic hears nonsense.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hits, join, notes, rest } from "../../music/phrase.js";
import { spelled } from "../../music/grow.js";
import { perform, readKey, write } from "../../music/song.js";
import { random } from "../../music/random.js";
import { SENTENCE, SPEECH, TALK, TREAD, folded, misheard, nods, telling, tread, turnedAbout, word } from "../../music/dubstep.js";
import dubstep, { material } from "../../songs/dubstep.js";

const MANY = Array.from({ length: 100 }, (_, i) => i + 1), LIVES = MANY.map((n) => material(random(`dubstep/${n}`)));
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
/** Steps of a life within each half; the turn between them is no step, nor is the way home. */
const within = (all, turn) => all.filter((_, k) => k && k !== turn && k < all.length - 1);
/** One line at a time: nobody begins before the last has done. */
const single = (x) => x.events.every((e, i, all) => !i || e.at >= all[i - 1].at.plus(all[i - 1].dur));

test("a word is two beats, begins at once, and is read as it is written", () => {
  for (const n of MANY) for (const says of [{}, { teeth: 0.8, air: 0.3 }, { threes: 1, flat: true }]) {
    const w = notes(word(random(n), says));
    assert.ok(w.len.is(2) && w.events[0].at.is(0) && w.events[0].degree === 1, word(random(n), says));
  }
  assert.ok(new Set(MANY.map((n) => word(random(n), {}))).size > 80);
});

test("whatever is done to a sentence it is one: as long, and one mouth at a time", () => {
  for (const { talk, low } of LIVES) for (const [k, { line, term }] of talk.entries()) {
    assert.ok(line.len.is(SENTENCE) && low[k].len.is(SENTENCE) && single(line) && single(low[k]), spelled(term));
    for (const e of line.events) assert.ok(e.dur > 0 && Number.isInteger(e.degree) && [0, 1, 2].includes(e.m) && !(e.wob > 12), spelled(term));
  }
});

test("each step can be followed, and the end is far from the beginning", () => {
  for (const { talk, feet, turn } of LIVES) {
    for (const x of within(talk, turn)) assert.ok(x.step <= 0.5 + 1e-9, spelled(x.term));
    for (const x of within(feet, turn)) assert.ok(x.step <= 0.45 + 1e-9, spelled(x.term));
  }
  const far = LIVES.map(({ talk, home }) => misheard(talk[0].line, talk[home - 1].line));
  assert.ok(mean(far) > 0.5, `on the mean ${mean(far)} from home`);
  assert.ok(mean(LIVES.map(({ talk, turn }) => within(talk, turn).filter((x) => !x.by).length)) < 0.6, "it stands still");
});

test("a hundred songs end in a hundred places, by rules that were not there", () => {
  assert.ok(new Set(LIVES.map(({ text, talk }) => `${text} ${spelled(talk.at(-1).term)}`)).size === MANY.length);
  assert.ok(new Set(LIVES.map(({ talk }) => spelled(talk.at(-1).term))).size > 90);
  assert.ok(new Set(LIVES.flatMap(({ born }) => born)).size > 60, `${new Set(LIVES.flatMap(({ born }) => born)).size} rules born`);
  assert.ok(mean(LIVES.map(({ born }) => born.length)) > 1, `${mean(LIVES.map(({ born }) => born.length))} a song`);
  const idle = TALK.map((r) => r.name).filter((name) => !LIVES.some(({ talk }) => talk.some((x) => x.by?.includes(name))));
  assert.ok(idle.length <= 2, `nobody ever ${idle.join(", ")}`);
});

test("the second drop is the first one's program, every question an answer", () => {
  assert.deepEqual(turnedAbout(["ends", "say", ["mouth", ["ask", "say", 5]], 8]), ["ends", "unsaid", ["mouth", ["tell", "unsaid", -5]], 8]);
  for (const { talk, turn } of LIVES) assert.deepEqual(talk[turn].term, turnedAbout(talk[turn - 1].term));
});

test("at the end it is known again: the word it began with, in the sentence it has learnt to make", () => {
  const beats = (w) => w.events.map((e) => Math.round(12 * e.at)).sort((x, y) => x - y).join(), known = ({ line }, word) => mean(line.bars(2).map((w) => Number(beats(w) === beats(word))));
  const share = (k) => mean(LIVES.map((x) => known(x.talk[k(x)], x.talk[0].line.take(2))));
  const [turned, last] = [share((x) => x.turn), share((x) => x.home)];
  assert.ok(last > 0.35 && last > turned + 0.25, `${last} of its words, and ${turned} after the turn`);
  for (const { talk, home } of LIVES) assert.ok(!/"(unsaid|thin)"/.test(JSON.stringify(talk[home].term)), spelled(talk[home].term));
});

test("what the mouth got used to the feet take up", () => {
  const share = LIVES.map(({ talk, feet }) => { const said = new Set(talk.map((x) => x.by)), did = feet.map((x) => x.by).filter(Boolean), could = TREAD.filter((r) => said.has(r.name)).length / TREAD.length; return [did.filter((by) => said.has(by)).length / (did.length || 1), could]; });
  assert.ok(mean(share.map(([did]) => did)) > 1.3 * mean(share.map(([, could]) => could)), `${mean(share.map(([did]) => did))} against ${mean(share.map(([, could]) => could))} by chance`);
});

test("who learns to talk has more to say at the end than at the beginning, and his feet still stand", () => {
  const ways = ({ line }) => new Set(line.events.map((e) => `${e.tone}${e.wob}${e.dur}${Math.sign(e.bend ?? 0)}${e.m}`)).size;
  const [first, last] = [(x) => x[0], (x) => x.at(-1)].map((which) => [ways, ({ line }) => line.events.length].map((f) => mean(LIVES.map(({ talk }) => f(which(talk))))));
  // (No more than a little: it is one word still, and who says it in too many ways has lost it.)
  assert.ok(last[0] > 1.1 * first[0], `${first[0]} ways at first, ${last[0]} at last`);
  assert.ok(last[1] >= 0.9 * first[1], `${first[1]} notes at first, ${last[1]} at last`);
  for (const [i, { feet }] of LIVES.entries()) for (const { line, term } of feet) for (const b of line.bars()) assert.ok(b.events.some((e) => e.hit === "snare"), `song ${i + 1}: ${spelled(term)}`);
});

test("the critics throw out what is planted", () => {
  const babble = (rand) => join(Array.from({ length: 16 }, () => { const n = rand.pick(1, 2, 4); return notes(Array.from({ length: n }, () => `${rand.int(-5, 12)}:1/${n}`).join(" ")).with({ m: rand.int(0, 2) }); }));
  const chatter = notes("1:1/4@bite").loop(16).with({ m: 0 }), mumble = notes("1:4*2").loop(16).with({ m: 0 }), silence = join(notes("1:1").with({ m: 1 }), rest(15));
  for (const [i, { talk, feet }] of LIVES.entries()) {
    const worst = Math.min(...talk.map((x) => telling(x.line)));
    for (const [name, bad] of Object.entries({ chatter, mumble, silence, babble: babble(random(i)) })) assert.ok(telling(bad) < worst, `song ${i + 1}: ${name} ${telling(bad)}, its own worst ${worst}`);
    const lost = Math.min(...feet.map((x) => nods(x.line)));
    for (const bad of [hits({ hat: "x-x-x-x-x-x-x-x-" }).loop(16), hits({ kick: "-x-x--x---x--x--", snare: "-----X-----X----" }).loop(16)]) assert.ok(nods(bad) < lost, `song ${i + 1}: ${lost}`);
  }
});

test("folded, two sentences take turns and nothing is left over", () => {
  const rand = random("fold"), [a, b] = [1, 2].map((d) => notes(`${d}:1`).loop(16).with({ m: d - 1 })), it = folded(a, b, notes("5:2").with({ m: 2 }));
  assert.ok(it.len.is(32) && single(it));
  assert.deepEqual([0, 8, 16, 20, 24, 26, 28, 29, 30].map((t) => it.events.find((e) => e.at.is(t)).degree), [1, 2, 1, 2, 1, 2, 1, 2, 5]);
  assert.ok(tread(rand, {}).len.is(SENTENCE));
  assert.ok(SPEECH.threes.make({}, a).len.is(16));
});

test("the seed and what became of it are heard together near the end, and nobody leaves his range", () => {
  for (const n of MANY) {
    const s = perform(write(dubstep, `dubstep/${n}`)), x = s.sections.find((x) => x.name === "all of it"), at = (x.f - s.sections[0].f) / s.sounding;
    assert.ok(at > 0.6 && at < 0.95, `song ${n}: ${at}`);
    for (const who of ["tune", "line"]) assert.ok(s.events.some((e) => s.players[e.p] === who && e.f >= x.f && e.f < x.f + x.n), `song ${n}: ${who}`);
    for (const e of s.events) if (e.midi !== undefined) assert.ok(e.midi >= 16 && e.midi <= 108, `song ${n}, ${s.players[e.p]}: ${e.midi}`);
    const song = write(dubstep, `dubstep/${n}`), { tonic } = readKey(song.key);
    for (const e of s.events) {
      const who = s.players[e.p], lowest = song.players[who].duck === 0.55 ? 24 + tonic : who === "low" ? 28 : 0;
      assert.ok(e.midi === undefined || e.midi + Math.min(0, e.bend ?? 0) >= lowest, `song ${n}, ${who}: ${e.midi} bent by ${e.bend}, not under ${lowest}`);
    }
    assert.ok(s.sounding > 80 * s.rate && s.sounding < 240 * s.rate, `song ${n}: ${s.sounding / s.rate} s`);
  }
});
