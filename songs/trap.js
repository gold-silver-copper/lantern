// Trap. What one meets first is a couple who have known each other for forty years; then the song with which all this began, and two in which a clock and a librarian put things in order. After these there is no end.
import endless from "../ghost/endless/trap.js";
import { genre } from "../ghost/song.js";
import hour from "./trap/hour.js";
import knows from "./trap/knows.js";
import shelf from "./trap/shelf.js";

// (The old message. Somebody on another floor listens to it, and keeps what he has heard.)
const VOICEMAIL = {
  title: "voicemail",
  code: `
// voicemail
const bpm = 142
const key = "f minor"
const heat = 0.45
const hall = room({ seconds: 3.4, dark: 0.6 })
const delay = echo({ beats: 3/4, again: 0.42 })

// four notes that somebody left after the tone
const ask = (end = 3) =>
  [[5, 3/2], [6, 1/2], [5, 1], [end, 1]]
const fall = (from = 3) =>
  [[from, 3/2], [from - 1, 1/2], [from - 2, 2]]

const hook = bell("dark")
  .play(ask(), fall(), ask(8), fall(7))
  .filter(t => 0.5 + t / 2)
`,
  commits: [
    { bars: 4, why: "you have one new message" },
    { bars: 4, drop: true, why: "and the 808 was not asleep", change: [["heat = 0.45", "heat = 0.93"], ["  .filter(t => 0.5 + t / 2)", ""]], add: `
const step = (root, jump = 7) =>
  [[root, 5/2, hard], [root, 1, hard],
   [root + jump, 1/2, slide]]
const low = sub808({ drive: 2.6, ring: 1.7 })
  .play([1, 6, 1, 5].flatMap(root => step(root)))

const tick = (every = 2, rolls = 3) => (n, bar) =>
  bar % 2 && n > 13 ? roll(rolls) : n % every === 0
const beat = drums("tight")
  .kick([0, 10, 16, 22])
  .clap([8])
  .hat(tick())` },
    { bars: 4, why: "count the seconds", change: [["hat(tick())", "hat(tick(2, 6))"]] },
    { bars: 4, why: "bass leans in before the one", change: [["step(root))", "step(root, 4))"]] },
    { bars: 4, why: "hang up. let the 808 think about it", change: [["heat = 0.93", "heat = 0.5"]], add: `
const pad = haze("dark")
  .play([1, 6, 1, 5].map(root => chord(root)))
  .filter(t => 0.3 + 0.4 * t)

hook.stop()` },
    { bars: 4, why: "somebody plays it back on another floor", change: [["hook.stop()", ""], ["const hook =", `const slow = (line, times = 2) =>
  line.map(([n, beats]) => [n, beats * times])

const hook =`]], add: `
function* repeats() {
  const heard = hook.tune.slice(-7)
  for (;;) yield* slow(heard)
}
const upstairs = flute({ octave: 5 })
  .play(repeats())

hook.stop()` },
    { bars: 2, why: "the bell again. only the question", change: [["hook.stop()", ""], ["heat = 0.5", "heat = 0.42"], [", ask(8), fall(7))", ")"]], add: "low.stop()" },
    { bars: 1, why: "no kick", change: [[".kick([0, 10, 16, 22])", ".kick([])"]], add: "pad.stop()" },
    { bars: 1, why: "no nothing", add: "beat.stop()\nupstairs.stop()\nhush(3/2)" },
    { bars: 4, drop: true, why: "message received", change: [["low.stop()\npad.stop()\nbeat.stop()\nupstairs.stop()\nhush(3/2)", ""], ["heat = 0.42", "heat = 1"], [".play(ask(), fall())", ".play(ask(), fall(), ask(8), fall(7))"], [".kick([])", ".kick([0, 10, 16, 22])"], ["t => 0.3 + 0.4 * t", "1"], [".play(repeats())", ".play(repeats()).anew()"]], add: `
const yell = shout(["yeah", "ay"])
  .play([[rest, 7], [1, 1, say("yeah")]])` },
    { bars: 4, why: "she says the end twice as fast", change: [[".play(repeats()).anew()", ".play(repeats())"], ["fall(), ask(8), fall(7)", "fall(), slow(ask(8), 1/2),\n        slow(ask(10), 1/2), fall(7)"]] },
    { bars: 4, why: "the kick trips over the cable", change: [[".kick([0, 10, 16, 22])", ".kick([0, 6, 10, 16, 19, 26])"]] },
    { bars: 4, why: "bass walks down instead of up", change: [["step(root, 4))", "step(root, -3))"], ["tick(2, 6)", "tick(1, 4)"]] },
    { bars: 4, why: "wait. play that again without the music", change: [["heat = 1", "heat = 0.4"], ["[1, 1, say(\"yeah\")]", "[rest, 1]"]], add: "low.stop()\nbeat.stop()\nupstairs.stop()" },
    { bars: 4, why: "a piano reads it out, slowly, like a letter", add: `
const letter = piano({ octave: 4 })
  .play(slow(ask(1)), slow(fall()))

hook.stop()` },
    { bars: 2, why: "a stadium next door claps for somebody else", change: [["low.stop()\nbeat.stop()\nupstairs.stop()", "low.stop()\nupstairs.stop()"], [".kick([0, 6, 10, 16, 19, 26])", ".kick([])"], ["tick(1, 4)", "n => n === 14"], ["filter(1)", "filter(t => 0.6 - t / 3)"]] },
    { bars: 1, why: "to delete this message, press three", change: [["n => n === 14", "n => n > 7 && roll(3)"]], add: "pad.stop()" },
    { bars: 1, why: "...", add: "beat.stop()\nletter.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "saved", change: [["low.stop()\nupstairs.stop()", ""], ["hook.stop()", ""], ["pad.stop()\nbeat.stop()\nletter.stop()\nhush(3)", ""], ["heat = 0.4", "heat = 1"], ["n => n > 7 && roll(3)", "tick(2, 6)"], [".kick([])", ".kick([0, 10, 16, 22])"], ["filter(t => 0.6 - t / 3)", "filter(1)"], ["[rest, 1]", "[1, 1, say(\"ay\")]"], ["bell(\"dark\")", "bell(\"glass\", { octave: 5 })"], ["step(root, -3)))", "step(root, 4)))\n  .grit(0.6)"]] },
    { bars: 4, why: "she was not asking", change: [["[[5, 3/2], [6, 1/2], [5, 1], [end, 1]]", "[[8, 3/2], [9, 1/2], [8, 1], [end, 1]]"]] },
    { bars: 4, why: "the 808 has learned it by heart", change: [["[1, 6, 1, 5].flatMap(root => step(root, 4))", "up(ask(8), -7), step(6),\n        up(ask(5), -7), step(5)"]] },
    { bars: 4, why: "half the kicks. twice the size", change: [[".kick([0, 10, 16, 22])", ".kick([0, 22])"], ["tick(2, 6)", "tick(2, 8)"]] },
    { bars: 4, why: "enough. one thing after the other", change: [["heat = 1", "heat = 0.5"]], add: "upstairs.stop()\nyell.stop()\nletter.stop()" },
    { bars: 4, why: "the beat goes first, as they do", change: [["heat = 0.5", "heat = 0.4"]], add: "beat.stop()\nlow.stop()" },
    { bars: 4, unfinished: true, why: "to hear it again, pr", change: [["fall(), slow(ask(8), 1/2),\n        slow(ask(10), 1/2), fall(7))", "fall(), ask("]] },
  ],
};

export default genre("trap", [knows, VOICEMAIL, hour, shelf], {
  endless,
  master: { loud: 0.5, top: 1 },
  house: {
    drums: { level: -3.5, press: 0.45, room: -60 }, sub808: { level: -4.5, ring: 1.8, grit: 1.15, duck: { by: "kick", under: 120, much: 0.45 } },
    "bell dark": { level: -2, octave: 4, echo: -12, room: -12 }, "bell glass": { level: -4, echo: -14, room: -12 }, haze: { level: -12, octave: 3, room: -10, cut: 200 },
    flute: { level: -5, echo: -14, room: -12 }, piano: { level: -3, echo: -18, room: -14 }, shout: { level: -8, echo: -8, room: -12 },
    epiano: { level: -2, echo: -14, room: -12 }, glockenspiel: { level: -10, echo: -14, room: -10 }, "haze strings": { level: -15, octave: 3, room: -10 }, violin: { level: -5, echo: -14, room: -9 },
    "voice oh": { level: -6, room: -9, echo: -12 }, "voice oo": { level: -5, room: -11, echo: -14 }, "voice ah": { level: -13, room: -9 }, harp: { level: 0, echo: -15, room: -11 }, strings: { level: -13, octave: 3, room: -10 },
    marimba: { level: -2, echo: -16, room: -13 }, "strings cello": { level: -7, octave: 3, room: -10 }, vibraphone: { level: -3, echo: -14, room: -11 }, wobble: { level: -6, room: -30, duck: 0.6 }, "wobble water": { level: -3.5 }, "wobble grind": { level: -9, room: -26, duck: 0.5 },
    pluck: { level: -11, room: -13, echo: -14 }, trombone: { level: -2, room: -13, echo: -22 }, trumpet: { level: -7, room: -12, echo: -18 }, tuba: { level: -2, room: -22 }, lead: { level: -7, room: -20, echo: -17 },
    "voice eh": { level: -7, room: -12, echo: -14 }, tonewheels: { level: -12, room: -12 }, oud: { level: -1, room: -12, echo: -18 }, ney: { level: -5, room: -10, echo: -14 }, kanun: { level: -4, room: -12, echo: -16 }, "drums hand": { level: -2.5, press: 0.3, room: -18 },
  },
});
