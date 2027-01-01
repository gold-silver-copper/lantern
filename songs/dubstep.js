// Dubstep. One floor, in the mouth itself.
import endless from "../ghost/endless/dubstep.js";
import { genre } from "../ghost/song.js";

const LOCK = {
  title: "lockjaw",
  code: `
// lockjaw
const bpm = 143
const key = "f minor"
const heat = 0.6
const hall = room({ seconds: 2, dark: 0.5 })
const delay = echo({ beats: 3/4, again: 0.42 })

const whistle = (peak, end = 1) =>
  [[5, 2], [7, 1], [5, 1], [3, 3], [rest, 1],
   [5, 2], [7, 1], [peak, 1],
   [5, 2], [3, 1], [end, 1]]
const glass = bell("glass")
  .play(whistle(8))
const teeth = drums("tight")
  .hat([2, 6, 10, 14])
`,
  commits: [
    { bars: 4, why: "there is a pin in the hinge" },
    { bars: 4, why: "it used to turn", change: [["heat = 0.6", "heat = 0.8"]], add: `
const bite = (rate, tooth = 3) =>
  [[1, 2, hard, shake(rate)], [1, 1, shake(3)],
   [tooth, 1, shake(3)], [1, 4, shake(1)]]
const into = ["tear", "growl"]
const jaw = wobble("yoi", { into })
  .play(bite(1, 1))
  .open(-0.8).level(-9)` },
    { bars: 2, why: "give me the pliers", change: [["whistle(8)", "whistle(7, 5)"], ["heat = 0.8", "heat = 0.45"]], add: `jaw.stop()
const beat = drums("steel")
  .snare(n => n % 4 === 0).level(-9)` },
    { bars: 1, why: "not those", change: [["n % 4 === 0", "n < 12 ? !(n % 2) : roll(3)"]], add: "glass.stop()" },
    { bars: 1, why: "the big ones", add: "teeth.stop()\nbeat.stop()\nhush(2)" },
    { bars: 4, why: "there", drop: true, change: [["heat = 0.45", "heat = 1"], ["jaw.stop()", ""], ["teeth.stop()\nbeat.stop()\nhush(2)", ""], ["bite(1, 1)", "bite(2)"], [".open(-0.8).level(-9)", ".grit([0.45, 0.8])"], [".snare(n => n < 12 ? !(n % 2) : roll(3)).level(-9)", ".kick([0, 6, 12, 16, 19, 22, 30])\n  .snare([8])"], [".hat([2, 6, 10, 14])", ".hat([2, 6, 10, 14])\n  .clap([8])"]] },
    { bars: 4, why: "it says my name", change: [["bite(2)", "bite(2), bite(3, 1)"]], add: `const echoing = wobble("talk", {
  sub: 0, octave: 2, level: -7
}).play([[rest, 8]], bite(3, 5))` },
    { bars: 4, why: "a little wrong", change: [["bite(3, 5)", "bite(6, 3)"], ["bite(3, 1)", "bite(4, 5)"], [".grit([0.45, 0.8])", ".grit([0.45, 0.8])\n  .into([0, 0, 1, 2, 1])"]] },
    { bars: 4, why: "it knows the tune though", change: [["glass.stop()", ""], ["whistle(7, 5)", "whistle(8)"]], add: "echoing.stop()" },
    { bars: 4, why: "and the rest of it", change: [["whistle(8)", "whistle(10, 3)"], ["0, 6, 12, 16, 19, 22, 30", "0, 3, 12, 16, 22, 27, 30"]] },
    { bars: 4, why: "shut it", change: [["heat = 1", "heat = 0.42"]], add: "jaw.stop()\nbeat.stop()\nteeth.stop()" },
    { bars: 4, why: "i can still hear it", add: `const hum = voice("oh").play(whistle(8, 5))` },
    { bars: 4, why: "under my tongue", change: [["teeth.stop()", "glass.stop()"], ["whistle(8, 5)", "whistle(7)"], [".clap([8])", ".clap([])"]] },
    { bars: 3, why: "get the pin back in", add: "hum.stop()", change: [["beat.stop()", ""], [".kick([0, 3, 12, 16, 22, 27, 30])", ".kick([])"], [".snare([8])", ".snare(n => n > 11 || !(n % 4)).level(-8)"]] },
    { bars: 1, why: "quick", add: "beat.stop()\nteeth.stop()\nhush(2)" },
    { bars: 4, why: "it has my voice", drop: true, change: [["heat = 0.42", "heat = 1"], ["jaw.stop()", ""], ["beat.stop()\nteeth.stop()\nhush(2)", ""], [".kick([])", ".kick([0, 6, 11, 14])"], [".snare(n => n > 11 || !(n % 4)).level(-8)", ".snare([8])"], [".clap([])", ".clap([8])"], [".play(bite(2), bite(4, 5))\n  .grit([0.45, 0.8])\n  .into([0, 0, 1, 2, 1])", `.play([[1, 80, hard]])
  .rate([2, 2, 3, 4, 1, 1/4, 1/16, 1/16,
         1/2, 3, 3, 6, 2, 4, 8, 1])
  .into([1, 2, 1, 0, 0.6, 2, 2, 1])
  .glide([0, 0, 0, 3, 0, 0, 0, 7, 0, 0, -2, 0])
  .open([0, 0.6, -0.3, 0.65, 0.9, -0.3, 0.3])
  .grit([0.3, 0.8, 0.5, 1, 0.2])`]] },
    { bars: 4, why: "my bad tooth", change: [["[2, 6, 10, 14]", "[0, 3, 5, 7, 12, 14]"]] },
    { bars: 4, why: "my whistle", change: [["glass.stop()", ""], ["whistle(10, 3)", "whistle(8)"]] },
    { bars: 4, why: "my mother's laugh", change: [["[0, 6, 11, 14]", "[0, 3, 6, 12, 16, 22, 26, 30]"], ["whistle(8)", "whistle(10)"]] },
    { bars: 4, why: "she died in march", change: [["[0, 3, 5, 7, 12, 14]", "n => n === 14 ? roll(3) : !(n % 2)"]], add: "glass.stop()" },
    { bars: 8, why: "ask it something only she knew", change: [["hum.stop()", ""], ["whistle(7)", "whistle(8, 5)"], ["[[1, 80, hard]]", "bite(4, 1), bite(2)"], ["  .rate([2, 2, 3, 4, 1, 1/4, 1/16, 1/16,\n         1/2, 3, 3, 6, 2, 4, 8, 1])", ""]] },
    { bars: 4, why: "i know, she says", change: [["heat = 1", "heat = 0.46"], ["glass.stop()", "jaw.stop()\nbeat.stop()\nteeth.stop()"]] },
    { bars: 4, why: "i know", change: [["whistle(10)", "whistle(8)"]], add: "hum.stop()" },
  ],
};

const DIVER = {
  title: "the bell below",
  code: `
// the bell below
const bpm = 141
const key = "g# phrygian"
const heat = 0.56
const hall = room({ seconds: 4, dark: 0.62 })
const delay = echo({ beats: 3/2, again: 0.5 })

const signal = (home, high = 9) =>
  [[8, 3], [high, 1], [8, 2], [5, 2],
   [8, 3], [high, 1], [home, 4]]
const rope = tubular({ octave: 4 })
  .play(signal(5))
`,
  commits: [
    { bars: 4, why: "one pull for air" },
    { bars: 4, why: "two to come up", change: [["signal(5)", "signal(8, 5)"]], add: `const diver = voice("oo")
  .play(signal(1))` },
    { bars: 4, why: "three means cut the rope", change: [["heat = 0.56", "heat = 0.76"]], add: `
const air = (lung, deep) => t =>
  deep + (lung - deep) * Math.sin(Math.PI * t)**2
const sea = wobble("water", {
  into: ["growl", "radio"], level: -1
}).play([[1, 8]])
  .rate(air(2, 1/4))
  .into([0, 1, 2, 1])
  .grit([0.7, 1, 0.4]).level(-9)` },
    { bars: 4, why: "we've never had three", change: [["signal(1)", "signal(5)"], ["air(2, 1/4)", "air(3, 1/2)"]], add: `const foam = drums("tight")
  .hat([2, 6, 10, 14])
rope.stop()` },
    { bars: 4, why: "we've never been this far out", change: [["rope.stop()", "diver.stop()"], ["signal(8, 5)", "signal(1)"]], add: `const hull = drums("heavy")
  .snare([8]).level(-4)` },
    { bars: 4, why: "the line goes slack", change: [["heat = 0.76", "heat = 0.46"], ["signal(1)", "signal(5, 7)"]], add: "sea.stop()\nhull.stop()" },
    { bars: 2, why: "i wind it round my hand", change: [["hull.stop()", "rope.stop()"], [".snare([8]).level(-4)", ".snare(n => n > 11 || !(n % 4)).level(-8)"]] },
    { bars: 2, why: "which was stupid", add: "hull.stop()\nfoam.stop()\nhush(3)" },
    { bars: 4, why: "i go over the side", drop: true, change: [["sea.stop()", ""], ["hull.stop()\nfoam.stop()\nhush(3)", ""], ["heat = 0.46", "heat = 1"], [".snare(n => n > 11 || !(n % 4)).level(-8)", ".snare([8]).kick([0, 14, 16, 22, 27])"], [".hat([2, 6, 10, 14])", ".hat([2, 6, 10, 14])\n  .clap([8])"], [".level(-9)", ""], ["[[1, 8]]", "[[1, 96, hard]]"], [".rate(air(3, 1/2))", ".rate(t => air(6, 1/16)((t * 4) % 1))\n  .glide([0, 1, 0, 0, -3, 0, 0, 7, 0])"], [".into([0, 1, 2, 1])", ".into([1, 2, 0, 1, 1, 0, 2, 1])"]] },
    { bars: 4, why: "still holding on", change: [["[2, 6, 10, 14]", "[0, 2, 4, 6, 8, 12, 14]"], ["[0, 14, 16, 22, 27]", "[0, 6, 13, 16, 18, 28]"]] },
    { bars: 4, why: "the boat gets smaller", change: [[".clap([8])", ".clap([8]).level(-0.5)"], ["rope.stop()", ""], ["signal(5, 7))", "signal(8))\n  .filter(t => 1 - 0.7 * t)"]] },
    { bars: 4, why: "one light left", change: [["[0, 6, 13, 16, 18, 28]", "[0]"]], add: "rope.stop()" },
    { bars: 4, why: "the diver's lamp", change: [["diver.stop()", ""], ["signal(5)", "signal(8, 7)"], ["kick([0])", "kick([0, 6, 12, 16, 19, 22, 26, 30])"]] },
    { bars: 4, why: "pointing down", change: [["signal(8, 7)", "signal(1)"], ["[0, 2, 4, 6, 8, 12, 14]", "\n  n => n === 12 ? roll(6) : n % 2 === 0"]] },
    { bars: 4, why: "one", change: [["heat = 1", "heat = 0.4"], ["rope.stop()", "sea.stop()\nhull.stop()\nfoam.stop()\ndiver.stop()"], ["signal(8))\n  .filter(t => 1 - 0.7 * t)", "\n  [[1, 4], [rest, 12]])"]] },
    { bars: 2, why: "two", change: [["[1, 4], [rest, 12]", "[1, 1], [1, 1], [rest, 6]"]] },
    { bars: 2, why: "he puts his finger to his lips", add: "rope.stop()\nhush(2)" },
    { bars: 4, why: "something takes a breath", drop: true, change: [["heat = 0.4", "heat = 1"], ["sea.stop()\nhull.stop()\nfoam.stop()", ""], ["hush(2)", ""], ["[[1, 96, hard]]", "[[1, 8]]"], ["t => air(6, 1/16)((t * 4) % 1)", "air(6, 1/4)"], ["  .glide([0, 1, 0, 0, -3, 0, 0, 7, 0])", ""]] },
    { bars: 4, why: "and another", change: [["air(6, 1/4)", "air(8, 2)"], ["[[1, 8]]", "[[1, 6], [2, 1], [1, 1]]"]] },
    { bars: 4, why: "it's wearing the other suit", change: [["diver.stop()", ""], ["signal(1)", "signal(5)"], ["Math.PI * t", "3 * Math.PI * t"]] },
    { bars: 4, why: "the one we left on deck", change: [["rope.stop()", ""], ["[[1, 1], [1, 1], [rest, 6]]", "signal(1)"], ["air(8, 2)", "air(6, 1/2)"]] },
    { bars: 4, why: "three", change: [["heat = 1", "heat = 0.5"], ["signal(1)", "[[1, 1], [1, 1], [1, 1], [rest, 13]]"]], add: "sea.stop()\nhull.stop()\nfoam.stop()\ndiver.stop()" },
  ],
};

const HOUNDS = {
  title: "dogs at the wedding",
  code: `
// dogs at the wedding
const bpm = 139
const key = "e phrygian"
const heat = 1
const hall = room({ seconds: 1.6, dark: 0.4 })
const delay = echo({ beats: 1/2, again: 0.32 })

const bark = (rate, tail = 6) =>
  [[1, 1, hard, shake(rate)], [1, 1, shake(rate)],
   [1, 2, shake(1)], [2, 3, shake(3)],
   [1, 1, shake(tail)]]
const pack = wobble("bark", {
  goes: "bite", into: ["horn", "grind"]
}).play(bark(2)).open(0.4)
  .into([0, 0.3, 1, 0]).grit([0.4, 0.7])

const beat = drums("dub")
  .kick([0, 3, 10, 16, 23, 28, 30]).snare([8])
const lace = drums("tight", { level: -0.5 })
  .hat([0, 2, 4, 6, 10, 12, 14]).clap([8])
`,
  commits: [
    { bars: 4, why: "they got in", drop: true },
    { bars: 4, why: "one by one", change: [["bark(2)", "bark(3, 4), bark(2)"]] },
    { bars: 4, why: "straight up the aisle", change: [["0, 0.3, 1, 0", "0, 2, 0, 1, 0"]], add: `
const vows = (end, high = 9) =>
  [[5, 1], [5, 1], [8, 2], [high, 1], [8, 1],
   [6, 2], [5, 1], [5, 1], [8, 2],
   [7, 1], [5, 1], [end, 2]]
const bride = strings("violin").play(vows(1))` },
    { bars: 4, why: "the vicar stood on a chair", change: [["vows(1)", "vows(5, 10)"], ["0, 3, 10, 16, 23, 28, 30", "0, 6, 12, 16, 19, 22, 26, 28"]] },
    { bars: 4, why: "nobody moved", change: [["heat = 1", "heat = 0.48"]], add: "pack.stop()\nbeat.stop()\nlace.stop()" },
    { bars: 4, why: "the organist carried on", add: `const pipes = stab("organ").play(vows(1))` },
    { bars: 8, why: "very well, i thought", change: [["beat.stop()\nlace.stop()", "bride.stop()"], ["vows(1)", "vows(3, 8)"], ["0, 6, 12, 16, 19, 22, 26, 28", "0, 10"], [".snare([8])", ".snare([]).level(-3)"], [".clap([8])", ".clap([])"], ["heat = 0.48", "heat = 0.75"]] },
    { bars: 4, why: "considering", change: [["bride.stop()", ""], ["vows(5, 10)", "vows(5)"], ["snare([])", "snare([8])"]] },
    { bars: 2, why: "does anyone here", change: [["heat = 0.75", "heat = 0.44"], [".kick([0, 10]).snare([8]).level(-3)", ".snare(n => n % 2 === 0).level(-9)"]], add: "pipes.stop()" },
    { bars: 2, why: "know of any reason", add: "bride.stop()\nbeat.stop()\nlace.stop()\nhush(3)" },
    { bars: 4, why: "several", drop: true, change: [["pack.stop()", ""], ["bride.stop()\nbeat.stop()\nlace.stop()\nhush(3)", ""], ["heat = 0.44", "heat = 1"], [".snare(n => n % 2 === 0).level(-9)", ".kick([0, 3, 6, 12]).snare([8])"], ["clap([])", "clap([8])"], ["bark(3, 4)", "bark(4, 8)"], ["0, 2, 0, 1, 0", "2, 0, 2, 1"]], add: "bride.stop()" },
    { bars: 4, why: "the little one in particular", change: [["bark(2)", "bark(6, 1)"], [".hat([0, 2, 4, 6, 10, 12, 14]).clap", ".hat(n => n === 14 ? roll(3) : !(n % 2))\n  .clap"]] },
    { bars: 4, why: "he knew the groom", change: [["pipes.stop()", ""], ["bark(4, 8)", "bark(6, 3)"]] },
    { bars: 4, why: "from before", change: [["bark(6, 1)", "bark(1, 2)"], ["vows(3, 8)", "vows(1)"]] },
    { bars: 16, why: "they used to sing together", change: [["bride.stop()", "pipes.stop()"], ["vows(5)", "vows(8)"], ["bark(6, 3), bark(1, 2)", "[[1, 64, hard]]"], [".grit([0.4, 0.7])", ".grit(0.7)\n  .rate(t => 1/16 + 7 * Math.sin(21 * t) ** 6)"]] },
    { bars: 4, why: "she put down the flowers", change: [["heat = 1", "heat = 0.55"], ["clap([8])", "clap([])"]], add: "beat.stop()\npack.stop()" },
    { bars: 4, why: "held out a hand", change: [["pipes.stop()", "lace.stop()"], ["vows(1)", "vows(5, 8)"], ["[high, 1], [8, 1]", "[high, 2]"]] },
    { bars: 2, why: "he sat", add: "pipes.stop()\nhush(1)" },
    { bars: 2, why: "she said", change: [["hush(1)", "bride.stop()\nhush(2)"]] },
    { bars: 4, why: "good boy", drop: true, change: [["heat = 0.55", "heat = 1"], ["  .rate(t => 1/16 + 7 * Math.sin(21 * t) ** 6)", ""], ["[[1, 64, hard]]", "bark(2), bark(4, 2)"], ["lace.stop()\nbeat.stop()\npack.stop()", ""], ["clap([])", "clap([8])"], ["hush(2)", ""]] },
    { bars: 4, why: "all the way down the steps", change: [["bride.stop()", ""], ["vows(8)", "vows(1)"], ["roll(3)", "roll(6)"]] },
    { bars: 4, why: "both of them", change: [["heat = 1", "heat = 0.45"], ["vows(1)", "vows(1, 5)"]], add: "beat.stop()\npack.stop()\nlace.stop()" },
  ],
};

const WRECK = {
  title: "wrecking hymn",
  code: `
// wrecking hymn
const bpm = 144
const key = "g minor"
const heat = 0.55
const hall = room({ seconds: 3.2, dark: 0.43 })
const delay = echo({ beats: 3/4, again: 0.38 })

const hymn = (end, peak = 8) =>
  [[3, 3], [5, 1], [peak, 5], [7, 1],
   [5, 2], [3, 2], [end, 2]]
const choir = voice("oh").play(hymn(5))
const keys = piano().play(hymn(1))
`,
  commits: [
    { bars: 8, why: "we bought the church for a pound" },
    { bars: 4, why: "the piano came with it", change: [["hymn(1)", "hymn(1, 10)"]], add: `choir.stop()
const dust = drums("tight", { level: 0 })
  .hat([0, 4, 10, 14])` },
    { bars: 4, why: "so did the debt", change: [["heat = 0.55", "heat = 0.74"]], add: `const blow = (speed, last = 2) =>
  [[1, 3, slide, shake(1)], [5, 1, shake(4)],
   [3, 2, shake(speed)], [1, 2, shake(last)]]
const ball = wobble("growl", {
  into: ["grind", "talk"]
}).play(blow(1, 1)).open(0.25)
  .into([0, 1, 0, 2]).grit([0.5, 0.8])
  .level(-9)` },
    { bars: 4, why: "a man came to value the stone", change: [["hymn(1, 10)", "hymn(3)"], ["blow(1, 1)", "blow(2, 3)"]], add: `const beat = drums("tight-heavy")
  .snare([8]).level(-5)` },
    { bars: 2, why: "he tapped it twice", change: [["hymn(3)", "hymn(5, 7)"], ["[8]).level(-5)", "[0, 8]).level(-9)"], ["heat = 0.74", "heat = 0.45"]], add: "ball.stop()" },
    { bars: 2, why: "and stood well back", add: "keys.stop()\nbeat.stop()\ndust.stop()\nhush(2)" },
    { bars: 4, why: "the east window", drop: true, change: [["ball.stop()\nkeys.stop()\nbeat.stop()\ndust.stop()\nhush(2)", "keys.stop()"], ["heat = 0.45", "heat = 1"], ["blow(2, 3)", "blow(3)"], ["  .level(-9)", ""], [".snare([0, 8]).level(-9)", ".kick([0, 6, 16, 18, 26, 29]).snare([8])"], [".hat([0, 4, 10, 14])", ".hat([0, 4, 10, 14]).clap([8])"]] },
    { bars: 4, why: "the west window", change: [["blow(3)", "blow(3), blow(6, 1)"], ["0, 6, 16, 18, 26, 29", "0, 3, 6, 14, 16, 28"]] },
    { bars: 4, why: "daylight on the organ", change: [["keys.stop()", ""], ["hymn(5, 7)", "hymn(1, 10)"]] },
    { bars: 4, why: "a bird flew straight through", change: [["blow(3)", "blow(4, 6)"], ["hymn(1, 10)", "hymn(8)"]] },
    { bars: 4, why: "we asked him to wait", change: [["choir.stop()", ""], ["hymn(5)", "hymn(1)"], ["heat = 1", "heat = 0.48"]], add: "beat.stop()\nball.stop()\ndust.stop()" },
    { bars: 8, why: "one more verse", change: [["[peak, 5], [7, 1]", "[peak, 6]"], ["[3, 2], [end, 2]", "[7, 1], [end, 3]"], ["hymn(8)", "hymn(5)"]] },
    { bars: 2, why: "he looked at his watch", change: [["beat.stop()", "keys.stop()"], [".kick([0, 3, 6, 14, 16, 28]).snare([8])", ".snare(n => n > 11 || !(n % 4)).level(-9)"]] },
    { bars: 2, why: "he took his hat off", add: "beat.stop()\nchoir.stop()\nhush(3)" },
    { bars: 4, why: "the whole north wall", drop: true, change: [["heat = 0.48", "heat = 1"], ["ball.stop()\ndust.stop()\nbeat.stop()\nchoir.stop()\nhush(3)", "choir.stop()"], [".snare(n => n > 11 || !(n % 4)).level(-9)", ".kick([0, 6, 16, 18, 26, 29]).snare([8])"], ["blow(4, 6), blow(6, 1)", "[[1, 64, hard]]"], [".into([0, 1, 0, 2])", `.rate([4, 3, 2, 1/4, 1/16, 1/2, 6, 8, 3, 1])
  .glide([0, 0, 3, 0, -2, 0, 7, 0])
  .into([1, 0, 2, 1, 0, 2, 1])\n  `]] },
    { bars: 4, why: "first a bow", change: [["0, 6, 16, 18, 26, 29", "0, 12, 16, 22, 28"]] },
    { bars: 4, why: "then the knees", change: [["choir.stop()", ""], ["hymn(1)", "hymn(3, 10)"], ["[0, 4, 10, 14]", "[0, 2, 4, 6, 10, 14]"]] },
    { bars: 4, why: "then the terrible grace of it", change: [["keys.stop()", ""], ["hymn(5)", "hymn(1)"], ["0, 12, 16, 22, 28", "0, 3, 6, 12, 16, 19, 22, 26, 28, 30"], [").snare([8])", ")\n  .snare([8])"]] },
    { bars: 4, why: "amen", change: [["[[1, 64, hard]]", "blow(6, 4)"], ["  .rate([4, 3, 2, 1/4, 1/16, 1/2, 6, 8, 3, 1])\n  .glide([0, 0, 3, 0, -2, 0, 7, 0])", ""]], add: "choir.stop()\nkeys.stop()" },
    { bars: 4, why: "amen", change: [["blow(6, 4)", "blow(3, 1), blow(6, 8)"], ["choir.stop()", ""]] },
    { bars: 4, why: "the piano was fine", change: [["keys.stop()", ""], ["heat = 1", "heat = 0.5"]], add: "ball.stop()\nbeat.stop()\ndust.stop()\nchoir.stop()" },
    { bars: 4, why: "a little flat", change: [["hymn(1)", "hymn(1, 7)"]], add: "keys.filter(t => 1 - t / 2)" },
  ],
};

const TOLL = {
  title: "exact change",
  code: `
// exact change
const bpm = 137
const key = "f# dorian"
const heat = 0.62
const hall = room({ seconds: 1.3, dark: 0.3 })
const delay = echo({ beats: 3/8, again: 0.4 })

const pair = [[5, 1/2], [5, 1/2]]
const fare = (last, coin = 6) =>
  [...pair, [rest, 1], [coin, 2],
   ...pair, [3, 1], [last, 2]]
const coins = pluck().play(fare(5), fare(1))
const till = drums("tight").hat([0, 4, 6, 10, 12])
`,
  commits: [
    { bars: 4, why: "night shift at the toll" },
    { bars: 2, why: "one car", change: [["fare(5)", "fare(3)"], ["heat = 0.62", "heat = 0.44"]], add: `const gate = drums("dub")
  .snare(n => n % 2 === 0).level(-8)` },
    { bars: 2, why: "it slows right down", add: "gate.stop()\ncoins.stop()\ntill.stop()\nhush(2)" },
    { bars: 2, why: "wrong lane", drop: true, change: [["heat = 0.44", "heat = 1"], ["gate.stop()\ncoins.stop()\ntill.stop()\nhush(2)", "coins.stop()"], [".snare(n => n % 2 === 0).level(-8)", ".kick([0, 10, 13, 16, 21, 26]).snare([8])"], [".hat([0, 4, 6, 10, 12])", "\n  .hat([0, 4, 6, 10, 12]).clap([8])"]], add: `const count = (n, end = 1) =>
  [[1, 1/2], [1, 1/2], [1, 1, shake(n)],
   [1, 2, shake(1)], [6, 1, shake(3)],
   [5, 1, shake(3)], [end, 2, shake(n)]]
const car = wobble("horn", {
  into: ["bark", "tear"], level: -1
}).play(count(4)).grit(0.65)` },
    { bars: 2, why: "back up", change: [["heat = 1", "heat = 0.5"], ["coins.stop()", "gate.stop()"], ["fare(3)", "fare(5, 8)"], [".clap([8])", ".clap([])"]], add: "car.stop()\nhush(1)" },
    { bars: 4, why: "try again", drop: true, change: [["heat = 0.5", "heat = 1"], ["car.stop()\nhush(1)", ""], ["gate.stop()", "coins.stop()"], ["count(4)", "count(3, 3)"], [".grit(0.65)", ".grit(0.65)\n  .into([0, 1, 2, 1])"], ["clap([])", "clap([8])"]] },
    { bars: 4, why: "he pays in pennies", change: [["count(3, 3)", "count(3, 3), count(6)"], [".hat([0, 4, 6, 10, 12]).clap", ".hat(n => n === 2 ? roll(3) : !(n % 2))\n  .clap"]] },
    { bars: 4, why: "both hands full", change: [["coins.stop()", ""], ["fare(1)", "fare(3, 6)"], ["0, 10, 13, 16, 21, 26", "0, 3, 6, 12, 16, 21, 23, 27"]] },
    { bars: 4, why: "and a pocket", change: [["count(3, 3)", "count(8)"], ["n === 2", "n % 4 === 2"]] },
    { bars: 4, why: "a penny short", change: [["heat = 1", "heat = 0.5"], ["fare(5, 8), fare(3, 6)", "fare(5)"]], add: "car.stop()\ngate.stop()\ntill.stop()" },
    { bars: 4, why: "he turns out the lining", add: `const coat = epiano().play(fare(1, 8))` },
    { bars: 4, why: "a receipt", change: [["heat = 0.5", "heat = 0.72"], ["gate.stop()", "coins.stop()"], ["fare(1, 8)", "fare(5, 7)"], [".kick([0, 3, 6, 12, 16, 21, 23, 27]).snare([8])", ".kick([0, 12]).level(-3)"]] },
    { bars: 4, why: "a photograph", change: [["coins.stop()\ntill.stop()", ""], ["fare(5, 7)", "fare(1)"], ["n % 4 === 2 ? roll(3) : !(n % 2)", "n % 4 === 2"], ["clap([8])", "clap([])"]] },
    { bars: 4, why: "it's me", change: [["heat = 0.72", "heat = 0.46"], ["[...pair, [rest, 1], [coin, 2],\n   ...pair, [3, 1], [last, 2]]", "[[5, 2], [coin, 2], [3, 1], [last, 3]]"]], add: "gate.stop()" },
    { bars: 2, why: "in my good suit", change: [["gate.stop()", "coat.stop()"], ["fare(5)", "fare(1, 8)"], [".kick([0, 12]).level(-3)", ".snare(n => n > 11 || !(n % 2)).level(-9)"]] },
    { bars: 2, why: "i wave him through", add: "coins.stop()\ntill.stop()\ngate.stop()\nhush(2)" },
    { bars: 4, why: "the arm comes off", drop: true, change: [["heat = 0.46", "heat = 1"], ["car.stop()", ""], ["till.stop()\ngate.stop()\nhush(2)", ""], ["clap([])", "clap([8])"], [".snare(n => n > 11 || !(n % 2)).level(-9)", ".kick([0, 3, 10, 14, 16, 22, 26, 28]).snare([8])"], ["count(8), count(6)", "[[1, 80, hard]]"], [".grit(0.65)", ".grit(0.65)\n  .rate(t => 8 ** (1 - 2 * Math.sqrt(t)))"]] },
    { bars: 4, why: "the rest of the convoy", change: [["0, 3, 10, 14, 16, 22, 26, 28", "0, 2, 6, 10, 16, 19, 22, 30"]] },
    { bars: 4, why: "same number plate", change: [["coat.stop()", ""], ["fare(1)", "fare(1, 8)"], [".hat(n => n % 4 === 2)", ".hat(n => n % 4 === 2 ? roll(3) : !(n % 2))"]] },
    { bars: 8, why: "same face", change: [["coins.stop()", ""], ["pluck().play(fare(1, 8))", "pluck().play(fare(5))"]] },
    { bars: 4, why: "the next shift finds a penny", change: [["heat = 1", "heat = 0.43"], ["fare(5)", "fare(1)"]], add: "gate.stop()\ntill.stop()\ncoat.stop()\ncar.stop()" },
    { bars: 4, why: "under my chair", change: [["[5, 2], [coin, 2], [3, 1], [last, 3]", "...pair, [last, 3], [rest, 12]"]] },
  ],
};

const RADIO = {
  title: "dead air prize",
  code: `
// dead air prize
const bpm = 146
const key = "e minor"
const heat = 0.72
const hall = room({ seconds: 1.2, dark: 0.32 })
const delay = echo({ beats: 1/3, again: 0.36 })

const jingle = (last, top = 10) =>
  [[3, 1], [5, 1/2], [8, 1/2], [top, 2],
   [8, 1], [5, 1], [last, 2]]
const host = lead().play(jingle(5), jingle(1))
const show = drums("heavy")
  .kick([0, 4, 11, 16, 27, 30]).level(-4)
const hiss = drums("tight", { level: -0.5 })
  .hat([0, 2, 4, 6, 10, 14])
`,
  commits: [
    { bars: 4, why: "caller nine wins a car" },
    { bars: 4, why: "you're eight", add: `const phone = bell("dark").play(jingle(3, 7))
host.stop()` },
    { bars: 2, why: "sorry", change: [["jingle(3, 7)", "jingle(1, 5)"], ["heat = 0.72", "heat = 0.44"]], add: "show.stop()" },
    { bars: 2, why: "stay on the line", add: "hiss.stop()\nphone.stop()\nhush(1)" },
    { bars: 4, why: "you're on", drop: true, change: [["show.stop()\nhiss.stop()\nphone.stop()\nhush(1)", "phone.stop()"], ["heat = 0.44", "heat = 1"], [".level(-4)", ".snare([8])"], [".hat([0, 2, 4, 6, 10, 14])", ".hat([0, 2, 4, 6, 10, 14]).clap([8])"]], add: `const caller = (how, end = 1) =>
  [[1, 1, shake(how)], [1, 1/2], [3, 1/2],
   [1, 2, shake(4)], [5, 1, shake(2)],
   [3, 1, shake(how)], [end, 2, shake(1)]]
const line = wobble("radio", {
  into: ["talk", "grind"], level: 0, sub: 0.6
}).open(0.35)
  .play(caller(4)).grit([0.45, 0.85])` },
    { bars: 4, why: "turn your radio down", change: [["caller(4))", "caller(4), caller(6, 3))\n  "], [".grit([0.45, 0.85])", ".grit([0.45, 0.85]).into([0, 1, 0, 2])"]] },
    { bars: 4, why: "no, the other way", change: [["caller(4)", "caller(8)"], ["0, 1, 0, 2", "2, 1, 2, 0"], ["host.stop()", ""]] },
    { bars: 4, why: "hello?", change: [["heat = 1", "heat = 0.46"], ["jingle(5), jingle(1)", "jingle(5, 8)"]], add: "line.stop()\nshow.stop()\nhiss.stop()" },
    { bars: 4, why: "we've lost him", change: [["phone.stop()", "host.stop()"], ["jingle(1, 5)", "jingle(8, 7)"]] },
    { bars: 4, why: "back after this", change: [["heat = 0.46", "heat = 0.75"], ["show.stop()\nhiss.stop()", ""], ["host.stop()", ""], ["jingle(5, 8)", "jingle(8)"], [".snare([8])", ".level(-4)"], ["clap([8])", "clap([])"]] },
    { bars: 4, why: "a word from our sponsor", change: [["[3, 1], [5, 1/2], [8, 1/2], [top, 2]", "[3, 1], [3, 1], [5, 1], [top, 1]"], ["jingle(8, 7)", "jingle(1, 8)"]] },
    { bars: 2, why: "it's him", change: [[".kick([0, 4, 11, 16, 27, 30]).level(-4)", ".snare(n => n > 11 || !(n % 2)).level(-9)"], ["heat = 0.75", "heat = 0.43"]], add: "phone.stop()" },
    { bars: 2, why: "he says he can hear us", add: "host.stop()\nshow.stop()\nhiss.stop()\nhush(2)" },
    { bars: 4, why: "in the car", drop: true, change: [["heat = 0.43", "heat = 1"], ["line.stop()", ""], ["show.stop()\nhiss.stop()\nhush(2)", ""], [".snare(n => n > 11 || !(n % 2)).level(-9)", ".kick([0, 6, 10, 12, 16, 19, 25, 30]).snare([8])"], ["caller(8), caller(6, 3)", "caller(6, 5), caller(3)"], ["clap([])", "clap([8])"]] },
    { bars: 4, why: "we haven't given it away yet", change: [["[1, 1, shake(how)], [1, 1/2], [3, 1/2]", "[1, 2, shake(how)]"], ["[end, 2, shake(1)]", "[end, 2, shake(how)]"], [".hat([0, 2, 4, 6, 10, 14]).clap", ".hat(n => n === 14 ? roll(6) : !(n % 2))\n  .clap"]] },
    { bars: 4, why: "check the lot", change: [["caller(3)", "caller(8)"], ["phone.stop()", ""]] },
    { bars: 4, why: "check the keys", change: [["caller(6, 5)", "caller(2, 3)"], ["host.stop()", "phone.stop()"], ["jingle(8)", "jingle(8), jingle(1)"]] },
    { bars: 16, why: "check the tape", change: [["caller(2, 3), caller(8)", "[[1, 64]]"], [".grit([0.45, 0.85])", ".rate(t => 8 / (1 + 63 * ((3*t) % 1)))\n  .grit(0.7)"]], add: "host.stop()" },
    { bars: 4, why: "play it again", change: [["heat = 1", "heat = 0.5"], ["phone.stop()\nhost.stop()", "line.stop()\nshow.stop()\nhiss.stop()"], ["jingle(8)", "jingle(5)"]] },
    { bars: 4, why: "slower", change: [["[last, 2]", "[last, 10]"]], add: "phone.stop()" },
    { bars: 2, why: "you're eight", change: [["jingle(5), jingle(1)", "jingle(8)"]], add: "hush(2)" },
    { bars: 4, why: "you're eight", drop: true, change: [["heat = 0.5", "heat = 1"], ["line.stop()\nshow.stop()\nhiss.stop()", "host.stop()"], ["hush(2)", ""], ["[[1, 64]]", "caller(8)"], ["  .rate(t => 8 / (1 + 63 * ((3*t) % 1)))", ""]] },
    { bars: 1, why: "you're", change: [["caller(8)", "caller(4, 3)"]], add: "hiss.stop()" },
  ],
};

const BEES = {
  title: "the queen is in the wall",
  code: `
// the queen is in the wall
const bpm = 136
const key = "f dorian"
const heat = 0.54
const hall = room({ seconds: 2.8, dark: 0.6 })
const delay = echo({ beats: 3/4, again: 0.48 })

const comb = (last, high = 6) => {
  const cell = [[3, 2], [5, 1], [high, 1]]
  return [...cell, [5, 3], [rest, 1],
          ...cell, [8, 1], [last, 3]]
}
const queen = singer("alto").play(comb(5))
const hive = strings("cello").play(comb(1))
`,
  commits: [
    { bars: 4, why: "a warm patch of plaster" },
    { bars: 4, why: "in december", change: [["comb(5)", "comb(1, 8)"]], add: `const wings = drums("tight")
  .hat([0, 2, 4, 6, 10, 12, 14])` },
    { bars: 2, why: "put your ear here", change: [["comb(1)", "comb(3, 5)"]], add: "queen.stop()\nwings.stop()\nhush(2)" },
    { bars: 4, why: "thousands of them", drop: true, change: [["heat = 0.54", "heat = 1"], ["wings.stop()\nhush(2)", "hive.stop()"], [".hat([0, 2, 4, 6, 10, 12, 14])", ".hat([0, 2, 4, 6, 10, 12, 14]).clap([8])"]], add: `const swarm = (fast, low = 1) =>
  [low, fast, 3, low, fast, 2]
const buzz = wobble("hollow", {
  into: ["tear", "yoi"], level: -1
}).play([[1, 16]])
  .rate(swarm(6, 2))
  .into([0, 2, 1, 2]).grit([0.6, 0.9])
const saw = drums("tight-heavy")
  .kick([0, 6, 13, 16, 21, 27]).snare([8])` },
    { bars: 4, why: "asleep on their feet", change: [["swarm(6, 2)", "swarm(3, 1/8)"], ["0, 6, 13, 16, 21, 27", "0, 12, 16, 22, 26"]] },
    { bars: 4, why: "in perfect rows", change: [["swarm(3, 1/8)", "swarm(8, 3)"], [".hat([0, 2, 4, 6, 10, 12, 14]).clap", ".hat(n => n % 4 === 2 ? roll(3) : !(n % 4))\n  .clap"]] },
    { bars: 4, why: "all facing the kitchen", change: [["hive.stop()", ""], ["comb(3, 5)", "comb(5)"], ["swarm(8, 3)", "swarm(4, 1/2)"]] },
    { bars: 4, why: "the man from the council", change: [["queen.stop()", ""], ["comb(1, 8)", "comb(1)"], ["heat = 1", "heat = 0.55"]], add: "buzz.stop()\nsaw.stop()\nwings.stop()" },
    { bars: 4, why: "brought a jar", change: [["saw.stop()", "queen.stop()"], ["comb(5)", "comb(1, 7)"], [".kick([0, 12, 16, 22, 26]).snare([8])", ".kick([0, 10]).level(-4)"], ["heat = 0.55", "heat = 0.72"]] },
    { bars: 4, why: "then a bucket", change: [["wings.stop()", ""], ["comb(1, 7)", "comb(3)"], [".kick([0, 10])", ".kick([0, 10]).snare([8])"], [".clap([8])", ".clap([])"]] },
    { bars: 4, why: "then his brother", change: [["queen.stop()", "wings.stop()"], ["comb(1)", "comb(5, 8)"]] },
    { bars: 4, why: "they decided to sing", change: [["heat = 0.72", "heat = 0.46"], ["[[3, 2], [5, 1], [high, 1]]", "[[3, 3], [high, 1]]"], ["[5, 3], [rest, 1]", "[high, 4]"]], add: "saw.stop()" },
    { bars: 3, why: "she liked that", change: [["saw.stop()", "hive.stop()"], ["comb(5, 8)", "comb(8)"], [".kick([0, 10]).snare([8]).level(-4)", ".snare(n => n > 11 || !(n % 4)).level(-9)"]] },
    { bars: 1, why: "until the high bit", add: "queen.stop()\nsaw.stop()\nhush(1)" },
    { bars: 4, why: "the wall walks out", drop: true, change: [["heat = 0.46", "heat = 1"], ["buzz.stop()\nwings.stop()", ""], ["saw.stop()\nhush(1)", ""], ["clap([])", "clap([8])"], [".snare(n => n > 11 || !(n % 4)).level(-9)", ".kick([0, 6, 13, 16, 21, 27]).snare([8])"], ["[[1, 16]]", "[[1, 80, hard]]"], [".rate(swarm(4, 1/2))", `.rate([6, 2, 3, 8, 4, 1, 1/8, 1/16,
         3, 6, 8, 1/2, 4])
  .glide([0, 0, 5, 0, 0, 3, 0])`], [".into([0, 2, 1, 2]).grit", ".into([1, 0, 2, 1, 2, 0, 1])\n  .grit"]] },
    { bars: 4, why: "down the garden", change: [["0, 6, 13, 16, 21, 27", "0, 4, 10, 14, 16, 19, 22, 27"]] },
    { bars: 4, why: "over the fence", change: [["queen.stop()", ""], ["comb(8)", "comb(5, 8)"]] },
    { bars: 4, why: "across the ring road", change: [["roll(3)", "roll(6)"]], add: "queen.stop()" },
    { bars: 4, why: "into the council offices", change: [["hive.stop()", ""], ["comb(3)", "comb(1)"], ["0, 4, 10, 14, 16, 19, 22, 27", "0, 3, 6, 10, 12, 16, 22, 26, 30"], [").snare([8])", ")\n  .snare([8])"]] },
    { bars: 8, why: "they have a room for this", change: [["queen.stop()", ""], ["[[1, 80, hard]]", "[[1, 16]]"], [".rate([6, 2, 3, 8, 4, 1, 1/8, 1/16,\n         3, 6, 8, 1/2, 4])\n  .glide([0, 0, 5, 0, 0, 3, 0])", ".rate(swarm(8, 1/4))"], ["roll(6)", "roll(3)"]] },
    { bars: 4, why: "we can see the stars now", change: [["comb(5, 8)", "comb(1, 8)"], ["heat = 1", "heat = 0.45"]], add: "buzz.stop()\nsaw.stop()\nwings.stop()" },
    { bars: 4, why: "from the sink", change: [["comb(1)", "comb(1, 5)"]], add: "queen.stop()" },
  ],
};

const SPARE = {
  title: "spare key",
  code: `
// spare key
const bpm = 142
const key = "f# minor"
const heat = 0.72
const hall = room({ seconds: 2.2, dark: 0.38 })
const delay = echo({ beats: 1/2, again: 0.44 })

const knock = (last, third = 3) =>
  [[1, 1/2], [1, 1/2], [rest, 1], [third, 2],
   [rest, 1], [5, 1], [last, 2]]
const hand = epiano().play(knock(7), knock(1))
const door = drums("steel")
  .kick([0, 2, 12, 16, 22, 26, 31]).level(-4)
const chain = drums("tight").hat([2, 4, 8, 12, 14])
`,
  commits: [
    { bars: 4, why: "i used to live here" },
    { bars: 4, why: "that's still my name", change: [["knock(7)", "knock(5, 8)"], [".level(-4)", "\n  .snare([8]).level(-4)"]] },
    { bars: 4, why: "that's still my knock", add: `const inside = pluck().play(knock(1, 5))
hand.stop()` },
    { bars: 2, why: "someone does it back", change: [["heat = 0.72", "heat = 0.46"], ["knock(1, 5)", "knock(7)"], ["  .kick([0, 2, 12, 16, 22, 26, 31])", ""], [".snare([8]).level(-4)", ".snare([0, 2, 8, 10, 12, 13, 14, 15]).level(-9)"]] },
    { bars: 2, why: "from very close", add: "door.stop()\ninside.stop()\nchain.stop()\nhush(2)" },
    { bars: 4, why: "leave the chain on", drop: true, change: [["heat = 0.46", "heat = 1"], ["door.stop()\ninside.stop()\nchain.stop()\nhush(2)", "inside.stop()"], [".snare([0, 2, 8, 10, 12, 13, 14, 15]).level(-9)", ".kick([0, 2, 12, 16, 22, 26, 31]).snare([8])"], [".hat([2, 4, 8, 12, 14])", "\n  .hat([2, 4, 8, 12, 14]).clap([8])"]], add: `const turn = (speed, pin = 3) =>
  [[1, 1/2], [1, 1/2], [1, 1, shake(speed)],
   [pin, 2, shake(3)], [1, 3, shake(1)],
   [1, 1, shake(speed)]]
const lock = wobble("talk", {
  goes: "fall", into: ["metal", "growl"]
}).play(turn(4, 5))
  .into([0, 1, 0, 2]).grit([0.55, 0.8])` },
    { bars: 4, why: "just a crack", change: [["turn(4, 5)", "turn(4, 5), turn(6, 1)"]] },
    { bars: 4, why: "that's my coat", change: [["inside.stop()", ""], ["knock(7)", "knock(5, 8)"], ["0, 2, 12, 16, 22, 26, 31", "0, 6, 12, 14, 16, 18, 22, 26"]] },
    { bars: 4, why: "i can see the burn", change: [["turn(4, 5)", "turn(3, 7)"], [".hat([2, 4, 8, 12, 14]).clap", ".hat(n => n === 4 ? roll(3) : !(n % 2))\n  .clap"]] },
    { bars: 4, why: "on the sleeve", change: [["heat = 1", "heat = 0.78"], ["turn(6, 1)", "turn(2)"], [".grit([0.55, 0.8])", ".grit(0.5).level(-5)"]], add: "chain.stop()" },
    { bars: 4, why: "i take my hand away", change: [["turn(3, 7)", "turn(1, 1)"], ["level(-5)", "level(-9)"], ["pluck().play(knock(5, 8))", "pluck().play(knock(1))"]], add: "door.stop()" },
    { bars: 4, why: "i take my name away", change: [["heat = 0.78", "heat = 0.45"], ["[last, 2]", "[last, 6]"]], add: "lock.stop()" },
    { bars: 2, why: "i go downstairs", add: "inside.stop()\nhush(2)" },
    { bars: 4, why: "the knocking follows", change: [["hand.stop()", ""], ["hush(2)", ""], ["knock(5, 8), knock(1)", "knock(3)"], ["[last, 6]", "[last, 2]"]] },
    { bars: 4, why: "one flight behind", change: [["inside.stop()", ""], ["const inside = pluck().play(knock(1))", `const behind = 4
function* follow() {
  for (let t = 0; ; t += 1/2) {
    const n = hand.at(t - behind)
    yield show(n, [n, 1/2])
  }
}
const inside = pluck().play(follow())`]] },
    { bars: 4, why: "one step behind", change: [["chain.stop()", ""], ["behind = 4", "behind = 1"], ["[rest, 1], [third, 2],\n   [rest, 1], [5, 1], [last, 2]", "[third, 1],\n   [5, 1], [last, 1]"], [".clap([8])", ".clap([])"]] },
    { bars: 2, why: "same step", change: [["door.stop()", ""], ["behind = 1", "behind = 0"], [".kick([0, 6, 12, 14, 16, 18, 22, 26]).snare([8])", ".snare(n => n > 11 || !(n % 2)).level(-9)"]] },
    { bars: 2, why: "i turn", add: "door.stop()\nhand.stop()\ninside.stop()\nchain.stop()\nhush(2)" },
    { bars: 4, why: "i'm wearing the coat", drop: true, change: [["heat = 0.45", "heat = 1"], ["lock.stop()", ""], ["door.stop()\nhand.stop()\ninside.stop()\nchain.stop()\nhush(2)", "hand.stop()\ninside.stop()"], [".snare(n => n > 11 || !(n % 2)).level(-9)", ".kick([0, 6, 12, 14, 16, 18, 22, 26]).snare([8])"], ["clap([])", "clap([8])"], [".grit(0.5).level(-9)", ".grit(0.85)"], ["turn(1, 1), turn(2)", "[[1, 64, hard]]"], [".grit(0.85)", ".grit(0.85)\n  .rate(t => 2 ** (3 - 7 * Math.abs(2*t - 1)))"]] },
    { bars: 4, why: "there's a key in the pocket", change: [["hand.stop()", ""], ["epiano().play(knock(3))", "epiano().play(knock(7))"]] },
    { bars: 4, why: "it fits", change: [["roll(3)", "roll(6)"], ["0, 6, 12, 14, 16, 18, 22, 26", "0, 2, 6, 10, 12, 16, 22, 26, 29, 31"], [").snare([8])", ")\n  .snare([8])"]] },
    { bars: 4, why: "i put the chain on", change: [["inside.stop()", ""], ["behind = 0", "behind = 1/2"]] },
    { bars: 4, why: "a little later", change: [["heat = 1", "heat = 0.5"], ["knock(7)", "knock(1)"]], add: "door.stop()\nchain.stop()\nlock.stop()\ninside.stop()" },
    { bars: 4, why: "somebody knocks", change: [["inside.stop()", "hand.stop()"], ["behind = 1/2", "behind = 0"], ["[5, 1], [last, 1]", "[5, 1], [last, 1], [rest, 12]"]] },
  ],
};

export default genre("dubstep", [LOCK, DIVER, HOUNDS, WRECK, TOLL, RADIO, BEES, SPARE], {
  endless,
  master: { loud: 2.5, top: 0.5 },
  house: {
    "strings cello": { octave: 3, level: -7 }, singer: { octave: 4, level: -5, room: -8 }, "wobble talk": { level: -1 },
    pluck: { level: -4, octave: 5, echo: -14, room: -12 }, epiano: { octave: 4, level: -3, room: -10 },
    lead: { level: -5, octave: 4, open: 3200, room: -9, echo: -16 },
    "drums dub": { level: 2.5 }, "wobble bark": { level: 2, sub: 0.39 }, strings: { octave: 4, level: -5, room: -9 },
    stab: { octave: 4, level: -8, room: -12 }, piano: { octave: 4, level: -4, room: -12, echo: -16 },
    drums: { level: 1, press: 0.45, room: -21 }, "drums tight": { level: -3, press: 0.25, cut: 185, room: -12 },
    wobble: { level: -2.5, sub: 0.68, duck: 0.64, room: -30 },
    bell: { level: -3, octave: 4, room: -9, echo: -12 }, tubular: { level: -5, room: -7 },
    voice: { level: -5, octave: 4, room: -9, echo: -12, cut: 190 },
  },
});
