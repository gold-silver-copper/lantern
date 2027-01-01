// One song in which everything is one function. A bar plan of three rooms, long, long, short, each a whole house again: at depth one it is the roots, at two the tune, the bass and
// the kick, at four the hats, at six a roll so quick that it is a tone; and over 128 bars it is the song, its parts and where each of them stands.
import { genre } from "../ghost/song.js";

const HOUSE = {
  title: "a house in the house",
  code: `
// a house in the house
const bpm = 172
const key = "e minor"
const heat = 0.4
const hall = room({ seconds: 2.8, dark: 0.4 })
const delay = echo({ beats: 3/4, again: 0.35 })

// a long room, a long room, a short one
const plan = [[0, 3/8], [4, 3/8], [2, 1/4]]
const house = (n, d = here, b = 16) =>
  n === 0 ? [[d, b]] :
    plan.flatMap(([up, part]) =>
      house(n - 1, d + up, b * part))

// 128 bars are a house too. we are in room 0
const [here, bars] = house(2, 1, 128)[0]

const sky = haze("dark")
  .play(house(0))

const lamp = bell("glass", { octave: 4 })
  .play(house(0))
`,
  commits: [
    { bars: 4, why: "a house" },
    { bars: 4, why: "it has three rooms. long, long, short", change: [["4 })\n  .play(house(0))", "4 })\n  .play(house(1))"]] },
    { bars: 4, why: "in each of them stands the house, small", change: [["4 })\n  .play(house(1))", "4 })\n  .play(house(2))"], [`haze("dark")\n  .play(house(0))`, `haze("dark")\n  .play(house(1).map(([d, b]) => chord(d, b)))`]] },
    { bars: 4, why: "and in that one's rooms, the house", change: [["heat = 0.4", "heat = 0.5"]], add: `
const attic = pluck({ octave: 5, level: -7 })
  .play(house(3))

const beat = drums("tight")
  .kick(house(1))` },
    { bars: 1, why: "you need good eyes for the next", change: [["-7 })\n  .play(house(3))", "-7 })\n  .play(house(4))"], [".kick(house(1))", ".hat(house(4))"]] },
    { bars: 1, why: "and a needle to open the door", change: [["-7 })\n  .play(house(4))", "-7 })\n  .play(house(5))"], [".hat(house(4))", ".hat(house(5))"]], add: "lamp.stop()\nsky.stop()\nhush(5/2)" },

    { bars: 4, drop: true, why: "the second room. somebody is home", change: [["room 0", "room 1"], ["128)[0]", "128)[1]"], ["heat = 0.5", "heat = 0.95"], [`const sky = haze("dark")
  .play(house(1).map(([d, b]) => chord(d, b)))

`, `const low = (how) => ([d, b]) =>
  [(d - 1) % 7 + 1, b, how]
const tick = ([d, b]) => [d, b, soft(0.35 + b)]

`], [`octave: 5, level: -7 })
  .play(house(5))`, `octave: 4, level: -7 })
  .play(house(3))`], [`  .hat(house(5))

lamp.stop()
sky.stop()
hush(5/2)`, `  .kick(house(2))
  .clap([8])
  .snare([8])
  .hat(house(4).map(tick))

const cellar = sub808({ drive: 2.6, ring: 1.3 })
  .play(house(2).map(low(hard)))

attic.stop()`]] },
    { bars: 4, why: "upstairs they do the same, only smaller", change: [["heat = 0.95", "heat = 0.75"], ["attic.stop()", "cellar.stop()"]] },
    { bars: 4, why: "the boiler comes on. in all the houses", change: [["heat = 0.75", "heat = 0.95"], ["\n\ncellar.stop()", ""]], add: `
const boiler = guitar("thall", { level: -10 })
  .play(house(3).map(low(mute)))` },
    { bars: 4, why: "feet on the stairs, and smaller feet on theirs", change: [[".kick(house(2))", ".kick(house(3))"]] },
    { bars: 2, why: "a very large eye looks in at the window", change: [["heat = 0.95", "heat = 0.5"]], add: "lamp.stop()\nbeat.stop()\ncellar.stop()\nboiler.stop()\nhush(4)" },

    { bars: 4, anew: true, why: "the third room is short. a child sings in it", change: [["room 1", "room 2"], ["128)[1]", "128)[2]"], ["heat = 0.5", "heat = 0.42"], [`const low = (how) => ([d, b]) =>
  [(d - 1) % 7 + 1, b, how]
`, ""], [`const lamp =`, `const sky = haze("dark")
  .play(house(1).map(([d, b]) => chord(d, b)))

const lamp =`], [`const cellar = sub808({ drive: 2.6, ring: 1.3 })
  .play(house(2).map(low(hard)))

const boiler = guitar("thall", { level: -10 })
  .play(house(3).map(low(mute)))

lamp.stop()
beat.stop()
cellar.stop()
boiler.stop()
hush(4)`, `const child = voice("oo", { octave: 4 })
  .play(house(1))
  .means("sings")

lamp.stop()
attic.stop()
beat.stop()`]] },
    { bars: 4, why: "she has a house there. it hums along", change: [["\nattic.stop()", ""], ["-7 })\n  .play(house(3))", "-7 })\n  .play(house(3))\n  .filter(t => 0.4 + 0.4 * t)"]] },
    { bars: 2, why: "she holds her ear to it", change: [[".play(house(3))\n  .filter(t => 0.4 + 0.4 * t)", ".play(house(4))"]], add: "child.stop()" },
    { bars: 1, why: "closer", change: [["\nbeat.stop()", ""], ["-7 })\n  .play(house(4))", "-7 })\n  .play(house(5))"], ["  .kick(house(3))\n  .clap([8])\n  .snare([8])\n  .hat(house(4).map(tick))", "  .hat(house(5).map(tick))"]] },
    { bars: 1, why: "in there somebody holds an ear to hers", change: [[".hat(house(5)", ".hat(house(6)"]], add: "attic.stop()\nsky.stop()\nhush(5/2)" },

    { bars: 4, drop: true, why: "a long room again. the house is full", change: [["room 2", "room 3"], ["128)[2]", "128)[3]"], ["heat = 0.42", "heat = 1"], [`const tick =`, `const low = (how) => ([d, b]) =>
  [(d - 1) % 7 + 1, b, how]
const tick =`], [`const sky = haze("dark")
  .play(house(1).map(([d, b]) => chord(d, b)))

`, ""], ["-7 })\n  .play(house(5))", "-7 })\n  .play(house(3))"], [`  .hat(house(6).map(tick))

const child = voice("oo", { octave: 4 })
  .play(house(1))
  .means("sings")

lamp.stop()
child.stop()
attic.stop()
sky.stop()
hush(5/2)`, `  .kick(house(2))
  .clap([8])
  .snare([8])
  .hat(house(4).map(tick))

const cellar = sub808({ drive: 2.6, ring: 1.3 })
  .play(house(2).map(low(hard)))

const boiler = guitar("thall", { level: -10 })
  .play(house(3).map(low(mute)))`]] },
    { bars: 4, why: "one wall is moved. in all of them at once", change: [["[4, 3/8]", "[5, 3/8]"]] },
    { bars: 4, why: "everybody is up, down to the smallest", change: [[".kick(house(2))\n  .clap([8])\n  .snare([8])", ".kick(house(2))\n  .clap([4, 12])\n  .snare([4, 12])"]], add: `
const child = voice("oo", { octave: 4 })
  .play(house(1))
  .means("sings")` },
    { bars: 4, why: "the cellar finds that it has a cellar", change: [["heat = 1", "heat = 0.8"], ["house(2).map(low(hard))", "house(3).map(low(hard))"]], add: "attic.stop()\nboiler.stop()" },
    { bars: 2, why: "ssh. one goes from house to house and listens", change: [["heat = 0.8", "heat = 0.5"], [`"glass", { octave: 4 })\n  .play(house(2))`, `"glass", { octave: 4 })\n  .play(house(1))`], [`

const child = voice("oo", { octave: 4 })
  .play(house(1))
  .means("sings")

attic.stop()
boiler.stop()`, ""]], add: "attic.stop()\nbeat.stop()\ncellar.stop()\nboiler.stop()\nhush(4)" },

    { bars: 4, drop: true, why: "the middle room. read the plan from behind", change: [["room 3", "room 4"], ["128)[3]", "128)[4]"], ["[2, 1/4]]", "[2, 1/4]].reverse()"], ["heat = 0.5", "heat = 1"], [`"glass", { octave: 4 })\n  .play(house(1))`, `"glass", { octave: 3 })\n  .play(house(2))`], ["house(3).map(low(hard))", "house(2).map(low(hard))"], [".clap([4, 12])\n  .snare([4, 12])\n  .hat(house(4).map(tick))", ".clap([8])\n  .snare([8])\n  .hat(house(4).map(tick))"], ["level: -10", "level: -8"], ["attic.stop()\nbeat.stop()\ncellar.stop()\nboiler.stop()\nhush(4)", "lamp.stop()\nattic.stop()"]] },
    { bars: 4, why: "front is back and back is front. this room has not moved", change: [["lamp.stop()\nattic.stop()", "attic.stop()"]] },
    { bars: 4, why: "the walls are thin, and behind them are walls", change: [["heat = 1", "heat = 0.75"], ["attic.stop()", "cellar.stop()\nboiler.stop()"], ["octave: 4, level: -7 })\n  .play(house(3))", "octave: 3, level: -7 })\n  .play(house(4))"]] },
    { bars: 4, why: "who is knocking", change: [["heat = 0.75", "heat = 1"], ["\n\ncellar.stop()\nboiler.stop()", ""], [".clap([8])\n  .snare([8])", ".clap([4, 12])\n  .snare(house(2))"]] },
    { bars: 2, why: "it was us", change: [["heat = 1", "heat = 0.5"]], add: "lamp.stop()\nattic.stop()\ncellar.stop()\nboiler.stop()\nhush(4)" },

    { bars: 4, anew: true, why: "out again. a short room with one lamp", change: [["room 4", "room 5"], ["128)[4]", "128)[5]"], ["].reverse()", "]"], ["heat = 0.5", "heat = 0.42"], [`const low = (how) => ([d, b]) =>
  [(d - 1) % 7 + 1, b, how]
`, ""], ["const lamp =", `const sky = haze("dark")
  .play(house(1).map(([d, b]) => chord(d, b)))

const lamp =`], [`const cellar = sub808({ drive: 2.6, ring: 1.3 })
  .play(house(2).map(low(hard)))

const boiler = guitar("thall", { level: -8 })
  .play(house(3).map(low(mute)))

lamp.stop()
attic.stop()
cellar.stop()
boiler.stop()
hush(4)`, "attic.stop()\nbeat.stop()"]] },
    { bars: 4, why: "put the small ones away, one in the other", change: [["3 })\n  .play(house(2))", "3 })\n  .play(house(1))"]] },
    { bars: 2, why: "one house", change: [["3 })\n  .play(house(1))", "3 })\n  .play(house(0))"], [".play(house(1).map(([d, b]) => chord(d, b)))", ".play(house(0))"]] },
    { bars: 1, why: "no. listen", change: [["\nbeat.stop()", ""], ["  .kick(house(2))\n  .clap([4, 12])\n  .snare(house(2))\n  .hat(house(4).map(tick))", "  .hat(house(5).map(tick))"]] },
    { bars: 1, why: "it is full", change: [[".hat(house(5)", ".hat(house(6)"]], add: "lamp.stop()\nsky.stop()\nhush(5/2)" },

    { bars: 4, drop: true, why: "every door, in every size", change: [["room 5", "room 6"], ["128)[5]", "128)[6]"], ["heat = 0.42", "heat = 1"], [`const tick =`, `const low = (how) => ([d, b]) =>
  [(d - 1) % 7 + 1, b, how]
const tick =`], [`const sky = haze("dark")
  .play(house(0))

`, ""], ["3 })\n  .play(house(0))", "4 })\n  .play(house(2))"], ["octave: 3, level: -7 })\n  .play(house(4))", "octave: 4, level: -7 })\n  .play(house(3))"], [`  .hat(house(6).map(tick))

attic.stop()
lamp.stop()
sky.stop()
hush(5/2)`, `  .kick(house(2))
  .clap([8])
  .snare([8])
  .hat(house(4).map(tick))

const cellar = sub808({ drive: 2.6, ring: 1.3 })
  .play(house(2).map(low(hard)))

const boiler = guitar("thall", { level: -10 })
  .play(house(3).map(low(mute)))

const child = voice("oo", { octave: 4 })
  .play(house(1))
  .means("sings")`]] },
    { bars: 4, why: "she is as tall as the stairs now", change: [["heat = 1", "heat = 0.8"], [".clap([8])\n  .snare([8])", ".clap([4, 12])\n  .snare([4, 12])"]], add: "cellar.stop()\nboiler.stop()" },
    { bars: 3, why: "or the stairs are small", change: [["heat = 0.8", "heat = 1"], ["\n\ncellar.stop()\nboiler.stop()", ""], ["house(2).map(low(hard))", "house(3).map(low(hard))"]] },
    { bars: 1, why: "the eye again", add: "hush(3)" },
    { bars: 4, drop: true, why: "she looks up. she waves", change: [["room 6", "room 7"], ["128)[6]", "128)[7]"], [`"glass", { octave: 4 })`, `"glass", { octave: 3 })`], ["house(3).map(low(hard))", "house(2).map(low(hard))"], [`"oo", { octave: 4 })`, `"oo", { octave: 3 })`], [".clap([4, 12])\n  .snare([4, 12])", ".clap([8])\n  .snare([8])"], ["\n\nhush(3)", ""]] },
    { bars: 4, why: "somebody waves, over the roofs", change: [["heat = 1", "heat = 0.75"], ["octave: 4, level: -7 })\n  .play(house(3))", "octave: 3, level: -7 })\n  .play(house(4))"]], add: "beat.stop()\nboiler.stop()" },
    { bars: 3, why: "and somebody over theirs", change: [["heat = 0.75", "heat = 1"], ["\n\nbeat.stop()\nboiler.stop()", ""], [".clap([8])\n  .snare([8])", ".clap([4, 12])\n  .snare([4, 12])"]] },
    { bars: 1, why: "then bed", add: "hush(3)" },

    { bars: 4, why: "the last room is short", change: [["room 7", "room 8"], ["128)[7]", "128)[8]"], ["heat = 1", "heat = 0.42"], [`const low = (how) => ([d, b]) =>
  [(d - 1) % 7 + 1, b, how]
`, ""], ["const lamp =", `const sky = haze("dark")
  .play(house(1).map(([d, b]) => chord(d, b)))

const lamp =`], [`"glass", { octave: 3 })`, `"glass", { octave: 4 })`], [`const cellar = sub808({ drive: 2.6, ring: 1.3 })
  .play(house(2).map(low(hard)))

const boiler = guitar("thall", { level: -10 })
  .play(house(3).map(low(mute)))

const child = voice("oo", { octave: 3 })
  .play(house(1))
  .means("sings")

hush(3)`, "attic.stop()\nbeat.stop()"]] },
    { bars: 2, why: "lights out, the small ones first", change: [[`"glass", { octave: 4 })\n  .play(house(2))`, `"glass", { octave: 4 })\n  .play(house(1))`]] },
    { bars: 2, why: "a house", change: [[`"glass", { octave: 4 })\n  .play(house(1))`, `"glass", { octave: 4 })\n  .play(house(0))`], [".play(house(1).map(([d, b]) => chord(d, b)))", ".play(house(0))"]] },
  ],
};

export default genre("fractal", [HOUSE], {
  master: { loud: 1.1, top: 1 },
  house: {
    drums: { level: -3.5, press: 0.45, room: -60 }, sub808: { level: -5, grit: 1.15, duck: { by: "kick", under: 120, much: 0.45 } },
    "bell glass": { level: -3, echo: -14, room: -12 }, haze: { level: -12, octave: 3, room: -10, cut: 200 }, pluck: { level: -9, room: -14, echo: -16 },
    guitar: { octave: 1, room: -30 }, voice: { level: -5, room: -10, echo: -14 },
  },
});
