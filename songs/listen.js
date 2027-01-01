// Listen: one tune is written, by hand. Everybody else has only ears: he finishes her sentences, the boy stamps where she speaks and claps where she holds, the cellar
// takes her chord. So one letter of hers is a letter of everybody's. What stands in the rooms is put together here, and a commit says what is in which of them.
import { genre } from "../ghost/song.js";

const head = (heat, key = "e minor") => `// the walls are thin
const bpm = 168
const key = "${key}"
const heat = ${heat}
const hall = room({ seconds: 2.2, dark: 0.5 })
const delay = echo({ beats: 3/4, again: 0.35 })`;
/** Flat three: what she plays, how long her shortest note is, and how long her last. */
const A = "say(1, 5, 3), say(4, 8, 6),\n        say(6, 10, 8), say(5, 9, 7)", HIGH = A.replace("4, 8", "4, 11"), B = "sing(8, 5), sing(10, 7),\n        sing(7, 4), sing(6, 9)", BOTH = "say(1, 5, 3), say(4, 11, 6), say(6, 10, 8),\n        say(5, 9, 7), sing(8, 5), sing(10, 7),\n        sing(7, 4), sing(6, 9)";
const say = (last) => `const say = (from, top, end) =>
  [[from, u], [top, 2*u], [top - 1, u],
   [top - 3, u], [end, ${last}*u]]
`, sing = `const sing = (top, end) =>
  [[top, 3*u], [top - 1, u],
   [top - 2, 3*u], [end, u]]
`;
const her = (plays = A, { u = "1/2", last = 3, more = "" } = {}) => `const u = ${u}
${plays.includes("sing(") && !plays.includes("say(") ? "" : say(last)}${plays.includes("sing(") ? sing : ""}const her = harpsichord({ octave: 4 })
  .play(${plays})${more}`;
/** Flat four waits for her next note and goes to it by steps. */
const him = (from = "- 2 - 2*wait/u", then = "+ 1", more = "") => `const ticks = [...Array(her.beats / u)]
  .map((_, i) => i * u)
const him = piano({ octave: 4 })
  .play(ticks.flatMap(t => {
    if (her.speaks(t)) return [[rest, u]]
    const wait = ticks.find(x => her.speaks(t + x))
    const to = her.at(t + wait) ${from}
    return [[to, u/2], [to ${then}, u/2]]
  }))${more}`;
/** The cellar: which chord has most of what she plays in a bar; and a fifth up where she leaps. */
const low = (more = "", cells = 4, gaps = "rest") => `const long = her.beats / ${cells}
const fits = (root, from) => ticks.filter(t =>
  t < long && [0, 2, 4].includes(
    (her.at(from + t) - root + 14) % 7)).length
const root = t => [1, 3, 4, 5, 6].reduce((a, b) =>
  fits(b, t - t%long) > fits(a, t - t%long) ? b : a)
const leap = t => her.at(t) - her.at(t - u)
const low = reese({ octave: 1, open: 460, sub: 1 })
  .play(ticks.map(t => her.speaks(t)
    ? [root(t) + 4*(t%long && leap(t) > 2), u, hard]
    : [${gaps}, u]))${more}`;
/** The boy upstairs. */
const beat = (more = "") => `const beat = drums("studio")
  .ride(n => n % 4 === 0)
  .kick((n, bar) => her.speaks(4*bar + n/4))
  .snare((n, bar) => n % (4*u) === 0
    && !her.speaks(4*bar + n/4))${more}`;
/** And with a knife: he hits as often as she has leapt far. */
const knife = (more = "") => `const tape = drums("break")
  .ride(n => n % 2 === 0)
  .kick([0, 2, 10, 11, 16, 18, 26])
  .snare([4, 12, 20, 30])
  .record(138)
tape.play((i, bar) => her.speaks(4*bar + i/2)
  ? i : slice(2, {
    times: 1 + Math.abs(leap(4*bar + i/2 - 1/2)) }))${more}`;
/** He on the ground floor hears nothing. */
const deaf = `const deaf = drums("gabber")
  .kick(n => n % 4 === 0)`;
const girl = `const girl = voice("ah", { octave: 4 })
  .play(ticks.filter(t => t % long === 0).map(t =>
    [root(t) + 2, long]))
  .means("aches")`;
/** Before a blow they all keep their voices down. */
const SOFT = { more: "\n  .level(-7)" }, softly = him(undefined, undefined, "\n  .level(-8)");
const page = (...all) => all.filter(Boolean).join("\n\n");

const WALLS = {
  title: "the walls are thin",
  code: page(head(0.38), her(A, SOFT)),
  commits: [
    { bars: 8, why: "flat three is practising" },
    { bars: 4, why: "flat four finishes her sentences", text: page(head(0.4), her(A, SOFT), softly) },
    { bars: 4, why: "he stamps when she speaks, claps when she holds", text: page(head(0.44), her(A, SOFT), softly, beat("\n  .filter(0.38)\n  .level(-6)")) },
    { bars: 2, why: "she holds one note. nobody knows what to do", text: page(head(0.44), her("[[5, 4]]", SOFT), softly, beat("\n  .filter(0.45)\n  .level(-6)")) },
    { bars: 2, why: "longer. he has to go further back for it", text: page(head(0.46), her("[[8, 8]]", SOFT), softly, beat("\n  .filter(t => 0.45 + 0.4 * t)\n  .level(-6)")) },
    { bars: 1, why: "she breathes in", text: page(head(0.4), her("[[8, 8]]", SOFT), softly, beat(), "him.stop()\nbeat.stop()\nhush(3)") },
    { bars: 8, drop: true, why: "and the cellar has understood", text: page(head(1), her(), him(), low(), beat()) },
    { bars: 4, why: "the further she leaps, the finer he chops", text: page(head(1), her(), him(), low(), knife()) },
    { bars: 4, why: "one note higher. nobody told them", text: page(head(1), her(HIGH), him(), low(), knife()) },
    { bars: 4, why: "flat four comes down to her now", text: page(head(1), her(HIGH), him("+ 2 + 2*wait/u", "- 1"), low(), knife()) },
    { bars: 8, why: "eleven. another tune, slowly. she knows this one", text: page(head(0.42), her(B, SOFT), softly, low("\n\nlow.stop()"), girl) },
    { bars: 2, why: "a note is left standing", text: page(head(0.44), her("[[6, 4]]", SOFT), softly, beat("\n  .filter(0.45)\n  .level(-6)")) },
    { bars: 2, why: "he runs the whole stairs for it", text: page(head(0.46), her("[[10, 8]]", SOFT), softly, beat("\n  .filter(t => 0.45 + 0.4 * t)\n  .level(-6)")) },
    { bars: 1, why: "listen", text: page(head(0.38), her("[[10, 8]]", SOFT), softly, beat(), "her.stop()\nhim.stop()\nbeat.stop()") },
    { bars: 8, drop: true, why: "so the whole house has to learn it", text: page(head(1), her(B, { u: "1" }), him(), low("", 4, "root(t)"), beat()) },
    { bars: 4, why: "and by heart. one word of hers, twice as fast", text: page(head(1), her(B), him(), low("", 4, "root(t)"), knife()) },
    { bars: 1, why: "she stops to turn the page", text: page(head(0.4), her(A, SOFT), softly, beat(), "him.stop()\nbeat.stop()\nhush(3)") },
    { bars: 7, drop: true, why: "she drops a beat, and so do they. one is deaf", text: page(head(1), her(A, { last: 2 }), him(), low(), beat(), deaf) },
    { bars: 7, why: "he cuts it where she cuts it", text: page(head(1), her(A, { last: 2 }), him(), low(), knife()) },
    { bars: 2, why: "she asks him something", text: page(head(0.44), her("[[8, 4]]", SOFT), softly, beat("\n  .filter(0.45)\n  .level(-6)")) },
    { bars: 2, why: "and waits", text: page(head(0.46), her("[[12, 8]]", SOFT), softly, beat("\n  .filter(t => 0.45 + 0.45 * t)\n  .level(-6)")) },
    { bars: 1, why: "he waits too", text: page(head(0.38), her("[[12, 8]]", SOFT), softly, "him.stop()\nhush(3)") },
    { bars: 8, drop: true, why: "both tunes, and she only said a quarter", text: page(head(1, "g minor"), her(BOTH, { u: "1/4" }), him(), low("", 8), beat()) },
    { bars: 8, why: "down the stairs at her, two at a time", text: page(head(1, "g minor"), her(BOTH, { u: "1/4" }), him("+ 2 + 2*wait/u", "- 1"), low("", 8), beat()) },
    { bars: 8, why: "she moved out in may. nobody has told the house", text: page(head(0.46), her(), him(), low("\n  .filter(0.45)"), beat("\n  .filter(0.5)"), "her.stop()") },
    { bars: 8, why: "flat four still finishes her sentences", text: page(head(0.36), her(), him(undefined, undefined, "\n  .filter(t => 0.9 - 0.45 * t)"), "her.stop()") },
  ],
};

export default genre("listen", [WALLS], {
  master: { loud: 0.8, top: 0 },
  house: {
    "drums studio": { level: -2.5, press: 0.35, room: -60 }, "drums break": { level: -2.5, press: 0.4, room: -60 }, "drums gabber": { level: -8, press: 0, room: -60 },
    reese: { level: -5, duck: 0.35 }, harpsichord: { level: -2, room: -11, echo: -18, duck: 0.12, pan: -0.2 }, piano: { level: -3, room: -13, echo: -22, duck: 0.12, pan: 0.25 }, "voice ah": { level: -5, room: -7, echo: -12, duck: 0.15 },
  },
});
