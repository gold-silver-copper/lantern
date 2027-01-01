// Trap: programs, each with what somebody does to it while it plays.
import endless from "../ghost/endless/trap.js";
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
const low = sub808({ level: -4.8, drive: 2.2 })
  .play(queue(way.flatMap(at => floor(at))))

const beat = drums("tight")
  .kick(n => n === 0 || n === caller + 1)
  .clap(n => n === 8)
  .snare(n => n === 8)
  .hat(n => n % 2 === 0 && 1)` },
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
    { bars: 4, why: "number eleven. that is not how it works", change: [["caller = 9", "caller = 11"], ["glockenspiel({ octave: 4 })", "bell(\"glass\", { level: -6 })"], [`[[rest, 4]], queue(sorry()),
        [[rest, 4]], queue(sorry(8))`, `queue(hold()), queue(sorry()),
        queue(hold(12)), queue(sorry(8))`]] },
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
    { bars: 4, why: "they have your brown coat", change: [[".hat(n => n % 2 === 0 && 1)", `.hat((n, bar) =>
    bar % 2 && n > 12 ? roll(3, 1) : n % 2 === 0 && 1)`]] },
    { bars: 4, why: "i wrote this tune. i hummed it in the bath in march", change: [["heat = 1", "heat = 0.42"]], add: "\nconst me = voice(\"oo\", { octave: 3 })\n  .play(hold(), sorry(), hold(12), sorry(8))\n  .means(\"sings\")\n\nmusic.stop()\nmallets.stop()\nlow.stop()\nbeat.stop()\ncrowd.stop()\nnear.stop()" },
    { bars: 2, why: "number three", change: [["caller = 9", "caller = 3"], ["music.stop()", "me.stop()"], ["\nbeat.stop()", ""]] },
    { bars: 1, why: "two", change: [["caller = 3", "caller = 2"]] },
    { bars: 1, why: "one", change: [["caller = 2", "caller = 1"]], add: "beat.stop()\nair.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "it is ringing here", change: [["caller = 1", "caller = 9"], ["heat = 0.42", "heat = 1"], ["me.stop()\nmallets.stop()\nlow.stop()\ncrowd.stop()\nnear.stop()\nbeat.stop()\nair.stop()\nhush(3)", ""], [`const me = voice("oo", { octave: 3 })
  .play(hold(), sorry(), hold(12), sorry(8))
  .means("sings")`, ""], [`bell("glass", { level: -6 })
  .play(queue(hold()), queue(sorry()),
        queue(hold(12)), queue(sorry(8)))`, `bell("glass", { level: -6 })
  .play([12, 14, 12, 14, 12, 14, 12, 14]
    .map(n => [n, 1/4]), [[rest, 6]])`]] },
    { bars: 4, why: "all nine lines", change: [["play(hold(9), sorry(), hold(11), sorry(8))", "play(hold(12), sorry(7), hold(12), sorry(10))"], ["  .play(queue(way.flatMap(at => floor(at))))", "  .play(queue(way.flatMap(at => floor(at))))\n  .grit(0.7)"], ["n > 12 ? roll(3, 1)", "n > 10 ? roll(6, 1)"]] },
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
  .bright(0.6)
`, HARP_DRUMS = `
const way = [1, 4, 5, 1]
const under = (at, leap = 4) =>
  [[at, 3/2, hard], [at, 3/2, hard],
   [at + leap, 1/2, slide], [at, 1/2]]
const low = sub808({ drive: 2.6, ring: 1.6 })
  .play(way.flatMap(at => under(at)))
  .open(0.6)

const beat = drums("tight")
  .kick((n, bar) =>
    n === 0 || n === 6 || bar % 2 && n === 14)
  .clap(n => n === 8)
  .snare(n => n === 8)
  .hat(n => n === 9 ? roll(3, 1) : n % 2 === 0 && 1)`, HARP_PIT = `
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
    { bars: 2, why: "new guy: simplified the condition", change: [["(n, bar) =>\n    n === 0 || n === 6 || bar % 2 && n === 14", "n => n === 0"], ["n => n === 9 ? roll(3, 1) : n % 2 === 0 && 1", "n => n % 4 === 0"]] },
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
    { bars: 2, why: "the new guy is back", change: [["(n, bar) =>\n    n === 0 || n === 6 || bar % 2 && n === 14", "n => n % 4 === 0"], [".clap(n => n === 8)\n  .snare(n => n === 8)", ".clap([])"], ["n => n === 9 ? roll(3, 1) : n % 2 === 0 && 1", "[]"], ["\nbeat.stop()", ""], ["drums(\"tight\")", "drums(\"tight\")\n  .filter(t => 0.2 + 0.4 * t)"]] },
    { bars: 1, why: "hands where i can see them", change: [["n => n % 4 === 0", "n => n < 8 ? n % 2 === 0 : 0.6"]] },
    { bars: 1, why: "do. not.", change: [["[[rest, 7], [1, 1, say(\"no\")]]", "[[1, 1, say(\"stop\")], [rest, 3]]"], ["\nyell.stop()", ""]], add: "beat.stop()\nguest.stop()\npit.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "oh. he can play", change: [["low.stop()\nwires.stop()\nbeat.stop()\nguest.stop()\npit.stop()\nhush(3)", "yell.stop()"], ["  up([[5, 1/2], [8, 1], [9, 1/2],\n      [top, 1], [end, 1]], by)", "  up([[5, 1/2], [8, 1/2], [9, 1/2], [top, 1/2],\n      [12, 1/2], [top, 1/2], [end, 1]], by)"], ["\n  .filter(t => 0.2 + 0.4 * t)", ""], ["n => n < 8 ? n % 2 === 0 : 0.6", "(n, bar) =>\n    n === 0 || n === 6 || bar % 2 && n === 14"], [".clap([])", ".clap(n => n === 8)\n  .snare(n => n === 8)"], [".hat([])", ".hat(n => n === 9 ? roll(3, 1) : n % 2 === 0 && 1)"], ["heat = 0.42", "heat = 1"]] },
    { bars: 4, why: "four hands", change: [["yell.stop()", `const his = harp({ octave: 5 })
  .play(way.flatMap(at =>
    [0, 4, 2, 4, 7, 4, 2, 4]
      .map(by => [at + by, 1/2])))

yell.stop()`]] },
    { bars: 4, why: "the one i never dared", change: [["pull(10), let_go(), pull(10, 8, -1)", "pull(15), let_go(11), pull(14, 9, -1)"], ["roll(3, 1)", "roll(6, 1)"]] },
    { bars: 4, why: "merged. he starts monday", change: [["heat = 1", "heat = 0.5"], ["pull(15), let_go(11), pull(14, 9, -1)", "pull(10), let_go(), pull(10, 8, -1)"]], add: "low.stop()\nbeat.stop()\npit.stop()" },
    { bars: 4, why: "lights off. the harp stays", change: [["heat = 0.5", "heat = 0.4"]], add: "guest.stop()\nhis.stop()" },
    { bars: 2, unfinished: true, why: "documentation", change: [["// do not touch the harp", "// touch the harp"]] },
  ],
};

// It is there in the first bar: the bell, the door and the floor.
const DOOR = {
  title: "nobody ordered this",
  code: `
// nobody ordered this
const bpm = 150
const key = "a minor"
const heat = 1
const hall = room({ seconds: 1.4, dark: 0.3 })
const delay = echo({ beats: 3/4, again: 0.36 })

const ring = (low = 8) =>
  [[10, 1], [low, 1], [rest, 2]]
const tell = (end = 5) =>
  [[10, 1/2], [10, 1/2], [8, 1], [7, 1], [end, 1]]
const door = marimba({ octave: 4 })
  .play(ring(), tell(), ring(), tell(8))

const lurk = (at, leap = 4) =>
  [[at, 3/2, hard], [at, 1, hard],
   [at, 1/2, slide], [at + leap, 1]]
const low = sub808({ drive: 3.2, ring: 1.5 })
  .play([1, 1, 6, 4].flatMap(at => lurk(at)))

const beat = drums("machine")
  .kick([0, 6, 16, 26])
  .clap(n => n === 8)
  .snare(n => n === 8)
  .hat(n => n % 2 === 0 && 1)
`,
  commits: [
    { bars: 4, why: "ding dong" },
    { bars: 4, why: "who is it", change: [["n => n % 2 === 0 && 1", "n => n === 14 ? roll(3, 1) : n % 2 === 0 && 1"]], add: `
const yell = shout(["what", "no"])
  .play([[rest, 6], [1, 1, say("what")], [rest, 1]])` },
    { bars: 4, why: "spyhole. one box. no driver", change: [["heat = 1", "heat = 0.5"], ["ring(), tell(), ring(), tell(8)", "ring(5), tell(), ring(5), tell(3)"], [".kick([0, 6, 16, 26])", ".kick([])"]], add: "\nyell.stop()\nlow.stop()" },
    { bars: 4, why: "it hums", change: [["\nyell.stop()", `
const box = haze("dark")
  .play([[1, 8], [1, 4], [2, 4]])
  .force(t => t - 0.5)

yell.stop()`]], add: "door.stop()" },
    { bars: 2, why: "ring again and i call somebody", change: [["\ndoor.stop()", ""], ["heat = 0.5", "heat = 0.42"], ["ring(5), tell(), ring(5), tell(3)", "ring(7), [[rest, 4]]"]], add: "beat.stop()" },
    { bars: 1, why: "...", add: "door.stop()" },
    { bars: 1, why: "i call somebody", add: "box.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "it is inside", change: [["yell.stop()\nlow.stop()\nbeat.stop()\ndoor.stop()\nbox.stop()\nhush(3)", ""], ["heat = 0.42", "heat = 1"], ["ring(7), [[rest, 4]]", "ring(), tell(), ring(), tell(8)"], [".kick([])", ".kick([0, 6, 16, 26])"]] },
    { bars: 4, why: "the bell is coming from the kitchen now", change: [["roll(3, 1)", "roll(6, 1)"]], add: `
const kitchen = glockenspiel({ octave: 4 })
  .play([[rest, 4]], ring(12))` },
    { bars: 4, why: "the 808 looks behind the fridge", change: [["leap = 4", "leap = 7"]] },
    { bars: 4, why: "there is a cello in the hallway. i do not own a cello", change: [["heat = 1", "heat = 0.42"]], add: `
const cello = strings("cello")
  .play([[5, 3], [6, 1], [5, 4], [3, 4], [1, 4]])

low.stop()
beat.stop()
door.stop()
kitchen.stop()
yell.stop()` },
    { bars: 4, why: "it knows the tune", change: [["[[5, 3], [6, 1], [5, 4], [3, 4], [1, 4]]", "ring(5), tell(), ring(3), tell(1)"]] },
    { bars: 2, why: "feet on the stairs", change: [[".kick([0, 6, 16, 26])", ".kick(n => n % 4 === 0)"], [".clap(n => n === 8)\n  .snare(n => n === 8)", ".clap([])"], [".hat(n => n === 14 ? roll(6, 1) : n % 2 === 0 && 1)", ".hat([])\n  .filter(t => 0.2 + t / 2)"], ["\nbeat.stop()", ""]] },
    { bars: 1, why: "two at a time", change: [["n % 4 === 0", "n % 2 === 0"]] },
    { bars: 1, why: "do not open it", change: [["\nyell.stop()", ""], ["[[rest, 6], [1, 1, say(\"what\")], [rest, 1]]", "[[1, 1, say(\"no\")], [rest, 3]]"]], add: "beat.stop()\ncello.stop()\nbox.stop()\nhush(5/2)" },
    { bars: 4, drop: true, why: "i opened it", change: [["low.stop()\ndoor.stop()\nkitchen.stop()\nbeat.stop()\ncello.stop()\nbox.stop()\nhush(5/2)", ""], ["heat = 0.42", "heat = 1"], ["[[1, 1, say(\"no\")], [rest, 3]]", "[[rest, 6], [1, 1, say(\"what\")], [rest, 1]]"], [".kick(n => n % 2 === 0)", ".kick([0, 6, 12, 16, 22, 26])"], [".clap([])", ".clap(n => n === 8)\n  .snare(n => n === 8)"], [".hat([])\n  .filter(t => 0.2 + t / 2)", ".hat(n => n === 14 ? roll(6, 1) : n % 2 === 0 && 1)"]] },
    { bars: 4, why: "there is another door in the box", change: [["[[10, 1], [low, 1], [rest, 2]]", "[[10, 1], [low, 1], [10, 1], [low, 1]]"]] },
    { bars: 4, why: "and another one in that", change: [["[[10, 1], [low, 1], [10, 1], [low, 1]]", "[10, low, 10, low, 10, low, 10, low]\n    .map(n => [n, 1/2])"], ["n === 14 ?", "n > 12 ?"]] },
    { bars: 4, why: "return to sender", change: [["[10, low, 10, low, 10, low, 10, low]\n    .map(n => [n, 1/2])", "[[low, 1], [10, 1], [rest, 2]]"], ["leap = 7", "leap = -2"]] },
    { bars: 4, why: "tape it shut", change: [["[[low, 1], [10, 1], [rest, 2]]", "[[10, 1], [low, 1], [rest, 2]]"], ["heat = 1", "heat = 0.6"], [".kick([0, 6, 12, 16, 22, 26])", ".kick([])"]], add: "yell.stop()\ncello.stop()\nlow.stop()" },
    { bars: 4, why: "leave it at number nine", change: [["heat = 0.6", "heat = 0.42"]], add: "beat.stop()\nkitchen.stop()" },
    { bars: 2, why: "sleep", add: "door.stop()" },
    { bars: 2, why: "number nine: ding dong", change: [["kitchen.stop()", ""], ["[[rest, 4]], ring(12)", "ring(), [[rest, 4]]"]], add: "box.stop()" },
  ],
};

// Slow; and in the middle of it one breath of twenty bars.
const POOL = {
  title: "no lifeguard",
  code: `
// no lifeguard
const bpm = 112
const key = "f# phrygian"
const heat = 0.45
const tiles = room({ seconds: 5, dark: 0.35 })
const delay = echo({ beats: 1, again: 0.5 })

const stroke = (far = 3, by = 0) =>
  up([[5, 3/2], [6, 1/2], [5, 1], [far, 1]], by)
const glide = (home = 1) =>
  [[2, 3/2], [3, 1/2], [home, 2]]

const she = voice("oo", { octave: 4 })
  .play(stroke(), glide(), stroke(4, -1), glide())
  .means("sings")
`,
  commits: [
    { bars: 4, why: "the pool closes at ten. it is one" },
    { bars: 4, drop: true, why: "in at the deep end", change: [["heat = 0.45", "heat = 0.93"]], add: `
const push = (at, last = 8) =>
  [[at, 5/2, hard], [at, 1, hard], [last, 1/2]]
const low = sub808({ drive: 2, ring: 2.8 })
  .play(push(1), push(1, 5), push(2, 6), push(1))

const beat = drums("wide")
  .kick([0, 10, 16])
  .clap(n => n === 8)
  .snare(n => n === 8)
  .hat(n => n % 4 && n !== 14 ? 0 : 1)` },
    { bars: 4, why: "reach further", change: [["stroke(), glide(), stroke(4, -1), glide()", "stroke(8), glide(), stroke(9, -1), glide()"]] },
    { bars: 4, why: "somebody else is swimming", change: [["heat = 0.93", "heat = 0.6"]], add: `
const other = vibraphone({ octave: 4 })
  .play(stroke(6, 2), glide(3), stroke(6), glide(3))

she.stop()` },
    { bars: 1, why: "hold on to the edge", change: [["she.stop()", ""], ["heat = 0.6", "heat = 0.42"], ["stroke(8), glide(), stroke(9, -1), glide()", "stroke(2)"]], add: "low.stop()\nbeat.stop()\nother.stop()" },
    { bars: 1, why: "listen", add: "she.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "it is under me", change: [["low.stop()\nbeat.stop()\nother.stop()\nshe.stop()\nhush(3)", "low.stop()\nother.stop()\nshe.stop()"], ["heat = 0.42", "heat = 0.95"], ["const other =", `const it = wobble("water", { into: ["growl"] })
  .play([[1, 80]])
  .rate(t => 1/4 + 6 * t * Math.abs(Math.sin(9 * t)))
  .open(t => 1.4 * t - 0.8)
  .into(t => t * t)

const other =`]] },
    { bars: 4, why: "do not look down", change: [["n % 4 && n !== 14 ? 0 : 1", "n % 4 ? 0 : 1"]] },
    { bars: 4, why: "looked down", change: [["n => n % 4 ? 0 : 1", "n => n === 12 ? roll(3, 1) : n % 2 === 0 && 1"]] },
    { bars: 4, why: "she is still up there. she does not know", change: [["\nshe.stop()", ""], [".play(stroke(2))", ".play(stroke(), glide(), stroke(4, -1), glide())"]] },
    { bars: 4, why: "one breath, that is the rule", change: [["heat = 0.95", "heat = 1"], ["roll(3, 1)", "roll(6, 1)"], [".play(stroke(), glide(), stroke(4, -1), glide())", ".play(stroke(8), glide(5), stroke(9, -1), glide(5))"]] },
    { bars: 1, why: "up", change: [["heat = 1", "heat = 0.42"]], add: "it.stop()\nbeat.stop()" },
    { bars: 1, why: "up", change: [["stroke(8), glide(5), stroke(9, -1), glide(5)", "stroke(9)"]] },
    { bars: 2, why: "air", add: "she.stop()\nhush(7)" },
    { bars: 4, drop: true, why: "everybody who ever drowned here", change: [[`const it = wobble("water", { into: ["growl"] })
  .play([[1, 80]])
  .rate(t => 1/4 + 6 * t * Math.abs(Math.sin(9 * t)))
  .open(t => 1.4 * t - 0.8)
  .into(t => t * t)

`, ""], ["low.stop()\nother.stop()\nit.stop()\nbeat.stop()\nshe.stop()\nhush(7)", ""], ["voice(\"oo\", { octave: 4 })", "voice(\"ah\", { choir: true, octave: 4 })"], ["stroke(9))", "stroke(8), glide(), stroke(9, -1), glide())"], ["heat = 0.42", "heat = 1"], [".kick([0, 10, 16])", ".kick([0, 6, 10, 16, 26])"]] },
    { bars: 4, why: "they are very good", change: [["up([[5, 3/2], [6, 1/2], [5, 1], [far, 1]], by)", "up([[5, 1], [8, 1/2], [6, 1/2], [5, 1], [far, 1]],\n    by)"], ["push(1), push(1, 5), push(2, 6), push(1)", "push(1), push(1, 3), push(2, 9), push(1, 5)"]] },
    { bars: 4, why: "somebody turned the lights off", change: [["heat = 1", "heat = 0.42"], ["up([[5, 1], [8, 1/2], [6, 1/2], [5, 1], [far, 1]],\n    by)", "up([[5, 3/2], [6, 1/2], [5, 1], [far, 1]], by)"], ["voice(\"ah\", { choir: true, octave: 4 })", "voice(\"oo\", { octave: 4 })"], ["stroke(8), glide(), stroke(9, -1), glide()", "stroke(2), glide(), stroke(2, -1), glide()"]], add: "low.stop()\nbeat.stop()\nother.stop()" },
    { bars: 4, why: "swim towards the voice", change: [["low.stop()", ""], ["heat = 0.42", "heat = 0.55"]] },
    { bars: 4, why: "tiles. a towel. it is wet", change: [["heat = 0.55", "heat = 0.42"], ["other.stop()", ""]], add: "low.stop()\nshe.stop()" },
    { bars: 2, unfinished: true, why: "sign the book: one swim", change: [["she.stop()", "she.st"]] },
  ],
};

// A drill beat; and the first time it drops, it is the wrong stop.
const DECK = {
  title: "upper deck, front seat",
  code: `
// upper deck, front seat
const bpm = 144
const key = "e minor"
const heat = 0.45
const hall = room({ seconds: 1.9, dark: 0.6 })
const delay = echo({ beats: 3/4, again: 0.34 })

const look = (far = 5, end = 2, by = 0) =>
  up([[1, 1/2], [3, 1/2], [far, 1],
      [4, 1/2], [3, 1/2], [end, 1]], by)

const keys = piano({ level: -2, octave: 4 })
  .play(look(), look(7, 5), look(6, 4),
        [[3, 1/2], [2, 1/2], [1, 3]])
`,
  commits: [
    { bars: 4, why: "front seat, top deck, last bus" },
    { bars: 4, why: "rain", change: [["look(), look(7, 5)", "look(8), look(7, 5)"]], add: `
const rain = pluck({ octave: 5 })
  .play([1, 1, 6, 4].flatMap(at =>
    [4, 0, 2, 0].flatMap(by => [[at + by, 1]])))` },
    { bars: 1, drop: true, why: "here", change: [["heat = 0.45", "heat = 0.95"], ["look(8), look(7, 5)", "look(), look(7, 5)"]], add: `
const lean = (from, to) =>
  [[from, 7/4, hard, slide], [to, 9/4]]
const low = sub808({ level: -3.6, drive: 2.8,
  glide: 0.12 })
  .play(lean(1, 5), lean(1, 3),
        lean(6, 8), lean(4, 1))

const beat = drums("tight")
  .kick([0, 16, 22])
  .clap((n, bar) => n === (bar % 2 ? 12 : 8))
  .hat(n => n % 8 % 3 === 0)` },
    { bars: 1, why: "not here. he did not even slow down", change: [["heat = 0.95", "heat = 0.42"]], add: "\nlow.stop()\nbeat.stop()\nkeys.stop()\nrain.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "here. HERE", change: [["\nlow.stop()\nbeat.stop()\nkeys.stop()\nrain.stop()\nhush(3)", ""], ["heat = 0.42", "heat = 1"]] },
    { bars: 4, why: "kids at the back", change: [["n % 8 % 3 === 0", "n === 13 ? roll(3) : n % 8 % 3 === 0"]], add: `
const yell = shout(["bow", "ay"])
  .play([[rest, 3], [1, 1, say("bow")], [rest, 12]])` },
    { bars: 4, why: "he takes the corner wide", change: [["lean(1, 5), lean(1, 3),\n        lean(6, 8), lean(4, 1)", "lean(1, 8), lean(1, 5),\n        lean(6, 8), lean(4, 8)"]] },
    { bars: 4, why: "a woman says her stop out loud, to nobody", change: [["heat = 1", "heat = 0.6"], [".kick([0, 16, 22])", ".kick([0])"]], add: `
const slow = (line) =>
  line.map(([n, beats]) => [n, beats * 2])
const she = violin({ octave: 4 })
  .play(slow(look()), slow(look(6, 4)))
  .means("aches")

keys.stop()
yell.stop()` },
    { bars: 4, why: "she says it again, further out", change: [["slow(look()), slow(look(6, 4))", "slow(look(8)), slow(look(10, 4))"]] },
    { bars: 2, why: "red light", change: [["heat = 0.6", "heat = 0.42"]], add: "low.stop()\nbeat.stop()" },
    { bars: 1, why: "red light", add: "she.stop()" },
    { bars: 1, why: "red light", add: "rain.stop()\nhush(2)" },
    { bars: 4, drop: true, why: "green. he does not brake again until the river", change: [["keys.stop()\nyell.stop()\nlow.stop()\nbeat.stop()\nshe.stop()\nrain.stop()\nhush(2)", ""], ["heat = 0.42", "heat = 1"], [".kick([0])", ".kick([0, 6, 16, 22, 26])"], ["  .play(look(), look(7, 5), look(6, 4),", "  .play(look(8), look(10, 5), look(8, 4),"]] },
    { bars: 4, why: "somebody falls down the stairs", change: [["lean(1, 8), lean(1, 5),\n        lean(6, 8), lean(4, 8)", "lean(8, 1), lean(5, 1),\n        lean(8, 6), lean(8, 4)"], ["roll(3)", "roll(6)"]] },
    { bars: 4, why: "the bridge. you can see all of it from here", change: [["heat = 1", "heat = 0.45"]], add: "low.stop()\nbeat.stop()\nyell.stop()\nrain.stop()" },
    { bars: 4, why: "text from an unknown number: turn around", change: [["[4, 1/2], [3, 1/2], [end, 1]], by)", "[4, 1/2], [3, 1/2], [end, 1]], by).reverse()"]], add: "she.stop()" },
    { bars: 1, why: "the seat behind me", change: [["heat = 0.45", "heat = 0.42"], ["beat.stop()\n", ""], [".kick([0, 6, 16, 22, 26])", ".kick([])"], [".clap((n, bar) => n === (bar % 2 ? 12 : 8))", ".rim(n => n % 8 % 3 === 0)"], [".hat(n => n === 13 ? roll(6) : n % 8 % 3 === 0)", ".hat([])"]] },
    { bars: 1, why: "do not", change: [["n => n % 8 % 3 === 0", "n => n % 8 % 3 === 0 || n > 9"]], add: "keys.stop()" },
    { bars: 1, why: "turned around", add: "beat.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "nobody. just the whole city", change: [["low.stop()\nyell.stop()\nrain.stop()\nshe.stop()\nkeys.stop()\nbeat.stop()\nhush(3)", ""], ["by).reverse()", "by)"], ["heat = 0.42", "heat = 1"], [".kick([])", ".kick([0, 6, 16, 22, 26])"], [".rim(n => n % 8 % 3 === 0 || n > 9)", ".clap((n, bar) => n === (bar % 2 ? 12 : 8))"], [".hat([])", ".hat(n => n > 12 ? roll(3) : n % 8 % 3 === 0)"]] },
    { bars: 4, why: "both hands on the wheel, whoever has it", change: [["lean(8, 1), lean(5, 1),\n        lean(8, 6), lean(8, 4)", "lean(1, 8), lean(8, 1),\n        lean(6, 8), lean(8, 4)"]] },
    { bars: 4, why: "last passenger, please", change: [["heat = 1", "heat = 0.6"], [".kick([0, 6, 16, 22, 26])", ".kick([])"], ["look(8), look(10, 5), look(8, 4)", "look(), look(7, 5), look(6, 4)"]], add: "low.stop()\nyell.stop()" },
    { bars: 4, why: "end of the line", change: [["heat = 0.6", "heat = 0.42"]], add: "beat.stop()\nshe.stop()\nrain.stop()" },
    { bars: 2, why: "it does not stop", change: [[`look(), look(7, 5), look(6, 4),
        [[3, 1/2], [2, 1/2], [1, 3]]`, "look(), look(7, 6)"]] },
  ],
};

// A band comes in one by one, and its bass is blown.
const UNCLE = {
  title: "my uncle's trombone",
  code: `
// my uncle's trombone
const bpm = 126
const key = "bb minor"
const heat = 0.55
const cellar = room({ seconds: 1.3, dark: 0.55 })
const delay = echo({ beats: 3/4, again: 0.3 })

const march = (end = 3, by = 0) =>
  up([[5, 1], [5, 1/2], [6, 1/2], [5, 1], [end, 1]],
     by)

const uncle = trombone({ octave: 3 })
  .play(march(), march(4, -1), march(8),
        [[5, 3], [rest, 1]])
`,
  commits: [
    { bars: 4, why: "found it under his bed. it still works" },
    { bars: 4, drop: true, why: "he left a note: play it loud", change: [["heat = 0.55", "heat = 0.93"]], add: `
const walk = (at, over = 4) =>
  [[at, 3/2, hard], [at, 1/2, hard],
   [at + over, 1], [rest, 1]]
const low = sub808({ drive: 3.6, ring: 1.3 })
  .play([1, 4, 6, 5].flatMap(at => walk(at)))

const beat = drums("dusty")
  .kick([0, 6, 8, 16, 22, 26])
  .clap(n => n % 8 === 4)
  .snare(n => n % 8 === 4)
const tin = drums("tight")
  .hat(n => n % 4 !== 1 && 1)` },
    { bars: 4, why: "the neighbour brings a trumpet", add: `
const hers = trumpet({ octave: 4 })
  .play([[rest, 4]], march(4, 2),
        [[rest, 4]], march(4))` },
    { bars: 4, why: "nobody has a bass. take his tuba", change: [["heat = 0.93", "heat = 0.75"], ["sub808({ drive: 3.6, ring: 1.3 })", "tuba({ octave: 1 })"], [".kick([0, 6, 8, 16, 22, 26])", ".kick([0, 6, 8])"]] },
    { bars: 4, why: "outside. down the street like that", change: [["heat = 0.75", "heat = 0.6"], [".kick([0, 6, 8])", ".kick([0, 8])"], [".clap(n => n % 8 === 4)\n  .snare(n => n % 8 === 4)", ".snare(n => n === 14 ? roll(3) : n % 4 !== 1 && 0.4)"]], add: "\ntin.stop()" },
    { bars: 2, why: "everybody stops at his door", change: [["heat = 0.6", "heat = 0.42"]], add: "low.stop()\nbeat.stop()\nhers.stop()" },
    { bars: 1, why: "knock", change: [["\nbeat.stop()", ""], [".kick([0, 8])", ".floor([0, 3])"], [".snare(n => n === 14 ? roll(3) : n % 4 !== 1 && 0.4)", ".clap([])"]], add: "uncle.stop()" },
    { bars: 1, why: "knock", change: [[".floor([0, 3])", ".floor([0])"]], add: "hush(3)" },
    { bars: 4, drop: true, why: "he opens. he is wearing the good suit", change: [["tin.stop()\nlow.stop()\nhers.stop()\nuncle.stop()\nhush(3)", ""], ["heat = 0.42", "heat = 1"], [".floor([0])", ".kick([0, 6, 8, 16, 22, 26])"], [".clap([])", ".clap(n => n % 8 === 4)\n  .snare(n => n % 8 === 4)"], ["tuba({ octave: 1 })", "sub808({ drive: 3.6, ring: 1.3 })"]] },
    { bars: 4, why: "that, he says, is my trombone", change: [["march(), march(4, -1), march(8),\n        [[5, 3], [rest, 1]]", "march(8), march(9, -1), march(10),\n        [[9, 2], [7, 2]]"]], add: `
const yell = shout(["hey", "yo"], { octave: 2 })
  .play([[rest, 7], [1, 1, say("hey")]])` },
    { bars: 4, why: "the 808 walks beside the hearse", change: [["over = 4", "over = 7"], ["n % 4 !== 1", "n === 15 ? roll(3, 1) : n % 4 !== 1"]] },
    { bars: 4, why: "one for grandma. slow", change: [["heat = 1", "heat = 0.42"], ["bpm = 126", "bpm = 84"], ["up([[5, 1], [5, 1/2], [6, 1/2], [5, 1], [end, 1]],\n     by)", "up([[5, 2], [end, 2]], by)"], ["march(8), march(9, -1), march(10),\n        [[9, 2], [7, 2]]", "march(), march(4, -1), march(8),\n        [[5, 3], [rest, 1]]"]], add: "\nlow.stop()\nbeat.stop()\ntin.stop()\nhers.stop()\nyell.stop()" },
    { bars: 4, why: "she sings it. she always did", change: [["\nlow.stop()", `
const nan = voice("ah", { octave: 4 })
  .play(march(), march(4, -1), march(8), march(2))
  .means("aches")

low.stop()`]], add: "uncle.stop()" },
    { bars: 2, why: "somebody finds the sticks", change: [["bpm = 84", "bpm = 105"], ["beat.stop()", "nan.stop()"], [".kick([0, 6, 8, 16, 22, 26])", ".kick([])"], [".clap(n => n % 8 === 4)\n  .snare(n => n % 8 === 4)", ".snare(n => n % 2 === 0 && 0.4)"]] },
    { bars: 1, why: "faster. he hated slow ones", change: [["bpm = 105", "bpm = 126"], ["n % 2 === 0 && 0.4", "n > 11 ? roll(3) : 0.5"]] },
    { bars: 1, why: "ready", change: [["yell.stop()", ""], ["[[rest, 7], [1, 1, say(\"hey\")]]", "[[1, 1, say(\"yo\")], [rest, 3]]"]], add: "beat.stop()\nhush(5/2)" },
    { bars: 4, drop: true, why: "all of them, in the cellar", change: [["low.stop()\nnan.stop()\ntin.stop()\nhers.stop()\nuncle.stop()\nbeat.stop()\nhush(5/2)", ""], ["heat = 0.42", "heat = 1"], ["up([[5, 2], [end, 2]], by)", "up([[5, 1], [5, 1/2], [6, 1/2], [5, 1], [end, 1]],\n     by)"], ["[[1, 1, say(\"yo\")], [rest, 3]]", "[[rest, 7], [1, 1, say(\"hey\")]]"], [".kick([])", ".kick([0, 6, 8, 16, 22, 26])"], [".snare(n => n > 11 ? roll(3) : 0.5)", ".clap(n => n % 8 === 4)\n  .snare(n => n % 8 === 4)"]] },
    { bars: 4, why: "the trumpet goes for the top one", change: [["[[rest, 4]], march(4, 2),\n        [[rest, 4]], march(4)", "march(3, 3), march(8),\n        march(5, 3), march(4, 2)"]] },
    { bars: 4, why: "she missed. go again", change: [["march(5, 3), march(4, 2)", "march(7, 3), march(8)"]] },
    { bars: 4, why: "she got it. wake the street", change: [["[[5, 1], [5, 1/2], [6, 1/2], [5, 1], [end, 1]]", "[[5, 1/2], [5, 1/2], [5, 1/2], [6, 1/2], [5, 1],\n      [end, 1]]"], ["n === 15 ? roll(3, 1)", "n > 13 ? roll(6, 1)"]] },
    { bars: 4, why: "home, one by one", change: [["heat = 1", "heat = 0.6"], ["[[5, 1/2], [5, 1/2], [5, 1/2], [6, 1/2], [5, 1],\n      [end, 1]]", "[[5, 1], [5, 1/2], [6, 1/2], [5, 1], [end, 1]]"]], add: "\nlow.stop()\nhers.stop()\nyell.stop()" },
    { bars: 4, why: "him last", change: [["heat = 0.6", "heat = 0.42"]], add: "beat.stop()\ntin.stop()\nnan.stop()" },
    { bars: 2, why: "back under the bed", change: [["march(), march(4, -1), march(8),\n        [[5, 3], [rest, 1]]", "march(1), [[rest, 4]]"]] },
    { bars: 2, unfinished: true, why: "he will want it tomorrow", change: [["march(1), [[rest, 4]]", "march(8)"]] },
  ],
};

// One number: how many strokes are spread over a bar, how fast it goes; and what one shoots is the same shot from other heights.
const COIN = {
  title: "insert coin",
  code: `
// insert coin
const level = 3
const bpm = 120 + 6 * level
const key = "f# minor"
const heat = 0.45
const booth = room({ seconds: 0.7, dark: 0.15 })
const delay = echo({ beats: 1/2, again: 0.35 })

const shoot = (at = 8, hit = -3) =>
  up([[0, 1/2], [0, 1/2], [rest, 1/2], [2, 1/2],
      [0, 1/2], [-1, 1/2], [hit, 1]], at)

const chip = lead({ shape: "square", voices: 1 })
  .play(shoot(8), shoot(6), shoot(4, 5),
        [[7, 1/2], [8, 1/2], [7, 1/2], [5, 5/2]])
`,
  commits: [
    { bars: 4, why: "one player" },
    { bars: 4, drop: true, why: "level one", change: [["heat = 0.45", "heat = 0.92"]], add: `
const spread = (many) => n => n * many % 16 < many
const beat = drums("machine")
  .kick(spread(level))
  .snare(n => n === 8)
  .hat(spread(level + 5))

const jump = (at, over = 4) =>
  [[at, 3/2, hard], [at, 1/2, hard],
   [at, 1, hard], [at + over, 1]]
const low = sub808({ drive: 4, ring: 0.9 })
  .play([1, 6, 4, 5].flatMap(at => jump(at)))` },
    { bars: 4, why: "coins", add: `
const coin = bell("glass", { octave: 5 })
  .play([[rest, 7/2], [5, 1/4], [8, 1/4], [rest, 4]])` },
    { bars: 1, why: "a door", change: [["heat = 0.92", "heat = 0.42"], ["shoot(8), shoot(6), shoot(4, 5),\n        [[7, 1/2], [8, 1/2], [7, 1/2], [5, 5/2]]", "shoot(8, -4)"]], add: "\nbeat.stop()\nlow.stop()\ncoin.stop()\nhush(3/2)" },
    { bars: 4, drop: true, why: "level two. they shoot back", change: [["\nbeat.stop()\nlow.stop()\ncoin.stop()\nhush(3/2)", `
const foe = lead({ shape: "saw", octave: 3 })
  .play([[rest, 2]], shoot(8).slice(0, 4),
        [[rest, 2]], shoot(6).slice(0, 4))`], ["level = 3", "level = 4"], ["heat = 0.42", "heat = 0.97"], ["shoot(8, -4)", "shoot(8), shoot(10), shoot(6, 5),\n        [[7, 1/2], [8, 1/2], [7, 1/2], [5, 5/2]]"]] },
    { bars: 4, why: "lost one", change: [["over = 4", "over = 7"]], add: `
const yell = shout(["no", "go"])
  .play([[rest, 3], [1, 1, say("no")], [rest, 4]])` },
    { bars: 4, why: "a secret room. save here", change: [["heat = 0.97", "heat = 0.42"]], add: `
const warm = tonewheels({ octave: 3 })
  .play([1, 6, 4, 5].map(at => chord(at)))

beat.stop()
low.stop()
foe.stop()
coin.stop()
yell.stop()` },
    { bars: 4, why: "the princess is a recording", change: [["\nbeat.stop()", `
const slow = (line) =>
  line.map(([n, beats]) => [n, beats * 2])
const her = voice("eh", { octave: 4 })
  .play(slow(shoot(8)), slow(shoot(6, 2)))

beat.stop()`]], add: "chip.stop()" },
    { bars: 2, why: "stairs", change: [["level = 4", "level = 8"], ["bpm = 120 + 6 * level", "bpm = 150"], ["beat.stop()\n", ""], [".snare(n => n === 8)\n  .hat(spread(level + 5))", ".filter(t => 0.2 + t / 2)"]] },
    { bars: 1, why: "more stairs", change: [["level = 8", "level = 16"]], add: "her.stop()" },
    { bars: 1, why: "a very large door", add: "beat.stop()\nwarm.stop()\nhush(3)" },
    { bars: 4, drop: true, why: "level three", change: [["level = 16", "level = 5"], ["bpm = 150", "bpm = 120 + 6 * level"], ["low.stop()\nfoe.stop()\ncoin.stop()\nyell.stop()\nchip.stop()\nher.stop()\nbeat.stop()\nwarm.stop()\nhush(3)", "her.stop()"], ["heat = 0.42", "heat = 1"], [".filter(t => 0.2 + t / 2)", ".snare(n => n === 8)\n  .hat(spread(level + 5))"]] },
    { bars: 4, why: "those are only his hands", change: [[`const foe = lead({ shape: "saw", octave: 3 })
  .play([[rest, 2]], shoot(8).slice(0, 4),
        [[rest, 2]], shoot(6).slice(0, 4))`, `const boss = wobble("grind", { octave: 2, sub: 0 })
  .play([[rest, 5/2],
         [1, 1/2, shake(4)], [1, 1, shake(6)],
         [rest, 5/2], [1, 3/2, shake(3)]])`]] },
    { bars: 4, why: "here comes the rest of him", change: [["[1, 1/2, shake(4)], [1, 1, shake(6)]", "[8, 1/2, shake(6)], [8, 1, shake(8)]"], ["[1, 3/2, shake(3)]", "[8, 3/2, shake(9)]"], ["ring: 0.9 })", "ring: 0.9, grit: 1.6 })"]] },
    { bars: 2, why: "half a heart", change: [["heat = 1", "heat = 0.45"], ["shoot(8), shoot(10), shoot(6, 5),\n        [[7, 1/2], [8, 1/2], [7, 1/2], [5, 5/2]]", "shoot(4), shoot(3)"]], add: "beat.stop()\nlow.stop()\nboss.stop()\ncoin.stop()\nyell.stop()\nwarm.stop()" },
    { bars: 2, why: "beep", change: [["coin.stop()", ""], ["[[rest, 7/2], [5, 1/4], [8, 1/4], [rest, 4]]", "[[5, 1/4], [rest, 7/4]]"], ["shoot(4), shoot(3)", "[[rest, 4]]"]], add: "hush(4)" },
    { bars: 4, drop: true, why: "last level. there is no page for this", change: [["level = 5", "level = 7"], ["her.stop()\nbeat.stop()\nlow.stop()\nboss.stop()\nyell.stop()\nwarm.stop()\nhush(4)", "her.stop()"], ["heat = 0.45", "heat = 1"], ["[[5, 1/4], [rest, 7/4]]", "[[rest, 7/2], [5, 1/4], [8, 1/4], [rest, 4]]"], [".play([[rest, 4]])", ".play(shoot(8), shoot(6), shoot(4, 5),\n        [[7, 1/2], [8, 1/2], [7, 1/2], [5, 5/2]])"], ["[rest, 1/2], [2, 1/2]", "[4, 1/2], [2, 1/2]"]] },
    { bars: 4, why: "he has a second face", change: [["shoot(8), shoot(6), shoot(4, 5)", "shoot(10), shoot(8), shoot(6, 5)"], ["[8, 3/2, shake(9)]", "[8, 3/2, shake(12), bend(-12)]"]] },
    { bars: 4, why: "she is singing. the recording is singing", change: [["her.stop()", ""]] },
    { bars: 4, why: "one hit left. his or mine", change: [["level = 7", "level = 9"], ["bpm = 120 + 6 * level", "bpm = 162"]] },
    { bars: 2, why: "mine", change: [["level = 9", "level = 0"], ["bpm = 162", "bpm = 120"], ["heat = 1", "heat = 0.5"], ["shoot(10), shoot(8), shoot(6, 5),\n        [[7, 1/2], [8, 1/2], [7, 1/2], [5, 5/2]]", "shoot(4), shoot(1)"]], add: "low.stop()\nboss.stop()\ncoin.stop()\nyell.stop()\nher.stop()" },
    { bars: 1, why: "continue? ten. nine.", change: [["heat = 0.5", "heat = 0.42"], ["shoot(4), shoot(1)", "shoot(8)"]], add: "beat.stop()\nwarm.stop()" },
    { bars: 1, why: "eight. sev", change: [["play(shoot(8))", "play(shoot(8).slice(0, 4), [[rest, 2]])"]] },
    { bars: 2, unfinished: true, why: "one more coin", change: [["level = 0", "level = 3"]] },
  ],
};

// A tune of five bars over a beat of two, and a small drum that counts in fives whatever the bar says.
const BORDER = {
  title: "anything to declare",
  code: `
// anything to declare
const bpm = 146
const key = "e hijaz"
const heat = 0.5
const hall = room({ seconds: 2.4, dark: 0.45 })
const delay = echo({ beats: 2/3, again: 0.38 })

const ask = (by = 0, end = 3) =>
  up([[1, 1], [2, 1/2], [3, 1/2], [4, 1], [end, 1]],
     by)
const wait = (by = 0) =>
  up([[2, 1/2], [3, 1/2], [2, 1/2], [1, 1/2], [1, 2]],
     by)

const ud = oud({ octave: 3 })
  .play(ask(), wait(), ask(4, -1), wait(2),
        [[2, 1/2], [1, 7/2]])
  .bright(0.5)
`,
  commits: [
    { bars: 5, why: "four in the morning. one lamp, one man, one stamp" },
    { bars: 5, why: "purpose of visit", add: `
const stamp = drums("hand")
  .davul(n => n === 0)
  .darbuka((n, bar) => (16 * bar + n) % 5 === 0)` },
    { bars: 1, why: "he looks at the case", change: [["heat = 0.5", "heat = 0.42"]], add: "\nstamp.stop()\nud.stop()\nhush(3)" },
    { bars: 5, drop: true, why: "the case looks back", change: [["\nstamp.stop()\nud.stop()\nhush(3)", `
const low = sub808({ drive: 3, ring: 1.8 })
  .play([[1, 3/2, hard], [1, 3/2, hard],
         [2, 1/2, slide], [1, 1/2]],
        [[1, 5/2, hard], [8, 1/2, slide], [5, 1]])

const beat = drums("tight")
  .kick([0, 6, 16, 26])
  .clap(n => n === 8)
  .snare(n => n === 8)
  .hat(n => n % 8 % 3 === 0 && 1)`], ["heat = 0.42", "heat = 0.95"]] },
    { bars: 5, why: "his wife used to sing that", add: `
const reed = ney({ octave: 4 })
  .play(ask(4, 4), [[5, 4]], ask(4, 1), [[5, 4]],
        [[rest, 4]])
  .means("sings")` },
    { bars: 5, why: "he opens it. there is a smaller desk in it", change: [["up([[1, 1], [2, 1/2], [3, 1/2], [4, 1], [end, 1]],\n     by)", "up([[1, 1/2], [2, 1/4], [3, 1/4], [1, 1/2],\n      [2, 1/4], [3, 1/4], [4, 1], [end, 1]], by)"], ["heat = 0.95", "heat = 1"]] },
    { bars: 4, why: "wait in this room please", change: [["heat = 1", "heat = 0.42"], ["up([[1, 1/2], [2, 1/4], [3, 1/4], [1, 1/2],\n      [2, 1/4], [3, 1/4], [4, 1], [end, 1]], by)", "up([[1, 1], [2, 1/2], [3, 1/2], [4, 1], [end, 1]],\n     by)"]], add: `
const others = voice("oh", { choir: true, octave: 3 })
  .play([[[1, 5], 4], [[2, 6], 4],
         [[1, 5], 4], [[1, 4], 4]])

ud.stop()
low.stop()
beat.stop()
stamp.stop()
reed.stop()` },
    { bars: 4, why: "there are others. one of them knows my tune", change: [["\nud.stop()", `
const hum = voice("oo", { octave: 4 })
  .play(ask(), wait(), ask(0, 5), wait())
  .means("aches")

ud.stop()`]] },
    { bars: 2, why: "a stamp, down the corridor", change: [["stamp.stop()\n", ""], ["\n  .darbuka((n, bar) => (16 * bar + n) % 5 === 0)", ""]], add: "others.stop()" },
    { bars: 1, why: "closer", change: [["davul(n => n === 0)", "davul(n => n % 4 === 0)"]], add: "hum.stop()" },
    { bars: 1, why: "mister", add: "stamp.stop()\nhush(4)" },
    { bars: 5, drop: true, why: "run", change: [["ud.stop()\nlow.stop()\nbeat.stop()\nreed.stop()\nothers.stop()\nhum.stop()\nstamp.stop()\nhush(4)", "hum.stop()"], ["heat = 0.42", "heat = 1"], ["davul(n => n % 4 === 0)", "davul(n => n === 0)\n  .darbuka((n, bar) => (16 * bar + n) % 5 < 2)"], [`const others = voice("oh", { choir: true, octave: 3 })
  .play([[[1, 5], 4], [[2, 6], 4],
         [[1, 5], 4], [[1, 4], 4]])

`, ""]] },
    { bars: 5, why: "goods. animals. declarations", change: [["hum.stop()", `const wires = kanun({ octave: 5, level: 0 })
  .play([4, 5, 7, 5, 4].flatMap(by => ask(by)))
  .bright(0.8)

hum.stop()`]] },
    { bars: 5, why: "a door that says STAFF", change: [["ask(), wait(), ask(4, -1), wait(2),", "ask(7), wait(7), ask(4, -1), wait(2),"], ["n => n % 8 % 3 === 0", "n => n > 12 ? roll(3) : n % 8 % 3 === 0"]] },
    { bars: 5, why: "take the wall with it", change: [[".kick([0, 6, 16, 26])", ".kick([0, 6, 10, 16, 19, 26])"], ["[[1, 5/2, hard], [8, 1/2, slide], [5, 1]]", "[[1, 3/2, hard], [8, 5/2, hard, bend(-12)]]"]] },
    { bars: 4, why: "outside. it is the same room, only larger", change: [["heat = 1", "heat = 0.42"], ["ask(7), wait(7), ask(4, -1), wait(2),", "ask(), wait(), ask(4, -1), wait(2),"]], add: "low.stop()\nbeat.stop()\nstamp.stop()\nwires.stop()\nreed.stop()" },
    { bars: 1, why: "next", change: [["\nstamp.stop()", ""], ["(16 * bar + n) % 5 < 2", "false"]], add: "ud.stop()" },
    { bars: 1, why: "next", change: [["davul(n => n === 0)", "davul(n => n % 8 === 0)"]] },
    { bars: 1, why: "you again", add: "stamp.stop()\nhush(3)" },
    { bars: 5, drop: true, why: "yes. me again. all of it to declare", change: [["hum.stop()\nlow.stop()\nbeat.stop()\nwires.stop()\nreed.stop()\nud.stop()\nstamp.stop()\nhush(3)", ""], ["heat = 0.42", "heat = 1"], ["davul(n => n % 8 === 0)", "davul(n => n === 0)"], ["(n, bar) => false", "(n, bar) => (16 * bar + n) % 5 === 0"]] },
    { bars: 5, why: "he stamps it. he stamps everything", change: [["davul(n => n === 0)", "davul(n => n % 4 === 0)"], ["roll(3)", "roll(6)"]] },
    { bars: 5, why: "it opens by itself", change: [["heat = 1", "heat = 0.42"]], add: "\nlow.stop()\nbeat.stop()\nwires.stop()\nstamp.stop()\nhum.stop()" },
    { bars: 5, why: "and on the other side somebody is playing", change: [["ask(), wait(), ask(4, -1), wait(2),", "ask(0, 1), wait(), ask(4, -3), wait(),"]], add: "reed.stop()" },
  ],
};

export default genre("trap", [VOICEMAIL, HOLD, HARP, DOOR, POOL, DECK, UNCLE, COIN, BORDER], {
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
