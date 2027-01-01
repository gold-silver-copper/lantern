// Black metal: programs. Two guitars that never stop picking, a tune on the highest string, a drummer who thinks, and winter.
import { genre } from "../ghost/song.js";
import endless from "../ghost/endless/black-metal.js";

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
    { bars: 4, drop: true, why: "23:30", change: [["heat = 0.46", "heat = 1"], [".tom(n => n % 2 === 0)", ".kick(n => true)\n  .snare([4, 12])\n  .ride(n => n % 2 === 0)\n  .crash((n, bar) => n + bar % 2 === 0)"], [".play(hour()).pick(8)", ".play(up(hour(), 7)).pick(8).level(-2)"], ["ground(road, 4))", "ground(road, 4))\n  .pick(8).level(-5)"], ["  .play(ground(road))\n", "  .play(ground(road)).pick(2)\n"], ["left.stop()\nright.stop()\n\n", ""], ["low.stop()\n", ""], ["bow.stop()\n", ""], ["const bow = cello({ octave: 3 })\n  .play(up(hour([2, 4]), -2)).means(\"aches\")\n", ""], ["beat.stop()\nhush(2)", ""]] },
    { bars: 4, why: "everybody i know is on it", change: [["const far = strings(\"viola\")\n  .play([[[-2, 2, 5], 8]])\n  .filter(t => 0.3 + 0.6 * t)", "const all = choir()\n  .play(road.map(root =>\n    [[root, root + 4, root + 9], 4]))"], ["far.stop()", ""]], add: `
const her = scream("howl", { octave: 4 })
  .play(wave(8), wave(9, -7))` },
    { bars: 4, why: "they have kept a seat. it has my coat on it", change: [["[3, 2], [1, 2], end", "[6, 2], [8, 2], end"], [".kick(n => true)\n  .snare([4, 12])", ".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)"], ["four.stop()\n", ""], ["piano({ octave: 4 })", "piano({ octave: 5 })"]], add: "her.stop()" },
    { bars: 4, why: "the doors", change: [["bpm = 74", "bpm = 66"], [".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)\n  .ride(n => n % 2 === 0)", ".kick([0, 6, 10])\n  .snare([8])\n  .ride(n => n % 4 === 0)"]], add: "all.stop()" },
    { bars: 4, why: "23:31", change: [["heat = 1", "heat = 0.36"], ["[6, 2], [8, 2], end", "[3, 2], [2, 2], end"], [".play(hour()).means(\"aches\")", ".play(hour([1, 4])).means(\"aches\")"], ["piano({ octave: 5 })", "piano({ octave: 4 })"], ["[1, 0, -1, -2]", "[1, 0, -2, 1]"], ["snow.stop()\n", ""], ["her.stop()\nall.stop()", "left.stop()\nright.stop()"], ["const her = scream(\"howl\", { octave: 4 })\n  .play(wave(8), wave(9, -7))\n\n", ""], ["const all = choir()\n  .play(road.map(root =>\n    [[root, root + 4, root + 9], 4]))\n", ""]], add: "low.stop()\nbeat.stop()" },
    { bars: 4, why: "a man at the stop across the road. i wave", change: [["bpm = 66", "bpm = 60"], ["heat = 0.36", "heat = 0.32"], ["      .map(n => [root + n, 1/2])))", "      .map(n => [root + n, 1/2])))\n  .filter(t => 0.9 - 0.6 * t)"]], add: "four.stop()" },
  ],
};

/** In three. Two guitars a third apart walk behind a girl with fire in her hair; and the last snare counts to thirteen against them. */
const LUCY = {
  title: "thirteen candles for saint lucy",
  code: `
// thirteen candles for saint lucy
const bpm = 172
const key = "d harmonic"
const meter = 3
const heat = 0.38
const hall = room({ seconds: 3.4, dark: 0.45 })
const delay = echo({ beats: 1, again: 0.35 })

const walk = (last = 12) =>
  [[5, 1], [8, 1], [9, 1], [10, 2], [9, 1],
   [8, 1], [10, 1], [12, 1], [12, 2], [11, 1],
   [11, 1], [10, 1], [9, 1], [8, 2], [6, 1],
   [7, 1], [9, 1], [11, 1], [last, 3]]
const house = [1, 1, 6, 6, 4, 4, 5, 5]

const candle = nylon({ octave: 3 })
  .play(house.flatMap(root =>
    [0, 4, 7, 9, 7, 4].map(n => [root + n, 1/2])))
`,
  commits: [
    { bars: 8, why: "the longest night. one candle" },
    { bars: 8, why: "she comes down the stairs in three. she always did", add: `
const bow = strings("cello")
  .play(up(walk(), -7)).means("aches")` },
    { bars: 8, why: "white dress. fire in her hair. nobody laughs", change: [["up(walk(), -7)", "walk()"], ["const candle =", "const knock = every => n => n % every === 0\n\nconst candle ="]], add: `
const beat = drums("metal")
  .ride(knock(12))` },
    { bars: 2, why: "she trips", change: [["const knock =", "const quiet = (...all) => all.forEach(x => x.stop())\nconst knock ="]], add: "quiet(candle, bow, beat)" },
    { bars: 8, drop: true, why: "the curtain, then the house", change: [["heat = 0.38", "heat = 0.95"], ["const quiet =", "const ground = (over = 0) =>\n  house.map(root => [root + over, 3])\nconst quiet ="], ["const bow = strings(\"cello\")\n  .play(walk()).means(\"aches\")", `const left = guitar("lead", { pan: -0.7 })
  .play(walk()).pick()
const right = guitar("black", { pan: 0.7 })
  .play(up(walk(13), -2)).pick()
const wall = guitar("wall")
  .play(ground()).and(ground(4)).pick()
const low = bass().play(ground()).pick(2)`], [".ride(knock(12))", ".kick([0, 6, 8])\n  .snare([6])\n  .ride(knock(4))"], ["quiet(candle, bow, beat)", "quiet(candle)"]] },
    { bars: 8, why: "we follow her out with our coats still on fire", change: [["heat = 0.95", "heat = 1"], [".kick([0, 6, 8])\n  .snare([6])", ".kick(knock(2))\n  .snare(n => n % 2 === 1)"], ["\nquiet(candle)", `const cry = scream("growl")
  .play([[1, 6], [3, 5], [rest, 1],
         [4, 6], [5, 6, bend(-7)]])

quiet(candle)`]] },
    { bars: 8, why: "over the ice. it sings when you run on it", change: [["const house = [1, 1, 6, 6, 4, 4, 5, 5]", "const ice = (thin = 13) =>\n  [[12, 3], [10, 3], [11, 2], [12, 1], [thin, 3],\n   [12, 2], [11, 1], [10, 3], [9, 2], [10, 1], [7, 3]]\nconst house = [1, 1, 4, 4, 1, 1, 5, 5]"], [".play(walk()).pick()", ".play(ice()).pick()"], ["up(walk(13), -2)", "up(ice(11), -7)"], ["quiet(candle)", "quiet(candle, cry)"]] },
    { bars: 8, why: "slower. it sings lower here", change: [["heat = 1", "heat = 0.92"], [".play(ice()).pick()", ".play(up(ice(15), -7)).pick()"], [".kick(knock(2))\n  .snare(n => n % 2 === 1)", ".kick(knock(1))\n  .snare([6])"], ["quiet(candle, cry)", "quiet(candle)"]] },
    { bars: 8, why: "back to the hole where she was dancing", change: [["up(ice(15), -7)", "ice(15)"], [".kick(knock(1))", ".kick([0, 6, 8])"], ["quiet(candle)", "quiet(candle, cry)"]] },
    { bars: 8, why: "twelve lights on the water", change: [["heat = 0.92", "heat = 0.36"], ["[1, 1, 4, 4, 1, 1, 5, 5]", "[1, 1, 6, 6, 4, 4, 5, 5]"], ["quiet(candle, cry)", "quiet(left, right, wall, low, beat, cry)"]] },
    { bars: 8, why: "mother counts them again", change: [["const left =", "const box = musicbox({ octave: 5 })\n  .play(walk())\nconst left ="]] },
    { bars: 8, why: "a priest who was at dinner", change: [["const left =", "const elder = monks({ vowel: \"a\" })\n  .play([[5, 6], [6, 6], [4, 6], [5, 6]])\nconst left ="]], add: "quiet(box, candle)" },
    { bars: 4, why: "a knock. from under", change: [["heat = 0.36", "heat = 0.45"], ["const box = musicbox({ octave: 5 })\n  .play(walk())\nconst elder = monks({ vowel: \"a\" })\n  .play([[5, 6], [6, 6], [4, 6], [5, 6]])\n", ""], [".kick([0, 6, 8])\n  .snare([6])\n  .ride(knock(4))", ".floor(knock(12))"], ["low, beat, cry)\nquiet(box, candle)", "low, cry, candle)"]] },
    { bars: 2, why: "a knock", change: [["knock(12)", "knock(4)"]] },
    { bars: 2, why: "count again, mother", add: "beat.stop()" },
    { bars: 8, drop: true, why: "thirteen", change: [["heat = 0.45", "heat = 1"], [".play(ice(15)).pick()", ".play(walk()).pick()"], ["up(ice(11), -7)", "up(walk(13), -2)"], [".floor(knock(4))", ".kick(knock(2))\n  .snare((n, bar) => (12 * bar + n) % 13 === 0)\n  .crash(knock(4))"], ["quiet(left, right, wall, low, cry, candle)\nbeat.stop()", "quiet(candle)"]] },
    { bars: 8, why: "she is dry. her hair is still burning", change: [[".play(walk()).pick()", ".play(up(walk(), 7)).pick()"], ["const cry =", "const nuns = choir()\n  .play(house.map(root => chord(root, 3)))\nconst cry ="], ["quiet(candle)", "quiet(candle, cry)"]] },
    { bars: 8, why: "she does not know us. she knows the way", change: [["[12, 2], [11, 1],\n   [11, 1], [10, 1]", "[13, 2], [12, 1],\n   [11, 1], [10, 1]"], ["quiet(candle, cry)", "quiet(candle)"]] },
    { bars: 16, why: "all of us behind her, in three", change: [["[13, 2], [12, 1],\n   [11, 1], [10, 1]", "[12, 2], [11, 1],\n   [11, 1], [10, 1]"], ["up(walk(), 7)", "walk()"], [".kick(knock(2))\n  .snare((n, bar) => (12 * bar + n) % 13 === 0)", ".kick(knock(1))\n  .snare([6])"], ["quiet(candle)", "quiet(candle, cry)"]] },
    { bars: 8, why: "down to the ice", change: [["bpm = 172", "bpm = 154"], ["heat = 1", "heat = 0.5"], ["quiet(candle, cry)", "quiet(candle, right, wall, low, beat, nuns, cry)"]] },
    { bars: 8, why: "thirteen candles, and then the longest night", change: [["bpm = 154", "bpm = 136"], ["heat = 0.5", "heat = 0.34"], ["quiet(candle,", "quiet(left,"], ["[root + n, 1/2])))", "[root + n, 1/2])))\n  .filter(t => 0.9 - t / 2)"]] },
  ],
};

/** A dance in three that is faster each time it comes round, and guests who should have stayed where they were. */
const BARROW = {
  title: "wedding in the barrow",
  code: `
// wedding in the barrow
const bpm = 144
const key = "g dorian"
const meter = 3
const heat = 0.4
const hall = room({ seconds: 2.6, dark: 0.5 })
const delay = echo({ beats: 1, again: 0.3 })

const reel = (end = 1) =>
  [[5, 1], [8, 1], [7, 1/2], [5, 1/2], [6, 2], [4, 1],
   [3, 1], [5, 1], [4, 1/2], [3, 1/2], [2, 3],
   [3, 1], [4, 1/2], [5, 1/2], [7, 1], [6, 3/2],
   [5, 1/2], [4, 1], [3, 1], [2, 1], [0, 1], [end, 3]]
const table = [1, 4, 3, 0, 1, 4, 0, 1]

const fire = steel({ octave: 3 })
  .play(table.flatMap(root =>
    [0, 4, 7, 9, 7, 4].map(n => [root + n, 1/2])))
`,
  commits: [
    { bars: 8, why: "a fire, inside a hill" },
    { bars: 8, why: "the bride's uncle has a fiddle. of course he does", add: `
const fiddle = violin({ octave: 4 })
  .play(reel()).means("sings")` },
    { bars: 8, why: "clap. some of them have hands", change: [["heat = 0.4", "heat = 0.5"]], add: `
const beat = drums("wood")
  .hat([0, 4, 8])
  .rim([4, 8])` },
    { bars: 2, why: "who invited the band", change: [["const fire =", "const quiet = (...all) => all.forEach(x => x.stop())\n\nconst fire ="], [".hat([0, 4, 8])\n  .rim([4, 8])", ".snare([8])"]], add: "quiet(fire, fiddle)" },
    { bars: 8, drop: true, why: "we did not", change: [["bpm = 144", "bpm = 150"], ["heat = 0.5", "heat = 1"], ["const quiet =", "const ground = (over = 0) =>\n  table.map(root => [root + over, 3])\nconst quiet ="], ["const beat =", `const left = guitar("lead", { pan: -0.7, octave: 4 })
  .play(reel()).pick()
const right = guitar("crunch", { pan: .7, octave: 2 })
  .play(ground()).and(ground(4)).pick()
const low = bass().play(ground()).pick(2)
const beat =`], [".snare([8])", ".kick([0, 4, 8, 10])\n  .snare([4, 8])\n  .hat([0, 4, 8])"]] },
    { bars: 8, why: "the dead can waltz. it is the stopping they have forgotten", change: [["violin({ octave: 4 })\n  .play(reel())", "violin({ octave: 5 })\n  .play(up(reel(), 2))"], [".kick([0, 4, 8, 10])\n  .snare([4, 8])", ".kick(n => true)\n  .snare((n, bar) => n === 4 + 4 * (bar % 2))"], ["quiet(fire, fiddle)", "quiet(fire)"]] },
    { bars: 8, why: "the men's side of the table", change: [["const table = [1, 4, 3, 0, 1, 4, 0, 1]", `const toast = () =>
  [[1, 2], [2, 1], [3, 3], [4, 2], [3, 1],
   [2, 3], [3, 2], [4, 1], [5, 3], [4, 1],
   [3, 1], [2, 1], [1, 3]]
const table = [1, 1, 0, 0, 3, 3, 0, 1]`], ["const left =", "const men = choir({ vowel: \"o\" })\n  .play(toast())\nconst left ="], [".kick(n => true)\n  .snare((n, bar) => n === 4 + 4 * (bar % 2))", ".kick([0, 4, 8, 10])\n  .snare([4, 8])"], ["quiet(fire)", "quiet(fire, fiddle, left)"]] },
    { bars: 8, why: "the other men's side. they are older", change: [[".play(toast())", ".play(up(toast(), 2))"], [".play(reel()).pick()", ".play(toast()).pick()"], ["quiet(fire, fiddle, left)", "quiet(fire, fiddle)"], ["const beat =", "const elder = scream(\"growl\")\n  .play([[1, 5], [rest, 7], [3, 5], [rest, 7]])\nconst beat ="]] },
    { bars: 8, why: "faster", change: [["bpm = 150", "bpm = 165"], ["[1, 1, 0, 0, 3, 3, 0, 1]", "[1, 4, 3, 0, 1, 4, 0, 1]"], [".play(toast()).pick()", ".play(reel()).pick()"], [".kick([0, 4, 8, 10])\n  .snare([4, 8])", ".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)"], ["quiet(fire, fiddle)", "quiet(fire, fiddle, men, elder)"]] },
    { bars: 8, why: "she takes off the veil. put it back", change: [["const elder = scream(\"growl\")\n  .play([[1, 5], [rest, 7], [3, 5], [rest, 7]])", "const cry = scream(\"howl\", { octave: 4 })\n  .play([[5, 6], [7, 5], [rest, 1],\n         [5, 6], [8, 6, bend(-8)]])"], ["men, elder)", "men)"]] },
    { bars: 8, why: "kiss her", change: [["bpm = 165", "bpm = 138"], ["heat = 1", "heat = 0.4"], ["violin({ octave: 5 })\n  .play(up(reel(), 2))", "violin({ octave: 4 })\n  .play(reel(8))"], ["quiet(fire, fiddle, men)", "quiet(men, left, right, low, beat, cry)"]] },
    { bars: 8, why: "there is earth in her mouth. it is only polite not to say", change: [["[1, 4, 3, 0, 1, 4, 0, 1]", "[1, 1, 0, 0, 3, 3, 0, 1]"], [".play(reel(8))", ".play(toast())"], ["const men =", "const pipe = recorder({ octave: 5 })\n  .play(up(toast(), 2))\nconst men ="]] },
    { bars: 4, why: "cake", change: [["heat = 0.4", "heat = 0.45"], ["const pipe = recorder({ octave: 5 })\n  .play(up(toast(), 2))\n", ""], [".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)\n  .hat([0, 4, 8])", ".kick([0])\n  .hat([4, 8])"], ["quiet(men, left, right, low, beat, cry)", "quiet(men, left, right, low, cry, fire, fiddle)"]] },
    { bars: 2, why: "it is getting light. we should", change: [[".kick([0])\n  .hat([4, 8])", ".floor([0, 4, 8])"]] },
    { bars: 2, why: "the stone has been put back", add: "beat.stop()" },
    { bars: 8, drop: true, why: "dance, then", change: [["bpm = 138", "bpm = 174"], ["heat = 0.45", "heat = 1"], ["[1, 1, 0, 0, 3, 3, 0, 1]", "[1, 4, 3, 0, 1, 4, 0, 1]"], ["violin({ octave: 4 })\n  .play(toast())", "violin({ octave: 5 })\n  .play(up(reel(), 2))"], [".floor([0, 4, 8])", ".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)\n  .ride([0, 4, 8])"], ["quiet(men, left, right, low, cry, fire, fiddle)\nbeat.stop()", "quiet(fire, men, cry)"]] },
    { bars: 8, why: "faster", change: [["bpm = 174", "bpm = 184"], ["quiet(fire, men, cry)", "quiet(fire, men)"]] },
    { bars: 8, why: "both sides of the table, standing on it", change: [["[1, 4, 3, 0, 1, 4, 0, 1]", "[1, 1, 0, 0, 3, 3, 0, 1]"], [".play(up(reel(), 2))", ".play(up(toast(), 2))"], [".play(up(toast(), 2))\nconst left", ".play(toast())\nconst left"], [".play(reel()).pick()", ".play(up(toast(), 4)).pick()"], [".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)", ".kick(n => true)\n  .snare([4, 8])"], ["quiet(fire, men)", "quiet(fire, cry)"]] },
    { bars: 8, why: "faster!", change: [["bpm = 184", "bpm = 196"], ["[1, 1, 0, 0, 3, 3, 0, 1]", "[1, 4, 3, 0, 1, 4, 0, 1]"], [".play(up(toast(), 2)).means", ".play(up(reel(), 2)).means"], [".play(up(toast(), 4)).pick()", ".play(reel()).pick()"], [".kick(n => true)\n  .snare([4, 8])", ".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)"], ["quiet(fire, cry)", "quiet(fire, men)"]] },
    { bars: 8, why: "nobody has let go of my hand since the soup", change: [["bpm = 196", "bpm = 208"], ["[[5, 1], [8, 1], [7, 1/2], [5, 1/2]", "[[8, 1], [9, 1], [8, 1/2], [7, 1/2]"]] },
    { bars: 4, why: "the fire goes out", change: [["bpm = 208", "bpm = 144"], ["heat = 1", "heat = 0.42"], ["[[8, 1], [9, 1], [8, 1/2], [7, 1/2]", "[[5, 1], [8, 1], [7, 1/2], [5, 1/2]"], ["violin({ octave: 5 })\n  .play(up(reel(), 2))", "violin({ octave: 4 })\n  .play(reel())"], ["quiet(fire, men)", "quiet(fire, men, left, right, low, beat, cry)"]] },
    { bars: 4, why: "it goes on in the dark", change: [["bpm = 144", "bpm = 135"], [".play(reel()).means(\"sings\")", ".play(reel()).means(\"sings\")\n  .filter(t => 0.7 - 0.4 * t)"]] },
  ],
};

/** A coronation. The first blow is a false one: the doors open, and there is nobody. */
const THRONE = {
  title: "a throne for nobody",
  code: `
// a throne for nobody
const bpm = 204
const key = "c# minor"
const heat = 0.42
const hall = room({ seconds: 4.4, dark: 0.4 })
const delay = echo({ beats: 3/4, again: 0.35 })

const kneel = (high = 12, last = 9) =>
  [[8, 1], [9, 1], [10, 2], [high, 3], [high - 1, 1],
   [10, 2], [8, 1], [10, 1], [last, 4]]
const court = [1, 1, 6, 6, 4, 4, 5, 5]

const pipes = organ("full")
  .play(court.map(root => chord(root)))
`,
  commits: [
    { bars: 8, why: "the organ was playing when we got here" },
    { bars: 4, why: "bells. somebody is expected", add: `
const tower = churchbell({ octave: 3 })
  .play([[8, 16], [5, 16]])` },
    { bars: 2, why: "trumpets, if we had trumpets", change: [["heat = 0.42", "heat = 0.5"], ["const pipes =", "const quiet = (...all) => all.forEach(x => x.stop())\n\nconst pipes ="]], add: `
const horns = horn()
  .play([[5, 1], [5, 1/2], [5, 1/2], [8, 2],
         [7, 1], [7, 1/2], [7, 1/2], [9, 2]])
const beat = drums("hall")
  .snare((n, bar) => n % (bar % 2 ? 2 : 4) === 0)

quiet(pipes)` },
    { bars: 1, why: "the doors", change: [["quiet(pipes)", "quiet(pipes, tower, horns, beat)"]] },
    { bars: 4, drop: true, why: "nobody", change: [["heat = 0.5", "heat = 0.4"], ["[1, 1, 6, 6, 4, 4, 5, 5]", "[1, 6, 4, 5]"], ["const horns = horn()\n  .play([[5, 1], [5, 1/2], [5, 1/2], [8, 2],\n         [7, 1], [7, 1/2], [7, 1/2], [9, 2]])", "const nuns = choir()\n  .play(court.map(root => chord(root)))"], ["tower, horns, beat)", "tower, beat)"]] },
    { bars: 4, why: "they bow anyway", change: [["[1, 6, 4, 5]", "[1, 3, 4, 5]"]] },
    { bars: 1, why: "close the doors. try again", change: [[".snare((n, bar) => n % (bar % 2 ? 2 : 4) === 0)", ".floor(n => n > 6 && n % 2 === 0)"], ["tower, beat)", "tower, nuns)\nhush(1)"]] },
    { bars: 8, drop: true, why: "the crown goes by, on a cushion, at a run", change: [["heat = 0.4", "heat = 1"], ["[1, 3, 4, 5]", "[1, 1, 6, 5, 1, 6, 6, 1]"], ["const quiet =", "const ground = (over = 0) =>\n  court.map(root => [root + over, 4])\nconst quiet ="], ["const beat =", `const left = guitar("cold", { pan: -0.75 })
  .play(kneel(), kneel(13, 10)).pick()
const right = guitar("black", { pan: 0.75 })
  .play(up(kneel(12, 9), -2)).pick()
const wall = guitar("wall")
  .play(ground()).and(ground(4)).pick()
const low = bass().play(ground()).pick(2)
const beat =`], [".floor(n => n > 6 && n % 2 === 0)", ".kick((n, bar) => n % (bar % 8 > 6 ? 4 : 2) === 0)\n  .snare(n => n % 2 === 1)\n  .crash(n => n % 4 === 0)"], ["\nhush(1)", ""]] },
    { bars: 8, why: "a hundred mouths, one hymn, wrong words", change: [["kneel(13, 10)", "kneel(15, 12)"], ["tower, nuns)", "tower)"]] },
    { bars: 4, why: "the herald reads out all of the names", change: [["heat = 1", "heat = 0.9"], ["[1, 1, 6, 5, 1, 6, 6, 1]", "[1, 4, 6, 5]"], ["const quiet =", "const names = (who = 1) =>\n  [[who, 3], [rest, 1], [who + 2, 3], [rest, 1]]\nconst quiet ="], ["const beat =", "const herald = scream(\"growl\")\n  .play(names(), names(3))\nconst beat ="], [".play(kneel(), kneel(15, 12))", ".play([[12, 2], [11, 2], [13, 2], [15, 2],\n         [15, 2], [17, 2], [16, 2], [14, 2]])"], [".kick((n, bar) => n % (bar % 8 > 6 ? 4 : 2) === 0)\n  .snare(n => n % 2 === 1)", ".kick(n => true)\n  .snare([8])"], ["quiet(pipes, tower)", "quiet(pipes, tower, nuns)"]] },
    { bars: 4, why: "nobody answers to any of them", change: [["names(), names(3)", "names(5), names(6)"]] },
    { bars: 4, why: "they are kneeling so hard the floor gives", change: [["heat = 0.9", "heat = 0.94"], ["const names = (who = 1) =>\n  [[who, 3], [rest, 1], [who + 2, 3], [rest, 1]]", "const floor = down =>\n  [0, 0, 1, 0, 2, 1, 0, -1].map(n => [down + n, 1/2])"], ["const herald = scream(\"growl\")\n  .play(names(5), names(6))\n", ""], [".play([[12, 2], [11, 2], [13, 2], [15, 2],\n         [15, 2], [17, 2], [16, 2], [14, 2]])", ".play(floor(8), floor(4), floor(6), floor(5))"], [".kick(n => true)\n  .snare([8])", ".kick(n => n % 4 === 0)\n  .snare(n => n % 4 === 2)"]] },
    { bars: 4, why: "a boy counts the empty seats", change: [["heat = 0.94", "heat = 0.38"], ["[1, 4, 6, 5]", "[1, 6, 4, 5]"], ["const left =", "const boy = singer(\"treble\", { octave: 4 })\n  .play([[5, 4], [6, 3], [5, 1], [4, 4], [2, 4]])\n  .means(\"aches\")\nconst left ="], ["quiet(pipes, tower, nuns)", "quiet(pipes, tower, nuns)\nquiet(left, right, wall, low, beat)"]] },
    { bars: 4, why: "one", change: [["[[5, 4], [6, 3], [5, 1], [4, 4], [2, 4]]", "[[8, 4], [10, 3], [9, 1], [8, 4], [7, 4]]"], ["const pipes = organ(\"full\")\n  .play(court.map(root => chord(root)))", "const pipes = organ(\"full\")\n  .play(court.map(root => chord(root))).filter(0.55)"], ["quiet(pipes, tower, nuns)", "quiet(tower, nuns)"]] },
    { bars: 2, why: "it is the one in the middle", change: [["heat = 0.38", "heat = 0.45"], ["[[8, 4], [10, 3], [9, 1], [8, 4], [7, 4]]", "[[9, 8]]"], [".kick(n => n % 4 === 0)\n  .snare(n => n % 4 === 2)\n  .crash(n => n % 4 === 0)", ".floor(n => n % 4 === 0)"], ["quiet(tower, nuns)", "quiet(tower, nuns, pipes)"], ["wall, low, beat)", "wall, low)"]] },
    { bars: 1, why: "it", change: [["quiet(tower, nuns, pipes)", "quiet(boy, nuns, pipes, beat)"]] },
    { bars: 1, why: "is", add: "hush(4)" },
    { bars: 8, drop: true, why: "taken", change: [["heat = 0.45", "heat = 1"], ["[1, 6, 4, 5]", "[1, 1, 6, 5, 1, 6, 6, 1]"], ["const boy = singer(\"treble\", { octave: 4 })\n  .play([[9, 8]])\n  .means(\"aches\")\n", ""], [".play(floor(8), floor(4), floor(6), floor(5))", ".play(kneel(), kneel(13, 10))"], [".filter(0.55)", ""], [".floor(n => n % 4 === 0)", ".kick((n, bar) => n % (bar % 8 > 6 ? 4 : 2) === 0)\n  .snare(n => n % 2 === 1)\n  .crash(n => n % 4 === 0)"], ["quiet(boy, nuns, pipes, beat)\nquiet(left, right, wall, low)\nhush(4)", "quiet(tower)"]] },
    { bars: 8, why: "whoever it is has a voice", change: [["const floor = down =>\n  [0, 0, 1, 0, 2, 1, 0, -1].map(n => [down + n, 1/2])", "const names = who =>\n  [[who, 3], [rest, 1], [who + 2, 3], [rest, 1]]"], ["const beat =", "const herald = scream(\"shriek\")\n  .play(names(4), names(5))\nconst beat ="]] },
    { bars: 8, why: "sing it so that they cannot hear what it says", change: [["kneel(13, 10)", "kneel(15, 12)"], ["   [10, 2], [8, 1], [10, 1]", "   [12, 2], [10, 1], [12, 1]"], [".kick((n, bar) => n % (bar % 8 > 6 ? 4 : 2) === 0)", ".kick(n => true)"], ["quiet(tower)", "quiet(tower, herald)"]] },
    { bars: 8, why: "long live", change: [["bpm = 204", "bpm = 146"], ["kneel(15, 12)", "kneel(13, 10)"], ["   [12, 2], [10, 1], [12, 1]", "   [10, 2], [8, 1], [10, 1]"], [".kick(n => true)\n  .snare(n => n % 2 === 1)", ".kick([0, 6])\n  .snare([8])"], [".pick(2)", ".pick(1)"]] },
    { bars: 8, why: "they leave backwards", change: [["heat = 1", "heat = 0.42"], ["const nuns = choir()\n  .play(court.map(", "const nuns = choir()\n  .play(court.reverse().map("], ["quiet(tower, herald)", "quiet(tower, herald, pipes)\nquiet(left, right, wall, low, beat)"]] },
    { bars: 4, why: "somebody is still sitting there", change: [["heat = 0.42", "heat = 0.36"], ["[[8, 16], [5, 16]]", "[[8, 16]]"], ["quiet(tower, herald, pipes)", "quiet(nuns, herald, pipes)"]] },
  ],
};

/** One riff that never stops: it is a step, and all that changes is where it is put down. There is no silence in it before the last. */
const SEA = {
  title: "the long way down to the sea",
  code: `
// the long way down to the sea
const bpm = 142
const key = "a minor"
const heat = 0.42
const hall = room({ seconds: 3.6, dark: 0.45 })
const delay = echo({ beats: 3/4, again: 0.4 })

const step = (at, knee = 9) =>
  [0, 4, knee, 4, 8, 4, 7, 4].map(n => [at + n, 1/2])
const way = [1, -1, 3, 0]

const feet = guitar("black", { pan: -0.5 })
  .play(way.flatMap(at => step(at)))
  .level(-10)
`,
  commits: [
    { bars: 8, why: "it is downhill. you only have to begin" },
    { bars: 4, why: "somebody falls in beside me. he has a limp", change: [["heat = 0.42", "heat = 0.5"]], add: `
const beat = drums("metal")
  .kick((n, bar) => (16 * bar + n) % 7 === 0)` },
    { bars: 4, why: "he does not say where he has been", change: [["const feet =", "const ground = (over = 0) =>\n  way.map(at => [at + over, 4])\n\nconst feet ="], ["const beat =", "const low = bass().play(ground()).pick(1)\nconst beat ="], ["% 7 === 0)", "% 7 === 0)\n  .ride(n => n % 4 === 0)"]] },
    { bars: 8, why: "then there are many", change: [["heat = 0.5", "heat = 0.88"], ["\n  .level(-10)", ""], ["const low = bass().play(ground()).pick(1)", "const wall = guitar(\"fuzz\", { pan: 0.5 })\n  .play(ground()).and(ground(4)).pick()\nconst low = bass().play(ground()).pick(2)"], [".kick((n, bar) => (16 * bar + n) % 7 === 0)\n  .ride(n => n % 4 === 0)", ".kick([0, 6, 8, 10])\n  .snare([4, 12])\n  .ride(n => n % 2 === 0)"]] },
    { bars: 8, why: "a light out there, or an organ", change: [["const ground =", "const far = (near = 3, end = 2) =>\n  [[5, 3], [near + 1, 1], [near, 3], [near - 2, 1],\n   [end + 1, 2], [4, 2], [end, 4]]\nconst ground ="], ["const wall =", "const light = organ(\"reed\", { octave: 4 })\n  .play(far(), far(8, 4))\nconst wall ="]] },
    { bars: 4, why: "we call to it", change: [["const beat =", "const cry = scream(\"howl\", { octave: 4 })\n  .play([[5, 6, bend(-3)], [rest, 2],\n         [7, 6, bend(-5)], [rest, 2]])\nconst beat ="], ["const ground =", "const quiet = (...all) => all.forEach(x => x.stop())\nconst ground ="]], add: "quiet(light)" },
    { bars: 4, why: "it calls back, a little late", change: [["far(), far(8, 4)", "far(8, 4)"], ["quiet(light)", "quiet(cry)"]] },
    { bars: 8, why: "the path is gone. the walking is not", change: [["heat = 0.88", "heat = 0.92"], ["[1, -1, 3, 0]", "[1, -2, -3, -2]"], [".play(far(8, 4))", ".play([[8, 4], [7, 4], [6, 4], [5, 4]])"], [".kick([0, 6, 8, 10])\n  .snare([4, 12])\n  .ride(n => n % 2 === 0)", ".kick(n => true)\n  .snare([8])\n  .ride(n => n % 4 === 0)"]] },
    { bars: 4, why: "one of us sits down. we let him", change: [["heat = 0.92", "heat = 0.46"], [".pick(2)", ".pick(1).level(-11)"], ["step(at)))", "step(at)))\n  .level(-15)"], ["quiet(cry)", "quiet(cry, wall, light, beat)"]] },
    { bars: 8, why: "he is singing. from down there it sounds like water", change: [["const cry =", "const him = singer(\"tenor\")\n  .play([[5, 3], [4, 1], [5, 4],\n         [4, 3], [3, 1], [2, 4]]).means(\"aches\")\nconst cry ="]] },
    { bars: 4, why: "do not turn round", change: [[".kick(n => true)\n  .snare([8])\n  .ride(n => n % 4 === 0)", ".kick((n, bar) => (16 * bar + n) % 7 === 0)"], ["light, beat)", "light)"]] },
    { bars: 4, why: "faster now, it is steep", change: [["heat = 0.46", "heat = 0.7"], ["[1, -2, -3, -2]", "[1, -1, 3, 0]"], ["const him = singer(\"tenor\")\n  .play([[5, 3], [4, 1], [5, 4],\n         [4, 3], [3, 1], [2, 4]]).means(\"aches\")\n", ""], [".pick(1).level(-11)", ".pick(2).level(-9)"], [".level(-15)", ".level(t => 8 * t - 15)"], [".kick((n, bar) => (16 * bar + n) % 7 === 0)", ".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)\n  .ride(n => n % 4 === 0)\n  .filter(t => 0.3 + 0.4 * t)"]] },
    { bars: 8, drop: true, why: "the light is not a light. it is wide", change: [["bpm = 142", "bpm = 156"], ["heat = 0.7", "heat = 1"], [".level(-9)", ""], ["\n  .level(t => 8 * t - 15)", ""], ["\n  .filter(t => 0.3 + 0.4 * t)", ""], [".ride(n", ".crash(n"], [".play([[8, 4], [7, 4], [6, 4], [5, 4]])", ".play(far(), far(8, 4))"], ["const wall =", "const foam = guitar(\"lead\")\n  .play(up([...far(), ...far(8, 4)], 7))\n  .means(\"sings\")\nconst wall ="], ["quiet(cry, wall, light)", "quiet(cry)"]] },
    { bars: 4, why: "ankles", change: [["\nquiet(cry)", ""]] },
    { bars: 4, why: "knees", change: [["knee = 9", "knee = 11"], ["const foam =", "const under = choir()\n  .play(way.map(at => chord(at)))\nconst foam ="]] },
    { bars: 8, why: "nobody has slowed down", change: [[".kick(n => n % 2 === 0)", ".kick(n => true)"]], add: "quiet(cry)" },
    { bars: 8, why: "it is very loud, and then it is under you", change: [["bpm = 156", "bpm = 120"], ["knee = 11", "knee = 9"], [".kick(n => true)\n  .snare(n => n % 2 === 1)", ".kick([0, 6])\n  .snare([8])"], [".pick(2)", ".pick(1)"], ["quiet(cry)", "quiet(cry, foam)"]] },
    { bars: 4, why: "from below it looks like snow", change: [["heat = 1", "heat = 0.45"], ["quiet(cry, foam)", "quiet(cry, foam, wall, low, beat)"]] },
    { bars: 8, why: "still walking", change: [["bpm = 120", "bpm = 104"], ["heat = 0.45", "heat = 0.36"], [".play(way.flatMap(at => step(at)))", ".play(way.flatMap(at => step(at)))\n  .filter(t => 0.8 - t / 2)"], ["quiet(cry, foam,", "quiet(cry, foam, light, under,"]] },
  ],
};

/** It is thrown in with the first bar, has two chords, and is over in the middle of a line. */
const CELLAR = {
  title: "two chords and a cellar",
  code: `
// two chords and a cellar
const bpm = 208
const key = "f# phrygian"
const heat = 0.95
const hall = room({ seconds: 0.7, dark: 0.55 })
const delay = echo({ beats: 1/4, again: 0.25 })

const both = (last = 2) =>
  [[1, 1], [1, 1/2], [2, 1/2], [1, 1], [0, 1],
   [1, 1], [3, 1], [last, 2]]

const wall = guitar("crunch", { octave: 2 })
  .play(both()).and(up(both(), 4))
const low = bass({ grit: 0.9, level: -5 })
  .play(both())
const beat = drums("break")
  .kick([0, 4, 8, 12, 14])
  .snare([2, 6, 10, 14])
  .china(n => n % 4 === 0)
`,
  commits: [
    { bars: 4, drop: true, why: "no intro. the neighbours are asleep" },
    { bars: 4, why: "they were asleep", change: [["const wall =", "const shout = (what = 1, then = 2) =>\n  [[what, 1], [rest, 1], [what, 1], [rest, 1],\n   [then, 3], [rest, 1]]\n\nconst wall ="]], add: `
const cry = scream("fry")
  .play(shout(), shout(1, 3))` },
    { bars: 4, why: "karl has bought a pedal", change: [["heat = 0.95", "heat = 1"], ["const shout =", "const sting = (to = 14) =>\n  [12, 13, 12, 11, 12, to, 13, 13].map(n => [n, 2])\nconst shout ="], ["const wall =", "const karl = guitar(\"fuzz\", { octave: 3 })\n  .play(sting()).pick()\nconst wall ="], [".kick([0, 4, 8, 12, 14])\n  .snare([2, 6, 10, 14])", ".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)"]], add: "cry.stop()" },
    { bars: 4, why: "karl has turned the pedal", change: [[".play(sting()).pick()", ".play(up(sting(), 3)).pick()"], ["cry.stop()", ""]] },
    { bars: 4, why: "both chords", change: [["heat = 1", "heat = 0.92"], [".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)", ".kick([0, 6, 8, 14])\n  .snare([4, 12])"]], add: "karl.stop()\ncry.stop()" },
    { bars: 4, why: "a third chord. there was a vote", change: [[".play(both()).and(up(both(), 4))", ".play(both(4), both(6))\n  .and(up(both(4), 4), up(both(6), 4))"], ["  .play(both())\nconst beat", "  .play(both(4), both(6))\nconst beat"], ["shout(), shout(1, 3)", "shout(1, 4), shout(3, 6)"], ["karl.stop()\ncry.stop()", "karl.stop()"]] },
    { bars: 2, why: "the fuse", change: [["heat = 0.92", "heat = 0.4"], ["karl.stop()", "karl.stop()\nwall.stop()\nlow.stop()\nbeat.stop()\ncry.stop()"]] },
    { bars: 4, why: "one candle. karl can not see his pedal", change: [["heat = 0.4", "heat = 0.45"], [".play(up(sting(), 3)).pick()", ".play(sting(12)).pick().filter(0.5)"], ["karl.stop()\n", ""]] },
    { bars: 2, why: "mrs lind from the second floor is at the door", change: [[".kick([0, 6, 8, 14])\n  .snare([4, 12])\n  .china(n => n % 4 === 0)", ".kick([0, 10, 12])"], ["beat.stop()\n", ""]] },
    { bars: 2, why: "she has a bass", change: [["  .play(both(4), both(6))\nconst beat", "  .play(both())\nconst beat"], ["low.stop()\n", ""]] },
    { bars: 1, why: "she", change: [["wall.stop()", "karl.stop()\nwall.stop()\nlow.stop()\nbeat.stop()"]] },
    { bars: 4, drop: true, why: "is so much better than karl", change: [["heat = 0.45", "heat = 1"], [".play(both(4), both(6))\n  .and(up(both(4), 4), up(both(6), 4))", ".play(both()).and(up(both(), 4))"], ["  .play(both())\nconst beat", "  .play(both().flatMap(([n, len]) =>\n    len > 1/2 ? [[n, len / 2], [n + 7, len / 2]]\n               : [[n, len]]))\nconst beat"], [".kick([0, 10, 12])", ".kick([0, 4, 8, 12, 14])\n  .snare([2, 6, 10, 14])\n  .china(n => n % 4 === 0)"], [".filter(0.5)", ""], ["karl.stop()\nwall.stop()\nlow.stop()\nbeat.stop()\ncry.stop()", "karl.stop()\ncry.stop()"]] },
    { bars: 4, why: "and she can scream", change: [["scream(\"fry\")", "scream(\"shriek\")"], ["shout(1, 4), shout(3, 6)", "shout(3, 4), shout(3, 5)"], ["karl.stop()\ncry.stop()", "karl.stop()"]] },
    { bars: 4, why: "crawl. her idea", change: [["bpm = 208", "bpm = 112"], [".kick([0, 4, 8, 12, 14])\n  .snare([2, 6, 10, 14])", ".kick([0, 8, 10])\n  .snare([8])"]] },
    { bars: 4, why: "plaster", change: [[".play(sting(12)).pick()", ".play([[12, 4], [13, 4], [12, 4], [16, 4]]).pick()"], ["karl.stop()", ""]] },
    { bars: 4, why: "fast, karl", change: [["bpm = 112", "bpm = 214"], ["[[12, 4], [13, 4], [12, 4], [16, 4]]", "sting()"], [".kick([0, 8, 10])\n  .snare([8])", ".kick(n => true)\n  .snare(n => n % 2 === 0)"]], add: "cry.stop()" },
    { bars: 4, why: "karl, fast", change: [[".play(sting()).pick()", ".play(up(sting(), 3)).pick()"], ["shout(3, 4), shout(3, 5)", "shout(5, 6), shout(6, 5)"], ["cry.stop()", ""]] },
    { bars: 4, why: "all three chords, all three of us, and karl", change: [[".play(both()).and(up(both(), 4))", ".play(both(4), both(6))\n  .and(up(both(4), 4), up(both(6), 4))"], ["both().flatMap(", "[...both(4), ...both(6)].flatMap("], [".kick(n => true)\n  .snare(n => n % 2 === 0)", ".kick([0, 4, 8, 12, 14])\n  .snare([2, 6, 10, 14])"]], add: "karl.stop()" },
    { bars: 4, why: "again, they are knocking on the ceiling. on ours", change: [["up(sting(), 3)", "sting(16)"], ["[1, 1], [0, 1],", "[3, 1], [2, 1],"], ["karl.stop()", ""]] },
    { bars: 4, why: "two chords", change: [["heat = 1", "heat = 0.94"], ["[3, 1], [2, 1],", "[1, 1], [0, 1],"], [".play(both(4), both(6))\n  .and(up(both(4), 4), up(both(6), 4))", ".play(both()).and(up(both(), 4))"], ["[...both(4), ...both(6)].flatMap(", "both().flatMap("]], add: "karl.stop()\ncry.stop()" },
    { bars: 4, why: "faster than we can", change: [["bpm = 214", "bpm = 236"], ["heat = 0.94", "heat = 1"], ["\ncry.stop()", ""]] },
    { bars: 3, unfinished: true, why: "and the best thing about it is that we never", change: [["\nconst both = (last = 2) =>\n  [[1, 1], [1, 1/2], [2, 1/2], [1, 1], [0, 1],\n   [1, 1], [3, 1], [last, 2]]", "\nconst both = (last = 2) =>\n  [[1, 1], [1, 1/2], [2,"]] },
  ],
};

/** The tune is taken back line by line, by somebody who knew what he did, until it is nearly gone; and is put back by nobody. */
const TARN = {
  title: "revert the moon",
  code: `
// revert the moon
const bpm = 190
const key = "bb minor"
const heat = 0.55
const hall = room({ seconds: 2.2, dark: 0.35 })
const delay = echo({ beats: 3/4, again: 0.35 })

const moon = (home = [[9, 2], [7, 2]]) =>
  [[5, 2], [3, 1], [4, 1], [5, 3], [8, 1],
   [8, 2], [7, 1], [6, 1], [5, 2], [3, 2],
   [7, 2], [5, 1], [6, 1], [7, 3], [10, 1],
   [9, 2], [8, 1], [7, 1], ...home]

const left = guitar("black", { pan: -0.75 })
  .play(moon()).pick()
  .filter(t => 0.5 + t / 2)
`,
  commits: [
    { bars: 8, why: "add moon" },
    { bars: 8, drop: true, why: "add everything it shines on", change: [["heat = 0.55", "heat = 1"], ["\n  .filter(t => 0.5 + t / 2)", ""], ["const left =", "const shore = [1, 1, 6, 6, 3, 3, 0, 0]\nconst ground = (over = 0) =>\n  shore.map(root => [root + over, 4])\n\nconst left ="]], add: `
const right = guitar("cold", { pan: 0.75 })
  .play(ground(2)).pick()
const wall = guitar("wall")
  .play(ground()).and(ground(4)).pick()
const low = bass().play(ground()).pick(2)
const beat = drums("blast")
  .kick(n => n % 2 === 0)
  .snare(n => n % 2 === 1)
  .ride(n => n % 4 === 0)` },
    { bars: 8, why: "add me, under it", change: [["moon())", "moon([[8, 4]]))"], ["const beat =", "const cry = scream(\"shriek\", { octave: 4 })\n  .play([[5, 3], [rest, 5], [6, 3], [rest, 1],\n         [5, 4, bend(-5)]])\nconst beat ="]] },
    { bars: 4, why: "add the tarn. it is half a step from the shore", change: [["\"bb minor\"", "\"bb phrygian\""], ["heat = 1", "heat = 0.92"], ["const shore = [1, 1, 6, 6, 3, 3, 0, 0]", "const tarn = (last = 4) =>\n  [[5, 3/2], [6, 1/2], [5, 1], [3, 1], [6, 2],\n   [4, 2], [5, 3/2], [6, 1/2], [5, 1], [1, 1],\n   [last, 4]]\nconst shore = [1, 2, 1, 0]"], ["moon([[8, 4]])", "tarn()"], [".kick(n => n % 2 === 0)\n  .snare(n => n % 2 === 1)", ".kick([0, 4, 8, 12, 14])\n  .snare([2, 6, 10, 14])"]], add: "cry.stop()" },
    { bars: 4, why: "there are two moons now. one is wet", change: [["const shore =", "const wet = line =>\n  line.map(([n, beats]) => [9 - n, beats])\nconst shore ="], [".play(ground(2)).pick()", ".play(wet(tarn())).pick()"], ["cry.stop()", ""]] },
    { bars: 4, why: "she reached in for it", change: [["\"bb phrygian\"", "\"bb minor\""], ["heat = 0.92", "heat = 0.9"], ["[1, 2, 1, 0]", "[6, 3, 4, 5]"], [".play(tarn()).pick()", ".play([[8, 3], [7, 1], [5, 4],\n         [4, 2], [6, 2], [5, 4]]).pick()"], [".play(wet(tarn())).pick()", ".play(ground(2)).pick()"], [".kick([0, 4, 8, 12, 14])\n  .snare([2, 6, 10, 14])", ".kick(n => true)\n  .snare([8])"]], add: "cry.stop()" },
    { bars: 2, why: "revert \"she reached in for it\"", change: [["heat = 0.9", "heat = 0.7"], ["const left = guitar(\"black\", { pan: -0.75 })\n  .play([[8, 3], [7, 1], [5, 4],\n         [4, 2], [6, 2], [5, 4]]).pick()\n", ""], ["const right = guitar(\"cold\", { pan: 0.75 })\n  .play(ground(2)).pick()\n", ""]] },
    { bars: 2, why: "revert \"add the tarn\"", change: [["const tarn = (last = 4) =>\n  [[5, 3/2], [6, 1/2], [5, 1], [3, 1], [6, 2],\n   [4, 2], [5, 3/2], [6, 1/2], [5, 1], [1, 1],\n   [last, 4]]\n", ""], ["const wet = line =>\n  line.map(([n, beats]) => [9 - n, beats])\n", ""], ["const wall = guitar(\"wall\")\n  .play(ground()).and(ground(4)).pick()\n", ""], [".kick(n => true)", ".kick([0, 8])"]] },
    { bars: 2, why: "revert \"add me, under it\"", change: [["heat = 0.7", "heat = 0.5"], ["const cry = scream(\"shriek\", { octave: 4 })\n  .play([[5, 3], [rest, 5], [6, 3], [rest, 1],\n         [5, 4, bend(-5)]])\n", ""], ["const low = bass().play(ground()).pick(2)\n", ""], ["\ncry.stop()", ""], [".kick([0, 8])\n  .snare([8])", ".kick([0])"]] },
    { bars: 2, why: "revert \"add everything it shines on\"", change: [["const shore = [6, 3, 4, 5]\nconst ground = (over = 0) =>\n  shore.map(root => [root + over, 4])\n", ""], ["\n  .ride(n => n % 4 === 0)", ""]] },
    { bars: 1, why: "revert \"add moon\"", change: [["heat = 0.5", "heat = 0.34"], ["const moon = (home = [[9, 2], [7, 2]]) =>\n  [[5, 2], [3, 1], [4, 1], [5, 3], [8, 1],\n   [8, 2], [7, 1], [6, 1], [5, 2], [3, 2],\n   [7, 2], [5, 1], [6, 1], [7, 3], [10, 1],\n   [9, 2], [8, 1], [7, 1], ...home]\n", ""], ["const beat = drums(\"blast\")\n  .kick([0])", ""]] },
    { bars: 4, why: "it still reflects", add: `
const wet = haze("dark")
  .play([1, 1, 6, 3].map(root => chord(root)))
const drop = piano({ octave: 4 })
  .play([[5, 4], [5, 2], [8, 2], [6, 4], [5, 4]])` },
    { bars: 4, why: "there is nothing up there. i checked", change: [["const drop = piano({ octave: 4 })\n  .play([[5, 4], [5, 2], [8, 2], [6, 4], [5, 4]])", "const her = singer(\"soprano\", { octave: 4 })\n  .play([[5, 2], [3, 1], [4, 1], [5, 4],\n         [8, 2], [7, 1], [6, 1], [5, 2], [3, 2]])\n  .means(\"aches\")"]] },
    { bars: 4, why: "force push", change: [["heat = 0.34", "heat = 0.42"], ["[1, 1, 6, 3]", "[3, 3, 0, 0]"], ["[[5, 2], [3, 1], [4, 1], [5, 4],\n         [8, 2], [7, 1], [6, 1], [5, 2], [3, 2]]", "[[7, 2], [5, 1], [6, 1], [7, 3], [10, 1],\n         [9, 2], [8, 1], [7, 1], [9, 4]]"]], add: `
const beat = drums("blast")
  .floor(n => n % 8 === 0)` },
    { bars: 2, why: "rejected", change: [["const wet = haze(\"dark\")\n  .play([3, 3, 0, 0].map(root => chord(root)))\n", ""], ["[[7, 2], [5, 1], [6, 1], [7, 3], [10, 1],\n         [9, 2], [8, 1], [7, 1], [9, 4]]", "[[8, 8]]"], ["n % 8 === 0", "n % 2 === 0"]] },
    { bars: 1, why: "rejected", change: [["n % 2 === 0", "true"]], add: "her.stop()" },
    { bars: 1, why: "who else has this open", add: "beat.stop()" },
    { bars: 8, drop: true, why: "moon", text: `
// revert the moon
const bpm = 190
const key = "bb minor"
const heat = 1
const hall = room({ seconds: 2.2, dark: 0.35 })
const delay = echo({ beats: 3/4, again: 0.35 })

const moon = (home = [[9, 2], [7, 2]]) =>
  [[5, 2], [3, 1], [4, 1], [5, 3], [8, 1],
   [8, 2], [7, 1], [6, 1], [5, 2], [3, 2],
   [7, 2], [5, 1], [6, 1], [7, 3], [10, 1],
   [9, 2], [8, 1], [7, 1], ...home]
const shore = [1, 1, 6, 6, 3, 3, 0, 0]
const ground = (over = 0) =>
  shore.map(root => [root + over, 4])

const left = guitar("black", { pan: -0.75 })
  .play(moon()).pick()
const right = guitar("cold", { pan: 0.75 })
  .play(ground(2)).pick()
const wall = guitar("wall")
  .play(ground()).and(ground(4)).pick()
const low = bass().play(ground()).pick(2)
const beat = drums("blast")
  .kick(n => n % 2 === 0)
  .snare(n => n % 2 === 1)
  .ride(n => n % 4 === 0)` },
    { bars: 8, why: "i did not write this line", change: [[".play(moon()).pick()", ".play(up(moon([[8, 4]]), 7)).pick()"], [".play(ground(2)).pick()", ".play(moon([[8, 4]])).pick()"], ["const beat =", "const cry = scream(\"shriek\", { octave: 4 })\n  .play([[8, 6, bend(-5)], [rest, 2],\n         [7, 6, bend(-5)], [rest, 2]])\nconst beat ="]] },
    { bars: 8, why: "or this one. it is in her hand", change: [["[10, 1]", "[12, 1]"], ["const cry = scream(\"shriek\", { octave: 4 })\n  .play([[8, 6, bend(-5)], [rest, 2],\n         [7, 6, bend(-5)], [rest, 2]])", "const her = singer(\"soprano\", { octave: 4 })\n  .play([[5, 2], [3, 1], [4, 1], [5, 3], [8, 1],\n         [8, 2], [7, 1], [6, 1], [5, 4]])\n  .means(\"sings\")"], [".kick(n => n % 2 === 0)", ".kick(n => true)"], [".ride(", ".bell("]] },
    { bars: 8, why: "it is very bright. come and see. bring nothing", change: [["bpm = 190", "bpm = 138"], [".kick(n => true)\n  .snare(n => n % 2 === 1)", ".kick([0, 6, 10])\n  .snare([8])"], [".pick(2)", ".pick(1)"], ["const her = singer(\"soprano\", { octave: 4 })\n  .play([[5, 2], [3, 1], [4, 1], [5, 3], [8, 1],\n         [8, 2], [7, 1], [6, 1], [5, 4]])\n  .means(\"sings\")\n", ""]] },
    { bars: 4, why: "the shore is half a step nearer", change: [["\"bb minor\"", "\"bb phrygian\""], ["heat = 1", "heat = 0.5"], [".play(up(moon([[8, 4]]), 7)).pick()", ".play([[5, 3/2], [6, 1/2], [5, 1], [3, 1], [6, 2],\n         [4, 2], [5, 3/2], [6, 1/2], [5, 1], [1, 1],\n         [4, 4]]).pick()"]], add: "right.stop()\nwall.stop()\nlow.stop()\nbeat.stop()" },
    { bars: 4, why: "nothing to revert", change: [["heat = 0.5", "heat = 0.4"], [".play([[5, 3/2], [6, 1/2], [5, 1], [3, 1], [6, 2],\n         [4, 2], [5, 3/2], [6, 1/2], [5, 1], [1, 1],\n         [4, 4]]).pick()", ".play([[1, 16]]).pick()\n  .filter(t => 0.8 - t / 2)"]] },
  ],
};

export default genre("black metal", [DAM, SHELTER, LUCY, BARROW, THRONE, SEA, CELLAR, TARN], {
  endless,
  master: { loud: 1.7, top: -2 },
  house: {
    drums: { level: -5, press: 0.1, room: -24 }, "drums metal": { level: -5, press: 0.15, room: -20 }, "drums hall": { level: -4, press: 0.1, room: -26 }, "drums break": { level: -4, press: 0.3, room: -26 }, "drums wood": { level: -3, press: 0.15, room: -20 },
    guitar: { level: -5, octave: 3, room: -14, cut: 110 }, "guitar cold": { level: -6, octave: 3, room: -14, cut: 110 }, "guitar wall": { level: -9, octave: 2, room: -18, cut: 90 }, "guitar hollow": { level: -7, octave: 3, room: -14, cut: 100 },
    "guitar fuzz": { level: -9, octave: 2, room: -22, cut: 90 }, "guitar crunch": { level: -4.5, octave: 3, room: -20, cut: 90 }, "guitar doom": { level: -8, octave: 2, room: -14, cut: 80 }, "guitar ember": { level: -5, octave: 3, room: -10, cut: 100 }, "guitar lead": { level: -7, octave: 3, room: -8, echo: -14 },
    bass: { level: -6, octave: 2, grit: 0.5, duck: { by: "kick", under: 120, much: 0.5 } },
    scream: { level: -6, room: -10, echo: -15 }, haze: { level: -10, room: -7 }, monks: { level: -7, octave: 2, room: -7 }, piano: { level: -4, room: -8, echo: -16 }, strings: { level: -7, octave: 3, room: -7 }, violin: { level: -5, room: -6 }, cello: { level: -4, room: -7 },
    nylon: { level: -3, room: -8, echo: -18 }, steel: { level: -7, room: -10, echo: -20 }, clean: { level: -4, room: -7, echo: -14 }, witch: { level: -5 }, organ: { level: -8, room: -6 }, musicbox: { level: -9, room: -8, echo: -14 }, horn: { level: -5, octave: 3, room: -6 }, recorder: { level: -8, room: -8, echo: -16 },
    singer: { level: -5, room: -6, echo: -16 }, choir: { level: -8, octave: 3, room: -6 }, churchbell: { level: -8, room: -5 },
  },
});
