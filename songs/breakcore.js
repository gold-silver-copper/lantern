// Breakcore: programs. A break is played once and recorded, and put together again by its eighths; against it something that is meant.
import { endless, fresh } from "../ghost/endless/breakcore.js";
import { genre } from "../ghost/song.js";

const PAPER = {
  title: "paper cuts",
  code: `
// paper cuts
const bpm = 176
const key = "a minor"
const heat = 0.45
const hall = room({ seconds: 2.8, dark: 0.5 })
const delay = echo({ beats: 3/4, again: 0.4 })

const line = (a, b, end) =>
  [[a, 3/2], [b, 1/2], [end, 2]]
const keys = piano({ octave: 4 })
  .play(line(5, 3, 1), line(6, 5, 3),
        line(5, 7, 8), line(7, 5, 4))

const amen = drums("break")
  .ride(n => n % 2 === 0)
  .kick([0, 2, 10, 11, 16, 18, 26])
  .snare([4, 12, 20, 30])
  .ghost([7, 9, 15, 17, 23, 25])
  .record(138)

amen.play((i, bar) => i + 8 * (bar % 2))
  .filter(0.45)
`,
  commits: [
    { bars: 4, why: "a drummer in the next room, a piano in this one" },
    { bars: 4, drop: true, why: "open the door", change: [["heat = 0.45", "heat = 1"], ["\n  .filter(0.45)", ""]], add: `
const way = [1, 6, 3, 7]
const dig = (root, hop = 4) =>
  [[root, 3], [root + hop, 1, slide]]
const low = reese({ open: 420 })
  .play(way.flatMap(root => dig(root)))` },
    { bars: 4, why: "first cut. just the corner", change: [["amen.play((i, bar) => i + 8 * (bar % 2))", `const cut = (at, times = 4) =>
  slice(at, { times })
amen.play(
  [0, 1, 2, 3, 4, 5, 6, cut(6)],
  [8, 9, 10, 11, 0, 1, 2, cut(2)],
)`]] },
    { bars: 4, why: "deeper", change: [["6, cut(6)", "cut(6), 7"], ["2, cut(2)", "cut(2, 6), cut(2, 8)"]] },
    { bars: 8, why: "the piano stops to look at it", change: [["heat = 1", "heat = 0.55"], ["cut(6), 7", "6, 7"], ["cut(2, 6), cut(2, 8)", "2, cut(6, 3)"]], add: `
const pad = haze("strings")
  .play(way.map(root => chord(root)))

keys.stop()` },
    { bars: 4, why: "a girl reads the letter backwards", add: `
const her = voice("ah", { octave: 4 })
  .play([[8, 3], [7, 1], [5, 4]],
        [[8, 3], [10, 1], [9, 4]])
  .means("aches")`, change: [["[8, 9, 10, 11,", "[8, 9, back(10), 11,"], ["const cut =", "const back = at => slice(at, { back: true })\nconst cut ="]] },
    { bars: 2, why: "hold it up to the light", change: [["heat = 0.55", "heat = 0.42"], ["\n)", "\n).filter(t => 0.8 - t / 2)"]], add: "low.stop()" },
    { bars: 1, why: "tear", change: [["  [0, 1, 2, 3, 4, 5, 6, 7],\n  [8, 9, back(10), 11, 0, 1, 2, cut(6, 3)],", "  [2, 2, 2, 2, 2, 2].map(at => cut(at)),\n  [slice(2, { times: 16, climb: 12, long: 2 })],"], ["0.8 - t / 2", "0.4 + t / 2"]], add: "her.stop()\npad.stop()" },
    { bars: 1, why: "in two", change: [["line(5, 3, 1), line(6, 5, 3),\n        line(5, 7, 8), line(7, 5, 4)", "line(5, 3, 1)"], ["keys.stop()", ""]], add: "amen.stop()\nhush(2)" },
    { bars: 4, drop: true, why: "confetti", change: [["heat = 0.42", "heat = 1"], ["line(5, 3, 1)", "line(5, 3, 1), line(6, 5, 3),\n        line(5, 7, 8), line(7, 5, 4)"], ["low.stop()\nher.stop()\npad.stop()\namen.stop()\nhush(2)", ""], ["\n).filter(t => 0.4 + t / 2)", "\n)"], ["  [2, 2, 2, 2, 2, 2].map(at => cut(at)),\n  [slice(2, { times: 16, climb: 12, long: 2 })],", `  [0, 1, cut(2), 3, 0, 6, cut(6, 6), 7],
  [cut(0), 1, 2, 10, 0, 1, stairs(2)],
  [8, 8, 10, 2, 4, 5, cut(6), 15],
  [cut(2, 3), cut(2, 3), back(10),
   0, 1, stairs(6), 7],`], ["const cut =", "const stairs = at =>\n  slice(at, { times: 8, climb: 12, long: 2 })\nconst cut ="]], add: `
const stomp = drums("gabber")
  .kick(n => n === 0 || n === 6 || n === 10)` },
    { bars: 4, why: "every sentence gets an answer", change: [["[8, 8, 10, 2, 4, 5, cut(6), 15]", "[0, 1, 2, 3, cut(10), back(10), stairs(2)]"], ["[cut(0), 1, 2, 10,", "[cut(0, 8), 1, cut(2), 10,"]] },
    { bars: 4, why: "octaves. she means it now", change: [["const keys = piano({ octave: 4 })", "const both = notes =>\n  notes.map(([n, beats]) => [[n - 7, n], beats])\nconst keys = piano({ octave: 4 })"], [".play(line(5, 3, 1), line(6, 5, 3),\n        line(5, 7, 8), line(7, 5, 4))", ".play(both(line(5, 3, 1)), both(line(6, 5, 3)),\n        both(line(5, 7, 8)), both(line(7, 5, 4)))"]] },
    { bars: 4, why: "the bass starts running", change: [["[[root, 3], [root + hop, 1, slide]]", "[root, root + 7, root, root + hop,\n   root + 2, root, root + 7, root + hop]\n    .map(n => [n, 1/2])"], ["n === 0 || n === 6 || n === 10", "n % 4 === 0 || n === 14"]] },
    { bars: 8, why: "half as fast. see what it was", change: [["heat = 1", "heat = 0.45"], ["\n)", "\n).filter(0.6)"], ["  [0, 1, cut(2), 3, 0, 6, cut(6, 6), 7],\n  [cut(0, 8), 1, cut(2), 10, 0, 1, stairs(2)],\n  [0, 1, 2, 3, cut(10), back(10), stairs(2)],\n  [cut(2, 3), cut(2, 3), back(10),\n   0, 1, stairs(6), 7],", "  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),"], ["const cut =", "const half = at => slice(at, { slow: 2, long: 2 })\nconst cut ="]], add: "low.stop()\nstomp.stop()\nher.stop()" },
    { bars: 4, why: "the girl again, forwards", change: [["her.stop()", "amen.stop()"], ["heat = 0.45", "heat = 0.4"]] },
    { bars: 2, why: "where are the scissors", change: [["amen.stop()", "keys.stop()"], ["  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),", "  [0, 1, 0, 1, 0, 1, cut(2), cut(2)],"], ["filter(0.6)", "filter(t => 0.3 + t / 3)"]] },
    { bars: 1, why: "here", change: [["  [0, 1, 0, 1, 0, 1, cut(2), cut(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => cut(2, n)),"], ["0.3 + t / 3", "0.6 + t / 3"]], add: "pad.stop()\nher.stop()" },
    { bars: 1, why: "quiet, now", change: [["both(line(5, 3, 1)), both(line(6, 5, 3)),\n        both(line(5, 7, 8)), both(line(7, 5, 4))", "line(5, 3, 1)"], ["keys.stop()\n", ""]], add: "amen.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "every piece at once", change: [["heat = 0.4", "heat = 1"], ["low.stop()\nstomp.stop()\npad.stop()\nher.stop()\namen.stop()\nhush(3)", ""], [".play(line(5, 3, 1))", ".play(both(line(5, 3, 1)), both(line(6, 5, 3)),\n        both(line(5, 7, 8)), both(line(7, 5, 4)))"], ["\n).filter(t => 0.6 + t / 3)", "\n)"], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => cut(2, n)),", `  [0, 2, cut(6), 10, 0, 1, cut(2, 6), 6],
  [back(8), 10, 0, 2, stairs(6), cut(2), 7],
  [0, 0, 2, 2, 6, 6, 10, 10],
  [cut(2, 8), cut(2, 8), back(10), back(10),
   stairs(6), cut(15, 8), cut(15, 8)],`]] },
    { bars: 4, why: "up a third. keep going", change: [["\"a minor\"", "\"c minor\""], ["[0, 0, 2, 2, 6, 6, 10, 10]", "[0, 1, cut(2), 3, 0, 6, stairs(6)]"]] },
    { bars: 4, why: "no more paper", change: [["  [0, 2, cut(6), 10, 0, 1, cut(2, 6), 6],\n  [back(8), 10, 0, 2, stairs(6), cut(2), 7],", "  [2, 6, 10, 2, 6, 10, 2, 6].map(at => cut(at, 6)),\n  [stairs(2), stairs(6), stairs(10), stairs(15)],"], ["n % 4 === 0 || n === 14", "n % 2 === 0"]] },
    { bars: 4, why: "a clean edge", change: [["\"c minor\"", "\"a minor\""], ["heat = 1", "heat = 0.6"], ["  [2, 6, 10, 2, 6, 10, 2, 6].map(at => cut(at, 6)),\n  [stairs(2), stairs(6), stairs(10), stairs(15)],\n  [0, 1, cut(2), 3, 0, 6, stairs(6)],\n  [cut(2, 8), cut(2, 8), back(10), back(10),\n   stairs(6), cut(15, 8), cut(15, 8)],", "  (i, bar) => i + 8 * (bar % 2),"]], add: "stomp.stop()\nlow.stop()" },
    { bars: 4, why: "piano, one finger, with a plaster on it", change: [["heat = 0.6", "heat = 0.4"], [".play(both(line(5, 3, 1)), both(line(6, 5, 3)),\n        both(line(5, 7, 8)), both(line(7, 5, 4)))", ".play(line(5, 3, 1), line(6, 5, 3),\n        line(5, 7, 8), line(7, 5, 4))\n  .filter(t => 1 - t / 2)"]], add: "amen.stop()\npad.stop()\nher.stop()" },
  ],
};

// Form: slow cavernous 156 bpm with choir, soprano, black-metal shriek and an unbroken 16-bar growl-to-tear wub.
const VESPERS = {
  title: "the choir did not leave",
  code: `
// the choir did not leave
const bpm = 156
const key = "f# minor"
const heat = 0.45
const hall = room({ seconds: 4.8, dark: 0.6 })
const delay = echo({ beats: 3/4, again: 0.45 })

const way = [1, 6, 4, 5]
const chant = (top = 8, by = 0) =>
  up([[5, 3], [6, 1], [top, 3], [top - 1, 1]], by)
const loft = choir({ octave: 3, singers: 3 })
  .play(way.map(root => chord(root)))
  .means("breathes")

const iron = drums("heavy")
  .hat(n => n % 2 === 0)
  .kick([0, 3, 6, 10, 16, 22, 26, 27])
  .snare([4, 12, 20, 28, 30])
  .ride(n => n % 4 === 0)
  .record(128)

iron.play((i, bar) => i + 8 * (bar % 2))
  .filter(0.35)
`,
  commits: [
    { bars: 4, why: "turn the key in the porch" },
    { bars: 4, why: "somebody is still in the loft", change: [["heat = 0.45", "heat = 0.52"]], add: `
const high = singer("soprano", { octave: 4 })
  .play(chant(8), chant(6, -1))
  .means("aches")` },
    { bars: 2, why: "the iron gate swings shut", change: [["heat = 0.52", "heat = 0.46"], [".filter(0.35)", ".filter(t => 0.35 + 0.5 * t)"]], add: "loft.stop()" },
    { bars: 1, why: "locked from inside", change: [["heat = 0.46", "heat = 0.42"], ["iron.play((i, bar) => i + 8 * (bar % 2))", `const toll = (at, n = 4) => slice(at, { times: n })
iron.play(
  [2, 2, 2, 2, 2, 2].map(at => toll(at)),
  [slice(2, { times: 12, climb: 12, long: 2 })],
)`]], add: "high.stop()" },
    { bars: 1, why: "listen", add: "iron.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "the bell rope drops", change: [["heat = 0.42", "heat = 1"], ["loft.stop()\nhigh.stop()\niron.stop()\nhush(3)", ""], ["\n  .filter(t => 0.35 + 0.5 * t)", ""], ["const toll =", "const flip = at => slice(at, { back: true })\nconst rise = at =>\n  slice(at, { times: 8, climb: 12, long: 2 })\nconst toll ="], ["  [2, 2, 2, 2, 2, 2].map(at => toll(at)),\n  [slice(2, { times: 12, climb: 12, long: 2 })],", `  [0, 1, toll(2), 3, 4, 5, toll(6, 6), 7],
  [8, 9, flip(10), 11, 0, 1, rise(2)],`]], add: `
const dig = (root, top = 5) =>
  [[hard(root), 3], [slide(top), 1]]
const low = sub808({ drive: 1.7, ring: 2.4 })
  .play([1, 3, 1, 2].flatMap(root => dig(root)))

const tick = (every = 2, r = 3) => (n, bar) =>
  bar % 2 && n > 11 ? roll(r) : n % every === 0
const tops = drums("tight").hat(tick())` },
    { bars: 4, why: "she climbs to the third bay", change: [["chant(8), chant(6, -1)", "chant(10), chant(8, -1)"], ["[8, 9, flip(10), 11, 0, 1, rise(2)],", "[8, 9, flip(10), 11, toll(0), 1, rise(6)],"]] },
    { bars: 4, why: "pipes wake under the floorboards", change: [["hat(tick())", "hat(tick(2, 6))"]], add: `
const pipes = organ("principal", { octave: 3 })
  .play(chant(8), chant(6, -1))` },
    { bars: 4, why: "something in the belfry answers", change: [["[0, 1, toll(2), 3, 4, 5, toll(6, 6), 7],", "[0, 1, toll(2, 6), 3, toll(4), 5, rise(6)],"]], add: `
const shriek = scream("shriek", { octave: 4 })
  .play([[rest, 2], [5, 2], [rest, 4],
         [8, 2, bend(-4)], [rest, 6]])` },
    { bars: 4, why: "the nave breathes in", change: [["heat = 1", "heat = 0.62"]], add: `
const maw = wobble("growl", { into: "tear", sub: 1 })
  .play([[1, 64]])
  .rate(t => 4 * (1 - t) + 1/4)
  .into(t => t)

low.stop()
pipes.stop()
shriek.stop()
tops.stop()` },
    { bars: 4, why: "stone sweats", change: [["heat = 0.62", "heat = 0.68"], ["const toll =", "const half = at => slice(at, { slow: 2, long: 2 })\nconst toll ="], ["  [0, 1, toll(2, 6), 3, toll(4), 5, rise(6)],\n  [8, 9, flip(10), 11, toll(0), 1, rise(6)],", "  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),"]], add: "high.stop()" },
    { bars: 4, why: "the wub eats the candles", change: [["heat = 0.68", "heat = 0.78"], ["  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),", "  [0, 1, flip(2), 3, 0, flip(6), toll(6), 7],\n  [8, flip(10), 0, 1, toll(2, 6), 7, 15, 15],"]] },
    { bars: 4, why: "all sixteen bars of it", change: [["heat = 0.78", "heat = 0.88"], ["shriek.stop()\n", ""], ["toll(2, 6), 7, 15, 15", "rise(2), toll(6, 8)"]] },
    { bars: 8, why: "only the choir left in the dark", change: [["heat = 0.88", "heat = 0.4"], ["high.stop()", "maw.stop()"], ["chant(10), chant(8, -1)", "chant(7), chant(6, -1)"]], add: "iron.stop()\nshriek.stop()" },
    { bars: 2, why: "footsteps in the vestry", change: [["heat = 0.4", "heat = 0.46"], ["iron.stop()\n", ""], ["  [0, 1, flip(2), 3, 0, flip(6), toll(6), 7],\n  [8, flip(10), 0, 1, rise(2), toll(6, 8)],", "  [0, 1, 0, 1, 0, 1, toll(2), toll(2)],"], ["\n)", "\n).filter(t => 0.3 + 0.55 * t)"]], add: "high.stop()" },
    { bars: 1, why: "do not turn round", change: [["  [0, 1, 0, 1, 0, 1, toll(2), toll(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => toll(2, n)),"]], add: "loft.stop()" },
    { bars: 1, why: "the candle goes out", add: "iron.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "the choir never left", change: [["heat = 0.46", "heat = 1"], ["low.stop()\npipes.stop()\ntops.stop()\nmaw.stop()\nshriek.stop()\nhigh.stop()\nloft.stop()\niron.stop()\nhush(3)", "maw.stop()"], ["\n).filter(t => 0.3 + 0.55 * t)", "\n)"], ["chant(7), chant(6, -1)", "chant(10), chant(8, -1)"], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => toll(2, n)),", `  [0, 2, toll(6), 10, 0, 1, toll(2, 6), 7],
  [flip(8), 10, 0, 2, rise(6), toll(2), 7],
  [0, 0, 2, 2, 6, 6, 10, 10],
  [toll(2, 8), toll(2, 8), flip(10), flip(10),
   rise(6), toll(15, 8), toll(15, 8)],`]] },
    { bars: 4, why: "every stone knows the tune", change: [["[[5, 3], [6, 1], [top, 3], [top - 1, 1]]", "[[5, 3/2], [6, 1/2], [8, 2],\n      [top, 3], [top - 1, 1]]"], [".play([[rest, 2], [5, 2], [rest, 4],\n         [8, 2, bend(-4)], [rest, 6]])", ".play(chant(8, -2), chant(6, -3))"]] },
    { bars: 4, why: "up a tone. the roof lifts", change: [["\"f# minor\"", "\"g# minor\""], ["dig(root)", "dig(root, 8)"], ["hat(tick(2, 6))", "hat(tick(1, 6))"]] },
    { bars: 4, why: "the bass starts running", change: [["[[hard(root), 3], [slide(top), 1]]", "[root, root, root + 2, root,\n   root, root + 1, root, top]\n    .map(n => [n, 1/2])"], ["[0, 0, 2, 2, 6, 6, 10, 10]", "[rise(2), rise(6), rise(10), rise(15)]"]] },
    { bars: 4, why: "unlock the porch", change: [["\"g# minor\"", "\"f# minor\""], ["heat = 1", "heat = 0.55"], ["  [0, 2, toll(6), 10, 0, 1, toll(2, 6), 7],\n  [flip(8), 10, 0, 2, rise(6), toll(2), 7],\n  [rise(2), rise(6), rise(10), rise(15)],\n  [toll(2, 8), toll(2, 8), flip(10), flip(10),\n   rise(6), toll(15, 8), toll(15, 8)],", "  (i, bar) => i + 8 * (bar % 2),"]], add: "tops.stop()\nshriek.stop()\nlow.stop()" },
    { bars: 4, why: "leave the door on the latch", change: [["heat = 0.55", "heat = 0.38"], [".means(\"breathes\")", ".means(\"breathes\")\n  .filter(t => 0.9 - 0.55 * t)"]], add: "iron.stop()\npipes.stop()\nhigh.stop()" },
  ],
};

// Form: bright major-key cello/choir/witch breakcore that literally slices its motif off mid-sentence before a beep.
const CUTOFF = {
  title: "mid-sentence",
  code: `
// mid-sentence
const bpm = 172
const key = "f major"
const heat = 0.45
const hall = room({ seconds: 3.4, dark: 0.48 })
const delay = echo({ beats: 3/4, again: 0.42 })

const way = [1, 5, 6, 4]
const say = (end = 8, by = 0, cut = 6) =>
  up([[5, 3/2], [6, 1/2], [end, 2],
      [7, 3/2], [5, 1/2], [5, 2]], by).slice(0, cut)

const bow = cello({ octave: 3 })
  .play(say(8), say(6))
  .means("sings")

const hall2 = choir({ octave: 3, singers: 3 })
  .play(way.map(root => chord(root)))

const tape1 = drums("studio")
  .hat(n => n !== 7 && n < 14)
  .kick([0, 2, 6, 10, 13, 16, 18, 22, 26, 29])
  .snare([4, 12, 20, 28, 30])
  .open([7, 13])
  .record(128)

tape1.play((i, bar) => i + 8 * (bar % 2))
  .filter(0.4)
`,
  commits: [
    { bars: 4, why: "leave a message after the tone" },
    { bars: 4, why: "hi. it's me. i know it's late", change: [["heat = 0.45", "heat = 0.52"], [".filter(0.4)", ".filter(t => 0.4 + 0.4 * t)"]], add: `
const hush2 = witch({ octave: 4 })
  .play(say(8), say(6))` },
    { bars: 4, why: "i almost did not dial", change: [["heat = 0.52", "heat = 0.58"], [".play(say(8), say(6))\n  .means", ".play(say(8), say(10))\n  .means"], ["tape1.play((i, bar) => i + 8 * (bar % 2))", `const chop = (at, n = 4) => slice(at, { times: n })
tape1.play(
  [0, 1, 2, 3, 4, 5, 6, chop(6)],
  [8, 9, 10, 11, 0, 1, 2, chop(2)],
)`]] },
    { bars: 2, why: "wait, is it recording", change: [["heat = 0.58", "heat = 0.46"], ["  [0, 1, 2, 3, 4, 5, 6, chop(6)],\n  [8, 9, 10, 11, 0, 1, 2, chop(2)],", "  [0, 1, 0, 1, 0, 1, chop(2), chop(2)],"], ["0.4 + 0.4 * t", "0.75 - 0.35 * t"]], add: "hall2.stop()" },
    { bars: 1, why: "okay", change: [["heat = 0.46", "heat = 0.42"], ["  [0, 1, 0, 1, 0, 1, chop(2), chop(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => chop(2, n)),"], ["0.75 - 0.35 * t", "0.4 + 0.5 * t"]], add: "hush2.stop()" },
    { bars: 1, why: "so—", change: [[".play(say(8), say(10))", ".play(say(8, 0, 3))"]], add: "tape1.stop()\nhush(2)" },
    { bars: 4, drop: true, why: "what i actually called to say", change: [["heat = 0.42", "heat = 1"], ["hall2.stop()\nhush2.stop()\ntape1.stop()\nhush(2)", ""], ["\n  .filter(t => 0.4 + 0.5 * t)", ""], [".play(say(8, 0, 3))", ".play(say(8), say(6))"], ["const chop =", "const flip = at => slice(at, { back: true })\nconst climb = at =>\n  slice(at, { times: 8, climb: 12, long: 2 })\nconst chop ="], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => chop(2, n)),", `  [0, 1, chop(2), 3, 0, 6, chop(6, 6), 7],
  [chop(0), 1, flip(10), 11, 0, 1, climb(2)],`]], add: `
const walk = (root, top = 5) =>
  [[hard(root), 3], [slide(top), 1]]
const low = reese({ open: 320, sub: 1, level: -5 })
  .play([1, 0, 1, 4].flatMap(root => walk(root)))

const snap = drums("break")
  .ride(n => n % 2 === 0)
  .kick([0, 2, 10, 16, 18, 26])
  .snare([4, 12, 20, 30])
  .record(140)
snap.play([0, 1, 2, 3, 4, 5, chop(6), 7])` },
    { bars: 4, why: "no, start from tuesday", change: [[".play(say(8), say(6))\n  .means", ".play(say(10), say(8))\n  .means"], ["snap.play([0, 1, 2, 3, 4, 5, chop(6), 7])", "snap.play([0, 1, chop(2), 3, flip(10), 5, chop(6), 7])"]] },
    { bars: 4, why: "you left your coat on the chair", change: [[".play(say(10), say(8))", ".play(say(8, 7), say(10, 7))"], ["[0, 1, chop(2), 3, 0, 6, chop(6, 6), 7],", "[0, 2, chop(6), 10, 0, 1, chop(2, 6), 7],"]] },
    { bars: 4, why: "the bass walks under the static", change: [["[[hard(root), 3], [slide(top), 1]]", "[root, root, root + 2, root,\n   root + 1, root, root + 4, top]\n    .map(n => [n, 1/2])"], ["flip(10), 5, chop(6), 7]", "flip(10), 5, climb(6)]"]] },
    { bars: 4, why: "i kept meaning to drop it off", change: [["heat = 1", "heat = 0.62"], [".play(say(8, 7), say(10, 7))", ".play(say(8), say(6))"], ["  [0, 2, chop(6), 10, 0, 1, chop(2, 6), 7],\n  [chop(0), 1, flip(10), 11, 0, 1, climb(2)],", "  [0, 1, 2, 3, 4, 5, chop(6), 7],\n  [8, 9, 10, 11, 0, 1, 2, chop(2)],"]], add: "snap.stop()" },
    { bars: 8, why: "she finally says the name", change: [["heat = 0.62", "heat = 0.44"]], add: `
const she = singer("soprano", { octave: 4 })
  .play(say(10, 1), say(8, 1))
  .means("sings")

tape1.stop()
low.stop()` },
    { bars: 8, why: "the kitchen clock is loud on the line", change: [["heat = 0.44", "heat = 0.52"], ["tape1.stop()\n", ""], ["const chop =", "const half = at => slice(at, { slow: 2, long: 2 })\nconst chop ="], ["  [0, 1, 2, 3, 4, 5, chop(6), 7],\n  [8, 9, 10, 11, 0, 1, 2, chop(2)],", "  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),"]], add: "hall2.stop()" },
    { bars: 4, why: "you always hated voicemails", change: [["heat = 0.52", "heat = 0.58"], ["const hush2 = witch({ octave: 4 })\n  .play(say(8), say(6))", "const hush2 = witch({ octave: 4 })\n  .play(say(10), say(8))"], ["[4, 5, 6, 7].map(at => half(at)),", "[0, 1, flip(6), 3, 4, 5, chop(6), 7],"]] },
    { bars: 2, why: "thirty seconds left", change: [["heat = 0.58", "heat = 0.48"], ["  [0, 1, 2, 3].map(at => half(at)),\n  [0, 1, flip(6), 3, 4, 5, chop(6), 7],", "  [0, 1, 0, 1, 0, 1, chop(2), chop(2)],"], ["  [0, 1, 0, 1, 0, 1, chop(2), chop(2)],\n)", "  [0, 1, 0, 1, 0, 1, chop(2), chop(2)],\n).filter(t => 0.35 + 0.5 * t)"]], add: "hush2.stop()" },
    { bars: 1, why: "wait", change: [["heat = 0.48", "heat = 0.42"], ["  [0, 1, 0, 1, 0, 1, chop(2), chop(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => chop(2, n)),"]], add: "she.stop()" },
    { bars: 1, why: "i am not done", add: "tape1.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "the whole thing in one breath", change: [["heat = 0.42", "heat = 1"], ["snap.stop()\n", ""], ["low.stop()\nhall2.stop()\nhush2.stop()\nshe.stop()\ntape1.stop()\nhush(3)", ""], ["\n).filter(t => 0.35 + 0.5 * t)", "\n)"], [".play(say(8), say(6))", ".play(say(8, 7), say(10, 7))"], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => chop(2, n)),", `  [0, 2, chop(6), 10, 0, 1, chop(2, 6), 7],
  [flip(8), 10, 0, 2, climb(6), chop(2), 7],
  [0, 0, 2, 2, 6, 6, 10, 10],
  [chop(2, 8), chop(2, 8), flip(10), flip(10),
   climb(6), chop(15, 8), chop(15, 8)],`]] },
    { bars: 4, why: "say it straight", change: [["[7, 3/2], [5, 1/2], [5, 2]", "[9, 3/2], [8, 1/2], [6, 2]"]] },
    { bars: 4, why: "up a tone, almost there", change: [["\"f major\"", "\"g major\""], ["snap.play([0, 1, chop(2), 3, flip(10), 5, climb(6)])", "snap.play([chop(2, 8), 1, flip(10), 3, climb(6), 7])"]] },
    { bars: 4, why: "listen, before it cuts—", change: [["walk(root)", "walk(root, 7)"], ["[0, 0, 2, 2, 6, 6, 10, 10]", "[climb(2), climb(6), climb(10), climb(15)]"]] },
    { bars: 1, why: "and what i meant was—", change: [[".play(say(10, 1), say(8, 1))", ".play(say(10, 1, 3))"], ["  [0, 2, chop(6), 10, 0, 1, chop(2, 6), 7],\n  [flip(8), 10, 0, 2, climb(6), chop(2), 7],\n  [climb(2), climb(6), climb(10), climb(15)],\n  [chop(2, 8), chop(2, 8), flip(10), flip(10),\n   climb(6), chop(15, 8), chop(15, 8)],", "  [chop(2), chop(2, 8), null, null,\n   null, null, null, null],"]], add: "snap.stop()\nlow.stop()\nhall2.stop()\nhush2.stop()\nhush(2)" },
    { bars: 4, why: "beep", change: [["heat = 1", "heat = 0.35"], ["hush(2)", "tape1.stop()\nbow.stop()\nshe.stop()"]], add: `
const end = bell("glass", { octave: 5 })
  .play([[5, 1], [rest, 15]])` },
  ],
};


// Form: drop in bar 1, then pulled back to bare erhu silk before sewing back twice.
const THREAD = {
  title: "silk on a razor",
  code: `
// silk on a razor
const bpm = 184
const key = "e dorian"
const heat = 1
const hall = room({ seconds: 3.1, dark: 0.45 })
const delay = echo({ beats: 3/4, again: 0.42 })

const way = [1, 4, 6, 5]
const stitch = (end = 6, by = 0) =>
  up([[5, 3/2], [6, 1/2], [8, 2],
      [9, 3/2], [8, 1/2], [end, 2]], by)
const tail = (end = 1, by = 0) =>
  up([[5, 3/2], [4, 1/2], [3, 1], [5, 1],
      [2, 3], [end, 1]], by)

const silk = erhu({ octave: 4, level: -2 })
  .play(stitch(6), tail(1))
  .bright(0.45)
  .means("sings")

const snip = (at, n = 4) => slice(at, { times: n })
const spool = drums("wood")
  .hat(n => n !== 7 && n < 14)
  .kick([0, 2, 6, 10, 13, 16, 18, 22, 26, 29])
  .snare([4, 12, 20, 28, 30])
  .open([7, 13])
  .ride(n => n % 2 === 0)
  .record(132)
spool.play(
  [0, 1, snip(2), 3, 4, 5, snip(6, 6), 7],
  [8, 9, 10, 11, 0, 1, snip(2, 8), 7],
)

const bobbin = (root, top = 5) =>
  [[hard(root), 3], [slide(top), 1]]
const low = reese({ open: 340, sub: 0.85, level: -5 })
  .play([1, 4, 1, 2].flatMap(root => bobbin(root)))
`,
  commits: [
    { bars: 8, drop: true, why: "the machine already ran away" },
    { bars: 4, why: "catch the hem", change: [["const snip =", "const flip = at => slice(at, { back: true })\nconst pull = at =>\n  slice(at, { times: 8, climb: 12, long: 2 })\nconst snip ="], ["[8, 9, 10, 11, 0, 1, snip(2, 8), 7],", "[8, 9, flip(10), 11, 0, 1, pull(2)],"]] },
    { bars: 4, why: "a voice over the bobbin", change: [["[0, 1, snip(2), 3, 4, 5, snip(6, 6), 7],", "[0, 1, 2, 3, snip(4), 5, pull(6)],"]], add: `
const seam = singer("alto", { octave: 4 })
  .play(stitch(6, -2), tail(1, -2))
  .means("aches")` },
    { bars: 4, why: "pull the plug", change: [["heat = 1", "heat = 0.44"]], add: `
const bed = strings("cello", { octave: 3 })
  .play(way.map(root => chord(root)))

spool.stop()
low.stop()` },
    { bars: 8, why: "just the silk, and what it tore", change: [[".play(stitch(6), tail(1))", ".play(stitch(8))"]], add: "seam.stop()" },
    { bars: 4, why: "thread it again, slower", change: [["heat = 0.44", "heat = 0.5"], ["seam.stop()", ""], [".play(stitch(8))", ".play(stitch(6), tail(2))"], ["stitch(6, -2), tail(1, -2)", "stitch(5, -2)"]] },
    { bars: 2, why: "foot on the pedal", change: [["heat = 0.5", "heat = 0.55"], ["spool.stop()\n", ""], ["  [0, 1, 2, 3, snip(4), 5, pull(6)],\n  [8, 9, flip(10), 11, 0, 1, pull(2)],", "  (i, bar) => i + 8 * (bar % 2),"], ["  (i, bar) => i + 8 * (bar % 2),\n)", "  (i, bar) => i + 8 * (bar % 2),\n).filter(t => 0.25 + 0.55 * t)"]] },
    { bars: 1, why: "too fast", change: [["  (i, bar) => i + 8 * (bar % 2),", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => snip(2, n)),"]], add: "bed.stop()" },
    { bars: 1, why: "snap", add: "spool.stop()\nseam.stop()\nhush(2)" },
    { bars: 8, drop: true, why: "wrong colour, keep sewing", change: [["heat = 0.55", "heat = 1"], ["low.stop()\nbed.stop()\nspool.stop()\nseam.stop()\nhush(2)", ""], ["\n).filter(t => 0.25 + 0.55 * t)", "\n)"], [".play(stitch(6), tail(2))", ".play(stitch(6), tail(1))"], [".play(stitch(5, -2))", ".play(stitch(6, -2), tail(1, -2))"], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => snip(2, n)),", `  [0, 2, snip(6), 10, 0, 1, snip(2, 6), 7],
  [flip(8), 10, 0, 2, pull(6), snip(2), 7],
  [0, 0, 2, 2, 6, 6, 10, 10],
  [snip(2, 8), snip(2, 8), flip(10), flip(10),
   pull(6), snip(15, 8), snip(15, 8)],`]], add: `
const stomp = drums("gabber")
  .kick(n => n % 4 === 0 || n === 14)` },
    { bars: 4, why: "she takes the upper half", change: [["stitch(6, -2), tail(1, -2)", "stitch(8, -2), tail(2, -2)"], ["[0, 0, 2, 2, 6, 6, 10, 10]", "[0, 1, snip(2), 3, 0, 6, pull(6)]"]] },
    { bars: 4, why: "no kick. hear the teeth", change: [["heat = 1", "heat = 0.45"], ["[0, 2, snip(6), 10, 0, 1, snip(2, 6), 7],", "[2, 6, 10, 2, 6, 10, 2, 6].map(at => snip(at, 6)),"], ["   pull(6), snip(15, 8), snip(15, 8)],\n)", "   pull(6), snip(15, 8), snip(15, 8)],\n).filter(t => 0.65 - 0.35 * t).level(-8)"], [".means(\"sings\")", ".means(\"sings\")\n  .level(-6)"], [".means(\"aches\")", ".means(\"aches\")\n  .level(-9)"], [".play(way.map(root => chord(root)))", ".play(way.map(root => chord(root)))\n  .level(-10)"]], add: "stomp.stop()\nlow.stop()\nhush(1)" },
    { bars: 4, why: "back in, double stitch", change: [["heat = 0.45", "heat = 1"], ["\n).filter(t => 0.65 - 0.35 * t).level(-8)", "\n)"], ["\n  .level(-6)", ""], ["\n  .level(-9)", ""], ["\n  .level(-10)", ""], ["stomp.stop()\nlow.stop()\nhush(1)", ""], ["[[hard(root), 3], [slide(top), 1]]", "[root, root, root + 2, root,\n   root + 1, root, root + 4, top]\n    .map(n => [n, 1/2])"]] },
    { bars: 8, why: "hold the sleeve to the window", change: [["heat = 1", "heat = 0.42"], [".play(stitch(6), tail(1))", ".play(stitch(5))"], [".play(stitch(8, -2), tail(2, -2))", ".play(tail(1, -2))"]], add: "spool.stop()\nstomp.stop()\nlow.stop()" },
    { bars: 4, why: "check the seam in the light", change: [["heat = 0.42", "heat = 0.46"], ["way.map(root => chord(root))", "stitch(6, -2), tail(1, -2)"]] },
    { bars: 2, why: "bobbins clatter", change: [["heat = 0.46", "heat = 0.5"], ["spool.stop()\n", ""], ["  [2, 6, 10, 2, 6, 10, 2, 6].map(at => snip(at, 6)),\n  [flip(8), 10, 0, 2, pull(6), snip(2), 7],\n  [0, 1, snip(2), 3, 0, 6, pull(6)],\n  [snip(2, 8), snip(2, 8), flip(10), flip(10),\n   pull(6), snip(15, 8), snip(15, 8)],", "  [0, 1, 0, 1, 0, 1, snip(2), snip(2)],"], ["  [0, 1, 0, 1, 0, 1, snip(2), snip(2)],\n)", "  [0, 1, 0, 1, 0, 1, snip(2), snip(2)],\n).filter(t => 0.3 + 0.5 * t)"]], add: "seam.stop()" },
    { bars: 1, why: "catch it", change: [["  [0, 1, 0, 1, 0, 1, snip(2), snip(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => snip(2, n)),"]], add: "bed.stop()" },
    { bars: 1, why: "fingers out", add: "spool.stop()\nhush(3)" },
    { bars: 8, drop: true, why: "straight down the back", change: [["heat = 0.5", "heat = 1"], ["stomp.stop()\nlow.stop()\nseam.stop()\nbed.stop()\nspool.stop()\nhush(3)", ""], ["\n).filter(t => 0.3 + 0.5 * t)", "\n)"], [".play(stitch(5))", ".play(stitch(6), tail(1))"], [".play(tail(1, -2))", ".play(stitch(8, -2), tail(2, -2))"], ["n % 4 === 0 || n === 14", "n % 2 === 0"], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => snip(2, n)),", `  [pull(2), pull(6), pull(10), pull(15)],
  [flip(8), 10, 0, 2, pull(6), snip(2), 7],
  [0, 2, snip(6), 10, 0, 1, snip(2, 6), 7],
  [snip(2, 8), snip(2, 8), flip(10), flip(10),
   pull(6), snip(15, 8), snip(15, 8)],`]] },
    { bars: 4, why: "cut on the bias", change: [["[8, 2],", "[10, 2],"]] },
    { bars: 4, why: "up a tone, before it frays", change: [["\"e dorian\"", "\"f# dorian\""], ["bobbin(root)", "bobbin(root, 7)"]] },
    { bars: 4, why: "tie it off", change: [["\"f# dorian\"", "\"e dorian\""], ["heat = 1", "heat = 0.58"], ["  [pull(2), pull(6), pull(10), pull(15)],\n  [flip(8), 10, 0, 2, pull(6), snip(2), 7],\n  [0, 2, snip(6), 10, 0, 1, snip(2, 6), 7],\n  [snip(2, 8), snip(2, 8), flip(10), flip(10),\n   pull(6), snip(15, 8), snip(15, 8)],", "  (i, bar) => i + 8 * (bar % 2),"]], add: "stomp.stop()\nlow.stop()" },
    { bars: 4, why: "fits well enough in the dark", change: [["heat = 0.58", "heat = 0.38"], [".means(\"sings\")", ".means(\"sings\")\n  .filter(t => 0.9 - 0.55 * t)"]], add: "spool.stop()\nseam.stop()\nbed.stop()" },
  ],
};

// Form: speed-shift nocturne — 144 bpm empty bridge violently accelerated to 196 bpm mid-span, then snapped back.
const WIRE = {
  title: "crossing the bridge at four",
  code: `
// crossing the bridge at four
const bpm = 144
const key = "g harmonic"
const heat = 0.44
const hall = room({ seconds: 4.6, dark: 0.52 })
const delay = echo({ beats: 3/4, again: 0.5 })

const way = [1, 4, 5, 1]
const span = (peak = 8, by = 0) =>
  up([[5, 3], [6, 1], [peak, 3], [peak - 1, 1]], by)
const sway = (end = 1, by = 0) =>
  up([[5, 2], [4, 1], [3, 1], [end, 4]], by)

const cable = theremin({ octave: 4 })
  .play(span(8), sway(2))
  .means("aches")

const deck1 = drums("press")
  .hat(n => n % 2 === 0)
  .kick([0, 3, 6, 10, 16, 18, 22, 25])
  .snare([4, 12, 20, 28, 30])
  .record(136)
deck1.play((i, bar) => i + 8 * (bar % 2))
  .filter(0.35)
deck1.stop()
`,
  commits: [
    { bars: 4, why: "nobody on the footpath" },
    { bars: 4, why: "the wind finds the seventh cable", change: [["heat = 0.44", "heat = 0.5"]], add: `
const walker = singer("tenor", { octave: 3 })
  .play(span(8), sway(1))
  .means("sings")` },
    { bars: 4, why: "a lorry starts up the ramp", change: [["heat = 0.5", "heat = 0.62"], ["deck1.stop()\n", ""], [".filter(0.35)", ".filter(t => 0.3 + 0.45 * t)"], ["deck1.play((i, bar) => i + 8 * (bar % 2))", `const half = at => slice(at, { slow: 2, long: 2 })
deck1.play(
  [0, 1, 2, 3].map(at => half(at)),
  [4, 5, 6, 7].map(at => half(at)),
)`]], add: `
const pier = (root, top = 5) =>
  [[hard(root), 3], [slide(top), 1]]
const low = sub808({ drive: 1.7, ring: 2.4 })
  .play([1, 1, 0, 1].flatMap(root => pier(root)))` },
    { bars: 2, why: "deck plates jump", change: [["bpm = 144", "bpm = 172"], ["heat = 0.62", "heat = 0.72"], ["const half =", "const plate = (at, n = 4) => slice(at, { times: n })\nconst half ="], ["  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),", "  [0, 1, 2, 3, 4, 5, plate(6), 7],\n  [8, 9, 10, 11, 0, 1, plate(2), 7],"]] },
    { bars: 1, why: "mid-span", change: [["bpm = 172", "bpm = 196"], ["  [0, 1, 2, 3, 4, 5, plate(6), 7],\n  [8, 9, 10, 11, 0, 1, plate(2), 7],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => plate(2, n)),"]], add: "walker.stop()" },
    { bars: 1, why: "do not look down", add: "deck1.stop()\nlow.stop()\ncable.stop()\nhush(2)" },
    { bars: 8, drop: true, why: "eighteen wheels at four a.m.", change: [["heat = 0.72", "heat = 1"], ["walker.stop()\ndeck1.stop()\nlow.stop()\ncable.stop()\nhush(2)", ""], ["\n  .filter(t => 0.3 + 0.45 * t)", ""], ["const plate =", "const flip = at => slice(at, { back: true })\nconst jump = at =>\n  slice(at, { times: 8, climb: 12, long: 2 })\nconst plate ="], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => plate(2, n)),", `  [0, 1, plate(2), 3, 0, 6, plate(6, 6), 7],
  [flip(8), 10, 0, 2, jump(6), plate(2), 7],
  [0, 0, 2, 2, 6, 6, 10, 10],
  [plate(2, 8), plate(2, 8), flip(10), flip(10),
   jump(6), plate(15, 8), plate(15, 8)],`]], add: `
const stomp = drums("gabber")
  .kick(n => n % 4 === 0 || n === 14)
const bow = strings("violin", { octave: 4 })
  .play(way.map(root => chord(root)))` },
    { bars: 4, why: "cables sing a fourth higher", change: [[".play(span(8), sway(2))", ".play(span(8, 3), sway(2, 3))"], ["[0, 0, 2, 2, 6, 6, 10, 10]", "[0, 1, plate(2), 3, 0, 6, jump(6)]"]] },
    { bars: 4, why: "something under the piers", change: [["[0, 1, plate(2), 3, 0, 6, plate(6, 6), 7],", "[0, 2, plate(6), 10, 0, 1, plate(2, 6), 7],"]], add: `
const river = scream("growl", { octave: 2 })
  .play(pier(1, 0), [rest, 4],
        pier(5, 4), [rest, 4])` },
    { bars: 4, why: "no kick. only the wind in the steel", change: [["[0, 2, plate(6), 10, 0, 1, plate(2, 6), 7],", "[2, 6, 10, 2, 6, 10, 2, 6].map(at => plate(at, 6)),"]], add: "stomp.stop()\nlow.stop()" },
    { bars: 4, why: "brake lights", change: [["heat = 1", "heat = 0.66"], ["[0, 1, plate(2), 3, 0, 6, jump(6)]", "[0, 1, 2, 3, 4, 5, plate(6), 7]"]], add: "river.stop()" },
    { bars: 8, why: "the wind drops in the middle of the river", change: [["bpm = 196", "bpm = 144"], ["heat = 0.66", "heat = 0.4"], [".play(span(8, 3), sway(2, 3))", ".play(span(8), sway(1))"]], add: "deck1.stop()\nbow.stop()" },
    { bars: 4, why: "he hums to keep step", change: [["heat = 0.4", "heat = 0.44"], [".play(span(8), sway(1))\n  .means(\"sings\")", ".play(span(6), sway(1))\n  .means(\"sings\")"]], add: "cable.stop()" },
    { bars: 2, why: "convoy behind him", change: [["bpm = 144", "bpm = 168"], ["heat = 0.44", "heat = 0.54"], ["deck1.stop()\n", ""], ["  [2, 6, 10, 2, 6, 10, 2, 6].map(at => plate(at, 6)),\n  [flip(8), 10, 0, 2, jump(6), plate(2), 7],\n  [0, 1, 2, 3, 4, 5, plate(6), 7],\n  [plate(2, 8), plate(2, 8), flip(10), flip(10),\n   jump(6), plate(15, 8), plate(15, 8)],", "  [0, 1, 0, 1, 0, 1, plate(2), plate(2)],"], ["  [0, 1, 0, 1, 0, 1, plate(2), plate(2)],\n)", "  [0, 1, 0, 1, 0, 1, plate(2), plate(2)],\n).filter(t => 0.25 + 0.5 * t)"]] },
    { bars: 1, why: "run", change: [["bpm = 168", "bpm = 196"], ["  [0, 1, 0, 1, 0, 1, plate(2), plate(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => plate(2, n)),"]], add: "walker.stop()" },
    { bars: 1, why: "hold the rail", add: "deck1.stop()\nhush(3)" },
    { bars: 8, drop: true, why: "the whole span sways", change: [["heat = 0.54", "heat = 1"], ["stomp.stop()\nlow.stop()\nriver.stop()\nbow.stop()\ncable.stop()\nwalker.stop()\ndeck1.stop()\nhush(3)", ""], ["\n).filter(t => 0.25 + 0.5 * t)", "\n)"], [".play(span(8), sway(1))", ".play(span(8, 3), sway(1, 3))"], [".play(span(6), sway(1))", ".play(span(8), sway(1))"], ["n % 4 === 0 || n === 14", "n % 2 === 0"], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => plate(2, n)),", `  [jump(2), jump(6), jump(10), jump(15)],
  [flip(8), 10, 0, 2, jump(6), plate(2), 7],
  [0, 2, plate(6), 10, 0, 1, plate(2, 6), 7],
  [plate(2, 8), plate(2, 8), flip(10), flip(10),
   jump(6), plate(15, 8), plate(15, 8)],`]] },
    { bars: 4, why: "the cables lean on the raised seventh", change: [["[[5, 3], [6, 1], [peak, 3], [peak - 1, 1]]", "[[5, 3/2], [7, 1/2], [6, 2],\n      [peak, 3], [peak - 1, 1]]"]] },
    { bars: 4, why: "horn from the barge below", change: [["[[hard(root), 3], [slide(top), 1]]", "[root, root, root + 2, root,\n   root + 3, root, root + 2, top]\n    .map(n => [n, 1/2])"]] },
    { bars: 4, why: "far shore", change: [["heat = 1", "heat = 0.62"], ["  [jump(2), jump(6), jump(10), jump(15)],\n  [flip(8), 10, 0, 2, jump(6), plate(2), 7],\n  [0, 2, plate(6), 10, 0, 1, plate(2, 6), 7],\n  [plate(2, 8), plate(2, 8), flip(10), flip(10),\n   jump(6), plate(15, 8), plate(15, 8)],", "  (i, bar) => i + 8 * (bar % 2),"]], add: "river.stop()\nstomp.stop()" },
    { bars: 4, why: "off the iron", change: [["bpm = 196", "bpm = 144"], ["heat = 0.62", "heat = 0.44"], [".play(span(8, 3), sway(1, 3))", ".play(span(8), sway(1))"]], add: "deck1.stop()\nlow.stop()\nbow.stop()" },
    { bars: 4, why: "concrete again", change: [["heat = 0.44", "heat = 0.36"], [".means(\"aches\")", ".means(\"aches\")\n  .filter(t => 0.9 - 0.55 * t)"]], add: "walker.stop()" },
  ],
};


// Form: false-drop domestic comedy — baroque harpsichord breakfast, massive build into polite silence, then the smoke alarm drops.
const KITCHEN = {
  title: "the toaster is on fire again",
  code: `
// the toaster is on fire again
const bpm = 192
const key = "bb major"
const heat = 0.45
const hall = room({ seconds: 1.9, dark: 0.35 })
const delay = echo({ beats: 3/4, again: 0.35 })

const toast = (end = 8, by = 0) =>
  up([[5, 1/2], [6, 1/2], [8, 1], [5, 1], [end, 1],
      [6, 1/2], [5, 1/2], [4, 1], [3, 1], [1, 1]], by)

const keys = harpsichord({ octave: 4 })
  .play(toast(8), toast(5))

const pan = drums("steel")
  .hat(n => n % 2 === 0)
  .kick([0, 6, 9, 10, 16, 19, 22, 26])
  .snare([4, 12, 20, 28, 30])
  .bell([0, 4, 8, 12])
  .record(142)

pan.play((i, bar) => i + 8 * (bar % 2))
  .filter(0.4)
`,
  commits: [
    { bars: 4, why: "two slices, medium" },
    { bars: 4, why: "do not touch the dial", change: [["heat = 0.45", "heat = 0.52"], [".play(toast(8), toast(5))", ".play(toast(10), toast(8))"]] },
    { bars: 4, why: "it is making a clicking noise", change: [["heat = 0.52", "heat = 0.58"], ["pan.play((i, bar) => i + 8 * (bar % 2))", `const pop = (at, n = 4) => slice(at, { times: n })
pan.play(
  [0, 1, 2, 3, 4, 5, pop(6), 7],
  [8, 9, 10, 11, 0, 1, pop(2), 7],
)`]] },
    { bars: 2, why: "why is the kitchen blue", change: [["heat = 0.58", "heat = 0.64"], [".filter(0.4)", ".filter(t => 0.35 + 0.55 * t)"], ["  [0, 1, 2, 3, 4, 5, pop(6), 7],\n  [8, 9, 10, 11, 0, 1, pop(2), 7],", "  [0, 1, 0, 1, 0, 1, pop(2), pop(2)],"]] },
    { bars: 1, why: "unplug it", change: [["  [0, 1, 0, 1, 0, 1, pop(2), pop(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => pop(2, n)),"]] },
    { bars: 1, why: "stand back", add: "pan.stop()\nhush(3)" },
    { bars: 4, why: "it popped. it is fine.", change: [["heat = 0.64", "heat = 0.38"], ["hush(3)", ""], [".play(toast(10), toast(8))", ".play(toast(5))"]], add: `
const ding = glockenspiel({ octave: 6 })
  .play([[8, 1], [rest, 15]])` },
    { bars: 2, why: "no. no it is not fine.", change: [["heat = 0.38", "heat = 0.72"], ["pan.stop()\n", ""]], add: `
const yell = shout(["no", "wait", "go"])
  .play([[rest, 3], [1, 1, say("no")]])` },
    { bars: 1, why: "get the towel", change: [["say(\"no\")", "say(\"wait\")"]], add: "pan.stop()\nhush(2)" },
    { bars: 8, drop: true, why: "the smoke alarm has found the beat", change: [["heat = 0.72", "heat = 1"], ["pan.stop()\nhush(2)", ""], ["\n  .filter(t => 0.35 + 0.55 * t)", ""], [".play(toast(5))", ".play(toast(8), toast(10))"], ["say(\"wait\")", "say(\"go\")"], ["const pop =", "const flip = at => slice(at, { back: true })\nconst toss = at =>\n  slice(at, { times: 8, climb: 12, long: 2 })\nconst pop ="], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => pop(2, n)),", `  [0, 1, pop(2), 3, 0, 6, pop(6, 6), 7],
  [flip(8), 10, 0, 2, toss(6), pop(2), 7],
  [0, 0, 2, 2, 6, 6, 10, 10],
  [pop(2, 8), pop(2, 8), flip(10), flip(10),
   toss(6), pop(15, 8), pop(15, 8)],`]], add: `
const run1 = (root, top = 5) =>
  [[hard(root), 3], [slide(top), 1]]
const low = reese({ open: 330, sub: 1, level: -5 })
  .play([1, -2, -1, 1].flatMap(root => run1(root)))

const horn = trumpet({ octave: 4 })
  .play(toast(8), toast(10))
const claps = drums("machine")
  .clap([4, 12])
  .hat(n => n % 2 === 0)` },
    { bars: 8, why: "the dog thinks this is a party", change: [["[0, 0, 2, 2, 6, 6, 10, 10]", "[0, 1, pop(2), 3, 0, 6, toss(6)]"]], add: `
const dog = wobble("bark", { into: "yoi", sub: 1 })
  .play([[1, 2], [rest, 2], [-1, 2], [rest, 2]])
  .rate(t => 2 + 4 * t)

low.stop()` },
    { bars: 4, why: "wave a tea towel at the ceiling", change: [["const horn = trumpet({ octave: 4 })\n  .play(toast(8), toast(10))", "const horn = trumpet({ octave: 4 })\n  .play(toast(10, 2), toast(8, 2))"], ["[0, 1, pop(2), 3, 0, 6, pop(6, 6), 7],", "[0, 2, pop(6), 10, 0, 1, pop(2, 6), 7],"]] },
    { bars: 4, why: "the cat is judging us from the fridge", change: [["low.stop()", "dog.stop()"], ["[[hard(root), 3], [slide(top), 1]]", "[root, root, root + 2, root,\n   root + 1, root, root + 3, top]\n    .map(n => [n, 1/2])"]] },
    { bars: 8, why: "open every window in the flat", change: [["heat = 1", "heat = 0.44"], ["[[8, 1], [rest, 15]]", "toast(8), toast(5)"]], add: "pan.stop()\nlow.stop()\nclaps.stop()\nyell.stop()" },
    { bars: 4, why: "the neighbour knocks on the wall", change: [["heat = 0.44", "heat = 0.52"], ["pan.stop()\n", ""], ["const pop =", "const half = at => slice(at, { slow: 2, long: 2 })\nconst pop ="], ["  [0, 2, pop(6), 10, 0, 1, pop(2, 6), 7],\n  [flip(8), 10, 0, 2, toss(6), pop(2), 7],\n  [0, 1, pop(2), 3, 0, 6, toss(6)],\n  [pop(2, 8), pop(2, 8), flip(10), flip(10),\n   toss(6), pop(15, 8), pop(15, 8)],", "  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),"]] },
    { bars: 2, why: "he has a broom", change: [["heat = 0.52", "heat = 0.58"], ["  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),", "  [0, 1, 0, 1, 0, 1, pop(2), pop(2)],"], ["  [0, 1, 0, 1, 0, 1, pop(2), pop(2)],\n)", "  [0, 1, 0, 1, 0, 1, pop(2), pop(2)],\n).filter(t => 0.3 + 0.55 * t)"]] },
    { bars: 1, why: "wrong ceiling, mate", change: [["  [0, 1, 0, 1, 0, 1, pop(2), pop(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => pop(2, n)),"]], add: "horn.stop()" },
    { bars: 1, why: "wait for it", add: "pan.stop()\nhush(3)" },
    { bars: 8, drop: true, why: "now the sprinklers are going", change: [["heat = 0.58", "heat = 1"], ["low.stop()\nclaps.stop()\nyell.stop()\nhorn.stop()\npan.stop()\nhush(3)", ""], ["\n).filter(t => 0.3 + 0.55 * t)", "\n)"], [".clap([4, 12])", ".clap([4, 10, 12, 14])"], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => pop(2, n)),", `  [toss(2), toss(6), toss(10), toss(15)],
  [flip(8), 10, 0, 2, toss(6), pop(2), 7],
  [0, 2, pop(6), 10, 0, 1, pop(2, 6), 7],
  [pop(2, 8), pop(2, 8), flip(10), flip(10),
   toss(6), pop(15, 8), pop(15, 8)],`]] },
    { bars: 4, why: "everybody dances in wet socks", change: [["[[5, 1/2], [6, 1/2], [8, 1], [5, 1], [end, 1],", "[[8, 1/2], [9, 1/2], [10, 1], [8, 1], [end, 1],"]] },
    { bars: 4, why: "up a half step. the butter melted", change: [["\"bb major\"", "\"b major\""], ["run1(root)", "run1(root, 6)"]] },
    { bars: 4, why: "scrape the black bit off", change: [["\"b major\"", "\"bb major\""], ["heat = 1", "heat = 0.56"], ["  [toss(2), toss(6), toss(10), toss(15)],\n  [flip(8), 10, 0, 2, toss(6), pop(2), 7],\n  [0, 2, pop(6), 10, 0, 1, pop(2, 6), 7],\n  [pop(2, 8), pop(2, 8), flip(10), flip(10),\n   toss(6), pop(15, 8), pop(15, 8)],", "  (i, bar) => i + 8 * (bar % 2),"]], add: "claps.stop()\nlow.stop()\nhorn.stop()\nyell.stop()" },
    { bars: 4, why: "actually it tastes alright", change: [["heat = 0.56", "heat = 0.38"], ["const ding = glockenspiel({ octave: 6 })\n  .play(toast(8), toast(5))", "const ding = glockenspiel({ octave: 6 })\n  .play([[8, 1], [rest, 15]])"]], add: "pan.stop()" },
  ],
};

// Form: one unbroken 20-bar solo violin breath sweeping fingerboard-to-bridge while a room break splinters underneath.
const HOLD = {
  title: "do not let go of the note",
  code: `
// do not let go of the note
const bpm = 164
const key = "g# minor"
const heat = 0.44
const hall = room({ seconds: 4.2, dark: 0.55 })
const delay = echo({ beats: 3/4, again: 0.46 })

const way = [1, 6, 3, 7]
const hold = (n = 8, bars = 20) => [[n, bars * 4]]
const breath = (end = 5, by = 0) =>
  up([[5, 3/2], [4, 1/2], [3, 2],
      [2, 3/2], [3, 1/2], [end, 2]], by)

const bow = violin({ octave: 4 })
  .play(breath(5), breath(1))
  .means("sings")

const room1 = drums("room")
  .hat(n => n % 2 === 0)
  .kick([0, 2, 8, 10, 14, 16, 18, 24, 27])
  .snare([4, 12, 20, 28, 30])
  .record(130)

room1.play((i, bar) => i + 8 * (bar % 2))
  .filter(0.35)
`,
  commits: [
    { bars: 4, why: "find the bow hair" },
    { bars: 4, why: "flute tests the ceiling", change: [["heat = 0.44", "heat = 0.52"]], add: `
const air = flute({ octave: 5 })
  .play(breath(5), breath(1))` },
    { bars: 2, why: "draw in", change: [["heat = 0.52", "heat = 0.48"], [".filter(0.35)", ".filter(t => 0.35 + 0.5 * t)"], ["room1.play((i, bar) => i + 8 * (bar % 2))", `const crack = (at, n = 4) => slice(at, { times: n })
room1.play(
  [0, 1, 0, 1, 0, 1, crack(2), crack(2)],
)`]] },
    { bars: 1, why: "set the elbow", change: [["  [0, 1, 0, 1, 0, 1, crack(2), crack(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => crack(2, n)),"]], add: "air.stop()" },
    { bars: 1, why: "quiet", add: "room1.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "now. twenty bars", change: [["heat = 0.48", "heat = 1"], ["air.stop()\nroom1.stop()\nhush(3)", ""], ["\n  .filter(t => 0.35 + 0.5 * t)", ""], [".play(breath(5), breath(1))\n  .means(\"sings\")", ".play(hold(8, 20))\n  .bright(t => -0.5 + 0.9 * t)\n  .force(t => -0.3 + 0.65 * t)"], ["const crack =", "const flip = at => slice(at, { back: true })\nconst climb = at =>\n  slice(at, { times: 8, climb: 12, long: 2 })\nconst crack ="], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => crack(2, n)),", `  [0, 1, crack(2), 3, 4, 5, crack(6, 6), 7],
  [8, 9, flip(10), 11, 0, 1, climb(2)],`]], add: `
const floor = (root, top = 5) =>
  [[hard(root), 3], [slide(top), 1]]
const low = sub808({ drive: 1.7, ring: 2.4 })
  .play([1, -1, 0, 1].flatMap(root => floor(root)))

const under = strings("viola", { octave: 3 })
  .play(way.map(root => chord(root)))
const tops = drums("tight")
  .hat((n, b) => b % 2 && n > 11 ? roll(3) : n % 2)` },
    { bars: 4, why: "bar five. do not blink", change: [["[8, 9, flip(10), 11, 0, 1, climb(2)],", "[8, 9, flip(10), 11, crack(0), 1, climb(6)],"], [".play(breath(5), breath(1))", ".play(breath(8), breath(5))"]] },
    { bars: 4, why: "bar nine. the floor splits", change: [["[0, 1, crack(2), 3, 4, 5, crack(6, 6), 7],", "[0, 2, crack(6), 10, 0, 1, crack(2, 6), 7],"], ["[[hard(root), 3], [slide(top), 1]]", "[root, root, root + 2, root,\n   root + 1, root, root + 3, top]\n    .map(n => [n, 1/2])"]] },
    { bars: 4, why: "bar thirteen. no kick, still holding", change: [["heat = 1", "heat = 0.55"], ["[0, 2, crack(6), 10, 0, 1, crack(2, 6), 7],", "[2, 6, 10, 2, 6, 10, 2, 6].map(at => crack(at, 6)),"]], add: "low.stop()\nhush(1)" },
    { bars: 4, why: "bar seventeen. to the bridge", change: [["heat = 0.55", "heat = 1"], ["low.stop()\nhush(1)", ""], ["[8, 9, flip(10), 11, crack(0), 1, climb(6)],", "[climb(2), climb(6), climb(10), climb(15)],"]] },
    { bars: 8, why: "exhale", change: [["heat = 1", "heat = 0.42"], [".play(hold(8, 20))\n  .bright(t => -0.5 + 0.9 * t)\n  .force(t => -0.3 + 0.65 * t)", ".play(breath(5), breath(1))\n  .means(\"aches\")"]], add: "room1.stop()\nlow.stop()\ntops.stop()" },
    { bars: 4, why: "viola picks up what the bow left", change: [["heat = 0.42", "heat = 0.48"], ["way.map(root => chord(root))", "breath(5, -2), breath(1, -2)"]] },
    { bars: 4, why: "everybody sits in the dust", change: [["heat = 0.48", "heat = 0.54"], ["room1.stop()\n", ""], ["const crack =", "const half = at => slice(at, { slow: 2, long: 2 })\nconst crack ="], ["  [2, 6, 10, 2, 6, 10, 2, 6].map(at => crack(at, 6)),\n  [climb(2), climb(6), climb(10), climb(15)],", "  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),"]] },
    { bars: 2, why: "one more take", change: [["heat = 0.54", "heat = 0.58"], ["  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),", "  [0, 1, 0, 1, 0, 1, crack(2), crack(2)],"], ["  [0, 1, 0, 1, 0, 1, crack(2), crack(2)],\n)", "  [0, 1, 0, 1, 0, 1, crack(2), crack(2)],\n).filter(t => 0.3 + 0.55 * t)"]], add: "air.stop()" },
    { bars: 1, why: "take two", change: [["  [0, 1, 0, 1, 0, 1, crack(2), crack(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => crack(2, n)),"]], add: "under.stop()" },
    { bars: 1, why: "do not breathe", add: "room1.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "higher this time. sixteen bars", change: [["heat = 0.58", "heat = 1"], ["low.stop()\ntops.stop()\nair.stop()\nunder.stop()\nroom1.stop()\nhush(3)", ""], ["\n).filter(t => 0.3 + 0.55 * t)", "\n)"], [".play(breath(5), breath(1))\n  .means(\"aches\")", ".play(hold(10, 16))\n  .bright(t => -0.5 + 0.75 * t)\n  .force(t => -0.3 + 0.55 * t)\n  .level(-5)"], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => crack(2, n)),", `  [0, 2, crack(6), 10, 0, 1, crack(2, 6), 7],
  [flip(8), 10, 0, 2, climb(6), crack(2), 7],
  [0, 0, 2, 2, 6, 6, 10, 10],
  [crack(2, 8), crack(2, 8), flip(10), flip(10),
   climb(6), crack(15, 8), crack(15, 8)],`]] },
    { bars: 4, why: "the flute answers underneath", change: [["[[5, 3/2], [4, 1/2], [3, 2],", "[[8, 3/2], [7, 1/2], [6, 2],"]] },
    { bars: 4, why: "bar nine. nobody moves", change: [["[0, 0, 2, 2, 6, 6, 10, 10]", "[climb(2), climb(6), climb(10), climb(15)]"], ["floor(root)", "floor(root, 7)"], ["   climb(6), crack(15, 8), crack(15, 8)],\n)", "   climb(6), crack(15, 8), crack(15, 8)],\n).level(-4.5)"], [".play([1, -1, 0, 1].flatMap(root => floor(root, 7)))", ".play([1, -1, 0, 1].flatMap(root => floor(root, 7)))\n  .level(-5.5)"], [".play(breath(8), breath(5))", ".play(breath(8), breath(5))\n  .level(-5.5)"], [".play(breath(5, -2), breath(1, -2))", ".play(breath(5, -2), breath(1, -2))\n  .level(-7.5)"], [".hat((n, b) => b % 2 && n > 11 ? roll(3) : n % 2)", ".hat((n, b) => b % 2 && n > 11 ? roll(3) : n % 2)\n  .level(-6.5)"]] },
    { bars: 4, why: "bar thirteen. all the hair left", change: [["n > 11 ? roll(3) : n % 2", "n > 9 ? roll(6) : true"]] },
    { bars: 4, why: "let go", change: [["heat = 1", "heat = 0.54"], [".play(hold(10, 16))\n  .bright(t => -0.5 + 0.75 * t)\n  .force(t => -0.3 + 0.55 * t)\n  .level(-5)", ".play(breath(1))\n  .means(\"aches\")"], ["  [0, 2, crack(6), 10, 0, 1, crack(2, 6), 7],\n  [flip(8), 10, 0, 2, climb(6), crack(2), 7],\n  [climb(2), climb(6), climb(10), climb(15)],\n  [crack(2, 8), crack(2, 8), flip(10), flip(10),\n   climb(6), crack(15, 8), crack(15, 8)],\n).level(-4.5)", "  (i, bar) => i + 8 * (bar % 2),\n)"], ["\n  .level(-7.5)", ""], ["\n  .level(-6.5)", ""], [".play(breath(8), breath(5))\n  .level(-5.5)", ".play(breath(8), breath(5))"]], add: "tops.stop()\nlow.stop()" },
    { bars: 4, why: "rosin dust", change: [["heat = 0.54", "heat = 0.36"], [".means(\"aches\")", ".means(\"aches\")\n  .filter(t => 0.9 - 0.55 * t)"]], add: "room1.stop()\nair.stop()\nunder.stop()" },
  ],
};


// Form: nearly undone and restored — full Phrygian koto/monks/hall break burned away note by note via gap, then rebuilt from memory.
const ASH = {
  title: "burning the map from both ends",
  code: `
// burning the map from both ends
const bpm = 168
const key = "b phrygian"
const heat = 0.88
const hall = room({ seconds: 4.0, dark: 0.56 })
const delay = echo({ beats: 3/4, again: 0.48 })

const way = [1, 2, 7, 1]
const coast = (end = 1, by = 0, gap = 0) =>
  up([[5, 3/2], [4, 1/2], [3, 2],
      [2, 3/2], [3, 1/2], [end, 2]], by)
    .map((n, i) => i < gap ? [rest, n[1]] : n)

const ink = koto({ octave: 4 })
  .play(coast(1), coast(3))

const hum = monks({ singers: 2, undertone: false })
  .play(way.map(root => chord(root)))

const wind = shakuhachi({ octave: 4 })
  .play(coast(1), coast(2))

const char = (at, n = 4) => slice(at, { times: n })
const stone = drums("hall")
  .hat(n => n % 2 === 0)
  .kick([0, 2, 8, 10, 16, 18, 22, 26])
  .snare([4, 12, 20, 28, 30])
  .record(130)
stone.play(
  [0, 1, 2, 3, 4, 5, char(6), 7],
  [8, 9, 10, 11, 0, 1, char(2), 7],
)

const tide = (root, top = 5) =>
  [[hard(root), 3], [slide(top), 1]]
const low = reese({ open: 320, sub: 1.1, level: -4 })
  .play([-2, -1, 0, -2].flatMap(r => tide(r)))
`,
  commits: [
    { bars: 4, why: "the whole coast, drawn in ink" },
    { bars: 4, why: "first corner catches", change: [["heat = 0.88", "heat = 0.94"], ["const char =", "const flip = at => slice(at, { back: true })\nconst char ="], ["[8, 9, 10, 11, 0, 1, char(2), 7],", "[8, 9, flip(10), 11, 0, 1, char(2, 6), 7],"]] },
    { bars: 4, why: "the harbours go black", change: [["heat = 0.94", "heat = 0.78"], ["coast(1), coast(3)", "coast(1, 0, 1), coast(3, 0, 1)"], ["[0, 1, 2, 3, 4, 5, char(6), 7],", "[0, 1, null, 3, 4, null, char(6), 7],"]], add: `
const fry = scream("fry", { octave: 3 })
  .play([rest, 2], [1, 2], [rest, 4],
        [2, 2, bend(-4)], [rest, 6])` },
    { bars: 4, why: "the monks walk out of the margin", change: [["heat = 0.78", "heat = 0.66"], ["coast(1, 0, 1), coast(3, 0, 1)", "coast(1, 0, 2), coast(3, 0, 2)"], ["[8, 9, flip(10), 11, 0, 1, char(2, 6), 7],", "[8, null, flip(10), null, 0, null, 2, null],"]], add: "hum.stop()" },
    { bars: 4, why: "half the islands are holes", change: [["heat = 0.66", "heat = 0.52"], ["coast(1), coast(2)", "coast(1, 0, 3), coast(2, 0, 3)"], ["[0, 1, null, 3, 4, null, char(6), 7],", "[0, null, null, 3, null, null, 6, null],"]], add: "low.stop()\nfry.stop()" },
    { bars: 4, why: "the wind drops over the ash", change: [["heat = 0.52", "heat = 0.44"], ["coast(1, 0, 2), coast(3, 0, 2)", "coast(1, 0, 4), coast(3, 0, 4)"]], add: "wind.stop()" },
    { bars: 4, why: "only the compass rose", change: [["heat = 0.44", "heat = 0.36"], ["coast(1, 0, 4), coast(3, 0, 4)", "coast(1, 0, 5)"]], add: "stone.stop()" },
    { bars: 4, why: "draw it again from memory", change: [["heat = 0.36", "heat = 0.44"], ["hum.stop()\n", ""], ["coast(1, 0, 5)", "coast(1, 0, 2), coast(3, 0, 2)"], [".play(way.map(root => chord(root)))", ".play(way.map(root => chord(root)))\n  .filter(t => 0.3 + 0.5 * t)"]] },
    { bars: 4, why: "the bamboo remembers the ridge", change: [["heat = 0.44", "heat = 0.52"], ["wind.stop()\n", ""], ["coast(1, 0, 3), coast(2, 0, 3)", "coast(1), coast(2)"]] },
    { bars: 2, why: "charcoal on fresh paper", change: [["heat = 0.52", "heat = 0.58"], ["stone.stop()", ""], ["  [0, null, null, 3, null, null, 6, null],\n  [8, null, flip(10), null, 0, null, 2, null],", "  [0, 1, 0, 1, 0, 1, char(2), char(2)],"], ["  [0, 1, 0, 1, 0, 1, char(2), char(2)],\n)", "  [0, 1, 0, 1, 0, 1, char(2), char(2)],\n).filter(t => 0.25 + 0.55 * t)"]] },
    { bars: 1, why: "pin the four corners", change: [["  [0, 1, 0, 1, 0, 1, char(2), char(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => char(2, n)),"]], add: "hum.stop()" },
    { bars: 1, why: "strike a match", change: [["coast(1, 0, 2), coast(3, 0, 2)", "coast(1), coast(3)"]], add: "stone.stop()\nhush(3)" },
    { bars: 8, drop: true, why: "the whole coast, twice as bright", change: [["heat = 0.58", "heat = 1"], ["low.stop()\nfry.stop()\nhum.stop()\nstone.stop()\nhush(3)", ""], ["\n  .filter(t => 0.3 + 0.5 * t)", ""], ["\n).filter(t => 0.25 + 0.55 * t)", "\n)"], ["const char =", "const lift = at =>\n  slice(at, { times: 8, climb: 12, long: 2 })\nconst char ="], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => char(2, n)),", `  [0, 2, char(6), 10, 0, 1, char(2, 6), 7],
  [flip(8), 10, 0, 2, lift(6), char(2), 7],
  [0, 0, 2, 2, 6, 6, 10, 10],
  [char(2, 8), char(2, 8), flip(10), flip(10),
   lift(6), char(15, 8), char(15, 8)],`]], add: `
const stomp = drums("gabber")
  .kick(n => n % 4 === 0 || n === 14)` },
    { bars: 4, why: "higher where the ink ran", change: [["coast(1), coast(3)", "coast(5, 3), coast(3, 3)"], ["[0, 0, 2, 2, 6, 6, 10, 10]", "[0, 1, char(2), 3, 0, 6, lift(6)]"]] },
    { bars: 4, why: "the tide runs under the chart", change: [["[[hard(root), 3], [slide(top), 1]]", "[root, root, root + 2, root,\n   root + 1, root, root + 3, top]\n    .map(n => [n, 1/2])"], ["n % 4 === 0 || n === 14", "n % 2 === 0"]] },
    { bars: 8, why: "hold the paper against the window", change: [["heat = 1", "heat = 0.44"], ["coast(5, 3), coast(3, 3)", "coast(1), coast(3)"]], add: "stone.stop()\nstomp.stop()\nlow.stop()\nfry.stop()" },
    { bars: 2, why: "still warm at the edges", change: [["heat = 0.44", "heat = 0.56"], ["stone.stop()\n", ""], ["  [0, 2, char(6), 10, 0, 1, char(2, 6), 7],\n  [flip(8), 10, 0, 2, lift(6), char(2), 7],\n  [0, 1, char(2), 3, 0, 6, lift(6)],\n  [char(2, 8), char(2, 8), flip(10), flip(10),\n   lift(6), char(15, 8), char(15, 8)],", "  [0, 1, 0, 1, 0, 1, char(2), char(2)],"], ["  [0, 1, 0, 1, 0, 1, char(2), char(2)],\n)", "  [0, 1, 0, 1, 0, 1, char(2), char(2)],\n).filter(t => 0.3 + 0.55 * t)"]], add: "wind.stop()" },
    { bars: 1, why: "burn the legend too", change: [["  [0, 1, 0, 1, 0, 1, char(2), char(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => char(2, n)),"]], add: "hum.stop()" },
    { bars: 1, why: "now", add: "stone.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "every road leads off the page", change: [["heat = 0.56", "heat = 1"], ["stomp.stop()\nlow.stop()\nfry.stop()\nwind.stop()\nhum.stop()\nstone.stop()\nhush(3)", ""], ["\n).filter(t => 0.3 + 0.55 * t)", "\n)"], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => char(2, n)),", `  [lift(2), lift(6), lift(10), lift(15)],
  [flip(8), 10, 0, 2, lift(6), char(2), 7],
  [0, 2, char(6), 10, 0, 1, char(2, 6), 7],
  [char(2, 8), char(2, 8), flip(10), flip(10),
   lift(6), char(15, 8), char(15, 8)],`]] },
    { bars: 4, why: "the coast was never straight", change: [["[[5, 3/2], [4, 1/2], [3, 2],", "[[6, 3/2], [5, 1/2], [4, 2],"], ["tide(r)", "tide(r, 6)"]] },
    { bars: 4, why: "fold it flat", change: [["heat = 1", "heat = 0.56"], ["  [lift(2), lift(6), lift(10), lift(15)],\n  [flip(8), 10, 0, 2, lift(6), char(2), 7],\n  [0, 2, char(6), 10, 0, 1, char(2, 6), 7],\n  [char(2, 8), char(2, 8), flip(10), flip(10),\n   lift(6), char(15, 8), char(15, 8)],", "  (i, bar) => i + 8 * (bar % 2),"]], add: "stomp.stop()\nfry.stop()\nlow.stop()" },
    { bars: 4, why: "keep the ash in the coat", change: [["heat = 0.56", "heat = 0.38"], ["coast(1), coast(3)", "coast(1, 0, 2)"], [".play(way.map(root => chord(root)))", ".play(way.map(root => chord(root)))\n  .filter(t => 0.9 - 0.55 * t)"]], add: "stone.stop()\nwind.stop()" },
  ],
};

// Form: 200 bpm call-and-response duel — harp & reed organ trading one shared motif with shriek, growl and yoi-to-tear wobble over blast drums.
const DUEL = {
  title: "two people in one throat",
  code: `
// two people in one throat
const bpm = 200
const key = "d minor"
const heat = 0.46
const hall = room({ seconds: 3.0, dark: 0.45 })
const delay = echo({ beats: 3/4, again: 0.4 })

const way = [1, 6, 4, 5]
const claim = (end = 8, by = 0) =>
  up([[5, 1/2], [6, 1/2], [8, 1],
      [7, 1], [end, 1]], by)

const angel = harp({ octave: 4 })
  .play(claim(8), [rest, 4], claim(5), [rest, 4])

const blitz = drums("blast")
  .hat(n => n % 2 === 0)
  .kick([0, 2, 6, 10, 14, 16, 18, 22, 26, 28])
  .snare([4, 12, 20, 28, 30])
  .record(148)

blitz.play((i, bar) => i + 8 * (bar % 2))
  .filter(0.35)
`,
  commits: [
    { bars: 4, why: "she clears her throat first" },
    { bars: 4, why: "the other one answers in the rest", change: [["heat = 0.46", "heat = 0.56"]], add: `
const beast = scream("shriek", { octave: 4 })
  .play([rest, 4], claim(8, -1),
        [rest, 4], claim(5, -1))` },
    { bars: 4, why: "they interrupt each other", change: [["heat = 0.56", "heat = 0.64"], ["blitz.play((i, bar) => i + 8 * (bar % 2))", `const rip = (at, n = 4) => slice(at, { times: n })
blitz.play(
  [0, 1, 2, 3, 4, 5, rip(6), 7],
  [8, 9, 10, 11, 0, 1, rip(2), 7],
)`]] },
    { bars: 2, why: "do not talk over me", change: [["heat = 0.64", "heat = 0.52"], [".filter(0.35)", ".filter(t => 0.35 + 0.55 * t)"], ["  [0, 1, 2, 3, 4, 5, rip(6), 7],\n  [8, 9, 10, 11, 0, 1, rip(2), 7],", "  [0, 1, 0, 1, 0, 1, rip(2), rip(2)],"]] },
    { bars: 1, why: "i was speaking", change: [["  [0, 1, 0, 1, 0, 1, rip(2), rip(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => rip(2, n)),"]], add: "beast.stop()" },
    { bars: 1, why: "both of you, shut up", add: "blitz.stop()\nhush(3)" },
    { bars: 8, drop: true, why: "both at once", change: [["heat = 0.52", "heat = 1"], ["beast.stop()\nblitz.stop()\nhush(3)", ""], ["\n  .filter(t => 0.35 + 0.55 * t)", ""], ["const rip =", "const flip = at => slice(at, { back: true })\nconst tear = at =>\n  slice(at, { times: 8, climb: 12, long: 2 })\nconst rip ="], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => rip(2, n)),", `  [0, 2, rip(6), 10, 0, 1, rip(2, 6), 7],
  [flip(8), 10, 0, 2, tear(6), rip(2), 7],
  [0, 0, 2, 2, 6, 6, 10, 10],
  [rip(2, 8), rip(2, 8), flip(10), flip(10),
   tear(6), rip(15, 8), rip(15, 8)],`]], add: `
const stomp = (root, top = 7) =>
  [[hard(root), 3], [slide(top), 1]]
const low = sub808({ drive: 1.7, ring: 2.4 })
  .play([3, 6, 4, 5].flatMap(root => stomp(root)))

const tops = drums("tight")
  .hat((n, b) => b % 2 && n > 11 ? roll(3) : n % 2)` },
    { bars: 4, why: "she brings a reed organ to the argument", change: [["[0, 0, 2, 2, 6, 6, 10, 10]", "[0, 1, rip(2), 3, 0, 6, tear(6)]"]], add: `
const reed = organ("reed", { octave: 3 })
  .play(claim(8), [rest, 4], claim(5), [rest, 4])` },
    { bars: 8, why: "he brings the basement", change: [["[0, 2, rip(6), 10, 0, 1, rip(2, 6), 7],", "[2, 6, 10, 2, 6, 10, 2, 6].map(at => rip(at, 6)),"]], add: `
const pit = scream("growl", { octave: 2 })
  .play([rest, 4], claim(5, -2),
        [rest, 4], claim(3, -2))` },
    { bars: 8, why: "the jaw opens wide", change: [["heat = 1", "heat = 0.78"], ["[0, 1, rip(2), 3, 0, 6, tear(6)]", "[0, 1, flip(2), 3, 4, 5, rip(6), 7]"]], add: `
const jaw = wobble("yoi", { into: "tear", sub: 1 })
  .play([[3, 4], [rest, 4], [4, 4], [rest, 4]])
  .rate(t => 3 * (1 - t) + 1/2)
  .into(t => t)

low.stop()
reed.stop()` },
    { bars: 8, why: "harp alone in the hall", change: [["heat = 0.78", "heat = 0.42"], ["const angel = harp({ octave: 4 })\n  .play(claim(8), [rest, 4], claim(5), [rest, 4])", "const angel = harp({ octave: 4 })\n  .play(claim(8), claim(5))"]], add: "blitz.stop()\ntops.stop()\nbeast.stop()\npit.stop()\njaw.stop()" },
    { bars: 4, why: "the organ agrees with her", change: [["heat = 0.42", "heat = 0.5"], ["reed.stop()\n", ""], ["const reed = organ(\"reed\", { octave: 3 })\n  .play(claim(8), [rest, 4], claim(5), [rest, 4])", "const reed = organ(\"reed\", { octave: 3 })\n  .play(claim(8), claim(5))"]] },
    { bars: 4, why: "half speed. who started this", change: [["heat = 0.5", "heat = 0.58"], ["blitz.stop()\n", ""], ["const rip =", "const half = at => slice(at, { slow: 2, long: 2 })\nconst rip ="], ["  [2, 6, 10, 2, 6, 10, 2, 6].map(at => rip(at, 6)),\n  [flip(8), 10, 0, 2, tear(6), rip(2), 7],\n  [0, 1, flip(2), 3, 4, 5, rip(6), 7],\n  [rip(2, 8), rip(2, 8), flip(10), flip(10),\n   tear(6), rip(15, 8), rip(15, 8)],", "  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),"]] },
    { bars: 2, why: "you did", change: [["heat = 0.58", "heat = 0.62"], ["  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),", "  [0, 1, 0, 1, 0, 1, rip(2), rip(2)],"], ["  [0, 1, 0, 1, 0, 1, rip(2), rip(2)],\n)", "  [0, 1, 0, 1, 0, 1, rip(2), rip(2)],\n).filter(t => 0.3 + 0.55 * t)"]], add: "reed.stop()" },
    { bars: 1, why: "no, you did", change: [["  [0, 1, 0, 1, 0, 1, rip(2), rip(2)],", "  [4, 4, 6, 6, 8, 8, 12, 16].map(n => rip(2, n)),"]], add: "angel.stop()" },
    { bars: 1, why: "three, two", add: "blitz.stop()\nhush(3)" },
    { bars: 8, drop: true, why: "same sentence, two throats", change: [["heat = 0.62", "heat = 1"], ["low.stop()\ntops.stop()\nbeast.stop()\npit.stop()\njaw.stop()\nreed.stop()\nangel.stop()\nblitz.stop()\nhush(3)", "jaw.stop()"], ["\n).filter(t => 0.3 + 0.55 * t)", "\n)"], ["[rest, 4], claim(8, -1),\n        [rest, 4], claim(5, -1)", "claim(8, -1), claim(5, -1)"], ["[rest, 4], claim(5, -2),\n        [rest, 4], claim(3, -2)", "claim(5, -2), claim(3, -2)"], ["  [4, 4, 6, 6, 8, 8, 12, 16].map(n => rip(2, n)),", `  [tear(2), tear(6), tear(10), tear(15)],
  [flip(8), 10, 0, 2, tear(6), rip(2), 7],
  [0, 2, rip(6), 10, 0, 1, rip(2, 6), 7],
  [rip(2, 8), rip(2, 8), flip(10), flip(10),
   tear(6), rip(15, 8), rip(15, 8)],`]] },
    { bars: 8, why: "the same tune turns upward in both of them", change: [["[[5, 1/2], [6, 1/2], [8, 1],\n      [7, 1], [end, 1]]", "[[8, 1/2], [9, 1/2], [10, 1],\n      [8, 1], [end, 1]]"]] },
    { bars: 4, why: "up a tone. neither blinks", change: [["\"d minor\"", "\"e minor\""], ["[[hard(root), 3], [slide(top), 1]]", "[root, root, root + 2, root,\n   root + 1, root, root + 3, top]\n    .map(n => [n, 1/2])"], ["n > 11 ? roll(3) : n % 2", "n > 9 ? roll(6) : true"]] },
    { bars: 4, why: "she gets the last word", change: [["\"e minor\"", "\"d minor\""], ["heat = 1", "heat = 0.56"], ["  [tear(2), tear(6), tear(10), tear(15)],\n  [flip(8), 10, 0, 2, tear(6), rip(2), 7],\n  [0, 2, rip(6), 10, 0, 1, rip(2, 6), 7],\n  [rip(2, 8), rip(2, 8), flip(10), flip(10),\n   tear(6), rip(15, 8), rip(15, 8)],", "  (i, bar) => i + 8 * (bar % 2),"]], add: "beast.stop()\npit.stop()\ntops.stop()\nlow.stop()" },
    { bars: 4, why: "almost", change: [["heat = 0.56", "heat = 0.38"], ["const angel = harp({ octave: 4 })\n  .play(claim(8), claim(5))", "const angel = harp({ octave: 4 })\n  .play(claim(5))\n  .filter(t => 0.9 - 0.55 * t)"]], add: "blitz.stop()\nreed.stop()" },
  ],
};

export default genre("breakcore", [PAPER, VESPERS, CUTOFF, THREAD, WIRE, KITCHEN, HOLD, ASH, DUEL], {
  endless: { write: endless, fresh },
  master: { loud: 0.8, top: 0 },
  house: {
    drums: { level: -2.5, press: 0.4, room: -60 }, "drums gabber": { level: -8, press: 0, room: -60 },
    "drums heavy": { level: -3, press: 0.4, room: -60 }, "drums studio": { level: -2.5, press: 0.35, room: -60 },
    "drums tight": { level: -5, press: 0.25, room: -60 }, "drums wood": { level: -3, press: 0.35, room: -60 },
    "drums press": { level: -3, press: 0.4, room: -60 }, "drums steel": { level: -3.5, press: 0.35, room: -60 },
    "drums machine": { level: -4, press: 0.3, room: -60 }, "drums room": { level: -3, press: 0.35, room: -60 },
    "drums hall": { level: -3.5, press: 0.35, room: -60 }, "drums blast": { level: -3.5, press: 0.4, room: -60 },
    reese: { level: -7, duck: 0.4 }, sub808: { level: -4, duck: 0.4 }, wobble: { level: -6, duck: 0.45 },
    piano: { level: -2, room: -13, echo: -20, duck: 0.15 }, haze: { level: -10, room: -9, duck: 0.4 },
    "voice ah": { level: -6, room: -8, echo: -12, duck: 0.15 }, singer: { level: -5, room: -8, echo: -16, duck: 0.2 },
    choir: { level: -8, room: -7, duck: 0.3 }, witch: { level: -4, room: -8, echo: -12, duck: 0.15 },
    scream: { level: -8, room: -12, echo: -14, duck: 0.2 }, organ: { level: -10, room: -9, duck: 0.35 },
    cello: { level: -4, room: -8, duck: 0.15 }, bell: { level: -2, room: -12, echo: -14 },
    erhu: { level: -3, room: -7, echo: -12, duck: 0.1 }, strings: { level: -6, room: -9, duck: 0.2 },
    theremin: { level: -4, room: -7, echo: -11, duck: 0.15 }, harpsichord: { level: -3, room: -11, echo: -16, duck: 0.15 },
    trumpet: { level: -5, room: -10, echo: -14, duck: 0.2 }, glockenspiel: { level: -5, room: -9, echo: -12 },
    shout: { level: -6, room: -10, echo: -8 }, violin: { level: -3, room: -7, echo: -14, duck: 0.1 },
    flute: { level: -4, room: -8, echo: -12, duck: 0.15 }, koto: { level: -2.5, room: -9, echo: -14, duck: 0.15 },
    shakuhachi: { level: -4, room: -8, echo: -12, duck: 0.15 }, monks: { level: -8, room: -7, duck: 0.3 },
    harp: { level: -3, room: -9, echo: -14, duck: 0.15 },
  },
});
