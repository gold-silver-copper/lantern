// Black metal: eight programs. Two guitars that never stop picking and never play the same, a tune on the highest string, and winter.
import { file, genre } from "../program.js";

/** What nearly all of them have: both hands, the wall behind them, the bass on its roots, and a drummer. */
const band = (left, right, way, { kit = "blast", more = "" } = {}) => `
const left = guitar("black", { pan: -0.75 })
  .plays\`${left}\`
  .tremolo(4)

const right = guitar("cold", { pan: 0.75 })
//.plays\`${right}\`
//.tremolo(4)

const wall = guitar("wall")
//.chords\`${way}\`
//.tremolo(4)

const low = bass()
//.chords\`${way}\`
//.roots()
//.strums\`x-x-x-x-x-x-x-x-\`

const beat = drums("${kit}")
//.kick\`X-X-X-X-X-X-X-X-\`
//.snare\`-x-x-x-x-x-x-x-x\`
//.ride\`x---x---x---x---\`
//.crash\`X--------------- ---------------- ---------------- ----------------\`${more}`;

const FROST = {
  title: "frost on the server",
  code: file("frost on the server", [188, "e minor", 0.55, "i5 | VI5 | III5 | VII5"], [2.4, 0.35], ["3/4", 0.35],
    band("5:4 | 8:3 7:1 | 7:4 | 9:3 8:1 | 8:4 | 10:3 8:1 | 7:4 | 6:2 7:2", "3:4 | 3:4 | 5:4 | 4:4 | 5:4 | 6:4 | 3:4 | 4:4", "i5 | VI5 | III5 | VII5")),
  edits: [
    [4, "one guitar, no heating"],
    [4, "!all of it. at once. like weather", "+right wall low beat", "heat = 1"],
    [4, "he opens his mouth and winter comes out", "const cry = scream(\"shriek\")\n  .plays`5:3 -:1 | 6:4 | 5:2 -:2 | 7:4>-5`"],
    [4, "drummer finds the bell", "-beat.ride", "beat.bell: x---x---x---x---"],
    [4, "tune climbs one step higher than is wise", "left.plays: 8:4 | 10:3 8:1 | 12:4 | 11:3 9:1 | 10:4 | 12:3 10:1 | 9:4 | 11:2 9:2", "right.plays: 5:4 | 6:4 | 7:4 | 7:4 | 8:4 | 8:4 | 7:4 | 7:4", "-cry"],
    [8, "half of the speed. twice of the snow", "beat.kick: xxxxxxxxxxxxxxxx", "beat.snare: --------X-------", "+cry", "heat = 0.9", "low.strums: x---x---x---x---"],
    [4, "stop the wall. let him ring", "-wall low cry beat right", "left = guitar(\"ember\", { pan: -0.4 })", "~left.tremolo", "heat = 0.42", "left.plays: 5:1 8:1 10:1 8:1 | 6:1 8:1 10:1 8:1 | 5:1 7:1 10:1 7:1 | 4:1 7:1 9:1 7:1"],
    [4, "bass walks through the empty hall", "+low.chords low.roots", "-low.strums", "const wind = haze(\"air\", { octave: 4 })\n  .chords`i | VI | III | VII`", "beat.ride: x---------------"],
    [4, "somebody speaks, very low", "const elder = monks()\n  .plays`1:8 | -1:4 | 0:4`", "beat.floor: x-------x-------"],
    [2, "sticks on the rim of the world", "beat.floor: x---x---x---x---", "beat.snare: ----------------", "beat.tom: --x---x---x---x-", "heat = 0.45"],
    [1, "roll", "-beat.floor beat.tom beat.ride", "beat.snare: xxxxxxxxxxxxxxxx", "-wind elder"],
    [1, "breath", "-beat low", "left.plays: 5:4", "hush(1)"],
    [4, "!the server is gone, only frost", "+right wall low", "+beat.kick beat.crash beat.bell", "~beat.floor", "~beat.tom", "beat.kick: X-X-X-X-X-X-X-X-", "beat.snare: -x-x-x-x-x-x-x-x", "low.strums: x-x-x-x-x-x-x-x-", "left = guitar(\"black\", { pan: -0.75 })", "left.tremolo: (4)", "left.plays: 5:4 | 8:3 7:1 | 7:4 | 9:3 8:1 | 8:4 | 10:3 8:1 | 7:4 | 6:2 7:2", "right.plays: 3:4 | 3:4 | 5:4 | 4:4 | 5:4 | 6:4 | 3:4 | 4:4", "+cry", "heat = 1"],
    [4, "a third guitar, very far north", "const star = guitar(\"lead\")\n  .plays`12:4 | 13:3 12:1 | 14:4 | 11:4 | 12:4 | 15:3 14:1 | 14:4 | 13:2 11:2`\n  .means(\"sings\")"],
    [4, "way down a third, everybody", "way: VI5 | VII5 | i5 | i5", "wall.chords: VI5 | VII5 | i5 | i5", "low.chords: VI5 | VII5 | i5 | i5", "right.plays: 3:4 | 4:4 | 5:4 | 3:4 | 6:4 | 7:4 | 8:4 | 5:4"],
    [8, "slow it until it kneels", "beat.kick: X-----X---------", "beat.snare: --------X-------", "bpm = 150", "way: i5 | VI5 | III5 | VII5", "wall.chords: i5 | VI5 | III5 | VII5", "low.chords: i5 | VI5 | III5 | VII5"],
    [4, "drums stay outside", "-beat low cry right", "heat = 0.55"],
    [4, "one guitar", "-wall star", "heat = 0.42", "left.filter: ([1, 0.45], 4)"],
  ],
};

const CONFIG = {
  title: "last known good",
  code: file("last known good", [204, "d minor", 0.55, "i5 | i5 | VI5 | v5"], [1.8, 0.3], ["1/2", 0.3],
    band("1:1/2 1:1/2 3:1/2 1:1/2 5:1 4:1 | 3:1/2 3:1/2 4:1/2 3:1/2 2:2 | 1:1/2 1:1/2 3:1/2 1:1/2 6:1 5:1 | 5:1/2 5:1/2 4:1/2 2:1/2 2:2", "5:4 | 5:4 | 3:4 | 2:4", "i5 | i5 | VI5 | v5")),
  edits: [
    [4, "riff first. questions never"],
    [4, "punk drums. d-beat, no snow yet", "+beat low", "beat.kick: X-----X-X-----X-", "beat.snare: ----X-------X---", "beat.ride: x-x-x-x-x-x-x-x-", "heat = 0.62"],
    [4, "!now blast it", "+right wall", "beat.kick: X-X-X-X-X-X-X-X-", "beat.snare: -x-x-x-x-x-x-x-x", "beat.ride: x---x---x---x---", "heat = 1"],
    [4, "short words", "const cry = scream(\"fry\")\n  .plays`5:1 -:1 5:1 -:1 | 6:2 5:2>-5 | 5:1 -:1 5:1 -:1 | 8:4>-7`"],
    [4, "the riff breaks into a melody", "left.plays: 8:3 7:1 | 8:2 10:2 | 10:3 8:1 | 9:2 7:2", "right.plays: 5:4 | 5:2 7:2 | 8:3 6:1 | 7:2 5:2"],
    [4, "back to d-beat, but he screams over it", "beat.kick: X-----X-X-----X-", "beat.snare: ----X-------X---", "beat.ride: x-x-x-x-x-x-x-x-", "left.plays: 1:1/2 1:1/2 3:1/2 1:1/2 5:1 4:1 | 3:1/2 3:1/2 4:1/2 3:1/2 2:2 | 1:1/2 1:1/2 3:1/2 1:1/2 6:1 5:1 | 5:1/2 5:1/2 4:1/2 2:1/2 2:2", "right.plays: 5:4 | 5:4 | 3:4 | 2:4", "heat = 0.92"],
    [8, "halve it. let the floor feel it", "beat.kick: xxxxxxxxxxxxxxxx", "beat.snare: --------X-------", "-beat.ride", "beat.china: x-------x-------", "-cry", "left.plays: 5:4 | 4:4 | 3:4 | 2:4", "right.plays: 8:4 | 7:4 | 8:4 | 7:4"],
    [4, "roll back to before we were like this", "-beat right wall", "left = guitar(\"hollow\", { pan: 0.01 })", "~left.tremolo", "left.plays: 1:2 5:1 8:1 | 1:2 5:1 7:1 | -1:2 3:1 6:1 | 0:2 2:1 5:1", "heat = 0.42", "low.strums: x---------------"],
    [4, "an old piano in the rehearsal room", "const keys = piano({ worn: 0.4, octave: 4 })\n  .plays`8:3 7:1 | 5:4 | 6:3 5:1 | 2:4`"],
    [4, "violin. nobody admits who invited her", "const bow = strings(\"violin\", { octave: 4 })\n  .plays`5:4 | 8:4 | 10:3 8:1 | 9:4`\n  .means(\"aches\")"],
    [2, "feedback", "-keys low", "left.plays: 5:8", "left.tremolo: (4)", "left.filter: ([0.3, 0.8], 2)", "heat = 0.45"],
    [1, "count", "-bow", "beat.snare: X---X---X---X---", "-beat.kick beat.china"],
    [1, "...", "-beat left", "hush(1)", "const cry2 = scream(\"shriek\")\n  .plays`8:4`"],
    [4, "!known. good.", "~cry2", "~left.filter", "left = guitar(\"black\", { pan: -0.75 })", "+left right wall low cry beat", "-beat.china", "beat.kick: X-X-X-X-X-X-X-X-", "beat.snare: -x-x-x-x-x-x-x-x", "beat.bell: x---x---x---x---", "low.strums: x-x-x-x-x-x-x-x-", "left.plays: 8:3 7:1 | 8:2 10:2 | 10:3 8:1 | 9:2 7:2", "right.plays: 5:4 | 5:2 7:2 | 8:3 6:1 | 7:2 5:2", "heat = 1"],
    [4, "the tune looks over the wall, a violin beside it", "left.plays: 12:2 11:2 | 12:2 10:2 | 10:2 13:2 | 12:2 11:2", "+bow"],
    [4, "faster. it holds", "bpm = 216"],
    [4, "the first riff again, all hands", "left.plays: 1:1/2 1:1/2 3:1/2 1:1/2 5:1 4:1 | 3:1/2 3:1/2 4:1/2 3:1/2 2:2 | 1:1/2 1:1/2 3:1/2 1:1/2 6:1 5:1 | 5:1/2 5:1/2 4:1/2 2:1/2 2:2", "right.plays: 5:4 | 5:4 | 3:4 | 2:4"],
    [8, "and stand still in it", "bpm = 160", "beat.kick: X-----X---X-----", "beat.snare: --------X-------", "left.plays: 5:4 | 4:4 | 3:4 | 2:4"],
    [4, "amps on, room empty", "-beat low cry right bow", "left.filter: ([1, 0.4], 4)", "heat = 0.5"],
  ],
};

const WOLVES = {
  title: "wolves in the changelog",
  code: file("wolves in the changelog", [176, "a minor", 0.5, "i5 | iv5 | VI5 | VII5"], [3, 0.45], ["3/4", 0.4],
    band("8:2/3 7:2/3 5:2/3 8:2/3 7:2/3 5:2/3 | 8:2/3 6:2/3 4:2/3 8:2/3 6:2/3 4:2/3 | 10:2/3 8:2/3 6:2/3 10:2/3 8:2/3 6:2/3 | 9:2/3 7:2/3 4:2/3 9:2/3 7:2/3 9:2/3", "5:4 | 6:4 | 8:4 | 7:4", "i5 | iv5 | VI5 | VII5")),
  edits: [
    [4, "tracks, going round the house"],
    [4, "they howl. it is only one of them", "const wolf = scream(\"howl\", { octave: 4 })\n  .plays`5:6>-3 -:2 | -:4 | 8:4>-7`", "+right", "heat = 0.6"],
    [4, "!pack", "+wall low beat", "beat.kick: X-X-X-X-X-X-X-X-", "-wolf", "heat = 1"],
    [4, "they learn a hymn", "left.plays: 8:4 | 11:3 10:1 | 10:4 | 9:4", "right.plays: 5:4 | 8:4 | 6:4 | 7:4", "const cry = scream(\"shriek\")\n  .plays`-:2 8:2 | 6:4 | -:2 8:2 | 7:4>-5`"],
    [4, "gallop", "beat.kick: X-xxX-xxX-xxX-xx", "beat.snare: ----X-------X---", "beat.ride: x-x-x-x-x-x-x-x-", "low.strums: x-xxx-xxx-xxx-xx", "wall.strums: x-xxx-xxx-xxx-xx", "-cry"],
    [4, "folk tune with blood on its sleeve", "left.plays: 8:1 7:1 8:1 10:1 | 11:1 10:1 8:2 | 10:1 8:1 10:1 13:1 | 12:1 11:1 9:2", "left.tremolo: (4)"],
    [4, "teeth", "~wall.strums", "beat.kick: X-X-X-X-X-X-X-X-", "beat.snare: -x-x-x-x-x-x-x-x", "beat.ride: x---x---x---x---", "low.strums: x-x-x-x-x-x-x-x-", "+cry"],
    [4, "clearing", "-beat wall low cry right", "left = nylon({ octave: 3 })", "~left.tremolo", "left.plays: 1:1/2 5:1/2 8:1/2 5:1/2 10:1 8:1 | 4:1/2 8:1/2 11:1/2 8:1/2 13:1 11:1 | 6,:1/2 3:1/2 6:1/2 3:1/2 8:1 6:1 | 0:1/2 4:1/2 7:1/2 4:1/2 9:1 7:1", "heat = 0.42"],
    [4, "a flute made of something", "const bone = shakuhachi({ octave: 4 })\n  .plays`8:3 7:1 | 8:4 | 10:3 8:1 | 7:4`\n  .means(\"aches\")"],
    [4, "low drum, under the snow", "beat.floor: X-----x-X-------", "+low.chords low.roots", "low.strums: x---------------", "heat = 0.5"],
    [2, "they have heard us", "beat.floor: X-x-X-x-X-x-X-x-", "-bone", "+wolf", "wolf.plays: 8:8>-5", "heat = 0.45"],
    [1, "run", "beat.floor: xxxxxxxxxxxxxxxx", "-left wolf"],
    [1, "do not", "-beat low", "hush(2)", "+wolf", "wolf.plays: 5:4>-7"],
    [4, "!run", "-wolf", "left = guitar(\"black\", { pan: -0.75 })", "+left right wall low beat cry", "left.tremolo: (4)", "~beat.floor", "low.strums: x-x-x-x-x-x-x-x-", "left.plays: 8:1 7:1 8:1 10:1 | 11:1 10:1 8:2 | 10:1 8:1 10:1 13:1 | 12:1 11:1 9:2", "heat = 1", "bpm = 192"],
    [4, "hymn above, hunt below", "const star = guitar(\"lead\")\n  .plays`15:4 | 18:3 17:1 | 17:4 | 16:4`\n  .means(\"sings\")"],
    [4, "round the house again, faster", "left.plays: 8:2/3 7:2/3 5:2/3 8:2/3 7:2/3 5:2/3 | 8:2/3 6:2/3 4:2/3 8:2/3 6:2/3 4:2/3 | 10:2/3 8:2/3 6:2/3 10:2/3 8:2/3 6:2/3 | 9:2/3 7:2/3 4:2/3 9:2/3 7:2/3 9:2/3", "beat.bell: x---x---x---x---"],
    [8, "one long note. they sit down around it", "bpm = 140", "beat.kick: X-----X---------", "beat.snare: --------X-------", "left.plays: 8:4 | 11:3 10:1 | 10:4 | 9:4", "-cry", "+wolf", "wolf.plays: -:8 | 8:8>-5"],
    [4, "tracks", "-beat low wall right star wolf", "left.plays: 8:2/3 7:2/3 5:2/3 8:2/3 7:2/3 5:2/3 | 8:2/3 6:2/3 4:2/3 8:2/3 6:2/3 4:2/3 | 10:2/3 8:2/3 6:2/3 10:2/3 8:2/3 6:2/3 | 9:2/3 7:2/3 4:2/3 9:2/3 7:2/3 9:2/3", "heat = 0.5"],
    [4, "and new snow on them", "left.filter: ([1, 0.3], 4)", "heat = 0.4"],
  ],
};

const ORPHAN = {
  title: "orphaned process",
  code: file("orphaned process", [196, "f# phrygian", 0.55, "i5 | II5 | i5 | vii5"], [1.4, 0.25], ["1/2", 0.35],
    band("1+4:2 2+5:2 | 1+4:2 5+8:2 | 1+4:2 2+5:2 | 4+7:2 3+6:2", "8:4 | 9:4 | 8:4 | 7:4", "i5 | II5 | i5 | vii5", { kit: "metal" })),
  edits: [
    [4, "fourths. nothing resolves them"],
    [4, "!parent not found", "+right wall low beat", "heat = 1"],
    [4, "it calls for it anyway", "const cry = scream(\"shriek\")\n  .plays`8:2 -:2 | 9:3 -:1 | 8:2 -:2 | 7:4>-8`"],
    [4, "odd one out: three against the four", "left.plays: 1+4:3/2 2+5:3/2 5+8:1 | 1+4:3/2 2+5:3/2 4+7:1", "beat.ride: x--x--x--x--x--x"],
    [4, "chugging, like a disk", "wall = guitar(\"thall\")", "wall.strums: xxxx--xx--xxxx--", "beat.kick: xxxx--xx--xxxx--", "beat.snare: --------X-------", "-beat.ride", "beat.china: x---x---x---x---", "-cry", "heat = 0.92"],
    [4, "top string alone against it", "left.plays: 12:3 13:1 | 12:4 | 11:3 9:1 | 8:4", "right.plays: 8:4 | 9:4 | 8:4 | 7:4"],
    [4, "blast through the disk", "~wall.strums", "wall = guitar(\"wall\")", "-beat.china", "beat.kick: X-X-X-X-X-X-X-X-", "beat.snare: -x-x-x-x-x-x-x-x", "beat.bell: x---x---x---x---", "+cry", "heat = 1"],
    [4, "zombie", "-beat right wall left cry", "low.strums: x-----------x---", "const hum = drone({ octave: 2 })\n  .plays`1:16`", "heat = 0.42"],
    [4, "somebody whispers its id", "const hag = witch({ octave: 3 })\n  .plays`-:2 1:2 | 2:3 -:1 | -:2 1:2 | 0:4`", "const bow = strings(\"cello\")\n  .plays`5:4 | 6:4 | 5:4 | 4:4`\n  .means(\"aches\")"],
    [4, "a clean guitar tries to adopt it", "const kind = clean({ octave: 4 })\n  .plays`5:1 8:1 9:1 8:1 | 6:1 9:1 11:1 9:1 | 5:1 8:1 12:1 8:1 | 4:1 7:1 9:1 7:1`", "-hag"],
    [2, "signal", "beat.ride: x---x---x---x---", "-bow", "heat = 0.45", "beat.kick: X-------X-------"],
    [1, "signal!", "-beat.kick beat.ride", "beat.snare: x-x-x-x-xxxxxxxx", "-kind"],
    [1, "ignored", "-beat hum low", "hush(3)"],
    [4, "!it respawns", "+left right wall low beat cry", "-beat.china beat.ride", "low.strums: x-x-x-x-x-x-x-x-", "beat.kick: X-X-X-X-X-X-X-X-", "beat.snare: -x-x-x-x-x-x-x-x", "left.plays: 12:3 13:1 | 12:4 | 11:3 9:1 | 8:4", "heat = 1"],
    [4, "a semitone up. nobody asked it to", "key = \"g phrygian\"", "const star = guitar(\"lead\")\n  .plays`15:4 | 16:4 | 19:3 16:1 | 14:4`\n  .means(\"sings\")"],
    [4, "and again", "key = \"g# phrygian\"", "beat.kick: xxxxxxxxxxxxxxxx"],
    [4, "disk and choir", "const saints = voice(\"ah\", { choir: true, octave: 3 })\n  .chords`i | II | i | vii`", "wall = guitar(\"thall\")", "wall.strums: xxxx--xx--xxxx--", "beat.kick: xxxx--xx--xxxx--", "beat.snare: --------X-------", "beat.china: x---x---x---x---", "-beat.bell"],
    [8, "let it run in the background", "bpm = 130", "~wall.strums", "wall = guitar(\"wall\")", "beat.kick: X-------X-x-----", "key = \"f# phrygian\"", "-cry"],
    [4, "exit code zero", "-beat low wall right star", "heat = 0.5", "left.plays: 1+4:2 2+5:2 | 1+4:2 5+8:2 | 1+4:2 2+5:2 | 4+7:2 3+6:2"],
    [4, "nobody there to read it", "-saints", "left.filter: ([0.9, 0.3], 4)", "heat = 0.4"],
  ],
};

const SUN = {
  title: "kill the sun",
  code: file("kill the sun", [212, "c minor", 0.6, "i5 | i5 | III5 | iv5"], [1.6, 0.25], ["1/4", 0.3],
    band("8:3/2 8:1/2 7:2 | 8:3/2 10:1/2 8:2 | 10:3/2 10:1/2 12:2 | 11:3/2 10:1/2 8:2", "5:4 | 5:4 | 7:4 | 6:4", "i5 | i5 | III5 | iv5")),
  edits: [
    [2, "sunrise", "heat = 0.45"],
    [2, "somebody counts to four", "beat.hat: X---X---X---X---"],
    [4, "!no", "-beat.hat", "+right wall low beat.kick beat.snare beat.ride beat.crash", "heat = 1"],
    [4, "he has been saving this up", "const cry = scream(\"shriek\")\n  .plays`8:4 | 10:2 9:2 | 8:3 -:1 | 11:4>-10`"],
    [4, "same riff, a fourth above", "left.plays: 11:3/2 11:1/2 10:2 | 11:3/2 13:1/2 11:2 | 13:3/2 13:1/2 15:2 | 14:3/2 13:1/2 12:2", "right.plays: 8:4 | 8:4 | 10:4 | 9:4", "way: iv5 | iv5 | VI5 | v5", "wall.chords: iv5 | iv5 | VI5 | v5", "low.chords: iv5 | iv5 | VI5 | v5"],
    [4, "home, but the feet do not stop", "way: i5 | i5 | III5 | iv5", "wall.chords: i5 | i5 | III5 | iv5", "low.chords: i5 | i5 | III5 | iv5", "left.plays: 8:3/2 8:1/2 7:2 | 8:3/2 10:1/2 8:2 | 10:3/2 10:1/2 12:2 | 11:3/2 10:1/2 8:2", "right.plays: 5:4 | 5:4 | 7:4 | 6:4", "beat.kick: xxxxxxxxxxxxxxxx", "beat.snare: --X---X---X---X-", "beat.ride: x-x-x-x-x-x-x-x-"],
    [4, "thrash it. two minutes of 1987", "wall.strums: x-xxx-xxx-xxx-xx", "beat.kick: X---X---X---X---", "beat.snare: --X---X---X---X-", "left.plays: 1:1/2 1:1/2 2:1/2 1:1/2 3:1/2 1:1/2 5:1 | 1:1/2 1:1/2 2:1/2 1:1/2 8:1/2 7:1/2 5:1 | 3:1/2 3:1/2 4:1/2 3:1/2 5:1/2 3:1/2 7:1 | 4:1/2 4:1/2 5:1/2 4:1/2 6:1/2 5:1/2 4:1", "heat = 0.92"],
    [4, "solo. as many notes as will fit", "const star = guitar(\"lead\", { octave: 4 })\n  .plays`8:1/2 10:1/2 12:1/2 10:1/2 8:1/2 7:1/2 8:1/2 5:1/2 | 7:1/2 8:1/2 10:1/2 8:1/2 7:1/2 5:1/2 4:1/2 3:1/2 | 5:1/2 7:1/2 10:1/2 12:1/2 14:1 12:1 | 11:1/2 9:1/2 8:1/2 6:1/2 4:2`\n  .means(\"shines\")", "-cry"],
    [2, "eclipse", "-wall beat star low right", "left.plays: 8:8", "heat = 0.5", "~wall.strums"],
    [2, "corona", "left.filter: ([0.8, 0.25], 2)", "beat.floor: X---------------"],
    [4, "dark. organ. nobody moves", "-left beat", "~left.filter", "const pipes = organ(\"full\", { octave: 3 })\n  .chords`i | i | III | iv`", "heat = 0.42", "bpm = 150"],
    [4, "they built this for it", "const nuns = voice(\"oh\", { choir: true, octave: 4 })\n  .plays`5:4 | 5:4 | 7:4 | 6:4`", "beat.floor: X-------x-------"],
    [1, "a match", "bpm = 212", "-pipes nuns", "beat.floor: x-x-x-x-xxxxxxxx", "heat = 0.45"],
    [1, "out", "-beat", "hush(2)"],
    [4, "!kill it again", "+left right wall low beat cry", "~beat.floor", "-beat.hat", "beat.kick: X-X-X-X-X-X-X-X-", "beat.snare: -x-x-x-x-x-x-x-x", "beat.ride: x---x---x---x---", "left.plays: 8:3/2 8:1/2 7:2 | 8:3/2 10:1/2 8:2 | 10:3/2 10:1/2 12:2 | 11:3/2 10:1/2 8:2", "heat = 1"],
    [4, "the choir did not leave", "+nuns pipes"],
    [4, "a fourth above, and the organ with it", "left.plays: 11:3/2 11:1/2 10:2 | 11:3/2 13:1/2 11:2 | 13:3/2 13:1/2 15:2 | 14:3/2 13:1/2 12:2", "right.plays: 8:4 | 8:4 | 10:4 | 9:4", "way: iv5 | iv5 | VI5 | v5", "wall.chords: iv5 | iv5 | VI5 | v5", "low.chords: iv5 | iv5 | VI5 | v5", "pipes.chords: iv | iv | VI | v", "nuns.plays: 8:4 | 8:4 | 10:4 | 9:4"],
    [4, "home. everything you have", "way: i5 | i5 | III5 | iv5", "wall.chords: i5 | i5 | III5 | iv5", "low.chords: i5 | i5 | III5 | iv5", "pipes.chords: i | i | III | iv", "nuns.plays: 5:4 | 5:4 | 7:4 | 6:4", "left.plays: 12:3/2 12:1/2 14:2 | 12:3/2 14:1/2 12:2 | 14:3/2 14:1/2 17:2 | 15:3/2 13:1/2 11:2", "right.plays: 8:4 | 8:4 | 10:4 | 9:4", "beat.bell: x---x---x---x---"],
    [8, "bury it", "bpm = 140", "beat.kick: X-----X---X-----", "beat.snare: --------X-------", "left.plays: 8:3/2 8:1/2 7:2 | 8:3/2 10:1/2 8:2 | 10:3/2 10:1/2 12:2 | 11:3/2 10:1/2 8:2", "right.plays: 5:4 | 5:4 | 7:4 | 6:4", "-cry"],
    [4, "organ, until the pedal is let go", "-left right wall low beat nuns", "heat = 0.45", "pipes.filter: ([1, 0.3], 4)"],
  ],
};

const SNOW = {
  title: "snow, uncommitted",
  code: file("snow, uncommitted", [158, "b minor", 0.42, "i | III | VII | iv"], [4.6, 0.45], ["3/4", 0.45], `
const string = clean({ octave: 3 })
  .chords\`i9 | III | VII | iv7\`
  .arp(1/2, [0, 2, 3, 2, 1, 2, 3, 2])

const left = guitar("cold", { pan: -0.8 })
//.plays\`8:4 | 10:4 | 9:4 | 8:3 6:1\`
//.tremolo(4)

const right = guitar("ember", { pan: 0.8 })
//.plays\`5:4 | 7:4 | 7:4 | 6:4\`
//.tremolo(4)

const wall = guitar("hollow")
//.chords\`i5 | III5 | VII5 | iv5\`

const low = bass({ grit: 0.3 })
//.chords\`i5 | III5 | VII5 | iv5\`
//.roots()

const beat = drums("hall")
//.kick\`X---------X----- X-----X---X-----\`
//.snare\`--------X-------\`
//.ride\`x---x---x---x---\`
//.crash\`X--------------- ---------------- ---------------- ----------------\``),
  edits: [
    [8, "nothing has happened to it yet"],
    [4, "first step", "+low", "beat.ride: x---x---x---x---", "heat = 0.5"],
    [4, "!the whole field, slowly", "+left right wall beat", "heat = 0.95"],
    [4, "a voice from the treeline", "const cry = scream(\"howl\", { octave: 4 })\n  .plays`8:6>-3 -:2 | -:4 | 7:4>-5`"],
    [4, "tune turns its face up", "left.plays: 12:4 | 10:3 9:1 | 11:4 | 10:2 8:2", "right.plays: 8:4 | 7:4 | 9:4 | 8:4"],
    [4, "the drummer starts to run, the guitars do not", "beat.kick: X-X-X-X-X-X-X-X-", "beat.snare: -x-x-x-x-x-x-x-x", "heat = 1"],
    [4, "nobody can tell how long this lasts", "wall.tremolo: (4)", "-cry", "left.plays: 8:4 | 10:4 | 9:4 | 8:3 6:1", "right.plays: 5:4 | 7:4 | 7:4 | 6:4"],
    [4, "saws under the snow, very quiet, you will feel it", "const under = haze(\"strings\", { octave: 3 })\n  .chords`i | III | VII | iv`", "beat.bell: x---x---x---x---"],
    [8, "stop. listen. it makes a sound", "-left right wall low beat", "heat = 0.36", "-under.chords"],
    [4, "a piano a long way off", "const keys = piano({ octave: 5 })\n  .plays`5:2 8:2 | 7:3 5:1 | 4:2 7:2 | 6:4`", "string.filter: (0.6)"],
    [4, "a violin a little nearer", "const bow = violin({ octave: 4 })\n  .plays`8:4 | 10:4 | 9:4 | 8:3 6:1`\n  .means(\"aches\")", "+low", "heat = 0.45"],
    [2, "wind", "beat.ride: x-x-x-x-x-x-x-x-", "beat.tom: x---x---x---x---", "-keys", "heat = 0.45"],
    [1, "wind!", "-beat.ride", "beat.snare: xxxxxxxxxxxxxxxx", "beat.tom: X---X---X---X---"],
    [1, "white", "-beat low string bow", "hush(2)"],
    [4, "!everything is covered", "+left right wall low under string beat", "~beat.tom", "beat.kick: X-X-X-X-X-X-X-X-", "beat.snare: -x-x-x-x-x-x-x-x", "beat.ride: x---x---x---x---", "~string.filter", "heat = 1", "bpm = 172"],
    [4, "she goes on playing in it", "+bow", "bow = strings(\"violin\", { octave: 5 })", "bow.means: (\"sings\")"],
    [4, "tune turns its face up again", "left.plays: 12:4 | 10:3 9:1 | 11:4 | 10:2 8:2", "right.plays: 8:4 | 7:4 | 9:4 | 8:4", "+cry"],
    [4, "chords go somewhere they have not been", "way: VI | VII | i | III", "wall.chords: VI5 | VII5 | i5 | III5", "low.chords: VI5 | VII5 | i5 | III5", "under.chords: VI | VII | i | III", "string.chords: VI7 | VII | i9 | III", "left.plays: 10:4 | 9:3 8:1 | 8:4 | 7:4", "right.plays: 6:4 | 7:4 | 5:4 | 5:4", "bow.plays: 10:4 | 11:4 | 12:4 | 14:4"],
    [8, "and slowly down", "bpm = 140", "beat.kick: X---------X-----", "beat.snare: --------X-------", "-cry", "way: i | III | VII | iv", "wall.chords: i5 | III5 | VII5 | iv5", "low.chords: i5 | III5 | VII5 | iv5", "under.chords: i | III | VII | iv", "string.chords: i9 | III | VII | iv7", "left.plays: 8:4 | 10:4 | 9:4 | 8:3 6:1", "right.plays: 5:4 | 7:4 | 7:4 | 6:4", "bow.plays: 8:4 | 10:4 | 9:4 | 8:3 6:1", "heat = 0.95"],
    [4, "your own footprints", "-left right wall low beat under bow", "heat = 0.4"],
    [4, "gone by morning", "string.filter: ([1, 0.35], 4)", "heat = 0.36"],
  ],
};

const HEAP = {
  title: "heap of bones",
  code: file("heap of bones", [182, "g harmonic", 0.55, "i | V | VI | iv"], [3.2, 0.4], ["1/2", 0.35], `
const pipes = organ("full", { octave: 3 })
  .plays\`1+5+8:2 7:1 8:1 | 5+7+9:4 | 6+8+10:2 9:1 8:1 | 4+6+8:4\`

const left = guitar("black", { pan: -0.75 })
//.plays\`8:2 7:1 8:1 | 9:2 7:2 | 10:2 9:1 8:1 | 8:2 6:2\`
//.tremolo(4)

const right = guitar("cold", { pan: 0.75 })
//.plays\`5:4 | 5:4 | 6:4 | 4:4\`
//.tremolo(4)

const wall = guitar("wall")
//.chords\`i5 | V5 | VI5 | iv5\`
//.tremolo(4)

const low = bass()
//.chords\`i5 | V5 | VI5 | iv5\`
//.roots()
//.strums\`x-x-x-x-x-x-x-x-\`

const beat = drums("blast")
//.kick\`X-X-X-X-X-X-X-X-\`
//.snare\`-x-x-x-x-x-x-x-x\`
//.ride\`x---x---x---x---\`
//.crash\`X--------------- ---------------- ---------------- ----------------\``),
  edits: [
    [4, "the organist has been dead for years"],
    [4, "he brought a drum", "beat.floor: X---X---X---X-x-", "heat = 0.6"],
    [4, "!and friends", "~beat.floor", "+left right wall low beat", "-pipes", "heat = 1"],
    [4, "pipes push through the wall", "+pipes"],
    [4, "sermon", "const priest = scream(\"growl\")\n  .plays`1:3 -:1 | 2:4 | 1:2 3:2 | 1:4>-5`", "beat.kick: xxxxxxxxxxxxxxxx", "beat.snare: --------X-------", "beat.ride: x-------x-------", "-pipes"],
    [4, "fugue, more or less", "left.plays: 8:1/2 9:1/2 10:1/2 9:1/2 8:1/2 7:1/2 8:1 | 9:1/2 10:1/2 11:1/2 9:1/2 7:1/2 8:1/2 9:1 | 10:1/2 11:1/2 12:1/2 10:1/2 8:1/2 9:1/2 10:1 | 8:1/2 9:1/2 10:1/2 8:1/2 6:1/2 7:1/2 8:1", "right.plays: 3:4 | 2:4 | 8:4 | 6:4"],
    [4, "blast under the fugue", "beat.kick: X-X-X-X-X-X-X-X-", "beat.snare: -x-x-x-x-x-x-x-x", "beat.ride: x---x---x---x---", "-priest", "+pipes"],
    [4, "crypt", "-left right wall low beat pipes", "const harps = harpsichord({ octave: 4 })\n  .chords`i | V | VI | iv`\n  .arp(1/2, [0, 1, 2, 3, 2, 1, 2, 1])", "heat = 0.42"],
    [4, "a woman carved in the lid", "const her = singer(\"soprano\", { octave: 4 })\n  .plays`5:4 | 7:3 5:1 | 8:4 | 6:4`\n  .means(\"aches\")"],
    [4, "she sits up", "her.plays: 8:4 | 9:3 7:1 | 10:4 | 8:4", "beat.floor: X-------x-------", "heat = 0.48"],
    [2, "knocking", "beat.floor: X-x-X-x-X-x-X-x-", "-her", "heat = 0.45"],
    [1, "from inside", "beat.floor: xxxxxxxxxxxxxxxx", "-harps"],
    [1, "ssh", "-beat", "hush(2)"],
    [4, "!all the lids", "~beat.floor", "+left right wall low beat pipes her", "left.plays: 8:2 7:1 8:1 | 9:2 7:2 | 10:2 9:1 8:1 | 8:2 6:2", "right.plays: 5:4 | 5:4 | 6:4 | 4:4", "heat = 1"],
    [4, "growl and soprano. the usual arrangement", "+priest", "beat.bell: x---x---x---x---"],
    [4, "fugue on top of that. he always wanted to", "left.plays: 8:1/2 9:1/2 10:1/2 9:1/2 8:1/2 7:1/2 8:1 | 9:1/2 10:1/2 11:1/2 9:1/2 7:1/2 8:1/2 9:1 | 10:1/2 11:1/2 12:1/2 10:1/2 8:1/2 9:1/2 10:1 | 8:1/2 9:1/2 10:1/2 8:1/2 6:1/2 7:1/2 8:1", "right.plays: 3:4 | 2:4 | 8:4 | 6:4", "beat.kick: xxxxxxxxxxxxxxxx"],
    [4, "march them back", "beat.kick: X---X---X---X---", "beat.snare: ----X--o----X-oo", "bpm = 150", "left.plays: 8:2 7:1 8:1 | 9:2 7:2 | 10:2 9:1 8:1 | 8:2 6:2", "low.strums: x---x---x---x---"],
    [4, "lids", "-beat low wall right priest", "heat = 0.55"],
    [4, "he plays on. he has the time", "-left her", "heat = 0.4", "bpm = 120"],
  ],
};

const CATHEDRAL = {
  title: "no such cathedral",
  code: file("no such cathedral", [168, "eb minor", 0.5, "i5 | i5 | VI5 | III5"], [5.2, 0.45], ["3/4", 0.4],
    band("8:3 9:1 | 10:2 9:2 | 8:3 6:1 | 7:4", "3:4 | 5:4 | 6:4 | 5:4", "i5 | i5 | VI5 | III5", { kit: "hall" })),
  edits: [
    [4, "a guitar where the altar would be"],
    [4, "bells for it", "const tower = churchbell({ octave: 3 })\n  .plays`1:8 | 5:8`", "+right", "heat = 0.58"],
    [4, "!walls go up in one night", "+wall low beat", "heat = 1"],
    [4, "choir, behind it, no words", "const nuns = choir({ octave: 3 })\n  .chords`i | i | VI | III`"],
    [4, "gargoyle", "const cry = scream(\"fry\")\n  .plays`5:4 | 6:2 5:2 | 8:4 | 7:4>-5`"],
    [4, "minor thirds, like stairs without a rail", "wall.chords: i5 | III5 | v5 | VII5", "way: i5 | III5 | v5 | VII5", "low.chords: i5 | III5 | v5 | VII5", "nuns.chords: i | III | v | VII", "left.plays: 8:4 | 10:4 | 12:4 | 14:4", "right.plays: 5:4 | 7:4 | 9:4 | 11:4", "-cry"],
    [8, "at the top it is only slow", "way: i5 | i5 | VI5 | III5", "wall.chords: i5 | i5 | VI5 | III5", "low.chords: i5 | i5 | VI5 | III5", "nuns.chords: i | i | VI | III", "left.plays: 15:4 | 15:2 14:2 | 12:4 | 10:4", "right.plays: 8:4 | 8:4 | 10:4 | 7:4", "beat.kick: X-----X-X-------", "beat.snare: --------X-------", "low.strums: x---x---x---x---", "heat = 0.95"],
    [4, "roof missing. stars", "-beat wall low left right nuns", "~tower", "const glass = bell(\"glass\", { octave: 5 })\n  .plays`8:2 5:2 | 7:2 5:2 | 6:2 10:2 | 9:4`", "heat = 0.38"],
    [4, "one voice where there were forty", "const one = singer(\"alto\", { octave: 3 })\n  .plays`8:3 9:1 | 10:2 9:2 | 8:3 6:1 | 7:4`\n  .means(\"sings\")"],
    [4, "low string, bowed", "const deep = strings(\"contrabass\", { octave: 2 })\n  .plays`1:8 | -1:4 | 3:4`", "-glass", "heat = 0.45"],
    [2, "hammering", "beat.snare: x-------x-------", "beat.floor: X---X---X---X---", "-one", "heat = 0.45"],
    [1, "hammering", "beat.snare: x-x-x-x-xxxxxxxx", "-deep"],
    [1, "no such file", "-beat", "hush(2)"],
    [4, "!it is there anyway", "+left right wall low beat nuns", "~beat.floor", "beat.kick: X-X-X-X-X-X-X-X-", "beat.snare: -x-x-x-x-x-x-x-x", "low.strums: x-x-x-x-x-x-x-x-", "left.plays: 8:3 9:1 | 10:2 9:2 | 8:3 6:1 | 7:4", "right.plays: 3:4 | 5:4 | 6:4 | 5:4", "heat = 1", "bpm = 180"],
    [4, "gargoyles", "+cry", "const cry2 = scream(\"growl\", { id: 7 })\n  .plays`-:4 | 1:3 -:1 | -:4 | 3:4>-5`"],
    [4, "bells, but fast", "const tower = tubular({ octave: 4 })\n  .plays`8:2 5:2 | 8:2 9:2 | 10:2 6:2 | 7:4`", "beat.bell: x---x---x---x---"],
    [4, "stairs again. this time with a light", "way: i5 | III5 | v5 | VII5", "wall.chords: i5 | III5 | v5 | VII5", "low.chords: i5 | III5 | v5 | VII5", "nuns.chords: i | III | v | VII", "left.plays: 8:4 | 10:4 | 12:4 | 14:4", "right.plays: 5:4 | 7:4 | 9:4 | 11:4", "-tower"],
    [8, "and there it stands", "way: i5 | i5 | VI5 | III5", "wall.chords: i5 | i5 | VI5 | III5", "low.chords: i5 | i5 | VI5 | III5", "nuns.chords: i | i | VI | III", "left.plays: 15:4 | 15:2 14:2 | 12:4 | 10:4", "right.plays: 8:4 | 8:4 | 10:4 | 7:4", "bpm = 140", "beat.kick: X-----X-X-------", "beat.snare: --------X-------", "-cry cry2", "+tower"],
    [4, "mist", "-beat wall low right tower", "heat = 0.5"],
    [4, "a field", "-left", "nuns.filter: ([0.8, 0.25], 4)", "heat = 0.38"],
  ],
};

export default genre("black metal", [FROST, CONFIG, WOLVES, ORPHAN, SUN, SNOW, HEAP, CATHEDRAL], {
  master: { loud: 0.5, top: -2 },
  house: {
    drums: { level: -5, press: 0.1, room: -24 }, "drums metal": { level: -5, press: 0.15, room: -20 }, "drums hall": { level: -4, press: 0.1, room: -26 },
    guitar: { level: -5, octave: 3, room: -14, cut: 110 }, "guitar cold": { level: -6, octave: 3, room: -14, cut: 110 }, "guitar wall": { level: -9, octave: 2, room: -18, cut: 90 }, "guitar thall": { level: -6, octave: 2, room: -22 }, "guitar hollow": { level: -8, octave: 2, room: -12, cut: 80 },
    "guitar ember": { level: -5, octave: 3, room: -10, cut: 100 }, "guitar lead": { level: -8, octave: 3, room: -8, echo: -14 },
    bass: { level: -7, octave: 2, grit: 0.5, duck: { by: "kick", under: 120, much: 0.5 } },
    scream: { level: -6, room: -10, echo: -15 }, haze: { level: -10, room: -7 }, monks: { level: -7, octave: 2, room: -7 }, piano: { level: -6, room: -8, echo: -16 }, strings: { level: -6, octave: 3, room: -7 }, violin: { level: -5, room: -6 },
    nylon: { level: -2, room: -8, echo: -18 }, shakuhachi: { level: -4, room: -6, echo: -14 }, clean: { level: -3, room: -7, echo: -14 }, drone: { level: -12, room: -10 }, witch: { level: -5 }, organ: { level: -8, room: -6 }, harpsichord: { level: -6, room: -8 },
    singer: { level: -5, room: -6, echo: -16 }, choir: { level: -8, room: -6 }, "voice ah": { level: -9, room: -6 }, "voice oh": { level: -8, room: -6 }, churchbell: { level: -8, room: -5 }, tubular: { level: -9, room: -6 }, bell: { level: -5, room: -6, echo: -12 },
  },
});
