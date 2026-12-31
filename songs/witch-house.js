// Witch house: one great kick, a room to drown in.
import { genre } from "../ghost/song.js";

const ORCHARD = {
  title: "orchard fire",
  code: `
// orchard fire
const bpm = 126
const key = "f minor"
const heat = 1
const hall = room({ seconds: 4.6, dark: 0.52 })
const delay = echo({ beats: 3/4, again: 0.44 })

const pear = (top = 5, end = 1) =>
  [[top, 3], [3, 1], [end, 3], [rest, 1]]
const fall = (from = 5, via = 3, to = 2) =>
  [[from, 3], [via, 1], [to, 2], [3, 1], [2, 1]]
const fruit = bell("dark")
  .play(pear(), fall())
const rows = supersaw()
  .play([1, -1, 3, 0].map(n => chord(n)))

const root = sub808({ drive: 3.7, ring: 2.3 })
  .play([[1, 3, hard], [5, 1, slide], [6, 4]],
        [[3, 3], [1, 1], [2, 2], [2, 2, hard]])
const sparks = (every = 4, last = 3) => n =>
  n === 14 ? roll(last) : n % every === 0
const beat = drums("machine")
  .kick([0, 12, 16, 21, 30])
  .snare([8])
  .hat(sparks())
`,
  commits: [
    { bars: 4, why: "the pears went first", drop: true },
    { bars: 4, why: "then the ladders", change: [["pear(), fall()", "pear(8), fall()"], ["0, 12, 16", "0, 6, 12, 16"], ['bell("dark")', 'bell("glass")']] },
    { bars: 4, why: "dad ran out in his good suit", change: [["pear(8)", "pear()"]], add: `
const dad = voice("oh", { octave: 3 })
  .play([[rest, 4], [3, 2], [1, 2]],
        [[rest, 4], [4, 2], [2, 2]])` },
    { bars: 4, why: "to save the scarecrow", change: [["heat = 1", "heat = 0.55"]], add: "rows.stop()\nfruit.stop()\nbeat.level(-6)\nroot.level(-7)" },
    { bars: 4, why: "they wore the same size", add: `const straw = strings("cello")
  .play(pear(5, 3), fall())` },
    { bars: 2, why: "we had one hose", change: [["pear(5, 3)", "pear(5, 1)"], ["sparks()", "sparks(2, 6)"], ["beat.level(-6)", "beat.level(-10)"], ["root.level(-7)", "root.stop()"]] },
    { bars: 2, why: "it came up short", change: [["beat.level(-10)", "beat.stop()"]], add: "dad.stop()\nhush(2)" },
    { bars: 4, why: "the wind changed", drop: true, change: [["rows.stop()\nfruit.stop()\nbeat.stop()\nroot.stop()", ""], ["hush(2)", ""], ["heat = 0.55", "heat = 1"], ["[from, 3], [via, 1]", "[from, 2], [via, 2]"], ["sparks(2, 6)", "sparks(2)"]] },
    { bars: 4, why: "every pear a little sun", change: [["pear(), fall()", "pear(), fall(8, 5, 4)"]] },
    { bars: 4, why: "i saw two men running", change: [["dad.stop()", ""], ["pear(5, 1)", "pear(5, 3)"], ["snare([8])", "snare([8, 24, 27, 30])"]] },
    { bars: 2, why: "one fell", change: [["heat = 1", "heat = 0.42"], ["fall(8, 5, 4)", "fall()"]], add: "dad.stop()\nstraw.stop()\nbeat.stop()\nroot.stop()\nrows.filter(t => 0.9 - 0.7 * t)" },
    { bars: 2, why: "one kept going", change: [["rows.filter(t => 0.9 - 0.7 * t)", "rows.stop()"], ["pear(), fall()", "pear(8), pear(5)"]] },
    { bars: 4, why: "the county sent a man", change: [["straw.stop()", "fruit.stop()"], ["pear(5, 3)", "pear()"]] },
    { bars: 4, why: "he wanted a figure", change: [["dad.stop()", ""], ["pear(), fall()", "pear(5, 3), fall(5, 4, 2)"]] },
    { bars: 2, why: "mum gave him one", change: [["fruit.stop()", "fruit.stop()\nstraw.stop()"], ["[rest, 4], [3, 2], [1, 2]", "[1, 5], [rest, 3]"]], add: "hush(3)" },
    { bars: 4, why: "six acres", drop: true, change: [["fruit.stop()\nstraw.stop()\nbeat.stop()\nroot.stop()\nrows.stop()\nhush(3)", "dad.stop()\nstraw.stop()"], ["heat = 0.42", "heat = 1"], ["[from, 2], [via, 2]", "[from, 3], [via, 1]"], ["pear(8), pear(5)", "pear(), fall(8, 5, 4)"]] },
    { bars: 4, why: "a shed", change: [["straw.stop()", ""], ["[2, 2], [2, 2, hard]", "[2, 3], [5, 1, slide]"]] },
    { bars: 4, why: "two hundred trees", change: [["sparks(2)", "sparks(2, 8)"], ["pear(), fall(8", "pear(8), fall(8"], ["supersaw()", "supersaw({ detune: 0.85 })"]] },
    { bars: 4, why: "one good suit", change: [["heat = 1", "heat = 0.4"], ["dad.stop()", "root.stop()\nbeat.stop()\nrows.stop()"], ["[[1, 5], [rest, 3]],\n        [[rest, 4], [4, 2], [2, 2]]", "pear(), fall()"]] },
    { bars: 4, why: "she still sets a place", change: [["pear(), fall()", "pear(), pear(5, 1)"]], add: "fruit.stop()\nstraw.stop()" },
    { bars: 2, why: "for whichever one it was", change: [["straw.stop()", "dad.stop()"], ["pear(5, 3), fall(5, 4, 2)", "pear()"]] },
  ],
};

const MIRROR = {
  title: "mirror lake",
  code: `
// mirror lake
const bpm = 92
const key = "e minor"
const heat = 0.41
const hall = room({ seconds: 6.2, dark: 0.66 })
const delay = echo({ beats: 3/2, again: 0.45 })

const face = (top = 8, foot = 3) =>
  [[top, 2], [7, 1], [5, 1], [foot, 4]]
const lake = (back = 7, end = 5) =>
  [[rest, 1], [3, 1], [5, 2], [back, 3], [end, 1]]
const sky = flute({ octave: 4 })
  .play(face(), lake())
  .means("aches")
`,
  commits: [
    { bars: 4, why: "the lake was flat enough to shave in" },
    { bars: 4, why: "so i did", change: [["lake()", "lake(7, 2)"]], add: `const rain = drums("tight")
  .hat(n => n % 8 === 3 || n % 8 === 6)` },
    { bars: 4, why: "he used his left hand", change: [["heat = 0.41", "heat = 0.55"]], add: `
const him = strings("cello")
  .play(face(5, 1), lake(5, 2))
const oar = drums("wide")
  .kick([0, 14, 22])
  .snare((n, bar) => n === 8 && (bar % 2 ? 0.6 : 1))
  .level(-6)
const deep = reese({ drive: 2.2, open: 380 })
  .play([[1, 7], [rest, 1], [1, 5], [5, 3]])
  .level(-9)` },
    { bars: 4, why: "i used my right", change: [["face(), lake(7, 2)", "face(10, 5), lake()"], ["n % 8 === 3 || n % 8 === 6", "n % 8 % 3 === 0"]] },
    { bars: 4, why: "i nicked my chin", change: [["face(5, 1), lake(5, 2)", "face(), lake(7, 2)"], ["0, 14, 22", "0, 2"], ["heat = 0.55", "heat = 0.41"]], add: "rain.stop()\ndeep.stop()\nsky.stop()" },
    { bars: 2, why: "he didn't", change: [["face(), lake(7, 2)", "face(5, 1)"]], add: "oar.stop()\nhush(2)" },
    { bars: 4, why: "i threw a stone", drop: true, change: [["rain.stop()\ndeep.stop()\nsky.stop()\noar.stop()\nhush(2)", ""], ["  .level(-6)", ""], ["  .level(-9)", ""], ["kick([0, 2])", "kick([0, 10, 14, 16, 22])"], ["face(10, 5)", "face()"], ["heat = 0.41", "heat = 1"]], add: `const rings = supersaw()
  .play([1, 3, 1, 5].map(n => chord(n)))` },
    { bars: 4, why: "his mouth went wide", change: [["face(5, 1)", "face(8, 1), lake(9, 5)"], ["[1, 7], [rest, 1], [1, 5], [5, 3]", "[1, 3], [5, 1], [3, 4], [1, 4], [5, 4]"]] },
    { bars: 4, why: "a hundred little mouths", change: [["n % 8 % 3 === 0", "n % 4 === 2 ? roll(3) : n % 4 === 0"], ["face(), lake()", "face(10, 5), lake(9, 7)"]] },
    { bars: 4, why: "then one", change: [["face(8, 1), lake(9, 5)", "face(), lake()"], ["heat = 1", "heat = 0.39"]], add: "oar.stop()\ndeep.stop()\nrings.stop()\nsky.stop()\nrain.stop()" },
    { bars: 2, why: "he bent down", change: [["face(), lake()", "face(5, 1)"], ["bpm = 92", "bpm = 84"]] },
    { bars: 2, why: "so i bent down", change: [["sky.stop()", ""], ["face(10, 5), lake(9, 7)", "face(5, 1)"], ["bpm = 84", "bpm = 76"]] },
    { bars: 4, why: "we stayed that way", change: [["face(5, 1))\n  .means", "face(), lake(5, 3))\n  .echo(-7)\n  .means"]], add: "him.stop()" },
    { bars: 2, why: "until i saw his hand", change: [["him.stop()", "sky.stop()"], ["face(5, 1)", "lake(7, 2)"], ["bpm = 76", "bpm = 92"]], add: "hush(2)" },
    { bars: 4, why: "he threw it back", drop: true, change: [["oar.stop()\ndeep.stop()\nrings.stop()\nrain.stop()\nsky.stop()\nhush(2)", ""], ["  .echo(-7)", ""], ["face(), lake(5, 3)", "lake(), face()"], ["lake(7, 2)", "lake(5, 2), face(5, 1)"], ["[top, 2], [7, 1], [5, 1]", "[5, 1], [7, 1], [top, 2]"], ["1, 3, 1, 5", "1, 5, 1, 3"], ["[1, 3], [5, 1], [3, 4], [1, 4], [5, 4]", "[1, 4], [5, 4], [1, 4], [3, 4]"], ["heat = 0.39", "heat = 1"]] },
    { bars: 4, why: "i heard it hit", change: [["lake(), face()", "lake(9, 5), face()"], ["(n, bar) => n === 8 && (bar % 2 ? 0.6 : 1)", "[8, 24, 26]"]] },
    { bars: 4, why: "i saw him stand", change: [["lake(5, 2), face(5, 1)", "lake(), face(10, 8)"], ["n % 4 === 2 ? roll(3) : n % 4 === 0", "n % 4 === 2"]] },
    { bars: 4, why: "i watched him walk away", change: [["heat = 1", "heat = 0.4"]], add: "deep.stop()\noar.stop()\nrings.stop()\nrain.stop()\nsky.stop()\nhim.level(t => -8 - 11 * t)" },
    { bars: 2, why: "i tried", change: [["sky.stop()", "him.stop()"], ["lake(9, 5), face()", "lake(7, 2)"]] },
    { bars: 2, why: "there was no bottom", change: [["lake(7, 2)", "lake(5, 1)"]], add: "sky.filter(t => 0.8 - 0.62 * t)" },
  ],
};

export default genre("witch house", [ORCHARD, MIRROR], {
  master: { loud: 0.5, top: -1 },
  house: {
    drums: { level: -3, press: 0.1, room: -18 }, "drums tight": { level: -9, press: 0, room: -20 }, "drums gabber": { level: -5, press: 0, room: -18 }, "drums machine": { press: 0.2, room: -16 },
    sub808: { level: -4, duck: 0.8 }, reese: { level: -6, duck: 0.85 }, wobble: { level: -5, duck: 0.8 },
    supersaw: { level: -9, octave: 4, detune: 0.65, open: 3200, attack: 0.05, release: 0.4, duck: 0.65, cut: 160, room: -12 },
    "bell glass": { level: -5, octave: 5, room: -7, echo: -14 }, "bell dark": { level: -5, octave: 4, room: -8, echo: -14 },
    voice: { level: -7, room: -8, echo: -14 }, strings: { level: -9, octave: 3, room: -7 }, flute: { level: -6, room: -7, echo: -12 },
  },
});
