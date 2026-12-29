// What a heavy band writes with: riffs that have a gesture of their own, tunes
// that ache, drummers who listen, a bass that goes somewhere, screams in phrases.

import { best, RHYTHMS } from "./compose.js";
import { against, pitches, written } from "./counterpoint.js";
import { hits, inBars, join, riff, stack } from "./phrase.js";
import { pitch, readKey } from "./song.js";
import { least, q } from "./time.js";

const mod = (x, n) => ((x % n) + n) % n;
const spell = (x) => String(q(x));
/** The chord of a phrase of chords at a beat, and the note of it nearest to a degree. */
const chordAt = (way, at) => way.events.find((c) => c.at <= at % way.len && at % way.len < c.at.plus(c.dur)).chord;
const onto = (degree, chord) => { for (let d = 0; ; d++) for (const x of [degree - d, degree + d]) if (chord.some((c) => mod(c - x, 7) === 0)) return x; };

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
const HANDS = { 1: ["x", "x", "0", "."], 2: ["xx", "0.", "0x", "x.", "0-"], 3: ["0--", "0.x", "xx0", "x.0", "..x"], 4: ["0---", "0-x.", "0..x", "xx0-", "0.xx"] };
/** The same where every stroke is left to be heard. */
const SLOW = { 1: ["-", "-", "."], 2: ["--", "--", "..", "0-"], 3: ["---", "0--", "0--", "..."], 4: ["----", "0---", "0---", "0-..", "...."] };
/** What a cell does after its gesture, up to so many sixteenths in all, about `air` of it silence. */
const tail = (rand, long, air, hands = HANDS) => best(30, () => {
  let text = "";
  while (text.length < long) { const n = Math.min(long - text.length, rand.pick(1, 2, 3, 3, 4)); text += text && rand.chance(air) ? ".".repeat(n) : rand.pick(hands[n]); }
  return text;
}, (t) => { const part = (r) => (t.match(r)?.length ?? 0) / t.length; return -4 * Math.abs(part(/[0x]/g) - (hands === SLOW ? 0.3 : 0.72) * (1 - air)) - 5 * Math.abs(part(/\./g) - air) + (/xx|0x|x0/.test(t) ? 0.4 : 0) - (/xxxxx/.test(t) ? 1 : 0); });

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
 * gesture has grown. It leans across three bars and is asked in the fourth;
 * then again, and what it lands on is the heaviest thing in it. One
 * place at the end of its cell is not the open string: that is what one hums. It turns
 * otherwise than the riff it is `not`; a `slow` hand leaves its strokes to ring.
 */
export function gesture(rand, { long, air = 0.3, sign = rand.pick(Object.keys(SIGNS)), lean = rand.pick("over", "over", "closing", "plain", "limping"), slow = false, not = {} }) {
  const other = (all, than) => rand.pick(all.filter((x) => x !== than));
  const text = tail(rand, Math.max(long, 16) - 4, air, slow ? SLOW : HANDS), late = Math.max(0, text.slice(0, long - 4).search(/[0x][-.]*$/));
  const rest = text.slice(0, late) + rand.pick("1", "3", "6") + text.slice(late + 1), [ask, land] = [other(ASKS, not.ask), other(LANDS, not.land)], lens = LEANS[lean](long);
  const three = (k) => lens.map((n) => (SIGNS[sign][k] + rest).slice(0, n)).join("").padEnd(48, "-").slice(0, 48);
  return { sign, lean, ask, land, said: (k = 0) => join(strokes(inFours(three(Math.min(3, k)) + ask)), strokes(inFours(three(Math.min(3, k + (k > 0))) + land))) };
}

/** What stands on its own in a bar: its first stroke, what is left to ring, what is bent. */
const heft = (e) => (e.at.n === 0 ? 4 : 0) + (e.at % 2 === 0 ? 1.5 : e.at % 1 === 0 ? 0.6 : 0) + Math.min(2, Number(e.dur)) * 0.6 + (e.bend ? 1.2 : 0) + (e.semis ? 1 : 0) - (e.mute ? 2 : 0);
/** Only the `keep` heaviest strokes of each bar, and each may ring for so long: a riff made heavier by what is not there. */
export const gutted = (line, keep, ring = 3 / 2) => join(line.bars().map((bar) => {
  const left = [...bar.events].sort((a, b) => heft(b) - heft(a)).slice(0, keep).sort((a, b) => a.at - b.at);
  return bar.filter((e) => left.includes(e)).map(({ mute, slide, ...e }, i, all) => ({ ...e, vel: 1, dur: least(q(ring), (all[i + 1]?.at ?? bar.len).minus(e.at)) }));
}));
/** The breakdown of a riff: its first two bars in plain time, always struck on one, over and over, and how it lands. */
export const broken = (line, keep, ring) => { const [a, b, , asks] = gutted(line, keep, ring).bars(), land = line.bars()[7]; return join(a, b, a, asks, a, b, a, land); };
/** Two guitars that finish each other's bars. */
export const shared = (line, n = 16) => [0, 1].map((k) => join(line.slices(n).map((cut, i) => (i % 2 === k ? cut : cut.filter(() => false)))));
/** A riff on the roots of chords, wherever they go. */
export const follows = (line, way) => line.map((e) => ({ ...e, degree: chordAt(way, Number(e.at))[0] }));
/** What the bass has of a riff: all of it, but never up the neck. */
export const floor = (line) => line.map(({ tone, ...e }) => (e.semis > 12 ? { ...e, semis: 0, bend: 0, vel: 0.9 } : e));
/** Broken off sooner and sooner: half a bar of it, half of that, and so on, for `bars` bars. */
export const closing = (line, bars = 4) => join(Array.from({ length: bars }, (_, i) => { const n = q(4 / 2 ** Math.min(i, 3)); return line.take(n).loop(4).loud(0.7 + (0.3 * i) / bars); }));

// ---- Who drums to a riff ----

const RUNS = [
  hits({ snare: "xoxX", tom: "----" }), hits({ tom: "xx--", floor: "--xx" }), hits({ snare: "X--X--X-", floor: "-xx-xx-x" }), hits({ snare: "xxx---------", tom: "---xxx------", mid: "------------" }, 1 / 6).without("mid"),
  hits({ snare: "X-xx----", tom: "----xx--", floor: "------xX" }), hits({ tom: "x-x-----", floor: "----x-xx", snare: "-x-x-x--" }), hits({ snare: "xxxxxxxx", crash: "------X-" }), hits({ snare: "X-----X-", china: "X-----X-" }), hits({ snare: "3-3-", floor: "-x-x" }),
];
/**
 * A drummer to a riff. The feet are the riff's own; the hands keep the bar, touch
 * the snare where the riff is still, strike a plate with what it bends or lets
 * ring up the neck, and have something to say as it turns. `top` is what the right hand
 * has in a bar, or "riff": then it goes with the guitars too.
 */
export function drummer(rand, line, { snare = "--------X-------", top = "x---x---x---x---", hand = "ride", ghosts = 3, accent = "china", runs = true } = {}) {
  const snares = [snare].flat(), tops = [top].flat(), quiet = rand.shuffle([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]).slice(0, ghosts), [small, large] = [rand.pick(RUNS), rand.pick(RUNS)];
  return join(line.bars().map((bar, b) => {
    const back = snares[b % snares.length], struck = new Set(bar.events.map((e) => Math.floor(e.at * 4)));
    const touched = [...back].map((c, i) => (c === "-" && quiet.includes(i) && !struck.has(i) && back[i - 1] !== "X" ? "o" : c)).join("");
    const open = bar.events.filter((e) => !e.mute), with_ = (test, x = "x") => Array.from({ length: 16 }, (_, i) => (open.some((e) => e.at * 4 === i && test(e)) ? x : "-")).join("");
    const plates = top === "riff" ? { [hand]: with_(() => true) } : { [hand]: tops[b % tops.length] };
    let hands = hits({ snare: touched, ...plates });
    if (accent && accent !== hand) hands = stack(hands, hits({ [accent]: with_((e) => e.semis > 5 || e.bend || (e.semis && e.dur >= 1)) }));
    if (b % 8 === 0) hands = stack(hands, hits({ crash: "X" }, 4));
    const run = runs && (b % 8 === 7 ? large : b % 4 === 3 && small.len <= 1 ? small : null);
    if (run) hands = join(hands.take(4 - run.len), run);
    return stack(hands, feet(bar));
  }));
}
/** A kick wherever a low string is struck. */
export const feet = (line) => line.map(({ at, dur, src, semis = 0, vel, tone, mute }) => (semis > 15 ? null : { at, dur, src, hit: "kick", vel: mute ? 0.72 : Math.max(0.85, vel) }));

/**
 * Beats kept for so many bars each, `[beat, bars]`: a crash where one begins and one
 * of `runs` where it ends. In the middle of a long one a word is said in passing,
 * and the right hand goes to another plate.
 */
export const kept = (rand, runs, meter, ...parts) => join(parts.map(([beat, bars]) => {
  const run = rand.pick(runs), word = rand.pick(runs.filter((r) => r.len <= 1)), plate = rand.pick("bell", "crash", "open"), half = meter * (bars > 4 ? 4 : bars);
  const all = beat.loop(meter * bars).map((e) => (e.at >= half && (e.hit === "ride" || e.hit === "hat") ? { ...e, hit: plate } : e));
  const parts = bars > 4 ? [all.take(half - 1), word, all.skip(half).take(all.len.minus(half).minus(run.len)), run] : [all.take(all.len.minus(run.len)), run];
  return join(parts).and(hits({ crash: "X" }, meter).events);
}));

// ---- Tunes ----

/** Eight bars of a tune: which thought each says, and how many steps from where it began. */
export const SHAPES = {
  asks: "a0 b0 a0 c1 a1 b2 c4 z", falls: "a4 a3 a2 b0 a4 a3 c1 z", climbs: "a0 a1 b2 c0 a2 a3 b5 z", waits: "a0 -0 a2 -0 a1 b3 c4 z",
  turns: "a0 b1 c0 b-1 a3 b4 c1 z", insists: "a0 a0 b2 b1 a0 a0 c4 z", sinks: "a5 b3 a2 c1 a4 b2 a1 z", calls: "a2 c0 a2 c-1 b3 a5 c1 z",
};
const ENDS = { 4: ["2:1 1:3", "2:3/2 1:5/2", "3:1 2:1 1:2", "0:1 1:3", "2:2 1:2"], 3: ["2:1 1:2", "3:1/2 2:1/2 1:2", "0:1 1:2", "2:3/2 1:3/2"] };
/**
 * A tune that aches: one thought, moved about and answered; on a strong beat it
 * leans on the note over the chord's and gives in; it leaps up to its one highest
 * note, late, and holds it; and it comes home. Where its shape waits it holds a
 * note, or is `still`.
 */
export function plaint(rand, way, { rhythms = RHYTHMS.broad, middle = 8, shape = rand.pick(Object.keys(SHAPES)), leap = 0.3, sighs = 0.4, still = false, meter = 4, times = 60 } = {}) {
  const plan = SHAPES[shape].split(" ");
  const line = () => {
    const thought = {}, out = [];
    plan.forEach((word, bar) => {
      const [name, by] = [word[0], Number(word.slice(1))], chord = chordAt(way, meter * bar);
      if (name === "-") { out.push({ bar, long: meter, ...(!still && { degree: onto(out.at(-1).degree, chord) }) }); return; }
      if (name === "z") {
        const last = out.findLast((n) => n.degree !== undefined).degree, home = 1 + 7 * Math.round((last - 1.5) / 7);
        for (const word of rand.pick(ENDS[meter]).split(" ")) { const [d, long] = word.split(":"); out.push({ bar, long: Number(q(long)), degree: home + Number(d) - 1 }); }
        return;
      }
      thought[name] ??= (() => { const rhythm = rand.pick(rhythms); return { rhythm, goes: rhythm.map(() => (rand.chance(leap) ? rand.pick(-3, 3, 4, 5) : rand.pick(-2, -1, -1, 1, 1, 2))), sigh: rand.chance(sighs) ? 0 : -1 }; })();
      const { rhythm, goes, sigh } = thought[name];
      let at = onto(middle - 2 + by, chord), beat = 0, leans = false;
      rhythm.forEach((long, i) => {
        if (long < 0) { out.push({ bar, long: -long }); beat -= long; return; }
        if (i && !leans) at += goes[i];
        if (!leans && (beat % 2 === 0 || long >= 1.5)) at = onto(at, chordAt(way, meter * bar + beat));
        leans = !leans && i === sigh && i < rhythm.length - 1 && rhythm[i + 1] > 0 && long <= 2;
        out.push({ bar, long, degree: at + (leans ? 1 : 0), leans, strong: beat === 0 });
        beat += long;
      });
    });
    return out;
  };
  const good = (all) => {
    const sung = all.filter((n) => n.degree !== undefined), d = sung.map((n) => n.degree), [low, high] = [Math.min(...d), Math.max(...d)];
    const steps = d.slice(1).map((x, i) => x - d[i]), peaks = sung.filter((n) => n.degree === high), leaning = sung.filter((n) => n.leans).length;
    let x = -2.5 * Math.max(0, high - low - 9) - 2.5 * Math.max(0, 6 - (high - low)) - 2 * (peaks.length - 1);
    x += (peaks[0].bar >= 4 && peaks[0].bar <= 6 ? 3 : -2) + Math.min(3, peaks[0].long) * 0.8;
    x -= 12 * Math.max(0, steps.filter((s) => s === 0).length / steps.length - 0.12) + 1.5 * steps.filter((s) => Math.abs(s) > 6).length;
    // (Two or three sighs are felt, eight are a habit.)
    x += leaning >= 1 && leaning <= 3 ? 2 : -1.5 * Math.max(0, leaning - 3);
    steps.forEach((s, i) => { if (Math.abs(s) >= 3 && i + 1 < steps.length) x += Math.sign(steps[i + 1]) === -Math.sign(s) && Math.abs(steps[i + 1]) <= 2 ? 1.2 : -1.2; });
    // It breathes: some bars rise and some fall, and none only repeats how the one before it went.
    const goes = plan.map((_, b) => sung.filter((n) => n.bar === b)).filter((n) => n.length).map((n) => Math.sign(n.at(-1).degree - n[0].degree));
    x -= 1.5 * Math.max(0, 3 - goes.filter((g) => g > 0).length) + Math.max(0, 2 - goes.filter((g) => g < 0).length);
    // The way to the highest note is a leap, or a climb.
    const to = sung.indexOf(peaks[0]);
    x += to > 0 && steps[to - 1] >= 2 ? 1.5 : 0;
    return x + Math.min(7, new Set(d).size) - 0.8 * Math.abs(d.reduce((a, b) => a + b) / d.length - middle);
  };
  const kept_ = best(times, line, good);
  return inBars(meter).notes(plan.map((_, b) => kept_.filter((n) => n.bar === b).map((n) => `${n.degree ?? "-"}:${spell(n.long)}`).join(" ")).join(" | "));
}

/** A line under one bow: where it gives in by a step, the finger only slides. */
export const slurred = (line) => line.map((e, i, all) => (all[i + 1] && all[i + 1].degree - e.degree === -1 && e.dur <= 2 ? { ...e, slide: true } : e));
/** A second line of its own to a tune: it moves where the tune holds, holds where that moves, and goes the other way. */
export function apart(rand, tune, way, key, { octave = 3, meter = 4 } = {}) {
  const k = readKey(key), beats = Number(tune.len);
  const line = tune.events.map((e) => ({ at: Number(e.at), long: Number(e.dur), midi: pitch(k, e.degree, octave + (e.oct ?? 0)) }));
  const mean = line.reduce((s, n) => s + n.midi, 0) / line.length;
  const rhythm = [];
  for (let b = 0; b < beats; b += meter) {
    const busy = line.filter((n) => n.at >= b && n.at < b + meter).length;
    const said = b + meter >= beats ? [meter] : meter === 3 ? (busy > 1 ? [3] : [1, 1, 1]) : busy > 2 ? rand.pick([[4], [2, 2]]) : busy === 2 ? rand.pick([[2, 1, 1], [1, 1, 2]]) : rand.pick([[1, 1, 1, 1], [3 / 2, 1 / 2, 1, 1], [1, 1, 2]]);
    let at = b; for (const long of said) { rhythm.push({ at, long }); at += long; }
  }
  const [low, high] = [Math.round(mean - 15), Math.round(mean + 1)];
  const found = against(rand, [line], rhythm, { scale: pitches(k, low, high), chord: (at) => chordAt(way, at).map((d) => mod(pitch(k, d, 4), 12)), from: Math.round(mean - 6), low, high, strong: (at) => at % meter === 0, width: 6, higher: [line] });
  return inBars(meter).notes(written(found, k, octave, { meter, beats }));
}

/** A bass under chords that is going somewhere: `held`, `walk`, `lilt` or `drive`; its last beat leads to the next root. */
export function walks(way, how = "walk", { meter = 4 } = {}) {
  const low = (d) => (d > 5 ? d - 7 : d), bars = Number(way.len) / meter, text = [];
  for (let b = 0; b < bars; b++) {
    const [r, next] = [low(chordAt(way, meter * b)[0]), low(chordAt(way, meter * ((b + 1) % bars))[0])];
    const to = next === r ? r + (b % 2 ? 4 : -1) : next > r ? (next - r === 1 ? r + 2 : next - 1) : r - next === 1 ? r - 2 : next + 1;
    const said = { 4: { held: [[r, 3], [to, 1]], walk: [[r, 1], [r + 2, 1], [r + 4, 1], [to, 1]], lilt: [[r, 3 / 2], [r + 4, 1 / 2], [r + 7, 1], [to, 1]], drive: [[r, 2], [r + 7, 1], [to, 1]] }, 3: { held: [[r, 2], [to, 1]], walk: [[r, 1], [r + 4, 1], [to, 1]], lilt: [[r, 1], [r + 4, 1 / 2], [r + 7, 1 / 2], [to, 1]], drive: [[r, 2], [to, 1]] } }[meter][how];
    text.push(said.map(([d, n]) => `${d}:${spell(n)}`).join(" "));
  }
  return inBars(meter).notes(text.join(" | "));
}

/** Where one screams in eight bars, and for how long: `s` a short word, `l` most of a bar, `L` most of two. */
const CRIES = [
  { 1: "s l", 3: "s s l", 6: "L" }, { 0: "L", 3: "s s s", 4: "l", 7: "l" }, { 3: "s l", 4: "L" }, { 1: "l", 2: "s s l", 5: "l", 6: "s s l" }, { 0: "s s l", 2: "s s l", 4: "s s s", 5: "L" }, { 2: "L", 6: "L" }, { 0: "l", 1: "s s", 4: "l", 5: "s s l" },
];
/** Eight bars of screams, in phrases: a few words and a long one, and time to breathe. */
export function cries(rand, { meter = 4, high = 5, sparse = false } = {}) {
  const said = rand.pick(sparse ? CRIES.slice(2, 3).concat(CRIES.slice(5, 6)) : CRIES), bars = [];
  for (let b = 0; b < 8; b++) {
    if (!said[b]) { bars.push(`-:${meter}`); continue; }
    const words = said[b].split(" "), shorts = words.filter((w) => w === "s").length, long = words.at(-1), up = rand.pick(0, 0, -2);
    const room = (long === "L" ? 2 * meter : meter) - shorts / 2, held = room - (long === "L" ? 3 / 2 : 1 / 2);
    const text = words.flatMap((w, i) => (w === "s" ? [`${high + up - (i % 2)}:1/2`] : [`${high + up + 1}:${spell(held)}`]));
    if (long === "s") text.push(`-:${spell(meter - shorts / 2)}`); else text.push(`-:${spell(room - held)}`);
    bars.push(text.join(" ")); if (long === "L") b++;
  }
  return inBars(meter).notes(bars.join(" | "));
}
