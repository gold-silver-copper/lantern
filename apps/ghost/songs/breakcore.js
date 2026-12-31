// Breakcore: eight programs. A break is played once and recorded, and `cut` puts it together again, an eighth a letter;
// against it something that is meant. (A bar is eight letters, or fewer where one is held with `_`.)
import { file, genre } from "../program.js";

const PAPER = {
  title: "paper cuts",
  code: file("paper cuts", [176, "a minor", 0.5, "i | VI | III | VII"], [2.8, 0.5], ["3/4", 0.4], `
const keys = piano({ octave: 4 })
  .plays\`5:3/2 3:1/2 1:2 | 6:3/2 5:1/2 3:2\`
  .then\`5:3/2 7:1/2 8:2 | 7:1 5:1 4:2\`

const amen = drums("break")
  .ride\`x-x-x-x-x-x-x-x-\`
  .kick\`X-x-------xx---- X-x-------x-----\`
  .snare\`----X--o-o--X--o -o--X--o-o----X-\`
  .tape(138)
//.cut\`ab cd ef gh | ij kl mn op\`

const low = reese({ open: 420 })
//.plays\`^1:3 ^5,:1~ | ^1:3/2 ^1:1/2 ^1:2\``),
  edits: [
    [4, "a drummer in the next room, a piano in this one", "amen.filter: (0.45)"],
    [4, "!open the door", "~amen.filter", "+amen low", "heat = 1"],
    [4, "first cut. just the corner", "amen.cut: ab cd ef g4h | ij kl ab c8_"],
    [4, "deeper", "amen.cut: ab cc ef g4h | ii k<l mn p6_ | ab cd aa g4h | ij c3k a4c8 g8/_"],
    [8, "piano stops to look at it", "-keys", "const pad = haze(\"strings\")\n  .chords`i | VI | III | VII`", "amen.cut: ab cd ef gh | aa cd ef g3p", "heat = 0.55"],
    [4, "a girl reads the letter backwards", "const her = voice(\"ah\", { octave: 4 })\n  .plays`8:3 7:1 | 5:4 | 8:3 10:1 | 9:4`\n  .means(\"aches\")", "amen.cut: ab c<d ef gh | aa c<d e4f g3p"],
    [2, "hold it to the light", "-low", "amen.filter: ([0.8, 0.3], 2)", "amen.cut: ab cd ef gh", "heat = 0.45"],
    [1, "tear", "amen.cut: c4c4 c6c6 c8c8 c8/_", "-her pad"],
    [1, "in two", "-amen", "hush(2)", "+keys", "-keys.then", "keys.plays: 5:3/2 3:1/2 1:2"],
    [4, "!confetti", "+keys amen low pad", "~amen.filter", "keys.plays: 5:3/2 3:1/2 1:2 | 6:3/2 5:1/2 3:2", "amen.cut: ab c4d ag g6h | a4b ck a^b c8/_ | ii kc ef g4p | c3c3 k<k ab g8_", "const stomp = drums(\"gabber\")\n  .kick`X-----X---X----- X---X---X-X-----`", "heat = 1"],
    [4, "every line answers the piano", "amen.cut: ab cd g4h g6_ | ab cd k<k c8/_ | ab cd ef g3g3 | c4^c4 c4c4 cv k p6_"],
    [4, "octaves. she means it now", "keys.and: 12:3/2 10:1/2 8:2 | 13:3/2 12:1/2 10:2 | 12:3/2 14:1/2 15:2 | 14:1 12:1 11:2"],
    [4, "bass runs", "low.plays: ^1:1 ^8:1/2 ^1:1/2 ^5:1 ^3:1 | ^1:1/2 ^1:1/2 ^8:1 ^7:1 ^5:1", "amen.cut: aa cc ef g4h | ab c8 k<l g6/__ | ab c4d af gh | c3c3 g4g4 c6c6 g8_"],
    [8, "half as fast. see what it was", "-stomp low keys.and", "amen.cut: a_b_ c_d_ | e_f_ g_h_", "amen.pitch: (-5)", "heat = 0.45", "keys.plays: 5:3 3:1 | 1:4 | 6:3 5:1 | 3:4", "-keys.then"],
    [4, "the girl again, forwards", "+her", "-amen", "heat = 0.4"],
    [2, "find the scissors", "+amen", "~amen.pitch", "amen.cut: ab ab ab ab | ab c4c4 ab c6c6", "amen.filter: ([0.25, 0.6], 2)", "-her", "heat = 0.45"],
    [1, "faster", "amen.cut: c4c4 c4c4 c8c8 c8c8", "amen.filter: ([0.6, 0.85], 1)", "-pad keys"],
    [1, "quiet, now", "-amen", "hush(3)", "keys.plays: 5:3/2 3:1/2 1:2", "+keys", "-keys.and keys.then"],
    [4, "!every piece at once", "+amen low stomp keys her pad", "~amen.filter", "keys.plays: 5:3/2 3:1/2 1:2 | 6:3/2 5:1/2 3:2", "amen.cut: ac g4k ab c6g | i<k a^c g8/_ c4 h | aa cc gg kk | c8c8 k<k< g6/_ p8_", "stomp.kick: X---X---X---X-X- X---X---X-X-X-X-", "heat = 1"],
    [4, "up a third. keep going", "key = \"c minor\"", "amen.cut: ab c4d ag g6h | a4b ck a^b c8/_ | ii kc ef g4p | c3c3 k<k ab g8_"],
    [4, "no more paper", "amen.cut: c4g4 c4g4 k6k6 p8/_ | aa cc gg cc | a8 c8 a8 c8 g8 c8 g8 k8 | c8/_ g8/_ k8/_ p8/_"],
    [4, "a clean edge", "-stomp low", "amen.cut: ab cd ef gh | ij kl mn op", "key = \"a minor\"", "heat = 0.6"],
    [4, "piano, one finger with a plaster on it", "-amen her pad keys.and", "heat = 0.4", "keys.filter: ([1, 0.4], 4)"],
  ],
};

const RAVE = {
  title: "rave from memory",
  code: file("rave from memory", [184, "f minor", 0.55, "i | i | VI | VII"], [1.8, 0.4], ["1/2", 0.45], `
const stabs = stab("rave", { octave: 4 })
  .plays\`1:3/4 1:3/4 1:1/2 -:1 3:1/2 1:1/2 | 1:3/4 1:3/4 5:1/2 4:2\`
  .then\`-1:3/4 -1:3/4 -1:1/2 -:1 1:1/2 -1:1/2 | 0:3/4 0:3/4 2:1/2 3:2\`

const hands = drums("machine")
  .clap\`----x-------x---\`
//.hat\`--x---x---x---x-\`

const thinker = drums("break")
//.hat\`x-x-x-x-x-x-x-x-\`
//.kick\`X-----x--xx----- X--x--x---x-----\`
//.snare\`----X--x-o--X--- ----X--o-x--X-o-\`
//.tape(130)
//.cut\`ab cd ef gh | ij kl mn op\`

const low = sub808({ drive: 3, ring: 1.6 })
//.plays\`^1:3/2 ^1:1/2 -:1 ^1:1 | ^1:1 ^8:1/2 ^1:1/2 ^5:2\``),
  edits: [
    [4, "1992, somebody told me about it"],
    [4, "!it was in a field", "+thinker low hands", "heat = 1"],
    [4, "the break was faster. was it?", "thinker.cut: ab c4d ef g6h | ab cd k<l g8/_"],
    [4, "siren. there was a siren", "const police = siren(\"rave\")\n  .plays`5:8 | -:8`", "thinker.cut: aa cd ef g4h | ab c3c3 a4b c8_ | ij kl mn op | c4c4 g6g6 k8k8 g8/_"],
    [8, "a piano, everybody crying", "-stabs police", "const keys = piano({ octave: 4 })\n  .chords`i | i | VI | VII`\n  .strums`x--x--x---x--x--`", "thinker.cut: ab cd ef gh", "heat = 0.55"],
    [2, "hands up", "-thinker low", "hands.clap: x---x---x---x---", "keys.filter: ([0.9, 0.4], 2)", "heat = 0.45"],
    [1, "higher", "hands.clap: x-x-x-x-xxxxxxxx", "hands.snare: x-x-x-x-xxxx4444"],
    [1, "the generator went", "-hands keys", "hush(2)"],
    [4, "!and came back", "+thinker low stabs keys", "~keys.filter", "~hands.snare", "hands.clap: ----x-------x---", "+hands", "const stomp = drums(\"gabber\")\n  .kick`X---X---X---X---`", "thinker.cut: ab c4c4 ef g6h | aa c<d kk g8/_", "heat = 1"],
    [4, "hoover. who let him in", "const hoover = stab(\"hoover\", { octave: 3 })\n  .plays`1:3 3:1 | 1:4 | -1:3 1:1 | 0:4`", "thinker.cut: ab cd g4g4 c8 h | a^b c<d kk g8/_ | ab c6d a4a4 gh | c3c3 g3g3 c6c6 g8_"],
    [4, "stabs in triplets, someone fell on the sampler", "stabs.plays: 1:2/3 1:2/3 3:2/3 5:2/3 4:2/3 3:2/3 | 1:2/3 1:2/3 3:2/3 1:2", "stabs.then: -1:2/3 -1:2/3 1:2/3 3:2/3 1:2/3 -1:2/3 | 0:2/3 0:2/3 2:2/3 0:2"],
    [4, "no kick. listen to it run", "-stomp low", "thinker.cut: a4b4 c4d4 e4f4 g4h4 | c8/_ k8/_ g8/_ p8/_"],
    [8, "morning. one speaker still on", "-thinker hands hoover stabs", "heat = 0.42", "keys.strums: x-------x---x---", "const her = voice(\"oo\", { octave: 4 })\n  .plays`8:3 7:1 | 5:4 | 6:3 8:1 | 7:4`\n  .means(\"aches\")"],
    [4, "somebody starts it again, slowly", "bpm = 150", "+thinker.hat thinker.kick thinker.snare thinker.tape", "thinker.filter: ([0.3, 0.6], 4)"],
    [2, "faster", "bpm = 168", "hands.clap: x---x---x-x-x-x-", "hands.hat: --x---x---x---x-", "-her", "heat = 0.45"],
    [1, "faster", "bpm = 184", "~thinker.filter", "thinker.cut: c4c4 c4c4 c8c8 c8c8", "-keys"],
    [1, "now", "-thinker hands", "hush(1)", "+police"],
    [4, "!the whole field", "+thinker hands low stabs hoover stomp keys", "-police", "stabs.plays: 1:3/4 1:3/4 1:1/2 -:1 3:1/2 1:1/2 | 1:3/4 1:3/4 5:1/2 4:2", "stabs.then: -1:3/4 -1:3/4 -1:1/2 -:1 1:1/2 -1:1/2 | 0:3/4 0:3/4 2:1/2 3:2", "hands.clap: ----x-------x---", "keys.strums: x--x--x---x--x--", "thinker.cut: ab c4d ag g6h | i<k a^c g8/_ c4 h | aa cc gg kk | c8c8 k<k< g6/_ p8_", "heat = 1"],
    [4, "up a tone, as they always did", "key = \"g minor\"", "+her"],
    [4, "kick in eighths", "stomp.kick: X-X-X-X-X-X-X-X-", "thinker.cut: c4g4 c4g4 k6k6 p8/_ | ab c<d ef g8 h"],
    [4, "once more for the ones at the back", "stomp.kick: X---X---X---X-X-", "thinker.cut: ab c4c4 ef g6h | aa c<d kk g8/_"],
    [4, "police", "-stomp thinker low hoover", "+police", "heat = 0.6"],
    [4, "it was not like that at all", "-police hands her stabs", "key = \"f minor\"", "heat = 0.4", "keys.filter: ([1, 0.35], 4)"],
  ],
};

const DENTIST = {
  title: "open wide",
  code: file("open wide", [198, "e phrygian", 0.55, "i | II | i | VII"], [1, 0.3], ["3/8", 0.5], `
const drill = acid({ octave: 2 })
  .plays\`1:1/4 1:1/4 8:1/4 1:1/4 2:1/4 1:1/4 5:1/4~ 8:1/4 1:1/4 1:1/4 7:1/4~ 8:1/4 2:1/4 1:1/4 5:1/2\`
  .open(-0.8, 0.2)

const lamp = bell("dark", { octave: 4 })
//.plays\`5:2 6:1 5:1 | 2:4 | 5:2 6:1 8:1 | 7:4\`

const rotor = drums("steel")
//.hat\`x-x-x-x-x-x-x-x-\`
//.kick\`X--x--x---x----- X-x---x--x------\`
//.snare\`----X--o----X--o ----X--o-o--X-oo\`
//.tape(150)
//.cut\`ab cd ef gh | ij kl mn op\``),
  edits: [
    [4, "this will not hurt"],
    [4, "!it hurts", "+rotor lamp", "~drill.open", "heat = 1"],
    [4, "bit deeper", "rotor.cut: a4b cd e6f gh | a<b c8 kl g8/__", "drill.open: (0.2, 0.9)"],
    [4, "kick against the chair", "const boots = drums(\"gabber\")\n  .kick`X---X---X---X-xx`", "rotor.cut: ab c4c4 a8 c g4h | i<j k6l c8c8 p8/_"],
    [8, "gas. she counts for you", "-boots drill", "const she = singer(\"soprano\", { octave: 4 })\n  .plays`5:3 6:1 | 5:2 2:2 | 5:3 8:1 | 7:4`\n  .means(\"sings\")", "rotor.cut: ab cd ef gh", "heat = 0.5"],
    [2, "numb", "rotor.filter: ([0.8, 0.25], 2)", "-lamp", "heat = 0.45"],
    [1, "ten, nine", "rotor.cut: c4_c4_ c8_c8_", "-she"],
    [1, "...", "-rotor", "hush(3)"],
    [4, "!wrong tooth", "~rotor.filter", "+rotor boots drill lamp", "rotor.cut: c8/_ g8/_ k8/_ c8/_ | a4c4 a4c4 g8g8 p8/_ | ab c<d e<f g<h | c3c3 c6c6 c8c8 c8^_", "drill.grit: (0.8)", "heat = 1"],
    [4, "he brings a second one", "const drill2 = acid({ wave: \"square\", octave: 3, level: -12 })\n  .plays`8:1/4 -:1/4 8:1/4 9:1/4~ 8:1/4 -:1/4 5:1/2`", "rotor.cut: a4b cd e6f gh | a<b c8 kl g8/__"],
    [4, "kick goes in fours", "boots.kick: XxxxXxxxXxxxXxxx", "rotor.cut: ac ac g4g4 c8/_ | aa g6_ k<k< p8_"],
    [4, "somebody in the waiting room can hear", "const man = scream(\"growl\")\n  .plays`-:2 1:2 | -:4 | -:2 2:2>-5 | -:4`"],
    [8, "a waiting room", "-rotor boots drill drill2 man", "heat = 0.4", "lamp = musicbox({ octave: 5 })", "bpm = 120"],
    [4, "a magazine from 1998", "+she", "she.plays: 5:3 6:1 | 5:2 2:2 | 5:3 8:1 | 7:4", "bpm = 132"],
    [2, "your name", "bpm = 170", "rotor.cut: ab cd ef gh", "rotor.filter: ([0.25, 0.5], 2)", "+rotor", "-she", "heat = 0.45"],
    [1, "again", "bpm = 198", "rotor.cut: c6c6 c6c6 c8c8 c8c8", "rotor.filter: ([0.5, 0.9], 1)", "-lamp"],
    [1, "sit", "-rotor", "hush(2)"],
    [4, "!all thirty two", "~rotor.filter", "+rotor boots drill drill2 lamp man", "lamp = bell(\"dark\", { octave: 4 })", "boots.kick: X---X---X---X-xx", "rotor.cut: c8/_ g8/_ a4c4 g8 h | ii k6k6 a^b g8/_ | c4c4 a4a4 g4g4 k4k4 | p8/_ p8/_ c8^_ c8v_", "heat = 1"],
    [4, "she sings through it", "+she", "drill.fast: (1/2)", "rotor.cut: ab c4d ef g6h | aa cd k<l g8/_"],
    [4, "both drills, both speeds", "~drill.fast", "boots.kick: XxxxX-X-XxxxX-X-", "rotor.cut: a8b8 c8d8 e8f8 g8h8 | c3c3 g3g3 k3k3 p3p3"],
    [4, "spit", "-boots drill2 man", "rotor.cut: a_c_ g_k_ | p<_ p<_ c8/_ c8/_", "heat = 0.6"],
    [4, "rinse", "-rotor drill", "lamp.filter: ([1, 0.4], 4)", "heat = 0.4"],
  ],
};

const POSTCARD = {
  title: "postcard, torn",
  code: file("postcard, torn", [170, "d major", 0.5, "IV | V | iii | vi"], [2.6, 0.45], ["3/4", 0.42], `
const saws = supersaw({ octave: 4 })
  .plays\`8:3/2 9:1/2 10:2 | 9:3/2 8:1/2 5:2\`
  .then\`7:3/2 8:1/2 9:1 7:1 | 8:3 5:1\`

const bed = epiano({ octave: 3 })
  .chords\`IV7 | V | iii7 | vi7\`

const reel = drums("break")
//.hat\`x-xxx-x-x-xxx-x-\`
//.kick\`X--x--x---x----- X-x---x--x------\`
//.snare\`----X--o----X--o ----X--o-o--X-oo\`
//.open\`---------------- --------------x-\`
//.tape(144)
//.cut\`ab cd ef gh | ij kl mn op\`

const low = reese({ open: 470 })
//.plays\`^1:3 ^5,:1 | ^1:3/2 ^8:1/2 ^1:2\``),
  edits: [
    [4, "wish you were here"],
    [4, "!no, really", "+reel low", "heat = 1"],
    [4, "written small to fit more", "reel.cut: ab cd ef g4h | ij kl mn p6_"],
    [4, "a voice on the back", "const her = voice(\"ah\", { octave: 4 })\n  .plays`-:2 5:1 6:1 | 8:4 | -:2 5:1 7:1 | 6:4`", "reel.cut: ab c<d ef gh | aa cd k4l g8/_"],
    [8, "only the bed, and the weather", "-saws", "reel.cut: ab cd ef gh | ab cd ef g3p", "heat = 0.52", "const drip = musicbox({ octave: 6 })\n  .plays`5:1/2 3:1/2 1:1 -:2 | 5:1/2 2:1/2 0:1 -:2`"],
    [2, "stamp", "-low", "reel.filter: ([0.8, 0.3], 2)", "heat = 0.45"],
    [1, "stamp stamp", "reel.cut: c4c4 c4c4 c8c8 c8/_", "-her drip"],
    [1, "post", "-reel bed", "hush(1)", "saws.plays: 8:3/2 9:1/2 10:2", "+saws.plays"],
    [4, "!it arrives", "~reel.filter", "+saws reel low bed her", "saws.plays: 8:3/2 9:1/2 10:2 | 9:3/2 8:1/2 5:2", "reel.cut: ab c4d ef g6h | aa cd k<l g8/_ | ij c4l mn op | c3c3 g3g3 c6c6 g8/_", "const stomp = drums(\"gabber\")\n  .kick`X-----X--------- ------X---------`", "heat = 1"],
    [4, "read it aloud", "saws.and: 12:4 | 11:3 9:1 | 11:4 | 12:3 10:1"],
    [4, "torn down the middle", "reel.cut: a4b4 cd e<f gh | c8/_ c8v_ kk g8/_"],
    [4, "the other half is prettier", "way: ii | IV | I | V", "bed.chords: ii7 | IV7 | I | V", "saws.plays: 9:3/2 8:1/2 6:2 | 8:3/2 9:1/2 11:2", "saws.then: 10:3/2 9:1/2 8:1 5:1 | 9:4", "-saws.and"],
    [8, "a beach in december", "-reel stomp low saws", "heat = 0.42", "bpm = 128", "+drip"],
    [4, "she reads it slowly", "her.plays: 8:3 9:1 | 10:4 | 9:3 8:1 | 7:4", "her.means: (\"aches\")", "way: IV | V | iii | vi", "bed.chords: IV7 | V | iii7 | vi7"],
    [2, "run for the last collection", "bpm = 156", "+reel", "reel.cut: ab ab ab ab", "reel.filter: ([0.3, 0.6], 2)", "-drip", "heat = 0.45"],
    [1, "run", "bpm = 170", "reel.cut: c4c4 c4c4 c8c8 c8c8", "~reel.filter", "-bed her"],
    [1, "wait", "-reel", "hush(2)"],
    [4, "!both halves, taped", "+saws reel low bed her stomp drip", "saws.plays: 8:3/2 9:1/2 10:2 | 9:3/2 8:1/2 5:2", "saws.then: 7:3/2 8:1/2 9:1 7:1 | 8:3 5:1", "saws.and: 12:4 | 11:3 9:1 | 11:4 | 12:3 10:1", "reel.cut: ac g4k ab c6g | i<k a^c g8/_ c4 h | ab cd ef g4h | c8c8 k<k< g6/_ p8_", "heat = 1"],
    [4, "bass learns the tune", "low.plays: ^1:1 ^3:1/2 ^5:1/2 ^8:2 | ^1:1 ^5:1/2 ^3:1/2 ^1:2"],
    [4, "up a third, because of course", "key = \"f major\"", "reel.cut: aa c4c4 ef g6h | ab cd k<l g8/_"],
    [4, "every sentence twice", "reel.cut: ab ab cd cd | g4g4 k4k4 c8c8 g8/_"],
    [4, "love", "-reel stomp low", "key = \"d major\"", "heat = 0.55"],
    [4, "no name", "-saws her", "heat = 0.4", "bed.filter: ([1, 0.4], 4)"],
  ],
};

const REQUIEM = {
  title: "requiem for a hard drive",
  code: file("requiem for a hard drive", [188, "g harmonic", 0.5, "i | iv | V | i"], [4.6, 0.45], ["1/2", 0.4], `
const nave = choir({ octave: 3 })
  .chords\`i | iv | V | i\`

const bow = strings("violin", { octave: 4 })
  .plays\`8:2 7:1 8:1 | 9:1 8:1 6:2 | 7:2 5:1 7:1 | 8:4\`
  .means("sings")

const march = drums("break")
//.ride\`x---x---x---x---\`
//.kick\`X-x-----X-x---x- X-x-----X--x----\`
//.snare\`----X-------X--- ----X--o----X-x-\`
//.tape(126)
//.cut\`ab cd ef gh | ij kl mn op\`

const low = contrabass({ octave: 2 })
//.plays\`^1:1/2 ^1:1/2 ^8:1/2 ^1:1/2 ^5:1/2 ^1:1/2 ^8:1/2 ^5:1/2\``),
  edits: [
    [4, "all rise"],
    [4, "!click. click. click", "+march low", "heat = 1"],
    [4, "strings hurry past the coffin", "const run = strings(\"viola\", { octave: 4 })\n  .chords`i | iv | V | i`\n  .arp(1/4, [0, 1, 2, 3, 2, 1, 2, 1])", "march.cut: ab c4d ef gh | ij k<l mn g8/_"],
    [4, "seek error", "march.cut: a8 a8 c8 c8 ef g4h | aa cc kk g8/_ | ab cd a4b c6_ | c3c3 g3g3 c8c8 p8/_"],
    [8, "eulogy", "-march run low", "const priest = singer(\"bass\", { octave: 2 })\n  .plays`8:3 7:1 | 6:4 | 5:3 7:1 | 8:4`\n  .means(\"sings\")", "heat = 0.45", "-bow"],
    [2, "somebody shakes it", "march.cut: ab ab ab ab", "+march", "march.filter: ([0.25, 0.55], 2)", "-priest", "heat = 0.45"],
    [1, "it spins", "march.cut: a4a4 a4a4 a8a8 a8a8", "march.filter: ([0.5, 0.9], 1)", "-nave"],
    [1, "it stops", "-march", "hush(3)", "+bow", "bow.plays: 8:4"],
    [4, "!dies irae", "~march.filter", "+march low nave run", "bow.plays: 8:2 7:1 8:1 | 9:1 8:1 6:2 | 7:2 5:1 7:1 | 8:4", "march.cut: ab c4c4 ef g6h | i<j k4l a^b g8/_", "const stomp = drums(\"gabber\")\n  .kick`X---X---X---X-X-`", "low = reese({ open: 520 })", "low.plays: ^1:1 ^8:1/2 ^1:1/2 ^5:1 ^1:1", "heat = 1"],
    [4, "an organ falls down the stairs", "const pipes = organ(\"full\", { octave: 3 })\n  .chords`i | iv | V | i`\n  .strums`X--X--X---X--X--`"],
    [4, "bad sectors", "march.cut: a8a8 c8c8 a8^a8^ c8vc8v | g6g6 k6k6 c8/_ p8/_"],
    [4, "a priest who used to be in a band", "const priest2 = scream(\"growl\")\n  .plays`1:4 | -:4 | 1:3>-5 -:1 | -:4`", "march.cut: aa cc ef g4h | ab c<d kk g8/_"],
    [8, "one violin left", "-march stomp low nave run pipes priest2", "heat = 0.42", "bpm = 124", "bow = violin({ octave: 4 })"],
    [4, "the family comes in", "+nave", "nave.means: (\"breathes\")"],
    [2, "head parks itself", "bpm = 160", "+march", "march.cut: ab ab c4b c4c4", "march.filter: ([0.25, 0.6], 2)", "-bow", "heat = 0.45"],
    [1, "power", "bpm = 188", "march.cut: c4c4 c6c6 c8c8 c8/_", "~march.filter", "-nave"],
    [1, "no", "-march", "hush(2)"],
    [4, "!resurrexit", "+march stomp low nave run pipes bow", "bow = strings(\"violin\", { octave: 5 })", "march.cut: ac g4k ab c6g | i<k a^c g8/_ c4 h | aa cc gg kk | c8c8 k<k< g6/_ p8_", "heat = 1"],
    [4, "chords climb over the pew", "way: i | VI | iv | V", "nave.chords: i | VI | iv | V", "run.chords: i | VI | iv | V", "pipes.chords: i | VI | iv | V", "bow.plays: 8:2 10:2 | 10:1 9:1 8:2 | 8:2 6:1 8:1 | 7:4"],
    [4, "faster than it ever was", "march.cut: a4c4 a4c4 g4k4 g4k4 | c8/_ g8/_ k8/_ p8/_", "stomp.kick: X-X-X-X-X-X-X-X-", "+priest2"],
    [4, "back to the first verse", "way: i | iv | V | i", "nave.chords: i | iv | V | i", "run.chords: i | iv | V | i", "pipes.chords: i | iv | V | i", "bow.plays: 8:2 7:1 8:1 | 9:1 8:1 6:2 | 7:2 5:1 7:1 | 8:4", "stomp.kick: X---X---X---X-X-"],
    [4, "dust", "-march stomp low pipes priest2 run", "heat = 0.5"],
    [4, "eject", "-bow", "bpm = 140", "heat = 0.4"],
  ],
};

const LIVES = {
  title: "eight lives",
  code: file("eight lives", [204, "c major", 0.6, "I | V | vi | IV"], [0.9, 0.2], ["3/8", 0.4], `
const cat = lead({ shape: "square", voices: 1, octave: 5 })
  .plays\`5:1/2 3:1/2 5:1/2 8:1 7:1/2 5:1 | 9:1/2 7:1/2 5:1/2 7:3/2 -:1\`
  .then\`8:1/2 7:1/2 8:1/2 10:1 8:1/2 5:1 | 6:1/2 8:1/2 6:1/2 5:3/2 -:1\`

const paws = lead({ shape: "square", voices: 1, octave: 4, level: -14 })
  .chords\`I | V | vi | IV\`
  .arp(1/4, [0, 2, 1, 3])

const box = drums("machine")
//.hat\`x-x-x-x-x-x-x-x-\`
//.kick\`X-x---x---x--x-- X-x---x---x--x--\`
//.snare\`----X--o-o-oX--o ----X--o-o-oX-oo\`
//.tape(168)
//.cut\`ab cd ef gh | ij kl mn op\`

const low = sub808({ drive: 3, ring: 0.8 })
//.plays\`^1:1/2 ^8:1/2 ^5:1/2 ^8:1/2 ^1:1/2 ^8:1/2 ^5:1/2 ^3:1/2\``),
  edits: [
    [4, "insert coin"],
    [4, "!level one", "+box low", "heat = 1"],
    [4, "jump", "box.cut: ab c4^d ef gh | a^b cd e^f g8/_", "cat.then: 8:1/2 7:1/2 8:1/2 10:1 8:1/2 5:1 | 6:1/2 8:1/2 6:1/2 12:3/2 -:1"],
    [4, "spikes", "box.cut: a4 c4 a4 c4 g8/_ kl | ab cd ef g6h | c3c3 a3a3 g8 g8 gh | a^c^ avcv kk g8/_"],
    [8, "underwater level", "-low cat", "paws = musicbox({ octave: 5, level: -11 })", "bpm = 136", "box.cut: ab cd ef gh", "box.filter: (0.45)", "heat = 0.45"],
    [2, "air bubbles", "bpm = 180", "-box", "paws.filter: ([0.5, 1], 2)", "heat = 0.45"],
    [1, "boss door", "bpm = 204", "~box.filter", "box.cut: c4c4 c4c4 c8c8 c8/_", "+box", "-paws"],
    [1, "save?", "-box", "hush(2)", "cat.plays: 5:1/2 3:1/2 1:1 -:2", "+cat.plays", "-cat.then"],
    [4, "!it has three heads", "+cat box low paws", "paws = lead({ shape: \"square\", voices: 1, octave: 4, level: -14 })", "~paws.filter", "cat.plays: 5:1/2 3:1/2 5:1/2 8:1 7:1/2 5:1 | 9:1/2 7:1/2 5:1/2 7:3/2 -:1", "way: vi | IV | I | V", "paws.chords: vi | IV | I | V", "box.cut: ab c4c4 ef g6h | a^b c<d kk g8/_", "const stomp = drums(\"gabber\")\n  .kick`X---X---X---X---`", "heat = 1"],
    [4, "saws come out of the wall", "const saws = supersaw({ octave: 4 })\n  .chords`vi | IV | I | V`\n  .strums`x--x--x-x--x--x-`"],
    [4, "one head down", "box.cut: c8/_ g8/_ a4c4 g8 h | ii k6k6 a^b g8/_", "cat.octave: (-1)"],
    [4, "two", "~cat.octave", "box.cut: a8b8 c8d8 e8f8 g8h8 | c3c3 g3g3 c6c6 p8/_", "low.plays: ^1:1/4 ^1:1/4 ^8:1/2 ^1:1/4 ^1:1/4 ^8:1/2 ^5:1/4 ^5:1/4 ^8:1/2 ^7:1/2 ^5:1/2"],
    [8, "it was somebody's mother", "-box stomp low saws paws", "heat = 0.42", "bpm = 120", "const keys = epiano({ octave: 3 })\n  .chords`vi7 | IV7 | I | V`", "cat = flute({ octave: 5 })", "cat.fast: (1/2)"],
    [4, "she says keep the coins", "const her = voice(\"oo\", { octave: 4 })\n  .plays`6:3 5:1 | 4:4 | 3:3 5:1 | 2:4`", "-cat"],
    [2, "last life", "bpm = 180", "-her", "box.cut: ab ab ab ab", "box.filter: ([0.3, 0.7], 2)", "+box", "heat = 0.45"],
    [1, "go", "bpm = 204", "~box.filter", "box.cut: a4a4 c4c4 a8a8 c8c8", "-keys"],
    [1, "go go", "-box", "hush(1)", "const yell = shout([\"go\"])\n  .plays`-:2 1:1@go -:1`"],
    [4, "!high score", "~yell", "+box stomp low saws paws cat", "~cat.fast", "cat = lead({ shape: \"square\", voices: 1, octave: 5 })", "way: I | V | vi | IV", "paws.chords: I | V | vi | IV", "saws.chords: I | V | vi | IV", "box.cut: ac g4k ab c6g | i<k a^c g8/_ c4 h | aa cc gg kk | c8c8 k<k< g6/_ p8_", "heat = 1"],
    [4, "up. always up", "key = \"d major\"", "+keys"],
    [4, "up", "key = \"e major\"", "box.cut: ab c4^d ef gh | a^b cd e^f g8/_", "stomp.kick: X-X-X-X-X-X-X-X-"],
    [4, "names of everybody who made this", "-stomp", "key = \"c major\"", "bpm = 180", "heat = 0.65", "box.cut: ab cd ef gh"],
    [4, "continue?", "-box low saws keys", "bpm = 140", "heat = 0.4"],
  ],
};

const MODEM = {
  title: "rain on a modem",
  code: file("rain on a modem", [166, "b minor", 0.45, "i | VII | VI | VI"], [5, 0.6], ["3/4", 0.5], `
const rain = haze("air", { octave: 4 })
  .chords\`i9 | VII | VI7 | VI7\`

const box = musicbox({ octave: 5 })
  .plays\`8:1 5:1/2 7:3/2 5:1 | 9:1 7:1/2 5:5/2\`
  .then\`8:1 5:1/2 10:3/2 9:1 | 8:1/2 7:1/2 5:3\`

const wire = drums("break")
  .hat\`x-x-x-x-x-x-x-x-\`
  .kick\`X---------x----- X-----x---x-----\`
  .snare\`----X--o-o--X--- ----X--o-o--X-o-\`
  .tape(120)
//.cut\`ab cd ef gh | ij kl mn op\`
  .filter(0.4)

const low = reese({ open: 380 })
//.plays\`^1:4 | -:1 ^1:3\``),
  edits: [
    [4, "dialling"],
    [4, "somebody picks up in 1999", "wire.filter: ([0.4, 0.9], 4)"],
    [4, "!connected", "~wire.filter", "+wire low", "heat = 1", "wire.cut: ab cd ef g4h | ab c<d mn p6_"],
    [4, "packets arrive in the wrong order", "wire.cut: ef cd ab g4h | c<d ab gh c8/_ | kl ij op mn | c3c3 h<h< g6g6 c8/_"],
    [4, "a voice between the packets", "const her = voice(\"oo\", { octave: 4 })\n  .plays`5:4 | 7:3 5:1 | 8:4 | 7:2 5:2`\n  .means(\"aches\")"],
    [8, "half duplex", "wire.cut: a_c_ e_g_ | i_k_ m~_p_", "low.plays: ^1:8", "-box", "heat = 0.5"],
    [2, "noise on the line", "wire.cut: ab c#d# ef g#h# | c4#c4# c6#c6# c8#c8# c8#_", "wire.filter: ([0.8, 0.35], 2)", "-low", "heat = 0.45"],
    [1, "retry", "wire.cut: c8c8 c8c8 c8c8 c8/_", "-her"],
    [1, "no carrier", "-wire rain", "hush(2)", "+box.plays", "box.plays: 8:1 5:1/2 7:3/2 5:1"],
    [4, "!carrier", "~wire.filter", "+wire low rain box", "box.plays: 8:1 5:1/2 7:3/2 5:1 | 9:1 7:1/2 5:5/2", "low.plays: ^1:2 ^5,:1 ^1:1 | ^1:3/2 ^8:1/2 ^1:2", "wire.cut: ab c4d ef g6h | aa c<d kk g8/_ | ef cd ab c4h | g3g3 c3c3 k6k6 p8/_", "const saws = supersaw({ octave: 4 })\n  .chords`i | VII | VI | VI`", "heat = 1"],
    [4, "faster protocol", "wire.cut: a4b cd g4h c8_ | ij k4k4 c<g g8/_", "const stomp = drums(\"gabber\")\n  .kick`X-----X-----X---`"],
    [4, "everything you ever sent", "her.plays: 12:4 | 11:3 9:1 | 10:4 | 9:2 8:2", "+her", "wire.cut: ab c8 ef g8 h_ | c4c4 ab c<d g8/_ | ac gk ac gk | c8v_ c8_ c8^_ g8/_"],
    [4, "drawn out. grain by grain", "wire.cut: a~_ c~_ g4g4 k~_ | c~___ g8/_ p8/_", "low.bright: (0.5)"],
    [8, "the rain, the actual rain", "-wire low stomp saws her", "heat = 0.4", "box = piano({ octave: 4 })", "~low.bright"],
    [4, "typing...", "wire.cut: ab cd ef gh", "wire.pitch: (-7)", "wire.filter: (0.45)", "+wire", "heat = 0.45"],
    [2, "typing...", "~wire.pitch", "wire.cut: ab ab c4b c4c4", "wire.filter: ([0.4, 0.8], 2)", "-rain", "heat = 0.45"],
    [1, "send", "wire.cut: c4c4 c6c6 c8c8 c8/_", "~wire.filter", "-box"],
    [1, "seen", "-wire", "hush(3)"],
    [4, "!she answers", "+wire low rain saws stomp her box", "box = bell(\"glass\", { octave: 5 })", "wire.cut: ac g4k ab c6g | i<k a^c g8/_ c4 h | aa cc gg kk | c8c8 k<k< g6/_ p8_", "heat = 1"],
    [4, "with her whole heart, in lower case", "way: VI | VII | i | III", "saws.chords: VI | VII | i | III", "rain.chords: VI7 | VII | i9 | III", "wire.cut: ab c4d ef g6h | aa c<d kk g8/_"],
    [4, "attachment", "wire.cut: a8b8 c8d8 e8f8 g8h8 | c3c3 g3g3 c6c6 p8/_", "stomp.kick: X---X---X-X-X-X-"],
    [4, "and again from the top", "way: i | VII | VI | VI", "saws.chords: i | VII | VI | VI", "rain.chords: i9 | VII | VI7 | VI7", "wire.cut: ab cd ef g4h | ab c<d mn p6_"],
    [4, "logging off", "-wire low stomp her", "heat = 0.5", "saws.filter: ([0.8, 0.25], 4)"],
    [4, "rain", "-saws box", "heat = 0.36"],
  ],
};

const PLATE = {
  title: "uncle's dubplate",
  code: file("uncle's dubplate", [180, "g minor", 0.6, "i | i | VII | i"], [2.4, 0.5], ["3/4", 0.6], `
const chop = stab("organ", { octave: 3 })
  .chords\`i | i | VII | i\`
  .strums\`--x---x---x---x-\`

const horn = trombone({ octave: 3 })
  .plays\`5:1/2 5:1/2 7:1 5:1 -:1 | 4:1/2 3:1/2 1:1 -:2\`
  .then\`4:1/2 4:1/2 5:1 4:1 -:1 | 3:1/2 2:1/2 1:1 -:2\`

const brother = drums("break")
//.ride\`x-x-x-x-x-x-x-x-\`
//.kick\`X-x-------xx---- X-x-------x-----\`
//.snare\`----X--o-o--X--o -o--X--o-o----X-\`
//.tape(140)
//.cut\`ab cd ef gh | ij kl mn op\`

const low = sub808({ drive: 2, ring: 3 })
//.plays\`1:3/2 -:1/2 5,:1 1:1 | 1:3/2 3:1/2 4:1 5,:1 | 0:3/2 -:1/2 4,:1 0:1 | 1:1 5,:1 1:2\``),
  edits: [
    [4, "he kept it in a biscuit tin"],
    [4, "bass. mind the shelf", "+low"],
    [2, "pull it back", "-low", "chop.filter: ([1, 0.4], 2)", "const mc = shout([\"rewind\", \"come\"])\n  .plays`-:2 1:2@rewind`", "heat = 0.45"],
    [4, "!come again", "~mc", "~chop.filter", "+low brother", "heat = 1"],
    [4, "slice it with his good knife", "brother.cut: ab cd ef g4h | ij kl ab c8/_ | ab c<d ef gh | c4c4 k4k4 mn p8/_"],
    [4, "siren, once", "const wail = siren(\"dub\")\n  .plays`5:3 -:5 | -:8`", "brother.cut: aa cd ef g6h | ab c3c3 kl g8/_"],
    [8, "version. horn out, echo in", "-horn wail", "brother.cut: ab .d .f gh | i. kl .. op", "delay = echo({ beats: 3/4, again: 0.85 })", "heat = 0.55"],
    [2, "a girl on the stairs, humming", "-brother low", "delay = echo({ beats: 3/4, again: 0.6 })", "const her = voice(\"oo\", { octave: 4 })\n  .plays`5:3 4:1 | 3:2 1:2`", "heat = 0.45"],
    [1, "hey", "-her chop", "brother.cut: c4c4 c4c4 c8c8 c8/_", "+brother"],
    [1, "pull up", "-brother", "hush(1)", "const mc = shout([\"rewind\"])\n  .plays`1:2@rewind -:2`"],
    [4, "!the other side", "~mc", "+chop horn low brother", "brother.cut: ab c4c4 ef g6h | aa c<d kk g8/_ | ij kl ab c4d | g3g3 c3c3 a^c^ g8/_", "const stomp = drums(\"gabber\")\n  .kick`X-------X--X----`", "low.grit: (0.7)", "heat = 1"],
    [4, "rave stab, he did not approve", "const needle = stab(\"rave\", { octave: 4 })\n  .plays`-:1 1:1/2 -:1/2 1:3/4 3:3/4 1:1/2 | -:4`"],
    [4, "horns harmonise in the kitchen", "const horn2 = trumpet({ octave: 4 })\n  .plays`7:1/2 7:1/2 9:1 7:1 -:1 | 6:1/2 5:1/2 3:1 -:2`\n  .then`6:1/2 6:1/2 7:1 6:1 -:1 | 5:1/2 4:1/2 3:1 -:2`", "brother.cut: ab cd g4h c8_ | a4b cd k<l g8/_"],
    [4, "the needle jumps", "brother.cut: ab ab ab ab | c8c8 ab ab g8/_", "stomp.kick: X---X---X---X-X-"],
    [8, "steppers. half the speed, twice the weight", "-stomp needle horn2", "brother.cut: a_._ g___ | a_b_ g___", "low.plays: 1:4 | 1:3 5,:1 | 0:4 | 1:4", "heat = 0.5"],
    [4, "just the tin", "-brother low horn", "heat = 0.42", "+her"],
    [2, "wheel", "brother.cut: ab cd ab cd", "brother.filter: ([0.3, 0.7], 2)", "+brother", "-her", "heat = 0.45"],
    [1, "wheel!", "~brother.filter", "brother.cut: c4c4 c6c6 c8c8 c8/_", "-chop"],
    [1, "and", "-brother", "hush(2)", "+wail", "wail.plays: 5:2 -:2"],
    [4, "!forward", "+brother low chop horn horn2 stomp needle", "-wail", "low.plays: 1:3/2 -:1/2 5,:1 1:1 | 1:3/2 3:1/2 4:1 5,:1 | 0:3/2 -:1/2 4,:1 0:1 | 1:1 5,:1 1:2", "brother.cut: ac g4k ab c6g | i<k a^c g8/_ c4 h | aa cc gg kk | c8c8 k<k< g6/_ p8_", "heat = 1"],
    [4, "one more slice", "brother.cut: a4c4 a4c4 g4k4 g4k4 | ab c<d ef g8 h"],
    [4, "whole family on the stairs", "+her", "brother.cut: ab cd ef g4h | ij kl ab c8/_"],
    [4, "lid on", "-brother stomp low needle horn2", "delay = echo({ beats: 3/4, again: 0.8 })", "heat = 0.5"],
    [4, "biscuits", "-horn her", "heat = 0.4", "delay = echo({ beats: 3/4, again: 0.6 })"],
  ],
};

export default genre("breakcore", [PAPER, RAVE, DENTIST, POSTCARD, REQUIEM, LIVES, MODEM, PLATE], {
  master: { loud: 0.8, top: 0 },
  house: {
    drums: { level: -2.5, press: 0.4, room: -60 }, "drums gabber": { level: -8, press: 0, room: -60 }, "drums machine": { level: -4, press: 0.3, room: -60 }, "drums steel": { level: -4, press: 0.35, room: -60 },
    reese: { level: -7, duck: 0.4 }, sub808: { level: -6, duck: 0.4 }, contrabass: { level: -4, duck: 0.3 }, acid: { level: -8, res: 0.88, drive: 3, duck: 0.35 },
    piano: { level: -2, room: -13, echo: -20, duck: 0.15 }, epiano: { level: -7, room: -12 }, haze: { level: -10, room: -9, duck: 0.4 }, supersaw: { level: -7, open: 6500, room: -12, echo: -18, duck: 0.35 },
    "voice ah": { level: -6, room: -8, echo: -12, duck: 0.15 }, "voice oo": { level: -5, room: -7, echo: -12, duck: 0.15 }, singer: { level: -5, room: -8, echo: -16, duck: 0.2 }, choir: { level: -8, room: -7, duck: 0.3 },
    stab: { level: -7, room: -12, echo: -12, duck: 0.3 }, "stab hoover": { level: -10, room: -12, echo: -16, duck: 0.4 }, siren: { level: -15, room: -10, echo: -8 }, bell: { level: -2, room: -12, echo: -14 }, musicbox: { level: -3, room: -9, echo: -12 },
    strings: { level: -6, room: -9, duck: 0.2 }, violin: { level: -3, room: -7, duck: 0.1 }, organ: { level: -10, room: -9, duck: 0.35 }, lead: { level: -7, room: -20, echo: -16, duck: 0.2 }, flute: { level: -4, room: -9, echo: -12 },
    trombone: { level: -5, room: -12, echo: -9, duck: 0.2 }, trumpet: { level: -8, room: -12, echo: -12, duck: 0.2 }, scream: { level: -8, room: -12, echo: -14, duck: 0.2 }, shout: { level: -6, room: -10, echo: -8 },
  },
});
