// Black metal: programs. Each stands on something that happens in it and that nobody wrote: feet that fall together, one who hears and one who does not, a tarn that remembers.
import { genre } from "../ghost/song.js";
import endless from "../ghost/endless/black-metal.js";
import procession from "./black-metal/procession.js";

/**
 * Karl hears nobody: he plays in steps of 7/4 and believes they are two beats. Mrs Lind hears everybody: she has the riff by ear, and where he strikes she strikes with him, so that it was meant.
 * Before she comes there is no bass. Thrown in with the first bar, and over in the middle of a line.
 */
const cellar = (bars, why, { bpm = 208, heat = 0.8, chords = ["2"], raised = false, step = "7/4", karl = null, lind = false, cry = null, voice = "fry", beat = "slow", soft = "", hush = 0, drop = false } = {}) => {
  const riff = chords.map((x) => `...both(${x === "2" ? "" : x})`).join(", "), off = [karl === null && "karl", soft === "out" && "wall", lind === null && "lind"].filter(Boolean), quiet = typeof soft === "number" ? `.level(${soft})` : "";
  const rows = [`// two chords and a cellar
const bpm = ${bpm}
const key = "f# phrygian"
const heat = ${heat}
const hall = room({ seconds: 0.7, dark: 0.55 })

const both = (last = 2) =>
  [[1, 1], [1, 1/2], [2, 1/2], ${raised ? "[3, 1], [2, 1]" : "[1, 1], [0, 1]"},
   [1, 1], [3, 1], [last, 2]]
const riff = [${riff}]
const sting = [12, 13, 12, 11, 12, 14, 13, 13]
function* solo() {
  for (let i = 0;; i++)
    yield show("la la", [sting[i % 8] + turn, step])
}`];
  if (lind !== false) rows.push(`function* ears() {
  for (;;) {
    const his = karl.speaks() ? karl.at() : null
    yield show(his === null ? "riff" : "karl!", [
      his === null ? wall.at() - 4
        : (his - 1) % 7 + 8, 1/4,
      his === null ? soft(0.7) : hard])
  }
}`);
  rows.push(`
const turn = ${karl?.turn ?? 0}, step = ${step}
const wall = guitar("crunch", { octave: 2 })
  .play(riff.map(([n, b]) => [[n, n + 4], b]))${quiet ? `\n  ${quiet}` : ""}
const karl = guitar("fuzz", { octave: 3 })
  .play(solo()).pick()${karl?.more ?? ""}`);
  if (lind !== false) rows.push("const lind = bass({ octave: 1, grit: 0.9 })\n  .play(ears())\nconst shelf = sub808().play(riff)");
  if (cry) rows.push(`const shout = (what, then) =>
  [[what, 1], [rest, 1], [what, 1], [rest, 1],
   [then, 3], [rest, 1]]
const cry = scream("${voice}")
  .play(${cry.map((x) => `shout(${x})`).join(", ")})${quiet}`);
  const beats = { slow: ".kick([0, 4, 8, 12, 14])\n  .snare([2, 6, 10, 14])\n  .china(n => n % 4 === 0)", blast: ".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)\n  .crash(n => n % 4 === 0)", walk: ".kick([0, 6, 8, 14])\n  .snare([4, 12])\n  .china(n => n % 4 === 0)", knock: ".kick([0, 10, 12])", crawl: ".kick([0, 8, 10])\n  .snare([8])\n  .china(n => n % 4 === 0)", all: ".kick(n => true)\n  .snare(n => n % 2 === 0)\n  .crash(n => n % 4 === 0)" };
  if (beat) rows.push(`const beat = drums("break")\n  ${beats[beat]}${quiet ? `\n  ${quiet}` : ""}`);
  if (soft === "out" && lind) off.push("shelf");
  if (off.length) rows.push(off.map((x) => `${x}.stop()`).join("\n"));
  if (hush) rows.push(`hush(${hush})`);
  return { bars, why, drop, text: rows.join("\n") };
};
const before = { soft: -7 }, full = { heat: 1, lind: true }, vote = ["4", "6"];
const KARL = [
  cellar(4, "no intro. the neighbours are asleep", { ...before, drop: true }),
  cellar(4, "they were asleep", { ...before, cry: ["1, 2", "1, 3"] }),
  cellar(4, "karl has bought a pedal", { ...before, karl: { more: ".level(-9)" }, beat: "blast" }),
  cellar(4, "karl has turned the pedal", { ...before, karl: { turn: 3, more: ".level(-8)" }, beat: "blast" }),
  cellar(4, "we have told karl. karl has the pedal on", { ...before, karl: { turn: 3, more: ".level(-8)" }, cry: ["1, 2", "1, 3"], beat: "walk" }),
  cellar(4, "a third chord. there was a vote", { ...before, chords: vote, cry: ["1, 4", "3, 6"], beat: "walk" }),
  cellar(2, "the fuse", { heat: 0.4, soft: "out", beat: null, hush: 7 }),
  cellar(4, "one candle. karl can not see his pedal", { heat: 0.45, soft: "out", karl: { more: "\n  .filter(0.4).level(-16)" }, beat: null }),
  cellar(2, "mrs lind from the second floor is at the door", { heat: 0.45, soft: "out", karl: { more: "\n  .filter(0.4).level(-16)" }, beat: "knock" }),
  cellar(4, "she has a bass. she listens to karl for a while", { heat: 0.5, soft: "out", lind: true, karl: { more: "\n  .filter(0.4).level(-16)" }, beat: null }),
  cellar(1, "she", { heat: 0.4, soft: "out", lind: null, beat: null, hush: 3 }),
  cellar(8, "is so much better than karl", { ...full, drop: true }),
  cellar(4, "and she can scream", { ...full, cry: ["3, 4", "3, 5"], voice: "shriek" }),
  cellar(4, "crawl. her idea", { ...full, bpm: 112, cry: ["3, 4", "3, 5"], voice: "shriek", beat: "crawl" }),
  cellar(4, "plaster", { ...full, bpm: 112, karl: {}, beat: "crawl" }),
  cellar(8, "whatever karl hits, she hits it with him. now it was meant", { ...full, bpm: 214, karl: {}, beat: "all" }),
  cellar(4, "karl thinks that is him", { ...full, bpm: 214, karl: { turn: 3 }, cry: ["3, 4", "3, 5"], voice: "shriek", beat: "all" }),
  cellar(4, "all three chords, all three of us, and karl", { ...full, bpm: 214, chords: vote, karl: {} }),
  cellar(4, "they are knocking on the ceiling. on ours", { ...full, bpm: 214, heat: 0.7, chords: vote, raised: true, soft: -10, beat: "walk" }),
  cellar(4, "for four bars karl is right. nobody says anything", { ...full, bpm: 214, chords: vote, karl: {}, step: "2", drop: true }),
  cellar(4, "faster than we can", { ...full, bpm: 236, karl: { turn: 3 }, beat: "all" }),
];
KARL.push({ bars: 3, unfinished: true, why: "and the best thing about it is that we never", text: KARL.at(-1).text.split("\n").slice(0, 8).join("\n").replace(/ \[1, 1\], \[0, 1\],$/, "") });
const CELLAR = { title: "two chords and a cellar", code: KARL[0].text, commits: KARL };

/**
 * A moon that is itself and its own mirror image, over and over (`face`), and a tarn that lives: it hears the moon and plays it upside down about the waterline. What it has seen it keeps.
 * So when the moon is reverted it still reflects; and water that has never seen one is silent. `water` is where the waterline lies.
 */
const night = (bars, why, { heat = 1, bpm = 190, key = "bb minor", moon = 2, over = 0, water = 5, tarn = null, shore = true, her = null, cry = false, beat = "blast", soft = null, hush = 0, drop = false } = {}) => {
  const level = soft === null ? "" : `.level(${soft})`, rows = [`// revert the moon
const bpm = ${bpm}
const key = "${key}"
const heat = ${heat}
const hall = room({ seconds: 2.2, dark: 0.35 })
`];
  if (moon !== null || her) rows.push(`const wet = line =>
  line.map(([n, b]) => [2 * water - n, b])
const face = n => n < 1
  ? [[5, 2], [3, 1], [4, 1], [5, 3], [8, 1]]
  : [...face(n - 1), ...wet(face(n - 1))]`);
  rows.push(`const water = ${water}`);
  if (tarn) rows.push(`function* depth(seen = []) {
  for (let i = 0;; i++) {
    const is = moon?.at() ?? null
    if (is !== null) seen.push(is)
    const now = is ?? seen[i % seen.length] ?? null
    yield show(is === null ? "remembers" : "sees",
      [now === null ? rest : 2 * water - now, 1/2])
  }
}`);
  rows.push(moon === null ? "const moon = null" : `const moon = guitar("black", { pan: -0.75 })
  .play(${over ? `up(face(${moon}), ${over})` : `face(${moon})`}).pick()${level}`);
  if (tarn) rows.push(`const tarn = ${tarn[0]}\n  .play(depth())${tarn[1] ?? ""}`);
  if (shore) rows.push(`const shore = [1, 1, 6, 6, 3, 3, 0, 0]
const ground = (over = 0) =>
  shore.map(root => [root + over, 4])
const wall = guitar("wall")
  .play(ground()).and(ground(4)).pick()${level}
const low = bass({ octave: 1 })
  .play(ground()).pick(2)${level}
const floor = sub808().play(ground())`);
  if (her) rows.push(`const her = singer("soprano", { octave: 4 })\n  .play(${her}).means("aches")`);
  if (cry) rows.push(`const me = scream("shriek", { octave: 4 })\n  .play([[5, 3], [rest, 5], [6, 3], [rest, 1],\n         [5, 4, bend(-5)]])`);
  const beats = { blast: ".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)\n  .crash(n => n % 4 === 0)", all: ".kick(n => true)\n  .snare(n => n % 2 === 1)\n  .crash(n => n % 4 === 0)", feet: ".kick(face(0))\n  .snare([4, 12])\n  .ride(n => n % 4 === 0)", ride: ".kick(face(0))\n  .ride(n => n % 4 === 0)\n  .level(-10)", heart: ".kick([0])\n  .level(-10)", knock: ".floor(n => n % 8 === 0)", knocks: ".floor(n => n % 2 === 0)", door: ".floor(n => true)", slow: ".kick([0, 6, 10])\n  .snare([8])\n  .crash(n => n % 4 === 0)" };
  if (beat) rows.push(`const beat = drums("blast")\n  ${beats[beat]}`);
  if (hush) rows.push(`hush(${hush})`);
  return { bars, why, drop, text: rows.join("\n") };
};
const WET = ['guitar("cold", { pan: 0.75 })', ".pick()"], DEEP = ["piano({ octave: 4 })"], FAR = ['clean({ octave: 3 })'];
const NIGHT = [
  night(8, "add moon", { heat: 0.5, moon: 1, shore: false, beat: null, soft: -12 }),
  night(8, "add everything it shines on", { drop: true }),
  night(8, "add me, under it", { cry: true }),
  night(4, "add the tarn. it is half a step from the shore", { heat: 0.92, key: "bb phrygian", tarn: WET, beat: "feet" }),
  night(4, "there are two moons now. one is wet", { heat: 0.94, tarn: WET, beat: "blast" }),
  night(4, "she reached in for it", { heat: 0.96, water: 4, tarn: WET, beat: "all" }),
  night(2, 'revert "she reached in for it"', { heat: 0.66, tarn: ["clean({ octave: 3 })"], beat: "ride", soft: -8, shore: false }),
  night(2, 'revert "add the tarn". conflict', { heat: 0.56, tarn: FAR, beat: "ride", soft: -11, shore: false }),
  night(2, 'revert "add me, under it"', { heat: 0.48, tarn: FAR, beat: "heart", soft: -14, shore: false }),
  night(1, 'revert "add moon"', { heat: 0.34, moon: null, shore: false, beat: null, hush: 4 }),
  night(8, "it still reflects", { heat: 0.38, moon: null, tarn: DEEP, shore: false, beat: null }),
  night(4, "there is nothing up there. i checked", { heat: 0.4, moon: null, tarn: FAR, her: "face(1)", shore: false, beat: null }),
  night(4, "force push", { heat: 0.44, moon: null, tarn: FAR, her: "up(face(1), 2)", shore: false, beat: "knock" }),
  night(2, "rejected", { heat: 0.48, moon: null, tarn: FAR, shore: false, beat: "knocks" }),
  night(1, "rejected", { heat: 0.5, moon: null, tarn: FAR, shore: false, beat: "door" }),
  night(1, "who else has this open", { heat: 0.36, moon: null, shore: false, beat: null, hush: 4 }),
  night(8, "moon", { tarn: WET, drop: true }),
  night(8, "i did not write this line", { moon: 3, over: 7, tarn: WET, cry: true }),
  night(8, "or this one. it is in her hand", { moon: 3, over: 7, water: 4, tarn: WET, her: "face(2)", beat: "all" }),
  night(8, "it is very bright. come and see. bring nothing", { bpm: 138, tarn: WET, beat: "slow" }),
  night(4, "the shore is half a step nearer", { heat: 0.46, key: "bb phrygian", moon: null, tarn: FAR, shore: false, beat: "heart" }),
  night(4, "nothing to revert", { heat: 0.34, moon: null, tarn: DEEP, shore: false, beat: null }),
];
const TARN = { title: "revert the moon", code: NIGHT[0].text, commits: NIGHT };

export default genre("black metal", [procession, CELLAR, TARN], {
  endless,
  master: { loud: 1.7, top: -2 },
  house: {
    drums: { level: -5, press: 0.1, room: -24 }, "drums metal": { level: -5, press: 0.15, room: -20 }, "drums hall": { level: -4, press: 0.1, room: -26 }, "drums break": { level: -4, press: 0.3, room: -26 }, "drums wood": { level: -3, press: 0.15, room: -20 },
    guitar: { level: -5, octave: 3, room: -14, cut: 110 }, "guitar cold": { level: -6, octave: 3, room: -14, cut: 110 }, "guitar wall": { level: -9, octave: 2, room: -18, cut: 90 }, "guitar hollow": { level: -7, octave: 3, room: -14, cut: 100 },
    "guitar fuzz": { level: -9, octave: 2, room: -22, cut: 90 }, "guitar crunch": { level: -4.5, octave: 3, room: -20, cut: 90 }, "guitar doom": { level: -8, octave: 2, room: -14, cut: 80 }, "guitar ember": { level: -5, octave: 3, room: -10, cut: 100 }, "guitar lead": { level: -7, octave: 3, room: -8, echo: -14 },
    sub808: { level: -3, octave: 1, drive: 1.8, ring: 0.7, duck: { by: "kick", under: 120, much: 0.3 } },
    bass: { level: -6, octave: 2, grit: 0.5, duck: { by: "kick", under: 120, much: 0.5 } },
    scream: { level: -6, room: -10, echo: -15 }, haze: { level: -10, room: -7 }, monks: { level: -7, octave: 2, room: -7 }, piano: { level: -4, room: -8, echo: -16 }, strings: { level: -7, octave: 3, room: -7 }, violin: { level: -5, room: -6 }, cello: { level: -4, room: -7 },
    nylon: { level: -3, room: -8, echo: -18 }, steel: { level: -7, room: -10, echo: -20 }, clean: { level: -4, room: -7, echo: -14 }, witch: { level: -5 }, organ: { level: -8, room: -6 }, musicbox: { level: -9, room: -8, echo: -14 }, horn: { level: -5, octave: 3, room: -6 }, recorder: { level: -8, room: -8, echo: -16 },
    singer: { level: -5, room: -6, echo: -16 }, choir: { level: -8, octave: 3, room: -6 }, churchbell: { level: -8, room: -5 },
  },
});
