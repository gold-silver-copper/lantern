// Who drums: a line of strokes as somebody plays it who has two hands, two feet
// and a temper. He comes last, as the performer of notes does (play.js), and only
// to a player who says what he can do: a machine says nothing, and is left alone.
//
//   beat.means("drags")             how it is meant; most beats need no word
//
// What strays in drumming is no dice: it is alike over a stroke, a bar and a verse
// (Sogorski, Geisel and Priesemann 2017, a hundred records of jazz and rock). So a
// stroke strays by itself and with its beat, its bar and its four bars.

import { Phrase } from "./phrase.js";

/** Nobody is further from his place than this (seconds), nor than this much of the way to the next stroke of the same limb; and how much of all that feet have. */
const FURTHEST = 0.025, OF_THE_WAY = 0.1, FEET = 0.4;
const FOOT = new Set(["kick", "foot", "bass", "davul"]), TOP = new Set(["hat", "open", "ride", "bell", "shaker", "tambourine"]);
const FILLS = new Set(["snare", "tom", "floor"]), BACKBEAT = new Set(["snare", "clap"]);
const limb = ({ hit }) => (FOOT.has(hit) ? "feet" : TOP.has(hit) ? "top" : "hands");

/**
 * What a beat may mean. `back` and `top`: seconds the backbeat and the hand on the hats
 * come late. `leans`: how much softer a stroke between the beats is. `opens`: how much
 * further the hats stand open. `own`: how much of himself is left in it.
 */
const PLAIN = { back: 0.003, top: 0, leans: 0.25, opens: 0, own: 1 };
export const BEATS = {
  // Forward: the hats pull, and the snare does not wait.
  drives: { back: -0.004, top: -0.007, leans: 0.35, opens: 0.1, own: 0.8 },
  // Heavy: everything falls as late as it can.
  drags: { back: 0.016, top: 0.005, leans: 0.2, opens: 0.2, own: 1 },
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
 * A line's strokes as `can` lets them be played: `late`, `vel`, and where they fall.
 * `beat` is the seconds of one, `who` the temper of him who drums (`temper` in play.js),
 * `heat` the section's; `flat` and `still` are as in play.js. Tapes, what is turned round
 * and notes stay as they are.
 */
export function grooved(line, { can, beat = 0.5, who, rand, heat = 0.7, flat = false, still = false }) {
  const struck = line.events.filter((e) => e.hit && !e.rev).sort((a, b) => a.at - b.at);
  if (!can || flat || !struck.length) return line;
  const near = Object.fromEntries(["feet", "top", "hands"].map((part) => [part, gaps(struck.filter((e) => limb(e) === part))]));
  const loud = struck.filter((e) => e.vel >= 0.5), alone = gaps(loud.filter((e) => BACKBEAT.has(e.hit))), filled = fills(loud.filter((e) => FILLS.has(e.hit)));
  const strays = straying(rand), leans = straying(rand), played = new Map();
  // (Where his own backbeat lies, and his own right hand.)
  const back = 0.012 * (who.time - 0.8), top = 0.01 * (0.9 - who.colour);
  for (const e of struck) {
    const means = BEATS[e.means] ?? PLAIN, { own } = means, at = Number(e.at), part = limb(e), gap = beat * near[part].get(at);
    const keeps = part === "top", ghost = part === "hands" && e.vel < 0.5, backbeat = !ghost && BACKBEAT.has(e.hit) && at % 1 === 0 && alone.get(at) >= 1;
    const firm = part === "feet" ? FEET : 1, stray = strays(at), lean = own * leans(at);
    const place = backbeat ? means.back + own * back : keeps ? means.top + own * top : 0;
    // (A section is begun together.)
    const late = at === 0 ? 0 : within(place + 0.004 * own * firm * stray, firm * Math.min(FURTHEST, OF_THE_WAY * gap));
    const swells = keeps ? 0.08 - means.leans * weak(at) : ghost ? -0.25 : filled.has(e) ? 0.3 * filled.get(e) - 0.22 : 0;
    const asked = {
      // The shoulder of the stick on the beat and its tip between; the rim with the backbeat; a ghost in the middle of the skin.
      ...(part !== "feet" && { bright: who.colour * (keeps ? 0.6 - 1.2 * weak(at) : backbeat ? 0.5 : ghost ? -0.5 : 0) + 0.12 * lean }),
      // The louder it is the looser the foot; but quick strokes on open hats are one wash.
      ...(e.hit === "hat" && { open: Math.min(2 * (heat - 0.72) + means.opens + 0.1 * lean, 4 * gap - 0.5) }),
    };
    const how = Object.fromEntries(Object.entries(asked).filter(([name]) => name in can).map(([name, x]) => [name, { points: [within(x, 1)], from: 0, to: 1 }]));
    played.set(e, { ...e, ...(!still && { late, ends: late }), vel: Math.max(0.05, Math.min(1, e.vel * (1 + who.much * swells + 0.04 * lean))), how: { ...how, ...e.how } });
  }
  return new Phrase(line.events.map((e) => played.get(e) ?? e), line.len);
}
