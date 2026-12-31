// Deep dubstep: gestures longer than anybody counts, lines that circle, a floor one can stand on, and a drop that is an event.
import { test } from "node:test";
import assert from "node:assert/strict";
import { MOVES, SAYS, WAYS, apart, patient, sentence, spoken } from "../../music/deep-dubstep.js";
import { rewritten } from "../../music/grow.js";
import { random } from "../../music/random.js";
import { perform, write } from "../../music/song.js";
import { KITS } from "../../players/drums-kits.js";
import { asked } from "../../players/dsp.js";
import deepDubstep, { CHARACTERS, taken } from "../../songs/deep-dubstep.js";
import { spans } from "../lab/spans.js";

const MANY = 108, DROPS = ["floor", "wide", "steps", "turned"], none = (bad) => assert.ok(!bad.length, `${bad.length}: ${bad.slice(0, 20).join("; ")}`);
const SONGS = Array.from({ length: MANY }, (_, i) => {
  const n = i + 1, made = write(deepDubstep, `deep-dubstep/${n}`), score = perform(made), night = taken(random(`deep-dubstep/${n}`));
  return { n, made, score, night, form: [...made.form()] };
});
const by = (s, who) => s.events.filter((e) => s.players[e.p] === who);

test("a sentence is read as it is written, and whatever is done to it it is one: as long, in whole bars, one word at a time", () => {
  assert.deepEqual(sentence("1:17opens*1 -:2 5:6sinks*3/2@fall").events.map((e) => [Number(e.at), Number(e.dur), e.degree, e.goes, e.wob, e.tone]), [[0, 68, 1, "opens", 1, undefined], [76, 24, 5, "sinks", 1.5, "fall"]]);
  assert.throws(() => sentence("1:4sings"), /cannot read/);
  const rand = random("sentences"), says = Object.values(CHARACTERS).flatMap((c) => c.voices.map((v) => v.says));
  for (const text of says) {
    const first = sentence(text);
    let term = "says";
    for (let k = 0; k < 8; k++) term = rewritten(rand, term, rand.pick(SAYS), MOVES) ?? term;
    const make = (t) => (t === "says" ? first : MOVES[t[0]].make(null, make(t[1]), ...t.slice(2))), line = make(term);
    assert.ok(line.len.is(first.len), text);
    line.events.forEach((e, i, all) => { assert.ok(e.at % 4 === 0 && e.dur % 4 === 0 && e.dur >= 4 && WAYS[e.goes], `${text}: ${JSON.stringify(term)}`); if (i) assert.ok(e.at >= all[i - 1].at.plus(all[i - 1].dur)); });
    assert.deepEqual(spoken(line).events.map((e) => [Number(e.at), Number(e.dur), e.degree]), line.events.map((e) => [Number(e.at), Number(e.dur), e.degree]));
    for (const e of spoken(line).events) for (const x of e.how.rate?.points ?? []) assert.ok(x >= 1 / 16 && x <= 12);
  }
  assert.equal(apart(sentence(says[0]), sentence(says[0])), 0);
  assert.ok(patient(sentence("1:19opens*1 5:6sinks*1 1:11waits*1")) > patient(sentence("1:4opens*1 1:4opens*1 1:4opens*1 1:4opens*1")) + 2);
});

test("in every song a word of the mouth lasts sixteen bars and more, others five to fifteen, and no bar of a drop is the one before", () => {
  const bad = [];
  for (const { n, made, night } of SONGS) {
    const { spans: all, previous, phrases, sections } = spans(made, ["wub"]), where = `song ${n}, ${night.name}`;
    if (!(all[0]?.bars >= 16)) bad.push(`${where}: at most ${all[0]?.bars} bars`);
    if (all.filter((s) => s.bars >= 5 && s.bars <= 15).length < 2) bad.push(`${where}: ${all.map((s) => s.bars.toFixed(0)).join(" ")}`);
    if (previous.same > 0.1 * previous.total) bad.push(`${where}: ${previous.same} of ${previous.total} bars are the one before`);
    if (phrases.off4 < phrases.total / 3 || sections.off8 < sections.total / 2) bad.push(`${where}: it counts, ${phrases.off4} of ${phrases.total} and ${sections.off8} of ${sections.total}`);
  }
  none(bad);
});

test("who circles does so in a time of his own: of sub, hands, chord and tune hardly two are of one length, and never three", () => {
  const bad = [];
  for (const [name, c] of Object.entries(CHARACTERS)) c.beats.forEach(([, hands, low], i) => c.voices.forEach(({ tune: [, tune] }, k) => {
    const long = [hands.len, low.len, tune.len, c.strikes.replaceAll(" ", "").length / 4].map(Number);
    if (new Set(long).size < 3) bad.push(`${name}, ${i} and ${k}: ${long.join(" ")} beats`);
  }));
  none(bad);
});

test("a drop is an event: a breath of nothing, the echo cut dead, and kick, sub and mouth on the one", () => {
  const bad = [];
  for (const { n, score, night } of SONGS) score.sections.forEach((x, i) => {
    if (!DROPS.includes(night.acts[i].word)) return;
    const on = (who, f = () => true) => by(score, who).some((e) => Math.abs(e.f - x.f) < 480 && f(e)), where = `song ${n}, "${x.name}"`;
    if (!on("drums", (e) => e.hit === "kick") || !on("low") || !by(score, "wub").some((e) => e.f <= x.f + 480 && e.f + e.n > x.f + 480)) bad.push(`${where}: somebody is late`);
    if (score.sections[i].move?.dub?.level?.[0] !== -60) bad.push(`${where}: the echo goes on`);
    // (Who is held over the border has a hole there: his strip is shut.)
    const from = x.f - 0.9 * score.perBeat, shut = (p) => (score.rides ?? []).some((r) => r.p === p && r.points.some(([f, y], k) => y === 0 && f <= from && r.points[k + 1]?.[1] === 0 && r.points[k + 1][0] >= x.f - 480));
    if (i && !DROPS.includes(night.acts[i - 1].word) && score.events.some((e) => !["fall", "rise"].includes(e.hit) && e.f < x.f - 480 && e.f + (e.hit ? 0 : e.n) > from && !shut(e.p))) bad.push(`${where}: nobody holds his breath`);
  });
  none(bad);
});

test("one can nod: the snare is where it belongs in most bars of a drop, and there are bars with nobody but the floor", () => {
  for (const { n, score, night } of SONGS) score.sections.forEach((x, i) => {
    if (!DROPS.includes(night.acts[i].word)) return;
    const snares = by(score, "drums").filter((e) => e.hit === "snare" && e.vel > 0.6 && e.f >= x.f && e.f < x.f + x.n), bars = Array.from({ length: x.bars }, (_, b) => score.at[x.bar + b]), long = 4 * score.perBeat;
    const held = bars.filter((f) => snares.some((e) => e.f - f > 0.2 * long && e.f - f < 0.8 * long)).length;
    assert.ok(held >= 0.8 * x.bars && (x.bars < 25 || held < x.bars), `song ${n}, "${x.name}": ${held} of ${x.bars} bars`);
  });
});

test("the floor is deep and clean: the sub never over a hundred hertz or so, never a semitone beside the mouth for longer than a beat", () => {
  const bad = [];
  for (const { n, score, night } of SONGS) {
    const low = by(score, "low"), wub = by(score, "wub");
    for (const e of low) if (e.midi < 28 || e.midi > 44) bad.push(`song ${n}: the sub is at ${e.midi}`);
    for (const a of wub) for (const b of low) { const together = Math.min(a.f + a.n, b.f + b.n) - Math.max(a.f, b.f); if (together > 1.05 * score.perBeat && [1, 11].includes(Math.abs(a.midi - b.midi) % 12)) bad.push(`song ${n}, ${night.name}: ${a.midi} and ${b.midi}`); }
  }
  none(bad);
});

test("every stroke belongs to a kit, a song lasts as long as one, and its parts keep turning", () => {
  const all = SONGS.map(({ night: { name, drummer, acts, voice } }) => [name, drummer, acts.map((x) => x.word + x.bars).join(), voice.says]);
  for (const { n, made, score, form } of SONGS) {
    for (const who of ["drums", "hands"]) { const [kit] = made.players[who] ? asked.get(made.players[who].make).given : []; for (const e of by(score, who)) assert.ok(KITS[kit].hits[e.hit], `song ${n}: ${kit} has no ${e.hit}`); }
    const seconds = score.sounding / score.rate;
    assert.ok(seconds > 140 && seconds < 225, `song ${n} lasts ${seconds.toFixed(0)} s`);
    assert.ok(form.every((x) => x.over), `song ${n}`);
  }
  assert.equal(new Set(all.map((x) => x[0])).size, 12);
  assert.equal(new Set(all.map((x) => JSON.stringify([x[0], x[1], x[2], x[3]]))).size, MANY);
  all.slice(1).forEach((x, i) => assert.notEqual(x[0], all[i][0]));
});
