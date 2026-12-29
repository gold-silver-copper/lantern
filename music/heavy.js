// What a heavy band writes with: riffs that have a gesture of their own, tunes
// that ache, drummers who listen, a bass that goes somewhere, screams in phrases.

import { best, RHYTHMS } from "./compose.js";
import { against, pitches, written } from "./counterpoint.js";
import { hits, inBars, join, rest, riff, stack } from "./phrase.js";
import { pitch, readKey } from "./song.js";
import { least, q } from "./time.js";

const mod = (x, n) => ((x % n) + n) % n;
/** The chord of a phrase of chords at a beat, and the note of it nearest to a degree. */
const chordAt = (way, at) => way.events.find((c) => c.at <= at % way.len && at % way.len < c.at.plus(c.dur)).chord;
const onto = (degree, chord) => {
  for (let d = 0; ; d++) for (const x of [degree - d, degree + d]) if (chord.some((c) => mod(c - x, 7) === 0)) return x;
};

/**
 * A song told: one of `plans`, each word of it a scene, those with a `?` in one
 * song of two. What a scene leaves empty is left out.
 */
export function told(rand, plans, scenes) {
  const words = rand.pick(plans).split(" ").filter((word) => !word.endsWith("?") || rand.chance(0.5));
  return words.map((word) => {
    const scene = { bars: 4, ...scenes[word.replace("?", "")]() };
    return Object.fromEntries(Object.entries(scene).filter(([, said]) => said));
  });
}

// ---- Riffs ----

/**
 * A `riff` for a hand that also bends: in what a stroke goes on for, `^` pulls it
 * up a half step, `_` lets it down a tone, and `~` slides it into the next
 * without a pick. `V` is the open string let fall by a whole octave.
 */
export function strokes(text) {
  return riff(text.replace(/[\^_~]/g, "-").replaceAll("V", "v")).map((e) => {
    const goes = text.slice(e.src.to).replace(/[ |]/g, "").match(/^[-^_~]*/)[0];
    const bend = text[e.src.from] === "V" ? -12 : goes.includes("^") ? 1 : goes.includes("_") ? -2 : e.bend;
    return { ...e, src: { ...e.src, text }, ...(bend && { bend }), ...(goes.endsWith("~") && { slide: true }) };
  });
}
const inFours = (text) => text.replace(/(.{16})(?=.)/g, "$1 ");

/** The gesture a riff is known by, four sixteenths, and what it grows to each time it is said again. */
export const SIGNS = {
  // A string pulled further every time.
  pull: ["0--^", "1--^", "3--_", "V---"],
  // An answer from ever higher up the neck.
  neck: ["0-1-", "0-6-", "0-c-", "0-s-"],
  // Slid home from further off.
  slide: ["1-~0", "3-~0", "6-~0", "c-~0"],
  // A stroke, and a small cold bell over it.
  chime: ["0.c.", "0.d.", "0.i.", "0-s."],
  // A burst with ever more to it.
  burst: ["0-xx", "0-00", "0-01", "1000"],
  // Two half steps rubbed together, and then the wrong one stays.
  rub: ["0-10", "0-1-", "01--", "1---"],
  // A hole where a stroke was.
  hole: ["0-0-", "0-..", "0...", "...."],
};
/** What a hand does in so many sixteenths, and how many of them it strikes. */
const HANDS = {
  quick: { struck: 0.72, 1: ["x", "x", "0", "."], 2: ["xx", "0.", "0x", "x.", "0-"], 3: ["0--", "0.x", "xx0", "x.0", "..x"], 4: ["0---", "0-x.", "0..x", "xx0-", "0.xx"] },
  // Every stroke is left to be heard.
  slow: { struck: 0.3, 1: ["-", "-", "."], 2: ["--", "--", "..", "0-"], 3: ["---", "0--", "0--", "..."], 4: ["----", "0---", "0---", "0-..", "...."] },
};
/** What a cell does after its gesture: so many sixteenths, about `air` of them silence. */
function tail(rand, long, air, hand) {
  const draw = () => {
    let text = "";
    while (text.length < long) {
      const n = Math.min(long - text.length, rand.pick(1, 2, 3, 3, 4));
      text += text && rand.chance(air) ? ".".repeat(n) : rand.pick(hand[n]);
    }
    return text;
  };
  return best(30, draw, (text) => {
    const part = (what) => (text.match(what)?.length ?? 0) / long;
    return -4 * Math.abs(part(/[0x]/g) - hand.struck * (1 - air)) - 5 * Math.abs(part(/\./g) - air) + (/xx|0x|x0/.test(text) ? 0.4 : 0) - (/xxxxx/.test(text) ? 1 : 0);
  });
}

/** How the fourth bar asks, and how the eighth lands: often nothing first, and then all of it. */
const ASKS = ["0---0---0---....", "0-.0-.0-.0-.1---", "6---3---1---0---", "0-------0-0-0-0-", "xx0-xx0-xx0-1--^", "0---....1---0---", "0-0-....0-0-1---", "8---7---1-------"];
const LANDS = ["0-------........", "........0---V---", "0---1---0---V---", "0-0-0-......v---", "....0-----..V---", "0--^....V-------", "0-..0-..0-------", "1---0-----......", "........xx0-----", "0---....s-------"];
/** How often a cell comes round in three bars, and how long it is each time. */
const LEANS = {
  // In a length of its own, across the bar lines, until the turn cuts it off.
  over: (long) => Array(Math.ceil(48 / long)).fill(long),
  // Sooner and sooner.
  closing: (long) => (long > 9 ? [16, 11, 8, 6, 4, 3] : [11, 9, 8, 7, 5, 4, 4]),
  // In plain time, and only its last goes over.
  plain: () => [16, 16, 8, 8],
  // Two of its own and one cut short, as one counts seven.
  limping: (long) => [long, long, 16 - (long % 8), long, long, long, long],
};
/**
 * A riff of eight bars: `riff.said(k)` is how it goes the `k`th time, when its
 * gesture has grown. It leans across three bars and is asked in the fourth; then
 * again, and what it lands on is the heaviest thing in it. One place at the end of
 * its cell is not the open string: that is what one hums. It turns otherwise than
 * the riff it is `not`; a `slow` hand leaves its strokes to ring.
 */
export function gesture(rand, { long, air = 0.3, sign, lean = rand.pick("over", "over", "closing", "plain", "limping"), slow = false, not = {} }) {
  const text = tail(rand, Math.max(long, 16) - 4, air, HANDS[slow ? "slow" : "quick"]);
  const hummed = Math.max(0, text.slice(0, long - 4).search(/[0x][-.]*$/));
  const rest = text.slice(0, hummed) + rand.pick("1", "3", "6") + text.slice(hummed + 1);
  const [ask, land] = [ASKS.filter((x) => x !== not.ask), LANDS.filter((x) => x !== not.land)].map((all) => rand.pick(all));
  const four = (k, end) => {
    const cell = SIGNS[sign][Math.min(3, k)] + rest;
    const three = LEANS[lean](long).map((n) => cell.slice(0, n)).join("").padEnd(48, "-").slice(0, 48);
    return strokes(inFours(three + end));
  };
  return { lean, ask, land, said: (k = 0) => join(four(k, ask), four(k && k + 1, land)) };
}

/** What stands on its own in a bar: its first stroke, what is left to ring, what is bent. */
const heft = (e) => (e.at.n === 0 ? 4 : 0) + (e.at % 2 === 0 ? 1.5 : e.at % 1 === 0 ? 0.6 : 0) + Math.min(2, Number(e.dur)) * 0.6 + (e.bend ? 1.2 : 0) + (e.semis ? 1 : 0) - (e.mute ? 2 : 0);
/** Only the `keep` heaviest strokes of each bar, and each may ring for so long: a riff made heavier by what is not there. */
export const gutted = (line, keep, ring = 3 / 2) => join(line.bars().map((bar) => {
  const left = [...bar.events].sort((a, b) => heft(b) - heft(a)).slice(0, keep);
  return bar.filter((e) => left.includes(e)).map(({ mute, slide, ...e }, i, all) => {
    const next = all[i + 1]?.at ?? bar.len;
    return { ...e, vel: 1, dur: least(q(ring), next.minus(e.at)) };
  });
}));
/** The breakdown of a riff: its first two bars in plain time, always struck on one, over and over, and how it lands. */
export function broken(line, keep, ring) {
  const [a, b, , asks] = gutted(line, keep, ring).bars();
  return join(a, b, a, asks, a, b, a, line.bars()[7]);
}
/** Two guitars that finish each other's bars. */
export const shared = (line) => [0, 1].map((k) => join(line.slices(16).map((cut, i) => (i % 2 === k ? cut : rest(cut.len)))));
/** A riff on the roots of chords, wherever they go. */
export const follows = (line, way) => line.map((e) => ({ ...e, degree: chordAt(way, Number(e.at))[0] }));
/** What the bass has of a riff: all of it, but never up the neck. */
export const floor = (line) => line.map(({ tone, ...e }) => (e.semis > 12 ? { ...e, semis: 0, bend: 0, vel: 0.9 } : e));
/** Broken off sooner and sooner: four times half a riff's first two bars, four times half of that, and on. */
export const closing = (line) => join([4, 2, 1, 1 / 2].map((beats, i) => line.take(beats).loop(4).loud(0.7 + (0.3 * i) / 4)));

// ---- Who drums to a riff ----

/** What a drummer says as a riff turns. */
const RUNS = [
  hits({ snare: "xoxX" }),
  hits({ tom: "xx--", floor: "--xx" }),
  hits({ snare: "X--X--X-", floor: "-xx-xx-x" }),
  hits({ snare: "xxx---------", tom: "---xxx------" }, 1 / 6),
  hits({ snare: "X-xx----", tom: "----xx--", floor: "------xX" }),
  hits({ tom: "x-x-----", floor: "----x-xx", snare: "-x-x-x--" }),
  hits({ snare: "xxxxxxxx", crash: "------X-" }),
  hits({ snare: "X-----X-", china: "X-----X-" }),
  hits({ snare: "3-3-", floor: "-x-x" }),
];
/**
 * A drummer to a riff. The feet are the riff's own; the hands keep the bar, touch
 * the snare where the riff is still, strike a plate with what it bends or lets
 * ring up the neck, and have something to say as it turns. `top` is what the
 * right hand has in a bar, or "riff": then it goes with the guitars too.
 */
export function drummer(rand, line, { snare = "--------X-------", top = "x---x---x---x---", hand = "ride", ghosts = 3, accent = "china", runs = true } = {}) {
  const quiet = rand.shuffle([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]).slice(0, ghosts);
  const [small, large] = [rand.pick(RUNS), rand.pick(RUNS)];
  const turn = (b) => (b % 8 === 7 ? large : b % 4 === 3 && small.len <= 1 ? small : rest(0));
  return join(line.bars().map((bar, b) => {
    const struck = new Set(bar.events.map((e) => Math.floor(e.at * 4)));
    const touched = [...snare].map((c, i) => (c === "-" && quiet.includes(i) && !struck.has(i) && snare[i - 1] !== "X" ? "o" : c)).join("");
    const along = (test) => Array.from({ length: 16 }, (_, i) => (bar.events.some((e) => !e.mute && e.at * 4 === i && test(e)) ? "x" : "-")).join("");
    const hands = stack(
      hits({
        snare: touched,
        [hand]: top === "riff" ? along(() => true) : top,
        ...(accent !== hand && { [accent]: along((e) => e.semis > 5 || e.bend || (e.semis && e.dur >= 1)) }),
      }),
      b % 8 === 0 && hits({ crash: "X" }, 4),
    );
    const run = runs ? turn(b) : rest(0);
    return stack(join(hands.take(4 - run.len), run), feet(bar));
  }));
}
/** A kick wherever a low string is struck. */
export const feet = (line) => line.map(({ at, dur, src, semis = 0, vel, mute }) => (semis > 15 ? null : { at, dur, src, hit: "kick", vel: mute ? 0.72 : Math.max(0.85, vel) }));

/**
 * Beats kept for so many bars each, `[beat, bars]`: a crash where one begins and one
 * of `runs` where it ends. In the middle of a long one a word is said in passing,
 * and the right hand goes to another plate.
 */
export const kept = (rand, runs, meter, ...parts) => join(parts.map(([beat, bars]) => {
  const run = rand.pick(runs), word = rand.pick(runs.filter((r) => r.len <= 1)), plate = rand.pick("bell", "crash", "open");
  const until = (end, n, line = beat) => join(line.loop(q(meter * n).minus(end.len)), end);
  const moved = beat.map((e) => (e.hit === "ride" || e.hit === "hat" ? { ...e, hit: plate } : e));
  const all = bars > 4 ? join(until(word, 4), until(run, bars - 4, moved)) : until(run, bars);
  return all.and(hits({ crash: "X" }, meter));
}));

// ---- Tunes ----

/** The degrees of a key whose chord has no true fifth: a hand laid on those is only sour. */
export function sour(key) {
  const k = readKey(key);
  return [1, 2, 3, 4, 5, 6, 7].filter((d) => pitch(k, d + 4, 4) - pitch(k, d, 4) !== 7);
}

/** Eight bars of a tune: which thought each says, and how many steps from where it began. */
export const SHAPES = {
  asks: "a0 b0 a0 c1 a1 b2 c4 z", falls: "a4 a3 a2 b0 a4 a3 c1 z", climbs: "a0 a1 b2 c0 a2 a3 b5 z", waits: "a0 -0 a2 -0 a1 b3 c4 z",
  turns: "a0 b1 c0 b-1 a3 b4 c1 z", insists: "a0 a0 b2 b1 a0 a0 c4 z", sinks: "a5 b3 a2 c1 a4 b2 a1 z", calls: "a2 c0 a2 c-1 b3 a5 c1 z",
};
/** Ways home in the last bar: degrees from home, and their beats. */
const ENDS = {
  4: [[[2, 1], [1, 3]], [[2, 3 / 2], [1, 5 / 2]], [[3, 1], [2, 1], [1, 2]], [[0, 1], [1, 3]], [[2, 2], [1, 2]]],
  3: [[[2, 1], [1, 2]], [[3, 1 / 2], [2, 1 / 2], [1, 2]], [[0, 1], [1, 2]], [[2, 3 / 2], [1, 3 / 2]]],
};
/** One bar's thought: its rhythm, the steps it takes, and whether it sets out with a sigh. */
const thought = (rand, { rhythms, leap, sighs }) => {
  const rhythm = rand.pick(rhythms);
  const steps = rhythm.map(() => (rand.chance(leap) ? rand.pick(-3, 3, 4, 5) : rand.pick(-2, -1, -1, 1, 1, 2)));
  return { rhythm, steps, sigh: rand.chance(sighs) };
};
/** A thought from a degree on, as `{ long, degree, leans }`; a rest has no degree. `chord(beat)` is what sounds under it. */
function sung({ rhythm, steps, sigh }, from, chord) {
  let [at, end, leans] = [from, 0, false];
  return rhythm.map((long, i) => {
    const beat = end;
    end += Math.abs(long);
    if (long < 0) return { long: -long };
    if (i && !leans) at += steps[i];
    if (!leans && (beat % 2 === 0 || long >= 1.5)) at = onto(at, chord(beat));
    leans = sigh && i === 0 && rhythm[1] > 0 && long <= 2;
    return { long, degree: at + (leans ? 1 : 0), leans };
  });
}
/** How much a tune, a list of bars, is one that aches. */
function aches(bars, middle) {
  const said = bars.map((bar) => bar.filter((n) => n.degree !== undefined)), all = said.flat(), d = all.map((n) => n.degree);
  const [low, high] = [Math.min(...d), Math.max(...d)], steps = d.slice(1).map((x, i) => x - d[i]);
  const top = said.findIndex((bar) => bar.some((n) => n.degree === high)), first = d.indexOf(high), sighs = all.filter((n) => n.leans).length;
  let x = -2.5 * Math.max(0, high - low - 9) - 2.5 * Math.max(0, 6 - (high - low)) - 2 * (d.filter((v) => v === high).length - 1);
  x += (top >= 4 && top <= 6 ? 3 : -2) + Math.min(3, all[first].long) * 0.8;
  x -= 12 * Math.max(0, steps.filter((s) => s === 0).length / steps.length - 0.12) + 1.5 * steps.filter((s) => Math.abs(s) > 6).length;
  // (Two or three sighs are felt, eight are a habit.)
  x += sighs >= 1 && sighs <= 3 ? 2 : -1.5 * Math.max(0, sighs - 3);
  // A leap is made good by a step back.
  steps.slice(0, -1).forEach((s, i) => { if (Math.abs(s) >= 3) x += Math.sign(steps[i + 1]) === -Math.sign(s) && Math.abs(steps[i + 1]) <= 2 ? 1.2 : -1.2; });
  // It breathes: some bars rise and some fall.
  const goes = said.filter((bar) => bar.length).map((bar) => Math.sign(bar.at(-1).degree - bar[0].degree));
  x -= 1.5 * Math.max(0, 3 - goes.filter((g) => g > 0).length) + Math.max(0, 2 - goes.filter((g) => g < 0).length);
  // The way to the highest note is a leap, or a climb.
  x += first > 0 && steps[first - 1] >= 2 ? 1.5 : 0;
  return x + Math.min(7, new Set(d).size) - 0.8 * Math.abs(d.reduce((a, b) => a + b) / d.length - middle);
}
/**
 * A tune that aches: one thought, moved about and answered; on a strong beat it
 * leans on the note over the chord's and gives in; it leaps up to its one highest
 * note, late, and holds it; and it comes home. Where its shape waits it holds a
 * note, or is `still`.
 */
export function plaint(rand, way, { rhythms = RHYTHMS.broad, middle = 8, shape = rand.pick(Object.keys(SHAPES)), leap = 0.3, sighs = 0.4, still = false, meter = 4 } = {}) {
  const draw = () => {
    const thoughts = {}, bars = [];
    SHAPES[shape].split(" ").forEach((word, b) => {
      const name = word[0], chord = (beat) => chordAt(way, meter * b + beat), last = bars.flat().findLast((n) => n.degree !== undefined)?.degree;
      if (name === "-") bars.push([{ long: meter, ...(!still && { degree: onto(last, chord(0)) }) }]);
      else if (name === "z") {
        const home = 7 * Math.round((last - 1.5) / 7);
        bars.push(rand.pick(ENDS[meter]).map(([degree, long]) => ({ long, degree: home + degree })));
      } else {
        thoughts[name] ??= thought(rand, { rhythms, leap, sighs });
        bars.push(sung(thoughts[name], onto(middle - 2 + Number(word.slice(1)), chord(0)), chord));
      }
    });
    return bars;
  };
  const bars = best(60, draw, (bars) => aches(bars, middle));
  return inBars(meter).notes(bars.map((bar) => bar.map(({ degree = "-", long }) => `${degree}:${q(long)}`).join(" ")).join(" | "));
}

/** A line under one bow: where it gives in by a step, the finger only slides. */
export const slurred = (line) => line.map((e, i, all) => (all[i + 1] && all[i + 1].degree - e.degree === -1 && e.dur <= 2 ? { ...e, slide: true } : e));

/** What a second line says in a bar of four, by how many notes the tune has there. */
const REPLIES = { 1: [[1, 1, 1, 1], [3 / 2, 1 / 2, 1, 1], [1, 1, 2]], 2: [[2, 1, 1], [1, 1, 2]], 3: [[4], [2, 2]] };
/** A second line of its own to a tune: it moves where the tune holds, holds where that moves, and goes the other way. */
export function apart(rand, tune, way, key, { meter = 4 } = {}) {
  const k = readKey(key), octave = 3;
  const line = tune.events.map((e) => ({ at: Number(e.at), long: Number(e.dur), midi: pitch(k, e.degree, octave) }));
  const rhythm = tune.bars(meter).flatMap((bar, b, all) => {
    const busy = bar.events.length;
    const said = b === all.length - 1 ? [meter] : meter === 3 ? (busy > 1 ? [3] : [1, 1, 1]) : rand.pick(REPLIES[Math.min(3, busy)]);
    return said.map((long, i) => ({ long, at: said.slice(0, i).reduce((x, y) => x + y, meter * b) }));
  });
  const mean = line.reduce((s, n) => s + n.midi, 0) / line.length, [low, high] = [Math.round(mean - 15), Math.round(mean + 1)];
  const found = against(rand, [line], rhythm, {
    scale: pitches(k, low, high), low, high, from: Math.round(mean - 6), width: 6, higher: [line],
    chord: (at) => chordAt(way, at).map((d) => mod(pitch(k, d, 4), 12)), strong: (at) => at % meter === 0,
  });
  return inBars(meter).notes(written(found, k, octave, { meter, beats: Number(tune.len) }));
}

/** A bar of a bass, in steps over the root and their beats; `to` leads to the next root. */
const WALKS = {
  4: { held: "0:3 to:1", walk: "0:1 2:1 4:1 to:1", lilt: "0:3/2 4:1/2 7:1 to:1", drive: "0:2 7:1 to:1" },
  3: { held: "0:2 to:1", walk: "0:1 4:1 to:1", lilt: "0:1 4:1/2 7:1/2 to:1", drive: "0:2 to:1" },
};
/** A bass under chords that is going somewhere: `held`, `walk`, `lilt` or `drive`. */
export function walks(way, how, { meter = 4 } = {}) {
  const roots = way.bars(meter).map((bar) => bar.events[0].chord[0]).map((d) => (d > 5 ? d - 7 : d));
  return inBars(meter).notes(roots.map((root, b) => {
    const gap = roots[(b + 1) % roots.length] - root, side = Math.sign(gap);
    // From a step on the far side of it, or, where it is itself only a step off, from beyond; round a root that stays, by turns.
    const to = gap === 0 ? root + (b % 2 ? 4 : -1) : root + (Math.abs(gap) === 1 ? 2 * side : gap - side);
    return WALKS[meter][how].replace(/(\w+)(?=:)/g, (step) => (step === "to" ? to : root + Number(step)));
  }).join(" | "));
}

/** Where one screams in eight bars: `s` a short word, `l` most of a bar, `L` most of two; and seldom. */
const SELDOM = ["- | - | - | s l | L | - | -", "- | - | L | - | - | L"];
const CRIES = [
  "- | s l | - | s s l | - | - | L", "L | - | s s s | l | - | - | l", SELDOM[0], "- | l | s s l | - | - | l | s s l | -",
  "s s l | - | s s l | - | s s s | L | -", SELDOM[1], "l | s s | - | - | l | s s l | - | -",
];
/** Eight bars of screams, in phrases: a few words and a long one, and time to breathe. */
export function cries(rand, { meter = 4, sparse = false } = {}) {
  return inBars(meter).notes(rand.pick(sparse ? SELDOM : CRIES).split(" | ").map((bar) => {
    if (bar === "-") return `-:${meter}`;
    const words = bar.split(" "), up = 5 + rand.pick(0, 0, -2), left = (bar.endsWith("L") ? 2 : 1) * meter - words.filter((w) => w === "s").length / 2;
    const breath = { s: left, l: 1 / 2, L: 3 / 2 }[words.at(-1)];
    return [...words.map((w, i) => (w === "s" ? `${up - (i % 2)}:1/2` : `${up + 1}:${q(left - breath)}`)), `-:${q(breath)}`].join(" ");
  }).join(" | "));
}
