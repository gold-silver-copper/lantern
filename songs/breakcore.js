// Breakcore. A break is played once by a small kit, taped, and then cut: every
// edit below is an ordinary function from a piece of tape to a piece of tape.
// Over it, a tune one could whistle at half its speed.
import { song, notes, chords, hits, tape, join, stack, rest } from "../music/index.js";
import { bell, drums, lead, pad, pluck, reese, sweeps, voice } from "../players/index.js";

const BREAKS = [
  hits({ kick: "x-x-------xx---- x-x-------x-----", snare: "----X--o-o--X--o -o--X--o-o----X-", ride: "x-x-x-x-x-x-x-x-" }),
  hits({ kick: "X--x--x---x----- X-x---x--x------", snare: "----X--o----X--o ----X--o-o--X-oo", hat: "x-xxx-x-x-xxx-x-", open: "---------------- --------------x-" }),
  hits({ kick: "X-----x-x-x----- X-----x---xx----", snare: "----X-o--o--X--- o---X--o-o--X-X-", ride: "x---x---x---x---", hat: "--x---x---x---x-" }),
];
const TUNES = [
  notes`5:3/2 6:1/2 5:1 3:1 | 2:1 3:1 5:2 | 6:3/2 7:1/2 6:1 5:1 | 3:3 -:1 | 5:3/2 6:1/2 5:1 1':1 | 7:1 6:1 5:2 | 4:1 5:1 6:1 2:1 | 1:3 -:1`,
  notes`1:1 3:1 5:3/2 6:1/2 | 5:2 3:2 | 4:1 6:1 1':3/2 7:1/2 | 5:3 -:1 | 1:1 3:1 5:3/2 6:1/2 | 7:2 5:2 | 6:1 5:1 4:1 2:1 | 1:3 -:1`,
  notes`1':3 7:1 | 5:2 6:2 | 3:3 5:1 | 2:4 | 1':3 7:1 | 5:2 1':2 | 7:1 6:1 5:1 7:1 | 1':3 -:1`,
  notes`3:1/2 5:1/2 1':1 7:2 | 6:1/2 5:1/2 6:1 3:2 | 2:1/2 3:1/2 5:1 6:2 | 5:4 | 3:1/2 5:1/2 1':1 7:2 | 6:1/2 5:1/2 6:1 1':2 | 7:1 5:1 6:1 2:1 | 1:4`,
];
const WAYS = [chords`i7 | VI7 | III | VII`, chords`VI7 | VII | v7 | i7`, chords`i9 | iv7 | VI7 | v7`, chords`iv7 | v7 | i9 | VI7`];
const LOWS = [
  notes`^1:3/2 ^1:1 ^1':1/2 ^5:1 | ^1:1 -:1/2 ^1:3/2~ ^3:1/2 ^1:1/2`,
  notes`^1:3 ^1':1/2 ^7:1/2 | ^1:3/2 ^5:1/2~ ^4:1/2 ^3:1/2 ^1:1`,
  notes`^1:1/2 -:1/2 ^1:1/2 ^1:1/2 -:1/2 ^1':1/2 ^1:1 | ^1:2 ^5:1 ^3:1`,
];

// ---- The knife ----
const EDITS = [
  (cut) => cut.again(2), (cut) => cut.again(3), (cut) => cut.again(4), (cut) => cut.reverse(),
  (cut) => join(cut.take(cut.len.over(2)), cut.take(cut.len.over(2)).reverse()),
  (cut) => climb(cut, 4, 2), (cut) => climb(cut, 6, -1.5), (cut) => cut.pitch(-5), (cut) => cut.pitch(7),
  (cut) => cut.take(cut.len.over(2)).lasting(cut.len),
];
/** Its first moment over and over, each so many semitones on. */
function climb(cut, times, semis) {
  const bit = cut.take(cut.len.over(times));
  return join(Array.from({ length: times }, (_, i) => bit.pitch(semis * i)));
}
/** Each half beat is left alone, put elsewhere or edited, as wild as asked. The backbeat stays where it was. */
function mangle(loop, bars, wild, rand) {
  const cuts = loop.slices(loop.len.times(2).n);
  return join(Array.from({ length: bars * 8 }, (_, i) => {
    const own = cuts[i % cuts.length];
    if (i % 8 === 2 || i % 8 === 0) return rand.chance(wild * 0.25) ? own.again(2) : own;
    if (!rand.chance(wild)) return own;
    return rand.pick(EDITS)(rand.chance(0.6) ? rand.pick(cuts) : own);
  }));
}
/** A bar that runs faster and faster into the next: 2, 3, 4, 6, 8 and up. */
const rush = (loop, up) => join([2, 3, 4, 6].map((n, i) => climb(loop.slice(1, 2), n, up).pitch(up * i)));
/** The last bar of so many gives way to a rush. */
const into = (line, end) => join(line.take(line.len.minus(end.len)), end);

export default function breakcore(rand) {
  const loop = tape(rand.pick(BREAKS), "break", { bpm: rand.int(136, 150), worn: rand.between(0.2, 0.8), room: rand.between(0.25, 0.5) });
  const tune = rand.pick(TUNES);
  const way = rand.pick(WAYS);
  const low = rand.pick(LOWS);
  const stomp = hits({ kick: "X---X---X---X---" });
  const cut = (bars, wild, name) => mangle(loop, bars, wild, rand.fork(name));
  const adorned = tune.map((e, i) => (i % 3 === 1 && e.dur >= 1 ? { ...e, degree: e.degree + 1, dur: e.dur.over(4) } : e));
  const shimmer = way.arp(1 / 4, rand.pick([[0, 1, 2, 3, 4, 3, 2, 1], [0, 2, 1, 3, 2, 4, 3, 5], [4, 3, 2, 1, 0, 2]]));

  return song({
    title: rand.pick("paper", "salt", "broken", "pale", "winter", "sugar", "last") + " " + rand.pick("cathedral", "knives", "harbour", "orchard", "teeth", "satellites", "ribbon"),
    bpm: rand.int(172, 192),
    key: `${rand.pick("c", "c#", "d", "e", "f", "g", "a")} ${rand.pick("minor", "dorian", "minor", "harmonic")}`,
    players: {
      drums: drums("break", { level: -2, room: -24 }),
      stomp: drums("gabber", { level: -7 }),
      low: reese({ level: -9, open: rand.between(600, 1300) }),
      tune: rand.pick([lead({ level: -11, shape: "square", voices: 2, open: 3200 }), bell("glass", { level: -3 }), pluck({ level: -2, octave: 4 }), lead({ level: -11 })]),
      other: rand.pick([bell("box", { level: -8 }), pluck({ level: -7, bright: 0.8 })]),
      bed: pad({ level: -14, open: 1500 }),
      word: voice(rand.pick("ah", "ee", "oh"), { level: -8 }),
      air: sweeps({ level: -8 }),
    },
    master: { loud: 2, room: 2.4, echo: 0.75 },
  }, function* () {
    yield { name: "window", bars: 8, heat: 0.4, over: way, bed: way, tune, sweep: { bed: [0.5, 0.9] } };
    yield { name: "heard next door", bars: 8, heat: 0.55, over: way, bed: way, tune, other: shimmer, drums: into(loop.loop(32), rush(loop, 1)), sweep: { drums: [0.25, 0.95] }, air: join(rest(24), hits({ rise: "x" }, 8)), gap: 1 / 2 };
    yield { name: "break", bars: 8, heat: 0.9, over: way, tune, low, bed: way, drums: into(cut(8, 0.25, "a"), rush(loop, 2)), air: hits({ boom: "x" }, 32) };
    yield { name: "torn", bars: 8, heat: 1, over: way, tune: adorned, other: shimmer, low, bed: way, drums: into(cut(8, 0.55, "b"), rush(loop, -2)) };
    yield { name: "stomp", bars: 8, heat: 1, over: way, stomp, drums: cut(8, 0.8, "c").loud(0.7), low: way.roots().octave(0), word: tune.filter((e, i) => i % 2 === 0).short(0.5), air: hits({ fall: "x" }, 32) };
    yield { name: "clearing", bars: 8, heat: 0.35, over: way, bed: way, tune: tune.octave(-1), other: shimmer.fast(1 / 2).take(32), drums: join(rest(24), loop.take(8)), sweep: { drums: [0.2, 0.7] } };
    yield { name: "wound up", bars: 4, heat: 0.7, over: way, bed: way, other: shimmer, drums: join(loop.take(4).again(2), loop.take(4).again(4), rush(loop, 1), rush(loop, 3)), air: hits({ rise: "x" }, 16), gap: rand.pick(1 / 2, 1) };
    yield { name: "all of it", bars: 8, heat: 1, over: way, tune: stack(tune, tune.octave(1).loud(0.6)), other: shimmer, low, bed: way, drums: into(cut(8, 0.5, "d"), rush(loop, 4)), air: hits({ boom: "x", fall: "x" }, 32) };
    yield { name: "worse", bars: 8, heat: 1, over: way, tune: adorned.octave(1), low, stomp: join(rest(16), stomp.loop(16)), bed: way, word: tune.short(0.3).late(1 / 2).take(32), drums: into(cut(8, 0.9, "e"), rush(loop, -3)) };
    yield { name: "swept up", bars: 4, heat: 0.3, over: way, bed: way, tune: tune.take(16), sweep: { bed: [0.8, 0.3] } };
  });
}
