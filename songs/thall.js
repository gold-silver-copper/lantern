// Thall. One riff, and what becomes of it. It is a program over sixteenths, and with
// each scene one rule has rewritten it: it waits a sixteenth longer, bends further,
// eats its own end. At first one can follow it, then it rushes, and mostly it breaks; after that it
// goes by rules it has made of what was done to it. Guitars, bass and feet are one, and the snare stays where one nods.
// All else is a matter of character: how fast, on what drums, through which amps, what the other
// guitar does, who stands over it, how it begins and how it goes. There are twelve, and twelve songs in a row are twelve bands;
// and each has three nights, on which it plays another beat, another way, and with another in front.
import { song, chords, hits, join, stack, rest, through } from "../music/index.js";
import { feet, follows, gutted, pedal, sour, uneven } from "../music/heavy.js";
import { chordAt, soundsAt } from "../music/phrase.js";
import { pitch, readKey } from "../music/song.js";
import { echo, room } from "../music/desk.js";
import { turns } from "../music/random.js";
import { saysFirst } from "../music/words.js";
import { TURNS, body, choked, dropped, drummed, lives, nods, parted, played, settled, standing } from "../music/thall.js";
import { bass, bell, cello, choir, clean, contrabass, drone, drums, guitar, haze, horn, monks, scream, strings, sub808, sweeps, tubular, vibraphone, voice } from "../players/index.js";

/** Where a snare may be that one nods to: once a bar, or twice. */
const HALF = "--------X-------", BACK = "----X-------X---";
/** The two guitarists' strips: one is down there, and the other an octave over him. */
const riff = (amp, more) => guitar(amp, { level: 4.5, cut: 105, ...more }), wall = (amp, more) => guitar(amp, { hands: 2, level: 1, cut: 125, ...more });

/**
 * Whole characters. Of the riff: `longs`, how many sixteenths its first cell may have; `busy`, how much of it is struck,
 * `air`, how much is holes; `homes`, after how many sixteenths it may begin anew; `hums`, the frets one hums; `signs`, how a string of it bends, falls, slides or squeals from the first bar on (`signed` in music/thall.js); `fond`, the
 * rules it leans to. Of the band: the `snare`; the `hand` that keeps time, its `accent`, how many `ghosts`, and in `broken` what
 * snare and hand are when the riff has broken; whether the feet go on under the riff (`runs`: every so many sixteenths, and where the tune is sung); what the `second` guitar does, and the bass (`low`); whether
 * all of them go where the chords `go`, who is there in every loud scene (`over`), and whether there is no pad under
 * those (`dry`); whether somebody `growls`. `turns` is how many beats a chord has, `sinks` the pace of what is left at the end; `slow` says that a
 * scene without the band is short, and that a bar of nothing comes before the fall. `picked` is how a tune is played that never
 * stops being picked. `drops` is how many beats each bar is short of where the old riff and the new are heard at once. `forms` are the scenes, one after another. `takes` are the second and the third night, only what is other than on the first:
 * the `beat`, with what riffs are born to it, the `way`, a form, and the `voice`, who is over them and beside them. The three go round at
 * paces of their own (`turns` in music/random.js), so each of them has to fit all of the others.
 */
export const CHARACTERS = {
  // As it began: space, and something enormous moving about in it. A clean guitar far off, then all of it.
  "the colossus": {
    bpm: [90, 98], tonics: ["g", "g#", "a"], keys: ["phrygian", "minor", "hijaz"], longs: [11, 13, 15], busy: 0.38, sinks: 0.8,
    signs: ["__", "_ ^", "V ^"],
    fond: ["bends", "bends further", "leaves one out", "cries from up the neck"], growls: true, second: "rubs",
    snare: HALF, hand: hits({ china: "x---" }), accent: "crash",
    forms: ["fog seed whole over rush fall remembers sings turns lower off", "fog seed over whole closes fall alone asks under lower off"],
    players: { drums: drums("metal", { level: -3, press: 0.5, room: -22 }), riff: riff("thall"), wall: wall("wall") },
    takes: {
      beat: [
        { snare: `${HALF} --------X-----X-`, hand: hits({ crash: "x-------", hat: "----x---" }), accent: "china", ghosts: 5, longs: [9, 10, 14], homes: [32, 16], fond: ["lets one ring", "slides home", "rubs", "bends further"] },
        { snare: `${HALF} ----------X-----`, hand: hits({ ride: "x-xxx-x-" }), accent: "china", ghosts: 1, longs: [12, 16], homes: [48], fond: ["waits longer still", "goes over the bar line", "bends", "learns a note"] },
      ],
      way: ["cold seed over whole fall hush whole sings duel lower blow", "blow seed whole sings closes fall remembers over whole under lower off"],
      // A cello, and a second guitar that only answers; or a horn over chords of two bars, that all of them go with.
      voice: [
        { second: "answers", players: { lead: cello({ level: -3, octave: 3 }), bed: haze("glass", { level: -13, room: -7 }) } },
        { second: "drones", go: true, hums: ["5", "7"], over: ["far"], turns: 8, players: { lead: horn({ level: -3, octave: 3, room: -8 }), bed: voice("oh", { choir: true, singers: 2, octave: 3, level: -14, room: -6 }) } },
      ],
    },
  },
  // It is there at once and does not stop: two tight guitars, clicked feet, a squeal in the riff, the snare on two and four, no floor under the bass.
  "the stampede": {
    bpm: [150, 160], tonics: ["a", "a#", "b"], keys: ["phrygian", "minor"], longs: [6, 7, 9, 10], busy: 0.54, air: 0.15, homes: [48, 32], sinks: 0.5,
    signs: ["s", "s _", "s V"],
    fond: ["stutters", "eats its own end", "answers itself", "pulls an accent"], growls: true, low: "dry", dry: true,
    snare: BACK, hand: hits({ hat: "x-" }), ghosts: 0,
    forms: ["seed whole twin whole rush fall hush whole twin duel lower blow", "seed whole closes fall twin hush whole twin turns lower blow"],
    players: { drums: drums("press", { level: -3, press: 0.5, room: -30 }), riff: riff("chug"), wall: wall("chug"), bass: bass({ level: 3, grit: 0.8 }) },
    takes: {
      beat: [
        { snare: HALF, hand: hits({ china: "x---x-x-" }), accent: "crash", longs: [10, 11, 13], homes: [48], fond: ["waits one longer", "bends", "eats its own end", "goes over the bar line"] },
        { snare: `${BACK} ----X-----X-----`, hand: hits({ hat: "x-xx" }), longs: [8, 12], homes: [16, 32], fond: ["begins elsewhere", "stutters", "loses its tail", "comes home"] },
      ],
      way: ["count seed twin whole whole rush fall whole hush twin under lower blow", "blow seed whole closes fall hush twin whole whole duel lower off"],
      // A lead that screams over it, and it goes where the chords go; or nobody growls so much as a bell rings.
      voice: [
        { go: true, hums: ["5", "7"], over: ["lead"], players: { lead: guitar("lead", { level: -4 }) } },
        { second: "answers", over: ["far"], growls: false, turns: 8, players: { far: bell("glass", { level: -6, octave: 4, echo: -14 }) } },
      ],
    },
  },
  // Nearly nobody: a bell, a blow, and four seconds in which it dies away. The other guitar stands there like a window.
  "the cathedral": {
    bpm: [56, 62], tonics: ["f#", "g", "g#"], keys: ["harmonic", "minor"], longs: [14, 15, 16], busy: 0.17, air: 0.5, hums: ["5", "7"], homes: [48, 16], turns: 8, sinks: 0.8,
    signs: ["__", "_"],
    fond: ["waits one longer", "waits longer still", "lets one ring", "leaves one out"], slow: true, step: 4, second: "drones", low: "rings", go: true, over: ["keys"],
    snare: HALF, hand: hits({ ride: "x-------" }), ghosts: 0, broken: { hand: hits({ crash: "x---------------" }) },
    forms: ["toll seed whole over fall remembers sings under lower blow", "toll seed over whole fall hush whole turns lower off"],
    players: { drums: drums("hall", { level: -3, press: 0.3, room: -12 }), riff: riff("hollow"), wall: wall("cold", { level: -2, room: -12 }), keys: tubular({ level: -5, octave: 4, room: -5 }), bed: voice("oh", { choir: true, singers: 2, octave: 3, level: -13, room: -5 }), lead: voice("oo", { choir: true, singers: 2, level: -4, room: -5 }) },
    takes: {
      beat: [
        { snare: `${HALF} ------------X---`, hand: hits({ china: "x---------------", foot: "----x-------x---" }), longs: [12, 13], homes: [48], fond: ["bends further", "slides home", "waits longer still", "bends"] },
        { snare: `${HALF} --------X-----X-`, hand: hits({ bell: "x-----x-----x---" }), longs: [11, 16], homes: [32], fond: ["rubs", "lets one ring", "lands later", "leaves one out"] },
      ],
      way: ["fog seed sings fall hush whole over turns lower blow", "choir seed whole sings fall remembers under lower off"],
      // A cello in the place of the bell, and both guitars down there; or a clean guitar over people who sing another vowel, and one of them alone.
      voice: [
        { second: "doubles", over: ["lead"], turns: 4, players: { lead: cello({ level: -2, octave: 3, room: -5 }) } },
        { over: ["far"], players: { bed: voice("ah", { choir: true, singers: 2, octave: 3, level: -12, room: -5 }), lead: voice("ah", { octave: 4, level: -5, room: -4 }), far: clean({ level: -3, octave: 4, room: -4 }) } },
      ],
    },
  },
  // It goes round in threes: every other sixteenth is late, for all of them. Warm amps, a ride that skips, and a cello.
  "the wheel": {
    bpm: [83, 90], swing: 2 / 3, tonics: ["a", "a#", "b"], keys: ["dorian", "minor"], longs: [6, 10, 12, 14], busy: 0.42, hums: ["1", "3", "5"], sinks: 0.7,
    signs: ["_ ~", "^ V", "~ V"],
    fond: ["slides home", "leaves one out", "asks otherwise", "lets one ring"], second: "answers", low: "dry",
    snare: HALF, hand: hits({ ride: "x--x" }), accent: "bell", ghosts: 5, broken: { hand: hits({ crash: "x--xx---x--xx---" }) },
    forms: ["beat seed whole sings fall alone over turns lower blow", "beat seed over whole fall remembers sings under lower off"],
    players: { drums: drums("wood", { level: -3, press: 0.3, room: -18 }), riff: riff("ember"), wall: wall("ember"), bass: bass({ level: 3, grit: 0.25 }), lead: cello({ level: -4, octave: 3 }), bed: haze("warm", { level: -14 }) },
    takes: {
      beat: [
        { snare: `${HALF} ------------X---`, hand: hits({ hat: "x--xx-xx" }), accent: "china", ghosts: 3, longs: [8, 10, 12], homes: [48, 32], fond: ["pushes an accent", "slides home", "rubs", "waits one longer"] },
        { snare: `${HALF} --------X--X----`, hand: hits({ bell: "x---x---", ride: "---x---x" }), accent: "china", ghosts: 4, longs: [6, 9, 14], homes: [48], fond: ["bends", "asks otherwise", "goes over the bar line", "stutters"] },
      ],
      way: ["thumb seed sings whole fall hush whole duel lower off", "cold seed whole fall alone sings whole under lower blow"],
      // A guitar that sings, and the other never leaves the first; or somebody hums, and bars of metal go round over long chords.
      voice: [
        { second: "doubles", players: { lead: guitar("lead", { level: -2 }), bed: haze("dark", { level: -13, room: -7 }) } },
        { second: "drones", go: true, hums: ["5", "7"], over: ["far"], turns: 8, players: { lead: voice("oo", { octave: 4, level: -5 }), far: vibraphone({ level: -6, octave: 4, room: -8, echo: -14 }) } },
      ],
    },
  },
  // Weather: a cold guitar that never stops picking has the tune in every loud scene, the feet run under it, and the band goes where the chords go.
  "the storm": {
    bpm: [122, 130], tonics: ["g", "g#", "a"], keys: ["minor", "harmonic"], longs: [7, 9, 11, 13], busy: 0.48, air: 0.25, hums: ["5", "7"], sinks: 0.5,
    signs: ["_", "V", "^"],
    fond: ["goes over the bar line", "stutters", "pushes an accent", "climbs further"], go: true, low: "dry", over: ["lead"], picked: "tremolo", runs: [2, 1],
    snare: BACK, hand: hits({ ride: "x-" }),
    forms: ["tremor seed whole sings whole rush fall hush sings under lower off", "tremor seed sings whole closes fall remembers whole sings duel lower blow"],
    players: { drums: drums("blast", { level: -3, press: 0.4, room: -16 }), riff: riff("wall"), wall: wall("cold"), bass: bass({ level: 3 }), lead: guitar("black", { level: 0, octave: 3, room: -10 }), bed: haze("strings", { level: -15 }) },
    takes: {
      // The snare is half as often and the feet never stop; or they wait, and go off where the tune is sung.
      beat: [
        { snare: HALF, hand: hits({ crash: "x---" }), runs: [1, 1], longs: [10, 12, 14], homes: [48], fond: ["waits one longer", "bends further", "lets one ring", "climbs further"] },
        { snare: `${BACK} ----X-----X-X---`, hand: hits({ ride: "x-xx" }), runs: [4, 2], longs: [6, 8, 12], homes: [32, 16], fond: ["begins elsewhere", "pulls an accent", "answers itself", "learns a note"] },
      ],
      way: ["cold seed whole whole sings closes fall hush whole sings turns lower blow", "behind seed sings whole whole rush fall alone sings under lower off"],
      // It is always the tune that storms: under many bows and a guitar that holds the chords, or on a thinner guitar with bells about it.
      voice: [
        { second: "drones", picked: "trem", players: { lead: strings("cello", { players: 4, level: -2, octave: 3 }), bed: voice("oh", { choir: true, singers: 2, octave: 3, level: -15, room: -6 }) } },
        { second: "answers", over: ["lead", "far"], turns: 8, players: { lead: guitar("cold", { level: 0, octave: 3, room: -7 }), far: bell("glass", { level: -8, octave: 4, echo: -12 }), bed: haze("glass", { level: -15 }) } },
      ],
    },
  },
  // Under a floor: for eight bars there are only a bass, torn, and a drummer in the next room; then the wall falls in. The snare turns with every other bar.
  "the pit": {
    bpm: [78, 84], tonics: ["g", "g#"], keys: ["phrygian", "hijaz"], longs: [9, 11, 12], busy: 0.4, homes: [48, 32], sinks: 0.8,
    signs: ["V ^", "__"],
    fond: ["rubs", "bends", "begins elsewhere", "lands later"], second: "rubs", low: "rings", dry: true, growls: true,
    snare: `${HALF} ------------X---`, hand: hits({ hat: "x---x-x-" }), ghosts: 4,
    forms: ["pit seed whole fall remembers floor whole turns lower off", "pit seed whole fall floor whole hush duel lower blow"],
    players: { drums: drums("cellar", { level: -2, press: 0.6, room: -30 }), riff: riff("doom", { cut: 85 }), wall: wall("hollow"), bass: bass({ level: 3, grit: 1 }), sub: sub808({ level: -2, drive: 2, ring: 3, grit: 0.5 }) },
    takes: {
      beat: [
        { snare: `------------X--- ${HALF}`, hand: hits({ china: "x-------x---x---" }), accent: "crash", ghosts: 2, longs: [13, 14], homes: [48], fond: ["waits longer still", "bends further", "goes over the bar line", "rubs"] },
        { snare: HALF, hand: hits({ ride: "x-x---x-" }), ghosts: 5, longs: [8, 10], homes: [16, 32], fond: ["stutters", "comes home", "bends", "asks otherwise"] },
      ],
      way: ["thumb seed floor whole fall hush whole under lower blow", "drummer seed whole fall floor whole remembers duel lower off"],
      // A dark bell far up, and one guitar that answers the other; or nobody growls, and somebody hums over chords that move.
      voice: [
        { second: "answers", over: ["far"], players: { far: bell("dark", { level: -6, octave: 4, echo: -12 }) } },
        { second: "drones", go: true, hums: ["5", "7"], over: ["lead"], growls: false, turns: 8, players: { lead: voice("oo", { octave: 4, level: -5, room: -8 }) } },
      ],
    },
  },
  // The one with a tune: a guitar sings it before anybody else is there, over the riff, and at the end in a slower time.
  "the ruin": {
    bpm: [104, 112], tonics: ["a", "a#", "b"], keys: ["minor", "dorian"], longs: [9, 11, 12, 13], busy: 0.4, hums: ["5", "7"],
    signs: ["~", "_"],
    fond: ["learns a note", "climbs further", "slides home", "pushes an accent"], second: "drones", low: "dry", go: true,
    snare: BACK, hand: hits({ ride: "x---x-x-" }),
    forms: ["tune seed sings whole closes fall alone sings turns slower off", "tune seed whole sings rush fall remembers sings under slower off"],
    players: { drums: drums("studio", { level: -3, press: 0.4, room: -20 }), riff: riff("thall"), wall: wall("ember", { level: -2 }), bass: bass({ level: 3, grit: 0.45 }), lead: guitar("lead", { level: -1 }), bed: haze("glass", { level: -13, room: -7 }) },
    takes: {
      beat: [
        { snare: HALF, hand: hits({ hat: "x-x-x-xx" }), ghosts: 4, longs: [10, 14], homes: [48], fond: ["waits one longer", "slides home", "bends", "lets one ring"] },
        { snare: `${BACK} ----X-------X-X-`, hand: hits({ crash: "x---" }), ghosts: 2, longs: [7, 8, 12], homes: [32, 16], fond: ["pulls an accent", "learns a note", "answers itself", "leaves one out"] },
      ],
      way: ["behind seed sings whole rush fall alone whole sings duel slower off", "drummer seed sings sings closes fall remembers sings under slower blow"],
      // The tune is a cello's, with both guitars in the riff; or a horn's, over people.
      voice: [
        { second: "doubles", players: { lead: cello({ level: -1, octave: 3 }), bed: haze("dark", { level: -13, room: -7 }) } },
        { turns: 8, players: { lead: horn({ level: -1, octave: 3, room: -8 }), bed: voice("oh", { choir: true, singers: 2, octave: 3, level: -14, room: -6 }), far: vibraphone({ level: -6, octave: 4, echo: -12 }) } },
      ],
    },
  },
  // One guitar, dry, whose cell never fits the bar; the snare is on the four alone, and bars of metal tick over it. It does not break: it gets sooner,
  // and at last a tooth is gone: where the old riff meets the new each bar has seven eighths.
  "the clockwork": {
    bpm: [114, 122], tonics: ["a#", "b"], keys: ["phrygian", "hijaz"], longs: [7, 11, 13], busy: 0.46, homes: [48], sinks: 0.5,
    signs: ["V", "^ V"],
    fond: ["goes over the bar line", "eats its own end", "loses its tail", "gives one back"], second: "silent", low: "dry", dry: true, over: ["far"], locks: true, drops: 1 / 2,
    snare: "------------X---", hand: hits({ hat: "x-xxx-x-" }), ghosts: 0, broken: { hand: hits({ foot: "x---" }) },
    forms: ["ticks seed whole asks whole hush whole closes duel lower off", "ticks seed asks whole whole remembers whole rush under lower off"],
    players: { drums: drums("press", { level: -3, press: 0.3, room: -40 }), riff: riff("chug", { level: 6 }), bass: bass({ level: 1 }), far: vibraphone({ level: -6, octave: 4, room: -12, echo: -12 }) },
    takes: {
      beat: [
        { snare: `------------X--- ${BACK}`, hand: hits({ hat: "x--x--x-" }), longs: [9, 10], fond: ["pushes an accent", "goes over the bar line", "leaves one out", "loses its tail"] },
        { snare: "------------X--- ------X-----X---", hand: hits({ ride: "x-x-xxx-" }), longs: [8, 13, 15], fond: ["stutters", "waits one longer", "eats its own end", "begins elsewhere"] },
      ],
      way: ["count seed over whole asks hush whole closes turns lower blow", "fog seed whole whole over remembers asks rush duel lower off"],
      // It ticks on glass, over longer chords; or what ticks has a tune, and the riff goes with it.
      voice: [
        { turns: 8, players: { far: bell("glass", { level: -6, octave: 4, room: -14, echo: -16 }) } },
        { go: true, hums: ["5", "7"], over: ["lead"], players: { lead: vibraphone({ level: -4, octave: 4, room: -12, echo: -14 }), far: clean({ level: -6, octave: 4, room: -16 }) } },
      ],
    },
  },
  // Wading: two torn amps that never stop sounding, open cymbals, and a snare that comes too late each time.
  "the swamp": {
    bpm: [67, 73], tonics: ["f#", "g", "g#"], keys: ["phrygian", "hijaz"], longs: [10, 12, 14, 16], busy: 0.24, sinks: 0.8,
    signs: ["__ ^", "__ _", "^^"],
    fond: ["waits longer still", "bends further", "lets one ring", "rubs"], slow: true, second: "rubs", low: "rings", dry: true, growls: true,
    snare: "----------X-----", hand: hits({ crash: "x---" }), ghosts: 1, broken: { snare: "----------X-----", hand: hits({ china: "x-------" }) },
    forms: ["cold seed whole fall remembers whole under lower blow", "cold seed whole whole fall hush whole turns lower blow"],
    players: { drums: drums("wood", { level: -3, press: 0.6, room: -20 }), riff: riff("fuzz", { cut: 80 }), wall: wall("fuzz"), bass: bass({ level: 2, grit: 1 }) },
    takes: {
      beat: [
        { snare: `----------X----- ${HALF}`, hand: hits({ ride: "x-----x-----x---" }), ghosts: 2, longs: [9, 11, 15], homes: [48], fond: ["goes over the bar line", "bends further", "slides home", "leaves one out"] },
        { snare: "----------X----- ----------X---X-", hand: hits({ crash: "x-------", foot: "----x---" }), longs: [8, 13], homes: [32, 48], fond: ["waits one longer", "asks otherwise", "bends", "lands later"] },
      ],
      way: ["thumb seed whole fall hush whole whole duel lower off", "blow seed whole fall remembers whole whole turns lower blow"],
      // A bell over it, and the second amp only in every other bar; or a cello wades along, and nobody growls.
      voice: [
        { second: "answers", over: ["far"], players: { far: bell("dark", { level: -6, octave: 4, echo: -12 }) } },
        { second: "drones", go: true, hums: ["5", "7"], over: ["lead"], growls: false, turns: 8, players: { lead: cello({ level: -2, octave: 3, room: -10 }) } },
      ],
    },
  },
  // Many people hold chords as loud as the guitars, and the riff goes where they go.
  "the choir": {
    bpm: [126, 134], tonics: ["g#", "a", "a#"], keys: ["harmonic", "minor"], longs: [10, 13, 14], busy: 0.32, hums: ["5", "7"], turns: 8, sinks: 0.5,
    signs: ["_", "V"],
    fond: ["lets one ring", "waits one longer", "answers itself", "slides home"], second: "drones", go: true, over: ["bed"],
    snare: HALF, hand: hits({ china: "x-------x---x---" }), accent: "crash",
    forms: ["choir seed whole over rush fall alone sings whole turns lower off", "choir seed over whole whole closes fall remembers sings under lower off"],
    players: { drums: drums("hall", { level: -3, press: 0.5, room: -16 }), riff: riff("wall"), wall: wall("ember", { level: -2 }), bed: voice("ah", { choir: true, singers: 2, octave: 3, level: -6, room: -6 }), lead: voice("oo", { octave: 4, level: -4, room: -6 }), far: bell("glass", { level: -6, octave: 4, echo: -12 }) },
    takes: {
      beat: [
        { snare: `${HALF} --------X---X---`, hand: hits({ ride: "x---x-x-" }), accent: "china", ghosts: 2, longs: [9, 11], homes: [48], fond: ["goes over the bar line", "bends", "pushes an accent", "learns a note"] },
        { snare: BACK, hand: hits({ ride: "x-x-x-xx" }), accent: "china", longs: [12, 16], homes: [16, 32], fond: ["comes home", "leaves one out", "lets one ring", "bends further"], low: "rings" },
      ],
      way: ["behind seed sings whole closes fall hush over sings duel lower blow", "blow seed whole sings over rush fall remembers whole turns lower off"],
      // They sing another vowel and change with every bar, and a cello has the tune; or a guitar has it, and both guitars are in the riff.
      voice: [
        { turns: 4, players: { bed: voice("oh", { choir: true, singers: 2, octave: 3, level: -6, room: -6 }), lead: cello({ level: -1, octave: 3, room: -8 }), far: clean({ level: -5, octave: 4 }) } },
        { second: "doubles", players: { lead: guitar("lead", { level: -2 }), far: vibraphone({ level: -6, octave: 4, echo: -12 }) } },
      ],
    },
  },
  // An army far off, coming nearer: a hand on the toms instead of on a plate, and a horn.
  "the siege": {
    bpm: [72, 80], tonics: ["g", "g#", "a"], keys: ["hijaz", "phrygian"], longs: [8, 12, 16], busy: 0.3, homes: [16, 32], sinks: 0.8,
    signs: ["^^", "V"],
    fond: ["comes home", "asks otherwise", "waits one longer", "bends"], slow: true, second: "answers",
    snare: `${HALF} --------X---X---`, hand: hits({ tom: "x--x--x-----x---", floor: "----------x---x-" }), accent: "crash", ghosts: 0,
    broken: { snare: HALF, hand: hits({ floor: "x-----x-----x-x-" }) },
    forms: ["call seed sings fall remembers sings duel lower blow", "call seed whole sings fall hush whole turns lower blow"],
    players: { drums: drums("heavy", { level: -3, press: 0.4, room: -18 }), riff: riff("hollow"), wall: wall("wall"), sub: sub808({ level: -1, drive: 1.6, ring: 3, grit: 0.3 }), lead: horn({ level: -2, octave: 3, room: -8 }), far: horn({ level: -7, octave: 3, room: -4 }) },
    takes: {
      beat: [
        // Three against four.
        { snare: HALF, hand: hits({ floor: "x-----x-----", tom: "--x-x---x-x-" }), longs: [10, 12], homes: [48], fond: ["goes over the bar line", "bends", "pushes an accent", "waits one longer"] },
        { snare: `--------X---X--- ${HALF}`, hand: hits({ floor: "x---x---x---x-x-", tom: "------xx--------" }), longs: [9, 14], homes: [32, 48], fond: ["lets one ring", "stutters", "bends further", "lands later"], low: "rings" },
      ],
      way: ["drummer seed whole sings fall hush sings under lower off", "fog seed sings whole fall remembers whole duel lower blow"],
      // Soldiers sing it, and both guitars go together; or low bows have it, and one guitar holds the chords.
      voice: [
        { second: "doubles", players: { lead: voice("oh", { choir: true, singers: 2, octave: 3, level: -2, room: -7 }) } },
        { second: "drones", go: true, hums: ["5", "7"], turns: 8, players: { lead: strings("cello", { players: 4, level: -3, octave: 3 }), far: bell("dark", { level: -6, octave: 4, echo: -12 }), bed: voice("oh", { choir: true, singers: 2, octave: 3, level: -14, room: -6 }) } },
      ],
    },
  },
  // Four people in a small room, and no wall behind them: an amp hardly torn, fingers on the bass, ghosts on the snare, holes. A riff said softly first, and then as it is.
  "the small room": {
    bpm: [100, 108], tonics: ["a", "a#", "b"], keys: ["dorian", "minor"], longs: [7, 9, 12], busy: 0.44, air: 0.45, hums: ["1", "6", "3", "5"], sinks: 0.7,
    signs: ["_ V", "^ _", "~ V"],
    fond: ["leaves one out", "stutters", "begins elsewhere", "learns a note"], second: "answers", low: "dry", dry: true,
    snare: HALF, hand: hits({ hat: "x-x-x-xxx-x-x---", open: "--------------x-" }), accent: "bell", ghosts: 7,
    forms: ["breath seed asks twin whole rush fall hush asks duel lower blow", "breath seed whole asks closes fall remembers twin asks turns lower off"],
    players: { drums: drums("room", { level: -2, press: 0.3, room: -40 }), riff: riff("crunch"), wall: wall("crunch"), bass: bass({ level: 3, grit: 0.15 }), far: clean({ level: -3, octave: 4, room: -20, echo: -30 }), bed: haze("warm", { level: -15, room: -20 }) },
    takes: {
      beat: [
        { snare: BACK, hand: hits({ ride: "x--x--x-" }), accent: "bell", ghosts: 5, longs: [8, 10, 11], fond: ["pulls an accent", "slides home", "rubs", "begins elsewhere"] },
        { snare: `${HALF} --------X-----X-`, hand: hits({ hat: "x---x-x-" }), accent: "bell", ghosts: 8, longs: [6, 13], fond: ["bends", "waits one longer", "leaves one out", "asks otherwise"] },
      ],
      way: ["thumb seed whole twin closes fall hush asks whole under lower off", "drummer seed twin asks rush fall remembers whole twin duel lower blow"],
      // Both guitars play all of it, and somebody at the bars of a vibraphone answers; or the clean guitar has a tune of its own.
      voice: [
        { second: "doubles", players: { far: vibraphone({ level: -4, octave: 4, room: -20, echo: -30 }) } },
        { go: true, hums: ["3", "5", "7"], over: ["lead"], turns: 8, players: { lead: clean({ level: -2, octave: 3, room: -20, echo: -30 }) } },
      ],
    },
  },
};
/** Who plays where a character does not say. */
const USUAL = {
  bass: bass({ level: 0 }), sub: sub808({ level: -2, drive: 1.3, ring: 2.5, grit: 0.2 }), far: clean({ level: -5, octave: 4 }), lead: voice("oo", { choir: true, singers: 2, level: -4 }),
  bed: haze("dark", { level: -13, room: -7 }), keys: bell("dark", { level: -5, room: -5, echo: -9 }), mouth: scream("growl", { level: -8, room: -12, octave: 2 }), air: sweeps({ level: -7 }),
};
/** Who is down there, and how much of what he has under 120 Hz he gives up while a foot strikes: the kick comes first, then the bass, then the guitars. */
const YIELDS = { riff: 0.6, wall: 0.6, bass: 0.5, sub: 0.5 };
/**
 * Where a band stands, and what lies behind it: `endless`, for him who is far off, hears only what is between 500 Hz and 3 kHz. (So
 * Odeholm keeps his reverbs out of the way of guitars that have all the rest: Herbst and Mynett 2025.) `far` is how much of him goes there, dB.
 */
const PLACES = {
  "the colossus": { room: { seconds: 4.2, size: 1.5 }, endless: { seconds: 10, size: 3 }, far: -1 },
  "the stampede": { room: { seconds: 2, size: 1 }, endless: { seconds: 1.4, size: 0.8 }, far: -7 },
  "the cathedral": { room: { seconds: 6.5, size: 1.9 }, endless: { seconds: 14, size: 3.6 }, far: 0 },
  "the wheel": { room: { seconds: 4.2, size: 1.5 }, endless: { seconds: 7, size: 2.2, dark: 0.5 }, far: -2 },
  "the storm": { room: { seconds: 5, size: 1.5 }, endless: { seconds: 8, size: 2.6, dark: 0.15 }, far: -2 },
  "the pit": { room: { seconds: 2.4, size: 1 }, endless: { seconds: 3, size: 1.2, dark: 0.7 }, far: -5 },
  "the ruin": { room: { seconds: 4.2, size: 1.5 }, endless: { seconds: 9, size: 2.4 }, far: -1 },
  "the clockwork": { room: { seconds: 1.6, size: 0.8 }, endless: { seconds: 2, size: 0.6, dark: 0.1 }, far: -9 },
  "the swamp": { room: { seconds: 4.2, size: 1.5 }, endless: { seconds: 4.5, size: 1.6, dark: 0.6 }, far: -4 },
  "the choir": { room: { seconds: 5.5, size: 1.5 }, endless: { seconds: 11, size: 3 }, far: -2 },
  "the siege": { room: { seconds: 4.2, size: 1.5 }, endless: { seconds: 12, size: 3.3, dark: 0.5 }, far: -1 },
  "the small room": { room: { seconds: 0.9, size: 0.6, dark: 0.4 }, endless: { seconds: 1.1, size: 0.5 }, far: -10 },
};
/**
 * What lies under it all and does not move with the riff: one note for five bars and more, over the borders of scenes, while the riff is chopped to pieces over it.
 * Where it is dry there is no pad: there an amp howls by itself, twice.
 */
const UNDER = {
  "the colossus": haze("dark", { level: -14, octave: 3, attack: 2.5, release: 4 }), "the stampede": guitar("lead", { level: -19, octave: 4 }), "the cathedral": monks({ level: -13, octave: 2, singers: 2 }),
  "the wheel": contrabass({ level: -13, octave: 2 }), "the storm": strings("cello", { players: 3, level: -14, octave: 3 }), "the pit": guitar("doom", { level: -20, octave: 3 }),
  "the ruin": strings("viola", { players: 3, level: -15, octave: 3 }), "the clockwork": guitar("lead", { level: -20, octave: 4 }), "the swamp": guitar("fuzz", { level: -19, octave: 3 }),
  "the choir": drone({ level: -15, octave: 2, open: 420 }), "the siege": monks({ level: -13, octave: 2, singers: 2 }), "the small room": guitar("lead", { level: -20, octave: 4 }),
};
/** Whether a held line lies a semitone from a note of a chord it lies on, looked at as each bar of `lines` begins and in its middle. */
const rubs = (line, way, key, lines) => {
  const own = readKey(key), off = (a, b) => (((pitch(own, a, 3) - pitch(own, b, 3)) % 12) + 12) % 12;
  return lines.slice(1).some((end, b) => [lines[b], (lines[b] + end) / 2].some((at) => { const note = soundsAt(line, at); return note && chordAt(way, at).some((d) => [1, 11].includes(off(note.degree, d))); }));
};
/**
 * How far what lies under it all may go from home, the first that will do. In hijaz each of its first five steps has a neighbour a semitone off, and
 * four chords in a round nearly always have that; the seventh has none, under home or over it, and in the harmonic scale the fourth.
 */
const REACHES = [{ low: 1, high: 5 }, { low: 0, high: 7 }, { low: -3, high: 7 }];
const STAGE = ["drums", "riff", "wall", "bass", "sub", "far", "lead", "bed", "keys", "mouth", "air", "under"];

/** Chords a key has near its home; those without a true fifth are left out. */
const NEAR = ["II", "VI", "iv", "v", "VII", "III"], DEGREE = ["i", "ii", "iii", "iv", "v", "vi", "vii"];
/** Scenes in which the riff has been rewritten. */
const STEPS = ["whole", "over", "asks", "sings", "twin"];
const [WHAT, OF] = [
  "rust pressure bone null slow grey fault marrow blind iron dead deep cold ninth hollow bent sunken vast mute",
  "machine ceiling orbit gate weight mirror spine tide room column engine axis horizon gravity colossus chamber plate shoulder trench monolith sleep",
].map((words) => words.split(" "));

/** What one shouts with a riff: a word on the strokes that count. */
const shouted = (line) => gutted(line, 2, 1).filter((e) => e.at % 16 < 8).map(({ semis, bend, tone, ...e }) => e).means("rages");
/** Four chords: home, and three steps away from it, never twice the same on end. */
function road(rand, dark) {
  const way = ["i"];
  while (way.length < 4) way.push(rand.pick(dark.filter((x) => x !== way.at(-1))));
  return way;
}
/** What a step in a life is called: the last of what was done, in a few words. */
const called = ({ by }) => (!by ? "it goes on" : by.endsWith("undone") ? "it thinks better of it" : `it ${by.split(", and ").at(-1).replace(", in one breath", "")}`);

/** A character on one of its nights: of each part which take, 0 the first. */
export function taken(kind, { beat, way, voice }) {
  const { takes, ...first } = CHARACTERS[kind], other = takes.voice[voice - 1];
  return { ...first, ...takes.beat[beat - 1], ...(way && { forms: [takes.way[way - 1]] }), ...other, players: { ...first.players, ...other?.players } };
}
/** What a song is made of, before anybody plays it: its character and take, which go by its number, its pace and form, its chords before and after the break, and the lives of all its lines. */
export function material(rand) {
  const all = Object.keys(CHARACTERS), number = Number(/\/(\d+)$/.exec(rand.seed)?.[1] ?? rand.fork("character").int(1, all.length));
  const kind = all[(number + all.length - 1) % all.length], c = taken(kind, turns(number)), bpm = rand.int(...c.bpm), mode = rand.pick(c.keys), form = rand.pick(c.forms).split(" ");
  const steps = (words) => words.filter((word) => STEPS.includes(word)).length, breaks = form.includes("fall") ? form.indexOf("fall") : form.length, before = steps(form.slice(0, breaks)), after = steps(form.slice(breaks));
  const without = sour(`c ${mode}`), dark = ["i", ...NEAR.filter((x) => !without.includes(DEGREE.indexOf(x.toLowerCase()) + 1))];
  const first = road(rand, dark), at = rand.int(1, 3), other = first.with(at, rand.pick(dark.filter((x) => ![first[at - 1], first[at], first[at + 1]].includes(x))));
  const ways = [first, other].map((way) => chords(way.map((x) => `${x}:${c.turns ?? 4}`).join(" | ")));
  return { kind, c, bpm, mode, form, breaks, ways, before, after, ...lives(rand.fork("life"), { ...c, before, after, ways }) };
}

export default function thall(rand) {
  const { kind, c, bpm, mode, form, breaks, ways, before, after, seed, slow, rush, late, left, plates, echoes, tunes } = material(rand);
  const became = late.at(-1).line, still = c.slow ? 4 : 8, pads = !c.dry;
  // (Some rush only when they have got up again.)
  const last = (form.slice(0, breaks).some((word) => word === "rush" || word === "closes") ? rush : slow).at(-1).line;
  const fallen = TURNS.bares.make(null, last, c.slow ? 3 : 4);

  const swell = join(rest(12), hits({ crash: "x" }, 4).reverse()), boom = hits({ boom: "X" }, 32), slam = hits({ boom: "X", fall: "x" }, 32);

  // Where the song is: how often the riff has been rewritten, and whether it has broken yet.
  let [said, broke] = [0, false];
  const way = () => ways[+broke], plate = () => plates[Math.min(said, plates.length - 1)].line;
  const far = () => { const all = echoes[+broke]; return all[Math.min(broke ? said - before : said, all.length - 1)].line; };
  /** A tune as he who has it plays it: one picks each note over and over. */
  const sung = (line) => (c.picked ? line.with({ tone: c.picked, wob: 4, means: "storms" }) : line), tune = () => sung(tunes[Math.min(said >> 1, tunes.length - 1)].line);
  /** The riff where the chords go, if it is one that does. */
  const goes = (line) => (c.go ? follows(line, way()) : line), shouts = (line) => c.growls && shouted(goes(line));
  const OVER = { far, lead: tune, bed: way, keys: () => way().roots() }, over = () => Object.fromEntries((c.over ?? []).map((who) => [who, OVER[who]()]));
  // (Before it breaks a scene has one step, and afterwards of every two the one that one nods to better.)
  const groove = (x) => nods(x.line.text, { busy: c.busy }), steps = [...slow.slice(1), ...Array.from({ length: after }, (_, i) => late.slice(2 * i + 1, 2 * i + 3).reduce((a, b) => (groove(b) > groove(a) ? b : a)))];
  /** Far off, all the time: a clean guitar in a very large room over the riff, softly, unless somebody sings or it is dry there. */
  const haunted = () => (pads && !c.over?.some((who) => who === "lead" || who === "far") ? { far: far().loud(0.5) } : {});
  /** One who `locks` goes like the machine he is. */
  const kept = (beat) => (c.locks ? beat.means("locks") : beat);
  const band = (x, line = x.line, { second = c.second, ...how } = {}) => ({ bars: 8, heat: 1, over: way(), ...over(), ...body(goes(line), { second, low: c.low, way: way() }), drums: kept(drummed(rand, line, { cell: x.cell, plate: plate(), snare: c.snare, accent: c.accent, ghosts: c.ghosts, ...how })) });
  const quiet = (more) => ({ bars: still, heat: 0.36, over: way(), bed: way(), drums: swell, ...more });
  /** Bass and drums, and no guitar. */
  const beneath = (x, more) => ({ ...band(x), ...Object.fromEntries((c.over ?? []).map((who) => [who, null])), riff: null, wall: null, heat: 0.85, ...more });

  /** Ways to say what the riff has become. */
  const SAYS = {
    whole: (x) => ({ ...haunted(), air: boom, mouth: shouts(x.line) }),
    over: () => ({ far: far(), bed: pads && way() }),
    // Two bars of it, and two in which nobody answers but the room.
    asks: (x) => {
      const line = join(x.line.take(8), rest(8), x.line.take(4), x.line.skip(28), rest(8)), high = far();
      return { ...band(x, line, { ghosts: 5 }), heat: 0.95, far: join(rest(8), high.take(8), rest(8), high.skip(24)), bed: pads && way() };
    },
    // It goes where the chords go, and somebody sings.
    sings: (x) => ({ ...band(x, follows(x.line, way()), { run: c.runs?.[1] }), bars: 8, wall: standing(way()), lead: tune(), bed: way() }),
    // Each guitar plays what the other leaves out: it is whole only between them.
    twin: (x) => { const [riff, wall] = parted(choked(goes(x.line))); return { riff, wall, far: pads && far() }; },
  };
  /** What is coming: a line of four bars, its other guitar only in the last of them. */
  const nears = (name, line) => {
    const x = band(rush[0].line, line, { second: c.second === "silent" ? "silent" : "doubles" }), drums = stack(feet(line), hits({ hat: "x---" }).loop(16), join(rest(12), hits({ snare: "x-x-xxxx" })));
    return { ...x, drums, name, bars: 4, heat: 0.75, wall: x.wall?.filter((e) => e.at >= 12), sweep: { riff: [0.4, 1], drums: [0.5, 1] }, air: hits({ rise: "x" }, 16), gap: rand.pick(1, 2) };
  };
  /** The old riff and the new in one place, once: what the band plays, and what is played high over its second half, without its squeals, and softly where somebody sings. */
  const old = seed.line, now = became.line, plainly = old.filter((e) => !(e.semis > 12)), high = plainly.filter((e) => !e.mute);
  const both = (name, line, far) => {
    const learnt = sung(tunes.at(-1).line), lead = c.over?.includes("lead") ? learnt : pads && join(rest(16), learnt.skip(16));
    const scene = { ...band(became, line, { plate: hits({ crash: "x---" }), accent: "china" }), name, far: lead ? far.loud(0.5) : far, lead, bed: pads && way(), air: boom, mouth: shouts(line) };
    if (!c.drops) return scene;
    return { ...scene, meter: 4 - c.drops, ...Object.fromEntries(Object.entries(scene).filter(([, x]) => x?.events).map(([who, x]) => [who, dropped(x.loop(32), c.drops)])) };
  };
  /** What has only a few strokes left, in half the time; there all who have a guitar play it together. */
  const heavy = { snare: HALF, plate: hits({ china: "x---" }), accent: "crash", ghosts: Math.min(1, c.ghosts ?? 1), second: c.second === "answers" ? "doubles" : c.second, ...(c.broken && { snare: c.broken.snare ?? HALF, plate: c.broken.hand }) };
  const says = (how) => { const now = steps[said++]; return { ...band(now.line, undefined, { run: c.runs?.[0] }), bars: c.step ?? 8, name: called(now), ...SAYS[how](now.line) }; };
  /** The tune as it was first heard, over the chords it was heard over. */
  const learnt = { over: ways[0], bed: ways[0], lead: sung(tunes[0].line) };

  const SCENES = {
    // Ways to begin.
    fog: () => quiet({ name: "far off", bars: 4, far: far() }),
    toll: () => quiet({ name: "a bell", bars: 2, keys: way().roots().take(4).loop(8), bed: null, drums: null }),
    beat: () => ({ ...band(seed), name: "a wheel", bars: 4, heat: 0.7, riff: null, wall: null, bass: null, sub: null }),
    tremor: () => ({ name: "from the north", bars: 4, heat: 0.6, over: way(), lead: tune(), bed: way(), drums: swell }),
    pit: () => beneath(seed, { name: "under the floor" }),
    tune: () => quiet({ ...learnt, name: "a tune", bars: 8 }),
    ticks: () => ({ name: "it is wound up", heat: 0.7, over: way(), drums: kept(stack(feet(seed.line), plate())), far: far() }),
    cold: () => ({ name: "one guitar", heat: 0.85, over: way(), riff: choked(seed.line), sweep: { riff: [0.55, 0.8] }, gap: 1 }),
    choir: () => quiet({ name: "many people", bars: 4, heat: 0.4 }),
    call: () => ({ name: "they come", heat: 0.6, over: way(), drums: plate(), lead: tunes[0].line, sweep: { drums: [0.5, 1] } }),
    breath: () => quiet({ name: "under his breath", bars: 4, bed: null, far: high.octave(-1), drums: hits({ rim: HALF }) }),

    // One guitar in the next room; a count; the bass alone; and who drums, alone.
    behind: () => quiet({ name: "behind a wall", bars: 4, heat: 0.4, riff: choked(goes(seed.line)).loud(0.6), bed: way().loud(0.4), sweep: { riff: [0.1, 0.3] } }),
    count: () => ({ name: "one, two, three, four", bars: 1, heat: 0.7, over: way(), drums: hits({ hat: "X---", snare: "x---" }).loop(4) }),
    thumb: () => { const { bass, sub } = body(goes(seed.line), { second: "silent", low: c.low }); return { name: "the lowest string", heat: 0.85, over: way(), bass, sub }; },
    drummer: () => ({ name: "a drummer", heat: 0.7, over: way(), drums: band(seed).drums }),

    seed: () => ({ ...band(seed, undefined, { run: c.runs?.[0] }), ...haunted(), name: "the riff", heat: 0.95, air: boom }),
    // Four generations, a bar each, and the last is cut off.
    rush: () => nears("faster than one can follow", join(rush.map((x) => x.line.line.take(4)))),
    // Two of them, and the last broken off sooner and sooner.
    closes: () => { const last = rush.at(-1).line.line; return nears("sooner and sooner", join(rush.slice(1, 3).map((x) => x.line.line.take(4)), last.take(2).loop(4), last.take(1).loop(4))); },
    fall: () => {
      broke = true;
      const line = c.slow ? join(played("0".padEnd(16, "-")), fallen.line.skip(4)) : fallen.line, shout = shouts(fallen.line);
      return { ...band(fallen, line, heavy), name: "it breaks", bars: still, bed: pads && way(), air: slam, mouth: shout && saysFirst(shout, "down") };
    },
    // The bass and the feet have what comes next already; the guitars have not.
    floor: () => beneath(steps[Math.min(said, steps.length - 1)].line, { name: "through the floor", bars: 4 }),
    remembers: () => quiet({ name: "how it was", far: plainly.octave(-1) }),
    hush: () => quiet({ name: "nobody", far: far(), keys: tunes[0].line.fast(1 / 2).take(16), sub: c.low !== "dry" && way().roots().map((e) => ({ ...e, vel: 0.5 })), sweep: { sub: [0.3, 0.4] } }),
    alone: () => quiet({ name: "a voice", lead: tune(), far: rand.chance(0.5) && far() }),
    turns: () => both("as it was, and as it is", join(old.take(8), now.take(8), now.skip(16)), join(rest(16), high.take(16))),
    duel: () => both("bar against bar", join([0, 4].flatMap((at) => [old, now].map((x) => x.slice(at, at + 4))), now.skip(16)), join(rest(16), high.take(16))),
    under: () => both("it was there all the time", now, high),
    // The first riff in a slower time, and over it the tune, note for note.
    slower: () => {
      broke = false;
      const scene = { ...band(seed, old, { ...heavy, plate: hits({ ride: "x-" }) }), ...learnt, name: "where the tune goes", pace: 2 / 3, air: boom };
      broke = true;
      return scene;
    },
    lower: () => {
      const [a, b] = left.slice(-2).map((x) => x.line.line), long = c.slow ? 8 : 16, line = join(a.take(long), b.skip(32 - long)), growl = c.growls && goes(line).map(({ semis, bend, tone, ...e }) => e).means("rages");
      return { ...band(left.at(-1).line, line, { ...heavy, ghosts: 0 }), name: "what is left", bars: long / 2, pace: c.sinks, air: boom, mouth: growl };
    },
    off: () => quiet({ name: "far off", bars: 4, heat: 0.3, drums: null, far: echoes[+(after > 0)].at(-1).line, sweep: { bed: [0.7, 0.3], far: [1, 0.5] } }),
    blow: () => { const line = played("0".padEnd(32, "-")); return { bars: 2, over: way(), ...body(line, { second: heavy.second === "drones" ? "doubles" : heavy.second, low: c.low }), drums: stack(feet(line), hits({ crash: "X", china: "X" }, 8)), name: "one blow", heat: 0.95, bed: pads && way(), air: slam }; },
  };
  const luck = rand.fork("lengths"), plain = form.map((word) => Object.fromEntries(Object.entries({ bars: 4, ...(STEPS.includes(word) ? says(word) : SCENES[word]()) }).filter(([, x]) => x)));
  // How long each goes on is not what one has counted to: a riff begins once more, or is broken off before it has landed; what is coming, and what stops, stays as it is.
  // (Where a bar takes four seconds there is little to give away: with all that is added a song stays under four minutes.)
  const bar = 240 / bpm, lasts = plain.reduce((sum, s) => sum + (s.bars * bar * ((s.meter ?? 4) / 4)) / (s.pace ?? 1), c.slow ? bar : 0), most = Math.max(0, Math.floor((225 - lasts) / bar));
  const by = uneven(luck, plain.map((s, i) => {
    const word = form[i];
    if (s.gap || s.bars < 4 || ["rush", "closes", "fall", "turns", "duel", "blow"].includes(word)) return [0];
    if (!i) return s.bars > 4 ? [-3, -2, 0] : [0, 1, 2];
    return word === "seed" ? [0, 2, 3] : s.bars === 4 ? [0, 1, 2] : s.riff ? [-1, 2, 3] : [-3, -2, 1, 2];
  }), most);
  const told = plain.map((s, i) => {
    const bars = s.bars + by[i], late = 4 * luck.int(1, 3);
    // (And who sings comes in when he has heard enough of it.)
    return { ...s, bars, ...(form[i] === "sings" && { lead: join(rest(late), s.lead.loop(4 * bars).skip(late)) }) };
  });
  const title = `${rand.pick(WHAT)} ${rand.pick(OF)}`, key = `${rand.pick(c.tonics)} ${mode}`;
  const scenes = told.map((s, i) => (c.slow && form[i + 1] === "fall" ? { ...s, bars: s.bars + 1, gap: 4, air: s.air?.lasting(4 * s.bars + 4) } : s));

  for (const s of scenes) for (const who of ["bass", "sub"]) if (s[who]) s[who] = settled(s[who], key);

  // ---- Under all of that ----
  // (`starts` counts bars, and `beat` is where each of them lies: not all have four.)
  const starts = [0], beat = [0];
  for (const { bars, meter = 4 } of scenes) { starts.push(starts.at(-1) + bars); for (let b = 0; b < bars; b++) beat.push(beat.at(-1) + meter); }
  const total = starts.at(-1), fall = Math.max(1, form.indexOf("fall")), seeds = form.indexOf("seed"), again = Math.max(fall + 2, form.findLastIndex((word) => ["turns", "duel", "under"].includes(word)));
  // (It is there a little after the riff, and still there when that has broken; it comes back when nobody thinks of it, and is gone before the end is. A howl is shorter.)
  const stints = (pads ? [[starts[seeds] + 3, starts[fall] + 3], [starts[fall + 1] + 2, total - 3]] : [[starts[seeds] + 6, starts[seeds] + 21], [starts[again] - 5, starts[again] + 11]]).map(([a, b]) => [a, Math.min(b, total - 1)]).filter(([a, b]) => b - a >= 5);
  // (Over a riff that stays at home it stays there too.)
  const grounds = join(scenes.map((s) => (c.go || s.bed ? s.over : chords`i`).loop((s.meter ?? 4) * s.bars)));
  let deep = rest(0);
  for (const [a, b] of stints) if (beat[a] >= deep.len) {
    const under = grounds.slice(beat[a], beat[b]), lines = beat.slice(a, b + 1).map((x) => x - beat[a]), all = REACHES.map((reach) => pedal(under, key, { ...reach, lines }));
    deep = join(deep, rest(beat[a] - Number(deep.len)), all.find((line) => !rubs(line, under, key, lines)) ?? all[0]);
  }
  const there = scenes.map((_, i) => deep.events.some((e) => e.at < beat[starts[i + 1]] && e.at.plus(e.dur) > beat[starts[i]])), from = there.indexOf(true);
  // It opens over the whole of the song and not by scenes: from a rumour to something that stands in the room.
  const under = from < 0 ? null : through(deep.slice(beat[starts[from]]).lasting(beat[total] - beat[starts[from]]).curve({ bright: [-0.9, -0.5, -0.7, 0.1, 0.6, -0.3] }));
  scenes.forEach((s, i) => { if (there[i]) { const own = UNDER[kind].level; scenes[i] = { ...s, under, move: { ...s.move, under: { level: [starts[i], starts[i + 1]].map((b) => Math.round(10 * (own - 3 + (6 * b) / total)) / 10) } } }; } });

  const cast = { ...USUAL, under: UNDER[kind], ...c.players }, place = PLACES[kind], { level, room: wood } = cast.lead;
  const moves = (i, who, how) => { scenes[i] = { ...scenes[i], move: { ...scenes[i].move, [who]: { ...scenes[i].move?.[who], ...how } } }; };
  scenes.forEach((s, i) => {
    // Whoever sings comes nearer in his scene: louder, and with less of the room about him.
    if (s.lead && ["sings", "slower"].includes(form[i])) moves(i, "lead", { level: [level - 3, level, level + 1, level + 1], room: [Math.min(0, wood + 6), wood, wood - 4, wood - 4] });
    // Where all stop at once the last of the riff has gone into the endless, and that is all that is left; on the stroke after it that is cut dead, and opens again only for one who is there.
    if (!s.gap || !s.riff || !scenes[i + 1]) return;
    const long = (s.meter ?? 4) * s.bars;
    moves(i, "riff", { endless: Array.from({ length: long + 1 }, (_, beat) => (beat >= long - s.gap - 1 ? -6 : -60)) });
    moves(i + 1, "endless", { level: scenes[i + 1].far ? [-60, -12, 0, 0] : -60 });
  });
  /** The riff and what is under it stand dead dry; who is far off is nowhere but far off; and everybody else is in the room as he asks to be. */
  const seated = (who) => {
    const dry = ["riff", "bass", "sub"].includes(who);
    return { ...cast[who], ...(YIELDS[who] && { duck: { by: "kick", under: 120, much: YIELDS[who] } }), ...(dry && { room: -60, echo: -60 }), ...(who === "far" && { level: cast.far.level - (pads ? 2 : 0), room: -60, endless: place.far }) };
  };
  // (Who has nothing to play is not there.)
  const players = Object.fromEntries(STAGE.filter((who) => scenes.some((s) => s[who])).map((who) => [who, seated(who)]));
  return song({
    title,
    kind, bpm, key, swing: c.swing ?? 0.5, players,
    master: { loud: 0.5, top: 0 },
    desk: { room: room({ dark: 0.3, over: 150, ...place.room }), endless: room({ dark: 0.3, ...place.endless, over: 500, under: 3000 }), echo: echo({ beats: 3 / 2, again: 0.45, into: { room: -12, endless: -12 } }) },
  }, function* () { yield* scenes; });
}
