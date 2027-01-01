// An etude for two who live and hear each other: he learns her tune and cannot reach its highest note; she learns it back from him, and so it wears down from the top.
import { genre } from "../ghost/song.js";

const WORN = {
  title: "nearly right", look: "listen",
  code: `
// nearly right
const bpm = 150
const key = "d minor"
const heat = 0.4
const hall = room({ seconds: 2.4, dark: 0.5 })

const last = who =>
  who.tune.filter(([n]) => n !== null).slice(-8)
const learn = line => {
  const top = Math.max(...line.map(([n]) => n))
  return line.map(([n, b]) =>
    [n === top && n > 1 ? n - 1 : n, b])
}

function* sing() {
  let line = [[5, 3/4], [8, 1/4], [4, 1/2], [6, 1/2],
    [3, 3/4], [7, 1/4], [2, 1/2], [1, 1/2]]
  for (;;) {
    yield* show(line.map(([n]) => n).join(" "), line)
    yield [rest, 4]
    line = last(him)
  }
}
const her = epiano({ octave: 4 })
  .play(sing())

function* repeat() {
  for (;;) {
    yield [rest, 4]
    yield* learn(last(her))
  }
}
const him = reese({ octave: 2, open: 700, sub: 1 })
  .play(repeat())
`,
  commits: [
    { bars: 4, why: "she says it. he says it after her, nearly right" },
    { bars: 6, why: "she takes it from him. so it is a little lower", add: `
const feet = drums("studio")
  .kick(() => her.speaks() || him.speaks())
  .hat(n => n % 2 === 0)
  .filter(0.4)` },
    { bars: 4, why: "nobody has changed anything. there is less of it", change: [["heat = 0.4", "heat = 0.5"], ["filter(0.4)", "filter(t => 0.4 + t / 3)"]] },
    { bars: 1, why: "one note. they agree", change: [["heat = 0.5", "heat = 0.36"]], add: "him.stop()\nfeet.stop()\nhush(2)" },
    { bars: 8, drop: true, why: "from the beginning", change: [["heat = 0.36", "heat = 1"], ["him.stop()\nfeet.stop()\nhush(2)", ""], ["\n  .filter(t => 0.4 + t / 3)", "\n  .snare([4, 12])"], ["  .play(sing())", "  .play(sing()).anew()"], ["  .play(repeat())", "  .play(repeat()).anew()"]] },
    { bars: 8, why: "now it is the lowest he cannot reach. it goes up", change: [[".play(sing()).anew()", ".play(sing())"], [".play(repeat()).anew()", ".play(repeat())"], ["Math.max", "Math.min"], ["n > 1 ? n - 1 : n", "n < 8 ? n + 1 : n"]] },
    { bars: 6, why: "she has gone. he still waits for her to finish", change: [["heat = 1", "heat = 0.4"]], add: "her.stop()\nfeet.stop()" },
  ],
};

export default genre("etude", [WORN], {
  master: { loud: 1, top: 0 },
  house: { epiano: { level: -3, room: -12 }, reese: { level: -4, duck: 0.35 }, drums: { level: -3, press: 0.35, room: -60 } },
});
