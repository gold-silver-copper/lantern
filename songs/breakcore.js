// One tune and two tapes. At the bar marked | the knife starts cutting its own cuts.
import { beneath, chords, hits, inBars, join, notes, q, readKey, rest, room, echo, song, stack, through, under } from "../music/index.js";
import { chordAt } from "../music/phrase.js";
import { pitch } from "../music/song.js";
import { turns } from "../music/random.js";
import { DRUMMER, KITS, MADMAN, POSSESSED, RUNNER, SINGER, WALKER, breakbeat, byTurns, cutWell, danced, deck, differ, footed, footing, handsOf, handsOn, hummed, knifeMoves, lived, lowMoves, onTwo, reached, recorded, rush, strokes, struck, timed, tuneMoves, whole } from "../music/breakcore.js";
import { SAYS, cut, hook, lines, sings, swung, told, walk, waltzed } from "../music/cut.js";
import { rulebook, unlike } from "../music/grow.js";
import { growing, ownRules, ownSeed } from "../music/rules.js";
import { accordion, acid, bell, cello, choir, churchbell, clarinet, clean, contrabass, drums, epiano, guitar, harpsichord, haze, lead, musicbox, ney, oud, piano, pluck, reese, scream, singer, siren, stab, strings, sub808, supersaw, tambura, trombone, trumpet, tuba, vibraphone, violin, voice } from "../players/index.js";

// ---- Those who walk in: the same tune, as they would have it ----
const pizz = (line) => line.with({ tone: "pizz" });
/**
 * `play(tune, way)` is what they do with it, `stays` who of them is there at the end. Where
 * there is a choice of players it is a list. `bars` are said if they need others than the band.
 */
export const GUESTS = {
  "a waltz, suddenly": { bars: 6, stays: "box", players: { box: accordion({ level: -2, octave: 4 }), oom: contrabass({ level: -3 }), pah: piano({ level: -7, octave: 3 }) }, play: (t, way) => { const over = way.fast(4 / 3); return { over, box: waltzed(t), oom: pizz(over.struck("x-----------").roots()), pah: over.struck("----x---x---").short(0.5) }; } },
  "after hours": { stays: "horn", players: { horn: [trumpet({ level: -3 }), clarinet({ level: -3 })], oom: contrabass({ level: -2 }), pah: [vibraphone({ level: -7, octave: 3 }), epiano({ level: -7, octave: 3 })], club: drums("studio", { level: -8 }) }, play: (t, way, r) => ({ horn: swung(t), oom: pizz(walk(r, way, 32)), pah: swung(way.struck("--x-------x-----")).short(0.8), club: hits({ ride: "x--x-xx--x-x", foot: "---x-----x--", ghost: "-----o-----------------o" }, 1 / 3) }) },
  "a polka": { stays: "horn", players: { horn: clarinet({ level: -2 }), oompah: tuba({ level: -4 }), pah: accordion({ level: -7, octave: 3 }), club: drums("studio", { level: -9 }) }, play: (t, way) => ({ horn: t, oompah: notes`^1:1/2 -:1/2 ^5,:1/2 -:1/2 ^1:1/2 -:1/2 ^5,:1/2 -:1/2`, pah: way.struck("--x---x---x---x-").short(0.6), club: hits({ kick: "x---x---x---x---", snare: "--x---x---x---xo", bell: "x---x---x---x---" }) }) },
  "the band goes by": { stays: "horn", players: { horn: trumpet({ level: -3 }), oompah: tuba({ level: -5 }), pah: trombone({ level: -8, octave: 3 }), club: drums("march", { level: -8 }) }, play: (t, way) => ({ horn: t, oompah: notes`^1:1 ^5,:1 ^1:1 ^5,:1`, pah: way.roots().up(4), club: hits({ snare: "x-oox-oox-ooxoxo x-oox-oo3-3-x---", bass: "X-------X-------", cymbal: "x---------------" }) }) },
  "a rave next door": { heat: 0.9, stays: "stabs", players: { stabs: ["rave", "hoover", "brass"].map((kind) => stab(kind, { level: -5, octave: 3 })), keys: piano({ level: -4, octave: 4 }), club: drums("gabber", { level: -7, press: 0 }) }, play: (t, way) => ({ keys: stack(t, t.octave(1).loud(0.6)), stabs: way.struck("x--x--x---x--x--").roots().short(0.6), club: hits({ kick: "X---X---X---X---", open: "--x---x---x---x-", clap: "----x-------x---" }) }) },
  "a harpsichord": { stays: "keys", players: { keys: harpsichord({ level: -4, octave: 4 }), fiddle: violin({ level: -4 }), oom: cello({ level: -5, octave: 2 }) }, play: (t, way) => ({ keys: way.arp(1 / 4, [0, 2, 1, 2, 3, 2, 1, 2]), fiddle: t, oom: way.struck("x-x-x-x-").roots().with({ tone: "spic" }) }) },
  "metal": { heat: 0.92, stays: "axe", players: { axe: guitar("black", { level: 1, octave: 3 }), wall: guitar("wall", { level: 0 }), throat: scream("growl", { level: -4 }), club: drums("blast", { level: -2 }) }, play: (t, way) => ({ axe: t.with({ tone: "tremolo" }), wall: way.roots().with({ tone: "tremolo" }), throat: way.struck("X-------").roots().filter((e, i) => i % 4 === 0), club: hits({ kick: "x-x-x-x-", snare: "-x-x-x-x", ride: "x---x---" }) }) },
  "evensong": { stays: "quire", players: { quire: choir({ level: -5, words: ["a", "o", "e", "a"] }), boy: singer("treble", { level: -3, octave: 4 }), knell: churchbell({ level: -8 }) }, play: (t, way) => ({ quire: way, boy: t, knell: way.roots().filter((e, i) => i % 2 === 0) }) },
  "a square": { stays: "blips", players: { blips: lead({ level: -9, shape: "square", voices: 1, octave: 4 }), beep: lead({ level: -4, shape: "square", voices: 1, octave: 4, echo: -40 }), club: drums("machine", { level: -9 }) }, play: (t, way) => ({ blips: way.arp(1 / 4, [0, 1, 2]), beep: t.short(0.8), club: hits({ kick: "x---x---", hat: "--x---x-", snap: "----x---" }) }) },
  "a caravan": { stays: "reed", players: { reed: ney({ level: -2 }), gut: oud({ level: -4, octave: 3 }), skins: drums("hand", { level: -6 }), wires: tambura({ level: -9, octave: 2 }) }, play: (t, way) => ({ reed: t.map((e) => ({ ...e, slide: e.dur <= 1 })), gut: way.arp(1 / 2, [0, 2, 1, 2]).means("sings"), skins: hits({ darbuka: "X-x---x-X---x-oo", frame: "X-------x-------" }), wires: way.struck("x---").roots() }) },
  "dub": { stays: "horn", players: { horn: trombone({ level: -3, octave: 3, echo: -8 }), chop: stab("organ", { level: -6, octave: 3, echo: -7 }), wail: siren("dub", { level: -15 }), club: drums("studio", { level: -6, room: -12 }) }, play: (t, way) => ({ horn: t.fast(1 / 2), low: notes`^1:2 -:1 ^1:1 | ^5,:1 ^7,:1 ^1:2`, chop: way.struck("----x-------x-x-").short(0.5), wail: join(rest(24), notes`5:4 -:4`), club: hits({ kick: "--------X-------", rim: "--------x-----x- ---x----x-------", hat: "x-xoo-x-x-x-o-x-" }) }) },
};

const { chords: seven, notes: long } = inBars(7);
const square = (level) => lead({ shape: "square", voices: 1, echo: -30, level });
const torn = () => lead({ shape: "square", drive: 3, voices: 1, octave: 1, open: 920, cut: 34, echo: -40, level: -8 });
const chop = (rhythm, length = 0.8) => (way) => way.struck(rhythm).map((e) => ({ ...e, dur: q(length) }));
const held = (way) => way;

// The electric piano rings on into the next square note even after its damper falls.
function offKeys(way, tune, key) {
  return chop("x--x--x---x--x--", 0.4)(way.loop(tune.len)).map((e) => {
    const next = tune.events.findLast((t) => t.dur >= 0.75 && t.at < e.at + 0.75 && t.at.plus(t.dur) > e.at);
    if (!next) return e;
    const note = pitch(key, next.degree, 4);
    return { ...e, chord: e.chord.filter((d) => ![1, 11].includes(Math.abs(pitch(key, d, 4) - note) % 12)) };
  });
}

/** `splice` marks eighths of the first four bars, `!` a snare from this very break. `likes` are habits the knife brings with it and keeps. */
export const CHARACTERS = [
  { name: "last tram", kind: "melodic", bpm: [148, 153], kits: ["wood", "room"], worn: 0.48, room: 0.36, hall: room({ seconds: 2.75, size: 1.25, dark: 0.58 }), route: "sitIn home grow duet | grow worse guest? all home",
    keys: ["dorian", "minor"], says: "sung", guests: ["after hours"], ways: [chords`iv7 | VII | III7 VI | i`, chords`i7 | iv7 | VII III | VI`],
    tune: epiano({ level: -1 }), bed: vibraphone({ level: -7 }), play: chop("---x------x---x-", 0.5), low: contrabass({ level: -3 }), feet: pizz(notes`^1:1 ^3:1/2 ^5:1/2 ^1':1 ^5:1 | ^1:1 -:1/2 ^5:1/2 ^3:1 ^5,:1`),
    splice: { 7: "!3", 15: "h<" }, likes: ["comes late", "takes the other's rhythm"], takes: [
      { route: "solo home rush guest | grow bare worse rush all", guests: ["dub"], tune: clarinet({ level: -2 }),
        feet: pizz(notes`^1:3/2 ^5,:1/2 ^3:1 ^5:1`), play: chop("--x---x-----x---", 0.75), splice: { 3: "!3", 11: "!3", 14: "K<" } },
      { route: "home grow dial grow | duet rush guest worse grow all duet", guests: ["the band goes by"], bed: piano({ level: -6 }),
        feet: pizz(notes`^1:1/2 -:1/2 ^5,:1 ^1:3/2 ^3:1/2`), play: chop("x----x---x----x-", 0.5), splice: { 1: "a", 6: "!4", 13: "b<" } },
    ] },
  { name: "overcurrent", kind: "dark", bpm: [227, 238], kits: ["press", "gabber"], worn: 0.17, room: 0.05, hall: room({ seconds: 2.42, size: 0.78, dark: 0.21 }), route: "home rush grow worse | rush guest all grow rush worse grow?",
    keys: ["phrygian", "hijaz"], says: "quick", guests: ["metal", "a rave next door"], ways: [chords`i | II i | i | VII II`, chords`i | VI | II | i v`],
    tune: bell("dark", { level: 0 }), bed: stab("hoover", { level: -5, release: 0.008, room: -21, echo: -26 }), play: chop("x-----x-x-----x-", 0.4), low: torn(), feet: notes`-:1/2 ^1:1/2 -:1/2 ^1':1/2 -:1/2 ^1:1/2 ^5,:1/2 ^1:1/2`, kick: "X---X---X---X-xx", fillKicks: true,
    splice: { 1: "a3", 4: "!6/", 7: "G#", 12: "A", 14: "!8" }, likes: ["rolls", "rolls uphill"], takes: [
      { route: "piston home grow rush | dial rush worse guest grow all rush piston", guests: ["a square"], kick: "X---X--xX---X---",
        feet: notes`^1:1/2 -:1/2 ^1':1 ^5,:1/2 ^1:1/2 -:1/2 ^1':1/2`, play: chop("--x---x---x--x--", 0.35), splice: { 2: "!6", 6: "!8/", 8: "A", 15: "!4#" } },
      { route: "back home rush bare guest | grow worse rush all rush grow worse", guests: ["the band goes by"], kick: "X-X-X---X-X-X---",
        feet: notes`^1:3/4 ^1':1/4 ^1:1/2 ^5,:1/2`, play: chop("x--x----x--x----", 0.5), splice: { 0: "A", 3: "!8", 7: "!4<", 10: "!6/", 12: "a3" } },
    ] },
  { name: "undertow", kind: "ragga", bpm: [89, 96], kits: ["dusty", "dub"], worn: 0.86, room: 0.29, hall: room({ seconds: 3.15, size: 1.6, dark: 0.74 }), route: "crawl undertow grow | double guest crawl? double worse all",
    keys: ["minor", "dorian"], says: "holes", guests: ["dub"], ways: [chords`i | i | iv | VII`, chords`i | VII | VI | VII`],
    tune: voice("eh", { level: -3, echo: -10 }), bed: stab("organ", { level: -6, echo: -9 }), play: chop("--x-------x---x-", 0.35), low: sub808({ level: -6, drive: 1.6, ring: 3 }), feet: notes`-:2 ^1:3/2~ ^5:1/2 | -:3/2 ^1:1/2 ^1:2`,
    splice: { 2: "!", 5: "f#", 6: "!4", 13: "!6/" }, likes: ["holds its breath", "hurries"], takes: [
      { route: "undertow grow guest | double crawl grow double all worse", guests: ["a caravan"], tune: voice("oh", { level: 1, echo: -9 }),
        feet: notes`^1:1 -:1 ^5,:1/2~ ^1:3/2`, play: chop("--x----x--x-----", 0.4), splice: { 2: "!4", 4: "a", 7: "!6/", 11: "D", 14: "!3" } },
      { route: "solo undertow double grow | dial grow worse guest double all", guests: ["after hours"], bed: stab("brass", { level: -7, echo: -10 }),
        feet: notes`-:1 ^1:3/4~ ^1':1/4 ^1:1 -:1`, play: chop("------x---x--x--", 0.35), splice: { 1: "!3", 3: "a#", 6: "!6", 10: "!4^", 15: "!8" } },
    ] },
  { name: "bow saw", kind: "chamber", bpm: [174, 182], kits: ["march", "hall"], worn: 0.32, room: 0.45, hall: room({ seconds: 2.65, size: 1.05, dark: 0.38 }), route: "strings home reprise trade grow | guest hush? trade worse all strings",
    keys: ["harmonic", "minor"], says: "seven", guests: ["a harpsichord", "evensong"], ways: [seven`i | v | VI iv | v`, seven`VI | iv | i | v`],
    tune: violin({ level: -1 }), bed: strings("cello", { level: -8, players: 3, octave: 4 }), play: held, other: strings("viola", { level: -5, players: 3 }), beside: (w, t) => pizz(beneath(t, w).short(0.45)),
    low: contrabass({ level: -3 }), feet: long`^1:3 ^5,:2 ^1:2`, splice: { 5: "!3", 10: "!4", 12: "N", 13: "!6" }, likes: ["says it again", "learns its own mistake"], takes: [
      { route: "solo home reprise rush trade | worse guest grow all trade rush strings", guests: ["a caravan"], beside: (w) => pizz(w.arp(1, [0, 2, 1]).short(0.45)),
        feet: long`^1:2 -:1 ^5,:1 ^3:2 ^1:1`, play: chop("x-----------x-------x-------", 1.5), splice: { 1: "a", 6: "!3", 9: "J", 13: "!4/" } },
      { route: "home reprise grow trade strings | guest rush grow all worse trade hush", guests: ["metal"], tune: strings("violin", { level: -3, players: 3 }),
        feet: pizz(long`^1:1 ^5,:1 ^1:2 ^3:1 ^5:1 ^1:1`), play: chop("x-------x-------x-----x-----", 1), splice: { 4: "!3", 7: "a", 11: "!4", 25: "N<" } },
    ] },
  { name: "extra life", kind: "sugar", bpm: [199, 207], kits: ["machine", "break"], worn: 0.1, room: 0.07, hall: room({ seconds: 2.46, size: 0.8, dark: 0.12 }), route: "blip home trade dial rush | all trade rush worse guest blip",
    keys: ["lydian", "major"], says: "quick", guests: ["a square", "a polka"], ways: [chords`I V | vi IV | iii | V`, chords`IV V | iii vi | ii | V`],
    tune: square(-3), bed: epiano({ level: -6 }), play: offKeys, other: square(-10), beside: (w) => w.arp(1 / 4, [0, 2, 1, 3]).short(0.6), low: torn(), feet: notes`^1:1/2 ^1':1/2 ^5:1/2 ^1':1/2`,
    splice: { 0: "A^", 3: "!4^", 5: "a", 7: "!4v", 11: "D" }, likes: ["stutters", "jumps"], takes: [
      { route: "call home grow trade | guest rush worse dial trade all rush blip", guests: ["a rave next door"], beside: (w) => w.arp(1 / 2, [2, 0, 1, 0]).short(0.5),
        feet: notes`^1:3/4 ^5:1/4 ^1':1/2 -:1/2`, splice: { 1: "a^", 4: "A", 7: "!6/", 10: "!3#", 14: "!4" } },
      { route: "home rush dial guest | trade grow blip rush worse all trade", guests: ["a harpsichord"], bed: pluck({ level: -6 }),
        feet: notes`^1:1/2 ^5,:1/2 ^3:1 ^1':1/2 ^1:1/2 ^5,:1`, play: chop("--x--x----x---x-", 0.35), splice: { 2: "!4v", 5: "a4", 9: "A^", 15: "!6" } },
    ] },
  { name: "postcard", kind: "melodic", bpm: [166, 172], kits: ["break", "studio"], worn: 0.54, room: 0.24, hall: room({ seconds: 2.62, size: 0.94, dark: 0.44 }), route: "home verse chorus verse chorus | guest verse chorus? worse all chorus",
    keys: ["major", "minor"], says: "sung", guests: ["a waltz, suddenly", "evensong"], ways: [chords`VI | VII | v | i`, chords`IV | V | iii | vi`],
    tune: supersaw({ level: 4, open: 7600, duck: 0.15 }), bed: piano({ level: -11 }), play: chop("x-----x---x-----", 1.25), other: bell("glass", { level: -12 }), beside: (w, t) => t.filter((e) => e.dur >= 1).octave(1),
    low: reese({ level: -6, open: 470 }), feet: notes`^1:3 ^5,:1 | ^1:3/2 ^1':1/2 ^1:2`, splice: { 14: "!3", 15: "!6/" }, likes: ["changes its end", "rolls uphill"], takes: [
      { route: "mist home verse chorus rush | verse guest chorus worse grow chorus all", guests: ["after hours"], other: voice("ah", { level: -12 }),
        feet: notes`^1:3/2 ^5,:1/2 ^1:2`, play: chop("x-------x---x---", 1), splice: { 5: "!3", 7: "h<", 14: "!6/" } },
      { route: "call home verse guest verse | chorus rush verse chorus all worse chorus", guests: ["a square"], bed: epiano({ level: -11 }),
        feet: notes`^1:2 -:1/2 ^1':1/2 ^5:1`, play: chop("--x---x---x-----", 0.75), splice: { 3: "!3", 8: "A", 11: "!4", 15: "!4^" } },
    ] },
  { name: "oxide", kind: "dark", bpm: [157, 164], kits: ["cellar", "steel"], worn: 0.97, room: 0.12, hall: room({ seconds: 2.9, size: 0.97, dark: 0.75 }), route: "back home grow guest | all bare grow worse bare? rust",
    keys: ["harmonic", "phrygian"], says: "broad", guests: ["a caravan", "metal"], ways: [chords`i | II | i | VII`, chords`i | VI | iv | II`],
    tune: clean({ level: -2 }), bed: haze("dark", { level: -8, octave: 4 }), play: held, low: acid({ level: -4, res: 0.91, drive: 3.5 }), feet: notes`^1:3/4~ ^1':1/4 -:1/2 ^1:1/2 ^5,:1~ ^1:1`,
    splice: { 1: "d<", 4: "A#", 5: "!<", 7: "!3#", 12: "o<", 15: "a#" }, likes: ["goes backwards", "wears out"], takes: [
      { route: "idle home rush grow | rust guest grow worse rush all bare", guests: ["evensong"], tune: guitar("black", { level: -1, octave: 3 }),
        feet: notes`^1:1~ ^5:1/2 ^1':1/2 -:1 ^1:1`, play: chop("x---------x-----", 1.5), splice: { 3: "!<", 5: "a#", 10: "!6", 15: "D<" } },
      { route: "home bare grow back | guest rush worse grow all rush rust", guests: ["a harpsichord"], bed: haze("glass", { level: -8 }),
        feet: notes`-:1/2 ^1:1~ ^1':1/2 ^5,:3/2 ^1:1/2`, play: chop("----x-------x---", 1.75), splice: { 1: "a<", 4: "!4#", 7: "H", 12: "a~", 14: "!3<" } },
    ] },
  { name: "pirate radio", kind: "ragga", bpm: [182, 189], kits: ["dub", "march"], worn: 0.69, room: 0.51, hall: room({ seconds: 2.7, size: 1.15, dark: 0.45 }), route: "call home dial grow dial? | worse double guest all dial grow",
    keys: ["minor", "phrygian"], says: "holes", guests: ["the band goes by", "dub"], ways: [chords`i | VII | i | VII`, chords`i | iv | i | v`],
    tune: trombone({ level: -3, octave: 3, echo: -11 }), bed: stab("rave", { level: -7 }), play: chop("--x---x---x---x-", 0.3), other: voice("ah", { level: -6, echo: -10 }), beside: (w, t) => t.take(2).late(2).loop(8),
    low: sub808({ level: -6, grit: 0.9 }), feet: notes`^1:3/4 -:3/4 ^1:1/2~ ^5,:1 ^1:1`, kick: "--------X-------", splice: { 3: "!3", 6: "K", 7: "L", 14: "!", 15: "!4" }, likes: ["answers itself", "looks next door"], takes: [
      { route: "crawl home trade dial grow | guest rush all call worse trade grow", guests: ["after hours"], kick: "------x-X-------", beside: (w, t) => t.take(1.5).late(2.5),
        feet: notes`-:1 ^1:1/2~ ^5,:1/2 ^1:3/2 -:1/2`, play: chop("--x---x-------x-", 0.4), splice: { 2: "!3", 5: "B", 7: "!4", 13: "N" } },
      { route: "sitIn home rush grow | dial worse trade dial rush all call", guests: ["a caravan"], kick: "X---------x-----", tune: voice("eh", { level: 1, echo: -10 }), bed: stab("rave", { level: -10 }), other: trombone({ level: -8 }),
        feet: notes`^1:1/2 -:1 ^1:3/2~ ^5,:1`, play: chop("---x--x---x--x--", 0.35), splice: { 3: "D", 4: "A", 6: "!6/", 10: "!3", 15: "P" } },
    ] },
  { name: "cold storage", kind: "melodic", bpm: [133, 140], kits: ["hall", "dusty"], worn: 0.19, room: 0.65, hall: room({ seconds: 2.85, size: 1.65, dark: 0.27 }), route: "mist home hush grow | guest double all worse mist? hush",
    keys: ["minor", "dorian"], says: "broad", guests: ["evensong"], ways: [chords`i9 | VI7 | III | VII`, chords`VI7 | VII | v7 | i9`],
    tune: musicbox({ level: -2, octave: 5 }), bed: haze("air", { level: -7, octave: 4 }), play: held, low: reese({ open: 380, level: -7 }), feet: notes`^1:4 | -:1 ^1:3`,
    splice: { 3: "!<", 5: "e~", 10: "!6", 14: "!~" }, likes: ["goes backwards", "drags"], takes: [
      { route: "back home grow double | hush grow guest worse all rush mist", guests: ["a waltz, suddenly"], tune: bell("glass", { level: -1 }),
        feet: notes`-:1/2 ^1:7/2 | ^1:2 ^5,:2`, play: chop("x---------x-----", 1.5), splice: { 1: "b~", 6: "!4", 11: "!<", 15: "P~" } },
      { route: "home grow hush guest grow | double mist worse rush all hush", guests: ["a caravan"], bed: haze("strings", { level: -8 }),
        feet: notes`^1:5/2 -:1/2 ^1':1`, play: chop("--x-------x-----", 1.75), splice: { 2: "!~", 5: "B<", 7: "!3", 14: "!6/" } },
    ] },
  { name: "cartwheel", kind: "sugar", bpm: [210, 218], kits: ["room", "machine"], worn: 0.44, room: 0.17, hall: room({ seconds: 2.54, size: 0.71, dark: 0.18 }), route: "home rush guest trade | dial breath worse all rush trade guest? all",
    keys: ["major", "mixolydian"], says: "quick", guests: ["a polka", "the band goes by"], ways: [chords`I | iii | IV V | I`, chords`vi | IV | V | I`],
    tune: accordion({ level: -3 }), bed: stab("brass", { level: -6 }), play: chop("--x---x---x---x-", 0.45), other: pluck({ level: -4, octave: 4 }), beside: (w) => w.arp(1 / 2, [2, 1, 0, 1]),
    low: acid({ wave: "square", level: -4 }), feet: notes`^1:1/2 -:1/2 ^5,:1/2 -:1/2`, splice: { 0: "!3", 1: "a", 3: "a", 5: "a", 7: "!6/" }, likes: ["says it again", "tells a joke"], takes: [
      { route: "blip home trade rush | breath guest grow worse trade rush all dial", guests: ["a square"], beside: (w) => w.arp(1 / 4, [0, 2, 1]).short(0.5),
        feet: notes`^1:1 ^5,:1/2 ^1':1/2 -:1/2 ^1:1/2 ^5,:1`, play: chop("--x----x--x----x", 0.35), splice: { 1: "!3", 4: "a3", 7: "a", 10: "!4", 14: "O" } },
      { route: "sitIn home grow trade | rush all breath worse guest rush trade all", guests: ["after hours"], other: vibraphone({ level: -6 }),
        feet: notes`-:1/2 ^1:1/2 ^5,:1 ^1:3/4~ ^1':1/4 ^5:1`, play: chop("x---x-----x---x-", 0.4), splice: { 3: "a", 5: "a", 6: "!3", 11: "D", 15: "!8/" } },
    ] },
  { name: "wire frame", kind: "chamber", bpm: [188, 195], kits: ["tight-heavy", "wood"], worn: 0.3, room: 0.15, hall: room({ seconds: 2.58, size: 0.81, dark: 0.3 }), route: "solo home reprise rush | worse guest trade hush? all grow rush",
    keys: ["dorian", "minor"], says: "seven", guests: ["a square", "metal"], ways: [seven`i | III | iv | II`, seven`VI | iv v | i | v`],
    tune: piano({ level: -1 }), bed: harpsichord({ level: -6, octave: 4 }), play: chop("x-------x-------x-------x---", 0.7), other: violin({ level: -5 }), beside: (w) => w.roots().up(4),
    low: reese({ level: -7, open: 1000 }), feet: long`^1:2 ^1':1 ^5,:1 ^1:1 -:1 ^1':1`, splice: { 1: "!4", 7: "A", 9: "!3", 11: "!4", 13: "!8/" }, likes: ["reads on", "takes the other's rhythm"], takes: [
      { route: "strings home reprise trade grow | guest rush all trade worse rush solo", guests: ["a harpsichord"], beside: (w, t) => beneath(t, w).short(0.8),
        feet: long`^1:3/2 ^5:1/2 ^1:2 ^1':1 ^5,:2`, play: chop("x-----x-----x-------x-------", 0.5), splice: { 3: "!4", 6: "!6/", 9: "J", 12: "a", 26: "!3" } },
      { route: "sitIn home reprise rush grow | hush trade worse rush guest all trade", guests: ["evensong"], bed: piano({ level: -7 }), tune: harpsichord({ level: -2 }),
        feet: long`^1:1 ^3:1 ^5,:1 ^1:2 -:1 ^1:1`, play: chop("----x-------x-----x-----x---", 0.75), splice: { 1: "a4", 5: "F", 8: "!3", 13: "!4^", 27: "!6" } },
    ] },
  { name: "pile driver", kind: "dark", bpm: [193, 202], kits: ["steel", "heavy"], worn: 0.75, room: 0.19, hall: room({ seconds: 2.8, size: 0.9, dark: 0.64 }), route: "piston home grow bare? grow | guest rush idle all worse grow piston",
    keys: ["hijaz", "minor"], says: "broad", guests: ["a rave next door", "a caravan"], ways: [chords`i | VI | II | i`, chords`i | i | iv | v`],
    tune: voice("oo", { choir: true, level: 6 }), bed: stab("rave", { level: -11 }), play: chop("x-----x-----x---", 0.75), low: reese({ drive: 4, open: 570, level: -5 }), kick: "X-----X-----X---",
    splice: { 3: "!4", 4: "av", 11: "!6", 12: "A", 15: "!3v" }, likes: ["rolls", "jumps"], takes: [
      { route: "home grow piston rush | idle guest grow all rush worse bare piston", guests: ["metal"], kick: "X---X-----X---x-", tune: voice("ah", { choir: true, level: 4 }),
        feet: notes`^1:3/2 ^5,:1/2 ^1:1 ^1':1`, play: chop("x---x-----x-----", 0.5), splice: { 1: "a3", 6: "!6", 10: "!4v", 12: "A#" } },
      { route: "solo home grow bare | guest worse grow piston idle rush all rush", guests: ["evensong"], kick: "X-------X--X----", bed: stab("brass", { level: -11 }),
        feet: notes`^1:2 ^5,:3/4 ^1:1/4 ^1':1`, play: chop("x-------x--x----", 0.65), splice: { 2: "!3", 4: "A", 8: "av", 11: "!6/", 15: "a3" } },
    ] },
];
const steps = (scenes) => scenes.reduce((n, x) => n + (x === "rush" ? 2 : Number(["grow", "verse", "bare", "trade", "worse", "double"].includes(x))), 0);
const chosen = (rand, from) => Array.isArray(from) ? rand.pick(from) : from;

export function decided(rand) {
  const n = Number(/(?:^|\/)(\d+)$/.exec(rand.seed)?.[1]) || rand.fork("character").int(1, CHARACTERS.length);
  const c = CHARACTERS[(n - 1) % CHARACTERS.length], takes = [c, ...c.takes], { beat, way, voice } = turns(n);
  const { kind } = c, { splice, kick, feet } = takes[beat], { route } = takes[way];
  const k = { ...c, ...takes[voice], route, splice, kick, feet, meter: kind === "chamber" ? 7 : 4, means: ({ sugar: "shines", ragga: "speaks", chamber: "sings" })[kind] ?? "aches" };
  const tonic = rand.pick("c", "c#", "d", "e", "f", "g", "a"), key = `${tonic} ${rand.pick(k.keys)}`, name = rand.pick(k.guests);
  return { kind, k, bpm: rand.int(...k.bpm), tonic, key, guest: { name, ...GUESTS[name] }, scenes: [...told(k.route, rand.fork("route"))] };
}

// The way belongs to the body. The cuts, the kick and the feet travel with the break.
function begun(rand, { ways, meter, kits, worn, room, splice, kick, fillKicks, feet }) {
  const way = rand.pick(ways);
  const beats = ownSeed(rand, ["knife", "mad knife", "low", "mad low"], () => kits.map((kit, i) => {
    const bpm = rand.int(...KITS[kit].bpm), beat = breakbeat(rand.fork(`break ${i}`), kit);
    return { kit, bpm, beat, ...(!i && { worn, room, splice, kick, fillKicks, feet: feet ?? footing(rand.fork("feet"), beat, meter) }) };
  }));
  return { way, beats };
}

/**
 * The lives of a song: `knives`, `tunes` and `lows`, a generation after another, and `overs`, the chords under each
 * tune. The tune takes one step while the knife takes two, the bass one while it takes three.
 */
export function lives(rand, { k, key, scenes }, { way, beats } = begun(rand, k)) {
  // (In seven a scene has half as many bars. In a high key a tune lies lower: a trumpet and a boy have to reach its top.)
  const M = k.meter, U = M === 7 ? 4 : 8, high = readKey(key).tonic > 4, top = high ? 9 : 11;
  const [{ beat, feet, splice }] = beats, theme = hook(rand.fork("tune"), way, { says: SAYS[k.says], meter: M, bars: U, middle: high ? 2 : 4, high: top }).means(k.means);
  const habits = new Map(), snares = handsOf(beat), all = steps(scenes), early = steps(scenes.slice(0, scenes.indexOf("|")));
  const tapes = recorded(rand, beats), first = deck(tapes, M), plain = whole(M).map((e, i) => splice[i] ? { ...e, hit: splice[i].replace("!", snares[0]) } : e), begins = first.hear(plain);
  // (No two songs are born with the same rules.)
  const book = (who, rules, keep = who.includes("knife") ? k.likes : []) => ownRules(rand, who, () => rulebook(rand.fork(`${who}'s rules`), rules.map((x) => keep.includes(x.name) ? { ...x, weight: 2.4 } : x), { keep, lost: 2, bent: 2, born: 1 }));
  const knife = ({ hear }, letters) => { const well = cutWell({ meter: M, snares: letters }); return { good: (x, _, wild) => well(x, wild ? 0.6 : 0.3) + danced(hear(x), M), apart: (a, b) => differ(hear(a), hear(b)), home: (x) => differ(hear(x), begins) }; };
  const voices = {
    knife: { start: "knife", env: { knife: plain }, moves: knifeMoves(M), rules: book("knife", DRUMMER), wilder: book("mad knife", MADMAN), learnt: [], ...knife(first, snares) },
    tune: { start: "tune", env: { tune: theme }, way, moves: tuneMoves(M), rules: book("tune", SINGER), wilder: book("mad tune", POSSESSED), good: hummed(theme, M), learnt: [], apart: unlike, home: (x) => unlike(x, theme) },
    low: { start: "low", env: { low: feet.loop(4 * M).means("speaks") }, way, moves: lowMoves(M), rules: ownRules(rand, "low", () => WALKER), wilder: ownRules(rand, "mad low", () => RUNNER), good: footed(M), learnt: [], apart: unlike, home: () => 0 },
  };
  const grows = growing(rand), live = (who, many, more = {}, now = {}) => lived(grows.fork(`${who} ${more.before ? "after" : "before"}`), { ...voices[who], ...now, start: now.start ?? more.before?.at(-1).term ?? voices[who].start }, many, { habits, ...more });
  const parts = (each) => { const before = Math.ceil(early / each); return [before, Math.ceil(all / each) - before]; };
  const [half, then] = parts(2), sung = live("tune", half), cuts = live("knife", early).map((x) => ({ ...x, heard: first.hear(x.line), tape: first.sound(x.line) })), low = live("low", parts(3)[0]);
  // The turning point: each listens to another from here on, and the knife cuts what it has cut.
  const tunes = live("tune", then, { before: sung, other: strokes(beat, M) }), heard = tunes.at(-1).line;
  const made = cuts.at(-1), again = deck([made.tape.slice(2 * M, 2 * M + 8), tapes[1]], M), hands = handsOn(again, M);
  // (It is to go on from there, not to say the same once more.)
  const anew = knife(again, hands.length ? hands : snares), turned = { ...anew, good: (x, ctx, wild) => anew.good(x, ctx, wild) - (differ(again.hear(x), made.heard) < 0.1 ? 3 : 0) };
  const more = live("knife", all - early, { before: cuts, other: timed(heard, plain.len) }, { start: "knife", ...turned });
  const knives = more.map((x, i) => (i <= early ? x : { ...x, heard: again.hear(x.line), tape: again.sound(x.line) }));
  const lows = live("low", parts(3)[1], { before: low, other: heard });
  // (Chords come from the tune, once it has left home.)
  const within = tunes.map((x, i) => i ? reached(x.line, -3, top) : theme), taste = { 1: rand.between(0, 0.8), 4: rand.between(-0.4, 0.4), 6: rand.between(-0.4, 0.4) };
  const overs = within.map((line, i) => (i <= half ? way : under(line, { each: M, meter: M, taste })));
  return { M, U, way, theme, tapes, beats, snares, habits, early, knives, tunes, lows, overs, learnt: Object.values(voices).flatMap((v) => v.learnt), sung: within };
}

// The tune has first say, then the bass. Leave a rubbing note out of a held chord;
// where a single note would rub, strike it and let go. Leave room for a late hand.
function spaced(scene, players, key, meter) {
  const out = { ...scene }, held = [], len = scene.bars * meter, chords = scene.over.loop(len).events;
  const first = ["tune", "horn", "box", "boy", "fiddle", "keys", "reed", "beep", "axe", "low", "oom", "oompah"];
  for (const who of new Set([...first, ...Object.keys(players)])) {
    if (!scene[who] || players[who].drums) continue;
    const bass = ["low", "oom", "oompah"].includes(who), octave = players[who].octave ?? 4;
    out[who] = scene[who].loop(len).map((e) => {
      const degree = e.over ? e.degree + chordAt(scene.over, e.at)[0] - 1 : e.degree;
      // Pass a semitone from the root, never settle there, even across a change of chord.
      if (bass && e.dur >= 0.5) {
        const note = pitch(key, degree, 4) % 12, end = e.at.plus(e.dur);
        const rub = chords.find((c) => Math.min(end, c.at.plus(c.dur)) - Math.max(e.at, c.at) >= 0.5 && [1, 11].includes(Math.abs(note - pitch(key, c.chord[0], 4) % 12)));
        if (rub) e = { ...e, dur: rub.at > e.at ? rub.at.minus(e.at) : q(1 / 4) };
      }
      const from = Number(e.at), to = from + Number(e.dur), short = e.dur < 0.7;
      const free = (d) => {
        if (short) return true;
        const note = pitch(key, d, 4) % 12;
        if (held.some((h) => Math.min(to, h.to) - Math.max(from, h.from) >= 0.5 && [1, 11].includes(Math.abs(note - h.note)))) return false;
        held.push({ from, to, note });
        return true;
      };
      if (e.chord) {
        const chord = e.chord.filter(free);
        return { ...e, oct: 4 - octave, ...(chord.length >= 2 ? { chord } : { dur: q(1 / 2) }) };
      }
      let oct = e.oct ?? 0;
      if (e.over) oct += Math.ceil((28 - pitch(key, degree, octave)) / 12);
      while (pitch(key, degree, octave + oct) < (bass ? 28 : 44)) oct++;
      while (pitch(key, degree, octave + oct) > (bass ? 50 : 96)) oct--;
      return { ...e, degree, oct, over: false, ...(!free(degree) && { dur: q(1 / 2) }) };
    });
  }
  return out;
}

// The pad crosses the change of tape. Keep only degrees with no semitone neighbours in this key:
// even a note in a visiting band can spend the length of its bar against one of these.
function sailing(form, turn, scale, meter) {
  const safe = scale.flatMap((x, i) => scale.some((y) => [1, 11].includes(Math.abs(x - y))) ? [] : [i + 1]);
  const low = safe[0], high = safe.at(-1), top = high === low ? low + 7 : high;
  const line = notes`${low}:${5 * meter} ${top}:${6 * meter} ${safe[1] ?? low}:${7 * meter}`
    .curve({ bright: [-0.9, -0.4, 0.85, 0.2, -0.9], force: [-0.8, 0.2, 0.6, -0.9] });
  const lead = form[turn - 1].bars * meter - 1;
  const sail = through(line.late(lead).lasting(lead + Number(line.len) + 8 * meter));
  let left = lead + Number(line.len);
  for (const scene of form.slice(turn - 1)) {
    scene.sail = sail;
    left -= scene.bars * meter;
    if (left <= 0) break;
  }
}

export default function breakcore(rand) {
  const about = decided(rand), { kind, k, bpm, key, guest: one, scenes: plan } = about;
  const life = rand.fork("lives"), start = begun(life, k), [{ kick, fillKicks, feet }] = start.beats;
  const players = {
    drums: drums(k.kits[0], { level: -2.5, press: 0.4, room: -60 }), low: k.low, tune: k.tune, bed: k.bed,
    ...(kick && { stomp: drums("gabber", { level: -9, press: 0, room: -60 }) }), ...(k.other && { other: k.other }),
    ...Object.fromEntries(Object.entries(one.players).map(([who, from]) => [who, chosen(rand, from)])),
    sail: haze(({ sugar: "glass", ragga: "warm", chamber: "strings", dark: "dark" })[kind] ?? "air", { octave: 4, level: -15, attack: 0.9, room: -8, duck: 0.45 }),
  };
  for (const [who, part] of Object.entries(players)) {
    if (who === "drums" || who === "stomp" || who === "low") continue;
    players[who] = { ...part, room: Math.max(part.room, who === "tune" ? -13 : -20) };
  }

  return song({
    title: rand.pick("paper", "salt", "broken", "pale", "winter", "sugar", "last", "tin", "glass", "lemon", "electric", "tiny", "burnt", "plastic", "satin", "haunted", "wrong", "summer") + " " + rand.pick("cathedral", "knives", "harbour", "orchard", "teeth", "satellites", "ribbon", "aquarium", "carousel", "umbrella", "hospital", "fireworks", "piano", "parade", "sparrow", "telephone", "valentine", "bicycle", "snowglobe"),
    kind, bpm, meter: k.meter, key, players,
    master: { loud: 0.5 },
    desk: { room: k.hall, echo: echo({ beats: 3 / 4, again: 0.4, into: "room" }), throwback: echo({ beats: bpm < 150 ? 1 / 8 : 1 / 6, again: 0.82, dark: k.hall.dark }) },
  }, function* () {
    const { M, U, way, theme, tapes, snares, knives, lows, overs, sung } = lives(life, about, start), span = U * M, r = rand.fork("form");
    const [loop, other] = tapes, onSnare = onTwo(loop, snares[0]), hand = cut(loop, snares[0]);
    // Where every hand has moved, put one back on two.
    const cuts = knives.map(({ heard, tape }) => join(tape.bars(M).map((bar, i) => {
      const back = [1, 3].some((b) => heard.get(4 * (i * M + b))?.has("snare"));
      return back ? bar : join(bar.take(1), hand, bar.skip(1.5));
    })));
    const stomp = kick && hits({ kick }), scale = readKey(key);
    let n = 0;
    const band = (i, t = Math.ceil(i / 2)) => {
      const over = overs[t], tune = sung[t];
      return { over, bed: k.play(over, tune, scale), tune, low: lows[Math.ceil(i / 3)].line, drums: cuts[i], ...(stomp && { stomp }), ...(k.other && { other: k.beside(over, tune) }) };
    };
    const part = (scene, from, to) => ({ ...lines(scene, (line) => line.loop(span).slice(from * M, to * M)), bars: to - from });
    const grown = () => {
      const now = band(++n), by = knives[n].by;
      return { ...now, name: by ? `it ${by.replaceAll(", its own way", "")}` : "once more", heat: r.between(0.78, 0.98) };
    };
    const visitor = () => {
      const { name, bars = U, heat = 0.66 } = one, { over, tune } = band(n);
      return { name, bars, heat, over, ...(!one.bars && !one.players.club && !one.players.skins && { drums: cuts[n].loud(0.85) }), ...one.play(tune, over, r) };
    };
    const scenes = {
      home: () => ({ ...band(0), name: k.name, heat: r.between(0.7, 0.92) }),
      reprise: () => ({ ...band(0), heat: 0.93, drums: join(cuts[0].skip(2 * M), cuts[0].take(2 * M)), other: k.beside(way, theme).octave(1) }),
      grow: grown,
      verse: () => {
        const now = grown();
        return { ...now, heat: now.heat - 0.2, other: null, bed: chop("x---------x-----", 0.75)(now.over), drums: now.drums.loud(0.76) };
      },
      chorus: () => ({ ...band(n, 0), heat: 1, tune: stack(theme, theme.octave(1).loud(0.5)) }),
      bare: () => ({ ...grown(), bed: null, heat: 0.71 }),
      rush: () => [0, 1].map((i) => {
        const now = grown(), drums = i ? join(now.drums.loop(span - 4), cut(loop, rush(r, snares), other)) : now.drums;
        const split = M === 7 ? 2 : 3;
        return part({ ...now, drums, heat: 1 }, i ? split : 0, i ? U : split);
      }),
      worse: () => {
        const now = grown(), ending = cut(loop, rush(r, snares), other);
        return { ...now, name: "worse", heat: 1, ...(now.tune && { tune: now.tune.means("rages") }), drums: join(now.drums.loop(span - 4), ending) };
      },
      double: () => { const now = grown(); return { ...now, name: "twice round", heat: 1, drums: now.drums.fast(2).pitch(12) }; },
      trade: () => {
        const now = grown(), turns = (a, b) => byTurns(a.loop(span), b.loop(span), M);
        return { ...now, name: "two bars each", tune: turns(now.tune, rest(span)), other: turns(rest(span), now.tune), drums: turns(now.drums, other) };
      },
      guest: visitor,
      dial: () => {
        const theirs = visitor(), ours = { ...band(n), name: "click", heat: 0.96 };
        return [theirs, ours, theirs, ours].map((scene, i) => part(scene, i * U / 4, (i + 1) * U / 4));
      },
      all: () => {
        const stays = one.bars ? theme : one.play(theme, way, r)[one.stays];
        const behind = ["postcard", "pile driver"].includes(k.name) && ["quire", "stabs", "blips"].includes(one.stays);
        return { ...band(n, 0), name: "all of it", heat: 1, [one.stays]: behind ? stays.loud(0.42) : stays, drums: byTurns(cuts[n].loop(span), cuts[0], M) };
      },
      // Places for one particular band.
      sitIn: () => ({ ...visitor(), drums: join(rest(span / 2), cuts[0].loud(0.85)) }),
      undertow: () => ({ ...scenes.home(), drums: cuts[0].fast(2).pitch(12) }),
      breath: () => ({ name: "out of breath", bars: 4, heat: 0.36, tune: theme.skip(16).short(0.6) }),
      idle: () => ({ name: "idling", bars: 4, heat: 0.34, drums: cut(loop, `av . .. .. ${snares[0]}v . av . .. .. ${snares[0]}3v .`).loud(0.75) }),
      duet: () => ({ heat: 0.54, tune: theme, low: lows[0].line, horn: swung(theme).late(2).take(span) }),
      crawl: () => ({ heat: 0.61, bars: 4, low: feet, bed: k.play(way), drums: cut(loop, `.. .. ${snares[0]}_ a_ a_ .. ${snares[0]}4_ ..`) }),
      strings: () => ({ heat: 0.46, tune: theme, bed: way, other: k.beside(way, theme) }),
      blip: () => ({ bars: n ? 4 : 2, heat: 0.74, tune: theme.fast(2), other: k.beside(way), drums: cut(loop, `.. ${snares[0]}4^ . A3 . ${snares[0]}6/ .`) }),
      back: () => ({ bars: 4, heat: 0.6, drums: other.reverse(), low: feet, sweep: { drums: [0.3, 1] } }),
      rust: () => ({ heat: 0.53, pace: [1, 0.48], tune: sung.at(-1), over: overs.at(-1), drums: join(Array.from({ length: U }, (_, i) => join(cuts[n].take(M - i / 2).crush(8 + 6 * i).pitch(-2 * i), rest(i / 2)))) }),
      call: () => ({ bars: 4, heat: 0.7, tune: theme, other: k.beside(way, theme), drums: sings(onSnare, theme, key, bpm) }),
      mist: () => ({ heat: 0.44, bars: 4, bed: way, tune: theme, drums: join(rest(8), other.reverse().slow(2, 0.06)) }),
      solo: () => ({ heat: 0.65, bars: 2, low: feet, drums: sings(onSnare, theme, key, bpm) }),
      piston: () => ({ heat: 0.95, bars: 4, ...(stomp && { stomp }), bed: k.play(way), drums: cut(loop, `a_ .. .. ${snares[0]}6_ a_ .. ${snares[0]}_ ${snares[0]}8/_`) }),
      hush: () => { const { tune, over } = band(n); return { heat: 0.38, over, bed: over, tune }; },
    };
    const form = [];
    let thrown = false, kill = false, turn;
    for (const name of plan) {
      if (name === "|") { turn = form.length; continue; }
      for (const said of [scenes[name]()].flat()) {
        const scene = spaced({ name, bars: U, over: way, ...said }, players, scale, M);
        if (fillKicks && scene.stomp) {
          const len = scene.bars * M, feet = struck(scene.drums.loop(len)).filter(([, [hit]]) => hit === "kick");
          scene.stomp = scene.stomp.loop(len).filter((e) => !feet.some(([at]) => Math.abs(at - e.at) < 0.01));
        }
        const move = {};
        if (!scene.drums && scene.tune) move.room = { level: [0, 5, 5, 0] };
        if (name === "mist") move.room = { level: [7, 7, 0, 0, 0] };
        // Catch the last eighth of the first statement. The next downbeat shuts the return.
        if (kill) { move.throwback = { level: -60 }; kill = false; }
        if ((name === "home" || name === "undertow") && !thrown) {
          move.drums = { throwback: [...Array(Math.min(62, 2 * span - 1)).fill(-60), -2, -60] };
          thrown = kill = true;
        }
        if (Object.keys(move).length) scene.move = move;
        form.push(scene.heat < 0.42 ? lines(scene, (line) => line.loud(0.6)) : scene);
      }
    }
    sailing(form, turn, scale.scale, M);
    yield* form;
  });
}
