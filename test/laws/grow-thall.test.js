// Thall that rewrites itself: a riff is a program, each step of it can be followed, and the band is one body.
import { test } from "node:test";
import assert from "node:assert/strict";
import { rewritten } from "../../music/grow.js";
import { asked } from "../../players/dsp.js";
import { REACH, STROKES, reworked, TURNS, dropped, heard, kin, nods, played, seeded, strange } from "../../music/thall.js";
import { spans } from "../lab/spans.js";
import { sent } from "../../music/desk.js";
import { barOf } from "../../engine/bars.js";
import { Renderer } from "../../engine/render.js";
import { chordAt } from "../../music/phrase.js";
import { random, turns } from "../../music/random.js";
import { perform, pitch, readKey, write } from "../../music/song.js";
import thall, { CHARACTERS, material, taken } from "../../songs/thall.js";

// (As many as there are until a character has the same night again.)
const MANY = 108, numbers = Array.from({ length: MANY }, (_, i) => i + 1);
const lived = numbers.map((n) => material(random(`thall/${n}`))), scenes = numbers.map((n) => [...write(thall, `thall/${n}`).form()]);
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
const at = (line, test = () => true) => [...new Set(line.events.filter(test).map((e) => Math.round(4 * e.at)))].sort((a, b) => a - b);

test("text says how far a string goes", () => {
  assert.deepEqual(played("0-^^3-__6~0.V---").events.map((e) => [Number(e.at), Number(e.dur), e.semis, e.bend, !!e.slide]), [[0, 1, 0, 2, false], [1, 1, 3, -4, false], [2, 0.5, 6, undefined, true], [2.5, 0.25, 0, undefined, false], [3, 1, 0, -12, false]]);
  assert.deepEqual(heard("0-x.3--^").map((e) => [e.at, e.long, e.fret, e.mute, e.bend]), [[0, 2, 0, false, 0], [2, 1, 0, true, 0], [4, 4, 3, false, 1]]);
});

test("whatever is done to a riff, it is eight bars, and its cell can be held in the head", () => {
  const rand = random("programs");
  for (let i = 0; i < 1500; i++) {
    let term = "seed";
    const seed = seeded(rand.fork(i % 30), { long: 5 + (i % 9), busy: i % 2 ? 0.42 : 0.22 });
    for (let k = 0; k < 7; k++) term = rewritten(rand, term, rand.pick(STROKES), TURNS) ?? term;
    const make = (t) => (typeof t === "string" ? seed : TURNS[t[0]].make(null, ...t.slice(1).map((x, k) => (k < TURNS[t[0]].terms ? make(x) : x))));
    const x = make(term), said = JSON.stringify([seed.cell, term]);
    assert.equal(x.text.length, 128, said);
    assert.ok(x.cell.length >= 4 && x.cell.length <= 24 && heard(x.cell)[0].at === 0, said);
    assert.match(x.text, /^[0-9a-nsxV][-0-9a-nsxV.^_~]*$/, said);
    for (const e of heard(x.text)) assert.ok(Math.abs(e.bend) <= 12 && e.fret <= 24, said);
  }
});

test("each step can be followed, and the last is far from the first", () => {
  for (const [i, x] of lived.entries()) for (const [life, most] of [[x.slow, 0.34], [x.rush, 0.5], [x.late, 0.46], [x.left, 0.5]]) {
    life.slice(1).forEach((step, k) => assert.ok(strange(step.line, life[k].line) <= most + 1e-9, `song ${i + 1}: ${step.by}`));
  }
  for (const [i, x] of lived.entries()) for (const step of x.slow.slice(1)) if (step.by) assert.ok(step.by !== "comes home" && strange(step.line, x.seed) >= 0.05, `song ${i + 1}: a scene for nothing, ${step.by}`);
  // (Of one character it never breaks, and goes less far.)
  assert.ok(mean(lived.map((x) => strange(x.seed, x.late.at(-1).line))) > 0.45);
  const still = lived.flatMap((x) => [x.slow, x.rush, x.late, x.left].flatMap((life) => life.slice(1)));
  assert.ok(mean(still.map((x) => (x.by ? 0 : 1))) < 0.08, "it seldom stands still");
});

test("a hundred songs end in a hundred places", () => {
  const last = lived.map((x) => x.left.at(-1).line), became = lived.map((x) => x.late.at(-1).line);
  assert.ok(new Set(became.map((x) => x.text)).size === MANY && new Set(last.map((x) => x.text)).size >= 98);
  assert.ok(mean(became.map((x, i) => strange(x, became[(i + 1) % MANY]))) > 0.6);
});

test("what is left is the riff itself with most of it gone", () => {
  for (const [i, x] of lived.entries()) {
    const riff = x.late.at(-1).line, bare = x.left[0].line;
    assert.equal(kin(bare, riff), 1, `song ${i + 1}`);
    // (Of two strokes none can go.)
    if (heard(riff.cell).length > 2) assert.ok(heard(bare.text.slice(0, 48)).length < heard(riff.text.slice(0, 48)).length, `song ${i + 1}`);
  }
  assert.ok(new Set(lived.map((x) => x.left[0].line.cell)).size >= 90, "and no two songs leave the same");
  assert.ok(mean(lived.map((x) => (heard(x.left.at(-1).line.cell).some((e) => e.fret > 0 && e.fret < 12) ? 1 : 0))) > 0.95, "there is still something to hum");
  assert.ok(mean(lived.map((x) => kin(x.left.at(-1).line, x.late.at(-1).line))) > 0.6, "and one still knows it");
});

test("who judges throws out what is random, what is a machine and what is a wall", () => {
  const rand = random("planted");
  let better = 0;
  for (const x of lived) {
    const want = { busy: x.c.busy }, own = nods(x.late.at(-1).line.text, want);
    // As many strokes of the same kinds, anywhere.
    const said = heard(x.seed.text.slice(0, 48)).map((e) => e.said), chance = () => { const all = [...said, ...Array(48 - said.join("").length).fill(".")]; return rand.shuffle(all).join("") + rand.shuffle(all).join("").padEnd(80, "."); };
    for (let k = 0; k < 10; k++) if (own > nods(chance(), want)) better++;
    for (const dull of ["0---", "0-", "x", "0-------", "."]) assert.ok(own > nods(dull.repeat(128 / dull.length), want), `${x.late.at(-1).line.cell} is worse than ${dull}`);
  }
  assert.ok(nods("0--x6".repeat(26).slice(0, 128), { busy: 0.5 }) < mean(lived.map((x) => nods(x.seed.text, { busy: x.c.busy }))) - 0.4, "three strokes round and round are no riff");
  assert.ok(better / (10 * MANY) > 0.95, `better than ${better} of ${10 * MANY} random riffs`);
});

test("guitars, bass and feet are one body, all song long", () => {
  for (const [i, all] of scenes.entries()) for (const x of all) if (x.riff && x.bass) {
    const where = `song ${i + 1}, ${x.name}`, struck = at(x.bass);
    // (Where the riff goes with the chords the other guitar may hold them; and one band has no other.)
    const holds = x.wall?.events.length > 0 && x.wall.events.every((e) => e.dur >= 4 && e.at % 4 === 0), guitars = new Set([...at(x.riff), ...(holds || !x.wall ? [] : at(x.wall))]);
    if (x.sub) assert.deepEqual(at(x.sub), struck, where);
    assert.deepEqual([...guitars].filter((k) => !struck.includes(k)), [], where);
    for (const k of struck) assert.ok(guitars.has(k), `${where}: the bass is alone at ${k}`);
    const neck = new Set([x.riff, x.wall].filter(Boolean).flatMap((line) => at(line, (e) => e.semis > 15)));
    const { c } = lived[i], kicks = x.drums.events.filter((e) => e.hit === "kick"), own = struck.filter((k) => !neck.has(k)), more = kicks.filter((e) => !own.includes(Math.round(4 * e.at)));
    assert.deepEqual(own.filter((k) => !kicks.some((e) => Math.round(4 * e.at) === k)), [], where);
    // (Feet that run do so under a tune, and softer than any stroke of the riff.)
    if (more.length) assert.ok(c.runs && x.lead && more.every((e) => kicks.every((o) => more.includes(o) || o.vel > e.vel)), `${where}: feet of nobody's`);
    if (c.low === "dry") assert.ok(!x.sub, `${where}: a sine under a bass that is to stand alone`);
  }
});

test("one guitar is down there, and it does not stay under its lowest string", () => {
  for (const [i, all] of scenes.entries()) for (const x of all) if (x.riff) {
    const where = `song ${i + 1}, ${x.name}`, low = new Set(x.riff.events.map((e) => String(e.at)));
    for (const e of x.riff.events) assert.ok(e.semis + (e.bend ?? 0) >= -5 || e.dur <= 3 / 4, `${where}: ${e.bend} for ${e.dur}`);
    if (x.wall?.events.some((e) => e.dur < 4)) for (const e of x.wall.events) assert.ok(e.oct === 1 || !low.has(String(e.at)), `${where}: two at ${e.at}`);
  }
});

test("where nobody sings and it is not dry a guitar far off haunts the riff, from its first scene on", () => {
  for (const [i, all] of scenes.entries()) {
    const { c, breaks, form } = lived[i];
    if (c.dry || c.over?.includes("lead")) continue;
    for (const [k, x] of all.entries()) if (["seed", "whole"].includes(form[k])) assert.ok(x.riff?.events.length && x.far?.events.length, `song ${i + 1}, ${x.name}: only the riff (${breaks})`);
  }
});

test("a hand that rubs does so an octave up, on one stroke in four at most, and the riff itself stays clean", () => {
  let bitten = 0, all = 0;
  for (const [i, { c }] of lived.entries()) if (c.second === "rubs") {
    all++;
    let one = false;
    for (const x of scenes[i]) if (x.riff && x.wall) {
      // (What the riff itself has up there is one stroke, and no octave under it.)
      const sour = x.wall.events.filter((e) => (e.semis === 13 || e.semis === 6) && x.wall.events.some((o) => o.at.is(e.at) && o.semis === 12));
      assert.ok(sour.length <= x.riff.events.length / 4, `song ${i + 1}, ${x.name}: ${sour.length} of ${x.riff.events.length}`);
      assert.ok(sour.every((e) => e.oct === 1 && e.dur >= 1 / 2 && !e.bend), `song ${i + 1}, ${x.name}`);
      one ||= sour.length > 0;
    }
    if (one) bitten++;
  }
  assert.ok(all > 0 && bitten >= 0.9 * all, `${bitten} of ${all} songs`);
});

test("the bass is no more than five decibels under the riff, and all who are down there make room for the kick alone", () => {
  for (let n = 1; n <= MANY; n++) {
    const { players } = write(thall, `thall/${n}`), { riff, bass } = players;
    assert.ok(riff.level - bass.level <= 5, `song ${n}: ${riff.level} and ${bass.level}`);
    for (const who of ["riff", "wall", "bass", "sub"]) if (players[who]) assert.ok(players[who].duck.by === "kick" && players[who].duck.under <= 150, `song ${n}: ${who}`);
  }
});

test("the riff is dead dry, who is far off is only in the endless, and no two bands have the same behind them", () => {
  const seen = new Set();
  for (let n = 1; n <= MANY; n++) {
    const { players, desk, kind } = write(thall, `thall/${n}`), where = `song ${n}, ${kind}`;
    for (const who of ["riff", "bass", "sub"]) if (players[who]) for (const name of Object.keys(desk)) assert.ok((sent(players[who], name) ?? -60) <= -50, `${where}: ${who} is in the ${name}`);
    if (players.far) assert.ok(sent(players.far, "endless") >= -10 && sent(players.far, "room") <= -50, where);
    assert.ok(desk.endless.over === 500 && desk.endless.under === 3000, where);
    if (n <= 12) seen.add(JSON.stringify([desk.endless, desk.room]));
    if (!lived[n - 1].c.dry) assert.ok(desk.endless.seconds >= 7, `${where}: ${desk.endless.seconds} s is an end`);
  }
  assert.equal(seen.size, 12);
});

test("nobody is dry who is not meant to be: whoever asks for a room or an echo of his own has it", () => {
  for (let n = 1; n <= 36; n++) {
    const { players, desk } = write(thall, `thall/${n}`);
    assert.ok(desk.room && desk.echo, `song ${n}`);
    for (const [who, p] of Object.entries(players)) if (!["riff", "bass", "sub"].includes(who)) assert.ok(Object.keys(desk).some((name) => (sent(p, name) ?? -60) > -50), `song ${n}: ${who} is bone dry`);
  }
});

test("a stop leaves only the trail of the riff, and the stroke after it cuts that dead", () => {
  let heard = 0;
  for (let n = 1; n <= 12; n++) {
    const made = write(thall, `thall/${n}`), score = perform(made), i = scenes[n - 1].findIndex((x, k, all) => x.gap && x.riff && !x.far && all[k + 1] && !all[k + 1].far);
    if (i < 0) continue;
    const s = score.sections[i], next = score.sections[i + 1], long = ((s.f + s.n - score.at[s.bar + s.bars - 1]) / 4) * scenes[n - 1][i].gap, stops = Math.round(next.f - long), d = new Renderer(score, made, stops - 48000);
    d.master = { run() {} };
    const [L, R] = [new Float32Array(48000 + Math.round(long)), new Float32Array(48000 + Math.round(long))], power = (a, b) => { let sum = 0; for (let k = Math.round(a); k < b; k++) sum += L[k] ** 2 + R[k] ** 2; return 10 * Math.log10(sum / (b - a) + 1e-15); };
    d.fill(L, R);
    const left = power(48000 + long / 2, L.length - 200) - power(0, 40000);
    assert.ok(left > -45 && left < -6, `song ${n}: ${left} dB are left`);
    assert.deepEqual(score.sections[i + 1].move.endless.level, [-60], `song ${n}`);
    heard++;
  }
  assert.ok(heard >= 5, `${heard} songs stop`);
});

test("under the riff one note lies for many bars, over borders, and scenes are not all of four and eight", () => {
  const bad = [];
  let [off, all] = [0, 0];
  for (let n = 1; n <= MANY; n++) {
    const made = write(thall, `thall/${n}`), { kind, c } = lived[n - 1], where = `song ${n}, ${kind}`, { spans: long, sections } = spans(made, ["riff", "under"]), score = perform(made);
    if (!(long[0].bars >= 10)) bad.push(`${where}: at most ${long[0].bars} bars`);
    const held = score.events.filter((e) => score.players[e.p] === "under");
    // (Bars by where they lie: in some scenes they are shorter.)
    if (held.filter((e) => barOf(score.at, e.f + e.n) - barOf(score.at, e.f) > 4.9).length < (c.dry ? 2 : 3)) bad.push(`${where}: ${held.length} notes`);
    if (!held.some((e) => score.sections.some((x) => e.f < x.f - 4800 && e.f + e.n > x.f + 4800))) bad.push(`${where}: it stops at every border`);
    off += sections.off4; all += sections.total;
  }
  assert.deepEqual(bad, []);
  assert.ok(off > 0.4 * all, `${off} of ${all} scenes begin off the grid`);
});

test("what lies under a song whose bars are not all alike begins and ends where it should", () => {
  const wrong = [];
  let some = 0;
  for (let n = 1; n <= MANY; n++) {
    const made = write(thall, `thall/${n}`), sections = [...made.form()], i = sections.findIndex((s) => s.meter);
    if (i < 0) continue;
    some++;
    const score = perform(made), { at, players } = score, own = score.events.filter((e) => players[e.p] === "under"), odd = score.sections[i], near = (f, bar) => Math.abs(f - at[bar]) < 0.02 * score.rate;
    // (The second howl is there from five bars before the scene of seven eighths until eleven after it began, or until a bar before the end.)
    const last = Math.min(odd.bar + 11, score.bars - 1), second = own.filter((e) => e.f >= at[odd.bar - 5] - 0.02 * score.rate);
    if (!second.length || !near(second[0].f, odd.bar - 5) || !near(second.at(-1).f + second.at(-1).n, last)) wrong.push(`${n}: ${second.map((e) => `${barOf(at, e.f).toFixed(2)} to ${barOf(at, e.f + e.n).toFixed(2)}`).join(", ")}, not bar ${odd.bar - 5} to ${last}`);
    for (const e of own) if (!at.some((_, bar) => near(e.f, bar))) wrong.push(`${n}: a note begins in the middle of a bar, at ${barOf(at, e.f).toFixed(2)}`);
  }
  assert.equal(some, 9);
  assert.deepEqual(wrong, []);
});

test("what lies under a song is a semitone from no chord it lies on for as long as a beat", () => {
  const wrong = [];
  let [bars, hijaz] = [0, 0];
  for (let n = 1; n <= MANY; n++) {
    const made = write(thall, `thall/${n}`), sections = [...made.form()], score = perform(made), { at } = score, own = score.events.filter((e) => score.players[e.p] === "under"), key = readKey(made.key), bad = [];
    for (const [k, s] of score.sections.entries()) {
      // (Where no chord sounds and the riff stays at home there is only that.)
      if (!lived[n - 1].c.go && !sections[k].bed) continue;
      const meter = s.meter ?? score.meter;
      for (let beat = 0; beat < s.bars * meter; beat++) {
        const bar = Math.floor(beat / meter), from = at[s.bar + bar], long = (at[s.bar + bar + 1] - from) / meter, f = from + (beat - bar * meter) * long, chord = chordAt(sections[k].over, beat);
        // (Who holds a note over all of this beat; to be a little late is no rub.)
        for (const e of own) if (e.f < f + 0.2 * long && e.f + e.n > f + 0.9 * long) {
          if (beat % meter === 0) bars++;
          for (const d of chord) if ([1, 11].includes((((e.midi - pitch(key, d, 3)) % 12) + 12) % 12)) bad.push(`${e.midi} against ${d} of ${chord} in bar ${s.bar + bar + 1}`);
        }
      }
    }
    if (made.key.endsWith("hijaz")) hijaz++;
    if (bad.length) wrong.push(`${n}, ${made.key}, ${lived[n - 1].kind}: ${bad.length} beats, first ${bad[0]}`);
  }
  assert.ok(bars > 1000 && hijaz > 5, `${bars} bars, ${hijaz} songs in hijaz`);
  assert.deepEqual(wrong, []);
});

test("a song's character goes by its number: neighbours never share one, all are reached, and none is another's band", () => {
  const names = Object.keys(CHARACTERS), kinds = lived.map((x) => x.kind);
  assert.deepEqual(kinds.flatMap((kind, i) => (i && kind === kinds[i - 1] ? [i + 1] : [])), [], "a song with the character of the one before");
  assert.deepEqual([...new Set(kinds.slice(0, names.length))].sort(), [...names].sort());
  assert.ok(names.includes(material(random("somebody")).kind), "who has no number is somebody too");
  // Who plays, on what and through which amp, as one hears it before any riff.
  const bands = names.map((name, i) => { const { players } = write(thall, `thall/${i + 1}`); return ["drums", "riff", "wall"].map((who) => players[who] && JSON.stringify(asked.get(players[who].make).given[0])).join(); });
  assert.equal(new Set(bands).size, names.length, bands.join(" | "));
});

/** All the nights a character can have: each take of each part with each of the others. */
const NIGHTS = [0, 1, 2].flatMap((beat) => [0, 1, 2].flatMap((way) => [0, 1, 2].map((voice) => ({ beat, way, voice }))));
const PARTS = ["beat", "way", "voice"];

test("every take of a part fits every take of the others: the riff by the second scene, somewhere quiet, and nobody sent for who is not there", () => {
  for (const name of Object.keys(CHARACTERS)) for (const night of NIGHTS) {
    const c = taken(name, night), where = `${name}, ${JSON.stringify(night)}`;
    for (const form of c.forms.map((x) => x.split(" "))) {
      assert.ok(form.indexOf("seed") >= 0 && form.indexOf("seed") <= 1, `${where}: ${form}`);
      assert.ok(form.some((x) => ["fog", "choir", "remembers", "hush", "alone", "off"].includes(x)), `${where}: ${form}`);
      if (c.second === "silent") assert.ok(!form.includes("twin") && !form.includes("sings"), `${where}: there is one guitar`);
      if (c.second === "drones") assert.ok(!form.includes("twin"), `${where}: who holds chords finishes nobody's bars`);
    }
    if (c.second === "drones" || c.over?.includes("lead")) assert.ok(c.go, `${where}: what is held or sung over a riff that does not go with the chords is sour`);
    if (c.runs) assert.ok(c.over?.includes("lead"), `${where}: feet run only under a tune`);
  }
});

test("a character's three nights are three songs, and no two songs of a hundred and eight have all in common", () => {
  const beat = (c) => JSON.stringify([c.snare.split(" "), c.hand.loop(32).events.map((e) => [`${e.at}`, e.hit])]), seen = new Map();
  for (const name of Object.keys(CHARACTERS)) {
    const all = [0, 1, 2].map((k) => taken(name, { beat: k, way: k, voice: k }));
    for (const [what, of] of Object.entries({ beat, opening: (c) => c.forms[0].split(" ")[0], form: (c) => c.forms[0] })) assert.equal(new Set(all.map(of)).size, 3, `${name}: two nights with one ${what}`);
    for (const c of all) { const both = `${beat(c)} ${c.turns ?? 4}`; assert.ok(!seen.has(both), `${name} has the drums and the chords' pace of ${seen.get(both)}`); seen.set(both, name); }
  }
  for (let n = 1; n <= 12; n++) assert.deepEqual(turns(n), { beat: 0, way: 0, voice: 0 });
  for (let a = 1; a <= 108; a++) for (let b = a + 12; b <= 108; b += 12) {
    const shared = PARTS.filter((part) => turns(a)[part] === turns(b)[part]).length;
    assert.ok(shared < 3 && (b - a !== 36 || shared <= 1), `${a} and ${b} share ${shared}`);
  }
});

/** Whether all are there that a character has: guitars, bass, feet, snare and a hand that keeps time. */
const whole = (x, c) => x.heat >= 0.9 && ["riff", "bass", "drums", ...(c.second === "silent" ? [] : ["wall"]), ...(c.low === "dry" ? [] : ["sub"])].every((who) => x[who]) && [["kick"], ["snare"], ["ride", "hat", "china", "crash", "tom", "floor", "foot"]].every((some) => x.drums.events.some((e) => some.includes(e.hit)));
/** Where that comes too late, or in fewer than sixty bars of a hundred, or not for eight bars on end with a stroke of the riff in each. */
function missing(all, n, c) {
  const bars = (list) => list.reduce((s, x) => s + x.bars, 0), first = all.findIndex((x) => whole(x, c) && x.bars >= 8 && x.riff.loop(32).bars().every((bar) => bar.events.length)), share = (bars(all.filter((x) => whole(x, c))) - all.filter((x) => whole(x, c) && x.gap >= 4).length) / bars(all);
  return [...(first < 0 || bars(all.slice(0, first)) > 8 ? [`song ${n}, ${lived[n - 1].kind}: the whole band ${first < 0 ? "never" : `from bar ${bars(all.slice(0, first)) + 1}`}`] : []), ...(share < 0.6 ? [`song ${n}, ${lived[n - 1].kind}: ${(100 * share).toFixed(0)} of 100 bars`] : [])];
}
test("the whole band is there by the ninth bar, for eight bars on end, and for most of a song", () => {
  assert.deepEqual(scenes.flatMap((all, i) => missing(all, i + 1, lived[i].c)), []);
  for (const who of ["bass", "sub", "wall"]) assert.ok(missing(scenes[0].map((x) => ({ ...x, [who]: null })), 1, lived[0].c).length, `nobody misses the ${who}`);
});

test("the snare stays where one nods", () => {
  for (const [i, all] of scenes.entries()) {
    const { c, kind } = lived[i], places = (text) => text.split(" ").map((bar) => [...bar].flatMap((x, k) => (x === "X" ? [k] : [])).join()), usual = places(c.snare), broken = places(c.broken?.snare ?? "--------X-------");
    for (const x of all) if (x.heat >= 0.95 && x.name !== "one blow") {
      const wants = ["it breaks", "what is left", "where the tune goes"].includes(x.name) ? broken : usual;
      x.drums.bars(x.meter ?? 4).forEach((bar, b) => assert.equal(at(bar, (e) => e.hit === "snare" && e.vel === 1).join(), wants[b % wants.length], `song ${i + 1}, ${kind}, ${x.name}, bar ${b + 1}`));
    }
  }
});

test("nobody leaves his range, and a song is as long as one", () => {
  for (const [i, x] of lived.entries()) for (const { line } of x.echoes.flat()) for (const e of line.events) assert.ok(e.degree >= REACH.far[0] && e.degree <= REACH.far[1], `song ${i + 1}: an echo at ${e.degree}`);
  for (const [i, all] of scenes.entries()) {
    for (const x of all) for (const who of ["far", "lead"]) for (const e of x[who]?.events ?? []) assert.ok(e.degree >= REACH[who][0] && e.degree <= REACH[who][1], `song ${i + 1}, ${x.name}: ${who} at ${e.degree}`);
    const made = write(thall, `thall/${i + 1}`), s = perform(made), tops = { far: 88, lead: made.players.lead?.octave > 3 ? 90 : 77, mouth: 60 };
    for (const e of s.events) { const who = s.players[e.p]; if (who in tops) assert.ok(e.midi <= tops[who] && e.midi >= 40, `song ${i + 1}: ${who} at ${e.midi}`); }
    const seconds = s.sounding / s.rate;
    assert.ok(seconds >= 80 && seconds <= 240, `song ${i + 1} lasts ${seconds} s`);
  }
});

test("what was done to a riff can be done again, elsewhere, twice, and two at once", () => {
  const life = ["seed", ["waits", "seed", 2], ["bends", ["waits", "seed", 2], 1, -1]].map((term, k) => ({ term, by: [null, "waits one longer", "bends"][k] }));
  const rules = reworked(life), of = (name) => rules.filter((r) => r.name === name).map((r) => r.to);
  assert.deepEqual(of("waits one longer, again"), [["waits", "?x", 2]]);
  assert.deepEqual(of("waits one longer, elsewhere"), [["waits", "?x", 3], ["waits", "?x", 4]]);
  assert.deepEqual(of("bends, twice over"), [["bends", ["bends", "?x", 1, -1], 1, -1]]);
  assert.deepEqual(of("waits one longer, and bends, in one breath"), [["bends", ["waits", "?x", 2], 1, -1]]);
  // Deep down in the program too; and what was only taken back is no rule.
  assert.deepEqual(reworked([{ term: ["eats", "seed", 1] }, { term: ["eats", ["rests", "seed", 3], 1], by: "leaves one out" }])[0].to, ["rests", "?x", 3]);
  assert.deepEqual(reworked([{ term: ["waits", "seed", 1] }, { term: "seed", by: "waits one longer, undone" }]), []);
});

test("rules are born, and what the riff has learnt the other hands do too", () => {
  const own = new Set(STROKES.map((r) => r.name)), shared = (life) => life.filter((x) => x.by && own.has(x.by)).length;
  assert.ok(mean(lived.map((x) => x.learnt.length)) > 2);
  assert.ok(mean(lived.map((x) => shared(x.plates) + shared(x.echoes.flat()))) > 3);
  // After it breaks what the song has made itself leads. (What was only taken back is not counted.)
  const after = lived.map((x) => [...x.late.slice(1), ...x.left.slice(1)]), mine = after.map((all) => all.filter(({ by }) => by && !own.has(by) && by !== "sinks" && !by.endsWith("undone")).length);
  assert.ok(mean(mine) >= 2.5, `${mean(mine)} steps a song by rules of its own`);
});

test("a string bends, falls, slides or squeals in the first bars of every riff, and not in every stroke", () => {
  for (const [i, x] of lived.entries()) {
    const all = heard(x.seed.cell), own = all.filter((e) => e.bend || e.said.endsWith("~") || e.said[0] === "s").length;
    assert.ok(own >= 1 && own <= 2, `song ${i + 1}, ${x.kind}: ${own} in ${x.seed.cell}`);
  }
});

test("the floor does not leap: no root of a bass is more than a fifth over home where there is a string for it an octave lower", () => {
  /** The roots that are too high, in semitones over home. */
  const leaps = (line, key, octave) => { const k = readKey(key), home = pitch(k, 1, octave); return line.events.map((e) => pitch(k, e.degree, octave + (e.oct ?? 0))).filter((root) => root - home > 7 && root - 12 >= 28).map((root) => root - home); };
  for (const [i, all] of scenes.entries()) {
    const { key, players } = write(thall, `thall/${i + 1}`), k = readKey(key);
    for (const x of all) for (const who of ["bass", "sub"]) if (x[who]) {
      const { octave } = players[who], where = `song ${i + 1}, ${key}, ${x.name}: ${who}`;
      assert.deepEqual(leaps(x[who], key, octave), [], where);
      for (const e of x[who].events) assert.ok(!(e.oct < 0) || pitch(k, e.degree, octave + e.oct) >= 28, `${where} under its lowest string`);
    }
  }
  assert.deepEqual(leaps(played("0---").map((e) => ({ ...e, degree: 7 })), "a minor", 1), [10], "a seventh is heard as one");
});

test("a bar that is short of its last eighth has all that was in the rest of it, and nobody else's bars are touched", () => {
  const line = played("0-^^3-__6~0.V--- 0-------------x-").loop(16), short = dropped(line, 1 / 2);
  assert.ok(short.len.is(14));
  // (A stroke a sixteenth before the bar ends is gone; what rings over the end of a bar rings for less.)
  assert.deepEqual(short.events.map((e) => [Number(e.at), Number(e.dur)]), line.events.filter((e) => e.at % 4 < 3.5).map((e) => [e.at - Math.floor(e.at / 4) / 2, Math.min(e.dur, 3.5 - (e.at % 4))]));
  let some = 0;
  for (const [i, all] of scenes.entries()) for (const x of all) {
    const { c, kind } = lived[i], where = `song ${i + 1}, ${kind}, ${x.name}`, both = ["as it was, and as it is", "bar against bar", "it was there all the time"].includes(x.name);
    assert.equal(x.meter, c.drops && both ? 4 - c.drops : undefined, where);
    if (!x.meter) continue;
    some++;
    assert.ok(x.riff.len.is(28) && x.drums.len.is(28) && x.bars >= 7, where);
    // The one snare of each bar is where it was, and the next bar comes sooner.
    for (const bar of x.drums.bars(3.5)) assert.ok(bar.events.some((e) => e.hit === "snare" && e.vel === 1), where);
  }
  assert.ok(some >= 9, `${some}`);
});
