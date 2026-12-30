// Baroque. One idea, and it lives: every scene has it as it has become by then
// (`lineage` in music/baroque.js), and near the end all it has been is heard at
// once, each voice from another time of its life. Five kinds: a fugue, a concerto,
// a passacaglia on eight bars of bass, an invention for two hands, and an air.
// Each song has a route of its own through the rooms of its kind.
import { song, best, chords, inBars, notes, phrase, parallels, subject, against, harmonise } from "../music/index.js";
import { DIMINUTIONS, TRANSFORMATIONS, aged, lineage } from "../music/baroque.js";
import { around, ends, free, friction, heels, later, lined, loom, meeting, numbered, ornate, rows, spelt, suspended, until } from "../music/counterpoint.js";
import { air, routed, transposed } from "../music/old.js";
import { saysLast } from "../music/words.js";
import { mod } from "../music/time.js";
import { bassoon, cello, contrabass, flute, harpsichord, horn, lute, oboe, organ, recorder, singer, strings, trombone, trumpet, viola, violin } from "../players/index.js";

const KEYS = ["c", "d", "eb", "e", "f", "g", "a", "bb", "b"];
const other = (k) => (k.minor ? "major" : "minor"), same = (k) => (k.minor ? "minor" : "major");
/** A key so many semitones over another, in a mode; and the one whose notes are the same. */
const over = (k, up, mode) => around(transposed(k.key, up, mode));
const relative = (k) => over(k, k.minor ? 3 : 9, other(k));

const by = (line, steps) => line.map((n) => ({ ...n, degree: n.degree + steps }));
/** Upside down, 5 for 1. (What was raised is not, there.) */
const turned = (line) => line.map(({ sharp, ...n }) => ({ ...n, degree: 6 - n.degree }));
/** Twice as slow. */
const slower = (line) => line.map((n) => ({ ...n, at: 2 * n.at, long: 2 * n.long }));
/** Some notes of a line as a cell: steps from the first of them. */
const cell = (line, from, to) => later(until(line, to).filter((n) => n.at >= from - 1e-6), -from).map((n, i, [first]) => ({ at: n.at, long: n.long, step: n.degree - first.degree }));
/** So many beats of an idea as a cell, from its beginning or its middle. */
const bit = (rand, line, each) => rand.shuffle([0, 4]).map((from) => cell(line, from, from + each)).find((c) => c.length > 1) ?? [{ at: 0, long: each, step: 0 }];
const steady = (beats, long) => Array.from({ length: beats / long }, (_, i) => ({ at: i * long, long }));
/** Bars of so many beats, each in a rhythm. */
const paced = (meter, bars) => bars.flatMap((bar, b) => bar.map((long, i) => ({ long, at: bar.slice(0, i).reduce((x, y) => x + y, b * meter) })));
/** Notation whose raised notes are raised in a minor key only. */
const raised = (k, text, meter = 4) => inBars(meter).notes(k.minor ? text : text.replaceAll("#", ""));
/** A degree in the lowest octave a bass has it in. */
const deep = (k, degree, floor = 36) => k.all.find((p) => p >= floor && mod(p - k.midi(degree, 2), 12) === 0);

/**
 * For those who make all of one subject: some bars more of the `plan`. What is
 * `given` to whom, and who is `there` besides; the chords, one to a beat, are found
 * under what is given, from `first` to one of `end`. The top one may be `shaken`.
 */
const staged = (rand, k, parts, plan, threes) => (name, bars, given, there, { heat = 0.6, busy = 0.5, first = 1, end = [1, 5, 6, 4], held, loose, shaken = false, ...how } = {}) => {
  const beats = 4 * bars, heard = Object.values(given).flat().filter((n) => n.degree !== undefined);
  const lines = parts.weave(k, {
    roots: harmonise(heard, { beats, each: 1, first, last: end }),
    given, held, loose, free: there.filter((v) => !given[v] || ends(given[v]) < beats - 1),
    rhythm: (_, others, from) => free(rand, beats, others, { busy, from, threes }),
  });
  const top = Object.keys(parts.last)[0];
  if (shaken) lines[top] = ornate(rand, lines[top], k.all, { much: 0.25 });
  plan.push({ name, bars, heat, ...how, ...parts.said(k, lines, beats) });
};

/**
 * The rooms of a route, one after another. Those that are not `still` have the idea
 * as it is by then: its life goes on with each, now evenly, now late or in a rush.
 */
function lived(rand, route, rooms, life, still, now) {
  const all = routed(rand, route), moving = all.filter(([room]) => !still.has(room)).length, rushes = rand.pick(0.7, 1, 1, 1.5);
  let age = 0;
  for (const [room, n] of all) {
    if (!still.has(room)) now(aged(life, (++age / moving) ** rushes));
    rooms[room](n);
  }
}
/**
 * All it has been, at once: the idea as it was, twice as slow, in the lowest voice; over
 * it in each voice of `others` (`[voice, time of its life, beats it may be late]`, or as
 * soon as it has said the last) what became of it, as it is or in the mirror, wherever
 * that goes best with who is there.
 */
function kin(k, parts, life, floor, others) {
  const given = { [floor]: parts.put(floor, k, slower(life[0].line)) };
  for (const [voice, time, late] of others) {
    const line = aged(life, time), own = given[voice] ?? [], after = own.length && Math.ceil(ends(own) - 1e-6), lates = late ?? [after, after + 1];
    if (after > 12) continue;
    const there = Object.entries(given).filter(([name]) => name !== voice).map(([, l]) => l);
    given[voice] = [...own, ...meeting(there, [line, turned(line)], { beats: 16, lates, steps: [0, 2, -2, 3, -3, 4, -1], put: (l) => parts.put(voice, k, l) }).line];
  }
  return given;
}

const FIFTHS = [1, 4, 7, 3, 6, 2, 5, 1], NEAR = [3, 6, 2, 5, 1, 4, 2, 5], CLIMBS = [1, 4, 2, 5, 3, 6, 4, 5];

// ---- Fugue ----
const VOICES = { soprano: { range: [60, 81], octave: 4 }, alto: { range: [55, 74], octave: 4 }, tenor: { range: [48, 67], octave: 3 }, bass: { range: [38, 58], octave: 2 } };
const FUGUES = {
  strict: ["expo fifths major fifths over? climb heels home kin close", "expo fourth climb over fifths major? pedal heels stop kin close", "expo fifths over fifths major climb home kin close", "expo climb heels fifths major slow home kin close"],
  double: ["expo fifths other both climb home kin close", "expo other fifths both major? pedal both kin close", "expo fifths major other climb both stop kin close"],
  gigue: ["expo fifths major fifths turned climb home kin close", "expo fifths turned fourth climb heels home kin close", "expo major fifths turned pedal? home kin close"],
  toccata: ["flourish expo fifths major climb pedal home kin flourish close", "flourish expo climb over? fifths heels stop flourish home kin close"],
  slow: ["expo fifths slow major climb home kin close", "expo over fifths slow pedal slow kin close", "expo fourth? fifths major slow heels home kin close"],
};
const FLOURISHES = [
  "5':1/8 4':1/8 5':7/4 -:1/2 4':1/8 3':1/8 2':1/8 1':1/8 7#:1/2 1':1/2 | -:1 5:1/8 4:1/8 5:3/4 3:1/2 4:1/2 0#:1/2 1:1/2",
  "1':1/4 7:1/4 1':3/2 -:1/2 5:1/4 6:1/4 7:1/4 1':1/4 2':1/4 3':1/4 | 4':1/2 2':1/4 7:1/4 5:1/2 4:1/2 3:1/4 2:1/4 1:1/4 0#:1/4 1:1",
  "5':3/2 4':1/4 5':1/4 6':1/4 5':1/4 4':1/4 3':1/4 2':1/4 1':1/4 7#:1/4 6#:1/4 | 5:1/4 3:1/4 1:1/4 3:1/4 5:1/4 1':1/4 7#:1/4 1':1/4 2':1/2 7#:1/2 1':1",
];

/** Whether what became of a subject still goes with the subject, somewhere: none, the more it rubs. */
const follows = (k, first) => {
  const put = (l) => l.map((n) => ({ ...n, midi: k.midi(n.degree, 4) })), there = [put(first)];
  return (x) => -1.5 * Math.min(1.5, meeting(there, [lined(x)], { beats: 12, lates: [2, 4], steps: [0, 3, 4], put }).cost);
};

function fugue(rand, key) {
  const k = around(key), sort = rand.pick("strict", "strict", "double", "gigue", "toccata", "slow"), threes = sort === "gigue";
  const names = Object.keys(VOICES), all = !threes && rand.chance(0.75) ? names : rand.pick([["soprano", "alto", "bass"], ["soprano", "tenor", "bass"]]), upper = all.slice(0, -1);
  const parts = loom(rand, Object.fromEntries(all.map((v) => [v, VOICES[v]]))), plan = [], first = subject(rand, { threes, minor: k.minor }), life = lineage(rand, first, { threes, good: follows(k, first) });
  /** The subject as it is now. */
  let theme = first;
  /** It in a voice: answered, turned over, on another degree. */
  const said = (voice, { shift = 0, answer = false, over = false } = {}) => {
    let line = over ? turned(theme) : theme;
    // (The answer: a fifth up, but what was the fifth at its head becomes the first.)
    if (answer) line = line.map((n) => ({ ...n, degree: n.degree + (n.at < 1 && n.degree === 5 ? 3 : 4) }));
    return parts.put(voice, k, by(line, shift));
  };
  const scene = staged(rand, k, parts, plan, threes);

  // What goes with the subject as it is now: written once, and kept wherever it goes over it as well as under.
  const mates = new Map();
  const partner = (voice, line, first) => {
    const base = k.all.findLastIndex((p) => p <= line[0].midi), [low, high] = VOICES[voice].range;
    if (!mates.has(theme)) {
      const roots = harmonise(line, { beats: 8, each: 1, first, last: [1, 5] }), chord = (t) => k.chord(roots[Math.floor(t + 1e-6)]);
      const rhythm = free(rand, 8, [line], { busy: 0.6, from: threes ? 1 : rand.pick(1, 1 / 2), threes });
      const own = suspended(rand, against(rand, [line], rhythm, { scale: k.all, chord, from: parts.last[voice], low, high }), [line], 0.8);
      mates.set(theme, own.map((n) => ({ at: n.at, long: n.long, step: k.all.indexOf(n.midi) - base })));
    }
    const mate = mates.get(theme);
    const octaves = [-21, -14, -7, 0, 7, 14, 21].map((o) => mate.map((n) => ({ at: n.at, long: n.long, degree: line[0].degree + n.step, midi: k.all[base + n.step + o] })));
    const fits = octaves.filter((l) => l.every((n) => n.midi >= low - 2 && n.midi <= high + 2)).map((l) => [l, friction(l, [line])]);
    return fits.reduce((a, b) => (b[1] < a[1] ? b : a), [null, 2])[0];
  };
  /** An entry, with its partner in whoever had the subject before. */
  let before = null;
  const entry = (name, voice, how, there, more = {}) => {
    const line = said(voice, how), first = mod((how.shift ?? 0) + (how.answer ? 4 : 0), 7) + 1;
    const mate = before && before !== voice && there.includes(before) && !how.over ? partner(before, line, first) : null;
    scene(name, 2, { [voice]: line, ...(mate && { [before]: mate }) }, there, { first, ...more });
    before = voice;
  };
  /** Between entries: a bit of the subject on chord after chord, and somebody close behind with the same. */
  const episode = (name, roots, heat, { each = rand.pick(2, 4), who = rand.shuffle(upper).slice(0, 2), there = [...who, "bass"], ...more } = {}) => {
    scene(name, roots.length / 2, parts.spun(k, bit(rand, theme, each), roots, { each, voices: who }), there, { heat, busy: 0.35, first: roots[0], end: roots.slice(-1), ...more });
  };

  /** The subject as it was when its partner came out. */
  let pair = first;
  const rooms = {
    expo() {
      const order = best(12, () => rand.shuffle(all), (o) => o.slice(1).filter((v, i) => Math.abs(names.indexOf(v) - names.indexOf(o[i])) === 1).length + rand());
      order.forEach((v, i) => {
        if (i === 2 && rand.chance(0.6)) episode("a breath between", [1, 5], 0.5, { who: order.slice(0, 2).filter((w) => w !== "bass"), there: order.slice(0, 2), each: 2 });
        entry(i ? `${v} ${i % 2 ? "answers" : "again"}` : `${v} alone`, v, { answer: i % 2 === 1 }, order.slice(0, i + 1), { heat: 0.38 + 0.11 * i, busy: 0.4 });
      });
    },
    fifths: () => episode(rand.pick("round the fifths", "downhill"), rand.pick(FIFTHS, NEAR, FIFTHS.slice(4)), 0.52),
    climb: () => episode("uphill", CLIMBS, 0.7, { there: all }),
    major() {
      const [a, b] = rand.shuffle(all), silent = a === "bass" ? b : "bass";
      entry(`in the ${other(k)}`, a, { shift: k.minor ? 2 : 5 }, all.filter((v) => v !== silent), { heat: 0.55, end: [3, 7, 1, 6] });
      entry("and its fifth", b, { shift: k.minor ? 6 : 2 }, all, { heat: 0.62, end: [7, 3, 5] });
    },
    fourth: () => entry("a fourth up", rand.pick(all), { shift: 3 }, all, { heat: 0.66, end: [4, 1, 2, 5] }),
    over() {
      const [a, b] = rand.shuffle(upper);
      entry("upside down", a, { over: true }, all.filter((v) => v !== b), { heat: 0.52 });
      entry("upside down", b, { over: true, shift: 3 }, all, { heat: 0.66, end: [4, 1, 2, 5] });
    },
    turned: () => rand.shuffle(all).forEach((v, i, order) => entry(i ? "and the next" : "upside down, alone", v, { over: true, shift: i % 2 ? 4 : 0 }, order.slice(0, i + 1), { heat: 0.4 + 0.12 * i, busy: 0.4 })),
    // Its partner comes out as a subject of its own, by two; and then both at once.
    other() {
      const [a, b] = upper;
      pair = theme;
      if (!mates.has(theme)) partner(b, said(a), 1);
      const own = (voice, steps) => parts.put(voice, k, mates.get(theme).map((n) => ({ at: n.at, long: n.long, degree: n.step + theme[0].degree + steps })));
      scene("another idea", 2, { [a]: own(a, 0) }, [a], { heat: 0.42 });
      scene("taken up", 2, { [b]: own(b, 4) }, [a, b], { heat: 0.5, end: [5, 1] });
      episode("and spun", FIFTHS.slice(2, 6), 0.56, { who: [a, b] });
    },
    both() {
      const [a, b] = rand.shuffle(all);
      before = b;
      theme = pair;
      entry("both at once", a, { shift: rand.pick(0, 3) }, all, { heat: 0.74 });
      entry("changed about", b, {}, all, { heat: 0.8, end: [5, 1] });
    },
    slow(n) {
      const voice = rand.pick(all.slice(-2)), line = parts.put(voice, k, slower(n ? turned(theme) : theme)), roots = harmonise(line, { beats: 16, each: 2, last: [1, 5] });
      const given = parts.spun(k, bit(rand, theme, 2), roots, { each: 2, voices: ["soprano"], given: { [voice]: line } });
      scene(n ? "twice as slow, and upside down" : "twice as slow, below", 4, given, all, { heat: 0.82, busy: 0.35 });
    },
    // What it is now, and close behind it the same, or its mirror, or what it was.
    heels() {
      const [a, b] = rand.pick([["soprano", upper.at(-1)], [upper.at(-1), "soprano"], ["soprano", "bass"]]), leads = said(a);
      const { line, which } = meeting([leads], [theme, turned(theme), first], { beats: 12, lates: [1, 2, 3, 4], put: (l) => parts.put(b, k, l) });
      scene(`${["itself", "its mirror", "what it was"][which]} on its heels`, 3, { [a]: leads, [b]: line }, all, { heat: 0.8, busy: 0.3, end: [5, 1] });
    },
    pedal() {
      const bass = [{ at: 0, long: 16, midi: deep(k, 5) }], roots = [5, 1, 4, 5, 2, 5, 1, 5];
      scene("over a held fifth", 4, parts.spun(k, bit(rand, theme, 2), roots, { each: 2, voices: upper.slice(0, 2), given: { bass } }), all, { heat: 0.86, busy: 0.35, first: 5, end: [5], held: 0.8 });
    },
    stop() { plan.at(-1).gap = 1; },
    home() {
      theme = first;
      entry("home, as it was", "bass", {}, all, { heat: 0.9, busy: 0.6, end: [5, 1] });
      theme = aged(life, 1);
      entry("home, as it is", "soprano", {}, all, { heat: 0.94, busy: 0.6, end: [5, 1] });
    },
    kin() {
      const late = rand.shuffle([[0, 1, 2], [3, 4, 5], [6, 7, 8]]);
      scene("all it has been, at once", 4, kin(k, parts, life, "bass", [...upper.map((v, i) => [v, 1 - i / upper.length, late[i]]), ...upper.map((v, i) => [v, (i + 1) / upper.length])]), all, { heat: 1, busy: 0.5, end: [5, 1], loose: upper });
    },
    flourish(n) {
      plan.push({ name: n ? "the flourish again" : "a flourish", bars: 2, heat: n ? 0.88 : 0.7, soprano: raised(k, rand.pick(FLOURISHES)), pace: [0.8, 0.95] });
      // (The seventh's chord, a note after another, and home.)
      const tall = { soprano: "-:3/2 4':5/2 | 3':3 -:1", alto: "-:1 2:3 | 3#:3 -:1", tenor: "-:1/2 7#:7/2 | 8:3 -:1", bass: "-2:2 -:2 | 1:3 -:1" };
      plan.push({ name: "and a chord", bars: 2, heat: 0.92, pace: [0.9, 0.7], ...Object.fromEntries(all.map((v) => [v, raised(k, tall[v])])) });
      Object.assign(parts.last, { bass: k.midi(1, 2), soprano: k.midi(3, 5) });
    },
    close() {
      const roots = rand.pick([4, 2, 5, 5], [6, 4, 5, 5], [2, 5, 5, 5]), bass = roots.map((d, i) => ({ at: 2 * i, long: 2, midi: deep(k, d) }));
      const lines = parts.weave(k, { roots, each: 2, given: { bass }, free: upper, rhythm: () => paced(4, rows("1 1 3/2 1/2 | 2 2")), held: 0.9 });
      // (Home at the bottom, home or its third on top, and somebody has the third: great, whatever came before.)
      const [first, third, fifth] = k.chord(1).map((p, i) => (i === 1 && k.minor ? (p + 1) % 12 : p)), taken = new Set();
      lines.bass.push({ at: 8, long: 4, midi: deep(k, 1) });
      for (const v of upper) {
        const own = lines[v], from = own.at(-1).midi, open = v === "soprano" ? [first, third] : taken.has(third) ? [first, fifth] : [third];
        const ways = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6].map((step) => ({ at: 8, long: 4, midi: from + step })).filter((n) => open.includes(mod(n.midi, 12)));
        const end = ways.find((n) => !["bass", ...upper.slice(0, upper.indexOf(v))].some((w) => parallels([...own.slice(-1), n], lines[w]).length)) ?? ways[0];
        own.push(end);
        taken.add(mod(end.midi, 12));
      }
      lines.soprano = ornate(rand, lines.soprano, k.all, { much: 0 });
      plan.push({ name: "close", bars: 3, heat: 0.95, pace: [0.94, 0.5], ...parts.said(k, lines, 12) });
    },
  };
  lived(rand, rand.pick(FUGUES[sort]), rooms, life, new Set(["flourish", "expo", "both", "stop", "home", "kin", "close"]), (now) => { theme = now; });
  return { all, plan, sort };
}

// ---- Concerto ----
/** Rhythms of a melody that has all the time there is. */
const LONGS = {
  4: [rows("3 1/2 1/2 | 3/2 1/2 1 1 | 1 1/2 1/2 1 1"), rows("2 1 1 | 3/2 1/2 2 | 3/2 1/2 1 1"), rows("5/2 1/2 1 | 2 2 | 1 1 1/2 1/2 1"), rows("-1 1 3/2 1/2 | 2 2 | 1 1 1 1")],
  3: [rows("1 2 | 3/2 1/2 1 | 1 1 1"), rows("1 3/2 1/2 | 1 2 | 1/2 1/2 1 1"), rows("2 1/2 1/2 | 1 2 | 1 1 1"), rows("2/3 1/3 1 1 | 2 1 | 2/3 1/3 1 1")],
};
/** The ritornello's three limbs: a head, two beats that go down the circle of fifths, a close. */
const HEADS = ["1:1/2 1:1/2 5:1/2 5:1/2 8 5:1/2 3:1/2", "8 5:1/2 8:1/2 10 8:1/2 5:1/2", "1:1/2 3:1/4 5:1/4 8:1/2 5:1/2 10:1/2 8:1/2 5", "5:1/2 8:1/2 8:1/4 7:1/4 8:1/2 5:1/2 8:1/2 9:1/2 10:1/2", "8:1/2 8:1/4 8:1/4 8:1/2 7:1/4 6:1/4 5:1/2 5:1/2 3", "1:3/4 2:1/4 3:1/2 1:1/2 5:3/4 6:1/4 5", "-:1/2 5:1/2 8:1/2 9:1/2 10:3/2 9:1/4 8:1/4", "10 9:1/2 8:1/2 7:1/2 8:1/2 5", "8:1/4 7:1/4 8:1/2 5:1/2 3:1/2 1:1/2 3:1/2 5"];
const SPUN = ["1:1/2 3:1/2 5:1/2 3:1/2", "5:1/2 3:1/2 2:1/2 1:1/2", "3:1/2 5:1/4 4:1/4 3:1/2 1:1/2", "5:3/4 4:1/4 3:1/2 5:1/2", "1:1/4 2:1/4 3:1/4 1:1/4 5:1/2 5:1/2", "-:1/2 5:1/2 3:1/2 1:1/2", "8:1/2 5:1/4 5:1/4 6:1/2 5:1/2"];
const CLOSES = ["9:1/2 8:1/2 7:1/2 6:1/2 5 7 8:3", "6 9 5:1/2 9:1/2 7 8:3", "4:1/2 6:1/2 9:1/2 8:1/2 7 9 8:3", "11:1/2 10:1/2 9:1/2 8:1/2 9:1/4 8:1/4 7:1/2 9 8:3"];
/** How he hands back, over the chord of the fifth. */
const TURNS = { run: "16 15 14 13 12 11 10 9 8 9 10 11 12 11 10 9", climb: "2 3 4 5 6 7 8 9 7 8 9 10 11 12 13 14", shake: `5:1/2 7:1/2 9:1/2 11:1/2 ${"10:1/8 9:1/8 ".repeat(6)}8 9` };
const ROUNDS = rows("1 4 7 3 6 2 5 | 6 2 5 1 4 2 5 | 1 6 4 2 7 3 5");
const CONCERTOS = ["all first major there fifth back held? home close", "bare all there fourth? two home close", "start first fifth largo short back home close", "all two major largo held home close", "start first major there fourth cadenza home close", "bare start back major? largo fifth held home close", "all first fifth two cadenza short close"];

/** The rooms where the soloist has the word. */
const ALONE = new Set(["bare", "first", "there", "back", "largo", "held", "cadenza", "two"]);

/** The chords under the right hand in a rhythm, each held until the next; the fifth's as it should be: great. */
const hand = (k, way, rhythm = "x---") => {
  const struck = way.struck(rhythm);
  return phrase(struck.events.flatMap(({ chord, ...e }, i, all) => {
    const held = { ...e, dur: (all[i + 1]?.at ?? struck.len).minus(e.at) };
    return chord.map((d) => ({ ...held, degree: d > 5 ? d - 7 : d, ...(k.minor && chord[0] === 5 && d === 7 && { semis: 1 }) }));
  }), struck.len);
};
const ONCE = "x---------------";
/** Who is under a soloist, and what they do: the bass's gait, and what the others strike. */
const UNDER = {
  bare: () => ({}),
  holds: () => ({ gait: "1-------" }),
  walks: () => ({ gait: "1-3-5-3-" }),
  knocks: (k, way) => ({ gait: "1---1---", violins: hand(k, way).short(0.4), violas: hand(k, way, "--x-").short(0.4) }),
  shakes: (k, way) => ({ gait: "1-------", violins: hand(k, way, ONCE).with({ tone: "trem" }), violas: hand(k, way, ONCE).with({ tone: "trem" }) }),
  plucks: (k, way) => ({ gait: "1-5-1-3-", tone: "pizz", violins: hand(k, way, "--x-").with({ tone: "pizz" }) }),
};

function concerto(rand, key, compass) {
  const home = around(key), near = relative(home), fifth = over(home, 7, same(home)), fourth = over(home, 5, same(home)), plan = [];
  const parts = loom(rand, { solo: { range: compass, octave: 4 }, violins: { range: [62, 86], octave: 4 }, seconds: { range: [57, 79], octave: 4 }, violas: { range: [50, 69], octave: 3 }, low: { range: [36, 60], octave: 2 } });
  const head = spelt(rand.pick(HEADS)), spin = spelt(rand.pick(SPUN)), again = rand.pick(0, 0, 1, 2), ring = rand.pick([4, 7, 3, 6], [1, 4, 7, 3], [6, 2, 7, 3]);
  const LIMBS = {
    head: { roots: again === 1 ? [1, 1, 5, 5] : [1, 1, 1, 1], line: [...head, ...later(by(head, again), 4)] },
    spun: { roots: ring.flatMap((r) => [r, r]), line: ring.flatMap((r, b) => [0, 2].flatMap((t) => later(by(spin, r - 1), 4 * b + t))) },
    close: { roots: [4, 5, 1, 1], line: spelt(rand.pick(CLOSES)) },
  };
  const usual = rand.pick("1-1-1-1-", "1-5-1-5-", "1-3-5-3-", "1--1----");
  /** A bass on roots that have two beats each: eight steps to a bar, a digit is of the chord. */
  const feet = (k, roots, gait = usual) => {
    const struck = roots.flatMap((r, i) => [...gait].slice(i % 2 ? 4 : 0, i % 2 ? 8 : 4).map((c, j) => ({ at: 2 * i + j / 2, step: Number(c), root: r }))).filter((n) => n.step);
    return struck.map(({ at, step, root }, i) => ({ at, long: (struck[i + 1]?.at ?? 2 * roots.length) - at, midi: k.all[k.all.indexOf(deep(k, root)) + step - 1] }));
  };
  /** All of them: which limbs of it, in which key. The second violins and the violas are written under the first. */
  const tutti = (name, k, limbs, heat, more = {}) => {
    const roots = [], violins = [];
    for (const limb of limbs.split(" ")) {
      const line = parts.put("violins", k, LIMBS[limb].line);
      violins.push(...later(line, 2 * roots.length));
      roots.push(...LIMBS[limb].roots);
      parts.last.violins = line.at(-1).midi;
    }
    const beats = 2 * roots.length, step = rand.pick(1, 1 / 2);
    const lines = parts.weave(k, {
      roots, each: 2, given: { violins, low: feet(k, roots) }, free: ["seconds", "violas"], held: 0.7,
      rhythm: (who, [top]) => (who === "seconds" ? free(rand, beats, [top], { busy: 0.6 }) : steady(beats, step)),
    });
    plan.push({ name, bars: beats / 4, heat, key: k.key, ...parts.said(k, lines, beats), keys: hand(k, numbered(roots, { each: 2 })).short(0.8), ...more });
  };
  // What the soloist makes of the band's first bar: at each of his turns he has got further with it.
  const life = lineage(rand, head, { beats: 4, many: 10, rest: false, wide: 11, stages: [{ rules: DIMINUTIONS, pace: 2.5 }, { rules: DIMINUTIONS, pace: 4 }, { rules: TRANSFORMATIONS, pace: 4 }] }), route = routed(rand, rand.pick(CONCERTOS)), turns = route.filter(([room]) => ALONE.has(room)).length;
  let been = 0;
  /** Bars of degrees where the soloist has them, each going on from the one before. */
  const alone = (k, bars) => bars.flatMap((line, b) => {
    const bar = parts.put("solo", k, line);
    parts.last.solo = bar.at(-1).midi;
    return later(bar, 4 * b);
  });
  /** So many bars of the soloist: what he heard the band say, what he has made of it so far and what comes next in turn over the circle, and how he hands back; or a `tune`. A root a bar. */
  const solo = (name, k, bars, heat, { says = "shines", quotes = rand.chance(0.6), under = "holds", turn = rand.pick(Object.keys(TURNS)), roots, tune, ...more } = {}) => {
    const round = rand.pick(ROUNDS), rest = bars - (quotes ? 3 : 1), way = roots ?? [...(quotes ? [1, 1] : []), ...[...round, ...round].slice(-rest), 5];
    const calm = heat <= 0.4, time = ++been / turns, how = [time - 0.1, time].map((t) => aged(life, Math.max(0.1, t)));
    const line = tune ?? alone(k, way.map((root, b) => (quotes && !b ? head : b === bars - 1 ? spelt(TURNS[turn], 1 / 4) : by(how[Math.floor(b / 2) % 2], root - 1))));
    const twice = way.flatMap((r) => [r, r]), ground = numbered(way), { gait, tone, ...others } = UNDER[under](k, ground);
    const lines = parts.weave(k, { roots: twice, each: 2, given: { solo: line, ...(gait && { low: feet(k, twice, gait) }) } }), { solo: sung, low } = parts.said(k, lines, 4 * bars);
    plan.push({
      name, bars, heat, key: k.key, solo: sung.means(says).loud(calm ? 0.78 : 1), ...(low && { low: low.with({ tone }) }),
      ...others, keys: hand(k, ground, calm || under === "bare" ? ONCE : "x-------x---x---").loud(calm ? 0.8 : 1), ...more,
    });
  };
  const beneath = rand.shuffle(["walks", "knocks", "shakes", "plucks", "knocks"]), many = () => rand.pick(8, 8, 10);
  const rooms = {
    all: () => tutti("all", home, "head spun close", 0.9),
    start: () => tutti("all", home, "head spun", 0.88),
    major: () => tutti(`all, in the ${other(home)}`, near, rand.pick("head close", "head spun"), 0.86),
    fifth: () => tutti("all, on the fifth", fifth, rand.pick("head close", "spun close"), 0.88),
    fourth: () => tutti("all, a fourth up", fourth, "head close", 0.86),
    short: () => tutti("all, once more", home, "head close", 0.94, { pace: [1, 0.86] }),
    home() {
      tutti("all, home", home, "head spun close", 1, { pace: [1, 0.96] });
      const last = plan.at(-1);
      // They have it as it was, and he over them what he has made of it.
      const { head: { roots: start }, spun: { roots: middle }, close: { roots: end, line } } = LIMBS, roots = [...start, ...middle, ...end], bars = [...start, ...middle].filter((_, i) => i % 2 === 0);
      const sung = alone(home, [...bars.map((root, b) => by(aged(life, b % 2 ? 0.9 : 1), root - 1)), line]);
      last.solo = parts.said(home, parts.weave(home, { roots, each: 2, given: { solo: sung } }), 2 * roots.length).solo.means("shines");
    },
    bare: () => solo("alone, to begin with", home, 4, 0.4, { under: "bare", quotes: true, turn: "climb" }),
    first: () => solo("alone", home, many(), 0.4),
    there: () => solo("alone, and further", rand.pick(near, fifth), many(), 0.6, { under: beneath[0] }),
    back: () => solo("alone, on the way back", home, many(), 0.64, { under: beneath[1] }),
    // Half as fast: he sings, and they pluck.
    largo() {
      const k = rand.pick(near, home), line = parts.put("solo", k, lined(air(rand, { rhythm: rand.pick(LONGS[4]), from: [5, 3, 8], top: 9 })));
      solo("slowly", k, 8, 0.38, { says: "sings", tune: ornate(rand, line, k.all), roots: harmonise(line, { beats: 32, each: 4, last: [1], used: { 2: 0.4, 7: 0.4 } }), under: "plucks", pace: 0.55 });
    },
    held() {
      const { low } = parts.said(home, { low: [{ at: 0, long: 24, midi: deep(home, 5) }] }, 24);
      solo("over a held fifth", home, 6, 0.76, { roots: [1, 5, 4, 5, 2, 5], quotes: false, turn: "climb", under: "shakes", low });
    },
    // The others stop; he takes his time.
    cadenza: () => solo("he takes his time", home, 4, 0.4, { roots: [5, 1, 4, 5], quotes: false, turn: "shake", under: "bare", pace: [0.85, 0.7], keys: hand(home, chords`v`, ONCE).lasting(16) }),
    two() {
      solo("two of them", rand.pick(home, near), 8, 0.66, { under: "walks" });
      const last = plan.at(-1), both = last.solo, turn = (n) => both.filter((e) => Math.floor(e.at / 4) % 2 === n);
      Object.assign(last, { solo: turn(0), solo2: turn(1) });
    },
    close() {
      const solo = parts.put("solo", home, spelt(`8:1/2 9:1/2 11 ${"10:1/8 9:1/8 ".repeat(4)}7${home.minor ? "#" : ""} 8:4`));
      const low = [[4, 0, 2], [5, 2, 2], [1, 4, 4]].map(([degree, at, long]) => ({ at, long, midi: deep(home, degree) }));
      plan.push({
        name: "close", bars: 2, heat: 1, key: home.key, pace: [0.82, 0.45], ...parts.said(home, { solo, low }, 8), keys: hand(home, chords`iv v | i`, "x-------"),
        violins: raised(home, "4':1 6:1 5:1/2 2':1/2 7#:1 | 1':4"), seconds: raised(home, `1:1 4:1 2:2 | ${rand.pick("3#", "3#", "3")}:4`), violas: notes`6:2 5:2 | 5:4`,
      });
    },
  };
  for (const [room, n] of route) rooms[room](n);
  return plan;
}

// ---- Passacaglia ----
const GROUNDS = { walks: "1 5 6 3 4 1 5 1", stairs: "1 7 6 5 4 3 5 1", wide: "1 3 4 2 5 6 5 1", fifths: "1 4 7 3 6 2 5 1", sinks: "8 7# 7 6# 6 5 5 1", folly: "1 5 1 7 3 7 5 1", down: "8 7 6 5 6 4 5 1", leaps: "1 -1 0 -2 4 2 5 1" };
/** How the bass goes in a bar of three: 1 is its note, 8 the octave. */
const GAITS = { stands: "1:2 1", steps: "1 8 1", sways: "1 8:2" };
/** Who has no figure holds, or walks: rhythms of a bar for who is free. */
const HOLDS = { long: rows("2 1 | 3 | 1 2"), walk: rows("1 1 1 | 3/2 1/2 1"), still: rows("3") };
const PASSACAGLIAS = ["bass tune one under? both hush light deep both all again close", "tune one both hush under deep light one? all again close", "bass slow tune one under? both high one light all again close", "tune under one both light hush deep one all again close", "slow tune one deep hush both light one all again close", "bass tune one under both deep? hush one light all again close", "bass tune high under one both hush all light? all again close"];

function passacaglia(rand, key) {
  const home = around(key), light = over(home, 0, other(home)), usual = rand.pick(Object.keys(GAITS)), plan = [];
  const ground = spelt(GROUNDS[rand.pick(Object.keys(GROUNDS).filter((g) => home.minor || g !== "sinks"))]);
  const parts = loom(rand, { top: { range: [65, 86], octave: 4 }, middle: { range: [57, 77], octave: 4 }, inner: { range: [48, 67], octave: 3 }, pedal: { range: [36, 50], octave: 2 } }, 3);
  const bass = (k, gait) => ground.flatMap(({ degree, sharp = 0 }, bar) => {
    const own = k.midi(degree, 2) + (k.minor ? sharp : 0), midi = [own, own - 12, own + 12].find((p) => p >= 36 && p <= 50);
    return later(spelt(GAITS[bar < 7 ? gait : "stands"]), 3 * bar).map((n) => ({ at: n.at, long: n.long, midi: n.degree === 8 && midi < 46 ? midi + 12 : midi }));
  });
  const roots = (used) => harmonise(ground.map((n) => ({ at: 3 * n.at, long: 3, degree: n.degree })), { beats: 24, each: 3, last: [1], used });
  /** Eight bars: what each voice has, one bar said again on every chord (each fourth time in the mirror) or how it holds, over a gait of the bass or without it (`null`); what is `given` is already written. */
  const turn = (name, heat, made, { k = home, gait = usual, given = {}, liked = {}, ...more } = {}) => {
    const own = Object.entries(made), figures = own.filter(([, what]) => Array.isArray(what)), way = roots(liked);
    let lines = { ...given, ...(gait && { pedal: bass(k, gait) }) };
    // (Two figures that go the same way go in parallel: each stands as it is or on its head, whichever goes better with who is there.)
    for (const [voice, what] of figures) {
      const there = Object.values(lines), as = (what, other) => parts.spun(k, cell(what, 0, 3), way, { each: 3, span: 3, voices: [voice], given: lines, other: cell(other, 0, 3) });
      const ways = there.length > 1 ? [as(what, turned(what)), as(turned(what), what)] : [as(what, turned(what))];
      lines = best(ways.length, (i) => ways[i], (l) => -friction(l[voice], there));
    }
    lines = parts.weave(k, {
      roots: way, each: 3, given: lines, free: own.filter(([, what]) => !Array.isArray(what)).map(([voice]) => voice), held: 0.8, width: 10,
      rhythm: (voice) => paced(3, [...Array.from({ length: 7 }, () => rand.pick(HOLDS[made[voice]])), [2, 1]]),
    });
    plan.push({ name, bars: 8, heat, key: k.key, ...parts.said(k, lines, 24), ...more });
  };
  /** The tune it is known by: the best of some. One highest place, late, and home at its end. */
  const tune = (() => {
    const pedal = bass(home, "stands"), way = roots(), one = rand.pick([1, 2], [3 / 2, 1 / 2, 1], [1, 1, 1], [2, 1], [1, 3 / 2, 1 / 2]), two = rand.pick([2, 1], [1, 2], [3 / 2, 1 / 2, 1]);
    const rhythm = paced(3, [one, two, one, [3], one, two, [1, 1, 1], [2, 1]]), chord = (t) => home.chord(way[Math.floor(t / 3 + 1e-6)]);
    return best(5, () => against(rand, [pedal], rhythm, { scale: home.all, chord, from: home.midi(5, 4), low: 65, high: 84, width: 6, lower: [pedal] }), (line) => {
      const midi = line.map((n) => n.midi), top = Math.max(...midi), again = midi.filter((p, i) => p === midi[i + 1]).length;
      return (mod(midi.at(-1) - home.tonic, 12) ? 0 : 3) + (midi.indexOf(top) > midi.length / 2 ? 2 : 0) - 2 * midi.filter((p) => p === top).length - again - Math.abs(top - Math.min(...midi) - 12) / 2;
    });
  })();
  // Its first bar is what every variation is made of: each is the last one, a diminution further.
  const steps = tune.map((n) => ({ ...n, degree: home.all.indexOf(n.midi) })), first = steps.filter((n) => n.at < 3).map((n) => ({ at: n.at, long: n.long, degree: 5 + n.degree - steps[0].degree }));
  const life = lineage(rand, first, { beats: 3, many: 10, rest: false, wide: 7, stages: [{ rules: DIMINUTIONS, pace: 2 }, { rules: DIMINUTIONS, pace: 3 }, { rules: TRANSFORMATIONS, pace: 4 }] });
  let now = first, was = first;
  const rooms = {
    bass: () => turn("the bass", 0.38, {}, { gait: "stands" }),
    tune: () => turn("a tune over it", 0.5, { inner: "long" }, { given: { top: tune }, gait: "stands" }),
    slow: () => turn("many held notes", 0.46, { top: "long", middle: "long", inner: "long" }, { liked: { 1: 0.6 } }),
    one: (n) => turn(["its first bar, and more of it", "further", "further still"][n] ?? "and further", 0.64 + 0.1 * n, { top: now, middle: "long", inner: "long" }),
    under: () => turn("the same from below", 0.68, { top: "long", middle: now, inner: "long" }),
    both: (n) => turn(n ? "it, and what it was, again" : "it, and what it was", 0.78 + 0.06 * n, { top: now, middle: turned(was), inner: "walk" }),
    deep: () => turn("deep down", 0.86, { top: "walk", middle: "long", inner: now }, { liked: { 1: 0.4 } }),
    // (An organ is as loud as it has voices: what is soft on it is one of them alone.)
    hush: () => turn("one, alone", 0.4, { top: now }, { gait: null }),
    high: () => turn("the bass, on top", 0.56, { middle: "walk", inner: "walk" }, { gait: null, given: { top: bass(home, "stands").map((n) => ({ ...n, midi: n.midi + 36 })) } }),
    light() {
      turn(`in the ${other(home)}`, 0.5, { top: "long", middle: "long", inner: "still" }, { k: light, gait: "stands" });
      turn("and it moves", 0.64, { top: now, middle: "walk", inner: "long" }, { k: light });
    },
    all: (n) => turn("all of it", 0.9 + 0.03 * n, { top: now, middle: turned(was), inner: "walk" }, { gait: "steps" }),
    // The tune as it was, and under it, both at once, what its first bar became, and half way there.
    again: () => turn("the tune, over all it has become", 1, { middle: aged(life, 1), inner: turned(aged(life, 0.5)) }, { given: { top: tune }, gait: "steps", liked: { 1: 0.4 }, pace: [1, 0.96] }),
    close() {
      const [top, middle] = rand.pick([["11:3/2 9:3/2", "8:3"], ["8:2 9:1", "6:3"]]), lines = { top: `${top} | ${"9:1/8 8:1/8 ".repeat(4)}7#:2 | 8:3`, middle: `${middle} | 8:1 5:2 | 5:3`, inner: "6:3 | 2:3 | 3#:3", pedal: "4:3 | 5:3 | 1:3" };
      plan.push({ name: "close", bars: 3, heat: 1, pace: [0.8, 0.45], ...Object.fromEntries(Object.entries(lines).map(([voice, text]) => [voice, raised(home, text, 3)])) });
    },
  };
  lived(rand, rand.pick(PASSACAGLIAS), rooms, life, new Set(["bass", "tune", "slow", "high", "hush", "again", "close"]), (line) => { [was, now] = [now, line]; });
  return plan;
}

// ---- Invention ----
const INVENTIONS = {
  plain: ["said fifth down little major over up home kin close", "alone down fifth over little up canon home kin close", "said little major down back fifth stop home kin close", "alone fifth major little up over? down home kin close"],
  canon: ["canon down major far little up canon home kin close", "alone canon fifth down far over little home kin close", "canon far little back major over up canon home kin close"],
  gigue: ["alone fifth down little over up home kin close", "said down fifth over back little home kin close", "alone canon down over little up stop home kin close"],
};

function invention(rand, key) {
  const k = around(key), sort = rand.pick("plain", "canon", "gigue", "plain"), threes = sort === "gigue", first = subject(rand, { threes, minor: k.minor }), life = lineage(rand, first, { threes, good: follows(k, first) }), plan = [];
  let theme = first;
  const parts = loom(rand, { right: { range: [60, 84], octave: 4 }, left: { range: [40, 62], octave: 3 } }), both = ["right", "left"], [lead, follow] = rand.shuffle(both);
  const scene = staged(rand, k, parts, plan, threes);
  const hand = (voice, shift = 0, upside = false) => parts.put(voice, k, by(upside ? turned(theme) : theme, shift));
  /** One hand has it, and the other goes with it, or strikes once and waits. */
  const said = (name, voice, heat, { shift = 0, upside = false, alone = false, ...more } = {}) => {
    const rest = both.find((v) => v !== voice), given = { [voice]: hand(voice, shift, upside), ...(alone && { [rest]: [{ at: 0, long: 1 / 2, midi: k.midi(1, rest === "left" ? 3 : 4) }] }) };
    scene(name, 2, given, alone ? [] : both, { heat, busy: 0.75, first: mod(shift, 7) + 1, end: [1, 5, 3, 6, 4], ...more });
  };
  /** A bit of it on chord after chord in one hand, and close behind in the other, or something else there. */
  const chase = (name, roots, heat, { each = rand.pick(2, 4), upside = false } = {}) => {
    const voices = rand.shuffle(both).slice(0, each === 4 ? 2 : rand.pick(1, 2));
    scene(name, roots.length / 2, parts.spun(k, bit(rand, upside ? turned(theme) : theme, each), roots, { each, voices }), both, { heat, busy: 0.6, first: roots[0], end: roots.slice(-1) });
  };
  /** Two hands on one line, the second so far behind the first; who is done goes on alone. */
  const canon = (name, heat, first, shift = 0) => {
    const { late, steps } = heels(k, theme, 8), second = both.find((v) => v !== first);
    scene(name, 3, { [first]: hand(first, shift), [second]: until(later(hand(second, shift + steps), late), 12) }, both, { heat, busy: 0.6, first: mod(shift, 7) + 1, end: [1, 5] });
  };
  const rooms = {
    alone() { said("one hand", lead, 0.4, { alone: true }); said("the other", follow, 0.55); },
    said() { said("said", lead, 0.56); said("said back", follow, 0.6); },
    fifth() { said("answered", lead, 0.66, { shift: 4 }); said("answered below", follow, 0.7, { shift: 4 }); },
    major() { const shift = k.minor ? 2 : 5; said(`in the ${other(k)}`, follow, 0.56, { shift }); said("and back", lead, 0.62, { shift }); },
    over() { said("turned over", lead, 0.66, { upside: true }); said("turned over, below", follow, 0.72, { upside: true, shift: 3 }); },
    down: () => chase("downhill", rand.pick(FIFTHS, NEAR), 0.66),
    up: () => chase("uphill", CLIMBS, 0.84),
    little: () => chase("in little pieces", [6, 2, 5, 1], 0.38, { each: 2 }),
    back: () => chase("backs turned", FIFTHS, 0.74, { upside: true }),
    canon: (n) => canon(n ? "the other one first" : "one behind the other", 0.8, n ? follow : lead),
    far: () => canon("one behind the other, elsewhere", 0.68, rand.pick(both), rand.pick(3, 4)),
    stop() { plan.at(-1).gap = 1; },
    home() { theme = first; said("home, as it was", follow, 0.86); theme = aged(life, 1); said("home, as it is", lead, 0.92); },
    kin: () => scene("all it has been, at once", 4, kin(k, parts, life, "left", [["right", 0.5, [0]], ["right", 1, [8]]]), both, { heat: 1, busy: 0.6, end: [5, 1], loose: ["right"], pace: [1, 0.94] }),
    close() {
      const run = rand.pick("11:1/2 10:1/2 9:1/2 8:1/2", "6:1/4 8:1/4 11:1/2 10:1/2 8:1/2", "8:1/4 9:1/4 10:1/4 11:1/4 12:1/2 8:1/2");
      plan.push({ name: "close", bars: 2, heat: 0.92, pace: [0.86, 0.5], right: raised(k, `${run} ${"9:1/8 8:1/8 ".repeat(3)}7#:1/4 8:1 | 8:4`), left: notes`4,:1 2,:1 5,:3/2 5,,:1/2 | 1,:4` });
    },
  };
  lived(rand, rand.pick(INVENTIONS[sort]), rooms, life, new Set(["alone", "said", "fifth", "stop", "home", "kin", "close"]), (now) => { theme = now; });
  return { plan, sort };
}

// ---- Air ----
const AIRS = ["before air again other full end", "alone air other low? full end", "air other again spare two full end", "before air low other full again? end", "alone other air two? spare full end", "before air other spare full end"];
/** A bass that says each note again an octave off, unless that would go in parallel with the tune. */
const leaping = (low, tune) => low.flatMap((n, i) => {
  const half = { ...n, long: n.long / 2 }, leap = { ...half, at: n.at + half.long, midi: n.midi + (n.midi < 48 ? 12 : -12) };
  return [half, parallels([leap, ...low.slice(i + 1, i + 2)], tune).length ? { ...leap, midi: n.midi } : leap];
});

/** Such a long melody, over a bass that has a gait of its own. */
function aria(rand, key, compass) {
  const meter = rand.pick(4, 4, 3), beats = 8 * meter, each = meter === 4 ? 2 : 3, home = around(key), near = relative(home), gait = rand.pick("octaves", "walks", "leans"), plan = [];
  const parts = loom(rand, { solo: { range: compass, octave: 4 }, second: { range: [compass[0] - 3, compass[1] - 5], octave: 4 }, upper: { range: [58, 76], octave: 4 }, inner: { range: [50, 67], octave: 3 }, low: { range: [38, 55], octave: 3 } }, meter);
  const first = lined(air(rand, { meter, rhythm: rand.pick(LONGS[meter]), from: [5, 3, 8], top: 9, leap: 0.7 })), own = { beats, wide: 12 };
  // The tune grows graces of its own until it is hardly to be known; and the other one is the same tune, turned about.
  const life = lineage(rand, first, { ...own, many: 6, stages: [{ rules: DIMINUTIONS }] }), second = lineage(rand.fork("other"), first, { ...own, many: 3, stages: [{ rules: TRANSFORMATIONS }] }).at(-1).line;
  const BUSY = { second: 0.5, upper: 0.4, inner: 0.15 };
  /** Eight bars (or what is left of them after `from`): whose the tune is, who goes with it (`also`: with the tune as it was, a third or a sixth lower, as the chords have it), and how many `graces` it has. */
  const part = (name, k, tune, heat, { who = "solo", others = ["upper", "inner"], bass = gait, from = 0, graces, also, liked = {}, ...more } = {}) => {
    const roots = harmonise(tune, { beats, each, last: [1], used: { ...(k.minor ? { 2: 0.4 } : { 7: 1 }), 3: 0.2, ...liked } });
    const { [who]: plain, low } = parts.weave(k, { roots, each, given: { [who]: parts.put(who, k, tune) }, free: ["low"], rhythm: () => steady(beats, bass === "leans" && meter === 4 ? 2 : 1), width: 12 });
    const line = suspended(rand, plain, [low], 0.7);
    const beside = also && { [also]: parts.put(also, k, first.map((n) => ({ ...n, degree: n.degree + ([-2, -5, -4].find((d) => [0, 2, 4].includes(mod(n.degree + d - roots[Math.floor(n.at / each + 1e-6)], 7))) ?? -2) }))) };
    const lines = parts.weave(k, {
      roots, each, given: { [who]: line, ...beside, low: bass === "octaves" ? leaping(low, line) : low }, free: others, loose: ["low", ...(also ? [also] : [])], held: 0.7, width: 12,
      rhythm: (voice, [top]) => free(rand, beats, [top], { busy: BUSY[voice] }),
    });
    if (graces !== undefined) lines[who] = ornate(rand, line, k.all, { much: graces });
    const left = Object.fromEntries(Object.entries(lines).map(([voice, l]) => [voice, later(l.filter((n) => n.at >= from * meter - 1e-6), -from * meter)]));
    const said = parts.said(k, left, beats - from * meter);
    plan.push({ name, bars: 8 - from, heat, key: k.key, ...said, ...(said[who] && { [who]: said[who].means(k.minor ? "aches" : "sings") }), ...more });
  };
  const all = ["second", "upper", "inner"], rooms = {
    before: () => part("before anybody sings", home, first, 0.4, { from: 4, solo: null }),
    alone: () => part("the first of it, alone", home, first, 0.36, { others: [], bass: "leans" }),
    air: () => part("the air", home, first, 0.56),
    again: () => part("again, with his own notes", home, aged(life, 0.4), 0.68, { graces: 0.3, liked: { 1: 0.5 } }),
    other: () => part(home.minor ? "where it is brighter" : "where it is darker", near, second, 0.64),
    spare: () => part("and without them", near, second, 0.4, { others: [], graces: 0.4 }),
    low: () => part("from below", home, first, 0.5, { who: "second", liked: { 6: -0.4, 1: 0.5 } }),
    two: () => part("two of them", home, aged(life, 0.7), 0.82, { others: all }),
    full: () => part("all of them, and the tune as it was", home, aged(life, 1), 0.95, { others: ["upper", "inner"], also: "second", graces: 0.2, bass: gait === "leans" ? "walks" : gait }),
    end: () => part("the last of it", home, first, 0.36, { from: 4, others: rand.pick([], ["upper", "inner"]), graces: 0.3, bass: "leans", pace: [0.9, 0.55] }),
  };
  for (const [room] of routed(rand, rand.pick(AIRS))) rooms[room]();
  return { plan, meter };
}

// ---- Who plays ----
const PANS = [0.25, -0.2, 0.1, 0];
/** Four who go together, from the top down. */
const CONSORTS = {
  organ: () => ["principal", "principal", "flute", "pedal"].map((stop, v) => organ(stop, { pan: PANS[v] })),
  reeds: () => ["reed", "principal", "principal", "pedal"].map((stop, v) => organ(stop, { pan: PANS[v], level: v ? -6 : -8 })),
  harpsichord: () => PANS.map((pan) => harpsichord({ pan: pan / 2 })),
  strings: () => [violin({ pan: 0.3, level: -4 }), violin({ pan: -0.25, level: -4, mute: true }), viola({ pan: -0.1, level: -3 }), cello({ pan: 0.15, level: -2 })],
  winds: () => [recorder({ pan: 0.3 }), oboe({ pan: -0.25, level: -7 }), viola({ pan: 0.1 }), bassoon({ pan: -0.1 })],
  brass: () => [trumpet({ pan: 0.3, level: -8, room: -8 }), horn({ pan: -0.3, room: -8 }), trombone({ pan: 0.15, level: -7, room: -8 }), trombone({ pan: -0.1, level: -6, room: -8 })],
  voices: () => ["soprano", "alto", "tenor", "bass"].map((part, v) => singer(part, { pan: 1.2 * PANS[v], room: -7, vowel: "a", vibrato: 0.5, scoop: 0.3 })),
};
const CHURCHLY = ["organ", "reeds", "brass", "voices"];
/** Those a sort of fugue is for, its title and its pace, where they are its own. */
const SORTS = {
  gigue: { who: ["harpsichord", "organ", "strings"], title: (name) => `${name}, as a gigue`, bpm: [92, 116] },
  toccata: { who: ["organ", "reeds"], title: (name) => `toccata and ${name}` },
  double: { title: (name) => `double ${name}` },
  slow: { bpm: [62, 74] },
};
/** Who may have a concerto or an air to himself, and from where to where he plays. */
const oboist = () => oboe({ level: -3, octave: 4 }), flautist = () => flute({ level: -3, octave: 4 });
const SOLOISTS = {
  violin: [() => violin({ level: -2, octave: 4 }), [62, 93]], oboe: [oboist, [60, 86]], flute: [flautist, [62, 91]], recorder: [() => recorder({ level: -3, octave: 4 }), [65, 93]],
  cello: [() => cello({ level: -1, octave: 4 }), [43, 74]], trumpet: [() => trumpet({ level: -6, octave: 4 }), [60, 82]],
};
const SINGERS = {
  violin: [() => violin({ level: -5, octave: 4 }), [60, 84]], oboe: [oboist, [60, 86]], flute: [flautist, [64, 86]], horn: [() => horn({ level: -3, octave: 4 }), [55, 77]],
  soprano: [() => singer("soprano", { level: -3, octave: 4, vowel: "a", scoop: 0.4 }), [60, 81]], alto: [() => singer("alto", { level: -2, octave: 4, vowel: "a", scoop: 0.4 }), [55, 75]],
};
const HALLS = {
  church: { room: 4.5, size: 1.7, dark: 0.35, top: 0, loud: 3 }, hall: { room: 2.2, size: 1.1, dark: 0.35, top: 0, loud: 3 },
  court: { room: 2, size: 1, dark: 0.45, top: -3, loud: 2 }, chamber: { room: 1.4, size: 0.8, dark: 0.5, top: 0, loud: 3 },
};

const KINDS = {
  fugue(rand, key) {
    const { all, plan, sort } = fugue(rand, key), { who = Object.keys(CONSORTS), title = (name) => name, bpm = [70, 94] } = SORTS[sort] ?? {};
    const name = rand.pick(who), four = CONSORTS[name](), voices = Object.keys(VOICES);
    // (Who has sung on one vowel all along says amen on the last note, from the lowest up, one after another.)
    const end = name === "voices" && plan.pop();
    if (end) plan.push({ ...end, ...Object.fromEntries(all.filter((v) => end[v]?.events.length).map((v) => [v, saysLast(end[v], "amen", (3 - voices.indexOf(v)) / 8)])) });
    return {
      title: `${title(`fugue a ${all.length} in ${key}`)}${name === "voices" ? ", sung" : ""}`, bpm: rand.int(...bpm), master: HALLS[CHURCHLY.includes(name) ? "church" : "hall"], plan,
      players: Object.fromEntries(all.map((v) => [v, { ...four[voices.indexOf(v)], octave: VOICES[v].octave }])),
    };
  },
  concerto(rand, key) {
    const name = rand.pick(Object.keys(SOLOISTS)), [who, compass] = SOLOISTS[name], plan = concerto(rand, key, compass);
    const second = plan.some((p) => p.solo2) && rand.pick(["violin", "oboe", "flute", "recorder"].filter((n) => n !== name));
    return {
      title: `concerto for ${name}${second ? ` and ${second}` : ""} in ${key}`, bpm: rand.int(92, 124), master: HALLS.court,
      players: {
        solo: who(), ...(second && { solo2: { ...SOLOISTS[second][0](), pan: -0.3 } }), violins: strings("violin", { level: -5, pan: 0.35, octave: 4 }), seconds: strings("violin", { level: -7, pan: -0.35, octave: 4 }),
        violas: strings("viola", { level: -9, pan: -0.1, octave: 3 }), low: strings("cello", { level: -6, octave: 2 }), basses: strings("contrabass", { players: 3, level: -4, octave: 1 }), keys: harpsichord({ level: -12, octave: 3 }),
      },
      // (The great basses are there when it is loud.)
      plan: plan.map((p) => (p.heat > 0.7 ? { ...p, basses: p.low } : p)),
    };
  },
  passacaglia(rand, key) {
    const church = rand.chance(0.6), plan = passacaglia(rand, key);
    const players = church
      ? { top: organ(rand.pick("principal", "reed"), { octave: 4, pan: 0.2 }), middle: organ("flute", { octave: 4, pan: -0.2 }), inner: organ("principal", { octave: 3, level: -7 }), pedal: organ("pedal", { octave: 2 }) }
      : {
        top: violin({ octave: 4, pan: 0.2, level: -7 }), middle: rand.pick(() => viola({ octave: 4, pan: -0.25 }), () => oboe({ octave: 4, pan: -0.25, level: -6 }))(),
        inner: rand.pick(() => lute({ octave: 3, level: -3 }), () => harpsichord({ octave: 3, level: -7 }), () => strings("viola", { octave: 3, level: -8 }))(), pedal: strings("contrabass", { octave: 2, players: 3, level: -4 }),
      };
    return { title: `${church ? "passacaglia" : "chaconne"} in ${key}`, meter: 3, bpm: rand.int(66, 88), master: HALLS[church ? "church" : "hall"], players, plan };
  },
  invention(rand, key) {
    const { plan, sort } = invention(rand, key), stop = rand.pick("back", "front", "back", "lute");
    return {
      title: `${sort === "plain" ? "invention" : sort} in ${key}`, bpm: rand.int(...(sort === "gigue" ? [88, 112] : [74, 104])), master: HALLS.chamber, plan,
      players: { right: harpsichord({ octave: 4, pan: 0.12, stop }), left: rand.chance(0.75) ? harpsichord({ octave: 3, pan: -0.12, stop }) : lute({ octave: 3, pan: -0.12, level: -3 }) },
    };
  },
  air(rand, key) {
    const name = rand.pick(Object.keys(SINGERS)), [who, compass] = SINGERS[name], { plan, meter } = aria(rand, key, compass);
    const [upper, inner] = rand.chance(0.6) ? [strings("violin", { players: 5, level: -10, octave: 4, pan: 0.3 }), strings("viola", { players: 5, level: -10, octave: 3, pan: -0.3 })] : [organ("flute", { level: -12, octave: 4, pan: 0.2 }), organ("flute", { level: -12, octave: 3, pan: -0.2 })];
    const second = rand.pick(() => viola({ level: -5 }), () => cello({ level: -4 }), () => recorder({ level: -6 }))();
    const low = rand.pick(() => cello({ level: -3, octave: 3 }), () => strings("contrabass", { level: -3, octave: 3, players: 3 }), () => lute({ level: -2, octave: 3 }))();
    return { title: `air for ${name} in ${key}`, meter, bpm: rand.int(...(meter === 3 ? [58, 76] : [50, 66])), master: HALLS.hall, players: { solo: who(), second: { ...second, octave: 4, pan: -0.25 }, upper, inner, low }, plan };
  },
};

export default function baroque(rand) {
  const kind = rand.pick("fugue", "fugue", "concerto", "concerto", "passacaglia", "invention", "air"), key = `${rand.pick(KEYS)} ${rand.chance(0.7) ? "minor" : "major"}`;
  const { plan, ...made } = KINDS[kind](rand, key);
  return song({ kind, key, ...made }, function* () { yield* plan; });
}
