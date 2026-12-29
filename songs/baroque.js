// Baroque. One idea, and all the rest made of it by rule. Four kinds: a fugue
// that is one, a concerto, a passacaglia on eight bars of bass, and an
// invention for two hands.
import { song, inBars, join, pitches, subject, against, harmonise, written, readKey } from "../music/index.js";
import { harpsichord, organ, strings, violin, oboe, flute, cello } from "../players/index.js";

const mod = (x, n) => ((x % n) + n) % n;
const KEYS = ["c", "d", "e", "f", "g", "a", "b"];

/** Everything about a key that writing in it needs. The seventh is raised where a line climbs home or a chord is the fifth's. */
function around(key) {
  const own = readKey(key);
  const minor = own.scale[2] === 3;
  const raised = minor ? own.scale.map((s) => (s === 10 ? 11 : s)) : own.scale;
  return { ...own, minor, all: pitches(own), strict: pitches({ tonic: own.tonic, scale: raised }),
    midi: (degree, octave) => 12 * (octave + 1) + own.tonic + own.scale[mod(degree - 1, 7)] + 12 * Math.floor((degree - 1) / 7),
    chord: (root) => [0, 2, 4].map((k) => mod(own.tonic + (minor && (root === 5 || root === 7) ? raised : own.scale)[mod(root - 1 + k, 7)], 12)) };
}
/** Whatever leads home is raised: a seventh that steps up to the first, or stands in the chord of the fifth. */
const led = (line, k, rootAt) => (k.minor ? line.map((n, i, all) => {
  const is = mod(n.midi - k.tonic, 12), next = all[i + 1];
  return is === 10 && (rootAt(n.at) === 5 || rootAt(n.at) === 7 || (next && next.midi - n.midi === 2)) ? { ...n, midi: n.midi + 1 } : n;
}) : line);

/** A rhythm for whoever is free: he moves where the others hold. */
function free(rand, beats, others, { busy = 0.5, from = 0 } = {}) {
  const out = [];
  for (let t = from; t < beats - 1e-6;) {
    const moving = others.some((o) => o.filter((n) => n.at >= t - 1e-6 && n.at < t + 1 - 1e-6).length > 1);
    const cell = rand.chance(moving ? busy * 0.45 : busy + 0.25) ? rand.pick([1 / 2, 1 / 2], [1 / 2, 1 / 2], [1 / 2, 1 / 4, 1 / 4], [1 / 4, 1 / 4, 1 / 2]) : beats - t >= 2 && rand.chance(0.35) ? rand.pick([2], [3 / 2, 1 / 2]) : [1];
    for (const long of cell) { if (t >= beats - 1e-6) break; const n = Math.min(long, beats - t); out.push({ at: t, long: n }); t += n; }
  }
  return out;
}

// ---- Fugue ----
const RANGES = [[60, 81], [55, 74], [48, 67], [36, 57]];
function fugue(rand, key) {
  const k = around(key);
  const { notes } = inBars(4);
  const theme = subject(rand);
  const names = ["soprano", "alto", "tenor", "bass"];
  const order = rand.pick([1, 0, 2, 3], [2, 1, 0, 3], [0, 1, 2, 3], [3, 2, 1, 0]);
  /** The subject in a voice: moved, answered, turned over; where that voice sings. */
  const said = (voice, { shift = 0, answer = false, over = false, late = 0 } = {}) => {
    let line = theme.map((n) => ({ ...n, at: n.at + late, degree: over ? 6 - n.degree : n.degree }));
    // (The answer: a fifth up, but what was the fifth at its head becomes the first.)
    if (answer) line = line.map((n) => ({ ...n, degree: n.degree + (n.at - late < 1 && n.degree === 5 ? 3 : 4) }));
    line = line.map((n) => ({ ...n, degree: n.degree + shift }));
    const [low, high] = RANGES[voice];
    const put = (oct) => line.map((n) => ({ ...n, midi: k.midi(n.degree, oct) }));
    return [2, 3, 4, 5].map(put).reduce((a, b) => { const off = (x) => x.reduce((s, n) => s + Math.max(0, low - n.midi) + Math.max(0, n.midi - high), 0); return off(b) < off(a) ? b : a; });
  };
  const last = RANGES.map(([a, b]) => Math.round((a + b) / 2));
  const parts = [[], [], [], []];
  const plan = [];
  /** So many bars: who has the subject, who is there besides, over which chords. */
  const scene = (name, bars, entries, there, { heat = 0.6, busy = 0.5, pedal = null, roots = null, end = [1, 5, 6, 4], pace = 1 } = {}) => {
    const beats = 4 * bars, lines = [null, null, null, null], was = [...last];
    for (const { voice, ...how } of entries) lines[voice] = said(voice, how);
    const heard = entries.flatMap(({ voice }) => lines[voice]).map((n) => ({ ...n }));
    const under = roots ?? harmonise(heard, { beats, each: 2, first: heard[0] ? mod(heard[0].degree - 1, 7) + 1 : 1, last: end });
    const rootAt = (t) => under[Math.min(under.length - 1, Math.floor(t / 2 + 1e-6))];
    if (pedal) lines[3] = [{ at: 0, long: beats, midi: k.midi(pedal, 2) }];
    // The bass first of those who are free, then from the top down.
    for (const v of [3, 0, 1, 2].filter((v) => there.includes(v) && !lines[v])) {
      const others = lines.filter(Boolean);
      const rhythm = free(rand, beats, others, { busy });
      const line = against(rand, others, rhythm, { scale: k.all, chord: (t) => k.chord(rootAt(t)).map((p) => (k.minor && p === mod(k.tonic + 11, 12) ? mod(k.tonic + 10, 12) : p)), from: last[v], low: RANGES[v][0], high: RANGES[v][1], bass: v === 3, before: lines.map((l, w) => (l ? was[w] : null)).filter((_, w) => lines[w]), higher: lines.filter((l, w) => l && w < v), lower: lines.filter((l, w) => l && w > v) });
      lines[v] = line;
    }
    lines.forEach((l, v) => {
      if (!l) return;
      l = led(l, k, rootAt);
      last[v] = l.at(-1).midi;
      parts[v].push({ from: plan.reduce((n, p) => n + 4 * p.bars, 0), line: l });
      lines[v] = notes(written(l, k, v === 3 ? 2 : v === 2 ? 3 : 4, { beats }));
    });
    plan.push({ name, bars, heat, pace, lines });
  };
  const all = [0, 1, 2, 3];
  order.forEach((voice, i) => scene(i ? `${names[voice]} answers` : `${names[voice]} alone`, 2, [{ voice, answer: i % 2 === 1 }], order.slice(0, i + 1), { heat: 0.42 + 0.1 * i, busy: 0.4 }));
  /** Between entries: the subject's tail, a step lower each bar round the circle of fifths. */
  const episode = (name, who, roots, heat) => scene(name, 4, [], who, { heat, busy: 0.7, roots });
  const [a, b, c, d] = rand.shuffle(all);
  episode("round the fifths", rand.shuffle(all).slice(0, 3), [1, 4, 7, 3, 6, 2, 5, 1], 0.5);
  scene("in the major", 2, [{ voice: a, shift: 2 }], [a, b, c], { heat: 0.56, end: [3, 7, 1] });
  scene("and its fifth", 2, [{ voice: b, shift: 6 }], all, { heat: 0.62, end: [7, 3, 5] });
  episode("downhill", [b, c, d].sort(), [3, 6, 2, 5, 1, 4, 2, 5], 0.5);
  scene("upside down", 2, [{ voice: c, over: true }], [a, c, d], { heat: 0.55 });
  scene("upside down", 2, [{ voice: d, over: true, shift: 3 }], all, { heat: 0.66, end: [4, 1, 2, 5] });
  episode("gathering", all, [4, 7, 3, 6, 2, 5, 5, 5], 0.72);
  // On its own heels: a bar after, over a held fifth.
  scene("on its own heels", 3, [{ voice: 0 }, { voice: 2, late: 4, shift: rand.pick(0, 0, -3) }], [0, 1, 2], { heat: 0.82, pedal: 5, end: [5, 1] });
  scene("home", 2, [{ voice: 3 }], all, { heat: 0.95, busy: 0.6, end: [5, 1] });
  scene("home", 2, [{ voice: 0 }], all, { heat: 1, busy: 0.6, end: [5, 1] });
  // The close: four, five, one, slower, and a last chord that is major whatever came before.
  const close = [0, 1, 2, 3].map((v) => {
    const roots = [4, 2, 5, 5], chord = (t) => k.chord(roots[Math.min(3, Math.floor(t / 2))]);
    return { v, chord, roots };
  });
  const lines = [];
  for (const v of [3, 0, 1, 2]) {
    const rhythm = v === 3 ? [0, 2, 4, 6].map((at) => ({ at, long: 2 })) : [{ at: 0, long: 1 }, { at: 1, long: 1 }, { at: 2, long: 1.5 }, { at: 3.5, long: 0.5 }, { at: 4, long: v ? 2 : 1.5 }, ...(v ? [] : [{ at: 5.5, long: 0.5 }]), { at: 6, long: 2 }];
    const line = led(against(rand, lines, rhythm, { scale: k.all, chord: (t) => close[v].chord(t).map((p) => (k.minor && p === mod(k.tonic + 11, 12) ? mod(k.tonic + 10, 12) : p)), from: last[v], low: RANGES[v][0], high: RANGES[v][1], bass: v === 3, before: [3, 0, 1, 2].slice(0, lines.length).map((w) => last[w]), higher: lines.filter((_, i) => [3, 0, 1, 2][i] < v) }), k, (t) => close[v].roots[Math.min(3, Math.floor(t / 2))]);
    const [low, high] = RANGES[v], end = [k.midi(1, 2), k.midi(1, 5), k.midi(5, 4), k.midi(3, 4) + (k.minor ? 1 : 0)][[3, 0, 1, 2].indexOf(v)];
    let to = end; while (to > high) to -= 12; while (to < low) to += 12;
    line.push({ at: 8, long: 4, midi: to });
    lines.push(line);
    close[v].line = notes(written(line, k, v === 3 ? 2 : v === 2 ? 3 : 4, { beats: 12 }));
  }
  plan.push({ name: "close", bars: 3, heat: 0.95, pace: [0.94, 0.5], lines: close.map((c) => c.line) });
  return { names, plan, parts };
}

// ---- Concerto ----
/** A figure of the soloist's on a chord: four to a beat, by degrees over its root. */
const FIGURES = [[0, 2, 4, 2], [0, 4, 2, 4], [7, 4, 2, 4], [0, 1, 2, 4], [4, 2, 0, 2], [7, 6, 5, 4], [2, 1, 0, 2], [0, 7, 4, 7]];
function concerto(rand, key) {
  const { notes, chords } = inBars(4);
  const bar = (list) => list.map(([d, n]) => `${d}:${spell(n)}`).join(" ");
  const spell = (x) => (Number.isInteger(x) ? `${x}` : `${x * 4}/4`);
  // The ritornello: a head of broken chord, bars down the circle of fifths, a close.
  const head = rand.pick([[1, 1 / 2], [1, 1 / 2], [5, 1 / 2], [5, 1 / 2], [8, 1], [5, 1 / 2], [3, 1 / 2]], [[8, 1], [5, 1 / 2], [8, 1 / 2], [10, 1], [8, 1 / 2], [5, 1 / 2]], [[1, 1 / 2], [3, 1 / 4], [5, 1 / 4], [8, 1 / 2], [5, 1 / 2], [10, 1 / 2], [8, 1 / 2], [5, 1]]);
  const turn = rand.pick([0, 1, 2, 4], [4, 2, 1, 0], [2, 4, 2, 0]);
  const spun = [4, 7, 3, 6].map((r) => bar([0, 1].flatMap(() => turn.map((t) => [r + t, 1 / 2]))));
  const close = rand.pick("9:1/2 8:1/2 7:1/2 6:1/2 5:1 7:1 | 8:3 -:1", "6:1 9:1 5:1/2 9:1/2 7:1 | 8:3 -:1", "4:1/2 6:1/2 9:1/2 8:1/2 7:1 9:1 | 8:3 -:1");
  const tutti = notes(`${bar(head)} | ${bar(head.map(([d, n]) => [d + rand.pick(0, 1), n]))} | ${spun.join(" | ")} | ${close}`);
  const second = notes(`${bar(head.map(([d, n]) => [d - 2, n]))} | 3:1 5:1 5:1 3:1 | ${[4, 7, 3, 6].map((r) => `${r + 2}:2 ${r + 4}:1 ${r + 2}:1`).join(" | ")} | 4:2 5:1 4:1 | 3:3 -:1`);
  const way = chords`i | i | iv | vii | III | VI | iv V | i`;
  const walk = notes`1:1/2 1:1/2 3:1/2 1:1/2 5:1/2 3:1/2 1:1/2 -2:1/2 | 1:1/2 1:1/2 3:1/2 1:1/2 5,:1/2 5,:1/2 7,:1/2 5,:1/2 | 4,:1/2 4,:1/2 6,:1/2 4,:1/2 1:1/2 6,:1/2 4,:1/2 6,:1/2 | 7,:1/2 7,:1/2 2:1/2 7,:1/2 4:1/2 2:1/2 7,:1/2 2:1/2 | 3,:1/2 3,:1/2 5,:1/2 3,:1/2 7,:1/2 5,:1/2 3,:1/2 5,:1/2 | 6,:1/2 6,:1/2 1:1/2 6,:1/2 3:1/2 1:1/2 6,:1/2 1:1/2 | 4,:1 2:1 5,:1 5,:1 | 1:3 -:1`;
  /** Eight bars of the soloist, a figure to a beat on each chord, then a scale to where the band comes in. */
  const solo = (figures, roots, up) => notes([...roots.map((r, b) => {
    const base = r + up - (r > 4 ? 7 : 0);
    return [0, 1, 2, 3].map((t) => figures[(b + t) % figures.length].map((x) => `${base + x}:1/4`).join(" ")).join(" ");
  }), `${[8, 7, 6, 5, 4, 3, 2, 1].map((d) => `${d + 7}:1/4`).join(" ")} 2':1!  1':1`].join(" | "));
  const FIFTHS = [1, 4, 7, 3, 6, 2, 5];
  const figs = () => rand.shuffle(FIGURES).slice(0, 2);
  const under = (roots) => ({ way: chords(roots.map((r) => ["i", "ii", "III", "iv", "V", "VI", "VII"][r - 1]).join(" | ")) });
  const knocks = (w) => w.struck("x---x---x---x---").short(0.5);
  const plan = [];
  const band = (extra) => ({ violins: tutti, seconds: second, low: walk, ...extra });
  plan.push({ name: "all", bars: 8, heat: 0.9, over: way, ...band(), keys: way });
  const s1 = [...FIFTHS], w1 = under([...s1, 5]).way;
  plan.push({ name: "alone", bars: 8, heat: 0.55, over: w1, solo: solo(figs(), s1, 7), keys: w1, low: w1.roots().octave(0) });
  plan.push({ name: "all, in the major", bars: 4, heat: 0.85, over: way.take(16), ...Object.fromEntries(Object.entries(band()).map(([w, l]) => [w, l.take(8).up(2).loop(8).and(l.skip(24).events)])), keys: chords`III | III | VII | III` });
  const s2 = [3, 6, 2, 5, 1, 4, 5], w2 = under([...s2, 5]).way;
  plan.push({ name: "alone", bars: 8, heat: 0.6, over: w2, solo: solo(figs(), s2, 7), keys: w2, violins: knocks(w2), low: w2.roots() });
  plan.push({ name: "all, on the fifth", bars: 8, heat: 0.88, over: way, shift: 4, ...band(), keys: way });
  const s3 = [1, 6, 4, 2, 5, 5, 5], w3 = under([...s3, 5]).way;
  plan.push({ name: "over a held fifth", bars: 8, heat: 0.72, over: w3, solo: solo([FIGURES[1], FIGURES[7]], s3, 7), keys: w3, violins: knocks(w3), seconds: knocks(w3), low: notes`5,:16 | 5,:16`.take(32) });
  plan.push({ name: "all, home", bars: 8, heat: 1, over: way, ...band({ solo: tutti.octave(1) }), keys: way, pace: [1, 0.94] });
  plan.push({ name: "close", bars: 2, heat: 1, over: chords`iv V | i`, pace: [0.86, 0.5], violins: notes`4:1 6:1 5:1/2 9:1/2 7:1 | 8:4`, seconds: notes`1:1 4:1 2:2 | 3:4`, low: notes`4,:2 5,:2 | 1,:4`, solo: notes`8:1 11:1 9:1 7:1 | 8:4`, keys: chords`iv V | i` });
  return plan;
}

// ---- Passacaglia ----
function passacaglia(rand, key) {
  const k = around(key);
  const { notes } = inBars(3);
  // Eight bars of bass that go home: down, and up to the fifth.
  const ground = rand.pick([1, 5, 6, 3, 4, 1, 5, 1], [1, 7, 6, 5, 4, 3, 5, 1], [1, 3, 4, 2, 5, 6, 5, 1], [1, 4, 7, 3, 6, 2, 5, 1]);
  const lowBass = (b) => k.midi(ground[b] > 5 ? ground[b] - 7 : ground[b], 2);
  const bass = ground.flatMap((_, b) => [{ at: 3 * b, long: 2, midi: lowBass(b) }, { at: 3 * b + 2, long: 1, midi: lowBass(b) }]);
  const roots = harmonise(ground.map((d, b) => ({ at: 3 * b, long: 3, degree: d })), { beats: 24, each: 3, last: [1] });
  const rootAt = (t) => roots[Math.min(7, Math.floor(t / 3 + 1e-6))];
  const chord = (t) => k.chord(rootAt(t)).map((p) => (k.minor && p === mod(k.tonic + 11, 12) ? mod(k.tonic + 10, 12) : p));
  const cells = { long: [[2, 1], [3], [1, 2]], walk: [[1, 1, 1], [3 / 2, 1 / 2, 1]], eighths: [[1 / 2, 1 / 2, 1 / 2, 1 / 2, 1 / 2, 1 / 2]], limp: [[3 / 4, 1 / 4, 3 / 4, 1 / 4, 3 / 4, 1 / 4]], run: [Array(12).fill(1 / 4)], off: [[1 / 2, 1, 1, 1 / 2], [1 / 2, 1, 1 / 2, 1]] };
  const rhythm = (kind) => { const out = []; for (let b = 0; b < 8; b++) { let t = 3 * b; for (const long of b === 7 && kind !== "long" ? [1, 2] : rand.pick(cells[kind])) { out.push({ at: t, long }); t += long; } } return out; };
  const last = { top: 74, middle: 64, inner: 57, bass: lowBass(7) };
  const part = (who, others, kind, low, high) => led(against(rand, others.map(([, l]) => l), rhythm(kind), { scale: k.all, chord, from: last[who], low, high, before: others.map(([w]) => last[w]), higher: others.filter(([w]) => w !== "bass").map(([, l]) => l) }), k, rootAt);
  const say = (l, oct) => notes(written(l, k, oct, { meter: 3, beats: 24 }));
  const plan = [];
  const turn = (name, heat, kinds, { low = bass, ...more } = {}) => {
    const there = [["bass", bass]];
    const add = (who, kind, low, high) => { if (!kind) return null; const l = part(who, there, kind, low, high); there.push([who, l]); return l; };
    const top = add("top", kinds[0], 67, 86), middle = add("middle", kinds[1], 58, 76), inner = add("inner", kinds[2], 48, 66);
    for (const [who, l] of there) if (who !== "bass") last[who] = l.at(-1).midi;
    plan.push({ name, bars: 8, heat, pedal: say(low, 2), top: top && say(top, 4), middle: middle && say(middle, 4), inner: inner && say(inner, 3), ...more });
  };
  turn("the bass", 0.4, []);
  turn("one over it", 0.48, ["long", null, "long"]);
  turn("walking", 0.56, ["walk", "long", "long"]);
  turn("off the beat", 0.62, ["off", "walk", "long"]);
  turn("in eighths", 0.7, ["eighths", "long", "walk"]);
  turn("limping", 0.76, ["walk", "limp", "long"]);
  turn("without its bass", 0.45, ["eighths", "walk", null], { pedal: null });
  turn("running", 0.86, ["run", "walk", "long"]);
  turn("running below", 0.92, ["walk", "run", "walk"]);
  turn("all of it", 1, ["run", "eighths", "walk"], { pace: [1, 0.96] });
  plan.push({ name: "close", bars: 3, heat: 1, pace: [0.8, 0.45], pedal: notes`4:3 | 5:3 | 1:3`, top: notes`11:3/2 9:3/2 | 8:2 7#:1 | 8:3`, middle: notes`8:3 | 5:3 | 5:3`, inner: notes`6:3 | 2:3 | 3${k.minor ? "#" : ""}:3` });
  return plan;
}

// ---- Invention ----
function invention(rand, key) {
  const k = around(key), { notes } = inBars(4);
  const theme = subject(rand);
  const RANGE = [[60, 84], [40, 62]];
  const last = [72, 52];
  const plan = [];
  const hand = (v, shift, over) => { const line = theme.map((n) => ({ ...n, degree: (over ? 6 - n.degree : n.degree) + shift })); const [low, high] = RANGE[v]; return [2, 3, 4, 5].map((o) => line.map((n) => ({ ...n, midi: k.midi(n.degree, o) }))).reduce((a, b) => { const off = (x) => x.reduce((s, n) => s + Math.max(0, low - n.midi) + Math.max(0, n.midi - high), 0); return off(b) < off(a) ? b : a; }); };
  const both = (name, entries, heat, how = {}) => {
    const lines = entries.map(({ v, shift = 0, over = false }) => {
      const a = hand(v, shift, over);
      const roots = harmonise(a, { beats: 8, each: 2, first: mod(a[0].degree - 1, 7) + 1, last: [1, 5, 3, 6, 4] }), rootAt = (t) => roots[Math.min(3, Math.floor(t / 2 + 1e-6))];
      const w = 1 - v;
      const b = against(rand, [a], free(rand, 8, [a], { busy: 0.75 }), { scale: k.all, chord: (t) => k.chord(rootAt(t)).map((p) => (k.minor && p === mod(k.tonic + 11, 12) ? mod(k.tonic + 10, 12) : p)), from: last[w], low: RANGE[w][0], high: RANGE[w][1], bass: w === 1, before: [last[v]] });
      const two = []; two[v] = led(a, k, rootAt); two[w] = led(b, k, rootAt);
      last[0] = two[0].at(-1).midi; last[1] = two[1].at(-1).midi;
      return two;
    });
    const say = (v) => join(lines.map((two) => notes(written(two[v], k, v ? 3 : 4, { beats: 8 }))));
    plan.push({ name, bars: 2 * entries.length, heat, right: say(0), left: say(1), ...how });
  };
  both("said", [{ v: 0 }, { v: 1 }], 0.6);
  both("answered", [{ v: 0, shift: 4 }, { v: 1, shift: 4 }], 0.68);
  both("in the major", [{ v: 1, shift: 2 }, { v: 0, shift: 2 }], 0.6);
  both("turned over", [{ v: 0, over: true }, { v: 1, over: true, shift: 3 }], 0.7);
  both("downhill", [{ v: 0, shift: 3 }, { v: 1, shift: 2 }, { v: 0, shift: 1 }, { v: 1 }], 0.78);
  both("home", [{ v: 1 }, { v: 0 }], 0.92, { pace: [1, 0.92] });
  plan.push({ name: "close", bars: 2, heat: 0.9, pace: [0.85, 0.5], right: notes`11:1/2 10:1/2 9:1/2 8:1/2 7#:1 9:1 | 8:4`, left: notes`4,:2 5,:2 | 1,:4` });
  return plan;
}

export default function baroque(rand) {
  const kind = rand.pick("fugue", "concerto", "passacaglia", "invention");
  const minor = rand.chance(0.7);
  const key = `${rand.pick(KEYS)} ${minor ? "minor" : "major"}`;
  const about = { kind, key, title: `${kind} in ${key}` };

  if (kind === "fugue") {
    const { names, plan } = fugue(rand, key);
    const pipes = rand.chance(0.55), plucked = !pipes && rand.chance(0.5);
    const who = (v) => (pipes ? organ(["principal", "principal", "flute", "pedal"][v], { pan: [0.25, -0.2, 0.1, 0][v] }) : plucked ? harpsichord({ pan: [0.15, -0.1, 0.05, -0.05][v] }) : [violin({ pan: 0.3 }), violin({ pan: -0.25, mute: true }), strings("viola", { pan: -0.1 }), cello({ pan: 0.15 })][v]);
    return song({ ...about, bpm: rand.int(70, 92), players: Object.fromEntries(names.map((n, v) => [n, { ...who(v), octave: v === 3 ? 2 : v === 2 ? 3 : 4 }])), master: { room: pipes ? 4.5 : 2.2, size: pipes ? 1.7 : 1.1, dark: 0.35, top: 0, loud: 3 } }, function* () {
      for (const { lines, ...p } of plan) yield { ...p, ...Object.fromEntries(names.map((n, v) => [n, lines[v]])) };
    });
  }
  if (kind === "concerto") {
    const plan = concerto(rand, key);
    return song({ ...about, bpm: rand.int(96, 122), players: {
      solo: rand.pick([violin({ level: -2, octave: 4 }), violin({ level: -2, octave: 4 }), oboe({ level: -3, octave: 4 }), flute({ level: -3, octave: 4 })]),
      violins: strings("violin", { level: -5, pan: 0.35, octave: 4 }), seconds: strings("violin", { level: -7, pan: -0.35, octave: 4 }), low: strings("cello", { level: -6, octave: 3 }), basses: strings("contrabass", { players: 3, level: -4, octave: 2 }), keys: harpsichord({ level: -13, octave: 3 }),
    }, master: { room: 2, size: 1, dark: 0.45, top: -3, loud: 2 } }, function* () {
      for (const { shift, ...p } of plan) {
        const said = shift ? Object.fromEntries(Object.entries(p).map(([w, x]) => [w, x?.up ? x.up(w === "low" ? shift - 7 : -3) : x])) : p;
        yield { ...said, basses: said.low };
      }
    });
  }
  if (kind === "passacaglia") {
    const plan = passacaglia(rand, key);
    return song({ ...about, meter: 3, bpm: rand.int(66, 84), players: { top: organ("principal", { octave: 4, pan: 0.2 }), middle: organ("flute", { octave: 4, pan: -0.2 }), inner: organ("principal", { octave: 3, level: -7 }), pedal: organ("pedal", { octave: 2 }) }, master: { room: 5, size: 1.8, dark: 0.35, top: 0, loud: 3 } }, function* () { yield* plan; });
  }
  const plan = invention(rand, key);
  return song({ ...about, bpm: rand.int(76, 104), players: { right: harpsichord({ octave: 4, pan: 0.12 }), left: harpsichord({ octave: 3, pan: -0.12 }) }, master: { room: 1.4, size: 0.8, dark: 0.5, top: 0, loud: 3 } }, function* () { yield* plan; });
}
