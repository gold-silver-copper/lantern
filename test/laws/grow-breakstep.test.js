// Breakstep: a break that rolls and is never half time, a sub, a bass that is brief, a chord off the beat; and twelve people on three nights.
import { test } from "node:test";
import assert from "node:assert/strict";
import { struck } from "../../music/breakcore.js";
import { CHATTER, GENTLE, brief, placed, shuffled } from "../../music/breakstep.js";
import { hits, notes, chords, tape } from "../../music/phrase.js";
import { random } from "../../music/random.js";
import { SCALES, perform, write } from "../../music/song.js";
import breakstep, { CHARACTERS, decided } from "../../songs/breakstep.js";

const RATE = 48000, MOUTHS = ["throat", "mouth"];
const SONGS = Array.from({ length: 108 }, (_, i) => {
  const n = i + 1, made = write(breakstep, `breakstep/${n}`), form = [...made.form()], score = perform(made);
  const scenes = score.sections.map((x, j) => ({ ...x, form: form[j], events: score.events.filter((e) => e.f >= x.f && e.f < x.f + x.n).map((e) => ({ ...e, who: score.players[e.p], beat: ((e.f - x.f) * 4 * x.bars) / x.n })) }));
  return { n, ...decided(random(`breakstep/${n}`)), made, score, scenes };
});
/** Nothing is wrong, or all that is. */
const none = (faults) => assert.equal(faults.length, 0, `${faults.length}: ${faults.slice(0, 40).join("; ")}`);
const nights = (c) => [c, ...c.takes], said = (line) => line.events.map((e) => `${e.at}${e.hit ?? ""}${e.degree ?? ""}/${e.dur}`).sort().join();
/** The bars of a scene in which no hand falls on two or four or beside them, by what is on its tape. */
const lame = ({ form, bars }) => {
  const at = form.drums ? struck(form.drums.loop(4 * bars)).filter(([, [hit]]) => hit === "snare").map(([t]) => Math.floor(4 * t + 0.01)) : [];
  return Array.from({ length: bars }, (_, b) => b).filter((b) => ![3, 4, 5, 11, 12, 13].some((i) => at.includes(16 * b + i)));
};

test("twelve people, three nights each: no two nights have one beat, one sub, one word, one way or one chord rhythm", () => {
  assert.equal(CHARACTERS.length, 12);
  for (const c of CHARACTERS) {
    assert.equal(nights(c).length, 3, c.name);
    for (const part of [(x) => said(x.beat), (x) => said(x.low), (x) => said(x.say), (x) => x.route, (x) => x.route.split(" ")[0], (x) => x.play.join(), (x) => x.tune]) assert.equal(new Set(nights(c).map(part)).size, 3, c.name);
  }
  const all = CHARACTERS.flatMap((c) => nights(c).map((x) => `${said(x.beat)} ${x.play}`));
  assert.equal(new Set(all).size, 36, "two of 36 have the same drums and the same chord rhythm");
});

test("no two songs of one of them have all three parts in common, and 36 apart they have at most one", () => {
  const parts = SONGS.map(({ k }) => [said(k.beats[0]), k.route, k.play.join()]), faults = [];
  parts.forEach((a, i) => { for (let j = i + 12; j < parts.length; j += 12) { const same = a.filter((x, p) => x === parts[j][p]).length; if (same > (j - i === 36 ? 1 : 2)) faults.push(`${i + 1} and ${j + 1}: ${same}`); } });
  none(faults);
  for (let i = 1; i < SONGS.length; i++) assert.notEqual(SONGS[i].k.name, SONGS[i - 1].k.name);
});

test("what is written is a break: two bars that begin on a foot, a hand on two or four in each, ghosts or holes between, and no bar is the other", () => {
  for (const c of CHARACTERS) for (const { beat, low, say } of nights(c)) {
    const bars = beat.bars(), hands = bars.map((b) => b.events.filter((e) => e.hit === "snare" && e.vel === 1).map((e) => 4 * e.at));
    assert.ok(beat.len.is(8) && low.len.is(8) && say.len.is(8), c.name);
    assert.ok(beat.events.some((e) => e.hit === "kick" && e.at.is(0)) && low.events[0].at.is(0), c.name);
    assert.ok(hands.every((all) => all.some((i) => [4, 12].includes(i)) && !all.includes(8)), `${c.name}: ${hands}`);
    assert.notEqual(said(bars[0]), said(bars[1]), c.name);
    assert.ok(say.events.every((e, i, all) => !all[i + 1] || all[i + 1].at >= e.at.plus(e.dur)), c.name);
    assert.ok(1 - say.events.reduce((s, e) => s + Number(e.dur), 0) / 8 > 0.45, `${c.name}: the bass is not brief`);
  }
});

test("every chord has a true fifth in every mode it may be in", () => {
  for (const c of CHARACTERS) for (const mode of c.keys) for (const way of c.ways) for (const { chord: [root] } of way.events) { const semis = (d) => SCALES[mode][(d - 1) % 7] + 12 * Math.floor((d - 1) / 7); assert.equal(semis(root + 4) - semis(root), 7, `${c.name}, ${mode}: ${root}`); }
});

test("a second sixteenth comes late and nothing else does; and who judges a bass throws out a babbler, a mumbler and a mute", () => {
  assert.deepEqual(shuffled(hits({ hat: "xxxx" }), 5 / 8).events.map((e) => Number(e.at)), [0, 0.3125, 0.5, 0.8125]);
  const well = brief(notes`-:5/2 ^1:1/2 ^3:1/2 -:1/2 | -:3/2 ^1:3/4 ^7:1/4 ^1:1/2 -:1`.loop(16).map((e) => ({ ...e, m: e.at < 8 ? 0 : 1 })));
  for (const bad of [notes`1:1/4`.loop(16), notes`1:4`.loop(16), notes`1:1/2 -:7/2 | -:4 | -:4 | -:4`]) assert.ok(brief(bad.with({ m: 0 })) < well - 1);
  assert.ok(!GENTLE.some((r) => /"(6|8|12|16)/.test(JSON.stringify(r.to))) && CHATTER.length > 12);
});

/** What has to be heard before ten seconds are over. */
const missing = ({ score, scenes, bpm }) => {
  const soon = score.events.filter((e) => e.f < 10 * RATE), who = (x) => soon.some((e) => score.players[e.p] === x), out = [];
  if (!(bpm >= 134 && bpm <= 142)) out.push(`${bpm} bpm`);
  if (!soon.some((e) => e.tape)) out.push("no break");
  for (const [x, what] of [["low", "sub"], ["bed", "chord"]]) if (!who(x)) out.push(`no ${what}`);
  if (!MOUTHS.some(who)) out.push("the bass says nothing");
  const first = scenes.find((x) => x.form.drums && x.heat > 0.8);
  if (!first || first.f > 8 * RATE || lame(first).length) out.push("it does not roll");
  return out;
};
test("within ten seconds there is the pace, a break with its hand on two or four, the sub, the bass that talks and a chord", () => {
  none(SONGS.flatMap((x) => missing(x).map((what) => `${x.k.name} ${x.n}: ${what}`)));
  const [x] = SONGS, without = (who) => ({ ...x, score: { ...x.score, events: x.score.events.filter((e) => x.score.players[e.p] !== who) } });
  for (const who of ["drums", "low", "bed"]) assert.ok(missing(without(who)).length, who);
});

test("wherever it rolls it does so at full time: no bar without a hand on two or four, or beside them", () => {
  none(SONGS.flatMap(({ n, k, scenes }) => scenes.filter((x) => x.heat > 0.8).flatMap((x) => lame(x).map((b) => `${k.name} ${n}, "${x.name}", bar ${b + 1}`))));
  assert.deepEqual(lame({ bars: 2, form: { drums: tape(hits({ kick: "X---------------", snare: "--------X-------" }).loop(8), "studio") } }), [0, 1]);
});

/** The bars, of so many, in which each of the band is heard. */
const whole = ({ score: { at, events, players } }) => Array.from({ length: 17 }, (_, b) => {
  const now = events.filter((e) => e.f < at[b + 1] - 99 && e.f + e.n > at[b] + 99).map((e) => players[e.p]), near = events.filter((e) => e.f < at[Math.min(at.length - 1, b + 2)] - 99 && e.f + e.n > at[Math.max(0, b - 1)] + 99).map((e) => players[e.p]);
  // (Who is brief, or breathes, has been there or will be a bar from here.)
  return ["drums", "low", "bed"].every((who) => now.includes(who)) && near.includes("tune") && MOUTHS.some((who) => near.includes(who));
});
test("by bar nine all of them play, for eight bars", () => none(SONGS.filter((x) => !whole(x).map(Number).join("").includes("11111111")).map((x) => `${x.k.name} ${x.n}: ${whole(x).map(Number).join("")}`)));

test("one sub from 41 Hz up, growls over 65 Hz, one at a time, and everybody in reach", () => {
  const faults = [];
  for (const { n, k, score: { events, players } } of SONGS) for (const [who, low, high] of [["low", 28, 47], ["throat", 36, 67], ["mouth", 36, 67], ["bed", 40, 100], ["tune", 44, 108], ["other", 40, 108]]) {
    const own = events.filter((e) => players[e.p] === who && e.midi !== undefined);
    for (const e of own) if (e.midi + Math.min(0, e.bend ?? 0) < low || e.midi > high) faults.push(`${k.name} ${n}, ${who}: ${e.midi} bent by ${e.bend ?? 0}`);
    if (who === "low" && own.some((e, i) => i && e.f < own[i - 1].f + own[i - 1].n - 0.05 * RATE)) faults.push(`${k.name} ${n}: two subs at once`);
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
  const about = { key: "a minor", mouths: MOUTHS, octaves: { tune: 4, bed: 4 } }, scene = placed({ bars: 1, over: chords`VI`, tune: notes`5:4`, bed: chords`VI` }, about);
  assert.deepEqual([scene.tune.events[0].degree, scene.bed.events[0].chord], [5, [8, 10]]);
});

test("a phrase that lies too high comes down as a phrase", () => {
  const { throat } = placed({ bars: 1, over: chords`i`, throat: notes`8'':1/2 10'':1/2 -:1 1:2` }, { key: "a minor", mouths: ["throat"], octaves: { throat: 1 } }), [a, b, c] = throat.events;
  assert.deepEqual([a.oct, b.oct, c.degree], [1, 1, 1]);
});

test("a song lasts two minutes and more, has a quiet place, and once at least the break is gone for four bars and comes back", () => {
  none(SONGS.filter(({ scenes }) => !scenes.some((x, i) => i && x.bars >= 4 && !x.form.drums && scenes[i + 1]?.form.drums)).map(({ n, k }) => `${k.name} ${n}: the break never stops`));
  none(SONGS.filter(({ score }) => score.sounding < 115 * RATE || score.sounding > 180 * RATE).map(({ n, k, score }) => `${k.name} ${n}: ${(score.sounding / RATE).toFixed(0)} s`));
  none(SONGS.filter(({ scenes }) => !scenes.some((x) => x.heat <= 0.4) || !scenes.some((x) => x.heat === 1)).map(({ n, k }) => `${k.name} ${n}`));
});

/** Who begins something in a scene. */
const there = (x) => new Set(x.events.map((e) => e.who));
test("it breathes: quiet is a chord and somebody far off, the floor is feet and floor, no roll is every roll, and all of them have two more than any before", () => {
  const faults = [];
  for (const { n, k, scenes } of SONGS) {
    const only = (x, ...who) => { for (const one of there(x)) if (!who.includes(one)) faults.push(`${k.name} ${n}: ${one} in "${x.name}"`); }, great = scenes.find((x) => x.name === "all of it");
    for (const x of scenes) { if (x.name === "quiet") only(x, "bed", "other"); if (x.name === "feet and floor") only(x, "drums", "low"); }
    const most = Math.max(...scenes.filter((x) => x !== great).map((x) => there(x).size));
    if (there(great).size < most + 2) faults.push(`${k.name} ${n}: ${there(great).size} in all of it, ${most} elsewhere`);
    if (new Set(scenes.filter((x) => x.heat > 0.8).map((x) => [...there(x)].sort().join())).size < 4) faults.push(`${k.name} ${n}: it rolls in one way`);
  }
  none(faults);
});

test("a hundred songs, a hundred tunes and breaks, and it does not end as it began", () => {
  assert.equal(new Set(SONGS.map(({ scenes }) => scenes.find((x) => x.name === "all of it").events.filter((e) => e.who === "tune").map((e) => `${Math.round(4 * e.beat)}:${e.midi}`).join())).size, SONGS.length);
  const still = SONGS.filter(({ scenes }) => { const own = scenes.filter((x) => x.name === "roll"), told = own.map((x) => said(x.form.throat)); return new Set(told).size < Math.min(3, own.length); });
  assert.ok(still.length < 6, `the bass says the same all along in ${still.map((x) => x.n)}`);
});
