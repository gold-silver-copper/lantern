// What has to be true of trap's songs that rewrite themselves.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hits, notes } from "../../music/phrase.js";
import { made, spelled, unlike } from "../../music/grow.js";
import { random } from "../../music/random.js";
import { perform, readKey, write } from "../../music/song.js";
import { JUDGES, RULES, TRAP, deep, faced, handed, onTheOne, quoting, rubs, standing, struck, together } from "../../music/trap.js";
import trap, { life } from "../../songs/trap.js";
import { asked } from "../../players/dsp.js";
import { bars } from "../bars.js";

const LIVES = Array.from({ length: 100 }, (_, i) => life(random(`trap/${i + 1}`).fork("life")));
const WHO = ["tune", "low", "hats", "talk", "way"], { scale } = readKey("c minor");
/** What a voice was, one after another. */
const became = ({ ages }, who) => ages.flat().map((x) => x[who]).filter((x, i, all) => x !== all[i - 1]);
const switched = ({ by }) => /something else|does what the/.test(by ?? "");
const homed = ({ by }) => /home again/.test(by ?? "");
/** How it was at the end of the other side: as far as it goes. */
const wild = ({ ages, order }) => ages[order.findLastIndex((x) => x.startsWith("other"))].at(-1);
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;

test("a hook is three notes, said in one bar", () => {
  for (const [i, { hum }] of LIVES.entries()) {
    const bar = hum.take(4);
    assert.equal(new Set(bar.events.map((e) => e.degree)).size, 3, `song ${i + 1}`);
    assert.ok(bar.events.length <= 5 && bar.events.at(-1).at.plus(bar.events.at(-1).dur) <= 3.5, `song ${i + 1}`);
  }
});

test("the same chance is the same life, whoever was told of in between", () => {
  const said = (n) => { const { ages, order } = life(random(`trap/${n}`).fork("life")); return JSON.stringify([order, ages.map((all) => all.map((x) => WHO.map((who) => x[who].term)))]); };
  const five = said(5);
  assert.notEqual(said(6), five);
  assert.equal(said(5), five);
});

test("a scene is the one before it, rewritten: each step can be followed, but for the switch and the way home, and there is one of each", () => {
  for (const [i, song] of LIVES.entries()) {
    for (const who of WHO) {
      const all = became(song, who);
      all.slice(1).forEach((x, k) => {
        assert.ok(x.line.len.is(16), `song ${i + 1}, ${who}: ${spelled(x.term)}`);
        if (!switched(x) && !homed(x)) assert.ok(unlike(x.line, all[k].line) <= 0.45 + 1e-9, `song ${i + 1}, ${who}: ${spelled(x.term)}`);
      });
      assert.equal(all.filter(switched).length, 1, `song ${i + 1}, ${who}`);
      assert.equal(all.filter(homed).length, /hats|talk/.test(who) ? 0 : 1, `song ${i + 1}, ${who}`);
    }
  }
});

test("it goes far, comes home with what it has learnt, and a hundred songs end in a hundred places", () => {
  const ends = LIVES.map((x) => became(x, "tune").at(-1));
  const [out, end] = [LIVES.map((x) => wild(x).tune.far), ends.map((x) => x.far)].map(mean);
  assert.ok(out > 0.55, `${out} from the first on the other side`);
  assert.ok(end > 0.2 && end < 0.6 && end < out - 0.1, `${end} from the first at the end`);
  const learnt = LIVES.filter((x) => became(x, "tune").find(homed).far > 0.2).length;
  assert.ok(learnt >= 90, `${learnt} of a hundred come home with something to tell`);
  for (const [i, x] of LIVES.entries()) {
    const all = became(x, "tune"), said = (line) => line.take(8).events.map((e) => `${e.at}:${e.degree}`).join();
    assert.equal(said(all.find(homed).line), said(all[0].line), `song ${i + 1} is home, and says so`);
  }
  assert.equal(new Set(ends.map((x) => spelled(x.term))).size, LIVES.length);
  const lines = new Set(ends.map((x) => x.line.events.map((e) => `${e.at}:${e.degree}`).join()));
  assert.equal(lines.size, LIVES.length);
});

test("a song grows and does not wear away, and no bar of it is left as it was", () => {
  const bar = (line, b) => line.slice(4 * b, 4 * b + 4).events.map((e) => `${e.at}:${e.degree}`).join(), ends = LIVES.map((x) => became(x, "tune"));
  const few = (x, b) => x.line.events.filter((e) => e.at >= 4 * b && e.at < 4 * b + 4).length < 2;
  // (A hook of long words may have one in a bar from its birth.)
  const bare = ends.map((all) => [0, 1, 2, 3].filter((b) => few(all.at(-1), b) && !few(all[0], b)).length);
  assert.ok(mean(bare) < 0.4, `${mean(bare)} bars of four with nothing left in them`);
  for (const b of [0, 1, 2, 3]) {
    // (Before the switch, which changes them all.)
    const touched = ends.map((all) => all.slice(0, all.findIndex(switched)).some((x) => bar(x.line, b) !== bar(all[0].line, b)) ? 1 : 0);
    assert.ok(mean(touched) > 0.35, `bar ${b + 1} is rewritten in ${mean(touched)} of the songs`);
  }
});

test("notes stand in the order they are heard", () => {
  for (const [i, song] of LIVES.entries()) for (const who of WHO) for (const { line, term } of became(song, who)) line.events.forEach((e, k, all) => assert.ok(!k || e.at >= all[k - 1].at, `song ${i + 1}, ${who}: ${spelled(term)}`));
});

test("nobody leaves his range", () => {
  for (const [i, song] of LIVES.entries()) for (const [who, least, most] of [["tune", -4, 14], ["low", -7, 16]])
    for (const { line, term } of became(song, who)) for (const e of line.events) assert.ok(e.degree >= least && e.degree <= most, `song ${i + 1}, ${who}, ${e.degree}: ${spelled(term)}`);
});

test("rules are born, and at the switch what was done most is over", () => {
  const born = LIVES.map((x) => WHO.flatMap((who) => became(x, who)).filter(({ by }) => /, and |, undone|had learnt/.test(by ?? "")).length);
  assert.ok(mean(born) > 1, `${mean(born)} a song`);
  const used = new Set(LIVES.flatMap((x) => WHO.flatMap((who) => became(x, who).map(({ by }) => by))));
  for (const { name } of RULES) assert.ok(used.has(name), `nobody ever ${name}`);
});

test("the judges throw out what is planted", () => {
  const way = notes`1:4 | 1:4 | 6:4 | 5:4`, hum = notes`5:3/2 6:1/2 3:1 -:1`.loop(16), sour = rubs(way, scale), kind = { much: 0.8, air: 0.3, middle: 5, ticks: 2.2, counts: 0.7, low: { busy: 0.4, slide: 0.15, leaves: 0.6 } };
  const low = notes`^1:5/2! ^1:1/2! ^8:1 | ^1:3/2! ^1:3/2! ^5:1`.loop(16), hats = hits({ hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-x-x-33" }).loop(16), talk = hits({ rim: "------x--------- ---x------x-----" }).loop(16);
  const good = { tune: made(["ends", ["ends", "hum", 24, 5], 4, 1], { env: { hum }, moves: TRAP }), low, hats, talk, way };
  const PLANTED = {
    tune: { "one note for ever": notes`5:1/2`.loop(16), "a crowd": notes`5:1/4 6:1/4 3:1/4 8:1/4`.loop(16), "all over the place": notes`1:1 12:1 -2:1 9:1`.loop(16), "beside its chords": notes`2:3/2 6:1/2 2:1 -:1`.loop(16), "nothing": notes`5:1 -:3 | -:4 | -:4 | -:4`, "worn away": notes`5:3/2 6:1/2 3:1 -:1 | 5:1/2 -:7/2 | 5:3/2 6:1/2 3:1 -:1 | -:4`, "one word hammered": notes`5:3/2 6:1/2 3:1 -:1 | 5:3/2 6:1/2 3:1 -:1 | 5:3/2 6:1/2 3:1 -:1 | 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3 5:1/3` },
    low: { "on the clap": notes`^1:2 ^1:2!`.loop(16), "never on the one": notes`-:1 ^1:1! ^5:2`.loop(16), "a sewing machine": notes`^1:1/4!`.loop(16), "one long note": notes`^1:4! | -:4 | -:4 | -:4` },
    hats: { "a machine gun": hits({ hat: "8" }).loop(16), "asleep": hits({ hat: "x---------------" }).loop(16) },
    talk: { "on every clap": hits({ rim: "--------x-------" }).loop(16), "never still": hits({ rim: "x" }).loop(16) },
    way: { "a chord without its fifth": notes`2:4 | 2:4 | 2:4 | 2:4` },
  };
  for (const [who, bad] of Object.entries(PLANTED)) for (const [what, line] of Object.entries(bad)) {
    const [a, b] = [good[who], line].map((x) => JUDGES[who](x, { ...good, hum, sour, scale, kind }));
    assert.ok(a > b + 0.5, `${who}, ${what}: ${b.toFixed(2)} against ${a.toFixed(2)}`);
  }
});

test("who quotes does it in a hole, and says what was said", () => {
  for (const [i, song] of LIVES.entries()) {
    const [first, ...all] = became(song, "tune").map((x) => x.line);
    for (const line of all) for (const from of [0, 1]) for (const e of quoting(line, [first], { from }).events) {
      assert.ok(!line.events.some((x) => x.at < e.at.plus(e.dur) && e.at < x.at.plus(x.dur)), `song ${i + 1} at ${e.at}`);
      assert.ok(first.events.some((x) => x.degree === e.degree), `song ${i + 1} at ${e.at}`);
    }
  }
});

test("the tune and what it was on the other side are heard together, and it is music", () => {
  const semis = (d) => scale[(((d - 1) % 7) + 7) % 7] + 12 * Math.floor((d - 1) / 7);
  const clash = LIVES.map((song) => {
    const all = became(song, "tune"), now = all.at(-1).line, over = together(now, wild(song).tune.line, scale);
    assert.ok(over.events.length > 1);
    let [bad, both] = [0, 0];
    for (let t = 0; t < 16; t += 0.25) {
      const [a, b] = [now, over].map((x) => x.events.find((e) => e.at <= t && t < e.at.plus(e.dur)));
      if (a && b) { both++; if ([1, 11].includes((((semis(a.degree) - semis(b.degree)) % 12) + 12) % 12)) bad++; }
    }
    return both ? bad / both : 0;
  });
  assert.ok(mean(clash) < 0.01, `${mean(clash)}`);
  for (let n = 1; n <= 100; n++) assert.equal(perform(write(trap, `trap/${n}`)).sections.filter((x) => x.name === "both").length, 1);
});

test("at bar 5 drums, 808, tune and chords are there, for eight bars; they have half of a song and more, and are never gone for longer than eight", () => {
  const faults = [], shares = [];
  for (let n = 1; n <= 100; n++) {
    const all = bars(perform(write(trap, `trap/${n}`))), whole = all.map(({ is }) => is === "d8tc"), share = whole.filter(Boolean).length / all.length;
    shares.push(share);
    if (!whole.slice(4, 12).every(Boolean)) faults.push(`${n}: bars 5 to 12 are ${all.slice(4, 12).map((x) => x.is).join(" ")}`);
    if (share < 0.45) faults.push(`${n}: ${share.toFixed(2)} of it`);
    let gone = 0;
    // (The end is its own.)
    whole.slice(4, whole.lastIndexOf(true)).forEach((is, i) => { gone = is ? 0 : gone + 1; if (gone === 9) faults.push(`${n}: gone from bar ${i - 3} to ${i + 5}, "${all[i + 4].scene}"`); });
  }
  assert.equal(faults.length, 0, `${faults.length}: ${faults.slice(0, 40).join("; ")}`);
  assert.ok(mean(shares) > 0.55, `${mean(shares)} in the mean`);
});

test("somebody holds a note through scenes and over their borders, and it is no wrong one; an 808 goes one way over several scenes; scenes are of many lengths", () => {
  const faults = [], rubbed = [], lengths = [], off = [];
  for (let n = 1; n <= 100; n++) {
    const made = write(trap, `trap/${n}`), { events, players, sections, at, perBeat } = perform(made, 48000, { flat: true, still: true }), said = [...made.form()], [held, low, bed] = ["long", "low", "bed"].map((who) => events.filter((e) => players[e.p] === who));
    const bar = (f) => { const b = at.findLastIndex((x) => x <= f + 200); return b + (f - at[b]) / ((at[b + 1] ?? at[b] + 4 * perBeat) - at[b]); }, long = held.map((e) => bar(e.f + e.n) - bar(e.f));
    const over = held.filter((e) => sections.some((s) => s.f > e.f + 200 && s.f < e.f + e.n - 200)).length;
    if (Math.max(...long) < 9 || long.filter((x) => x >= 4.9).length < 5 || over < 4) faults.push(`${n}: held for ${long.map((x) => x.toFixed(1)).join(" ")} bars, ${over} over a border`);
    if (held.some((e, i) => i && e.f < held[i - 1].f + held[i - 1].n - 200)) faults.push(`${n}: two at once`);
    held.forEach((e) => { const x = bar(e.f) / 4; off.push(Math.abs(x - Math.round(x)) > 0.02 ? 1 : 0); });
    // Against the chords as they are struck.
    const time = (a, b) => Math.max(0, Math.min(a.f + a.n, b.f + b.n) - Math.max(a.f, b.f)), near = (a, b) => [1, 11].includes((((a.midi - b.midi) % 12) + 12) % 12);
    const bad = held.reduce((sum, a) => sum + bed.reduce((x, b) => x + (near(a, b) ? time(a, b) : 0), 0), 0) / held.reduce((sum, e) => sum + e.n, 0);
    rubbed.push(bad);
    if (bad > 0.3) faults.push(`${n}: a semitone off for ${bad.toFixed(2)} of the time`);
    // (By its line: one that is named in several scenes.)
    const runs = Map.groupBy(said.filter((s) => s.low?.runs), (s) => s.low), most = Math.max(0, ...[...runs.values()].map((all) => all.reduce((sum, s) => sum + s.bars, 0)));
    if (most < 14 || !low.length) faults.push(`${n}: an 808 goes on for ${most} bars`);
    lengths.push(...sections.slice(1, -1).map((s) => s.bars).filter((x) => x > 1));
  }
  assert.equal(faults.length, 0, `${faults.length}: ${faults.join("; ")}`);
  assert.ok(mean(rubbed) < 0.08, `${mean(rubbed)} of the time a semitone off`);
  assert.ok(mean(off) > 0.7, `${mean(off)} begin off the grid of four bars`);
  assert.ok(new Set(lengths).size >= 7 && mean(lengths.map((x) => (x % 4 ? 1 : 0))) > 0.35, `${new Set(lengths).size} lengths, ${mean(lengths.map((x) => (x % 4 ? 1 : 0)))} of them not of four`);
});

test("an 808 is struck with every foot and on the one, no blow is carried far, and it stays in its octave", () => {
  const line = struck(notes`1:1!~ 3:1~ 5:1~ 3:1~ | 1:1~ 1:1~ 5:1!~ 3:1/2~ 1:1/2`);
  assert.deepEqual(line.events.map((e) => !!e.slide), [true, false, true, false, false, false, true, true, false]);
  assert.deepEqual(deep(notes`10:2 7:1 5:1 | 12:2 1:2 | ^8:4 | 5:4`).events.map((e) => e.degree), [3, 0, -2, 5, 1, 8, 5]);
  for (const [i, song] of LIVES.entries()) for (const { line } of became(song, "low")) for (const e of deep(line).events) assert.ok(e.over || e.degree <= 8, `song ${i + 1}: ${e.degree}`);
});

test("from hand to hand a line loses no note, and no two hands have the same", () => {
  const line = notes`1:1 2:1 3:2 | 4:2 5:2 | -:4 | 6:4`, [one, other, end] = handed(line);
  assert.deepEqual([one, other].map((x) => x.events.map((e) => e.degree)), [[1, 2, 5], [3, 4]]);
  assert.equal(end.degree, 6);
});

test("a song is somebody: every character is somebody's, and a written groove keeps its face, the one and the backbeat", () => {
  const who = new Set(LIVES.map((x) => x.c.name));
  assert.equal(who.size, 17, [...who].join(", "));
  const faults = [];
  // Of those that a song could have been, no two in a row are the same, and all come about equally often.
  const sort = (x) => `${x.kind}${x.c.slow ? ", slow" : ""}`;
  for (const one of new Set(LIVES.map(sort))) {
    const own = LIVES.map((x, i) => [i + 1, x]).filter(([, x]) => sort(x) === one), often = [...new Set(own.map(([, x]) => x.c.name))].map((name) => own.filter(([, x]) => x.c.name === name).length);
    own.slice(1).forEach(([n, x], i) => { if (x.c === own[i][1].c && !(own[i][0] <= 60 && n > 60)) faults.push(`songs ${own[i][0]} and ${n} are both ${x.c.name}`); });
    if (Math.max(...often) - Math.min(...often) > 2) faults.push(`${one}: ${often}`);
  }
  // Those two are not one song in two keys; the second is as it was.
  assert.deepEqual([2, 7].map((n) => LIVES[n - 1].c.name), ["after hours", "half asleep"]);
  // A child has the first one's hook and chords, and the second one's kit.
  for (const [child, first, second] of [["3x10", 3, 10], ["4x8", 4, 8], ["11x6", 11, 6]]) {
    const [it, a, b] = [child, first, second].map((n) => { const { players } = write(trap, `trap/${n}`); return (who) => JSON.stringify(asked.get(players[who].make)); });
    for (const [who, of] of [["hook", a], ["bed", a], ["drums", b]]) assert.equal(it(who), of(who), `${child}: ${who}`);
    assert.notEqual(a("drums"), b("drums"));
  }
  for (const [i, song] of LIVES.entries()) {
    const [born] = became(song, "low"), [hats] = became(song, "hats");
    if (!song.back) continue;
    for (const bar of born.line.bars()) if (!onTheOne(bar)) faults.push(`${song.c.name}: a bar without its one`);
    for (const { line } of became(song, "low")) if (!faced(line, born.line, onTheOne).bars().every(onTheOne)) faults.push(`song ${i + 1}: the one is gone`);
    for (const { line } of became(song, "hats")) for (const b of [0, 2]) if (JSON.stringify(faced(line, hats.line).bars()[b].events.map((e) => [e.at, e.hit])) !== JSON.stringify(hats.line.bars()[b].events.map((e) => [e.at, e.hit]))) faults.push(`song ${i + 1}: other hats in bar ${b + 1}`);
  }
  assert.equal(faults.length, 0, faults.slice(0, 20).join("; "));
});

test("a hook that starts before the one or after it is cut nowhere", () => {
  const line = notes`1:3/2 2:1/2 3:1 -:1`.loop(16), said = (by) => TRAP.starts.make(null, line, by).events.map((e) => `${e.at}=${e.degree}`).join(" ");
  assert.equal(said(-1), "1/2=2 1=3 3=1 9/2=2 5=3 7=1 17/2=2 9=3 11=1 25/2=2 13=3 15=1");
  assert.ok(said(1 / 2).startsWith("1/2=1 2=2 5/2=3 9/2=1"));
});

test("every chord of a written character stands, and its riff has no tritone in it", () => {
  assert.deepEqual(standing(notes`2:4 | 7:4 | 1:4 | 3:4`, readKey("c harmonic").scale).events.map((e) => e.degree), [4, 5, 1, 1]);
  assert.deepEqual(standing(notes`7:4 | 2:4`, readKey("c major").scale).events.map((e) => e.degree), [5, 2]);
  for (const song of LIVES.filter((x) => x.c.low)) for (const { way } of song.ages.flat()) {
    const { scale } = readKey(`c ${song.mode}`), semis = (d) => scale[(((d - 1) % 7) + 7) % 7] + 12 * Math.floor((d - 1) / 7), line = standing(way.line, scale);
    for (const { degree } of line.events) assert.equal(semis(degree + 4) - semis(degree), 7, `${song.c.name}: ${degree} in ${song.mode}`);
    if (!/vault|back seat/.test(song.c.name)) continue;
    const { events } = song.c.played(line.map(({ degree, ...e }) => ({ ...e, chord: [degree, degree + 2, degree + 4] })), scale);
    for (const e of events) for (const o of events) if (e !== o && e.at.is(o.at)) assert.equal(Math.abs(semis(e.degree) - semis(o.degree)), 7, `${song.c.name}: ${e.degree} and ${o.degree}`);
  }
});

test("a written character's hook closes on a note of the chord it is over, somebody else answers it, and its 808 holds nothing under 35 Hz", () => {
  const faults = [];
  for (const [i, song] of LIVES.entries()) {
    if (!song.c.low) continue;
    // (Who begins before the one has the first note of the next round at the end.)
    const what = `${i + 1}, ${song.c.name}`, [first] = became(song, "tune"), end = first.line.events.filter((e) => e.at < 16 + Math.min(0, song.c.starts ?? 0)).at(-1);
    const root = standing(became(song, "way")[0].line, readKey(`c ${song.mode}`).scale).events[Math.min(3, Math.floor((end.at + end.dur / 2) / 4))].degree;
    if (![0, 2, 4].some((x) => (((end.degree - root - x) % 7) + 7) % 7 === 0)) faults.push(`${what}: ${end.degree} at ${end.at} over ${root}`);
    const made = write(trap, `trap/${i + 1}`), { events, players, perBeat } = perform(made), [hook, other] = ["hook", "other"].map((who) => asked.get(made.players[who].make).name);
    if (hook === other) faults.push(`${what}: he answers himself`);
    const low = events.find((e) => players[e.p] === "low" && e.n > 2.6 * perBeat && e.midi < 26);
    if (low) faults.push(`${what}: ${low.midi} held at ${(low.f / 48000).toFixed(1)} s`);
  }
  assert.equal(faults.length, 0, `${faults.length}: ${faults.join("; ")}`);
});

test("each stands in a room of his own; a word swells into the first scene in which all of them are and is cut there, and one goes over to the other side", () => {
  const rooms = new Set(), faults = [];
  for (let n = 1; n <= 100; n++) {
    const { desk, sections } = perform(write(trap, `trap/${n}`)), moved = sections.filter((x) => x.move), great = sections.findIndex((x, i) => i > 1 && x.name === "all of it"), [up, falls] = [sections[great - 1], sections[great]];
    rooms.add(JSON.stringify(desk.room.said));
    const thrown = (x) => Object.values(x?.move ?? {}).some((m) => m.dub?.some((dB) => dB > -20));
    if (great < 0) { if (moved.length > 1) faults.push(`song ${n}: it is played in ${moved.map((x) => x.name)}`); continue; }
    if (moved.length < 2 || moved.length > 3) faults.push(`song ${n}: it is played in ${moved.map((x) => x.name)}`);
    if (!thrown(up) || !(up.move.dub.again.at(-1) > 1) || !["room", "echo", "dub"].every((who) => falls.move?.[who]?.level[0] === -60)) faults.push(`song ${n}: nothing is thrown into "${falls.name}", or it rings on`);
  }
  assert.equal(faults.length, 0, faults.join("; "));
  assert.ok(rooms.size > 14, `${rooms.size} rooms`);
});
