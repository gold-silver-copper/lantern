// Three wheels on one axle: a jaw every three bars, a call every five, the floor every seven.
// They would meet again after 105 bars. The mouth behind them takes twenty-four to open.
import { echo, hits, join, notes, rest, room, song, through } from "../music/index.js";
import { grown, rulebook } from "../music/grow.js";
import { ownRules } from "../music/rules.js";
import { turns } from "../music/random.js";
import { bell, drums, epiano, lead, musicbox, pluck, stab, sub808, sweeps, vibraphone, voice, wobble } from "../players/index.js";

// One take lends its feet, one its lengths (call, lift, two turns, clearing, answer), one its throat.
const take = (kit, kick, lengths, throat, goes) => ({ kit, kick, lengths, throat, goes });
const crews = [
  { name: "ratchet", key: "f phrygian", bpm: 142, jaw: "bark", delay: 2 / 3, walls: room({ seconds: 1.3, size: 0.6, dark: 0.36 }),
    call: stab("rave", { octave: 3 }), hook: notes`1! - 1 2 | 1:2 -:2 | -:3 5 | 4 - 2 1 | -:4`,
    teeth: "x--x-x---x--", floor: "1--1--5", open: [-0.7, -0.4, 0.4, -0.2, 0.9], takes: [
      take("press", "X----x---x--", [5, 3, 7, 5, 6, 10], "growl", "bite"),
      take("tight", "X---x-----x-", [7, 2, 5, 9, 5, 7], "bark", "blink"),
      take("steel", "X--x----x--x", [3, 5, 9, 7, 10, 6], "metal", "round"),
    ] },
  { name: "airlock", key: "e minor", bpm: 138, jaw: "water", delay: 5 / 3, walls: room({ seconds: 4.4, size: 1.8, dark: 0.61 }),
    call: voice("oo", { octave: 4 }), hook: notes`- 5:3 | 3:3 2 | 1:3 - | -:2 3:2 | 2:2 -:2`,
    teeth: "--x----x---x", floor: "1---51-", open: [0.45, -0.9, -0.8, 0, 0.7, -0.5], takes: [
      take("dub", "X--------x--", [7, 5, 10, 6, 7, 12], "hollow", "round"),
      take("cellar", "X----x------", [10, 3, 6, 7, 9, 5], "water", "rise"),
      take("wide", "X-------x--x", [6, 4, 7, 10, 5, 9], "deep", "fall"),
    ] },
  { name: "red light", key: "g hijaz", bpm: 144, jaw: "horn", delay: 1 / 3, walls: room({ seconds: 2, size: 1, dark: 0.4 }),
    call: stab("brass", { octave: 3 }), hook: notes`-:2 1 1 | 4:2 3:2 | 2 - 2 - | 1:2 -:2 | -:3 1`,
    teeth: "x-x--x--x---", floor: "151--1-", open: [0.4, -0.6, 0, 0.5, -0.8, 0.8], takes: [
      take("steel", "X--x-----x--", [3, 3, 5, 8, 5, 7], "yoi", "blink"),
      take("machine", "X-------x-x-", [6, 5, 8, 6, 3, 12], "horn", "fall"),
      take("press", "X-x-x----x--", [5, 2, 7, 7, 7, 6], "radio", "bite"),
    ] },
  { name: "gravel pit", key: "f# minor", bpm: 140, jaw: "grind", delay: 5 / 6, walls: room({ seconds: 0.9, size: 0.45, dark: 0.65 }),
    call: bell("cow", { octave: 3 }), hook: notes`1 1 - 3 | -:2 1:2 | 1 -:3 | 5 4 - 3 | 1 -:3`,
    teeth: "x----x-x-xx-", floor: "1-311-1", open: [-0.9, 0.2, -0.4, 0.3, 0.6], takes: [
      take("tight-heavy", "X---x----x-x", [6, 2, 8, 7, 5, 9], "grind", "bite"),
      take("press", "X--x----x---", [5, 3, 11, 5, 6, 7], "tear", "fall"),
      take("break", "X-x------xx-", [7, 4, 6, 8, 7, 5], "growl", "blink"),
    ] },
  { name: "pinball", key: "a dorian", bpm: 146, jaw: "pluck", delay: 1 / 2, walls: room({ seconds: 1.7, size: 0.72, dark: 0.18 }),
    call: musicbox({ octave: 5 }), hook: notes`1 - 5 6 | 8 -:2 6 | 5:2 3 1 | -:3 5 | 6 5 -:2`,
    teeth: "-x-x--x--x-x", floor: "1-5115-", open: [-0.3, 0.7, -0.6, 0.8, -0.7, 0.5, 0], takes: [
      take("machine", "X-x-----x--x", [5, 2, 6, 9, 3, 5], "bark", "round"),
      take("wide", "X----x--x-x-", [3, 4, 7, 5, 7, 10], "colour", "bite"),
      take("tight", "X--x-x-----x", [6, 3, 5, 10, 5, 7], "pluck", "rise"),
    ] },
  { name: "sump", key: "e phrygian", bpm: 137, jaw: "hollow", delay: 4 / 3, walls: room({ seconds: 3.7, size: 1.35, dark: 0.78 }),
    call: epiano({ octave: 3 }), hook: notes`1:3 2 | 1:2 -:2 | -:4 | 2 4 2:2 | 1:3 -`,
    teeth: "x-------x-x-", floor: "1--2-1-", open: [-0.8, -0.9, -0.65, -0.25, 0.9], takes: [
      take("cellar", "X----------x", [7, 3, 11, 6, 10, 7], "water", "rise"),
      take("dub", "X---x---x---", [5, 6, 7, 9, 6, 12], "deep", "round"),
      take("dusty", "X--------x-x", [9, 2, 8, 5, 7, 8], "wub", "bite"),
    ] },
  { name: "dead channel", key: "g minor", bpm: 143, jaw: "radio", delay: 7 / 6, walls: room({ seconds: 2.4, size: 0.83, dark: 0.56 }),
    call: lead({ shape: "square", voices: 1, octave: 4 }), hook: notes`- 5 5 - | 3 1 -:2 | 5:2 -:2 | 4 3 - 1 | -:4`,
    teeth: "xx--x----x-x", floor: "11-5-1-", open: [0.6, -0.2, -0.7, 0.2, 0.1, 0.85], takes: [
      take("dusty", "X-x-x-------", [5, 4, 9, 5, 7, 11], "radio", "blink"),
      take("break", "X--x---x--x-", [6, 2, 6, 12, 5, 7], "metal", "bite"),
      take("machine", "X--------xx-", [3, 5, 7, 6, 6, 10], "talk", "fall"),
    ] },
  { name: "chain ferry", key: "f dorian", bpm: 139, jaw: "metal", delay: 5 / 4, walls: room({ seconds: 3.1, size: 1.6, dark: 0.3 }),
    call: vibraphone({ octave: 4 }), hook: notes`1:2 3:2 | 4 5:3 | -:4 | 6:2 4 3 | 1:2 -:2`,
    teeth: "x--x---x--x-", floor: "1-41--5", open: [-0.4, 0.7, 0.15, -0.8, -0.2, 0.3], takes: [
      take("wide", "X----x--x---", [6, 5, 7, 11, 7, 8], "horn", "rise"),
      take("steel", "X---------x-", [7, 3, 9, 6, 10, 5], "growl", "round"),
      take("dub", "X--x-----x-x", [5, 4, 12, 5, 6, 11], "hollow", "blink"),
    ] },
  { name: "jawbreaker", key: "f# hijaz", bpm: 148, jaw: "tear", delay: 1 / 6, walls: room({ seconds: 1.1, size: 0.55, dark: 0.15 }),
    call: stab("hoover", { octave: 3 }), hook: notes`1! -:2 1 | 2 3 2 - | 1 - 1 - | -:2 5 3 | 2 -:3`,
    teeth: "x-xx-x--xx--", floor: "121-11-", open: [-0.2, 0.35, 0.75, -0.65, 0.9], takes: [
      take("gabber", "X-x--x--x---", [3, 2, 5, 7, 3, 10], "tear", "blink"),
      take("press", "X--x---x-x-x", [5, 3, 8, 5, 6, 7], "grind", "bite"),
      take("steel", "X---xx---x--", [6, 2, 7, 10, 5, 8], "bark", "fall"),
    ] },
  { name: "rubber room", key: "g# dorian", bpm: 141, jaw: "yoi", delay: 3 / 4, walls: room({ seconds: 1.9, size: 0.91, dark: 0.46 }),
    call: pluck({ octave: 4 }), hook: notes`-:2 1 3 | 5 - 3 1 | -:3 6 | 5:2 3:2 | 1 -:3`,
    teeth: "--xx----xx-x", floor: "15--1-3", open: [-0.6, 0.9, -0.7, 0.4, -0.5, 0.7], takes: [
      take("tight", "X--x----x-x-", [5, 5, 6, 7, 7, 5], "talk", "round"),
      take("room", "X----x-x---x", [3, 4, 10, 5, 6, 9], "yoi", "bite"),
      take("wide", "X-x------x--", [7, 3, 7, 8, 5, 12], "wub", "blink"),
    ] },
  { name: "iron lung", key: "e harmonic", bpm: 145, jaw: "growl", delay: 7 / 12, walls: room({ seconds: 2.7, size: 1.2, dark: 0.53 }),
    call: voice("ah", { octave: 4 }), hook: notes`1:2 - 7 | 8:3 - | -:2 5:2 | 4:2 2:2 | 1:3 -`,
    teeth: "x---x--x--xx", floor: "1-51-51", open: [-0.7, 0.1, 0.5, 0.8, -0.75, 0.1], takes: [
      take("heavy", "X----x----x-", [7, 2, 5, 12, 6, 8], "metal", "fall"),
      take("tight-heavy", "X--x-x--x---", [5, 5, 8, 7, 10, 7], "growl", "rise"),
      take("gabber", "X----x---x-x", [6, 3, 10, 6, 5, 11], "tear", "round"),
    ] },
  { name: "night watch", key: "f minor", bpm: 136, jaw: "talk", delay: 3 / 2, walls: room({ seconds: 4.8, size: 2.1, dark: 0.7 }),
    call: bell("glass", { octave: 4 }), hook: notes`5:2 3 2 | 1:3 - | -:4 | - 2 3 2 | 1:2 -:2`,
    teeth: "--x--x----x-", floor: "1---5-1", open: [0.1, -0.65, -0.9, 0.1, -0.2, 0.6], takes: [
      take("room", "X-------x---", [10, 2, 7, 6, 9, 12], "deep", "round"),
      take("dusty", "X----x---x--", [7, 5, 10, 7, 6, 10], "hollow", "bite"),
      take("cellar", "X--x------x-", [5, 3, 9, 5, 10, 6], "water", "fall"),
    ] },
];

// A tooth of the jaw catches, comes a triplet late, then breaks off and rattles down.
function ratchet(crew) {
  const teeth = hits({ tooth: crew.teeth }, 1 / 3).events;
  const bite = notes`1:1/3*3`;
  const word = (steps) => rest(4).and(teeth.map(({ at }, i) => ({ ...bite.events[0], at, degree: steps[i % steps.length] })));
  const home = word([1, 1, 5, 1]);
  return join(home, home.late(1 / 3).take(4), word([1, 5, 1]).take(3), notes`5:1/3*3 3:1/3*3 1:1/3*3`);
}

// A dash holds the last bass note. The kick can take the floor away without restarting it.
function ground(steps) {
  return notes([...steps.matchAll(/\d-*/g)].map(([s]) => `${s[0]}:${4 * s.length}`).join(" "));
}

// The second time around only the call has learnt something. Its five bars still fit the wheel.
const CALLS = [
  { name: "catches the next tooth", from: "?x", to: ["then", "?x", ["late", "?x", ["one of", 1, 2, 3]]] },
  { name: "climbs at the end", from: "?x", to: ["then", "?x", ["up", "?x", ["one of", 2, 4]]] },
  { name: "turns back on itself", from: "?x", to: ["then", "?x", ["back", "?x"]] },
  { name: "fills the gaps", from: "?x", to: ["answers", "?x", "?x", ["one of", 2, 4, -2]] },
  { name: "splits a tooth", from: "?x", to: ["dress", "?x"] },
  { name: "loses a tooth", from: "?x", to: ["breathes", "?x"] },
];

export default function riddim(rand) {
  const n = Number(/(?:^|\/)(\d+)$/.exec(rand.seed)?.[1]) || rand.int(1, 108), crew = crews[(n - 1) % crews.length];
  const { beat, way, voice } = turns(n), { kit, kick } = crew.takes[beat], { throat, goes } = crew.takes[voice];
  const [call, lift, turn, lock, clear, answer] = crew.takes[way].lengths;
  const floor = ground(crew.floor), jaw = ratchet(crew), hook = crew.hook, open = crew.open;
  const rules = ownRules(rand, "call", () => rulebook(rand.fork("rules"), CALLS, { lost: 1, bent: 1, born: 0 }));
  const [, { line: changed }] = grown(rand.fork("call"), "call", { env: { call: hook }, rules, many: 2, reach: 0.38, near: [0.04, 0.7] });
  const [home, mode] = crew.key.split(" ");
  const foot = hits({ kick, snare: "------X-----" }, 1 / 3);
  const hats = hits({ hat: rand.pick("x-ox-ox--x-o", "--x--x--x--x", "x-ox-ox-ox-o"), open: "--------x---" }, 1 / 3);
  const beatOf = join(foot, foot.and(hats), foot.and(hats.without("open")).and(hits({ snare: "----------o3" }, 1 / 3)));
  const roll = hits({ snare: "x---x---x---x--- x-x-x-x-xxxxxxxx" }), rise = lift * 4;
  const bite = ({ pluck: 4, metal: 2, growl: 2, horn: 1, bark: -4, grind: -4 })[crew.jaw] ?? -2;
  const swing = rand.pick(-0.28, 0.28), reply = rand.pick(2 / 3, 4 / 3, 5 / 3);
  const drive = rand.pick(0.55, 0.72, 0.89), grit = [-0.65, 0.2, -0.3, drive, 0.15];
  // Each gear holds for three bars. The triplet keeps coming back under a different vowel.
  const ratio = rand.pick([3, 3, 1.5, 3, 6, 3, 1, 3], [3, 1.5, 3, 3, 2, 6, 3, 1.5], [3, 6, 3, 2, 1, 1.5, 3, 3]);
  const tune = through(notes`1:96`.how({ ratio, open, grit, into: [0, 0.25, 1, 1.8, 0.6, 2, 0] }));
  const crash = hits({ crash: "X" }), down = hits({ fall: "x", boom: "x" }, 4);
  const wheels = { tune, jaw: through(jaw), low: through(floor), call: through(hook.loop(96 - reply).late(reply)), drums: through(beatOf.loop(96).and(crash)) };
  const answerTo = (bars, last) => ({
    name: last ? "in the teeth" : "a wheel slips", bars, heat: last ? 1 : 0.94,
    drums: beatOf.loop(4 * bars).and(crash), low: floor.loop(4 * bars),
    tune: notes`1:${4 * bars}`.how({ rate: last ? [3, 3, 6, 1] : [3, 1.5, 3], into: last ? [0, 2, 1, 0] : [1, 0.4, 1.5], open: last ? open.toReversed() : open, grit: last ? grit : grit.toReversed() }),
    jaw: (last ? jaw : jaw.reverse()).loop(4 * bars - 2 / 3).late(2 / 3),
    call: last ? changed : changed.reverse().short(0.6), air: down.lasting(4 * bars),
    move: { jaw: { pan: [swing, -swing, 0] }, tune: { echo: [-35, -22, -12] } },
  });
  return song({
    title: `${rand.pick("blind", "counterfeit", "two-way", "split", "backwards", "broken", "clockwork", "loaded", "sunken", "hissing", "frozen", "twisted", "missing", "borrowed")} ${crew.name}`,
    kind: crew.name, key: `${rand.pick(home, "e", "f", "f#", "g", "g#")} ${mode}`, bpm: crew.bpm + rand.int(-3, 3), master: { loud: 0.5, top: -1 },
    desk: { room: crew.walls, echo: echo({ beats: crew.delay, dark: crew.walls.dark, again: 0.49, into: "room" }) },
    players: {
      drums: drums(kit, { level: -2, press: 0.42, room: -24 }), low: sub808({ level: -8, drive: 1.4, ring: 10, grit: 0.3, duck: { by: "kick", under: 120, much: 0.72 } }),
      tune: wobble(throat, { into: [crew.jaw === throat ? "yoi" : crew.jaw, [throat, crew.jaw].includes("talk") ? "grind" : "talk"], level: -3, sub: 0, goes, cut: 82, duck: 0.34, room: -18 }),
      jaw: wobble(crew.jaw, { level: bite, sub: 0, goes: "bite", octave: 2, cut: 145, room: -14, echo: -16 }),
      call: { ...crew.call, level: -7, room: -10, echo: -12, cut: 170 }, air: sweeps({ level: -8 }),
    },
  }, function* () {
    yield { name: crew.name, bars: call, heat: 0.46, call: hook, drums: hats, jaw: jaw.loud(0.6), move: { jaw: { room: [-3, -14] } } };
    yield { name: "wind it up", bars: lift, heat: 0.68, gap: 1, drums: join(foot.loop(rise - 8), roll), air: hits({ rise: "x" }, rise),
      low: floor.loop(rise), tune: notes`1:${rise}`.how({ open: [-1, -0.2], rate: [1.5, 6] }), sweep: { tune: [0.35, 1], drums: [0.4, 1] } };
    yield { name: "the long turn", bars: turn, heat: 1, ...wheels, air: down.lasting(4 * turn),
      move: { tune: { pan: [0, swing], echo: [-40, -32] }, jaw: { pan: [0, -swing] } } };
    yield { name: "two wheels catch", bars: lock, heat: 0.88, ...wheels,
      move: { tune: { pan: [swing, -swing], echo: [-32, -11] }, jaw: { pan: [-swing, swing], level: [bite, bite - 7, bite] } } };
    yield { name: "over the centre", bars: 24 - turn - lock, heat: 1, ...wheels,
      move: { tune: { pan: [-swing, 0], echo: [-11, -24] }, jaw: { pan: [swing, 0] } } };
    yield { name: "floating free", bars: clear, heat: 0.39, drums: hats.loud(0.5), call: changed, low: floor.loud(0.53),
      move: { call: { echo: [-12, -6, -18] }, echo: { again: [0.49, 0.82, 0.3] } } };
    yield answerTo(turn, false);
    yield { name: "half a tooth", bars: lock, heat: 0.88, drums: beatOf.without("hat").and(hits({ ride: "x-----x-----" }, 1 / 3)),
      low: floor, jaw: jaw.fast(1 / 2), tune: notes`5:${4 * lock}`.how({ rate: [1.5, 1, 3], into: [1, 2, 1], grit: [-0.9, drive], open }),
      move: { jaw: { echo: [-18, -6, -14] }, tune: { room: [-9, -22] } } };
    yield answerTo(answer, true);
    yield { name: "one tooth left", bars: 3, heat: 0.42, jaw: jaw.take(8).lasting(12), call: hook.take(4).lasting(12), drums: foot.take(1).lasting(12) };
  });
}
