// Tearout. Several throats that talk, and one that does not stop. The great one below takes a breath of five bars or of twenty and lets
// it go as slowly as he likes, his mouth now a flutter and now one turn in a bar. Over him the others have it out in sentences as long as
// they are: a cry one could growl after them, that is never the same when it comes back, then a roar that slows down as it falls,
// then teeth, then nothing. Only the feet know where the one is. Nothing here has eight bars because things have eight bars.
import { echo, hits, join, notes, q, rest, room, song, stack, through } from "../music/index.js";
import { turns } from "../music/random.js";
import { breaths, cries, owned, sentence, settled } from "../music/tearout.js";
import { accordion, bell, clarinet, clean, drums, epiano, flute, guitar, haze, lead, monks, musicbox, piano, pluck, strings, supersaw, sweeps, tonewheels, trombone, vibraphone, voice, wobble } from "../players/index.js";

/** Nothing goes there, or comes back (dB). */
const SHUT = -60;
const growl = (kind, level = 0, goes = "round") => wobble(kind, { level, sub: 0, goes, room: SHUT });
/**
 * Twelve of them, on three nights each: the first is written beside them, the others are `takes`. By its number a song takes from one of those what is said
 * and struck (`cry`; `kick`, three or five bars of it; `hat`, a row that is no bar long), from one the `route`, scenes with their bars, and from one the voices
 * (who has the `tune`, and by what curves the great one's `breath` goes: how fast his mouth is, how torn he is, how wide open). `throats` are the three who
 * talk, `maw` the fourth, how often a beat his mouth turns, and what he turns into; `roots` what he stands on, a breath each, and the chords with him; `manner`
 * how gladly the others roar, spit and are silent. `space`: the `room` of
 * chords and tune and the `wall` behind the snare (seconds, size, how dark, how loud they are in it), and the `dub` echo (beats, how much again, how dark).
 */
export const CHARACTERS = [
  // Stone, and machines that eat it: three throats that never wait for each other.
  { name: "the quarry", kind: "rubble", bpm: [148, 151], kit: "heavy", keys: ["phrygian"], roots: "1 2 1 6 1 2 1",
    throats: [growl("grind"), growl("tear", -2), growl("growl")], maw: ["growl", 3, ["grind", "tear"]], manner: { roar: 3, spit: 2, hole: 1 },
    bed: haze("dark", { level: -9, octave: 3 }), space: { room: [1.8, 1.1, 0.3, -10], wall: [1.2, 0.9, 0.1, -7], dub: [3 / 4, 0.55, 0.4] },
    route: "wake9 climb5 drop12 hole2 breath20 calm7 climb6 drop14 turn10 fall5",
    cry: notes`^1:3/2*2 ^1:1/4@bite ^3:1/4@bite ^5:2*3@fall ^4:1`, kick: "X-----x--------- X--x--x--------- X-----------x---", hat: "x--x--x-x---",
    tune: strings("cello", { level: -2, octave: 3, players: 3 }), breath: { turn: [-1, -0.5, 0.2, 1, 0.4], grit: [1, 0.3, -0.2, 0.8], open: [-0.6, 0.2, 0.8] }, takes: [
      { route: "drop3 wake10 climb5 turn12 hole1 drop9 calm7 breath20 climb5 drop11 fall5",
        cry: notes`^8:1/2@bite -:1/2 ^5:5/2*3 ^4:1/2@bite ^3:3/2*2@fall`, kick: "X-xx------------ X-----x--------- X-xx------x----- X--------------- X--x--x-------xx", hat: "x---",
        tune: trombone({ level: -2, octave: 3 }), breath: { turn: [0.2, 1, 0.5, -0.6, -1, -1], grit: [0.5, -0.5, 1], open: [0.5, 0.5, -0.8] } },
      { route: "wake8 climb3 drop13 hole1 turn10 calm9 climb6 breath21 drop9 fall5",
        cry: notes`^1:1/4@bite ^1:1/4@bite ^1:1/2@bite ^4:3*2 ^3:1/2@bite ^1:1`, kick: "X-x-------x----- X-----x--------- X-x-----------x-", hat: "xx-x--xx-x----",
        tune: lead({ level: -3, shape: "saw", drive: 1.4, open: 3200 }), breath: { turn: [0.8, -0.8, 0.8, -1], grit: [1, 0.3, -0.2, 0.8], open: [-0.8, 0.8] } },
    ] },
  // Sheet steel under pressure: what is high shrieks, what is low does not stop.
  { name: "rolling mill", kind: "metal", bpm: [152, 156], kit: "steel", keys: ["minor", "phrygian"], roots: "1 6 1 7 1",
    throats: [growl("metal", -1), growl("bark", 0, "bite"), growl("tear", -2)], maw: ["grind", 4, ["radio", "tear"]], manner: { roar: 2, spit: 4, hole: 1 },
    bed: haze("glass", { level: -10, octave: 3 }), space: { room: [2.6, 1.5, 0.05, -11], wall: [0.6, 0.4, 0.05, -5], dub: [1 / 2, 0.5, 0.2] },
    route: "drop5 wake6 climb5 drop10 turn7 calm9 climb5 breath18 hole1 drop15 fall6",
    cry: notes`^5:1 ^4:1/2@bite ^3:1/2@bite ^1:7/2*3/2`, kick: "X--x------------ X---------x----- X--x--x-------x-", hat: "x-x-x-xx-x-x-xx-x-x-",
    tune: bell("dark", { level: 0 }), breath: { turn: [1, 0.4, -0.2, -1], grit: [0, 0.9, 0.2, 1, -0.4], open: [0.7, 0, -0.5, 0.4] }, takes: [
      { route: "wake6 climb6 drop15 turn7 calm11 climb3 breath19 hole2 drop12 fall6",
        cry: notes`^1:2*1 ^8:1/2@bite ^7:1/2@bite ^5:2*4@fall`, kick: "X-----x---x----- X--------------- X--x------x--x--", hat: "--x---x---x---x-xx--",
        tune: lead({ level: -3, shape: "square", drive: 1.2, open: 4200 }), breath: { turn: [-1, 1, -0.4, 0.3, -1], grit: [0.9, 0.9, -0.6, 0.3], open: [-0.6, 0.2, 0.8] } },
      { route: "wake5 climb9 drop10 breath16 calm7 climb5 drop11 hole2 turn15 fall7",
        cry: notes`^3:3/4@bite ^1:3/4@bite ^5:1/2@bite -:1 ^4:5/2*2`, kick: "X--------------- X--x------x----- X--------------- X-----x-------x- X--x--x---x-----", hat: "x-----x---x---",
        tune: vibraphone({ level: 0 }), breath: { turn: [-0.6, -1, 0, 1], grit: [0, 0.9, 0.2, 1, -0.4], open: [0.5, 0.5, -0.8] } },
    ] },
  // They are behind the door, and there are more of them than one thought.
  { name: "kennel", kind: "beasts", bpm: [146, 149], kit: "tight-heavy", keys: ["minor"], roots: "1 4 1 3 1",
    throats: [growl("bark", 0, "bite"), growl("growl"), growl("talk")], maw: ["hollow", 2, ["bark", "growl"]], manner: { roar: 1, spit: 4, hole: 3 },
    bed: haze("warm", { level: -11, octave: 3 }), space: { room: [0.7, 0.4, 0.5, -7], wall: [0.3, 0.2, 0.2, -5], dub: [3 / 8, 0.55, 0.5] },
    route: "wake7 climb7 drop11 turn9 hole3 calm6 climb5 breath22 drop10 fall5",
    cry: notes`^1:1/2@bite -:1/4 ^1:3/4*4/3@fall ^5:3*6 ^3:1`, kick: "X--------------- X-x----------x-- X-----x---x----- X--x------------ X---------x-x---", hat: "x---x---x-",
    tune: clean({ level: -1 }), breath: { turn: [0.2, 1, 0.5, -0.6, -1, -1], grit: [-0.8, 0.4, 0.4, 1], open: [-0.2, 0.6, -0.6, 0.6] }, takes: [
      { route: "climb7 breath16 hole2 drop10 calm9 climb5 turn14 drop13 fall7",
        cry: notes`^8:3/2*4@fall ^5:1/2@bite ^5:1/2@bite ^1:3*2`, kick: "X------------x-- X------x-------- X---------x----- X--x---------x-- X------x--x-----", hat: "x-xox-xo-x",
        tune: flute({ level: -1, octave: 4 }), breath: { turn: [0.8, -0.8, 0.8, -1], grit: [-0.5, 0, 0.6, 1], open: [0.7, 0, -0.5, 0.4] } },
      { route: "wake9 climb5 drop12 hole2 breath20 calm7 climb6 drop14 turn10 fall5",
        cry: notes`^4:1/2@bite ^5:1/2@bite ^8:2*3 -:1/2 ^1:2*2@fall`, kick: "X-----x-------x- X--x------------ X-------------xx", hat: "x--x--x-x---",
        tune: piano({ level: -1 }), breath: { turn: [-1, -0.5, 0.2, 1, 0.4], grit: [-0.8, 0.4, 0.4, 1], open: [-0.6, 0.2, 0.8] } },
    ] },
  // It goes down for minutes. The deeper it is the slower it turns.
  { name: "undersea drill", kind: "deep", bpm: [144, 147], kit: "dub", keys: ["minor", "phrygian"], roots: "1 6 4 1",
    throats: [growl("water", 1), growl("grind"), growl("yoi")], maw: ["deep", 2, ["water", "hollow"]], manner: { roar: 5, spit: 1, hole: 2 },
    bed: haze("air", { level: -9, octave: 3 }), space: { room: [6, 2.2, 0.6, -9], wall: [2.8, 1.8, 0.6, -10], dub: [1, 0.65, 0.65] },
    route: "climb9 drop14 calm5 breath17 climb7 drop10 hole2 turn13 drop6 fall7",
    cry: notes`^1:5/2*3@rise ^3:1/4@bite ^4:1/4@bite ^5:2*2`, kick: "X---------x----- X--x----------x- X-----x---------", hat: "xoxxoxxoxxox--",
    tune: voice("oo", { level: 0 }), breath: { turn: [-1, 1, -0.4, 0.3, -1], grit: [0.5, -0.5, 1], open: [0.3, -0.7, 0.9, 0] }, takes: [
      { route: "wake11 climb5 turn9 drop14 calm6 climb7 breath18 drop10 fall6",
        cry: notes`^5:1/3@bite ^4:1/3@bite ^3:1/3@bite ^1:3*3 ^1:3/2*1`, kick: "X--x--x--------- X--------------- X------x------x-", hat: "x--x--x--x-x",
        tune: bell("glass", { level: -1 }), breath: { turn: [-0.6, -1, 0, 1], grit: [1, 0.3, -0.2, 0.8], open: [-0.2, 0.6, -0.6, 0.6] } },
      { route: "drop5 wake6 climb5 drop10 turn7 calm9 climb5 breath18 hole1 drop15 fall6",
        cry: notes`^1:3/4@bite ^5:3/4@bite ^8:7/2*2@fall ^7:1/2@bite`, kick: "X---x----------- X---------x--x-- X---x-----x-----", hat: "x-x-x-xx-x-x-xx-x-x-",
        tune: clarinet({ level: 0 }), breath: { turn: [1, 0.4, -0.2, -1], grit: [0.5, -0.5, 1], open: [0.7, 0, -0.5, 0.4] } },
    ] },
  // Everybody has his say, and nobody lets him finish.
  { name: "tribunal", kind: "beasts", bpm: [148, 152], kit: "heavy", keys: ["minor"], roots: "1 6 4 5 1",
    throats: [growl("talk"), growl("horn"), growl("growl")], maw: ["wub", 3, ["talk", "yoi"]], manner: { roar: 2, spit: 2, hole: 3 },
    bed: voice("oh", { choir: true, octave: 3, level: -11 }), space: { room: [4.4, 1.9, 0.35, -9], wall: [2.2, 1.5, 0.25, -9], dub: [3 / 4, 0.5, 0.45] },
    route: "wake12 drop9 climb3 drop13 calm10 climb7 breath16 turn11 fall6",
    cry: notes`^1:1*2 -:1/2 ^1:1/2@bite ^4:5/2*4 ^1:1`, kick: "X-xx------------ X-----x--------- X-xx------x----- X--------------- X--x--x-------xx", hat: "x-x---x-x---x-x-x-x---x-x---",
    tune: piano({ level: -1 }), breath: { turn: [0.8, -0.8, 0.8, -1], grit: [0.9, 0.9, -0.6, 0.3], open: [-0.8, 0.8] }, takes: [
      { route: "drop7 calm5 climb5 drop12 breath17 hole3 calm7 climb5 turn11 drop9 fall6",
        cry: notes`^8:2*2@fall ^7:1/2@bite ^5:1/2@bite ^4:1/2@bite ^1:3/2*3`, kick: "X-x-------x----- X-----x--------- X-x-----------x-", hat: "x-x-x-",
        tune: strings("violin", { level: -2, players: 4 }), breath: { turn: [-1, -0.5, 0.2, 1, 0.4], grit: [0, 0.9, 0.2, 1, -0.4], open: [0.3, -0.7, 0.9, 0] } },
      { route: "wake7 climb7 drop11 turn9 hole3 calm6 climb5 breath22 drop10 fall5",
        cry: notes`^3:1/2@bite ^5:3*3/2 ^1:1/2@bite ^1:3/2*4@fall`, kick: "X-----x--------- X--x--x--------- X-----------x---", hat: "x---x---x-",
        tune: trombone({ level: -2, octave: 3 }), breath: { turn: [0.2, 1, 0.5, -0.6, -1, -1], grit: [0.9, 0.9, -0.6, 0.3], open: [-0.2, 0.6, -0.6, 0.6] } },
    ] },
  // One blade has come loose, and it still turns.
  { name: "turbine", kind: "metal", bpm: [153, 157], kit: "steel", keys: ["phrygian", "minor"], roots: "1 7 1 6 1",
    throats: [growl("tear", -2), growl("radio", -2), growl("metal", -1)], maw: ["radio", 6, ["tear", "grind"]], manner: { roar: 4, spit: 2, hole: 1 },
    bed: supersaw({ level: -13, octave: 3, open: 2200, attack: 0.4, release: 0.6 }), space: { room: [1.1, 0.7, 0.1, -9], wall: [0.9, 0.7, 0.05, -7], dub: [1 / 4, 0.65, 0.25] },
    route: "drop3 wake10 climb5 turn12 hole1 drop9 calm7 breath20 climb5 drop11 fall5",
    cry: notes`^1:1/4@bite ^3:1/4@bite ^5:1/4@bite ^8:1/4@bite -:1 ^5:7/2*3`, kick: "X-----x---x----- X--------------- X--x------x--x--", hat: "x---",
    tune: lead({ level: -3, shape: "saw", drive: 1, open: 4800 }), breath: { turn: [-0.6, -1, 0, 1], grit: [-0.5, 0, 0.6, 1], open: [0.5, 0.5, -0.8] }, takes: [
      { route: "wake8 climb3 drop13 hole1 turn10 calm9 climb6 breath21 drop9 fall5",
        cry: notes`^1:3*1 ^5:1/2@bite ^4:1/2@bite ^3:1/2@bite ^1:1`, kick: "X--------------- X--x------x----- X--------------- X-----x-------x- X--x--x---x-----", hat: "xx-x--xx-x----",
        tune: supersaw({ level: -3, open: 5200 }), breath: { turn: [1, 0.4, -0.2, -1], grit: [-0.8, 0.4, 0.4, 1], open: [-0.8, 0.8] } },
      { route: "climb9 drop14 calm5 breath17 climb7 drop10 hole2 turn13 drop6 fall7",
        cry: notes`^5:3/2*2 ^8:3/2*3 ^4:3/4@bite ^3:3/4@bite ^1:3/2*2`, kick: "X--x------------ X---------x----- X--x--x-------x-", hat: "xoxxoxxoxxox--",
        tune: guitar("lead", { level: -4 }), breath: { turn: [-1, 1, -0.4, 0.3, -1], grit: [-0.5, 0, 0.6, 1], open: [0.3, -0.7, 0.9, 0] } },
    ] },
  // A clean, tiled room, and something in it with a voice.
  { name: "the abattoir", kind: "beasts", bpm: [150, 153], kit: "press", keys: ["minor", "phrygian"], roots: "1 1 4 6 1",
    throats: [growl("growl"), growl("bark", 0, "bite"), growl("tear", -2)], maw: ["tear", 2, ["growl", "grind"]], manner: { roar: 3, spit: 3, hole: 2 },
    bed: haze("strings", { level: -12, octave: 3 }), space: { room: [1.4, 0.8, 0.05, -10], wall: [1.6, 1, 0.05, -8], dub: [2 / 3, 0.55, 0.15] },
    route: "wake6 climb6 drop15 turn7 calm11 climb3 breath19 hole2 drop12 fall6",
    cry: notes`^1:1/2@bite ^1:5/2*2 ^5:1/2@bite ^4:2*4@fall ^1:1/2@bite`, kick: "X------------x-- X------x-------- X---------x----- X--x---------x-- X------x--x-----", hat: "--x---x---x---x-xx--",
    tune: musicbox({ level: 0, octave: 5 }), breath: { turn: [-1, -0.5, 0.2, 1, 0.4], grit: [1, 0.3, -0.2, 0.8], open: [-0.6, 0.2, 0.8] }, takes: [
      { route: "wake5 climb9 drop10 breath16 calm7 climb5 drop11 hole2 turn15 fall7",
        cry: notes`^4:2*3@rise -:1/2 ^3:1/2@bite ^1:5/2*2`, kick: "X-----x-------x- X--x------------ X-------------xx", hat: "x-----x---x---",
        tune: voice("ah", { level: 0 }), breath: { turn: [0.2, 1, 0.5, -0.6, -1, -1], grit: [0.5, -0.5, 1], open: [0.5, 0.5, -0.8] } },
      { route: "wake12 drop9 climb3 drop13 calm10 climb7 breath16 turn11 fall6",
        cry: notes`^8:3/4@bite ^8:3/4@bite ^5:2*2 ^3:1/2@bite ^1:5/2*3/2`, kick: "X--------------- X-x----------x-- X-----x---x----- X--x------------ X---------x-x---", hat: "x-x---x-x---x-x-x-x---x-x---",
        tune: epiano({ level: 0 }), breath: { turn: [0.8, -0.8, 0.8, -1], grit: [1, 0.3, -0.2, 0.8], open: [-0.8, 0.8] } },
    ] },
  // It begins with one stone. Every breath of it is longer than the one before.
  { name: "landslide", kind: "rubble", bpm: [145, 148], kit: "heavy", keys: ["minor"], roots: "1 4 6 1 7 1",
    throats: [growl("grind"), growl("hollow", 1), growl("horn")], maw: ["growl", 2, ["hollow", "grind"]], manner: { roar: 5, spit: 1, hole: 1 },
    bed: monks({ octave: 3, level: -10 }), space: { room: [3.2, 1.7, 0.55, -10], wall: [2.4, 1.7, 0.45, -9], dub: [3 / 2, 0.55, 0.6] },
    route: "climb7 breath16 hole2 drop10 calm9 climb5 turn14 drop13 fall7",
    cry: notes`^1:4/3*3/2 ^3:2/3@bite ^5:8/3*3 ^4:2/3@bite ^1:5/3*3`, kick: "X--x--x--------- X--------------- X------x------x-", hat: "x-xox-xo-x",
    tune: strings("cello", { level: -2, octave: 3, players: 4 }), breath: { turn: [1, 0.4, -0.2, -1], grit: [0, 0.9, 0.2, 1, -0.4], open: [0.7, 0, -0.5, 0.4] }, takes: [
      { route: "wake9 climb5 drop12 hole2 breath20 calm7 climb6 drop14 turn10 fall5",
        cry: notes`^1:1 ^1:1/2@bite ^8:3*4@fall ^5:1/2@bite ^4:1/2@bite`, kick: "X---x----------- X---------x--x-- X---x-----x-----", hat: "x--x--x-x---",
        tune: guitar("lead", { level: -4 }), breath: { turn: [-1, 1, -0.4, 0.3, -1], grit: [0.9, 0.9, -0.6, 0.3], open: [-0.6, 0.2, 0.8] } },
      { route: "drop3 wake10 climb5 turn12 hole1 drop9 calm7 breath20 climb5 drop11 fall5",
        cry: notes`^5:5/2*4 ^4:1/4@bite ^3:1/4@bite ^1:3/2*2 -:1/2 ^1:1/2@bite`, kick: "X---------x----- X--x----------x- X-----x---------", hat: "x---",
        tune: clean({ level: -1 }), breath: { turn: [-0.6, -1, 0, 1], grit: [0, 0.9, 0.2, 1, -0.4], open: [0.5, 0.5, -0.8] } },
    ] },
  // Contacts that burn: a word, a flash, and the dark between.
  { name: "switch gear", kind: "metal", bpm: [154, 158], kit: "tight-heavy", keys: ["minor", "phrygian"], roots: "1 7 6 7 1",
    throats: [growl("bark", 0, "bite"), growl("metal", -1), growl("radio", -2)], maw: ["radio", 3, ["bark", "tear"]], manner: { roar: 1, spit: 5, hole: 4 },
    bed: haze("glass", { level: -11, octave: 3 }), space: { room: [0.45, 0.3, 0.1, -5], wall: [0.2, 0.15, 0.05, -4], dub: [1 / 3, 0.6, 0.2] },
    route: "wake11 climb5 turn9 drop14 calm6 climb7 breath18 drop10 fall6",
    cry: notes`^3:1*2 ^4:1*2 ^5:1/2@bite -:1/2 ^8:7/2*2@fall`, kick: "X-x-------x----- X-----x--------- X-x-----------x-", hat: "x--x--x--x-x",
    tune: pluck({ level: 1, octave: 4 }), breath: { turn: [0.2, 1, 0.5, -0.6, -1, -1], grit: [-0.8, 0.4, 0.4, 1], open: [-0.2, 0.6, -0.6, 0.6] }, takes: [
      { route: "drop5 wake6 climb5 drop10 turn7 calm9 climb5 breath18 hole1 drop15 fall6",
        cry: notes`^1:3/2*3@fall ^1:3/2*3@fall ^4:1/2@bite ^5:5/2*6`, kick: "X-----x--------- X--x--x--------- X-----------x---", hat: "x-x-x-xx-x-x-xx-x-x-",
        tune: lead({ level: -3, shape: "square", open: 5200 }), breath: { turn: [0.8, -0.8, 0.8, -1], grit: [-0.5, 0, 0.6, 1], open: [0.7, 0, -0.5, 0.4] } },
      { route: "wake6 climb6 drop15 turn7 calm11 climb3 breath19 hole2 drop12 fall6",
        cry: notes`^8:1/2@bite ^7:1/2@bite ^5:1/2@bite ^1:7/2*2 ^3:1/2@bite`, kick: "X-xx------------ X-----x--------- X-xx------x----- X--------------- X--x--x-------xx", hat: "--x---x---x---x-xx--",
        tune: bell("glass", { level: 0 }), breath: { turn: [-1, -0.5, 0.2, 1, 0.4], grit: [-0.8, 0.4, 0.4, 1], open: [-0.6, 0.2, 0.8] } },
    ] },
  // Leather and coal: it breathes in for longer than one can hold one's own.
  { name: "the bellows", kind: "deep", bpm: [144, 148], kit: "dub", keys: ["minor"], roots: "1 3 4 1",
    throats: [growl("yoi"), growl("horn"), growl("grind")], maw: ["horn", 3 / 2, ["yoi", "talk"]], manner: { roar: 4, spit: 1, hole: 3 },
    bed: tonewheels({ level: -4, octave: 3 }), space: { room: [2.2, 1, 0.7, -8], wall: [1, 0.7, 0.6, -8], dub: [1, 0.6, 0.7] },
    route: "drop7 calm5 climb5 drop12 breath17 hole3 calm7 climb5 turn11 drop9 fall6",
    cry: notes`^1:2/3@bite ^1:1/3@bite ^5:3*3 ^4:2/3@bite ^3:1/3@bite ^1:2*3/2`, kick: "X--------------- X--x------x----- X--------------- X-----x-------x- X--x--x---x-----", hat: "x-x-x-",
    tune: accordion({ level: -1 }), breath: { turn: [-1, 1, -0.4, 0.3, -1], grit: [0.5, -0.5, 1], open: [0.3, -0.7, 0.9, 0] }, takes: [
      { route: "wake7 climb7 drop11 turn9 hole3 calm6 climb5 breath22 drop10 fall5",
        cry: notes`^5:1/2@bite ^8:5/2*3 -:1/2 ^4:1/2@bite ^1:2*4@fall`, kick: "X--x------------ X---------x----- X--x--x-------x-", hat: "x---x---x-",
        tune: trombone({ level: -2, octave: 3 }), breath: { turn: [-0.6, -1, 0, 1], grit: [1, 0.3, -0.2, 0.8], open: [-0.2, 0.6, -0.6, 0.6] } },
      { route: "climb7 breath16 hole2 drop10 calm9 climb5 turn14 drop13 fall7",
        cry: notes`^1:7/2*3 ^5:1/4@bite ^5:1/4@bite ^3:1/2@bite ^1:1`, kick: "X-----x---x----- X--------------- X--x------x--x--", hat: "x-xox-xo-x",
        tune: flute({ level: 0, octave: 4 }), breath: { turn: [1, 0.4, -0.2, -1], grit: [0.5, -0.5, 1], open: [0.7, 0, -0.5, 0.4] } },
    ] },
  // A street too narrow for it, bottles, and one who has a megaphone.
  { name: "riot", kind: "beasts", bpm: [150, 154], kit: "press", keys: ["minor"], roots: "1 7 6 4 1",
    throats: [growl("talk"), growl("tear", -2), growl("bark", 0, "bite")], maw: ["yoi", 4, ["talk", "tear"]], manner: { roar: 2, spit: 4, hole: 2 },
    bed: haze("dark", { level: -9, octave: 3 }), space: { room: [0.95, 0.6, 0.25, -9], wall: [1.3, 0.9, 0.15, -8], dub: [3 / 4, 0.6, 0.35] },
    route: "wake8 climb3 drop13 hole1 turn10 calm9 climb6 breath21 drop9 fall5",
    cry: notes`^4:1/2@bite ^1:3/2*2 ^4:1/2@bite ^1:3/2*4 ^8:2*2@fall`, kick: "X-----x-------x- X--x------------ X-------------xx", hat: "xx-x--xx-x----",
    tune: lead({ level: -3, shape: "saw", drive: 1.8, open: 3600 }), breath: { turn: [0.8, -0.8, 0.8, -1], grit: [0.9, 0.9, -0.6, 0.3], open: [-0.8, 0.8] }, takes: [
      { route: "climb9 drop14 calm5 breath17 climb7 drop10 hole2 turn13 drop6 fall7",
        cry: notes`^1:1/4@bite -:1/4 ^1:1/4@bite -:1/4 ^5:4*2 ^4:1/2@bite ^3:1`, kick: "X--------------- X-x----------x-- X-----x---x----- X--x------------ X---------x-x---", hat: "xoxxoxxoxxox--",
        tune: voice("eh", { level: 0 }), breath: { turn: [-1, -0.5, 0.2, 1, 0.4], grit: [0, 0.9, 0.2, 1, -0.4], open: [0.3, -0.7, 0.9, 0] } },
      { route: "wake11 climb5 turn9 drop14 calm6 climb7 breath18 drop10 fall6",
        cry: notes`^5:2*1 ^3:1/2@bite ^1:1/2@bite ^8:5/2*6@fall`, kick: "X------------x-- X------x-------- X---------x----- X--x---------x-- X------x--x-----", hat: "x--x--x--x-x",
        tune: supersaw({ level: -3, open: 4600 }), breath: { turn: [0.2, 1, 0.5, -0.6, -1, -1], grit: [0.9, 0.9, -0.6, 0.3], open: [-0.2, 0.6, -0.6, 0.6] } },
    ] },
  // From here on everything only falls, and takes longer and longer over it.
  { name: "event horizon", kind: "deep", bpm: [146, 150], kit: "dub", keys: ["phrygian", "minor"], roots: "1 1 6 1",
    throats: [growl("hollow", 1), growl("tear", -2), growl("water", 1)], maw: ["hollow", 2, ["deep", "tear"]], manner: { roar: 6, spit: 1, hole: 2 },
    bed: haze("air", { level: -8, octave: 3 }), space: { room: [9, 2.8, 0.4, -9], wall: [3.6, 2.3, 0.35, -11], dub: [2, 0.6, 0.5] },
    route: "wake5 climb9 drop10 breath16 calm7 climb5 drop11 hole2 turn15 fall7",
    cry: notes`^1:5/4*2 ^3:1/4@bite ^4:5/4*2 ^5:1/4@bite ^8:3*3`, kick: "X---x----------- X---------x--x-- X---x-----x-----", hat: "x-----x---x---",
    tune: bell("dark", { level: 0 }), breath: { turn: [-0.6, -1, 0, 1], grit: [-0.5, 0, 0.6, 1], open: [0.5, 0.5, -0.8] }, takes: [
      { route: "wake12 drop9 climb3 drop13 calm10 climb7 breath16 turn11 fall6",
        cry: notes`^8:1*4@fall ^5:1*3@fall ^4:1*2@fall ^1:7/2*1`, kick: "X---------x----- X--x----------x- X-----x---------", hat: "x-x---x-x---x-x-x-x---x-x---",
        tune: strings("violin", { level: -2, players: 5 }), breath: { turn: [1, 0.4, -0.2, -1], grit: [-0.8, 0.4, 0.4, 1], open: [-0.8, 0.8] } },
      { route: "drop7 calm5 climb5 drop12 breath17 hole3 calm7 climb5 turn11 drop9 fall6",
        cry: notes`^3:3/2*3 ^1:1/2@bite ^5:3/2*3 ^1:1/2@bite ^4:5/2*2@fall`, kick: "X--x--x--------- X--------------- X------x------x-", hat: "x-x-x-",
        tune: musicbox({ level: 0, octave: 5 }), breath: { turn: [-1, 1, -0.4, 0.3, -1], grit: [-0.5, 0, 0.6, 1], open: [0.3, -0.7, 0.9, 0] } },
    ] },
];

/** What a song is before it is written: who, on which night in which part, and in which key. */
export function decided(rand) {
  const n = Number(/(?:^|\/)(\d+)$/.exec(rand.seed)?.[1]) || rand.fork("character").int(1, 108), c = CHARACTERS[(n - 1) % CHARACTERS.length], nights = [c, ...c.takes], { beat, way, voice } = turns(n);
  const { cry, kick, hat } = nights[beat], { route } = nights[way], { tune, breath: goes } = nights[voice];
  return { k: { ...c, cry, kick, hat, route, tune, goes }, key: `${rand.pick("e", "f", "f#", "g", "g#", "a")} ${rand.pick(c.keys)}`, bpm: rand.int(...c.bpm) };
}

export default function tearout(rand) {
  const { k, key, bpm } = decided(rand), life = cries(rand.fork("life"), owned(rand.fork("cry"), k.cry)), r = rand.fork("form"), [kind, often, into] = k.maw, THROATS = ["throat", "mouth", "jaw"];
  const { room: [long, size, dark, bed], wall: [flat, wide, dull, hands], dub: [beats, again, worn] } = k.space;
  const players = {
    drums: drums(k.kit, { level: 0.5, press: 0.4 }), hands: drums(k.kit, { level: 2, press: 0.4, room: SHUT, wall: hands }), maw: wobble(kind, { level: -7, sub: 0.9, duck: 0.75, into, room: SHUT }),
    throat: k.throats[0], mouth: k.throats[1], jaw: k.throats[2], bed: { ...k.bed, room: bed }, tune: k.tune, air: sweeps({ level: -6 }),
  };
  const LOUD = /drop|breath|turn/;
  let sum = 0;
  const route = k.route.split(" ").map((x) => { const [, name, bars] = /^(\D+)(\d+)$/.exec(x), from = sum; sum += 4 * bars; return { name, bars: Number(bars), from, L: 4 * bars }; });

  // ---- What goes through ----
  // The great one breathes as long as he likes: his breaths know nothing of the scenes, but one that is longer than the scene which is called so. The chords go with him.
  const one = route.find((x) => x.name === "breath"), { maw, over, under } = breaths(r, { total: sum, whole: [one.from - r.pick(5, 9, 14), one.from + one.L + r.pick(6, 11, 15)], roots: k.roots, often, goes: k.goes, key });
  const [he, ground, held] = [maw, over, over].map((line) => through(line));
  // Wherever they talk they talk on: scenes that are loud one after another have one sentence, and it does not know where one of them ends.
  const talks = new Map();
  let next = 1;
  route.forEach((x, i) => {
    if (!LOUD.test(x.name)) return;
    if (LOUD.test(route[i - 1]?.name)) { talks.set(i, talks.get(i - 1)); return; }
    const all = route.slice(i, i + [...route.slice(i), { name: "" }].findIndex((y) => !LOUD.test(y.name))), length = all.reduce((n, y) => n + y.L, 0);
    // (While he takes his one breath they only throw words in; at the end they all shout.)
    const manner = (at) => { const { name } = all.findLast((y) => y.from - x.from <= at); return name === "breath" ? { ...k.manner, hole: 6 } : name === "turn" ? { ...k.manner, spit: k.manner.spit + 3, hole: 1 } : k.manner; };
    const it = sentence(r, life, length, { next, manner });
    next = it.next;
    const line = settled(it.line, { key, way: over.slice(x.from, x.from + length), under: under.slice(x.from, x.from + length) });
    talks.set(i, Object.fromEntries(THROATS.map((who, m) => [who, through(line.filter((e) => e.m === m))])));
  });
  // Kicks go round in three bars or in five, hats in whatever they are, from the first bar of the song to the last, heard or not; the snare stands on three.
  const [kicks, hats] = [hits({ kick: k.kick }), hits({ hat: k.hat })].map((x) => x.loop(sum));
  const feet = ({ from, L }, late = 0) => stack(kicks.slice(from, from + L), join(rest(late), hats.slice(from + late, from + L)));
  // (At the press nobody claps: that kit is a drummer alone.)
  const snares = (L) => hits({ snare: "--------X-------", ...(k.kit !== "press" && { clap: "--------x-------" }) }).loop(L).and(hits({ crash: "X" }, L));

  /** The cry as one hums it, so many times slower, and again when it likes. */
  const cry = life[0].map(({ m, tone, wob, bend, ...e }) => ({ ...e, vel: 0.85 }));
  const hummed = (L, slow, from = 0) => join(rest(from), join(cry.fast(q(1).over(slow)), rest((slow * 5) / 2)).loop(L - from)).means("sings");
  /** Strokes that come nearer and nearer to each other. */
  const rolls = (L) => { const part = Math.floor(L / 4); return join([["x---", 0.5], ["x-x-", 0.65], ["x", 0.8]].map(([x, loud]) => hits({ snare: x }).loop(part).loud(loud)), hits({ snare: "2" }).loop(L - 3 * part)); };
  /** A fader that is shut till a beat: so somebody comes in where he likes, in the middle of what he has been doing all along. */
  const enters = (L, at, level) => Array.from({ length: 61 }, (_, i) => ((i * L) / 60 < at ? SHUT : level));
  const quiet = (level) => ({ maw: { level }, bed: { level: k.bed.level - 0.5 }, tune: { level: k.tune.level - 0.5 } });
  const SCENES = {
    // He is asleep, and one hears how large he is.
    wake: ({ L }) => ({ heat: 0.4, tune: hummed(L, 2, 6), sweep: { maw: [0.3, 0.7] }, move: quiet([-14.5, -11.5]) }),
    // And the last of it is nothing at all, for him too.
    climb: ({ L }) => ({ heat: 0.72, gap: r.pick(1, 3 / 2, 2), hands: rolls(L), tune: hummed(L, 1).take(L - 4).lasting(L), air: hits({ rise: "x" }, L), sweep: { bed: [0.4, 1], maw: [0.45, 1] } }),
    // It gives way. Hats and chords come when they like.
    drop: (x) => ({ heat: 0.97, drums: feet(x, r.pick(0, 6, 11)), hands: snares(x.L), air: hits({ boom: "x", fall: "x" }, x.L), move: { bed: { level: enters(x.L, r.pick(9, 14, 22), k.bed.level) } } }),
    breath: (x) => ({ name: "one breath", heat: 0.95, drums: feet(x, r.pick(18, 26, 34)), hands: snares(x.L), tune: hummed(x.L, 3, r.pick(9, 13, 21)), move: { bed: { level: enters(x.L, r.pick(17, 29), k.bed.level) } } }),
    turn: (x) => ({ name: "all at once", heat: 1, drums: feet(x), hands: stack(snares(x.L), hits({ rim: "---x------x-" }).loop(x.L), hits({ tom: "-----------------------x-x--" }).loop(x.L)), tune: hummed(x.L, 2, 7), air: hits({ boom: "x" }, x.L) }),
    // He is gone, and somebody has the last word.
    hole: ({ from, L }) => { const line = settled(life[next % life.length].take(L).lasting(L), { key, way: over.slice(from, from + L), under: under.slice(from, from + L) }); return { heat: 0.6, maw: undefined, ...Object.fromEntries(THROATS.map((who, m) => [who, line.filter((e) => e.m === m)])), drums: hits({ kick: "X" }, 4).lasting(L) }; },
    calm: ({ L }) => ({ heat: 0.38, tune: hummed(L, 2, 3), sweep: { maw: [0.5, 0.25] }, move: quiet([-13.5, -20.5, -16.5]) }),
    // He lets it go, and it takes as long as it takes.
    fall: ({ from, L }) => ({ heat: 0.36, tune: hummed(L, 3, 10).take(L - 2).lasting(L), drums: kicks.slice(from, from + 8).lasting(L), sweep: { maw: [0.8, 0.1] }, move: { ...quiet([-13, -18.5, -30.5]), drums: { level: 0 } } }),
  };
  const gone = (L, much) => Array.from({ length: 61 }, (_, i) => ((i * L) / 60 < much ? SHUT : 0));
  return song({
    title: rand.pick("torn", "iron", "raw", "blunt", "molten", "hoarse", "heavy", "buried", "split", "feral", "burnt", "black", "loose", "crushed", "hollow", "rabid", "slow", "grinding") + " " + rand.pick("jaw", "gravel", "furnace", "throat", "anvil", "girder", "hinge", "mandible", "crater", "boiler", "axle", "gullet", "scaffold", "piston", "marrow", "trench", "rivet", "tonnage"),
    kind: k.kind, bpm, key, players,
    desk: {
      room: room({ seconds: long, size, dark }), wall: room({ seconds: flat, size: wide, dark: dull }),
      echo: echo({ beats: 3 / 4, again: 0.42, into: "room" }), dub: echo({ beats, again, dark: worn, into: "room" }),
    },
    master: { loud: 1, top: -1 },
  }, function* () {
    for (const [i, x] of route.entries()) {
      const { name, bars, L } = x, up = name === "climb" && LOUD.test(route[i + 1]?.name), down = LOUD.test(name) && route[i - 1]?.name === "climb", scene = SCENES[name](x);
      // As it climbs the walls go away and the last of the roll goes round and round; as it gives way there is no room at all.
      const desk = up ? { bed: { room: [bed, Math.min(0, bed + 10)] }, hands: { wall: [hands, hands - 8], room: [-30, -8], dub: [SHUT, SHUT, SHUT, -12] }, dub: { again: [again, again, 1.15] } }
        : down ? { room: { level: gone(L, 2) }, wall: { level: gone(L, 1) }, echo: { level: gone(L, 4) }, dub: { level: gone(L, 14) } } : {};
      yield { name, bars, over: ground, maw: he, bed: held, ...talks.get(i), ...scene, move: { ...scene.move, ...Object.fromEntries(Object.entries(desk).map(([who, what]) => [who, { ...scene.move?.[who], ...what }])) } };
    }
  });
}
