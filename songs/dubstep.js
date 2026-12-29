// Dubstep. Two voices share one line: one calls, the other answers in the
// room it leaves, and they never sound together. The second drop gives each
// the other's words.
import { song, notes, chords, hits, join, stack, rest } from "../music/index.js";
import { bell, drums, lead, pad, sub808, sweeps, voice, wobble } from "../players/index.js";

// Half a bar each. `*3` is three turns of the mouth a beat.
const CALLS = [
  notes`1:1*2 1:1*3`, notes`1:3/2*3 1:1/2*6`, notes`1:1/2! 1:1/2 1:1*4`, notes`1:2*3`,
  notes`1:3/4! 1:3/4! 1:1/2*4`, notes`1:1*3 3:1/2 1:1/2*4`, notes`1:1*1 1:1/2*4 1:1/2*8`,
];
const ANSWERS = [
  notes`1':1/4! -:1/4 1':1/4 1':1/4 1':1*6`, notes`1':1/2! 5:1/2! 1':1*8`, notes`1':3/4! 1':1/4 5:1/2 3:1/2`,
  notes`-:1/2 1':1/2! 7:1/2 5:1/2!`, notes`1':1/3! 1':1/3 1':1/3 5:1>-12`, notes`5:1/2*4 5:1/2*6 1':1>-7`,
  notes`1':1/4! 1':1/4! -:1/2 1':1/4! 1':1/4! -:1/2`,
];
const SHOUTS = [notes`1':2>-12`, notes`1':1/2! 1':1/2! 1':1/2! 1':1/2!`, notes`5:1/3 5:1/3 5:1/3 1':1>12`, notes`1:2*12`];
const BEATS = [
  hits({ kick: "X---------x-----", snare: "--------X-------", hat: "x-x-x-x-x-x-x-x-" }),
  hits({ kick: "X-----x---------", snare: "--------X-----o-", hat: "--x---x---x---x-" }),
  hits({ kick: "X--x------x---x-", snare: "--------X-------", hat: "x-xx--x-x-xx--x-" }),
];
const TUNES = [
  notes`1:1 3:1 5:2 | 6:3/2 5:1/2 3:2 | 4:1 5:1 7:2 | 5:3 -:1`,
  notes`5:3/2 3:1/2 1:2 | 5:3/2 6:1/2 7:2 | 1':1 7:1 5:2 | 3:1 2:1 1:2`,
  notes`1':2 7:1 5:1 | 6:3 5:1 | 3:2 4:1 5:1 | 2:3 -:1`,
];
const WAYS = [chords`i | VI | III | VII`, chords`i | iv | VI | v`, chords`VI | VII | i | i`];

/** Turns taken: `trade(["a", x], ["b", y])` is a line for each, silent while the other has it. */
function trade(...turns) {
  const lines = {};
  for (const who of new Set(turns.map(([w]) => w))) {
    lines[who] = join(turns.map(([w, said]) => (w === who ? said : rest(said.len))));
  }
  return lines;
}

export default function dubstep(rand) {
  const [a, b, c] = rand.shuffle(CALLS);
  const [x, y, z] = rand.shuffle(ANSWERS);
  const shout = rand.pick(SHOUTS);
  const tune = rand.pick(TUNES);
  const way = rand.pick(WAYS);
  const beat = rand.pick(BEATS);
  const [one, two] = rand.shuffle(["wub", "growl"]);

  // Four bars, eight turns: said, answered; said again and answered otherwise.
  const drop = (p, q, r = "bark") => trade([p, a], [q, x], [p, b], [q, x], [p, a], [q, y], [p, c], [r, shout]);
  // And with every turn cut in two, so that they come twice as fast.
  const quick = (p, q) => trade(...[a, b].flatMap((said) => [[p, said.take(1)], [q, x.take(1)], [p, said.skip(1)], [q, z.skip(1)]]));
  const both = (m, n) => ({ ...Object.fromEntries([...new Set([...Object.keys(m), ...Object.keys(n)])].map((w) => [w, join(m[w] ?? rest(16), n[w] ?? rest(16))])) });
  const under = (lines) => stack(Object.values(lines)).map(({ wob, bend, hard, slide, ...e }) => ({ ...e, degree: 1, oct: 0 }));

  const busy = join(beat, stack(beat, hits({ hat: "-------3-----4--", crash: "----------------" })));
  const fill = hits({ kick: "X---------x-----", snare: "--------X-x-xxX6", tom: "------------x-x-" });
  const beats = join(beat, busy, beat, beat.take(4), fill);
  const roll = join(hits({ snare: "x---x---x---x---" }), hits({ snare: "x---x---x---x---" }), hits({ snare: "x-x-x-x-x-x-x-x-" }), hits({ snare: "xxxxxxxx33334466" }))
    .map((e) => ({ ...e, vel: 0.25 + (0.6 * Number(e.at)) / 16, rate: 1 + Number(e.at) / 40 }));

  const first = both(drop(one, two), { ...drop(one, two), bark: rest(16) });
  const second = both(drop(two, one), quick(two, one));

  return song({
    title: rand.pick("iron", "wet", "concrete", "seismic", "hollow", "velvet", "feral") + " " + rand.pick("mouth", "lift", "tongue", "engine", "floor", "molar", "thunder"),
    bpm: rand.int(138, 144),
    key: `${rand.pick("d", "d#", "e", "f", "f#", "g")} ${rand.pick("minor", "phrygian", "minor", "harmonic")}`,
    players: {
      drums: drums("heavy", { level: -3 }),
      wub: wobble(rand.pick("yoi", "deep"), { level: -6, sub: 0 }),
      growl: wobble(rand.pick("growl", "tear"), { level: -8, sub: 0 }),
      bark: wobble("bark", { level: -7, sub: 0 }),
      low: sub808({ level: -5, drive: 1.1, ring: 6, duck: 0.6 }),
      tune: rand.pick([lead({ level: -14, open: 2600 }), bell("keys", { level: -7 }), voice("ah", { level: -10 })]),
      bed: pad({ level: -13, open: 1100 }),
      word: voice(rand.pick("ah", "oh"), { level: -5, room: -10 }),
      air: sweeps({ level: -6 }),
    },
    master: { loud: 2, room: 2.8, dark: 0.35, echo: 0.75 },
  }, function* () {
    yield { name: "fog", bars: 8, heat: 0.35, over: way, bed: way, tune, sweep: { bed: [0.4, 0.8] } };
    yield { name: "climb", bars: 8, heat: 0.6, over: way, bed: way, tune: tune.octave(rand.pick(0, 1)), drums: join(rest(16), roll), air: join(rest(16), hits({ rise: "x" }, 16)), sweep: { bed: [0.6, 1], drums: [0.6, 1] }, word: join(rest(31), notes`1:1/2 1':1/2`), gap: 1 };
    yield { name: "drop", bars: 8, heat: 1, ...first, low: under(first), drums: beats, air: hits({ boom: "x", fall: "x" }, 32) };
    yield { name: "drop", bars: 8, heat: 1, ...first, low: under(first), drums: beats, word: join(rest(30), notes`1':1/2 1':1/2 5:1>-5`) };
    yield { name: "calm", bars: 8, heat: 0.4, over: way, bed: way, tune: tune.mirror(4), sweep: { bed: [0.9, 0.5] }, air: hits({ fall: "x" }, 32) };
    yield { name: "climb", bars: 4, heat: 0.7, over: way, bed: way, drums: roll, air: hits({ rise: "x" }, 16), sweep: { bed: [0.5, 1] }, word: join(rest(15), notes`1':1`), gap: rand.pick(1, 1, 2) };
    yield { name: "second drop", bars: 8, heat: 1, ...second, low: under(second), drums: beats, air: hits({ boom: "x", fall: "x" }, 32) };
    yield { name: "all of it", bars: 8, heat: 1, over: way, ...second, low: under(second), drums: beats, bed: way, tune: tune.octave(1) };
    yield { name: "ash", bars: 4, heat: 0.3, over: way, bed: way, tune: tune.take(8).lasting(16), sweep: { bed: [0.8, 0.3] } };
  });
}
