// The performer: what a composer says a line means, he makes into how it is
// played. He comes last, when a line has been cut, turned over and repeated, so
// what he hears is what the player gets; and he asks of a player only what that
// player says he can do.
//
//   theme.means("aches")            how it is meant: he finds the gestures
//   theme.how({ rock: [0, 1] })     a gesture drawn by hand: that one is left alone
//
// What he goes by is what players were found to do: a line swells to its highest
// note and dies away, what rubs against its chord is leant on, short notes go by
// (Friberg, Bresin and Sundberg 2006, the rules of KTH; Todd 1992 on the arch).

import { Phrase, chordAt } from "./phrase.js";
import { mod } from "./time.js";

/** How a gesture goes through a note, from what a calm one has (0) to what a tense one has (1). */
const GOES = {
  holds: [1, 1], grows: [0, 0.35, 1], falls: [1, 0.7, 0], swells: [0.3, 1, 0.8, 0.1], blooms: [0, 0, 0.6, 1, 1],
};
/** What goes on under one breath: a step slid into, or only one that sighs down. */
const steps = (e, next) => next.at % 4 !== 0 && Math.abs(next.degree - e.degree) <= 2, sighs = (e, next) => next.degree - e.degree === -1 && e.dur <= 2;

/**
 * What a line may mean. `loud`: how much louder a note is that is calm, and one that is
 * tense. `joins`: which notes go on into the next. Each gesture: what a calm note has of it
 * and what a tense one, from -1 to 1 where 0 is a player's own way, and how it goes there.
 */
export const MEANS = {
  // Out over everybody, in one breath.
  sings: { loud: [0.86, 1.14], joins: steps, force: [-0.35, 0.55, "swells"], rock: [-0.8, 0.8, "blooms"], sing: [0, 0.6, "blooms"], bright: [-0.45, 0.3, "holds"] },
  // It leans on what hurts, and gives in.
  aches: { loud: [0.82, 1.14], joins: sighs, force: [-0.5, 0.75, "swells"], rock: [-1, 1, "blooms"], sing: [0, 1, "blooms"], bright: [-0.7, 0.45, "falls"] },
  // Look what I can do.
  shines: { loud: [0.84, 1.16], force: [-0.3, 0.5, "holds"], rock: [-0.6, 0.4, "holds"], bright: [-0.1, 0.7, "holds"] },
  // The wrist that never stops leans into it.
  storms: { loud: [0.94, 1.06], force: [-0.6, 0.5, "grows"], bright: [-0.6, 0.8, "grows"] },
  // For a mouth: it says a thing, asks one, and tells how it ends.
  snarls: { loud: [0.94, 1.06], open: [-0.35, 0.5, "swells"], grit: [-0.4, 0.8, "grows"], turn: [-0.2, 0.3, "holds"] },
  asks: { loud: [0.9, 1.06], open: [-0.6, 0.8, "grows"], grit: [-0.5, 0.5, "grows"], turn: [-0.5, 1, "grows"] },
  tells: { loud: [0.98, 1.08], open: [-0.7, 0.6, "falls"], grit: [0.1, 1, "falls"], turn: [-1, 0.5, "falls"] },
};

/** The notes of a line that are under one breath: until a rest of half a beat, or another meaning. */
function breaths(events) {
  const out = [];
  for (const e of events) {
    const last = out.at(-1)?.at(-1);
    if (last && last.means === e.means && e.at - last.at - last.dur < 1 / 2) out.at(-1).push(e); else out.push([e]);
  }
  return out;
}

/** How tense each note of a breath is, 0 to 1: by how high it is, how near to the highest, and whether it rubs against its chord. */
function tension(notes, over, heat) {
  const up = notes.map((e) => e.degree + 7 * (e.oct ?? 0)), low = Math.min(...up), high = Math.max(...up), top = up.lastIndexOf(high);
  const from = notes[0].at, peak = notes[top].at - from, end = notes.at(-1).at - from;
  return notes.map((e, i) => {
    const at = e.at - from, arch = at <= peak ? (peak ? at / peak : 1) : 1 - (at - peak) / (end - peak);
    const rubs = over && !e.over && !chordAt(over, e.at).some((d) => mod(d - e.degree, 7) === 0) ? 1 : 0;
    return Math.min(1, 0.4 * (high > low ? (up[i] - low) / (high - low) : 0.5) + 0.3 * arch + 0.2 * rubs + 0.25 * heat);
  });
}

/** A line as `can`, a player's list of what he can do, lets it be played; `over` are the chords it is over. */
export function performed(line, { can = {}, over = null, heat = 0.7, flat = false }) {
  const said = line.events.filter((e) => e.means && "degree" in e);
  if (!said.length) return line;
  const played = new Map();
  for (const notes of breaths(said)) {
    const tense = tension(notes, over, heat);
    notes.forEach((e, i) => {
      const { loud: [soft, hard], joins, ...gestures } = MEANS[e.means], next = notes[i + 1], t = tense[i];
      const slide = joins && next && next.at.is(e.at.plus(e.dur)) && next.degree !== e.degree && joins(e, next);
      const how = Object.fromEntries(Object.entries(gestures).filter(([name]) => name in can)
        .map(([name, [calm, wild, goes]]) => [name, { points: GOES[goes].map((x) => calm + (wild - calm) * x * t), from: 0, to: 1 }]));
      // (Flat: the same notes under the same bows, and nothing meant by it.)
      played.set(e, flat ? { ...e, ...(slide && { slide }) } : { ...e, vel: Math.min(1, e.vel * (soft + (hard - soft) * t)), ...(slide && { slide }), how: { ...how, ...e.how } });
    });
  }
  return new Phrase(line.events.map((e) => played.get(e) ?? e), line.len);
}
