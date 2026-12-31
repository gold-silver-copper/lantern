// What a heavy hand writes with: strokes that bend, and a riff that goes where the chords go.

import { chordAt, riff } from "./phrase.js";

/**
 * A `riff` for a hand that also bends: in what a stroke goes on for, `^` pulls it
 * up a half step, `_` lets it down a tone, and `~` slides it into the next
 * without a pick. `V` is the open string let fall by a whole octave.
 */
export function strokes(text) {
  return riff(text.replace(/[\^_~]/g, "-").replaceAll("V", "v")).map((e) => {
    const goes = text.slice(e.src.to).replace(/[ |]/g, "").match(/^[-^_~]*/)[0];
    const bend = text[e.src.from] === "V" ? -12 : goes.includes("^") ? 1 : goes.includes("_") ? -2 : e.bend;
    return { ...e, src: { ...e.src, by: "strokes", text }, ...(bend && { bend }), ...(goes.endsWith("~") && { slide: true }) };
  });
}

/** A riff on the roots of chords, wherever they go. */
export const follows = (line, way) => line.map((e) => ({ ...e, degree: chordAt(way, Number(e.at))[0] }));
