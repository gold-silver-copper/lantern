// Trap: programs, each with what somebody does to it while it plays.
import { genre } from "../ghost/song.js";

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
const upstairs = flute({ octave: 5 })
  .play(slow(ask(8)), slow(fall(7)))

hook.stop()` },
    { bars: 2, why: "the bell again. only the question", change: [["hook.stop()", ""], ["heat = 0.5", "heat = 0.42"], [", ask(8), fall(7))", ")"]], add: "low.stop()" },
    { bars: 1, why: "no kick", change: [[".kick([0, 10, 16, 22])", ".kick([])"]], add: "pad.stop()" },
    { bars: 1, why: "no nothing", add: "beat.stop()\nupstairs.stop()\nhush(3/2)" },
    { bars: 4, drop: true, why: "message received", change: [["low.stop()\npad.stop()\nbeat.stop()\nupstairs.stop()\nhush(3/2)", ""], ["heat = 0.42", "heat = 1"], [".play(ask(), fall())", ".play(ask(), fall(), ask(8), fall(7))"], [".kick([])", ".kick([0, 10, 16, 22])"], ["t => 0.3 + 0.4 * t", "1"]], add: `
const yell = shout(["yeah", "ay"])
  .play([[rest, 7], [1, 1, say("yeah")]])` },
    { bars: 4, why: "she says the end twice as fast", change: [["fall(), ask(8), fall(7)", "fall(), slow(ask(8), 1/2),\n        slow(ask(10), 1/2), fall(7)"]] },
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

const HOLD = {
  title: "please stay on the line",
  code: `
// please stay on the line
const bpm = 137
const key = "a dorian"
const heat = 0.45
const wire = room({ seconds: 1.1, dark: 0.7 })
const delay = echo({ beats: 3/4, again: 0.3 })

// you are caller number
const caller = 9
const queue = (line) => up(line, caller - 9)

const hold = (end = 10) =>
  [[8, 3/2], [6, 1/2], [8, 1], [end, 1]]
const sorry = (end = 5) =>
  [[9, 3/2], [7, 1/2], [end, 2]]

const music = epiano({ octave: 4 })
  .play(queue(hold()), queue(sorry()),
        queue(hold(12)), queue(sorry(8)))
`,
  commits: [
    { bars: 4, why: "thank you for calling. you are number nine" },
    { bars: 4, drop: true, why: "your call is important to us", change: [["heat = 0.45", "heat = 0.93"]], add: `
const way = [4, 5, 1, 1]
const floor = (at, leap = 4) =>
  [[at, 3/2, hard], [at, 1, hard],
   [at + leap, 1/2, slide], [at, 1]]
const low = sub808({ drive: 2.2, ring: 2.2 })
  .play(queue(way.flatMap(at => floor(at))))

const beat = drums("tight")
  .kick(n => n === 0 || n === caller + 1)
  .clap(n => n === 8)
  .hat(n => n % 2 === 0)` },
    { bars: 4, why: "they have a real one, with real mallets", add: `
const mallets = glockenspiel({ octave: 4 })
  .play([[rest, 4]], queue(sorry()),
        [[rest, 4]], queue(sorry(8)))` },
    { bars: 4, why: "number eight", change: [["caller = 9", "caller = 8"], ["heat = 0.93", "heat = 0.7"]], add: "\nmallets.stop()" },
    { bars: 4, why: "number seven. it sinks when somebody gives up", change: [["caller = 8", "caller = 7"], ["heat = 0.7", "heat = 0.6"], ["\nmallets.stop()", `
const air = haze("strings")
  .play(queue(way.map(at => chord(at))))

mallets.stop()`]] },
    { bars: 2, why: "are you still there", change: [["heat = 0.6", "heat = 0.42"], ["mallets.stop()", `const she = voice("oh", { octave: 3 })
  .play([[rest, 2], [5, 1, bend(-2)], [rest, 1]])

mallets.stop()`]], add: "low.stop()\nbeat.stop()" },
    { bars: 2, why: "yes", add: "she.stop()\nmusic.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "good. you are number nine", change: [["mallets.stop()\nlow.stop()\nbeat.stop()\nshe.stop()\nmusic.stop()\nhush(3)", "she.stop()"], ["caller = 7", "caller = 9"], ["heat = 0.42", "heat = 1"]] },
    { bars: 4, why: "number eleven. that is not how it works", change: [["caller = 9", "caller = 11"]] },
    { bars: 4, why: "the music is trying to tell me something", change: [["caller = 11", "caller = 9"], ["  [[8, 3/2], [6, 1/2], [8, 1], [end, 1]]", "  [[8, 3/2], [6, 1/2], [8, 1], [end, 1]].reverse()"]] },
    { bars: 4, why: "somebody breathes. it is not me", change: [["[end, 1]].reverse()", "[end, 1]]"], ["heat = 1", "heat = 0.42"], ["[[rest, 2], [5, 1, bend(-2)], [rest, 1]]", "[[5, 4, bend(-1)], [rest, 4]]"], ["she.stop()", "mallets.stop()\nlow.stop()\nbeat.stop()"]] },
    { bars: 4, why: "there is a violin in the room with her", change: [["mallets.stop()", `const near = violin({ octave: 4 })
  .play(hold(9), sorry(), hold(11), sorry(8))
  .means("aches")

mallets.stop()`]], add: "music.stop()" },
    { bars: 2, why: "i can hear the chair", change: [["mallets.stop()", `const chair = drums("dusty")
  .rim((n, bar) => n === 5 + 3 * (bar % 2) || n > 14)

mallets.stop()`]] },
    { bars: 1, why: "please", change: [["[[5, 4, bend(-1)], [rest, 4]]", "[[5, 1, bend(-3)], [rest, 3]]"]], add: "near.stop()\nchair.stop()" },
    { bars: 1, why: "stay", add: "she.stop()\nair.stop()\nhush(2)" },
    { bars: 4, drop: true, why: "all our agents have found your house", change: [["mallets.stop()\nlow.stop()\nbeat.stop()\nmusic.stop()\nnear.stop()\nchair.stop()\nshe.stop()\nair.stop()\nhush(2)", `const crowd = voice("ah", { choir: true, octave: 3 })
  .play(way.map(at => chord(at)))`], [`const she = voice("oh", { octave: 3 })
  .play([[5, 1, bend(-3)], [rest, 3]])

`, ""], [`const chair = drums("dusty")
  .rim((n, bar) => n === 5 + 3 * (bar % 2) || n > 14)

`, ""], ["leap = 4", "leap = 7"], ["heat = 0.42", "heat = 1"]] },
    { bars: 4, why: "they have your brown coat", change: [[".hat(n => n % 2 === 0)", `.hat((n, bar) =>
    bar % 2 && n > 12 ? roll(3) : n % 2 === 0)`]] },
    { bars: 4, why: "i wrote this tune. i hummed it in the bath in march", change: [["heat = 1", "heat = 0.42"]], add: "\nconst me = voice(\"oo\", { octave: 3 })\n  .play(hold(), sorry(), hold(12), sorry(8))\n  .means(\"sings\")\n\nmusic.stop()\nmallets.stop()\nlow.stop()\nbeat.stop()\ncrowd.stop()\nnear.stop()" },
    { bars: 2, why: "number three", change: [["caller = 9", "caller = 3"], ["music.stop()", "me.stop()"], ["\nbeat.stop()", ""]] },
    { bars: 1, why: "two", change: [["caller = 3", "caller = 2"]] },
    { bars: 1, why: "one", change: [["caller = 2", "caller = 1"]], add: "beat.stop()\nair.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "it is ringing here", change: [["caller = 1", "caller = 9"], ["heat = 0.42", "heat = 1"], ["me.stop()\nmallets.stop()\nlow.stop()\ncrowd.stop()\nnear.stop()\nbeat.stop()\nair.stop()\nhush(3)", ""], [`const me = voice("oo", { octave: 3 })
  .play(hold(), sorry(), hold(12), sorry(8))
  .means("sings")`, ""], [`  .play([[rest, 4]], queue(sorry()),
        [[rest, 4]], queue(sorry(8)))`, `  .play([12, 14, 12, 14, 12, 14, 12, 14]
    .map(n => [n, 1/4]), [[rest, 6]])`]] },
    { bars: 4, why: "all nine lines", change: [["play(hold(9), sorry(), hold(11), sorry(8))", "play(hold(12), sorry(7), hold(12), sorry(10))"], ["  .play(queue(way.flatMap(at => floor(at))))", "  .play(queue(way.flatMap(at => floor(at))))\n  .grit(0.7)"], ["n > 12 ? roll(3)", "n > 10 ? roll(6)"]] },
    { bars: 4, why: "do not pick up", change: [["heat = 1", "heat = 0.5"]], add: "beat.stop()\nlow.stop()\ncrowd.stop()" },
    { bars: 2, why: "do not", change: [["heat = 0.5", "heat = 0.42"]], add: "near.stop()\nmallets.stop()" },
    { bars: 1, why: "hello", change: [[`  .play(queue(hold()), queue(sorry()),
        queue(hold(12)), queue(sorry(8)))`, "  .play(queue(hold().slice(0, 3)), [[rest, 1]])"]], add: "air.stop()\nhush(1)" },
  ],
};

// What was there before the new guy came: he takes its inputs out one by one, and then it is put back.
const HARP_WAS = `
// do not touch the harp
const bpm = 138
const key = "g harmonic"
const heat = 0.5
const hall = room({ seconds: 3, dark: 0.2 })
const delay = echo({ beats: 1/2, again: 0.4 })

const pull = (top = 8, end = 8, by = 0) =>
  up([[5, 1/2], [8, 1], [9, 1/2],
      [top, 1], [end, 1]], by)
const let_go = (end = 4) =>
  [[9, 1/2], [8, 1], [6, 1/2], [end, 2]]

const wires = harp({ octave: 4 })
  .play(pull(10), let_go(), pull(10, 8, -1),
        [[8, 1/2], [7, 1/2], [8, 3]])
`, HARP_DRUMS = `
const way = [1, 4, 5, 1]
const under = (at, leap = 4) =>
  [[at, 3/2, hard], [at, 3/2, hard],
   [at + leap, 1/2, slide], [at, 1/2]]
const low = sub808({ drive: 2.6, ring: 1.6 })
  .play(way.flatMap(at => under(at)))

const beat = drums("tight-heavy")
  .kick((n, bar) =>
    n === 0 || n === 6 || bar % 2 && n === 14)
  .clap(n => n === 8)
  .hat(n => n === 9 ? roll(3) : n % 2 === 0)`, HARP_PIT = `
const pit = strings("viola")
  .play(way.map(at => [at, 4]))`;
const HARP = {
  title: "do not touch the harp",
  code: HARP_WAS,
  commits: [
    { bars: 4, why: "it was like this when i got here" },
    { bars: 4, drop: true, why: "added drums. it wanted drums", change: [["heat = 0.5", "heat = 0.93"]], add: HARP_DRUMS },
    { bars: 4, why: "strings, for the budget", add: HARP_PIT },
    { bars: 4, why: "one note higher. nobody will notice", change: [["pull(10), let_go(), pull(10, 8, -1)", "pull(10, 12), let_go(), pull(10, 12, -1)"], ["heat = 0.93", "heat = 1"]] },
    { bars: 2, why: "new guy: hi all. small cleanup", change: [["pull(10, 12), let_go(), pull(10, 12, -1)", "pull(10), let_go(), pull(10)"], ["heat = 1", "heat = 0.8"]], add: "\npit.stop()" },
    { bars: 2, why: "new guy: what is the ten for", change: [["pull(10), let_go(), pull(10)", "pull(), let_go(), pull()"]] },
    { bars: 2, why: "new guy: four of these, do we need four", change: [["way = [1, 4, 5, 1]", "way = [1]"], ["heat = 0.8", "heat = 0.65"]] },
    { bars: 2, why: "new guy: simplified the condition", change: [["(n, bar) =>\n    n === 0 || n === 6 || bar % 2 && n === 14", "n => n === 0"], ["n => n === 9 ? roll(3) : n % 2 === 0", "n => n % 4 === 0"]] },
    { bars: 2, why: "new guy: unused parameters", change: [["(top = 8, end = 8, by = 0) =>\n  up([[5, 1/2], [8, 1], [9, 1/2],\n      [top, 1], [end, 1]], by)", "() => [[5, 1/2], [8, 7/2]]"], ["(end = 4) =>\n  [[9, 1/2], [8, 1], [6, 1/2], [end, 2]]", "() => [[8, 4]]"], ["heat = 0.65", "heat = 0.5"]] },
    { bars: 2, why: "new guy: is anybody using the harp", change: [["heat = 0.5", "heat = 0.42"]], add: "wires.stop()\nlow.stop()" },
    { bars: 2, why: "new guy: oops", add: "beat.stop()\n\nconst pin = glockenspiel({ octave: 5 })\n  .play([[8, 8]])\nhush(4)" },
    { bars: 4, drop: true, why: "git revert. all of it. NOW", text: `${HARP_WAS.replace("heat = 0.5", "heat = 1")}${HARP_DRUMS}\n${HARP_PIT}` },
    { bars: 4, why: "and nobody touches the harp", add: `
const yell = shout(["no", "stop"])
  .play([[rest, 7], [1, 1, say("no")]])` },
    { bars: 4, why: "the 808 stands guard", change: [["leap = 4", "leap = 7"], ["  .play(way.flatMap(at => under(at)))", "  .play(way.flatMap(at => under(at)))\n  .grit(0.4)"]] },
    { bars: 4, why: "quiet hours", change: [["heat = 1", "heat = 0.42"]], add: "\nlow.stop()\nbeat.stop()\nyell.stop()" },
    { bars: 4, why: "a flute, with written permission", change: [["\nlow.stop()", `
const slow = (line) =>
  line.map(([n, beats]) => [n, beats * 2])
const guest = flute({ octave: 4 })
  .play(slow(pull(10)), slow(pull(10, 8, -1)))

low.stop()`]], add: "wires.stop()" },
    { bars: 2, why: "the new guy is back", change: [["(n, bar) =>\n    n === 0 || n === 6 || bar % 2 && n === 14", "n => n % 4 === 0"], [".clap(n => n === 8)", ".clap([])"], ["n => n === 9 ? roll(3) : n % 2 === 0", "[]"], ["\nbeat.stop()", ""], ["drums(\"tight-heavy\")", "drums(\"tight-heavy\")\n  .filter(t => 0.2 + 0.4 * t)"]] },
    { bars: 1, why: "hands where i can see them", change: [["n => n % 4 === 0", "n => n < 8 ? n % 2 === 0 : 0.6"]] },
    { bars: 1, why: "do. not.", change: [["[[rest, 7], [1, 1, say(\"no\")]]", "[[1, 1, say(\"stop\")], [rest, 3]]"], ["\nyell.stop()", ""]], add: "beat.stop()\nguest.stop()\npit.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "oh. he can play", change: [["low.stop()\nwires.stop()\nbeat.stop()\nguest.stop()\npit.stop()\nhush(3)", "yell.stop()"], ["  up([[5, 1/2], [8, 1], [9, 1/2],\n      [top, 1], [end, 1]], by)", "  up([[5, 1/2], [8, 1/2], [9, 1/2], [top, 1/2],\n      [12, 1/2], [top, 1/2], [end, 1]], by)"], ["\n  .filter(t => 0.2 + 0.4 * t)", ""], ["n => n < 8 ? n % 2 === 0 : 0.6", "(n, bar) =>\n    n === 0 || n === 6 || bar % 2 && n === 14"], [".clap([])", ".clap(n => n === 8)"], [".hat([])", ".hat(n => n === 9 ? roll(3) : n % 2 === 0)"], ["heat = 0.42", "heat = 1"]] },
    { bars: 4, why: "four hands", change: [["yell.stop()", `const his = harp({ octave: 3 })
  .play(way.flatMap(at =>
    [0, 4, 7, 4, 9, 7, 4, 2]
      .map(by => [at + by, 1/2])))

yell.stop()`]] },
    { bars: 4, why: "the one i never dared", change: [["pull(10), let_go(), pull(10, 8, -1)", "pull(15), let_go(11), pull(14, 9, -1)"], ["roll(3)", "roll(6)"]] },
    { bars: 4, why: "merged. he starts monday", change: [["heat = 1", "heat = 0.5"], ["pull(15), let_go(11), pull(14, 9, -1)", "pull(10), let_go(), pull(10, 8, -1)"]], add: "low.stop()\nbeat.stop()\npit.stop()" },
    { bars: 4, why: "lights off. the harp stays", change: [["heat = 0.5", "heat = 0.4"]], add: "guest.stop()\nhis.stop()" },
    { bars: 2, unfinished: true, why: "documentation", change: [["// do not touch the harp", "// touch the harp"]] },
  ],
};

export default genre("trap", [VOICEMAIL, HOLD, HARP], {
  master: { loud: 0.5, top: 1 },
  house: {
    drums: { level: -3.5, press: 0.45, room: -60 }, sub808: { level: -4.5, grit: 1.15, duck: { by: "kick", under: 120, much: 0.45 } },
    "bell dark": { level: -2, octave: 4, echo: -12, room: -12 }, "bell glass": { level: -4, echo: -14, room: -12 }, haze: { level: -12, octave: 3, room: -10, cut: 200 },
    flute: { level: -5, echo: -14, room: -12 }, piano: { level: -3, echo: -18, room: -14 }, shout: { level: -8, echo: -8, room: -12 },
    epiano: { level: -3, echo: -14, room: -12 }, glockenspiel: { level: -13, echo: -14, room: -10 }, "haze strings": { level: -15, octave: 3, room: -10 }, violin: { level: -5, echo: -14, room: -9 },
    "voice oh": { level: -6, room: -9, echo: -12 }, "voice oo": { level: -5, room: -11, echo: -14 }, "voice ah": { level: -13, room: -9 }, harp: { level: -2, echo: -15, room: -11 }, strings: { level: -13, octave: 3, room: -10 },
  },
});
