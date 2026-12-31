// The life of a black metal tune: each step can be followed, it wears and grows back as another, and the two belong together.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chords, notes, random, unlike } from "../../music/index.js";
import { CHARACTERS, FOLLOWED, GROWS, WEARS, aching, concord, drumming, footing, groundMoves, life, lost, missed, moves, pounding, sentences, spelt } from "../../music/black-metal.js";
import { hits, inBars } from "../../music/phrase.js";
import { perform, pitch, readKey, write } from "../../music/song.js";
import { KITS } from "../../players/drums-kits.js";
import { sent } from "../../music/desk.js";
import { spans } from "../lab/spans.js";
import blackMetal from "../../songs/black-metal.js";

const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length;
const LIVES = Array.from({ length: 200 }, (_, i) => life(random(`black-metal/${i + 1}`)));
const of = (it, ...acts) => it.scenes.filter((s) => acts.includes(s.act)).flatMap((s) => s.passes);
const text = (line) => line.events.map((e) => `${e.at}:${e.degree}/${e.dur}`).join(" ");

test("every character is heard, and never twice in a row", () => {
  const names = LIVES.map((it) => it.character.name);
  assert.deepEqual(new Set(names), new Set(CHARACTERS.map((c) => c.name)));
  names.slice(1).forEach((name, i) => assert.notEqual(name, names[i], `songs ${i + 1} and ${i + 2}`));
});

test("a tune is eight whole bars whatever is done to it, and no note lies over a bar line", () => {
  for (const meter of [3, 4]) {
    const it = moves(meter), rand = random(`moves/${meter}`), way = inBars(meter).chords("i | VI | iv | v | i | III | VII | i");
    let line = inBars(meter).notes(meter === 3 ? "5:2 6:1 | 8:3 | 7:1 6:1 5:1 | 4:3/2 5:1/2 6:1 | 5:2 6:1 | 9:3 | 8:1 7:2 | 2:1 1:2" : "5:3 6:1 | 8:4 | 7:1 6:1 5:2 | 4:3/2 5:1/2 6:2 | 5:3 6:1 | 9:4 | 8:2 7:2 | 2:1 1:3");
    const first = line;
    for (let i = 0; i < 600; i++) {
      const [name, { terms, make }] = rand.pick(Object.entries(it)), k = rand.int(0, 7);
      line = terms === 2 ? make({ way }, line, first, k) : make({ way }, line, k, name === "takes" ? rand.pick(1, 2, 4) : rand.pick(-2, -1, 1, 2));
      assert.ok(line.len.is(8 * meter), name);
      line.events.forEach((e, j, all) => {
        assert.ok(e.dur > 0 && Number.isInteger(e.degree) && Math.floor(e.at / meter) === Math.ceil((e.at + e.dur) / meter) - 1, `${name}: ${text(line)}`);
        if (j) assert.ok(e.at >= all[j - 1].at + all[j - 1].dur, `${name} says two at once: ${text(line)}`);
      });
      assert.equal(text(spelt(line, meter)), text(line), "written down it is the same");
    }
  }
});

test("each step can be followed, and the last is far from the first", () => {
  const steps = [];
  for (const it of LIVES) {
    const all = [{ tune: it.first }, ...of(it, "WEAR"), of(it, "RUIN")[0], ...of(it, "GROW")];
    all.slice(1).forEach((p, i) => { const step = unlike(p.tune, all[i].tune); steps.push(step); assert.ok(step <= FOLLOWED, `${it.kind}: a step of ${step}, by ${p.by}`); });
    // (A slow tune has a note or two to a bar, and both have one where the bar begins: that much they share, however far they are apart.)
    assert.ok(unlike(it.first, it.last) > 0.35, `${it.kind} ends ${unlike(it.first, it.last)} from its beginning`);
  }
  assert.ok(mean(LIVES.map((it) => unlike(it.first, it.last))) > 0.5, `they end ${mean(LIVES.map((it) => unlike(it.first, it.last)))} from their beginnings`);
  assert.ok(mean(steps) > 0.12 && mean(steps) < 0.42, `steps of ${mean(steps)}`);
  assert.ok(steps.filter((s) => s === 0).length < steps.length / 25, "it does not stand still");
});

test("it wears to a ruin, others have what it lost, and it grows back", () => {
  for (const it of LIVES) {
    const full = it.first.events.length, [ruin] = of(it, "RUIN");
    // (Of its own notes, that is: a tune that had one or two to a bar has as many still, but they are others.)
    const stand = full - ruin.lost.events.length;
    assert.ok(stand <= 0.6 * full, `${it.kind}: ${stand} of ${full} notes stand`);
    assert.ok(ruin.tune.events.length < full, `${it.kind}: ${ruin.tune.events.length} notes, and it had ${full}`);
    assert.ok(it.last.events.length > ruin.tune.events.length + 3, `${it.kind}: ${it.last.events.length} after ${ruin.tune.events.length}`);
    assert.ok(ruin.lost.events.length >= 6);
    // (What stands and what is lost are all of it, and nothing is in both.)
    for (const p of of(it, "WEAR")) for (const e of it.first.events) assert.equal(p.tune.events.some((n) => n.at.is(e.at) && n.degree === e.degree), !p.lost.events.includes(e));
  }
});

test("while one guitar finds something new the other finds the old again", () => {
  for (const it of LIVES) {
    const far = of(it, "GROW").map((p) => unlike(p.second, it.first));
    far.slice(1).forEach((x, i) => assert.ok(x <= far[i] + 1e-9, `${it.kind}: ${far}`));
    assert.ok(far.at(-1) < 0.25, `${it.kind}: it comes home ${far.at(-1)} from the first tune`);
  }
});

/** The songs of these lives as they are performed. */
const SONGS = LIVES.map((it, i) => ({ it, n: i + 1, s: perform(write(blackMetal, `black-metal/${i + 1}`)) }));
const none = (bad, what) => assert.ok(!bad.length, `${what}, ${bad.length} times:\n${bad.slice(0, 40).join("\n")}`);

test("three takes keep turning: a beat, an opening and form, a hand", () => {
  const all = LIVES.slice(0, 108).map(({ character: { name, beat, form, hand } }) => [name, JSON.stringify(beat), form, JSON.stringify(hand)]);
  assert.equal(new Set(all.map((parts) => parts.join())).size, all.length);
  all.slice(36).forEach((parts, i) => {
    assert.equal(parts[0], all[i][0]);
    assert.ok(parts.filter((part, j) => j && part === all[i][j]).length <= 1, `songs ${i + 1} and ${i + 37} turn together`);
  });
  for (const { name } of CHARACTERS) {
    const takes = all.slice(0, 36).filter(([who]) => who === name);
    for (const part of [1, 2, 3]) assert.equal(new Set(takes.map((t) => t[part])).size, 3, `${name}: part ${part}`);
    assert.equal(new Set(takes.map((t) => t[2].split("/")[0])).size, 3, `${name}: opening`);
  }
});

test("no two in thirty-six play the same drums and chord rhythm when the band enters", () => {
  const seen = new Map();
  for (const { s, n } of SONGS.slice(0, 108)) {
    const start = s.sections.find((x) => x.heat > 0.5).f, strokes = new Set();
    for (const e of s.events) {
      const who = s.players[e.p], step = Math.round(4 * (e.f - start) / s.perBeat);
      if (step >= 0 && step < 8 * s.meter && (who === "drums" || who === "chords")) strokes.add(`${step}:${e.hit ?? who}`);
    }
    const both = [...strokes].sort().join(), before = seen.get(both);
    assert.ok(!before || n - before >= 36, `songs ${before} and ${n}`);
    seen.set(both, n);
  }
});

test("every stroke, including the fills and last crash, belongs to the kit", () => {
  for (const { it: { character: { kit } }, s, n } of SONGS) {
    const drums = s.players.indexOf("drums");
    for (const e of s.events) if (e.p === drums) assert.ok(KITS[kit].hits[e.hit], `song ${n}: ${kit} has no ${e.hit}`);
  }
});

const perBeat = (s, bar) => (s.at[bar + 1] - s.at[bar]) / s.meter;
/** Two voices a semitone apart for the given beats, allowing one frame for rounding. */
function clashes(s, one, other, beats = 1 / 2, longer = false) {
  const bad = [], voice = (who) => s.events.filter((e) => s.players[e.p] === who), right = voice(other);
  let i = 0;
  for (const a of voice(one)) {
    while (right[i] && right[i].f + right[i].n <= a.f) i++;
    for (let j = i; j < right.length && right[j].f < a.f + a.n; j++) {
      const b = right[j], together = Math.min(a.f + a.n, b.f + b.n) - Math.max(a.f, b.f);
      if (![1, 11].includes(Math.abs(a.midi - b.midi) % 12)) continue;
      const at = Math.max(a.f, b.f), limit = beats * perBeat(s, s.at.findLastIndex((f) => f <= at));
      if (longer ? together > limit + 1 : together + 1 >= limit) bad.push(`${one} ${a.midi} and ${other} ${b.midi} at ${at}`);
    }
  }
  return bad;
}

test("the bass never holds a semitone against a sounding string of the wall", () => {
  none(SONGS.flatMap(({ n, s }) => clashes(s, "bass", "chords").map((what) => `song ${n}: ${what}`)), "low strings rub");
});

test("the bass reaches at least as low as the wall in every bar", () => {
  const bad = [];
  for (const { n, s } of SONGS) {
    const low = { bass: Array(s.bars).fill(Infinity), chords: Array(s.bars).fill(Infinity) };
    let bar = 0;
    for (const e of s.events) {
      const line = low[s.players[e.p]];
      if (!line) continue;
      while (bar + 1 < s.bars && s.at[bar + 1] <= e.f) bar++;
      for (let b = bar; b < s.bars && s.at[b] < e.f + e.n; b++) line[b] = Math.min(line[b], e.midi);
    }
    low.chords.forEach((d, i) => { if (low.bass[i] > d) bad.push(`song ${n}, bar ${i + 1}: bass ${low.bass[i]} above ${d}`); });
  }
  none(bad, "the floor is gone");
});

test("the bass is on its low string in every bar that has a note for it there", () => {
  const bad = [];
  for (const { n, s } of SONGS) for (let b = 0; b < s.bars; b++) {
    const own = s.events.filter((e) => s.players[e.p] === "bass" && e.f >= s.at[b] - 2 && e.f < s.at[b + 1] - 2), lowest = Math.min(...own.map((e) => e.midi));
    if (own.length && lowest - 12 >= 28) bad.push(`song ${n}, bar ${b + 1}: ${lowest}`);
  }
  none(bad, "it plays what the wall does");
});

/** The scenes of a song that go by one of these words, each with who plays what in it. */
const under = ({ it, s }, ...words) => s.sections.filter((_, i) => words.includes(it.scenes[i].word)).map((x) => (who) => s.events.filter((e) => s.players[e.p] === who && e.f >= x.f && e.f < x.f + x.n));

test("in a storm most walls are chords picked without end, and no wall is every band's", () => {
  const PICKED = { razor: 4, vault: 4, glass: 4, drift: 4, aurora: 4, wake: 2 }, STRINGS = { splinters: 2, razor: 2, flint: 2, glass: 3, wake: 3, bridle: 3, mill: 3, vault: 4, drift: 4, aurora: 4, rowan: 4, muster: 4 };
  for (const x of SONGS) {
    const { character: { name } } = x.it, where = `song ${x.n}, ${name}`;
    let most = 0;
    for (const of of under(x, "storm", "home", "floor")) {
      const wall = of("chords"), at = new Map();
      for (const e of wall) at.set(e.f, [...(at.get(e.f) ?? []), e.midi]);
      assert.ok(wall.every((e) => (e.tone === "tremolo" ? e.wob : undefined) === PICKED[name]), `${where}: its wrist`);
      most = Math.max(most, ...[...at.values()].map((all) => new Set(all).size));
    }
    assert.equal(most, STRINGS[name], `${where}: its strings`);
  }
});

test("a third in the wall never rubs against a note that is held", () => {
  for (const { it, n, s } of SONGS) {
    const at = new Map(), wall = s.players.indexOf("chords"), long = ["glass", "wake", "vault", "mill"].includes(it.character.name) ? 1 / 2 : 1;
    for (const e of s.events) if (e.p === wall) at.set(e.f, Math.min(at.get(e.f) ?? Infinity, e.midi));
    const thirds = { ...s, events: s.events.filter((e) => e.p !== wall || [3, 4].includes((e.midi - at.get(e.f)) % 12)) };
    for (const who of ["left", "right", "solo", "clean"]) none(clashes(thirds, "chords", who, long), `song ${n}: against ${who}`);
  }
});

test("until there is a second line both hands have the tune, one a side", () => {
  for (const x of SONGS) for (const of of under(x, "walk", "dance", "climb")) {
    const [left, right] = ["left", "right"].map((who) => of(who).map((e) => `${e.f} ${e.midi}`).join());
    assert.equal(left, right, `song ${x.n}`);
    const { left: { pan }, right: { pan: other } } = write(blackMetal, `black-metal/${x.n}`).players;
    assert.ok(other > 0 && (pan === -other || pan === 0), `song ${x.n}: they stand at ${pan} and ${other}`);
  }
});

test("wall and bass give way under the feet of their own drummer, and under a corner", () => {
  for (let n = 1; n <= 36; n++) {
    const { players } = write(blackMetal, `black-metal/${n}`), { s } = SONGS[n - 1], struck = new Set(s.events.map((e) => e.hit));
    for (const who of ["chords", "bass"]) assert.ok(struck.has(players[who].duck.by) && players[who].duck.under <= 150, `song ${n}: ${who} gives way by ${JSON.stringify(players[who].duck)}`);
  }
});

test("somebody far off holds a note over many bars and all that goes on meanwhile, and scenes are not cut to four and eight", () => {
  const bad = [];
  let [off, all] = [0, 0];
  for (const { n, s, it } of SONGS.slice(0, 108)) {
    const made = write(blackMetal, `black-metal/${n}`), { spans: long, sections } = spans(made, ["left", "veil"]), where = `song ${n}, ${it.character.name}`;
    if (!(long[0].bars >= 10)) bad.push(`${where}: at most ${long[0].bars} bars`);
    if (long.filter((x) => x.bars >= 5).length < 3) bad.push(`${where}: ${long.slice(0, 4).map((x) => x.bars.toFixed(1)).join(" ")}`);
    off += sections.off4; all += sections.total;
    // (He goes over a border at least once, and he is not sour.)
    const veil = s.events.filter((e) => s.players[e.p] === "veil"), wall = s.events.filter((e) => s.players[e.p] === "chords");
    if (!veil.some((e) => s.sections.some((x) => e.f < x.f - 4800 && e.f + e.n > x.f + 4800))) bad.push(`${where}: he stops at every border`);
    const beside = veil.reduce((sum, a) => sum + wall.filter((b) => b.f < a.f + a.n && b.f + b.n > a.f && [1, 11].includes(Math.abs(a.midi - b.midi) % 12)).reduce((x, b) => x + Math.min(a.f + a.n, b.f + b.n) - Math.max(a.f, b.f), 0), 0);
    if (beside > 0.03 * veil.reduce((sum, e) => sum + e.n, 0)) bad.push(`${where}: sour for ${(beside / s.rate).toFixed(0)} s`);
    // (Who has the tune at home is nearer than ever before, and the guitar that has it too is not.)
    for (const x of made.form()) if (x.name === "home" && x.solo) {
      const [solo, left] = ["solo", "left"].map((who) => [x.move?.[who]?.level].flat().at(-1) - made.players[who].level);
      if (!(solo >= 3 && left <= -2)) bad.push(`${where}: at home the tune stands at ${solo} dB and the guitar at ${left}`);
    }
    // (And where the band comes in with the tune he goes back.)
    const scenes = [...made.form()];
    scenes.forEach((x, i) => {
      const next = scenes[i + 1], [a, b] = [x, next].map((y) => y?.move?.veil?.level);
      if (a && b && !x.chords && next.chords && (next.left || next.solo) && x.bars >= 3 && next.bars >= 3 && !(Math.min(...b) <= a.at(-3) - 4)) bad.push(`${where}, ${next.name}: he stays at ${Math.min(...b)} from ${a.at(-3)}`);
    });
  }
  none(bad, "not long enough");
  assert.ok(off > 0.5 * all, `${off} of ${all} scenes begin off the grid`);
});

test("a drummer's sentences are as long as the scene, and none is a scrap", () => {
  for (let n = 1; n <= 300; n++) { const bars = 3 + (n % 20), all = sentences(random(`sentences/${n}`), bars); assert.equal(all.reduce((a, b) => a + b, 0), bars); assert.ok(all.every((x) => x >= Math.min(3, bars)), `${bars}: ${all}`); }
});

test("each band stands in a place of its own: the raw in next to none, those who sink deepest; the drums nearest, who screams furthest", () => {
  const all = Array.from({ length: 12 }, (_, i) => write(blackMetal, `black-metal/${i + 1}`)), deep = {};
  for (const [i, { desk, players, kind }] of all.entries()) {
    const { room, trees } = desk, wet = Object.fromEntries(["drums", "right", "chords"].map((who) => [who, sent(players[who], "room")])), voice = sent(players.voice, "trees"), where = `song ${i + 1}, ${kind}`;
    assert.ok(wet.drums < wet.chords && wet.drums < wet.right - 3 && voice > wet.right + 5, `${where}: ${JSON.stringify(wet)}, the voice ${voice}`);
    assert.ok(trees.seconds > room.seconds && trees.size > room.size && room.over >= 200 && trees.over >= 200, where);
    (deep[kind] ??= []).push(room.seconds);
    for (const o of all.slice(0, i)) { const by = [o.desk.room, room].map((x) => [Math.log2(x.seconds), 2 * x.size, 2 * x.dark]); assert.ok(Math.hypot(...by[0].map((x, k) => x - by[1][k])) > 0.25, `${where} stands where another does`); }
  }
  const order = ["raw", "pagan", "atmospheric", "depressive"];
  order.slice(1).forEach((kind, i) => assert.ok(Math.min(...deep[kind]) > Math.max(...deep[order[i]]), `${kind} is no deeper than ${order[i]}`));
});

test("nobody is dry who is not meant to be: whoever asks for a room or an echo of his own has it", () => {
  for (let n = 1; n <= 36; n++) {
    const { players, desk } = write(blackMetal, `black-metal/${n}`);
    assert.ok(desk.room && desk.echo, `song ${n}`);
    for (const [who, p] of Object.entries(players)) if (!["bass"].includes(who)) assert.ok(Object.keys(desk).some((name) => (sent(p, name) ?? -60) > -50), `song ${n}: ${who} is bone dry`);
  }
});

test("the second guitar holds chord tones clear of the tune, and slow ghosts resolve", () => {
  for (const { it, n, s } of SONGS) {
    const slow = ["glass", "wake", "vault", "mill"].includes(it.character.name), long = slow ? 1 / 2 : 1;
    if (slow) none(clashes(s, "clean", "chords", 1, true), `song ${n}: a ghost never gives in`);
    none(clashes(s, "left", "right", long), `song ${n}: the guitars rub`);
    const k = readKey(it.key), right = s.players.indexOf("right");
    for (const e of s.events) if (e.p === right) {
      const bar = s.at.findLastIndex((f) => f <= e.f), i = s.sections.findLastIndex((x) => x.bar <= bar), scene = it.scenes[i];
      // (Until there is a second line he has the tune itself.)
      if (["walk", "dance", "climb"].includes(scene.word)) continue;
      if (scene.act === "LEAVE" || e.n + 1 < perBeat(s, bar) * long) continue;
      const at = bar - s.sections[i].bar, chord = scene.passes[Math.floor(at / 8) % scene.passes.length].way.events[at % 8].chord;
      assert.ok(chord.some((d) => (pitch(k, d, 3) - e.midi) % 12 === 0), `song ${n}, bar ${bar + 1}: ${e.midi} outside ${chord}`);
    }
  }
});

test("somebody has the first tune, always", () => {
  const shares = [], bad = [];
  for (const { it, n, s } of SONGS) {
    const k = readKey(it.key), who = ["left", "right", "solo", "hand", "clean", "bass"].map((w) => s.players.indexOf(w)), events = s.events.filter((e) => who.includes(e.p));
    it.scenes.forEach(({ word, act, passes }, i) => passes.forEach((_, j) => {
      const x = s.sections[i];
      if (["ring", "cut"].includes(word)) return;
      // (Asked as the song asks it of itself, but of what is played: in beats, and by what sounds.)
      const bars = Math.min(8, x.bars - 8 * j), notes = it.first.events.filter((e) => e.at < bars * it.meter);
      const first = x.bar + 8 * j, beat = (f) => { const b = Math.max(0, s.at.findLastIndex((at) => at <= f)); return it.meter * (b - first + (f - s.at[b]) / ((s.at[b + 1] ?? s.at[b] + 1) - s.at[b])); };
      const played = events.filter((o) => o.f + o.n > s.at[first] && o.f < (s.at[first + bars] ?? Infinity)).map((o) => ({ from: beat(o.f), to: beat(o.f + o.n), tone: o.midi % 12 }));
      const heard = 1 - missed(notes.map((e) => ({ from: Number(e.at), to: e.at + e.dur, tone: pitch(k, e.degree, 4) % 12 })), played).length / notes.length;
      shares.push(heard);
      if (heard < (act === "RUIN" ? 0.6 : 0.3)) bad.push(`song ${n}, ${it.kind}, ${act} ${word}: ${heard} of it`);
    }));
  }
  none(bad, "too little of it");
  assert.ok(mean(shares) > 0.65, `${mean(shares)} of it on the whole`);
});

/** Of each bar whether all of the band is in it: the drums, the bass, the wall, and somebody with a tune. */
function whole({ s }) {
  const bars = Array.from({ length: s.bars }, () => new Set()), seats = { drums: "drums", bass: "bass", chords: "chords", left: "tune", right: "tune", solo: "tune" };
  for (const x of s.sections) for (const e of s.events) if (seats[s.players[e.p]] && e.f + e.n > x.f && e.f < x.f + x.n) {
    // (Who hangs over a bar line by a tenth of a bar, or is so much early, is not in that bar.)
    const long = x.n / x.bars, from = (Math.max(e.f, x.f) - x.f) / long, to = (Math.min(e.f + e.n, x.f + x.n) - x.f) / long;
    for (let b = Math.floor(from); b < Math.min(x.bars, to); b++) if (e.hit ? e.f >= x.f && Math.floor(from + 0.1) === b : Math.min(to, b + 1) - Math.max(from, b) > 0.1) bars[x.bar + b].add(seats[s.players[e.p]]);
  }
  return bars.map((x) => x.size === 4);
}
/** Where the whole band does not play eight bars unbroken by bar 9, is not there for half of the song, or has holes where it comes home. */
function broken(x) {
  const all = whole(x), from = all.findIndex((_, i) => i + 8 <= all.length && all.slice(i, i + 8).every(Boolean)), share = all.filter(Boolean).length / all.length, home = x.s.sections[x.it.scenes.findIndex((o) => o.act === "HOME")];
  const holes = all.slice(home.bar, home.bar + home.bars).flatMap((is, i) => (is ? [] : [home.bar + i + 1])), says = (what) => `song ${x.n}, ${x.it.kind}: ${what}`;
  return [...(from < 0 || from > 8 ? [says(`eight whole bars from bar ${from + 1}`)] : []), ...(share < 0.5 ? [says(`whole in ${Math.round(100 * share)} of 100 bars`)] : []), ...(holes.length ? [says(`at home somebody is missing in bars ${holes}`)] : [])];
}
/** Who is by a pagan fire, or alone, that cannot be soft: only strings that are plucked, a bed, a bell and a guitar far off are. */
const loudBy = ({ it, n, s }) => (it.kind !== "pagan" ? [] : s.sections.filter((x) => x.heat <= 0.4 && x.name !== "wind").flatMap((x) => {
  const who = new Set(s.events.filter((e) => e.f > x.f + 0.1 * s.rate && e.f < x.f + x.n - 0.1 * s.rate).map((e) => s.players[e.p]));
  return [...who].filter((w) => !["hand", "clean", "strum", "bed", "bell", "veil"].includes(w)).map((w) => `song ${n}, ${x.name}: ${w}`);
}));

test("the whole band plays, early, for most of a song, and where it comes home", () => none(SONGS.flatMap(broken), "it is not whole"));
test("by a pagan fire nobody plays who cannot be soft", () => none(SONGS.flatMap(loudBy), "one cannot hear the fire"));
test("a band without its bass, one that comes late, and a piper by the fire are found", () => {
  const plays = (x, f) => ({ ...x, s: { ...x.s, events: x.s.events.filter((e) => f(x.s.players[e.p], e)) } }), pagan = SONGS.find(({ it, s }) => it.kind === "pagan" && s.sections.some((x) => x.name === "a fire")), fire = pagan.s.sections.find((x) => x.name === "a fire");
  for (const x of ["raw", "atmospheric", "depressive", "pagan"].map((kind) => SONGS.find((o) => o.it.kind === kind))) {
    for (const who of ["drums", "bass", "chords"]) assert.ok(broken(plays(x, (w) => w !== who)).length, `${x.it.kind} without ${who}`);
    assert.ok(broken(plays(x, (w, e) => w !== "bass" || e.f > x.s.at[24])).length, `${x.it.kind} with a bass from bar 25`);
  }
  assert.ok(loudBy({ ...pagan, s: { ...pagan.s, events: [...pagan.s.events, { p: pagan.s.players.indexOf("solo"), f: fire.f + pagan.s.rate, n: 9600, midi: 60 }] } }).length);
});

test("what it became belongs to what it was, as no other song's does", () => {
  const own = LIVES.map((it) => concord(it.last, it.first, it.meter)), others = LIVES.flatMap((it, i) => LIVES.filter((o, j) => j !== i && o.meter === it.meter).slice(0, 8).map((o) => concord(o.last, it.first, it.meter)));
  assert.ok(mean(own) > mean(others) + 0.25, `${mean(own)} against ${mean(others)}`);
  assert.ok(own.filter((x) => x > 0.2).length >= 0.9 * own.length, `${own.filter((x) => x <= 0.2).length} songs end in a quarrel`);
});

test("no two songs end in one place, by rules of their own", () => {
  assert.equal(new Set(LIVES.map((it) => text(it.last))).size, LIVES.length);
  const far = LIVES.flatMap((it, i) => LIVES.slice(i + 1, i + 12).filter((o) => o.meter === it.meter).map((o) => unlike(it.last, o.last)));
  assert.ok(mean(far) > 0.6, `ends are ${mean(far)} apart`);
  assert.ok(new Set(LIVES.flatMap((it) => Object.values(it.learnt).flat().map((r) => r.name))).size > 60);
  const used = new Set(LIVES.flatMap((it) => it.scenes.flatMap((s) => s.passes.flatMap((p) => p.by))));
  for (const { name } of [...WEARS, ...GROWS]) assert.ok(used.has(name), name);
  assert.ok([...used].some((name) => /remembered, and /.test(name)), "what was born at the turn is used");
});

test("the critic throws out what is planted", () => {
  const way = chords`i | i | VI | VII | i | i | VI | VII`, it = { way, meter: 4, wants: 2.3 };
  const tune = notes`5:3 4:1 | 3:2 1:2 | 6:3 5:1 | 4:2 2:2 | 5:3 6:1 | 8:2 10:2 | 8:3 6:1 | 2:1 1:3`, good = aching(tune, it);
  const bad = {
    "one note": tune.map((e) => ({ ...e, degree: 5 })), "wild leaps": tune.map((e, i) => ({ ...e, degree: e.degree + (i % 2 ? 7 : -2) })), "off its ground": tune.up(-1), "too high": tune.up(9),
    crowded: tune.map((e) => ({ ...e, dur: e.dur.over(2) })).and(tune.events.map((e) => ({ ...e, at: e.at.plus(e.dur.over(2)), dur: e.dur.over(2) }))), "hardly there": tune.filter((_, i) => i % 5 === 0),
  };
  for (const [what, line] of Object.entries(bad)) assert.ok(aching(line, it) < good - 1, `${what}: ${aching(line, it)} against ${good}`);
  const roots = (text) => inBars(4).notes(text), on = roots("1:4 | 1:4 | 6:4 | 7:4 | 1:4 | 6:4 | 4:4 | 7:4");
  for (const worse of ["1:4 | 1:4 | 1:4 | 1:4 | 1:4 | 1:4 | 1:4 | 1:4", "2:4 | 3:4 | 2:4 | 5:4 | 7:4 | 5:4 | 2:4 | 2:4"]) assert.ok(footing(roots(worse), tune, 4) < footing(on, tune, 4), worse);
  const storm = hits({ kick: "x-x-x-x-x-x-x-x-", snare: "-x-x-x-x-x-x-x-x", ride: "x---x---x---x---" }).loop(8);
  for (const [what, line] of Object.entries({ "nobody on the snare": storm.without("snare"), "three hands": storm.and(hits({ tom: "xxxxxxxxxxxxxxxx", floor: "xxxxxxxxxxxxxxxx" }).loop(8)), "half of it": storm.filter((_, i) => i % 2) })) assert.ok(pounding(line, 5) < pounding(storm, 5) - 1, what);
  assert.ok(concord(tune.up(-2), tune, 4) > concord(tune.up(-1), tune, 4) + 1);
});

test("nobody leaves his range, no hand lies on a sour chord, and the drummer has two hands", () => {
  const bad = [];
  for (const { n, s } of SONGS) for (const e of s.events) {
    const who = s.players[e.p];
    if (who === "bass" && !(e.midi >= 28 && e.midi <= 65)) bad.push(`song ${n}: bass at ${e.midi}`);
  }
  LIVES.forEach((it, i) => it.scenes.forEach(({ act, word, passes }) => passes.forEach((p) => {
    const says = (what) => bad.push(`song ${i + 1}, ${it.kind}, ${act} ${word}: ${what}`), past = (line, low) => line.events.filter((e) => e.degree < low || e.degree > 16).map((e) => e.degree);
    for (const [who, line, low] of [["the tune", p.tune, 0], ["the second", p.second, -6]]) if (past(line, low).length) says(`${who} goes to ${past(line, low)}`);
    const all = drumming([p], 8, it.meter, 2), at = new Map();
    if (!all.len.is(8 * it.meter)) says(`the drummer has ${all.len} beats`);
    for (const e of all.events) if (e.hit !== "kick") at.set(String(e.at), (at.get(String(e.at)) ?? 0) + 1);
    if (Math.max(...at.values()) > 2) says(`${Math.max(...at.values())} hands`);
  })));
  none(bad, "past what one can");
  for (const wrong of [[2], [5], [6], [2, 3, 7]]) for (const [name, { terms, make }] of Object.entries(groundMoves(wrong))) for (let k = 1; k < 7; k++) {
    const x = notes`1:4 | 4:4 | 1:4 | 4:4 | 1:4 | 4:4 | 1:4 | 4:4`;
    for (const n of [-2, -1, 1, 2]) for (const e of (terms === 2 ? make(null, x, x, k) : make(null, x, k, n)).events) assert.ok(!wrong.includes(e.degree) && e.degree >= 1 && e.degree <= 7, `${name}: ${e.degree}`);
  }
});

test("the feet learn the tune", () => {
  let [own, other] = [0, 0];
  LIVES.forEach((it, i) => {
    const p = of(it, "WEAR").at(-1), o = of(LIVES[(i + 1) % LIVES.length], "WEAR").at(-1), feet = p.beat.events.filter((e) => e.hit === "kick").map((e) => Number(e.at));
    const share = (tune) => { const on = tune.events.filter((e) => e.at < 2 * it.meter); return on.filter((e) => feet.includes(Number(e.at))).length / on.length; };
    own += share(p.tune) / LIVES.length; other += share(o.tune) / LIVES.length;
  });
  assert.ok(own > 0.6, `${own} of the tune's notes have a foot under them (${other} of another's)`);
});
