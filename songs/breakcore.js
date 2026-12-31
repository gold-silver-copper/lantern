// Breakcore: programs. A break is played once and recorded, and put together again by its eighths; against it something that is meant.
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
  [cut(2, 3), cut(2, 3), back(10), 0, 1, stairs(6), 7],`], ["const cut =", "const stairs = at =>\n  slice(at, { times: 8, climb: 12, long: 2 })\nconst cut ="]], add: `
const stomp = drums("gabber")
  .kick(n => n === 0 || n === 6 || n === 10)` },
    { bars: 4, why: "every sentence gets an answer", change: [["[8, 8, 10, 2, 4, 5, cut(6), 15]", "[0, 1, 2, 3, cut(10), back(10), stairs(2)]"], ["[cut(0), 1, 2, 10,", "[cut(0, 8), 1, cut(2), 10,"]] },
    { bars: 4, why: "octaves. she means it now", change: [["const keys = piano({ octave: 4 })", "const both = notes =>\n  notes.map(([n, beats]) => [[n, n + 7], beats])\nconst keys = piano({ octave: 4 })"], [".play(line(5, 3, 1), line(6, 5, 3),\n        line(5, 7, 8), line(7, 5, 4))", ".play(both(line(5, 3, 1)), both(line(6, 5, 3)),\n        both(line(5, 7, 8)), both(line(7, 5, 4)))"]] },
    { bars: 4, why: "the bass starts running", change: [["[[root, 3], [root + hop, 1, slide]]", "[root, root + 7, root, root + hop,\n   root + 2, root, root + 7, root + hop]\n    .map(n => [n, 1/2])"], ["n === 0 || n === 6 || n === 10", "n % 4 === 0 || n === 14"]] },
    { bars: 8, why: "half as fast. see what it was", change: [["heat = 1", "heat = 0.45"], ["\n)", "\n).filter(0.6)"], ["  [0, 1, cut(2), 3, 0, 6, cut(6, 6), 7],\n  [cut(0, 8), 1, cut(2), 10, 0, 1, stairs(2)],\n  [0, 1, 2, 3, cut(10), back(10), stairs(2)],\n  [cut(2, 3), cut(2, 3), back(10), 0, 1, stairs(6), 7],", "  [0, 1, 2, 3].map(at => half(at)),\n  [4, 5, 6, 7].map(at => half(at)),"], ["const cut =", "const half = at => slice(at, { slow: 2, long: 2 })\nconst cut ="]], add: "low.stop()\nstomp.stop()\nher.stop()" },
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

export default genre("breakcore", [PAPER], {
  master: { loud: 0.8, top: 0 },
  house: {
    drums: { level: -2.5, press: 0.4, room: -60 }, "drums gabber": { level: -8, press: 0, room: -60 }, reese: { level: -7, duck: 0.4 },
    piano: { level: -2, room: -13, echo: -20, duck: 0.15 }, haze: { level: -10, room: -9, duck: 0.4 }, "voice ah": { level: -6, room: -8, echo: -12, duck: 0.15 },
  },
});
