// Clocks: one program. Time is a function: each clock of a town says at which beat of ours its own beats fall, none of them agrees with another, and all of them have
// it noon at the same moment. There the band comes in. What it plays has 17 sixteenths, or 23, and a pulse that is heard between the beats becomes the beat.
import { genre } from "../ghost/song.js";

const HEAD = (bpm, key, heat) => `
// three clocks, one noon
const bpm = ${bpm}
const key = "${key}"
const heat = ${heat}
const square = room({ seconds: 3.4, dark: 0.45 })
`, CLOCKS = `
const noon = 32
const clock = rate => x => noon - (noon - x) / rate
const ask = (top, end) =>
  [[5, 3/2], [7, 1/2], [8, 1], [7, 1],
   [top, 2], [end, 2]]
const peal = [...ask(10, 7), ...ask(11, 4),
  ...ask(10, 5), ...ask(12, 8)]
`, RIFF = (gap) => `
const riff = (root = 1, gap = ${gap}) =>
  [[root, 3/4], [root, 1/2], [root, 1/4, mute],
   [root, 3/4], [root, 1/2], [root + 1, 1/2],
   [root, 1/2], [rest, gap]]
`, BAND = (beat) => `
const low = [...riff(), ...riff(),
  ...riff(3), ...riff(2)]
const twins = guitar("thall")
  .play(low).and(up(low, 4))
const weight = bass({ octave: 1 })
  .play(low)
const cellar = sub808({ octave: 1 })
  .play(low)
const guard = drums("metal")
  .kick(riff())
${beat}
`, CHURCH = `
const church = tubular({ octave: 3 })
  .play(timed(peal, clock(1)))
`, LEADS = (...who) => who.map(([name, pan, rate]) => `
const ${name} = guitar("lead", { pan: ${pan} })
  .play(timed(peal, clock(${rate})))
`).join("");

const NOON = {
  title: "three clocks, one noon",
  code: `${HEAD(140, "e phrygian", 0.4)}${CLOCKS}${CHURCH}`,
  commits: [
    { bars: 2, why: "the church clock has never been wrong" },
    { bars: 1, why: "the station clock: half as fast again", add: `
const station = musicbox({ octave: 5 })
  .play(timed(peal, clock(3/2)))` },
    { bars: 1, why: "and the school's. nobody knows what it is doing", add: `
const school = harpsichord({ octave: 4 })
  .play(timed(peal, clock(7/4)))` },
    { bars: 4, why: "all three say noon. none of them says now", change: [["heat = 0.4", "heat = 0.44"], ["\nconst ask =", "\nconst late = x => noon - (noon - x) ** 2 / noon\nconst ask ="]], add: `
const steps = Array(32).fill([1, 1])
const boots = drums("metal")
  .floor(timed(steps, late))
  .level(-15)` },
    // (All three are the same clock now, for two beats; and the second of them nobody plays.)
    { bars: 1, why: "twelve", text: `${HEAD(140, "e phrygian", 0.5)}const meter = 2

const noon = 32
const clock = rate => x => noon - (noon - x) / rate
const strike = [[8, 2]]

const church = tubular({ octave: 3 })
  .play(timed(strike, clock(1)))

const station = musicbox({ octave: 5 })
  .play(timed(strike, clock(1)))

const school = harpsichord({ octave: 4 })
  .play(timed(strike, clock(1)))

hush(1)` },
    { bars: 8, drop: true, why: "noon", text: `${HEAD(140, "e phrygian", 1)}${CLOCKS}${RIFF("1/2")}${BAND(`  .snare([8])
  .crash(n => n % 4 === 0)`)}${CHURCH.trimEnd()}
  .level(-3)` },
    { bars: 4, why: "somebody has held the pendulum", change: [["gap = 1/2", "gap = 2"]] },
    { bars: 4, why: "the school strikes five. we have counted four", change: [["  .crash(n => n % 4 === 0)", "  .crash(n => n % 8 === 0)\n  .bell([[1, 4/5]])"]], add: "church.stop()" },
    { bars: 4, why: "there is a fourth clock. it is under the others", change: [["heat = 1", "heat = 0.5"], ["  .play(low).and(up(low, 4))", "  .play(low).and(up(low, 4))\n  .filter(0.3)"], ["gap = 2", "gap = 1/2"], ["\n  .crash(n => n % 8 === 0)\n  .bell([[1, 4/5]])", "\n  .hat(n => n % 4 === 0)"]], add: `
const fourth = drums("machine")
  .cow([[1, 2/3]])
weight.stop()
cellar.stop()` },
    { bars: 8, drop: true, why: "that one is right. all the others are slow", text: `${HEAD("140 * 3/2", "g phrygian", 1)}${CLOCKS}${RIFF("1/2")}${BAND(`  .snare([4, 12])
  .crash(n => n % 4 === 0)`)}${LEADS(["church", -0.6, "1"])}
const fourth = drums("machine")
  .cow([[1, 1]])` },
    { bars: 4, why: "again, and the station with it", change: [["\nconst fourth = drums(\"machine\")\n  .cow([[1, 1]])", LEADS(["station", 0.6, "3/2"]).trimEnd()]] },
    { bars: 4, why: "run. it will be noon in any case", change: [["\nconst ask =", "\nconst late = x => noon - (noon - x) ** 2 / noon\nconst steps = Array(32).fill([1, 1])\nconst ask ="], ["  .snare([4, 12])", "  .snare(timed(steps, late))"]] },
    { bars: 1, why: "noon, and nobody is there", change: [["heat = 1", "heat = 0.3"]], add: "hush(4)" },
    { bars: 7, drop: true, why: "she keeps the old time. it was his", text: `${HEAD(140, "e phrygian", 0.4)}${CLOCKS}
const widow = singer("soprano", { octave: 4 })
  .play(timed(peal, clock(1)))
  .means("aches")
const air = haze("dark", { octave: 3 })
  .play([[[1, 5, 8], 8], [[1, 4, 8], 8]])` },
    { bars: 1, why: "and holds the last of it", change: [["heat = 0.4", "heat = 0.36"]], add: "air.stop()" },
    { bars: 4, drop: true, why: "his watch is on the table. it gains", text: `${HEAD(140, "e phrygian", 0.42)}${CLOCKS.replace("x => noon - (noon - x) / rate", "x =>\n  noon - (noon - x) ** rate / noon")}
const watch = musicbox({ octave: 5 })
  .play(timed(peal, clock(2)))
const steps = Array(32).fill([1, 1, mute])
const twins = guitar("thall")
  .play(timed(steps, clock(2)))
  .filter(t => 0.25 + t / 2)` },
    { bars: 4, why: "it gains more the nearer it gets", change: [["heat = 0.42", "heat = 0.46"], ["t => 0.25 + t / 2", "t => 0.2 + t / 4"]], add: `
const guard = drums("metal")
  .kick(timed(steps, clock(2)))
  .snare([8])
  .filter(t => 0.2 + t / 4)` },
    { bars: 4, drop: true, why: "noon. all three, and the watch", text: `${HEAD(140, "e phrygian", 1)}${CLOCKS}${RIFF("1/2")}${BAND(`  .snare([8])
  .crash(n => n % 4 === 0)`)}${LEADS(["church", -0.6, "1"], ["station", 0.6, "3/2"])}` },
    { bars: 4, why: "the school is late, and makes up for it", add: LEADS(["school", 0.1, "7/4"]).trim() },
    { bars: 4, why: "stop the pendulum", change: [["gap = 1/2", "gap = 2"], [LEADS(["station", 0.6, "3/2"]).trim(), ""], [`\n\n${LEADS(["school", 0.1, "7/4"]).trim()}`, ""]] },
    { bars: 4, why: "five. i can hear five. i will walk to that", change: [["gap = 2", "gap = 1/2"], ["heat = 1", "heat = 0.5"], ["  .play(low).and(up(low, 4))", "  .play(low).and(up(low, 4))\n  .filter(0.3)"], ["\n  .crash(n => n % 4 === 0)", "\n  .hat(n => n % 4 === 0)"]], add: `
const fourth = drums("machine")
  .cow([[1, 4/5]])
weight.stop()
cellar.stop()
church.stop()` },
    { bars: 8, drop: true, why: "so that was the time", text: `${HEAD("140 * 5/4", "f# phrygian", 1)}${CLOCKS}${RIFF("1/2")}${BAND(`  .snare([4, 12])
  .crash(n => n % 4 === 0)`)}${LEADS(["church", -0.6, "1"], ["station", 0.6, "3/2"])}` },
    { bars: 4, why: "seven of his to eight of mine. leave it so", change: [["  .snare([4, 12])\n  .crash(n => n % 4 === 0)", "  .snare([8])\n  .crash([[1, 8/7]])"]] },
    { bars: 8, drop: true, why: "twelve. it has been ten past for a while", text: `${HEAD(140, "e phrygian", 0.34)}
const tired = x => x + x ** 2 / 24
const twelve = Array(12).fill([8, 1])
const church = tubular({ octave: 3 })
  .play(timed(twelve, tired), [[rest, 14]])
  .level(-4)` },
  ],
};

export default genre("clocks", [NOON], {
  master: { loud: 2.8, top: 1 },
  house: {
    guitar: { level: -5, octave: 1, room: -26, cut: 70 }, "guitar lead": { level: -8, octave: 3, room: -10, echo: -60 },
    bass: { level: -6, grit: 0.7, duck: { by: "kick", under: 120, much: 0.5 } }, sub808: { level: -5, drive: 1.6, ring: 0.9, duck: { by: "kick", under: 120, much: 0.4 } },
    drums: { level: -3.5, press: 0.3, room: -22 }, "drums machine": { level: -8, room: -18 },
    tubular: { level: -9, room: -8 }, musicbox: { level: -11, room: -9 }, harpsichord: { level: -15, room: -12 },
    singer: { level: -6, room: -6 }, haze: { level: -11, room: -7 },
  },
});
