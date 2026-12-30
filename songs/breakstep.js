// Breakstep. Within ten seconds one hears a break that rolls at full time, shuffled and full of ghosts, with its hand on two and four or just
// beside them. Under it goes a sub one feels rather than hears, and between the kicks a bass says something short, wobbling or squelching.
// Over them, dark and dry with much room about it, a chord is struck off the beat and rings away in an echo.
import { chords, hits, join, notes, q, rest, song } from "../music/index.js";
import { byTurns } from "../music/breakcore.js";
import { lives, placed } from "../music/breakstep.js";
import { cut } from "../music/cut.js";
import { SPEECH } from "../music/dubstep.js";
import { turns } from "../music/random.js";
import { accordion, acid, bell, clarinet, clean, drums, epiano, flute, haze, lead, musicbox, piano, pluck, reese, siren, stab, sub808, supersaw, tonewheels, trombone, vibraphone, voice, wobble } from "../players/index.js";

/** Two bars of a break: feet, hands (`X` is the backbeat, `o` a ghost), and who keeps the time. */
const two = (kick, snare, more) => hits({ kick, snare, ...more });
/** A growl: its floor is somebody else's. */
const growl = (kind, level = -6, goes = "round") => wobble(kind, { level, sub: 0, goes });
const deep = (more) => sub808({ level: -6, drive: 1.1, ring: 7, grit: 0.3, duck: 0.5, ...more });
const dub = notes`5:3 -:1 | -:4 | -:4 | -:4 | -:4 | -:4 | 5:1 -:1 5:1 -:1 | -:4`;

/**
 * Twelve people, and each on three nights: the first is written beside him, the others are his `takes`. By its number a song takes from one of them
 * the beat (`beat`, `low` the sub, `say` what the bass says between the kicks), from one the way (`route`: first bars, then scenes), and from
 * one the voices (`play`, in which rhythm and how long its chords are struck, and who has the `tune`). `mouths` are two who share one bass line; `calls` is
 * what a siren does; any `other` says the tune from far off. `tops`: somebody beside the break, with what, and how loud.
 */
export const CHARACTERS = [
  // The last one home: a shuffle, an organ off the beat, an electric piano.
  { name: "last bus", kind: "garage", bpm: [134, 137], kit: "studio", taped: 124, worn: 0.35, room: 0.2, swing: 7 / 12, keys: ["minor", "dorian"], ways: [chords`i7 | iv7 | i7 | v7`, chords`i7 | VII | iv7 | i7`], sings: "holes", means: "speaks",
    mouths: [growl("yoi"), growl("hollow")], sub: deep(), bed: stab("organ", { level: -1, echo: -9 }), other: voice("oh", { level: -10, echo: -8 }), tops: ["hand", hits({ shaker: "x-xox-xox-xox-xo" }), 4],
    tune: epiano({ level: -1 }), play: ["--x-------x-----", 1 / 3], route: "tape4 roll roll bare4 skip roll quiet4 roll says all roll out4",
    beat: two("X-----x---x----- X--x------x---x-", "----X--o----X--o ----X--o-o--X---", { hat: "x-xxx-xxx-xxx-xx" }),
    low: notes`^1:3/2 -:1/2 ^1:1 -:1 | ^1:1/2 -:1 ^5:1/2 ^1:1 -:1`, say: notes`-:5/2 ^1:1/2*2@fall ^3:1/2@bite -:1/2 | -:3/2 ^1:3/4@bite ^7:1/4@bite ^1:1/2@bite -:1`, takes: [
      { beat: two("X---------x--x-- X-----x---x-----", "----X-o-----X--- -o--X--o----X-o-", { hat: "x-x-x-x-x-x-x-x-", open: "--------------x- ----------------" }), low: notes`^1:1 -:3/2 ^1:1/2~ ^5:1 | -:1/2 ^1:3/2 -:1 ^1:1`,
        say: notes`-:1 ^1:1/2@bite -:1 ^5:1/2*2@fall ^3:1*2 | -:3 ^1:1/2@bite ^1:1/2@bite`, route: "chords4 roll skip roll bare4 trade roll quiet4 says all roll out4", play: ["------x-------x-", 1 / 3], tune: clarinet({ level: -1 }) },
      { beat: two("X--x--x---x----- X-----x-------x-", "----X---o---X--o ----X--o----X-o-", { hat: "x-xxx-x-x-xxx-x-" }), low: notes`^1:1/2 -:1/2 ^1:1/2 -:1 ^1:3/2 | ^1:2 -:1 ^5:1/2~ ^1:1/2`,
        say: notes`-:3/2 ^5:1/2@bite -:1/2 ^1:1*4 -:1/2 | -:7/2 ^5:1/2@bite`, route: "roll roll quiet4 roll skip bare4 roll trade all says roll out4", play: ["--x---x-------x-", 1 / 4], tune: vibraphone({ level: -1 }) },
    ] },
  // A yard after rain. One chord, one siren, and the rest is echo.
  { name: "wet concrete", kind: "dread", bpm: [138, 140], kit: "dub", taped: 132, worn: 0.6, room: 0.4, swing: 1 / 2, keys: ["phrygian"], ways: [chords`i | i | II | i`, chords`i | VII | i | II`], sings: "broad", means: "aches",
    mouths: [growl("deep", -4), growl("water")], sub: deep({ level: -5 }), bed: tonewheels({ level: 4, echo: -8 }), other: siren("dub", { level: -13 }), calls: dub, tops: ["studio", hits({ rim: "---x------x----- ---x------x--x--" }), -5],
    tune: trombone({ level: -2, octave: 3, echo: -9 }), play: ["------x---------", 1 / 2], route: "sub4 roll roll trade quiet4 skip roll bare4 says roll all out4",
    beat: two("X-------x-x----- X------x--x-----", "----X-------X--o ----X--o----X---", { hat: "x---x-x-x---x-x-", open: "--------------x- ----------------" }),
    low: notes`^1:3 -:1 | ^1:5/2 -:1/2 ^1:1`, say: notes`-:2 ^1:3/2*2 -:1/2 | -:1 ^1:1*2 ^3:1/2@bite -:3/2`, takes: [
      { beat: two("X--x----x-----x- X-------x-------", "----X--o----X--- ----X-------X-oo", { foot: "x-x-x-x-x-x-x-x-", rim: "---------------- ------x---------" }), low: notes`^1:4 | -:1 ^1:1 -:1/2 ^1:3/2`,
        say: notes`-:5/2 ^1:3/2*3 | -:1/2 ^1:2*1 -:1 ^1:1/2@bite`, route: "back4 roll skip quiet4 roll roll bare4 trade says all roll out4", play: ["--------------x-", 3 / 4], tune: flute({ level: -1, echo: -8 }) },
      { beat: two("X-----x-x------- X--x----x-----x-", "----X-------X-o- -o--X--o----X---", { hat: "x-x-x-x-x-x-x-x-" }), low: notes`^1:3/2~ ^5:1/2 -:1 ^1:1 | ^1:3 -:1`,
        say: notes`-:1 ^1:3/2*3/2 -:1 ^7:1/2@bite | -:2 ^1:3/2*2 -:1/2`, route: "chords4 roll roll quiet4 says roll skip bare4 roll all trade out4", play: ["----------x---x-", 1 / 3], tune: voice("oh", { level: 0, echo: -8 }) },
    ] },
  // A small silver box that squelches, and a square wave that knows one thing.
  { name: "battery acid", kind: "acid", bpm: [140, 142], kit: "break", taped: 134, worn: 0.25, room: 0.1, swing: 1 / 2, keys: ["minor"], ways: [chords`i | i | VI | VII`, chords`i | i | iv | i`], sings: "holes", means: "speaks",
    mouths: [acid({ level: -5, octave: 1, res: 0.88, drive: 3 }), growl("bark", -7, "bite")], sub: deep(), bed: supersaw({ level: 1, open: 2600, release: 0.08, echo: -12 }), other: voice("eh", { level: -11, echo: -9 }),
    tune: lead({ level: -2, shape: "square", voices: 1, echo: -11 }), play: ["--x--x----------", 1 / 4], route: "talks4 roll trade roll quiet4 skip roll bare4 all says roll out4",
    beat: two("X------x--xx---- X-x----x--x-----", "----X--o----X-oo -o--X--o-o----X-", { ride: "x-x-x-x-x-x-x-x-" }),
    low: notes`^1:5/4 -:1/4 ^1:1 -:1/2 ^1:1 | ^1:3/2 -:1/2 ^1:1 -:1`, say: notes`-:1/2 ^1:1/2@bite ^1':1/4@bite ^1:1/4@bite -:3/2 ^3:1*3 | -:3/2 ^1:1/4@bite ^1:1/4@bite ^5:1/2@bite -:1/2 ^1:1*2`, takes: [
      { beat: two("X--x--x--x------ X-----x--x---x--", "----X-o-----X--o ----X--o----X-oo", { hat: "x-xxx-x-x-xxx-x-" }), low: notes`^1:3/4 -:3/4 ^1:1/2 -:1 ^1:1 | -:3/2 ^1:1 -:1/2 ^1:1`,
        say: notes`^1':1/2@bite -:3/2 ^1:1*3 -:1 | -:1/2 ^3:1/4@bite ^1:1/4@bite -:2 ^1:1/2*2@fall ^1':1/2@bite`, route: "tape4 roll skip roll bare4 roll quiet4 trade roll says all out4", play: ["------x--x------", 1 / 4], tune: pluck({ level: 0, octave: 4, bright: 0.9, echo: -12 }) },
      { beat: two("X-----x--x------ X-x-----x-----x-", "----X-o-----X--- ----X--o--o-X---", { hat: "x-x-x-xxx-x-x-xx", bell: "x--------------- ----------------" }), low: notes`^1:1/2 -:1 ^5:1/2 ^1:1 -:1 | ^1:1 -:3/2 ^1:1/2~ ^5:1`,
        say: notes`-:3/2 ^1:1/2*4 ^1:1/2@bite -:1 ^5:1/2@bite | -:2 ^1':1/2*2@fall ^1:1/2@bite -:1/2 ^1:1/2@bite`, route: "sub4 roll roll says quiet4 roll trade bare4 skip all roll out4", play: ["--x-------x--x--", 1 / 4], tune: lead({ level: -2, shape: "saw", voices: 1, open: 3200, echo: -11 }) },
    ] },
  // A station at night, all stone: long chords cut short, and a voice from the far end.
  { name: "concourse", kind: "garage", bpm: [135, 138], kit: "hall", taped: 126, worn: 0.3, room: 0.5, swing: 9 / 16, keys: ["minor"], ways: [chords`i9 | VI7 | iv7 | v7`, chords`VI7 | v7 | i9 | i9`], sings: "sung", means: "aches",
    mouths: [growl("wub", -5), growl("talk")], sub: reese({ level: -8, open: 240, drive: 1.4 }), bed: epiano({ level: -5, echo: -9 }), other: musicbox({ level: -9, octave: 5, echo: -8 }),
    tune: voice("ah", { level: 0, echo: -10 }), play: ["------x---------", 1], route: "calls4 roll says roll bare4 skip quiet4 roll trade all roll out4",
    beat: two("X------x--x----- X-----x---x-----", "----X----o--X--- ----X--o----X--o", { ride: "x---x-x-x---x-x-" }),
    low: notes`^1:2 -:1 ^5:1/2~ ^1:1/2 | ^1:3/2 -:1/2 ^1:1 -:1`, say: notes`-:5/2 ^1:3/2*3 | -:3 ^1:1/2@bite ^1:1/2@bite`, takes: [
      { beat: two("X-----x-------x- X--x------x-----", "----X--o----X-o- ----X-------X---", { hat: "x-x-x-x-x-x-x-x-", open: "---------------- --------------x-" }), low: notes`^1:5/2 -:1/2 ^1:1 | ^1:1 -:1 ^3:1/2 -:1/2 ^1:1`,
        say: notes`-:1/2 ^1:1*3 -:3/2 ^5:1/2@bite ^1:1/2@bite | -:5/2 ^1:1/2*2@fall ^3:1/2@bite -:1/2`, route: "chords4 roll trade skip bare4 roll quiet4 roll says roll all out4", play: ["--x-------------", 5 / 4], tune: piano({ level: 0, echo: -14 }) },
      { beat: two("X--x------x--x-- X------x--x-----", "----X-------X--o -o--X--o----X---", { ride: "x-x-x-x-x-x-x-x-" }), low: notes`^1:4 | -:1/2 ^1:1 -:1/2 ^1:1/2 -:1/2 ^1:1`,
        say: notes`-:1 ^1:1*2 ^3:1/2@bite -:3/2 | -:3/2 ^5:1/2@bite -:1/2 ^1:1*4 -:1/2`, route: "roll roll skip quiet4 roll says bare4 trade roll all roll out4", play: ["----------x-----", 1], tune: flute({ level: -1, echo: -10 }) },
    ] },
  // Relays. Everything is short, and none of it is where one waits for it.
  { name: "switchboard", kind: "clockwork", bpm: [139, 142], kit: "press", taped: 136, worn: 0.1, room: 0.05, swing: 1 / 2, keys: ["dorian"], ways: [chords`i7 | i7 | IV7 | i7`, chords`i | III | IV | i`], sings: "quick", means: "speaks",
    mouths: [growl("pluck", -4, "bite"), growl("hollow", -6, "bite")], sub: deep({ grit: 0.4 }), bed: clean({ level: -6, echo: -12 }), other: vibraphone({ level: -10, octave: 5, echo: -8 }), tops: ["machine", hits({ perc: "--x--x-----x--x- -----x--x--x----" }), -5],
    tune: pluck({ level: 0, octave: 4, bright: 0.7, echo: -13 }), play: ["---x------x-----", 1 / 4], route: "talks4 roll skip bare4 roll roll quiet4 trade roll all says out4",
    beat: two("X-----x-x-x----- X---------x--x--", "----X----o--X--- ----X--o-o--X--o", { hat: "xxx-xxx-xxx-xxx-" }),
    low: notes`^1:1/2 -:1/2 ^1:1/2 -:1 ^1:3/2 | ^1:3/4 -:3/4 ^1:1/2 -:1 ^1:1`, say: notes`-:3/2 ^1:1/4@bite ^1:1/4@bite ^5:1/2@bite -:1/2 ^1:1*2 | -:1 ^7:1/2@bite ^1:1/2@bite -:1 ^1:1*4`, takes: [
      { beat: two("X--x------x---x- X-----x-x-------", "----X--o----X-o- ----X----o--X---", { hat: "x-xxx-xxx-xxx-xx", bell: "x-------x-------" }), low: notes`^1:1 -:3/2 ^1:1/2 ^5:1 | ^1:1/2 -:1 ^5:1/2 ^1:1 -:1`,
        say: notes`-:5/2 ^5:1/4@bite ^3:1/4@bite ^1:1*3 | -:1/2 ^1:1/2@bite ^1':1/4@bite ^1:1/4@bite -:3/2 ^3:1*3`, route: "tape4 roll trade bare4 roll skip quiet4 roll all says roll out4", play: ["-x----x-------x-", 1 / 4], tune: vibraphone({ level: 0 }) },
      { beat: two("X-x---x---x----- X--x----x-----x-", "----X-------X--o -o--X--o----X-o-", { hat: "x-x-xxx-x-x-xxx-" }), low: notes`^1:5/4 -:1/4 ^1:1 -:1/2 ^1:1 | -:1 ^1:1 -:1/2 ^1:3/2`,
        say: notes`-:2 ^1':1/2*2@fall ^1:1/2@bite -:1/2 ^1:1/2@bite | -:3/2 ^1:1/2*4 ^1:1/2@bite -:1 ^5:1/2@bite`, route: "calls4 roll roll quiet4 trade skip roll bare4 says roll all out4", play: ["--x--x-----x----", 1 / 4], tune: epiano({ level: -1, bark: 1.6 }) },
    ] },
  // Down into a car park, fast: metal in the throat, a flute above it.
  { name: "the ramp", kind: "dread", bpm: [140, 142], kit: "break", taped: 128, worn: 0.7, room: 0.3, swing: 9 / 16, keys: ["minor", "phrygian"], ways: [chords`i | VI | i | VII`, chords`i | i | VI | iv`], sings: "holes", means: "aches",
    mouths: [growl("growl"), growl("radio", -8)], sub: deep(), bed: haze("dark", { level: -5, octave: 4, attack: 0.01, release: 0.25, echo: -9 }), other: siren("air", { level: -15 }), calls: notes`-:4 | -:4 | -:4 | 1:4 | -:4 | -:4 | -:4 | -:4`,
    tune: flute({ level: 0, echo: -9 }), play: ["---x------x-----", 1 / 2], route: "back4 roll roll skip trade quiet4 roll says bare4 all roll out4",
    beat: two("X-----x---x--x-- X--x----x-x-----", "----X--o-x--X--- ----X--o----X-o-", { hat: "x-x-x-x-x-x-x-x-" }),
    low: notes`^1:3/2~ ^5:1/2 -:1 ^1:1 | -:1/2 ^1:3/2 -:1 ^1:1`, say: notes`-:5/2 ^5:1/4@bite ^3:1/4@bite ^1:1*3 | -:2 ^1:3/2*2 -:1/2`, takes: [
      { beat: two("X-x-----x-x----- X-x-----x--x----", "----X-------X--o ----X--o----X--o", { hat: "x-x-x-xxx-x-x-x-" }), low: notes`^1:3/2 -:1/2 ^1:1 -:1 | ^1:3/4 -:3/4 ^1:1/2 -:1 ^1:1`,
        say: notes`-:3/2 ^5:1/2@bite -:1/2 ^1:1*4 -:1/2 | -:1/2 ^1:1*3 -:3/2 ^5:1/2@bite ^1:1/2@bite`, route: "sub4 roll skip roll quiet4 roll says bare4 trade roll all out4", play: ["--------x-----x-", 1 / 2], tune: trombone({ level: -1, octave: 3, echo: -10 }) },
      { beat: two("X---------xx---- X-----x---x--x--", "----X--o----X-o- -o--X----o--X--o", { hat: "x-xxx-x-x-xxx-xx" }), low: notes`^1:1 -:1 ^3:1/2 -:1/2 ^1:1 | ^1:3/2~ ^5:1/2 -:1 ^1:1`,
        say: notes`-:1 ^1:3/2*3/2 -:1 ^7:1/2@bite | -:5/2 ^1:1/2*2@fall ^3:1/2@bite -:1/2`, route: "roll trade roll bare4 skip roll quiet4 roll all says roll out4", play: ["------x---x-----", 1 / 2], tune: accordion({ level: -1, echo: -10 }) },
    ] },
  // Water in the walls: hardly anything, and all of it round.
  { name: "damp", kind: "garage", bpm: [134, 136], kit: "wood", taped: 118, worn: 0.45, room: 0.35, swing: 7 / 12, keys: ["minor"], ways: [chords`i7 | i7 | VI7 | VI7`, chords`i7 | v7 | i7 | iv7`], sings: "broad", means: "aches",
    mouths: [growl("water", -5), growl("deep", -4)], sub: deep({ level: -5, ring: 9 }), bed: vibraphone({ level: -5, echo: -8 }), other: bell("glass", { level: -12, echo: -7 }), tops: ["hand", hits({ conga: "------x--x------ ------x-----x---", slap: "--------------x- ----------------" }), -4],
    tune: voice("oo", { level: 1, echo: -10 }), play: ["--x-----------x-", 1 / 2], route: "chords4 roll skip quiet4 roll roll bare4 says trade roll all out4",
    beat: two("X---------x----- X------x--x-----", "----X--o----X--- ----X----o--X--o", { rim: "--x---x---x---x-", foot: "x---x---x---x---" }),
    low: notes`^1:3 -:1 | ^1:2 -:1 ^5:1/2~ ^1:1/2`, say: notes`-:1/2 ^1:2*1 -:1 ^1:1/2@bite | -:2 ^1:3/2*3/2 -:1/2`, takes: [
      { beat: two("X-----x---x----- X---------x-----", "----X-------X-o- ----X--o-o--X---", { rim: "---x--x----x--x-", foot: "x-x-x-x-x-x-x-x-" }), low: notes`^1:5/2 -:1/2 ^1:1 | -:1/2 ^1:3/2 -:1 ^1:1`,
        say: notes`-:1 ^1:1*2 ^3:1/2@bite -:3/2 | -:5/2 ^1:3/2*3`, route: "calls4 roll roll trade bare4 roll quiet4 skip roll says all out4", play: ["----------x-----", 3 / 4], tune: clarinet({ level: -1, echo: -12 }) },
      { beat: two("X--x------x----- X-----x-------x-", "----X----o--X--o ----X-------X---", { hat: "x-x-x-x-x-x-x-x-", rim: "------x--------- ------x--x------" }), low: notes`^1:4 | ^1:1 -:3/2 ^1:1/2~ ^5:1`,
        say: notes`-:2 ^1:3/2*2 -:1/2 | -:1 ^1:3/2*3/2 -:1 ^7:1/2@bite`, route: "roll skip roll bare4 roll quiet4 trade roll says all roll out4", play: ["------x------x--", 1 / 2], tune: epiano({ level: -1, echo: -12 }) },
    ] },
  // Yellow light, and a tape that has been left in it: a piano with one hand.
  { name: "sodium", kind: "garage", bpm: [136, 139], kit: "dusty", taped: 122, worn: 0.8, room: 0.2, swing: 5 / 8, keys: ["dorian"], ways: [chords`i7 | ii7 | III7 | ii7`, chords`i7 | v7 | IV7 | i7`], sings: "sung", means: "speaks",
    mouths: [growl("talk"), growl("pluck", -5)], sub: deep(), bed: piano({ level: -5, worn: 0.6, echo: -12 }), other: voice("ah", { level: -11, echo: -8 }),
    tune: clean({ level: 0, echo: -14 }), play: ["--x---x---------", 1 / 3], route: "tape4 roll trade roll quiet4 skip bare4 roll roll says all out4",
    beat: two("X-----x--x------ X------x--x---x-", "----X--o----X-o- ----X-o--o--X---", { hat: "x-xxx-x-x-xxx-x-" }),
    low: notes`^1:1/2 -:1 ^5:1/2 ^1:1 -:1 | ^1:1/2 -:1/2 ^1:1/2 -:1 ^1:3/2`, say: notes`-:1 ^1:1/2@bite -:1 ^5:1/2*2@fall ^3:1*2 | -:1/2 ^3:1/4@bite ^1:1/4@bite -:2 ^1:1/2*2@fall ^1':1/2@bite`, takes: [
      { beat: two("X--x--x---x----- X---------x--x--", "----X-------X--o -o--X--o----X--o", { hat: "x-x-xxx-x-x-xxx-", cow: "x--------------- ----------------" }), low: notes`^1:5/4 -:1/4 ^1:1 -:1/2 ^1:1 | ^1:1/2 -:1 ^5:1/2 ^1:1 -:1`,
        say: notes`-:3/2 ^1:3/4@bite ^7:1/4@bite ^1:1/2@bite -:1 | -:3/2 ^5:1/2@bite -:1/2 ^1:1*4 -:1/2`, route: "chords4 roll roll skip bare4 says roll quiet4 trade all roll out4", play: ["------x--x----x-", 1 / 4], tune: musicbox({ level: 0, octave: 5 }) },
      { beat: two("X-------x-x----- X-----x-x-------", "----X--o----X--o ----X--o-o--X-o-", { rim: "x-x-x-x-x-x-x-x-", hat: "--x---x---x---x-" }), low: notes`^1:3/2 -:1/2 ^1:1 -:1 | ^1:5/2 -:1/2 ^1:1`,
        say: notes`-:5/2 ^1:1/2*2@fall ^3:1/2@bite -:1/2 | -:1/2 ^1:1*3 -:3/2 ^5:1/2@bite ^1:1/2@bite`, route: "roll roll bare4 trade roll quiet4 roll skip all says roll out4", play: ["--x-------x---x-", 1 / 3], tune: vibraphone({ level: 0, echo: -13 }) },
    ] },
  // Diesel and fog: an organ that breathes in, a horn that is an accordion.
  { name: "ferry", kind: "dread", bpm: [134, 138], kit: "room", taped: 120, worn: 0.55, room: 0.45, swing: 1 / 2, keys: ["minor"], ways: [chords`i | iv | i | v`, chords`i | i | VII | iv`], sings: "holes", means: "aches",
    mouths: [growl("hollow", -5), growl("horn", -7)], sub: deep({ level: -5 }), bed: tonewheels({ level: -1, echo: -8 }), other: siren("dub", { level: -14 }), calls: notes`-:4 | -:4 | -:4 | 1:2 -:2 | -:4 | -:4 | -:4 | 5:2 -:2`,
    tune: accordion({ level: -1, echo: -8 }), play: ["--x---x---x---x-", 1 / 4], route: "back4 roll trade roll quiet4 roll skip bare4 says all roll out4",
    beat: two("X-----x-x------- X--x------x-----", "----X--o-o--X--- ----X-------X--o", { rim: "x-x-x-x-x-x-x-x-", tom: "---------------- --------------x-" }),
    low: notes`^1:1 -:1 ^3:1/2 -:1/2 ^1:1 | ^1:3 -:1`, say: notes`-:3/2 ^1:1/2*4 ^1:1/2@bite -:1 ^5:1/2@bite | -:5/2 ^1:3/2*3`, takes: [
      { beat: two("X-------x------- X-----x-x-----x-", "----X-------X-o- ----X--o----X---", { hat: "x-x-x-x-x-x-x-x-", tom: "---------------- ---------x------" }), low: notes`^1:2 -:1 ^5:1/2~ ^1:1/2 | -:1 ^1:1 -:1/2 ^1:3/2`,
        say: notes`-:1 ^1:3/2*3/2 -:1 ^5:1/2@bite | -:1/2 ^1:1*3 -:3/2 ^5:1/2@bite ^1:1/2@bite`, route: "sub4 roll roll says bare4 roll trade quiet4 skip roll all out4", play: ["----x-----x-----", 1 / 2], tune: trombone({ level: -1, octave: 3, echo: -8 }) },
      { beat: two("X--x----x-x----- X-------x--x----", "----X--o----X--o ----X----o--X-o-", { rim: "x---x---x---x---", hat: "--x---x---x---x-" }), low: notes`^1:3/2~ ^5:1/2 -:1 ^1:1 | -:3/2 ^1:1 -:1/2 ^1:1`,
        say: notes`-:5/2 ^1:1/2*2@fall ^3:1/2@bite -:1/2 | -:1 ^1:1*2 ^3:1/2@bite -:3/2`, route: "calls4 roll skip roll trade quiet4 roll bare4 roll says all out4", play: ["------x-------x-", 1 / 2], tune: flute({ level: 0, echo: -8 }) },
    ] },
  // A gate that lets one through at a time: brass, hard and dry.
  { name: "turnstile", kind: "clockwork", bpm: [138, 141], kit: "tight-heavy", taped: 138, worn: 0.15, room: 0.05, swing: 1 / 2, keys: ["phrygian"], ways: [chords`i | II | VII | i`, chords`i | i | i | II`], sings: "holes", means: "speaks",
    mouths: [growl("bark", -5, "bite"), growl("horn", -6)], sub: deep({ grit: 0.5 }), bed: stab("brass", { level: -6, echo: -10 }), other: voice("eh", { level: -10, echo: -9 }),
    tune: lead({ level: -2, shape: "saw", voices: 1, open: 2800, echo: -13 }), play: ["------x--x------", 1 / 4], route: "roll skip roll trade bare4 roll quiet4 says roll all roll out4",
    beat: two("X--x----x-----x- X--x----x-x-----", "----X-------X--- ----X--o----X--o", { hat: "x-xxx-xxx-xxx-xx" }),
    low: notes`^1:3/4 -:3/4 ^1:1/2 -:1 ^1:1 | ^1:1/2 -:1 ^1:1/2 ^1:1 -:1`, say: notes`-:3/2 ^1:3/4@bite ^7:1/4@bite ^1:1/2@bite -:1 | -:3 ^1:1/2@bite ^1:1/2@bite`, takes: [
      { beat: two("X-----x-x--x---- X-----x-x-------", "----X--o----X-o- ----X-------X--o", { ride: "x-x-x-x-x-x-x-x-", china: "x--------------- ----------------" }), low: notes`^1:3/2 -:1/2 ^1:1 -:1 | ^1:1 -:3/2 ^1:3/2`,
        say: notes`-:2 ^1':1/2*2@fall ^1:1/2@bite -:1/2 ^1:1/2@bite | -:5/2 ^5:1/4@bite ^3:1/4@bite ^1:1*3`, route: "talks4 roll roll bare4 skip trade roll quiet4 roll all says out4", play: ["--x-----x-------", 1 / 3], tune: piano({ level: -1 }) },
      { beat: two("X-x-------x----- X-x-----x--x----", "----X--o-o--X--- ----X--o----X-o-", { hat: "x-x-x-xxx-x-x-xx" }), low: notes`^1:1/2 -:1/2 ^1:1/2 -:1 ^1:3/2 | ^1:5/4 -:1/4 ^1:1 -:1/2 ^1:1`,
        say: notes`-:1/2 ^1:1/2@bite ^1':1/4@bite ^1:1/4@bite -:3/2 ^3:1*3 | -:3/2 ^1:1/4@bite ^1:1/4@bite ^5:1/2@bite -:1/2 ^1:1*2`, route: "tape4 roll skip quiet4 roll trade roll bare4 roll says all out4", play: ["---x--x-------x-", 1 / 4], tune: clarinet({ level: 0 }) },
    ] },
  // Everything in it is glass, but for the floor.
  { name: "glasshouse", kind: "clockwork", bpm: [136, 140], kit: "metal", taped: 130, worn: 0.2, room: 0.3, swing: 9 / 16, keys: ["minor"], ways: [chords`VI | VII | i | i`, chords`i | III | VII | iv`], sings: "sung", means: "speaks",
    mouths: [growl("colour", -7), growl("yoi")], sub: deep(), bed: haze("glass", { level: -5, octave: 4, attack: 0.01, release: 0.3, echo: -9 }), other: pluck({ level: -10, octave: 5, echo: -7 }),
    tune: bell("glass", { level: 1 }), play: ["------x---x-----", 3 / 4], route: "calls4 roll roll skip bare4 roll says quiet4 roll trade all out4",
    beat: two("X------x--x---x- X--x---x--x-----", "----X----o--X--- ----X-o-----X--o", { bell: "x---x---x---x---", hat: "--x---x---x---x-" }),
    low: notes`^1:5/2 -:1/2 ^1:1 | ^1:1/2 -:1/2 ^1:1/2 -:1 ^1:3/2`, say: notes`-:1 ^1:1*2 ^3:1/2@bite -:3/2 | -:3/2 ^5:1/2@bite -:1/2 ^1:1*4 -:1/2`, takes: [
      { beat: two("X-----x---x----- X--x----x-------", "----X-o-----X--o ----X--o----X---", { ride: "x-xxx-x-x-xxx-x-" }), low: notes`^1:1 -:3/2 ^1:1/2~ ^5:1 | ^1:2 -:1 ^5:1/2~ ^1:1/2`,
        say: notes`-:5/2 ^1:3/2*3 | -:3/2 ^1:3/4@bite ^7:1/4@bite ^1:1/2@bite -:1`, route: "chords4 roll trade roll skip quiet4 roll roll bare4 says all out4", play: ["--x-------x-----", 1 / 2], tune: musicbox({ level: 1, octave: 5 }) },
      { beat: two("X---------x--x-- X--x------x-----", "----X--o----X--- -o--X-------X-o-", { hat: "x-x-x-x-x-x-x-x-", bell: "x--------------- ----------x-----" }), low: notes`^1:3/2 -:1/2 ^1:1 -:1 | -:1 ^1:1 -:1/2 ^1:3/2`,
        say: notes`-:2 ^1:3/2*2 -:1/2 | -:1/2 ^1:1*3 -:3/2 ^5:1/2@bite ^1:1/2@bite`, route: "roll says roll bare4 roll skip quiet4 roll trade roll all out4", play: ["---x--------x---", 1 / 2], tune: vibraphone({ level: 0, echo: -11 }) },
    ] },
  // The hours after four, in a factory: a grinder, and strings from a machine.
  { name: "night shift", kind: "acid", bpm: [139, 142], kit: "cellar", taped: 126, worn: 0.65, room: 0.15, swing: 1 / 2, keys: ["minor"], ways: [chords`i | VI | III | VII`, chords`i | i | VII | VI`], sings: "broad", means: "aches",
    mouths: [growl("grind", -8), growl("wub", -5)], sub: reese({ level: -8, open: 300, drive: 1.6 }), bed: haze("strings", { level: -9, octave: 4, attack: 0.01, release: 0.2, echo: -10 }), other: siren("air", { level: -15 }), calls: notes`-:4 | -:4 | -:4 | -:4 | 5:4 | -:4 | -:4 | -:4`, tops: ["hand", hits({ shaker: "xoxxxoxxxoxxxoxx" }), 3],
    tune: supersaw({ level: 3, open: 6800, detune: 0.2 }), play: ["--x--x---------- --x-------x-----", 1 / 3], route: "tape4 roll skip trade roll quiet4 roll bare4 roll all says out4",
    beat: two("X--x--x---x----- X--x------xx----", "----X-------X-o- ----X--o----X--o", { hat: "x-x-x-x-x-x-x-x-" }),
    low: notes`^1:3/2~ ^5:1/2 -:1 ^1:1 | ^1:5/4 -:1/4 ^1:1 -:1/2 ^1:1`, say: notes`-:1/2 ^1:1*3 -:3/2 ^5:1/2@bite ^1:1/2@bite | -:2 ^1:3/2*4 -:1/2`, takes: [
      { beat: two("X-------x-xx---- X--x----x-x-----", "----X--o----X--- ----X--o-o--X-o-", { hat: "x-xxx-x-x-xxx-x-", china: "---------------- --------------x-" }), low: notes`^1:1/2 -:1 ^5:1/2 ^1:1 -:1 | -:1/2 ^1:3/2 -:1 ^1:1`,
        say: notes`-:3/2 ^1:1/2*4 ^1:1/2@bite -:1 ^5:1/2@bite | -:5/2 ^1:3/2*3`, route: "back4 roll roll trade quiet4 roll skip bare4 says roll all out4", play: ["------x---------", 1 / 2], tune: lead({ level: -1, shape: "square", voices: 3, open: 3400, echo: -13 }) },
      { beat: two("X-x---x-x------- X-x-------x---x-", "----X-------X--o -o--X--o----X---", { hat: "x-x-xxx-x-x-xxx-", foot: "--------------x- ----------------" }), low: notes`^1:3 -:1 | ^1:3/2 -:1/2 ^1:1 -:1`,
        say: notes`-:5/2 ^5:1/4@bite ^3:1/4@bite ^1:1*3 | -:1 ^1:3/2*3 -:3/2`, route: "roll roll skip bare4 roll says quiet4 trade roll all roll out4", play: ["--x-----------x-", 1 / 3], tune: clean({ level: 1, echo: -11 }) },
    ] },
];

/** Who is not there when it rolls, the first time (then it is all of them but who answers), the second, and so on round. */
const AWAY = [[], ["mouth"], ["tune", "bed"], [], ["bed"]];
const without = (scene, ...who) => Object.fromEntries(Object.entries(scene).filter(([name]) => !who.includes(name)));

/** What a song is before it is written: who, on which night in which part, and in which key. */
export function decided(rand) {
  const n = Number(/(?:^|\/)(\d+)$/.exec(rand.seed)?.[1]) || rand.fork("character").int(1, 108), c = CHARACTERS[(n - 1) % CHARACTERS.length], nights = [c, ...c.takes], { beat, way, voice } = turns(n);
  const { beat: own, low, say } = nights[beat], twin = nights[(beat + 1) % 3], { route } = nights[way], { play, tune } = nights[voice];
  const k = { ...c, beats: [own, twin.beat], low, say, route, play, tune };
  return { k, key: `${rand.pick("e", "f", "f#", "g", "g#", "a")} ${rand.pick(k.keys)}`, bpm: rand.int(...k.bpm), way: rand.pick(k.ways) };
}

export default function breakstep(rand) {
  const { k, key, bpm, way } = decided(rand), { cuts, loops, snares, talks, tunes } = lives(rand.fork("lives"), { ...k, way }), r = rand.fork("form");
  const players = {
    drums: drums(k.kit, { level: -2, press: 0.35 }), ...(k.tops && { tops: drums(k.tops[0], { level: k.tops[2] }) }), low: k.sub, throat: k.mouths[0], mouth: k.mouths[1],
    bed: k.bed, tune: k.tune, other: k.other, plate: drums(k.kit, { level: -7 }),
  };
  const octaves = Object.fromEntries(Object.entries(players).map(([who, p]) => [who, p.octave])), [rhythm, long] = k.play;
  const beside = k.tops && { tops: k.tops[1] }, struck = way.struck(rhythm).map((e) => ({ ...e, dur: q(long) })), at = (all, i) => all[Math.min(i, all.length - 1)];
  // A line of eight bars ends with a hand or two more: of the first tape in small letters, of the other in great ones.
  const ends = (letters) => { const s = r.pick(letters); return r.pick(`a ${s} . ${s}4`, `${s}_ ${s}3_`, `a . ${s} ${s}2`, `. ${s} a ${s}3`); };
  const lasts = [0, 1].map(() => cut(loops[0], ends(snares[0]))), twisted = cut(loops[1], ends(snares[1]));
  const rolled = (i) => join(at(cuts, i), at(cuts, i + 1).take(14), lasts[i % 2]), said = (i) => join(at(talks, i), at(talks, i + 1));
  const throats = (line) => ({ throat: line.filter((e) => e.m === 0), mouth: line.filter((e) => e.m === 1) });
  /** All of them: the break and the bass one step further than they were, the tune as it is by now. */
  const band = (i) => { const tune = at(tunes, i >> 1); return { heat: 0.92, drums: rolled(i), ...beside, low: k.low, ...throats(said(i)), bed: struck, tune }; };
  /** Of the chords the first in every so many beats, and its echo. */
  const seldom = (beats) => struck.filter((e, i, all) => all.findIndex((o) => Math.floor(o.at / beats) === Math.floor(e.at / beats)) === i);
  let [n, rolls] = [-1, 0];
  const SCENES = {
    // ---- Four bars, and one knows where one is ----
    tape: () => ({ name: "through the wall", heat: 0.62, drums: cuts[0], ...beside, bed: struck, sweep: { drums: [0.32, 1] } }),
    sub: () => ({ name: "the floor", heat: 0.6, low: k.low, ...beside, other: k.calls ?? tunes[0].take(4).lasting(16) }),
    chords: () => ({ name: "one chord", heat: 0.58, bed: struck, low: k.low, ...beside }),
    talks: () => ({ name: "somebody talks", heat: 0.64, ...throats(talks[0]), ...beside, drums: cut(loops[0], `a_ .. .. .. | .. .. .. ${snares[0][0]}_ | a_ .. .. .. | .. .. ${snares[0][0]}_ ${snares[0][0]}4_`) }),
    calls: () => ({ name: "the tune", heat: 0.56, tune: tunes[0], bed: struck, ...beside }),
    back: () => ({ name: "backwards", heat: 0.6, drums: cuts[0].reverse(), low: k.low, sweep: { drums: [0.4, 1] } }),
    // ---- And then it rolls ----
    roll: () => { const away = AWAY[rolls % AWAY.length]; return { ...without(band(++n), ...away), heat: rolls++ ? 0.86 : 0.92 }; },
    // The same drummer has another beat for this.
    skip: () => ({ ...band(++n), name: "the other tape", heat: 0.86, drums: join(loops[1].loop(30), twisted) }),
    trade: () => { const now = band(++n); return { ...now, name: "two bars each", heat: 0.86, ...Object.fromEntries(Object.entries(throats(said(n))).map(([who, line]) => [who, byTurns(rest(32), line, 4)])), tune: byTurns(now.tune.loop(32), rest(32), 4) }; },
    bare: () => ({ name: "feet and floor", heat: 0.76, drums: at(cuts, n), low: k.low }),
    // The break is gone, the floor too: a chord now and then, and somebody far off.
    quiet: () => ({ heat: 0.38, bed: seldom(8), other: k.calls ?? tunes[0] }),
    // What the bass had been saying is the tune.
    says: () => ({ ...without(band(++n), "tune"), name: "the bass has it", heat: 0.9, ...throats(SPEECH.hears.make({}, said(n), tunes[0])) }),
    all: () => ({ ...band(++n), name: "all of it", heat: 1, tune: tunes[0], other: k.calls ?? tunes[0].octave(octaves.other > 4 ? 0 : 1).loud(0.7), drums: byTurns(rolled(n), join(cuts[0], cuts[0]), 4), plate: hits({ ride: "x-x-x-x-" }).loop(32).and(hits({ crash: "X" }, 32)) }),
    // One bar more, and what rings of it.
    out: () => ({ heat: 0.36, drums: cuts[0].take(4).lasting(16), low: k.low.take(2).lasting(16), bed: seldom(16) }),
  };
  return song({
    title: rand.pick("wet", "low", "grey", "last", "slow", "blind", "cold", "spare", "night", "empty", "sodium", "false", "hollow", "second", "north", "quiet", "loose", "black") + " " + rand.pick("platform", "underpass", "signal", "meter", "shutter", "stairwell", "frequency", "terrace", "corner", "tunnel", "circuit", "engine", "timetable", "viaduct", "kiosk", "ladder", "exchange", "fuse"),
    kind: k.kind, bpm, swing: k.swing, key, players,
    master: { loud: 0.6, room: 2.4, dark: 0.42, echo: 0.75, again: 0.45 },
  }, function* () {
    for (const token of k.route.split(" ")) {
      const [, name, bars] = /^(\D+)(\d*)$/.exec(token);
      yield placed({ name, over: way, ...SCENES[name](), bars: Number(bars) || 8 }, { key, mouths: ["throat", "mouth"], octaves });
    }
  });
}
