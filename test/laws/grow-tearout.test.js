// Tearout: one throat that breathes over all borders, three that talk over him and never say a bar twice, and feet that know where the one is.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, notes, rest } from "../../music/phrase.js";
import { random } from "../../music/random.js";
import { perform, readKey, write } from "../../music/song.js";
import { MANNERS, TONGUE, cried, cries, heard, owned, restless, sentence } from "../../music/tearout.js";
import tearout, { CHARACTERS, decided } from "../../songs/tearout.js";
import { spans } from "../lab/spans.js";

const THROATS = ["throat", "mouth", "jaw"], LOUD = /drop|one breath|all at once/;
const SONGS = Array.from({ length: 108 }, (_, i) => {
  const n = i + 1, made = write(tearout, `tearout/${n}`), score = perform(made), at = (e) => { const x = score.sections.findLast((s) => s.f <= e.f + 200); return 4 * x.bar + ((e.f - x.f) * 4 * x.bars) / x.n; };
  return { n, ...decided(random(`tearout/${n}`)), made, score, events: score.events.map((e) => ({ ...e, who: score.players[e.p], at: at(e), long: e.n / score.perBeat })) };
});
/** Nothing is wrong, or all that is. */
const none = (faults) => assert.equal(faults.length, 0, `${faults.length}: ${faults.slice(0, 40).join("; ")}`);
const nights = (c) => [c, ...c.takes], said = (line) => line.events.map((e) => `${e.at}${e.degree}/${e.dur}`).join();
const loud = ({ score }) => score.sections.filter((s) => LOUD.test(s.name));

test("twelve of them on three nights: another cry, other feet, another way, another breath and another tune on each; and each in a space of his own", () => {
  assert.equal(CHARACTERS.length, 12);
  for (const c of CHARACTERS) for (const part of [(x) => said(x.cry), (x) => x.kick, (x) => x.hat, (x) => x.route, (x) => JSON.stringify(x.breath), (x) => x.tune]) assert.equal(new Set(nights(c).map(part)).size, 3, c.name);
  assert.equal(new Set(CHARACTERS.flatMap((c) => nights(c).map((x) => said(x.cry)))).size, 36);
  for (const what of ["room", "wall"]) assert.equal(new Set(CHARACTERS.map(({ space }) => space[what].slice(0, 3).join())).size, 12, `two have one ${what}`);
  for (const c of CHARACTERS) for (const { kick, cry } of nights(c)) {
    const bars = kick.split(" ");
    assert.ok([3, 5].includes(bars.length) && bars.every((b) => b.length === 16 && b[0] === "X" && b[8] === "-"), `${c.name}: ${kick}`);
    assert.ok(cry.len >= 3 && cry.len <= 9 && cry.events.some((e) => e.dur >= 3 / 2), c.name);
  }
});

test("a cry becomes others and stays one, and who judges throws out what is none", () => {
  const cry = notes`^1:3/2*2 ^1:1/4@bite ^3:1/4@bite ^5:2*3@fall ^4:1`;
  for (let i = 0; i < 20; i++) {
    const life = cries(random(`cry ${i}`), cry);
    assert.ok(life.length > 7 && new Set(life.map(heard)).size === life.length, `it stands still, or goes to and fro: ${new Set(life.map(heard)).size} of ${life.length}`);
    assert.ok(life.some((x) => !(Number(x.len) % 4 === 0)));
    for (const { events, len } of life) for (const t of [len, ...events.flatMap((e) => [e.at, e.dur])]) assert.ok(12 % t.d === 0, `${t} beats cannot be written down`);
  }
  for (const bad of [notes`^1:1`, notes`^1:1/4`.loop(16), notes`^1:20`]) assert.ok(cried(bad.with({ m: 0 })) < cried(cry.with({ m: 0 })) - 1);
  assert.ok(MANNERS.length > 8);
  for (const { make } of Object.values(TONGUE)) assert.equal(make({}, rest(3), 1).events.length, 0, "nothing said, and something done to it");
  const own = Array.from({ length: 60 }, (_, i) => owned(random(`own ${i}`), cry));
  assert.ok(own.every((x) => x.len.is(cry.len) && x.events.length === cry.events.length && x.events[0].at.is(0)));
  assert.ok(new Set(own.map(said)).size > 15, `${new Set(own.map(said)).size} ways to have one cry`);
});

test("whoever would say a bar as it was said just before, does not: another does", () => {
  const where = { key: "a minor", way: chords`i` }, bars = (x) => x.bars().map((b) => b.events.map((e) => `${e.at} ${e.degree} ${e.m}`).join());
  for (const line of [notes`^1:1 -:3`, notes`^1:4`, notes`^5:1/2 ^1:1/2 -:3`, notes`-:2 ^1:2 | ^1:4`]) {
    const said = bars(restless(line.with({ m: 0 }).loop(48), where));
    assert.ok(said.every((x, i) => !i || !x || x !== said[i - 1]), said.join(" | "));
  }
  // (Two degrees that are one note are one; and who says something else is left alone.)
  assert.deepEqual(restless(notes`^8:1 -:3 | ^1':1 -:3 | ^5:1 -:3`.with({ m: 0 }), where).events.map((e) => e.m), [0, 1, 0]);
});

test("a sentence is as long as it is asked to be, and one voice at a time", () => {
  for (let i = 0; i < 40; i++) {
    const rand = random(`says ${i}`), beats = rand.int(12, 90), { line } = sentence(rand, cries(rand, notes`^1:3/2*2 ^5:2*3 ^4:1/2@bite ^3:1`), beats, { manner: () => ({ roar: 2, spit: 2, hole: 1 }) });
    assert.ok(line.len.is(beats), `${line.len} and not ${beats}`);
    assert.ok(line.events.every((e, j, all) => !j || e.at >= all[j - 1].at.plus(all[j - 1].dur)));
  }
});

test("the great one takes a breath of sixteen bars and more in every song, others of five and more, and they do not begin where a scene does", () => {
  const faults = [];
  for (const { n, k, made, score } of SONGS) {
    // (A breath and its curve are one: of the two the measure names whichever comes last. What a fader does is none.)
    const own = spans(made, ["maw"]).spans.filter((x) => !["sweep", "level"].includes(x.what)), longs = own.map((x) => x.bars), borders = new Set(score.sections.map((x) => x.bar)), free = own.filter((x) => x.a && !borders.has(x.a));
    if (longs[0] < 16) faults.push(`${k.name} ${n}: ${longs[0].toFixed(1)} bars at the most`);
    if (longs.filter((x) => x >= 5).length < 3) faults.push(`${k.name} ${n}: ${longs.map((x) => x.toFixed(1))}`);
    if (free.length < 3) faults.push(`${k.name} ${n}: he breathes with the scenes, ${free.length} times not`);
  }
  none(faults);
});

test("nobody who talks says a bar twice running, and most of what is said begins off the grid of four bars", () => {
  const faults = [], starts = [];
  for (const { n, k, events, score } of SONGS) {
    const talk = events.filter((e) => THROATS.includes(e.who));
    for (const s of loud({ score })) {
      const bars = Array.from({ length: s.bars }, (_, b) => talk.filter((e) => e.at >= 4 * (s.bar + b) - 0.05 && e.at < 4 * (s.bar + b) + 3.95).map((e) => `${Math.round(8 * (e.at - 4 * (s.bar + b)))} ${e.midi} ${e.who}`).join());
      bars.forEach((x, b) => { if (b && x && x === bars[b - 1]) faults.push(`${k.name} ${n}, bar ${s.bar + b + 1}`); });
    }
    talk.forEach((e, i) => { if (e.long >= 4 || (i && e.at - talk[i - 1].at - talk[i - 1].long >= 1)) starts.push(e.at); });
  }
  none(faults);
  const off = starts.filter((at) => Math.abs(at / 16 - Math.round(at / 16)) > 0.01).length / starts.length;
  assert.ok(off > 0.8, `${Math.round(100 * off)}% begin off the grid`);
});

test("wherever it is loud one can nod: a kick on every one, a snare on every three; and it begins to be before the seventeenth bar", () => {
  const faults = [];
  for (const { n, k, events, score } of SONGS) {
    const hit = (who, name, at) => events.some((e) => e.who === who && e.hit === name && Math.abs(e.at - at) < 0.12);
    for (const s of loud({ score })) for (let b = s.bar; b < s.bar + s.bars; b++) if (!hit("drums", "kick", 4 * b) || !hit("hands", "snare", 4 * b + 2)) faults.push(`${k.name} ${n}, bar ${b + 1}`);
    if (loud({ score })[0].bar > 16) faults.push(`${k.name} ${n}: it gives way at bar ${loud({ score })[0].bar + 1}`);
    const share = loud({ score }).reduce((sum, s) => sum + s.bars, 0) / score.bars;
    if (share < 0.45) faults.push(`${k.name} ${n}: ${Math.round(100 * share)}% of it is loud`);
  }
  none(faults);
});

test("nothing is under 41 Hz, no throat under 65, and nobody out of reach; a song is two minutes and more and is quiet somewhere", () => {
  const faults = [];
  for (const { n, k, events, score, made } of SONGS) {
    for (const [who, low, high] of [["maw", 28, 60], ...THROATS.map((x) => [x, 36, 74]), ["tune", 40, 108], ["bed", 30, 100]]) for (const e of events) if (e.who === who && e.midi !== undefined) {
      const sinks = Math.min(0, e.bend ?? 0, ...(e.how?.glide?.points ?? []));
      if (e.midi + sinks < low - 0.01 || e.midi > high) faults.push(`${k.name} ${n}, ${who}: ${e.midi} going ${sinks}`);
    }
    if (score.sounding < 110 * score.rate || score.sounding > 200 * score.rate) faults.push(`${k.name} ${n}: ${(score.sounding / score.rate).toFixed(0)} s`);
    if (!score.sections.some((s) => s.heat <= 0.4) || !readKey(made.key)) faults.push(`${k.name} ${n} is never quiet`);
  }
  none(faults);
});

test("a hundred songs say a hundred things", () => {
  assert.equal(new Set(SONGS.map(({ events }) => events.filter((e) => THROATS.includes(e.who)).map((e) => `${Math.round(4 * e.at)}:${e.midi}`).join())).size, SONGS.length);
});
