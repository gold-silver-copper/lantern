// Breakcore. A break is played once by a small kit, taped, and then cut: every
// edit below is an ordinary function from a piece of tape to a piece of tape.
// A way of cutting two bars is kept and said again like a riff. Over it, a tune
// one could whistle at half its speed.
import { song, chords, hits, tape, join, stack, rest, tune, answers, notes, RHYTHMS } from "../music/index.js";
import { acid, bell, clean, drums, haze, lead, musicbox, pluck, reese, stab, sub808, supersaw, sweeps, voice } from "../players/index.js";

const BREAKS = [
  hits({ kick: "X-x-------xx---- X-x-------x-----", snare: "----X--o-o--X--o -o--X--o-o----X-", ride: "x-x-x-x-x-x-x-x-" }),
  hits({ kick: "X--x--x---x----- X-x---x--x------", snare: "----X--o----X--o ----X--o-o--X-oo", hat: "x-xxx-x-x-xxx-x-", open: "---------------- --------------x-" }),
  hits({ kick: "X-----x-x-x----- X-----x---xx----", snare: "----X-o--o--X--- o---X--o-o--X-X-", ride: "x---x---x---x---", hat: "--x---x---x---x-" }),
  hits({ kick: "X-x---x---xx---- X-x-------x--x--", snare: "----X--o-o-oX--o --o-X--o-o--X-o-", hat: "x-x-x-x-x-x-x-x-", crash: "x--------------- ----------------" }),
];

const KINDS = {
  // Broken-hearted: big chords, a bell, and the break in pieces.
  melodic: {
    bpm: [168, 182], keys: ["minor", "dorian", "major"], rhythms: RHYTHMS.sung, wild: 0.45,
    ways: [chords`VI7 | VII | v7 | i7`, chords`i9 | VI7 | III | VII`, chords`iv7 | v7 | i9 | VI7`, chords`IV7 | V | iii7 | vi7`],
    tune: (r) => r.pick([bell("glass", { level: 0 }), pluck({ level: -2, octave: 4, bright: 0.7 }), supersaw({ level: -4, open: 6500 })]), low: () => reese({ level: -7, open: 800 }),
  },
  // Sugar at 200: a square wave, major, and no mercy.
  sugar: {
    bpm: [192, 206], keys: ["major", "lydian", "major"], rhythms: RHYTHMS.quick, wild: 0.6,
    ways: [chords`IV | V | iii | vi`, chords`I | V | vi | IV`, chords`vi | IV | V | I`],
    tune: () => lead({ level: -4, shape: "square", voices: 3, detune: 0.004, open: 5200 }), low: () => reese({ level: -8, open: 1400, detune: 0.004 }),
  },
  // Cold rooms and kicks through too much of everything.
  dark: {
    bpm: [174, 190], keys: ["phrygian", "minor", "harmonic", "hijaz"], rhythms: RHYTHMS.broad, wild: 0.7,
    ways: [chords`i | II | i | VII`, chords`i | VI | iv | II`, chords`i | i | II | v`],
    tune: (r) => r.pick([voice("oo", { choir: true, level: -3 }), bell("dark", { level: 0 }), clean({ level: -2 })]), low: (r) => r.pick(reese({ level: -5, open: 1100, drive: 4 }), acid({ level: -4, res: 0.9, drive: 3.4 })),
  },
  // Off beats and sound-system bass, at twice the speed anyone asked for.
  ragga: {
    bpm: [172, 184], keys: ["minor", "dorian", "phrygian"], rhythms: RHYTHMS.sparse, wild: 0.5,
    ways: [chords`i | VII | i | VII`, chords`i | iv | i | v`, chords`i | VII | VI | VII`],
    tune: (r) => voice(r.pick("eh", "ah", "oh"), { level: -3, echo: -11 }), low: () => sub808({ level: -7, drive: 1.6, ring: 3, grit: 0.8 }), skank: true,
  },
};

// ---- The knife ----
/** Its first moment over and over, each so many semitones on. */
const climb = (cut, times, semis) => join(Array.from({ length: times }, (_, i) => cut.take(cut.len.over(times)).pitch(semis * i)));
const half = (cut) => cut.take(cut.len.over(2));
const EDITS = [
  (cut) => cut.again(2), (cut) => cut.again(3), (cut) => cut.again(4), (cut) => cut.again(6), (cut) => cut.reverse(),
  (cut) => join(half(cut), half(cut).reverse()), (cut) => climb(cut, 4, 2), (cut) => climb(cut, 6, -1.5), (cut) => climb(cut, 3, 5),
  (cut) => cut.pitch(-5), (cut) => cut.pitch(7), (cut) => half(cut).lasting(cut.len), (cut) => cut.slow(3, 0.04), (cut) => cut.crush(12), (cut) => half(cut).crush(20).again(1).lasting(cut.len),
];
/** Two bars cut: each half beat left alone, taken from elsewhere or edited. The first and third beat stay where they were. */
function cutting(loop, wild, rand) {
  const cuts = loop.slices(loop.len.times(2).n);
  return join(Array.from({ length: 16 }, (_, i) => {
    const own = cuts[i % cuts.length];
    if (i % 8 === 0) return own;
    if (i % 8 === 2) return rand.chance(wild * 0.3) ? own.again(2) : own;
    if (!rand.chance(wild)) return own;
    return rand.pick(EDITS)(rand.chance(0.6) ? rand.pick(cuts) : own);
  }));
}
/** Its bars from one to another replaced. */
const but = (line, from, part) => join(line.take(from), part, line.skip(from + Number(part.len)));
/** Eight bars of a way of cutting: said, said, said with another end, and broken off. */
function said(loop, wild, rand, up) {
  const [a, b] = [cutting(loop, wild, rand), cutting(loop, Math.min(1, wild + 0.25), rand)];
  return join(a, but(a, 6, b.slice(6)), a, b.take(4), rush(loop, up));
}
/** A bar that runs faster and faster into the next: 2, 3, 4, 6. */
const rush = (loop, up) => join([2, 3, 4, 6].map((n, i) => climb(loop.slice(1, 2), n, up).pitch(up * i)));

export default function breakcore(rand) {
  const kind = rand.pick(Object.keys(KINDS));
  const k = KINDS[kind];
  const loop = tape(rand.pick(BREAKS), "break", { bpm: rand.int(134, 150), worn: rand.between(0.3, 0.8), room: rand.between(0.15, 0.35) });
  const other = tape(rand.pick(BREAKS), "break", { bpm: rand.int(112, 126), worn: 0.9, room: 0.5 });
  const way = rand.pick(k.ways);
  const theme = tune(rand, way, { rhythms: k.rhythms, middle: 5, form: rand.pick("aaba", "aabc", "abac"), leap: 0.3 });
  const fast = answers(rand, theme, way, { step: 1 / 4, up: 7 });
  const order = rand.pick([[0, 1, 2, 3, 4, 3, 2, 1], [0, 2, 1, 3, 2, 4, 3, 5], [4, 3, 2, 1, 0, 2], [0, 2, 4, 2]]);
  const shimmer = way.arp(1 / 4, order);
  const low = rand.pick([
    notes`^1:3/2 ^1:1 ^1':1/2 ^5:1 | ^1:1 -:1/2 ^1:3/2~ ^3:1/2 ^1:1/2`, notes`^1:3 ^1':1/2 ^7,:1/2 | ^1:3/2 ^5:1/2~ ^4:1/2 ^3:1/2 ^1:1`,
    notes`^1:1/2 -:1/2 ^1:1/2 ^1:1/2 -:1/2 ^1':1/2 ^1:1 | ^1:2 ^5:1 ^3:1`, notes`^1:7/2 ^1':1/2 | ^1:5/2~ ^5,:1/2 ^7,:1`,
  ]);
  const deep = notes`^1:3/2! -:1/2 ^1:1/2 ^3:1/2 -:1/2 ^5,:1/2 | -:1/2 ^1:1! ^1:1/2~ ^5,:1 ^7,:1`;
  const chop = (wild, name, up) => said(loop, wild, rand.fork(name), up);
  const stomp = hits({ kick: "X---X---X---X---" });
  const off = way.struck("--x---x---x---x-").short(0.7);
  const back = hits({ crash: "x" }, 4).reverse();
  const cry = (line) => line.filter((e) => Number(e.dur) >= 1).short(0.5);

  return song({
    title: rand.pick("paper", "salt", "broken", "pale", "winter", "sugar", "last", "tin", "glass", "lemon", "electric", "tiny", "burnt", "plastic", "satin", "haunted", "wrong", "summer") + " " + rand.pick("cathedral", "knives", "harbour", "orchard", "teeth", "satellites", "ribbon", "aquarium", "carousel", "umbrella", "hospital", "fireworks", "piano", "parade", "sparrow", "telephone", "valentine", "bicycle", "snowglobe"),
    kind, bpm: rand.int(...k.bpm), key: `${rand.pick("c", "c#", "d", "e", "f", "g", "a")} ${rand.pick(k.keys)}`,
    players: {
      drums: drums("break", { level: -3, room: -26, press: 0.4 }),
      stomp: drums("gabber", { level: -9, press: 0 }),
      low: k.low(rand),
      tune: k.tune(rand),
      other: k.skank ? stab(rand.pick("organ", "rave"), { level: -7, echo: -13, octave: 3 }) : rand.pick([musicbox({ level: -5 }), pluck({ level: -6, bright: 0.85, octave: 3 }), lead({ level: -9, shape: "square", voices: 3, open: 3000 })]),
      bed: haze(rand.pick("warm", "strings", "air"), { level: -9 }),
      word: voice(rand.pick("ah", "ee", "oh"), { level: -6 }),
      air: sweeps({ level: -7 }),
    },
    master: { loud: 0.5, room: 2.6, dark: 0.36, echo: 0.75, again: 0.4 },
  }, function* () {
    const arp = k.skank ? off : shimmer;
    yield { name: "window", bars: 8, heat: 0.4, over: way, bed: way, tune: theme, sweep: { bed: [0.5, 0.9] }, drums: join(rest(28), back) };
    yield { name: "next door", bars: 8, heat: 0.56, over: way, bed: way, tune: theme, other: arp, drums: join(loop.loop(28), rush(loop, 1)), sweep: { drums: [0.25, 0.95] }, air: join(rest(16), hits({ rise: "x" }, 16)), gap: 1 / 2 };
    yield { name: "break", bars: 8, heat: 0.92, over: way, tune: theme, other: k.skank ? off : null, low: k.skank ? deep : low, bed: way, drums: chop(k.wild * 0.6, "a", 2), air: hits({ boom: "x" }, 32) };
    yield { name: "torn", bars: 8, heat: 1, over: way, tune: theme, other: k.skank ? off : fast, low: k.skank ? deep : low, bed: way, drums: chop(k.wild, "b", -2), word: join(rest(28), notes`5:1/2 5:1/2 1':1/2 7:1/2 5:2>-12`) };
    yield { name: "stomp", bars: 8, heat: 1, over: way, stomp, drums: chop(0.85, "c", 3).loud(0.75), low: way.roots(), word: cry(theme), other: arp, air: hits({ fall: "x" }, 32) };
    yield { name: "slowed", bars: 4, heat: 0.85, over: way, drums: join(other.take(4), other.take(3), other.slice(3, 4).again(4), other.take(4), other.slice(0, 2).slow(2), other.slice(1, 2).again(3), rest(1)), low: way.roots(), tune: theme.fast(1 / 2).take(16), bed: way };
    yield { name: "clearing", bars: 8, heat: 0.36, over: way, bed: way, tune: theme.up(rand.pick(0, 2)), other: arp.fast(1 / 2).take(32), drums: join(rest(16), loop.slow(2).take(8), loop.take(8)), sweep: { drums: [0.2, 0.75] } };
    yield { name: "wound up", bars: 4, heat: 0.7, over: way, bed: way, other: arp, drums: join(loop.take(4).again(2), loop.take(4).again(4), rush(loop, 1), rush(loop, 3)), air: hits({ rise: "x" }, 16), gap: rand.pick(1 / 2, 1) };
    yield { name: "all of it", bars: 8, heat: 1, over: way, tune: stack(theme, theme.octave(1).loud(0.55)), other: arp, low: k.skank ? deep : low, bed: way, drums: chop(k.wild, "b", 4), air: hits({ boom: "x", fall: "x" }, 32) };
    yield { name: "worse", bars: 8, heat: 1, over: way, tune: theme.octave(1), other: fast, low, stomp: join(rest(16), stomp.loop(16)), bed: way, word: cry(theme).late(1 / 2).take(32), drums: chop(0.95, "e", -3) };
    yield { name: "swept up", bars: 4, heat: 0.3, over: way, bed: way, tune: theme.take(16), drums: loop.slow(4).take(8).lasting(16), sweep: { bed: [0.8, 0.3], drums: [0.6, 0.15] } };
  });
}
