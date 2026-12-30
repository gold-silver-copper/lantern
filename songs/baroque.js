// Baroque. A movement is a journey through keys: which, in what order, and the one that nobody
// touches till it is reached, is thought of first (`voyage` in music/baroque.js); and its closes are
// its commas. None of them keeps its word till the last. The one idea it is made of goes along
// and is changed by it. Five kinds, and each keeps something else back:
//   a fugue      its subject, slow and great in the bass; or, double, that its two subjects are a pair; a gigue,
//                that it goes with its mirror; a toccata, feet alone; a slow one, the chain that never breaks
//   a concerto   that the band may end its own sentence. The bass slips away under it each time
//   a passacaglia  a ground that comes to rest, and its first bar, that has become all the rest
//   an invention   two hands that are at one. They follow each other, nearer each time
//   an air       the bass, which is away at first; and the last note of the tune at home
// It has terraces, one voice, a few, all of them; before its greatest place the lowest go away, for as long
// as it is in a key or two; and there is an octave under them that nobody has heard till then.
import { song, best, chords, inBars, join, notes, rest, stack, phrase, parallels, subject, against, harmonise } from "../music/index.js";
import { CLOSES, DIMINUTIONS, ENDING, SOONER, TRANSFORMATIONS, aged, bridged, chained, lineage, voyage } from "../music/baroque.js";
import { around, ends, free, friction, later, lined, loom, meeting, numbered, ornate, rows, spelt, suspended, until } from "../music/counterpoint.js";
import { air, routed, transposed } from "../music/old.js";
import { saysLast } from "../music/words.js";
import { mod } from "../music/time.js";
import { bassoon, cello, contrabass, flute, harpsichord, horn, lute, oboe, organ, recorder, singer, strings, trombone, trumpet, viola, violin } from "../players/index.js";

const KEYS = ["c", "d", "eb", "e", "f", "g", "a", "bb", "b"];
const other = (k) => (k.minor ? "major" : "minor");
/** A key so many semitones over another, in a mode. */
const over = (k, up, mode) => around(transposed(k.key, up, mode));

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
/** How high a note of a phrase is, for a player in an octave. */
const height = (e, k, octave) => k.midi(e.degree, octave + (e.oct ?? 0)) + (e.semis ?? 0);
/** A line, and the same an octave off, up or down, softer; where that is no note the player has (`from` to `to`) there is none. */
const doubled = (line, k, octave, up, [from, to]) => stack(line, line.map((e) => {
  const midi = height(e, k, octave + up);
  return midi < from || midi > to ? null : { ...e, oct: (e.oct ?? 0) + up, vel: 0.85 * e.vel };
}));
/** The lowest and the highest that great pipes, great strings and a harpsichord's longest and shortest wires are asked for. */
const REACH = [24, 89];
/** A degree in the lowest octave a bass has it in. */
const deep = (k, degree, floor = 36) => k.all.find((p) => p >= floor && mod(p - k.midi(degree, 2), 12) === 0);

/** What is known by its raised notes in a minor key has none of them in a major one. */
const within = (k, line) => (k.minor ? line : line.map(({ sharp, ...n }) => n));

/**
 * The hands of those who make all of one subject: they write bars into the `plan`, each scene
 * in a key of its own and all of it in bars of four.
 */
function hands(rand, parts, plan, threes) {
  const names = Object.keys(parts.last), floor = names.at(-1);
  const push = (name, k, lines, beats, { heat = 0.6, ...how } = {}) => plan.push({ name, bars: beats / 4, heat, key: k.key, ...how, ...parts.said(k, lines, beats) });
  const joined = (a, b, beats) => Object.fromEntries(names.filter((v) => a[v] || b[v]).map((v) => [v, [...(a[v] ?? []), ...later(b[v] ?? [], beats)]]));
  /** Chords that are written, `{ k, root, bass, beats }`, each in its key: the lowest of those who are there has the bass as it says, and the others go over it as they can. */
  const progress = (steps, who, { busy = 0.25, held = 0.9 } = {}) => {
    let [lines, at] = [{}, 0];
    const lowest = names.findLast((v) => who.includes(v));
    for (const { k, root, bass, beats } of steps) {
      const [low] = parts.put(lowest, k, [{ at: 0, long: beats, degree: bass }]);
      lines = joined(lines, parts.weave(k, { roots: [root], each: beats, given: { [lowest]: [low] }, free: who.filter((v) => v !== lowest), held, rhythm: (_, others) => free(rand, beats, others, { busy, threes }) }), at);
      at += beats;
    }
    return { lines, beats: at };
  };
  /**
   * Some bars more. What is `given` to whom, and who is `there` besides; the chords, one to a beat, are found
   * under what is given, from `first` to one of `end`, if they are not `roots`. It `closes` as one of `CLOSES`, into the key `to`. The top one may be `shaken`.
   */
  const scene = (name, k, bars, given, there, { busy = 0.5, first = 1, end = [1, 5, 6, 4], held, loose, shaken = false, closes, to = k, roots, ...how } = {}) => {
    const beats = 4 * bars, heard = Object.values(given).flat().filter((n) => n.degree !== undefined);
    const lines = parts.weave(k, {
      roots: roots ?? harmonise(heard, { beats, each: 1, first, last: end }),
      given, held, loose, free: there.filter((v) => !given[v] || ends(given[v]) < beats - 1),
      rhythm: (_, others, from) => free(rand, beats, others, { busy, from, threes }),
    });
    if (shaken) lines[names[0]] = ornate(rand, lines[names[0]], k.all, { much: 0.25 });
    const close = closes ? progress(CLOSES[closes](k, to), there.length ? there : names) : { lines: {}, beats: 0 };
    push(name, k, joined(lines, close.lines, beats), beats + close.beats, how);
  };
  /**
   * From one key to another: a `bit` of the subject on chord after chord, somebody close behind with
   * the same, and after two turns and a half it leaves by the door of the other key. With `chain`, two hold what makes the other bitter.
   */
  const bridge = (name, k, to, line, who, { there = [...who, floor], chain = false, busy = 0.35, ...how } = {}) => {
    const roots = bridged(rand, k, to, chain), given = chain ? Object.fromEntries(chained(roots, 2).map((l, i) => [who[i], parts.put(who[i], k, l)])) : parts.spun(k, bit(rand, line, 4), roots, { each: 4, voices: who });
    const lines = parts.weave(k, { roots, each: 2, given, held: 0.7, free: there.filter((v) => !given[v] || ends(given[v]) < 9), rhythm: (_, others, from) => free(rand, 10, others, { busy, from, threes }) });
    push(name, k, joined(lines, progress([{ k: to, root: 5, bass: rand.pick(5, 7), beats: 2 }], there, { busy }).lines, 10), 12, how);
  };
  return { progress, scene, bridge, push, joined };
}

/** What goes with a line, written once under it so that it goes over it as well; and then it is only asked for, in a key, for a voice. */
function partners(rand, parts, seats, threes) {
  const known = new Map();
  const written = (k, voice, line, idea) => {
    const [low, high] = seats[voice].range, base = k.all.findLastIndex((p) => p <= line[0].midi);
    const roots = harmonise(line, { beats: 8, each: 1, last: [1, 5] }), chord = (t) => k.chord(roots[Math.floor(t + 1e-6)]), from = parts.last[voice];
    // (Of some the one that rubs least where it is over the line, and where it is under it.)
    const own = best(4, () => suspended(rand, against(rand, [line], free(rand, 8, [line], { busy: 0.6, from: threes ? 1 : rand.pick(1, 1 / 2), threes }), { scale: k.all, chord, from, low, high }), [line], 0.8), (l) => -friction(l, [line]) - friction(line, [l]));
    known.set(idea, own.map((n) => ({ at: n.at, long: n.long, step: k.all.indexOf(n.midi) - base })));
  };
  /** The partner of an `idea`, that stands in a voice as `line`, for another voice; none, if it would rub more than `most`. */
  return (k, voice, line, idea, most = 2) => {
    const [low, high] = seats[voice].range, base = k.all.findLastIndex((p) => p <= line[0].midi);
    if (!known.has(idea)) written(k, voice, line, idea);
    const own = known.get(idea), over = best(7, (i) => 7 * (i - 3), (o) => -own.reduce((sum, n) => { const midi = k.all[base + n.step + o]; return sum + (midi === undefined ? 99 : Math.max(0, low - midi, midi - high)); }, 0));
    const there = own.map((n) => ({ at: n.at, long: n.long, degree: line[0].degree + n.step, midi: k.all[base + n.step + over] }));
    return there.every((n) => n.midi !== undefined) && friction(there, [line]) <= most ? there : null;
  };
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

// ---- Fugue ----
const VOICES = { soprano: { range: [60, 81], octave: 4 }, alto: { range: [55, 74], octave: 4 }, tenor: { range: [48, 67], octave: 3 }, bass: { range: [38, 58], octave: 2 } };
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
  const home = around(key), sort = rand.pick("strict", "strict", "double", "gigue", "toccata", "slow"), threes = sort === "gigue", r = rand.fork("arc");
  const names = Object.keys(VOICES), all = !threes && rand.chance(0.75) ? names : rand.pick([["soprano", "alto", "bass"], ["soprano", "tenor", "bass"]]), upper = all.slice(0, -1);
  const seats = Object.fromEntries(all.map((v) => [v, VOICES[v]])), parts = loom(r, seats), plan = [], first = subject(rand, { threes, minor: home.minor }), life = lineage(rand, first, { threes, good: follows(home, first) });
  const { progress, scene, bridge, push, joined } = hands(r, parts, plan, threes), partner = partners(r, parts, seats, threes);
  const { near, far } = voyage(r, home, sort === "slow" ? 2 : threes ? 3 : r.pick(2, 2, 3)), fifth = around(transposed(home.key, 7)), alone = sort === "double";
  /** How far the subject has come at each of the keys. */
  const now = (i) => aged(life, (i + 1) / (near.length + 1)), [high] = upper;
  /** An entry, with its partner in whoever had the subject before (a double fugue has none: it is not said till the end that there is one). */
  let before = null;
  const entry = (name, k, voice, idea, there, { over = false, answer = false, plain = alone, ...more } = {}) => {
    // (The answer: in the key of the fifth, but what was the fifth at its head is home.)
    const own = over ? turned(idea) : answer ? idea.map((n) => (n.at < 1 && n.degree === 5 ? { ...n, degree: 4 } : n)) : idea, line = parts.put(voice, k, within(k, own));
    const mate = !plain && !over && before && before !== voice && there.includes(before) ? partner(k, before, line, idea) : null;
    scene(name, k, 2, { [voice]: line, ...(mate && { [before]: mate }) }, there, { first: line[0].at < 1 && line[0].degree === 4 ? 4 : 1, ...more });
    before = voice;
  };
  /** Somebody who has not just had it. */
  const next = (from = all) => r.pick(from.filter((v) => v !== before));
  /** One after the other, the second on the fifth; and it `closes` into the key `to`. */
  const expo = (closes, to, { over = false, heat = 0.38, idea = first, who = all } = {}) => {
    const order = best(12, () => r.shuffle(who), (o) => o.slice(1).filter((v, i) => Math.abs(names.indexOf(v) - names.indexOf(o[i])) === 1).length + r());
    order.forEach((v, i) => entry(`${over ? "upside down, " : ""}${v} ${i ? (i % 2 ? "answers" : "again") : "alone"}`, i % 2 ? fifth : home, v, idea, order.slice(0, i + 1), { over, answer: !over && i % 2 === 1, heat: heat + 0.07 * i, busy: 0.4, ...(i === who.length - 1 && { closes, to }) }));
  };
  /** What is between two keys. */
  const between = (k, to, idea, heat, more = {}) => bridge(`on the way to ${to.key}`, k, to, idea, r.shuffle(upper).slice(0, 2), { heat, ...more });
  /** The furthest place: few voices, high up, and nobody under them; and then the question. */
  const away = (idea, more = {}) => { const a = next(upper); entry(`far off, in ${far.key}`, far, a, idea, [a, upper.find((v) => v !== a)], { heat: 0.4, busy: 0.3, plain: true, closes: "asks", to: home, ...more }); };
  /** The last of all: home below, its third or itself on top, and somebody has the third: great, whatever came before. */
  const close = (how, more = {}) => {
    const { lines, beats } = progress(ENDING[how](home), all, { busy: 0.3 });
    const [one, third, five] = home.chord(1).map((p, i) => (i === 1 && home.minor ? (p + 1) % 12 : p)), taken = new Set(), bass = deep(home, 1);
    lines.bass.push({ at: beats, long: 4, midi: bass });
    for (const v of upper) {
      const own = lines[v], from = own.at(-1).midi, open = v === "soprano" ? [one, third] : taken.has(third) ? [one, five] : [third];
      const ways = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6].map((step) => ({ at: beats, long: 4, midi: from + step })).filter((n) => open.includes(mod(n.midi, 12)));
      const end = ways.find((n) => !["bass", ...upper.slice(0, upper.indexOf(v))].some((w) => parallels([...own.slice(-1), n], lines[w]).length)) ?? ways[0];
      own.push(end);
      taken.add(mod(end.midi, 12));
    }
    lines.soprano = ornate(r, lines.soprano, home.all, { much: 0 });
    push("close", home, lines, beats + 4, { heat: 0.92, pace: [0.94, 0.5], ...more });
  };
  /** Through `keys`: an entry in each, and on. `last` is how the last of them closes. After the first the bass goes away, if it is to `wait`. */
  const journey = (last, to, { chain = false, wait = false, keys = near } = {}) => keys.forEach((k, i) => {
    const ends = i === keys.length - 1, rests = i ? null : r.pick(upper), who = i && wait ? upper : all.filter((v) => v !== rests);
    entry(`in ${k.key}`, k, next(i && wait ? upper : all), now(i), who, { heat: 0.54 + 0.05 * i, ...(ends && { closes: last, to }) });
    if (!ends) between(k, keys[i + 1], now(i), 0.56 + 0.05 * i, { chain });
  });

  const ARCS = {
    // In its first key the bass has it, and is gone. Those above go on without a floor, to the far one, and there it is what it was;
    // then they ask for home, each sooner than the last. And it is under them, twice as slow, an octave lower than anything was.
    strict() {
      expo("evaded", near[0]);
      journey("deceptive", far, { wait: true });
      away(first);
      const order = r.shuffle(upper), head = until(within(home, first), 4), given = {};
      SOONER.forEach((at, i) => {
        const v = order[i % order.length], there = Object.entries(given).filter(([name]) => name !== v).map(([, l]) => l);
        given[v] = [...until(given[v] ?? [], at), ...(there.length ? meeting(there, [head], { beats: 16, lates: [at], steps: [0, 4, 2, -3, 7, 3], put: (l) => parts.put(v, home, l) }).line : parts.put(v, home, head))];
      });
      scene("nobody waits for anybody", home, 4, given, upper, { heat: 0.66, busy: 0.4, first: 1, end: [5], loose: upper });
      const late = r.shuffle([[0], [0, 1], [1, 2]]);
      scene("twice as slow, below, and all it has been over it", home, 4, kin(home, parts, life, "bass", [...upper.map((v, i) => [v, 1 - i / upper.length, late[i]]), ...upper.map((v, i) => [v, (i + 1) / upper.length])]), all, { heat: 1, busy: 0.85, end: [5, 1], loose: upper });
      close("plain");
    },
    // Two subjects, each by itself, and each has its keys. They were one all along: at once, and then what was above is below.
    double() {
      expo("evaded", near[0]);
      const [a, b] = upper, there = parts.put(b, home, within(home, first));
      partner(home, a, there, first, Infinity);
      const other = (k, voice) => { const line = parts.put(voice, k, within(k, first)); return parts.put(voice, k, partner(k, voice, line, first, Infinity).map(({ midi, ...n }) => n)); };
      between(near[0], near.at(-1), first, 0.52);
      scene(`another idea, in ${near.at(-1).key}`, near.at(-1), 2, { [a]: other(near.at(-1), a) }, [a], { heat: 0.4 });
      scene("taken up", near.at(-1), 2, { [b]: other(near.at(-1), b) }, [a, b], { heat: 0.5, closes: "deceptive", to: near[0] });
      entry(`the first, in ${near[0].key}`, near[0], "bass", now(0), all, { heat: 0.62 });
      between(near[0], far, now(0), 0.56, { there: upper });
      scene(`the other, in ${far.key}`, far, 2, { [a]: other(far, a) }, upper, { heat: 0.46, busy: 0.3, closes: "asks", to: home });
      const both = (name, above, below, heat, more) => { const low = parts.put(below, home, within(home, first)); scene(name, home, 2, { [below]: low, [above]: partner(home, above, low, first, Infinity) }, all, { heat, ...more }); };
      both("both at once", high, "bass", 0.94, { closes: "evaded", to: home });
      both("what was above is below", "bass", high, 1, { busy: 0.7 });
      close("plain");
    },
    // As in a dance there are two halves, and the second is the first in a mirror. At last one sees both.
    gigue() {
      const [one, two, three] = near;
      expo("evaded", one);
      journey("full", two, { keys: [one, two] });
      plan.at(-1).gap = 1;
      expo("evaded", three, { over: true, heat: 0.4, who: upper });
      entry(`upside down, in ${three.key}`, three, next(upper), now(1), upper, { over: true, heat: 0.54 });
      between(three, far, turned(first), 0.56, { there: upper });
      entry(`far off, in ${far.key}`, far, next(upper), first, upper, { over: true, heat: 0.5, closes: "asks", to: home });
      const mirrored = (name, one, other, heat, more) => { const line = parts.put(one, home, within(home, first)); scene(name, home, 2, { [one]: line, [other]: meeting([line], [turned(first)], { beats: 8, lates: [0, 1], put: (l) => parts.put(other, home, l) }).line }, all, { heat, busy: 0.6, loose: [other], ...more }); };
      mirrored("it, and its mirror", "bass", high, 0.94);
      mirrored("its mirror, and it", high, "bass", 1, { end: [5, 1] });
      close("plain");
    },
    // Somebody who plays what comes to his mind, and is bound by a fugue; till he has had enough of it. Then his feet have it, alone.
    toccata() {
      const flourish = (name, k, heat) => plan.push({ name, bars: 2, heat, key: k.key, soprano: raised(k, r.pick(FLOURISHES)), pace: [0.8, 0.95] });
      flourish("a flourish", home, 0.6);
      // (The seventh's chord, a note after another, and home.)
      const tall = { soprano: "-:3/2 4':5/2 | 3':3 -:1", alto: "-:1 2:3 | 3#:3 -:1", tenor: "-:1/2 7#:7/2 | 8:3 -:1", bass: "-2:2 -:2 | 1:3 -:1" };
      plan.push({ name: "and a chord", bars: 2, heat: 0.86, key: home.key, pace: [0.9, 0.7], ...Object.fromEntries(all.map((v) => [v, raised(home, tall[v])])) });
      Object.assign(parts.last, { bass: home.midi(1, 2), soprano: home.midi(3, 5) });
      expo("evaded", near[0]);
      journey("deceptive", home);
      entry("and it stops", home, high, now(1), all, { heat: 0.84, busy: 0.7, closes: "deceptive", to: home, gap: 3 });
      flourish(`what comes to his mind, in ${far.key}`, far, 0.4);
      entry("his feet, alone", home, "bass", first, ["bass"], { heat: 0.5, plain: true });
      entry("all of it, below", home, "bass", first, all, { heat: 0.95, busy: 0.85 });
      entry("and above", home, high, aged(life, 1), all, { heat: 1, busy: 0.8, end: [5, 1] });
      close("solemn", { pace: [0.96, 0.4] });
    },
    // Everybody holds what makes another's note bitter, and gives in when it is too late. Once the chain goes all the way round. It ends softly.
    slow() {
      expo("evaded", near[0]);
      journey("deceptive", far, { chain: true });
      away(now(1));
      const [a, b] = [high, upper.at(-1)];
      entry("home, below", home, "bass", first, all, { heat: 0.8, end: [1, 4] });
      const roots = [1, 4, 7, 3, 6, 2, 5, 1], ring = chained(roots.slice(0, 6), 2), given = Object.fromEntries(ring.map((l, i) => [[a, b][i], parts.put([a, b][i], home, l)]));
      scene("the chain, all the way round", home, 4, given, all, { heat: 1, busy: 0.6, roots: roots.flatMap((d) => [d, d]), closes: "deceptive", to: home });
      plan.at(-1).gap = 2;
      entry("once more, for nobody", home, r.pick(upper), first, upper, { heat: 0.4, busy: 0.2 });
      close("solemn", { heat: 0.42, pace: [0.9, 0.5] });
    },
  };
  ARCS[sort]();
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
const TAILS = ["9:1/2 8:1/2 7:1/2 6:1/2 5 7 8:3", "6 9 5:1/2 9:1/2 7 8:3", "4:1/2 6:1/2 9:1/2 8:1/2 7 9 8:3", "11:1/2 10:1/2 9:1/2 8:1/2 9:1/4 8:1/4 7:1/2 9 8:3"];
/** How he hands back, over the chord of the fifth. */
const TURNS = { run: "16 15 14 13 12 11 10 9 8 9 10 11 12 11 10 9", climb: "2 3 4 5 6 7 8 9 7 8 9 10 11 12 13 14", shake: `5:1/2 7:1/2 9:1/2 11:1/2 ${"10:1/8 9:1/8 ".repeat(6)}8 9` };
const ROUNDS = rows("1 4 7 3 6 2 5 | 6 2 5 1 4 2 5 | 1 6 4 2 7 3 5");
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
  const home = around(key), r = rand.fork("arc"), plan = [];
  const parts = loom(r, { solo: { range: compass, octave: 4 }, violins: { range: [62, 86], octave: 4 }, seconds: { range: [57, 79], octave: 4 }, violas: { range: [50, 69], octave: 3 }, low: { range: [36, 60], octave: 2 } });
  const head = spelt(rand.pick(HEADS)), spin = spelt(rand.pick(SPUN)), again = rand.pick(0, 0, 1, 2), ring = rand.pick([4, 7, 3, 6], [1, 4, 7, 3], [6, 2, 7, 3]);
  const LIMBS = {
    head: { roots: again === 1 ? [1, 1, 5, 5] : [1, 1, 1, 1], line: [...head, ...later(by(head, again), 4)] },
    ends: { roots: [4, 5, 1, 1] },
    spun: { roots: ring.flatMap((r) => [r, r]), line: ring.flatMap((r, b) => [0, 2].flatMap((t) => later(by(spin, r - 1), 4 * b + t))) },
    // (The band ends its sentence, and the bass has gone up past home: it is so each time, till the last.)
    close: { roots: [4, 5, 6, 6], line: spelt(rand.pick(TAILS)) },
  };
  const usual = rand.pick("1-1-1-1-", "1-5-1-5-", "1-3-5-3-", "1--1----");
  /** A bass on roots that have two beats each: eight steps to a bar, a digit is of the chord. */
  const feet = (k, roots, gait = usual) => {
    const struck = roots.flatMap((r, i) => [...gait].slice(i % 2 ? 4 : 0, i % 2 ? 8 : 4).map((c, j) => ({ at: 2 * i + j / 2, step: Number(c), root: r }))).filter((n) => n.step);
    return struck.map(({ at, step, root }, i) => ({ at, long: (struck[i + 1]?.at ?? 2 * roots.length) - at, midi: k.all[k.all.indexOf(deep(k, root)) + step - 1] }));
  };
  LIMBS.ends.line = LIMBS.close.line;
  /** The second violins and the violas are written under what there is; and the right hand has the chords. */
  const band = (name, k, roots, given, heat, more = {}) => {
    const beats = 2 * roots.length, step = r.pick(1, 1 / 2);
    const lines = parts.weave(k, {
      roots, each: 2, given: { low: feet(k, roots), ...given }, free: ["seconds", "violas"], held: 0.7,
      rhythm: (who, [top]) => (who === "seconds" ? free(r, beats, [top], { busy: 0.6 }) : steady(beats, step)),
    });
    const said = parts.said(k, lines, beats);
    plan.push({ name, bars: beats / 4, heat, key: k.key, ...said, ...(said.solo && { solo: said.solo.means("shines") }), keys: hand(k, numbered(roots, { each: 2 })).short(0.8), ...more });
  };
  /** All of them: which limbs of it, in which key. */
  const tutti = (name, k, limbs, heat, more = {}) => {
    const roots = [], violins = [];
    for (const limb of limbs.split(" ")) {
      const line = parts.put("violins", k, LIMBS[limb].line);
      violins.push(...later(line, 2 * roots.length));
      roots.push(...LIMBS[limb].roots);
      parts.last.violins = line.at(-1).midi;
    }
    band(name, k, roots, { violins, ...more.given?.(roots) }, heat, more.how);
  };
  // What the soloist makes of the band's first bar: at each of his turns he has got further with it.
  const life = lineage(rand, head, { beats: 4, many: 10, rest: false, wide: 11, stages: [{ rules: DIMINUTIONS, pace: 2.5 }, { rules: DIMINUTIONS, pace: 4 }, { rules: TRANSFORMATIONS, pace: 4 }] }), sort = r.pick("one voice", "a hymn", "alone", "gone"), { near, far } = voyage(r, home, sort === "gone" ? 3 : 2), turns = near.length + 2;
  let been = 0;
  /** Bars of degrees where the soloist has them, each going on from the one before. */
  const alone = (k, bars) => bars.flatMap((line, b) => {
    const bar = parts.put("solo", k, line);
    parts.last.solo = bar.at(-1).midi;
    return later(bar, 4 * b);
  });
  /** So many bars of the soloist, a root a bar, over what some of the band do `under` him. */
  const stretch = (name, k, way, line, heat, { says = "shines", under = "holds", ...more } = {}) => {
    const calm = heat <= 0.4, twice = way.flatMap((r) => [r, r]), ground = numbered(way), { gait, tone, ...others } = UNDER[under](k, ground);
    const lines = parts.weave(k, { roots: twice, each: 2, given: { solo: line, ...(gait && { low: feet(k, twice, gait) }) } }), { solo: sung, low } = parts.said(k, lines, 4 * way.length);
    plan.push({
      name, bars: way.length, heat, key: k.key, solo: sung.means(says).loud(calm ? 0.78 : 1), ...(low && { low: low.with({ tone }) }),
      ...others, keys: hand(k, ground, calm || under === "bare" ? ONCE : "x-------x---x---").loud(calm ? 0.8 : 1), ...more,
    });
  };
  /**
   * He has the word, and takes them from a key `to` another: what he heard the band say, what he has made of it so far and
   * what comes next, over fifths that fall five times; and a bar on the fifth of where he goes, that they may come in there.
   */
  const solo = (name, k, to, heat, { quotes = true, turn = r.pick(Object.keys(TURNS)), under = "holds", ...more } = {}) => {
    const way = [...(quotes ? [1, 1] : []), ...bridged(r, k, to)], time = ++been / turns, how = [time - 0.1, time].map((t) => aged(life, Math.max(0.1, t)));
    stretch(name, k, way, alone(k, way.map((root, b) => (quotes && !b ? head : by(how[Math.floor(b / 2) % 2], root - 1)))), heat, { under, ...more });
    stretch(k === to ? "and he hands it back" : `and he is in ${to.key}`, to, [5], alone(to, [spelt(TURNS[turn], 1 / 4)]), heat, { under, ...more });
  };
  /** A tune that has all the time there is. */
  const hymn = lined(air(r, { rhythm: r.pick(LONGS[4]), from: [5, 3, 8], top: 9 })), sung = harmonise(hymn, { beats: 32, each: 4, last: [1], used: { 2: 0.4, 7: 0.4 } });
  /** Half as fast: he sings it, and they pluck. The last note is not over home. */
  const slowly = (k, more) => stretch(`slowly, in ${k.key}`, k, [...sung.slice(0, -1), 6], ornate(r, parts.put("solo", k, hymn), k.all), 0.38, { says: "sings", under: "plucks", pace: 0.55, ...more });
  const beneath = r.shuffle(["walks", "knocks", "shakes", "plucks"]), limbs = () => r.pick("head close", "spun close", "head spun");
  /** To each of the keys, he alone and then all of them there. */
  const journey = (from, last) => near.forEach((k, i) => {
    solo(i ? "alone, and further" : "alone", i ? near[i - 1] : from, k, 0.4 + 0.2 * i, { under: i ? beneath[i] : "holds", quotes: !i });
    if (i < near.length - 1 || last) tutti(`all, in ${k.key}`, k, limbs(), 0.84);
  });
  /** He over them, with what he has made of what they say. */
  const above = (roots) => ({ solo: alone(home, roots.filter((_, i) => i % 2 === 0).map((root, b, all) => (b >= all.length - 2 ? LIMBS.close.line.filter((n) => Math.floor(n.at / 4) === b - all.length + 2).map((n) => ({ ...n, at: n.at % 4 })) : by(aged(life, b % 2 ? 0.9 : 1), root - 1)))) });

  const ARCS = {
    // At last they say it all in one voice, in octaves, and nobody has a chord.
    "one voice"() {
      tutti("all", home, "head spun close", 0.88);
      journey(home, true);
      slowly(far);
      solo("alone, on the way back", far, home, 0.6, { under: "plucks", quotes: false, turn: "climb" });
      const line = LIMBS.head.line, all = Object.fromEntries(["solo", "violins", "seconds", "violas", "low"].map((who) => [who, parts.put(who, home, line)]));
      const said = parts.said(home, all, 8);
      plan.push({ name: "all in one voice", bars: 2, heat: 1, key: home.key, ...said, keys: said.low });
      tutti("and it ends", home, "spun ends", 1, { given: above, how: { pace: [1, 0.7] } });
    },
    // What he sang by himself, slowly, somewhere else: at home he sings it over all that they do.
    "a hymn"() {
      tutti("all", home, "head spun close", 0.88);
      journey(home, false);
      slowly(far);
      tutti(`all, in ${near.at(-1).key}`, near.at(-1), "head close", 0.8);
      solo("alone, on the way back", near.at(-1), home, 0.58, { under: "plucks", quotes: false });
      const tune = parts.put("solo", home, hymn), roots = harmonise(hymn, { beats: 32, each: 2, last: [6] }), low = feet(home, roots);
      const { violins } = parts.spun(home, cell(head, 0, 4), roots, { each: 4, voices: ["violins"], given: { solo: tune, low } });
      band("his tune, over all they say", home, roots, { solo: tune, low, violins }, 1);
      plan.at(-1).solo = plan.at(-1).solo.means("sings");
      tutti("and it ends", home, "head ends", 0.92, { how: { pace: [1, 0.72] } });
    },
    // He begins, and before the end they stop, and he takes his time over the fifth. Then they say it, once, to the end, and that is all.
    alone() {
      stretch("alone, to begin with", home, [1, 1, 4, 5], alone(home, [head, aged(life, 0.1), by(aged(life, 0.1), 3), spelt(TURNS.climb, 1 / 4)]), 0.4, { under: "bare" });
      tutti("all", home, "head spun close", 0.88);
      journey(home, true);
      solo(`alone, in ${far.key}`, far, home, 0.6, { under: "plucks", quotes: false });
      const { low } = parts.said(home, { low: [{ at: 0, long: 16, midi: deep(home, 5) }] }, 16);
      stretch("over a held fifth", home, [5, 1, 4, 5], alone(home, [4, 0, 3, 4].map((up, b) => by(aged(life, 0.7 + 0.1 * b), up))), 0.76, { under: "shakes", low });
      stretch("he takes his time", home, [5, 1, 2, 5], alone(home, [...[4, 0, 1].map((up, b) => by(aged(life, 0.8 + 0.1 * b), up)), spelt(TURNS.shake, 1 / 4)]), 0.4, { under: "bare", pace: [0.95, 0.66], keys: hand(home, chords`v`, ONCE).lasting(16) });
      tutti("all, and nobody stops them", home, "head spun ends", 1, { how: { pace: [1, 0.8] } });
    },
    // Two of them, who go off with it: the last word is theirs, and soft.
    gone() {
      tutti("all", home, "head spun close", 0.88);
      journey(home, true);
      const twoOf = (from) => { for (const last of plan.slice(from)) { const both = last.solo, turn = (n) => both.filter((e) => Math.floor(e.at / 4) % 2 === n); Object.assign(last, last.bars > 1 ? { solo: turn(0), solo2: turn(1) } : {}); } };
      const at = plan.length;
      solo(`two of them, in ${far.key}`, far, home, 0.6, { under: "walks" });
      twoOf(at);
      tutti("all, home", home, "head spun close", 1, { given: above });
      const here = plan.length;
      stretch("and they are gone", home, [1, 5, 1], alone(home, [head, ...[0, 1].map((b) => LIMBS.close.line.filter((n) => Math.floor(n.at / 4) === b).map((n) => ({ ...n, at: n.at % 4 })))]), 0.36, { under: "plucks", says: "sings", pace: [0.96, 0.6] });
      plan[here].solo2 = plan[here].solo.take(4).lasting(12);
      plan[here].solo = join(rest(4), plan[here].solo.skip(4));
    },
  };
  ARCS[sort]();
  return plan;
}

// ---- Passacaglia ----
const GROUNDS = { walks: "1 5 6 3 4 1 5 1", stairs: "1 7 6 5 4 3 5 1", wide: "1 3 4 2 5 6 5 1", fifths: "1 4 7 3 6 2 5 1", sinks: "8 7# 7 6# 6 5 5 1", folly: "1 5 1 7 3 7 5 1", down: "8 7 6 5 6 4 5 1", leaps: "1 -1 0 -2 4 2 5 1" };
/** How the bass goes in a bar of three: 1 is its note, 8 the octave. */
const GAITS = { stands: "1:2 1", steps: "1 8 1", sways: "1 8:2" };
/** The rooms of a passacaglia where nothing becomes of its first bar. */
const STILL = new Set(["bass", "tune", "slow", "high", "hush", "light", "broad", "again", "close"]);
/** Who has no figure holds, or walks: rhythms of a bar for who is free. */
const HOLDS = { long: rows("2 1 | 3 | 1 2"), walk: rows("1 1 1 | 3/2 1/2 1"), still: rows("3") };
/**
 * Eight bars of bass, again and again; and each time they end the bass says home and those over it do not. In a church
 * it stays in its key and goes from voice to voice, up to the top and away; elsewhere it is taken through others.
 */
function passacaglia(rand, key, church, bpm) {
  const home = around(key), light = over(home, 0, other(home)), r = rand.fork("arc"), { near, far } = voyage(r, home, 2), usual = rand.pick(Object.keys(GAITS)), plan = [];
  const ground = spelt(GROUNDS[rand.pick(Object.keys(GROUNDS).filter((g) => home.minor || g !== "sinks"))]);
  const parts = loom(r, { top: { range: [65, 86], octave: 4 }, middle: { range: [57, 77], octave: 4 }, inner: { range: [48, 67], octave: 3 }, pedal: { range: [36, 50], octave: 2 } }, 3);
  const bass = (k, gait) => ground.flatMap(({ degree, sharp = 0 }, bar) => {
    const own = k.midi(degree, 2) + (k.minor ? sharp : 0), midi = [own, own - 12, own + 12].find((p) => p >= 36 && p <= 50);
    return later(spelt(GAITS[bar < 7 ? gait : "stands"]), 3 * bar).map((n) => ({ at: n.at, long: n.long, midi: n.degree === 8 && midi < 46 ? midi + 12 : midi }));
  });
  const roots = (used, last = [1]) => harmonise(ground.map((n) => ({ at: 3 * n.at, long: 3, degree: n.degree })), { beats: 24, each: 3, last, used });
  /** Over the ground's last note, home, the chord is another; and one hears that by its sixth. Where nobody has it, the last of those who are `free` takes it. */
  const elsewhere = (k, lines, free) => {
    const sixth = k.midi(6, 0) % 12, last = Object.values(lines).flatMap((line) => line.filter((n) => n.at + n.long > 21 + 1e-6)), who = free.at(-1);
    if (!who || last.some((n) => mod(n.midi, 12) === sixth)) return lines;
    const at = lines[who].findIndex((n) => n.at > 21 - 1e-6), near = (p) => Math.abs(p - lines[who][at].midi);
    return at < 0 ? lines : { ...lines, [who]: lines[who].map((n, i) => (i === at ? { ...n, midi: k.all.filter((p) => p % 12 === sixth).reduce((a, p) => (near(p) < near(a) ? p : a)) } : n)) };
  };
  /** Eight bars: what each voice has, one bar said again on every chord (each fourth time in the mirror) or how it holds, over a gait of the bass or without it (`null`); what is `given` is already written. Over its last note is not home, unless it `rests`. */
  const turn = (name, heat, made, { k = home, gait = usual, given = {}, liked = {}, rests = false, ...more } = {}) => {
    const own = Object.entries(made), figures = own.filter(([, what]) => Array.isArray(what)), way = roots(liked, rests ? [1] : [6, 4]);
    let lines = { ...given, ...(gait && { pedal: bass(k, gait) }) };
    // (Two figures that go the same way go in parallel: each stands as it is or on its head, whichever goes better with who is there.)
    for (const [voice, what] of figures) {
      const there = Object.values(lines), as = (what, other) => parts.spun(k, cell(what, 0, 3), way, { each: 3, span: 3, voices: [voice], given: lines, other: cell(other, 0, 3) });
      const ways = there.length > 1 ? [as(what, turned(what)), as(turned(what), what)] : [as(what, turned(what))];
      lines = best(ways.length, (i) => ways[i], (l) => -friction(l[voice], there));
    }
    const others = own.filter(([, what]) => !Array.isArray(what)).map(([voice]) => voice);
    lines = parts.weave(k, {
      roots: way, each: 3, given: lines, free: others, held: 0.8, width: 10,
      rhythm: (voice) => paced(3, [...Array.from({ length: 7 }, () => r.pick(HOLDS[made[voice]])), [2, 1]]),
    });
    plan.push({ name, bars: 8, heat, key: k.key, ...parts.said(k, rests ? lines : elsewhere(k, lines, others), 24), ...more });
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
  /** Bars six and seven of the ground in three times two and not in two times three, all of them together, and home does not come. (Then the ground goes away.) */
  const broad = () => {
    const bars = bass(home, "stands"), own = (b) => bars.find((n) => n.at === 3 * b).midi, way = roots({}, [6, 4]).flatMap((d) => [d, d, d]);
    way[18] = way[17];
    const pedal = [...bars.filter((n) => n.at < 15), { at: 15, long: 2, midi: own(5) }, { at: 17, long: 2, midi: own(5) }, { at: 19, long: 2, midi: own(6) }, ...bars.filter((n) => n.at >= 21)];
    const lines = parts.weave(home, { roots: way, each: 1, given: { pedal }, free: ["top", "middle", "inner"], held: 0.3, rhythm: () => paced(3, [[1, 1, 1], [2, 1], [1, 1, 1], [2, 1], [1, 1, 1]]).concat([15, 17, 19].map((at) => ({ at, long: 2 })), [{ at: 21, long: 3 }]) });
    plan.push({ name: "all together, and it broadens", bars: 8, heat: 0.9, key: home.key, ...parts.said(home, elsewhere(home, lines, ["top", "middle", "inner"]), 24), pace: [1, 0.92] });
  };
  const rooms = {
    bass: () => turn("the bass", 0.38, {}, { gait: "stands" }),
    tune: () => turn("a tune over it", 0.5, { inner: "long" }, { given: { top: tune }, gait: "stands" }),
    slow: () => turn("many held notes", 0.46, { top: "long", middle: "long", inner: "long" }, { liked: { 1: 0.6 } }),
    one: (n) => turn(["its first bar, and more of it", "further"][n] ?? "and further", 0.62 + 0.08 * n, { top: now, middle: "long", inner: "long" }),
    under: () => turn("the same from below", 0.68, { top: "long", middle: now, inner: "long" }),
    both: () => turn("it, and what it was", 0.78, { top: now, middle: turned(was), inner: "walk" }),
    deep: () => turn("deep down", 0.82, { top: "walk", middle: "long", inner: now }, { liked: { 1: 0.4 } }),
    // (An organ is as loud as it has voices: what is soft on it is one of them alone.)
    hush: () => turn("one, alone", 0.4, { top: now }, { gait: null }),
    high: () => turn("the bass, on top", 0.56, { middle: "walk", inner: "walk" }, { gait: null, given: { top: bass(home, "stands").map((n) => ({ ...n, midi: n.midi + 36 })) } }),
    inside: () => turn("the bass, within", 0.6, { top: now, middle: "long" }, { gait: null, given: { inner: bass(home, "stands").map((n) => ({ ...n, midi: n.midi + (n.midi < 43 ? 24 : 12) })) } }),
    light: () => turn(`in ${light.key}`, 0.5, { top: "long", middle: "long", inner: "still" }, { k: light, gait: "stands" }),
    third: () => turn(`in ${near[0].key}`, 0.6, { top: now, middle: "walk", inner: "long" }, { k: near[0] }),
    fifth: () => turn(`in ${near[1].key}`, 0.68, { top: "walk", middle: now, inner: "long" }, { k: near[1] }),
    away: () => turn(`far off, in ${far.key}`, 0.38, { top: "long", middle: now }, { k: far, gait: null }),
    all: () => turn("all of it", 0.9, { top: now, middle: turned(was), inner: "walk" }, { gait: "steps" }),
    broad,
    // The tune as it was, and under it, both at once, what its first bar became, and half way there. It rests.
    again: () => turn("the tune, over all it has become", 1, { middle: aged(life, 1), inner: turned(aged(life, 0.5)) }, { given: { top: tune }, gait: "steps", liked: { 1: 0.4 }, rests: true, pace: [1, 0.96] }),
    close() {
      const [top, middle] = r.pick([["11:3/2 9:3/2", "8:3"], ["8:2 9:1", "6:3"]]);
      // (In a church it goes home by the Neapolitan.)
      const last = church && home.minor ? { top: "6:3 | 9b:3 | 8:3/2 7#:3/2 | 8:3", middle: "4:3 | 6:3 | 5:3 | 5:3", inner: "1:3 | 4:3 | 2:3 | 3#:3", pedal: "4:3 | 4:3 | 5:3 | 1:3" }
        : { top: `${top} | ${"9:1/8 8:1/8 ".repeat(4)}7#:2 | 8:3`, middle: `${middle} | 8:1 5:2 | 5:3`, inner: "6:3 | 2:3 | 3#:3", pedal: "4:3 | 5:3 | 1:3" };
      plan.push({ name: "close", bars: last.top.split("|").length, heat: 0.95, key: home.key, pace: [0.8, 0.45], ...Object.fromEntries(Object.entries(last).map(([voice, text]) => [voice, raised(home, text, 3)])) });
    },
  };
  // What there is time for: some rooms are left out, and never those on which it stands.
  const route = (church ? r.pick("bass tune one? inside light one both? deep all? broad hush high again close", "tune one under? light inside one? both deep broad high hush again close", "bass slow? tune one inside both? light deep all? broad hush high again close")
    : r.pick("tune one both? third one? fifth under? all? broad away hush again close", "bass tune one third both? fifth under? broad hush away again close", "tune slow? third one both? fifth under? all? broad away hush again close")).split(" ");
  const most = Math.floor((222 * bpm) / 60 / 24), extra = r.shuffle(route.filter((x) => x.endsWith("?"))).slice(0, Math.max(0, most - route.filter((x) => !x.endsWith("?")).length));
  const names = route.filter((x) => !x.endsWith("?") || extra.includes(x)).map((x) => x.replace("?", "")), moving = names.filter((x) => !STILL.has(x)).length;
  let age = 0;
  names.forEach((name, i) => {
    if (!STILL.has(name)) [was, now] = [now, aged(life, ++age / moving)];
    rooms[name](names.slice(0, i).filter((x) => x === name).length);
  });
  return plan;
}

// ---- Invention ----
/** Two hands. One has it and the other follows, in each key nearer than before. */
function invention(rand, key) {
  const home = around(key), sort = rand.pick("plain", "canon", "gigue", "plain"), threes = sort === "gigue", first = subject(rand, { threes, minor: home.minor }), life = lineage(rand, first, { threes, good: follows(home, first) }), plan = [], r = rand.fork("arc");
  const seats = { right: { range: [60, 84], octave: 4 }, left: { range: [40, 62], octave: 3 } }, parts = loom(r, seats), both = ["right", "left"], [lead, follow] = r.shuffle(both);
  const { scene, bridge } = hands(r, parts, plan, threes), partner = partners(r, parts, seats, threes), { near, far } = voyage(r, home, r.pick(2, 3)), other = (hand) => both.find((v) => v !== hand);
  const now = (i) => aged(life, (i + 1) / (near.length + 1)), put = (k, hand, line) => parts.put(hand, k, within(k, line));
  /** One hand has it, the other what goes with it. */
  const pair = (name, k, hand, idea, heat, more = {}) => { const line = put(k, hand, idea); scene(name, k, 2, { [hand]: line, [other(hand)]: partner(k, other(hand), line, idea, Infinity) }, both, { heat, busy: 0.7, ...more }); };
  /** One hand has it, and the other the same so many beats later. */
  const canon = (name, k, hand, idea, late, heat, more = {}) => {
    const line = put(k, hand, idea);
    scene(name, k, 3, { [hand]: line, [other(hand)]: meeting([line], [within(k, idea)], { beats: 12, lates: [late], put: (l) => parts.put(other(hand), k, l) }).line }, both, { heat, busy: 0.6, loose: [other(hand)], ...more });
  };
  const between = (k, to, idea, heat, voices = r.pick(1, 2)) => bridge(`on the way to ${to.key}`, k, to, idea, r.shuffle(both).slice(0, voices), { there: both, busy: 0.65, heat });
  const opens = () => {
    scene("one hand", home, 2, { [lead]: put(home, lead, first), [follow]: [{ at: 0, long: 1 / 2, midi: home.midi(1, follow === "left" ? 3 : 4) }] }, [], { heat: 0.4 });
    pair("the other", home, follow, first, 0.55);
  };
  const ARCS = {
    // What goes with it goes over it and under it: at last one after the other, and nothing between.
    plain() {
      opens();
      between(home, near[0], first, 0.58);
      near.forEach((k, i) => { pair(`in ${k.key}`, k, i % 2 ? follow : lead, now(i), 0.6 + 0.04 * i, i === near.length - 1 ? { closes: "deceptive", to: far } : {}); if (i < near.length - 1) between(k, near[i + 1], now(i), 0.62); });
      scene(`far off, in ${far.key}, one hand`, far, 2, { [lead]: put(far, lead, turned(first)) }, [], { heat: 0.38, closes: "asks", to: home });
      pair("home, one above", home, "right", first, 0.86, { closes: "evaded", to: home });
      pair("and what was above is below", home, "left", first, 0.92);
      canon("on each other's heels", home, "left", aged(life, 1), 1, 1, { end: [5, 1] });
    },
    // Four beats behind, then two, then one; and at last they are together, and go the same way.
    canon() {
      opens();
      canon("four beats behind", home, lead, first, 4, 0.6, { end: [1, 6] });
      between(home, near[0], first, 0.6);
      canon(`two behind, in ${near[0].key}`, near[0], follow, now(0), 2, 0.66, { closes: "evaded", to: near[1] });
      pair(`in ${near[1].key}`, near[1], lead, now(1), 0.64, { closes: "deceptive", to: far });
      canon(`far off, in ${far.key}`, far, follow, now(1), 2, 0.4, { busy: 0.3, closes: "asks", to: home });
      canon("one behind", home, lead, first, 1, 0.84, { closes: "deceptive", to: home });
      // (In tenths: the third, or the sixth, whichever is of the key's own chords, and no fifth among them.)
      const together = (name, idea, heat) => { const right = put(home, "right", idea); scene(name, home, 2, { right, left: parts.put("left", home, within(home, idea).map((n) => ({ ...n, degree: n.degree - 2 }))) }, both, { heat, end: [1, 6] }); };
      together("together", first, 0.94);
      together("together, and further", aged(life, 1), 1);
    },
    // Two halves; the second begins upside down, and the first comes to meet it.
    gigue() {
      opens();
      between(home, near[0], first, 0.6);
      pair(`in ${near[0].key}`, near[0], lead, now(0), 0.64, { closes: "full", to: near[0], gap: 1 });
      const upside = turned(first);
      scene("turned over", near[0], 2, { [follow]: put(near[0], follow, upside) }, [], { heat: 0.4 });
      scene("turned over, and answered", near[0], 2, { [lead]: put(near[0], lead, upside) }, both, { heat: 0.56, busy: 0.7 });
      between(near[0], near[1], upside, 0.62);
      pair(`in ${near[1].key}`, near[1], follow, turned(now(1)), 0.64);
      between(near[1], far, upside, 0.62);
      scene(`far off, in ${far.key}, one hand`, far, 2, { [follow]: put(far, follow, upside) }, [], { heat: 0.4, closes: "asks", to: home });
      const met = (name, hand, heat) => { const line = put(home, hand, first); scene(name, home, 2, { [hand]: line, [other(hand)]: meeting([line], [upside], { beats: 8, lates: [0, 1], put: (l) => parts.put(other(hand), home, l) }).line }, both, { heat, busy: 0.7, loose: [other(hand)] }); };
      met("it, and its mirror", "left", 0.92);
      met("its mirror, and it", "right", 1);
    },
  };
  ARCS[sort]();
  const run = r.pick("11:1/2 10:1/2 9:1/2 8:1/2", "6:1/4 8:1/4 11:1/2 10:1/2 8:1/2", "8:1/4 9:1/4 10:1/4 11:1/4 12:1/2 8:1/2");
  plan.push({ name: "close", bars: 2, heat: 0.92, key: home.key, pace: [0.86, 0.5], right: raised(home, `${run} ${"9:1/8 8:1/8 ".repeat(3)}7#:1/4 8:1 | 8:4`), left: notes`4,:1 2,:1 5,:3/2 5,,:1/2 | 1,:4` });
  return { plan, sort };
}

// ---- Air ----
/** A bass that says each note again an octave off, unless that would go in parallel with the tune. */
const leaping = (low, tune) => low.flatMap((n, i) => {
  const half = { ...n, long: n.long / 2 }, leap = { ...half, at: n.at + half.long, midi: n.midi + (n.midi < 48 ? 12 : -12) };
  return [half, parallels([leap, ...low.slice(i + 1, i + 2)], tune).length ? { ...leap, midi: n.midi } : leap];
});

/**
 * Such a long melody, over a bass that has a gait of its own; but at first there is none: the lowest is the inner one, high up, and all of it floats.
 * And at home its last note, which is home, is over another chord, each time but the last.
 */
function aria(rand, key, compass) {
  const meter = rand.pick(4, 4, 3), beats = 8 * meter, each = meter === 4 ? 2 : 3, home = around(key), gait = rand.pick("octaves", "walks", "leans"), plan = [], r = rand.fork("arc");
  const parts = loom(r, { solo: { range: compass, octave: 4 }, second: { range: [compass[0] - 3, compass[1] - 5], octave: 4 }, upper: { range: [58, 76], octave: 4 }, inner: { range: [50, 67], octave: 3 }, low: { range: [38, 55], octave: 3 } }, meter);
  const first = lined(air(rand, { meter, rhythm: rand.pick(LONGS[meter]), from: [5, 3, 8], top: 9, leap: 0.7 })), own = { beats, wide: 12 };
  // The tune grows graces of its own until it is hardly to be known; and the other one is the same tune, turned about.
  const life = lineage(rand, first, { ...own, many: 6, stages: [{ rules: DIMINUTIONS }] }), second = lineage(rand.fork("other"), first, { ...own, many: 3, stages: [{ rules: TRANSFORMATIONS }] }).at(-1).line;
  const BUSY = { second: 0.5, upper: 0.4, inner: 0.15 };
  /** Eight bars (or what is left of them after `from`): whose the tune is, who goes with it (`also`: with the tune as it was, a third or a sixth lower, as the chords have it), and how many `graces` it has. If it `floats` the low one is away and the inner one has what he would play. */
  const part = (name, k, tune, heat, { who = "solo", others = ["upper", "inner"], bass = gait, from = 0, graces, also, liked = {}, floats = false, rests = false, ...more } = {}) => {
    const roots = harmonise(tune, { beats, each, last: rests ? [1] : [6], used: { ...(k.minor ? { 2: 0.4 } : { 7: 1 }), 3: 0.2, ...liked } });
    if (!rests) roots.fill(6, -meter / each);
    const { [who]: plain, low } = parts.weave(k, { roots, each, given: { [who]: parts.put(who, k, tune) }, free: ["low"], rhythm: () => steady(beats, bass === "leans" && meter === 4 ? 2 : 1), width: 12 });
    const line = suspended(r, plain, [low], 0.7);
    const beside = also && { [also]: parts.put(also, k, first.map((n) => ({ ...n, degree: n.degree + ([-2, -5, -4].find((d) => [0, 2, 4].includes(mod(n.degree + d - roots[Math.floor(n.at / each + 1e-6)], 7))) ?? -2) }))) };
    const lines = parts.weave(k, {
      roots, each, given: { [who]: line, ...beside, low: bass === "octaves" ? leaping(low, line) : low }, free: others, loose: ["low", ...(also ? [also] : [])], held: 0.7, width: 12,
      rhythm: (voice, [top]) => free(r, beats, [top], { busy: BUSY[voice] }),
    });
    if (graces !== undefined) lines[who] = ornate(r, line, k.all, { much: graces });
    const left = Object.fromEntries(Object.entries(lines).map(([voice, l]) => [voice, later(l.filter((n) => n.at >= from * meter - 1e-6), -from * meter)]));
    const { low: deepest, ...others_ } = parts.said(k, left, beats - from * meter), said = floats ? { ...others_, inner: deepest.octave(1) } : { ...others_, low: deepest };
    plan.push({ name, bars: 8 - from, heat, key: k.key, ...said, ...(said[who] && { [who]: said[who].means(k.minor ? "aches" : "sings") }), ...more });
  };
  const all = ["second", "upper", "inner"], { near: [brighter], far } = voyage(r, home, 1), up = ["upper"];
  const rooms = {
    before: () => part("before anybody sings", home, first, 0.38, { from: 4, solo: null, others: up, floats: true }),
    air: () => part("the air, and nothing under it", home, first, 0.46, { others: up, floats: true }),
    alone: () => part("the first of it, alone", home, first, 0.36, { others: [], bass: "leans" }),
    again: () => part("again, and there is a floor", home, aged(life, 0.4), 0.7, { graces: 0.3, liked: { 1: 0.5 } }),
    other: () => part(`turned about, in ${brighter.key}`, brighter, second, 0.62),
    away: () => part(`and without them, in ${far.key}`, far, second, 0.4, { others: [], graces: 0.4 }),
    low: () => part("from below", home, first, 0.56, { who: "second", liked: { 1: 0.5 } }),
    two: () => part("two of them", home, aged(life, 0.7), 0.8, { others: all }),
    full: () => part("all of them, and the tune as it was", home, aged(life, 1), 1, { others: ["upper", "inner"], also: "second", graces: 0.2, bass: gait === "leans" ? "walks" : gait }),
    // The last line of it once more, as they did, and softly: and there the bass comes home.
    reprise: () => part("its last line, once more, and home", home, first, 0.36, { from: 4, graces: 0.3, bass: "leans", rests: true, pace: [0.9, 0.55] }),
  };
  for (const [room] of routed(r, r.pick("before? air again other away full reprise", "air other low? again away full reprise", "alone air other away two? full reprise", "air other away again? full reprise"))) rooms[room]();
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
/** A line in the octave where most of it is in a compass. */
const seated = (line, k, [low, high]) => line.octave(best(5, (i) => [0, 1, -1, 2, -2][i], (up) => -line.events.reduce((sum, e) => { const midi = height(e, k, 4 + up); return sum + Math.max(0, low - midi, midi - high); }, 0)));
const HALLS = {
  church: { room: 4.5, size: 1.7, dark: 0.35, top: 0, loud: 3 }, hall: { room: 2.2, size: 1.1, dark: 0.35, top: 0, loud: 3 },
  court: { room: 2, size: 1, dark: 0.45, top: -3, loud: 2 }, chamber: { room: 1.4, size: 0.8, dark: 0.5, top: 0, loud: 3 },
};

/** Where it is greatest: `f(section, key)` makes more of those scenes. */
const greatest = (plan, f) => plan.map((p) => (p.heat === 1 ? { ...p, ...f(p, around(p.key)) } : p));
/** What he who has the lowest line plays where it is greatest: it, and an octave under it; and it goes down till that is lower than all he has had before. */
const sunk = (plan, who, octave) => {
  const least = (line, k) => Math.min(...line.events.map((e) => height(e, k, octave))), before = Math.min(...plan.filter((p) => p.heat < 1 && p[who]?.events.length).map((p) => least(p[who], around(p.key))));
  return (line, k) => { let low = line; while (least(low, k) - 12 >= before) low = low.octave(-1); return doubled(low, k, octave, -1, REACH); };
};
/** Who has the bass of a consort where it is greatest, an octave under it as well. (Those who sing and those who blow have a church's pedal beside them, or great strings.) */
const FLOORS = {
  organ: () => organ("pedal", { level: 1 }), harpsichord: () => harpsichord({ octave: 2 }), strings: () => strings("contrabass", { players: 4, level: -3, octave: 2 }),
};
const FLOOR = { organ: "organ", reeds: "organ", brass: "organ", voices: "organ", harpsichord: "harpsichord", strings: "strings", winds: "strings" }, KEYED = new Set(["organ", "reeds", "harpsichord"]);

const KINDS = {
  fugue(rand, key) {
    const { all, plan, sort } = fugue(rand, key), { who = Object.keys(CONSORTS), title = (name) => name, bpm = [70, 94] } = SORTS[sort] ?? {};
    const name = rand.pick(who), four = CONSORTS[name](), voices = Object.keys(VOICES);
    // (Who has sung on one vowel all along says amen on the last note, from the lowest up, one after another.)
    const end = name === "voices" && plan.pop();
    if (end) plan.push({ ...end, ...Object.fromEntries(all.filter((v) => end[v]?.events.length).map((v) => [v, saysLast(end[v], "amen", (3 - voices.indexOf(v)) / 8)])) });
    // (Who plays with his fingers pulls the stop an octave higher, too.)
    const under = sunk(plan, "bass", 2), played = greatest(plan, ({ bass, soprano }, k) => ({ bass: null, floor: under(bass, k), ...(KEYED.has(name) && { soprano: doubled(soprano, k, 4, 1, REACH) }) }));
    return {
      title: `${title(`fugue a ${all.length} in ${key}`)}${name === "voices" ? ", sung" : ""}`, bpm: rand.int(...bpm), master: HALLS[CHURCHLY.includes(name) ? "church" : "hall"], plan: played,
      players: { ...Object.fromEntries(all.map((v) => [v, { ...four[voices.indexOf(v)], octave: VOICES[v].octave }])), floor: { ...FLOORS[FLOOR[name]](), octave: 2 } },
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
      // (The great basses wait: till the end there is nobody an octave under the others. And the second one says what the first does where he can.)
      plan: plan.map((p) => ({ ...p, ...(p.heat > 0.9 && { basses: p.low }), ...(p.solo2 && { solo2: seated(p.solo2, around(p.key), SOLOISTS[second][1]) }) })),
    };
  },
  passacaglia(rand, key) {
    const church = rand.chance(0.6), bpm = rand.fork("pace").int(66, 88), plan = passacaglia(rand, key, church, bpm);
    const players = church
      ? { top: organ(rand.pick("principal", "reed"), { octave: 4, pan: 0.2 }), middle: organ("flute", { octave: 4, pan: -0.2 }), inner: organ("principal", { octave: 3, level: -7 }), pedal: organ("pedal", { octave: 2 }) }
      : {
        top: violin({ octave: 4, pan: 0.2, level: -7 }), middle: rand.pick(() => viola({ octave: 4, pan: -0.25 }), () => oboe({ octave: 4, pan: -0.25, level: -6 }))(),
        inner: rand.pick(() => lute({ octave: 3, level: -3 }), () => harpsichord({ octave: 3, level: -7 }), () => strings("viola", { octave: 3, level: -8 }))(), pedal: strings("contrabass", { octave: 2, players: 3, level: -4 }),
      };
    return { title: `${church ? "passacaglia" : "chaconne"} in ${key}`, meter: 3, bpm, master: HALLS[church ? "church" : "hall"], players, plan: greatest(plan, ({ top, pedal }, k) => ({ pedal: sunk(plan, "pedal", 2)(pedal, k), ...(church && { top: doubled(top, k, 4, 1, REACH) }) })) };
  },
  invention(rand, key) {
    const { plan, sort } = invention(rand, key), stop = rand.pick("back", "front", "back", "lute");
    return {
      title: `${sort === "plain" ? "invention" : sort} in ${key}`, bpm: rand.int(...(sort === "gigue" ? [88, 112] : [74, 104])), master: HALLS.chamber,
      // (Both hands have all the strings there are, once.)
      plan: greatest(plan, ({ right, left }, k) => ({ right: doubled(right, k, 4, 1, REACH), left: sunk(plan, "left", 3)(left, k) })),
      players: { right: harpsichord({ octave: 4, pan: 0.12, stop }), left: rand.chance(0.75) ? harpsichord({ octave: 3, pan: -0.12, stop }) : lute({ octave: 3, pan: -0.12, level: -3 }) },
    };
  },
  air(rand, key) {
    const name = rand.pick(Object.keys(SINGERS)), [who, compass] = SINGERS[name], { plan, meter } = aria(rand, key, compass);
    const [upper, inner] = rand.chance(0.6) ? [strings("violin", { players: 5, level: -10, octave: 4, pan: 0.3 }), strings("viola", { players: 5, level: -10, octave: 3, pan: -0.3 })] : [organ("flute", { level: -12, octave: 4, pan: 0.2 }), organ("flute", { level: -12, octave: 3, pan: -0.2 })];
    const second = rand.pick(() => viola({ level: -5 }), () => cello({ level: -4 }), () => recorder({ level: -6 }))();
    const low = rand.pick(() => cello({ level: -3, octave: 3 }), () => strings("contrabass", { level: -3, octave: 3, players: 3 }), () => lute({ level: -2, octave: 3 }))();
    return { title: `air for ${name} in ${key}`, meter, bpm: rand.int(...(meter === 3 ? [58, 76] : [50, 66])), master: HALLS.hall, players: { solo: who(), second: { ...second, octave: 4, pan: -0.25 }, upper, inner, low, floor: strings("contrabass", { level: -3, octave: 3, players: 3 }) }, plan: greatest(plan, ({ low }, k) => ({ low: null, floor: sunk(plan, "low", 3)(low, k) })) };
  },
};

export default function baroque(rand) {
  const kind = rand.pick("fugue", "fugue", "concerto", "concerto", "passacaglia", "invention", "air"), key = `${rand.pick(KEYS)} ${rand.chance(0.7) ? "minor" : "major"}`;
  const { plan, ...made } = KINDS[kind](rand, key);
  return song({ kind, key, ...made }, function* () { yield* plan; });
}
