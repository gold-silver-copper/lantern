// Dubstep: eight programs. One floor, one snare on the three, and mouths that take turns.
import { file, genre } from "../program.js";

const JAW = {
  title: "jaw practice",
  code: file("jaw practice", [140, "f minor", 0.5, "i | i | VI | v"], [2.4, 0.5], ["3/4", 0.4], `
const tune = pluck({ octave: 4 })
  .plays\`5:3/2 6:1/2 5:1 1:1 | 3:3/2 4:1/2 3:2\`
  .then\`1:3/2 3:1/2 6:1 5:1 | 2:3 3:1\`

const bed = haze("dark")
  .chords\`i | i | VI | v\`

const beat = drums("tight-heavy")
//.kick\`X-------------x- X-----x---------\`
//.snare\`--------X-------\`

const tops = drums("tight")
//.hat\`x-x-x-x-x-x-x-x- x-x-x-x-x-x-3-x-\`

const low = sub808({ ring: 8 })
//.plays\`1:2 1:2~ | 1:3 1:1\``),
  edits: [
    [4, "say it once with the mouth closed"],
    [4, "hats walk in", "+tops", "heat = 0.6"],
    [4, "half the drums, so you know where the three is", "+beat.snare", "bed.filter: ([0.4, 0.8], 4)"],
    [2, "snare climbs", "beat.snare: x---x---x---x--- x-x-x-x-x-x-x-x-", "tune.filter: ([1, 0.5], 2)", "bed.filter: ([0.8, 0.4], 2)", "heat = 0.45", "beat.level: (-7)"],
    [1, "runs", "beat.snare: xxxxxxxx33334444", "-tune"],
    [1, "say ah", "-beat tops bed", "const mouth = shout([\"drop\"])\n  .plays`-:2 1:1@drop -:1`", "hush(1/2)"],
    [4, "!open", "~mouth", "+beat tops low", "beat.snare: --------X-------", "const call = wobble(\"growl\", { into: [\"yoi\", \"tear\"] })\n  .plays`1:3/2*2 1:1/2*4 -:1 3:1*3 | 1:1*1 1:1*4 -:1 5:1/2*2 3:1/2*2`", "~bed.filter", "~tune.filter", "heat = 1", "beat.level: (2.5)", "low.level: (-4)", "call.level: (0.5)"],
    [4, "somebody barks back", "const reply = wobble(\"bark\", { goes: \"bite\" })\n  .plays`-:4 | -:4 | -:2 -:1 8:1/2 8:1/2 | -:3 5:1/2*2 1:1/2*2`", "call.plays: 1:3/2*2 1:1/2*4 -:1 3:1*3 | 1:1*1 1:1*4 -:2 | 1:3/2*2 1:1/2*4 -:2 | 1:1*3 1:1*6 -:2"],
    [4, "same words, other teeth", "call.into: (0, 1, 0, 2, 1)", "tops.hat: x-x-x-3-x-x-x-3- x-x-x-6-x-x-3-3-"],
    [4, "bite on the triplets", "call.plays: 1:2/3*3/2 1:2/3*3/2 1:2/3*3/2 -:1 3:1*6 | 1:2*3 -:1 5:1/2*2 3:1/2*2 | 1:2/3*3/2 1:2/3*3/2 1:2/3*3/2 -:2 | 1:1*3 6:1*6 -:2", "beat.kick: X-----x-------x- X--x--x---------"],
    [4, "bring the tune back over it, quietly", "+tune", "tune.loud: (0.7)", "reply.open: (0.6)"],
    [4, "close. breathe through the nose", "-beat low call reply", "heat = 0.42", "~tune.loud", "tune.fast: (1/2)", "+bed"],
    [4, "a violin remembers how it began", "const bow = strings(\"violin\", { octave: 4 })\n  .plays`5:3 6:1 | 5:2 1:2 | 3:3 4:1 | 3:4`\n  .means(\"aches\")", "-tops"],
    [2, "kick, under water", "beat.kick: x---x---x---x---", "beat.filter: ([0.2, 0.5], 2)", "heat = 0.45", "~tune.fast", "-bow", "beat.level: (-5)"],
    [1, "rolls", "beat.snare: x-x-x-x-xxxx4444", "-beat.kick", "~beat.filter", "beat.level: (-9)"],
    [1, "wider than last time", "-beat tune bed", "const mouth = shout([\"rewind\"])\n  .plays`-:1 1:2@rewind -:1`", "hush(1/2)"],
    [4, "!all of its teeth", "~mouth", "+beat low tops", "beat.snare: --------X-------", "beat.kick: X-----x-------x- X--x--x-------x-", "call.plays: 1:1*4 1:1/2*1 1:1/2*1 -:1 3:1/2*2 1:1/2*4 | 1:2*6 -:1 8:1*2 | 1:1*4 1:1/2*1 1:1/2*1 -:2 | 5:1*3 3:1*6 -:2", "+call reply", "call.grit: (0.7)", "heat = 1", "beat.level: (2.5)"],
    [4, "answer in a third voice", "const third = wobble(\"talk\")\n  .plays`-:4 | -:3 1:1*2 | -:4 | -:3 5:1/2*1 6:1/2*1`", "reply.plays: -:4 | -:4 | -:3 8:1/2 8:1/2 | -:4"],
    [4, "one breath, four bars. do not cut it", "-reply third", "call.plays: 1:16", "~call.into", "~call.grit", "call.rate: (1/2, 2, 4, 8, 3, 6, 1/2, 1/4)", "beat.kick: X-------------x- X-----x-------x-"],
    [4, "and chew it", "~call.rate", "+reply third", "call.plays: 1:2/3*3/2 1:2/3*3/2 1:2/3*3/2 -:1 3:1*6 | 1:2*3 -:1 5:1/2*2 3:1/2*2 | 1:2/3*3/2 1:2/3*3/2 1:2/3*3/2 -:2 | 1:1*3 6:1*6 -:2", "+tune"],
    [4, "sub only. mind the glasses", "-call reply third beat", "heat = 0.6", "low.plays: 1:4 | 1:4 | -1:4 | -2:4", "low.level: (-6.5)"],
    [4, "closed again", "-low tops", "tune.filter: ([1, 0.35], 4)", "+bed", "heat = 0.4"],
  ],
};

const LONG = {
  title: "the long one",
  code: file("the long one", [140, "g minor", 0.5, "i | i | i | i | VI | VI | iv | iv"], [3.4, 0.6], ["3/4", 0.5], `
const keys = piano({ octave: 4 })
  .plays\`1:2 5:2 | 4:1 3:1 2:2 | 1:2 5:2 | 8:3 7:1\`
  .then\`6:2 5:2 | 3:1 4:1 3:2 | 4:2 3:2 | 2:4\`

const rain = haze("air", { octave: 4 })
  .chords\`i | i | i | i | VI | VI | iv | iv\`

const beat = drums("tight-heavy")
//.kick\`X--------------- X---------x-----\`
//.snare\`--------X-------\`

const tops = drums("tight")
//.hat\`x---x-x-x---x-x- x---x-x-x---x-3-\`

const low = sub808({ ring: 8 })
//.plays\`1:16 | -1:8 | -2:8\``),
  edits: [
    [8, "no hurry"],
    [4, "a clock for those who need one", "+tops", "heat = 0.6"],
    [2, "lift the lid off the piano", "keys.filter: ([0.8, 0.3], 2)", "beat.snare: --------x------- --------x-x-x-x-", "rain.filter: ([0.5, 0.9], 2)", "heat = 0.45", "beat.level: (-6)"],
    [2, "now hold everything", "-keys beat tops", "rain.filter: ([0.9, 0.2], 2)", "hush(2)"],
    [4, "!one note, twenty bars. nobody touch it", "-rain", "+beat tops low", "beat.snare: --------X-------", "const maw = wobble(\"deep\", { into: [\"yoi\", \"growl\", \"tear\"], sub: 0.3 })\n  .plays`1:80`\n  .rate(1, 1/2, 2, 1, 3, 1/4, 4, 2, 6, 1/2, 8, 1, 3, 1/8)\n  .into(0, 0, 1, 0, 1, 2, 1, 3, 2, 3, 1)\n  .glide(0, 0, 0, -2, 0, 0, 3, 0, 0, -5, 0, 0, -12)", "heat = 1", "beat.level: (0)"],
    [4, "only the hats move", "tops.hat: x-x-x-x-x-x-x-3- x-x-x-3-x-x-6-3-"],
    [4, "kick walks round it once", "beat.kick: X-----------x--- X--x------x-----"],
    [4, "piano, one finger, does not dare more", "+keys", "keys.plays: 1:4 | -:4 | 5:4 | -:4", "-keys.then", "beat.clap: --------X-------"],
    [4, "still the same note", "tops.open: ----x-------x--- ----x-------x-x-", "keys.plays: 8:2 7:2 | -:4 | 5:2 4:2 | 2:4"],
    [4, "let go", "-maw beat tops", "heat = 0.42", "low.plays: 1:16", "keys.plays: 1:2 5:2 | 4:1 3:1 2:2 | 1:2 5:2 | 8:3 7:1", "+rain", "rain.filter: (0.6)"],
    [4, "the tune he had been humming under it", "-low", "keys.then: 6:2 5:2 | 3:1 4:1 3:2 | 4:2 3:2 | 2:4", "+keys", "const floor = strings(\"cello\")\n  .plays`1:16`\n  .means(\"sings\")"],
    [4, "tick", "tops.hat: x---x---x---x---", "-tops.open", "heat = 0.55", "keys.filter: ([1, 0.5], 4)", "keys.level: (-10)", "floor.level: (-14)"],
    [1, "tick tick", "beat.snare: x-x-x-x-xxxxxxxx", "-floor", "heat = 0.45", "beat.level: (-8)"],
    [1, "tick tick tick", "beat.snare: xxxxxxxx33336666", "-rain keys"],
    [1, "tock", "-beat tops", "hush(2)"],
    [4, "!it learned to talk while you were gone", "+beat tops low", "beat.snare: --------X-------", "beat.kick: X-----x-----x--- X--x------x-----", "low.plays: 1:16 | -1:8 | -2:8", "maw = wobble(\"growl\", { into: [\"yoi\", \"tear\"], sub: 0.3 })", "~maw.rate", "~maw.glide", "maw.plays: 1:3*2 3:1*4 | 1:2*3 -:1 5:1*6 | 1:3*2 3:1*4 | 1:1*8 1:1*4 -:1 8:1*2", "maw.into: (0, 1, 2, 0)", "heat = 1", "beat.level: (0)", "~keys.level"],
    [4, "and to answer", "const other = wobble(\"hollow\")\n  .plays`-:4 | -:2 8:1*2 7:1*2 | -:4 | -:3 5:1*4`", "tops.hat: x-x-3-x-x-x-3-x- x-x-3-x-6-x-3-3-"],
    [4, "faster than it can think", "maw.plays: 1:1*4 1:1*6 -:1 1:1*8 | 1:1*3 3:1*6 -:1 5:1*3 | 1:1*4 1:1*6 -:1 1:1*8 | 6:1*3 5:1*6 -:1 3:1/2*2 2:1/2*2"],
    [4, "one bar of each. they agree", "other.plays: 1:4*3 | -:4 | 1:4*6 | -:4", "maw.plays: -:4 | 1:2*3 5:2*6 | -:4 | 1:1*3 1:1*4 1:1*6 1:1*8"],
    [8, "back to one note, all the way down", "-other", "maw.plays: 1:32", "~maw.into", "maw.rate: (6, 3, 4, 2, 3, 1, 1/2, 1/4, 1/8)", "maw.glide: (0, 0, 0, 0, -5, 0, -12)", "beat.kick: X--------------- X---------x-----", "+keys", "~keys.filter"],
    [4, "drums went home", "-beat tops maw low", "+rain", "heat = 0.45"],
    [4, "no hurry", "-rain", "keys.filter: ([0.9, 0.4], 4)", "heat = 0.4"],
  ],
};

const TIN = {
  title: "tin cathedral",
  code: file("tin cathedral", [141, "e phrygian", 0.5, "i | II | i | vii"], [5, 0.35], ["1/2", 0.45], `
const saints = voice("ah", { choir: true, octave: 3 })
  .chords\`i | II | i | vii\`

const tower = tubular({ octave: 4 })
  .plays\`5:2 4:1 2:1 | 6:4 | 5:2 4:1 8:1 | 7:4\`

const beat = drums("steel")
//.kick\`X-----------x--- X---x-----x-----\`
//.snare\`--------X-------\`

const tops = drums("tight")
//.hat\`x-xxx-xxx-xxx-xx\`

const low = sub808({ ring: 8 })
//.plays\`1:4 | 2:4 | 1:4 | 0:4\``),
  edits: [
    [4, "the roof is corrugated"],
    [4, "horns under the floor", "const horn = wobble(\"horn\")\n  .plays`1:4*1/2 | 2:4*1/2 | 1:4*1/2 | 0:4*1/2`\n  .filter([0.2, 0.6], 4)", "heat = 0.6"],
    [2, "ring for everybody", "tower.fast: (2)", "beat.snare: x---x---x-x-x-x-", "-horn", "saints.filter: ([0.8, 0.3], 2)", "heat = 0.45", "beat.level: (-7)", "tower.level: (-10)"],
    [1, "faster", "beat.snare: xxxxxxxx44446666", "tower.fast: (4)", "tower.level: (-15)"],
    [1, "...", "-beat tower saints", "hush(1)", "const mouth = shout([\"come\"])\n  .plays`-:1 1:1@come -:2`"],
    [4, "!the congregation", "~mouth", "~tower.fast", "~saints.filter", "+beat tops low", "beat.snare: --------X-------", "const tin = wobble(\"metal\", { goes: \"bite\" })\n  .plays`1:1/2*2 1:1/2*2 1:1*4 -:1 2:1*2 | 1:1/2*2 1:1/2*2 8:1*4 -:1 7:1/2*2 5:1/2*2`", "heat = 1", "~tower.level", "beat.level: (2.5)", "low.level: (-4)", "tin.level: (-1.5)", "horn.level: (0.5)"],
    [4, "horns answer from the porch", "horn.plays: -:4 | -:3 5:1*2 | -:4 | -:2 -:1 4:1/2*2 2:1/2*2", "~horn.filter", "+horn"],
    [4, "the choir comes in on the snare", "+saints", "saints.strums: --------X-------", "tin.plays: 1:1/2*2 1:1/2*2 1:1*6 -:1 2:1*3 | 1:3/2*2 1:1/2*4 -:2 | 1:1/2*2 1:1/2*2 1:1*6 -:1 2:1*3 | 0:2*8 -:2"],
    [4, "kick starts running", "beat.kick: X--x--x-----x--- X--x--x---x---x-"],
    [4, "bells, on top of all that", "+tower", "tops.hat: x-xxx-3xx-xxx-33"],
    [4, "candles", "-beat tops low tin horn", "~saints.strums", "heat = 0.42", "tower.plays: 5:2 4:1 2:1 | 6:4 | 5:2 4:1 8:1 | 7:4"],
    [4, "one of them stays to pray", "const nun = singer(\"alto\", { octave: 4 })\n  .plays`5:3 4:1 | 2:4 | 5:3 8:1 | 7:4`\n  .means(\"aches\")", "-tower"],
    [2, "somebody drags a chain", "beat.china: x-------x-------", "tops.hat: x-x-x-x-x-x-3-3-", "saints.filter: ([0.8, 0.35], 2)", "heat = 0.45"],
    [1, "shake it", "beat.snare: x-x-x-x-xxxx6666", "-beat.china", "beat.level: (-9)"],
    [1, "drop it", "-beat tops saints nun", "hush(2)"],
    [4, "!roof comes off", "~saints.filter", "+beat tops low tin horn saints", "beat.snare: --------X-------", "-beat.china", "tin = wobble(\"metal\", { into: [\"tear\", \"grind\"] })", "tin.plays: 1:2*4 -:1 1:1*8 | 2:1*2 2:1*6 -:1 1:1*3 | 1:2*4 -:1 8:1*8 | 7:1*3 5:1*3 -:1 2:1/2*2 1:1/2*2", "tin.into: (0, 1, 2, 1)", "saints.strums: --------X-------", "heat = 1", "beat.level: (2.5)"],
    [4, "horns in threes", "horn.plays: -:4 | -:3 5:1/3 4:1/3 2:1/3 | -:4 | -:3 8:1/3 7:1/3 5:1/3", "beat.kick: X-----x---x-x--- X--x--x-----x-x-"],
    [4, "lean on the flat second until it breaks", "low.plays: 2:4 | 2:4 | 1:4 | 1:4", "tin.plays: 2:8*3 | 1:4*6 | 1:1*1 1:1*2 1:1*4 1:1*8", "way: II | II | i | i", "saints.chords: II | II | i | i"],
    [4, "nun, over everything", "+nun", "way: i | II | i | vii", "saints.chords: i | II | i | vii", "~saints.strums", "low.plays: 1:4 | 2:4 | 1:4 | 0:4", "tin.plays: 1:2*4 -:1 1:1*8 | 2:1*2 2:1*6 -:1 1:1*3 | 1:2*4 -:1 8:1*8 | 7:1*3 5:1*3 -:1 2:1/2*2 1:1/2*2"],
    [4, "once more", "tops.hat: x-xxx-3xx-xxx-66", "+tower"],
    [4, "everyone out", "-beat tops tin horn low", "heat = 0.55"],
    [4, "the last one shuts the door", "-nun saints", "heat = 0.4", "tower.filter: ([1, 0.4], 4)"],
  ],
};

const WASP = {
  title: "wasp in a jar",
  code: file("wasp in a jar", [142, "f# minor", 0.55, "i | VI | III | VII"], [1.4, 0.3], ["3/8", 0.5], `
const sting = supersaw({ octave: 4 })
  .plays\`8:3/4 8:3/4 7:1/2 8:1 10:1 | 9:3/4 8:3/4 7:1/2 5:2\`
  .then\`8:3/4 8:3/4 7:1/2 8:1 12:1 | 11:3/4 10:3/4 9:1/2 9:2\`

const pad = haze("strings", { octave: 3 })
  .chords\`i | VI | III | VII\`

const beat = drums("tight-heavy")
//.kick\`X-----x-------x- X--x------x-----\`
//.snare\`--------X-------\`

const tops = drums("tight")
//.hat\`xoxoxoxoxoxoxoxo xoxoxoxoxoxo3-3-\`

const low = sub808({ ring: 8 })
//.plays\`1:4 | -1:4 | 3,:4 | 0:4\``),
  edits: [
    [4, "summer. lid on"],
    [4, "poke it", "+tops", "heat = 0.65", "beat.clap: ----x-------x---"],
    [2, "shake it", "-beat.clap", "beat.snare: x-x-x-x-x-x-x-x-", "sting.filter: ([1, 0.6], 2)", "pad.filter: ([0.8, 0.4], 2)", "heat = 0.45", "beat.level: (-7)"],
    [1, "shake it more", "beat.snare: xxxxxxxx44448888", "-pad"],
    [1, "oops", "-beat tops sting", "hush(3/2)"],
    [4, "!out", "~sting.filter", "~pad.filter", "+beat tops low", "-beat.clap", "beat.snare: --------X-------", "const wasp = wobble(\"radio\", { into: [\"tear\"] })\n  .plays`8:1/4 8:1/4 1:1/2*2 1:1*6 -:1 8:1/2 7:1/2 | 1:3/2*4 5:1/2*2 -:1 1:1*8`", "heat = 1", "beat.level: (1)"],
    [4, "a bigger one", "const hornet = wobble(\"grind\")\n  .plays`-:4 | -:3 1:1*3 | -:4 | -:2 -:1/2 1:3/2*6`"],
    [4, "it changes its mind every beat", "wasp.into: (0, 1, 0, 1, 1, 0)", "wasp.plays: 1:1*4 8:1/2*1 8:1/2*1 -:1 5:1*6 | 1:1*3 1:1*8 -:1 7:1/2*2 8:1/2*2"],
    [4, "saws on top. it was a pop song all along", "+sting", "sting.loud: (0.75)", "tops.hat: xoxoxo3oxoxoxo3o xoxoxo3o6o6o3-3-"],
    [4, "kick chases it round the kitchen", "beat.kick: X--x--x-----x-x- X--x--x---x-x-x-"],
    [4, "it sits on the curtain", "-beat tops low wasp hornet", "~sting.loud", "sting = lead({ octave: 4 })", "+pad", "heat = 0.42"],
    [4, "glass, held up to the window", "const glass = bell(\"glass\", { octave: 5 })\n  .plays`5:1 8:1 10:2 | 6:1 8:1 10:2 | 5:1 7:1 10:2 | 9:4`", "-sting"],
    [2, "slowly", "beat.kick: x---x---x---x---", "beat.filter: ([0.2, 0.5], 2)", "heat = 0.45"],
    [1, "slowly", "beat.snare: x---x---x-x-xxxx", "-beat.kick", "~beat.filter"],
    [1, "got you", "-beat pad glass", "hush(2)", "+wasp", "wasp.plays: 8:4*12"],
    [4, "!no you have not", "+beat tops low sting pad hornet", "sting = supersaw({ octave: 4 })", "beat.snare: --------X-------", "wasp.plays: 1:1/2*4 1:1/2*4 8:1*8 -:1 1:1*12 | 3:1*4 5:1*6 -:1 8:1/2*2 7:1/2*2 | 1:1/2*4 1:1/2*4 8:1*8 -:2 | 1:2*12 -:1 5:1*6", "heat = 1"],
    [4, "two bars down the drain", "wasp.plays: 8:8>-24*6", "hornet.plays: -:8 | 1:2*3 -:1 1:1*8 | 1:1*2 1:1*4 -:1 1:1*8", "beat.kick: X-------------x- X--x--x-----x---"],
    [4, "hornet leads", "hornet.plays: 1:2*3 -:1 3:1*6 | 1:1*2 5:1*4 -:1 1:1*8", "wasp.plays: -:3 8:1/4 8:1/4 7:1/4 8:1/4 | -:4"],
    [4, "both tunes, both insects", "+glass", "tops.hat: xoxoxo3oxoxoxo3o xoxo6o3o6o6o6666"],
    [4, "again. louder", "hornet.grit: (0.8)", "beat.kick: X--x--x-----x-x- X--x--x---x-x-x-"],
    [4, "window open", "-beat tops low hornet wasp", "heat = 0.6", "sting.filter: ([1, 0.4], 4)"],
    [4, "autumn", "-sting", "pad.filter: ([0.8, 0.3], 4)", "heat = 0.4"],
  ],
};

const UNDERTOW = {
  title: "undertow",
  code: file("undertow", [138, "d minor", 0.5, "i | i | iv | iv | VI | VI | v | v"], [4.2, 0.65], ["3/4", 0.55], `
const lamp = epiano({ octave: 4 })
  .plays\`5:1 8:1 7:2 | 5:1 4:1 5:2 | 4:1 6:1 8:2 | 6:4\`
  .then\`3:1 6:1 8:2 | 5:1 3:1 1:2 | 2:1 5:1 7:2 | 5:4\`

const fog = haze("warm")
  .chords\`i | i | iv | iv | VI | VI | v | v\`

const beat = drums("dub")
  .rim\`--------x-------\`
//.kick\`X---------x----- X-------------x-\`
//.snare\`--------X-------\`

const tops = drums("tight")
//.hat\`--x---x---x---x- --x---x---x-x-3-\`

const low = sub808({ ring: 8 })
//.plays\`1:8 | 4,:8 | 6,:8 | 5,:8\``),
  edits: [
    [4, "wade in"],
    [4, "ankles", "+tops", "+low", "heat = 0.6"],
    [2, "knees", "lamp.filter: ([1, 0.4], 2)", "tops.hat: --x-x-x---x-x-x-", "-low", "heat = 0.45"],
    [2, "it goes quiet right before", "-beat tops lamp", "fog.filter: ([0.8, 0.15], 2)", "hush(2)"],
    [4, "!it has you", "-fog", "+beat tops low", "-beat.rim", "const tide = wobble(\"water\", { into: [\"deep\", \"yoi\"], sub: 0.3 })\n  .plays`1:16 | 4,:16`\n  .rate(1, 2, 1, 3, 3/2, 4, 1, 1/2)\n  .into(0, 1, 0, 1, 2, 0)", "heat = 1", "beat.level: (3.5)", "low.level: (-4)", "tide.level: (0.5)"],
    [4, "keep your arms still", "tops.hat: --x---x---x---x- --x-3-x---x-6-3-", "lamp.plays: 5:1 8:1 7:2 | -:4 | 4:1 6:1 8:2 | -:4", "-lamp.then", "~lamp.filter"],
    [4, "it speaks, but slowly", "tide.plays: 1:3*1 1:1*3 | 1:2*2 -:1 8:1*3 | 4,:3*1 4,:1*3 | 4,:2*2 -:1 4:1*6", "~tide.rate"],
    [4, "a second current, colder", "const cold = wobble(\"hollow\")\n  .plays`-:4 | -:3 5:1/2*1 8:1/2*1 | -:4 | -:2 -:1/2 8:3/2*3`", "beat.kick: X-----x---x----- X---x---------x-"],
    [4, "sing to it", "const swimmer = voice(\"oo\", { octave: 4 })\n  .plays`5:4 | 7:3 5:1 | 6:4 | 8:4`\n  .means(\"aches\")", "+lamp"],
    [4, "float", "-beat tops low tide cold", "+fog", "~fog.filter", "heat = 0.42"],
    [4, "the lamp again, all eight bars of it", "lamp.plays: 5:1 8:1 7:2 | 5:1 4:1 5:2 | 4:1 6:1 8:2 | 6:4", "-swimmer"],
    [4, "legs", "+lamp.then", "beat.kick: x---------x-----", "beat.filter: ([0.2, 0.45], 4)", "heat = 0.52", "beat.level: (-4)"],
    [2, "kick", "beat.kick: x---x---x---x---", "lamp.filter: ([1, 0.4], 2)", "fog.filter: ([0.8, 0.4], 2)", "heat = 0.45"],
    [1, "kick!", "beat.snare: x-x-x-x-xxxxxxxx", "-beat.kick lamp", "~beat.filter", "beat.level: (-9)"],
    [1, "under", "-beat fog", "hush(3)"],
    [4, "!no floor", "+beat tops low swimmer", "-beat.rim", "beat.snare: --------X-------", "beat.kick: X-----x---x----- X---x-----x---x-", "tide = wobble(\"yoi\", { into: [\"growl\", \"tear\"], sub: 0.3 })", "tide.plays: 1:2*3 -:1 1:1*6 | 1:3/2*4 3:1/2*2 -:1 5:1*3 | 4,:2*3 -:1 4,:1*6 | 4,:1*2 4,:1*4 -:1 6,:1*8", "tide.into: (0, 1, 0, 2)", "heat = 1", "beat.level: (3.5)"],
    [4, "cold one bites", "+cold", "cold = wobble(\"bark\", { goes: \"bite\" })"],
    [4, "hold on to the piano", "+lamp", "lamp = piano({ octave: 5 })", "~lamp.filter", "way: VI | VI | v | v", "low.plays: 6,:8 | 5,:8", "tide.plays: 6,:2*3 -:1 6,:1*6 | 6,:3/2*4 1:1/2*2 -:1 3:1*3 | 5,:2*3 -:1 5,:1*6 | 5,:1*2 5,:1*4 -:1 7,:1*8", "lamp.plays: 3:1 6:1 8:2 | 5:1 3:1 1:2 | 2:1 5:1 7:2 | 5:4", "-lamp.then swimmer"],
    [8, "one wave. eight bars. it does not break", "-cold", "way: i | i | iv | iv | VI | VI | v | v", "low.plays: 1:8 | 4,:8 | 6,:8 | 5,:8", "tide.plays: 1:8~ | 4,:8~ | 6,:8~ | 5,:8", "tide.rate: (4, 3, 6, 2, 8, 3, 1, 1/4)", "-lamp"],
    [4, "beach", "-beat tide low tops", "+fog", "~fog.filter", "heat = 0.45"],
    [4, "salt on the lamp", "lamp = epiano({ octave: 4 })", "+lamp", "-lamp.then", "lamp.plays: 5:1 8:1 7:2 | 5:1 4:1 5:2 | 4:1 6:1 8:2 | 6:4", "fog.filter: ([0.7, 0.3], 4)", "heat = 0.4"],
  ],
};

const LIFT = {
  title: "broken lift",
  code: file("broken lift", [145, "f minor", 0.55, "i | i | i | II"], [0.9, 0.3], ["1/3", 0.5], `
const ding = marimba({ octave: 4 })
  .plays\`1:2/3 3:2/3 5:2/3 4:2/3 3:2/3 1:2/3 | 1:2/3 3:2/3 5:2/3 8:2\`
  .then\`1:2/3 3:2/3 5:2/3 4:2/3 3:2/3 1:2/3 | 2:2/3 4:2/3 6:2/3 5:2\`

const beat = drums("tight-heavy")
  .rim\`x-----x---x-----\`
//.kick\`X-----x---x----- X-----x---x---x-\`
//.snare\`--------X-------\`

const tops = drums("tight")
//.hat\`x-x-x-x-x-x-x-x-\`

const low = sub808({ ring: 8 })
//.plays\`1:4/3 1:4/3 1:4/3 | 1:4/3 1:4/3 1:4/3 | 1:4/3 1:4/3 1:4/3 | 2:4/3 2:4/3 2:4/3\``),
  edits: [
    [4, "going up"],
    [4, "music for lifts", "const lobby = strings(\"violin\", { octave: 4 })\n  .plays`5:4 | 5:4 | 8:4 | 6:4`", "+tops", "heat = 0.62"],
    [2, "floor thirteen", "beat.snare: x---x---x-x-x-x-", "-lobby", "ding.filter: ([1, 0.45], 2)", "heat = 0.45", "beat.level: (-7)"],
    [1, "that is not a floor", "beat.snare: 33333333", "-beat.rim", "ding.level: (-11)"],
    [1, "no", "-beat ding tops", "hush(1)", "const mouth = shout([\"no\"])\n  .plays`-:2 1:1@no -:1`"],
    [4, "!down", "~mouth", "~ding.filter", "+beat tops low", "-beat.rim", "beat.snare: --------X-------", "const frog = wobble(\"bark\", { goes: \"blink\" })\n  .plays`1:2/3*3/2 1:2/3*3/2 1:2/3*3/2 -:2/3 1:2/3*3/2 1:2/3*3/2`", "heat = 1", "~ding.level", "beat.level: (0)"],
    [4, "same thing. that is the joke", "frog.then: 1:2/3*3/2 1:2/3*3/2 1:2/3*3/2 -:2/3 3:2/3*3/2 2:2/3*3/2"],
    [4, "the joke gets a friend", "const toad = wobble(\"pluck\")\n  .plays`-:4 | -:8/3 8:1/3 8:1/3 5:1/3 3:1/3 | -:4 | -:8/3 8:4/3*3`", "beat.kick: X-----x---x----- X-----x---x-x-x-"],
    [4, "ding ding", "+ding", "ding.loud: (0.8)", "tops.hat: x-x-x-3-x-x-x-3-"],
    [4, "the friend tells it better", "frog.plays: 1:2/3*3/2 1:2/3*3/2 -:2/3 -:2/3 1:4/3*3", "toad.plays: -:4/3 5:2/3*3/2 -:2 | -:8/3 8:1/3 8:1/3 5:1/3 3:1/3"],
    [4, "stuck between floors", "-beat low frog toad tops", "~ding.loud", "+lobby", "heat = 0.42", "lobby.plays: 5:3 4:1 | 3:4 | 8:3 7:1 | 6:4", "lobby.means: (\"aches\")"],
    [4, "it hums to calm you", "const hum = haze(\"dark\")\n  .chords`i | i | i | II`", "-ding"],
    [2, "buttons", "beat.rim: x-x-x-x-x-x-x-x-", "heat = 0.45", "hum.filter: ([0.7, 0.3], 2)"],
    [1, "all the buttons", "beat.rim: 3-3-3-3-33336666", "-lobby"],
    [1, "wrong button", "-beat hum", "hush(2)"],
    [4, "!all floors at once", "+beat tops low frog toad", "-beat.rim", "frog = wobble(\"bark\", { into: [\"tear\"], goes: \"blink\" })", "frog.plays: 1:2/3*3/2 1:2/3*3/2 1:2/3*3 -:2/3 1:2/3*3/2 1:2/3*6", "frog.then: 1:2/3*3/2 1:2/3*3/2 8:2/3*3 -:2/3 3:2/3*3/2 2:2/3*6", "frog.into: (0, 0.6, 0.2, 1)", "toad.plays: -:4 | -:4 | -:4 | -:8/3 8:1/3 8:1/3 5:1/3 3:1/3", "heat = 1"],
    [4, "triplets in the cables", "beat.kick: X-----x---x--x-- X-----x---x-x-x-", "tops.hat: x-3-x-3-x-3-x-3-"],
    [4, "one long groan", "-toad", "frog = wobble(\"growl\")", "~frog.into", "frog.plays: 1:16", "-frog.then", "frog.ratio: (3/2, 3, 3/2, 6, 3/4, 3, 12, 1/2)"],
    [4, "and laugh again", "~frog.ratio", "frog = wobble(\"bark\", { into: [\"tear\"], goes: \"blink\" })", "frog.plays: 1:2/3*3/2 1:2/3*3/2 1:2/3*3 -:2/3 1:2/3*3/2 1:2/3*6", "+frog toad ding"],
    [4, "strings too", "+lobby"],
    [4, "ground floor", "-beat low frog toad tops", "heat = 0.5"],
    [4, "doors", "-lobby", "ding.filter: ([1, 0.4], 4)", "heat = 0.4"],
  ],
};

const NORTHERN = {
  title: "last train north",
  code: file("last train north", [140, "e minor", 0.5, "i | i | VII | VI"], [3, 0.6], ["3/4", 0.6], `
const horn = trumpet({ octave: 4 })
  .plays\`5:3 4:1 | 3:3/2 4:1/2 5:2 | 4:3 2:1 | 1:4\`
  .means("aches")

const smoke = stab("organ", { octave: 3 })
  .chords\`i | i | VII | VI\`
  .strums\`--x-----------x-\`

const beat = drums("dub")
//.kick\`X-----x--------- X--x------x-----\`
//.snare\`--------X-------\`

const tops = drums("tight")
  .hat\`--x---x---x---x- --x--xx---x--3x-\`

const low = sub808({ ring: 8 })
//.plays\`1:3/2 1:5/2 | 1:3/2 1:3/2 5,:1 | 0:3/2 0:5/2 | -1:3 0:1\``),
  edits: [
    [4, "platform two, nobody else"],
    [4, "bass from the tunnel", "+low", "low.open: (-1, 0)", "heat = 0.62"],
    [2, "wind", "horn.plays: 5:4 | 7:4", "smoke.filter: ([1, 0.3], 2)", "-low", "beat.snare: x-------x---x---", "heat = 0.45", "beat.level: (-7)"],
    [2, "lights", "-beat tops smoke", "const signal = siren(\"dub\")\n  .plays`5:2 -:2 | 5:1 5:1 -:2`", "hush(1)", "-horn"],
    [4, "!stand clear", "~signal", "~smoke.filter", "~low.open", "+beat tops low smoke", "beat.snare: --------X-------", "const train = wobble(\"wub\")\n  .plays`1:1*1 1:1*2 -:1 1:1*3 | 1:3/2*2 1:1/2*2 -:1 5,:1*3`\n  .then`0:1*1 0:1*2 -:1 0:1*3 | -1:3/2*2 -1:1/2*2 -:1 0:1*3`", "heat = 1", "beat.level: (1)"],
    [4, "rattle", "tops.hat: --x---x---x---x- --x-3xx---x-6-3-", "beat.rim: ---x------x----- ------x------x--"],
    [4, "horn, from the next carriage", "+horn", "horn.plays: 5:3 4:1 | 3:3/2 4:1/2 5:2 | 4:3 2:1 | 1:4"],
    [4, "it takes the bend", "train.plays: 1:2/3*3/2 1:2/3*3/2 1:2/3*3/2 -:1 1:1*6 | 1:2*3 -:1 5,:1*3", "beat.kick: X-----x-----x--- X--x--x---x-----"],
    [4, "someone leans on the bell", "const alarm = siren(\"dub\")\n  .plays`-:8 | 5:2 -:6`", "-horn"],
    [4, "tunnel ends. night, fields", "-beat low train alarm", "heat = 0.42", "+horn"],
    [4, "a girl asleep against the glass", "const girl = voice(\"oo\", { octave: 4 })\n  .plays`8:3 7:1 | 5:4 | 7:3 6:1 | 5:4`\n  .means(\"aches\")", "-horn"],
    [4, "brakes?", "smoke.filter: ([1, 0.35], 4)", "beat.rim: x---x---x---x---", "heat = 0.55"],
    [1, "no", "beat.snare: x-x-x-x-xxxxxxxx", "-girl", "heat = 0.45", "beat.level: (-8)"],
    [1, "hold the rail", "-beat tops smoke", "hush(2)"],
    [4, "!it does not stop at this station", "+beat tops low smoke", "~smoke.filter", "beat.rim: ---x------x----- ------x------x--", "beat.snare: --------X-------", "train = wobble(\"growl\", { into: [\"wub\"] })", "train.plays: 1:1*2 1:1*4 -:1 1:1*6 | 1:3/2*4 1:1/2*2 -:1 3:1/2*2 5:1/2*2", "train.then: 0:1*2 0:1*4 -:1 0:1*6 | -1:3/2*4 -1:1/2*2 -:1 0:1*8", "heat = 1", "beat.level: (1)"],
    [4, "wub says what growl said", "train.into: (0, 1, 1, 0)", "tops.open: ----x-------x---"],
    [4, "two trains", "const other = wobble(\"yoi\")\n  .plays`-:3 8:1*2 | -:4 | -:3 7:1*3 | -:2 -:1 5:1/2*2 3:1/2*2`", "+horn"],
    [8, "eight bars of straight track", "-other horn", "~train.into", "-train.then", "train.plays: 1:8~ | 0:4~ | -1:4~ | 1:8~ | 0:4~ | -1:4", "train.rate: (3, 4, 6, 3, 8, 4, 2, 1)", "beat.kick: X-----x--------- X--x------x-----"],
    [4, "bell, bell", "~train.rate", "+alarm train", "train.plays: 1:1*2 1:1*4 -:1 1:1*6 | 1:3/2*4 1:1/2*2 -:1 3:1/2*2 5:1/2*2"],
    [4, "terminus", "-beat train low alarm", "+horn", "heat = 0.5"],
    [4, "nobody gets off", "-smoke tops", "heat = 0.4", "horn.filter: ([1, 0.45], 4)"],
  ],
};

const GLUTTON = {
  title: "glutton",
  code: file("glutton", [140, "g harmonic", 0.55, "i | i | iv | V"], [2, 0.4], ["1/2", 0.45], `
const waltz = harpsichord({ octave: 4 })
  .plays\`5:1 8:1 7:1/2 8:1/2 5:1 | 6:1 5:1/2 4:1/2 5:2\`
  .then\`4:1 8:1 7:1/2 8:1/2 6:1 | 5:1/2 7:1/2 9:1 7:2\`

const table = strings("cello")
  .plays\`1:4 | 5:4 | 4:4 | 5:4\`

const beat = drums("heavy")
//.kick\`X-----------x--- X-----x---x-----\`
//.snare\`--------X-------\`

const tops = drums("tight")
//.hat\`x-x-x-x-x-x-x-x- x-x-x-x-3-x-3-3-\`

const low = sub808({ ring: 8 })
//.plays\`1:4 | 1:4 | 4,:4 | 5,:4\``),
  edits: [
    [4, "napkin"],
    [4, "soup", "const guests = voice(\"oh\", { choir: true, octave: 3 })\n  .chords`i | i | iv | V`", "+tops", "heat = 0.64"],
    [2, "spoon taps the glass", "beat.snare: x-------x------- x---x---x-x-x-x-", "waltz.filter: ([1, 0.5], 2)", "-guests", "heat = 0.45", "beat.level: (-7)"],
    [1, "chairs back", "beat.snare: xxxxxxxx33336666", "-table"],
    [1, "grace", "-beat tops waltz", "hush(3/2)"],
    [4, "!eat", "~waltz.filter", "+beat tops low", "beat.snare: --------X-------", "const gut = wobble(\"talk\", { into: [\"grind\", \"tear\"] })\n  .plays`1:3/2*1 1:1/2*3 -:1 1:1*6 | 1:1*3 5:1*3 -:1 3:1/2*2 1:1/2*2`\n  .then`4,:3/2*1 4,:1/2*3 -:1 4,:1*6 | 5,:1*3 5,:1*6 -:1 7,:1*8`", "heat = 1", "beat.level: (0)"],
    [4, "chew with your mouth open", "gut.into: (0, 1, 0, 2, 0)", "gut.open: (0.3, -0.3, 0.8)"],
    [4, "cutlery", "const fork = wobble(\"metal\", { goes: \"bite\" })\n  .plays`-:4 | -:3 8:1/4 8:1/4 7:1/4 5:1/4 | -:4 | -:3 11:1/2 9:1/2`", "beat.kick: X--x--------x--- X-----x---x-x---"],
    [4, "harpsichord keeps its manners", "+waltz", "tops.hat: x-x-3-x-x-x-3-x- x-x-3-x-6-x-3-3-"],
    [4, "seconds", "gut.plays: 1:1/2*2 1:1/2*4 1:1*8 -:1 1:1*3 | 1:2*6 -:1 8:1/2*2 7:1/2*2", "-waltz"],
    [4, "a pause. somebody plays", "-beat tops low gut fork", "+waltz table", "heat = 0.42"],
    [4, "and somebody sings, badly, beautifully", "const guest = singer(\"tenor\", { octave: 3 })\n  .plays`8:3 7:1 | 5:4 | 6:3 5:1 | 7:4`\n  .means(\"sings\")", "waltz.filter: (0.6)"],
    [2, "the floor starts to growl again", "-waltz", "tops.hat: x-x-x-x-x-x-x-x-", "table.filter: ([0.8, 0.35], 2)", "heat = 0.45"],
    [1, "it wants the table", "beat.snare: x-x-x-x-xxxx6666", "-guest table", "beat.level: (-8)"],
    [1, "give it the table", "-beat tops", "hush(2)", "const mouth = shout([\"no\", \"me\"])\n  .plays`1:1@no -:1 1:1@me -:1`"],
    [4, "!sixteen bars in one bite", "~mouth", "~waltz.filter", "~table.filter", "+beat tops low", "beat.snare: --------X-------", "gut = wobble(\"grind\", { into: [\"talk\", \"tear\", \"deep\"] })", "-gut.then", "gut.plays: 1:64", "~gut.open", "gut.rate: (4, 2, 6, 3, 1, 8, 4, 1/2, 6, 3, 12, 2, 4, 1, 1/4)", "gut.into: (0, 1, 2, 0, 1, 2, 2, 3, 0, 2, 1, 3)", "gut.glide: (0, 0, 0, 0, 3, 0, 0, -5, 0, 0, 7, 0, 0, 0, -12)", "way: i", "low.plays: 1:4", "heat = 1", "beat.level: (0)"],
    [4, "drums get out of its way", "beat.kick: X-----------x--- X---------x-----", "tops.hat: x-x-x-3-x-x-x-3- x-x-6-x-x-x-3-3-"],
    [4, "forks", "+fork", "fork.plays: -:3 8:1/4 8:1/4 7:1/4 5:1/4 | -:4", "beat.kick: X--x--------x--- X-----x---x-x---"],
    [4, "it finds the bone", "beat.china: x--------------- ----------------", "tops.hat: x-3-x-3-x-3-x-3- x-3-x-6-x-6-6-6-"],
    [4, "dessert: the first bite again", "~gut.rate", "~gut.glide", "-beat.china", "way: i | i | iv | V", "low.plays: 1:4 | 1:4 | 4,:4 | 5,:4", "gut.plays: 1:3/2*1 1:1/2*3 -:1 1:1*6 | 1:1*3 5:1*3 -:1 3:1/2*2 1:1/2*2", "+gut waltz"],
    [4, "coffee", "-beat tops low gut fork", "+table", "heat = 0.5"],
    [4, "napkin", "-table guests", "waltz.filter: ([1, 0.4], 4)", "heat = 0.4"],
  ],
};

export default genre("dubstep", [JAW, LONG, TIN, WASP, UNDERTOW, LIFT, NORTHERN, GLUTTON], {
  master: { loud: 2.5, top: 0 },
  house: {
    drums: { level: 0, press: 0.4, room: -60 }, "drums tight": { level: -10, press: 0, room: -30 }, "drums dub": { level: 1, press: 0.4, room: -22 },
    sub808: { level: -6.5, drive: 1.2, grit: 0.35, duck: 0.7 },
    wobble: { level: -2, sub: 0, duck: 0.55, room: -60 }, "wobble deep": { level: 0, sub: 0, duck: 0.55, room: -60 }, "wobble wub": { level: -0.5, sub: 0, duck: 0.55, room: -60 }, "wobble tear": { level: -4, sub: 0, duck: 0.55, room: -60 }, "wobble metal": { level: -4, sub: 0, duck: 0.5, room: -60 },
    pluck: { level: -4, bright: 0.8, echo: -14, room: -12 }, haze: { level: -10, attack: 0.08, cut: 200, room: -12 }, strings: { level: -7, octave: 3, room: -9 }, piano: { level: -4, room: -12, echo: -16 },
    "voice ah": { level: -9, room: -8 }, "voice oh": { level: -11, room: -9 }, "voice oo": { level: -7, room: -7, echo: -12 }, tubular: { level: -5, room: -7 }, singer: { level: -5, room: -8, echo: -14 },
    supersaw: { level: -8, open: 5200, room: -14, echo: -18 }, lead: { level: -9, open: 3000, room: -10, echo: -12 }, bell: { level: -6, echo: -12, room: -9 }, epiano: { level: -3, echo: -14, room: -10 },
    marimba: { level: -2, echo: -14, room: -14 }, trumpet: { level: -6, room: -8, echo: -10 }, stab: { level: -9, room: -12, echo: -8 }, siren: { level: -14, room: -10, echo: -6 }, harpsichord: { level: -6, room: -12, echo: -18 },
    shout: { level: -7, echo: -8, room: -10 },
  },
});
