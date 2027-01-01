// Witch house: one great kick, a room to drown in.
import endless from "../ghost/endless/witch-house.js";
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
    { bars: 2, why: "one fell", change: [["heat = 1", "heat = 0.42"], ["fall(8, 5, 4)", "fall()"]], add: "dad.stop()\nstraw.stop()\nbeat.stop()\nroot.stop()\nrows.filter(t => 0.9 - 0.7 * t)\nfruit.level(0)" },
    { bars: 2, why: "one kept going", change: [["rows.filter(t => 0.9 - 0.7 * t)", "rows.stop()"], ["pear(), fall()", "pear(8), pear(5)"]] },
    { bars: 4, why: "the county sent a man", change: [["strings(\"cello\")", "strings(\"cello\").level(1)"], ["straw.stop()", "fruit.stop()"], ["pear(5, 3)", "pear()"]] },
    { bars: 4, why: "he wanted a figure", change: [["dad.stop()", ""], ["pear(), fall()", "pear(5, 3), fall(5, 4, 2)"]] },
    { bars: 2, why: "mum gave him one", change: [["fruit.stop()", "fruit.stop()\nstraw.stop()"], ["[rest, 4], [3, 2], [1, 2]", "[1, 5], [rest, 3]"]], add: "dad.level(-16)\nhush(5)" },
    { bars: 4, why: "six acres", drop: true, change: [["fruit.level(0)", ""], ["fruit.stop()\nstraw.stop()\nbeat.stop()\nroot.stop()\nrows.stop()", "dad.stop()\nstraw.stop()"], ["dad.level(-16)\nhush(5)", ""], ["heat = 0.42", "heat = 1"], ["[from, 2], [via, 2]", "[from, 3], [via, 1]"], ["pear(8), pear(5)", "pear(), fall(8, 5, 4)"]] },
    { bars: 4, why: "a shed", change: [["straw.stop()", ""], ["[2, 2], [2, 2, hard]", "[2, 3], [5, 1, slide]"]] },
    { bars: 4, why: "two hundred trees", change: [["sparks(2)", "sparks(2, 8)"], ["pear(), fall(8", "pear(8), fall(8"], ["supersaw()", "supersaw({ detune: 0.85 })"]] },
    { bars: 4, why: "one good suit", change: [["heat = 1", "heat = 0.4"], ["dad.stop()", "root.stop()\nbeat.stop()\nrows.stop()"], ["[[1, 5], [rest, 3]],\n        [[rest, 4], [4, 2], [2, 2]]", "pear(), fall()"]] },
    { bars: 4, why: "she still sets a place", change: [["pear(), fall()", "pear(), pear(5, 1)"]], add: "fruit.stop()\nstraw.stop()\ndad.level(1)" },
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
    { bars: 4, why: "then one", change: [["face(8, 1), lake(9, 5)", "face(), lake()"], ["heat = 1", "heat = 0.39"]], add: "oar.stop()\ndeep.stop()\nrings.stop()\nsky.stop()\nrain.stop()\nhim.level(1)" },
    { bars: 2, why: "he bent down", change: [["face(), lake()", "face(5, 1)"], ["bpm = 92", "bpm = 84"]] },
    { bars: 2, why: "so i bent down", change: [["sky.stop()", ""], ["face(10, 5), lake(9, 7)", "face(5, 1)"], ["bpm = 84", "bpm = 76"]] },
    { bars: 4, why: "we stayed that way", change: [["face(5, 1))\n  .means", "face(), lake(5, 3))\n  .echo(-7)\n  .means"]], add: "him.stop()" },
    { bars: 2, why: "until i saw his hand", change: [["him.level(1)", "him.level(-18)"], ["him.stop()", "sky.stop()"], ["face(5, 1)", "lake(7, 2)"], ["bpm = 76", "bpm = 92"]], add: "hush(5)" },
    { bars: 4, why: "he threw it back", drop: true, change: [["him.level(-18)", ""], ["oar.stop()\ndeep.stop()\nrings.stop()\nrain.stop()", ""], ["sky.stop()\nhush(5)", ""], ["  .echo(-7)", ""], ["face(), lake(5, 3)", "lake(), face()"], ["lake(7, 2)", "lake(5, 2), face(5, 1)"], ["[top, 2], [7, 1], [5, 1]", "[5, 1], [7, 1], [top, 2]"], ["1, 3, 1, 5", "1, 5, 1, 3"], ["[1, 3], [5, 1], [3, 4], [1, 4], [5, 4]", "[1, 4], [5, 4], [1, 4], [3, 4]"], ["heat = 0.39", "heat = 1"]] },
    { bars: 4, why: "i heard it hit", change: [["lake(), face()", "lake(9, 5), face()"], ["(n, bar) => n === 8 && (bar % 2 ? 0.6 : 1)", "[8, 24, 26]"]] },
    { bars: 4, why: "i saw him stand", change: [["lake(5, 2), face(5, 1)", "lake(), face(10, 8)"], ["n % 4 === 2 ? roll(3) : n % 4 === 0", "n % 4 === 2"]] },
    { bars: 4, why: "i watched him walk away", change: [["heat = 1", "heat = 0.4"]], add: "deep.stop()\noar.stop()\nrings.stop()\nrain.stop()\nsky.stop()\nhim.level(t => 1 - 7 * t)" },
    { bars: 2, why: "i tried", change: [["sky.stop()", "him.stop()"], ["lake(9, 5), face()", "lake(7, 2)"]] },
    { bars: 2, why: "there was no bottom", change: [["lake(7, 2)", "lake(5, 1)"]], add: "sky.filter(t => 0.8 - 0.62 * t)" },
  ],
};

const MILE = {
  title: "mile zero",
  code: `
// mile zero
const bpm = 136
const key = "g minor"
const heat = 0.55
const hall = room({ seconds: 2.4, dark: 0.54 })
const delay = echo({ beats: 3/8, again: 0.46 })

const curve = (to = 8, turn = 6) =>
  [[5, 2], [to, 2], [turn, 3], [4, 1]]
const home = (from = 5, sign = 8, end = 7) =>
  [[from, 2], [sign, 2], [end, 4]]
const lights = lead({ shape: "square", octave: 4 })
  .play(curve(), home())
  .filter(t => 0.24 + t * 0.56)

const road = drums("gabber")
  .kick([0, 8, 14, 16, 20])
  .level(-8)
const lines = drums("tight")
  .hat(n => n % 8 % 3 === 0)
`,
  commits: [
    { bars: 4, why: "i took the coast road" },
    { bars: 4, why: "he sat in the back", change: [["curve()", "curve(7)"]], add: `road.snare([8])
const fare = witch({ octave: 3 })
  .play([[rest, 6], [1, 2], [rest, 5], [2, 3]])` },
    { bars: 2, why: "where to", change: [["curve(7)", "curve(5, 4)"], ["heat = 0.55", "heat = 0.42"]], add: "road.stop()\nlines.stop()" },
    { bars: 1, why: "straight on", add: "fare.stop()\nlights.stop()\nhush(2)" },
    { bars: 4, why: "mile zero", drop: true, change: [["road.stop()\nlines.stop()\nfare.stop()\nlights.stop()\nhush(2)", "fare.stop()"], ["curve(5, 4)", "curve()"], ["  .filter(t => 0.24 + t * 0.56)", ""], ["  .level(-8)", ""], ["heat = 0.42", "heat = 1"]], add: `
const motor = wobble("deep", {
  into: ["growl", "horn"]
})
  .play([[1, 80]])
  .rate(t => 1/4 + 4 * t * Math.sin(t * 12) ** 2)
  .into(t => 1 - Math.cos(t * 6 * Math.PI))` },
    { bars: 4, why: "mile nine", change: [["home()", "home(5, 10, 9)"], ["n % 8 % 3 === 0", "n % 2 === 0"]], add: `const sea = supersaw({ octave: 3 })
  .play([1, 4, 1, 0].map(n => chord(n)))` },
    { bars: 4, why: "mile thirty", change: [["0, 8, 14, 16, 20", "0, 4, 8, 14, 16, 20, 24"], ["fare.stop()", ""]] },
    { bars: 4, why: "mile thirty", change: [["[[rest, 6], [1, 2], [rest, 5], [2, 3]]", "curve(), home()"]], add: "lights.stop()" },
    { bars: 4, why: "mile thirty", change: [["lights.stop()", ""], ["home(5, 10, 9)", "home(8, 10, 9)"], ["[end, 4]", "[end, 3], [7, 1]"], ["n % 2 === 0", "n > 13 ? roll(6) : n % 2 === 0"]] },
    { bars: 4, why: "i pulled over", change: [["bpm = 136", "bpm = 98"], ["heat = 1", "heat = 0.4"]], add: "motor.stop()\nroad.stop()\nlines.stop()\nsea.stop()" },
    { bars: 4, why: "he paid the exact fare", change: [["[end, 3], [7, 1]", "[end, 4]"]], add: `fare.stop()
lights.stop()
const coins = vibraphone({ octave: 5 })
  .play(curve(7, 5), home())` },
    { bars: 2, why: "and got out on the left", change: [["curve(7, 5)", "curve(5, 4)"], ["bpm = 98", "bpm = 110"]], add: "coins.pan(t => -0.8 * t)" },
    { bars: 2, why: "there's no left here", change: [["curve(5, 4), home()", "curve(), home(5, 7, 2)"], ["bpm = 110", "bpm = 122"]], add: "coins.echo(-6)\nhush(2)" },
    { bars: 4, why: "just sea", drop: true, change: [["motor.stop()\nroad.stop()\nlines.stop()\nsea.stop()\nfare.stop()\nlights.stop()", "fare.stop()"], ["coins.pan(t => -0.8 * t)", ""], ["coins.echo(-6)\nhush(2)", "coins.stop()"], ["[1, 80]", "[1, 6], [4, 2], [1, 4], [0, 4]"], ["bpm = 122", "bpm = 136"], ["heat = 0.4", "heat = 1"], ["curve(), home(8", "curve(8, 8), home(8"]] },
    { bars: 4, why: "i drove home fast", change: [["curve(8, 8), home(8, 10, 9)", "curve(), home()"], ["[0, 4, 8, 14, 16, 20, 24]", "n => n % 4 === 0"], ["bpm = 136", "bpm = 144"]] },
    { bars: 4, why: "the meter was still running", change: [["coins.stop()", "road.rim([2, 6, 10, 14])"], ["home(5, 7, 2)", "home(5, 10, 9)"]] },
    { bars: 4, why: "i hit it twice", change: [["snare([8])", "snare([8, 10]).level(-8)"], ["heat = 1", "heat = 0.56"]], add: "sea.stop()\nlights.stop()" },
    { bars: 2, why: "it cleared", change: [["n > 13 ? roll(6) : n % 2 === 0", "n % 8 % 3 === 0"], ["heat = 0.56", "heat = 0.41"]], add: "motor.stop()\nroad.stop()\ncoins.stop()\nlines.level(4)" },
    { bars: 2, why: "then a little cough", change: [["fare.stop()", ""], ["bpm = 144", "bpm = 136"], ["witch({ octave: 3 })\n  .play(curve(), home())", "witch({ octave: 3 }).level(1)\n  .play([[rest, 3], [1, 1], [rest, 4]])"]] },
    { bars: 4, why: "where to", change: [["lights.stop()", "lines.stop()"], ["curve(), home()", "curve(), home(5, 7, 2)"]], add: "hush(2)" },
    { bars: 1, why: "mile zero", drop: true, change: [["lines.level(4)", ""], ["sea.stop()\nlines.stop()\nmotor.stop()\nroad.stop()\ncoins.stop()", ""], ["hush(2)", "coins.stop()\nfare.stop()"], [".level(-8)", ""], ["heat = 0.41", "heat = 1"]] },
  ],
};

const CHINA = {
  title: "bone china",
  code: `
// bone china
const bpm = 114
const key = "f# minor"
const heat = 0.46
const hall = room({ seconds: 3, dark: 0.32 })
const delay = echo({ beats: 3/4, again: 0.42 })

const tea = (end = 4, high = 3) =>
  [[rest, 2], [high, 1], [1, 1], [end, 3], [1, 1]]
const cups = musicbox({ octave: 5 })
  .play(tea(), tea(2))
const spoon = drums("tight")
  .hat([0, 8, 11, 16, 21, 24, 30])
`,
  commits: [
    { bars: 4, why: "we divided the house on sunday" },
    { bars: 4, why: "tom took the silver", change: [["tea()", "tea(4, 5)"], ["heat = 0.46", "heat = 0.54"]], add: `
const pour = (to = 4) =>
  [[1, 3, hard], [rest, 1], [to, 2], [1, 2, slide]]
const pot = sub808({ drive: 3, glide: 0.16 })
  .play(pour(), pour(2))
  .level(-7)
const saucer = drums("dusty")
  .kick([0, 6, 14, 20, 26])
  .snap([8])
  .level(-6)` },
    { bars: 4, why: "i took the service for six", change: [["tea(4, 5), tea(2)", "tea(), tea(2, 5)"], ["[0, 8, 11, 16, 21, 24, 30]", "n => n % 8 % 3 === 0"]] },
    { bars: 4, why: "there were seven cups", change: [["pour()", "pour(6)"]], add: `const extra = bell("glass")
  .play(tea(4, 8), tea(2, 8))` },
    { bars: 2, why: "one still warm", change: [["tea(4, 8), tea(2, 8)", "tea(4)"], ["heat = 0.54", "heat = 0.38"]], add: "cups.stop()\nsaucer.stop()\npot.stop()\nspoon.stop()" },
    { bars: 1, why: "i put it down", add: "extra.stop()\nhush(2)" },
    { bars: 2, why: "it broke", drop: true, change: [["saucer.stop()", ""], ["spoon.stop()", ""], ["hush(2)", "hush(3)"], ["n % 8 % 3 === 0", "n < 6 && roll(6)"], ["  .level(-6)", ""]] },
    { bars: 4, why: "so did the other six", drop: true, change: [["cups.stop()\npot.stop()\nextra.stop()\nhush(3)", "saucer.snare([8])"], ["  .level(-7)", ""], ["tea(2, 5)", "tea(2)"], ["tea(4)", "tea(6, 5), tea(4, 5)"], ["heat = 0.38", "heat = 1"]], add: `const floor = supersaw()
  .play([1, 4, 1, 0].map(n => chord(n)))` },
    { bars: 4, why: "tom came back for the broom", change: [["pour(6), pour(2)", "pour(), pour(7)"], ["n < 6 && roll(6)", "n % 2 === 0 && n % 8 < 6"]] },
    { bars: 4, why: "we swept for an hour", change: [["tea(), tea(2)", "tea(4, 8), tea(2, 5)"], ["14, 20, 26", "14, 16, 20, 26"]] },
    { bars: 4, why: "there was writing underneath", change: [["pour(), pour(7)", "pour(3), pour(2)"], ["heat = 1", "heat = 0.42"]], add: "floor.stop()\nsaucer.stop()\nspoon.stop()\ncups.stop()\nextra.stop()\npot.filter(t => 0.6 - t / 3)" },
    { bars: 4, why: "not the maker's mark", change: [["pot.filter(t => 0.6 - t / 3)", "pot.stop()"]], add: `const mum = voice("oo", { octave: 4 })
  .play(tea(), tea(2))` },
    { bars: 4, why: "my name", change: [["cups.stop()", "cups.pan(-0.55)"], ["tea(4, 8)", "tea(4, 5)"]] },
    { bars: 4, why: "his name", change: [["extra.stop()", "extra.pan(0.55)"], ["tea(6, 5), tea(4, 5)", "tea(6, 8), tea(4, 7)"]] },
    { bars: 2, why: "and five more", change: [["cups.pan(-0.55)\nextra.pan(0.55)", "cups.stop()\nextra.stop()"], ["tea(), tea(2)", "tea(6, 5)"]], add: "hush(2)" },
    { bars: 4, why: "tom knew them all", drop: true, change: [["floor.stop()\nsaucer.stop()\nspoon.stop()\ncups.stop()\nextra.stop()\npot.stop()", ""], ["hush(2)", ""], ["heat = 0.42", "heat = 1"], ["pour(3)", "pour()"], ["tea(6, 5)", "tea(), tea(2)"], ["[end, 3], [1, 1]", "[end, 2], [1, 1], [0, 1]"], ["[rest, 2], [high, 1], [1, 1], ", "[rest, 2], [high, 1], [1, 1],\n   "]] },
    { bars: 4, why: "in order", change: [["tea(4, 7)", "tea(7, 9)"], ["n % 2 === 0 && n % 8 < 6", "n > 13 ? roll(3) : n % 2 === 0"]] },
    { bars: 4, why: "oldest first", change: [["tea(4, 5), tea(2, 5)", "tea(), tea(2)"], ["snap([8])", "snap([4, 8, 12])"]], add: "extra.stop()" },
    { bars: 4, why: "i asked him how", change: [["heat = 1", "heat = 0.4"], ['voice("oo", { octave: 4 })\n  .play(tea()', 'voice("oo", { octave: 4 })\n  .play(tea(4, 5)']], add: "pot.stop()\nfloor.stop()\nsaucer.stop()\nspoon.stop()" },
    { bars: 2, why: "he said", change: [["tea(), tea(2)", "tea()"]], add: "mum.stop()" },
    { bars: 2, why: "you were very small", change: [["mum.stop()", "cups.stop()"], ["tea(4, 5), tea(2)", "tea(1)"], ["[end, 2], [1, 1], [0, 1]", "[end, 3], [1, 1]"]] },
  ],
};

const RIVER = {
  title: "the river knows",
  code: `
// the river knows
const bpm = 132
const key = "g# minor"
const heat = 0.54
const hall = room({ seconds: 4.2, dark: 0.5 })
const delay = echo({ beats: 3/4, again: 0.56 })

const ask = (end = 6, last = 1) =>
  [[3, 2], [1, 1/2], [3, 3/2], [end, 3], [last, 1]]
const boy = singer("treble", { octave: 4 })
  .play(ask(6, rest), ask(2))
  .means("aches")
const chain = drums("machine")
  .kick([0, 5, 16, 26, 29])
  .rim([8, 13])
  .level(-6)
`,
  commits: [
    { bars: 4, why: "they dragged the river in april" },
    { bars: 4, why: "up came my bicycle", change: [["ask(6, rest)", "ask(6, 5)"]], add: `
const tow = (hook = 3) =>
  [[1, 5/2, hard], [hook, 3/2, slide],
   [1, 3, hard], [0, 1, slide]]
const iron = sub808({ drive: 4, glide: 0.2 })
  .play(tow(), tow(5))
  .level(-7)
const spokes = (teeth = 3) => n =>
  n === 14 ? roll(teeth) : n % 8 % 3 === 0
chain.hat(spokes())` },
    { bars: 4, why: "up came the lock", change: [["tow(), tow(5)", "tow(6), tow(2)"]], add: "chain.snare([8])" },
    { bars: 4, why: "up came the key", add: `const keyhole = pluck({ octave: 5 })
  .play(ask(8, 6), ask(7, 5))
boy.stop()` },
    { bars: 2, why: "they went home pleased", change: [["ask(8, 6), ask(7, 5)", "ask(2)"], ["heat = 0.54", "heat = 0.38"]], add: "iron.stop()\nchain.stop()\nhush(2)" },
    { bars: 4, why: "i rang the bell", drop: true, change: [["boy.stop()\niron.stop()\nchain.stop()\nhush(2)", ""], ["  .level(-7)", "  .level(-2.5)"], ["  .level(-6)", "  .level(-1.5)"], [".play(ask(2))", ".play(ask(6, 5), ask(2))"], ["heat = 0.38", "heat = 1"]], add: `const bank = supersaw({ level: -7.5 })
  .play([1, -1, 1, 0].map(n => chord(n)))` },
    { bars: 4, why: "once for the bridge", change: [["tow(6), tow(2)", "tow(), tow(5)"], ["0, 5, 16", "0, 5, 11, 16"]] },
    { bars: 4, why: "twice for the bend", change: [["ask(6, 5), ask(2))\n  .means", "ask(8, 6), ask(7, 5))\n  .means"], ["spokes()", "spokes(6)"], [".play(ask(6, 5), ask(2))", ".play(ask(6, 5).map(([n, b]) => [n, b / 2]))"]] },
    { bars: 2, why: "nobody turned", change: [["heat = 1", "heat = 0.4"], ["ask(6, 5).map(([n, b]) => [n, b / 2])", "ask(2)"]], add: "bank.stop()\nchain.stop()\niron.stop()\nboy.stop()\nhush(1)" },
    { bars: 4, why: "in may they came with a boat", drop: true, change: [["bank.stop()\nchain.stop()\niron.stop()\nboy.stop()\nhush(1)", ""], ["heat = 0.4", "heat = 1"], ["ask(8, 6), ask(7, 5)", "ask(6, 5), ask(2)"], ["n % 8 % 3 === 0", "n % 2 === 0"]] },
    { bars: 4, why: "the boat came back full of shoes", change: [["tow(), tow(5)", "tow(8), tow(2)"]], add: `const cry = scream("howl", { octave: 4 })
  .play([[rest, 10], [5, 6, bend(-7)]])` },
    { bars: 4, why: "none my size", change: [["heat = 1", "heat = 0.53"], ["tow(8)", "tow(3)"], ["spokes(6)", "spokes(3)"]], add: "boy.stop()\nbank.stop()\ncry.stop()\nchain.level(-6)\niron.level(-7)" },
    { bars: 2, why: "in june", change: [["heat = 0.53", "heat = 0.4"], ["chain.level(-6)\niron.level(-7)", "chain.stop()\niron.stop()"], [".play(ask(2))", ".play(ask(6, rest))"]] },
    { bars: 2, why: "my sister came alone", add: `keyhole.stop()
const sis = voice("ah", { octave: 4 })
  .play(ask(6, 5))` },
    { bars: 4, why: "she brought two towels", change: [["boy.stop()", ""], ["ask(6, 5), ask(2)", "ask(8, 6), ask(4, 2)"], [".play(ask(6, 5))", ".play(ask(6, 5), ask(2))"]] },
    { bars: 2, why: "and called me by the name", change: [["ask(6, 5), ask(2)", "ask(2)"]], add: "boy.stop()" },
    { bars: 1, why: "i hate", add: "sis.stop()\nhush(3)" },
    { bars: 4, why: "i came right up", drop: true, change: [["bank.stop()\ncry.stop()\nchain.stop()\niron.stop()\nkeyhole.stop()", "keyhole.stop()"], ["boy.stop()\nsis.stop()\nhush(3)", ""], ["heat = 0.4", "heat = 1"], ["ask(8, 6), ask(4, 2)", "ask(6, 5), ask(2)"], [".play(ask(2))", ".play(ask(8, 6), ask(4, 2))"], ["[3, 3/2]", "[5, 3/2]"]] },
    { bars: 4, why: "she rubbed my hair dry", change: [["tow(3), tow(2)", "tow(5), tow(8)"], ["keyhole.stop()", "cry.stop()"]] },
    { bars: 4, why: "we rode home double", change: [[".play(ask(6, rest))", ".play(ask(8, 6), ask(7, 5))"], ["0, 5, 11, 16, 26, 29", "0, 6, 8, 13"]] },
    { bars: 4, why: "i did the steering", change: [["heat = 1", "heat = 0.42"], ["ask(6, 5)", "ask(6, 3)"]], add: "bank.stop()\niron.stop()\nchain.stop()\nkeyhole.stop()" },
    { bars: 2, why: "she did the breathing", change: [["ask(8, 6), ask(4, 2)", "ask(1)"]], add: "boy.stop()" },
  ],
};

const LETTER = {
  title: "dear occupant",
  code: `
// dear occupant
const bpm = 104
const key = "a harmonic"
const heat = 0.44
const hall = room({ seconds: 4.9, dark: 0.7 })
const delay = echo({ beats: 1/2, again: 0.38 })

const dear = (end = 4, tail = 3) =>
  [[1, 3/2], [3, 1/2], [1, 2], [end, 3], [tail, 1]]
const ink = piano({ worn: 0.8, octave: 4 })
  .play(dear())
`,
  commits: [
    { bars: 2, why: "dear occupant" },
    { bars: 2, why: "sorry about the handwriting", change: [["dear()", "dear(), dear(2, rest)"]], add: "ink.echo(-9)" },
    { bars: 4, why: "i'm on the bus", change: [["dear(2, rest)", "dear(2, 1)"]], add: `const stamp = drums("wide")
  .rim([0, 6, 10])
const fold = drums("tight", { level: -3 })
  .hat([2, 6, 10, 14, 18, 22, 26, 28])` },
    { bars: 4, why: "you don't know me", change: [["dear()", "dear(5)"], ["heat = 0.44", "heat = 0.57"]], add: `stamp.kick([0, 10, 12, 16]).clap([8]).level(-6)
const post = reese({ open: 410, drive: 3 })
  .play([[1, 5/2], [rest, 1/2], [1, 1], [4, 4]],
        [[1, 3], [3, 1], [2, 3], [0, 1]])
  .level(-9)` },
    { bars: 4, why: "i had your room in june", change: [["dear(5)", "dear()"]], add: `const june = voice("ah", { octave: 4 })
  .play([[5, 4], [6, 4], [5, 4], [7, 4]])` },
    { bars: 4, why: "there's a bit of me still there", change: [["[2, 3], [0, 1]", "[2, 2], [rest, 2]"]], add: "ink.stop()" },
    { bars: 2, why: "between the bed", change: [["[[5, 4], [6, 4], [5, 4], [7, 4]]", "dear(6, 5), dear(2, 0)"], ["heat = 0.57", "heat = 0.4"]], add: "post.stop()\nstamp.stop()" },
    { bars: 2, why: "and the wall", add: "fold.stop()\nhush(3)" },
    { bars: 4, why: "don't pull", drop: true, change: [["ink.stop()\npost.stop()\nstamp.stop()\nfold.stop()\nhush(3)", ""], ["heat = 0.4", "heat = 1"], ["dear(6, 5), dear(2, 0)", "dear(), dear(2, rest)"], [".level(-6)", ""], ["  .level(-9)", ""]], add: `const glue = supersaw({ open: 5900, level: -7 })
  .play([1, 4, 1, -2].map(n => chord(n)))` },
    { bars: 4, why: "it goes all the way down", change: [["const ink =", `const yours = (high = 5, low = 0) =>
  [[high, 3/2], [6, 1/2], [5, 2],
   [4, 1], [2, 1], [low, 2]]
const ink =`], ["dear(2, 1)", "yours()"], ["0, 10, 12, 16", "0, 6, 10, 12, 16, 28"]] },
    { bars: 4, why: "mrs bell tried with scissors", change: [["yours()", "yours(8, 2)"], ["clap([8])", "clap([8, 11])"]], add: "june.stop()" },
    { bars: 4, why: "she's a lovely woman", change: [["june.stop()", "glue.stop()\npost.stop()\nstamp.stop()\nfold.stop()"], ["dear(2, rest)", "yours(5, 2)"], ["heat = 1", "heat = 0.42"]] },
    { bars: 2, why: "was", change: [["dear(), yours(5, 2)", "[[5, 7], [rest, 1]]"]], add: "ink.stop()" },
    { bars: 2, why: "anyway", change: [["ink.stop()", "june.stop()"], ["dear(), yours(8, 2)", "dear()"], ["worn: 0.8, octave: 4", "octave: 3"]] },
    { bars: 4, why: "would you mind", change: [["fold.stop()", ""], ["dear()", "dear(), dear(2, rest)"]] },
    { bars: 4, why: "leaving the window open", change: [["glue.stop()", "glue.filter(t => 0.2 + t / 2)"], ["[2, 6, 10, 14, 18, 22, 26, 28]", "n => n > 12 ? roll(3) : n % 2 === 0"]] },
    { bars: 1, why: "just a crack", change: [["glue.filter(t => 0.2 + t / 2)", "glue.stop()"]], add: "fold.stop()\nhush(2)" },
    { bars: 4, why: "that's my stop", drop: true, change: [["glue.stop()\npost.stop()\nstamp.stop()\njune.stop()\nfold.stop()\nhush(2)", ""], ["[[5, 7], [rest, 1]]", "dear(), dear(2, rest)"], ["[1, 2], [end, 3]", "[5, 2], [end, 3]"], ["heat = 0.42", "heat = 1"]] },
    { bars: 4, why: "yours", change: [["octave: 3", "worn: 0.8, octave: 5"], ["open: 410", "open: 820"]] },
    { bars: 4, why: "yours", change: [["voice(\"ah\", { octave: 4 })\n  .play(dear(), dear(2, rest))", "voice(\"ah\", { octave: 4 })\n  .play(dear(), yours())"]], add: "ink.stop()" },
    { bars: 2, why: "sorry. the pen's gone through", change: [["heat = 1", "heat = 0.4"], ["n > 12 ? roll(3) : n % 2 === 0", "n % 8 === 0"]], add: "post.stop()\nstamp.stop()\nglue.stop()\njune.stop()" },
    { bars: 2, why: "dear occupant", change: [["ink.stop()", "fold.stop()"], ["dear(), dear(2, rest)", "dear()"], ["[5, 2], [end, 3]", "[1, 2], [end, 3]"], ["octave: 5", "octave: 4"]] },
  ],
};

const RENT = {
  title: "the house lets itself",
  code: `
// the house lets itself
const bpm = 118
const key = "f dorian"
const heat = 0.43
const hall = room({ seconds: 5.3, dark: 0.56 })
const delay = echo({ beats: 1, again: 0.52 })

const view = (door = 1, room = 6) =>
  [[door, 3], [5, 1], [room, 3], [5, 1]]
const rent = (due = 7) =>
  [[3, 3], [5, 1], [due, 2], [5, 2]]
const keys = tonewheels({ octave: 4 })
  .play(view(), rent())
`,
  commits: [
    { bars: 4, why: "one bed. no pets" },
    { bars: 4, why: "a little light in the afternoon", change: [["view()", "view(3, 8)"]], add: `const taps = drums("tight")
  .hat([0, 4, 10, 12, 16, 20, 26, 28, 30])` },
    { bars: 4, why: "a little girl on the stairs", change: [["heat = 0.43", "heat = 0.55"]], add: `const tenant = theremin({ octave: 4 })
  .play(view(), rent(5))
const step = drums("dusty")
  .kick([0, 7, 12, 16, 24, 26])
  .level(-6)` },
    { bars: 4, why: "not included, i was told", change: [["view(3, 8), rent()", "view(), rent(4)"]], add: `step.clap([8, 24, 29])
const cellar = reese({ open: 540, drive: 3.2 })
  .play([[1, 7/2], [2, 1/2], [4, 4]],
        [[3, 2], [rest, 1], [3, 1], [2, 4]])
  .level(-9)
tenant.stop()` },
    { bars: 2, why: "i signed", change: [["heat = 0.55", "heat = 0.4"], ["[0, 4, 10, 12, 16, 20, 26, 28, 30]", "n => n > 11 ? roll(3) : n % 2 === 0"]], add: "cellar.stop()\nstep.stop()\nkeys.stop()\nhush(2)" },
    { bars: 4, why: "she moved in anyway", drop: true, change: [["tenant.stop()\ncellar.stop()\nstep.stop()\nkeys.stop()\nhush(2)", ""], ["heat = 0.4", "heat = 1"], ["  .level(-6)", ""], ["  .level(-9)", ""], ["rent(4)", "rent()"]], add: `const roof = supersaw()
  .play([1, 4, 3, 0].map(n => chord(n)))` },
    { bars: 4, why: "first her books", change: [["view(), rent(5)", "view(5, 8), rent(9)"], ["n > 11 ? roll(3) : n % 2 === 0", "n % 8 % 3 === 0"]] },
    { bars: 4, why: "then her mother", change: [["16, 24, 26", "16, 20, 24, 26"]], add: `const mother = voice("oo", { octave: 3 })
  .play(view(1), rent())` },
    { bars: 4, why: "then the piano", change: [["tonewheels({ octave: 4 })", "piano({ worn: 0.6, octave: 4 })"], ["view(), rent()", "view(3, 8), rent(9)"]] },
    { bars: 4, why: "out went my bed", change: [["view(1), rent()", "view(1, 4), rent(4)"], ["heat = 1", "heat = 0.5"]], add: "step.level(-6)\ncellar.stop()\nroof.stop()" },
    { bars: 4, why: "out went my chair", change: [["heat = 0.5", "heat = 0.41"], ["view(3, 8), rent(9)", "view(), rent(4)"]], add: "step.stop()\ntaps.stop()\nmother.stop()" },
    { bars: 4, why: "out went the light", change: [["view(5, 8), rent(9)", "view(), rent()"]], add: "tenant.filter(t => 0.8 - t / 2)\nkeys.stop()" },
    { bars: 2, why: "out i went", add: "tenant.stop()\nhush(3)" },
    { bars: 2, why: "one bed", change: [["keys.stop()", ""], ["hush(3)", ""], ["piano({ worn: 0.6, octave: 4 })", "tonewheels({ octave: 4 })"], ["view(), rent(4)", "view()"]] },
    { bars: 2, why: "no pets", change: [["taps.stop()", ""], [".play(view())", ".play(view(), rent())"], ["n % 8 % 3 === 0", "n % 4 === 0"]] },
    { bars: 4, why: "a little light in the afternoon", change: [["tenant.stop()", ""], ["tenant.filter(t => 0.8 - t / 2)", ""], ["tonewheels({ octave: 4 })\n  .play(view()", "tonewheels({ octave: 4 })\n  .play(view(3, 8)"]] },
    { bars: 2, why: "a man on the stairs", change: [["mother.stop()", "tenant.stop()\ntaps.stop()"], ["view(1, 4), rent(4)", "view(1, 4)"]], add: "hush(2)" },
    { bars: 4, why: "that's me", drop: true, change: [["step.level(-6)\ncellar.stop()\nroof.stop()\nstep.stop()\ntenant.stop()\ntaps.stop()\nhush(2)", ""], [".play(view(1, 4))", ".play(view(), rent())"], ["view(3, 8)", "view()"], ["[room, 3], [5, 1]", "[room, 2], [8, 1], [5, 1]"], ["heat = 0.41", "heat = 1"]] },
    { bars: 4, why: "i show them round", change: [['theremin({ octave: 4 })\n  .play(view(), rent())', 'theremin({ octave: 4 })\n  .play(view(5, 8), rent(9))'], ["n % 4 === 0", "n > 12 ? roll(3) : n % 2 === 0"]] },
    { bars: 4, why: "i tell them what to sign", change: [["[3, 2], [rest, 1], [3, 1]", "[3, 3], [5, 1]"], ["tonewheels({ octave: 4 })\n  .play(view()", "tonewheels({ octave: 4 })\n  .play(view(3, 8)"]] },
    { bars: 2, why: "i'm included", change: [["heat = 1", "heat = 0.38"], ["view(3, 8), rent()", "view()"]], add: "tenant.stop()\nmother.stop()\nstep.stop()\ntaps.stop()\nroof.stop()\ncellar.stop()" },
  ],
};

const SNOW = {
  title: "snow on channel four",
  code: `
// snow on channel four
const bpm = 142
const key = "a minor"
const heat = 0.45
const hall = room({ seconds: 2.8, dark: 0.48 })
const delay = echo({ beats: 1/2, again: 0.48 })

const news = (high = 5, fall = 6) =>
  [[rest, 1], [1, 1/2], [3, 1/2],
   [high, 2], [fall, 3], [5, 1]]
const close = (end = 4) =>
  [...news().slice(0, 4), [end, 4]]
const set = pluck({ bright: 0.76, octave: 5 })
  .play(news(), close())
  .level(-3)
const snow = drums("tight")
  .hat(n => n % 4 === 2 ? roll(3) : n % 4 === 0)
`,
  commits: [
    { bars: 4, why: "the forecast came on at ten" },
    { bars: 2, why: "snow", change: [["n % 4 === 2 ? roll(3) : n % 4 === 0", "roll(3)"]], add: "set.stop()\nhush(2)" },
    { bars: 4, why: "in our front room", drop: true, change: [["set.stop()\nhush(2)", ""], ["news(), close()", "news(8, 6), close()"], ["n => roll(3)", "n => n % 2 === 0"], ["heat = 0.45", "heat = 1"]], add: `
const tube = drums("gabber")
  .kick([0, 3, 14, 16, 26])
  .snare([8])
const hum = wobble("radio", {
  into: ["hollow", "growl"]
})
  .play([[1, 8], [1, 6], [0, 2]])
  .into(t => 1 - Math.cos(t * 2 * Math.PI))
  .rate(t => 1/4 + 4 * t ** 2)
const white = supersaw()
  .play([1, -1, 1, 4].map(n => chord(n)))` },
    { bars: 4, why: "six inches on the sofa", add: `tube.clap([8])
const man = singer("soprano", { octave: 4 })
  .play(news(), close())` },
    { bars: 4, why: "a foot by the door", change: [["news(), close()", "news(5, 8), close(6)"], ["0, 3, 14, 16, 26", "0, 3, 10, 14, 16, 22, 26"]] },
    { bars: 2, why: "we changed channels", change: [["news(8, 6), close()", "news(3, 1)"], ["n % 2 === 0", "n % 8 === 0"], ["heat = 1", "heat = 0.38"]], add: "tube.stop()\nhum.stop()\nwhite.stop()\nman.stop()\nhush(1)" },
    { bars: 4, why: "football", drop: true, change: [["tube.stop()\nhum.stop()\nwhite.stop()\nman.stop()\nhush(1)", "man.stop()"], ["news(3, 1)", "news(), close(6)"], ["n % 8 === 0", "n > 11 ? roll(3) : n % 2 === 0"], ["[0, 3, 10, 14, 16, 22, 26]", "n => n % 4 === 0"], ["heat = 0.38", "heat = 1"]] },
    { bars: 4, why: "the ball was red", change: [["man.stop()", ""], ["news(5, 8), close(6)", "news(8, 6), close()"], ["1/4 + 4 * t ** 2", "4 - 3 * t"]] },
    { bars: 4, why: "you could just make it out", change: [["news(8, 6), close()", "news(), close(1)"], ["heat = 1", "heat = 0.53"]], add: "tube.level(-8)\nhum.level(-9)\nwhite.stop()\nset.stop()" },
    { bars: 2, why: "we tried the other side", change: [["heat = 0.53", "heat = 0.4"], ["n > 11 ? roll(3) : n % 2 === 0", "n > 6 ? roll(6) : roll(3)"]], add: "man.stop()\nhum.stop()\ntube.stop()\nhush(3)" },
    { bars: 4, why: "a film we'd seen", change: [["set.stop()", "snow.stop()"], ["hush(3)", ""], ["news(), close(6)", "news(), close()"], ['pluck({ bright: 0.76, octave: 5 })', 'epiano({ octave: 4 })'], ["bpm = 142", "bpm = 106"]] },
    { bars: 4, why: "a man comes home in a storm", change: [["man.stop()", ""], ["news(), close(1)", "news(5, 3), close(1)"]] },
    { bars: 4, why: "his wife is watching a film", change: [["news(), close()", "news(8, 6), close(4)"], ["snow.stop()", ""], ["n > 6 ? roll(6) : roll(3)", "n % 4 === 0"]] },
    { bars: 4, why: "a man comes home in a storm", change: [["news(5, 3), close(1)", "news(8, 6), close(4)"], ["bpm = 106", "bpm = 120"]] },
    { bars: 2, why: "his hand is on the latch", change: [['singer("soprano", { octave: 4 })\n  .play(news(8, 6), close(4))', 'singer("soprano", { octave: 4 })\n  .play(close(2))'], ["bpm = 120", "bpm = 134"]], add: "set.stop()\nsnow.stop()" },
    { bars: 1, why: "ours", add: "man.stop()\nhush(2)" },
    { bars: 4, why: "he's brought the weather in", drop: true, change: [["tube.level(-8)\nhum.level(-9)\nwhite.stop()\nhum.stop()\ntube.stop()\nset.stop()\nsnow.stop()\nman.stop()\nhush(2)", ""], ["epiano({ octave: 4 })", "pluck({ bright: 0.76, octave: 5 })"], ["close(2)", "news(), close()"], ["[rest, 1], [1, 1/2], [3, 1/2]", "[1, 1], [3, 1/2], [5, 1/2]"], ["kick(n => n % 4 === 0)", "kick([0, 3, 10, 14, 16, 22, 26])"], ["bpm = 134", "bpm = 142"], ["heat = 0.4", "heat = 1"]] },
    { bars: 4, why: "he shakes out his coat", change: [["news(8, 6), close(4)", "news(8, 8), close(6)"], ["n % 4 === 0", "n > 12 ? roll(6) : n % 2 === 0"]] },
    { bars: 4, why: "he sits where i sit", change: [["news(), close()", "news(8, 6), close(4)"], ["4 - 3 * t", "1/4 + 4 * t ** 2"]], add: "set.stop()" },
    { bars: 4, why: "he asks if we've seen this one", change: [["heat = 1", "heat = 0.38"], ["n > 12 ? roll(6) : n % 2 === 0", "n % 4 === 0"], ["news(8, 6), close(4)", "news(), close(1)"]], add: "tube.stop()\nhum.stop()\nwhite.stop()" },
    { bars: 1, why: "the forecast comes on at", unfinished: true, change: [["news(), close(1))", "news("]] },
  ],
};

export default genre("witch house", [ORCHARD, MIRROR, MILE, CHINA, RIVER, LETTER, RENT, SNOW], {
  endless,
  master: { loud: 2.3, top: 0 },
  house: {
    drums: { level: -3, press: 0.1, room: -18 }, "drums tight": { level: -7.5, press: 0, room: -20 }, "drums gabber": { level: -5, press: 0, room: -18 }, "drums machine": { press: 0.2, room: -16 },
    sub808: { level: -4, duck: 0.8 }, reese: { level: -6, duck: 0.85 }, wobble: { level: -5, duck: 0.8 },
    supersaw: { level: -9, octave: 4, detune: 0.65, open: 3850, attack: 0.05, release: 0.4, duck: 0.65, cut: 160, room: -12 },
    "bell glass": { level: -5, octave: 5, room: -7, echo: -14 }, "bell dark": { level: -5, octave: 4, room: -8, echo: -14 },
    voice: { level: -3, room: -8, echo: -14 }, strings: { level: -3, octave: 3, room: -7 }, flute: { level: -1.5, room: -7, echo: -12 },
    lead: { level: -4, open: 3000, drive: 1, room: -10, echo: -12, duck: 0.45 }, witch: { level: -3 }, vibraphone: { level: 0, room: -7, echo: -12 }, musicbox: { level: -4, room: -8, echo: -12 },
    singer: { level: -6, room: -6, echo: -14, duck: 0.3 }, pluck: { level: -7, room: -10, echo: -12 }, scream: { level: -11, room: -5, echo: -8 }, piano: { level: -3, room: -9, echo: -15 },
    tonewheels: { level: -4, room: -10, duck: 0.3 }, theremin: { level: -4, room: -8, echo: -12, duck: 0.2 }, epiano: { level: -3, room: -8, echo: -18 },
  },
});
