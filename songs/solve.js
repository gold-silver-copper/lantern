// The eight ringers trade ropes, one pair every two bars.
import { genre } from "../ghost/song.js";

const ROPES = {
  title: "the eighth rope",
  code: `
// the eighth rope
const bpm = 144
const key = "f minor"
const heat = 0.48
const nave = room({ seconds: 4.8, dark: 0.5 })
const stairs = echo({ beats: 3/4, again: 0.39 })

const sort = bells => {
  const path = []
  for (;;) {
    path.push(bells.join(""))
    const wrong = (x, i) => x > bells[i + 1]
    const i = bells.findIndex(wrong)
    if (i < 0) return path
    const pair = bells.splice(i, 2)
    bells.splice(i, 0, ...pair.reverse())
  }
}
const path = sort([6, 4, 8, 2, 5, 1, 3, 7])
const page = path.slice(0, 4)
const tune = [0, 8, 5, 6, 5, 3, 2, 3, 1]
const time = [3, 1, 2, 2, 3, 1, 1, 3]
const ring = order => Array.from(order,
  (id, i) => [tune[id], time[i] / 2])
const tower = bell("glass").play(...page.map(ring))
`,
  commits: [
    { bars: 4, why: "eight ropes in the tower" },
    { bars: 4, why: "seven of us", add: `
const root = id => [0, 1, 3, 4, 5, 6, 5, 4, 1][id]
const way = page.flatMap(s => [s[0], s[4]]).map(root)
const floor = sub808({ drive: 3.5, ring: 2.5 })
  .play(way.map(n => [n, 4, hard])).level(-8)` },
    { bars: 4, why: "we took turns running across", change: [["slice(0, 4)", "slice(4, 8)"], ["heat = 0.48", "heat = 0.64"]], add: `
const pull = (n, b) => {
  const row = page[(b >> 1) % page.length]
  return n === 0 || n === 4 + +row[4 * (b % 2)]
}
const feet = drums("machine")
  .kick(pull).snare([8]).level(-6)` },
    { bars: 4, why: "mind the step", change: [[".snare([8])", ".snare([8])\n  .hat(n => n % 4 === 2)"], ["level(-8)", "level(-5)"]] },
    { bars: 4, why: "joe had a better idea", change: [["slice(4, 8)", "slice(8, 12)"]], add: `
const rafters = supersaw()
  .play(way.map(n => chord(n)))
  .filter(t => 0.2 + t * t * 0.7)` },
    { bars: 4, why: "he tied two together", change: [["n % 4 === 2", "n % 2 === 0"]], add: `tower.and(up(page.flatMap(ring), -7))` },
    { bars: 4, why: "we got as far as the fifth", change: [["slice(8, 12)", "slice(12, 16)"], ["n % 2 === 0", "n > 11 ? roll(3) : n % 2"], ["level(-6)", "level(-4)"]], add: "floor.stop()" },
    { bars: 2, why: "then joe went up", add: "feet.stop()\nrafters.stop()" },
    { bars: 2, why: "we waited", change: [["tower.and(up(page.flatMap(ring), -7))", "tower.level(-12)"]], add: "hush(5)" },
    { bars: 4, why: "joe came down", drop: true, change: [["slice(12, 16)", "slice(16)"], ["heat = 0.64", "heat = 1"], [".level(-5)", ""], [".level(-4)", ""], ["  .filter(t => 0.2 + t * t * 0.7)", ""], ["tower.level(-12)\n\nfloor.stop()\nfeet.stop()\nrafters.stop()\nhush(5)", ""]] },
    { bars: 4, why: "with a pigeon", add: `const wings = lead({ octave: 4 })
  .play(...page.map(ring))` },
    { bars: 4, why: "we made it an offer", change: [["3, 2, 3, 1]", "3, 5, 2, 1]"], ["n === 0 ||", "n % 12 === 0 ||"]] },
    { bars: 4, why: "it declined", change: [["heat = 1", "heat = 0.42"], ["3, 5, 2, 1]", "3, 2, 3, 1]"], ["bell(\"glass\")", "musicbox()"]], add: "feet.stop()\nfloor.stop()\nrafters.stop()\nwings.stop()" },
    { bars: 4, why: "so we tried from the other end", change: [["findIndex", "findLastIndex"], ["slice(16)", "slice(0, 4)"], ["feet.stop()", "feet.level(-8)"], ["n % 12 === 0", "n === 0"], ["n > 11 ? roll(3) : n % 2", "n % 4 === 1"]] },
    { bars: 4, why: "i had the treble", change: [["floor.stop()", "floor.level(-6)"], ["heat = 0.42", "heat = 0.6"]] },
    { bars: 4, why: "joe the tenor", change: [["slice(0, 4)", "slice(4, 8)"], ["wings.stop()", "wings.filter(t => 0.3 + t / 2)"], [".play(...page.map(ring))\n\nfeet.level", ".play(up(page.flatMap(ring), -2))\n\nfeet.level"]] },
    { bars: 4, why: "somebody took the eighth", change: [["slice(4, 8)", "slice(8, 12)"], ["feet.level(-8)", "feet.level(-4)"], ["n % 4 === 1", "n % 2 === 1"]] },
    { bars: 4, why: "i counted heads", change: [["floor.level(-6)", "floor.stop()"], ["feet.level(-4)", "feet.stop()"], ["wings.filter(t => 0.3 + t / 2)", "wings.stop()"]] },
    { bars: 2, why: "still seven", change: [["slice(8, 12)", "slice(12, 16)"], ["musicbox()", "bell(\"glass\")"]] },
    { bars: 2, why: "i counted hands", add: "hush(4)" },
    { bars: 4, why: "sixteen", drop: true, change: [["slice(12, 16)", "slice(16)"], ["heat = 0.6", "heat = 1"], ["feet.stop()\nfloor.stop()\nrafters.stop()\nwings.stop()\nhush(4)", ""], ["n % 2 === 1", "n > 12 ? roll(4) : n % 2"], ["n === 0 ||", "n % 12 === 0 ||"], ["-2))", "2))"]] },
    { bars: 4, why: "we rang till our palms bled", change: [["3, 1, 1, 3]", "1, 1, 3, 3]"], ["[n, 4, hard]", "[n, 4, slide]"]] },
    { bars: 4, why: "two of us let go", change: [["1, 1, 3, 3]", "3, 1, 1, 3]"], ["up(page.flatMap(ring), 2)", "...page.map(ring)"]], add: "rafters.stop()" },
    { bars: 4, why: "the eighth rope kept moving", change: [["heat = 1", "heat = 0.38"], ["slice(16)", "slice(15, 16)"]], add: "feet.stop()\nfloor.stop()\nwings.stop()" },
  ],
};

export default genre("solve", [ROPES], {
  master: { loud: 2.3, top: 0 },
  house: {
    drums: { level: -0.5, press: 0.2, room: -16 },
    sub808: { level: -4, duck: 0.8 },
    supersaw: { level: -7, octave: 4, detune: 0.72, open: 6600, attack: 0.05, release: 0.4, duck: 0.65, cut: 160, room: -12 },
    "bell glass": { level: -4, octave: 5, room: -7, echo: -14 }, musicbox: { level: -3, room: -8, echo: -12 },
    lead: { level: -6, open: 3000, drive: 1, room: -10, echo: -12, duck: 0.45 },
  },
});
