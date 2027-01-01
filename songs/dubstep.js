// Dubstep. One floor, in the mouth itself.
import endless from "../ghost/endless/dubstep.js";
import { genre } from "../ghost/song.js";
import interpreter from "./dubstep-interpreter.js";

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
    { bars: 4, why: "two to come up", change: [["signal(5)", "signal(8, 5)"]], add: `const depth = 3
const sink = x => x + depth*x*(16-x)/160
const reply = signal(1)
function* call() {
  for (;;) {
    const echoing = timed(rope.tune, sink)
    for (const [i, note] of echoing.entries()) {
      const [n, b] = note
      const d = i % 2 ? n : reply[i][0]
      yield show(d, [d, b])
    }
  }
}
const diver = voice("oo").play(call())` },
    { bars: 4, why: "three means cut the rope", change: [["heat = 0.56", "heat = 0.76"]], add: `
const air = (lung, deep) => t =>
  deep + (lung - deep) * Math.sin(Math.PI * t)**2
const sea = wobble("water", {
  into: ["growl", "radio"], level: -1
}).play([[1, 8]])
  .rate(air(2, 1/4))
  .into([0, 1, 2, 1])
  .grit([0.7, 1, 0.4]).level(-9)` },
    { bars: 4, why: "we've never had three", change: [["signal(1)", "signal(5)"], ["depth = 3", "depth = 6"], ["air(2, 1/4)", "air(3, 1/2)"]], add: `const foam = drums("tight")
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
    { bars: 4, why: "the diver's lamp", change: [["diver.stop()", ""], ["depth = 6", "depth = 8"], ["signal(5)", "signal(8, 7)"], ["kick([0])", "kick([0, 6, 12, 16, 19, 22, 26, 30])"]] },
    { bars: 4, why: "pointing down", change: [["signal(8, 7)", "signal(1)"], ["depth = 8", "depth = -8"], ["[0, 2, 4, 6, 8, 12, 14]", "\n  n => n === 12 ? roll(6) : n % 2 === 0"]] },
    { bars: 4, why: "one", change: [["heat = 1", "heat = 0.4"], ["rope.stop()", "sea.stop()\nhull.stop()\nfoam.stop()\ndiver.stop()"], ["signal(8))\n  .filter(t => 1 - 0.7 * t)", "\n  [[1, 4], [rest, 12]])"]] },
    { bars: 2, why: "two", change: [["[1, 4], [rest, 12]", "[1, 1], [1, 1], [rest, 6]"]] },
    { bars: 2, why: "he puts his finger to his lips", add: "rope.stop()\nhush(2)" },
    { bars: 4, why: "something takes a breath", drop: true, change: [["heat = 0.4", "heat = 1"], ["sea.stop()\nhull.stop()\nfoam.stop()", ""], ["hush(2)", ""], ["[[1, 96, hard]]", "[[1, 8]]"], ["t => air(6, 1/16)((t * 4) % 1)", "air(6, 1/4)"], ["  .glide([0, 1, 0, 0, -3, 0, 0, 7, 0])", ""]] },
    { bars: 4, why: "and another", change: [["air(6, 1/4)", "air(8, 2)"], ["[[1, 8]]", "[[1, 6], [2, 1], [1, 1]]"]] },
    { bars: 4, why: "it's wearing the other suit", change: [["diver.stop()", ""], ["depth = -8", "depth = 0"], ["signal(1)", "signal(5)"], ["Math.PI * t", "3 * Math.PI * t"]] },
    { bars: 4, why: "the one we left on deck", change: [["rope.stop()", ""], ["[[1, 1], [1, 1], [rest, 6]]", "signal(1)"], ["air(8, 2)", "air(6, 1/2)"]] },
    { bars: 4, why: "three", change: [["heat = 1", "heat = 0.5"], ["signal(1)", "[[1, 1], [1, 1], [1, 1], [rest, 13]]"]], add: "sea.stop()\nhull.stop()\nfoam.stop()\ndiver.stop()" },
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
    { bars: 4, why: "i put the chain on", change: [["inside.stop()", ""], ["behind = 0", "behind = 1/2"], ["n => n === 4 ? roll(6) : !(n % 2)", "() => inside.speaks() ? roll(3) : false"]] },
    { bars: 4, why: "a little later", change: [["heat = 1", "heat = 0.5"], ["knock(7)", "knock(1)"]], add: "door.stop()\nchain.stop()\nlock.stop()\ninside.stop()" },
    { bars: 4, why: "somebody knocks", change: [["inside.stop()", "hand.stop()"], ["behind = 1/2", "behind = 0"], ["[5, 1], [last, 1]", "[5, 1], [last, 1], [rest, 12]"]] },
  ],
};

export default genre("dubstep", [interpreter, DIVER, SPARE], {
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
