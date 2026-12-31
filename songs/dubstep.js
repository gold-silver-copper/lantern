// Dubstep. Half time, a sub on the one, and over it a growl that learns to talk. It has one
// word of two beats, and says it in its sleep before anything has begun. In every drop its
// sentence is rewritten by a rule: it asks, it is contradicted, it shows its teeth; and the
// feet take up its habits. The second half is the first one's program turned about. In the
// greatest drop the sentence it began with is answered by the one it has learnt to make, with
// the tune over them; and then the growls have the tune's own notes. What one knows a song by
// before anybody has said a word is its character: its beat, kit, sub, chords, lead and first bars.
import { best, song, chords, hits, join, stack, rest, notes, q, readKey } from "../music/index.js";
import { echo, room } from "../music/desk.js";
import { ROLL, back, closing, echoes, hook, into, leave, swell } from "../music/club.js";
import { told } from "../music/cut.js";
import { SPEECH, clear, fill, lived, notUnder, rootless, stamped, sunk, upright, walking, word } from "../music/dubstep.js";
import { TASTES, travelled } from "../music/harmony.js";
import { growing, ownSeed } from "../music/rules.js";
import { bell, clean, drums, epiano, flute, haze, lead, musicbox, piano, pluck, shout, strings, sub808, supersaw, sweeps, tonewheels, vibraphone, voice, wobble } from "../players/index.js";

/** Whose mouths they are, how a word of theirs falls apart, and how much of it there is. `goes` are ways a song may go once it has begun, scene by scene: one with a `?` is left out by some, a number is how many bars it lasts. */
const KINDS = {
  // It talks.
  brostep: {
    goes: [
      "drop drop calm drop climb4 turned turned all says ash",
      "drop drop climb4? drop calm climb4 turned all says turned ash",
      "drop drop climb4? drop calm4 climb turned turned all says ash",
    ],
    bpm: [142, 150], one: ["yoi", "wub", "talk", "horn"], two: ["growl", "tear", "grind", "metal"], third: ["bark", "radio"], lips: "round",
    says: { teeth: 0.4, threes: 0.1, air: 0.1, wobs: [2, 3, 4, 6] }, ways: [chords`i | VI | III | VII`, chords`VI | VII | i | v`, chords`i | iv | VI | V`],
  },
  // One bark in threes.
  riddim: {
    goes: [
      "drop drop calm climb4? drop climb4 turned turned all says ash",
      "drop drop drop calm climb turned all turned says ash",
      "drop drop drop calm4 climb4 turned turned all says stop",
    ],
    bpm: [140, 145], one: ["bark", "hollow"], two: ["wub", "yoi", "horn", "radio"], third: ["tear", "grind"], lips: "bite",
    says: { teeth: 0.5, threes: 0.85, air: 0.1, wobs: [3, 6], flat: true }, ways: [chords`i | i | II | i`, chords`i | VI | i | VII`, chords`i | i | i | v`],
  },
  // Almost nothing, very low.
  deep: {
    goes: [
      "drop drop calm4 climb4? drop turned turned all says ash",
      "drop drop drop calm4 climb4 turned all says turned ash",
      "drop drop calm4 climb4 drop turned turned all says ash",
    ],
    bpm: [138, 141], swing: 0.56, one: ["deep", "water"], two: ["wub", "hollow", "pluck"], third: ["yoi", "talk"], lips: "round", sparse: true,
    says: { teeth: 0.1, threes: 0.1, air: 0.25, wobs: [1, 3 / 2, 2, 3] }, ways: [chords`i7 | iv7 | i7 | v7`, chords`i9 | VI7 | iv7 | i9`, chords`i7 | i7 | II | i7`],
  },
  // Torn metal, and then nothing.
  tearout: {
    goes: [
      "drop drop calm climb4 drop turned turned all says stop",
      "drop drop climb4? drop calm4 climb4 turned all says turned stop",
      "drop drop climb4? drop calm climb turned turned all says stop",
    ],
    bpm: [146, 152], one: ["tear", "grind"], two: ["growl", "metal", "radio"], third: ["bark", "yoi"], lips: "bite",
    says: { teeth: 0.8, threes: 0, air: 0.2, wobs: [4, 6, 8], flat: true }, ways: [chords`i | II | i | VII`, chords`i | VI | iv | II`, chords`i | i | II | II`],
  },
  // Chords for a bass: every wobble is a colour of the tune's.
  colour: {
    goes: [
      "drop drop calm climb4? drop climb4 turned turned all again ash",
      "drop drop drop calm climb4 turned all again turned ash",
      "drop drop drop calm4 climb4 turned turned all again ash",
    ],
    bpm: [144, 150], one: ["colour"], two: ["talk", "wub", "yoi"], third: ["growl", "horn"], lips: "round", bright: true,
    says: { teeth: 0.25, threes: 0.15, air: 0.05, wobs: [2, 3, 4] }, ways: [chords`VI | VII | i | III`, chords`IV | V | vi | iii`, chords`VI | III | VII | i`, chords`i | VII | VI | VI`],
  },
};
/**
 * Whole characters, by kind. `beat`: two bars, the snare on three and the kick on the one. `low`: who has no word for it has a sub
 * that says what the growls said; one is `struck` with the kick, one `walks`. `chords`: a rhythm they are struck in, or
 * `held`, `broken` in every other bar, or `one` note of them. `space`: the `room` its chords and its tune stand in and the `wall` its snare is thrown
 * against (seconds, size, how dark, how loud they are in it), its `dub` echo (beats, how much again, how dark), who is caught in that on the way `up` and who `down` in a drop. `fourth`: how the fourth bar ends. `begins`: the first scenes, up to the drop. Which one a song has goes by its
 * number: so no two in a row have the same, and all are used alike.
 */
export const CHARACTERS = {
  // Garage has not been forgotten: the second kick pulls, hats open off the beat, and a piano is late on purpose.
  "two steps": { kind: "brostep", kit: "tight-heavy", low: "struck", chords: "------x---x---x- ------x---x-x---", begins: "chords climb4",
    beat: hits({ kick: "X---------x----- X-----x---x-----", snare: "--------X-------", ghost: "-------o-------- -------o------o-", hat: "x---x---x---x---", open: "--x---x---x---x-" }),
    bed: piano({ level: -9, octave: 3 }), tune: supersaw({ level: -6, open: 5200 }), line: musicbox({ level: -8, octave: 5, echo: -9 }),
    space: { room: [0.9, 0.5, 0.3, -9], wall: [0.35, 0.25, 0.15, -6], dub: [3 / 4, 0.45, 0.4], up: "bed", down: "hands" } },
  // Half time as everybody knows it, and a few violins.
  "the usual": { kind: "brostep", kit: "heavy", chords: "x---------x-----", begins: "sleep climb4",
    beat: hits({ kick: "X--x----------x- X--x------x-----", snare: "--------X-------", hat: "x-x-x-x-xox-xox-" }),
    bed: haze("dark", { level: -10, attack: 0.08 }), tune: strings("violin", { level: -6, players: 4 }), line: bell("glass", { level: -8, echo: -10 }),
    space: { room: [2.6, 1.2, 0.4, -10], wall: [1.1, 0.7, 0.2, -8], dub: [0.5, 0.5, 0.5], up: "tune", down: "growl" } },
  // Iron: hats that never rest, a wall of chords.
  "the press": { kind: "brostep", kit: "steel", chords: "held", begins: "speaks climb4",
    beat: hits({ kick: "X-----x--------- X--x--x---------", snare: "--------X-------", clap: "--------x-------", hat: "xoxxxoxxxoxxxoxo", china: "---------------- ------------x---" }),
    bed: haze("warm", { level: -11, attack: 0.08 }), tune: lead({ level: -6, shape: "square", drive: 1.2, open: 4200 }), line: pluck({ level: -8, octave: 4, echo: -12 }),
    space: { room: [1.6, 0.9, 0.15, -14], wall: [0.5, 0.3, 0.05, -5], dub: [1 / 4, 0.6, 0.2], up: "line", down: "hands" } },
  // A stadium: a ride in quarters, a choir, and one at a piano whom everybody can hear.
  "the arena": { kind: "brostep", kit: "heavy", low: "walks", chords: "held", begins: "alone climb4",
    beat: hits({ kick: "X------------x-- X------x-----x--", snare: "--------X-------", clap: "--------x-------", ride: "x---x---x---x---" }),
    bed: voice("ah", { choir: true, octave: 3, level: -13 }), tune: piano({ level: -4 }), line: vibraphone({ level: -8, echo: -12 }),
    space: { room: [5, 2.2, 0.35, -8], wall: [2.8, 1.8, 0.25, -9], dub: [1, 0.45, 0.5], up: "tune", down: "line" } },
  // It swings in threes, and the sub is the kick.
  "in threes": { kind: "riddim", kit: "tight-heavy", low: "struck", chords: "one", begins: "feet climb4",
    beat: hits({ kick: "X----x---x-- X----x---x-x", snare: "------X-----", hat: "x-xx-xx-xx-x" }, 1 / 3),
    bed: haze("dark", { level: -10, attack: 0.08 }), tune: clean({ level: -4 }), line: bell("glass", { level: -8, echo: -10 }),
    space: { room: [1.2, 0.6, 0.5, -12], wall: [0.25, 0.2, 0.2, -5], dub: [2 / 3, 0.55, 0.5], up: "tune", down: "growl" } },
  // Four square blows, a bar with a hole in it, and one stab.
  "the stamp": { kind: "riddim", kit: "steel", chords: "x--------------- ----------------", begins: "speaks climb4",
    beat: hits({ kick: "X-----x--------- X---------------", snare: "--------X-------", clap: "--------x-------", hat: "x---x---x---x---" }), fourth: hits({ snare: "X-------", tom: "----x-x-" }),
    bed: haze("warm", { level: -8, attack: 0.01, release: 0.3 }), tune: supersaw({ level: -6, open: 4200 }), line: musicbox({ level: -8, octave: 5, echo: -9 }),
    space: { room: [0.7, 0.4, 0.2, -10], wall: [1.6, 1, 0.1, -8], dub: [1, 0.5, 0.3], up: "hands", down: "bed" } },
  // People of a chapel over one bark; hats only off the beat.
  "vespers": { kind: "riddim", kit: "heavy", chords: "held", begins: "opens climb",
    beat: hits({ kick: "X--------------- X---------x--x--", snare: "--------X-------", open: "--x---x---x---x-", foot: "x---x---x---x---" }),
    bed: voice("oh", { choir: true, octave: 3, level: -13 }), tune: voice("ah", { level: -6 }), line: vibraphone({ level: -8, echo: -12 }),
    space: { room: [7, 2.4, 0.5, -7], wall: [3.5, 2, 0.4, -11], dub: [3 / 2, 0.45, 0.6], up: "tune", down: "tune" } },
  // A cellar: almost nothing, and a flute.
  "smoke": { kind: "deep", kit: "heavy", chords: "------x---x---x-", begins: "under4 climb4",
    beat: hits({ kick: "X----------x---- X---------------", snare: "--------X-------", hat: "x-x-x-x-x-x-x-xo x-x-x-x-x---x---" }),
    bed: haze("dark", { level: -10, attack: 0.08 }), tune: flute({ level: -5, octave: 4, echo: -10 }), line: bell("glass", { level: -8, echo: -10 }),
    space: { room: [2, 1, 0.7, -9], wall: [1.4, 0.9, 0.6, -9], dub: [3 / 4, 0.62, 0.6], up: "tune", down: "hands" } },
  // Late at night, by an electric piano; the kick and the sub are one.
  "the night bus": { kind: "deep", kit: "dub", low: "struck", chords: "broken", begins: "feet climb4",
    beat: hits({ kick: "X---------x----- X--x------x-----", snare: "--------X-------", rim: "------x-------x- ------x-----x---", foot: "x-xxx-x-x-xxx-x-" }),
    bed: epiano({ level: -9, octave: 3, tremolo: 0.7 }), tune: clean({ level: -4, echo: -12 }), line: vibraphone({ level: -8, echo: -12 }),
    space: { room: [1.1, 0.5, 0.55, -11], wall: [0.6, 0.4, 0.5, -7], dub: [3 / 4, 0.55, 0.7], up: "line", down: "growl" } },
  // Toms far down, a pad that holds one note, and somebody who strikes bars of metal.
  "the well": { kind: "deep", kit: "tight-heavy", chords: "one", begins: "feet climb4",
    beat: hits({ kick: "X--------------- X--x----------x-", snare: "--------X-------", tom: "------x---x----- ------x---x--x--", rim: "---x--------x---", foot: "x---x---x---x---" }),
    bed: haze("air", { level: -8, attack: 0.2 }), tune: vibraphone({ level: -3, echo: -12 }), line: flute({ level: -9, octave: 4, echo: -9 }),
    space: { room: [6, 1.6, 0.7, -9], wall: [2.2, 1.2, 0.7, -10], dub: [3 / 2, 0.6, 0.7], up: "tune", down: "hands" } },
  // Steppers: the kick on all four, a sub that walks, an organ off the beat.
  "steppers": { kind: "deep", kit: "dub", low: "walks", chords: "--x---x---x---x-", begins: "chords4 climb4",
    beat: hits({ kick: "X---X---X---X---", snare: "--------X-------", rim: "---x------x----- ---x------x--x--", hat: "--x---x---x---x-" }),
    bed: tonewheels({ level: -11, octave: 3, echo: -14 }), tune: voice("oo", { level: -6, echo: -10 }), line: musicbox({ level: -8, octave: 5, echo: -9 }),
    space: { room: [1.8, 0.8, 0.6, -10], wall: [2.6, 1.3, 0.55, -9], dub: [3 / 4, 0.68, 0.55], up: "bed", down: "bed" } },
  // Nobody asked: it is there at once.
  "the saw": { kind: "tearout", kit: "steel", chords: "x-----x--------- x--x--x---------", begins: "sudden sleep climb4",
    beat: hits({ kick: "X--x--x--------- X--x--x-------x-", snare: "--------X-------", hat: "x-x-x-x-x-x-x-x-", china: "x---------------" }),
    bed: haze("warm", { level: -9, attack: 0.01, release: 0.2 }), tune: epiano({ level: -3 }), line: musicbox({ level: -8, octave: 5, echo: -9 }),
    space: { room: [1, 0.6, 0.1, -13], wall: [0.9, 0.7, 0.05, -7], dub: [0.5, 0.5, 0.2], up: "hands", down: "growl" } },
  // Feet that stutter, the sub in them, and a piano hit with the whole arm.
  "the drill": { kind: "tearout", kit: "tight-heavy", low: "struck", chords: "x--------------- ------------x---", begins: "speaks climb4",
    beat: hits({ kick: "X-xx--x--------- X-xx----------xx", snare: "--------X-------", hat: "x---x---x---x-xx x---x---x-x-x---" }),
    bed: piano({ level: -7, octave: 3 }), tune: lead({ level: -6, shape: "square", drive: 1.2, open: 4200 }), line: bell("glass", { level: -8, echo: -10 }),
    space: { room: [0.5, 0.3, 0.3, -10], wall: [0.2, 0.15, 0.1, -4], dub: [3 / 8, 0.55, 0.3], up: "bed", down: "bed" } },
  // A sub under every foot, toms where a line ends, and one dark note.
  "the march": { kind: "tearout", kit: "heavy", low: "struck", chords: "one", begins: "feet8 climb4",
    beat: hits({ kick: "X-----X---x----- X-----X---------", snare: "--------X-------", hat: "x---x---x---x---" }), fourth: hits({ snare: "X-------", tom: "----x---", floor: "------x-" }),
    bed: haze("dark", { level: -9, attack: 0.08 }), tune: lead({ level: -6, shape: "saw", drive: 1, open: 3600 }), line: bell("glass", { level: -8, echo: -10 }),
    space: { room: [3.5, 1.6, 0.5, -10], wall: [1.9, 1.4, 0.3, -8], dub: [1, 0.5, 0.5], up: "hands", down: "growl" } },
  // A ride like rain over a piano by itself.
  "the wire": { kind: "tearout", kit: "tight-heavy", chords: "held", begins: "alone climb4",
    beat: hits({ kick: "X----------x--x- X-x--------x----", snare: "--------X-------", ghost: "-----o---------- -----o--------o-", ride: "x-x-x-x-x-x-x-x-" }),
    bed: haze("dark", { level: -10, attack: 0.08 }), tune: piano({ level: -4 }), line: pluck({ level: -8, octave: 4, echo: -12 }),
    space: { room: [2.2, 1, 0.2, -11], wall: [0.3, 0.2, 0.05, -5], dub: [3 / 4, 0.5, 0.3], up: "tune", down: "line" } },
  // Everything is a chord: feet and growl have the one, and the chords what is left.
  "neon": { kind: "colour", kit: "tight-heavy", low: "struck", chords: "----x--x------x- ----x--x--x-----", begins: "chords4 climb4",
    beat: hits({ kick: "X--x------x----- X-----x-----x---", snare: "--------X-------", clap: "--------x-------", hat: "x-x-x-xox-x-x-xo" }),
    bed: supersaw({ level: -12, octave: 4, open: 4200, release: 0.22 }), tune: pluck({ level: -4, octave: 4, bright: 0.8, echo: -16 }), line: musicbox({ level: -8, octave: 5, echo: -9 }),
    space: { room: [1.5, 0.8, 0.1, -10], wall: [0.7, 0.5, 0.1, -7], dub: [0.5, 0.5, 0.2], up: "tune", down: "bed" } },
  // Lighter on its feet: a shuffle of ghosts, an electric piano off the beat, a sub that walks.
  "the garage": { kind: "colour", kit: "dub", low: "walks", chords: "--x---x---x---x-", begins: "feet8 climb4",
    beat: hits({ kick: "X------x--x----- X---------x---x-", snare: "--------X-------", ghost: "---o--o------o-- ---o--o-----o--o", open: "--x---x---x---x-" }),
    bed: epiano({ level: -8, octave: 3 }), tune: voice("oo", { level: -5, echo: -12 }), line: bell("glass", { level: -8, echo: -10 }),
    space: { room: [0.9, 0.6, 0.4, -9], wall: [0.45, 0.35, 0.3, -7], dub: [3 / 4, 0.55, 0.45], up: "bed", down: "hands" } },
  // Soft hats, a few chords off the beat on bars of metal, and somebody at a guitar.
  "the music box": { kind: "colour", kit: "heavy", chords: "------x--------- --x-------x-----", begins: "alone climb4",
    beat: hits({ kick: "X---------x----- X------------x--", snare: "--------X-------", hat: "o-o-o-o-o-o-o-o-", rim: "-------------x-- ----------x-----" }),
    bed: vibraphone({ level: -8, octave: 3, echo: -14 }), tune: clean({ level: -4, echo: -12 }), line: musicbox({ level: -8, octave: 5, echo: -9 }),
    space: { room: [4.5, 1.8, 0.3, -8], wall: [1.2, 0.8, 0.3, -9], dub: [3 / 2, 0.5, 0.4], up: "line", down: "bed" } },
  // Wide and slow: chords that stand like weather, and somebody singing.
  "weather": { kind: "colour", kit: "heavy", chords: "held", begins: "opens climb",
    beat: hits({ kick: "X-----x--------- X---------x-----", snare: "--------X-------", hat: "x-x-x-x-x-x-x-x- x-x-x-x-x-x-x---", open: "---------------- --------------x-" }),
    bed: haze("strings", { level: -13 }), tune: voice("ah", { level: -6 }), line: bell("glass", { level: -8, echo: -10 }),
    space: { room: [8, 2.5, 0.35, -8], wall: [2.4, 1.6, 0.35, -10], dub: [2, 0.45, 0.5], up: "tune", down: "growl" } },
  // A chapel that swings: three to a beat on the ride, an organ held under it.
  "sunday": { kind: "colour", kit: "steel", chords: "held", begins: "speaks climb4",
    beat: hits({ kick: "X----x------ X-------x--x", snare: "------X-----", ride: "x-xx-xx-xx-x", clap: "------x-----" }, 1 / 3),
    bed: tonewheels({ level: -12, octave: 3 }), tune: supersaw({ level: -6, open: 5200 }), line: vibraphone({ level: -8, echo: -12 }),
    space: { room: [5.5, 2, 0.45, -9], wall: [1.7, 1.1, 0.4, -9], dub: [4 / 3, 0.5, 0.5], up: "tune", down: "line" } },
};
/** Who goes round by this much each time comes as seldom as can be to where he has just been. */
const GOLDEN = (Math.sqrt(5) - 1) / 2;
/** What else a sub may do in a drop than say what the growls said; `flat` counts from the key and not from the chord. */
const LOWS = { struck: ({ drums }, key, flat) => stamped(drums, flat), walks: ({ over }, key) => walking(over, key).loop(32) };
/** How chords are played, where it is no rhythm. */
const PLAYED = { held: (way) => way, broken: (way) => way.arp(1 / 2, [0, 1, 2, 1]).loop(32).filter((e) => e.at % 8 < 4), one: (way) => way.map(({ chord, turns, ...e }) => ({ ...e, degree: chord.at(-1) })) };
const CELLS = ["3/2 1/2 2", "2 1 1", "3/2 3/2 1", "1 1 2", "1/2 1/2 1 2", "3/2 1/2 1 1", "1 1/2 1/2 2", "-1 1/2 1/2 2", "1 1 1 1", "3/2 1/2 1/2 3/2", "3/4 3/4 1/2 2"];
const SPARSE = ["3/2 1/2 1 -1", "1 1 1 -1", "-1 1/2 1/2 1 -1", "3/4 3/4 1 -3/2", "1 1/2 1/2 -2", "1/2 1 1 -3/2"];
/** Who strikes with the hands: they have a strip of their own, for they stand somewhere else than the feet and the plates. */
const HANDS = ["snare", "clap", "ghost", "rim", "tom", "floor"];
/** How loud each is in the echo that catches him (dB). */
const CAUGHT = { tune: -3, bed: -1, line: 0, hands: -9, growl: -6 }, SHUT = -60;
/** What a song is made of before it begins, and all that will become of it. */
export function material(rand) {
  const kind = rand.pick(Object.keys(KINDS)), k = KINDS[kind];
  // (Nothing is made of these: but every song there is was written after them, and would be another without.)
  for (let left = rand.pick(2, 1, 2, 1, 1, 1, 0, 2, 1); left > 0; left--) rand();
  const mode = k.bright ? rand.pick("minor", "major", "lydian") : rand.pick("minor", "phrygian", "minor", "harmonic");
  const { hook: tune, way: asked } = hook(rand, k.ways, { cells: k.sparse ? SPARSE : CELLS, plan: rand.pick("abacabph", "aeabaeph", "aiaeaiph", "abahpbah", "aabpaabh", "paeapaeh", "aiapbbih", "oaieoaph"), key: mode });
  const own = Object.values(CHARACTERS).filter((c) => c.kind === kind), at = (/\/(\d+)$/.exec(rand.seed)?.[1] ?? rand.fork("character").int(0, 99)) * GOLDEN, c = own[Math.floor((at % 1) * own.length)];
  const text = ownSeed(rand, ["talk", "talk, once it has turned about"], () => word(rand, k.says)), beat = ownSeed(rand, ["feet"], () => c.beat.loop(16));
  // (Here its feet were drawn, stroke by stroke. What it says was written after them, and stays as it was.)
  for (let left = 256 + rand.pick(8, 8, 12, 10); left > 0; left--) rand();
  return { kind, k, c, mode, tune, way: upright(asked, tune, readKey(`c ${mode}`).scale), text, ...lived(growing(rand), { text, beat, tune, way: asked, flat: k.says.flat, drops: 3, turns: 3, tunes: 6 }) };
}

export default function dubstep(chance) {
  const { kind, k, c, mode, tune: theme, way, tunes, turn, home, ...life } = material(chance), rand = chance.fork("stage");
  // (Where feet go in threes so do all who speak over them, and whoever keeps the time keeps to it.)
  const swung = life.feet[0].line.events.some((e) => e.at.d === 3), even = (line) => (swung ? SPEECH.threes.make({}, line) : line), [talk, feet] = [life.talk, life.feet].map((all) => all.map((x) => ({ ...x, line: even(x.line) }))), low = life.low.map(even);
  const [one, two, three] = [rand.pick(k.one), rand.pick(k.two), rand.pick(k.third)], tonic = rand.pick("f", "f#", "g", "g#", "a"), key = `${tonic} ${mode}`;
  /** A sentence, to each mouth what is his. */
  const throats = (line) => Object.fromEntries([one, two, three].map((who, m) => [who, line.filter((e) => e.m === m)]));
  // Under a note that is held there is room for an answer too.
  const answered = (tune) => echoes(tune.map((e) => (e.dur > 1 ? { ...e, dur: q(1) } : e)));
  // (Whoever has it is never sent where he has no voice.)
  const inReach = (line) => line.map((e) => ({ ...e, degree: e.degree > 11 ? e.degree - 7 : e.degree < -2 ? e.degree + 7 : e.degree }));
  const sung = SPEECH.fits.make({ way }, inReach(tunes.at(-1).line)), ends = [fill(rand), fill(rand)].map(even), crash = hits({ crash: "X" }, 32), high = theme.octave(k.sparse ? 0 : 1);
  const played = (way) => PLAYED[c.chords]?.(way) ?? way.struck(c.chords);
  const order = [...told(`${c.begins} ${rand.pick(k.goes)}`, chance.fork("arc"))], pad = k.sparse ? rootless(way, readKey(key).scale) : way, stabs = played(pad);
  // (And here was drawn how its chords are struck.)
  rand();
  const roll = swell(rand.pick(
    ROLL,
    hits({ kick: "X---X---X---X--- X---X---X---X--- X-X-X-X-X-X-X-X- ----------------", snare: "---------------- ----x-------x--- --x---x---x---x- xxxxxxxxxxxx3366" }),
    hits({ clap: "----x-------x--- ----x-------x--- --x---x---x---x- x-x-x-x-xxxx4466", tom: "x-----x-----x--- x-----x-----x--- x--x--x--x--x-x- ----------------" }),
  ), 0.65, 34);

  const said = (i) => join(talk[i].line, talk[i + 1].line), under = (i) => join(low[i], low[i + 1]), walked = (i) => {
    const all = join(c.fourth ? [feet[i].line.take(14), c.fourth] : feet[i].line, feet[i + 1].line.take(14), ends[i % 2]);
    return swung ? all.without("hat", "open", "ride").and(feet[0].line.only("hat", "ride").loop(30)) : all;
  };
  /** Eight bars of all that a drop is: a sentence as one knows it, and the same as it has just been rewritten. */
  const drop = (i) => ({ heat: 1, ...throats(said(i)), low: under(i), drums: walked(i).and(crash), bed: stabs, air: hits({ boom: "x", fall: "x" }, 32) });
  const topped = (i) => ({ ...drop(i), tune: high, line: sung });
  let t = 0;
  /** The tune, one step further than it was; and what answers it as it is. */
  const goesOn = () => inReach(tunes[(t = Math.min(t + 1, tunes.length - 1))].line), answers = () => answered(tunes[t].line).octave(-1);
  // How a climb goes over: all of it runs into the drop, or all but the roll and the riser hold their breath for a beat. In some songs the first is counted in.
  const lets = rand.fork("lets").shuffle([(s) => s, (s) => leave(s, 1, "drums")]);
  if (rand.fork("word").chance(0.35)) lets.unshift((s) => into(leave(s, 2, "drums"), 2, { word: notes`1:1@three 1:1@two` }));
  /** Each scene, by how often it has been and how many bars it is given. */
  const SCENES = {
    // Somebody talks in his sleep in the next room: it is the only word he has.
    sleep: () => ({ name: "in its sleep", heat: 0.36, bed: pad, tune: theme, ...throats(join(rest(8), talk[0].line.take(2), rest(14), talk[0].line.take(2), rest(6))), sweep: { bed: [0.42, 0.8], tune: [0.6, 1], [one]: [0.35, 0.5] } }),
    opens: () => ({ name: "the tune", heat: 0.45, bed: pad, tune: theme, sweep: { bed: [0.5, 0.9] } }),
    // The sub by itself says how the tune goes.
    under: () => ({ name: "under the floor", heat: 0.55, low: sunk(theme), drums: hits({ rim: "--------x-------" }) }),
    feet: () => ({ bars: 4, heat: 0.6, drums: feet[0].line }),
    // The growl alone says all it can say yet.
    speaks: () => ({ name: "it speaks", heat: 0.55, ...throats(talk[0].line.loop(32)), drums: join(rest(16), hits({ rim: "--------x-------" }).loop(16)) }),
    chords: () => ({ name: "the chords", heat: 0.55, bed: stabs, drums: hits({ rim: "--------x-------" }) }),
    alone: () => ({ name: "the tune, alone", heat: 0.45, tune: theme, line: answered(theme) }),
    sudden: () => leave({ ...drop(0), name: "nobody asked", bars: 4, drums: feet[0].line.and(crash) }, 1),
    climb: (n, bars) => {
      const tune = goesOn(), line = answered(tune), close = closing(tune.skip(8 * (n % 4)));
      return lets[n % lets.length](bars === 4
        ? { bars, heat: 0.7, bed: pad, tune: close, line, drums: stack(roll, join(rest(12), back)), air: hits({ rise: "x" }, 16), sweep: { bed: [0.5, 1], drums: [0.6, 1] } }
        : { bars: 8, heat: 0.62, bed: pad, tune: join(tune.take(16), close), line: line.take(16).lasting(32), drums: join(rest(16), roll), air: join(rest(16), hits({ rise: "x" }, 16)), sweep: { bed: [0.65, 1], drums: [0.5, 1] } });
    },
    // Over the second is the tune, and in the third somebody answers it.
    drop: (n) => ({ ...drop(n), ...[{}, { tune: theme }, { line: answers() }][n] }),
    calm: () => { const tune = goesOn(); return { heat: 0.4, bed: pad.loud(0.65), tune: tune.loud(0.9), line: answered(tune).fast(1 / 2).take(32), sweep: { bed: [0.95, 0.5] }, drums: k.sparse ? hits({ rim: "--------x-------", hat: "----x-------x-x-" }) : undefined, air: hits({ fall: "x" }, 32) }; },
    turned: (n) => ({ ...drop(turn + n), name: ["turned about", "further than that"][n], line: answers() }),
    // The sentence it began with, and the one it has learnt to make of it.
    all: () => ({ ...topped(home - 1), name: "all of it", ...throats(join(talk[0].line, talk[home].line)), low: join(low[0], low[home]), drums: (swung ? walked(home - 1) : SPEECH.plate.make({}, walked(home - 1), "ride")).and(crash) }),
    // What it had been saying all along.
    says: () => ({ ...topped(home - 1), name: "it was the tune", ...throats(SPEECH.hears.make({}, talk[home].line.loop(32), theme)), low: low[home].map((e) => ({ ...e, over: true, degree: 1 })) }),
    // And that over chords it has not had yet, none of which turns a note of it. (Where there are hardly any, it is over its own.)
    again: () => {
      const luck = chance.fork("again"), usual = way.loop(32).bars(), other = (x) => x.bars().filter((b, i) => b.events[0].turns || b.events[0].chord.join() !== usual[i].events[0].chord.join()).length;
      const over = best(6, () => travelled(luck, theme, { mode, taste: TASTES.legend, half: "evaded" }), other);
      return { ...SCENES.says(), ...(other(over) >= 4 && { name: "in other colours", over, bed: played(over), line: answered(theme) }) };
    },
    ash: () => ({ bars: 4, heat: 0.3, bed: pad, tune: theme.take(8).lasting(16), sweep: { bed: [0.8, 0.3], [one]: [0.5, 0.3] }, ...{
      riddim: throats(join(rest(12), talk[0].line.take(2), rest(2))),
      deep: { pace: [1, 0.55] },
      colour: { pace: [1, 0.55], tune: join(theme.take(4), theme.skip(24).take(8), rest(4)) },
    }[kind] }),
    stop: () => ({ bars: 2, heat: 0.9, ...throats(talk[0].line.take(1 / 2).lasting(8)), low: low[0].take(1 / 2).lasting(8), drums: hits({ kick: "X", snare: "X" }, 8) }),
  };
  /** The sub is not under the lowest string of a bass, 41 Hz, and one that walks not over 80; no mouth goes under the first note of the key, or under a sub that walks, or stays where the sub makes mud of it. */
  const placed = (scene) => {
    const where = { key, way: scene.over }, line = (who) => scene[who].loop(4 * scene.bars), sub = scene.low && notUnder(line("low"), 28, { ...where, ...(c.low === "walks" && { highest: 39 }) });
    const floor = 24 + readKey(key).tonic, mouths = [one, two, three].filter((who) => scene[who]).map((who) => [who, sub ? clear(line(who), sub, floor, { ...where, ...(c.low === "walks" && { above: sub }) }) : notUnder(line(who), floor, where)]);
    return { ...scene, ...(sub && { low: sub }), ...Object.fromEntries(mouths) };
  };
  const scenes = order.map((x, i) => {
    const [, name, bars] = /^(\D+)(\d*)$/.exec(x), scene = SCENES[name](order.slice(0, i).filter((y) => y.startsWith(name)).length, Number(bars));
    return placed({ name, over: way, ...scene, ...(scene.heat === 1 && c.low && { low: LOWS[c.low]({ over: way, ...scene }, key, k.says.flat) }), bars: Number(bars) || scene.bars || 8 });
  });

  // ---- The desk ----
  const { room: [long, size, dark, bed], wall: [flat, wide, dull, hands], dub: [beats, again, worn], up, down } = c.space, throat = [one, two, three];
  /** One word of somebody, the last that begins `before` so many beats are over, sent into the echo: `{ who: { dub: [...] } }`, or nothing where he says nothing. */
  const caught = (scene, who, before) => {
    const own = who === "growl" ? throat : who === "hands" ? ["drums"] : [who], all = own.flatMap((x) => (scene[x]?.loop(4 * scene.bars).events ?? []).filter((e) => e.at < before && (who !== "hands" || HANDS.includes(e.hit))).map((e) => [x === "drums" ? "hands" : x, e]));
    if (!all.length) return null;
    const [player, { at, dur }] = all.reduce((a, b) => (b[1].at >= a[1].at ? b : a)), from = Math.floor(at), to = Math.min(from + 2, Math.ceil(at.plus(dur)));
    return { [player]: { dub: Array.from({ length: 4 * scene.bars + 1 }, (_, b) => (b >= from && b <= to ? CAUGHT[who] : SHUT)) } };
  };
  const gone = (scene, beats) => Array.from({ length: 4 * scene.bars + 1 }, (_, b) => (b < beats ? SHUT : 0));
  const joined = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((who) => [who, { ...a[who], ...b[who] }]));
  // Twice in a song, at the first climb and at the last, the walls go away while it climbs, and one word is said again louder and louder;
  // and as the floor comes down there is no room and no echo. In another drop one word more is caught, and let go.
  const falls = scenes.flatMap((s, i) => (s.name === "climb" && scenes[i + 1]?.heat === 1 ? [i + 1] : [])), hard = new Set([falls[0], falls.at(-1)]), thrown = scenes.findIndex((s, i) => s.heat === 1 && s.bars === 8 && i > falls[0] && !hard.has(i));
  const moves = (s, i) => (hard.has(i + 1) ? joined({ bed: { room: [bed, Math.min(0, bed + 10)] }, hands: { wall: [hands, hands - 8], room: [-30, -8] }, dub: { again: [again, again, 0.95, 1.2] } }, caught(s, up, 4 * s.bars - 5) ?? caught(s, "tune", 4 * s.bars - 5))
    : hard.has(i) ? { room: { level: gone(s, 2) }, wall: { level: gone(s, 1) }, echo: { level: gone(s, 4) }, dub: { level: gone(s, 16) } }
      : i === thrown ? caught(s, down, 4 * s.bars - 3) : null);
  const mixed = scenes.map((s, i) => {
    const move = moves(s, i), own = s.drums?.only(...HANDS), rest = s.drums?.without(...HANDS);
    return { ...s, drums: rest?.events.length ? rest : undefined, hands: own?.events.length ? own : undefined, ...(move && { move }) };
  });
  return song({
    title: rand.pick("iron", "wet", "concrete", "seismic", "hollow", "velvet", "feral", "blind", "copper", "swollen", "tidal", "rusted", "carbon", "midnight", "granite", "electric", "slow", "gutter") + " " + rand.pick("mouth", "lift", "tongue", "engine", "floor", "molar", "thunder", "basement", "throat", "crane", "pressure", "turbine", "stairwell", "gospel", "jaw", "tectonics", "boiler", "tunnel", "hammer"),
    kind, bpm: rand.int(...k.bpm), swing: k.swing ?? 0.5, key,
    players: {
      drums: drums(c.kit, { level: -2.5, press: 0.4 }), hands: drums(c.kit, { level: -2.5, press: 0.4, room: SHUT, wall: hands }),
      ...Object.fromEntries([one, two, three].map((w) => [w, wobble(w, { level: { deep: -2.5, wub: -3.5, tear: -7 }[w] ?? -5, sub: 0, goes: k.lips, room: SHUT })])),
      low: sub808({ level: -9, drive: 1.2, ring: 8, grit: 0.35, duck: 0.7 }),
      bed: { ...c.bed, room: bed }, tune: c.tune, line: c.line,
      word: shout("go", { level: -5, room: -10, dub: -6 }),
      air: sweeps({ level: -5 }),
    },
    desk: {
      room: room({ seconds: long, size, dark }), wall: room({ seconds: flat, size: wide, dark: dull }),
      echo: echo({ beats: 3 / 4, again: 0.42, into: "room" }), dub: echo({ beats, again, dark: worn, into: "room" }),
    },
    master: { loud: 1, top: -1 },
  }, function* () { yield* mixed; });
}
