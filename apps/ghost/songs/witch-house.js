// Witch house: eight programs, slow, cold and under one great kick.
import { file, genre } from "../program.js";

const SALT = {
  title: "salt circle",
  code: file("salt circle", [120, "f# minor", 0.55, "i | i | VI | iv"], [4.4, 0.65], ["3/4", 0.5], `
const hook = bell("glass")
  .plays\`5:2 3:1 2:1 | 1:4 | 5:2 3:1 6:1 | 5:4\`

const low = sub808({ drive: 3.4, ring: 2.1, glide: 0.13 })
//.plays\`^1:5/2! ^1:3/2! | ^1:3! ^5:1~\`

const beat = drums("dusty")
//.kick\`X---------X----- X-----------X---\`
//.snare\`--------X-------\`

const hats = drums("tight")
//.hat\`x---x---x---x-3- x---x---x-x-3-33\`

const wall = supersaw()
//.chords\`i | i | VI | iv\``),
  edits: [
    [4, "draw the circle"],
    [4, "!step inside", "+low beat hats", "heat = 0.9"],
    [4, "the wall comes up behind the kick", "+wall", "wall.filter: ([0.35, 0.8], 4)"],
    [4, "somebody breathes in the bell's rests", "const ghost = voice(\"oo\")\n  .plays`-:4 | -:2 3:1 2:1 | 1:4 | -:4`\n  .means(\"aches\")"],
    [4, "snare rolls when she turns her head", "beat.snare: --------X------- --------X---o-xx", "wall.filter: (0.8)"],
    [4, "take the bell. leave the hole", "-hook", "wall.filter: ([0.8, 0.45], 4)", "heat = 0.5"],
    [4, "bass goes looking for it", "low.plays: ^1:3/2! ^5:1/2~ ^1:2 | ^1:3/2! ^8:1/2~ ^5:2 | ^1:3/2! ^5:1/2~ ^1:2 | ^1:5/2! ^3:1/2~ ^1:1"],
    [2, "found: three notes, far off", "+hook", "hook.plays: 5:2 3:1 2:1 | 1:4", "hook.filter: ([0.4, 0.7], 2)", "-beat.kick", "heat = 0.45"],
    [1, "blow out the candle", "-beat low hats wall", "hush(1)", "~hook.filter"],
    [4, "!and it is right behind you", "+beat low hats wall ghost", "wall.filter: (1)", "hook.plays: 5:2 3:1 2:1 | 1:4 | 5:2 3:1 6:1 | 5:4", "heat = 1"],
    [4, "double the bell an octave down", "const under = bell(\"dark\", { octave: 3 })\n  .plays`5:2 3:1 2:1 | 1:4 | 5:2 3:1 6:1 | 5:4`"],
    [4, "hats get nervous", "hats.hat: x-x-x-x-x-x-3-3- x-x-x-3-x-x-6666"],
    [4, "lower the last chord. now it hurts", "way: i | i | VI | II", "wall.chords: i | i | VI | II", "hook.plays: 5:2 3:1 2:1 | 1:4 | 5:2 3:1 6:1 | 6:2 5:2"],
    [4, "leave the ghost in the hall alone", "-beat low hats wall hook under", "heat = 0.4", "ghost.plays: 5:2 3:1 2:1 | 1:4 | 5:2 3:1 6:1 | 5:4"],
    [4, "an organ, or the wind in one", "const pipe = haze(\"dark\", { octave: 3 })\n  .chords`i | i | VI | iv`", "way: i | i | VI | iv", "wall.chords: i | i | VI | iv", "-wall"],
    [2, "a heartbeat two rooms away", "beat.kick: X-----X---------", "beat.filter: ([0.2, 0.4], 2)", "heat = 0.45"],
    [2, "closer", "beat.kick: X-----X-X-----X-", "beat.filter: ([0.4, 0.6], 2)"],
    [1, "do not turn round", "-beat pipe", "hush(2)"],
    [4, "!the wall falls on everybody", "+beat low hats wall hook under", "~beat.filter", "beat.kick: X---------X---X- X-----------X---", "hook.plays: 5:2 3:1 2:1 | 1:4 | 5:2 3:1 6:1 | 5:4", "wall = supersaw({ detune: 0.85 })", "heat = 1"],
    [4, "ghost on top, she has the tune now", "-under", "ghost.up: (2)", "low.grit: (0.6)"],
    [4, "hats in sixes, like teeth", "hats.hat: x-x-6-x-x-6-x-3- 6-6-x-x-x-3-6666", "+under"],
    [4, "salt over the shoulder", "low.plays: ^1:5/2! ^1:3/2! | ^1:3! ^5:1~"],
    [4, "drums out", "-beat hats low", "heat = 0.6", "wall.filter: ([0.9, 0.3], 4)"],
    [4, "the circle is still there in the morning", "-wall ghost under pipe", "heat = 0.4"],
  ],
};

const CANDLE = {
  title: "black candle white phone",
  code: file("black candle white phone", [128, "d harmonic", 0.6, "i | iv | V | i"], [3.2, 0.5], ["1/2", 0.55], `
const box = musicbox({ octave: 5 })
  .plays\`1:1/2 3:1/2 5:1 4:1/2 3:1/2 2:1 | 4:1/2 6:1/2 8:1 6:2\`
  .then\`7:1/2 5:1/2 4:1 2:1/2 4:1/2 5:1 | 3:1 2:1 1:2\`

const low = reese({ open: 620, drive: 2.8 })
//.plays\`^1:7/2~ ^5:1/2~ | ^1:5/2 -:1/2 ^1:1\`

const beat = drums("machine")
//.kick\`X-------X--X---- X---------X-----\`
//.clap\`--------X-------\`
//.hat\`x-x-x-x-x-x-x-x- x-x-x-3-x-x-x-3-\``),
  edits: [
    [4, "the phone was already ringing"],
    [4, "!pick up", "+low beat", "heat = 0.9"],
    [4, "she says nothing, quite loudly", "const she = singer(\"soprano\", { octave: 4 })\n  .plays`5:4 | 6:4 | 5:4 | 3:4`\n  .means(\"aches\")"],
    [4, "wax on the hi-hats", "beat.hat: x-x-3-x-x-x-3-x- x-x-6-x-x-3-3-66"],
    [4, "voices off. saws, low, in the carpet", "-box she", "const wall = supersaw({ octave: 3 })\n  .chords`i | iv | V | i`\n  .filter([0.3, 0.65], 4)", "heat = 0.5"],
    [4, "box comes back missing teeth", "+box", "box.plays: 1:1/2 3:1/2 5:1 -:2 | 4:1/2 6:1/2 8:1 -:2", "box.then: 7:1/2 5:1/2 4:1 -:2 | 3:1 2:1 1:2"],
    [2, "wind the reese shut", "low.bright: (0, -1)", "beat.kick: X---X---X---X---", "heat = 0.45"],
    [1, "faster", "-low", "beat.kick: ----------------", "beat.snare: x-x-x-x-xxxx3366", "wall.filter: ([0.4, 0.8], 1)"],
    [1, "line is dead", "-beat wall", "-box.then", "hush(2)"],
    [4, "!it was calling from inside", "+beat low wall box she", "~beat.snare", "~low.bright", "~wall.filter", "wall = supersaw({ octave: 4 })", "beat.kick: X-------X--X---- X---------X--X--", "box.plays: 1:1/2 3:1/2 5:1 4:1/2 3:1/2 2:1 | 4:1/2 6:1/2 8:1 6:2", "box.then: 7:1/2 5:1/2 4:1 2:1/2 4:1/2 5:1 | 3:1 2:1 1:2", "heat = 1"],
    [4, "bass walks up the stairs", "low.plays: ^1:3/2 ^1:1/2 ^3:1~ ^5:1~ | ^1:5/2 -:1/2 ^8:1"],
    [4, "two claps. somebody else is here", "beat.clap: --------X--x---- --------X-----x-"],
    [4, "soprano takes the box's tune", "she.plays: 1:1 5:1 4:1 2:1 | 4:1 8:1 6:2 | 7:1 4:1 2:1 5:1 | 3:1 2:1 1:2", "box = musicbox({ octave: 6 })"],
    [4, "put the receiver down. listen", "-beat low wall box", "heat = 0.42"],
    [4, "a piano that has been rained on", "const keys = piano({ worn: 0.8, octave: 3 })\n  .chords`i | iv | V | i`\n  .arp(1/2, [0, 2, 1, 2, 3, 2, 1, 2])"],
    [4, "the box, from the drawer", "+box", "box = musicbox({ octave: 5 })", "box.filter: ([0.3, 0.8], 4)", "-she"],
    [2, "count the rings", "beat.rim: x---x---x---x---", "heat = 0.45"],
    [1, "count faster", "beat.rim: x-x-x-x-xxxxxxxx"],
    [1, "do not answer", "-beat keys box", "hush(3)"],
    [4, "!answer", "+beat low wall she box", "~box.filter", "beat.rim: ---------------- ------x---x-----", "low.force: (0.4)", "low = reese({ open: 900, drive: 3.6 })", "heat = 1"],
    [4, "chords climb where they used to fall", "way: i | VI | V | V", "wall.chords: i | VI | V | V", "+keys"],
    [4, "kick loses patience", "beat.kick: X--X----X--X---- X--X----X-X-X-X-", "beat.hat: x-x-x-x-x-x-x-x- x-3-x-3-x-6-6666"],
    [4, "and falls again", "way: i | iv | V | i", "wall.chords: i | iv | V | i"],
    [4, "blow it out", "-beat low keys", "heat = 0.55", "wall.filter: ([0.8, 0.3], 4)"],
    [4, "ringing", "-wall she", "heat = 0.4", "box.plays: 1:1/2 3:1/2 5:1 -:2 | -:4", "-box.then"],
  ],
};

const PROM = {
  title: "drowned prom",
  code: file("drowned prom", [106, "a minor", 0.5, "VI | iv | i | i"], [5.6, 0.7], ["3/2", 0.5], `
const keys = epiano({ octave: 3 })
  .chords\`VI7 | iv7 | i7 | i9\`

const slow = voice("ah", { octave: 3 })
  .plays\`5:3 3:1 | 6:2 4:2 | 5:3 3:1 | 2:2 1:2\`
  .means("sings")

const low = sub808({ drive: 1.6, ring: 2.6 })
//.plays\`^1:5/2 -:1/2 ^1:1 | ^1:7/2 ^5:1/2~\`

const beat = drums("wide")
//.kick\`X-----------X--- X-------X-------\`
//.snare\`--------X-------\`

const hats = drums("tight")
//.hat\`x-o-x-o-x-o-x-3- x-o-x-o-x-o-3-3-\``),
  edits: [
    [4, "last dance, eleven feet down"],
    [4, "!the bass finds the floor", "+low beat", "heat = 0.5"],
    [4, "hats like bubbles", "+hats"],
    [4, "the wall, seen through water", "const wall = supersaw()\n  .chords`VI | iv | i | i`\n  .filter([0.25, 0.7], 8)"],
    [4, "a second voice, she had a date", "const her = voice(\"oo\", { octave: 4 })\n  .plays`-:4 | 8:3 6:1 | -:4 | 9:2 8:2`\n  .means(\"aches\")", "wall.filter: (0.7)"],
    [4, "he stops singing. she does not", "-slow keys", "heat = 0.5"],
    [2, "balloons", "hats.hat: x-3-x-3-x-3-x-3-", "-beat.kick low", "wall.filter: ([0.7, 0.35], 2)", "heat = 0.45"],
    [2, "hold your breath", "-hats beat wall", "hush(3)"],
    [4, "!king and queen", "+beat low hats wall her slow keys", "~wall.filter", "beat.kick: X-----X-----X--- X-------X-----X-", "heat = 1"],
    [4, "808 slides between the tables", "low.plays: ^1:5/2! ^1:1/2! ^5:1~ | ^1:5/2! ^8:3/2~"],
    [4, "a slow bell from the gym clock", "const clock = bell(\"dark\")\n  .plays`1:1 5:1 8:2 | 1:1 4:1 6:2`"],
    [4, "clock runs twice as fast", "clock.fast: (2)", "beat.clap: --------X-------"],
    [4, "everybody sits down", "-beat low hats wall clock slow", "heat = 0.4"],
    [4, "tape of a tape of a slow dance", "bpm = 88", "-her", "keys.filter: ([0.6, 0.35], 4)"],
    [4, "he remembers the words", "+slow", "slow.plays: 3:3 5:1 | 4:2 6:2 | 8:3 7:1 | 5:4", "bpm = 96"],
    [2, "someone turns the pump on", "bpm = 106", "beat.kick: X---X---X---X---", "beat.filter: ([0.25, 0.5], 2)", "heat = 0.45"],
    [1, "turn it off", "-beat keys", "hush(2)"],
    [4, "!water comes in", "+beat low hats wall her keys clock", "~beat.filter", "~keys.filter", "~clock.fast", "beat.kick: X-----X-----X--- X-------X-----X-", "wall = supersaw({ detune: 0.9 })", "heat = 1"],
    [4, "hats swim", "hats.hat: x-x-3-x-x-x-6-x- x-x-3-x-6-6-3333"],
    [4, "both of them, one tune", "her.plays: 5:3 7:1 | 6:2 8:2 | 10:3 9:1 | 7:4", "low.grit: (0.6)"],
    [4, "clock doubles again", "clock.fast: (2)"],
    [4, "lights off", "-beat hats low", "heat = 0.6", "wall.filter: ([0.8, 0.25], 4)"],
    [4, "her shoes float", "-wall clock slow", "heat = 0.38"],
  ],
};

const TEETH = {
  title: "teeth under the pillow",
  code: file("teeth under the pillow", [134, "e phrygian", 0.6, "i | i | II | i"], [2.6, 0.55], ["3/4", 0.55], `
const pipe = tonewheels({ octave: 3 })
  .plays\`1:3/2 2:1/2 1:2 | 5:3/2 4:1/2 2:2\`
  .then\`1:3/2 2:1/2 1:2 | 4:1 2:1 1:2\`

const low = sub808({ drive: 5, ring: 1.5, grit: 1.6 })
//.plays\`^1:3/2! ^1:5/2! | ^1:1/2! ^1:3! ^5:1/2~\`

const beat = drums("dusty")
//.kick\`X-----X--------- X-X-----------X-\`
//.clap\`--------X-------\`

const hats = drums("tight")
//.hat\`x-x-x-x-x-x-x-x- x-x-x-x-3-3-3-3-\``),
  edits: [
    [4, "count them"],
    [4, "!thirty two, like it should be", "+low beat hats", "heat = 0.92"],
    [4, "somebody whispers the count", "const hag = witch({ octave: 4 })\n  .plays`-:2 1:2 | -:4 | -:2 2:2 | -:3 1:1`"],
    [4, "808 bites on the flat second", "low.plays: ^1:3/2! ^1:5/2! | ^1:1/2! ^1:2! ^2:1 ^1:1/2~"],
    [4, "wall. low ceiling", "const wall = supersaw({ octave: 3 })\n  .chords`i | i | II | i`\n  .filter([0.3, 0.75], 4)"],
    [4, "pipe goes to bed, hag stays up", "-pipe", "heat = 0.5", "hats.hat: x-x-x-3-x-x-x-3- x-x-6-x-3-3-6666"],
    [4, "plucked thing in the wall", "const wire = pluck({ octave: 4 })\n  .plays`1:3/4 2:3/4 5:1/2 4:3/4 2:3/4 1:1/2`"],
    [2, "floor gone", "-low beat.kick", "wire.filter: ([1, 0.4], 2)", "heat = 0.45"],
    [1, "a tooth drops", "-beat hats wall hag", "beat.rim: x---------------", "hush(1)"],
    [4, "!bite", "+low beat hats wall hag pipe", "~wire.filter", "~wall.filter", "beat.rim: ---------------- ---x--x---------", "beat.kick: X-----X----X---- X-X-----------X-", "wall = supersaw({ octave: 4 })", "heat = 1"],
    [4, "chew", "beat.kick: X-X---X----X---- X-X---X-X-----X-", "low.grit: (0.5)"],
    [4, "pipe up an octave, screaming a little", "pipe = tonewheels({ octave: 4 })"],
    [4, "swallow", "-low", "hats.hat: 3-3-3-3-3-3-3-3- 6-6-6-6-8-8-8-8-", "heat = 0.5"],
    [4, "under the pillow", "-beat hats wall hag wire", "heat = 0.4", "pipe = tonewheels({ octave: 3 })", "pipe.filter: ([0.6, 0.4], 4)"],
    [4, "coins", "const coins = musicbox({ octave: 6 })\n  .plays`5:1/2 4:1/2 2:1 1:2 | -:4`", "+wire"],
    [4, "small feet", "hats.hat: x---x---x---x---", "coins.plays: 5:1/2 4:1/2 2:1 1:2 | 8:1/2 6:1/2 5:1 2:2", "heat = 0.5"],
    [2, "bigger feet", "hats.hat: x-x-x-x-3-3-3-3-", "beat.kick: X---X---X-X-X-X-", "beat.filter: ([0.25, 0.6], 2)", "~pipe.filter", "heat = 0.45"],
    [1, "door", "-beat hats pipe coins wire", "hush(3)", "+hag"],
    [4, "!all of its mouth", "+beat low hats wall pipe wire coins", "~beat.filter", "low.plays: ^1:3/2! ^1:1! ^1:3/2! | ^1:1/2! ^1:2! ^2:1 ^1:1/2~", "beat.kick: X-----X----X---- X-X-----------X-", "heat = 1"],
    [4, "a fifth above, in the same breath", "const pipe2 = tonewheels({ octave: 4, level: -13 })\n  .plays`5:3/2 6:1/2 5:2 | 9:3/2 8:1/2 6:2`\n  .then`5:3/2 6:1/2 5:2 | 8:1 6:1 5:2`"],
    [4, "faster hats, slower everything", "hats.hat: xxxxxxxxxxxxxxxx xxx3xxx3xxx6x666"],
    [4, "one more, for luck", "beat.kick: X-X---X----X---- X-X---X-X-----X-"],
    [4, "spit", "-low beat hats", "heat = 0.6", "wall.filter: ([0.8, 0.3], 4)"],
    [4, "thirty one", "-wall pipe2 wire hag", "heat = 0.4"],
  ],
};

const PYLONS = {
  title: "she walks the pylons",
  code: file("she walks the pylons", [124, "c minor", 0.6, "i | VII | VI | VI"], [3.8, 0.45], ["3/4", 0.45], `
const wall = supersaw()
  .chords\`i | VII | VI | VI\`
  .filter([0.3, 0.8], 4)

const cry = theremin({ octave: 4 })
//.plays\`5:2 8:2 | 7:3 5:1 | 6:2 5:1 3:1 | 5:4\`
//.means("sings")

const low = reese({ open: 460 })
//.plays\`^1:3 -:1 | -:1/2 ^1:7/2\`

const beat = drums("machine")
//.kick\`X-------X------- X-----X-----X---\`
//.snare\`--------X-------\`
//.hat\`x---x-x-x---x-x- x---x-x-x---3-3-\``),
  edits: [
    [4, "hum of the wires"],
    [4, "!first step", "+low beat", "wall.filter: (0.8)", "heat = 0.9"],
    [4, "there she is", "+cry"],
    [4, "low end follows, one field behind", "low.plays: ^1:3/2 ^1:1 -:1/2 ^5:1 | -:1/2 ^1:5/2 ^3:1"],
    [4, "sparks", "const spark = bell(\"glass\", { octave: 6 })\n  .plays`-:3/2 5:1/2 8:2 | -:3/2 4:1/2 7:2`"],
    [4, "she stops. the wires do not", "-cry", "wall.filter: ([0.8, 0.4], 4)", "heat = 0.5"],
    [2, "volts", "-beat.kick low", "wall.filter: ([0.35, 0.7], 2)", "beat.snare: x---x---x---x---", "heat = 0.45"],
    [1, "more volts", "beat.snare: x-x-x-x-xxxxxxxx"],
    [1, "blackout", "-beat wall spark", "hush(1)", "+cry", "cry.plays: 8:4"],
    [4, "!all the lights in the valley", "+beat low wall spark", "~wall.filter", "cry.plays: 5:2 8:2 | 7:3 5:1 | 6:2 5:1 3:1 | 5:4", "beat.snare: --------X-------", "beat.kick: X-------X-----X- X-----X-----X---", "heat = 1"],
    [4, "strings under her feet", "const bows = strings(\"cello\")\n  .plays`1:4 | 0:4 | -1:4 | -1:2 0:2`"],
    [4, "she takes the high road", "cry.plays: 8:2 10:2 | 9:3 7:1 | 8:2 7:1 6:1 | 5:4", "beat.hat: x-x-x-x-x-3-x-x- x-x-x-x-x-3-3366"],
    [4, "bass opens its mouth", "low = reese({ open: 900, drive: 3.4 })"],
    [4, "fog. cut everything that is not a string", "-beat low wall spark cry", "heat = 0.42", "bows.plays: 5:3 4:1 | 2:4 | 3:3 2:1 | 1:4", "bows.means: (\"aches\")"],
    [4, "someone hums her tune", "const hum = voice(\"oo\", { octave: 4 })\n  .plays`5:2 8:2 | 7:3 5:1 | 6:2 5:1 3:1 | 5:4`"],
    [2, "a kick like a far generator", "beat.kick: X-X-X-X-X-X-X-X-", "beat.filter: ([0.2, 0.5], 2)", "heat = 0.45"],
    [2, "nearer", "wall.filter: ([0.25, 0.7], 2)", "+wall", "beat.filter: ([0.5, 0.75], 2)", "bows.plays: 5:4 | 7:4"],
    [1, "jump", "-beat wall bows hum", "hush(3)"],
    [4, "!she does not come down", "+beat low wall cry spark bows", "~wall.filter", "~beat.filter", "bows.plays: 1:4 | 0:4 | -1:4 | -1:2 0:2", "beat.kick: X--X----X-----X- X-----X-----X---", "beat.clap: --------X-------", "heat = 1"],
    [4, "up three. she is above the wires", "key = \"eb minor\"", "+hum"],
    [4, "hats rain", "beat.hat: x-x-3-x-x-x-3-x- 3-3-3-3-6-6-6666"],
    [4, "last pylon", "low.plays: ^1:3 -:1 | -:1/2 ^1:7/2"],
    [4, "and then the sea", "-beat low spark", "wall.filter: ([0.8, 0.25], 4)", "heat = 0.55"],
    [4, "hum", "-cry bows hum", "wall.filter: ([0.25, 0.15], 4)", "heat = 0.4"],
  ],
};

const MALL = {
  title: "mall at three",
  code: file("mall at three", [112, "g dorian", 0.55, "i | IV | i | IV"], [6, 0.6], ["1", 0.5], `
const muzak = vibraphone({ octave: 4 })
  .plays\`8:1 7:1/2 5:1/2 7:2 | 6:1 5:1/2 4:1/2 6:2\`
  .then\`8:1 7:1/2 5:1/2 10:2 | 9:1 8:1/2 7:1/2 6:2\`

const air = haze("air", { octave: 4 })
  .chords\`i9 | IV7 | i9 | IV7\`

const low = sub808({ drive: 2.4, ring: 2.4, glide: 0.1 })
//.plays\`^1:5/2! ^1:3/2 | ^1:3! ^1:1!\`

const beat = drums("dusty")
//.kick\`X---------X----- X-----X-----X---\`
//.snap\`--------X-------\`
//.snare\`--------X-------\`

const hats = drums("tight")
//.hat\`x-x-x-x-x-x-x-x- x-x-x-3-x-x-3-3-\``),
  edits: [
    [4, "attention shoppers"],
    [4, "!the escalator still runs", "+low beat hats", "heat = 0.88"],
    [4, "saws behind the shutters", "const wall = supersaw()\n  .chords`i | IV | i | IV`\n  .filter([0.25, 0.6], 4)"],
    [4, "a child laughs in housewares. it is a sample", "const kid = singer(\"treble\", { octave: 5 })\n  .plays`-:3 5:1/2 4:1/2 | 2:4 | -:3 5:1/2 7:1/2 | 8:4`"],
    [4, "bass takes the stairs", "low.plays: ^1:3/2! ^3:1/2~ ^5:2 | ^1:3! ^8:1/2~ ^5:1/2~"],
    [4, "music off, lights on", "-muzak air", "heat = 0.5"],
    [2, "hats walk off", "-beat.kick low", "hats.hat: x-3-x-6-3-3-6-6-", "wall.filter: ([0.6, 0.3], 2)", "heat = 0.45"],
    [2, "announcement", "-beat hats wall", "+muzak", "muzak.plays: 8:1 7:1/2 5:1/2 7:2 | -:4", "-muzak.then", "hush(2)"],
    [4, "!everything must go", "+low beat hats wall kid air muzak", "~wall.filter", "muzak.plays: 8:1 7:1/2 5:1/2 7:2 | 6:1 5:1/2 4:1/2 6:2", "heat = 1"],
    [4, "minor where it was sweet", "wall.chords: i | II | i | VII", "way: i | II | i | VII", "air.chords: i9 | II | i9 | VII", "muzak.plays: 8:1 7:1/2 5:1/2 7:2 | 6:1 4:1/2 2:1/2 4:2", "muzak.then: 8:1 7:1/2 5:1/2 10:2 | 9:1 7:1/2 4:1/2 7:2"],
    [4, "kick trips on the mat", "beat.kick: X--X------X----- X-----X--X--X---"],
    [4, "808 in the parking level", "low.grit: (0.7)", "low.plays: ^1:5/2! ^1:3/2! | ^1:5/2! ^5:1/2~ ^8:1~"],
    [4, "fountain", "-low beat hats wall kid", "heat = 0.42", "way: i | IV | i | IV", "air.chords: i9 | IV7 | i9 | IV7", "wall.chords: i | IV | i | IV", "muzak.plays: 8:1 7:1/2 5:1/2 7:2 | 6:1 5:1/2 4:1/2 6:2", "muzak.then: 8:1 7:1/2 5:1/2 10:2 | 9:1 8:1/2 7:1/2 6:2"],
    [4, "the tape sags", "bpm = 92"],
    [4, "a guard whistles along", "const guard = flute({ octave: 5 })\n  .plays`5:3 4:1 | 6:4 | 5:3 7:1 | 8:4`\n  .means(\"aches\")", "-muzak", "bpm = 100"],
    [2, "his torch", "bpm = 112", "+hats", "hats.hat: x---x---x-x-x-x-", "heat = 0.45"],
    [2, "it goes out", "-air guard", "hats.hat: x-x-x-x-3-3-6-6-", "hush(2)"],
    [4, "!closing time", "+low beat wall kid muzak air guard", "beat.kick: X---------X----- X-----X-----X---", "beat.clap: --------X-------", "wall = supersaw({ detune: 0.8 })", "heat = 1"],
    [4, "vibes an octave up, trolley wheels", "muzak = vibraphone({ octave: 5 })", "hats.hat: x-x-x-3-x-x-x-3- x-3-x-3-6-6-6666"],
    [4, "every shop at once", "beat.kick: X--X------X---X- X-----X--X--X---"],
    [4, "again, from the top floor", "low.plays: ^1:3/2! ^3:1/2~ ^5:2 | ^1:3! ^8:1/2~ ^5:1/2~"],
    [4, "shutters", "-low beat hats", "wall.filter: ([0.8, 0.2], 4)", "heat = 0.55"],
    [4, "attention shoppers", "-wall kid guard", "muzak = vibraphone({ octave: 4 })", "bpm = 100", "heat = 0.4"],
  ],
};

const CROWN = {
  title: "crown of wires",
  code: file("crown of wires", [140, "g minor", 0.65, "i | i | VI | VII"], [1.8, 0.4], ["1/2", 0.5], `
const wire = lead({ shape: "square", octave: 4 })
  .plays\`1:1/2 1:1/2 8:1/2 7:1/2 5:1 3:1 | 1:1/2 1:1/2 8:1/2 7:1/2 5:2\`
  .then\`1:1/2 1:1/2 8:1/2 10:1/2 8:1 6:1 | 7:1/2 7:1/2 9:1/2 7:1/2 5:2\`
  .filter([0.4, 0.8], 4)

const beat = drums("gabber")
//.kick\`X-------------X- X-----X---------\`
//.snare\`--------X-------\`
//.clap\`--------X-------\`

const hats = drums("tight")
//.hat\`x-x-x-x-x-x-x-x- x-x-x-3-x-x-6-3-\`

const low = sub808({ drive: 3.5, ring: 2.6 })
//.plays\`^1:3! ^1:1! | ^1:3/2! ^1:3/2! ^5:1~\``),
  edits: [
    [4, "plug it in"],
    [4, "!it is alive and it is angry", "+beat hats low", "~wire.filter", "heat = 0.95"],
    [4, "a choir of plugs", "const saints = voice(\"ah\", { choir: true, octave: 3 })\n  .chords`i | i | VI | VII`"],
    [4, "kick in twos", "beat.kick: X-X-----------X- X-X---X---------"],
    [4, "unplug the lead, let the choir stand there", "-wire", "hats.hat: x---x---x---x-3-", "heat = 0.5"],
    [4, "somebody screams for the soundman", "const throat = scream(\"howl\", { octave: 4 })\n  .plays`-:4 | -:2 5:2>-7 | -:4 | -:1 6:3>-12`"],
    [2, "solder", "-beat.kick low", "+wire", "wire.filter: ([0.25, 0.7], 3)", "heat = 0.45"],
    [1, "more", "beat.snare: x-x-x-x-xxxxxxxx", "-beat.clap throat"],
    [1, "smoke", "-beat saints hats wire", "hush(2)"],
    [4, "!put it on your head", "+beat hats low wire saints throat", "~wire.filter", "beat.snare: --------X-------", "const wall = supersaw()\n  .chords`i | i | VI | VII`", "hats.hat: x-x-x-x-x-x-x-x- x-x-x-3-x-x-6-3-", "heat = 1"],
    [4, "808 slides through the kick", "low.plays: ^1:5/2! ^1:1/2! ^8:1~ | ^1:3/2! ^1:3/2! ^5:1~"],
    [4, "lead says it backwards", "wire.plays: 5:1 3:1 8:1/2 7:1/2 1:1/2 1:1/2 | 5:2 8:1/2 7:1/2 1:1/2 1:1/2"],
    [4, "four on the floor. sorry", "beat.kick: X---X---X---X---", "wire.plays: 1:1/2 1:1/2 8:1/2 7:1/2 5:1 3:1 | 1:1/2 1:1/2 8:1/2 7:1/2 5:2"],
    [4, "fuse. only the choir", "-beat hats low wire wall throat", "heat = 0.42"],
    [4, "a bell with the same five notes", "const chime = bell(\"glass\", { octave: 5 })\n  .plays`1:1 8:1/2 7:1/2 5:1 3:1 | 1:1 8:1/2 7:1/2 5:2`"],
    [4, "organ in the basement", "low.plays: ^1:16", "low.open: (-1, 0.4)", "heat = 0.52"],
    [2, "find the switch", "+hats", "hats.hat: x-x-x-x-3-3-6-6-", "-low", "heat = 0.45"],
    [1, "found it", "-hats chime saints", "hush(2)"],
    [4, "!whole city", "+beat hats low wire saints wall chime throat", "~low.open", "low.plays: ^1:5/2! ^1:1/2! ^8:1~ | ^1:3/2! ^1:3/2! ^5:1~", "beat.kick: X-X-----------X- X-X---X---------", "hats.hat: x-x-x-3-x-x-x-3- x-x-6-x-3-3-6666", "heat = 1"],
    [4, "lead an octave up, it can see you", "wire = lead({ shape: \"square\", octave: 5 })"],
    [4, "every wire", "wall = supersaw({ detune: 0.9 })", "low.grit: (0.6)"],
    [4, "kick again, again", "beat.kick: X-X---X---X---X- X-X---X-X-X-X-X-"],
    [4, "unplug", "-beat low hats throat", "wall.filter: ([0.8, 0.25], 4)", "heat = 0.6"],
    [4, "it still glows", "-wall wire", "heat = 0.4"],
  ],
};

const MILK = {
  title: "milk and rust",
  code: file("milk and rust", [116, "eb minor", 0.5, "i | v | VI | III"], [4.8, 0.5], ["3/2", 0.45], `
const mary = singer("soprano", { octave: 4 })
  .plays\`5:3 4:1 | 2:4 | 3:3 4:1 | 5:4\`
  .means("sings")

const tower = churchbell({ octave: 3 })
  .plays\`1:16\`

const low = sub808({ drive: 3, ring: 2.4, glide: 0.12 })
//.plays\`^1:2! ^1:2~ | ^1:3/2 ^5:1/2~ ^1:2\`

const beat = drums("dusty")
//.kick\`X-------X------- X-----X---X-----\`
//.snare\`--------X-------\`

const hats = drums("tight")
//.hat\`x-----x-x---x--- x-----x-x---3---\``),
  edits: [
    [4, "she sings in the barn, nobody asked"],
    [4, "!rust falls off the roof", "+low beat hats", "heat = 0.9"],
    [4, "saws, warm as an animal", "const wall = supersaw({ octave: 3 })\n  .chords`i | v | VI | III`\n  .filter([0.3, 0.7], 4)"],
    [4, "lyre on the off beat", "const lyre = harp({ octave: 4 })\n  .chords`i | v | VI | III`\n  .arp(1/2, [0, 1, 2, 1])"],
    [4, "mary listens", "-mary", "hats.hat: x-x-x-x-x-x-3-x- x-x-x-x-x-x-3-3-", "heat = 0.5"],
    [4, "bass milks it", "low.plays: ^1:3/2! ^5:1/2~ ^8:2~ | ^1:3/2 ^5:1/2~ ^1:2"],
    [2, "take the ladder", "-beat.kick low", "wall.filter: ([0.6, 0.3], 2)", "heat = 0.45"],
    [2, "wait", "-beat hats wall", "+mary", "mary.plays: 8:4 | 7:4", "hush(1)"],
    [4, "!the roof comes down singing", "+low beat hats wall lyre tower", "~wall.filter", "wall = supersaw()", "mary.plays: 5:3 4:1 | 2:4 | 3:3 4:1 | 5:4", "heat = 1"],
    [4, "a second mary, a sixth above", "const other = singer(\"soprano\", { id: 9, octave: 4, level: -10 })\n  .plays`10:3 9:1 | 7:4 | 8:3 9:1 | 10:4`"],
    [4, "kick digs", "beat.kick: X-----X-X------- X-----X---X---X-", "low.grit: (0.5)"],
    [4, "she tries a different ending", "mary.plays: 5:3 4:1 | 2:4 | 3:2 5:2 | 8:4", "other.plays: 10:3 9:1 | 7:4 | 8:2 10:2 | 12:4"],
    [4, "only the lyre", "-low beat hats wall mary other", "heat = 0.4"],
    [4, "a cello says it was an accident", "const bows = strings(\"cello\")\n  .plays`5:3 4:1 | 2:4 | 3:3 4:1 | 5:4`\n  .means(\"aches\")"],
    [4, "milk", "+mary", "mary.plays: 7:4 | 5:4 | 6:3 5:1 | 3:4", "-lyre"],
    [2, "rust", "+hats", "hats.hat: x-x-x-x-3-3-3-3-", "beat.kick: X---X---X---X---", "beat.filter: ([0.2, 0.5], 2)", "heat = 0.45"],
    [1, "both", "-beat hats bows mary", "hush(2)"],
    [4, "!both", "+low beat hats wall bows lyre mary other", "~beat.filter", "mary.plays: 5:3 4:1 | 2:4 | 3:3 4:1 | 5:4", "other.plays: 10:3 9:1 | 7:4 | 8:3 9:1 | 10:4", "beat.kick: X-----X-X------- X-----X---X---X-", "heat = 1"],
    [4, "the bell cannot keep up", "tower.plays: 1:8 | 5:8", "hats.hat: x-3-x-3-x-3-x-3- x-3-x-3-6-6-6666"],
    [4, "the other ending again", "mary.plays: 5:3 4:1 | 2:4 | 3:2 5:2 | 8:4", "wall = supersaw({ detune: 0.85 })"],
    [4, "stay a while", "low.plays: ^1:2! ^1:2~ | ^1:3/2 ^5:1/2~ ^1:2"],
    [4, "sweep up", "-low beat hats other", "wall.filter: ([0.8, 0.25], 4)", "heat = 0.55"],
    [4, "she is still singing", "-wall bows lyre", "heat = 0.4", "mary.plays: 5:3 4:1 | 2:4 | 3:3 2:1 | 1:4"],
  ],
};

export default genre("witch house", [SALT, CANDLE, PROM, TEETH, PYLONS, MALL, CROWN, MILK], {
  master: { loud: 0.5, top: -1 },
  house: {
    drums: { level: -3, press: 0.1, room: -18 }, "drums tight": { level: -9, press: 0, room: -20 }, "drums gabber": { level: -5, press: 0, room: -18 }, "drums machine": { level: -3, press: 0.2, room: -16 },
    sub808: { level: -4, duck: 0.8 }, reese: { level: -6, duck: 0.85 },
    supersaw: { level: -9, octave: 4, detune: 0.65, open: 3200, attack: 0.05, release: 0.4, duck: 0.65, cut: 160, room: -12 },
    "bell glass": { level: -5, octave: 5, room: -7, echo: -14 }, "bell dark": { level: -5, octave: 4, room: -8, echo: -14 }, "voice oo": { level: -6, octave: 3, room: -8, echo: -14 }, "voice ah": { level: -7, octave: 3, room: -7, echo: -14 },
    haze: { level: -11, room: -8 }, musicbox: { level: -4, room: -8, echo: -12 }, singer: { level: -6, room: -6, echo: -14, duck: 0.3 }, piano: { level: -7, room: -9 }, epiano: { level: -7, room: -8, echo: -18 },
    tonewheels: { level: -7, room: -10, duck: 0.3 }, witch: { level: -6 }, pluck: { level: -8, room: -10, echo: -12 }, theremin: { level: -6, room: -8, echo: -12, duck: 0.2 }, strings: { level: -9, octave: 3, room: -7 },
    vibraphone: { level: -4, room: -7, echo: -12 }, flute: { level: -6, room: -7, echo: -12 }, lead: { level: -9, open: 3000, drive: 1, room: -10, echo: -12, duck: 0.45 }, scream: { level: -11, room: -5, echo: -8 },
    churchbell: { level: -8, room: -4 }, harp: { level: -8, room: -7 },
  },
});
