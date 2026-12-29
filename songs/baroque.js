// Baroque. One idea, and all the rest made of it by rule. Five kinds: a fugue
// that is one, a concerto, a passacaglia on eight bars of bass, an invention
// for two hands, and an air. Each song has a route of its own through the rooms
// of its kind: what becomes of its idea, in which order, and who is there.
import { song, best, chords, inBars, notes, phrase, parallels, subject, against, harmonise } from "../music/index.js";
import { around, ends, free, friction, heels, later, loom, numbered, ornate, rows, spelt, suspended, until } from "../music/counterpoint.js";
import { air, routed, transposed } from "../music/old.js";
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
/** Some notes of a line as a cell: steps from the first of them. */
const cell = (line, from, to) => later(until(line, to).filter((n) => n.at >= from - 1e-6), -from).map((n, i, [first]) => ({ at: n.at, long: n.long, step: n.degree - first.degree }));
const steady = (beats, long) => Array.from({ length: beats / long }, (_, i) => ({ at: i * long, long }));
/** Bars of so many beats, each in a rhythm. */
const paced = (meter, bars) => bars.flatMap((bar, b) => bar.map((long, i) => ({ long, at: bar.slice(0, i).reduce((x, y) => x + y, b * meter) })));
/** A phrase of `music/old.js` as a line. */
const lined = (phrase) => phrase.events.map((e) => ({ at: Number(e.at), long: Number(e.dur), degree: e.degree }));
/** Notation whose raised notes are raised in a minor key only. */
const raised = (k, text, meter = 4) => inBars(meter).notes(k.minor ? text : text.replaceAll("#", ""));
/** A degree in the lowest octave a bass has it in. */
const deep = (k, degree, floor = 36) => k.all.find((p) => p >= floor && mod(p - k.midi(degree, 2), 12) === 0);

/**
 * For those who make all of one subject: some bars more of the `plan`. What is
 * `given` to whom, and who is `there` besides; the chords, one to a beat, are found
 * under what is given, from `first` to one of `end`. The top one may be `shaken`.
 */
const staged = (rand, k, parts, plan, threes) => (name, bars, given, there, { heat = 0.6, busy = 0.5, first = 1, end = [1, 5, 6, 4], held, shaken = false, ...how } = {}) => {
  const beats = 4 * bars, heard = Object.values(given).flat().filter((n) => n.degree !== undefined);
  const lines = parts.weave(k, {
    roots: harmonise(heard, { beats, each: 1, first, last: end }),
    given, held, free: there.filter((v) => !given[v] || ends(given[v]) < beats - 1),
    rhythm: (_, others, from) => free(rand, beats, others, { busy, from, threes }),
  });
  const top = Object.keys(parts.last)[0];
  if (shaken) lines[top] = ornate(rand, lines[top], k.all, { much: 0.25 });
  plan.push({ name, bars, heat, ...how, ...parts.said(k, lines, beats) });
};

const FIFTHS = [1, 4, 7, 3, 6, 2, 5, 1], NEAR = [3, 6, 2, 5, 1, 4, 2, 5], CLIMBS = [1, 4, 2, 5, 3, 6, 4, 5];

// ---- Fugue ----
const VOICES = { soprano: { range: [60, 81], octave: 4 }, alto: { range: [55, 74], octave: 4 }, tenor: { range: [48, 67], octave: 3 }, bass: { range: [38, 58], octave: 2 } };
const FUGUES = {
  strict: ["expo fifths major fifths over? climb heels home close", "expo fourth climb over fifths major? pedal heels stop close", "expo fifths over fifths major climb home close", "expo climb heels fifths major slow home close"],
  double: ["expo fifths other both climb home close", "expo other fifths both major? pedal both close", "expo fifths major other climb both stop close"],
  gigue: ["expo fifths major fifths turned climb home close", "expo fifths turned fourth climb heels home close", "expo major fifths turned pedal? home close"],
  toccata: ["flourish expo fifths major climb pedal home flourish close", "flourish expo climb over? fifths heels stop flourish home close"],
  slow: ["expo fifths slow major climb home close", "expo over fifths slow pedal slow close", "expo fourth? fifths major slow heels home close"],
};
const FLOURISHES = [
  "5':1/8 4':1/8 5':7/4 -:1/2 4':1/8 3':1/8 2':1/8 1':1/8 7#:1/2 1':1/2 | -:1 5:1/8 4:1/8 5:3/4 3:1/2 4:1/2 0#:1/2 1:1/2",
  "1':1/4 7:1/4 1':3/2 -:1/2 5:1/4 6:1/4 7:1/4 1':1/4 2':1/4 3':1/4 | 4':1/2 2':1/4 7:1/4 5:1/2 4:1/2 3:1/4 2:1/4 1:1/4 0#:1/4 1:1",
  "5':3/2 4':1/4 5':1/4 6':1/4 5':1/4 4':1/4 3':1/4 2':1/4 1':1/4 7#:1/4 6#:1/4 | 5:1/4 3:1/4 1:1/4 3:1/4 5:1/4 1':1/4 7#:1/4 1':1/4 2':1/2 7#:1/2 1':1",
];

function fugue(rand, key) {
  const k = around(key), sort = rand.pick("strict", "strict", "double", "gigue", "toccata", "slow"), threes = sort === "gigue";
  const names = Object.keys(VOICES), all = !threes && rand.chance(0.75) ? names : rand.pick([["soprano", "alto", "bass"], ["soprano", "tenor", "bass"]]), upper = all.slice(0, -1);
  const theme = subject(rand, { threes, minor: k.minor }), parts = loom(rand, Object.fromEntries(all.map((v) => [v, VOICES[v]]))), plan = [];
  /** The subject in a voice: answered, turned over, twice as slow, on another degree. */
  const said = (voice, { shift = 0, answer = false, over = false, slow = 1 } = {}) => {
    let line = (over ? turned(theme) : theme).map((n) => ({ ...n, at: n.at * slow, long: n.long * slow }));
    // (The answer: a fifth up, but what was the fifth at its head becomes the first.)
    if (answer) line = line.map((n) => ({ ...n, degree: n.degree + (n.at < 1 && n.degree === 5 ? 3 : 4) }));
    return parts.put(voice, k, by(line, shift));
  };
  const scene = staged(rand, k, parts, plan, threes);

  // What always goes with the subject: written once, under the answer, and kept wherever it goes over it as well as under.
  let mate = null;
  const partner = (voice, line, first) => {
    const base = k.all.indexOf(line[0].midi), [low, high] = VOICES[voice].range;
    if (!mate) {
      const roots = harmonise(line, { beats: 8, each: 1, first, last: [1, 5] }), chord = (t) => k.chord(roots[Math.floor(t + 1e-6)]);
      const rhythm = free(rand, 8, [line], { busy: 0.6, from: threes ? 1 : rand.pick(1, 1 / 2), threes });
      const own = suspended(rand, against(rand, [line], rhythm, { scale: k.all, chord, from: parts.last[voice], low, high }), [line], 0.8);
      mate = own.map((n) => ({ at: n.at, long: n.long, step: k.all.indexOf(n.midi) - base }));
    }
    const octaves = [-21, -14, -7, 0, 7, 14, 21].map((o) => mate.map((n) => ({ at: n.at, long: n.long, degree: line[0].degree + n.step, midi: k.all[base + n.step + o] })));
    const fits = octaves.filter((l) => l.every((n) => n.midi >= low - 2 && n.midi <= high + 2)).map((l) => [l, friction(l, [line])]);
    return fits.reduce((a, b) => (b[1] < a[1] ? b : a), [null, 2])[0];
  };
  /** An entry, with its partner in whoever had the subject before. */
  let before = null;
  const entry = (name, voice, how, there, more = {}) => {
    const line = said(voice, how), first = mod((how.shift ?? 0) + (how.answer ? 4 : 0), 7) + 1;
    const mates = before && before !== voice && there.includes(before) && !how.over ? partner(before, line, first) : null;
    scene(name, 2, { [voice]: line, ...(mates && { [before]: mates }) }, there, { first, ...more });
    before = voice;
  };
  /** Between entries: a bit of the subject on chord after chord, and somebody close behind with the same. */
  const episode = (name, roots, heat, { each = rand.pick(2, 4), who = rand.shuffle(upper).slice(0, 2), there = [...who, "bass"], ...more } = {}) => {
    const from = rand.pick(0, 4);
    scene(name, roots.length / 2, parts.spun(k, cell(theme, from, from + each), roots, { each, voices: who }), there, { heat, busy: 0.35, first: roots[0], end: roots.slice(-1), ...more });
  };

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
    // The partner comes out as a subject of its own, by two; and then both at once.
    other() {
      const [a, b] = upper;
      if (!mate) partner(b, said(a), 1);
      const own = (voice, steps) => parts.put(voice, k, mate.map((n) => ({ at: n.at, long: n.long, degree: n.step + theme[0].degree + steps })));
      scene("another idea", 2, { [a]: own(a, 0) }, [a], { heat: 0.42 });
      scene("taken up", 2, { [b]: own(b, 4) }, [a, b], { heat: 0.5, end: [5, 1] });
      episode("and spun", FIFTHS.slice(2, 6), 0.56, { who: [a, b] });
    },
    both() {
      const [a, b] = rand.shuffle(all);
      before = b;
      entry("both at once", a, { shift: rand.pick(0, 3) }, all, { heat: 0.74 });
      entry("changed about", b, {}, all, { heat: 0.8, end: [5, 1] });
    },
    slow(n) {
      const voice = rand.pick(all.slice(-2)), line = said(voice, { slow: 2, over: n > 0 }), roots = harmonise(line, { beats: 16, each: 2, last: [1, 5] });
      const given = parts.spun(k, cell(theme, 4, 6), roots, { each: 2, voices: ["soprano"], given: { [voice]: line } });
      scene(n ? "twice as slow, and upside down" : "twice as slow, below", 4, given, all, { heat: 0.82, busy: 0.35 });
    },
    heels() {
      const [a, b] = rand.pick([["soprano", upper.at(-1)], [upper.at(-1), "soprano"], ["soprano", "bass"]]), { late, steps } = heels(k, theme, 8);
      scene("on its own heels", 3, { [a]: said(a), [b]: until(later(said(b, { shift: steps }), late), 12) }, all, { heat: 0.8, busy: 0.3, end: [5, 1] });
    },
    pedal() {
      const bass = [{ at: 0, long: 16, midi: deep(k, 5) }], roots = [5, 1, 4, 5, 2, 5, 1, 5];
      scene("over a held fifth", 4, parts.spun(k, cell(theme, 4, 6), roots, { each: 2, voices: upper.slice(0, 2), given: { bass } }), all, { heat: 0.86, busy: 0.35, first: 5, end: [5], held: 0.8 });
    },
    stop() { plan.at(-1).gap = 1; },
    home() {
      entry("home, below", "bass", {}, all, { heat: 0.94, busy: 0.6, end: [5, 1] });
      entry("home, above", "soprano", {}, all, { heat: 1, busy: 0.65, end: [5, 1], shaken: true });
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
  for (const [room, n] of routed(rand, rand.pick(FUGUES[sort]))) rooms[room](n);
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
/** What a soloist does with a chord for a bar, counted from its root; no two alike. A quarter of a beat where nothing is said. */
const FEATS = {
  crosses: "1 8 5 8 3 8 5 8 1 8 5 8 3 8 5 8", sweeps: "1 3 5 8 10 8 5 3 1 3 5 8 10 12 10 8", runs: "1 2 3 4 5 6 7 8 9 8 7 6 5 4 3 2", turns: "5 6 5 4 3 4 3 2 1 2 1 0 3 4 3 2",
  threes: "1:1/3 3:1/3 5:1/3 8:1/3 5:1/3 3:1/3 5:1/3 8:1/3 10:1/3 8:1/3 5:1/3 3:1/3", leaps: "1:1/2 8:1/2 3:1/2 10:1/2 5 6 5 4 3:1/2 5:1/2", late: "-:1/2 8:1 5:1 3:1/2 4 3 2 3",
  knocks: "1 1 1 1 3 3 3 3 5 5 5 5 8 8 5 3", snaps: "6 5:3/4 4 3:3/4 6 5:3/4 9 8:3/4",
};
/** How he hands back, over the chord of the fifth. */
const TURNS = { run: "16 15 14 13 12 11 10 9 8 9 10 11 12 11 10 9", climb: "2 3 4 5 6 7 8 9 7 8 9 10 11 12 13 14", shake: `5:1/2 7:1/2 9:1/2 11:1/2 ${"10:1/8 9:1/8 ".repeat(6)}8 9` };
const ROUNDS = rows("1 4 7 3 6 2 5 | 6 2 5 1 4 2 5 | 1 6 4 2 7 3 5");
const CONCERTOS = ["all first major there fifth back held? home close", "bare all there fourth? two home close", "start first fifth largo short back home close", "all two major largo held home close", "start first major there fourth cadenza home close", "bare start back major? largo fifth held home close", "all first fifth two cadenza short close"];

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
  let left = [];
  const feats = () => { if (left.length < 2) left = rand.shuffle(Object.keys(FEATS)); return left.splice(0, 2); };
  /** So many bars of the soloist: what he heard the band say, two feats in turn over the circle, and how he hands back; or a `tune`. A root a bar. */
  const solo = (name, k, bars, heat, { how = feats(), says = "shines", quotes = rand.chance(0.6), under = "holds", turn = rand.pick(Object.keys(TURNS)), roots, tune, ...more } = {}) => {
    const round = rand.pick(ROUNDS), rest = bars - (quotes ? 3 : 1), way = roots ?? [...(quotes ? [1, 1] : []), ...[...round, ...round].slice(-rest), 5];
    const line = tune ?? way.flatMap((root, b) => {
      const text = b === bars - 1 ? TURNS[turn] : FEATS[how[Math.floor(b / 2) % 2]];
      const bar = parts.put("solo", k, quotes && !b ? head : by(spelt(text, 1 / 4), b === bars - 1 ? 0 : root - 1));
      parts.last.solo = bar.at(-1).midi;
      return later(bar, 4 * b);
    });
    const twice = way.flatMap((r) => [r, r]), ground = numbered(way), { gait, tone, ...others } = UNDER[under](k, ground);
    const lines = parts.weave(k, { roots: twice, each: 2, given: { solo: line, ...(gait && { low: feet(k, twice, gait) }) } }), { solo: sung, low } = parts.said(k, lines, 4 * bars);
    plan.push({
      name, bars, heat, key: k.key, solo: sung.means(says), ...(low && { low: low.with({ tone }) }),
      ...others, keys: hand(k, ground, under === "bare" ? ONCE : "x-------x---x---"), ...more,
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
      last.solo = last.violins.octave(compass[1] < 76 ? -1 : 0);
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
      solo("over a held fifth", home, 6, 0.76, { roots: [1, 5, 4, 5, 2, 5], how: ["crosses", rand.pick("sweeps", "knocks")], quotes: false, turn: "climb", under: "shakes", low });
    },
    // The others stop; he takes his time.
    cadenza: () => solo("he takes his time", home, 4, 0.4, { roots: [5, 1, 4, 5], how: rand.pick(["runs", "leaps"], ["sweeps", "crosses"]), quotes: false, turn: "shake", under: "bare", pace: [0.85, 0.7], keys: hand(home, chords`v`, ONCE).lasting(16) }),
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
  for (const [room, n] of routed(rand, rand.pick(CONCERTOS))) rooms[room](n);
  return plan;
}

// ---- Passacaglia ----
const GROUNDS = { walks: "1 5 6 3 4 1 5 1", stairs: "1 7 6 5 4 3 5 1", wide: "1 3 4 2 5 6 5 1", fifths: "1 4 7 3 6 2 5 1", sinks: "8 7# 7 6# 6 5 5 1", folly: "1 5 1 7 3 7 5 1", down: "8 7 6 5 6 4 5 1", leaps: "1 -1 0 -2 4 2 5 1" };
/** How the bass goes in a bar of three: 1 is its note, 8 the octave. */
const GAITS = { stands: "1:2 1", steps: "1 8 1", sways: "1 8:2" };
/** What a variation is made of: a bar of three, counted from its first note. */
const FIGURES = {
  flowing: "1:1/2 2:1/2 3:1/2 2:1/2 1:1/2 0:1/2", "in arches": "1:1/2 3:1/2 5:1/2 6:1/2 5:1/2 3:1/2", limping: "3:3/4 2:1/4 1:3/4 2:1/4 3", knocking: "1:1/2 1:1/4 1:1/4 3:1/2 1:1/2 5",
  leaping: "1 6:3/2 5:1/2", sighing: "-:1/2 5:1/2 4 3", snapped: "2:1/4 1:3/4 3:1/4 2:3/4 4:1/4 3:3/4", calling: "1:1/2 3:1/2 5 -", "off the beat": "-:1/2 1 3 2:1/2",
};
const QUICK = {
  running: "1:1/4 2:1/4 3:1/4 4:1/4 5:1/4 4:1/4 3:1/4 2:1/4 1:1/4 0:1/4 1:1/4 2:1/4", "in threes": "1:1/3 3:1/3 5:1/3 4:1/3 3:1/3 2:1/3 3:1/3 1:1/3 0:1/3",
  "over and across": "1:1/4 5:1/4 3:1/4 5:1/4 1:1/4 5:1/4 3:1/4 5:1/4 2:1/4 5:1/4 3:1/4 5:1/4",
};
/** Or it holds, or walks: rhythms of a bar for who is free. */
const HOLDS = { long: rows("2 1 | 3 | 1 2"), walk: rows("1 1 1 | 3/2 1/2 1"), still: rows("3") };
const PASSACAGLIAS = ["bass tune one under? quick hush both light deep again all close", "tune one both hush quick deep light one? all again close", "bass slow one under both? high quick light all again close", "tune under one quick light hush deep both all close", "slow tune one deep hush both light quick again all close", "bass one under both quick deep? hush tune light all again close", "bass tune high under quick both hush all light? again close"];

function passacaglia(rand, key) {
  const home = around(key), light = over(home, 0, other(home)), usual = rand.pick(Object.keys(GAITS)), plan = [];
  const ground = spelt(GROUNDS[rand.pick(Object.keys(GROUNDS).filter((g) => home.minor || g !== "sinks"))]);
  const parts = loom(rand, { top: { range: [65, 86], octave: 4 }, middle: { range: [57, 77], octave: 4 }, inner: { range: [48, 67], octave: 3 }, pedal: { range: [36, 50], octave: 2 } }, 3);
  const bass = (k, gait) => ground.flatMap(({ degree, sharp = 0 }, bar) => {
    const own = k.midi(degree, 2) + (k.minor ? sharp : 0), midi = [own, own - 12, own + 12].find((p) => p >= 36 && p <= 50);
    return later(spelt(GAITS[bar < 7 ? gait : "stands"]), 3 * bar).map((n) => ({ at: n.at, long: n.long, midi: n.degree === 8 && midi < 46 ? midi + 12 : midi }));
  });
  const roots = (used) => harmonise(ground.map((n) => ({ at: 3 * n.at, long: 3, degree: n.degree })), { beats: 24, each: 3, last: [1], used });
  /** Eight bars: what each voice is made of, over a gait of the bass or without it (`null`); what is `given` is already written. */
  const turn = (name, heat, made, { k = home, gait = usual, given = {}, liked = {}, ...more } = {}) => {
    const own = Object.entries(made), figures = own.filter(([, what]) => !HOLDS[what]), way = roots(liked);
    let lines = { ...given, ...(gait && { pedal: bass(k, gait) }) };
    for (const [voice, what] of figures) lines = parts.spun(k, cell(spelt({ ...FIGURES, ...QUICK }[what]), 0, 3), way, { each: 3, span: 3, voices: [voice], given: lines });
    lines = parts.weave(k, {
      roots: way, each: 3, given: lines, free: own.filter(([, what]) => HOLDS[what]).map(([voice]) => voice), held: 0.8, width: 10,
      rhythm: (voice) => paced(3, [...Array.from({ length: 7 }, () => rand.pick(HOLDS[made[voice]])), [2, 1]]),
    });
    plan.push({ name, bars: 8, heat, key: k.key, ...parts.said(k, lines, 24), ...more });
  };
  /** The tune it is known by: the best of some. One highest place, late, and home at its end. */
  const theme = () => {
    const pedal = bass(home, "stands"), way = roots(), one = rand.pick([1, 2], [3 / 2, 1 / 2, 1], [1, 1, 1], [2, 1], [1, 3 / 2, 1 / 2]), two = rand.pick([2, 1], [1, 2], [3 / 2, 1 / 2, 1]);
    const rhythm = paced(3, [one, two, one, [3], one, two, [1, 1, 1], [2, 1]]), chord = (t) => home.chord(way[Math.floor(t / 3 + 1e-6)]);
    return best(5, () => against(rand, [pedal], rhythm, { scale: home.all, chord, from: home.midi(5, 4), low: 65, high: 84, width: 6, lower: [pedal] }), (line) => {
      const midi = line.map((n) => n.midi), top = Math.max(...midi), again = midi.filter((p, i) => p === midi[i + 1]).length;
      return (mod(midi.at(-1) - home.tonic, 12) ? 0 : 3) + (midi.indexOf(top) > midi.length / 2 ? 2 : 0) - 2 * midi.filter((p) => p === top).length - again - Math.abs(top - Math.min(...midi) - 12) / 2;
    });
  };
  let tune = null;
  const figures = rand.shuffle(Object.keys(FIGURES)), quick = rand.shuffle(Object.keys(QUICK)), next = (all) => { all.push(all.shift()); return all.at(-1); };
  const rooms = {
    bass: () => turn("the bass", 0.38, {}, { gait: "stands" }),
    tune: () => turn("a tune over it", 0.5, { inner: "long" }, { given: { top: (tune ??= theme()) }, gait: "stands" }),
    slow: () => turn("many held notes", 0.46, { top: "long", middle: "long", inner: "long" }, { liked: { 1: 0.6 } }),
    one() { const top = next(figures); turn(top, 0.64, { top, middle: "long", inner: "long" }); },
    under() { const middle = next(figures); turn(`${middle}, below`, 0.68, { top: "long", middle, inner: "long" }); },
    both() { const [top, middle] = [next(figures), next(figures)]; turn(`${top} and ${middle}`, 0.78, { top, middle, inner: "walk" }); },
    quick() { const top = next(quick); turn(top, 0.84, { top, middle: "walk", inner: "long" }); },
    deep() { const inner = next(quick); turn(`${inner}, below`, 0.88, { top: "walk", middle: "long", inner }, { liked: { 1: 0.4 } }); },
    // (An organ is as loud as it has voices: what is soft on it is one of them alone.)
    hush: () => turn("one, alone", 0.4, { top: next(figures) }, { gait: null }),
    high: () => turn("the bass, on top", 0.56, { middle: "walk", inner: "walk" }, { gait: null, given: { top: bass(home, "stands").map((n) => ({ ...n, midi: n.midi + 36 })) } }),
    light() {
      turn(`in the ${other(home)}`, 0.5, { top: "long", middle: "long", inner: "still" }, { k: light, gait: "stands" });
      turn("and it moves", 0.64, { top: next(figures), middle: "walk", inner: "long" }, { k: light });
    },
    again: () => turn("the tune, as it is remembered", 0.8, { middle: "flowing", inner: "walk" }, { given: { top: ornate(rand, (tune ??= theme()), home.all, { much: 0.5 }) }, gait: "stands", liked: { 1: 0.5, 5: 0.2 } }),
    all: () => turn("all of it", 1, { top: next(quick), middle: next(figures), inner: "walk" }, { gait: "steps", pace: [1, 0.96] }),
    close() {
      const [top, middle] = rand.pick([["11:3/2 9:3/2", "8:3"], ["8:2 9:1", "6:3"]]), lines = { top: `${top} | ${"9:1/8 8:1/8 ".repeat(4)}7#:2 | 8:3`, middle: `${middle} | 8:1 5:2 | 5:3`, inner: "6:3 | 2:3 | 3#:3", pedal: "4:3 | 5:3 | 1:3" };
      plan.push({ name: "close", bars: 3, heat: 1, pace: [0.8, 0.45], ...Object.fromEntries(Object.entries(lines).map(([voice, text]) => [voice, raised(home, text, 3)])) });
    },
  };
  for (const [room] of routed(rand, rand.pick(PASSACAGLIAS))) rooms[room]();
  return plan;
}

// ---- Invention ----
const INVENTIONS = {
  plain: ["said fifth down little major over up home close", "alone down fifth over little up canon home close", "said little major down back fifth stop home close", "alone fifth major little up over? down home close"],
  canon: ["canon down major far little up canon home close", "alone canon fifth down far over little home close", "canon far little back major over up canon home close"],
  gigue: ["alone fifth down little over up home close", "said down fifth over back little home close", "alone canon down over little up stop home close"],
};

function invention(rand, key) {
  const k = around(key), sort = rand.pick("plain", "canon", "gigue", "plain"), threes = sort === "gigue", theme = subject(rand, { threes, minor: k.minor }), plan = [];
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
    const from = rand.pick(0, 4), voices = rand.shuffle(both).slice(0, each === 4 ? 2 : rand.pick(1, 2));
    scene(name, roots.length / 2, parts.spun(k, cell(upside ? turned(theme) : theme, from, from + each), roots, { each, voices }), both, { heat, busy: 0.6, first: roots[0], end: roots.slice(-1) });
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
    home() { said("home", follow, 0.9); said("home, and shaken", lead, 0.96, { shaken: true, pace: [1, 0.94] }); },
    close() {
      const run = rand.pick("11:1/2 10:1/2 9:1/2 8:1/2", "6:1/4 8:1/4 11:1/2 10:1/2 8:1/2", "8:1/4 9:1/4 10:1/4 11:1/4 12:1/2 8:1/2");
      plan.push({ name: "close", bars: 2, heat: 0.92, pace: [0.86, 0.5], right: raised(k, `${run} ${"9:1/8 8:1/8 ".repeat(3)}7#:1/4 8:1 | 8:4`), left: notes`4,:1 2,:1 5,:3/2 5,,:1/2 | 1,:4` });
    },
  };
  for (const [room, n] of routed(rand, rand.pick(INVENTIONS[sort]))) rooms[room](n);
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
  const sung = (r, from) => lined(air(r, { meter, rhythm: r.pick(LONGS[meter]), from, top: 9, leap: 0.7 })), first = sung(rand, [5, 3, 8]), second = sung(rand.fork("other"), [3, 5, 8]);
  const BUSY = { second: 0.5, upper: 0.4, inner: 0.15 };
  /** Eight bars (or what is left of them after `from`): whose the tune is, who goes with it, and how many `graces` it has. */
  const part = (name, k, tune, heat, { who = "solo", others = ["upper", "inner"], bass = gait, from = 0, graces, liked = {}, ...more } = {}) => {
    const roots = harmonise(tune, { beats, each, last: [1], used: { ...(k.minor ? { 2: 0.4 } : { 7: 1 }), 3: 0.2, ...liked } });
    const { [who]: plain, low } = parts.weave(k, { roots, each, given: { [who]: parts.put(who, k, tune) }, free: ["low"], rhythm: () => steady(beats, bass === "leans" && meter === 4 ? 2 : 1), width: 12 });
    const line = suspended(rand, plain, [low], 0.7);
    const lines = parts.weave(k, {
      roots, each, given: { [who]: line, low: bass === "octaves" ? leaping(low, line) : low }, free: others, held: 0.7, width: 12,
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
    again: () => part("again, with his own notes", home, first, 0.68, { graces: 0.5, liked: { 1: 0.5 } }),
    other: () => part(home.minor ? "where it is brighter" : "where it is darker", near, second, 0.64),
    spare: () => part("and without them", near, second, 0.4, { others: [], graces: 0.4 }),
    low: () => part("from below", home, first, 0.5, { who: "second", liked: { 6: -0.4, 1: 0.5 } }),
    two: () => part("two of them", home, first, 0.82, { others: all }),
    full: () => part("all of them", home, first, 0.95, { others: all, graces: 0.35, bass: gait === "leans" ? "walks" : gait }),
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
