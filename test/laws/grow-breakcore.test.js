// Breakcore that rewrites itself: a break out of a grammar, a knife with habits, and lives that can be followed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hits, notes, phrase, tape } from "../../music/phrase.js";
import { made, rewritten, spelled, unlike } from "../../music/grow.js";
import { random } from "../../music/random.js";
import { perform, write } from "../../music/song.js";
import { q } from "../../music/time.js";
import { DRUMMER, KITS, MADMAN, breakbeat, cutWell, danced, deck, differ, footed, funky, handsOf, hummed, knifeMoves, timed, whole } from "../../music/breakcore.js";
import { KITS as DRUMS } from "../../players/drums-kits.js";
import breakcore, { GUESTS, decided, lives } from "../../songs/breakcore.js";

const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
/** The lives of a song as it has them. */
const lived = (n) => { const rand = random(`breakcore/${n}`), about = decided(rand); return { about, ...lives(rand.fork("lives"), about) }; };
const SONGS = Array.from({ length: 100 }, (_, i) => lived(i + 1));
const pieces = (...hit) => phrase(hit.map((h, i) => ({ at: q(i / 2), dur: q(1 / 2), hit: h, vel: 1 })), hit.length / 2).loop(16);

test("a grammar writes breaks nobody has cut, that a kit can play", () => {
  const seen = new Set();
  for (const kit of Object.keys(KITS)) for (let n = 0; n < 60; n++) {
    const b = breakbeat(random(`${kit}${n}`), kit);
    assert.ok(b.len.is(8));
    for (const e of b.events) assert.ok(e.hit in DRUMS[kit].hits, `${kit} has no ${e.hit}`);
    assert.ok(b.events.some((e) => e.at.is(0) && /kick|bass/.test(e.hit)), "the foot begins it");
    assert.ok(handsOf(b).length > 0, "the knife finds a hand");
    seen.add(b.events.filter((e) => /kick|bass|snare/.test(e.hit)).map((e) => `${e.at}${e.hit}`).join());
  }
  assert.ok(seen.size > 230, `${seen.size} breaks of 240`);
});

test("the critic of breaks throws out what is planted", () => {
  const good = { kick: [0, 3, 10, 16, 19, 26, 30], snare: [4, 12, 20, 28], ghost: [7, 9, 23, 25, 31] };
  const bad = {
    "a march on the spot": { ...good, kick: [0, 4, 8, 12, 16, 20, 24, 28] }, "nobody's foot on the one": { ...good, kick: [3, 10, 19, 26, 30] },
    "a hole of a bar": { kick: [0, 3], snare: [4, 12], ghost: [7] }, "the same bar twice": { kick: [0, 3, 10, 16, 19, 26], snare: [4, 12, 20, 28], ghost: [7, 9, 23, 25] },
    "feet that run": { ...good, kick: [0, 1, 2, 3, 16, 17, 18, 19] },
  };
  for (const [name, x] of Object.entries(bad)) assert.ok(funky(x) < funky(good) - 1, `${name}: ${funky(x)} and ${funky(good)}`);
});

test("the critic of cuts throws out a machine gun, a hole, one word on and on, and a break without its hands", () => {
  const well = cutWell({ meter: 4, snares: ["c", "g"] }), good = (x) => well(x, 0.3), plain = whole(4);
  const cut = pieces(..."abcdefgh".split(""), "a", "b", "c4", "d", "e", "f", "g<", "h", ..."abcdefgh".split(""), "a", "a", "c", "c", "a", "a", "g6", "h");
  assert.ok(good(cut) > good(plain), "to be cut is better than not");
  const bad = { gun: pieces("c8", "c8", "g8", "g8"), hole: phrase(plain.events.filter((e) => e.at % 4 < 1), 16), "on and on": pieces("a", "b"), "no hands": pieces("a", "b", "e", "f", "i", "j", "m", "n") };
  for (const [name, x] of Object.entries(bad)) assert.ok(good(x) < good(plain) - 0.5, `${name}: ${good(x)} and ${good(plain)}`);
});

test("the critic of tunes throws out nagging and shrieking, and that of basses one that is never there", () => {
  const seed = notes`5:3/2 6:1/2 8:2 | 7:1 6:1 5:2 | 5:3/2 6:1/2 9:2 | 8:3 -:1`, good = hummed(seed, 4), way = {};
  assert.ok(good(notes`5:1/2 5:1/2 5:1/2 5:1/2 5:1/2 5:1/2 5:1 | 5:1 5:1 5:2 | 5:1 5:1 5:2 | 5:4`, way) < good(seed, way) - 1);
  assert.ok(good(notes`1:1 14:1 -3:1 12:1 | 1:1 15:1 -2:1 13:1 | 1:1 14:1 -3:1 12:1 | 1:4`, way) < good(seed, way) - 1);
  const once = notes`5:3/2 6:1/2 8:2 | 7:1 6:1 5:2 | 5:1 5:1 5:1 5:1 | 8:3 -:1`;
  assert.ok(good(once, way) < good(seed, way) - 0.5, "one note four times");
  const under = footed(4), bass = notes`^1:3/2 ^1:1/2 ^5,:2 | ^1:1 ^1:3`;
  assert.ok(under(notes`-:7 ^1:1`) < under(bass) - 1);
});

test("every step can be followed, and it ends far from where it began", () => {
  const means = { knives: [], tunes: [], lows: [] };
  for (const song of SONGS) for (const who of Object.keys(means)) {
    const life = song[who];
    const apart = who === "knives" ? (a, b) => differ(a.heard, b.heard) : (a, b) => unlike(a.line, b.line);
    // (Once, where the tape is another, a step may be a little greater.)
    life.slice(1).forEach((x, i) => assert.ok(apart(x, life[i]) <= (who === "knives" && i === song.early ? 0.8 : 0.45), `${who} ${i + 1}, ${apart(x, life[i])}: ${spelled(x.term)}`));
    means[who].push({ far: apart(life.at(-1), life[0]), half: apart(life[song.early] ?? life[1], life[0]), steps: mean(life.slice(1).map((x, i) => apart(x, life[i]))), still: life.slice(1).filter((x) => !x.by).length });
  }
  for (const [who, all] of Object.entries(means)) assert.ok(mean(all.map((x) => x.still)) < 0.6, `${who} stand still`);
  assert.ok(mean(means.knives.map((x) => x.far)) > 2 * mean(means.knives.map((x) => x.steps)), "it ends much further off than a step goes");
  assert.ok(mean(means.knives.map((x) => x.far)) > 0.65, `the knife gets ${mean(means.knives.map((x) => x.far))} far`);
  assert.ok(mean(means.knives.map((x) => x.far)) > mean(means.knives.map((x) => x.half)) + 0.12, "the second half goes further than the first");
  assert.ok(mean(means.tunes.map((x) => x.far)) > 0.45, `the tune gets ${mean(means.tunes.map((x) => x.far))} far`);
});

test("no rule is all there is", () => {
  for (const who of ["knives", "tunes"]) {
    const by = SONGS.flatMap((s) => s[who].slice(1).map((x) => x.by)).filter(Boolean), most = Math.max(...[...new Set(by)].map((b) => by.filter((x) => x === b).length));
    assert.ok(most / by.length < 0.2, `${who}: one rule is ${(100 * most / by.length).toFixed(0)} in a hundred`);
  }
});

test("a hundred songs end in a hundred places, by rules that were not there when they began", () => {
  assert.equal(new Set(SONGS.map((s) => JSON.stringify(s.knives.at(-1).line.events.map((e) => [e.at, e.hit])) + s.beats[0].beat.events.map((e) => `${e.at}${e.hit}`))).size, 100);
  assert.ok(new Set(SONGS.map((s) => spelled(s.knives.at(-1).term))).size > 95);
  assert.ok(mean(SONGS.map((s) => s.learnt.length)) > 3);
  const before = new Set(SONGS.flatMap((s) => s.knives.slice(1, s.early + 1).map((x) => x.by))), after = SONGS.filter((s) => s.knives.slice(s.early + 1).some((x) => x.by && !before.has(x.by)));
  assert.ok(after.length > 70, `in ${after.length} songs the knife does what none did before the turning point`);
});

test("a tape that was cut is cut again, and heard as what it is", () => {
  const loop = tape(hits({ kick: "x-------x-------", snare: "----x-------x---" }).loop(8), "break", { bpm: 140 }), one = deck([loop, loop], 4), turned = pieces("a", "a", "c4", "d", "c", "f", "g4", "h");
  const two = deck([one.sound(turned).take(8), loop], 4);
  // Nothing done to the second tape: it is the first as it was cut.
  assert.ok(differ(two.hear(whole(4)), one.hear(turned)) < 0.01);
  assert.ok(differ(two.hear(turned), one.hear(whole(4))) > differ(one.hear(turned), one.hear(whole(4))), "what is done twice is done more");
  assert.equal(one.hear(turned).size > one.hear(whole(4)).size, true, "a roll is heard as many strokes");
});

/** Whether no piece begins before the one before it is over. */
const apart = (line) => line.events.every((e, i, all) => !all[i + 1] || all[i + 1].at >= e.at.plus(e.dur) - 1e-9);
test("what is drawn out on a tape that was cut before is one piece after another, and all of it twice as slow", () => {
  const loop = tape(hits({ kick: "x-------x-------", snare: "----x-------x---" }).loop(8), "break", { bpm: 140 }), one = deck([loop, loop], 4), two = deck([one.sound(pieces("a", "c8", "e", "g6")).take(8), loop], 4);
  for (const mark of ["~", "~<", "4~", "~^"]) {
    const line = two.sound(pieces(`a${mark}`, `c${mark}`, `d${mark}`, `h${mark}`));
    assert.ok(line.len.is(16) && apart(line), mark);
  }
  // One roll of eight in half a beat: drawn out only its first half is heard, over all of it.
  assert.equal(two.sound(pieces("b~", "e", "e", "e")).take(1 / 2).events.length, 4);
});

test("whatever a knife does to whatever it is given, it is still pieces of tape", () => {
  const rand = random("knives"), env = { knife: whole(7), other: timed(notes`-:3 5:1/2 4:4 1:1/2`.loop(28), whole(7).len) }, moves = knifeMoves(7);
  for (let i = 0; i < 300; i++) {
    let term = "knife";
    for (let k = 0; k < 6; k++) term = rewritten(rand, term, rand.pick([...DRUMMER, ...MADMAN]), moves) ?? term;
    const line = made(term, { env, moves });
    for (const e of line.events) assert.match(e.hit, /^[a-pA-P]/, spelled(term));
  }
});

test("he who knew the break by its first bar does not know it at the end", () => {
  const first = (x, M) => new Map([...x.heard].filter(([k]) => k < 4 * M));
  const far = SONGS.map(({ knives, M }) => differ(first(knives.at(-1), M), first(knives[0], M)));
  assert.ok(mean(far) > 0.5, `the first bar is ${mean(far)} from what it was`);
  assert.ok(far.filter((x) => x < 0.1).length < 8, `${far.filter((x) => x < 0.1).length} songs end with the first bar they began with`);
});

test("however far it goes, it can be danced to", () => {
  assert.ok(danced(new Map([[0, new Set(["kick"])]]), 4) < -3, "one foot in four bars is thrown out");
  const last = SONGS.map(({ knives, M }) => danced(knives.at(-1).heard, M)), lame = last.filter((x) => x < -1).length;
  assert.ok(lame < 12, `${lame} of a hundred end without hands, or in holes`);
});

test("a foot finds the floor, whatever is done to the tape", () => {
  for (const song of SONGS) {
    for (const { line, tape: t } of song.knives) {
      assert.ok(t.len.is(line.len));
      for (let b = 0; b < t.len; b++) if (b % song.M < 2) assert.ok(t.events.some((e) => e.at.is(b)), `beat ${b}`);
      assert.ok(apart(t), "one piece at a time");
    }
  }
});

test("nobody leaves his range, and a song is as long as a song", () => {
  for (const { sung } of SONGS) for (const line of sung) for (const e of line.events) assert.ok(e.degree >= -6 && e.degree <= 14, `step ${e.degree}`);
  for (let n = 1; n <= 100; n++) {
    const s = perform(write(breakcore, `breakcore/${n}`)), seconds = s.sounding / 48000;
    assert.ok(seconds >= 80 && seconds <= 240, `song ${n} lasts ${seconds} s`);
    for (const e of s.events) if (e.midi !== undefined) assert.ok(e.midi >= 20 && e.midi <= 106, `song ${n}: ${s.players[e.p]} at ${e.midi}`);
  }
});

/** For each bar of a song whether drums, bass, chords and somebody who has the tune are heard in it. */
function wholeBars(made, score) {
  const guests = GUESTS[score.sections.find((s) => s.name in GUESTS)?.name]?.players ?? {}, who = (names) => new Set(names.map((x) => score.players.indexOf(x)));
  // (Of a guest anybody will do for tune, bass or chords: he is there with his whole band.)
  const parts = [["drums", "left", "club"], ["low", ...Object.keys(guests)], ["other", "bed", ...Object.keys(guests)], ["tune", "other", ...Object.keys(guests)]].map(who);
  return score.at.slice(0, -1).map((from, b) => parts.every((part) => score.events.some((e) => part.has(e.p) && e.f < score.at[b + 1] - 99 && e.f + e.n > from + 99)));
}
/** The first bar from which so many are whole without a hole. */
const settled = (bars, many) => bars.findIndex((_, i) => i + many <= bars.length && bars.slice(i, i + many).every(Boolean));
/** How many bars of a hundred were whole in songs 1 to 100 as they were in 2ec0c75: none has much less. */
const WERE = "82 67 65 70 47 56 69 67 63 83 61 71 70 75 63 65 76 67 62 48 56 67 68 77 59 52 75 66 56 71 68 64 53 57 62 66 88 60 64 58 63 46 63 59 62 68 56 59 79 64 65 73 78 61 62 78 73 71 60 66 65 84 80 65 50 64 86 60 62 73 56 64 55 81 59 67 60 68 62 60 65 61 77 75 75 61 72 68 77 60 82 53 61 61 63 80 60 63 67 71".split(" "), WHOLE = { by: 8, long: 8, less: 0.08 };

test("by the ninth bar all play, eight bars without a hole, and so they do for about as much of a song as they did; and one place is quiet", () => {
  const faults = [];
  for (let n = 1; n <= 100; n++) {
    const made = write(breakcore, `breakcore/${n}`), score = perform(made), bars = wholeBars(made, score), share = bars.filter(Boolean).length / bars.length, from = settled(bars, score.meter === 7 ? 4 : WHOLE.long);
    if (from < 0 || from > WHOLE.by) faults.push(`${made.kind} ${n}: all play from bar ${from + 1}`);
    if (share < WERE[n - 1] / 100 - WHOLE.less) faults.push(`${made.kind} ${n}: ${share.toFixed(2)} of it is whole and was 0.${WERE[n - 1]} (${score.sections.map((s) => `${s.bars} ${s.name}`).join(" | ")})`);
    const still = score.sections.filter((s) => s.bar > from && s.heat < 0.62 && /clearing|small one|lid open|quietly|did it go/.test(s.name)).length;
    if (still !== 1) faults.push(`${made.kind} ${n}: ${still} quiet places`);
  }
  assert.equal(faults.length, 0, `${faults.length}: ${faults.join("; ")}`);
  assert.equal(settled([true, false, true, true, true], 3), 2);
});
