// Whoever drums plays like somebody, and the band stays together all the same.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hits, notes, tape } from "../../music/phrase.js";
import { BEATS, grooved } from "../../music/groove.js";
import { temper } from "../../music/play.js";
import { random } from "../../music/random.js";
import { drums } from "../../players/index.js";

const { can } = drums("studio"), WORDS = [undefined, ...Object.keys(BEATS)], BEAT = 0.5;
const ROCK = hits({ kick: "X-----x-X-x-----", snare: "----X--o-o--X--o", hat: "x-x-x-x-x-x-x-x-" }), FILL = hits({ snare: "xxxx----", tom: "----xx--", floor: "------xx" });
const BLAST = hits({ kick: "x-x-x-x-x-x-x-x-", snare: "-x-x-x-x-x-x-x-x", ride: "x-x-x-x-x-x-x-x-" }), THALL = hits({ kick: "xx-xx-x--xx-x-xx", snare: "--------X-------", china: "x---x---x---x---" });
/** A line as drummer number `n` plays it. */
const by = (n, line, word, more = {}) => grooved(word ? line.means(word) : line, { can, beat: BEAT, who: temper(random(`who/${n}`)), rand: random(`hand/${n}`), heat: 0.9, ...more }).events;
const DRUMMERS = Array.from({ length: 40 }, (_, n) => n), mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;

test("the band stays together: nobody is far from his place, in quick strokes nearer still, feet not at all, and a section is begun as one", () => {
  for (const [line, beat] of [[ROCK, 0.5], [FILL, 0.4], [BLAST, 60 / 210], [THALL, 0.55], [ROCK, 1.5]]) for (const word of WORDS) for (const n of DRUMMERS) {
    const all = by(n, line.loop(32), word, { beat });
    assert.deepEqual(all.filter((e) => e.hit === "kick"), (word ? line.means(word) : line).loop(32).events.filter((e) => e.hit === "kick"));
    for (const e of all.filter((e) => e.hit !== "kick")) {
      const most = line === BLAST ? beat / 20 : 0.025;
      assert.ok(Math.abs(e.late) <= most + 1e-9, `${word}: a ${e.hit} at ${e.at} is ${e.late} s from its place`);
      assert.equal(e.ends, e.late);
      if (e.at.n === 0) assert.equal(e.late, 0);
    }
    for (const hit of ["snare", "hat"]) {
      const own = all.filter((e) => e.hit === hit).map((e) => beat * e.at + e.late);
      own.forEach((t, i) => assert.ok(i === 0 || t > own[i - 1], `a ${hit} overtakes the one before`));
    }
  }
});

test("the same drummer plays the same song the same; another does not, and nobody plays two bars alike", () => {
  const said = (events) => JSON.stringify(events.map(({ late, vel, how }) => [late, vel, how]));
  assert.equal(said(by(1, ROCK.loop(16))), said(by(1, ROCK.loop(16))));
  assert.notEqual(said(by(1, ROCK)), said(by(2, ROCK)));
  const long = by(3, ROCK.loop(64)), bars = new Set(Array.from({ length: 16 }, (_, b) => said(long.filter((e) => e.at >= 4 * b && e.at < 4 * b + 4))));
  assert.equal(bars.size, 16);
});

test("the strokes are those that were written, and what no hand strikes is left as it is", () => {
  const line = ROCK.loop(16), mine = ROCK.how({ open: [-1] });
  assert.deepEqual(by(1, line).map((e) => [Number(e.at), Number(e.dur), e.hit]), line.events.map((e) => [Number(e.at), Number(e.dur), e.hit]));
  for (const e of by(1, line)) assert.ok(e.vel >= 0.05 && e.vel <= 1 && Object.entries(e.how ?? {}).every(([name, { points }]) => name in can && points.every((p) => p >= -1 && p <= 1)));
  assert.ok(by(1, mine).every((e) => e.how.open.points[0] === -1));
  assert.ok(by(1, line, undefined, { still: true }).every((e) => e.late === undefined));
  const alone = (it, more = {}) => assert.equal(grooved(it, { can, who: temper(random("x")), rand: random("y"), ...more }), it);
  for (const kit of ["machine", "gabber"]) alone(line, { can: drums(kit).can });
  alone(line, { flat: true });
  for (const it of [tape(ROCK, "break"), notes`1:4`, ROCK.reverse()]) alone(it);
  // (Two who have no hats are people all the same, and asked for none.)
  for (const kit of ["march", "hand"]) { const all = by(1, line, undefined, { can: drums(kit).can }); assert.ok(all.some((e) => e.late) && all.every((e) => !Object.keys(e.how ?? {}).length)); }
});

test("a beat says what it means: what drives is ahead, what drags is behind, what locks strays least", () => {
  const late = (word, hit) => mean(DRUMMERS.flatMap((n) => by(n, ROCK.loop(32), word).filter((e) => e.hit === hit && e.vel > 0.5 && e.at.n).map((e) => e.late)));
  const strays = (word) => mean(DRUMMERS.flatMap((n) => by(n, ROCK.loop(32), word).filter((e) => e.hit !== "kick").map((e) => Math.abs(e.late))));
  assert.ok(late("drives", "snare") < 0 && late("drives", "hat") < -0.004);
  assert.ok(late("drags", "snare") > 0.01 && late("drags", "hat") > 0.002);
  for (const word of WORDS) if (word !== "locks") assert.ok(strays("locks") < 0.6 * strays(word), `${word}`);
});

test("hands have weight: hats lean, ghosts are lighter, and a fill grows", () => {
  const all = DRUMMERS.flatMap((n) => by(n, ROCK.loop(16))), louder = (line, test) => mean(DRUMMERS.flatMap((n) => by(n, line).filter(test).map((e) => e.vel / (line.events.find((o) => o.at.is(e.at) && o.hit === e.hit).vel))));
  const hat = (test) => mean(all.filter((e) => e.hit === "hat" && test(e)).map((e) => e.vel));
  const on = (e) => e.at % 1 === 0, off = (e) => e.at % 1 !== 0;
  assert.ok(hat(on) > 1.08 * hat(off));
  assert.ok(mean(all.filter((e) => e.hit === "snare" && e.vel < 0.5).map((e) => e.vel)) < 0.85 * 0.34);
  assert.ok(louder(FILL, (e) => e.at >= 3 / 2) > 1.2 * louder(FILL, (e) => e.at < 1 / 2));
});

test("the foot lets go of the hats as it gets loud, but never under quick strokes", () => {
  const open = (line, heat, beat) => mean(DRUMMERS.flatMap((n) => by(n, line, undefined, { heat, beat }).filter((e) => e.hit === "hat").map((e) => e.how.open.points[0])));
  assert.ok(open(ROCK, 1, 0.5) > 0.3 && open(ROCK, 0.4, 0.5) < -0.3);
  assert.ok(open(hits({ hat: "xxxx" }), 1, 0.4) < 0);
});
