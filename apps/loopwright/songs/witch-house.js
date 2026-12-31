// Witch house. A wall of saws that bows to every kick, a sub under the floor, hats too fast for so slow a thing, and four notes somebody hums through it.
import { chords, echo, hits, notes, room } from "../../../music/index.js";
import { bell, choir, churchbell, drums, epiano, flute, haze, lead, musicbox, organ, piano, sub808, supersaw, sweeps, theremin, violin, voice, witch } from "../../../players/index.js";
import { GONE, OFF, ON, every, lid, play, step, track as set } from "../live.js";

const ORDER = ["way", "kick", "clap", "hats", "low", "wall", "hook", "ghost", "whisper", "bell", "air", "gap"];

const TRACKS = [
  { title: "sister \u25B2sh", bpm: 128, keys: ["f minor", "e minor"], kit: "dusty", plan: 0, tall: [4.2, 1.9, 0.7], open: 2700, says: ["come", "sleep"],
    lead: () => bell("glass", { level: -2, octave: 5, room: -7 }), other: () => voice("oo", { level: -3, octave: 3, room: -7, echo: -12 }), toll: () => churchbell({ level: -9, octave: 3 }),
    way: () => chords`i | i | VI | v`, hook: () => notes`1:3 3 | 2:3 5, | 1:3 3 | 5:2 4 2`, hook2: () => notes`8:3 10 | 9:3 5 | 8:3 10 | 12:2 11 9`,
    ghost: () => notes`-:4 | -:2 5:2>-2 | -:4 | 3 2:3>-5`, low: () => notes`1:5/2! 1:3/2! | 1:3! 5 | 6:5/2! 6:3/2! | 5:3! 7:1/2~ 5:1/2`,
    kick: () => hits({ kick: "X---------X----- X-----------x---" }), clap: () => hits({ clap: "--------X-------" }), hats: () => hits({ hat: "x-x-x-x-x-x-xxx- x-x-x-x-x-3-x-66" }) },
  { title: "milk teeth choir", bpm: 118, keys: ["d minor", "c minor"], kit: "wide", deep: 2, plan: 1, tall: [5.5, 2.3, 0.75], open: 2200, says: ["down", "no"],
    lead: () => voice("ah", { level: 1, octave: 4, room: -6, echo: -11 }), other: () => musicbox({ level: -6, octave: 5, room: -6 }), toll: () => piano({ level: -6, octave: 2, room: -6 }),
    way: () => chords`i | VI | III | VII`, hook: () => notes`5:2 3:2 | 6:2 5:2 | 7:2 5:2 | 4:3 2`, hook2: () => notes`8:2 5:2 | 10:2 8:2 | 12:2 10:2 | 9:3 7`,
    ghost: () => notes`8:1/2 -:7/2 | -:3 10 | 12:1/2 -:7/2 | -:3 9`, low: () => notes`1:4! | 6:4! | 3:4! | 7,:3! 2`,
    kick: () => hits({ kick: "X-------------x- X---------x-----" }), clap: () => hits({ snare: "--------X-------", clap: "--------x-------" }), hats: () => hits({ hat: "x---x-x-x---x-xx x---x-x-x---3-3-" }) },
  { title: "\u2020 lavender \u2020", bpm: 136, keys: ["g minor", "f# minor"], kit: "machine", plan: 2, tall: [3.6, 1.6, 0.6], open: 3600, says: ["one", "come"],
    lead: () => lead({ level: -2, octave: 4, shape: "square", voices: 3, open: 2600, room: -8, echo: -11 }), other: () => voice("eh", { level: -4, octave: 4, room: -7, echo: -10 }), toll: () => bell("dark", { level: -7, octave: 3 }),
    way: () => chords`i | i | iv | VI`, hook: () => notes`8:3/4 7:3/4 5:5/2 | 8:3/4 7:3/4 3:5/2 | 8:3/4 7:3/4 6:5/2 | 5:3/4 3:3/4 1:5/2`, hook2: () => notes`12:3/4 10:3/4 8:5/2 | 12:3/4 10:3/4 7:5/2 | 13:3/4 11:3/4 8:5/2 | 10:3/4 8:3/4 6:5/2`,
    ghost: () => notes`-:2 1:2>3 | -:4 | -:2 4:2>-3 | -:4`, low: () => notes`1:3/2! 1:3/2! 1! | 1:3/2! 1:5/2! | 4:3/2! 4:3/2! 4! | 6:3/2! 6:3/2! 5`,
    kick: () => hits({ kick: "X-----x-----X--- X-----X---------" }), clap: () => hits({ clap: "--------X-------", snap: "--------x-------" }), hats: () => hits({ hat: "x-xxx-x-x-xxx-x- x-xxx-x-6-6-3-3-" }) },
  { title: "drown politely", bpm: 110, keys: ["e phrygian", "f phrygian"], kit: "dusty", plan: 1, tall: [6, 2.5, 0.8], open: 1900, says: ["sleep", "down"],
    lead: () => theremin({ level: -1, octave: 4, room: -6, echo: -12 }), other: () => witch({ level: 0, octave: 3, room: -8 }), toll: () => churchbell({ level: -8, octave: 3 }),
    way: () => chords`i | II | i | VII`, hook: () => notes`8:2~ 5:2 | 6:4 | 8:2~ 5:2 | 4:2~ 2:2`, hook2: () => notes`12:2~ 8:2 | 13:4 | 12:2~ 8:2 | 11:2~ 9:2`,
    ghost: () => notes`-:2 1:2 | -:4 | -:2 5:2>-7 | -:4`, low: () => notes`1:4! | 2:4! | 1:4! | 7:4!`,
    kick: () => hits({ kick: "X--------------- X-----x---------" }), clap: () => hits({ snare: "--------X-------" }), hats: () => hits({ hat: "x---x---x---x-x- x---3---x-x-x-33" }) },
  { title: "velvet morgue", bpm: 132, keys: ["f# harmonic", "g harmonic"], kit: "tight-heavy", plan: 0, tall: [3, 1.4, 0.55], open: 3000, says: ["no", "one"],
    lead: () => organ("full", { level: -5, octave: 4, room: -9 }), other: () => choir({ level: -6, octave: 4, singers: 2, room: -5 }), toll: () => piano({ level: -5, octave: 2, worn: 0.6, room: -6 }),
    way: () => chords`i | iv | V | i`, hook: () => notes`1 2 3:2 | 6:2 4:2 | 5 4 2:2 | 1:4`, hook2: () => notes`8 9 10:2 | 13:2 11:2 | 12 11 9:2 | 8:4`,
    ghost: () => notes`5:4 | 4:4 | 7:4 | 8:4`, low: () => notes`1:2! 1:2! | 4:2! 4:2! | 5:2! 5:2! | 1:3! 5`,
    kick: () => hits({ kick: "X-------X------- X-------X-----x-" }), clap: () => hits({ clap: "--------X------- --------X-----x-" }), hats: () => hits({ hat: "x-x-x-x-x-x-x-x- x-x-x-xxxxxx3333" }) },
  { title: "kn\u25B2ves out", bpm: 140, keys: ["a minor", "g minor"], kit: "machine", plan: 2, tall: [2.8, 1.2, 0.5], open: 4200, says: ["come", "no"],
    lead: () => supersaw({ level: -4, octave: 5, open: 5200, detune: 0.3, room: -9 }), other: () => voice("oh", { level: -3, octave: 3, room: -8, echo: -11 }), toll: () => bell("cow", { level: -10, octave: 4 }),
    way: () => chords`VI | VII | i | i`, hook: () => notes`8 10 8 7 | 9 7 5:2 | 8 10 12 10 | 9:1/2 8:7/2`, hook2: () => notes`10 12 10 8 | 11 9 7:2 | 10 12 15 12 | 14:1/2 12:7/2`,
    ghost: () => notes`-:3 3 | -:3 2 | 1:4>-5 | -:4`, low: () => notes`6:3/2! 6:5/2! | 7:3/2! 7:5/2! | 1:3/2! 1:3/2! 1! | 1:3/2! 3 1:3/2!`,
    kick: () => hits({ kick: "X-----X--------- X-----X-------x-" }), clap: () => hits({ clap: "--------X-------" }), hats: () => hits({ hat: "xxx-xxx-xxx-xxx- xxx-xxx-3-3-6-6-" }) },
  { title: "winter altar", bpm: 122, keys: ["c minor", "d minor"], kit: "wide", deep: 2, plan: 0, tall: [5, 2.2, 0.65], open: 2500, says: ["sleep", "come"],
    lead: () => epiano({ level: 1, octave: 4, room: -7, echo: -12 }), other: () => violin({ level: -5, octave: 4, room: -6 }), toll: () => churchbell({ level: -8, octave: 3 }),
    way: () => chords`i | v | VI | iv`, hook: () => notes`5 5 4 3 | 2:3 5, | 3 3 2 1 | 4:4`, hook2: () => notes`12 12 11 10 | 9:3 5 | 10 10 9 8 | 11:4`,
    ghost: () => notes`8:4 | 7:4 | 6:4 | 8:2 9:2`, low: () => notes`1:7/2! 1:1/2! | 5:7/2! 5:1/2! | 6:7/2! 6:1/2! | 4:3! 3`,
    kick: () => hits({ kick: "X-------------X- X---------x---X-" }), clap: () => hits({ snare: "--------X-------", clap: "--------x-------" }), hats: () => hits({ hat: "x-x-x-3-x-x-x-x- x-x-x-3-x-x-4-6-" }) },
  { title: "phone from below", bpm: 126, keys: ["f minor", "f# minor"], kit: "dusty", plan: 1, tall: [4.6, 2, 0.75], open: 2300, says: ["one", "down"],
    lead: () => flute({ level: -1, octave: 4, room: -7, echo: -11 }), other: () => voice("ah", { level: -4, octave: 3, room: -7, echo: -10 }), toll: () => bell("dark", { level: -6, octave: 3, room: -6 }),
    way: () => chords`i | i | III | iv`, hook: () => notes`3:3/2 5:1/2 3:2 | 1:3/2 2:1/2 7,:2 | 3:3/2 5:1/2 7:2 | 6:3 4`, hook2: () => notes`10:3/2 12:1/2 10:2 | 8:3/2 9:1/2 7:2 | 10:3/2 12:1/2 14:2 | 13:3 11`,
    ghost: () => notes`-:4 | 1:4>-2 | -:4 | -:2 4:2>-4`, low: () => notes`1:3! 8:1/2~ 5:1/2 | 1:4! | 3:3! 5 | 4:4!`,
    kick: () => hits({ kick: "X--------------- X-----X---X-----" }), clap: () => hits({ clap: "--------X-------" }), hats: () => hits({ hat: "x-x-x-x-x-x-x-3- x-x-6-x-x-x-x-66" }) },
];

const PLANS = [
  // The four notes in a big room; then the wall comes down.
  (t) => [
    step("four notes", 4, 0.4, { way: t.way, hook: t.hook }), step("a kick", 4, 0.6, { kick: t.kick, ghost: t.ghost, gap: () => 1 }),
    step("the wall", 8, 1, { wall: t.wall, clap: t.clap, hats: t.hats, low: t.low, ghost: OFF, gap: GONE }), step("somebody", 8, 1, { ghost: ON, bell: t.bell }), step("no wall", 8, 0.88, { wall: OFF, hook: OFF, whisper: t.whisper }),
    step("room", 8, 0.36, { kick: OFF, clap: OFF, hats: OFF, low: OFF, whisper: OFF, bell: OFF, hook: t.hook, wall: ({ wall }) => lid(wall, 0.12, 0.35), air: () => hits({ rise: "x" }, 32), gap: () => 2 }),
    step("the wall", 8, 1, { kick: ON, clap: ON, hats: ON, low: ON, wall: t.wall, hook: t.hook2, ghost: OFF, air: () => hits({ boom: "x", fall: "x" }, 32), gap: GONE }), step("all of it", 8, 1, { ghost: ON, bell: ON }),
    step("no floor", 4, 0.5, { kick: OFF, low: OFF, clap: OFF, ghost: OFF }), step("again", 8, 1, { kick: ON, low: ON, clap: ON, hook: t.hook, ghost: ON }), step("four notes", 4, 0.32, { kick: GONE, clap: GONE, hats: GONE, low: GONE, wall: GONE, bell: GONE, air: GONE, whisper: GONE }),
  ],
  // The wall is there from the start, behind a door.
  (t) => [
    step("behind a door", 4, 0.45, { way: t.way, wall: ({ way }) => lid(way, 0.15, 0.3), kick: t.kick }), step("closer", 4, 0.6, { hook: t.hook, wall: ({ way }) => lid(way, 0.3, 0.6), gap: () => 1 }),
    step("open", 8, 1, { wall: t.wall, low: t.low, clap: t.clap, hats: t.hats, gap: GONE }), step("she", 8, 1, { ghost: t.ghost }), step("under it", 8, 0.88, { wall: OFF, whisper: t.whisper, hook: OFF, bell: t.bell }),
    step("alone", 8, 0.35, { kick: OFF, low: OFF, clap: OFF, hats: OFF, whisper: OFF, hook: t.hook2, bell: ON, ghost: OFF, gap: () => 2 }), step("open", 8, 1, { kick: ON, low: ON, clap: ON, hats: ON, wall: t.wall, hook: t.hook, bell: OFF, air: () => hits({ boom: "x", fall: "x" }, 32), gap: GONE }),
    step("all of it", 8, 1, { hook: t.hook2, ghost: ON, bell: ON }), step("hats", 4, 0.75, { wall: OFF, kick: OFF, low: OFF, gap: () => 1 }), step("once more", 8, 1, { wall: ON, kick: ON, low: ON, gap: GONE }), step("door", 4, 0.32, { wall: ({ way }) => lid(way, 0.4, 0.08), kick: GONE, low: GONE, clap: GONE, hats: GONE, bell: GONE, air: GONE, ghost: GONE, whisper: GONE }),
  ],
  // Hats and a whisper; it hits early and hard.
  (t) => [
    step("who is there", 4, 0.5, { way: t.way, hats: t.hats, whisper: t.whisper, hook: t.hook, gap: () => 1 }), step("hit", 8, 1, { kick: t.kick, clap: t.clap, low: t.low, wall: t.wall, whisper: OFF, gap: GONE }),
    step("two voices", 8, 1, { ghost: t.ghost, hats: ({ hats }) => every(2, hats, (x) => x.fast(2).loop(x.len)) }), step("floor", 8, 0.88, { wall: OFF, ghost: OFF, whisper: ON, bell: t.bell, hats: t.hats }),
    step("church", 8, 0.36, { kick: OFF, clap: OFF, low: OFF, hats: OFF, whisper: OFF, hook: OFF, ghost: ON, wall: ({ wall }) => lid(wall, 0.1, 0.3), air: () => hits({ rise: "x" }, 32), gap: () => 2 }),
    step("hit", 8, 1, { kick: ON, clap: ON, low: ON, hats: ON, wall: t.wall, hook: t.hook2, bell: OFF, ghost: OFF, air: () => hits({ boom: "x", fall: "x" }, 32), gap: GONE }), step("all of it", 8, 1, { ghost: ON, bell: ON, whisper: ON }), step("less", 4, 0.5, { kick: OFF, low: OFF, clap: OFF, whisper: OFF, gap: () => 1 }),
    step("last", 8, 1, { kick: ON, low: ON, clap: ON, hook: t.hook, gap: GONE }), step("gone", 4, 0.3, { kick: GONE, clap: GONE, low: GONE, hats: GONE, wall: GONE, hook: GONE, whisper: GONE, air: GONE }),
  ],
];

export function track(rand) {
  const n = Number(/(\d+)$/.exec(rand.seed)?.[1] ?? 1) - 1, t = { ...TRACKS[n % TRACKS.length] }, again = Math.floor(n / TRACKS.length);
  t.wall = [({ way }) => way.loud(0.95), ({ way }) => way.struck("X-----X-----X---").short(0.9), ({ way }) => way.struck("x-x-x-x-x-x-x-x-").short(0.7)][(n + again) % 3];
  t.whisper = () => notes`-:12 1:2@whisper 1:2@whisper`; t.bell = () => notes`1:16`;
  const about = {
    title: t.title, kind: "witch house", bpm: t.bpm + (again ? rand.int(-5, 5) : 0), key: t.keys[again % 2],
    players: {
      kick: drums(t.kit, { level: -1.5, press: 0.1, room: -20 }), clap: drums(t.kit === "dusty" ? "tight" : t.kit, { level: -4, press: 0.2, room: -9 }), hats: drums("tight", { level: -8, room: -18, pan: 0.15 }),
      low: sub808({ octave: t.deep ?? 1, level: -4.5, drive: 3.2, ring: 2.4, glide: 0.13, duck: { by: "kick", under: 140, much: 0.6 } }), wall: supersaw({ level: -7, octave: 4, detune: 0.65, open: t.open, duck: 0.65, cut: 160, room: -12, attack: 0.02, release: 0.3 }),
      hook: t.lead(), ghost: t.other(), whisper: witch({ level: -3, octave: 4, room: -9, echo: -8, words: t.says }), bell: t.toll(), air: sweeps({ level: -9 }),
    },
    desk: { room: room({ seconds: t.tall[0], size: t.tall[1], dark: t.tall[2], over: 200 }), echo: echo({ beats: 3 / 2, again: 0.45, dark: 0.7, into: "room" }) },
    master: { loud: 0.5, top: -2 },
  };
  return set(about, PLANS[(t.plan + again) % PLANS.length](t), ORDER);
}
export default (rand) => play(track(rand));
