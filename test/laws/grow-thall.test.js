// Thall that rewrites itself: a riff is a program, each step of it can be followed, and the band is one body.
import { test } from "node:test";
import assert from "node:assert/strict";
import { rewritten } from "../../music/grow.js";
import { HANGS, REACH, STROKES, TURNS, grooving, heard, holed, hung, kin, nods, played, reworked, rootless, seeded, stands, strange, threes, wheel } from "../../music/thall.js";
import { travelled } from "../../music/harmony.js";
import { chords, notes } from "../../music/phrase.js";
import { random } from "../../music/random.js";
import { perform, pitch, readKey, write } from "../../music/song.js";
import { Renderer } from "../../engine/render.js";
import thall, { material } from "../../songs/thall.js";

const MANY = 100, numbers = Array.from({ length: MANY }, (_, i) => i + 1);
const lived = numbers.map((n) => material(random(`thall/${n}`)));
/** The songs of these lives: how they are written, and how they are performed. */
const SONGS = numbers.map((n) => { const made = write(thall, `thall/${n}`); return { n, kind: made.kind, made, scenes: [...made.form()], score: perform(made) }; });
const none = (bad, what) => assert.ok(!bad.length, `${what}, ${bad.length} times:\n${bad.slice(0, 40).join("\n")}`), crownOf = ({ scenes }) => scenes.findIndex((x) => x.heat === 1);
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
  assert.ok(mean(lived.map((x) => strange(x.seed, x.late.at(-1).line))) > 0.5);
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
  const rand = random("planted"), busy = { void: 0.38, doom: 0.22, swarm: 0.5, ruin: 0.42 };
  let better = 0;
  for (const x of lived) {
    const want = { busy: busy[x.kind] }, own = nods(x.late.at(-1).line.text, want);
    // As many strokes of the same kinds, anywhere.
    const said = heard(x.seed.text.slice(0, 48)).map((e) => e.said), chance = () => { const all = [...said, ...Array(48 - said.join("").length).fill(".")]; return rand.shuffle(all).join("") + rand.shuffle(all).join("").padEnd(80, "."); };
    for (let k = 0; k < 10; k++) if (own > nods(chance(), want)) better++;
    for (const dull of ["0---", "0-", "x", "0-------", "."]) assert.ok(own > nods(dull.repeat(128 / dull.length), want), `${x.late.at(-1).line.cell} is worse than ${dull}`);
  }
  assert.ok(nods("0--x6".repeat(26).slice(0, 128), { busy: 0.5 }) < mean(lived.map((x) => nods(x.seed.text, { busy: busy[x.kind] }))) - 0.4, "three strokes round and round are no riff");
  assert.ok(better / (10 * MANY) > 0.95, `better than ${better} of ${10 * MANY} random riffs`);
});

const BAND = ["riff", "wall", "bass", "sub"];
/** Where the band is not one body: a bass alone, a guitar it does not know of, feet of their own. */
const apart = ({ n, scenes }) => scenes.flatMap((x) => {
  if (!x.drums || !(x.riff ?? x.wall)) return [];
  const struck = at(x.bass ?? x.riff ?? x.wall), guitars = new Set([x.riff, x.wall].flatMap((line) => (line ? at(line) : []))), neck = new Set([x.riff, x.wall].flatMap((line) => (line ? at(line, (e) => e.semis > 15) : [])));
  const says = (what, all) => (all.length ? [`song ${n}, ${x.name}: ${what} at ${all.slice(0, 5)}`] : []);
  // (Up the neck there is no foot under it, or there may be: a riff that stands a semitone higher is stamped as it was.)
  const kicks = at(x.drums, (e) => e.hit === "kick"), wanted = struck.filter((k) => !neck.has(k));
  return [...says("a guitar alone", [...guitars].filter((k) => !struck.includes(k))), ...says("the bass alone", struck.filter((k) => !guitars.has(k))), ...says("another sub", x.sub ? at(x.sub).filter((k) => !struck.includes(k)) : []), ...says("other feet", [...kicks.filter((k) => !struck.includes(k)), ...wanted.filter((k) => !kicks.includes(k))])];
});
/** Where two guitars are down there, or one stays under its lowest string. */
const crowded = ({ n, scenes }) => scenes.flatMap((x) => (x.riff ? [
  ...x.riff.events.filter((e) => e.semis + (e.bend ?? 0) < -5 && e.dur > 3 / 4).map((e) => `song ${n}, ${x.name}: ${e.bend} for ${e.dur}`),
  ...(x.wall?.events ?? []).filter((e) => e.oct !== 1).map((e) => `song ${n}, ${x.name}: two at ${e.at}`),
] : []));
/** Who is where he cannot be. */
const outOfReach = ({ n, scenes, made, score }) => {
  const own = scenes.flatMap((x) => ["far", "lead"].flatMap((who) => (x[who]?.events ?? []).filter((e) => e.degree < REACH[who][0] || e.degree > REACH[who][1]).map((e) => `song ${n}, ${x.name}: ${who} at ${e.degree}`)));
  const ends = { far: [40, 88], lead: [40, made.players.lead?.octave > 3 ? 90 : 77], mouth: [40, 60], keys: [36, 100], riff: [31, 84], wall: [40, 90] };
  return [...own, ...score.events.flatMap((e) => { const who = score.players[e.p], [low, high] = ends[who] ?? [0, 127]; return e.midi < low || e.midi > high ? [`song ${n}: ${who} at ${e.midi}`] : []; })];
};
/** Whether one scene alone is the greatest, it is not the last, and it has all of them. */
const crownless = (x) => {
  const { n, scenes } = x, top = crownOf(x), hot = scenes.filter((s) => s.heat === 1).length;
  if (hot !== 1 || top === scenes.length - 1) return [`song ${n}: ${hot} greatest scenes, one of them the ${top + 1}th of ${scenes.length}`];
  return [...BAND, "air"].filter((who) => !scenes[top][who]).map((who) => `song ${n}: no ${who} in ${scenes[top].name}`);
};

// ---- What each kind keeps back ----

/** The ground is struck before the fall, a bend does not go further than the last, or another chord hangs over the end. */
function early(x) {
  if (x.kind !== "void") return [];
  const { n, scenes, score } = x, bad = [], says = (what) => bad.push(`song ${n}: ${what}`), top = crownOf(x), before = scenes.slice(0, top), fall = scenes[top];
  for (const s of before) for (const who of BAND) if ((s[who]?.events ?? []).some((e) => (e.semis ?? 0) < 1)) says(`the ground in ${s.name}, ${who}`);
  const bends = before.filter((s) => s.bars === 8 && s.riff).flatMap((s) => s.bass.events.filter((e) => e.at % 16 === 14).map((e) => e.bend));
  if (bends.length < 6 || bends.some((b, i) => !(b < (bends[i - 1] ?? 0)))) says(`they fall by ${bends}`);
  for (const who of BAND) { const [first] = fall[who]?.events ?? []; if (first?.bend !== -13 || first.semis !== 13 || !first.dur.is(8)) says(`${who} does not fall all the way`); }
  if (!fall.riff.events.some((e) => e.at.is(8) && e.semis === 0)) says("it does not land");
  const over = (line) => line.events.map((e) => `${e.degree}:${e.dur}`).join(" ");
  if (before.some((s) => s.riff && s.bars === 8 && s.riff.events.some((e) => e.bend && e.at % 16 !== 14)) || fall.riff.events.filter((e) => e.bend).length !== 1) says("something else bends");
  if (over(scenes[0].far) !== over(fall.far) || over(scenes[0].far) !== over(scenes.at(-1).far)) says("another chord hangs over it");
  const words = score.events.filter((e) => score.players[e.p] === "mouth");
  if (words.length > 1 || words.some((e) => e.tone !== "down")) says(`${words.length} words`);
  return bad;
}
/** Who still lies a semitone from another when all of them have landed: that is what the song has waited for. */
function rubbing(x) {
  if (x.kind !== "void") return [];
  const { n, score } = x, { f, n: long } = score.sections[crownOf(x)], down = f + long / 5, notes = score.events.filter((e) => e.midi !== undefined && e.f >= down - 960).sort((a, b) => a.f - b.f), bad = [];
  notes.forEach((a, i) => {
    for (let k = i + 1; k < notes.length && notes[k].f < a.f + a.n; k++) {
      const b = notes[k], both = Math.min(a.f + a.n, b.f + b.n) - b.f, apart = Math.round(Math.abs(a.midi - b.midi)) % 12;
      if (both > score.rate / 4 && [1, 11].includes(apart)) bad.push(`song ${n}, ${((b.f - down) / score.rate).toFixed(1)} s after it: ${score.players[a.p]} at ${a.midi}, ${score.players[b.p]} at ${b.midi}`);
    }
  });
  return bad;
}
/** The holes at the ends of a doom's phrases, in beats, by what is written for the bass. */
const holesOf = ({ scenes }, top) => scenes.slice(0, top).filter((s) => s.bass).flatMap((s) => [0, 16].map((from) => from + 16 - Math.max(...s.bass.events.filter((e) => e.at >= from && e.at < from + 16).map((e) => Number(e.at) + Number(e.dur)))));
/** A hole is no longer than the last, somebody strikes in the longest two, the blow is not alone, or there is one after the last hole. */
function filled(x) {
  if (x.kind !== "doom") return [];
  const { n, scenes } = x, bad = [], says = (what) => bad.push(`song ${n}: ${what}`), top = crownOf(x), holes = holesOf(x, top), blow = scenes[top], last = scenes[top - 1], end = scenes.at(-1);
  if (holes.length !== 6 || holes.some((h, i) => !(h > (holes[i - 1] ?? 0)))) says(`holes of ${holes}`);
  for (const [who, line] of Object.entries(last)) for (const e of line?.events ?? []) if (e.at % 16 >= 16 - (e.at < 16 ? holes.at(-2) : holes.at(-1))) says(`${who} in the hole at ${e.at}`);
  for (const who of [...BAND, "drums"]) { const all = at(scenes[top][who]); if (all[0] !== 0 || all[1] < 32) says(`${who} at ${all.slice(0, 2)}`); }
  for (const s of scenes.slice(0, top)) {
    for (const who of ["wall", "sub"]) if (s[who] && s.riff) says(`${who} in ${s.name}`);
    for (const who of ["riff", "bass"]) if (s[who]?.events.some((e) => e.dur > 1 / 2)) says(`${who} rings in ${s.name}`);
    if (s.riff && s.drums?.events.some((e) => ["crash", "china", "ride"].includes(e.hit))) says(`a plate rings in ${s.name}`);
  }
  for (const who of BAND) if (!(blow[who]?.events[0].dur >= 6)) says(`the blow is not left to ring, ${who}`);
  for (const [who, line] of Object.entries(end)) for (const e of line?.events ?? []) if (e.at >= 4) says(`${who} after the last hole begins`);
  return bad;
}
/** The rhythm, the pitches and the bar are together before their time, or not then. */
function counted(x) {
  if (x.kind !== "swarm") return [];
  const { n, scenes } = x, top = crownOf(x), bars = scenes.slice(0, top).reduce((s, y) => s + y.bars, 0), steps = Array(16 * bars).fill("");
  let from = 0;
  // (With an open string a guitar has its fifth too: the lower is the riff's.)
  const put = (k, semis) => { if (steps[k] === "" || Number(steps[k]) > semis) steps[k] = String(semis); };
  for (const s of scenes.slice(0, top)) { for (const e of (s.wall ?? s.far).events) if (!e.mute) put(from + Math.round(4 * e.at), e.semis); from += 16 * s.bars; }
  const phrase = (b) => steps.slice(16 * b, 16 * b + 96).join("|"), bad = [];
  // (Round the whole of it: the last bars are followed by the first.)
  steps.push(...steps.slice(0, 96));
  for (let b = 1; b < bars; b++) if (phrase(b) === phrase(0)) bad.push(`song ${n}: all is together in bar ${b + 1} of ${bars}`);
  const cell = lived[n - 1].seed.cell, whole = steps.slice(0, 16 * bars), struck = whole.map((s) => (s === "" ? "-" : "x")).join("");
  if ((16 * bars) % cell.length || struck !== struck.slice(0, cell.length).repeat((16 * bars) / cell.length)) bad.push(`song ${n}: ${cell.length} sixteenths do not end in bar ${bars}`);
  if (scenes.slice(0, top).some((s) => s.drums?.events.some((e) => e.hit === "crash" && e.vel === 1 && e.at % 16 === 0))) bad.push(`song ${n}: somebody says where the one is`);
  for (const who of ["riff", "bass", "sub"]) if (scenes.slice(0, top).some((s) => s[who])) bad.push(`song ${n}: ${who} before the floor is there`);
  return bad;
}
/** The slower time is not the riff's own, the riff has moved before, or has been with the whole tune. */
function hurried(x) {
  if (x.kind !== "ruin") return [];
  const { n, scenes, score } = x, bad = [], says = (what) => bad.push(`song ${n}: ${what}`), top = crownOf(x), { f, n: long } = score.sections[top], stroke = (0.75 * score.perBeat);
  // (One grid from three bars before to the end of its first three: nobody is further from it than a hand is.)
  const plate = score.events.filter((e) => e.hit === "ride" && e.f > f - 15.5 * stroke && e.f < f + (3 * long) / scenes[top].bars - stroke / 2).map((e) => (e.f - f) / stroke), late = plate.map((x) => Math.abs(x - Math.round(x)) * (stroke / score.rate));
  if (new Set(plate.map(Math.round)).size !== 39 || Math.max(...late) > 0.03) says(`the plate has ${new Set(plate.map(Math.round)).size} strokes of 39, one ${Math.max(...late).toFixed(3)} s off`);
  for (const s of scenes.slice(0, top)) { if ((s.riff?.events ?? []).some((e) => e.degree !== 1)) says(`the riff moves in ${s.name}`); if (s.riff && s.lead?.events.some((e) => e.at >= 10)) says(`the tune gets on with it in ${s.name}`); }
  if (new Set(scenes[top].riff.events.map((e) => e.degree)).size < 3) says("the riff stays where it was");
  if (scenes[top].lead?.events.length !== scenes[0].lead?.events.length) says("not the whole tune");
  return bad;
}

test("guitars, bass and feet are one body, all song long", () => none(SONGS.flatMap(apart), "it falls apart"));
test("one guitar is down there, and it does not stay under its lowest string", () => none(SONGS.flatMap(crowded), "too low"));
test("nobody leaves his range", () => none(SONGS.flatMap(outOfReach), "past what one can"));
test("one scene is the greatest, it has all of them, and something else comes after it", () => none(SONGS.flatMap(crownless), "no greatest scene"));
test("void: nobody stands on the ground till all of them fall to it, and it is home under the same chord", () => none(SONGS.flatMap(early), "too early"));
test("void: when they have landed nobody lies a semitone from anybody", () => none(SONGS.flatMap(rubbing), "it still hurts"));
test("doom: each hole is longer than the last, and after the longest there is one blow", () => none(SONGS.flatMap(filled), "no hole"));
test("swarm: the riff, its pitches and the bar are together in the first bar and where it says, and never between", () => none(SONGS.flatMap(counted), "it is counted wrong"));
test("ruin: the slower time is the riff's own strokes, and only there it goes where the tune goes", () => none(SONGS.flatMap(hurried), "another time"));

test("a song lasts as long as one, and there are songs of every kind", () => {
  none(SONGS.filter(({ score }) => score.sounding < 80 * score.rate || score.sounding > 240 * score.rate).map(({ n, kind, score }) => `song ${n}, ${kind}: ${(score.sounding / score.rate).toFixed(0)} s`), "too long or too short");
  for (const kind of ["void", "doom", "swarm", "ruin"]) assert.ok(SONGS.filter((x) => x.kind === kind).length >= 12, kind);
});

/** Seconds right up to the greatest scene that are 18 dB under its first, as they sound. */
function hush({ score, made }, more = []) {
  const { f } = score.sections[score.sections.findIndex((s) => s.heat === 1)], { rate } = score, all = { ...score, events: [...score.events, ...more].sort((a, b) => a.f - b.f || a.p - b.p) };
  const L = new Float32Array(8 * rate), R = new Float32Array(8 * rate), power = (from, to) => { let s = 0; for (let i = Math.round(from * rate); i < to * rate; i++) s += L[i] ** 2 + R[i] ** 2; return s / ((to - from) * rate); };
  new Renderer(all, made, f - 7 * rate).fill(L, R);
  const blow = power(7, 8);
  let t = 69;
  while (t > 0 && power((t - 1) / 10, t / 10) < blow / 10 ** 1.8) t--;
  return (69 - t) / 10;
}
test("the longest hole of a doom is silence, as it sounds", () => {
  const all = SONGS.filter((x) => x.kind === "doom").slice(0, 5), bad = all.map((x) => [x.n, hush(x)]).filter(([, s]) => s < 3).map(([n, s]) => `song ${n}: ${s} s`);
  none(bad, "no silence");
  const [x] = all, { score } = x, { f } = score.sections[score.sections.findIndex((s) => s.heat === 1)], blow = score.events.find((e) => e.f >= f - 200 && score.players[e.p] === "riff");
  assert.ok(hush(x, [{ ...blow, f: f - 3 * score.rate, n: 2 * score.rate }]) < 1.5, "a guitar in it is not heard");
});

test("what is planted in a good song is found", () => {
  const good = (kind) => SONGS.find((x) => x.kind === kind), [empty, slow, legs, sung] = ["void", "doom", "swarm", "ruin"].map(good);
  const change = (x, f) => ({ ...x, scenes: x.scenes.map((s, i) => f(s, i, crownOf(x))) }), line = (x, who, f, when = (i, top) => i < top) => change(x, (s, i, top) => (s[who] && when(i, top) ? { ...s, [who]: f(s[who]) } : s)), crown = (i, top) => i === top;
  const lands = (x, change) => { const s = x.score.sections[crownOf(x)]; return { ...x, score: { ...x.score, events: x.score.events.map((e) => (e.f >= s.f + s.n / 5 ? change(e, x.score.players[e.p]) : e)) } }; };
  for (const [what, law, x] of [
    ["a floor that is still a semitone off", rubbing, lands(empty, (e, who) => (BAND.includes(who) ? { ...e, midi: e.midi + 1 } : e))], ["a clean guitar that is", rubbing, lands(empty, (e, who) => (who === "far" ? { ...e, midi: e.midi + 1 } : e))],
    ["feet that miss one", apart, line(empty, "drums", (l) => l.filter((e) => !(e.hit === "kick" && e.at.is(0))))], ["a bass that is late", apart, line(slow, "bass", (l) => l.late(1 / 4).lasting(l.len))],
    ["two guitars down there", crowded, line(sung, "wall", (l) => l.octave(-1))], ["a string that stays down", crowded, line(empty, "riff", (l) => l.map((e) => ({ ...e, bend: -9, dur: e.dur.plus(1) })))], ["a tune too high", outOfReach, line(sung, "lead", (l) => l.up(14))],
    ["two greatest", crownless, change(slow, (s) => ({ ...s, heat: 1 }))], ["nothing after it", crownless, { ...slow, scenes: slow.scenes.slice(0, crownOf(slow) + 1) }], ["a crown without its floor", crownless, line(legs, "sub", () => null, crown)],
    ["the ground is there at once", early, line(empty, "bass", (l) => l.map((e) => ({ ...e, semis: e.semis - 1 })))], ["each falls as far", early, line(empty, "bass", (l) => l.map((e) => (e.bend ? { ...e, bend: -3 } : e)))], ["it is broken off again", early, line(empty, "riff", (l) => l.map((e) => (e.bend === -13 ? { ...e, bend: -9 } : e)), crown)],
    ["somebody has said it before", early, { ...empty, score: { ...empty.score, players: [...empty.score.players, "mouth"], events: [...empty.score.events, ...[1, 2].map((f) => ({ f, p: empty.score.players.length, tone: "down" }))] } }], ["a riff that bends", early, line(empty, "riff", (l) => l.map((e) => ({ ...e, bend: -2 })))], ["another chord", early, line(empty, "far", (l) => l.up(1), crown)],
    ["holes of one length", filled, line(slow, "bass", () => notes`1:4 -:12`.loop(32))], ["somebody counts", filled, line(slow, "drums", (l) => l.and(notes`1:1`.late(15).events.map((e) => ({ ...e, hit: "hat" }))))], ["the next comes too soon", filled, line(slow, "riff", (l) => l.and(l.events.slice(0, 1).map((e) => ({ ...e, at: e.at.plus(2) }))), crown)],
    ["a string that rings before", filled, line(slow, "riff", (l) => l.map((e) => ({ ...e, dur: e.dur.plus(1) })))], ["a blow that is stopped", filled, line(slow, "bass", (l) => l.map((e) => ({ ...e, dur: e.dur.over(4) })), crown)], ["a blow after the last hole", filled, line(slow, "riff", (l) => l.and(l.events.slice(0, 1).map((e) => ({ ...e, at: e.at.plus(11) }))), (i, top) => i > top)],
    ["a bar is left out", counted, { ...legs, scenes: legs.scenes.map((s, i) => (i === 1 ? { ...s, bars: s.bars - 1 } : s)) }], ["always the same pitch", counted, line(line(legs, "wall", (l) => l.map((e) => ({ ...e, semis: 0 }))), "far", (l) => l.map((e) => ({ ...e, semis: 0 })))], ["the floor is there before", counted, change(legs, (s) => ({ ...s, sub: s.wall }))],
    ["another pace", hurried, { ...sung, score: { ...sung.score, sections: sung.score.sections.map((s, i) => (i === crownOf(sung) ? { ...s, n: s.n / 2 } : s)), events: sung.score.events.map((e) => { const s = sung.score.sections[crownOf(sung)]; return e.f >= s.f ? { ...e, f: s.f + (e.f - s.f) / 2 } : e; }) } }],
    ["it moves too early", hurried, line(sung, "riff", (l) => l.up(2))], ["it never moves", hurried, line(sung, "riff", (l) => l.map((e) => ({ ...e, degree: 1 })), crown)], ["half a tune", hurried, line(sung, "lead", (l) => l.filter((e) => e.at < 16), crown)],
  ]) assert.ok(law(x).length, `${what} is not found in song ${x.n}`);
});

// ---- What they are made with ----

test("a wheel comes round once, a hole is as long as it is said to be, and threes are three", () => {
  for (let i = 0; i < 300; i++) {
    const { cell } = seeded(random(`wheel/${i}`), { long: 9 + (i % 7), busy: i % 2 ? 0.5 : 0.38 }), it = wheel(random(i), cell);
    assert.ok(it.text.length === 16 * it.bars && it.bars <= 48 && it.bars >= 13, `${cell}: ${it.bars} bars`);
    const together = Array.from({ length: it.bars - 1 }, (_, b) => b + 1).filter((b) => it.text.slice(16 * b) + it.text.slice(0, 16 * b) === it.text);
    assert.deepEqual(together, [], `${cell} is home in bars ${together.map((b) => b + 1)} of ${it.bars}`);
    assert.ok(it.text.startsWith(cell), cell);
    const line = played(it.text.slice(0, 64));
    for (const hole of [1, 5, 8]) { const x = holed(line, hole); assert.ok(x.len.is(16) && Math.max(...x.events.map((e) => Number(e.at) + Number(e.dur))) === 16 - hole && x.events.every((e) => e.dur <= 1 / 2), `${cell}: ${hole}`); }
    assert.deepEqual(at(threes(cell)), Array.from({ length: 16 }, (_, k) => 3 * k));
  }
});

test("chords hang: a seventh on each where nobody has a note beside it, a bed never has a semitone in it, and a riff stands on their roots", () => {
  const tune = notes`3:3 4:1 | 5:2 6:2 | 8:3 7:1 | 5:4 | 3:3 4:1 | 5:2 6:2 | 2:3 3:1 | 1:4`;
  let hangs = 0;
  for (const mode of ["minor", "phrygian", "hijaz", "harmonic", "dorian"]) for (let n = 1; n <= 30; n++) {
    const key = readKey(`g ${mode}`), plain = travelled(random(n), tune, { mode, taste: HANGS }), way = hung(plain, mode, tune), riff = stands(played("0---x---1---0---".repeat(8)), way);
    way.events.forEach((e, i) => {
      const [root, third, , top] = e.chord.map((d) => pitch(key, d, 4, e.turns)), was = plain.events[i].chord.map((d) => pitch(key, d, 4, plain.events[i].turns));
      if (e.chord.length === 4) assert.equal(top - root, third - root === 4 ? 11 : 10, `${mode} ${n}: ${e.chord}`);
      assert.deepEqual(e.chord.slice(0, 3).map((d) => pitch(key, d, 4, e.turns)), was, "the chord is as it was");
      const [low] = riff.events.filter((o) => o.at.is(e.at));
      assert.ok((pitch(key, low.degree, 1) + low.semis - root) % 12 === 0, `${mode} ${n}: not on its root`);
      const held = rootless(way).events[i].chord.map((d) => pitch(key, d, 4, e.turns) % 12), sung = tune.events.filter((o) => o.at >= e.at && o.at < e.at.plus(e.dur)).map((o) => pitch(key, o.degree, 4, e.turns) % 12), beside = (a, b) => [1, 11].includes((a - b + 12) % 12);
      assert.ok(!held.some((a) => held.some((b) => beside(a, b))), `${mode} ${n}: a bed of ${held}`);
      if (top !== undefined) assert.ok(!sung.some((a) => beside(a, top % 12)), `${mode} ${n}: a seventh beside what is sung`);
      if (top !== undefined) hangs++;
    });
  }
  assert.ok(hangs > 300, `${hangs} of 1200 chords hang`);
  assert.deepEqual(hung(chords`i | VI`, "minor", notes`1:4 | 1:4`).events.map((e) => e.chord), [[1, 3, 5, 7], [6, 8, 10, 12]]);
  assert.deepEqual(hung(chords`VI`, "minor", notes`6:4`).events[0].chord, [6, 8, 10]);
});

test("of a life those steps are played that one nods to", () => {
  const busy = { void: 0.38, doom: 0.22, swarm: 0.5, ruin: 0.42 }, of = (x, life) => mean(life.map((s) => nods(s.line.text, { busy: busy[x.kind] })));
  const all = lived.map((x) => { const life = [...x.slow, ...x.rush, ...x.late]; return { seed: nods(x.seed.text, { busy: busy[x.kind] }), all: of(x, life.filter((s) => s.by)), chosen: of(x, grooving(life, 3, busy[x.kind])) }; });
  assert.ok(mean(all.map((x) => x.chosen)) > mean(all.map((x) => x.all)) + 0.1, `${mean(all.map((x) => x.chosen))}, and all of them ${mean(all.map((x) => x.all))}`);
  assert.ok(mean(all.map((x) => x.chosen)) > mean(all.map((x) => x.seed)) - 0.3, `${mean(all.map((x) => x.chosen))}, and their seeds ${mean(all.map((x) => x.seed))}`);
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

test("rules are born, and what the riff has learnt a hand on a plate does too", () => {
  const own = new Set(STROKES.map((r) => r.name)), shared = (life) => life.filter((x) => x.by && own.has(x.by)).length;
  assert.ok(mean(lived.map((x) => x.learnt.length)) > 2);
  assert.ok(mean(lived.map((x) => shared(x.plates))) > 2);
  // After it breaks what the song has made itself leads. (What was only taken back is not counted.)
  const after = lived.map((x) => [...x.late.slice(1), ...x.left.slice(1)]), mine = after.map((all) => all.filter(({ by }) => by && !own.has(by) && by !== "sinks" && !by.endsWith("undone")).length);
  assert.ok(mean(mine) >= 2.5, `${mean(mine)} steps a song by rules of its own`);
});
