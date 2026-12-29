// Dubstep. Two throats share one line: one calls, the other answers in the
// room it leaves, and they never sound together. A third barks once in eight
// bars. The second drop turns it all about.
import { song, chords, hits, join, stack, rest, tune, trade, said, notes, answers, RHYTHMS } from "../music/index.js";
import { bell, clean, drums, epiano, haze, musicbox, sub808, supersaw, sweeps, voice, wobble } from "../players/index.js";

const KINDS = {
  // It talks. Long turns, and stabs between them.
  brostep: {
    bpm: [142, 150], calls: ["long", "drops"], replies: ["stabs", "thirds"], one: ["yoi", "wub", "talk", "horn"], two: ["growl", "tear", "grind", "metal"], third: "bark", turn: [2, 3, 4, 6], swing: 0.5,
    beats: ["X---------x-----", "X-----x-------x-", "X--x------x-----"], ways: [chords`i | VI | III | VII`, chords`VI | VII | i | v`, chords`i | iv | VI | V`],
  },
  // One bark in threes, over and over, and everybody nods.
  riddim: {
    bpm: [140, 145], calls: ["thirds", "stabs"], replies: ["thirds", "holes"], one: ["bark", "hollow"], two: ["wub", "yoi", "horn", "radio"], third: "tear", turn: [3, 6], swing: 0.5,
    beats: ["X-----X---X-----", "X---------X---X-"], ways: [chords`i | i | II | i`, chords`i | VI | i | VII`],
  },
  // Almost nothing, very low.
  deep: {
    bpm: [138, 141], calls: ["long", "holes"], replies: ["holes", "long"], one: ["deep", "water"], two: ["wub", "hollow", "pluck"], third: "yoi", turn: [1, 2, 3], swing: 0.56, sparse: true,
    beats: ["X-----x---------", "X---------x--x--", "X--x---------x--"], ways: [chords`i7 | iv7 | i7 | v7`, chords`i9 | VI7 | iv7 | i9`],
  },
  // Sixteenths of torn metal and then a bar of nothing.
  tearout: {
    bpm: [146, 152], calls: ["stabs", "drops"], replies: ["stabs", "holes"], one: ["tear", "grind"], two: ["growl", "metal", "radio"], third: "bark", turn: [4, 6, 8], swing: 0.5,
    beats: ["X--X--X---X-----", "X-X-------X--X--", "X-----XX--X-----"], ways: [chords`i | II | i | VII`, chords`i | VI | iv | II`],
  },
  // Chords for a bass: every wobble is a colour of the tune's.
  colour: {
    bpm: [144, 150], calls: ["long", "stabs"], replies: ["long", "thirds"], one: ["colour"], two: ["talk", "wub", "yoi"], third: "growl", turn: [2, 3, 4], swing: 0.5, bright: true,
    beats: ["X---------x-----", "X--x------x---x-"], ways: [chords`VI | VII | i | III`, chords`IV | V | vi | iii`, chords`VI | III | VII | i`],
  },
};
const goes = { long: "round", stabs: "bite", thirds: "bite", holes: "fall", drops: "round" };

export default function dubstep(rand) {
  const kind = rand.pick(Object.keys(KINDS));
  const k = KINDS[kind];
  const way = rand.pick(k.ways);
  const theme = tune(rand, way, { rhythms: k.sparse ? RHYTHMS.sparse : RHYTHMS.broad, form: rand.pick("aaba", "abac") });
  const line = answers(rand, theme, way, { step: 1 / 2, up: 7 });
  const [one, two] = [rand.pick(k.one), rand.pick(k.two)];

  // What is said in a drop: two beats each. `c` comes home differently each time.
  const call = () => said(rand, k.calls, { turn: k.turn });
  const reply = () => said(rand, k.replies, { low: ["1'"], also: ["1'", "5", "3'", "7", "1"], turn: k.turn });
  const [a, b, c, d] = [call(), call(), call(), call()];
  const [x, y, z] = [reply(), reply(), reply()];
  const shout = rand.pick(notes`1':2>-12`, notes`1:1/2@blink 1:1/2@blink 1':1/2@blink 1':1/2@blink`, notes`5:1/3! 5:1/3! 5:1/3! 1':1>12`, notes`1:2*12@blink`);
  const nothing = rest(2);
  const drop = (p, q) => trade([p, a], [q, x], [p, b], [q, x], [p, a], [q, y], [p, c], ["bark", shout], [p, a], [q, x], [p, b], [q, z], [p, d], [q, y], ["bark", shout], [q, nothing]);
  // Bar for bar, twice as quick: a beat each.
  const quick = (p, q) => trade(...[[a, x], [b, z], [a, y], [c, x], [a, x], [d, z], [a, y]].flatMap(([m, n]) => [[p, m.take(1)], [q, n.take(1)], [p, m.skip(1)], [q, n.skip(1)]]), ["bark", join(shout, shout)]);
  const under = (lines) => stack(Object.values(lines)).map(({ wob, bend, hard, slide, tone, ...e }) => ({ ...e, degree: 1, oct: 0, vel: 0.85 }));

  const feet = rand.pick(k.beats);
  const beat = hits({ kick: feet, snare: "--------X-------", hat: kind === "deep" ? "--o---x---o---x-" : "x-o-x-o-x-o-x-o-" });
  const more = stack(beat, hits({ hat: "-------3-----4--", ride: kind === "tearout" ? "x---x---x---x---" : "-" }));
  const last = hits({ kick: "X---------X-----", snare: "--------X--x-xX6", tom: "------------x---" });
  const beats = join(beat, more, beat, more, beat, more, beat, last).and(hits({ crash: "X" }, 32));
  const roll = join(hits({ snare: "x---x---x---x--- x---x---x---x--- x-x-x-x-x-x-x-x- xxxxxxxx33334466" })).map((e) => ({ ...e, vel: 0.2 + (0.65 * Number(e.at)) / 16, rate: 1 + Number(e.at) / 34 }));
  const back = hits({ crash: "x" }, 4).reverse();
  const word = rand.pick("1:1/2 1':1/2", "5:1/2 5:1/2", "1':1>-5", "3:1/4 3:1/4 1:1/2");

  const [first, second] = [drop(one, two), quick(two, one)];
  return song({
    title: rand.pick("iron", "wet", "concrete", "seismic", "hollow", "velvet", "feral", "blind", "copper", "swollen", "tidal", "rusted", "carbon", "midnight", "granite", "electric", "slow", "gutter") + " " + rand.pick("mouth", "lift", "tongue", "engine", "floor", "molar", "thunder", "basement", "throat", "crane", "pressure", "turbine", "stairwell", "gospel", "jaw", "tectonics", "boiler", "tunnel", "hammer"),
    kind, bpm: rand.int(...k.bpm), swing: k.swing, key: `${rand.pick("d#", "e", "f", "f#", "g")} ${k.bright ? rand.pick("minor", "major", "lydian") : rand.pick("minor", "phrygian", "minor", "harmonic")}`,
    players: {
      drums: drums("heavy", { level: -2.5, press: 0.4 }),
      ...Object.fromEntries([...new Set([one, two, "bark", k.third])].map((w) => [w, wobble(w, { level: { deep: -3, wub: -4, tear: -7.5 }[w] ?? -5.5, sub: 0, goes: goes[k.calls[0]] })])),
      low: sub808({ level: -8, drive: 1.2, ring: 8, grit: 0.35, duck: 0.7 }),
      tune: rand.pick([supersaw({ level: -6, open: 5200 }), clean({ level: -4 }), voice("ah", { level: -6 }), epiano({ level: -3 })]),
      line: rand.pick([bell("glass", { level: -8, echo: -10 }), musicbox({ level: -8, echo: -9 })]),
      bed: haze(k.bright ? "strings" : rand.pick("warm", "dark", "air"), { level: -10 }),
      word: voice(rand.pick("ah", "oh", "eh"), { level: -4, room: -10 }),
      air: sweeps({ level: -5 }),
    },
    master: { loud: 1, top: -4, room: 3, dark: 0.35, size: 1.2, echo: 0.75 },
  }, function* () {
    // (Where the third is one of the two, it takes its turns with them.)
    const says = (m) => { const out = {}; for (const [w, p] of Object.entries(m)) { const to = w === "bark" && k.third !== one && k.third !== two ? k.third : w; out[to] = out[to] ? out[to].and(p) : p; } return out; };
    const [now, then] = [says(first), says(second)];
    yield { name: "fog", bars: 8, heat: 0.36, over: way, bed: way, tune: theme, sweep: { bed: [0.42, 0.8], tune: [0.5, 1] }, air: join(rest(24), hits({ rise: "x" }, 8)) };
    yield { name: "climb", bars: 8, heat: 0.62, over: way, bed: way, tune: theme, line, drums: join(rest(16), roll), air: join(rest(16), hits({ rise: "x" }, 16)), sweep: { bed: [0.65, 1], drums: [0.5, 1] }, word: join(rest(31), notes(word)), gap: 1 };
    yield { name: "drop", bars: 8, heat: 1, over: way, ...now, low: under(now), drums: beats, air: hits({ boom: "x", fall: "x" }, 32) };
    yield { name: "drop", bars: 8, heat: 1, over: way, ...now, low: under(now), drums: stack(beats, hits({ ride: "x---x---x---x---" }).loop(32)), line: line.octave(-1), word: join(rest(15), notes(word), rest(14), notes(word), rest(1)).take(32) };
    yield { name: "calm", bars: 8, heat: 0.42, over: way, bed: way, tune: theme.up(2), line: line.fast(1 / 2).take(32), sweep: { bed: [0.95, 0.5] }, air: hits({ fall: "x" }, 32) };
    yield { name: "climb", bars: 4, heat: 0.7, over: way, bed: way, line, drums: stack(roll, join(rest(12), back)), air: hits({ rise: "x" }, 16), sweep: { bed: [0.5, 1], drums: [0.6, 1] }, word: join(rest(15), notes(word)), gap: rand.pick(1, 1, 2) };
    yield { name: "turned about", bars: 8, heat: 1, over: way, ...then, low: under(then), drums: beats, air: hits({ boom: "x", fall: "x" }, 32) };
    yield { name: "all of it", bars: 8, heat: 1, over: way, ...now, low: under(now), drums: stack(beats, hits({ open: "--x---x---x---x-" }).loop(32)), bed: way.struck("x-----x---x-----"), tune: theme.octave(1) };
    yield { name: "ash", bars: 4, heat: 0.3, over: way, bed: way, tune: theme.take(8).lasting(16), sweep: { bed: [0.8, 0.3] } };
  });
}
