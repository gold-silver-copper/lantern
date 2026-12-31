// Longwave. One animal under the boat. It takes the whole first drop to pass under us.
// The second time we hear it breathe in shorter calls. The song on deck keeps going.
import { chords, echo, hits, join, notes, room, song, stack, through } from "../music/index.js";
import { RULES, grown } from "../music/grow.js";
import { turns } from "../music/random.js";
import { ownRules } from "../music/rules.js";
import { bell, clarinet, drums, epiano, flute, haze, lead, musicbox, pluck, stab, supersaw, sweeps, theremin, vibraphone, voice, wobble } from "../players/index.js";

// Each night lends a foot, a way (lengths of the call, dive, lull and two answers), and a pair of voices.
const night = (kick, way, mouth, tune) => ({ kick, way, mouth, tune });
const light = { level: -3, echo: -10, room: -11 };
const glass = bell("glass", light), wire = theremin(light), sail = flute(light), lamp = pluck(light), keys = epiano(light), cry = voice("oh", light);
const flare = lead({ ...light, shape: "square", open: 2500, voices: 2 }), rail = vibraphone(light), sky = supersaw(light), box = musicbox(light);

// The three figures beside the water are the size of the room, the length of a reflection in beats and the time between two calls in bars.
export const SHOALS = [
  { name: "pilot light", kit: "dub", bpm: 140, mode: "minor", water: [1.7, 3 / 4, 5], mist: "dark", strike: "rave",
    tune: notes`5:2 3:1 2:1 | 1:3 -:1 | 1:1 3:1 5:2`, over: chords`i | VI | i | VII | iv`, hat: "x-x---x-x-x-x-xx",
    rate: [4, 2, 1, 1 / 2, 1 / 16, 1 / 16, 1 / 16, 1 / 4, 1, 2, 4], open: [0.7, -0.4, 0.2, 0.65, 0, 0.8],
    takes: [night("X-----x-------x-", [5, 20, 7, 9, 11], "wub", glass), night("X--x-------x----", [7, 23, 6, 10, 8], "water", wire), night("X---------x--x--", [6, 25, 5, 7, 12], "growl", keys)] },
  { name: "iron lung", kit: "steel", bpm: 146, mode: "phrygian", water: [0.7, 1 / 2, 7], mist: "strings", strike: "brass",
    tune: notes`1:1 -:1 2:1 1:1 | 5:3 4:1 | 2:3 1:1`, over: chords`i | II | i | i | VII | II`, hat: "x-xxx---x-x---x-",
    rate: [6, 3, 4, 1, 1 / 16, 1 / 16, 1 / 16, 2, 3, 6], open: [0.8, 0.2, -0.65, 0.85, -0.5, 0.6, 0.9],
    takes: [night("X--x--x---------", [6, 22, 5, 7, 10], "grind", flare), night("X-x---------x-x-", [5, 21, 7, 11, 6], "bark", cry), night("X------x--x----x", [7, 24, 5, 8, 9], "tear", sky)] },
  { name: "sounding line", kit: "dusty", bpm: 134, mode: "dorian", water: [2.6, 5 / 4, 6], mist: "air", strike: "organ",
    tune: notes`6:3 5:1 | 3:2 4:1 3:1 | 1:4`, over: chords`i7 | IV | i7 | v | IV`, hat: "--x---x---x-xx--",
    rate: [3, 1, 1 / 4, 1 / 16, 1 / 16, 1 / 16, 1 / 8, 1 / 4, 1 / 2, 1, 3], open: [0, 0.4, -0.5, 0.3, -0.35],
    takes: [night("X-----------x---", [7, 26, 10, 12, 6], "deep", wire), night("X-----x---------", [9, 23, 7, 10, 7], "hollow", sail), night("X---------x----x", [6, 28, 9, 9, 11], "water", rail)] },
  { name: "red shift", kit: "machine", bpm: 143, mode: "harmonic", water: [1.2, 3 / 2, 5], mist: "glass", strike: "hoover",
    tune: notes`8:2 7:2 | 5:1 6:1 5:1 3:1 | 2:2 1:2`, over: chords`i | VI | iv | V | i | V`, hat: "x-xx-xx-x-xx-xx-",
    rate: [4, 4, 2, 3, 1 / 2, 1 / 4, 1 / 16, 1 / 16, 1 / 16, 1, 4], open: [0.5, -0.3, 0.8, 0.4, -0.4, 0.45],
    takes: [night("X----x-----x--x-", [5, 21, 8, 10, 12], "yoi", sky), night("X--x--x---x-----", [6, 25, 7, 6, 11], "colour", glass), night("X-x----------x--", [7, 20, 6, 9, 7], "talk", flare)] },
  { name: "under ice", kit: "cellar", bpm: 136, mode: "minor", water: [3.1, 7 / 4, 7], mist: "glass", strike: "organ",
    tune: notes`3:1 2:1 3:2 | 5:3 -:1 | 8:2 7:1 5:1`, over: chords`i | III | VI | i | iv | VI | v`, hat: "x-------x---x-x-",
    rate: [4, 1 / 2, 1 / 16, 1 / 16, 1 / 16, 1 / 4, 1, 1 / 4, 2, 4], open: [-0.2, 0.5, -0.4, 0.65, -0.25],
    takes: [night("X------x--------", [9, 27, 7, 5, 12], "water", box), night("X----------x----", [6, 24, 9, 11, 7], "deep", glass), night("X----x--------x-", [7, 22, 8, 12, 9], "radio", wire)] },
  { name: "foghorn", kit: "heavy", bpm: 139, mode: "mixolydian", water: [2.1, 2, 6], mist: "warm", strike: "brass",
    tune: notes`5:3 7:1 | 8:4 | 5:2 4:1 3:1`, over: chords`I | IV | I | VII | IV`, hat: "x-x-x-x---x-x---",
    rate: [3, 3, 1, 1 / 16, 1 / 16, 1 / 16, 1, 3, 3], open: [0.9, -0.1, 0.65, 0.1, 1],
    takes: [night("X-----x---x-----", [6, 23, 6, 12, 5], "horn", cry), night("X---x---------x-", [7, 20, 7, 6, 9], "growl", clarinet(light)), night("X-------x---x---", [5, 24, 9, 8, 11], "wub", sky)] },
  { name: "crack in the hull", kit: "press", bpm: 148, mode: "hijaz", water: [0.5, 3 / 8, 5], mist: "dark", strike: "hoover",
    tune: notes`1:1 2:1 3:2 | -:1 4:1 3:1 2:1 | 3:2 1:2`, over: chords`I | II | I | iv | II`, hat: "xx-x-xx-xx-x-x-x",
    rate: [6, 2, 6, 1 / 4, 1 / 16, 1 / 16, 1 / 16, 3, 1, 6], open: [1, -0.45, 0.85, -0.65, 0.45, -0.1, 0.9],
    takes: [night("X-xx-------x----", [5, 20, 5, 9, 8], "metal", flare), night("X--x---------xx-", [6, 23, 8, 7, 10], "grind", lamp), night("X----xx---x--x--", [7, 21, 6, 10, 6], "tear", rail)] },
  { name: "bottle green", kit: "wood", bpm: 132, mode: "dorian", water: [1.4, 4 / 3, 7], mist: "warm", strike: "organ",
    tune: notes`1:2 3:1 5:1 | 6:2 -:1 5:1 | 4:3 3:1`, over: chords`i | IV | III | IV | i | v`, hat: "x---x-xx--x---xx",
    rate: [3, 1, 1 / 2, 1 / 4, 1 / 16, 1 / 16, 1 / 16, 1 / 2, 3], open: [0.3, 0.65, -0.25, 0.45, 0],
    takes: [night("X---x------x----", [7, 25, 9, 11, 7], "hollow", keys), night("X------x------x-", [8, 22, 7, 10, 9], "pluck", sail), night("X--x--------x---", [9, 26, 5, 8, 12], "deep", lamp)] },
  { name: "night ferry", kit: "wide", bpm: 141, mode: "minor", water: [1.8, 5 / 8, 5], mist: "strings", strike: "rave",
    tune: notes`-:1 5:2 6:1 | 5:1 3:3 | 2:1 1:3`, over: chords`i | iv | VI | III | VII`, hat: "x-xx--x-x-xx--x-",
    rate: [4, 2, 1, 2, 1, 1 / 16, 1 / 16, 1 / 16, 1 / 2, 2, 4], open: [0.1, 0.8, -0.4, 0.65, 0.2, 0.7],
    takes: [night("X----x----x-----", [6, 24, 7, 8, 11], "colour", lamp), night("X------x----x--x", [7, 21, 9, 12, 5], "yoi", keys), night("X-x---x---------", [5, 25, 7, 10, 7], "wub", box)] },
  { name: "riptide", kit: "tight-heavy", bpm: 145, mode: "phrygian", water: [0.9, 2 / 3, 6], mist: "air", strike: "brass",
    tune: notes`2:1 1:2 2:1 | 4:1 5:1 4:2 | 2:2 1:2`, over: chords`i | II | iv | i | II | VII`, hat: "xxxx--x-x-xx--xx",
    rate: [6, 3, 1, 1 / 16, 1 / 16, 1 / 16, 1 / 2, 3, 1, 6], open: [0.8, -0.45, 0.5, 0.9, -0.3, 0.75],
    takes: [night("X--x-------x-x--", [5, 22, 6, 11, 9], "growl", rail), night("X-x--x--------x-", [6, 20, 7, 7, 12], "metal", sky), night("X-----x---xx----", [7, 23, 5, 9, 6], "bark", cry)] },
  { name: "ghost net", kit: "hall", bpm: 137, mode: "harmonic", water: [2.8, 5 / 2, 7], mist: "strings", strike: "organ",
    tune: notes`7:1 8:3 | -:1 5:1 3:2 | 4:1 2:1 1:2`, over: chords`i | iv | VI | V | i | iv | V`, hat: "--x---xx--x-x---",
    rate: [4, 1, 1 / 2, 1 / 16, 1 / 16, 1 / 16, 1 / 4, 1 / 2, 1, 2, 4], open: [-0.25, 0.5, 0.1, 0.75, -0.35],
    takes: [night("X----------x--x-", [8, 28, 7, 12, 10], "radio", sail), night("X---x-----x-----", [7, 24, 10, 7, 11], "talk", box), night("X------x-----x--", [9, 26, 6, 9, 12], "hollow", wire)] },
  { name: "blue fire", kit: "tight", bpm: 144, mode: "lydian", water: [1.5, 1, 5], mist: "glass", strike: "rave",
    tune: notes`1:1 5:2 4:1 | 3:2 2:1 3:1 | 5:4`, over: chords`I | II | I | V | II`, hat: "x-x-xxx---x-xxx-",
    rate: [4, 2, 4, 2, 1 / 16, 1 / 16, 1 / 16, 1, 2, 4], open: [0.7, -0.1, 0.55, -0.55, 0.75, 0.4],
    takes: [night("X-x------x----x-", [7, 23, 5, 10, 9], "talk", sky), night("X----x------x--x", [5, 22, 9, 8, 7], "horn", flare), night("X--x------x----x", [6, 20, 7, 12, 6], "colour", glass)] },
];

export function shoal(rand) {
  const n = Number(/(?:^|\/)(\d+)$/.exec(rand.seed)?.[1]) || rand.fork("boat").int(1, 108);
  const c = SHOALS[(n - 1) % SHOALS.length], { beat, way, voice } = turns(n);
  const { mouth, tune: singer } = c.takes[voice];
  return { ...c, kick: c.takes[beat].kick, way: c.takes[way].way, mouth, singer, into: [c.takes[(voice + 1) % 3].mouth, c.takes[(voice + 2) % 3].mouth] };
}

// One attack. The fins, the jaw and the throat do not reach their furthest point together.
function breath(c, bars, which) {
  const lift = c.mode === "phrygian" || c.mode === "hijaz" ? 1 : 2;
  const shapes = {
    dive: { rate: c.rate, open: c.open, glide: [0, 0, lift, 0, 0, -1, 0, 0], grit: [0.1, 0.8, -0.5, 0.3, 0.95, 0], into: [0, 0.15, 1, 0.35, 0, 2, 0] },
    calls: { rate: [1, 1 / 2, 1 / 8, 1 / 2, 2], open: [-0.7, 0, -0.3, 0.2], glide: [0, lift, 0], grit: [-0.7, 0.35], into: [0, 0.6, 0] },
    turns: { rate: c.rate.toReversed(), open: c.open.toReversed(), glide: [0, -1, 0, lift, 0], grit: [0.75, 0, 1, 0.35], into: [2, 1, 0, 0.7] },
    rises: { rate: [1 / 8, 1 / 4, 1, 3, 1 / 2, 2, 4], open: [0.3, -0.2, 0.8, 0.1, 1], glide: [0, 0, lift, 0, 0, -2], grit: [0.15, -0.3, 0.8, 1], into: [0.7, 2, 1, 0] },
  };
  return notes`1:${bars * 4}%92`.how(shapes[which]);
}

// A foot on one, the wall on three. Every third bar gives way to a different kick;
// the open hat comes round every five beats, and a fill every seven bars.
function feet(c, bars, last) {
  const step = (kick) => hits({ kick, snare: "--------X-------" });
  const core = join(step(c.kick), step(last ? "X--x--------x---" : c.kick), step(last ? "X-----x----x--x-" : "X----------x----"));
  const run = hits({ snare: "--xx3---" }).loud(0.7).late(26);
  return through(stack(core.loop(bars * 4), hits({ hat: c.hat }).loop(bars * 4), hits({ open: "------x-------------" }).loop(bars * 4), run.loop(bars * 4), hits({ crash: "X" })));
}

export default function longwave(rand) {
  const c = shoal(rand), [call, dive, lull, turn, rise] = c.way, [size, beats, space] = c.water;
  const rules = ownRules(rand, "tune", () => RULES);
  const life = grown(rand.fork("song"), "tune", { env: { tune: c.tune }, way: c.over, rules, many: 6, tries: 18 });
  const sung = (i) => life[i].line.lasting(space * 4);
  const bed = c.over.how({ bright: [-0.45, 0.45, -0.2] });
  const sign = through(notes`1+5:1 -:5 3+5:1/2 -:11/2`.late(3));
  const climb = (bars, name, tune) => ({ name, bars, heat: 0.4, gap: 1, tune, bed, low: breath(c, bars, "calls").loud(0.45),
    drums: join(hits({ snare: "--------x-------", hat: "--x---x---x---x-" }).loop(bars * 4 - 8), hits({ snare: "x---x---x-x-x-3-" }).loop(8)).loud(0.67),
    air: hits({ rise: "x" }, 7).late(bars * 4 - 8).lasting(bars * 4), sweep: { bed: [0.3, 1], low: [0.35, 0.8] },
    move: { echo: { again: [0.35, 0.78, 0.22], level: [0, 0, -36] }, room: { level: [0, 0, -36] } } });
  const crash = hits({ fall: "x", boom: "x" }, 4);
  const first = { low: through(breath(c, dive, "dive")), drums: feet(c, dive, false), tune: through(join(sung(0), sung(1), sung(2)).late(1)) };
  const last = { low: through(join(breath(c, turn, "turns"), breath(c, rise, "rises"))), drums: feet(c, turn + rise, true), tune: through(join(sung(4), sung(5), sung(0))) };
  const head = Math.floor(dive / 3), back = Math.floor((dive - head) / 2);
  return song({
    title: `${rand.pick("black", "blind", "slow", "deep", "silent", "lost", "cold")} ${rand.pick("signal", "water", "crossing", "lights", "current", "sound")}`,
    kind: c.name, bpm: rand.int(c.bpm - 2, c.bpm + 2), key: `${rand.pick("d", "eb", "e", "f", "f#", "g")} ${c.mode}`,
    players: {
      drums: drums(c.kit, { level: 0, room: -18 }), low: wobble(c.mouth, { into: c.into, level: -6, sub: 0.7, duck: 0.7, room: -24 }),
      tune: c.singer, bed: haze(c.mist, { level: -10, attack: 0.22, room: -8 }), sign: stab(c.strike, { level: -7, echo: -9 }), air: sweeps(),
    },
    desk: { room: room({ seconds: 1.2 + 1.6 * size, size, dark: 0.53 }), echo: echo({ beats, again: 0.46, dark: 0.6, into: "room" }) }, master: { loud: 0.5, top: -2 },
  }, function* () {
    yield climb(call, "a light on the water", sung(0));
    yield { ...first, name: "the head", bars: head, heat: 1, air: crash.lasting(head * 4), sign };
    yield { ...first, name: "under the keel", bars: back, heat: 0.88, bed: bed.loud(0.75), move: { low: { room: [-24, -9, -24] }, tune: { echo: [-10, -5, -10] } } };
    yield { ...first, name: "the tail", bars: dive - head - back, heat: 1, sign, move: { echo: { again: [0.46, 0.8] } } };
    yield climb(lull, "drifting", join(sung(3), sung(0)));
    yield { ...last, name: "turning back", bars: turn, heat: 1, sign, air: crash.lasting(turn * 4) };
    yield { ...last, name: "it breaks the surface", bars: rise, heat: 1, bed, sign, move: { sign: { pan: [-0.45, 0.45, 0] }, bed: { room: [-8, -3] } } };
    yield { name: "the wake", bars: space, heat: 0.32, bed, tune: sung(0), sweep: { bed: [0.8, 0.25] }, move: { echo: { again: [0.68, 0.35] } } };
  });
}
