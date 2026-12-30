// Breakcore that rewrites itself: a break out of a grammar, a knife with habits, and lives that can be followed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, hits, join, notes, phrase, tape } from "../../music/phrase.js";
import { made, rewritten, spelled, unlike } from "../../music/grow.js";
import { random } from "../../music/random.js";
import { perform, write } from "../../music/song.js";
import { q } from "../../music/time.js";
import { DRUMMER, KITS, MADMAN, breakbeat, cutWell, danced, deck, differ, footed, funky, handsOf, hummed, knifeMoves, laps, stands, timed, torn, whole } from "../../music/breakcore.js";
import { KITS as DRUMS } from "../../players/drums-kits.js";
import breakcore, { decided, lives } from "../../songs/breakcore.js";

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

// ---- What nobody lets finish, and where it does ----
const PLAYED = Array.from({ length: 60 }, (_, i) => { const n = i + 1, made = write(breakcore, `breakcore/${n}`), score = perform(made), great = score.sections.findIndex((x) => x.name === "all of it"); return { n, kind: made.kind, made, score, great, s: score.sections }; });
const by = (score, who) => score.events.filter((e) => e.p === score.players.indexOf(who));
const inside = (x, all) => all.filter((e) => e.f >= x.f - 1 && e.f < x.f + x.n - 1);
/** Nothing is wrong, or all that is. */
const none = (faults) => assert.equal(faults.length, 0, `${faults.length}: ${faults.slice(0, 40).join("; ")}`);
/** A break, whatever tape it is on; and all who play tapes. */
const breakOf = ({ tape }) => tape && JSON.stringify(tape.beat.events), taped = (score) => ["drums", "left"].flatMap((who) => by(score, who));
/** The longest that some break runs on as it was recorded, in beats of that tape. (A paler or a slower one is it too, if all of it is.) */
const longest = (score, events, which) => {
  let [most, run, was] = [0, 0, null];
  for (const e of events.filter((x) => breakOf(x) === which)) {
    const plain = !e.rev && !e.slow && !e.crush, long = (e.n * e.rate) / score.perBeat;
    const goes = was && plain && Math.abs(was.f + was.n - e.f) < 3 && Math.abs(was.rate - e.rate) < 1e-3 && Math.abs(((e.from - was.from - (was.n * was.rate) / score.perBeat + 9) % 8) - 1) < 0.02;
    run = plain ? (goes ? run + long : long) : 0;
    was = plain ? e : null;
    most = Math.max(most, run);
  }
  return most;
};
const around = ({ s, great }) => [s[great], ...(s[great + 1]?.name === "and again" ? [s[great + 1]] : [])];

test("the break is heard from end to end in one place only", () => {
  const faults = [];
  for (const song of PLAYED) {
    const { n, kind, score, s } = song, drums = taped(score), there = around(song), tape = breakOf(inside(there[0], drums).find((e) => e.tape));
    for (const x of there) if (longest(score, inside(x, drums), tape) < 15) faults.push(`${kind} ${n}: it is cut in "${x.name}"`);
    for (const x of s) if (!there.includes(x) && longest(score, inside(x, drums), tape) > 7.6) faults.push(`${kind} ${n}: ${longest(score, inside(x, drums), tape).toFixed(1)} beats of it in "${x.name}"`);
  }
  none(faults);
  const line = whole(4), loop = tape(hits({ kick: "x-------x-------", snare: "----x-------x---" }).loop(8), "break", { bpm: 140 }), sound = deck([loop, loop], 4).sound(line), run = (x) => { let [most, since] = [0, 0]; x.events.forEach((e, i, all) => { if (i && Math.abs(((e.from - all[i - 1].from + 8) % 8) - 0.5) > 0.01) since = e.at; most = Math.max(most, e.at.plus(e.dur) - since); }); return most; };
  assert.equal(run(sound), 16, "a break nobody has cut is seen");
  assert.ok(run(torn(sound)) <= 7, `${run(torn(sound))} beats of it are left`);
  assert.ok(torn(sound).events.filter((e, i) => e.from !== sound.events[i].from).length <= 3, "and hardly anything is done to it");
});

test("the tune never says its last bar before it is home, and then it does", () => {
  const faults = [];
  for (const { n, kind, score, great, s } of PLAYED) {
    const U = score.meter === 7 ? 4 : 8, tune = by(score, "tune"), last = (x, bars = U) => inside(x, tune).filter((e) => e.f >= x.f + x.n - x.n / bars - 1);
    // (What is wound up has no end to say.)
    for (const x of s.slice(0, great)) if (x.bars === U && !/wound|threes|each/.test(x.name) && last(x).length) faults.push(`${kind} ${n}: in "${x.name}"`);
    if (!inside(s[great], tune).length || !last(around({ s, great }).at(-1), { sugar: 4, chamber: 7 }[kind]).length) faults.push(`${kind} ${n}: not even there`);
  }
  none(faults);
});

test("a melodic song goes in threes till they are its beat: the small stroke stays as long as it was", () => {
  const all = PLAYED.filter((x) => x.kind === "melodic"), faults = [];
  assert.ok(all.length > 5);
  for (const { n, score, great, s } of all) {
    const before = s[great - 1], feet = inside(before, by(score, "stomp")), slow = s[great].n / (4 * s[great].bars), hats = inside(s[great], by(score, "drums")).filter((e) => e.hit === "hat").slice(0, 24), small = score.perBeat / 2;
    if (before.name !== "in threes" || feet.length !== 16) faults.push(`${n}: ${feet.length} feet in "${before.name}"`);
    if (feet.some((e, i) => Math.abs(e.f - before.f - i * slow) > 3)) faults.push(`${n}: feet that are not its beats`);
    // (It is a hand: each stroke has its place, and strays from it by a tenth of the way to the next at most.)
    const off = hats.findIndex((e, i) => Math.abs(e.f - s[great].f - i * small) > small / 10 + 2);
    if (hats.length < 24 || off >= 0) faults.push(`${n}: ${hats.length} hats, number ${off + 1} is not in its place`);
  }
  none(faults);
});

test("nothing is done twice running, and what is done is heard", () => {
  const faults = [];
  for (const { n, s } of PLAYED) s.slice(1).forEach((x, i) => { if (x.name === s[i].name) faults.push(`${n}: "${x.name}" twice`); });
  SONGS.forEach(({ path }, i) => path.slice(1).forEach((x, k) => { if (differ(x.heard, path[k].heard) < 0.08) faults.push(`${i + 1}: step ${k + 1}, ${x.by}, is ${differ(x.heard, path[k].heard).toFixed(2)} from the one before`); }));
  none(faults);
});

test("what is kept for the greatest place is not there before it: a room, both sides, how low it goes, all the bows", () => {
  const faults = [];
  for (const { n, kind, score, great, s } of PLAYED) {
    const till = score.events.filter((e) => e.f < s[great].f - 1), there = inside(s[great], score.events), who = (all, name) => all.filter((e) => score.players[e.p] === name), rooms = (all) => all.filter((e) => e.tape).map((e) => e.tape.room);
    if (Math.max(...rooms(till.filter((e) => e.f < s[great - 1].f))) > 0.1 || Math.min(...rooms(there)) < 0.9) faults.push(`${kind} ${n}: the room`);
    for (const [k, names] of [["sugar", ["left", "right"]], ["dark", ["stomp"]], ["chamber", ["tutti"]]]) if (kind === k) for (const x of names) if (who(till, x).length || !who(there, x).length) faults.push(`${kind} ${n}: ${x}`);
    if (kind === "ragga" && Math.min(...who(till, "low").map((e) => e.midi)) <= Math.min(...who(there, "low").map((e) => e.midi)) + 4) faults.push(`${kind} ${n}: the bass is as low before`);
  }
  none(faults);
});

test("chords that lead home do not stand still for a third bar", () => {
  const faults = [];
  for (const song of PLAYED) {
    const { n, kind, made, great } = song, all = [...made.form()].slice(great, great + around(song).length).map((x) => x.over);
    // (Ragga stays where it is; and in the dark and the melodic they are led the second time.)
    if (kind !== "ragga" && stands(join(/dark|melodic/.test(kind) ? all.at(-1) : all))) faults.push(`${kind} ${n}`);
  }
  none(faults);
  assert.equal(stands(chords`i | VI | VI | VI7 | i | i`), 1);
});

test("in the dark nobody stomps before all fall into step, and the laps are what they are called", () => {
  for (const { n, score, great, s } of PLAYED.filter((x) => x.kind === "dark")) {
    assert.equal(s.slice(0, great).flatMap((x) => inside(x, by(score, "stomp"))).length, 0, `song ${n}`);
    assert.equal(inside(s[great], by(score, "stomp")).length, 32, `song ${n}`);
    assert.deepEqual(s.map((x) => /^\d(?= against)/.exec(x.name)?.[0]).filter(Boolean), ["7", "5", "3"], `song ${n}`);
  }
  const line = laps(notes`1:1 2:1 3:1 4:1 | 5:1 6:1 7:1 8:1`, 5 / 2, 8);
  assert.deepEqual(line.events.map((e) => [Number(e.at), e.degree]), [[0, 1], [1, 2], [2, 3], [2.5, 5], [3.5, 6], [4.5, 7], [5, 1], [6, 2], [7, 3], [7.5, 5]]);
});

test("where it is not slow at once, it is silent before it for a second, but for a breath", () => {
  const faults = [];
  for (const { n, kind, score, great, s } of PLAYED) {
    if (kind === "melodic") continue;
    const to = s[great].f - 0.3 * score.perBeat, ends = Math.max(0, ...score.events.filter((e) => e.f < to && score.players[e.p] !== "word" && score.players[e.p] !== "air").map((e) => Math.min(e.f + e.n, to)));
    const quiet = (s[great].f - ends) / score.rate;
    if (quiet < 1) faults.push(`${kind} ${n}: ${quiet.toFixed(2)} s`);
  }
  none(faults);
});

test("the word breaks off till all is over, and then it is said once, alone", () => {
  let many = 0;
  for (const { n, score, s } of PLAYED) {
    const said = score.events.filter((e) => ["re", "mem", "ber", "remember"].includes(e.tone)), wholeOnes = said.filter((e) => e.tone === "remember");
    if (!said.length) continue;
    many++;
    assert.equal(wholeOnes.length, 1, `song ${n}`);
    assert.deepEqual(inside(s.at(-1), score.events), wholeOnes, `song ${n}: somebody else is there`);
    assert.ok(!said.some((e) => e.tone === "ber") && said.some((e) => e.tone === "mem"), `song ${n}`);
  }
  assert.ok(many > 12, `${many} of 60`);
});
