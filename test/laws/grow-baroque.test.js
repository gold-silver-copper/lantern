// A baroque idea and its life: what may happen to it, what is thrown out, and what goes with what.
import { test } from "node:test";
import assert from "node:assert/strict";
import { notes, random } from "../../music/index.js";
import { CLOSES, DIMINUTIONS, ENDING, FIGURES, SOONER, TRANSFORMATIONS, TURNED, aged, apart, bridged, chained, lineage, sayable, voyage } from "../../music/baroque.js";
import { around, ends, friction, lined, meeting, mended, parallels, phrased, sounding, spelt, subject, unlocked } from "../../music/counterpoint.js";
import { made, spelled } from "../../music/grow.js";
import { perform, pitch, readKey, write } from "../../music/song.js";
import { asked } from "../../players/dsp.js";
import baroque from "../../songs/baroque.js";

const idea = notes`1:1 5:1 3:3/2 2:1/2 | 4:1/2 3:1/2 2:1/2 4:1/2 3:2`;
const lives = Array.from({ length: 100 }, (_, n) => { const rand = random(`life/${n}`), threes = n % 5 === 0; return lineage(rand, subject(rand, { threes }), { threes }); });

test("a diminution keeps the notes there were, and puts more between them", () => {
  for (const figure of Object.keys(FIGURES).filter((f) => f !== "snaps")) for (const least of [2, 1, 1 / 2]) {
    const line = made(["divide", "idea", figure, least], { env: { idea }, moves: TURNED });
    assert.ok(line.events.length >= idea.events.length && line.len.is(idea.len));
    for (const e of idea.events) assert.ok(line.events.some((x) => x.at.is(e.at) && x.degree === e.degree), figure);
    assert.ok(line.events.every((x) => x.dur >= 1 / 4));
  }
  assert.deepEqual(lined(phrased(spelt("5:1/3 6#:2/3 1:1"), 2)), spelt("5:1/3 6#:2/3 1:1"));
});

test("an idea can be followed through its life, and ends far from where it began", () => {
  let still = 0;
  for (const life of lives) {
    life.slice(1).forEach((x, i) => { if (!x.by) still++; assert.ok(apart(phrased(x.line, 8), phrased(life[i].line, 8)) <= 0.5 + 1e-9, spelled(x.term)); });
    for (const { line } of life) assert.ok(ends(line) <= 8 + 1e-6);
  }
  const mean = (f) => lives.reduce((s, l) => s + f(l), 0) / lives.length;
  assert.ok(mean((l) => l.at(-1).far) > 0.4, `${mean((l) => l.at(-1).far)} from the first`);
  assert.ok(still < 60, `it stands still ${still} times of 700`);
  assert.ok(new Set(lives.map((l) => l.at(-1).line.map((n) => `${n.degree}:${n.long}`).join(" "))).size > 97);
  const named = new Set([...DIMINUTIONS, ...TRANSFORMATIONS].map((r) => r.name)), born = new Set(lives.flatMap((l) => l.map((x) => x.by)).filter((name) => name && !named.has(name)));
  assert.ok(born.size > 30, `${born.size} rules were born`);
  assert.equal(aged(lives[0], 0), lives[0][0].line);
  // No rule is what all of them do; and nothing limps.
  const used = new Map(), all = lives.flatMap((l) => l.map((x) => x.by)).filter(Boolean);
  for (const name of all) { const own = name.replace(", its own way", ""); used.set(own, (used.get(own) ?? 0) + 1); }
  for (const [name, n] of used) assert.ok(n < all.length / 4, `${name}: ${n} of ${all.length}`);
  for (const [n, life] of lives.entries()) for (const { line, term } of life.filter((_, i) => i)) for (const x of line) assert.ok([3, 4, 12].some((fine) => (n % 5 ? fine === 4 : true) && Math.abs(x.long * fine - Math.round(x.long * fine)) < 1e-6), `${x.long}: ${spelled(term)}`);
});

test("who judges throws out what nobody would sing", () => {
  const good = sayable(), fair = good(idea);
  const planted = { "one note": notes`1:1 1:1 1:1 1:1 | 1:1 1:1 1:1 1:1`, wild: notes`1:1 9:1 0:1 10:1 | -1:1 11:1 2:1 1:1`, tritones: notes`4:1 7:1 4:1 7:1 | 4:1 7:1 4:1 1:1`, climbing: notes`1:1 5:1 8:1 12:1 | 9:1 13:1 10:1 1:1`, "a scale": notes`1:1/2 2:1/2 3:1/2 4:1/2 5:1/2 6:1/2 7:1/2 8:1/2 | 9:1/2 10:1/2 11:1/2 12:1/2 13:1/2 14:1/2 15:1`, "no end": notes`1:1 5:1 3:3/2 2:1/2 | 4:1/2 3:1/2 2:1/2 4:1/2 3:7/4 4:1/4` };
  for (const [name, line] of Object.entries(planted)) assert.ok(good(line) < fair - 1, `${name}: ${good(line)} beside ${fair}`);
});

test("where two lines meet is where they rub least, and what rubs is put right", () => {
  const k = around("c minor"), put = (l) => l.map((n) => ({ ...n, midi: k.midi(n.degree, 4) }));
  let [before, after] = [0, 0];
  for (const life of lives.slice(0, 40)) {
    const there = [put(life[0].line)], at = { beats: 12, lates: [1, 2, 4], put }, found = meeting(there, [life.at(-1).line], at), plain = meeting(there, [life.at(-1).line], { ...at, lates: [2], steps: [0] });
    assert.ok(found.cost <= plain.cost);
    const mend = mended(plain.line, there, { scale: k.all, rests: () => k.chord(1), low: 48, high: 90 });
    assert.deepEqual(mend.map((n) => [n.at, n.long]), plain.line.map((n) => [n.at, n.long]));
    before += friction(plain.line, there); after += friction(mend, there);
  }
  assert.ok(after < before / 2, `${before} before, ${after} after`);
  // A fourth held over that falls is no fault; one that is struck, a second off, is.
  const low = [{ at: 0, long: 1, midi: 45 }, { at: 1, long: 2, midi: 43 }], held = [{ at: 0, long: 3 / 2, midi: 60 }, { at: 3 / 2, long: 3 / 2, midi: 59 }];
  assert.deepEqual(mended(held, [low], { scale: k.all, rests: () => k.chord(5), low: 40, high: 80 }).map((n) => n.midi), [60, 59]);
});

const KEYS = ["c minor", "f major", "bb minor", "a major", "e minor"].map((key) => around(key)), of = (n) => write(baroque, `baroque/${n}`), mod = (x, n) => ((x % n) + n) % n;
/** Read the right part of each long line when looking at a section by itself. */
function sectionsOf(made) {
  const starts = new Map();
  let at = 0;
  return [...made.form()].map((scene) => {
    const section = { ...scene }, len = scene.bars * made.meter;
    for (const who of Object.keys(made.players)) {
      const line = scene[who];
      if (!line?.runs) continue;
      if (!starts.has(line)) starts.set(line, at);
      const gone = at - starts.get(line);
      section[who] = line.loop(gone + len).skip(gone);
    }
    at += len;
    return section;
  });
}
const HUNDRED = Array.from({ length: 100 }, (_, i) => { const made = of(i + 1); return { n: i + 1, made, sections: sectionsOf(made), score: perform(made) }; });
/** Songs a law fails for, all of them, by number and why. */
const failing = (wrong, songs = HUNDRED) => songs.flatMap((s) => { const why = wrong(s); return why ? [`${s.n} (${s.score.title}): ${why}`] : []; });

test("a movement knows its keys before it begins: those near by in their order, and one far off", () => {
  for (const home of KEYS) for (let n = 1; n <= 20; n++) {
    const { near, far } = voyage(random(n), home, 2);
    assert.equal(new Set([home, ...near, far].map((k) => k.key)).size, 4);
    for (const to of [...near, far]) {
      const roots = bridged(random(n), home, to), last = home.chord(roots.at(-1));
      assert.equal(roots.length, 5);
      // (It leaves by a chord that both keys know, but where there is none.)
      if (near.includes(to)) assert.ok(last.filter((p) => to.scale.includes(mod(p - to.tonic, 12))).length >= 2, `${home.key} to ${to.key} by ${roots}`);
    }
  }
});

test("a close is on the fifth, and only a full one keeps its word", () => {
  const [home, to] = KEYS;
  const kept = (steps) => steps.some((s, i) => i && s.k === home && s.root === 1 && s.bass === 1 && steps[i - 1].root === 5 && steps[i - 1].bass === 5);
  assert.deepEqual(Object.keys(CLOSES).filter((how) => kept(CLOSES[how](home, to))), ["full"]);
  // Where one asks, or slips away, home does not stand on its feet at all.
  for (const how of ["asks", "evaded", "deceptive"]) assert.ok(CLOSES[how](home, to).every((s) => s.root !== 1 || s.bass !== 1), how);
  for (const steps of [...Object.values(CLOSES), ...Object.values(ENDING)].map((f) => f(home, to))) assert.equal(steps.at(-1).root, 5);
  for (const steps of Object.values(CLOSES).map((f) => f(home, to))) assert.equal(steps.reduce((x, s) => x + s.beats, 0), 8);
  const [low] = ENDING.solemn(home).filter((s) => s.k !== home);
  assert.deepEqual(low.k.chord(low.root).map((p) => mod(p - home.tonic, 12)), [1, 5, 8]);
});

/** What is wrong with a chain of two voices over roots: a bitter note that was not there before, or does not fall a step. */
const bitter = (lines, roots, each) => lines.flatMap((line) => line.flatMap((n, i) => {
  const over = (at) => mod(n.degree - roots[Math.floor(at / each)], 7), begins = over(n.at), held = n.long > each ? over(n.at + each) : null;
  return [...(begins === 6 ? [`struck a seventh at ${n.at}`] : []), ...(held === 6 && line[i + 1] && line[i + 1].degree !== n.degree - 1 ? [`${n.degree} goes to ${line[i + 1].degree}`] : [])];
}));
test("in a chain each seventh was a third before, and falls a step to be one", () => {
  const roots = [1, 4, 7, 3, 6, 2], lines = chained(roots, 2);
  assert.deepEqual(bitter(lines, roots, 2), []);
  assert.ok(lines.flat().filter((n) => n.long === 4).length >= 4);
  assert.ok(bitter([[{ at: 0, long: 2, degree: 7 }]], roots, 2).length, "a seventh that is struck is found");
  assert.ok(bitter([[{ at: 0, long: 4, degree: 3 }, { at: 4, long: 4, degree: 4 }]], roots, 2).length, "one that goes up is found");
  assert.ok(SOONER.every((at, i) => i < 2 || at - SOONER[i - 1] <= SOONER[i - 1] - SOONER[i - 2]));
});

test("a life that stood still is not told twice", () => {
  const still = [{ line: "a", by: null }, { line: "b", by: "x" }, { line: "b", by: null }, { line: "c", by: "y" }];
  assert.deepEqual([0, 0.5, 1].map((t) => aged(still, t)), ["a", "b", "c"]);
});

/** What is written of a song: `{ who, at, to, midi, scene }`, in beats. (Chords that a hand strikes are written as notes; those that are not are left out.) */
function writtenNotes(made, sections) {
  const out = [];
  let begins = 0;
  sections.forEach((s, scene) => {
    const key = readKey(s.key ?? made.key), len = made.meter * s.bars;
    for (const [who, player] of Object.entries(made.players)) for (const e of s[who]?.loop(len).events ?? []) if (e.degree !== undefined) out.push({ who, scene, at: begins + Number(e.at), to: begins + Number(e.at.plus(e.dur)), midi: pitch(key, e.degree, (player.octave ?? 4) + (e.oct ?? 0)) + (e.semis ?? 0) });
    begins += len;
  });
  return out;
}
/** Where all who are there come home before the last scene: the lowest falls to it from the fifth, the highest has it, and nobody moves for a beat and a half. */
function homecomings(made, sections = sectionsOf(made)) {
  const { tonic } = readKey(made.key), all = writtenNotes(made, sections), pc = (e) => mod(e.midi - tonic, 12), out = new Set(), near = 0.01;
  for (const low of all) {
    if (low.scene === sections.length - 1 || pc(low) || low.to - low.at < 1.5 - near) continue;
    const there = all.filter((e) => e.at < low.at + 1.5 - near && e.to > low.at + near);
    if (new Set(there.map((e) => e.who)).size < 2 || there.some((e) => e.midi < low.midi || e.at > low.at + near || ![0, 3, 4, 7].includes(pc(e)))) continue;
    const high = there.reduce((a, e) => (e.midi > a.midi ? e : a)), before = all.filter((e) => e.who === low.who && Math.abs(e.to - low.at) < near);
    if (!pc(high) && before.some((e) => pc(e) === 7)) out.add(`bar ${Math.floor(low.at / made.meter) + 1}, "${sections[low.scene].name}"`);
  }
  return [...out];
}
test("nobody comes home before the end", () => {
  // Such a close is planted in the middle: in a fugue, and between two hands. Each has to be found where it is.
  const plant = (kind, close) => HUNDRED.filter((s) => s.made.kind === kind).map((s) => ({ ...s, sections: [...s.sections.slice(0, 5), { name: "planted", bars: 2, key: s.made.key, ...close(s.made.players.alto ? "alto" : "tenor") }, ...s.sections.slice(5)] }));
  const top = notes`9:4 | 8:4`, low = notes`5:4 | 1:4`, planted = [...plant("fugue", (middle) => ({ soprano: top, [middle]: notes`5:4 | 5:4`, bass: low })), ...plant("invention", () => ({ right: top, left: low }))];
  assert.ok(planted.length > 30);
  assert.deepEqual(failing(({ made, sections }) => !homecomings(made, sections).some((x) => x.includes("planted")) && "is not found", planted), []);
  // And what is none is not taken for one: the bass goes up past home, or the highest has not come there.
  const none = [...plant("fugue", (middle) => ({ soprano: top, [middle]: notes`5:4 | 3:4`, bass: notes`5:4 | 6:4` })), ...plant("fugue", (middle) => ({ soprano: notes`9:4 | 10:4`, [middle]: notes`5:4 | 5:4`, bass: low }))];
  assert.deepEqual(failing(({ made, sections }) => homecomings(made, sections).some((x) => x.includes("planted")) && "is taken for one", none), []);
  // (A ground rests once before its last bars, and that is its greatest place.)
  assert.deepEqual(failing(({ made, sections }) => { const found = homecomings(made, sections).filter((x) => made.kind !== "passacaglia" || !x.includes("over all it has become")); return found.length > 0 && found.join(", "); }), []);
});

/** What is wrong with the way a song goes through keys: `sections` are `{ key }`. */
function lost(home, kind, sections) {
  const keys = sections.map((x) => x.key ?? home), been = [...new Set(keys)], fresh = keys.indexOf(been.at(-1));
  if (been.length < 3) return `only ${been.join(", ")}`;
  if (keys[0] !== home || keys.at(-1) !== home) return "it does not end where it began";
  if (fresh < keys.length / 3) return `it has been everywhere by scene ${fresh + 1} of ${keys.length}`;
  return null;
}
test("it goes somewhere, and to one place late", () => {
  const rare = (s) => s.made.kind === "passacaglia" && s.made.title.startsWith("passacaglia");
  assert.deepEqual(failing((s) => !rare(s) && lost(s.made.key, s.made.kind, s.sections)), []);
  assert.ok(lost("c minor", "fugue", [{}, {}, {}]) && lost("c minor", "fugue", [{}, { key: "g minor" }, { key: "eb major" }, ...Array(9).fill({})]) && lost("c minor", "fugue", [{ key: "c minor" }, { key: "g minor" }, { key: "eb major" }]));
});

test("a song is neither short nor long, and has one greatest place, near its end", () => {
  assert.deepEqual(failing(({ score }) => { const long = score.sounding / 48000; return (long < 75 || long > 245) && `${long.toFixed(0)} s`; }), []);
  assert.deepEqual(failing(({ score }) => { const top = score.sections.findLastIndex((x) => x.heat === 1); return (top < score.sections.length * 0.6 || score.sections.filter((x) => x.heat === 1).length > 2) && score.sections.map((x) => x.heat).join(" "); }), []);
});

test("concertos end each in its own way", () => {
  const ends = new Map();
  for (const { made, score } of HUNDRED) if (made.kind === "concerto") { const own = score.sections.slice(-2).map((x) => x.name).join(", then "); ends.set(own, (ends.get(own) ?? 0) + 1); }
  const all = [...ends.values()].reduce((a, b) => a + b, 0);
  assert.ok(ends.size >= 3 && Math.max(...ends.values()) < 0.6 * all, JSON.stringify([...ends]));
});

test("two hands are at one at last: at the end of a canon they never go apart", () => {
  const canons = HUNDRED.filter((s) => s.made.title.startsWith("canon"));
  assert.deepEqual(failing(({ sections }) => { const x = sections.find((y) => y.name === "together"); return !x?.right || JSON.stringify(x.right.events.map((e) => `${e.at}`)) !== JSON.stringify(x.left.events.map((e) => `${e.at}`)); }, canons), []);
});

/** Who has to be there for all of it to be there, by kind (one of a list is enough); by which bar they are, for how many bars on end, and in how much of the song. `under`: how much of it has its lowest player. */
const WHOLE = {
  fugue: { who: ({ players }) => Object.keys(players), by: 13, run: 4, share: 0.4, low: "bass", under: 0.7 },
  invention: { who: () => ["right", "left"], by: 4, run: 8, share: 0.9, low: "left", under: 0.9 },
  passacaglia: { who: () => ["top", "middle", "inner", "pedal"], by: 25, run: 8, share: 0.55, low: "pedal", under: 0.75 },
  concerto: { who: () => ["violins", "seconds", "violas", "low", "basses", "keys"], by: 5, run: 4, share: 0.25, low: "low", under: 0.8 },
  air: { who: () => [["solo", "second"], "upper", "inner", "low"], by: 9, run: 8, share: 0.75, low: "low", under: 0.95 },
};
/** What is missing of a song's own sound, or nothing. */
function lacks({ made, sections }) {
  const { who, by, run, share, low, under } = WHOLE[made.kind], all = who(made), { meter } = made;
  const bars = sections.flatMap((s) => Array.from({ length: s.bars }, (_, b) => (name) => s[name]?.loop(meter * s.bars).events.some((e) => e.at < meter * (b + 1) && e.at.plus(e.dur) > meter * b)));
  const whole = bars.map((plays) => all.every((x) => [x].flat().some(plays))), part = (f) => bars.filter(f).length / bars.length, first = whole.indexOf(true) + 1;
  const longest = Math.max(...whole.map((_, i) => { const end = whole.indexOf(false, i); return (end < 0 ? whole.length : end) - i; }));
  return [first < 1 || first > by ? `all of them by bar ${first}` : "", longest < run ? `${longest} bars on end` : "", part((_, i) => whole[i]) < share ? `whole in ${part((_, i) => whole[i]).toFixed(2)}` : "", part((plays) => plays(low)) < under ? `the low one in ${part((plays) => plays(low)).toFixed(2)}` : ""].filter(Boolean).join(", ");
}
test("all who make its sound are there, early, together, and for most of it", () => {
  assert.deepEqual(failing(lacks), []);
  // Without its lowest player, or with him only at the end, each is found.
  const without = HUNDRED.map((s) => ({ ...s, sections: s.sections.map((x, i) => (i < s.sections.length / 2 ? { ...x, [WHOLE[s.made.kind].low]: null } : x)) }));
  assert.deepEqual(failing((s) => !lacks(s) && "is not found", without), []);
});

test("where two go in parallel the freest gives way by a note, and who has the tune never", () => {
  const free = (chord, rank = 0) => ({ rank, chord, lead: 11 }), at = (midis, may) => midis.map((midi, i) => ({ at: i, long: 1, midi, may: may?.[i] ?? null }));
  const top = at([67, 69, 67]), chords = [free([0, 4, 7]), free([2, 5, 9]), free([0, 4, 7])], inner = at([60, 62, 60], chords);
  const after = unlocked({ top, inner });
  assert.equal(parallels(top, inner).length, 2);
  assert.deepEqual(after.top.map((n) => n.midi), [67, 69, 67]);
  assert.equal(parallels(after.top, after.inner).length, 0);
  assert.equal(after.inner.filter((n, i) => n.midi !== inner[i].midi).length, 1);
  assert.ok(after.inner.every((n, i) => n.midi < after.top[i].midi && Math.abs(n.midi - inner[i].midi) <= 12));
  // Of two that may the one asked first; and where nobody may, all stays.
  assert.deepEqual(unlocked({ top: at([67, 69, 67], chords.map((x) => ({ ...x, rank: 1 }))), inner }).top.map((n) => n.midi), [67, 69, 67]);
  assert.deepEqual(unlocked({ top, inner: at([60, 62, 60]) }).inner.map((n) => n.midi), [60, 62, 60]);
});

/** Parallels as they are heard in a song, and not the one sixteenth off the beat that goes by within a run or a shake. */
function locked({ n, score: s }) {
  const beat = (f) => { let b = 0; while (b + 1 < s.at.length - 1 && s.at[b + 1] <= f + 400) b++; return Math.round(12 * s.meter * (b + (f - s.at[b]) / (s.at[b + 1] - s.at[b]))) / 12; };
  const lines = s.players.map((_, p) => s.events.filter((e) => e.p === p).map((e) => ({ at: beat(e.f), long: beat(e.f + e.n) - beat(e.f), midi: Math.round(e.midi) })));
  return lines.flatMap((a, i) => lines.slice(i + 1).flatMap((b, k) => {
    const all = parallels(a, b), passes = (t) => Math.abs(t - Math.round(t)) > 1e-6 && Math.min(sounding(a, t).long, sounding(b, t).long) <= 0.26 && all.every((o) => o === t || Math.abs(o - t) > 1);
    return all.filter((t) => !passes(t)).map((t) => `${n}, ${s.kind}, "${s.sections.findLast((x) => x.bar * s.meter <= t + 1e-6).name}", beat ${(t + 1).toFixed(2)}: ${s.players[i]} and ${s.players[i + 1 + k]}, ${sounding(a, t).midi}/${sounding(b, t).midi}`);
  }));
}
test("voices hardly ever go in parallel, seams and all", () => {
  const songs = HUNDRED.filter((s) => s.made.kind !== "concerto"), left = songs.flatMap(locked);
  console.log(`${left.length} in ${songs.length} pieces:\n${left.join("\n")}`);
  assert.ok(left.length <= 0.3 * songs.length, `${left.length} in ${songs.length} pieces:\n${left.join("\n")}`);
});

test("a hundred songs end in a hundred places, clean, and are written soon", () => {
  const seen = { clashes: 0, beats: 0, parallels: 0, songs: 0 }, ways = new Set(), times = [];
  for (let n = 1; n <= 100; n++) {
    const from = performance.now(), s = perform(of(n));
    times.push(performance.now() - from);
    const last = s.sections.findLast((x) => x.heat === 1) ?? s.sections.at(-2), own = s.events.filter((e) => e.f >= last.f && e.f < last.f + last.n);
    ways.add(own.map((e) => `${e.p}:${e.midi}`).join(" "));
    if (s.kind === "concerto") continue;
    const beat = (f) => { let b = 0; while (b + 1 < s.at.length - 1 && s.at[b + 1] <= f + 400) b++; return Math.round(12 * s.meter * (b + (f - s.at[b]) / (s.at[b + 1] - s.at[b]))) / 12; };
    const lines = s.players.map((_, p) => s.events.filter((e) => e.p === p).map((e) => ({ at: beat(e.f), long: beat(e.f + e.n) - beat(e.f), midi: Math.round(e.midi) })));
    seen.songs++;
    lines.forEach((a, i) => lines.slice(i + 1).forEach((b) => {
      seen.parallels += parallels(a, b).length;
      for (let t = 0; t < s.meter * s.bars; t++) {
        const [x, y] = [sounding(a, t), sounding(b, t)];
        if (x && y) { seen.beats++; if ([1, 2, 6, 10, 11].includes((((x.midi - y.midi) % 12) + 12) % 12)) seen.clashes++; }
      }
    }));
  }
  times.sort((a, b) => a - b);
  assert.equal(ways.size, 100);
  assert.ok(seen.clashes / seen.beats < 0.055, `${((100 * seen.clashes) / seen.beats).toFixed(1)}% of beats clash`);
  assert.ok(seen.parallels / seen.songs < 1.5, `${seen.parallels} parallels in ${seen.songs} songs`);
  // (On a machine that others work on too: what is caught is one who has lost his way.)
  assert.ok(times[95] < 1500, `${times[50].toFixed(0)} ms to write one, ${times[95].toFixed(0)} for the slow ones`);
});

test("where a harpsichord or an organ plays all are tuned after it, and nobody howls: each chord's thirds are pure", () => {
  const wrong = [];
  let [tuned, plain, thirds] = [0, 0, 0];
  for (const { n, made, score } of HUNDRED) {
    const keyed = Object.values(made.players).some(({ make }) => ["harpsichord", "organ"].includes(asked.get(make)?.name));
    assert.equal(made.tuning, keyed ? "meantone" : null, `song ${n}`);
    if (!keyed) { plain++; if (!score.events.every((e) => Number.isInteger(e.midi))) wrong.push(`${n}: out of tune with nobody`); continue; }
    tuned++;
    // Of what sounds together a beat or longer, four semitones are a major third wherever they are not a fourth, lowered: 386 cents, or 427.
    const at = new Map();
    for (const e of score.events) if (e.midi !== undefined) at.set(e.f, [...(at.get(e.f) ?? []), e.midi]);
    for (const all of at.values()) for (const a of all) for (const b of all) if (Math.round(b) - Math.round(a) === 4) { thirds++; if (Math.abs(b - a - 3.8631) > 0.01) wrong.push(`${n}: a third of ${(100 * (b - a)).toFixed(0)} cents`); }
  }
  assert.ok(tuned > 30 && plain > 10 && thirds > 1000, `${tuned} and ${plain} songs, ${thirds} thirds`);
  assert.ok(wrong.length < 0.02 * thirds, `${wrong.length} of ${thirds}: ${wrong.slice(0, 20).join("; ")}`);
});

test("the ground swells over several turns, and the fifth stays when the soloist slows", () => {
  let ties = 0, fifths = 0;
  for (const { n, made, score } of HUNDRED) {
    if (made.kind === "passacaglia") {
      const lines = [...made.form()].map((s) => s.pedal).filter((p) => p?.runs);
      assert.ok(lines.some((p) => p.len >= 16 * made.meter && p.events.every((e) => e.how?.force?.smooth)), `ground ${n}`);
      if (score.events.some((e) => e.p === score.players.indexOf("pedal") && e.through)) ties++;
    }
    const solo = score.sections.find((s) => s.name === "he takes his time");
    if (solo) {
      const fifth = score.events.find((e) => e.p === score.players.indexOf("low") && e.f < solo.f && e.f + e.n > solo.f);
      assert.ok(fifth?.through && Math.abs(fifth.f + fifth.n - score.at[solo.bar + 1]) < 1500, `fifth ${n}`);
      fifths++;
    }
  }
  assert.ok(ties > 0 && fifths > 0, `${ties} tied grounds, ${fifths} held fifths`);
});
