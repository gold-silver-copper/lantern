// Baroque. One idea, and all the rest made of it by rule. Five kinds: a fugue
// that is one, a concerto, a passacaglia on eight bars of bass, an invention
// for two hands, and an air. Each song has a plan of its own: which rooms its
// idea goes through, in which order, and who is there.
import { song, best, hits, inBars, phrase, pitches, subject, against, harmonise, moved, written, readKey } from "../music/index.js";
import { friction, heels, ornate, sequence, spelt, suspended } from "../music/counterpoint.js";
import { air } from "../music/old.js";
import { bassoon, cello, contrabass, flute, harpsichord, horn, lute, oboe, organ, recorder, singer, strings, trombone, trumpet, viola, violin } from "../players/index.js";

const mod = (x, n) => ((x % n) + n) % n;
const KEYS = ["c", "d", "e", "f", "g", "a", "b"], ALL = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "ab", "a", "bb", "b"];
/** A key so many semitones up, in a mode. */
const keyAt = (k, up, mode) => `${ALL[(k.tonic + up) % 12]} ${mode}`;

/** Everything about a key that writing in it needs. The seventh is raised where a line climbs home or a chord is the fifth's. */
function around(key) {
  const own = readKey(key), minor = own.scale[2] === 3, all = pitches(own);
  // (The fifth's chord is looked for as the key has it, and led home when a line is done.)
  return { ...own, key, minor, all, midi: (degree, octave) => 12 * (octave + 1) + own.tonic + own.scale[mod(degree - 1, 7)] + 12 * Math.floor((degree - 1) / 7), chord: (root) => [0, 2, 4].map((n) => mod(own.tonic + own.scale[mod(root - 1 + n, 7)], 12)) };
}
/**
 * Whatever leads home is raised: a seventh that steps up to the first, or stands in the chord of the fifth
 * and does not merely pass down through it; and the sixth before it, or the step would be too wide to sing.
 */
const led = (line, k, rootAt) => {
  if (!k.minor) return line;
  const is = (n) => mod(n.midi - k.tonic, 12), up = line.map((n, i) => is(n) === 10 && (line[i + 1]?.midi - n.midi === 2 || (rootAt(n.at) === 5 && !(n.at % 1 && line[i + 1]?.midi - n.midi === -2))));
  return line.map((n, i) => (up[i] || (is(n) === 8 && up[i + 1] && line[i + 1].midi - n.midi === 2) ? { ...n, midi: n.midi + 1 } : n));
};
/** Degrees as pitches, in the octave where most of them lie between two. */
const placed = (k, line, [low, high], near = null) => best(5, (i) => line.map((n) => ({ ...n, midi: k.midi(n.degree, i + 1) + (n.sharp ?? 0) })), (l) => -l.reduce((s, n) => s + 10 * Math.max(0, low - n.midi, n.midi - high), 0) - (near === null ? 0 : Math.abs(l[0].midi - near) / 4) - Math.abs(l[0].midi - (low + high) / 2) / 20);
/** What of a line lies before a beat. */
const until = (line, beats) => line.filter((n) => n.at < beats - 1e-6).map((n) => ({ ...n, long: Math.min(n.long, beats - n.at) }));
const at = (line, late) => line.map((n) => ({ ...n, at: n.at + late }));
/** Some notes as a cell: steps from the first of them. */
const cell = (line, from, to) => { const own = line.filter((n) => n.at >= from - 1e-6 && n.at < to - 1e-6); return own.map((n) => ({ at: n.at - from, long: Math.min(n.long, to - n.at), step: n.degree - own[0].degree })); };
const steady = (beats, long) => Array.from({ length: beats / long }, (_, i) => ({ at: i * long, long }));

/** A rhythm for whoever is free: he moves where the others hold. */
function free(rand, beats, others, { busy = 0.5, from = 0, threes = false } = {}) {
  const out = [], quick = threes ? [[2 / 3, 1 / 3], [2 / 3, 1 / 3], [1 / 3, 1 / 3, 1 / 3]] : [[1 / 2, 1 / 2], [1 / 2, 1 / 2], [1 / 2, 1 / 4, 1 / 4], [1 / 4, 1 / 4, 1 / 2]];
  for (let t = from; t < beats - 1e-6;) {
    const moving = others.some((o) => o.filter((n) => n.at >= t - 1e-6 && n.at < t + 1 - 1e-6).length > 1);
    const said = rand.chance(moving ? busy * 0.45 : busy + 0.25) ? rand.pick(quick) : beats - t >= 2 && rand.chance(0.35) ? (threes ? [2] : rand.pick([2], [3 / 2, 1 / 2])) : [1];
    for (const long of said) { if (t >= beats - 1e-6) break; const n = Math.min(long, beats - t); out.push({ at: t, long: n }); t += n; }
  }
  return out;
}
/** Through the rooms of a plan, those with a `?` not every time; each is told how often it has been. */
const walk = (rand, route, rooms) => { const been = {}; for (const room of route.split(" ")) { const name = room.replace("?", ""); if (name === room || rand.chance(0.6)) rooms[name]((been[name] = (been[name] ?? -1) + 1)); } };
const FIFTHS = [1, 4, 7, 3, 6, 2, 5, 1], NEAR = [3, 6, 2, 5, 1, 4, 2, 5], CLIMBS = [1, 4, 2, 5, 3, 6, 4, 5];

// ---- Fugue ----
const RANGES = [[60, 81], [55, 74], [48, 67], [38, 58]], OCTAVES = [4, 4, 3, 2], NAMES = ["soprano", "alto", "tenor", "bass"];
function fugue(rand, key) {
  const k = around(key), { notes } = inBars(4), kind = rand.pick("strict", "strict", "double", "gigue", "toccata", "slow"), threes = kind === "gigue";
  const theme = subject(rand, { threes, minor: k.minor }), all = kind !== "gigue" && rand.chance(0.75) ? [0, 1, 2, 3] : rand.pick([0, 1, 3], [0, 2, 3]), LONG = 8;
  const order = best(12, () => rand.shuffle(all), (o) => o.slice(1).filter((v, i) => Math.abs(v - o[i]) === 1).length + rand());
  /** The subject in a voice: moved, answered, turned over, twice as slow, later. */
  const said = (voice, { shift = 0, answer = false, over = false, late = 0, slow = 1 } = {}) => {
    let line = theme.map(({ sharp, ...n }) => ({ ...n, ...(sharp && !over && { sharp }), at: n.at * slow, long: n.long * slow, degree: over ? 6 - n.degree : n.degree }));
    // (The answer: a fifth up, but what was the fifth at its head becomes the first.)
    if (answer) line = line.map((n) => ({ ...n, degree: n.degree + (n.at < 1 && n.degree === 5 ? 3 : 4) }));
    return at(placed(k, line.map((n) => ({ ...n, degree: n.degree + shift })), RANGES[voice]), late);
  };
  const last = RANGES.map(([a, b]) => Math.round((a + b) / 2)), plan = [];
  /** Some bars: what is `given` to whom, who is `there` besides, over which chords. */
  const scene = (name, bars, given, there, { heat = 0.6, busy = 0.5, roots = null, first = 1, end = [1, 5, 6, 4], held = 0.4, trill = false, ...how } = {}) => {
    const beats = 4 * bars, lines = [null, null, null, null], was = [...last], who = there.filter((v) => all.includes(v));
    for (const [v, line] of Object.entries(given)) lines[v] = until(line, beats);
    const heard = Object.values(given).flat().filter((n) => n.degree !== undefined);
    const under = roots ?? harmonise(heard, { beats, each: 2, first, last: end }), rootAt = (t) => under[Math.min(under.length - 1, Math.floor(t / 2 + 1e-6))];
    // The bass first of those who are free, then from the top down.
    for (const v of [3, 0, 1, 2].filter((v) => who.includes(v) && !lines[v])) {
      const others = lines.filter(Boolean);
      const line = against(rand, others, free(rand, beats, others, { busy, threes }), { scale: k.all, chord: (t) => k.chord(rootAt(t)), from: last[v], low: RANGES[v][0], high: RANGES[v][1], bass: v === 3, before: lines.map((l, w) => (l ? was[w] : null)).filter((_, w) => lines[w]), higher: lines.filter((l, w) => l && w < v), lower: lines.filter((l, w) => l && w > v) });
      lines[v] = v === 3 ? line : suspended(rand, line, others, held);
    }
    lines.forEach((l, v) => {
      if (!l) return;
      l = led(l, k, rootAt);
      if (trill && v === 0) l = ornate(rand, l, k.all, { much: 0.2 });
      last[v] = l.at(-1).midi;
      lines[v] = notes(written(l, k, OCTAVES[v], { beats }));
    });
    plan.push({ name, bars, heat, ...how, ...Object.fromEntries(NAMES.map((n, v) => [n, lines[v]]).filter(([, l]) => l)) });
  };

  // What always goes with the subject: written once, under the answer, and kept if it goes over it as well as under.
  let mate = null;
  const partner = (voice, line, first = 5) => {
    const base = k.all.findIndex((p) => p >= line[0].midi);
    if (!mate) {
      const rhythm = free(rand, LONG, [line], { busy: 0.6, from: threes ? 1 : rand.pick(1, 1 / 2), threes }), roots = harmonise(line, { beats: LONG, each: 2, first, last: [1, 5] });
      const own = suspended(rand, against(rand, [line], rhythm, { scale: k.all, chord: (t) => k.chord(roots[Math.floor(t / 2)]), from: last[voice], low: RANGES[voice][0], high: RANGES[voice][1] }), [line], 0.8);
      mate = own.map((n) => ({ at: n.at, long: n.long, step: k.all.indexOf(n.midi) - base }));
    }
    const put = [-21, -14, -7, 0, 7, 14, 21].map((o) => mate.map((n) => ({ at: n.at, long: n.long, midi: k.all[base + n.step + o] }))).filter((l) => l.every((n) => n.midi >= RANGES[voice][0] - 2 && n.midi <= RANGES[voice][1] + 2));
    const own = put.map((l) => [l, friction(l, [line])]).reduce((a, b) => (b[1] < a[1] ? b : a), [null, 2]);
    return own[0];
  };
  /** An entry, with its partner in whoever had the subject before. */
  let before = null;
  const entry = (name, voice, how, there, more = {}) => {
    const line = said(voice, how), first = mod((how.shift ?? 0) + (how.answer ? 4 : 0), 7) + 1, with_ = before !== null && before !== voice && there.includes(before) && !how.over ? partner(before, line, first) : null;
    scene(name, 2, { [voice]: line, ...(with_ && { [before]: with_ }) }, there, { first, ...more });
    before = voice;
  };
  /** Between entries: a bit of the subject on chord after chord, and somebody close behind with the same. */
  const episode = (name, roots, heat, { from = rand.pick(0, 4), each = rand.pick(2, 4), who = rand.shuffle(all.filter((v) => v !== 3)).slice(0, 2), there = [...who, 3], ...more } = {}) => {
    const beats = 2 * roots.length, bit = cell(theme, from, from + each), chord = (t) => k.chord(roots[Math.min(roots.length - 1, Math.floor(t / 2))]), [a, b] = who.sort();
    const range = (v) => ({ scale: k.all, chord, from: last[v], low: RANGES[v][0], high: RANGES[v][1] });
    const one = sequence(rand, bit, [], { times: beats / each, each, ...range(a) }), given = { [a]: one };
    if (b !== undefined) given[b] = until(sequence(rand, bit, [one], { times: beats / each, each, late: each / 2, ...range(b) }), beats);
    scene(name, beats / 4, given, there, { heat, busy: 0.35, roots, ...more });
  };

  const inner = all.filter((v) => v !== 3), rooms = {
    expo: () => order.forEach((v, i) => {
      if (i === 2 && rand.chance(0.6)) episode("a breath between", [1, 5], 0.5, { who: order.slice(0, 2).filter((w) => w !== 3), there: order.slice(0, 2), each: 2 });
      entry(i ? `${NAMES[v]} ${i % 2 ? "answers" : "again"}` : `${NAMES[v]} alone`, v, { answer: i % 2 === 1 }, order.slice(0, i + 1), { heat: 0.38 + 0.11 * i, busy: 0.4 });
    }),
    fifths: () => episode(rand.pick("round the fifths", "downhill"), rand.pick(FIFTHS, NEAR, FIFTHS.slice(4)), 0.52),
    climb: () => episode("uphill", CLIMBS, 0.7, { there: all }),
    major: () => { const [a, b] = rand.shuffle(all); entry(k.minor ? "in the major" : "in the minor", a, { shift: k.minor ? 2 : 5 }, all.filter((v) => v !== (a === 3 ? b : 3)), { heat: 0.55, end: [3, 7, 1, 6] }); entry("and its fifth", b, { shift: k.minor ? 6 : 2 }, all, { heat: 0.62, end: [7, 3, 5] }); },
    fourth: () => entry("a fourth up", rand.pick(all), { shift: 3 }, all, { heat: 0.66, end: [4, 1, 2, 5] }),
    over: () => { const [a, b] = rand.shuffle(inner); entry("upside down", a, { over: true }, all.filter((v) => v !== b), { heat: 0.52 }); entry("upside down", b ?? 3, { over: true, shift: 3 }, all, { heat: 0.66, end: [4, 1, 2, 5] }); },
    turned: () => rand.shuffle(all).forEach((v, i, o) => entry(i ? "and the next" : "upside down, alone", v, { over: true, shift: i % 2 ? 4 : 0 }, o.slice(0, i + 1), { heat: 0.4 + 0.12 * i, busy: 0.4 })),
    // The partner comes out as a subject of its own, by two; and then both at once.
    other: () => { if (!mate) partner(all.includes(1) ? 1 : 2, said(0), 1); const [a, b] = inner, own = (v, o) => placed(k, mate.map((n) => ({ at: n.at, long: n.long, degree: n.step + theme[0].degree + o })), RANGES[v]); scene("another idea", 2, { [a]: own(a, 0) }, [a], { heat: 0.42 }); scene("taken up", 2, { [b]: own(b, 4) }, [a, b], { heat: 0.5, end: [5, 1] }); episode("and spun", FIFTHS.slice(2, 6), 0.56, { who: [a, b] }); },
    both: () => { const [a, b] = rand.shuffle(all); before = b; entry("both at once", a, { shift: rand.pick(0, 3) }, all, { heat: 0.74 }); entry("changed about", b, {}, all, { heat: 0.8, end: [5, 1] }); },
    slow: (n) => { const v = rand.pick(all.includes(2) ? [3, 2] : [3]), bit = cell(theme, 4, 6), line = said(v, { slow: 2, over: n > 0 }), roots = harmonise(line, { beats: 16, each: 2, first: 1, last: [1, 5] }), top = sequence(rand, bit, [line], { times: 8, each: 2, scale: k.all, chord: (t) => k.chord(roots[Math.floor(t / 2)]), from: last[0], low: 60, high: 81 }); scene(n ? "twice as slow, and upside down" : "twice as slow, below", 4, { [v]: line, 0: top }, all, { heat: 0.82, busy: 0.35, roots }); },
    heels: () => { const [a, b] = rand.pick([[0, all.at(-2)], [all.at(-2), 0], [0, 3]]), { late, steps } = heels(theme, LONG, (l, s) => l.map((n) => ({ ...n, midi: k.midi(n.degree + s, 4) }))); scene("on its own heels", 3, { [a]: said(a), [b]: said(b, { late, shift: mod(steps + 3, 7) - 3 }) }, all, { heat: 0.8, busy: 0.3, end: [5, 1] }); },
    pedal: () => { const roots = [5, 1, 4, 5, 2, 5, 1, 5]; episode("over a held fifth", roots, 0.86, { who: inner.slice(0, 2), there: inner, each: 2, held: 0.8 }); plan.at(-1).bass = notes(`-2:16`); last[3] = k.midi(-2, 2); },
    stop: () => { const own = plan.at(-1); own.gap = 1; },
    home: () => { entry("home, below", 3, {}, all, { heat: 0.94, busy: 0.6, end: [5, 1] }); entry("home, above", 0, {}, all, { heat: 1, busy: 0.65, end: [5, 1], trill: true }); },
    flourish: () => {
      const first = !plan.length, run = rand.pick("5':1/8 4':1/8 5':7/4 -:1/2 4':1/8 3':1/8 2':1/8 1':1/8 7#:1/2 1':1/2 | -:1 5:1/8 4:1/8 5:3/4 3:1/2 4:1/2 0#:1/2 1:1/2", "1':1/4 7:1/4 1':3/2 -:1/2 5:1/4 6:1/4 7:1/4 1':1/4 2':1/4 3':1/4 | 4':1/2 2':1/4 7:1/4 5:1/2 4:1/2 3:1/4 2:1/4 1:1/4 0#:1/4 1:1", "5':3/2 4':1/4 5':1/4 6':1/4 5':1/4 4':1/4 3':1/4 2':1/4 1':1/4 7#:1/4 6#:1/4 | 5:1/4 3:1/4 1:1/4 3:1/4 5:1/4 1':1/4 7#:1/4 1':1/4 2':1/2 7#:1/2 1':1").replaceAll("#", k.minor ? "#" : "");
      plan.push({ name: first ? "a flourish" : "the flourish again", bars: 2, heat: first ? 0.7 : 0.88, soprano: notes(run), pace: [0.8, 0.95] });
      // (The seventh's chord, a note after another, and home.)
      const tall = (d, late, to) => notes(`${late ? `-:${late} ` : ""}${d}:${4 - late} | ${to}:3 -:1`), up = k.minor ? "#" : "";
      plan.push({ name: "and a chord", bars: 2, heat: 0.92, pace: [0.9, 0.7], bass: notes(`-2:2 -:2 | 1:3 -:1`), ...(all.includes(2) && { tenor: tall(`7${up}`, 1 / 2, 8) }), ...(all.includes(1) && { alto: tall("2", 1, `3${up}`) }), soprano: tall("4'", 3 / 2, "3'") });
      last[3] = k.midi(1, 2); last[0] = k.midi(3, 5);
    },
    close: () => {
      const roots = rand.pick([4, 2, 5, 5], [6, 4, 5, 5], [2, 5, 5, 5]), rootAt = (t) => roots[Math.min(3, Math.floor(t / 2))], lines = {}, high = 12;
      for (const v of [3, 0, 1, 2].filter((v) => all.includes(v))) {
        const others = Object.values(lines), rhythm = v === 3 ? steady(8, 2) : [...steady(2, 1), { at: 2, long: 1.5 }, { at: 3.5, long: 0.5 }, { at: 4, long: 2 }, { at: 6, long: 2 }];
        let line = v === 3 ? roots.map((d, i) => ({ at: 2 * i, long: 2, midi: k.midi(d > 4 ? d - 7 : d, 2) + (k.midi(d > 4 ? d - 7 : d, 2) < 38 ? 12 : 0) })) : against(rand, others, rhythm, { scale: k.all, chord: (t) => k.chord(rootAt(t)), from: last[v], low: RANGES[v][0], high: RANGES[v][1], before: Object.keys(lines).map((w) => last[w]) });
        if (v !== 3) line = suspended(rand, line, others, 0.9);
        line = led(line, k, rootAt);
        // (Home or its third on top; below it whatever of the chord nobody has; and the third is great, whatever came before.)
        const from = line.at(-1).midi, [low, top] = RANGES[v], home = k.chord(1).map((p, i) => (i === 1 && k.minor ? (p + 1) % 12 : p)), taken = Object.values(lines).map((l) => mod(l.at(-1).midi, 12));
        const near = (all) => Array.from({ length: top - low + 1 }, (_, i) => low + i).filter((p) => all.includes(mod(p, 12))).sort((x, y) => Math.abs(x - from) - Math.abs(y - from))[0];
        const to = v === 3 ? k.midi(1, 2) : near(v === 0 ? home.slice(0, 2) : home.filter((p) => !taken.includes(p)).length ? home.filter((p) => !taken.includes(p)) : home);
        line.push({ at: 8, long: high - 8, midi: to });
        lines[v] = v === 0 ? ornate(rand, line, k.all, { much: 0 }) : line;
      }
      plan.push({ name: "close", bars: 3, heat: 0.95, pace: [0.94, 0.5], ...Object.fromEntries(Object.entries(lines).map(([v, l]) => [NAMES[v], notes(written(l, k, OCTAVES[v], { beats: high }))])) });
    },
  };
  const route = rand.pick({
    strict: ["expo fifths major fifths over? climb heels home close", "expo fourth climb over fifths major? pedal heels stop close", "expo fifths over fifths major climb home close", "expo climb heels fifths major slow home close"],
    double: ["expo fifths other both climb home close", "expo other fifths both major? pedal both close", "expo fifths major other climb both stop close"],
    gigue: ["expo fifths major fifths turned climb home close", "expo fifths turned fourth climb heels home close", "expo major fifths turned pedal? home close"],
    toccata: ["flourish expo fifths major climb pedal home flourish close", "flourish expo climb over? fifths heels stop flourish home close"],
    slow: ["expo fifths slow major climb home close", "expo over fifths slow pedal slow close", "expo fourth? fifths major slow heels home close"],
  }[kind]);
  walk(rand, route, rooms);
  return { voices: all, plan, kind };
}

// ---- Concerto ----
/** Rhythms of a melody that has all the time there is. */
const LONGS = { 4: [[[3, 1 / 2, 1 / 2], [3 / 2, 1 / 2, 1, 1], [1, 1 / 2, 1 / 2, 1, 1]], [[2, 1, 1], [3 / 2, 1 / 2, 2], [3 / 2, 1 / 2, 1, 1]], [[5 / 2, 1 / 2, 1], [2, 2], [1, 1, 1 / 2, 1 / 2, 1]], [[-1, 1, 3 / 2, 1 / 2], [2, 2], [1, 1, 1, 1]]], 3: [[[1, 2], [3 / 2, 1 / 2, 1], [1, 1, 1]], [[1, 3 / 2, 1 / 2], [1, 2], [1 / 2, 1 / 2, 1, 1]], [[2, 1 / 2, 1 / 2], [1, 2], [1, 1, 1]], [[2 / 3, 1 / 3, 1, 1], [2, 1], [2 / 3, 1 / 3, 1, 1]]] };
const HEADS = ["1:1/2 1:1/2 5:1/2 5:1/2 8:1 5:1/2 3:1/2", "8:1 5:1/2 8:1/2 10:1 8:1/2 5:1/2", "1:1/2 3:1/4 5:1/4 8:1/2 5:1/2 10:1/2 8:1/2 5:1", "5:1/2 8:1/2 8:1/4 7:1/4 8:1/2 5:1/2 8:1/2 9:1/2 10:1/2", "8:1/2 8:1/4 8:1/4 8:1/2 7:1/4 6:1/4 5:1/2 5:1/2 3:1", "1:3/4 2:1/4 3:1/2 1:1/2 5:3/4 6:1/4 5:1", "-:1/2 5:1/2 8:1/2 9:1/2 10:3/2 9:1/4 8:1/4", "10:1 9:1/2 8:1/2 7:1/2 8:1/2 5:1", "8:1/4 7:1/4 8:1/2 5:1/2 3:1/2 1:1/2 3:1/2 5:1"];
const SPUN = ["1:1/2 3:1/2 5:1/2 3:1/2", "5:1/2 3:1/2 2:1/2 1:1/2", "3:1/2 5:1/4 4:1/4 3:1/2 1:1/2", "5:3/4 4:1/4 3:1/2 5:1/2", "1:1/4 2:1/4 3:1/4 1:1/4 5:1/2 5:1/2", "-:1/2 5:1/2 3:1/2 1:1/2", "8:1/2 5:1/4 5:1/4 6:1/2 5:1/2"];
const CLOSES = ["9:1/2 8:1/2 7:1/2 6:1/2 5:1 7:1 | 8:3", "6:1 9:1 5:1/2 9:1/2 7:1 | 8:3", "4:1/2 6:1/2 9:1/2 8:1/2 7:1 9:1 | 8:3", "11:1/2 10:1/2 9:1/2 8:1/2 9:1/4 8:1/4 7:1/2 9:1 | 8:3"].map((t) => t.replace(" |", ""));
/** What a soloist does with a chord for a bar, `r` its root and `n` where the next one's is; no two alike. */
const FEATS = {
  // Over and back across the strings, the top one still.
  crosses: (r) => [r, r + 7, r + 4, r + 7, r + 2, r + 7, r + 4, r + 7, r, r + 7, r + 4, r + 7, r + 2, r + 7, r + 4, r + 7].map((d) => [d, 1 / 4]),
  sweeps: (r) => [0, 2, 4, 7, 9, 7, 4, 2, 0, 2, 4, 7, 9, 11, 9, 7].map((d) => [r + d, 1 / 4]),
  runs: (r, n) => { const to = n + (n < r ? 7 : 0); return [...[0, 1, 2, 3, 4, 5, 6, 7].map((d) => [r + d, 1 / 4]), ...Array.from({ length: 8 }, (_, i) => [Math.round(r + 6 + ((to - r - 5) * i) / 7), 1 / 4])]; },
  turns: (r) => [4, 2, 0, 2].flatMap((d) => [[r + d, 1 / 4], [r + d + 1, 1 / 4], [r + d, 1 / 4], [r + d - 1, 1 / 4]]),
  threes: (r) => [0, 2, 4, 7, 4, 2, 4, 7, 9, 7, 4, 2].map((d) => [r + d, 1 / 3]),
  leaps: (r) => [[r, 1 / 2], [r + 7, 1 / 2], [r + 2, 1 / 2], [r + 9, 1 / 2], [r + 4, 1 / 4], [r + 5, 1 / 4], [r + 4, 1 / 4], [r + 3, 1 / 4], [r + 2, 1 / 2], [r + 4, 1 / 2]],
  late: (r) => [[null, 1 / 2], [r + 7, 1], [r + 4, 1], [r + 2, 1 / 2], [r + 3, 1 / 4], [r + 2, 1 / 4], [r + 1, 1 / 4], [r + 2, 1 / 4]],
  knocks: (r) => [0, 0, 0, 0, 2, 2, 2, 2, 4, 4, 4, 4, 7, 7, 4, 2].map((d) => [r + d, 1 / 4]),
  snaps: (r) => [4, 2, 4, 7].flatMap((d) => [[r + d + 1, 1 / 4], [r + d, 3 / 4]]),
};
function concerto(rand, key, compass) {
  const home = around(key), { notes, chords } = inBars(4), plan = [], text = (all) => all.map(([d, n]) => `${d ?? "-"}:${n * 12 % 12 ? `${n * 12}/12` : n}`).join(" ");
  const near = around(keyAt(home, home.minor ? 3 : 9, home.minor ? "major" : "minor")), fifth = around(keyAt(home, 7, home.minor ? "minor" : "major")), fourth = around(keyAt(home, 5, home.minor ? "minor" : "major"));
  // The ritornello: a head, bars down the circle of fifths, a close.
  const head = spelt(rand.pick(HEADS)), spin = spelt(rand.pick(SPUN)), end = spelt(rand.pick(CLOSES)), again = rand.pick(0, 0, 1, 2), ring = rand.pick([4, 7, 3, 6], [1, 4, 7, 3], [6, 2, 7, 3]);
  const LIMBS = {
    head: { beats: 8, roots: [1, 1, again === 1 ? 5 : 1, again === 1 ? 5 : 1], line: [...head, ...at(head.map((n) => ({ ...n, degree: n.degree + again })), 4)] },
    spun: { beats: 16, roots: ring.flatMap((r) => [r, r]), line: ring.flatMap((r, b) => [0, 2].flatMap((t) => at(spin.map((n) => ({ ...n, degree: n.degree + r - 1 })), 4 * b + t))) },
    close: { beats: 8, roots: [4, 5, 1, 1], line: end },
  };
  const NUMERALS = ["i", "ii", "III", "iv", "V", "VI", "VII"], say = (roots) => { const out = []; for (let i = 0; i < roots.length; i += 2) out.push(roots[i] === roots[i + 1] ? NUMERALS[roots[i] - 1] : `${NUMERALS[roots[i] - 1]} ${NUMERALS[roots[i + 1] - 1]}`); return chords(out.join(" | ")); };
  /** The chords under the right hand, each held until the next; the fifth's as it should be: great. */
  const hand = (way, k, rhythm = null) => { const all = rhythm ? way.struck(rhythm) : way, struck = all.map((e, i, own) => ({ ...e, dur: (own[i + 1]?.at ?? all.len).minus(e.at) })); return phrase(struck.events.flatMap(({ chord, ...e }) => chord.map((d, i) => { const low = d > 5 ? d - 7 : d; return { ...e, degree: low, vel: e.vel * (i ? 0.9 : 1), ...(k.minor && mod(low - 1, 7) === 6 && chord[0] === 5 && { semis: 1 }) }; })), way.len); };
  const gait = rand.pick("1.1.1.1.", "1.5.1.5.", "1.3.5.3.", "1--1----");
  const feet = (roots, k, how = gait) => { const line = []; roots.forEach((r, i) => [...how].slice(i % 2 ? 4 : 0, i % 2 ? 8 : 4).forEach((c, j) => { if (c === "." || c === "-") { if (line.length) line.at(-1).long += 1 / 2; return; } line.push({ at: 2 * i + j / 2, long: 1 / 2, degree: (r > 4 ? r - 7 : r) + Number(c) - 1 }); })); return line.map((n) => ({ ...n, midi: k.midi(n.degree, 2) + (k.minor && mod(n.degree - 1, 7) === 6 && roots[Math.floor(n.at / 2)] === 5 ? 1 : 0) })); };
  const last = { solo: (compass[0] + compass[1]) / 2, top: 74 };
  /** All of them: which limbs of it, in which key. The second violins and violas are written against the first. */
  const tutti = (name, k, limbs, heat, more = {}) => {
    const roots = [], top = []; let from = 0;
    for (const l of limbs.split(" ")) { const { beats, roots: r, line } = LIMBS[l]; top.push(...at(placed(k, line, [62, 86], last.top), from)); roots.push(...r); from += beats; last.top = top.at(-1).midi; }
    const rootAt = (t) => roots[Math.min(roots.length - 1, Math.floor(t / 2 + 1e-6))], chord = (t) => k.chord(rootAt(t)), bass = feet(roots, k);
    const half = free(rand, from, [top], { busy: 0.6 }), one = led(suspended(rand, against(rand, [top, bass], half, { scale: k.all, chord, from: 67, low: 57, high: 79, higher: [top] }), [top, bass], 0.7), k, rootAt), two = led(against(rand, [top, bass, one], steady(from, rand.pick(1, 1 / 2)), { scale: k.all, chord, from: 60, low: 50, high: 69, higher: [top, one], lower: [bass], width: 10 }), k, rootAt);
    const way = say(roots), written_ = (l, o) => notes(written(l, k, o, { beats: from }));
    plan.push({ name, bars: from / 4, heat, key: k.key, over: way, violins: written_(led(top, k, rootAt), 4), seconds: written_(one, 4), violas: written_(two, 3), low: written_(bass, 3).octave(1), keys: hand(way, k, "x---x---x---x---").short(0.8), ...more });
    return plan.at(-1);
  };
  let left = rand.shuffle(Object.keys(FEATS));
  const feats = (n) => { if (left.length < n) left = rand.shuffle(Object.keys(FEATS)); return left.splice(0, n); };
  /** So many bars of the soloist: what he heard the band say, two feats in turn over the circle, and how he hands back. */
  const solo = (name, k, bars, heat, { how = feats(2), quotes = rand.chance(0.6), who = "solo", under = "holds", turn = rand.pick("run", "shake", "climb"), over = null, tune = null, ...more } = {}) => {
    const round = rand.pick([1, 4, 7, 3, 6, 2, 5], [6, 2, 5, 1, 4, 2, 5], [1, 6, 4, 2, 7, 3, 5]), roots = over ?? [...(quotes ? [1, 1] : []), ...[...round, ...round].slice(-(bars - (quotes ? 3 : 1))), 5], out = [];
    if (tune) out.push(...tune);
    else
    roots.forEach((r, b) => {
      const n = roots[b + 1] ?? 1, up = (l) => at(placed(k, l, compass, last.solo), 4 * b), pack = (all) => { let t = 0; return all.flatMap(([d, long]) => { const e = { at: t, long, degree: d }; t += long; return d === null ? [] : [e]; }); };
      let line;
      if (quotes && b < 2) line = up(b ? pack(FEATS[how[0]](r, n)) : head);
      else if (b < bars - 1) line = up(pack(FEATS[how[Math.floor(b / 2) % how.length]](r, n)));
      else if (turn === "shake") line = up([{ at: 0, long: 1 / 2, degree: 5 }, { at: 1 / 2, long: 1 / 2, degree: 7 }, { at: 1, long: 1 / 2, degree: 9 }, { at: 3 / 2, long: 1 / 2, degree: 11 }, ...Array.from({ length: 12 }, (_, i) => ({ at: 2 + i / 8, long: 1 / 8, degree: i % 2 ? 9 : 10 })), { at: 3.5, long: 1 / 4, degree: 8 }, { at: 3.75, long: 1 / 4, degree: 9 }]);
      else line = up(Array.from({ length: 16 }, (_, i) => ({ at: i / 4, long: 1 / 4, degree: turn === "run" ? 16 - i + (i > 8 ? 2 * (i - 8) - (i > 12 ? 2 * (i - 12) : 0) : 0) : 2 + i - (i > 7 ? 3 : 0) })));
      last.solo = line.at(-1).midi; out.push(...line);
    });
    const twice = roots.flatMap((r) => [r, r]), rootAt = (t) => roots[Math.min(bars - 1, Math.floor(t / 4))], way = say(twice), beats = 4 * bars;
    const sung = notes(written(led(out, k, rootAt), k, 4, { beats })).map((e) => ({ ...e, vel: Math.min(1, e.vel * (Number(e.at) % 1 === 0 ? 1.12 : 0.86)) })), bass = (h) => notes(written(led(feet(twice, k, h), k, rootAt), k, 3, { beats })).octave(1);
    plan.push({ name, bars, heat, key: k.key, over: way, [who]: sung, keys: hand(way, k, under === "bare" ? null : "x-------x---x---"), ...({
      bare: {}, holds: { low: bass("1-------") }, walks: { low: bass("1.3.5.3.") },
      knocks: { low: bass("1...1..."), violins: hand(way, k, "x---x---x---x---").short(0.4), violas: hand(way, k, "--x---x---x---x-").short(0.4) },
      shakes: { low: bass("1-------"), violins: hand(way, k).with({ tone: "trem" }), violas: hand(way, k).with({ tone: "trem" }) },
      plucks: { low: bass("1.5.1.3.").with({ tone: "pizz" }), violins: hand(way, k, "--x---x---x---x-").with({ tone: "pizz" }) },
    }[under]), ...more });
  };
  const under = rand.shuffle(["walks", "knocks", "shakes", "plucks", "knocks"]), rooms = {
    all: () => tutti("all", home, "head spun close", 0.9), start: () => tutti("all", home, "head spun", 0.88),
    first: () => solo("alone", home, rand.pick(8, 8, 10), 0.4, { under: "holds" }), bare: () => solo("alone, to begin with", home, 4, 0.4, { under: "bare", quotes: true, turn: "climb" }),
    major: () => tutti(home.minor ? "all, in the major" : "all, in the minor", near, rand.pick("head close", "head spun"), 0.86), fifth: () => tutti("all, on the fifth", fifth, rand.pick("head close", "spun close"), 0.88), fourth: () => tutti("all, a fourth up", fourth, "head close", 0.86),
    there: () => solo("alone, and further", rand.pick(near, fifth), rand.pick(8, 8, 10), 0.6, { under: under[0] }), back: () => solo("alone, on the way back", home, rand.pick(8, 8, 10), 0.64, { under: under[1] }),
    // Half as fast: he sings, and they pluck.
    largo: () => {
      const k = rand.pick(near, home), line = placed(k, air(rand, { rhythm: rand.pick(LONGS[4]), from: [5, 3, 8], top: 9 }).events.map((e) => ({ at: Number(e.at), long: Number(e.dur), degree: e.degree })), compass, last.solo);
      solo("slowly", k, 8, 0.38, { tune: ornate(rand, line, k.all, { much: 0.4 }), over: harmonise(line, { beats: 32, each: 4, last: [1], used: { 2: 0.4, 7: 0.4 } }), under: "plucks", pace: 0.55 });
    },
    held: () => { solo("over a held fifth", home, 6, 0.76, { over: [1, 5, 4, 5, 2, 5], how: ["crosses", rand.pick("sweeps", "knocks")], quotes: false, turn: "climb", under: "shakes" }); plan.at(-1).low = notes("5:16 | 5:8"); },
    // The others stop; he takes his time.
    cadenza: () => { solo("he takes his time", home, 4, 0.4, { over: [5, 1, 4, 5], how: rand.pick(["runs", "leaps"], ["sweeps", "crosses"]), quotes: false, turn: "shake", under: "bare", pace: [0.85, 0.7], gap: 0 }); plan.at(-1).keys = hand(chords`V`, home).lasting(16); },
    two: () => { const k = rand.pick(home, near); solo("two of them", k, 8, 0.66, { under: "walks" }); const own = plan.at(-1), bars = own.solo.bars(4); own.solo2 = phrase(bars.flatMap((b, i) => (i % 2 ? b.events.map((e) => ({ ...e, at: e.at.plus(4 * i) })) : [])), 32); own.solo = phrase(bars.flatMap((b, i) => (i % 2 ? [] : b.events.map((e) => ({ ...e, at: e.at.plus(4 * i) })))), 32); },
    home: () => { const own = tutti("all, home", home, "head spun close", 1, { pace: [1, 0.96] }); own.solo = own.violins.octave(compass[1] < 76 ? -1 : 0); },
    short: () => tutti("all, once more", home, "head close", 0.94, { pace: [1, 0.86] }),
    close: () => { const third = home.minor && rand.chance(0.6) ? "#" : ""; plan.push({ name: "close", bars: 2, heat: 1, key: home.key, over: chords`iv V | i`, pace: [0.82, 0.45], violins: notes`4':1 6:1 5:1/2 2':1/2 ${home.minor ? "7#" : "7"}:1 | 1':4`, seconds: notes`1:1 4:1 2:2 | ${`3${third}`}:4`, violas: notes`6:2 5:2 | 5:4`, low: notes`4,:2 5,:2 | 1,:4`.octave(1), solo: notes(written(placed(home, spelt(`8:1/2 9:1/2 11:1 10:1/8 9:1/8 10:1/8 9:1/8 10:1/8 9:1/8 10:1/8 9:1/8 7${home.minor ? "#" : ""}:1 8:4`), compass, last.solo), home, 4, { beats: 8 })), keys: hand(chords`iv V | i`, home) }); },
  };
  const route = rand.pick("all first major there fifth back held? home close", "bare all there fourth? two home close", "start first fifth largo short back home close", "all two major largo held home close", "start first major there fourth cadenza home close", "bare start back major? largo fifth held home close", "all first fifth two cadenza short close");
  walk(rand, route, rooms);
  return plan;
}

// ---- Passacaglia ----
const GROUNDS = { walks: "1 5 6 3 4 1 5 1", stairs: "1 7 6 5 4 3 5 1", wide: "1 3 4 2 5 6 5 1", fifths: "1 4 7 3 6 2 5 1", sinks: "8 7# 7 6# 6 5 5 1", folly: "1 5 1 7 3 7 5 1", down: "8 7 6 5 6 4 5 1", leaps: "1 -1 0 -2 4 2 5 1" };
/** What a variation is made of: a bar of three, in steps from its first note. */
const FIGURES = { flows: "1:1/2 2:1/2 3:1/2 2:1/2 1:1/2 0:1/2", arches: "1:1/2 3:1/2 5:1/2 6:1/2 5:1/2 3:1/2", limps: "3:3/4 2:1/4 1:3/4 2:1/4 3:1", runs: "1:1/4 2:1/4 3:1/4 4:1/4 5:1/4 4:1/4 3:1/4 2:1/4 1:1/4 0:1/4 1:1/4 2:1/4", knocks: "1:1/2 1:1/4 1:1/4 3:1/2 1:1/2 5:1", leaps: "1:1 6:3/2 5:1/2", sighs: "-:1/2 5:1/2 4:1 3:1", threes: "1:1/3 3:1/3 5:1/3 4:1/3 3:1/3 2:1/3 3:1/3 1:1/3 0:1/3", snaps: "2:1/4 1:3/4 3:1/4 2:3/4 4:1/4 3:3/4", crosses: "1:1/4 5:1/4 3:1/4 5:1/4 1:1/4 5:1/4 3:1/4 5:1/4 2:1/4 5:1/4 3:1/4 5:1/4", calls: "1:1/2 3:1/2 5:1 -:1", late: "-:1/2 1:1 3:1 2:1/2" };
function passacaglia(rand, key) {
  const { notes } = inBars(3), home = around(key), light = around(`${key.split(" ")[0]} ${home.minor ? "major" : "minor"}`), says = GROUNDS[rand.pick(Object.keys(GROUNDS).filter((g) => home.minor || g !== "sinks"))], plan = [];
  const ground = says.split(" ").map((d) => ({ degree: parseInt(d), sharp: d.endsWith("#") ? 1 : 0 })), last = { top: 74, middle: 64, inner: 57 }, RANGE = { top: [65, 86], middle: [57, 77], inner: [48, 67] }, OCT = { top: 4, middle: 4, inner: 3 };
  const bassOf = (k, how) => ground.flatMap(({ degree, sharp }, b) => { let midi = k.midi(degree, 2) + (k.minor ? sharp : 0); if (midi > 50) midi -= 12; return how === "steps" && b < 7 ? [[0, midi], [1, midi + 12], [2, midi]].map(([t, m]) => ({ at: 3 * b + t, long: 1, midi: m })) : how === "sways" ? [{ at: 3 * b, long: 1, midi }, { at: 3 * b + 1, long: 2, midi: midi + (midi < 46 ? 12 : 0) }] : [{ at: 3 * b, long: 2, midi }, { at: 3 * b + 2, long: 1, midi }]; });
  const gait = rand.pick("", "steps", "sways"), CELLS = { long: [[2, 1], [3], [1, 2]], walk: [[1, 1, 1], [3 / 2, 1 / 2, 1]], holds: [[3]] };
  const rhythm = (kind) => Array.from({ length: 8 }, (_, b) => { let t = 3 * b; return (b === 7 ? [2, 1] : rand.pick(CELLS[kind])).map((long) => { const n = { at: t, long }; t += long; return n; }); }).flat();
  /** Eight bars: what each of them is made of, a rhythm or a figure, over the bass, or without it. */
  const turn = (name, heat, what, { k = home, bare = false, above = false, kept = null, liked = {}, how = gait, ...more } = {}) => {
    const bass = bassOf(k, how), roots = harmonise(ground.map((g, b) => ({ at: 3 * b, long: 3, degree: g.degree })), { beats: 24, each: 3, last: [1], used: liked }), rootAt = (t) => roots[Math.min(7, Math.floor(t / 3 + 1e-6))], chord = (t) => k.chord(rootAt(t));
    const there = above ? [] : [["bass", bass]], out = {};
    for (const who of ["top", "middle", "inner"].filter((w) => what[w] || kept?.[w])) {
      const others = there.map(([, l]) => l), [low, high] = RANGE[who], given = { scale: k.all, chord, from: last[who], low, high, width: 10 };
      let line;
      if (kept?.[who]) line = kept[who];
      else if (above && who === "top") line = bass.map((n) => ({ ...n, midi: n.midi + 36 - (n.midi + 36 > 84 ? 12 : 0) }));
      else if (CELLS[what[who]]) line = suspended(rand, against(rand, others, rhythm(what[who]), { ...given, before: there.map(([w]) => (w === "bass" ? bass.at(-1).midi : last[w])), higher: there.filter(([w]) => w !== "bass").map(([, l]) => l) }), others, 0.8);
      else {
        const own = spelt(FIGURES[what[who]]);
        line = sequence(rand, own.map((n) => ({ at: n.at, long: n.long, step: n.degree - own[0].degree })), others, { ...given, times: 7, each: 3 });
        line.push(...at(against(rand, others.map((o) => at(until(o, 24).filter((n) => n.at >= 21), -21)), what[who] === "runs" ? [...steady(1, 1 / 4), { at: 1, long: 2 }] : [{ at: 0, long: 2 }, { at: 2, long: 1 }], { ...given, chord: () => k.chord(1), from: line.at(-1).midi }), 21));
      }
      line = led(line, k, rootAt);
      there.push([who, line]); out[who] = line; last[who] = line.at(-1).midi;
    }
    const say = (l, o) => notes(written(l, k, o, { meter: 3, beats: 24 }));
    plan.push({ name, bars: 8, heat, ...(k !== home && { key: k.key }), ...(!bare && !above && { pedal: say(led(bass, k, rootAt), 2) }), ...Object.fromEntries(Object.entries(out).map(([w, l]) => [w, say(l, OCT[w])])), ...more });
    return out;
  };
  // The tune it is known by: the best of some, and it comes back when nobody waits for it any more.
  let tune = null;
  const theme = () => {
    const bass = bassOf(home, ""), roots = harmonise(ground.map((g, b) => ({ at: 3 * b, long: 3, degree: g.degree })), { beats: 24, each: 3, last: [1] }), rootAt = (t) => roots[Math.min(7, Math.floor(t / 3 + 1e-6))];
    const one = rand.pick([1, 2], [3 / 2, 1 / 2, 1], [1, 1, 1], [2, 1], [1, 3 / 2, 1 / 2]), two = rand.pick([2, 1], [1, 2], [3 / 2, 1 / 2, 1]), beats = [one, two, one, [3], one, two, [1, 1, 1], [2, 1]].flatMap((r, b) => { let t = 3 * b; return r.map((long) => { const n = { at: t, long }; t += long; return n; }); });
    const line = best(5, () => against(rand, [bass], beats, { scale: home.all, chord: (t) => home.chord(rootAt(t)), from: home.midi(5, 4), low: 65, high: 84, width: 6 }), (l) => { const m = l.map((n) => n.midi), top = Math.max(...m); return -2 * m.filter((x) => x === top).length - m.slice(1).filter((x, i) => x === m[i]).length - Math.abs(top - Math.min(...m) - 12) / 2 + (mod(m.at(-1) - home.tonic, 12) === 0 ? 3 : 0) + (m.indexOf(top) > m.length / 2 ? 2 : 0); });
    return { plain: led(line, home, rootAt), graced: led(ornate(rand, line, home.all, { much: 0.5 }), home, rootAt) };
  };
  const f = rand.shuffle(Object.keys(FIGURES).filter((n) => !["runs", "crosses", "threes"].includes(n))), quick = rand.shuffle(["runs", "crosses", "threes"]), NAMED = { flows: "flowing", arches: "in arches", limps: "limping", runs: "running", knocks: "knocking", leaps: "leaping", sighs: "sighing", threes: "in threes", snaps: "snapped", crosses: "over and across", calls: "calling", late: "off the beat" };
  let [i, j] = [0, 0];
  const rooms = {
    bass: () => turn("the bass", 0.38, {}, { how: "" }),
    tune: () => { tune ??= theme(); turn("a tune over it", 0.5, { inner: "long" }, { kept: { top: tune.plain }, how: "" }); },
    slow: () => turn("many held notes", 0.46, { top: "long", middle: "long", inner: "long" }, { liked: { 1: 0.6 } }),
    one: () => { const n = f[i++ % f.length]; turn(NAMED[n], 0.6 + 0.03 * i, { top: n, middle: "long", inner: "long" }); },
    under: () => { const n = f[i++ % f.length]; turn(`${NAMED[n]}, below`, 0.62 + 0.03 * i, { top: "long", middle: n, inner: "long" }); },
    both: () => { const [a, b] = [f[i++ % f.length], f[i++ % f.length]]; turn(`${NAMED[a]} and ${NAMED[b]}`, 0.78, { top: a, middle: b, inner: "walk" }); },
    quick: () => { const n = quick[j++ % 3]; turn(NAMED[n], 0.84, { top: n, middle: "walk", inner: "long" }); },
    deep: () => { const n = quick[j++ % 3]; turn(`${NAMED[n]}, below`, 0.88, { top: "walk", inner: n }, { liked: { 1: 0.4 } }); },
    hush: () => turn("without its bass", 0.4, { top: f[i++ % f.length], middle: "walk" }, { bare: true }),
    high: () => turn("the bass, on top", 0.56, { top: "bass", middle: "walk", inner: "walk" }, { above: true }),
    light: () => { turn(home.minor ? "in the major" : "in the minor", 0.4, { top: "long", middle: "long", inner: "holds" }, { k: light, how: "" }); turn("and it moves", 0.64, { top: f[i++ % f.length], middle: "walk", inner: "long" }, { k: light }); },
    again: () => { tune ??= theme(); turn("the tune, as it is remembered", 0.8, { middle: "flows", inner: "walk" }, { kept: { top: tune.graced }, liked: { 1: 0.5, 5: 0.2 } }); },
    all: () => { turn("all of it", 1, { top: quick[j++ % 3], middle: f[i++ % f.length], inner: "walk" }, { how: "steps", pace: [1, 0.96] }); },
    close: () => { const s = home.minor ? "#" : "", [a, b] = rand.pick([`11:3/2 9:3/2`, "8:3"], ["8:2 9:1", "6:3"]); plan.push({ name: "close", bars: 3, heat: 1, pace: [0.8, 0.45], pedal: notes`4:3 | 5:3 | 1:3`, top: notes(`${a} | 9:1/8 8:1/8 9:1/8 8:1/8 9:1/8 8:1/8 9:1/8 8:1/8 7${s}:2 | 8:3`), middle: notes(`${b} | 8:1 5:2 | 5:3`), inner: notes`6:3 | 2:3 | 3${s}:3` }); },
  };
  const route = rand.pick("bass tune one under? quick hush both light deep again all close", "tune one both hush quick deep light one? all again close", "bass slow one under both? high quick light all again close", "tune under one quick light hush deep both all close", "slow tune one deep high both light quick again all close", "bass one under both quick deep? hush tune light all again close", "bass tune high under quick both hush all light? again close");
  walk(rand, route, rooms);
  return plan;
}

// ---- Invention ----
function invention(rand, key) {
  const k = around(key), { notes } = inBars(4), kind = rand.pick("plain", "canon", "gigue", "plain"), threes = kind === "gigue", theme = subject(rand, { threes, minor: k.minor }), RANGE = [[60, 84], [40, 62]], last = [72, 52], plan = [];
  const hand = (v, shift, over) => placed(k, theme.map(({ sharp, ...n }) => ({ ...n, ...(sharp && !over && { sharp }), degree: (over ? 6 - n.degree : n.degree) + shift })), RANGE[v], last[v]);
  const say = (name, beats, lines, rootAt, heat, more = {}) => { const [a, b] = lines.map((l) => led(l, k, rootAt)); last[0] = a.at(-1).midi; last[1] = b.at(-1).midi; plan.push({ name, bars: beats / 4, heat, right: notes(written(a, k, 4, { beats })), left: notes(written(b, k, 3, { beats })), ...more }); };
  /** One hand has it, and the other goes with it. */
  const said = (name, v, heat, { shift = 0, over = false, alone = false, trill = false, ...more } = {}) => {
    const a = hand(v, shift, over), w = 1 - v, roots = harmonise(a, { beats: 8, each: 2, first: mod(shift, 7) + 1, last: [1, 5, 3, 6, 4] }), rootAt = (t) => roots[Math.min(3, Math.floor(t / 2 + 1e-6))], two = [];
    two[v] = a;
    two[w] = alone ? [{ at: 0, long: 1 / 2, midi: k.midi(1, w ? 3 : 4) }] : suspended(rand, against(rand, [a], free(rand, 8, [a], { busy: 0.75, threes }), { scale: k.all, chord: (t) => k.chord(rootAt(t)), from: last[w], low: RANGE[w][0], high: RANGE[w][1], bass: w === 1, before: [last[v]] }), [a], 0.6);
    if (trill) two[0] = ornate(rand, two[0], k.all, { much: 0.3 });
    say(name, 8, two, rootAt, heat, more);
  };
  /** A bit of it on chord after chord in one hand, the other close behind, or in quarters. */
  const chase = (name, roots, heat, { from = rand.pick(0, 4), each = rand.pick(2, 4), first = rand.pick(0, 1), over = false, ...more } = {}) => {
    const beats = 2 * roots.length, bit = cell(theme, from, from + each).map((n) => ({ ...n, step: over ? -n.step : n.step })), rootAt = (t) => roots[Math.min(roots.length - 1, Math.floor(t / 2 + 1e-6))], two = [];
    const range = (v) => ({ scale: k.all, chord: (t) => k.chord(rootAt(t)), from: last[v], low: RANGE[v][0], high: RANGE[v][1] });
    two[first] = sequence(rand, bit, [], { times: beats / each, each, ...range(first) });
    two[1 - first] = each === 4 || rand.chance(0.5) ? until(sequence(rand, bit, [two[first]], { times: beats / each, each, late: each / 2, ...range(1 - first), bass: first === 0 }), beats) : against(rand, [two[first]], free(rand, beats, [two[first]], { busy: 0.6, threes }), { ...range(1 - first), bass: first === 0 });
    say(name, beats, two, rootAt, heat, more);
  };
  /** Two hands on one line, the second so far behind the first. */
  const canon = (name, heat, { shift = 0, over = false, v = 0, ...more } = {}) => {
    const { late, steps } = heels(theme, 8, (l, s) => l.map((n) => ({ ...n, midi: k.midi(n.degree + s, 4) }))), a = hand(v, shift, over), b = at(hand(1 - v, shift + mod(steps + 3, 7) - 3, over), late), two = [], roots = harmonise(a, { beats: 12, each: 2, first: mod(shift, 7) + 1, last: [1, 5] }), rootAt = (t) => roots[Math.min(5, Math.floor(t / 2 + 1e-6))];
    // (Who began goes on alone with what he has not said yet.)
    const more_ = against(rand, [until(b, 12)], free(rand, 12, [b], { busy: 0.6, from: 8, threes }), { scale: k.all, chord: (t) => k.chord(rootAt(t)), from: a.at(-1).midi, low: RANGE[v][0], high: RANGE[v][1], bass: v === 1 });
    two[v] = [...until(a, 8), ...more_]; two[1 - v] = until(b, 12);
    if (two[1 - v].at(-1).at + two[1 - v].at(-1).long < 12) two[1 - v].at(-1).long = 12 - two[1 - v].at(-1).at;
    say(name, 12, two, rootAt, heat, more);
  };
  const lead = rand.pick(0, 1), rooms = {
    alone: () => { said("one hand", lead, 0.4, { alone: true }); said("the other", 1 - lead, 0.55); },
    said: () => { said("said", lead, 0.56); said("said back", 1 - lead, 0.6); },
    fifth: () => { said("answered", lead, 0.66, { shift: 4 }); said("answered below", 1 - lead, 0.7, { shift: 4 }); },
    major: () => { said(k.minor ? "in the major" : "in the minor", 1 - lead, 0.56, { shift: k.minor ? 2 : 5 }); said("and back", lead, 0.62, { shift: k.minor ? 2 : 5 }); },
    over: () => { said("turned over", lead, 0.66, { over: true }); said("turned over, below", 1 - lead, 0.72, { over: true, shift: 3 }); },
    down: () => chase("downhill", rand.pick(FIFTHS, NEAR), 0.66), up: () => chase("uphill", CLIMBS, 0.84), little: () => chase("in little pieces", [6, 2, 5, 1], 0.38, { each: 2 }), back: () => chase("backs turned", FIFTHS, 0.74, { over: true }),
    canon: (n) => canon(n ? "the other one first" : "one behind the other", 0.8, { v: n ? 1 - lead : lead }), far: () => canon("one behind the other, elsewhere", 0.68, { shift: rand.pick(3, 4), v: rand.pick(0, 1) }), stop: () => { plan.at(-1).gap = 1; },
    home: () => { said("home", 1 - lead, 0.9); said("home, and shaken", lead, 0.96, { trill: true, pace: [1, 0.94] }); },
    close: () => { const s = k.minor ? "#" : ""; plan.push({ name: "close", bars: 2, heat: 0.92, pace: [0.86, 0.5], right: notes(`${rand.pick("11:1/2 10:1/2 9:1/2 8:1/2", "6:1/4 8:1/4 11:1/2 10:1/2 8:1/2", "8:1/4 9:1/4 10:1/4 11:1/4 12:1/2 8:1/2")} 9:1/8 8:1/8 9:1/8 8:1/8 9:1/8 8:1/8 7${s}:1/4 8:1 | 8:4`), left: notes`4,:1 2,:1 5,:3/2 5,,:1/2 | 1,:4` }); },
  };
  const route = rand.pick({
    plain: ["said fifth down little major over up home close", "alone down fifth over little up canon home close", "said little major down back fifth stop home close", "alone fifth major little up over? down home close"],
    canon: ["canon down major far little up canon home close", "alone canon fifth down far over little home close", "canon far little back major up canon close"],
    gigue: ["alone fifth down little over up home close", "said down fifth over back little home close", "alone canon down over little up stop home close"],
  }[kind]);
  walk(rand, route, rooms);
  return { plan, kind };
}

// ---- Air ----
/** Such a melody, over a bass that walks in octaves. */
function aria(rand, key, compass) {
  const meter = rand.pick(4, 4, 3), beats = 8 * meter, home = around(key), near = around(keyAt(home, home.minor ? 3 : 9, home.minor ? "major" : "minor")), { notes } = inBars(meter), plan = [], how = rand.pick("octaves", "walks", "leans"), last = { solo: null, upper: 67, inner: 60, low: 45 };
  const sung = (k, r, from) => placed(k, air(r, { meter, rhythm: r.pick(LONGS[meter]), from, top: 9, leap: 0.7 }).events.map((e) => ({ at: Number(e.at), long: Number(e.dur), degree: e.degree })), compass);
  const A = sung(home, rand, [5, 3, 8]), B = sung(near, rand.fork("other"), [3, 5, 8]);
  /** Eight bars: who sings it, over whom; `like` is how the chords are liked this time. */
  const part = (name, k, tune, heat, { solo = true, second = null, upper = true, bass = how, from = 0, bars = 8, graces = 0, like = {}, trill = false, ...more } = {}) => {
    const roots = harmonise(tune, { beats, each: meter === 4 ? 2 : 3, last: [1], used: { ...(k.minor ? { 2: 0.4 } : { 7: 1 }), 3: 0.2, ...like } }), each = meter === 4 ? 2 : 3, rootAt = (t) => roots[Math.min(roots.length - 1, Math.floor(t / each + 1e-6))], chord = (t) => k.chord(rootAt(t));
    const ground = against(rand, [tune], bass === "leans" ? steady(beats, meter === 4 ? 2 : 1) : steady(beats, 1), { scale: k.all, chord, from: last.low, low: 38, high: 55, bass: true, width: 12 }), low = led(ground, k, rootAt), melody = led(suspended(rand, tune, [low], 0.7), k, rootAt), out = { low };
    if (bass === "octaves") out.low = low.flatMap((n) => [{ ...n, long: 1 / 2 }, { at: n.at + 1 / 2, long: 1 / 2, midi: n.midi + (n.midi < 48 ? 12 : -12) }]);
    if (upper) for (const [who, range] of [["upper", [58, 76]], ["inner", [50, 67]]]) {
      const others = [melody, low, ...(out.upper ? [out.upper] : [])], beat = free(rand, beats, [melody], { busy: who === "upper" ? 0.4 : 0.15 });
      out[who] = led(suspended(rand, against(rand, others, beat, { scale: k.all, chord, from: last[who], low: range[0], high: range[1], higher: [melody, ...(out.upper ? [out.upper] : [])], lower: [low], width: 12 }), others, 0.8), k, rootAt);
    }
    for (const w of ["low", "upper", "inner"]) if (out[w]) last[w] = out[w].at(-1).midi;
    if (solo) out.solo = graces || trill ? ornate(rand, melody, k.all, { much: graces }) : melody;
    if (second === "sings") out.second = melody.map((n) => ({ ...n, midi: n.midi - 12 }));
    else if (second) out.second = led(against(rand, [melody, low], free(rand, beats, [melody], { busy: 0.5 }), { scale: k.all, chord, from: compass[0] + 5, low: compass[0] - 3, high: compass[1] - 5, higher: [melody], lower: [low] }), k, rootAt);
    const cut = (l) => until(l.filter((n) => n.at >= from * meter - 1e-6), beats).map((n) => ({ ...n, at: n.at - from * meter })), OCT = { solo: 4, second: 4, upper: 4, inner: 3, low: 3 };
    plan.push({ name, bars, heat, key: k.key, ...Object.fromEntries(Object.entries(out).map(([w, l]) => [w, notes(written(cut(l), k, OCT[w], { meter, beats: bars * meter }))])), ...more });
  };
  const rooms = {
    before: () => part("before anybody sings", home, A, 0.4, { solo: false, from: 4, bars: 4 }), alone: () => part("the first of it, alone", home, A, 0.36, { upper: false, bass: "leans" }),
    air: () => part("the air", home, A, 0.56), again: () => part("again, with his own notes", home, A, 0.68, { graces: 0.5, trill: true, like: { 1: 0.5 } }),
    other: () => part(home.minor ? "where it is brighter" : "where it is darker", near, B, 0.64), spare: () => part("and without them", near, B, 0.4, { upper: false, graces: 0.4 }), low: () => part("from below", home, A, 0.5, { solo: false, second: "sings", like: { 6: -0.4, 1: 0.5 } }),
    two: () => part("two of them", home, A, 0.82, { second: "goes" }), full: () => part("all of them", home, A, 0.95, { graces: 0.35, trill: true, second: "goes", bass: how === "octaves" ? "octaves" : "walks" }),
    end: () => part("the last of it", home, A, 0.36, { from: 4, bars: 4, graces: 0.3, trill: true, upper: rand.chance(0.5), bass: "leans", pace: [0.9, 0.55] }),
  };
  const route = rand.pick("before air again other full end", "alone air other low? full end", "air other again spare two full end", "before air low other full again? end", "alone other air two? spare full end", "before air other spare full end");
  walk(rand, route, rooms);
  return { plan, meter };
}

const pick = (rand, all) => { const name = rand.pick(Object.keys(all)); return [name, all[name]]; };
/** Four who go together, from the top down. */
const CONSORTS = {
  organ: () => ["principal", "principal", "flute", "pedal"].map((s, v) => organ(s, { pan: [0.25, -0.2, 0.1, 0][v] })), reeds: () => ["reed", "principal", "principal", "pedal"].map((s, v) => organ(s, { pan: [0.25, -0.2, 0.1, 0][v], level: v ? -6 : -8 })),
  harpsichord: () => [0.15, -0.1, 0.05, -0.05].map((pan) => harpsichord({ pan })), strings: () => [violin({ pan: 0.3 }), violin({ pan: -0.25, mute: true }), strings("viola", { pan: -0.1 }), cello({ pan: 0.15 })],
  winds: () => [recorder({ pan: 0.3 }), oboe({ pan: -0.25, level: -7 }), viola({ pan: 0.1 }), bassoon({ pan: -0.1 })], brass: () => [trumpet({ pan: 0.3, level: -8, room: -8 }), horn({ pan: -0.3, room: -8 }), trombone({ pan: 0.15, level: -7, room: -8 }), trombone({ pan: -0.1, level: -6, room: -8 })],
  voices: () => ["soprano", "alto", "tenor", "bass"].map((s, v) => singer(s, { pan: [0.3, -0.3, 0.15, -0.1][v], room: -7, vowel: "a", vibrato: 0.5, scoop: 0.3 })),
};
const SOLOISTS = { violin: [() => violin({ level: -2, octave: 4 }), [62, 93]], oboe: [() => oboe({ level: -3, octave: 4 }), [60, 86]], flute: [() => flute({ level: -3, octave: 4 }), [62, 91]], recorder: [() => recorder({ level: -3, octave: 4 }), [65, 93]], cello: [() => cello({ level: -1, octave: 4 }), [43, 74]], trumpet: [() => trumpet({ level: -6, octave: 4 }), [60, 82]] };
const SINGERS = { oboe: SOLOISTS.oboe, violin: [() => violin({ level: -2, octave: 4 }), [60, 84]], flute: [() => flute({ level: -3, octave: 4 }), [64, 86]], soprano: [() => singer("soprano", { level: -3, octave: 4, vowel: "a", scoop: 0.4 }), [60, 81]], alto: [() => singer("alto", { level: -2, octave: 4, vowel: "a", scoop: 0.4 }), [55, 75]], horn: [() => horn({ level: -3, octave: 4 }), [55, 77]] };
const HALLS = { church: { room: 4.5, size: 1.7, dark: 0.35, top: 0, loud: 3 }, hall: { room: 2.2, size: 1.1, dark: 0.35, top: 0, loud: 3 }, chamber: { room: 1.4, size: 0.8, dark: 0.5, top: 0, loud: 3 } };

export default function baroque(rand) {
  const kind = rand.pick("fugue", "fugue", "concerto", "concerto", "passacaglia", "invention", "air"), key = `${rand.pick(KEYS)} ${rand.chance(0.7) ? "minor" : "major"}`;
  const made = (more, plan) => song({ kind, key, title: `${kind} in ${key}`, ...more }, function* () { yield* plan; });

  if (kind === "fugue") {
    const { voices, plan, kind: sort } = fugue(rand, key), quick = sort === "gigue";
    const [name, who] = pick(rand, quick ? { harpsichord: CONSORTS.harpsichord, organ: CONSORTS.organ, strings: CONSORTS.strings } : sort === "toccata" ? { organ: CONSORTS.organ, reeds: CONSORTS.reeds } : CONSORTS), all = who();
    return made({ title: { toccata: `toccata and fugue in ${key}`, gigue: `fugue in ${key}, as a gigue`, double: `double fugue in ${key}` }[sort] ?? `fugue in ${key}${name === "voices" ? ", sung" : ""}`, bpm: rand.int(...({ gigue: [92, 116], slow: [62, 74] }[sort] ?? [70, 94])), master: HALLS[["organ", "reeds", "brass", "voices"].includes(name) ? "church" : "hall"],
      players: Object.fromEntries(voices.map((v) => [NAMES[v], { ...all[v], octave: OCTAVES[v] }])) }, plan);
  }
  if (kind === "concerto") {
    const [name, [who, compass]] = pick(rand, SOLOISTS), [other, [second]] = pick(rand, Object.fromEntries(Object.entries(SOLOISTS).filter(([n]) => n !== name && n !== "cello" && n !== "trumpet"))), plan = concerto(rand, key, compass), pair = plan.some((p) => p.solo2);
    return made({ title: `concerto for ${name}${pair ? ` and ${other}` : ""} in ${key}`, bpm: rand.int(92, 124), master: { room: 2, size: 1, dark: 0.45, top: -3, loud: 2 }, players: {
      solo: who(), ...(pair && { solo2: { ...second(), pan: -0.3 } }), violins: strings("violin", { level: -5, pan: 0.35, octave: 4 }), seconds: strings("violin", { level: -7, pan: -0.35, octave: 4 }), violas: strings("viola", { level: -9, pan: -0.1, octave: 3 }), low: strings("cello", { level: -6, octave: 2 }), basses: strings("contrabass", { players: 3, level: -4, octave: 1 }), keys: harpsichord({ level: -12, octave: 3 }),
    } }, plan.map((p) => (p.heat > 0.7 && p.low ? { ...p, basses: p.low } : p)));
  }
  if (kind === "passacaglia") {
    const church = rand.chance(0.6), plan = passacaglia(rand, key), name = church ? "passacaglia" : "chaconne";
    return made({ title: `${name} in ${key}`, meter: 3, bpm: rand.int(66, 88), master: HALLS[church ? "church" : "hall"], players: church
      ? { top: organ(rand.pick("principal", "reed"), { octave: 4, pan: 0.2 }), middle: organ("flute", { octave: 4, pan: -0.2 }), inner: organ("principal", { octave: 3, level: -7 }), pedal: organ("pedal", { octave: 2 }) }
      : { top: violin({ octave: 4, pan: 0.2, level: -4 }), middle: rand.pick(() => viola({ octave: 4, pan: -0.25 }), () => oboe({ octave: 4, pan: -0.25, level: -6 }))(), inner: rand.pick(() => lute({ octave: 3, level: -3 }), () => harpsichord({ octave: 3, level: -7 }), () => strings("viola", { octave: 3, level: -8 }))(), pedal: strings("cello", { octave: 2, level: -6 }) } }, plan);
  }
  if (kind === "invention") {
    const { plan, kind: sort } = invention(rand, key), stop = rand.pick("back", "front", "back", "lute"), quick = sort === "gigue";
    return made({ title: `${sort === "canon" ? "canon" : quick ? "gigue" : "invention"} in ${key}`, bpm: rand.int(...(quick ? [88, 112] : [74, 104])), master: HALLS.chamber, players: { right: harpsichord({ octave: 4, pan: 0.12, stop }), left: rand.chance(0.75) ? harpsichord({ octave: 3, pan: -0.12, stop }) : lute({ octave: 3, pan: -0.12, level: -3 }) } }, plan);
  }
  const [name, [who, compass]] = pick(rand, SINGERS), { plan, meter } = aria(rand, key, compass), bowed = rand.chance(0.6);
  return made({ title: `air for ${name} in ${key}`, meter, bpm: rand.int(...(meter === 3 ? [58, 76] : [50, 66])), master: HALLS.hall, players: {
    solo: who(), second: { ...rand.pick(() => viola({ level: -5 }), () => cello({ level: -4 }), () => recorder({ level: -6 }))(), octave: 4, pan: -0.25 }, upper: bowed ? strings("violin", { level: -10, octave: 4, pan: 0.3 }) : organ("flute", { level: -12, octave: 4, pan: 0.2 }), inner: bowed ? strings("viola", { level: -10, octave: 3, pan: -0.3 }) : organ("flute", { level: -12, octave: 3, pan: -0.2 }), low: rand.pick(() => cello({ level: -5, octave: 3 }), () => strings("contrabass", { level: -5, octave: 3, players: 3 }), () => lute({ level: -2, octave: 3 }))(),
  } }, plan);
}
