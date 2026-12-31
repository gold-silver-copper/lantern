// Breakstep: one knife for a break and a growl, who have it out two beats each over a kick on the one and a snare on three; and twelve people on three nights.
import { test } from "node:test";
import assert from "node:assert/strict";
import { deck, struck, whole } from "../../music/breakcore.js";
import { dialogue, placed, sliced, stopped } from "../../music/breakstep.js";
import { chords, hits, join, notes, phrase, tape } from "../../music/phrase.js";
import { random } from "../../music/random.js";
import { SCALES, perform, write } from "../../music/song.js";
import { q } from "../../music/time.js";
import breakstep, { CHARACTERS, decided } from "../../songs/breakstep.js";

const RATE = 48000, MOUTHS = ["throat", "mouth", "jaw"];
const SONGS = Array.from({ length: 108 }, (_, i) => {
  const n = i + 1, made = write(breakstep, `breakstep/${n}`), form = [...made.form()], score = perform(made);
  const scenes = score.sections.map((x, j) => ({ ...x, form: form[j], events: score.events.filter((e) => e.f >= x.f && e.f < x.f + x.n).map((e) => ({ ...e, who: score.players[e.p], beat: ((e.f - x.f) * 4 * x.bars) / x.n })) }));
  return { n, ...decided(random(`breakstep/${n}`)), made, score, scenes };
});
/** Nothing is wrong, or all that is. */
const none = (faults) => assert.equal(faults.length, 0, `${faults.length}: ${faults.slice(0, 40).join("; ")}`);
const nights = (c) => [c, ...c.takes], said = (line) => line.events.map((e) => `${e.at}${e.hit ?? ""}${e.degree ?? ""}/${e.dur}`).sort().join();
const DROP = /^drop$|it growls the tune/, FULL = /full time|all of it/;

test("twelve people, three nights each: no two nights have one break, one sub, the same feet, one way or one chord rhythm", () => {
  assert.equal(CHARACTERS.length, 12);
  for (const c of CHARACTERS) for (const part of [(x) => said(x.beat), (x) => said(x.low), (x) => x.stomp, (x) => x.turns, (x) => x.route, (x) => x.route.split(" ")[0], (x) => x.play.join(), (x) => x.tune]) assert.equal(new Set(nights(c).map(part)).size, 3, c.name);
  assert.equal(new Set(CHARACTERS.flatMap((c) => nights(c).map((x) => `${said(x.beat)} ${x.play}`))).size, 36, "two of 36 have the same drums and the same chord rhythm");
});

test("no two songs of one of them have all three parts in common, and 36 apart they have at most one", () => {
  const parts = SONGS.map(({ k }) => [said(k.beats[0]), k.route, k.play.join()]), faults = [];
  parts.forEach((a, i) => { for (let j = i + 12; j < parts.length; j += 12) { const same = a.filter((x, p) => x === parts[j][p]).length; if (same > (j - i === 36 ? 1 : 2)) faults.push(`${i + 1} and ${j + 1}: ${same}`); } });
  none(faults);
  for (let i = 1; i < SONGS.length; i++) assert.notEqual(SONGS[i].k.name, SONGS[i - 1].k.name);
});

test("what is written is a break of two bars with a hand on two or four in each, a drop's feet begin on the one and leave three to the snare, and each speaks half the time", () => {
  for (const c of CHARACTERS) for (const { beat, low, stomp, turns } of nights(c)) {
    const bars = beat.bars(), hands = bars.map((b) => b.events.filter((e) => e.hit === "snare" && e.vel === 1).map((e) => 4 * e.at)), feet = stomp.replaceAll(" ", ""), who = turns.replaceAll(" ", "");
    assert.ok(beat.len.is(8) && low.len.is(8) && low.events[0].at.is(0), c.name);
    assert.ok(hands.every((all) => all.some((i) => [4, 12].includes(i)) && !all.includes(8)), `${c.name}: ${hands}`);
    assert.ok(feet.length === 32 && feet[0] === "X" && feet[16] === "X" && feet[8] === "-" && feet[24] === "-", `${c.name}: ${stomp}`);
    assert.ok(/^[gb]{15}b$/.test(who) && Math.abs(who.split("g").length - 1 - 8) <= 1 && !/ggg|bbbb/.test(who), `${c.name}: ${turns}`);
  }
});

test("every chord has a true fifth in every mode it may be in", () => {
  for (const c of CHARACTERS) for (const mode of c.keys) for (const way of c.ways) for (const { chord: [root] } of way.events) { const semis = (d) => SCALES[mode][(d - 1) % 7] + 12 * Math.floor((d - 1) / 7); assert.equal(semis(root + 4) - semis(root), 7, `${c.name}, ${mode}: ${root}`); }
});

// ---- One knife ----
const piece = (at, dur, hit) => ({ at: q(at), dur: q(dur), hit, vel: 1 }), told = (line) => line.events.map((e) => `${e.at}=${e.degree}`).join(" ");
test("what the knife does to a break it does to a growl, and what it leaves alone it leaves whole", () => {
  const line = notes`1:2*2 5:1 3:1`.with({ m: 0 }).loop(16), cut = (...pieces) => sliced(line, phrase(pieces, 4));
  assert.equal(said(sliced(line, whole(4))), said(line), "nobody cut it, and it is another");
  assert.equal(told(cut(piece(0, 1, "e4"), piece(1, 3, "c"))), "0=5 1/4=5 1/2=5 3/4=5 1=1 2=5 3=3");
  assert.equal(told(cut(piece(0, 2, "e<"), piece(2, 2, "e^"))), "0=3 1=5 2=8 3=6");
  assert.ok(cut(piece(0, 4, "A")).events.every((e) => e.m === 1), "the other tape is the other mouth");
  assert.ok(cut(piece(0, 1, "a8")).events.every((e) => e.tone === "bite" && e.wob === undefined));
});
test("they have two beats each, and the break takes up how the growl went", () => {
  const loop = tape(hits({ kick: "X---X---X---X---", snare: "----X-------X---" }).loop(8), "studio"), desk = deck([loop, loop], 4), line = notes`1:1/2 1:1/2 1:1 1:3/2 1:1/2`.with({ m: 0 }).loop(16), { drums, line: growl } = dialogue(desk, whole(4), line, "gbgbgbgb");
  assert.ok(drums.len.is(16) && growl.len.is(16));
  assert.ok(growl.events.every((e) => e.at % 4 < 2) && drums.events.every((e) => e.at % 4 >= 2));
  assert.deepEqual(drums.events.filter((e) => e.at < 4).map((e) => Number(e.at)), [2, 2.5, 3]);
});
test("a tape that is stopped goes down and never up, and comes to its end", () => {
  const { events, len } = stopped(tape(hits({ kick: "X---" }).loop(8), "studio"), 3 / 2);
  assert.ok(len.is(3 / 2) && events.every((e, i) => !i || (e.rate < events[i - 1].rate && e.from > events[i - 1].from)) && events.at(-1).rate < 0.25);
});

// ---- What the genre is ----
/** What has to be heard before ten seconds are over. */
const missing = ({ score, bpm }) => {
  const soon = score.events.filter((e) => e.f < 10 * RATE), out = [];
  if (!(bpm >= 138 && bpm <= 146)) out.push(`${bpm} bpm`);
  if (soon.filter((e) => e.tape).length < 12) out.push("the break is not cut");
  if (soon.filter((e) => MOUTHS.includes(score.players[e.p])).length < 3) out.push("nobody growls");
  return out;
};
test("within ten seconds a break is cut and somebody growls", () => {
  none(SONGS.flatMap((x) => missing(x).map((what) => `${x.k.name} ${x.n}: ${what}`)));
  const [x] = SONGS;
  for (const out of [(e) => !e.tape, (e) => !MOUTHS.includes(x.score.players[e.p])]) assert.ok(missing({ ...x, score: { ...x.score, events: x.score.events.filter(out) } }).length);
});

/** What is wrong with a drop. */
function weak(x) {
  const out = [], own = (who) => x.events.filter((e) => who.includes(e.who)), tapes = own(["drums"]), growls = own(MOUTHS), feet = own(["stomp", "hands"]);
  for (let b = 0; b < x.bars; b++) {
    const on = (hit, at) => feet.some((e) => e.hit === hit && Math.abs(e.beat - 4 * b - at) < 0.12), hands = feet.filter((e) => e.hit === "snare" && e.beat >= 4 * b - 0.1 && e.beat < 4 * b + 3.9).length, here = (e) => e.beat >= 4 * b - 0.05 && e.beat < 4 * b + 3.95;
    if (!on("kick", 0) || !on("snare", 2) || hands !== 1) out.push(`bar ${b + 1} does not stand on one and three`);
    if (tapes.filter(here).length + growls.filter(here).length < 3) out.push(`bar ${b + 1} is hardly cut`);
  }
  // Who speaks, two beats at a time.
  const turns = Array.from({ length: 2 * x.bars }, (_, w) => (growls.some((e) => e.beat >= 2 * w - 0.05 && e.beat < 2 * w + 1.9) ? "g" : "b"));
  if (turns.filter((who, w) => w && who !== turns[w - 1]).length < x.bars) out.push(`they do not take turns: ${turns.join("")}`);
  if (tapes.length / x.bars < 3 || growls.length / x.bars < 1.5) out.push(`${(tapes.length / x.bars).toFixed(1)} cuts and ${(growls.length / x.bars).toFixed(1)} growls a bar`);
  return out;
}
test("a drop stands on a kick on the one and one snare on three, and growl and break have it out over them, two beats each", (t) => {
  const drops = SONGS.flatMap(({ n, k, scenes }) => scenes.filter((x) => DROP.test(x.name)).map((x) => ({ n, k, x })));
  none(drops.flatMap(({ n, k, x }) => weak(x).map((what) => `${k.name} ${n}, "${x.name}": ${what}`)));
  const mean = (who) => (drops.reduce((s, { x }) => s + x.events.filter((e) => who.includes(e.who)).length / x.bars, 0) / drops.length).toFixed(1);
  t.diagnostic(`a bar of a drop: ${mean(["drums"])} cuts of tape, ${mean(MOUTHS)} growls, in ${drops.length} drops`);
  const [{ x }] = drops;
  for (const out of [(e) => e.who !== "stomp", (e) => e.who !== "drums", (e) => !MOUTHS.includes(e.who)]) assert.ok(weak({ ...x, events: x.events.filter(out) }).length);
  assert.ok(SONGS.every(({ scenes }) => scenes.filter((x) => DROP.test(x.name)).length > 1 && scenes.some((x) => FULL.test(x.name))));
});

test("before each of its drops the hands rush, the tape is stopped, and there is a hole", () => {
  none(SONGS.flatMap(({ n, k, scenes }) => scenes.flatMap((x, i) => {
    if (x.name !== "rush") return [];
    const own = x.events.filter((e) => e.tape), quick = own.filter((e) => e.beat >= 12 && e.beat < 13).length, last = own.filter((e) => e.beat >= 13), end = Math.max(...x.events.filter((e) => e.who !== "air").map((e) => e.beat + (e.n * 16) / x.n));
    return [...(quick < 11 ? [`${quick} strokes in its last hands`] : []), ...(last.length > 8 && last.every((e, j) => !j || e.rate < last[j - 1].rate) ? [] : ["the tape is not stopped"]), ...(end < 15.2 ? [] : [`it goes on to beat ${end.toFixed(2)}`]), ...(scenes[i + 1]?.heat >= 0.9 ? [] : ["nothing comes of it"])].map((what) => `${k.name} ${n}, bar ${x.bar + 1}: ${what}`);
  })));
});

/** The bars of a scene in which no hand falls on two or four or beside them, by what is on its tape. */
const lame = ({ form, bars }) => {
  const at = struck(form.drums.loop(4 * bars)).filter(([, [hit]]) => hit === "snare").map(([t]) => Math.floor(4 * t + 0.01));
  return Array.from({ length: bars }, (_, b) => b).filter((b) => ![3, 4, 5, 11, 12, 13].some((i) => at.includes(16 * b + i)));
};
test("at full time a break has its hands on two and four again, and is cut more than it was", () => {
  none(SONGS.flatMap(({ n, k, scenes }) => scenes.filter((x) => FULL.test(x.name)).flatMap((x) => lame(x).map((b) => `${k.name} ${n}, "${x.name}", bar ${b + 1}`))));
  none(SONGS.flatMap(({ n, k, scenes }) => scenes.filter((x) => FULL.test(x.name)).filter((x) => x.events.filter((e) => e.tape).length / x.bars < 5).map((x) => `${k.name} ${n}: ${x.events.filter((e) => e.tape).length / x.bars} cuts a bar`)));
  assert.deepEqual(lame({ bars: 2, form: { drums: tape(hits({ kick: "X---------------", snare: "--------X-------" }).loop(8), "studio") } }), [0, 1]);
});

test("from bar nine all of them play for eight bars: break, feet, sub, growl, chords and tune", () => {
  none(SONGS.flatMap(({ n, k, scenes }) => {
    const x = scenes.find((x) => x.bar === 8), who = new Set(x.events.map((e) => e.who)), lack = [...["drums", "stomp", "low", "bed", "tune"].filter((w) => !who.has(w)), ...(MOUTHS.filter((w) => who.has(w)).length > 1 ? [] : ["a second mouth"])];
    return x.name === "drop" && x.bars >= 8 && !lack.length ? [] : [`${k.name} ${n}: "${x.name}" without ${lack}`];
  }));
});

// ---- And nothing is sour, low, or without an end ----
test("one sub from 41 Hz up, growls over 65 Hz, one at a time, and everybody in reach", () => {
  const faults = [];
  for (const { n, k, score: { events, players } } of SONGS) {
    for (const [who, low, high] of [["low", 28, 47], ["wub", 36, 52], ...MOUTHS.map((x) => [x, 36, 67]), ["bed", 40, 104], ["tune", 44, 108], ["other", 40, 108]]) for (const e of events) if (players[e.p] === who && e.midi !== undefined && (e.midi + Math.min(0, e.bend ?? 0) < low || e.midi > high)) faults.push(`${k.name} ${n}, ${who}: ${e.midi} bent by ${e.bend ?? 0}`);
    for (const some of [["low"], MOUTHS]) { const own = events.filter((e) => some.includes(players[e.p])); own.forEach((e, i) => { if (i && e.f < own[i - 1].f + own[i - 1].n - 0.03 * RATE) faults.push(`${k.name} ${n}: two of ${some} at ${(e.f / RATE).toFixed(1)} s`); }); }
  }
  none(faults);
});

/** Who holds a note a semitone from somebody else's for a beat, in whatever octave. */
const rubs = ({ events, players, perBeat }) => {
  const held = events.filter((e) => e.midi !== undefined && e.n >= 0.98 * perBeat), out = [];
  held.forEach((a, i) => { for (let j = i + 1; j < held.length && held[j].f < a.f + a.n; j++) { const b = held[j]; if (a.p !== b.p && [1, 11].includes(Math.abs(a.midi - b.midi) % 12) && Math.min(a.f + a.n, b.f + b.n) - b.f >= 0.98 * perBeat) out.push(`${players[a.p]} ${a.midi} and ${players[b.p]} ${b.midi} at ${(b.f / RATE).toFixed(1)} s`); } });
  return out;
};
test("nobody holds a note a semitone from another's for a beat", () => {
  none(SONGS.flatMap(({ n, k, score }) => rubs(score).map((x) => `${k.name} ${n}: ${x}`)));
  assert.equal(rubs({ perBeat: 100, players: ["low", "tune"], events: [{ p: 0, midi: 33, f: 0, n: 200 }, { p: 1, midi: 70, f: 50, n: 150 }] }).length, 1);
  const scene = placed({ bars: 1, over: chords`VI`, tune: notes`5:4`, bed: chords`VI` }, { key: "a minor", mouths: MOUTHS, octaves: { tune: 4, bed: 4 } });
  assert.deepEqual([scene.tune.events[0].degree, scene.bed.events[0].chord], [5, [8, 10]]);
});

test("under it one wub does not let go: over borders, for ten bars and more, slower and faster; and scenes are of many lengths", () => {
  const faults = [], lengths = [];
  for (const { n, k, made, scenes } of SONGS) {
    const form = [...made.form()], lines = new Set(form.map((x) => x.wub).filter(Boolean)), breaths = [...lines].flatMap((line) => line.events.reduce((all, e, i) => { if (!i || e.how.rate.from < line.events[i - 1].how.rate.from) all.push([e]); else all.at(-1).push(e); return all; }, [])).map((all) => (all.at(-1).at.plus(all.at(-1).dur) - all[0].at) / 4);
    if (!(Math.max(...breaths) >= 10) || breaths.length < 3) faults.push(`${k.name} ${n}: breaths of ${breaths.map((x) => x.toFixed(1)).join(" ")} bars`);
    for (const line of lines) if (line.events.reduce((sum, e) => sum + Number(e.dur), 0) < 0.5 * line.len) faults.push(`${k.name} ${n}: he is silent for the better part of ${line.len} beats`);
    if (![...lines].some((line) => form.filter((x) => x.wub === line).length > 2)) faults.push(`${k.name} ${n}: he goes over no two borders`);
    lengths.push(...scenes.filter((x) => x.name !== "rush").map((x) => x.bars));
  }
  none(faults);
  assert.ok(new Set(lengths).size >= 8 && lengths.filter((x) => x % 4).length > 0.4 * lengths.length, `${[...new Set(lengths)]}, ${lengths.filter((x) => x % 4).length} of ${lengths.length} not of four`);
});

test("a song lasts two minutes and more, and has a quiet place in which there is a chord and somebody far off", () => {
  none(SONGS.filter(({ score }) => score.sounding < 115 * RATE || score.sounding > 200 * RATE).map(({ n, k, score }) => `${k.name} ${n}: ${(score.sounding / RATE).toFixed(0)} s`));
  none(SONGS.flatMap(({ n, k, scenes }) => { const x = scenes.find((x) => x.name === "quiet"), who = x && [...new Set(x.events.map((e) => e.who))].filter((w) => !["bed", "other"].includes(w)); return !x ? [`${k.name} ${n} has none`] : who.length ? [`${k.name} ${n}: ${who}`] : []; }));
  none(SONGS.filter(({ scenes }) => { const size = (x) => new Set(x.events.map((e) => (MOUTHS.includes(e.who) ? "growl" : e.who))).size, great = scenes.find((x) => x.name === "all of it"); return scenes.some((x) => x !== great && size(x) >= size(great)); }).map(({ n, k }) => `${k.name} ${n}: all of it is not all of it`));
});

test("a hundred songs growl a hundred things, and none says the same in all its drops", () => {
  const first = SONGS.map(({ scenes }) => MOUTHS.map((w) => said(scenes.find((x) => x.name === "drop").form[w])).join("/"));
  assert.equal(new Set(first).size, SONGS.length);
  none(SONGS.filter(({ scenes }) => { const all = scenes.filter((x) => x.name === "drop").map((x) => join(MOUTHS.map((w) => x.form[w]))).map(said); return new Set(all).size < all.length; }).map(({ n, k }) => `${k.name} ${n}`));
});

test("each stands in a space of his own; at the first rush and the last a word is thrown, and as the floor comes down nothing rings", () => {
  for (const what of ["room", "wall"]) assert.equal(new Set(CHARACTERS.map(({ space }) => space[what].slice(0, 3).join())).size, CHARACTERS.length, `two have one ${what}`);
  const faults = [];
  for (const { n, k, scenes } of SONGS) {
    const falls = scenes.filter((x) => x.move?.wall && x.name !== "rush"), no = (what) => faults.push(`${k.name} ${n}: ${what}`);
    if (falls.length !== 2 || falls[0].bar !== 8 || scenes.filter((x) => x.move).length > 5) no(`the desk is played in ${scenes.filter((x) => x.move).map((x) => x.name)}`);
    for (const x of falls) {
      const up = scenes[scenes.indexOf(x) - 1];
      if (up.name !== "rush" || !(up.move.dub.again.at(-1) > 1) || !Object.values(up.move).some((m) => m.dub?.some((dB) => dB > -20))) no(`nothing is thrown before bar ${x.bar + 1}`);
      if (up.move.room.level.at(-1) !== -60 || !["room", "wall", "echo", "dub"].every((who) => x.move[who].level[0] === -60)) no(`something rings on in bar ${x.bar + 1}`);
    }
  }
  none(faults);
});
