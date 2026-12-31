// A knife for tapes with a notation of its own, for the laws and the Lab.

import { join, rest } from "../music/phrase.js";
import { q } from "../music/time.js";

/** A tape drawn out to twice its length, as high as it was, by grains of so many seconds. */
export const drawn = (tape, grain = 0.06) => tape.slow(2, grain).map((e) => ({ ...e, dur: e.dur.times(2) })).lasting(tape.len.times(2));

const PIECE = /([a-pA-P.])((?:~\.\d+|[:+%',]\d+(?:\.\d+)?(?:\/\d+)?|[^a-pA-P.\s|])*)/g, MARK = /([:+%',])(\d+(?:\.\d+)?(?:\/\d+)?)|(~)(\.\d+)|\d+|\S/g;
/**
 * Two beats of tape cut by a line of text, an eighth a letter: `a` to `p` are
 * the eighths of two bars, `A` to `P` those of the `other` tape, `.` is silence.
 * After a letter: `_` an eighth longer, `4` so many times in its time, `/` and
 * `\` each time higher or lower, `<` backwards, `^` and `v` a fourth up or
 * down, `~` drawn out, `#` through too few numbers. So `ab c4 ef g6/_`. And to the
 * letter: `:3/4` is how many beats it lasts, `+1/4` how much later on the tape it begins,
 * `'7` and `,7` so many semitones up and down, `%60` how loud, of a hundred; and `~.06`
 * says the seconds of the grains it is drawn out by.
 */
export function cut(loop, text, other = loop) {
  const left = text.replace(PIECE, "").replaceAll("|", "").trim();
  if (left) throw new SyntaxError(`a cut cannot read "${left}" in "${text}"`);
  return join([...text.matchAll(PIECE)].map(([, letter, marks]) => {
    const all = [...marks.matchAll(MARK)], has = (x) => all.some(([mark]) => mark === x), said = Object.fromEntries(all.filter((m) => m[1] ?? m[3]).map((m) => [m[1] ?? m[3], m[2] ?? m[4]]));
    const len = said[":"] ? q(said[":"]) : q(marks.split("_").length / 2);
    if (letter === ".") return rest(len);
    const low = letter.toLowerCase(), from = q((low.charCodeAt(0) - 97) / 2).plus(said["+"] ?? 0);
    let piece = (low === letter ? loop : other).loop(Math.max(16, Math.ceil(from.plus(len)))).slice(from, len.plus(from));
    if (has("~") || said["~"]) piece = drawn(piece.take(len.over(2)), Number(said["~"] ?? 0.04));
    if (has("<")) piece = piece.reverse();
    if (has("^")) piece = piece.pitch(5);
    if (has("v")) piece = piece.pitch(-5);
    if (has("#")) piece = piece.crush(14);
    if (said["'"] ?? said[","]) piece = piece.pitch(Number(said["'"] ?? -said[","]));
    if (said["%"]) piece = piece.loud(Number(said["%"]) / 100);
    // (A roll is played: it grows.)
    const times = Number(all.find(([mark]) => /^\d/.test(mark))?.[0] ?? 1), one = piece.take(len.over(times)), way = has("/") ? 12 : has("\\") ? -12 : 0;
    return join(Array.from({ length: times }, (_, i) => one.pitch((way * i) / times).loud(times > 3 ? 0.6 + (0.4 * (i + 1)) / times : 1)));
  }));
}
