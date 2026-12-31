// Who drums: a line of strokes as somebody plays it who has two hands and a temper.
// His feet stand where they are written, with the bass and the riff; the hands breathe
// about them. He comes last, as the performer of notes does (play.js), and only
// for a player who says what he can do (`can`, even an empty one): a machine has none.
//
//   beat.means("locks")             how it is meant; most beats need no word
//
// What strays in drumming is no dice: it is alike over a stroke, a bar and a verse
// (Sogorski, Geisel and Priesemann 2017, a hundred records of jazz and rock). So a
// stroke strays by itself and with its beat, its bar and its four bars.

import { Phrase } from "./phrase.js";

/** Nobody is further from his place than this (seconds), nor than this much of the way to the next stroke of the same hand. */
const FURTHEST = 0.025, OF_THE_WAY = 0.1;
/** What stands still (the low drum of those who have no kick is one), what keeps time, and the rest. */
const FEET = new Set(["kick", "foot", "bass", "davul", /* and no hand at all: */ "rise", "fall", "boom"]), TOP = new Set(["hat", "open", "ride", "bell", "shaker", "tambourine"]);
const FILLS = new Set(["snare", "tom", "floor"]), BACKBEAT = new Set(["snare", "clap"]);

/**
 * What a beat may mean. `back` and `top`: seconds the backbeat and the hand on the hats
 * come late. `leans`: how much softer a stroke between the beats is. `opens`: how much
 * further the hats stand open. `own`: how much of himself is left in it.
 */
const PLAIN = { back: 0.003, top: 0, leans: 0.25, opens: 0, own: 1 };
export const BEATS = {
  // One body with whoever plays the riff.
  locks: { back: 0, top: 0, leans: 0.15, opens: -0.3, own: 0.3 },
};

const within = (x, most) => Math.max(-most, Math.min(most, x));
/** How far a hand strays at a beat, -4 to 4 and mostly near 1: asked in the order of time. */
function straying(rand) {
  const any = () => rand.between(-1, 1), slow = [1, 4, 16].map((beats) => ({ beats, on: -1, x: 0 }));
  return (at) => slow.reduce((sum, s) => {
    const on = Math.floor(at / s.beats);
    if (on !== s.on) { s.on = on; s.x = any(); }
    return sum + s.x;
  }, any());
}

/** At each beat where one of these is struck, how many beats it is to the nearest other. */
function gaps(events) {
  const times = [...new Set(events.map((e) => Number(e.at)))];
  return new Map(times.map((t, i) => [t, Math.min(t - (times[i - 1] ?? -Infinity), (times[i + 1] ?? Infinity) - t)]));
}

/** The strokes of every fill, and how far through it each is: four or more close together, over in a bar. (What goes on for longer is a beat.) */
function fills(events) {
  const through = new Map(), runs = [];
  for (const e of events) if (runs.length && e.at - runs.at(-1).at(-1).at <= 1 / 2) runs.at(-1).push(e); else runs.push([e]);
  for (const run of runs) {
    const from = run[0].at, long = run.at(-1).at - from;
    if (run.length >= 4 && long >= 1 / 2 && long <= 4) for (const e of run) through.set(e, (e.at - from) / long);
  }
  return through;
}

/** How weak a place is for the hand that keeps time: every other beat, a beat, half of one, and what lies between. */
const weak = (at) => (at % 2 === 0 ? 0 : at % 1 === 0 ? 0.3 : at % (1 / 2) === 0 ? 0.6 : 1);

/**
 * A line's strokes as `can` lets them be played: `late`, `vel`, and how far the hats are open.
 * `beat` is the seconds of one, `who` the temper of him who drums (`temper` in play.js),
 * `heat` the section's, or by the beat; `bar` its beats a bar, if it says them, or how far into one a beat is; `flat` and `still` are as in play.js. Feet, tapes, notes
 * and what is turned round stay as they are.
 */
export function grooved(line, { can, beat = 0.5, who, rand, heat = 0.7, flat = false, still = false, bar = Infinity }) {
  const struck = line.events.filter((e) => e.hit && !FEET.has(e.hit) && !e.rev).sort((a, b) => a.at - b.at);
  if (!can || flat || !struck.length) return line;
  const [near, nearTop] = [false, true].map((keeps) => gaps(struck.filter((e) => TOP.has(e.hit) === keeps)));
  const loud = struck.filter((e) => e.vel >= 0.5), alone = gaps(loud.filter((e) => BACKBEAT.has(e.hit))), filled = fills(loud.filter((e) => FILLS.has(e.hit)));
  const strays = straying(rand), played = new Map();
  // (Where his own backbeat lies, and his own right hand.)
  const back = 0.012 * (who.time - 0.8), top = 0.01 * (0.9 - who.colour);
  for (const e of struck) {
    const means = BEATS[e.means] ?? PLAIN, { own } = means, at = Number(e.at), count = typeof bar === "function" ? bar(at) : at % bar, keeps = TOP.has(e.hit), gap = beat * (keeps ? nearTop : near).get(at);
    const ghost = !keeps && e.vel < 0.5, backbeat = !ghost && BACKBEAT.has(e.hit) && count % 1 === 0 && alone.get(at) >= 1;
    const place = backbeat ? means.back + own * back : keeps ? means.top + own * top : 0;
    // (A section is begun together.)
    // At blast speed there is only a wrist in the stroke. Keep the drift but hold it within 4% of the gap.
    const wrist = Math.max(0, Math.min(1, (0.22 - gap) / 0.07));
    const late = at === 0 ? 0 : within(place + 0.004 * own * strays(at), Math.min(FURTHEST, (OF_THE_WAY - 0.06 * wrist) * gap));
    const swells = keeps ? 0.08 - means.leans * weak(count) : ghost ? -0.25 : filled.has(e) ? 0.3 * filled.get(e) - 0.22 : 0;
    // The louder it is the looser the foot; but quick strokes on open hats are one wash.
    const open = within(Math.min(2 * ((typeof heat === "function" ? heat(at) : heat) - 0.72) + means.opens, 4 * gap - 0.5), 1);
    const how = "open" in can && e.hit === "hat" && { open: { points: [open], from: 0, to: 1 } };
    played.set(e, { ...e, ...(!still && { late, ends: late }), vel: Math.min(1, e.vel * (1 + who.much * swells)), how: { ...how, ...e.how } });
  }
  return new Phrase(line.events.map((e) => played.get(e) ?? e), line.len);
}
