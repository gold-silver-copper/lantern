// Breakstep. Within ten seconds a break is cut to pieces and something growls. Then a kick comes down on the one and a snare like a wall on
// three, and between them those two have it out, two beats each: one knife cuts them both, so what is stuttered, turned round and
// pitched in the one is done to the other, and who speaks second takes up how the first one went. A tune goes on through all of it as if nothing were the matter,
// and under it one long wub that turns slower and faster and does not let go for ten or twenty bars, until the tape is stopped.
import { chords, echo, hits, join, notes, q, rest, room, song, through } from "../music/index.js";
import { rush } from "../music/breakcore.js";
import { dialogue, lives, longest, placed, sliced, stopped } from "../music/breakstep.js";
import { cut, drawn } from "../music/cut.js";
import { SPEECH, stamped } from "../music/dubstep.js";
import { turns } from "../music/random.js";
import { SHUT, apart, caught, cutAt, gone, merged } from "../music/space.js";
import { accordion, acid, bell, clarinet, clean, drums, epiano, flute, haze, lead, musicbox, piano, pluck, reese, siren, stab, sub808, supersaw, sweeps, tonewheels, trombone, vibraphone, voice, wobble } from "../players/index.js";

/** Two bars of a break: feet, hands (`X` is the backbeat, `o` a ghost), and who keeps the time. */
const two = (kick, snare, more) => hits({ kick, snare, ...more });
/** A growl: its floor is somebody else's. */
const growl = (kind, level = 0, goes = "round") => wobble(kind, { level, sub: 0, goes, room: SHUT });
const deep = (more) => sub808({ level: -10, drive: 1.1, ring: 7, grit: 0.3, duck: 0.5, ...more });
const dub = notes`5:3 -:1 | -:4 | -:4 | -:4 | -:4 | -:4 | 5:1 -:1 5:1 -:1 | -:4`;

/**
 * Twelve people, and each on three nights: the first is written beside him, the others are his `takes`. By its number a song takes from one of them
 * the beat (`beat` the break, `low` the sub under it at full time, `stomp` the feet of the drop, `turns` who speaks when in it, two beats a letter: the
 * growl or the break), from one the way (`route`: first bars, then scenes), and from one the voices (`play`, in which rhythm and how long its chords are
 * struck, and who has the `tune`). `mouths` are three who share one line, `says` how a word of theirs falls apart; `stage` is the kit of the drop. `calls` is
 * what a siren does; any `other` says the tune from far off. `space`: the `room` the chords and the tune stand in and the `wall` the snare is thrown against
 * (seconds, size, how dark, how loud they are in it), the `dub` echo (beats, how much again, how dark), who is caught in it on the way `up` and who
 * `down` in a drop; and whether it goes on `through` the hole, or nothing does.
 */
export const CHARACTERS = [
  // The last one home, and somebody on it who is not well: an electric piano, an organ, and a throat that says yes.
  { name: "last bus", kind: "brawl", bpm: [139, 142], kit: "studio", taped: 124, worn: 0.35, room: 0.2, keys: ["minor", "dorian"], ways: [chords`i7 | iv7 | i7 | v7`, chords`i7 | VII | iv7 | i7`], sings: "holes", means: "speaks", stage: "heavy",
    space: { room: [1.1, 0.6, 0.4, -9], wall: [0.7, 0.5, 0.2, -8], dub: [3 / 4, 0.55, 0.5], up: "growl", down: "bed" },
    mouths: [growl("growl"), growl("yoi"), growl("bark")], says: { teeth: 0.4, wobs: [2, 3, 4, 6] }, sub: deep(), bed: stab("organ", { level: -1, echo: -9 }), other: voice("oh", { level: -10, echo: -8 }),
    tune: epiano({ level: 3 }), play: ["--x-------x-----", 1 / 3], route: "teeth4 rush4 drop drop calm4 rush4 full torn4 drop quiet4 rush4 all full out4",
    beat: two("X-----x---x----- X--x------x---x-", "----X--o----X--o ----X--o-o--X---", { hat: "x-xxx-xxx-xxx-xx" }),
    low: notes`^1:3/2 -:1/2 ^1:1 -:1 | ^1:1/2 -:1 ^5:1/2 ^1:1 -:1`, stomp: "X--x----------x- X--x------x-----", turns: "gbgbgbbg gbgbggbb", takes: [
      { beat: two("X---------x--x-- X-----x---x-----", "----X-o-----X--- -o--X--o----X-o-", { hat: "x-x-x-x-x-x-x-x-", open: "--------------x- ----------------" }), low: notes`^1:1 -:3/2 ^1:1/2~ ^5:1 | -:1/2 ^1:3/2 -:1 ^1:1`,
        stomp: "X-xx--x--------- X-xx----------xx", turns: "gbgbgbgb bgbggbbb", route: "tune4 rush4 drop torn4 drop calm4 rush4 full quiet4 rush4 says full all out4", play: ["------x-------x-", 1 / 3], tune: clarinet({ level: 3 }) },
      { beat: two("X--x--x---x----- X-----x-------x-", "----X---o---X--o ----X--o----X-o-", { hat: "x-xxx-x-x-xxx-x-" }), low: notes`^1:1/2 -:1/2 ^1:1/2 -:1 ^1:3/2 | ^1:2 -:1 ^5:1/2~ ^1:1/2`,
        stomp: "X--x--x--------- X--x--x-------x-", turns: "ggbbggbb gbgbgbbb", route: "cold4 rush4 drop says quiet4 rush4 full full calm4 torn4 rush4 drop all out4", play: ["--x---x-------x-", 1 / 4], tune: vibraphone({ level: 3 }) },
    ] },
  // A yard after rain, one chord and a siren; what is under the drain answers.
  { name: "wet concrete", kind: "dread", bpm: [138, 141], kit: "dub", taped: 132, worn: 0.6, room: 0.4, keys: ["phrygian"], ways: [chords`i | i | II | i`, chords`i | VII | i | II`], sings: "broad", means: "aches", stage: "steel",
    space: { room: [4, 1.8, 0.65, -9], wall: [3, 1.6, 0.6, -9], dub: [3 / 4, 0.7, 0.6], up: "bed", down: "growl", through: true },
    mouths: [growl("grind"), growl("hollow", 0), growl("bark")], says: { teeth: 0.3, threes: 0.4, wobs: [2, 3] }, sub: deep({ level: -9 }), bed: tonewheels({ level: 4, echo: -8 }), other: siren("dub", { level: -13 }), calls: dub,
    tune: trombone({ level: 2, octave: 3, echo: -9 }), play: ["------x---------", 1 / 2], route: "shred4 rush4 drop says calm4 rush4 drop full torn4 quiet4 rush4 full all out4",
    beat: two("X-------x-x----- X------x--x-----", "----X-------X--o ----X--o----X---", { hat: "x---x-x-x---x-x-", open: "--------------x- ----------------" }),
    low: notes`^1:3 -:1 | ^1:5/2 -:1/2 ^1:1`, stomp: "X-----x--------- X--x--x---------", turns: "gbgbbggb gbgbgbbb", takes: [
      { beat: two("X--x----x-----x- X-------x-------", "----X--o----X--- ----X-------X-oo", { foot: "x-x-x-x-x-x-x-x-", rim: "---------------- ------x---------" }), low: notes`^1:4 | -:1 ^1:1 -:1/2 ^1:3/2`,
        stomp: "X--------------- X---------x--x--", turns: "ggbgbgbb gbgbgbgb", route: "back4 rush4 drop drop quiet4 rush4 full drop torn4 calm4 rush4 all full out4", play: ["--------------x-", 3 / 4], tune: flute({ level: 3, echo: -8 }) },
      { beat: two("X-----x-x------- X--x----x-----x-", "----X-------X-o- -o--X--o----X---", { hat: "x-x-x-x-x-x-x-x-" }), low: notes`^1:3/2~ ^5:1/2 -:1 ^1:1 | ^1:3 -:1`,
        stomp: "X-x-------x----- X-----------x-x-", turns: "gbgbbgbg gbgbbgbb", route: "teeth4 rush4 drop torn4 full calm4 rush4 drop drop quiet4 rush4 full all out4", play: ["----------x---x-", 1 / 3], tune: voice("oh", { level: 7, echo: -8 }) },
    ] },
  // A small silver box that squelches until sheet metal answers it.
  { name: "battery acid", kind: "machine", bpm: [143, 146], kit: "break", taped: 134, worn: 0.25, room: 0.1, keys: ["minor"], ways: [chords`i | i | VI | VII`, chords`i | i | iv | i`], sings: "holes", means: "speaks", stage: "tight-heavy",
    space: { room: [0.6, 0.35, 0.2, -8], wall: [0.3, 0.2, 0.1, -5], dub: [3 / 8, 0.6, 0.3], up: "growl", down: "drums" },
    mouths: [acid({ level: 0, octave: 1, res: 0.88, drive: 3, echo: SHUT }), growl("tear", -1), growl("metal", -1)], says: { teeth: 0.8, wobs: [4, 6, 8] }, sub: deep(), bed: supersaw({ level: 1, open: 2600, release: 0.08, echo: -12 }), other: voice("eh", { level: -11, echo: -9 }),
    tune: lead({ level: 2, shape: "square", voices: 1, echo: -11 }), play: ["--x--x----------", 1 / 4], route: "tune4 rush4 drop drop torn4 calm4 rush4 full full quiet4 rush4 drop all out4",
    beat: two("X------x--xx---- X-x----x--x-----", "----X--o----X-oo -o--X--o-o----X-", { ride: "x-x-x-x-x-x-x-x-" }),
    low: notes`^1:5/4 -:1/4 ^1:1 -:1/2 ^1:1 | ^1:3/2 -:1/2 ^1:1 -:1`, stomp: "X------------x-- X------x-----x--", turns: "ggbbgbgb ggbbbgbb", takes: [
      { beat: two("X--x--x--x------ X-----x--x---x--", "----X-o-----X--o ----X--o----X-oo", { hat: "x-xxx-x-x-xxx-x-" }), low: notes`^1:3/4 -:3/4 ^1:1/2 -:1 ^1:1 | -:3/2 ^1:1 -:1/2 ^1:1`,
        stomp: "X-----X---x----- X-----X---------", turns: "gbbggbgb gbbggbbb", route: "cold4 rush4 drop says torn4 quiet4 rush4 full drop calm4 rush4 full all out4", play: ["------x--x------", 1 / 4], tune: pluck({ level: 4, octave: 4, bright: 0.9, echo: -12 }) },
      { beat: two("X-----x--x------ X-x-----x-----x-", "----X-o-----X--- ----X--o--o-X---", { hat: "x-x-x-xxx-x-x-xx", bell: "x--------------- ----------------" }), low: notes`^1:1/2 -:1 ^5:1/2 ^1:1 -:1 | ^1:1 -:3/2 ^1:1/2~ ^5:1`,
        stomp: "X------x------x- X--x------------", turns: "gbgbgbbg gbgbggbb", route: "shred4 rush4 drop drop calm4 rush4 full torn4 drop quiet4 rush4 all full out4", play: ["--x-------x--x--", 1 / 4], tune: lead({ level: 2, shape: "saw", voices: 1, open: 3200, echo: -11 }) },
    ] },
  // A station at night, all stone, and announcements in no language.
  { name: "concourse", kind: "dread", bpm: [139, 142], kit: "hall", taped: 126, worn: 0.3, room: 0.5, keys: ["minor"], ways: [chords`i9 | VI7 | iv7 | v7`, chords`VI7 | v7 | i9 | i9`], sings: "sung", means: "aches", stage: "heavy",
    space: { room: [6.5, 2.3, 0.35, -9], wall: [4, 2, 0.3, -10], dub: [1, 0.5, 0.45], up: "tune", down: "growl", through: true },
    mouths: [growl("talk"), growl("horn"), growl("growl")], says: { teeth: 0.3, wobs: [2, 3, 4] }, sub: reese({ level: -12, open: 240, drive: 1.4 }), bed: epiano({ level: -5, echo: -9 }), other: musicbox({ level: -9, octave: 5, echo: -8 }),
    tune: voice("ah", { level: 4, echo: -10 }), play: ["------x---------", 1], route: "back4 rush4 drop full calm4 rush4 drop says quiet4 rush4 torn4 full all out4",
    beat: two("X------x--x----- X-----x---x-----", "----X----o--X--- ----X--o----X--o", { ride: "x---x-x-x---x-x-" }),
    low: notes`^1:2 -:1 ^5:1/2~ ^1:1/2 | ^1:3/2 -:1/2 ^1:1 -:1`, stomp: "X---------x----- X-----x---x-----", turns: "gbggbbgb gbggbgbb", takes: [
      { beat: two("X-----x-------x- X--x------x-----", "----X--o----X-o- ----X-------X---", { hat: "x-x-x-x-x-x-x-x-", open: "---------------- --------------x-" }), low: notes`^1:5/2 -:1/2 ^1:1 | ^1:1 -:1 ^3:1/2 -:1/2 ^1:1`,
        stomp: "X----------x--x- X-x--------x----", turns: "bgbgbggb gbgbggbb", route: "teeth4 rush4 drop drop calm4 rush4 full torn4 says quiet4 rush4 all drop out4", play: ["--x-------------", 5 / 4], tune: piano({ level: 4, echo: -14 }) },
      { beat: two("X--x------x--x-- X------x--x-----", "----X-------X--o -o--X--o----X---", { ride: "x-x-x-x-x-x-x-x-" }), low: notes`^1:4 | -:1/2 ^1:1 -:1/2 ^1:1/2 -:1/2 ^1:1`,
        stomp: "X---x--------x-- X----------x-x--", turns: "gbgbbggb gbgbgbbb", route: "tune4 rush4 drop says calm4 rush4 drop full torn4 quiet4 rush4 full all out4", play: ["----------x-----", 1], tune: flute({ level: 3, echo: -10 }) },
    ] },
  // Relays: everything is short, and every line is crossed.
  { name: "switchboard", kind: "machine", bpm: [143, 146], kit: "press", taped: 136, worn: 0.1, room: 0.05, keys: ["dorian"], ways: [chords`i7 | i7 | IV7 | i7`, chords`i | III | IV | i`], sings: "quick", means: "speaks", stage: "tight-heavy",
    space: { room: [0.35, 0.2, 0.1, -4], wall: [0.2, 0.15, 0.05, -4], dub: [1 / 4, 0.6, 0.2], up: "bed", down: "drums" },
    mouths: [growl("bark", 0, "bite"), growl("metal", -1, "bite"), growl("talk")], says: { teeth: 0.9, wobs: [6, 8] }, sub: deep({ grit: 0.4 }), bed: clean({ level: -6, echo: -12 }), other: vibraphone({ level: -10, octave: 5, echo: -8 }),
    tune: pluck({ level: 4, octave: 4, bright: 0.7, echo: -13 }), play: ["---x------x-----", 1 / 4], route: "cold4 rush4 drop drop calm4 torn4 rush4 full says quiet4 rush4 all full out4",
    beat: two("X-----x-x-x----- X---------x--x--", "----X----o--X--- ----X--o-o--X--o", { hat: "xxx-xxx-xxx-xxx-" }),
    low: notes`^1:1/2 -:1/2 ^1:1/2 -:1 ^1:3/2 | ^1:3/4 -:3/4 ^1:1/2 -:1 ^1:1`, stomp: "X-xx--x--------- X-xx----------xx", turns: "bggbgbgb bggbgbbb", takes: [
      { beat: two("X--x------x---x- X-----x-x-------", "----X--o----X-o- ----X----o--X---", { hat: "x-xxx-xxx-xxx-xx", bell: "x-------x-------" }), low: notes`^1:1 -:3/2 ^1:1/2 ^5:1 | ^1:1/2 -:1 ^5:1/2 ^1:1 -:1`,
        stomp: "X--x--x--------- X--x--x-------x-", turns: "gbgbggbb gbbgbgbb", route: "shred4 rush4 drop full quiet4 rush4 drop torn4 calm4 rush4 says full all out4", play: ["-x----x-------x-", 1 / 4], tune: vibraphone({ level: 4 }) },
      { beat: two("X-x---x---x----- X--x----x-----x-", "----X-------X--o -o--X--o----X-o-", { hat: "x-x-xxx-x-x-xxx-" }), low: notes`^1:5/4 -:1/4 ^1:1 -:1/2 ^1:1 | -:1 ^1:1 -:1/2 ^1:3/2`,
        stomp: "X--x----------x- X--x------x-----", turns: "ggbbgbgb ggbbbgbb", route: "back4 rush4 drop drop torn4 calm4 rush4 full full quiet4 rush4 drop all out4", play: ["--x--x-----x----", 1 / 4], tune: epiano({ level: 3, bark: 1.6 }) },
    ] },
  // Down into a car park, fast: metal in the throat, a flute above it.
  { name: "the ramp", kind: "brawl", bpm: [142, 145], kit: "break", taped: 128, worn: 0.7, room: 0.3, keys: ["minor", "phrygian"], ways: [chords`i | VI | i | VII`, chords`i | i | VI | iv`], sings: "holes", means: "aches", stage: "steel",
    space: { room: [2.4, 1.1, 0.3, -12], wall: [1.5, 1, 0.1, -8], dub: [1 / 2, 0.55, 0.4], up: "growl", down: "hands" },
    mouths: [growl("growl"), growl("tear", -1), growl("radio")], says: { teeth: 0.6, wobs: [3, 4, 6] }, sub: deep(), bed: haze("dark", { level: -5, octave: 4, attack: 0.01, release: 0.25, echo: -9 }), other: siren("air", { level: -15 }), calls: notes`-:4 | -:4 | -:4 | 1:4 | -:4 | -:4 | -:4 | -:4`,
    tune: flute({ level: 4, echo: -9 }), play: ["---x------x-----", 1 / 2], route: "teeth4 rush4 drop torn4 drop calm4 rush4 full quiet4 rush4 says full all out4",
    beat: two("X-----x---x--x-- X--x----x-x-----", "----X--o-x--X--- ----X--o----X-o-", { hat: "x-x-x-x-x-x-x-x-" }),
    low: notes`^1:3/2~ ^5:1/2 -:1 ^1:1 | -:1/2 ^1:3/2 -:1 ^1:1`, stomp: "X--------------- X---------x--x--", turns: "gbgbgbgb bgbggbbb", takes: [
      { beat: two("X-x-----x-x----- X-x-----x--x----", "----X-------X--o ----X--o----X--o", { hat: "x-x-x-xxx-x-x-x-" }), low: notes`^1:3/2 -:1/2 ^1:1 -:1 | ^1:3/4 -:3/4 ^1:1/2 -:1 ^1:1`,
        stomp: "X-x-------x----- X-----------x-x-", turns: "ggbbggbb gbgbgbbb", route: "tune4 rush4 drop says quiet4 rush4 full full calm4 torn4 rush4 drop all out4", play: ["--------x-----x-", 1 / 2], tune: trombone({ level: 6, octave: 3, echo: -10 }) },
      { beat: two("X---------xx---- X-----x---x--x--", "----X--o----X-o- -o--X----o--X--o", { hat: "x-xxx-x-x-xxx-xx" }), low: notes`^1:1 -:1 ^3:1/2 -:1/2 ^1:1 | ^1:3/2~ ^5:1/2 -:1 ^1:1`,
        stomp: "X-----x--------- X--x--x---------", turns: "gbggbbgb gbggbgbb", route: "cold4 rush4 drop full calm4 rush4 drop says quiet4 rush4 torn4 full all out4", play: ["------x---x-----", 1 / 2], tune: accordion({ level: 3, echo: -10 }) },
    ] },
  // Water in the walls, and it has learnt to shout; a voice that does not mind.
  { name: "damp", kind: "dread", bpm: [138, 140], kit: "wood", taped: 118, worn: 0.45, room: 0.35, keys: ["minor"], ways: [chords`i7 | i7 | VI7 | VI7`, chords`i7 | v7 | i7 | iv7`], sings: "broad", means: "aches", stage: "heavy",
    space: { room: [3, 1.3, 0.75, -9], wall: [1, 0.6, 0.7, -8], dub: [3 / 2, 0.55, 0.7], up: "tune", down: "growl", through: true },
    mouths: [growl("yoi"), growl("grind"), growl("water", 1)], says: { teeth: 0.2, threes: 0.2, wobs: [1, 2, 3] }, sub: deep({ level: -9, ring: 9 }), bed: vibraphone({ level: -5, echo: -8 }), other: bell("glass", { level: -12, echo: -7 }),
    tune: voice("oo", { level: 7, echo: -10 }), play: ["--x-----------x-", 1 / 2], route: "shred4 rush4 drop drop quiet4 rush4 full drop torn4 calm4 rush4 all full out4",
    beat: two("X---------x----- X------x--x-----", "----X--o----X--- ----X----o--X--o", { rim: "--x---x---x---x-", foot: "x---x---x---x---" }),
    low: notes`^1:3 -:1 | ^1:2 -:1 ^5:1/2~ ^1:1/2`, stomp: "X-----X---x----- X-----X---------", turns: "ggbgbgbb gbgbgbgb", takes: [
      { beat: two("X-----x---x----- X---------x-----", "----X-------X-o- ----X--o-o--X---", { rim: "---x--x----x--x-", foot: "x-x-x-x-x-x-x-x-" }), low: notes`^1:5/2 -:1/2 ^1:1 | -:1/2 ^1:3/2 -:1 ^1:1`,
        stomp: "X------x------x- X--x------------", turns: "gbgbbgbg gbgbbgbb", route: "back4 rush4 drop torn4 full calm4 rush4 drop drop quiet4 rush4 full all out4", play: ["----------x-----", 3 / 4], tune: clarinet({ level: 3, echo: -12 }) },
      { beat: two("X--x------x----- X-----x-------x-", "----X----o--X--o ----X-------X---", { hat: "x-x-x-x-x-x-x-x-", rim: "------x--------- ------x--x------" }), low: notes`^1:4 | ^1:1 -:3/2 ^1:1/2~ ^5:1`,
        stomp: "X------------x-- X------x-----x--", turns: "bggbgbgb bggbgbbb", route: "teeth4 rush4 drop drop calm4 torn4 rush4 full says quiet4 rush4 all full out4", play: ["------x------x--", 1 / 2], tune: epiano({ level: 3, echo: -12 }) },
    ] },
  // Yellow light, a tape that has been left in it, a piano with one hand and a mouth without a face.
  { name: "sodium", kind: "brawl", bpm: [140, 143], kit: "dusty", taped: 122, worn: 0.8, room: 0.2, keys: ["dorian"], ways: [chords`i7 | ii7 | III7 | ii7`, chords`i7 | v7 | IV7 | i7`], sings: "sung", means: "speaks", stage: "tight-heavy",
    space: { room: [0.8, 0.5, 0.6, -5], wall: [0.5, 0.35, 0.5, -7], dub: [2 / 3, 0.55, 0.6], up: "bed", down: "hands" },
    mouths: [growl("talk"), growl("growl"), growl("horn")], says: { teeth: 0.5, threes: 0.7, wobs: [3, 6] }, sub: deep(), bed: piano({ level: -5, worn: 0.6, echo: -12 }), other: voice("ah", { level: -11, echo: -8 }),
    tune: clean({ level: 4, echo: -14 }), play: ["--x---x---------", 1 / 3], route: "tune4 rush4 drop says torn4 quiet4 rush4 full drop calm4 rush4 full all out4",
    beat: two("X-----x--x------ X------x--x---x-", "----X--o----X-o- ----X-o--o--X---", { hat: "x-xxx-x-x-xxx-x-" }),
    low: notes`^1:1/2 -:1 ^5:1/2 ^1:1 -:1 | ^1:1/2 -:1/2 ^1:1/2 -:1 ^1:3/2`, stomp: "X----------x--x- X-x--------x----", turns: "gbbggbgb gbbggbbb", takes: [
      { beat: two("X--x--x---x----- X---------x--x--", "----X-------X--o -o--X--o----X--o", { hat: "x-x-xxx-x-x-xxx-", cow: "x--------------- ----------------" }), low: notes`^1:5/4 -:1/4 ^1:1 -:1/2 ^1:1 | ^1:1/2 -:1 ^5:1/2 ^1:1 -:1`,
        stomp: "X---x--------x-- X----------x-x--", turns: "gbgbgbbg gbgbggbb", route: "cold4 rush4 drop drop calm4 rush4 full torn4 drop quiet4 rush4 all full out4", play: ["------x--x----x-", 1 / 4], tune: musicbox({ level: 4, octave: 5 }) },
      { beat: two("X-------x-x----- X-----x-x-------", "----X--o----X--o ----X--o-o--X-o-", { rim: "x-x-x-x-x-x-x-x-", hat: "--x---x---x---x-" }), low: notes`^1:3/2 -:1/2 ^1:1 -:1 | ^1:5/2 -:1/2 ^1:1`,
        stomp: "X---------x----- X-----x---x-----", turns: "gbgbgbgb bgbggbbb", route: "shred4 rush4 drop torn4 drop calm4 rush4 full quiet4 rush4 says full all out4", play: ["--x-------x---x-", 1 / 3], tune: vibraphone({ level: 4, echo: -13 }) },
    ] },
  // Diesel and fog: an accordion, and the engine room.
  { name: "ferry", kind: "dread", bpm: [138, 142], kit: "room", taped: 120, worn: 0.55, room: 0.45, keys: ["minor"], ways: [chords`i | iv | i | v`, chords`i | i | VII | iv`], sings: "holes", means: "aches", stage: "steel",
    space: { room: [5, 1.7, 0.7, -9], wall: [2.2, 1.3, 0.55, -9], dub: [1, 0.6, 0.65], up: "tune", down: "bed", through: true },
    mouths: [growl("horn"), growl("grind"), growl("yoi")], says: { teeth: 0.4, wobs: [2, 4] }, sub: deep({ level: -9 }), bed: tonewheels({ level: -1, echo: -8 }), other: siren("dub", { level: -14 }), calls: notes`-:4 | -:4 | -:4 | 1:2 -:2 | -:4 | -:4 | -:4 | 5:2 -:2`,
    tune: accordion({ level: 3, echo: -8 }), play: ["--x---x---x---x-", 1 / 4], route: "back4 rush4 drop drop calm4 rush4 full torn4 says quiet4 rush4 all drop out4",
    beat: two("X-----x-x------- X--x------x-----", "----X--o-o--X--- ----X-------X--o", { rim: "x-x-x-x-x-x-x-x-", tom: "---------------- --------------x-" }),
    low: notes`^1:1 -:1 ^3:1/2 -:1/2 ^1:1 | ^1:3 -:1`, stomp: "X--x--x--------- X--x--x-------x-", turns: "bgbgbggb gbgbggbb", takes: [
      { beat: two("X-------x------- X-----x-x-----x-", "----X-------X-o- ----X--o----X---", { hat: "x-x-x-x-x-x-x-x-", tom: "---------------- ---------x------" }), low: notes`^1:2 -:1 ^5:1/2~ ^1:1/2 | -:1 ^1:1 -:1/2 ^1:3/2`,
        stomp: "X--x----------x- X--x------x-----", turns: "gbgbbggb gbgbgbbb", route: "teeth4 rush4 drop says calm4 rush4 drop full torn4 quiet4 rush4 full all out4", play: ["----x-----x-----", 1 / 2], tune: trombone({ level: 3, octave: 3, echo: -8 }) },
      { beat: two("X--x----x-x----- X-------x--x----", "----X--o----X--o ----X----o--X-o-", { rim: "x---x---x---x---", hat: "--x---x---x---x-" }), low: notes`^1:3/2~ ^5:1/2 -:1 ^1:1 | -:3/2 ^1:1 -:1/2 ^1:1`,
        stomp: "X-xx--x--------- X-xx----------xx", turns: "ggbgbgbb gbgbgbgb", route: "tune4 rush4 drop drop quiet4 rush4 full drop torn4 calm4 rush4 all full out4", play: ["------x-------x-", 1 / 2], tune: flute({ level: 4, echo: -8 }) },
    ] },
  // A gate that lets one through at a time and takes a piece of him: brass, hard and dry.
  { name: "turnstile", kind: "machine", bpm: [142, 146], kit: "tight-heavy", taped: 138, worn: 0.15, room: 0.05, keys: ["phrygian"], ways: [chords`i | II | VII | i`, chords`i | i | i | II`], sings: "holes", means: "speaks", stage: "tight-heavy",
    space: { room: [0.9, 0.5, 0.15, -9], wall: [0.25, 0.2, 0.05, -5], dub: [1 / 2, 0.5, 0.25], up: "growl", down: "hands" },
    mouths: [growl("bark", 0, "bite"), growl("tear", -1), growl("radio")], says: { teeth: 0.7, threes: 0.5, wobs: [4, 6] }, sub: deep({ grit: 0.5 }), bed: stab("brass", { level: -6, echo: -10 }), other: voice("eh", { level: -10, echo: -9 }),
    tune: lead({ level: 2, shape: "saw", voices: 1, open: 2800, echo: -13 }), play: ["------x--x------", 1 / 4], route: "cold4 rush4 drop full quiet4 rush4 drop torn4 calm4 rush4 says full all out4",
    beat: two("X--x----x-----x- X--x----x-x-----", "----X-------X--- ----X--o----X--o", { hat: "x-xxx-xxx-xxx-xx" }),
    low: notes`^1:3/4 -:3/4 ^1:1/2 -:1 ^1:1 | ^1:1/2 -:1 ^1:1/2 ^1:1 -:1`, stomp: "X-x-------x----- X-----------x-x-", turns: "gbgbggbb gbbgbgbb", takes: [
      { beat: two("X-----x-x--x---- X-----x-x-------", "----X--o----X-o- ----X-------X--o", { ride: "x-x-x-x-x-x-x-x-", china: "x--------------- ----------------" }), low: notes`^1:3/2 -:1/2 ^1:1 -:1 | ^1:1 -:3/2 ^1:3/2`,
        stomp: "X-----x--------- X--x--x---------", turns: "ggbbgbgb ggbbbgbb", route: "shred4 rush4 drop drop torn4 calm4 rush4 full full quiet4 rush4 drop all out4", play: ["--x-----x-------", 1 / 3], tune: piano({ level: 3 }) },
      { beat: two("X-x-------x----- X-x-----x--x----", "----X--o-o--X--- ----X--o----X-o-", { hat: "x-x-x-xxx-x-x-xx" }), low: notes`^1:1/2 -:1/2 ^1:1/2 -:1 ^1:3/2 | ^1:5/4 -:1/4 ^1:1 -:1/2 ^1:1`,
        stomp: "X--------------- X---------x--x--", turns: "gbbggbgb gbbggbbb", route: "back4 rush4 drop says torn4 quiet4 rush4 full drop calm4 rush4 full all out4", play: ["---x--x-------x-", 1 / 4], tune: clarinet({ level: 4 }) },
    ] },
  // Everything in it is glass, and then somebody is in there with it.
  { name: "glasshouse", kind: "machine", bpm: [140, 144], kit: "metal", taped: 130, worn: 0.2, room: 0.3, keys: ["minor"], ways: [chords`VI | VII | i | i`, chords`i | III | VII | iv`], sings: "sung", means: "speaks", stage: "steel",
    space: { room: [3.4, 1.5, 0.05, -10], wall: [1.8, 1.2, 0.05, -9], dub: [1 / 2, 0.55, 0.1], up: "bed", down: "growl" },
    mouths: [growl("metal", -1), growl("colour"), growl("tear", -1)], says: { teeth: 0.5, wobs: [3, 4, 6] }, sub: deep(), bed: haze("glass", { level: -5, octave: 4, attack: 0.01, release: 0.3, echo: -9 }), other: pluck({ level: -10, octave: 5, echo: -7 }),
    tune: bell("glass", { level: 5 }), play: ["------x---x-----", 3 / 4], route: "teeth4 rush4 drop says quiet4 rush4 full full calm4 torn4 rush4 drop all out4",
    beat: two("X------x--x---x- X--x---x--x-----", "----X----o--X--- ----X-o-----X--o", { bell: "x---x---x---x---", hat: "--x---x---x---x-" }),
    low: notes`^1:5/2 -:1/2 ^1:1 | ^1:1/2 -:1/2 ^1:1/2 -:1 ^1:3/2`, stomp: "X------x------x- X--x------------", turns: "ggbbggbb gbgbgbbb", takes: [
      { beat: two("X-----x---x----- X--x----x-------", "----X-o-----X--o ----X--o----X---", { ride: "x-xxx-x-x-xxx-x-" }), low: notes`^1:1 -:3/2 ^1:1/2~ ^5:1 | ^1:2 -:1 ^5:1/2~ ^1:1/2`,
        stomp: "X------------x-- X------x-----x--", turns: "gbggbbgb gbggbgbb", route: "tune4 rush4 drop full calm4 rush4 drop says quiet4 rush4 torn4 full all out4", play: ["--x-------x-----", 1 / 2], tune: musicbox({ level: 5, octave: 5 }) },
      { beat: two("X---------x--x-- X--x------x-----", "----X--o----X--- -o--X-------X-o-", { hat: "x-x-x-x-x-x-x-x-", bell: "x--------------- ----------x-----" }), low: notes`^1:3/2 -:1/2 ^1:1 -:1 | -:1 ^1:1 -:1/2 ^1:3/2`,
        stomp: "X-----X---x----- X-----X---------", turns: "bgbgbggb gbgbggbb", route: "cold4 rush4 drop drop calm4 rush4 full torn4 says quiet4 rush4 all drop out4", play: ["---x--------x---", 1 / 2], tune: vibraphone({ level: 4, echo: -11 }) },
    ] },
  // The hours after four, in a factory: a grinder, a saw, and strings from a machine.
  { name: "night shift", kind: "brawl", bpm: [143, 146], kit: "cellar", taped: 126, worn: 0.65, room: 0.15, keys: ["minor"], ways: [chords`i | VI | III | VII`, chords`i | i | VII | VI`], sings: "broad", means: "aches", stage: "heavy",
    space: { room: [1.9, 1, 0.25, -12], wall: [2.6, 1.5, 0.15, -9], dub: [3 / 4, 0.5, 0.35], up: "drums", down: "bed" },
    mouths: [growl("grind"), growl("tear", -1), growl("wub", 1)], says: { teeth: 0.6, wobs: [2, 4, 8] }, sub: reese({ level: -12, open: 300, drive: 1.6 }), bed: haze("strings", { level: -9, octave: 4, attack: 0.01, release: 0.2, echo: -10 }), other: siren("air", { level: -15 }), calls: notes`-:4 | -:4 | -:4 | -:4 | 5:4 | -:4 | -:4 | -:4`,
    tune: supersaw({ level: 7, open: 6800, detune: 0.2 }), play: ["--x--x---------- --x-------x-----", 1 / 3], route: "shred4 rush4 drop torn4 full calm4 rush4 drop drop quiet4 rush4 full all out4",
    beat: two("X--x--x---x----- X--x------xx----", "----X-------X-o- ----X--o----X--o", { hat: "x-x-x-x-x-x-x-x-" }),
    low: notes`^1:3/2~ ^5:1/2 -:1 ^1:1 | ^1:5/4 -:1/4 ^1:1 -:1/2 ^1:1`, stomp: "X---x--------x-- X----------x-x--", turns: "gbgbbgbg gbgbbgbb", takes: [
      { beat: two("X-------x-xx---- X--x----x-x-----", "----X--o----X--- ----X--o-o--X-o-", { hat: "x-xxx-x-x-xxx-x-", china: "---------------- --------------x-" }), low: notes`^1:1/2 -:1 ^5:1/2 ^1:1 -:1 | -:1/2 ^1:3/2 -:1 ^1:1`,
        stomp: "X---------x----- X-----x---x-----", turns: "bggbgbgb bggbgbbb", route: "back4 rush4 drop drop calm4 torn4 rush4 full says quiet4 rush4 all full out4", play: ["------x---------", 1 / 2], tune: lead({ level: 3, shape: "square", voices: 3, open: 3400, echo: -13 }) },
      { beat: two("X-x---x-x------- X-x-------x---x-", "----X-------X--o -o--X--o----X---", { hat: "x-x-xxx-x-x-xxx-", foot: "--------------x- ----------------" }), low: notes`^1:3 -:1 | ^1:3/2 -:1/2 ^1:1 -:1`,
        stomp: "X----------x--x- X-x--------x----", turns: "gbgbggbb gbbgbgbb", route: "teeth4 rush4 drop full quiet4 rush4 drop torn4 calm4 rush4 says full all out4", play: ["--x-----------x-", 1 / 3], tune: clean({ level: 5, echo: -11 }) },
    ] },
];

/** How loud each is in the echo that catches him (dB). */
const CAUGHT = { tune: -3, bed: -2, drums: -8, hands: -9, growl: -6 }, THROATS = ["throat", "mouth", "jaw"];
/** The long one, by the kind of song: what he turns into, and how often he turns in a beat. */
const LONG = { level: -11, sub: 0, octave: 2, duck: 0.75, room: SHUT };
const WUBS = {
  brawl: [wobble("growl", { ...LONG, into: ["yoi", "tear"] }), 3],
  dread: [wobble("deep", { ...LONG, into: ["hollow", "grind"] }), 1],
  machine: [wobble("radio", { ...LONG, into: ["metal", "talk"] }), 4],
};
/** How long a scene is; the first of all drops is there for eight bars and more. Whatever is not here is as long as its route says. */
const LASTS = { drop: [8, 10, 12], says: [8, 10], full: [6, 7, 9, 10], all: [9, 10], torn: [3, 5], calm: [3, 5, 6], quiet: [3, 5] };
/** Who comes late in a drop, the first time (then it is all of them), the second, and so on round. */
const AWAY = [[], ["tune", "bed"], ["bed"], ["tune"]];
/** Who of a scene comes so many bars after the others. */
const late = (scene, bars, who) => ({ ...scene, ...Object.fromEntries(who.map((x) => [x, join(rest(4 * bars), scene[x].loop(4 * bars + 48).skip(4 * bars))])) });
const without = (scene, ...who) => Object.fromEntries(Object.entries(scene).filter(([name]) => !who.includes(name)));

/** What a song is before it is written: who, on which night in which part, and in which key. */
export function decided(rand) {
  const n = Number(/(?:^|\/)(\d+)$/.exec(rand.seed)?.[1]) || rand.fork("character").int(1, 108), c = CHARACTERS[(n - 1) % CHARACTERS.length], nights = [c, ...c.takes], { beat, way, voice } = turns(n);
  const { beat: own, low, stomp, turns: talk } = nights[beat], { route } = nights[way], { play, tune } = nights[voice];
  const k = { ...c, beats: [own, nights[(beat + 1) % 3].beat], low, stomp, talk: talk.replace(" ", ""), route, play, tune };
  return { k, key: `${rand.pick("e", "f", "f#", "g", "g#", "a")} ${rand.pick(k.keys)}`, bpm: rand.int(...k.bpm), way: rand.pick(k.ways) };
}

export default function breakstep(rand) {
  const { k, key, bpm, way } = decided(rand), { desk, knives, cuts, loops, snares, talks, tunes } = lives(rand.fork("lives"), { ...k, way }), r = rand.fork("form"), luck = rand.fork("long");
  const { room: [deep, size, dark, bed], wall: [flat, wide, dull, hands], dub: [beats, again, worn], up, down, through: goesOn } = k.space;
  const players = {
    drums: drums(k.kit, { level: -3, press: 0.35 }), stomp: drums(k.stage, { level: -2, press: 0.4 }), hands: drums(k.stage, { level: -2, press: 0.4, room: SHUT, wall: hands }), low: k.sub, throat: k.mouths[0], mouth: k.mouths[1], jaw: k.mouths[2],
    bed: { ...k.bed, room: bed }, tune: k.tune, other: k.other, wub: WUBS[k.kind][0], plate: drums(k.stage, { level: -8 }), air: sweeps({ level: -6 }),
  };
  const octaves = Object.fromEntries(Object.entries(players).map(([who, p]) => [who, p.octave])), [rhythm, long] = k.play, at = (all, i) => all[Math.min(i, all.length - 1)];
  const struck = way.struck(rhythm).map((e) => ({ ...e, dur: q(long) })), [s] = snares;
  /** Both have a word: where one of them hardly has, they change places every other time that somebody growls. */
  const both = (line) => { const lasts = (m) => line.events.reduce((sum, e) => sum + (e.m === m ? Number(e.dur) : 0), 0), [a, b] = [0, 1].map(lasts), turn = (e) => Math.floor(e.at / 2), spoken = [...new Set(line.events.map(turn))]; return Math.min(a, b) > 0.2 * (a + b) ? line : line.map((e) => (spoken.indexOf(turn(e)) % 2 && e.m < 2 ? { ...e, m: 1 - e.m } : e)); };
  const throats = (line) => Object.fromEntries(["throat", "mouth", "jaw"].map((who, m) => [who, line.filter((e) => e.m === m)]));
  /** The beats of the scene that is told just now. */
  let L = 32;
  /** So many beats of what comes in pieces of four bars, `make(j, of)` the `j`th `of` them: of the last one its end. Each is a line, or some by name. */
  const pieces = (make) => {
    const many = Math.ceil(L / 16), ends = (x) => (x.events ? x.skip(16 * many - L) : Object.fromEntries(Object.entries(x).map(([who, line]) => [who, ends(line)])));
    return Array.from({ length: many }, (_, j) => (j < many - 1 ? make(j, many) : ends(make(j, many))));
  };
  /** Two beats of the same hand, quicker and quicker: how a scene ends. */
  const lasts = [0, 1].map(() => cut(loops[0], r.pick(`${s}4_ ${s}8/_`, `${s}3_ ${s}6^_`, `a ${s} ${s}4/ ${s}6/`, `${s}2_ ${s}12\\_`), loops[1]));
  const crash = () => hits({ crash: "X" }, L), feet = hits({ kick: k.stomp, snare: "--------X-------", clap: "--------x-------" }), backs = hits({ kick: "X---------------", snare: "----X-------X---" });
  /** The two having it out, four bars and four bars: where one is in his life by now, and where he is next. */
  const quarrel = (i, said = (j) => at(talks, j)) => {
    const all = pieces((j, many) => dialogue(desk, at(knives, i + j), said(i + j), (many - j) % 2 ? k.talk.slice(8) : k.talk.slice(0, 8)));
    return { drums: join(join(all.map((x) => x.drums)).take(L - 2), lasts[i % 2]), ...throats(both(join(all.map((x) => x.line)))) };
  };
  const been = new Set(), OTHERWISE = [(x) => x, (x) => SPEECH.mouth.make({}, x), (x) => SPEECH.swap.make({}, x), (x) => SPEECH.back.make({}, x)];
  /** A quarrel nobody has heard yet in this song. */
  const anew = (i, said = (j) => at(talks, j)) => {
    const told = (x) => ["throat", "mouth", "jaw"].map((who) => x[who].events.map((e) => `${e.at} ${e.degree} ${e.dur}`).join()).join("/"), all = OTHERWISE.map((f) => () => quarrel(i, (j) => f(said(j))));
    for (const make of all) { const one = make(), text = told(one); if (!been.has(text)) { been.add(text); return one; } }
    return all[0]();
  };
  const drop = (i, said, words = anew) => ({ heat: 0.95, ...words(i, said), stomp: feet.loop(L).and(crash()), low: stamped(feet, false), bed: struck, tune: at(tunes, i >> 1), air: hits({ boom: "x", fall: "x" }, L) });
  /** At full time the break does not stop for anybody: a growl has to speak through it. */
  const full = (i) => {
    const line = join(pieces((j) => sliced(at(talks, i + j), at(knives, i + j)))), own = [...k.talk];
    return { name: "full time", heat: 0.95, drums: join(join(pieces((j) => at(cuts, i + j))).take(L - 2), lasts[i % 2]), stomp: backs.loop(L).and(crash()), low: k.low, ...throats(both(line.filter((e) => own[Math.floor(e.at / 2) % own.length] === "g"))), bed: struck };
  };
  /** Of the chords the first in every so many beats, and its echo. */
  const seldom = (beats) => struck.filter((e, i, all) => all.findIndex((o) => Math.floor(o.at / beats) === Math.floor(e.at / beats)) === i);
  let [n, drops, rushes] = [-1, 0, 0];
  const SCENES = {
    // ---- Four bars, and one knows what one is in for ----
    teeth: () => ({ name: "teeth first", heat: 0.7, ...throats(sliced(talks[0], knives[1])), stomp: hits({ kick: "X---------------" }) }),
    shred: () => ({ name: "to pieces", heat: 0.74, drums: cuts[1], low: k.low }),
    tune: () => ({ name: "the tune", heat: 0.56, tune: tunes[0], bed: struck, drums: drawn(loops[0]).loud(0.6) }),
    back: () => ({ name: "backwards", heat: 0.66, drums: cuts[0].reverse(), ...throats(SPEECH.back.make({}, talks[0])) }),
    cold: () => ({ ...without(drop(0, undefined, quarrel), "tune", "bed"), name: "nobody asked", heat: 0.9 }),
    // ---- Up, and somebody puts a finger on the tape ----
    rush: () => {
      const by = rushes++, asks = SPEECH.ask.make({}, at(talks, by).take(2), r.pick(5, 7, 12)), hands = cut(loops[0], `${s}_12/`);
      return {
        heat: 0.72, drums: join(at(cuts, n + 2).take(8), cut(loops[0], rush(r, snares), loops[1]), hands, stopped(loops[0], 2), rest(1)), tune: at(tunes, by).take(12).lasting(16), bed: struck.take(12).lasting(16),
        ...throats(join(rest(2), asks, asks.up(2), rest(4), asks.up(4), rest(1), asks.fast(2).up(4), rest(2))), air: join(hits({ rise: "x" }, 15), rest(1)), sweep: { drums: [0.5, 1], bed: [0.4, 1] },
      };
    },
    // ---- And it gives way ----
    drop: () => late(drop(++n), luck.pick(3, 5, 6), AWAY[drops++ % AWAY.length]),
    // What it had been growling all along.
    says: () => ({ ...without(drop(++n, (j) => SPEECH.hears.make({}, at(talks, j), j > n ? tunes[0].skip(16) : tunes[0].take(16))), "tune"), name: "it growls the tune" }),
    full: () => full(++n),
    // Nobody waits for anybody.
    torn: () => { const i = Math.max(0, n); return { name: "torn", heat: 0.9, drums: join(at(cuts, i + 1).take(4), cut(loops[0], rush(r, snares), loops[1]), at(cuts, i + 1).slice(8, 12), cut(loops[0], rush(r, snares), loops[1])), ...throats(sliced(SPEECH.chop.make({}, at(talks, i), 1 / 2), at(knives, i + 1))), low: k.low }; },
    calm: () => ({ name: "as if nothing were the matter", heat: 0.5, tune: tunes[0], bed: way, low: notes`^1:3 -:1`, drums: drawn(loops[0]).loud(0.5) }),
    quiet: () => ({ heat: 0.36, bed: seldom(8), other: k.calls ?? tunes[0] }),
    all: () => ({ ...full(++n), name: "all of it", heat: 1, tune: tunes[0], other: k.calls ?? tunes[0].octave(octaves.other > 4 ? 0 : 1).loud(0.7), plate: hits({ ride: "x-x-x-x-" }).loop(L), air: hits({ boom: "x", fall: "x" }, L) }),
    // One blow more, and the finger again.
    out: () => ({ heat: 0.36, drums: join(cuts[0].take(2), stopped(loops[0], 2)).lasting(16), stomp: hits({ kick: "X" }, 4).lasting(16), low: notes`^1:2`.lasting(16), bed: seldom(16) }),
  };
  // ---- The desk ----
  const scenes = () => under(k.route.split(" ").map((token) => {
    const [, name, said] = /^(\D+)(\d*)$/.exec(token), all = LASTS[name], bars = !all ? Number(said) || 8 : name === "drop" && !drops ? luck.pick(8, 10) : luck.pick(all);
    L = 4 * bars;
    return placed({ name, over: way, ...SCENES[name](), bars }, { key, mouths: THROATS, octaves });
  })).map((x) => apart(x, "stomp"));
  /**
   * With the long wub under it: he comes a bar or three after a drop has begun, and goes on over whatever follows till the hands rush and the tape
   * is stopped, or till it is quiet. If that is more than 22 bars he takes a breath somewhere in it.
   */
  function under(all) {
    const [, often] = WUBS[k.kind], out = [...all];
    for (let i = all.findIndex((x) => x.name === "rush") + 1; i < all.length;) {
      const end = all.findIndex((x, j) => j >= i && /^(rush|quiet)$/.test(x.name)), rushes = all[end]?.name === "rush", till = end < 0 ? all.length : end + (rushes ? 1 : 0), some = all.slice(i, till), beats = some.reduce((sum, x) => sum + 4 * x.bars, 0);
      if (beats >= 24) {
        const from = Math.min(luck.int(3, 13), Math.floor(beats / 6)), to = beats - (rushes ? 4 : end < 0 ? luck.int(9, 13) : luck.int(1, 4)), half = to - from > 88 ? from + Math.round((to - from) * luck.between(0.35, 0.65)) : to;
        const breath = (a, b) => {
          const goes = luck.pick([1, 1 / 4, 2], [1 / 2, 1, 1 / 8, 2], [2, 1 / 2, 1 / 2, 1], [1 / 8, 1 / 2, 2]).map((x) => often * x);
          return longest(some, { key, octaves, from: a, to: b }).how({ rate: goes, into: luck.pick([0, 1, 0], [0, 1, 2], [1, 0, 2], [2, 0, 1]), grit: luck.pick([-0.5, 0.6], [0.3, -0.5, 0.8]), open: luck.pick([-0.6, 0.4], [-0.2, -0.7, 0.5], [0.2, -0.6, 0.1, 0.6]) });
        };
        const wub = through(join(rest(from), breath(from, half), ...(half < to ? [rest(2), breath(half + 2, to)] : [])).lasting(beats));
        some.forEach((x, j) => { out[i + j] = { ...x, wub, ...(x.heat < 0.6 && { sweep: { ...x.sweep, wub: [0.5, 0.3, 0.45] } }) }; });
      }
      i = rushes || end < 0 ? till : till + 1;
    }
    return out;
  }
  const catches = (scene, who, before) => caught(scene, who === "growl" ? THROATS : [who], before, CAUGHT[who]);
  /**
   * What is moved: at the first rush and at the last the walls go away, one word is said again louder and louder, and in the hole there
   * is nothing at all, or only that word; in another drop one more is caught, and let go.
   */
  const moved = (all) => {
    const falls = all.flatMap((x, i) => (x.name === "rush" ? [i + 1] : [])), hard = new Set([falls[0], falls.at(-1)]), thrown = all.findIndex((x, i) => x.heat >= 0.95 && i > falls[0] && !hard.has(i)), names = ["room", "wall", "echo", "dub"];
    return all.map((x, i) => {
      const move = hard.has(i + 1) ? merged({ bed: { room: [bed, Math.min(0, bed + 10)] }, drums: { room: [-26, -9] }, dub: { again: [again, again, 0.95, 1.2] } }, catches(x, up, 12) ?? catches(x, "tune", 12), ...names.filter((name) => !goesOn || name !== "dub").map((name) => ({ [name]: { level: cutAt(x, 15) } })))
        : hard.has(i) ? Object.fromEntries(names.map((name, j) => [name, { level: gone(x, [2, 1, 4, 16][j]) }])) : i === thrown ? catches(x, down, 29) : null;
      return move ? { ...x, move } : x;
    });
  };
  return song({
    title: rand.pick("wet", "low", "grey", "last", "slow", "blind", "cold", "spare", "night", "empty", "sodium", "false", "hollow", "second", "north", "quiet", "loose", "black") + " " + rand.pick("platform", "underpass", "signal", "meter", "shutter", "stairwell", "frequency", "terrace", "corner", "tunnel", "circuit", "engine", "timetable", "viaduct", "kiosk", "ladder", "exchange", "fuse"),
    kind: k.kind, bpm, key, players,
    desk: {
      room: room({ seconds: deep, size, dark }), wall: room({ seconds: flat, size: wide, dark: dull }),
      echo: echo({ beats: 3 / 4, again: 0.4, into: "room" }), dub: echo({ beats, again, dark: worn, into: "room" }),
    },
    master: { loud: 0.8 },
  }, function* () { yield* moved(scenes()); });
}
