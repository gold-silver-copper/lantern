// What has to be true of remixes of somebody's own song: their texts, whoever the song is and whatever the genre; and that she is heard by those who live with her.
import { test } from "node:test";
import assert from "node:assert/strict";
import { WIDE } from "../../ghost/commits.js";
import { evened } from "../../ear/guest.js";
import { GENRES } from "../../ghost/guest/genres.js";
import { tempi } from "../../ghost/guest/plan.js";
import { Renderer } from "../../engine/render.js";
import { Voice, begin, fitted, host, run } from "../../ghost/kit.js";
import { lived, told } from "../../ghost/song.js";
import { written as mine } from "../../ghost/timeline.js";
import { lowering } from "../../engine/balance.js";
import { blows, called, guessed, stands } from "../../engine/under.js";
import { random } from "../../music/random.js";
import { perform, write } from "../../music/song.js";
import { endlessly } from "../../ghost/guest/endless.js";
import { FAMILIES, desked, turnOf, written } from "../../ghost/guest/remixes.js";
import { guest, words } from "../../players/index.js";
import { genre } from "../songs.js";
import { made } from "../guests.js";

const SONGS = [{}, { seed: 2, bpm: 84.3, mode: "major", tonic: 9, tuning: 0.3 }, { seed: 3, bpm: 153, bars: 90, mode: "harmonic", tonic: 11, tuning: -0.2 }, { seed: 4, bpm: 101.7, bars: 9, somebody: 0, tonic: 1, mode: "dorian" }, { seed: 5, bpm: 140, bars: 160, tonic: 6, mode: "phrygian" }, { seed: 6, bpm: 64, bars: 44, tonic: 2 }, { seed: 7, bpm: 173, bars: 120, tonic: 7, mode: "major" }];

test("in every genre, of every song, a remix is a program that runs, fits the page, lasts as long as it should, and has her whole and in the blow", async () => {
  const wrong = [];
  for (const [name, is] of Object.entries(GENRES)) {
    const { usual } = await genre(name);
    for (const [i, how] of SONGS.entries()) for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const at = `${name}, song ${i + 1}, seed ${seed}`;
      try {
        const it = made(how); it.who.tuned = (seed >> 1) % 2 === 0; const what = written(name, it, seed), wide = what.commits.flatMap((c) => c.text.split("\n")).filter((r) => r.length > WIDE), high = Math.max(...what.commits.map((c) => c.text.split("\n").length));
        if (wide.length) wrong.push(`${at}: ${wide[0].length} letters: ${wide[0]}`); if (high > 60) wrong.push(`${at}: ${high} rows`);
        const score = perform(write(() => told(name, what, desked(usual)), `${name}/${seed}`)), seconds = score.sounding / 48000, { bpm, each, up } = what.about;
        if (!(seconds >= 60 && seconds <= 235)) wrong.push(`${at}: ${seconds.toFixed(0)} s`);
        if (!what.about.by && !(bpm >= is.range[0] - 0.01 && bpm <= is.range[1] + 0.01)) wrong.push(`${at}: ${bpm} BPM`);
        const fit = fitted(it.who, bpm, what.about.key); if (fit.each !== each || fit.up !== up) wrong.push(`${at}: the kit has her ${fit.up} up and ${fit.each} beats, and he meant ${up} and ${each}`);
        const hers = score.events.filter((e) => e.tape?.song), blow = score.sections.filter((s) => s.heat >= 0.95); if (!blow.length || blow.some((s) => !hers.some((e) => e.f < s.f + s.n && e.f + e.n > s.f))) wrong.push(`${at}: a blow without her`);
        // (Who leads may be anybody, or an instrument: so plan.js and genres.js call him nothing. Families that tell of people of their own say of those what they like.)
        if (!what.about.by) for (const c of what.commits) { const said = /\b(she|her|hers|singer)\b/.exec(`${c.why}\n${c.text}`); if (said) wrong.push(`${at}: says "${said[0]}" in "${c.why}"`); }
        if (what.commits.length < 12) wrong.push(`${at}: ${what.commits.length} commits`);
      } catch (e) { wrong.push(`${at}: ${e.message.slice(0, 200)}`); }
    }
  }
  assert.ok(!wrong.length, `${wrong.length}:\n${wrong.slice(0, 24).join("\n")}`);
});

test("she is heard where she is, however her tape is cut, and whoever lives with her hears her too", () => {
  const { who } = made({}); begin(); who.heard.voice = [[0, 1, 5], [1, 1, 6], [2, 2, 8], [4, 4, 3]]; host(who);
  const ask = (text) => { const { names } = run(`const bpm = 120\nconst key = "e minor"\n${text}`, "x", { time: 0, bar: 0, bars: 4, anew: { time: 0, bar: 0 } }); return names; }, at = (v) => [0, 0.5, 1, 2.5, 3.5, 5].map((t) => v.at(t));
  assert.deepEqual(at(ask("const her = song.voice.play(song.bar(1, 2))").her), [5, 5, 6, 8, 8, 3]);
  assert.deepEqual(at(ask("const her = song.voice.play([2, 3, 0, 1, 4, 5, 6, 7, 8, 9, 10])").her), [6, 6, 5, 8, 8, 3]);
  assert.deepEqual(at(ask("const her = song.voice.play(slice(0, { long: 8, back: true }))").her).slice(0, 5), [8, 8, 8, 5, 5].map((x, i) => (i === 3 ? 6 : x)));
  const { him } = ask("const her = song.voice.play(song.bar(1, 2))\nfunction* asks() { for (;;) yield [her.at() ?? rest, 1] }\nconst him = organ(\"flute\").play(asks())"); assert.ok(him instanceof Voice);
  assert.deepEqual(him.heard.slice(0, 6).map((e) => e.is), [5, 6, 8, 8, 3, 3]);
  const living = ask("function* cuts() { for (let i = 0;; i++) yield i }\nfunction* asks() { for (;;) yield [her.at() ?? rest, 1] }\nconst her = song.voice.play(cuts())\nconst him = organ(\"flute\").play(asks())");
  assert.deepEqual(living.him.heard.slice(0, 5).map((e) => e.is), [5, 6, 8, 8, 3]);
  host(null); assert.throws(() => ask("const her = song.voice"), /no song of yours/);
});

test("a beat that trembles is evened, a machine's stays where it is, and a tempo that turns is followed within two bars", () => {
  const even = Float64Array.from({ length: 80 }, (_, i) => 1000 + 24000 * i); evened(even).forEach((b, i) => assert.ok(Math.abs(b - even[i]) < 1e-3));
  const rand = random("tremble"), shaken = evened(even.map((b) => b + 1900 * (rand() - 0.5))); let most = 0; for (let i = 8; i < 72; i++) most = Math.max(most, Math.abs(shaken[i] - even[i])); assert.ok(most < 700, `${most}`);
  let at = 0; const turns = Float64Array.from({ length: 80 }, (_, i) => (at += i <= 40 ? 24000 : 26400)), own = evened(turns); own.forEach((b, i) => assert.ok(Math.abs(b - turns[i]) < (Math.abs(i - 40) < 8 ? 1500 : 60), `${i}: ${b - turns[i]}`));
});

/** The stretches of a remix in which nobody is heard for longer than a breath before a blow: `who` is what is true of the song, whatever its text was written from. */
function silences(name, usual, what, who, seed) {
  const score = perform(write(() => told(name, { ...what, guest: who }, desked(usual)), `${name}/${seed}`), 48000, { still: true }), { each, bpm } = what.about, beat = (60 * 48000) / bpm, whole = 4 * who.bars, heard = [];
  for (const e of score.events) {
    if (e.tape?.song !== "voice") { heard.push([e.f, e.f + e.n]); continue; }
    const a = e.from / each, long = e.n / beat / (e.slow ?? 1) / each; for (const again of [0, whole]) for (const [b, d] of who.heard.voice) { const x = Math.max(a, b + again), y = Math.min(a + long, b + d + again); if (y > x) { const at = (t) => e.f + (e.rev ? a + long - t : t - a) * each * (e.slow ?? 1) * beat; heard.push([Math.min(at(x), at(y)), Math.max(at(x), at(y))]); } }
  }
  heard.sort((p, q) => p[0] - q[0]); let at = 0; const out = [];
  for (const [a, b] of [...heard, [score.sounding, score.sounding]]) { const s = score.sections.findLast((s) => s.f <= at + 1) ?? score.sections[0]; if (a - at > (4.1 * s.n) / (s.bars * (s.meter ?? score.meter))) { out.push(`${name} ${seed}: ${((a - at) / 48000).toFixed(1)} s from ${(at / 48000).toFixed(0)} s on, in "${s?.name}"`); } at = Math.max(at, b); }
  return out;
}
/** Somebody who is silent for bars, in many places. */
const GAPS = [[16, 20], [64, 68], [128, 132], [32, 36], [44, 64], [180, 200]], silent = (who) => ({ ...who, heard: { ...who.heard, voice: who.heard.voice.filter(([a, b]) => !GAPS.some(([x, y]) => a < y && a + b > x)) }, words: who.words.map((w, h) => (GAPS.some(([x, y]) => h / 2 >= x && h / 2 < y) ? 0 : w)) });

test("no remix is silent for longer than a breath before a blow, though who leads is silent for bars", async () => {
  const wrong = [];
  for (const name of Object.keys(GENRES)) { const { usual } = await genre(name); for (let seed = 1; seed <= 10; seed++) { const it = made({ seed: 1 + (seed % 3) }), who = silent(it.who); wrong.push(...silences(name, usual, written(name, { ...it, who }, seed), who, seed)); } }
  assert.ok(!wrong.length, `${wrong.length}:\n${wrong.slice(0, 14).join("\n")}`);
});

test("nor is one that was written while the voice was only guessed at, once the true voice has come in and is silent where the guess sang", async () => {
  const wrong = [];
  for (const name of Object.keys(GENRES)) { const { usual } = await genre(name); for (const how of ["ear", "part"]) for (let seed = 1; seed <= 10; seed++) { const it = made({ seed: 1 + (seed % 3) }); wrong.push(...silences(name, usual, written(name, { ...it, how }, seed), silent(it.who), seed)); } }
  assert.ok(!wrong.length, `${wrong.length}:\n${wrong.slice(0, 14).join("\n")}`);
});

test("who writes remixes takes turns: each of them has every number of his own, once", () => {
  assert.ok(FAMILIES.length >= 1);
  for (const many of [1, 2, 3]) { const all = Array.from({ length: 12 * many }, (_, i) => turnOf(i + 1, many)); for (let by = 0; by < many; by++) assert.deepEqual(all.filter((t) => t.by === by).map((t) => t.seed), Array.from({ length: 12 }, (_, i) => i + 1)); if (many > 1) for (let i = 1; i < all.length; i++) assert.notEqual(all[i].by, all[i - 1].by); }
});

test("who writes without end is dealt her: she is in nearly all of it, whole for eight bars before anybody and again after the first blow where she is an instrument, and two songs do not begin alike", () => {
  const wrong = [];
  for (const name of Object.keys(GENRES)) {
    const firsts = new Set(), lifts = []; let mouths = 0, many = 0;
    for (const [i, how] of [...SONGS, { seed: 8, bpm: 172, tonic: 7 }, { seed: 9, bpm: 95, mode: "major", tonic: 3 }].entries()) for (const seed of [1, 2, 3]) {
      const at = `${name}, song ${i + 1}, seed ${seed}`, it = made(how), { title, commits, about, code } = endlessly(name, it, seed), all = commits.map((c, k) => ({ ...c, text: k ? c.text : code })), bars = (of) => of.reduce((n, c) => n + c.bars, 0), far = Math.abs(about.up), has = all.filter((c) => /= song\./.test(c.text));
      lifts.push(far); if (far > (name === "breakcore" ? 5 : 3)) wrong.push(`${at}: she is moved by ${about.up} semitones`);
      if (bars(has) < 0.8 * bars(all)) wrong.push(`${at}: she is in ${bars(has)} bars of ${bars(all)}`);
      const alone = all.filter((c) => /= song\.all\b/.test(c.text)), blow = all.findIndex((c) => c.drop);
      if (!(blow > 0 && /= song\.all\b/.test(all[0].text))) wrong.push(`${at}: somebody is there before her`);
      if (about.mouth && !alone.some((c) => c.bars >= 8 && all.indexOf(c) > blow)) wrong.push(`${at}: she is nowhere whole after the first blow`);
      for (const c of all) if (c.drop && Number(/^const heat = ([\d.]+)/m.exec(c.text)[1]) < 0.7) wrong.push(`${at}: a blow that is none`);
      if (name === "dubstep" && all.some((c) => c.drop && !/= wobble\(/.test(c.text))) wrong.push(`${at}: a blow without the jaw`);
      // (That she is there says nothing of whether anybody hears her: once she was, in every bar, 20 dB under a filtered break.)
      for (const [k, c] of all.entries()) for (const [, level] of c.text.matchAll(/^const (?:band|others|behind) = song[^]*?\.level\((-?[\d.]+)\)/gm)) if (Number(level) < -3) wrong.push(`${at}: her band is at ${level} dB in commit ${k + 1}`);
      if (seed === 1) firsts.add(title); many++; if (about.mouth) mouths++;
    }
    if (lifts.filter((x) => x > 2).length > many / 3) wrong.push(`${name}: she is moved by more than two semitones in ${lifts.filter((x) => x > 2).length} of ${many}`);
    if (firsts.size < 6) wrong.push(`${name}: nine songs begin with ${[...firsts].join(", ")}`);
    if (name === "black-metal" ? mouths : mouths < many / 12 || mouths > 0.9 * many) wrong.push(`${name}: ${mouths} of ${many} are sung by her syllables`);
  }
  assert.ok(!wrong.length, `${wrong.length}:\n${wrong.slice(0, 24).join("\n")}`);
});

test("while the voice is only guessed at, who writes without end has it no instrument, and never alone", () => {
  const wrong = [];
  for (const name of Object.keys(GENRES)) for (const [i, how] of SONGS.entries()) for (const seed of [1, 2, 3]) {
    const { commits, code } = endlessly(name, { ...made(how), how: "ear" }, seed), all = [code, ...commits.slice(1).map((c) => c.text)];
    for (const text of all) if (/= words\(/.test(text) || (/= song\.voice\b/.test(text) && !/= song\.(bed|all|groove|tape)\b/.test(text))) wrong.push(`${name}, song ${i + 1}, seed ${seed}`);
  }
  assert.ok(!wrong.length, `${wrong.length}: ${wrong.slice(0, 8).join("; ")}`);
});

test("her syllables are an instrument: each note is the one that is most like it, those she sang one after another are not cut, and a tape that runs faster is not bent for it", () => {
  const tune = [[0, 1, 1], [1, 1, 3], [2, 2, 5], [8, 1, 8]], words_ = tune.map(([a, b, d]) => ({ from: a, long: b, midi: 60 + [0, 2, 3, 5, 7, 8, 10][(d - 1) % 7] + 12 * Math.floor((d - 1) / 7), sure: 1, hook: true }));
  const n = 48000 * 8, side = new Int16Array(n).fill(1000), tape = { a: [side, side], v: [side, side], d: [side, side], grain: 1 / 16384, beats: Float64Array.from({ length: 17 }, (_, i) => i * 24000), first: 0, tuning: 0, gains: { voice: 1, bed: 1 }, hits: new Float32Array(40), who: "voice", words: words_ };
  const it = words({ each: 1, lies: 2 }).make({ rate: 48000, bpm: 120, clock: [], tape }), events = [[0, 1, 62], [1, 1, 65], [2, 2, 69]].map(([at, long, midi]) => ({ f: at * 24000, n: long * 24000, midi, vel: 0.75 }));
  it.ready(events); const cuts = events.map((e) => it.cuts.get(e));
  assert.deepEqual(cuts.map((c) => c.from), [0, 1, 2]); assert.ok(cuts.every((c) => c.up === 2 && c.slow === 1)); assert.equal(new Set(events.map((e) => it.m.runs.get(it.cuts.get(e)))).size, 1);
});

test("there is a tempo for every song in every genre at which she is as she was sung, and the kit finds the same; and that is within two semitones nearly always", () => {
  const three = new Map(); let all = 0;
  for (const [name, is] of Object.entries(GENRES)) for (let bpm = 50; bpm <= 206; bpm += 0.9) for (const tuning of [-0.4, 0, 0.45]) {
    const [best] = tempi({ bpm, tuning }, is); assert.ok(best, `${name} at ${bpm}`); assert.ok(Math.abs(best.up) <= 3); if (Math.abs(best.up) === 3) three.set(name, (three.get(name) ?? 0) + 1); all++;
    for (const t of tempi({ bpm, tuning }, is).slice(0, 4)) { const tonic = (9 + t.up + 24) % 12, { each, up } = fitted({ bpm: bpm * 2 ** (-tuning / 12), key: { tonic: 9 } }, t.bpm, `${["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"][tonic]} minor`); assert.ok(Math.abs(each - t.each) < 1e-9 && up === t.up, `${name}, she at ${bpm}: ${t.up} up, ${t.each} beats; the kit says ${up} and ${each}`); }
  }
  for (const [name, n] of three) assert.ok(n < 0.1 * (all / Object.keys(GENRES).length), `${name}: of ${n} in ${all / 5} she is moved by three`);
});

test("the 808 of trap has a line of its own and is silent for a good part of it, even under somebody who never stops talking", async () => {
  const { usual } = await genre("trap"), lines = new Set();
  for (let seed = 1; seed <= 6; seed++) {
    const it = made({ seed }); it.who.heard.voice = Array.from({ length: 8 * it.who.bars }, (_, h) => [h / 2, 1 / 2, 1 + (h % 5)]);
    const what = written("trap", it, 2 * seed - 1), score = perform(write(() => told("trap", what, desked(usual)), `trap/${seed}`), 48000, { still: true }), beat = (60 * 48000) / what.about.bpm, him = score.players.findIndex((p) => p === "him"), blow = score.sections.find((s) => s.heat >= 0.95), own = score.events.filter((e) => e.p === him && e.f >= blow.f && e.f < blow.f + blow.n);
    const played = own.reduce((n, e) => n + e.n, 0) / blow.n, ones = own.filter((e) => [0, 8].some((one) => Math.abs((e.f - blow.f) / beat - one) < 0.05)).length;
    assert.ok(own.length && played < 0.75, `${seed}: he plays for ${played.toFixed(2)} of it`); assert.ok(own.length <= 12, `${seed}: ${own.length} strokes in four bars`); assert.equal(ones, 2, `${seed}: the one of each two bars`);
    lines.add(own.map((e) => ((e.f - blow.f) / beat).toFixed(1)).join(" "));
  }
  assert.ok(lines.size >= 4, `${lines.size} lines in six takes`);
});

test("the dark bell of trap says its four notes in every two bars, and speaks into a gap where there is one", async () => {
  const { usual } = await genre("trap");
  for (let seed = 1; seed <= 6; seed++) {
    const it = made({ seed }); it.who.heard.voice = Array.from({ length: it.who.bars / 2 }, (_, i) => [8 * i, 3, 5]);
    const what = written("trap", it, 2 * seed - 1), score = perform(write(() => told("trap", what, desked(usual)), `trap/${seed}`), 48000, { still: true }), beat = (60 * 48000) / what.about.bpm, bell = score.players.findIndex((p) => p === "chime"), blow = score.sections[score.sections.findLastIndex((s) => s.heat >= 0.95)], own = score.events.filter((e) => e.p === bell && e.f >= blow.f - 9 && e.f < blow.f + blow.n).map((e) => (e.f - blow.f) / beat);
    assert.equal(own.length, 8, `${seed}: ${own.length} notes in four bars`);
    const { each } = what.about, free = own.filter((x) => { const b = (((x / each) % 8) + 8) % 8; return b > 2.9; }).length; if (each === 1) assert.ok(free >= 6, `${seed}: ${own.map((x) => x.toFixed(1)).join(" ")}`);
  }
});

test("in trap who writes without end has an 808 that lets go round the clap, as often as it strikes, and where her syllables have the tune somebody answers them with a phrase of his own", () => {
  const wrong = []; let bells = 0, mouths = 0;
  for (const [i, how] of SONGS.entries()) for (const seed of [1, 2, 3, 4]) {
    const at = `song ${i + 1}, seed ${seed}`, it = made(how), { commits, code, about } = endlessly("trap", it, seed), all = commits.map((c, k) => ({ ...c, text: k ? c.text : code }));
    host(it.who); const past = lived(all), him = /^const (\w+) = sub808\(/m.exec(all.map((c) => c.text).join("\n"))[1]; let bar = 0, on = 0, whole = 0;
    for (const c of all) { if (Number(/^const heat = ([\d.]+)/m.exec(c.text)[1]) >= 0.95) { const a = 4 * bar, z = a + 4 * c.bars; whole += z - a; for (const e of past[him]) if (e.is !== null) on += Math.max(0, Math.min(z, e.to) - Math.max(a, e.from)); } bar += c.bars; }
    if (on > 0.97 * whole || on < 0.4 * whole) wrong.push(`${at}: the 808 sounds ${(100 * on / whole).toFixed(0)} % of the blows`);
    if (about.mouth) { mouths++; if (all.some((c) => c.drop && /\.play\(answers\(\)\)/.test(c.text))) bells++; }
  }
  host(null); if (bells < 0.8 * mouths) wrong.push(`${bells} of ${mouths} have an answer`);
  assert.ok(!wrong.length, wrong.join("\n"));
});

test("the first blow has few, the next more, and all of them are together only in the last, which is the loudest; and soon after its last note it is over", async () => {
  const wrong = [];
  for (const name of Object.keys(GENRES)) { const { usual } = await genre(name); for (let seed = 1; seed <= 8; seed++) {
    const what = written(name, made({ seed }), seed), score = perform(write(() => told(name, what, desked(usual)), `${name}/${seed}`), 48000, { still: true }), hers = new Set(what.commits.flatMap((c) => [...c.text.matchAll(/^const (\w+) = words\(/gm)].map(([, x]) => x))), who = (s) => new Set(score.events.filter((e) => !e.tape?.song && e.f < s.f + s.n && e.f > s.f - 2400).map((e) => score.players[e.p].replace(/_\d+$/, "")).filter((x) => !hers.has(x))).size;
    const blows = []; score.sections.forEach((s, i) => { if (what.commits[i].drop) blows.push([]); if (s.heat >= 0.78 && blows.length) blows.at(-1).push(s); });
    const many = blows.map((b) => Math.max(...b.slice(0, 3).map(who))), last = Math.max(...blows.at(-1).map(who)), gains = blows.map((b) => b[0].gain ?? 0);
    // (Who writes without end cannot leave out anybody to whom others listen.)
    if (!(many[0] < last || (what.about.by && many[0] === last))) wrong.push(`${name} ${seed}: ${many.join(", ")}, and ${last} in the last`);
    if (gains.at(-1) !== 0 || gains.slice(0, -1).some((g, i) => g !== (i ? -1 : -2))) wrong.push(`${name} ${seed}: gains ${gains.join(", ")}`);
    const out = (score.frames - score.sounding) / 48000; if (out < 1 || out > 2) wrong.push(`${name} ${seed}: ${out} s after the end`);
  } }
  assert.ok(!wrong.length, `${wrong.length}:\n${wrong.slice(0, 12).join("\n")}`);
});

test("a blow that stands lower comes out lower by just that, however hard the master holds it; and who types into it is no louder than it was", () => {
  const tone = (gain) => { const made = write(told("x", { title: "x", commits: [0, gain].map((gain, i) => ({ bars: 2, bar: 2 * i, why: `${i}`, text: `const bpm = 120\nconst key = "a minor"\nconst heat = 1\nconst a = organ("principal", { level: 12 }).play([[[1, 5, 8], 8]])`, ...(gain && { gain }) })) }, { master: { loud: 8, top: 0 }, house: {} }), "x/1"), score = perform(made), r = new Renderer(score, made), l = new Float32Array(score.frames), x = new Float32Array(score.frames); r.fill(l, x); const rms = (a, b) => Math.sqrt(l.subarray(a, b).reduce((s, y) => s + y * y, 0) / (b - a)), { at } = score; return 20 * Math.log10(rms(at[3], at[4] - 4800) / rms(at[1], at[2] - 4800)); };
  assert.ok(Math.abs(tone(-4) - tone(0) + 4) < 0.15, `${tone(-4) - tone(0)}`);
  const typed = mine([{ bars: 4, bar: 0, why: "a", text: "x" }, { bars: 4, bar: 4, why: "b", text: "y", gain: -4 }], 6, { text: "z", why: "you" }); assert.equal(typed.at(-1).gain, -4); assert.equal(mine([{ bars: 4, bar: 0, why: "a", text: "x" }], 2, { text: "z", why: "you" }).at(-1).gain, undefined);
});

test("whoever her band is, her strokes lie on our beat though her pace wanders by four in a hundred, and a tape that only trembles is never cut", () => {
  const R = 48000, laid = (pace) => { const beats = [R / 2]; for (let b = 0; b < 140; b++) beats.push(beats.at(-1) + (60 * R) / (164 * pace(b))); return beats; };
  const wanders = laid((b) => 1 + (Math.floor(b / 32) % 2 ? 1 : -1) * 0.04 * (1 - (b % 32) / 16)), rand = random("tremble"), trembles = laid(() => 1).map((x) => x + 300 * (rand() - 0.5));
  const played = (part, beats) => {
    const n = Math.ceil(beats.at(-1) + R), side = new Int16Array(n), none = new Int16Array(n), hits = new Float32Array(2 * beats.length); beats.forEach((x, i) => { hits[2 * i] = 1; for (let k = 0; k < 600; k++) side[Math.round(x) + k] += 12000 * Math.sin((2 * Math.PI * 900 * k) / R) * Math.exp(-k / 120); }); for (let i = 0; i < n; i++) side[i] += 900 * Math.sin((2 * Math.PI * 220 * i) / R);
    const tape = { a: [side, side], v: [side, side], d: [none, none], grain: 1 / 16384, beats: Float64Array.from(beats), first: 0, tuning: 0, gains: { all: 1, voice: 1, groove: 1 }, hits }, per = (60 * R) / 164, m = guest(part, { up: 0, each: 1 }).make({ rate: R, bpm: 164, clock: [], tape }), events = Array.from({ length: 8 }, (_, p) => ({ f: Math.round(16 * p * per), n: Math.round(16 * per), vel: 1, tape: { song: part, each: 1 }, from: 16 * p, rate: 1, slow: 1, up: 0 }));
    m.ready(events); const len = 128 * Math.ceil(per), l = new Float32Array(len), r = new Float32Array(len); let at = 0, cuts = null, spliced = false;
    for (const e of events) { m.run(l.subarray(at, e.f), r.subarray(at, e.f), 0, e.f - at); m.note(e); at = e.f; cuts ??= m.playing[0]; } for (; at < len; at += 480) { m.run(l.subarray(at, at + 480), r.subarray(at, at + 480), 0, Math.min(480, len - at)); }
    spliced = !cuts.runs; const off = []; for (let b = 1; b < 127; b++) { const mid = Math.round(b * per), bent = (k) => Math.abs(l[k] - 2 * l[k - 3] + l[k - 6]); let top = 0; for (let k = mid - 5000; k < mid + 5000; k++) top = Math.max(top, bent(k) || 0); for (let k = mid - 5000; k < mid + 5000; k++) if (bent(k) > 0.35 * top) { off.push(Math.abs(k - mid) / 48); break; } }
    return { most: Math.max(...off), spliced };
  };
  for (const [part, within] of [["all", 4], ["groove", 4], ["voice", 8]]) { const { most } = played(part, wanders); assert.ok(most < within, `${part}: ${most.toFixed(1)} ms off`); }
  for (const part of ["all", "voice"]) { const { most, spliced } = played(part, trembles); assert.ok(!spliced && most < 8, `${part}: ${most.toFixed(1)} ms, ${spliced ? "cut" : "whole"}`); }
});

test("her voice and her bed are one recording: wherever each began, from the next bar on they are at the same place of it, to the sample", () => {
  const R = 48000, beats = [R / 2], BPM = 164; for (let b = 0; b < 80; b++) beats.push(beats.at(-1) + (60 * R) / (BPM * (1 + 0.04 * Math.sin(b / 5))));
  const n = Math.ceil(beats.at(-1) + R), [a, v, d] = [0, 1, 2].map(() => new Int16Array(n)); let turn = 0;
  for (let i = 0; i < n; i++) { const t = i / R; turn += (2 * Math.PI * 300 * (1 + 0.1 * Math.sin(3 * t))) / R; v[i] = 3000 * (Math.sin(turn) + 0.5 * Math.sin(2 * turn)); a[i] = v[i] + 2500 * (Math.sin(2 * Math.PI * 110 * t) + Math.sin(2 * Math.PI * 277 * t)); }
  for (const x of beats) for (let k = 0; k < 900; k++) { const y = 7000 * Math.sin((2 * Math.PI * 190 * k) / R) * Math.exp(-k / 200); d[Math.round(x) + k] += y; a[Math.round(x) + k] += y; }
  const hits = new Float32Array(2 * beats.length); for (let b = 0; b < beats.length; b += 3) hits[2 * b] = 1;
  const tape = { a: [a, a], v: [v, v], d: [d, d], grain: 1 / 16384, beats: Float64Array.from(beats), first: 0, tuning: 0, gains: { voice: 1, bed: 1 }, hits };
  for (const [up, bpm] of [[0, BPM], [-2, 150], [4, 200]]) {
    const per = (60 * R) / bpm, heads = [["voice", 5], ["bed", 0]].map(([part, from]) => { const m = guest(part, { up, each: 1 }).make({ rate: R, bpm, clock: [], tape }), e = { f: Math.round(from * per), n: Math.round((64 - from) * per), vel: 1, tape: { song: part, each: 1 }, from, rate: 1, slow: 1, up: 0 }; m.ready([e]); return { m, e }; }), L = new Float32Array(480); let most = 0;
    for (const { m, e } of heads) { m.at = 0; while (m.at < e.f) { const k = Math.min(480, e.f - m.at); m.run(L, L, 0, k); m.at += k; } m.note(e); }
    for (let b = 9; b < 63; b++) { for (const h of heads) for (const to = Math.round((b + 0.2) * per); h.m.at < to;) { const k = Math.min(480, to - h.m.at); h.m.run(L, L, 0, k); h.m.at += k; } most = Math.max(most, Math.abs(heads[0].m.playing[0].x - heads[1].m.playing[0].x)); }
    assert.ok(most <= 1, `${up} semitones at ${bpm}: ${most.toFixed(1)} samples apart`);
  }
});

test("what leads to a blow and what follows it comes out softer than the blow, by six dB and more or by two, whoever wrote it; and who types there is no louder", async () => {
  const wrong = [], R = 48000;
  for (const name of Object.keys(GENRES)) { const { usual } = await genre(name); for (let seed = 1; seed <= 8; seed++) {
    const what = written(name, made({ seed }), seed), { sections } = perform(write(() => told(name, what, desked(usual)), `${name}/${seed}`), R, { still: true }), rand = random(`${name} ${seed}`), sounds = sections.map((s) => (blows(s) ? -11 + (s.gain ?? 0) + (s.gain ? rand.pick(-1, 0, 3) : 0) : rand.pick(-12, -13, -16, -22)));
    const under = Object.fromEntries(sections.map((s) => [called(s), null])), first = sections.find((s) => !blows(s) && s.f > 60 * R), work = lowering({ sections }, under, function* (s) { return sounds[sections.indexOf(s)]; }, () => first.f); work.next(); assert.notEqual(under[called(first)], null, "the one that is heard next comes first"); while (!work.next().done);
    const comes = sections.map((s, i) => sounds[i] + stands({ sections, under }, i) - (s.gain ?? 0)); sections.forEach((s, i) => { const x = comes[i]; if (blows(s)) { if (x > -11 + (s.gain ?? 0) + 0.06 || (!s.gain && x !== sounds[i])) wrong.push(`${name} ${seed}: blow ${i} comes at ${x}, and the last at -11`); return; } for (const by of [-1, 1]) { let k = i; while (sections[k] && !blows(sections[k])) k += by; if (by < 0) while (k > 0 && blows(sections[k - 1])) k--; if (sections[k] && x > comes[k] - (by > 0 ? 6 : 2)) wrong.push(`${name} ${seed}: ${i} comes at ${x}, the blow beside it at ${comes[k]}`); } });
  } }
  assert.ok(!wrong.length, `${wrong.length}:\n${wrong.slice(0, 12).join("\n")}`);
  const sections = [{ name: "a", heat: 0.5 }, { name: "you", heat: 1, gain: -4 }, { name: "b", heat: 1, gain: -4 }, { name: "you", heat: 0.5, gain: -4 }, { name: "c", heat: 0.5 }], score = { sections, under: { "0.5 a": -3, "1 b": 0, "0.5 c": null } }, all = () => sections.map((_, i) => stands(score, i));
  assert.deepEqual(all(), [-3, -7, -4, -4, null]); guessed(score, 4); assert.deepEqual(all(), [-3, -7, -4, -4, -5.5]);
});

test("every way through a song has three blows and more, each with something softer before it", () => {
  for (const name of Object.keys(GENRES)) for (let seed = 1; seed <= 15; seed += 2) { const { commits, about } = written(name, made({ seed }), seed), hot = (c) => Number(/const heat = ([\d.]+)/.exec(c.text)[1]) >= 0.78; const begun = commits.filter((c, i) => c.drop && (!i || !hot(commits[i - 1]))).length; assert.ok(begun >= 3, `${name} ${seed}, "${about.way}": ${begun} blows`); }
});
