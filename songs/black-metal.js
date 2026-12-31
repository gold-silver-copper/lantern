// Black metal: programs. Two guitars that never stop picking, a tune on the highest string, a drummer who thinks, and winter.
import { genre } from "../ghost/song.js";

/** The tune is a gauge: `level` is told where the water stood and where it stands. All that breaks is one function, let go by halves. */
const DAM = {
  title: "inspection of the dam",
  code: `
// inspection of the dam
const bpm = 178
const key = "d major"
const heat = 0.4
const hall = room({ seconds: 4, dark: 0.3 })
const delay = echo({ beats: 3/4, again: 0.4 })

// where the water stood, and where it stands
const level = (was, is) =>
  [[was, 3], [was + 1, 1], [was - 1, 2],
   [was - 3, 2], [is, 3], [is + 1, 1], [is, 4]]
const crack = every => n => n % every === 0
const wall = [4, 4, 1, 1, 5, 5, 6, 6]

const drip = clean({ octave: 3 })
  .play(wall.flatMap(stone =>
    [0, 4, 7, 9, 7, 4, 2, 4]
      .map(n => [stone + n, 1/2])))
`,
  commits: [
    { bars: 8, why: "monday. all dry. one drip, noted" },
    { bars: 8, why: "tuesday. the drip has company", change: [["heat = 0.4", "heat = 0.46"]], add: `
const air = haze("air", { octave: 4 })
  .play(wall.map(stone => chord(stone)))
const beat = drums("blast")
  .bell(crack(16))` },
    { bars: 16, why: "wednesday. i put my ear to it. it is singing", change: [["heat = 0.46", "heat = 0.88"], [".bell(crack(16))", ".kick(crack(1))\n  .snare([8])\n  .bell(crack(4))"]], add: `
const left = guitar("cold", { pan: -0.8 })
  .play(level(6, 5), level(7, 6),
        level(6, 8), level(9, 8)).pick()
const right = guitar("hollow", { pan: 0.8 })
  .play(level(4, 3), level(5, 3)).pick()
const low = bass()
  .play(wall.map(stone => [stone, 4])).pick(2)

drip.stop()` },
    { bars: 8, why: "thursday. wrote to the ministry", change: [["heat = 0.88", "heat = 1"], [".kick(crack(1))", ".kick(crack(2))"], [".snare([8])", ".snare(n => n % 2 === 1)"], ["level(4, 3)", "level(6, 5)"]], add: `
const cry = scream("howl", { octave: 4 })
  .play([[rest, 4], [3, 4], [rest, 4],
         [5, 4, bend(-5)]])` },
    { bars: 4, why: "the ministry says it was never full", change: [["heat = 1", "heat = 0.38"], ["\ndrip.stop()", ""]], add: "left.stop()\nright.stop()\nlow.stop()\nbeat.stop()\ncry.stop()" },
    { bars: 4, why: "a horn in the valley. they are having a fete", change: [["const low =", "const fete = horn()\n  .play(level(6, 5)).means(\"sings\")\nconst low ="]], add: "air.stop()" },
    { bars: 4, why: "friday. a crack, the length of a hand", change: [["heat = 0.38", "heat = 0.48"], ["[4, 4, 1, 1, 5, 5, 6, 6]", "[6, 6, 5, 5, 4, 4, 1, 1]"], [".kick(crack(2))\n  .snare(n => n % 2 === 1)\n  .bell(crack(4))", ".snare(crack(8))"], ["low.stop()\nbeat.stop()", "fete.stop()"]] },
    { bars: 2, why: "whose hand", change: [["crack(8)", "crack(2)"]], add: "drip.stop()" },
    { bars: 1, why: "it is holding", add: "beat.stop()\nhush(1)" },
    { bars: 1, why: "it is hol", change: [["hush(1)", "hush(4)"]] },
    { bars: 8, drop: true, why: "water", change: [["heat = 0.48", "heat = 1"], [".snare(crack(2))", ".kick(crack(2))\n  .snare(crack(1))\n  .bell(crack(4))"], ["level(6, 5), level(7, 6),\n        level(6, 8), level(9, 8)", "level(10, 9), level(11, 10),\n        level(12, 9), level(13, 10)"], ["level(6, 5), level(5, 3)", "level(8, 7), level(8, 5)"], ["left.stop()\nright.stop()\n", ""], ["beat.stop()\nhush(4)", ""]] },
    { bars: 8, why: "it takes the road first. very politely", change: [[".snare(crack(1))", ".snare(n => n % 2 === 1)"]] },
    { bars: 8, why: "saturday. where the village was there is a lake, and it is so blue", change: [["level(10, 9)", "level(15, 14)"], ["cry.stop()\n", ""], ["air.stop()\n", ""], [".kick(crack(2))", ".kick(crack(1))"]] },
    { bars: 4, why: "the fete is still going. you can hear it if you lie flat", change: [["heat = 1", "heat = 0.4"], [".means(\"sings\")", ".means(\"sings\")\n  .filter(0.42)"], ["fete.stop()\n", ""]], add: "left.stop()\nright.stop()\nlow.stop()\nbeat.stop()\ncry.stop()" },
    { bars: 2, why: "one of the tubas", change: [["heat = 0.4", "heat = 0.5"], ["beat.stop()", "fete.stop()\nair.stop()"], [".kick(crack(1))\n  .snare(n => n % 2 === 1)\n  .bell(crack(4))", ".kick(crack(8))\n  .snare((n, bar) => bar % 2 && n > 7)"]] },
    { bars: 16, drop: true, why: "sunday. it only wanted to come down", change: [["heat = 0.5", "heat = 1"], ["[6, 6, 5, 5, 4, 4, 1, 1]", "[4, 4, 1, 1, 5, 5, 6, 6]"], [".kick(crack(8))\n  .snare((n, bar) => bar % 2 && n > 7)", ".kick(crack(2))\n  .snare(n => n % 2 === 1)\n  .ride(crack(4))"], ["level(15, 14), level(11, 10),\n        level(12, 9), level(13, 10)", "level(13, 12), level(12, 10),\n        level(11, 8), level(9, 6)"], ["level(8, 7), level(8, 5)", "level(6, 5), level(5, 3)"], ["left.stop()\nright.stop()\nlow.stop()\nfete.stop()\nair.stop()\ncry.stop()", ""], ["const fete = horn()\n  .play(level(6, 5)).means(\"sings\")\n  .filter(0.42)\n", ""], ["const cry = scream(\"howl\", { octave: 4 })\n  .play([[rest, 4], [3, 4], [rest, 4],\n         [5, 4, bend(-5)]])\n\n", ""]], add: `
const star = guitar("lead")
  .play([[13, 8], [12, 8], [14, 8], [15, 8]])
  .means("sings")` },
    { bars: 8, why: "slowly, now that there is nothing in the way", change: [["bpm = 178", "bpm = 134"], [".kick(crack(2))", ".kick([0, 6, 10])"], [".snare(n => n % 2 === 1)", ".snare([8])"], ["level(13, 12), level(12, 10)", "level(6, 5), level(7, 6)"], [".pick(2)", ".pick(1)"]], add: "star.stop()" },
    { bars: 4, why: "monday. all wet", change: [["heat = 1", "heat = 0.4"], ["const star = guitar(\"lead\")\n  .play([[13, 8], [12, 8], [14, 8], [15, 8]])\n  .means(\"sings\")\n", ""], ["star.stop()", ""], ["drip.stop()\n", ""]], add: "left.stop()\nright.stop()\nlow.stop()\nbeat.stop()" },
    { bars: 4, why: "one dry spot, noted", change: [["      .map(n => [stone + n, 1/2])))", "      .map(n => [stone + n, 1/2])))\n  .filter(t => 0.9 - t / 2)"]], add: "air.stop()" },
  ],
};

/** Very slow: four notes, a road, and one hour that does not end. `hour` is told how it is over, and only the last time that is home. */
const SHELTER = {
  title: "last bus, eleventh hour",
  code: `
// last bus, eleventh hour
const bpm = 74
const key = "f minor"
const heat = 0.36
const hall = room({ seconds: 6, dark: 0.45 })
const delay = echo({ beats: 1/2, again: 0.45 })

// an hour, and how it is over
const hour = (end = [0, 4, sharp]) =>
  [[5, 3], [3, 1], [4, 3], [2, 1],
   [3, 2], [1, 2], end]
const road = [1, 0, -1, -2]
const ground = (roots, over = 0) =>
  roots.map(root => [root + over, 4])

const four = piano({ octave: 4 })
  .play(hour()).means("aches")
`,
  commits: [
    { bars: 4, why: "23:00. the timetable says 23:10" },
    { bars: 4, why: "23:10. snow on the timetable", add: `
const snow = clean({ octave: 3 })
  .play(road.flatMap(root =>
    [0, 4, 7, 4, 9, 4, 7, 4]
      .map(n => [root + n, 1/2])))` },
    { bars: 4, why: "23:20. it will be the snow", change: [["heat = 0.36", "heat = 0.45"]], add: `
const low = bass({ grit: 0.3 })
  .play(ground(road))
const beat = drums("hall")
  .ride((n, bar) => n === 0 && bar % 4 < 3)` },
    { bars: 4, why: "23:30. there is a woman at the stop across the road", change: [["heat = 0.45", "heat = 0.74"], [".ride((n, bar) => n === 0 && bar % 4 < 3)", ".kick([0, 10])\n  .snare([8])\n  .ride(n => n % 8 === 0)"]], add: `
const left = guitar("ember", { pan: -0.7 })
  .play(hour()).pick(8)
const right = guitar("doom", { pan: 0.7 })
  .play(ground(road)).and(ground(road, 4))

four.stop()` },
    { bars: 4, why: "23:30. she waves", change: [["const four =", "const wave = (hand = 5, fall = -5) =>\n  [[rest, 4], [hand, 3, bend(fall)], [rest, 1]]\n\nconst four ="]], add: `
const her = scream("howl", { octave: 4 })
  .play(wave(), wave(7, -9))` },
    { bars: 4, why: "there are no buses on that side", change: [["heat = 0.74", "heat = 0.82"], ["[1, 0, -1, -2]", "[1, 3, 4, 5]"], [".play(hour()).pick(8)", ".play([[8, 3], [9, 1], [10, 3], [12, 1],\n         [11, 3], [10, 1], [9, 4]]).pick(8)"], [".kick([0, 10])", ".kick([0, 6, 10])"]], add: "her.stop()" },
    { bars: 4, why: "23:30. i have shaken my watch", change: [["heat = 0.82", "heat = 0.36"], ["[1, 3, 4, 5]", "[1, 0, -1, -2]"], [".play([[8, 3], [9, 1], [10, 3], [12, 1],\n         [11, 3], [10, 1], [9, 4]]).pick(8)", ".play(hour()).pick(8)"], ["four.stop()", "left.stop()\nright.stop()"]], add: "low.stop()\nbeat.stop()" },
    { bars: 4, why: "she is on the bench. she is on this bench", change: [["const her = scream(\"howl\", { octave: 4 })\n  .play(wave(), wave(7, -9))\n\n", ""], ["her.stop()\n", ""]], add: `
const bow = cello({ octave: 3 })
  .play(up(hour([2, 4]), -2)).means("aches")

snow.stop()` },
    { bars: 4, why: "she says it is always on time. she says it so kindly", change: [["heat = 0.36", "heat = 0.4"], ["const bow =", "const hers = witch({ octave: 3 })\n  .play([[rest, 2], [5, 1], [4, 1],\n         [4, 3], [rest, 3], [4, 1], [3, 1],\n         [2, 4]])\nconst bow ="]], add: "four.stop()" },
    { bars: 2, why: "headlights", change: [["heat = 0.4", "heat = 0.46"], ["const hers = witch({ octave: 3 })\n  .play([[rest, 2], [5, 1], [4, 1],\n         [4, 3], [rest, 3], [4, 1], [3, 1],\n         [2, 4]])\n", "const far = strings(\"viola\")\n  .play([[[-2, 2, 5], 8]])\n  .filter(t => 0.3 + 0.6 * t)\n"], [".kick([0, 6, 10])\n  .snare([8])\n  .ride(n => n % 8 === 0)", ".tom(n => n % 2 === 0)"], ["beat.stop()\n", ""]], add: "bow.stop()" },
    { bars: 1, why: "too many headlights", add: "far.stop()\nbeat.stop()\nhush(2)" },
    { bars: 4, drop: true, why: "23:30", change: [["heat = 0.46", "heat = 1"], [".tom(n => n % 2 === 0)", ".kick(n => true)\n  .snare([4, 12])\n  .ride(n => n % 2 === 0)\n  .crash((n, bar) => n + bar % 2 === 0)"], [".play(hour()).pick(8)", ".play(up(hour(), 7)).pick(8)"], ["ground(road, 4))", "ground(road, 4)).pick(8)"], ["  .play(ground(road))\n", "  .play(ground(road)).pick(2)\n"], ["left.stop()\nright.stop()\n\n", ""], ["low.stop()\n", ""], ["bow.stop()\n", ""], ["const bow = cello({ octave: 3 })\n  .play(up(hour([2, 4]), -2)).means(\"aches\")\n", ""], ["beat.stop()\nhush(2)", ""]] },
    { bars: 4, why: "everybody i know is on it", change: [["const far = strings(\"viola\")\n  .play([[[-2, 2, 5], 8]])\n  .filter(t => 0.3 + 0.6 * t)", "const all = choir()\n  .play(road.map(root =>\n    [[root, root + 4, root + 9], 4]))"], ["far.stop()", ""]], add: `
const her = scream("howl", { octave: 4 })
  .play(wave(8), wave(9, -7))` },
    { bars: 4, why: "they have kept a seat. it has my coat on it", change: [["[3, 2], [1, 2], end", "[6, 2], [8, 2], end"], [".kick(n => true)\n  .snare([4, 12])", ".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)"], ["four.stop()\n", ""], ["piano({ octave: 4 })", "piano({ octave: 5 })"]], add: "her.stop()" },
    { bars: 4, why: "the doors", change: [["bpm = 74", "bpm = 66"], [".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)\n  .ride(n => n % 2 === 0)", ".kick([0, 6, 10])\n  .snare([8])\n  .ride(n => n % 4 === 0)"]], add: "all.stop()" },
    { bars: 4, why: "23:31", change: [["heat = 1", "heat = 0.36"], ["[6, 2], [8, 2], end", "[3, 2], [2, 2], end"], [".play(hour()).means(\"aches\")", ".play(hour([1, 4])).means(\"aches\")"], ["piano({ octave: 5 })", "piano({ octave: 4 })"], ["[1, 0, -1, -2]", "[1, 0, -2, 1]"], ["snow.stop()\n", ""], ["her.stop()\nall.stop()", "left.stop()\nright.stop()"], ["const her = scream(\"howl\", { octave: 4 })\n  .play(wave(8), wave(9, -7))\n\n", ""], ["const all = choir()\n  .play(road.map(root =>\n    [[root, root + 4, root + 9], 4]))\n", ""]], add: "low.stop()\nbeat.stop()" },
    { bars: 4, why: "a man at the stop across the road. i wave", change: [["bpm = 66", "bpm = 60"], ["heat = 0.36", "heat = 0.32"], ["      .map(n => [root + n, 1/2])))", "      .map(n => [root + n, 1/2])))\n  .filter(t => 0.9 - 0.6 * t)"]], add: "four.stop()" },
  ],
};

export default genre("black metal", [DAM, SHELTER], {
  master: { loud: 0.5, top: -2 },
  house: {
    drums: { level: -5, press: 0.1, room: -24 }, "drums metal": { level: -5, press: 0.15, room: -20 }, "drums hall": { level: -4, press: 0.1, room: -26 }, "drums cellar": { level: -5, press: 0.2, room: -26 }, "drums wood": { level: -4, press: 0.15, room: -20 },
    guitar: { level: -5, octave: 3, room: -14, cut: 110 }, "guitar cold": { level: -6, octave: 3, room: -14, cut: 110 }, "guitar wall": { level: -9, octave: 2, room: -18, cut: 90 }, "guitar hollow": { level: -7, octave: 3, room: -14, cut: 100 },
    "guitar fuzz": { level: -9, octave: 2, room: -22, cut: 90 }, "guitar crunch": { level: -6, octave: 3, room: -20, cut: 90 }, "guitar doom": { level: -8, octave: 2, room: -14, cut: 80 }, "guitar ember": { level: -5, octave: 3, room: -10, cut: 100 }, "guitar lead": { level: -7, octave: 3, room: -8, echo: -14 },
    bass: { level: -6, octave: 2, grit: 0.5, duck: { by: "kick", under: 120, much: 0.5 } },
    scream: { level: -6, room: -10, echo: -15 }, haze: { level: -10, room: -7 }, monks: { level: -7, octave: 2, room: -7 }, piano: { level: -4, room: -8, echo: -16 }, strings: { level: -7, octave: 3, room: -7 }, violin: { level: -5, room: -6 }, cello: { level: -4, room: -7 },
    nylon: { level: -3, room: -8, echo: -18 }, steel: { level: -7, room: -10, echo: -20 }, clean: { level: -4, room: -7, echo: -14 }, witch: { level: -5 }, organ: { level: -8, room: -6 }, musicbox: { level: -9, room: -8, echo: -14 }, horn: { level: -5, octave: 3, room: -6 }, recorder: { level: -8, room: -8, echo: -16 },
    singer: { level: -5, room: -6, echo: -16 }, choir: { level: -8, octave: 3, room: -6 }, churchbell: { level: -8, room: -5 },
  },
});
