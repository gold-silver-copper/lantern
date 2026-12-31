// Trap: eight programs, each with what somebody does to it while it plays.
import { genre } from "../program.js";

const VOICEMAIL = {
  title: "voicemail",
  code: `
// voicemail
const bpm = 142
const key = "f minor"
const heat = 0.5
const way = chords\`i | VI | i | v\`
const hall = room({ seconds: 3.4, dark: 0.6 })
const delay = echo({ beats: 3/4, again: 0.42 })

const hook = bell("dark")
  .plays\`5:3/2 6:1/2 5:1 3:1 | 3:3/2 2:1/2 1:2\`
  .then\`5:3/2 6:1/2 5:1 8:1 | 7:3/2 5:1/2 5:2\`
  .filter([0.55, 1], 4)

const low = sub808({ drive: 2.6, ring: 1.7 })
//.plays\`^1:5/2! ^1:3/2! | ^1:3/2! ^1:1! ^8:3/2\`

const beat = drums("tight")
//.kick\`X---------X----- X-----X---------\`
//.clap\`--------X-------\`
//.hat\`x-x-x-x-x-x-x-x- x-x-x-x-x-x-3-x-\`
`,
  edits: [
    [4, "four bars of bell. nobody else yet"],
    [4, "!drop it early: 808, kick, clap on three", "+low beat", "heat = 0.92", "~hook.filter"],
    [4, "roll the hats into the turn", "beat.hat: x-x-x-x-x-x-x-3- x-x-x-6-x-x-3-33"],
    [4, "808 slides up a fifth, lands on the one", "low.plays: ^1:5/2! ^1:1! ^5:1/2~ | ^1:3/2! ^1:1! ^5:1~ ^8:1/2"],
    [4, "verse: take the bell off, let the 808 talk", "-hook.then hook.plays", "heat = 0.5", "const pad = haze(\"dark\")\n  .chords`i | VI | i | v`\n  .filter([0.3, 0.7], 8)"],
    [4, "a flute asks something", "const answer = flute({ octave: 5 })\n  .plays`-:2 5:1 6:1 | 5:3 -:1 | -:2 5:1 8:1 | 7:4`", "beat.rim: ---------------- ------x---x-----"],
    [2, "bell comes back, but only the question", "+hook.plays", "hook.plays: 5:3/2 6:1/2 5:1 3:1 | 3:3/2 2:1/2 1:2", "heat = 0.45"],
    [1, "kick out", "-beat.kick low", "hook.filter: ([1, 0.4], 2)"],
    [1, "...wait for it", "-beat pad answer", "hush(1)", "beat.snare: x-x-x-x-xxxx3333"],
    [4, "!drop: kick back, everything else with it", "+beat hook pad answer", "~beat.snare", "~hook.filter", "+low", "heat = 1", "pad.filter: (1)", "const yell = shout([\"yeah\", \"ay\"])\n  .plays`-:7 1:1@yeah`"],
    [4, "bell twice as fast at the end of the line", "hook.then: 5:3/2 6:1/2 5:1 8:1 | 7:1/2 8:1/2 7:1/2 5:1/2 5:2"],
    [4, "open the hats", "beat.open: --------------x- ----------x-----", "low.plays: ^1:5/2! ^1:1/2! ^8:1 | ^1:3/2! ^1:1! ^5:1~ ^8:1/2"],
    [4, "one bar shorter in the kick. trips over itself", "beat.kick: X-----X---X----- X--X------X-----"],
    [4, "enough. take the floor away", "-beat low yell", "heat = 0.45", "hook.filter: ([1, 0.45], 4)", "pad = haze(\"air\")"],
    [4, "same tune, a third lower, on a piano", "const keys = piano({ octave: 4 })\n  .plays`3:3/2 4:1/2 3:1 1:1 | 1:3/2 0:1/2 -1:2`\n  .then`3:3/2 4:1/2 3:1 5:1 | 5:3/2 2:1/2 2:2`", "-answer"],
    [2, "claps, far away", "beat.clap: --------X-------", "beat.clap+: --------X-------", "hook.filter: (0.6)", "heat = 0.45"],
    [2, "hats, and the lid comes up", "+beat.hat", "hook.filter: ([0.6, 1], 2)", "heat = 0.45"],
    [1, "snare on every step", "beat.snare: x-x-x-x-xxxxxxxx", "-beat.clap"],
    [1, "nothing", "-beat pad keys", "hook.plays: 5:3/2 6:1/2 5:1 -:1", "-hook.then", "hush(3/2)"],
    [4, "!second drop: 808 drives harder, bell up an octave", "+beat low keys yell pad", "~beat.snare", "~hook.filter", "+hook", "hook.plays: 5:3/2 6:1/2 5:1 3:1 | 3:3/2 2:1/2 1:2", "hook = bell(\"glass\", { octave: 5 })", "low.grit: (0.7)", "pad = haze(\"dark\")", "heat = 1"],
    [4, "both of them now", "+answer", "beat.hat: x-x-x-3-x-x-x-3- x-x-6-x-x-3-3344"],
    [4, "808 answers the bell", "low.plays: ^1:3/2! -:1/2 ^5:1/2~ ^8:3/2 | ^1:3/2! ^1:1! ^8:1/2~ ^5:1"],
    [4, "half the kicks. it hits twice as hard", "beat.kick: X--------------- ------X-------X-", "beat.hat: x-x-x-x-x-x-x-3- x-x-x-x-x-x-3-6-"],
    [4, "start taking things away", "-yell answer keys", "heat = 0.5"],
    [4, "beat first", "-beat", "heat = 0.6", "low.plays: ^1:4! | ^1:4! | ^1:4! | ^1:4!"],
    [4, "leave the bell on", "-low pad", "heat = 0.4", "hook = bell(\"dark\")", "hook.filter: ([1, 0.3], 4)"],
  ],
};

const CEMENT = {
  title: "wet cement",
  code: `
// wet cement
const bpm = 143
const key = "g harmonic"
const heat = 0.5
const way = chords\`i | i | iv | V\`
const hall = room({ seconds: 2.2, dark: 0.5 })
const delay = echo({ beats: 3/4, again: 0.38 })

const keys = piano({ octave: 4 })
  .plays\`5:1/2 5:1/2 6:1 5:1/2 3:3/2 | 3:1/2 3:1/2 4:1 3:1/2 1:3/2\`
  .then\`6:1/2 6:1/2 8:1 6:1/2 4:3/2 | 5:1/2 7:1/2 9:1 8:1/2 7:3/2\`

const low = sub808({ drive: 3, ring: 2.2, glide: 0.11 })
//.plays\`^1:3/2! ^1:3/2~ ^5:1 | ^1:5/2! ^8:1/2~ ^5:1\`
//.then\`^1:3/2! ^1:3/2~ ^3:1 | ^1:3/2! ^1:1~ ^8:1/2~ ^3:1\`

const beat = drums("machine")
//.kick\`X-----x--------- X---------x-----\`
//.clap\`--------X------- ------------X---\`
//.rim\`---x--x--------- ---x--x---x-----\`
//.hat\`x--x--x-x--x--x- x--x--x-x--x-33-\`
`,
  edits: [
    [4, "a piano, and room for a bass that slides"],
    [4, "!the drums: second clap comes late, like it should", "+beat low", "heat = 0.95"],
    [4, "808 falls an octave at the end of the bar", "low.then: ^1:3/2! ^1:3/2~ ^3:1 | ^1:3/2! ^1:1~ ^8:3/2>-12"],
    [4, "hats in threes", "beat.hat: x--x--x--x--x-x- x--x--x--x--6-3-"],
    [4, "dry verse. rim, bass, one key at a time", "-keys.then", "keys.plays: 5:1/2 5:1/2 6:1 -:2 | -:4", "beat.kick: X--------------- X---------x-----", "heat = 0.5"],
    [4, "strings lean in underneath", "const bow = strings(\"cello\")\n  .plays`5:4 | 5:4 | 6:4 | 7:4`\n  .means(\"aches\")", "keys.plays: 5:1/2 5:1/2 6:1 -:2 | -:2 3:1/2 1:3/2"],
    [2, "left hand joins, louder", "keys.and: 1:1 5,:1 1:1 5,:1", "beat.clap: --------X-------", "heat = 0.45"],
    [1, "kick and bass out", "-beat.kick low", "keys.filter: ([1, 0.5], 2)"],
    [1, "a hole you could fall in", "-beat", "keys.plays: 5:1/2 5:1/2 6:1 5:1/2 3:3/2", "-keys.and bow", "hush(2)"],
    [4, "!drop: whole piano, bass an octave wide", "+beat low keys bow", "~keys.and", "~keys.filter", "keys.plays: 5:1/2 5:1/2 6:1 5:1/2 3:3/2 | 3:1/2 3:1/2 4:1 3:1/2 1:3/2", "beat.clap: --------X------- ------------X---", "beat.kick: X-----x--------- X--x------x-----", "low.plays: ^1:3/2! ^1:1~ ^8:1/2~ ^5:1 | ^1:5/2! ^8:1/2~ ^5:1", "heat = 1"],
    [4, "somebody says it out loud", "const yell = shout([\"ay\", \"what\"])\n  .plays`-:3 1:1@ay | -:4 | -:4 | -:5/2 1:1/2@what -:1`"],
    [4, "808 plays the tune", "low.plays: ^5:1/2! ^5:1/2 ^6:1~ ^5:1/2~ ^3:3/2 | ^3:1/2! ^3:1/2 ^4:1~ ^3:1/2~ ^1:3/2", "beat.hat: x-xx--x-xx--x-x- x-xx--x-xx--3-6-"],
    [4, "stop the drums on the four", "beat.kick: X-----x--------- X--x------------", "beat.hat: x--x--x-x--x--x- x--x--x-x-------", "beat.open: ---------------- ------------x---"],
    [4, "break: just the cello, tell it straight", "-beat low yell keys", "heat = 0.45", "bow.plays: 5:3/2 4:1/2 3:2 | 1:3 2:1 | 4:3/2 5:1/2 6:2 | 7:4"],
    [4, "piano under it, from the bottom of the hall", "+keys", "keys.filter: ([0.35, 0.75], 6)"],
    [2, "rims start talking", "+beat.rim", "heat = 0.45", "beat.rim: x--x--x---x--x-- x--x--x-x-x-xxxx"],
    [1, "roll", "beat.snare: x-x-x-x-xxxx4444", "keys.filter: (1)"],
    [1, "cut", "-beat bow", "-keys", "hush(1)", "const cry = voice(\"ah\")\n  .plays`8:4>-7`"],
    [4, "!second drop: two basslines in one", "+beat low yell bow keys", "~cry", "~beat.snare", "heat = 1", "low.plays: ^1:1! ^1:1/2! ^8:1/2~ ^5:1~ ^3:1 | ^1:3/2! ^5:1~ ^8:3/2>-12", "low.grit: (0.6)", "beat.rim: ---x--x--------- ---x--x---x-----", "beat.hat: x--x--x-x--x--x- x--x--x-x--x-33-"],
    [4, "keys climb an octave. now it sparkles", "keys = piano({ octave: 5 })"],
    [4, "cello takes the melody up there with it", "bow = strings(\"violin\")", "beat.kick: X--x--x---x----- X--x------x---x-"],
    [4, "last time round, all of it", "beat.hat: x-xx-3x-xx-x-6x- x-xx-3x-xx-33366"],
    [4, "bass out, clap stays", "-low yell", "-beat.kick beat.hat", "heat = 0.7"],
    [4, "back to a piano in a room", "-beat bow", "keys = piano({ octave: 4 })", "heat = 0.4", "keys.filter: ([1, 0.4], 4)"],
  ],
};

const SAINT = {
  title: "chrome saint",
  code: `
// chrome saint
const bpm = 154
const key = "e minor"
const heat = 0.75
const way = chords\`VI | VII | i | i\`
const hall = room({ seconds: 1.2, dark: 0.2 })
const delay = echo({ beats: 1/2, again: 0.4 })

const saws = supersaw({ octave: 4 })
  .plays\`8:3/4 8:3/4 10:1/2 9:1/2 8:1/2 7:1/2 5:1/2\`
  .then\`9:3/4 9:3/4 11:1/2 9:1/2 7:3/2\`
  .then\`8:3/4 8:3/4 10:1/2 12:1/2 10:1/2 8:1\`
  .then\`7:3/4 8:3/4 7:1/2 5:2\`
  .filter([0.35, 0.9], 4)

const low = sub808({ drive: 4.4, ring: 1, grit: 1.6 })
//.plays\`^1:1! ^1:1/2! ^1:3/2! ^8:1 | ^1:1! ^1:1/2! ^1:3/2! ^5:1/2 ^8:1/2\`

const beat = drums("machine")
//.kick\`X---X-X-----X--- X---X-X-------X-\`
//.clap\`--------X-------\`
//.snare\`--------X-------\`
//.hat\`xoxoxoxoxoxoxoxo xoxoxoxoxoxo3-3-\`
`,
  edits: [
    [4, "saws through a closed door"],
    [4, "!kick the door in", "+low beat", "~saws.filter", "heat = 1"],
    [4, "a crowd of one", "const yell = shout([\"what\", \"go\"])\n  .plays`-:3 1:1@what | -:4 | -:3 1:1@go | -:4`"],
    [4, "808 runs down the stairs", "low.plays: ^1:1! ^1:1/2! ^1:3/2! ^8:1 | ^8:1/2! ^7:1/2! ^5:1/2! ^3:1/2! ^1:2!"],
    [4, "verse: thin it, one saw in the corner", "saws.filter: (0.42)", "beat.kick: X-----X--------- X-----X---X-----", "-beat.snare yell", "heat = 0.5"],
    [4, "arp, like a phone that will not stop", "const phone = pluck({ octave: 5 })\n  .chords`VI | VII | i | i`\n  .arp(1/4, [0, 2, 1, 2])", "saws.filter: ([0.42, 0.7], 4)"],
    [2, "open it, open it", "saws.filter: ([0.7, 1], 2)", "beat.snare: x---x---x---x--- x-x-x-x-xxxxxxxx", "heat = 0.45"],
    [1, "stop.", "-beat low phone", "-saws", "const word = shout([\"go\"], { octave: 3 })\n  .plays`-:2 1:1@go -:1`"],
    [4, "!all in the red", "~word", "+saws beat low phone yell", "~saws.filter", "beat.snare: --------X-------", "beat.kick: X---X-X-----X--- X---X-X---X---X-", "heat = 1"],
    [4, "choir behind the wall", "const saints = voice(\"ah\", { choir: true, octave: 4 })\n  .chords`VI | VII | i | i`"],
    [4, "double the kick. sorry neighbours", "beat.kick: X-X-X-X-----X-X- X-X-X-X---X-X-X-", "beat.hat: xoxoxo3-xoxoxo3- xoxoxoxo3-3-6666"],
    [4, "turn the last line round so it climbs", "low.plays: ^1:1! ^1:1/2! ^1:3/2! ^8:1 | ^1:1/2! ^3:1/2! ^5:1/2! ^7:1/2! ^8:2!"],
    [4, "lights out. only the choir", "-beat low saws yell phone", "heat = 0.5"],
    [4, "she sings the hook, half as fast", "const she = voice(\"oo\", { octave: 4 })\n  .plays`3:3 5:1 | 4:4 | 3:3 5:1 | 1:4`\n  .means(\"aches\")", "+phone", "phone.filter: ([0.3, 0.8], 8)"],
    [4, "a kick, muffled, from the next room", "beat.kick: X---X---X---X---", "beat.filter: ([0.25, 0.5], 4)", "heat = 0.65"],
    [2, "faster", "beat.kick: X-X-X-X-X-X-X-X-", "beat.filter: ([0.5, 0.8], 2)", "saws.plays: 8:3/4 8:3/4 10:1/2 9:1/2 8:1/2 7:1/2 5:1/2", "saws.filter: ([0.3, 0.7], 2)", "heat = 0.45"],
    [1, "faster!", "beat.kick: XXXXXXXXXXXXXXXX", "~beat.filter", "saws.filter: ([0.7, 1], 1)"],
    [1, "hold your breath", "-beat saws phone she saints", "hush(3)", "+yell"],
    [4, "!last drop: she and the saws, one line", "~saws.filter", "+beat saws saints low yell phone she", "beat.kick: X---X-X-----X--- X---X-X---X---X-", "beat.clap: --------X-------", "beat.hat: xoxoxoxoxoxoxoxo xoxoxoxoxoxo3-3-", "she.loud: (1.3)", "heat = 1", "phone.filter: (1)"],
    [4, "808 torn wide open", "low.grit: (1)", "low.plays: ^1:1/2! ^1:1/2! ^1:1/2! ^1:3/2! ^8:1 | ^1:1! ^1:1/2! ^1:3/2! ^5:1/2 ^8:1/2"],
    [4, "hats go mad", "beat.hat: x3xoxoxox3xoxoxo xoxo3-3-xo6-6-66", "beat.open: --x---x---x---x-"],
    [4, "once more, all of it", "low.plays: ^1:1! ^1:1/2! ^1:3/2! ^8:1 | ^8:1/2! ^7:1/2! ^5:1/2! ^3:1/2! ^1:2!"],
    [4, "and the door again", "-beat low yell saints", "saws.filter: ([1, 0.25], 4)", "heat = 0.6"],
    [4, "phone still ringing", "-saws she", "heat = 0.4", "phone.filter: ([0.8, 0.3], 4)"],
  ],
};

const CASSETTE = {
  title: "glovebox tape",
  code: `
// glovebox tape
const bpm = 130
const key = "f# minor"
const heat = 0.8
const way = chords\`i | i | VI | VII\`
const hall = room({ seconds: 1.9, dark: 0.8 })
const delay = echo({ beats: 3/4, again: 0.5 })

const cow = bell("cow", { octave: 4 })
  .plays\`1:1/2 1:1/4 3:3/4 1:1/2 5:1/2 4:1/2 3:1/2 1:1/2\`
  .then\`1:1/2 1:1/4 3:3/4 1:1/2 7:1/2 5:1/2 4:1/2 3:1/2\`
  .then\`1:1/2 1:1/4 3:3/4 1:1/2 6:1/2 5:1/2 4:1/2 3:1/2\`
  .then\`2:1/2 2:1/4 4:3/4 2:1/2 7:1/2 5:1/2 4:1/2 2:1/2\`

const beat = drums("dusty")
//.kick\`X-----x---X-----\`
//.clap\`--------X-------\`
  .hat\`x-o-x-o-x-o-x-o-\`

const low = sub808({ drive: 5, ring: 1, grit: 1.6 })
//.plays\`^1:3/2! ^1:1! ^3:1/2 ^1:1! | ^1:3/2! ^1:3/2! ^5:1\`
`,
  edits: [
    [2, "found this in the glovebox", "heat = 0.45"],
    [2, "wind it back", "cow.filter: ([1, 0.4], 2)"],
    [4, "!there. kick and 808 through a blown speaker", "~cow.filter", "+beat low", "heat = 0.95"],
    [4, "open hat drags behind", "beat.open: ------x-------x- ------x---x---x-"],
    [4, "voices on the other side of the tape", "const men = monks()\n  .plays`1:8 | -1:4 | 0:4`"],
    [4, "clap answers itself", "beat.clap: --------X--o---- --------X-----oo", "low.plays: ^1:3/2! ^1:1! ^3:1/2 ^1:1! | ^1:1! ^1:1! ^8:1/2 ^7:1/2 ^5:1"],
    [4, "verse. cowbell only says the first half", "-cow.then", "cow.plays: 1:1/2 1:1/4 3:3/4 1:1/2 5:1/2 4:1/2 3:1/2 1:1/2 | -:4", "heat = 0.5"],
    [4, "hey", "const yell = shout([\"hey\", \"yo\"])\n  .plays`-:4 | -:2 1:1@hey 1:1@yo`", "beat.hat: xoxxxoxoxoxxxoxo"],
    [2, "808 off. listen to the hiss", "-low", "-beat.kick", "cow.filter: ([0.4, 1], 2)", "heat = 0.45"],
    [1, "tape stops", "-beat", "bpm = 65", "hush(1)"],
    [4, "!and starts again, harder", "bpm = 130", "+beat low cow yell", "~cow.filter", "cow.plays: 1:1/2 1:1/4 3:3/4 1:1/2 5:1/2 4:1/2 3:1/2 1:1/2", "beat.kick: X-----x---X---x- X--x--x---X-----", "heat = 1"],
    [4, "second cowbell a fifth up. ugly. keep it", "const cow2 = bell(\"cow\", { octave: 5, level: -10 })\n  .plays`5:1/2 5:1/4 7:3/4 5:1/2 9:1/2 8:1/2 7:1/2 5:1/2`"],
    [4, "low end steps on the gas", "low.plays: ^1:1/2! ^1:1! ^1:1! ^3:1/2 ^1:1! | ^1:1/2! ^1:1! ^1:3/2! ^5:1", "low.grit: (0.5)"],
    [4, "swap the bell for an organ, late night radio", "-cow2 yell", "cow = tonewheels({ octave: 4 })", "-beat.kick", "heat = 0.7"],
    [4, "slow it down, everybody leans back", "bpm = 98", "-beat", "heat = 0.5", "low.plays: ^1:4! | ^1:4! | ^1:4! | ^1:4!"],
    [4, "a woman who does not know the words", "const she = voice(\"oo\", { octave: 4 })\n  .plays`5:3 4:1 | 3:4 | 3:3 4:1 | 5:4`\n  .means(\"aches\")", "-low"],
    [2, "let it catch up", "bpm = 114", "+beat.hat", "heat = 0.45"],
    [1, "almost", "bpm = 124", "beat.snare: x-x-x-x-xxxxxxxx"],
    [1, "hush", "-beat cow she men", "bpm = 130", "hush(2)"],
    [4, "!full speed. cowbell back where it belongs", "+beat low cow cow2 men yell she", "~beat.snare", "cow = bell(\"cow\", { octave: 4 })", "low.plays: ^1:3/2! ^1:1! ^3:1/2 ^1:1! | ^1:1! ^1:1! ^8:1/2 ^7:1/2 ^5:1", "heat = 1"],
    [4, "kick on every beat. drive", "beat.kick: X---X---X---X-x-", "beat.hat: x-x-x-x-x-x-x-x-"],
    [4, "roll down the window", "beat.crash: X--------------- ----------------", "low.grit: (0.8)", "beat.clap: ----X-------X---"],
    [4, "back to half time for the last chorus", "beat.kick: X-----x---X---x- X--x--x---X-----", "beat.clap: --------X--o----", "~beat.crash"],
    [4, "engine off", "-low beat cow2 yell", "heat = 0.6", "cow.filter: ([1, 0.35], 4)"],
    [3, "tape runs out", "-men she", "bpm = 90", "heat = 0.4"],
  ],
};

const LULLABY = {
  title: "lullaby for nobody",
  code: `
// lullaby for nobody
const bpm = 136
const key = "eb dorian"
const heat = 0.55
const way = chords\`iv7 | v7 | i7 | i7\`
const hall = room({ seconds: 4.6, dark: 0.3 })
const delay = echo({ beats: 3/2, again: 0.45 })

const box = musicbox({ octave: 5 })
  .plays\`8:1 5:1/2 6:1/2 8:2 | 9:1 7:1/2 5:1/2 7:2\`
  .then\`5:1 3:1/2 4:1/2 5:1 7:1 | 5:4\`

const keys = epiano({ octave: 3 })
  .chords\`iv7 | v7 | i7 | i7\`

const low = sub808({ drive: 1.8, ring: 2.4 })
//.plays\`^1:5/2! ^1:3/2! | ^1:4! | ^1:5/2! ^5:3/2 | ^1:3! ^1:1!\`

const beat = drums("machine")
//.kick\`X---------X----- X---------------\`
//.snap\`--------X-------\`
//.hat\`x-x-x-x-x-x-x-3- x-x-x-x-x-3-x-x-\`
`,
  edits: [
    [4, "wind it up, let it play"],
    [4, "!808 like a pillow", "+low beat", "heat = 0.88"],
    [4, "keys breathe on the off beat", "keys.strums: ----x-----x-----"],
    [4, "one more note at the end, she keeps asking", "box.then: 5:1 3:1/2 4:1/2 5:1 7:1 | 5:2 -:1 9:1"],
    [4, "verse: box asleep, keys whole again", "-box", "~keys.strums", "beat.perc: ------x----x---- ---x------x-----", "heat = 0.5"],
    [4, "vibes improvise a little", "const vibes = vibraphone({ octave: 4 })\n  .plays`-:1 8:1/2 7:1/2 5:2 | -:1 9:1/2 7:1/2 6:2`\n  .then`-:1 5:1/2 7:1/2 8:1 10:1 | 9:3/2 8:1/2 7:2`"],
    [4, "low one slides up to meet them", "low.plays: ^1:5/2! ^1:1/2! ^5:1~ | ^1:4! | ^1:5/2! ^5:1~ ^8:1/2 | ^1:3! ^1:1!"],
    [2, "hold on to the last chord", "-beat.kick low", "+box", "vibes.filter: ([1, 0.5], 2)", "heat = 0.45"],
    [1, "shh", "-beat vibes", "hush(2)"],
    [4, "!everybody up", "+low beat vibes", "~vibes.filter", "heat = 1", "beat.clap: --------X-------", "const ahs = voice(\"oh\", { choir: true, octave: 3 })\n  .chords`iv7 | v7 | i7 | i7`"],
    [4, "hats doodle in the margin", "beat.hat: x-x-xx--x-x-xx-3 x-x-6-x-x-3-x-3-"],
    [4, "box an octave up, nearly out of reach", "box = musicbox({ octave: 6 })", "beat.kick: X-----X---X----- X---------X---X-"],
    [4, "a new chord under the same tune", "way: IV7 | v7 | III7 | i7", "keys.chords: IV7 | v7 | III7 | i7", "ahs.chords: IV7 | v7 | III7 | i7"],
    [4, "drums can go home", "-beat low ahs", "heat = 0.5", "box = musicbox({ octave: 5 })"],
    [4, "slower than you remember it", "bpm = 118", "-vibes", "keys.filter: ([0.8, 0.45], 4)"],
    [4, "a harp to walk back on", "const wires = harp({ octave: 3 })\n  .chords`IV7 | v7 | III7 | i7`\n  .arp(1/2, [0, 1, 2, 3, 4, 3, 2, 1])", "~keys.filter", "bpm = 126"],
    [2, "snaps", "+beat.snap", "bpm = 136", "heat = 0.45"],
    [1, "hats", "+beat.hat", "beat.hat: x-x-x-x-x-x-3-6-"],
    [1, "and nothing under your feet", "-beat keys wires", "hush(1)"],
    [4, "!home: all of it, warm", "+beat low vibes ahs keys wires", "heat = 1", "beat.hat: x-x-xx--x-x-xx-3 x-x-6-x-x-3-x-3-"],
    [4, "bass sings the last line with the box", "low.plays: ^1:5/2! ^1:3/2! | ^1:4! | ^5:1! ^3:1/2~ ^4:1/2~ ^5:1~ ^7:1 | ^5:2~ ^1:2"],
    [4, "keys go on top, off the beat", "keys.strums: --x---x---x---x-", "beat.open: --------------x-"],
    [4, "first chords again", "way: iv7 | v7 | i7 | i7", "keys.chords: iv7 | v7 | i7 | i7", "ahs.chords: iv7 | v7 | i7 | i7", "wires.chords: iv7 | v7 | i7 | i7"],
    [4, "good night, drums", "-beat low ahs vibes", "heat = 0.5", "~keys.strums"],
    [4, "it winds down by itself", "-wires keys", "bpm = 96", "heat = 0.4"],
  ],
};

const VAULT = {
  title: "vatican garage",
  code: `
// vatican garage
const bpm = 134
const key = "e phrygian"
const heat = 0.6
const way = chords\`i | II | i | vii\`
const nave = room({ seconds: 5.8, dark: 0.45 })
const delay = echo({ beats: 2/3, again: 0.45 })

const stone = voice("oh", { choir: true, octave: 3 })
  .plays\`1+5:3 2+5:1 | 2+6:4 | 1+5:3 3+5:1 | 0+4:4\`

const low = sub808({ drive: 2.4, ring: 2 })
//.plays\`^1:3! ^1:1! | ^1:1/2! ^1:5/2! ^8:1\`

const beat = drums("wide")
//.kick\`X-----------X--- X-X-------------\`
//.clap\`--------X-------\`
//.perc\`x-----x--------- ------------x-x-\`
//.hat\`x-xxx-x-x-xxx-x- x-xxx-x-x-x-33x-\`
`,
  edits: [
    [4, "echoes from downstairs"],
    [4, "!park the 808 in the nave", "+low beat", "heat = 0.95"],
    [4, "plucked line on top. this is the hook", "const lute = nylon({ octave: 4 })\n  .plays`5:1/2 8:1/2 7:1/2 8:1/2 5:1 4:1 | 6:1/2 9:1/2 8:1/2 9:1/2 6:2`\n  .then`5:1/2 8:1/2 7:1/2 8:1/2 5:1 4:1 | 4:1/2 7:1/2 6:1/2 4:1/2 2:2`"],
    [4, "808 finds the flat second", "low.plays: ^1:3! ^1:1/2! ^2:1/2~ | ^1:1/2! ^1:5/2! ^8:1"],
    [4, "leave the hook alone with the drums", "-stone", "beat.hat: x-xxx-x-x-xxx-3- x-xxx-3-x-6-33x-"],
    [4, "verse: monks count the kicks", "-lute", "const men = monks()\n  .plays`1:8 | 1:4 | 0:4`", "beat.kick: X--------------- X-X-------------", "heat = 0.5"],
    [4, "one bell, once", "const tower = tubular({ octave: 3 })\n  .plays`5:16`", "low.plays: ^1:4! | ^1:1/2! ^1:7/2!"],
    [2, "hook, through the wall", "+lute", "lute.filter: ([0.35, 0.7], 2)", "beat.snare: ---------------- --------x-x-xxxx", "heat = 0.45"],
    [1, "everybody kneel", "-beat low men", "lute.filter: (1)", "hush(1)"],
    [4, "!and rise", "+beat low stone men", "~lute.filter", "~beat.snare", "beat.kick: X-----------X--- X-X-------X-----", "heat = 1", "low.plays: ^1:3! ^1:1/2! ^2:1/2~ | ^1:1/2! ^1:5/2! ^8:1"],
    [4, "hats by candlelight: triplets", "beat.hat: x-x-x-x-x-x-3-3- x-x-x-x-6-6-3-3-"],
    [4, "strings double the hook, an octave under", "const bows = strings(\"cello\", { octave: 3 })\n  .plays`5:1/2 8:1/2 7:1/2 8:1/2 5:1 4:1 | 6:1/2 9:1/2 8:1/2 9:1/2 6:2`\n  .then`5:1/2 8:1/2 7:1/2 8:1/2 5:1 4:1 | 4:1/2 7:1/2 6:1/2 4:1/2 2:2`"],
    [4, "808 walks out of the bar line", "low.plays: ^1:3! ^1:3! ^8:1 ^5:1"],
    [4, "lights. only stone now", "-beat low bows men lute", "heat = 0.45", "~tower"],
    [4, "a boy sings the hook, slowly", "const boy = singer(\"treble\", { octave: 4 })\n  .plays`5:2 8:2 | 7:3 6:1 | 5:2 4:2 | 2:4`\n  .means(\"sings\")"],
    [4, "and somebody starts an engine", "low.plays: ^1:16", "low.open: (-1, 0.5)", "heat = 0.6"],
    [2, "claps from the gallery", "+beat.clap", "beat.clap: x---x---x---x--- x-x-x-x-xxxxxxxx", "heat = 0.45"],
    [1, "amen", "-beat low stone", "hush(2)"],
    [4, "!everyone, the boy on top", "+beat low stone lute men bows", "~low.open", "low.plays: ^1:3! ^1:1/2! ^2:1/2~ | ^1:1/2! ^1:5/2! ^8:1", "beat.clap: --------X-------", "heat = 1"],
    [4, "kick says it twice", "beat.kick: X-X---------X--- X-X-------X---X-", "low.grit: (0.6)"],
    [4, "hook a third higher", "lute.up: (2)", "beat.hat: x-xxx-x-x-xxx-x- x-xxx-3-6-3-6666"],
    [4, "and home", "~lute.up", "beat.open: --------------x-"],
    [4, "808 leaves by the side door", "-low beat men bows", "heat = 0.6"],
    [4, "echoes from downstairs", "-lute boy", "heat = 0.42", "stone.filter: ([1, 0.45], 4)"],
  ],
};

const SHIFT = {
  title: "night shift",
  code: `
// night shift
const bpm = 140
const key = "d minor"
const heat = 0.8
const way = chords\`i | i | iv | VII\`
const hall = room({ seconds: 1.6, dark: 0.35 })
const delay = echo({ beats: 1/2, again: 0.4 })

const whistle = flute({ octave: 5 })
  .plays\`5:1/2 4:1/2 3:1/2 1:3/2 -:1 | 5:1/2 4:1/2 3:1/2 5:5/2\`
  .then\`6:1/2 5:1/2 4:1/2 1:3/2 -:1 | 4:1/2 3:1/2 2:1/2 0:5/2\`
  .means("speaks")

const beat = drums("tight")
  .hat\`x-xxx-x-x-xxx-x- x-xxx-x-x-x-x-33\`
//.kick\`X--X------X----- X-----X---X-----\`
//.clap\`--------X-------\`
//.snare\`--------X------- --------X-----o-\`

const low = sub808({ drive: 2.6, ring: 1.4 })
//.plays\`^1:3/4! ^1:7/4! ^3:1/2 ^5:1 | ^1:3/2! ^1:1! ^8:1/2 ^5:1\`
`,
  edits: [
    [4, "whistling on the way to work"],
    [4, "!clock in", "+beat low", "heat = 0.95"],
    [4, "guitar in the break room", "const strum = clean({ octave: 3 })\n  .chords`i | i | iv | VII`\n  .arp(1/2, [0, 2, 1, 2, 3, 2, 1, 2])"],
    [4, "808 keeps moving, never the same step twice", "low.plays: ^1:3/4! ^1:7/4! ^3:1/2 ^5:1 | ^1:3/2! ^1:1! ^8:1/2 ^5:1 | ^1:3/4! ^1:7/4! ^5:1/2 ^8:1 | ^1:3/2! ^8:1/2 ^7:1/2 ^5:1/2 ^3:1"],
    [4, "verse. flute on break, guitar carries it", "-whistle", "beat.kick: X--------------- X-----X---------", "heat = 0.5"],
    [4, "yeah", "const yell = shout([\"yeah\", \"ay\"])\n  .plays`-:7 1:1@yeah | -:3 1:1@ay | -:4`", "beat.rim: ---------------- -------x--x-----"],
    [2, "flute, but only the last three notes", "whistle.plays: -:3/2 5:5/2", "+whistle", "-whistle.then", "heat = 0.45"],
    [1, "lift", "-beat.kick low", "beat.snare: x-x-x-x-xxxx3366"],
    [1, "off", "-beat strum yell", "whistle.plays: 5:1/2 4:1/2 3:1/2 1:5/2", "hush(1)"],
    [4, "!drop: flute and floor", "+beat low strum yell whistle", "whistle.plays: 5:1/2 4:1/2 3:1/2 1:3/2 -:1 | 5:1/2 4:1/2 3:1/2 5:5/2", "beat.snare: --------X------- --------X-----o-", "beat.kick: X--X------X----- X--X--X---X-----", "heat = 1"],
    [4, "another flute a third above", "const two = flute({ octave: 5, level: -9 })\n  .plays`7:1/2 6:1/2 5:1/2 3:3/2 -:1 | 7:1/2 6:1/2 5:1/2 7:5/2`\n  .then`8:1/2 7:1/2 6:1/2 4:3/2 -:1 | 6:1/2 5:1/2 4:1/2 2:5/2`"],
    [4, "swing the hats, tired hands", "beat.hat: x-xxx-3-x-xxx-x- x-xxx-x-6-x-3-33", "low.grit: (0.5)"],
    [4, "808 alone with the flute. rest of you, smoke", "-beat strum two", "heat = 0.5", "beat.kick: X--X------X----- X--X--X---X-----"],
    [4, "three in the morning", "-beat low yell", "heat = 0.42", "whistle.filter: ([0.9, 0.5], 4)", "+strum"],
    [4, "a slow answer from an old piano", "const old = piano({ worn: 0.5, octave: 4 })\n  .plays`3:3 2:1 | 1:4 | 4:3 3:1 | 2:4`", "-whistle"],
    [2, "hats wake up", "+beat.hat", "heat = 0.45", "strum.filter: ([0.4, 1], 4)"],
    [1, "claps wake up", "beat.clap: x---x---x-x-xxxx"],
    [1, "everybody look at the door", "-beat strum old", "hush(3/2)", "+yell"],
    [4, "!morning crew: both flutes, both hands", "+beat low strum two whistle", "~whistle.filter", "beat.clap: --------X-------", "heat = 1"],
    [4, "bass turns the corner early", "low.plays: ^1:3/4! ^1:7/4! ^3:1/2 ^5:1 | ^1:3/2! ^1:1/2! ^8:1/2~ ^7:1/2~ ^5:1 | ^1:3/4! ^1:7/4! ^5:1/2 ^8:1 | ^1:3/2! ^8:1/2 ^7:1/2 ^5:1/2 ^3:1", "+old"],
    [4, "up a tone, why not", "key = \"e minor\"", "beat.open: --------------x-"],
    [4, "one more round before the bus", "beat.hat: x-xxx-x-x-xxx-3- x-x-6-x-3-x-6-33"],
    [4, "clock out", "-low two old yell", "-beat.kick beat.snare", "heat = 0.65"],
    [4, "whistling on the way home", "-beat strum", "heat = 0.45", "whistle.filter: ([1, 0.4], 4)"],
  ],
};

const ELEVATOR = {
  title: "slow elevator",
  code: `
// slow elevator
const bpm = 128
const key = "f minor"
const heat = 0.6
const way = chords\`i | III | VI | v\`
const shaft = room({ seconds: 4, dark: 0.55 })
const delay = echo({ beats: 1, again: 0.5 })

const guitar = clean({ octave: 4 })
  .plays\`8:3/2 7:1/2 5:2 | 7:3/2 5:1/2 3:2\`
  .then\`6:3/2 5:1/2 3:1 1:1 | 2:4\`

const low = sub808({ drive: 2.2, ring: 2.4, glide: 0.09 })
//.plays\`^1:7/2! ^1:1/2! | ^1:3! ^5:1~ | ^1:7/2! ^1:1/2! | ^1:5/2! ^5:3/2\`

const beat = drums("wide")
//.kick\`X-------------X- X---------X-----\`
//.snare\`--------X-------\`
//.hat\`x---x-x-x---x-x- x---x-x-x---x-3-\`
`,
  edits: [
    [4, "doors close"],
    [4, "!going down", "+low beat", "heat = 0.92"],
    [4, "somebody hums two floors up", "const hum = voice(\"oo\", { octave: 4 })\n  .plays`3:4 | 2:4 | 1:3 3:1 | 2:4`\n  .means(\"aches\")"],
    [4, "808 leans on the next floor before it gets there", "low.plays: ^1:5/2! ^1:1/2! ^5:1~ | ^1:3! ^8:1~ | ^1:7/2! ^1:1/2! | ^1:5/2! ^5:1~ ^8:1/2"],
    [4, "verse: no guitar. hats, floor, breath", "-guitar", "beat.hat: x---x-x-x-x-x-x- x---x-3-x---6-x-", "heat = 0.5"],
    [4, "piano, one finger", "const finger = piano({ octave: 5 })\n  .plays`-:2 5:2 | -:2 5:1 7:1 | -:2 8:2 | -:2 7:2`", "beat.rim: ------x--------- ----------x-----"],
    [2, "light flickers", "+guitar", "guitar.filter: ([0.3, 0.6], 2)", "-beat.kick", "heat = 0.45"],
    [2, "it stops between floors", "-beat low finger", "guitar.filter: ([0.6, 1], 2)", "hush(2)"],
    [4, "!it falls", "+beat low finger", "~guitar.filter", "beat.kick: X-----X-------X- X--X------X-----", "beat.hat: x-x-x-x-x-x-x-3- x-x-x-6-x-x-3-33", "beat.clap: --------X-------", "heat = 1"],
    [4, "saw it coming", "const wall = supersaw({ octave: 4, level: -13, open: 3000 })\n  .chords`i | III | VI | v`"],
    [4, "guitar answers itself, quicker", "guitar.then: 6:1/2 5:1/2 3:1/2 5:1/2 6:1 8:1 | 7:4"],
    [4, "bass pulls the floor from under it", "low.plays: ^1:5/2! ^8:3/2>-12 | ^1:3! ^8:1~ | ^1:5/2! ^8:3/2>-12 | ^1:5/2! ^5:1~ ^8:1/2", "low.grit: (0.5)"],
    [4, "dark. humming", "-beat low wall guitar finger", "heat = 0.42"],
    [4, "the guitar finds another way home", "+guitar", "guitar.plays: 5:3/2 7:1/2 8:2 | 10:3/2 9:1/2 7:2", "guitar.then: 8:3/2 7:1/2 6:1 5:1 | 5:4"],
    [4, "cello from the machine room", "const deep = strings(\"cello\", { octave: 2 })\n  .plays`1:4 | 3:4 | -1:4 | -2:4`\n  .means(\"sings\")", "heat = 0.55"],
    [2, "motor", "beat.kick: X---X---X---X---", "beat.filter: ([0.3, 0.7], 2)", "-beat.snare beat.hat beat.clap beat.rim", "heat = 0.45"],
    [1, "cable", "beat.kick: X-X-X-X-XXXXXXXX", "~beat.filter"],
    [1, "doors", "-beat hum deep guitar", "hush(1)"],
    [4, "!ground floor. everything", "+beat low wall guitar hum deep finger", "beat.kick: X-----X-------X- X--X------X-----", "guitar.plays: 8:3/2 7:1/2 5:2 | 7:3/2 5:1/2 3:2", "guitar.then: 6:3/2 5:1/2 3:1 1:1 | 2:4", "heat = 1"],
    [4, "both tunes, one over the other", "const two = clean({ octave: 5, level: -7 })\n  .plays`5:3/2 7:1/2 8:2 | 10:3/2 9:1/2 7:2`\n  .then`8:3/2 7:1/2 6:1 5:1 | 5:4`"],
    [4, "rolls between the floors", "beat.hat: x-x-3-x-x-x-6-x- x-x-x-8-x-3-6666"],
    [4, "bass sings it", "low.plays: ^8:3/2! ^7:1/2~ ^5:2 | ^1:3! ^8:1~ | ^1:7/2! ^1:1/2! | ^1:5/2! ^5:1~ ^8:1/2"],
    [4, "people get out", "-beat low wall two", "heat = 0.55"],
    [4, "doors close", "-hum deep finger", "heat = 0.4", "guitar.filter: ([1, 0.35], 4)"],
  ],
};

export default genre("trap", [VOICEMAIL, CEMENT, SAINT, CASSETTE, LULLABY, VAULT, SHIFT, ELEVATOR], {
  master: { loud: 0.5, top: 1 },
  house: {
    drums: { level: -3.5, press: 0.45, room: -60 }, "drums wide": { level: -3.5, press: 0.4, room: -60 },
    sub808: { level: -4.5, grit: 1.15, duck: { by: "kick", under: 120, much: 0.45 } },
    "bell dark": { level: -2, octave: 4, echo: -12, room: -12 }, "bell glass": { level: -4, echo: -14, room: -12 }, "bell cow": { level: -4, echo: -20, room: -18, wide: 0.15 },
    haze: { level: -12, octave: 3, room: -10, cut: 200 }, flute: { level: -5, echo: -14, room: -12 }, piano: { level: -3, echo: -18, room: -14 },
    strings: { level: -8, octave: 3, room: -10 }, supersaw: { level: -6, open: 8000, detune: 0.42, room: -14, echo: -18, duck: 0.35 }, pluck: { level: -10, room: -14, echo: -16 },
    "voice ah": { level: -11, room: -10, echo: -14 }, "voice oo": { level: -8, room: -9, echo: -12 }, "voice oh": { level: -12, room: -9 }, monks: { level: -11, octave: 2, room: -10 },
    shout: { level: -8, echo: -8, room: -12 }, tonewheels: { level: -8, room: -12 }, musicbox: { level: -4, echo: -12, room: -10 }, epiano: { level: -9, octave: 3, room: -10, cut: 160 },
    vibraphone: { level: -5, echo: -14, room: -12 }, harp: { level: -7, room: -10 }, nylon: { level: -2, echo: -14, room: -10 }, tubular: { level: -8, room: -5 }, singer: { level: -6, room: -7, echo: -14 },
    clean: { level: -3, echo: -12, room: -10 },
  },
});
