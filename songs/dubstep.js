// Dubstep. One floor, in the mouth itself.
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
    { bars: 4, why: "the boat gets smaller", change: [["rope.stop()", ""], ["signal(5, 7))", "signal(8))\n  .filter(t => 1 - 0.7 * t)"]] },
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

export default genre("dubstep", [LOCK, DIVER], {
  master: { loud: 2.5, top: 0.5 },
  house: {
    drums: { level: 1, press: 0.45, room: -21 }, "drums tight": { level: -3, press: 0.25, cut: 185, room: -12 },
    wobble: { level: -2.5, sub: 0.68, duck: 0.64, room: -30 },
    bell: { level: -3, octave: 4, room: -9, echo: -12 }, tubular: { level: -5, room: -7 },
    voice: { level: -5, octave: 4, room: -9, echo: -12, cut: 190 },
  },
});
