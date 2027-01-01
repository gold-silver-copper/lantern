// Writes the remix: a score of what is cut out of the track, where it is put and what is
// struck with it. The rule of it all is that the track speaks and the drums answer. Its hook
// is said plainly, then with a finger on the record, then torn up, and comes home; what the
// knife does to the track in a beat, the drummer knows of in that beat.
//
// Time is in sixteenths, sixteen to a bar. A block is four bars, kept beat by beat, so that a
// block can come again with another end. The same track and take give the same score.

import { random } from "../../music/random.js";
import { clamp } from "../../players/dsp.js";
import { copied, hats, under808 } from "./borrowed.js";
import { best, breakbeat } from "../../remix/breaks.js";
import { RATE } from "../../remix/file.js";
import { LEVEL, SCALES, like } from "../../remix/listen.js";
import { MAKERS, SHAPES, makerOf } from "../../remix/makers.js";
import { cast, journey, phrasesOf } from "../../remix/phrases.js";
import { TRICKS, asItWas } from "../../remix/tricks.js";
import { ENTRIES, MOODS, RISES } from "../../remix/turns.js";

const mod = (x, n) => ((x % n) + n) % n;
const up = (semis) => 2 ** (semis / 12);
/** One of `{ name: weight }`. */
function weighed(rand, all) {
  let x = rand() * Object.values(all).reduce((a, b) => a + b, 0);
  for (const [name, w] of Object.entries(all)) if ((x -= w) < 0) return name;
  return Object.keys(all).at(-1);
}

// ---- How fast ----

/**
 * A pace the track can be brought to without being bent far, and as near as may be to the one that is wished for: `tempo`, whether a beat of the track is
 * one of the remix's or `twice` that, and `semis`, how much of it is a record turned faster. (The rest is
 * stretched. Turned alone it is as clean as it was, so as much as an ear forgives is done that way.)
 */
export function fit(bpm, rand, first = true, pace = 178, firm = 55) {
  let top = null;
  for (const twice of [1, 2]) for (let tempo = 160; tempo <= 206; tempo++) {
    const speed = tempo / (twice * bpm), far = Math.log2(speed);
    const cost = 4 * Math.abs(far) * (far < 0 ? 1.25 : 1) + Math.abs(tempo - pace) / firm + (first ? 0 : 0.18 * rand());
    if (!top || cost < top.cost) top = { cost, tempo, twice, speed };
  }
  const { tempo, twice, speed } = top;
  return { tempo, twice, speed, semis: clamp(12 * Math.log2(speed), -1.5, 2.5) };
}

// ---- What a finger on the record does ----
//
// Each is given the place of its first beat and gives words: `at` and `len` in sixteenths from that beat, `from` a place
// on the track. A `flow` keeps the track's own time, a `chop` is let run. `says` is what the drums are told, beat by beat:
// "free" to go on, "with 4" to strike four with it, "roll", "feet" for the kick alone, "out" for silence.

const evenly = (n, f, span = 4) => Array.from({ length: n }, (_, k) => ({ at: (k * span) / n, len: span / n, kind: "chop", ...f(k, n) }));
export const EDITS = {
  // One stroke again and again. Its loudness goes somewhere, and now and then its pitch.
  stutter: { span: 1, make: ({ rand, strong, heat }) => {
    const n = rand.pick(heat > 0.8 ? [3, 4, 6, 8] : heat > 0.55 ? [2, 3, 4, 6] : [2, 3, 4]), climbs = rand.pick(0, 0, 0, 2, 3, -2), swells = rand.chance(0.6);
    return { words: evenly(n, (k) => ({ from: strong(0), gain: swells ? 0.65 + (0.35 * (k + 1)) / n : 1 - (0.3 * k) / n, semis: climbs * k * (n > 4 ? 0.5 : 1), pan: n > 3 ? (k % 2 ? 0.3 : -0.3) : 0 })), says: [`with ${n}`] };
  } },
  // Drawn back under the hand: it lands on the next beat.
  back: { span: 1, make: ({ from }) => ({ words: [{ at: 0, len: 4, kind: "chop", from: from(0), rev: true }], says: ["free"] }) },
  // Two eighths out of other beats that have the same notes in them.
  swap: { span: 1, make: ({ kindred }) => ({ words: [0, 1].map((k) => ({ at: 2 * k, len: 2, kind: "chop", from: kindred(k) })), says: ["free"] }) },
  // The track goes on, but a hand is on its fader.
  gate: { span: 1, make: ({ rand, from, per }) => { const open = rand.pick([1, 0, 1, 1], [1, 1, 0, 1], [1, 0, 1, 0]); return { words: open.flatMap((o, k) => (o ? [{ at: k, len: 0.7, kind: "flow", from: from(0) + (k / 4) * per }] : [])), says: ["free"] }; } },
  // Through a machine that has far too few numbers for it.
  grind: { span: 1, make: ({ rand, from }) => ({ words: [{ at: 0, len: 4, kind: "flow", from: from(0), crush: rand.pick(5, 7, 10), gain: 0.85 }], says: ["free"] }) },
  // Forward, back, forward.
  scratch: { span: 1, make: ({ strong }) => ({ words: [{ at: 0, len: 1.5, kind: "chop", from: strong(0) }, { at: 1.5, len: 1.5, kind: "chop", from: strong(0), rev: true }, { at: 3, len: 1, kind: "chop", from: strong(0), semis: 5 }], says: ["free"] }) },
  // The same stroke, thrown up.
  hop: { span: 1, make: ({ rand, strong }) => { const by = rand.pick(12, 7, 12, -5); return { words: [{ at: 0, len: 1.5, kind: "chop", from: strong(0) }, { at: 2, len: 2, kind: "chop", from: strong(0), semis: by, gain: 0.8 }], says: ["free"] }; } },
  // One word, and its echo.
  gap: { span: 1, ends: true, make: ({ strong }) => ({ words: [{ at: 0, len: 1.5, kind: "chop", from: strong(0), echo: 0.8 }], says: ["free"] }) },
  // Somebody has pulled the plug.
  dive: { span: 2, ends: true, make: ({ from }) => ({ words: [{ at: 0, len: 7, kind: "chop", from: from(0), glide: 0.12 }], says: ["feet", "out"] }) },
  // Smaller and smaller pieces.
  shrink: { span: 2, ends: true, make: ({ rand, strong }) => {
    let at = 0;
    const climbs = rand.pick(0, 1, 1, 2);
    return { words: [2, 2, 1, 1, 0.5, 0.5, 0.5, 0.5].map((len, k) => { const w = { at, len, kind: "chop", from: strong(0), semis: k * climbs, gain: 0.7 + 0.3 * (k / 7) }; at += len; return w; }), says: ["with 2", "roll"] };
  } },
  // On and off, on and off, as fast as a lamp that is going.
  strobe: { span: 2, ends: true, make: ({ from, per }) => ({ words: evenly(8, (k) => ({ kind: "flow", from: from(0) + (k / 4) * per, pan: k % 2 ? 0.4 : -0.4 }), 8).map((w) => ({ ...w, len: 0.55 })), says: ["feet", "with 4"] }) },
  // Two beats of it the wrong way round, and nobody else.
  sucked: { span: 2, ends: true, make: ({ from }) => ({ words: [{ at: 0, len: 7.6, kind: "chop", from: from(0), rev: true }], says: ["feet", "out"] }) },
  // Up a stair, two at a time.
  stairs: { span: 2, ends: true, make: ({ rand, strong }) => { const up = rand.pick([0, 5, 7, 12], [12, 7, 5, 0], [0, 7, 0, 12]); return { words: evenly(4, (k) => ({ kind: "chop", from: strong(0), semis: up[k] }), 8), says: ["with 2", "with 2"] }; } },
  // The drums hold their breath, and the track is alone for two beats.
  alone: { span: 2, ends: true, make: ({ from }) => ({ words: [0, 1].map((k) => ({ at: 4 * k, len: 4, kind: "flow", from: from(k), room: 0.2 })), says: ["out", "out"] }) },
  // Three against two.
  drags: { span: 2, ends: true, make: ({ strong }) => ({ words: evenly(6, (k) => ({ kind: "chop", from: strong(k < 3 ? 0 : 1), gain: k % 3 ? 0.8 : 1 }), 8), says: ["with 3", "with 3"] }) },
  // Four places at once, a sixteenth of each.
  sprays: { span: 1, make: ({ kindred, strong }) => ({ words: evenly(4, (k) => ({ from: k ? kindred(k % 2) : strong(0), pan: (k - 1.5) / 4 })), says: ["free"] }) },
  // An octave down and half as fast.
  slow: { span: 2, ends: true, make: ({ from }) => ({ words: [{ at: 0, len: 8, kind: "chop", from: from(0), semis: -12 }], says: ["feet", "roll"] }) },
};
/** How each is liked, from where it is hot and where it is not. */
const liking = (heat) => ({ stutter: 2.2 + heat, back: 1, swap: 1 + heat, gate: 1.2, grind: Math.max(0, 2.4 * (heat - 0.5)), scratch: 0.8 * heat, hop: 0.9, gap: 1.2 - 0.6 * heat, dive: 0.7, shrink: 0.6 + heat, slow: 0.5, strobe: 0.6 + 0.6 * heat, sucked: 0.8, stairs: 0.9, alone: 1.1 - 0.4 * heat, drags: 0.8, sprays: 0.4 + 0.8 * heat });
/** How likely a beat of four bars is to be touched: hardly where a phrase begins, nearly always where it ends. */
const TOUCHED = [0, 0.15, 0.35, 0.7, 0.1, 0.3, 0.5, 0.95, 0.2, 0.5, 0.6, 0.85, 0.4, 0.7, 1, 1];

/** Four bars of a phrase: sixteen beats of `{ words, says, how }`. `wild` 0 is the track as it is; `end` asks for something that ends. */
export function spoken(rand, { heard, twice, casts, used = new Map() }, { phrase, wild, heat = 0.7, end = false }) {
  const per = 1 / twice, from = (b) => phrase.beat + b * per, pool = [phrase, phrase, casts.hook, casts.reply, casts.other, ...casts.tour];
  // The hardest stroke of a beat. In one where nothing sounds, of the hook's.
  const strong = (place) => {
    const at = [0, 1, 2, 3].map((q) => place + (q / 4) * per), worth = (p) => { const c = heard.cell(heard.within(p)); return heard.loud[c] * (1 + heard.struck[c]); };
    const top = at.reduce((a, b) => (worth(b) > worth(a) ? b : a));
    return worth(top) > 0.15 * LEVEL ? top : casts.hook.beat;
  };
  const kindred = (place) => {
    const own = heard.of("chroma", heard.within(place)), other = Array.from({ length: 12 }, () => rand.pick(pool).beat + rand.int(0, 15) * per);
    return strong(best(12, () => other.pop(), (p) => like(own, heard.of("chroma", heard.within(p))) - (Math.abs(p - place) < 1e-6 ? 1 : 0)));
  };
  // (Where the track itself has something to say it is let be; where it waits, the knife answers.)
  const louds = Array.from({ length: 16 }, (_, b) => Math.max(...[0, 1, 2, 3].map((q) => (heard.sung ?? heard.loud)[heard.cell(heard.within(from(b) + (q / 4) * per))]))), top = Math.max(...louds) || 1;
  const touched = TOUCHED.map((x, b) => Math.min(1, x * (heard.sung ? 1.7 - 1.1 * (louds[b] / top) : 1.5 - 0.7 * (louds[b] / top))));
  const make = () => {
    const beats = [];
    for (let b = 0, last = ""; b < 16;) {
      const closes = end && b === 14;
      if (!closes && !rand.chance(wild * touched[b])) { beats.push({ how: "plain", words: [{ at: 0, len: 4, kind: "flow", from: from(b) }], says: "free" }); b++; continue; }
      const likes = Object.fromEntries(Object.entries(liking(heat)).map(([name, much]) => [name, much / (1 + 0.8 * (used.get(name) ?? 0))]).filter(([name]) => name !== last && EDITS[name].span <= Math.min(4 - (b % 4), end && b < 14 ? 14 - b : 4) && (!closes || EDITS[name].ends)));
      const how = last = weighed(rand, likes), { span, make } = EDITS[how];
      const { words, says } = make({ rand, heat, per, from: (k) => from(b + k), strong: (k) => strong(from(b + k)), kindred: (k) => kindred(from(b) + (k / 2) * per) });
      says.forEach((s, k) => beats.push({ how, words: k ? [] : words, says: s }));
      b += span;
      // (Only two beats remain to an end, and it may have asked for one.)
      if (closes && b === 15) { beats.push({ how, words: [], says: "roll" }); b++; }
    }
    return beats;
  };
  // (What has been done to a song before is the less liked the oftener it was.)
  const wanted = 1 - 0.55 * wild, chosen = best(24, make, (beats) => {
    const plain = beats.filter((x) => x.how === "plain").length / 16, kinds = new Set(beats.map((x) => x.how)).size, still = beats.filter((x) => x.says === "out" || x.says === "feet").length;
    return -5 * Math.abs(plain - wanted) + 0.25 * kinds - 0.6 * Math.max(0, still - 2) + (beats[0].how === "plain" ? 0.6 : 0);
  });
  for (const how of new Set(chosen.map((x) => x.how))) used.set(how, (used.get(how) ?? 0) + 1);
  return chosen;
}

// ---- What the drummer does ----

const at = (loop, hit, least) => loop.strokes.filter((e) => e.hit === hit && e.vel >= least).map((e) => e.at);
/** What the knife does to a beat of the break. `p` is the beat's own place on the tape. */
const CUTS = {
  trips: ({ p }) => [0, 2].map((t) => ({ at: t, len: 2, cell: p })),
  jumps: ({ rand, p, feet }) => [{ at: 0, len: 2, cell: p }, { at: 2, len: 2, cell: rand.pick(feet) }],
  hurries: ({ p }) => [{ at: 0, len: 4, cell: p, semis: 12 }],
  rolls: ({ rand, p, hands }) => { const n = rand.pick(2, 3, 4), cell = rand.pick(hands); return [{ at: 0, len: 2, cell: p }, ...evenly(n, (k) => ({ cell, gain: 0.6 + (0.35 * (k + 1)) / n }), 2).map((c) => ({ ...c, at: c.at + 2 }))]; },
  "goes back": ({ p }) => [{ at: 0, len: 2, cell: p }, { at: 2, len: 2, cell: p + 2, rev: true }],
  "in threes": ({ rand, p, hands, feet }) => evenly(3, (k) => ({ cell: k ? rand.pick(k === 1 ? feet : hands) : p })),
  talks: ({ p, hands, feet, rand }) => [p, rand.pick(feet), rand.pick(hands), p + 3].map((cell, k) => ({ at: k, len: 1, cell })),
  // Dotted, so that it stumbles; as fast as a tape can say it; and the tape held back by a thumb.
  staggers: ({ p }) => [{ at: 0, len: 1.5, cell: p }, { at: 1.5, len: 1.5, cell: p }, { at: 3, len: 1, cell: p + 2 }],
  spits: ({ rand, p, hands }) => { const cell = rand.pick(hands); return [{ at: 0, len: 2, cell: p }, ...evenly(6, (k) => ({ cell, gain: 0.5 + k / 12 }), 2).map((c) => ({ ...c, at: c.at + 2 }))]; },
  thumbs: ({ p }) => [{ at: 0, len: 4, cell: p, glide: 0.45 }],
  climbs: ({ rand, hands }) => { const cell = rand.pick(hands), by = rand.pick(2, 3, -2); return evenly(4, (k) => ({ cell, semis: k * by, gain: 0.7 + 0.1 * k })); },
};
const KNIFE = (heat) => ({ trips: 1.4, jumps: 1.6, hurries: 0.9 * heat, rolls: 1.6, "goes back": 0.8, "in threes": 0.4 + heat, talks: 0.8 + heat, staggers: 1.2, spits: 0.3 + heat, thumbs: 0.7, climbs: 0.5 + 0.6 * heat });

/** Four bars of a break, beat by beat, under what the track says: sixteen of `{ how, cuts }`. */
export function drummed(rand, loop, { beats, wild, heat = 0.7 }) {
  const hands = at(loop, "snare", 1), feet = at(loop, "kick", 0.7);
  const answer = (says, p) => {
    if (says === "out") return [];
    if (says === "feet") return [{ at: 0, len: 2, cell: 0 }];
    if (says === "roll") { const by = rand.pick(0, 0, 1, -1), cell = rand.pick(hands); return evenly(8, (k) => ({ cell, semis: by * k, gain: 0.45 + 0.07 * k })); }
    const n = Number(says.split(" ")[1]), cell = p % 8 === 4 ? p : rand.pick(hands);
    return evenly(n, (k) => ({ cell: k % 2 && n < 5 ? rand.pick(feet) : cell, gain: 0.7 + (0.3 * (k + 1)) / n }));
  };
  return best(16, () => {
    let last = "";
    return beats.map(({ says }, b) => {
      const p = (4 * b) % 32;
      if (says !== "free") { last = ""; return { how: says, cuts: answer(says, p) }; }
      // (The hands fall on two and four, whatever is done after them, or nobody can dance to it.)
      if (!rand.chance(wild * (0.25 + 0.75 * TOUCHED[b]))) { last = ""; return { how: "plain", cuts: [{ at: 0, len: 4, cell: p }] }; }
      const { climbs, ...held } = KNIFE(heat), likes = b % 2 ? held : { ...held, climbs };
      delete likes[last];
      last = weighed(rand, likes);
      return { how: last, cuts: CUTS[last]({ rand, p, hands, feet }) };
    });
  }, (all) => { const free = all.filter((_, b) => beats[b].says === "free"), cut = free.filter((x) => x.how !== "plain").length; return -Math.abs(cut - 0.6 * wild * free.length) + 0.3 * new Set(free.map((x) => x.how)).size; });
}

/** What sounds in cuts of a tape at its own pace: its hard strokes, `at` where they are heard, to be struck again on a drum that stands nearer. */
export const struckIn = (loop, cuts) => cuts.flatMap(({ at, len, cell, semis = 0, rev, glide, gain = 1 }) => (rev || semis || glide ? [] : loop.strokes
  .filter((e) => (e.hit === "kick" && e.vel >= 0.7) || (e.hit === "snare" && e.vel === 1))
  .map((e) => ({ at: at + mod(e.at - cell, 32), hit: e.hit, vel: e.vel * gain })).filter((e) => e.at < at + len - 0.01)));

/** A block again, with the last of it from another. */
const withEnd = (a, b, bar = 3) => [...a.slice(0, 4 * bar), ...b.slice(4 * bar)];

// ---- The track as an instrument ----

const RHYTHMS = ["x--x--x-x--x--x-", "x-xx-x--x-xx-x-x", "x--x-xx--x-xx-x-", "xxx-x-x-xxx-xx-x", "x-x--x-xx-x--xx-"];
/** A slice that has one note and holds it, and which of the twelve that is. */
function noteIn(heard, { hook, other, tour }, per) {
  const places = [hook, other, ...tour].flatMap((p) => Array.from({ length: 32 }, (_, i) => p.beat + (i / 2) * per));
  const worth = (place) => {
    const c = heard.cell(heard.within(place)), next = Math.min(c + 1, heard.loud.length - 1), chroma = heard.of("chroma", heard.within(place)), all = chroma.reduce((a, b) => a + b, 0);
    return (all ? Math.max(...chroma) / all : 0) + 0.8 * heard.of("pure", heard.within(place)) + 0.3 * Math.min(1, heard.loud[next] / (heard.loud[c] || 1)) + 0.3 * Math.min(1, heard.loud[c] / LEVEL) + 0.1 * Math.min(1, heard.struck[c]) + (heard.sung ? 0.8 * Math.min(1, heard.sung[c] / (0.6 * heard.loud[c] + 1e-3)) : 0);
  };
  // (Played high it takes up track fast: there has to be half a second of it.)
  const long = places.filter((p) => heard.frames - heard.at(heard.within(p)) > RATE / 2), place = (long.length ? long : places).reduce((a, b) => (worth(b) > worth(a) ? b : a)), chroma = [...heard.of("chroma", heard.within(place))];
  // (Where he who leads is most of what is heard it is he who is played, and not all that is behind him.)
  const c = heard.cell(heard.within(place)), voice = heard.sung?.[c] > 0.4 * heard.loud[c];
  return { place, note: chroma.indexOf(Math.max(...chroma)), loud: voice ? heard.sung[c] : heard.loud[c], ...(voice && { voice: "lead" }) };
}
/** Four bars of a tune in the track's key, played on one slice of it: a motif, said, said again, answered and ended. */
function riffed(rand, { heard, slice }) {
  const { tonic, mode } = heard.key, scale = Array.from({ length: 27 }, (_, i) => i - 12).filter((s) => SCALES[mode].includes(mod(slice.note + s - tonic, 12))), home = scale.reduce((a, s, i) => (Math.abs(s) < Math.abs(scale[a]) ? i : a), 0);
  const rhythm = rand.pick(RHYTHMS), steps = [...rhythm].flatMap((c, i) => (c === "x" ? [i] : []));
  const tune = (from) => { let k = from; return steps.map((_, i) => { if (i) k = clamp(k + rand.pick(-2, -1, -1, 1, 1, 2, 4, -4), 0, scale.length - 1); return k; }); };
  const motif = tune(home), answer = [...motif.slice(0, motif.length >> 1), ...tune(clamp(home + 4, 0, scale.length - 1)).slice(motif.length >> 1)];
  return [motif, answer, motif, tune(clamp(home + 2, 0, scale.length - 1))].flatMap((line, bar) => line.map((k, i) => ({ at: 16 * bar + steps[i], len: Math.min(2, (steps[i + 1] ?? 16) - steps[i]), kind: "chop", from: slice.place, ...(slice.voice && { voice: slice.voice }), semis: scale[k], gain: i % 4 ? 0.75 : 1, pan: i % 2 ? 0.25 : -0.25 })));
}

/** That tune over a phrase of the track: a note that is not in what sounds there goes to the nearest that is, if one is near. */
export function agreed({ heard, slice, twice }, riff, phrase) {
  const { tonic, mode } = heard.key;
  return riff.map((w) => {
    const chroma = heard.of("chroma", heard.within(phrase.beat + Math.floor(w.at / 4) / twice)), top = Math.max(...chroma) || 1;
    const worth = (d) => { const note = mod(slice.note + w.semis + d, 12); return chroma[note] / top - 0.14 * Math.abs(d) - (SCALES[mode].includes(mod(note - tonic, 12)) ? 0 : 0.5); };
    return { ...w, semis: w.semis + [0, -1, 1, -2, 2].reduce((a, b) => (worth(b) > worth(a) ? b : a)) };
  });
}

/** The note a bar of the track stands on, as its bass says it and its key allows. */
export function rootOf(heard, places) {
  const low = new Float32Array(12), all = new Float32Array(12), { tonic, mode } = heard.key;
  for (const p of places) { const b = heard.of("bass", heard.within(p)), c = heard.of("chroma", heard.within(p)); for (let i = 0; i < 12; i++) { low[i] += b[i]; all[i] += c[i]; } }
  const [a, b] = [Math.max(...low) || 1, Math.max(...all) || 1];
  const worth = Array.from(low, (x, i) => x / a + (0.5 * all[i] + 0.35 * all[(i + 7) % 12] + 0.25 * Math.max(all[(i + 3) % 12], all[(i + 4) % 12])) / b + (SCALES[mode].includes(mod(i - tonic, 12)) ? 0.25 : 0) + (i === tonic ? 0.15 : 0));
  return worth.indexOf(Math.max(...worth));
}

// ---- The form ----

const FORMS = {
  long: [
    "intro 8 | hook 16 | trap 8 | cut 4 | knife 8 | rise 4 | other 16 | witch 8 | still 4 | rise 4 | all 24 | end 8",
    "still 8 | hook 16 | knife 8 | cut 8 | other 16 | trap 8 | witch 8 | still 4 | rise 4 | all 24 | end 8",
    "cold 4 | hook 16 | trap 8 | cut 8 | witch 8 | still 4 | rise 4 | all 16 | knife 8 | all 16 | end 8",
  ],
  short: [
    "intro 4 | hook 16 | knife 8 | rise 4 | cut 8 | witch 8 | still 4 | all 16 | end 4",
    "cold 4 | hook 16 | trap 8 | cut 4 | knife 8 | still 4 | rise 4 | all 16 | end 4",
    "cold 4 | cut 8 | hook 16 | witch 8 | still 4 | knife 8 | rise 4 | all 16 | end 4",
  ],
};
/** What a scene of a form is made of, a phrase for every four bars. */
const TAKES = {
  intro: ({ hook, still }, many) => Array.from({ length: many }, (_, k) => (k === many - 1 ? hook : still)),
  hook: ({ hook, reply }) => [hook, hook, reply, hook], other: ({ hook, other }) => [other, other, hook, other], knife: ({ hook, reply }) => [hook, reply], trap: ({ other, reply }) => [other, reply], witch: ({ hook }) => [hook, hook], still: ({ still }) => [still, still],
  all: ({ hook, reply, other }, many) => [hook, ...[other, hook, reply, other, hook].slice(1 - many)],
};
/** The scenes of a form, for a track too short to have a way of its own. */
const formed = (form, casts) => form.split(" | ").map((x) => x.split(" ")).map(([name, bars]) => ({ name, phrases: (TAKES[name]?.(casts, bars / 4) ?? Array(6).fill(casts.hook)).slice(0, bars / 4) }));

/** How much the track has something low on each sixteenth of two bars of the remix, 0 to 1. */
function leaning(heard, phrases, twice) {
  const leans = Array(32).fill(0);
  for (const { beat } of phrases) for (let i = 0; i < 64; i++) {
    const place = heard.within(beat + i / 4 / twice), q = (place + heard.first) * 4;
    // (At half its pace a sixteenth of ours may lie between two of its own.)
    if (Math.abs(q - Math.round(q)) < 1e-6) leans[i % 32] += Math.min(3, heard.low[heard.cell(place)]);
  }
  const top = Math.max(...leans);
  return leans.map((x) => (top > 0.4 * phrases.length ? x / top : 0));
}

/** Bars after the last, for it to ring. */
const RINGS = 2;

/** Rhythms words are said in when they are an instrument. */
const CHANTS = [[0, 3, 6, 10, 12], [0, 3, 6, 8, 11, 14], [2, 4, 7, 10, 14], [0, 1.5, 3, 6, 8, 12], [0, 6, 8, 14]];
/** How long a note may be that begins at `at`: till the next beat that is told to be silent, and nothing if it is in one, or before `from`. */
const allowed = (beats, from = 0) => (at, len) => {
  const quiet = (b) => /out|roll/.test(beats[b]?.says ?? "");
  if (at < from || quiet(Math.floor(at / 4))) return 0;
  for (let b = Math.floor(at / 4) + 1; b < 16 && 4 * b < at + len; b++) if (quiet(b)) return 4 * b - at;
  return len;
};

/** Everything a scene is written with and written into. */
class Desk {
  constructor(all) { Object.assign(this, all, { words: [], cuts: [], strokes: [], notes: [], lows: [], sweeps: [], scenes: [], used: new Map(), bags: new Map() }); }
  /** Words of the track, `at` counted from a bar. */
  say(bar, words, more = {}) { for (const w of words) this.words.push({ gain: 1, ...w, at: 16 * bar + w.at, ...Object.fromEntries(Object.entries(more).map(([k, v]) => [k, k === "gain" ? v * (w.gain ?? 1) : w[k] ?? v])) }); }
  /**
   * A block in which whoever leads goes on over it: what the knife does, it does to what is under him. Where he
   * is cut too (`grabs` is how often, and always where a block ends) all of the track is. `alone`: only the band, for he is wanted elsewhere.
   */
  over(bar, beats, phrase, more, grabs = 0.25, alone = false) {
    const { rand, twice } = this;
    let whole = false, last = null;
    beats.forEach((x, b) => {
      // (An edit of two beats is one: it has its words in the first.)
      if (x.how === "plain") whole = false; else if (x.words.length || x.how !== last) whole = b >= 14 || (b === 13 && !beats[14].words.length && beats[14].how === x.how) || rand.chance(grabs);
      last = x.how;
      this.say(bar, x.words.map((w) => ({ ...w, at: 4 * b + w.at, ...(!whole && { voice: "bed", ...(w.kind === "flow" && { sinks: more.sinks }) }) })), { ...more, sinks: undefined });
      if (!whole && !alone) this.say(bar, [{ at: 4 * b, len: 4, kind: "flow", from: phrase.beat + b / twice, voice: "lead", gain: 1.45 }], { ...more, sinks: undefined, room: (more.room ?? 0) + 0.06 });
    });
  }
  block(bar, beats, more) { beats.forEach(({ words }, b) => this.say(bar, words.map((w) => ({ ...w, at: 4 * b + w.at })), more)); }
  /** Cuts of a tape, and the strokes that stand before them. */
  drum(bar, beats, { tape = 0, gain = 1, near = 1 } = {}) {
    beats.forEach(({ cuts }, b) => {
      for (const c of cuts) this.cuts.push({ ...c, tape, at: 16 * bar + 4 * b + c.at, gain: gain * (c.gain ?? 1) });
      if (near) this.strike(bar, struckIn(this.loops[tape], cuts).map((e) => ({ ...e, at: 4 * b + e.at, vel: e.vel * near })));
    });
  }
  strike(bar, strokes) { for (const e of strokes) this.strokes.push({ kit: "near", ...e, at: 16 * bar + e.at }); }
  /** One of `all`, none of them again before all have been, and none twice in a row. `fits` says which may be now. */
  deal(bag, all, fits = () => true) {
    const { rand, bags } = this, own = bags.get(bag) ?? { left: [], last: null };
    bags.set(bag, own);
    if (!own.left.some((x) => fits(x) && x !== own.last)) own.left.push(...rand.shuffle(all).filter((x) => !own.left.includes(x)));
    let i = own.left.findIndex((x) => fits(x) && x !== own.last);
    if (i < 0) i = own.left.findIndex(fits);
    return own.last = own.left.splice(i, 1)[0];
  }
  /** The places on a tape where a hand falls, and a foot. */
  partsOf(tape) { return { hands: at(this.loops[tape], "snare", 1), feet: at(this.loops[tape], "kick", 0.7) }; }
  /** Cuts of a tape as they are, `at` counted from a bar. */
  cutsOf(bar, cuts, { tape = 0, gain = 1, near = 0 } = {}) {
    for (const c of cuts) this.cuts.push({ ...c, tape, at: 16 * bar + c.at, gain: gain * (c.gain ?? 1) });
    if (near) this.strike(bar, struckIn(this.loops[tape], cuts).map((e) => ({ ...e, vel: e.vel * near })));
  }
  /** A roll over some beats, so many strokes in each: louder, and higher by `climb`. */
  roll(bar, times, { climb = 7, tape = 0 } = {}) {
    const cell = this.rand.pick(this.partsOf(tape).hands), end = 4 * times.length;
    times.forEach((n, b) => { for (const c of evenly(n, () => ({}))) { const x = (4 * b + c.at) / end; this.cutsOf(bar, [{ at: 4 * b + c.at, len: c.len, cell, semis: climb * x * x, gain: 0.35 + 0.6 * x }], { tape }); if (n < 5) this.strike(bar, [{ at: 4 * b + c.at, hit: "snare", vel: 0.35 + 0.5 * x }]); } });
  }
  /** A bass under four bars: it stands where the feet of the break do, on what the track stands on, and is silent where the drums are. */
  bass(bar, phrase, beats, { gain = 1, long = 6, tape = 0, from = 0 } = {}) {
    const { heard, twice, loops } = this, steps = at(loops[tape], "kick", 0.7);
    for (let b = 0; b < 4; b++) {
      const root = rootOf(heard, [0, 1, 2, 3].map((k) => phrase.beat + (4 * b + k) / twice)), here = steps.filter((s) => Math.floor(s / 16) === b % 2).map((s) => s % 16);
      here.forEach((s, i) => {
        const says = beats[4 * b + (s >> 2)].says;
        if (says === "out" || says === "roll" || 16 * b + s < from) return;
        const till = Math.min(here[i + 1] ?? 16, s + long), stops = Array.from({ length: 4 }, (_, k) => k).find((k) => 4 * k > s && ["out", "roll"].includes(beats[4 * b + k].says));
        this.notes.push({ at: 16 * (bar + b) + s, len: Math.max(0.5, Math.min(till, stops === undefined ? 16 : 4 * stops) - s - 0.25), note: root, up: i && i % 3 === 2 ? 12 : 0, gain });
      });
    }
  }
}

/** Desk again: what is borrowed. */
Object.assign(Desk.prototype, {
  /** Where words begin in a phrase, the plainest first: places, as far as somebody can be heard to sing there. */
  wordsOf(phrase) {
    const { heard, twice } = this, { sung } = heard;
    if (!sung) return [];
    const top = Math.max(...sung), all = Array.from({ length: 64 }, (_, i) => phrase.beat + i / 4 / twice).map((place) => { const c = heard.cell(heard.within(place)); return { place, much: sung[c] * Math.min(3, (sung[c] + 1e-3) / ((sung[c - 1] ?? 0) + 1e-3)), sung: sung[c] }; });
    return all.filter((x) => x.sung > 0.3 * top && x.sung > 0.1 * LEVEL).sort((a, b) => b.much - a.much).slice(0, 4);
  },
  /** Four bars in which a few words of whoever leads are an instrument: said in a rhythm of their own, one of them thrown up. False if he has none. */
  chant(bar, phrase, may = (at, len) => len) {
    const words = this.wordsOf(phrase), { rand } = this;
    if (words.length < 2) return false;
    const [a, b, c = a] = rand.shuffle(words), beat = this.deal("chants", CHANTS), said = [[a, a, b], [a, c, a], [a, a, b], [b, c, b]], { tonic, mode } = this.heard.key;
    // (It is a tune and not a bell: from bar to bar a word goes elsewhere, as far as the key has its note there.)
    const steps = (w) => { const chroma = this.heard.of("chroma", this.heard.within(w.place)), note = chroma.indexOf(Math.max(...chroma)); return [-5, -4, -3, -2, 2, 3, 4, 5, 7].filter((s) => SCALES[mode].includes(mod(note + s - tonic, 12))); };
    said.forEach((who, k) => {
      const goes = [0, 0, rand.pick([0, ...steps(a)])], last = rand.pick([0, ...steps(b)]);
      beat.forEach((at, i) => { const len = may(16 * k + at, Math.min(3.5, (beat[i + 1] ?? 16) - at)), w = who[i % 3], ends = i === beat.length - 1; if (len >= 0.5) this.say(bar + k, [{ at, len, kind: "chop", from: w.place, voice: "lead", semis: ends ? (k === 3 ? 12 : last) : k % 2 ? goes[i % 3] : 0, gain: i % 2 ? 0.8 : 1, pan: i % 2 ? 0.3 : -0.3 }], { gain: 0.9 * even({ loud: w.sung }), room: 0.1, echo: 0.18 }); });
    });
    return true;
  },
  /** How loud each beat of a bar of a phrase is against its loudest, 0 to 1. */
  loudIn(phrase, b) {
    const { heard, twice } = this, all = Array.from({ length: 16 }, (_, k) => heard.loud[heard.cell(heard.within(phrase.beat + k / twice))]), top = Math.max(...all) || 1;
    return all.slice(4 * b, 4 * b + 4).map((x) => x / top);
  },
  /** The note each bar of a phrase stands on. */
  roots(phrase, pace = 1) { return [0, 1, 2, 3].map((b) => rootOf(this.heard, [0, 1, 2, 3].map((k) => phrase.beat + ((4 * b + k) * pace) / this.twice))); },
  /** Leaps over a note that stay in the key. */
  leaps(root) { const { tonic, mode } = this.heard.key; return [12, 7, 3, 4, 5, 10, 2, -2, -5].filter((s) => SCALES[mode].includes(mod(root + s - tonic, 12))); },
  /** Four bars of an 808 under a phrase; its hard notes have a kick. `kit` is whose. */
  sub(bar, phrase, { kit = "trap", busy = 0.5, slide = 0.4, gain = 1, till = 64, kick = true, pace = 1, may = (at, len) => len } = {}) {
    const { rand } = this, roots = this.roots(phrase, pace), lines = [0, 1].map((k) => under808(rand, this.loudIn(phrase, k), { busy, slide, turns: k === 1 }));
    for (let b = 0; b < 4; b++) for (const { at, len, hard, ...e } of lines[b % 2]) {
      const now = 16 * b + at;
      const long = Math.min(may(now, len), till - now);
      if (long < 0.5) continue;
      this.lows.push({ ...e, ...(long < len && { slide: false }), at: 16 * bar + now, len: long, note: roots[b], vel: 0.92 * gain });
      if (kick && hard) this.strike(bar, [{ at: now, hit: "kick", vel: at ? 0.8 : 1, kit }]);
    }
  },
});

/** A phrase nearly as loud as any other. (A little of what the track itself makes louder or softer is left.) */
const even = (phrase) => clamp((LEVEL / (phrase.loud || LEVEL)) ** 0.8, 0.6, 3);
const plain = (phrase, twice, beats = 16) => Array.from({ length: beats }, (_, b) => ({ how: "plain", says: "free", words: [{ at: 0, len: 4, kind: "flow", from: phrase.beat + b / twice }] }));
const hushed = (from, how = "out") => (x, b) => (b >= from ? { how, words: [], says: how } : x);

/** Who writes four bars or more of it. `s` is the scene: its first `bar`, how many, and how often there was one of its name before. */
const SCENES = {
  // The track comes from behind a door, and the drums with it.
  intro(d, s) {
    const { twice, rand } = d, many = s.bars / 4;
    d.sweeps.push({ bus: "source", bar: s.bar, bars: s.bars, low: [420, 9000] }, { bus: "drums", bar: s.bar, bars: s.bars, low: [500, 12000], high: [260, 60] });
    for (let k = 0; k < many; k++) {
      const last = k === many - 1, phrase = s.phrases[k], beats = last ? spoken(rand, d, { phrase, wild: 0.35, heat: 0.4, end: true }) : plain(phrase, twice);
      d.block(s.bar + 4 * k, beats, { gain: 0.9 * even(phrase), room: 0.16, tone: 0 });
      if (last) d.drum(s.bar + 4 * k, drummed(rand, d.loops[0], { beats, wild: 0.2, heat: 0.4 }), { gain: 0.6, near: 0 });
    }
  },
  // The hook with nothing round it; then the floor goes.
  cold(d, s) {
    const [phrase] = s.phrases, beats = plain(phrase, d.twice).map(hushed(14)), { words } = spoken(d.rand, d, { phrase, wild: 0, end: true })[14];
    beats[14] = { how: "ends", words, says: "out" };
    d.block(s.bar, beats, { gain: 1.05 * even(phrase), room: 0.1, tone: 0 });
  },
  hook(d, s) { d.drop(s, s.phrases, { wild: 0.38, heat: 0.7 }); },
  // On the way from one to the other: the track is hardly touched, and the drums carry it.
  verse(d, s) { d.drop(s, s.phrases, { wild: 0.25, heat: 0.5 }); },
  other(d, s) { d.drop(s, s.phrases, { wild: 0.55, heat: 0.78 }); },
  // The drums lead. Whatever they strike, it is the track that is struck.
  cut(d, s) {
    const { rand, loops, twice, heard } = d, tour = s.phrases.length > 1 && s.follows ? s.phrases : d.casts.tour, tape = d.deal("tapes", d.tapes), riff = riffed(rand, d);
    for (let k = 0; k < s.bars / 4; k++) {
      const bar = s.bar + 4 * k, last = k === s.bars / 4 - 1, tags = Array.from({ length: 16 }, (_, b) => ({ says: last && b > 13 ? (b === 14 ? "roll" : "out") : "free" }));
      const drums = drummed(rand, loops[tape], { beats: tags, wild: 1, heat: 0.9 });
      d.drum(bar, drums, { tape, gain: 1.05 });
      if (k % 2 === (s.nth % 2)) {
        // Each hard stroke opens the track somewhere else on its way through it.
        const struck = drums.flatMap(({ cuts }, b) => struckIn(loops[tape], cuts).map((e) => ({ ...e, at: 4 * b + e.at }))).sort((a, b) => a.at - b.at).filter((e, i, all) => !i || e.at - all[i - 1].at > 0.4);
        struck.forEach((e, i) => {
          const phrase = tour[Math.floor((i * tour.length) / struck.length)], b = Math.floor(e.at / 4);
          d.say(bar, [{ at: e.at, len: Math.min(e.hit === "snare" ? 3 : 4, (struck[i + 1]?.at ?? (last ? 60 : 64)) - e.at), kind: "chop", from: phrase.beat + b / twice, rev: rand.chance(0.12), pan: rand.between(-0.3, 0.3) }], { gain: 1.05 * even(phrase), room: 0.08, tone: 0.5 });
        });
      } else d.say(bar, agreed(d, riff, s.phrases[k]).filter((w) => tags[Math.floor(w.at / 4)].says === "free"), { gain: 0.95 * even(d.slice), room: 0.14, echo: 0.12, tone: 0.3 });
      // Every other bar whoever leads is heard through a fence: his own words in their own time, three, three and two.
      for (const b of [1, 3]) [[0, 2.5], [3, 2.5], [6, 1.5], [8, 2.5], [11, 2.5], [14, 1.5]].forEach(([t, len], i) => {
        if (tags[4 * b + (t >> 2)].says === "free") d.say(bar, [{ at: 16 * b + t, len, kind: "flow", from: s.phrases[k].beat + (4 * b + t / 4) / twice, voice: "lead", pan: i % 2 ? 0.3 : -0.3 }], { gain: 1.2 * even(s.phrases[k]), room: 0.12, echo: 0.22 });
      });
      d.bass(bar, s.phrases[k], tags, { gain: 0.8, long: 3, tape });
    }
  },
  // Breakcore's own: every four bars another trick (tricks.js), done to the track and to a break by the same hand.
  knife(d, s) {
    const { twice, rand, heard } = d, { tonic, mode } = heard.key;
    s.phrases.forEach((phrase, k, { length }) => {
      const bar = s.bar + 4 * k, last = k === length - 1, tape = d.deal("tapes", d.tapes), root = d.roots(phrase)[0], scale = Array.from({ length: 25 }, (_, i) => i).filter((i) => !i || SCALES[mode].includes(mod(root + i - tonic, 12)));
      const how = { rand, scale, place: (step) => phrase.beat + step / 4 / twice }, name = d.deal("tricks", Object.keys(TRICKS)), first = asItWas(how), trick = TRICKS[name](how);
      (s.tricks ??= []).push(name);
      // (A scene ends with its last half bar torn off the reel.)
      const stays = (e) => !last || e.at < 56, short = (e) => (last ? { ...e, len: Math.min(e.len, 56 - e.at) } : e);
      d.say(bar, [...first.words, ...trick.words].filter(stays).map(short), { gain: 1.05 * even(phrase), room: 0.06, tone: 0.6 });
      d.cutsOf(bar, [...first.cuts, ...trick.cuts].filter(stays).map(short), { tape, near: 1 });
      if (last) { d.say(bar, [{ at: 56, len: 7, kind: "chop", from: how.place(56), glide: 0.1 }], { gain: 1.1 * even(phrase), room: 0.15, tone: 0 }); d.cutsOf(bar, [{ at: 56, len: 7, cell: 24, glide: 0.1 }], { tape }); }
      // Whatever becomes of the tape, a foot and a hand say where the bar is.
      for (let b = 0; b < 4; b++) d.strike(bar + b, [{ at: 0, hit: "kick", vel: 1 }, { at: 4, hit: "snare", vel: 0.9 }, { at: 12, hit: "snare", vel: 0.9 }].filter((e) => !last || 16 * b + e.at < 56));
      if (!k) d.strike(bar, [{ at: 0, hit: d.deal("plates", ["crash", "china"]), vel: 0.9 }]);
      d.bass(bar, phrase, Array.from({ length: 16 }, (_, b) => ({ says: last && b > 13 ? "out" : "free" })), { tape, long: 4 });
    });
  },
  // Trap's: an 808 that slides about under the track, hats that roll, a clap on three. The track goes by as it is.
  trap(d, s) {
    const { rand, twice, loops } = d, ticks = hats(rand);
    s.phrases.forEach((phrase, k, { length }) => {
      const bar = s.bar + 4 * k, last = k === length - 1, till = last ? 56 : 64, beats = spoken(rand, d, { phrase, wild: 0.12, heat: 0.4, end: last });
      d.over(bar, beats, phrase, { gain: 0.95 * even(phrase), room: 0.12, tone: 0.8 }, 0.1);
      d.sub(bar, phrase, { till, busy: 0.45 + 0.1 * k });
      d.strike(bar, ticks.filter((e) => e.at < till).map((e) => ({ ...e, kit: "trap" })));
      for (let b = 0; b < 4; b++) if (16 * b + 8 < till) d.strike(bar + b, [{ at: 8, hit: "clap", vel: 0.95, kit: "trap" }, { at: 8, hit: "snare", vel: 0.55, kit: "trap" }, ...(b % 2 ? [{ at: 14.5, hit: "snap", vel: 0.5, kit: "trap" }] : [])].filter((e) => 16 * b + e.at < till));
      if (last) d.drum(bar, drummed(rand, loops[0], { beats: beats.map((x, b) => ({ says: b < 14 ? "out" : "roll" })), wild: 0, heat: 0.6 }), { near: 0.6 });
    });
  },
  // Witch house's: the track an octave down at half its pace in a cold hall, and each four bars are a copy of the four before,
  // with holes in it. Whoever leads is his own ghost: low, and somebody whispering it as high as it was.
  witch(d, s) {
    const { rand, twice, loops } = d, copies = copied(rand, s.phrases.length + 1), feet = rand.pick([0, 14], [0, 6, 12], [0, 10], [0, 6, 10]), crawl = rand.pick([0, 8, 16, 24], [0, 8, 4, 24], [16, 8, 0, 24]);
    s.phrases.forEach((phrase, k, { length }) => {
      const bar = s.bar + 4 * k, last = k === length - 1, till = last ? 14 : 16, gain = even(phrase), half = (place) => phrase.beat + place / 2 / twice;
      copies[k + 1].slice(0, till).forEach((e, b) => {
        if (!e) return;
        const w = { at: 4 * b, len: 4, from: half(e.place), ...(e.rev ? { kind: "chop", rev: true } : { kind: "flow", pace: 0.5 }) }, down = e.sinks ?? 0;
        d.say(bar, [{ ...w, voice: "bed", semis: -12, ...(down && { kind: "chop", glide: 2 ** (-down / 12) }) }], { gain: 1.05 * gain, room: 0.34, tone: 0.7 });
        d.say(bar, [{ ...w, voice: "lead", semis: -12 }], { gain: 0.95 * gain, room: 0.4, echo: 0.2 });
        if (!e.rev) d.say(bar, [{ ...w, voice: "lead", pan: 0.35 }], { gain: 0.4 * gain, room: 0.6, echo: 0.3 });
      });
      // An old break crawls at half its speed, and with it the drums of a hall.
      for (let b = 0; b < (last ? 3 : 4); b++) {
        d.cuts.push(...[0, 1].map((i) => ({ at: 16 * (bar + b) + 8 * i, len: 8, cell: crawl[(2 * b + i) % 4], tape: 0, semis: -12, gain: 0.42 })));
        d.strike(bar + b, [...feet.map((t) => ({ at: t, hit: "kick", vel: t ? 0.75 : 1 })), { at: 8, hit: "snare", vel: 0.95 }].map((e) => ({ ...e, kit: "witch" })));
      }
      // (The floor is that of the copy, and not of what it was. Every other note is struck: one that only slides dies away.)
      const roots = [0, 1, 2, 3].map((b) => { const e = copies[k + 1].slice(4 * b, 4 * b + 4).find(Boolean) ?? { place: 4 * b }; return rootOf(d.heard, [half(e.place), half(e.place + 1)]); });
      for (let b = 0; b < 4; b++) if (4 * b < till) d.lows.push({ at: 16 * (bar + b), len: last && b === 3 ? 8 : 16, note: roots[b], up: 0, vel: 0.85, slide: b % 2 === 0 && roots[b + 1] !== roots[b] });
      // It is told beforehand: what comes is heard backwards.
      if (last) d.say(bar, [{ at: 56, len: 7.5, kind: "chop", from: s.next.beat, rev: true, room: 0.5 }], { gain: 0.7 * even(s.next), tone: 0 });
    });
  },
  // Up to a drop, each time in another way (turns.js).
  rise(d, s) { const [phrase] = s.phrases; s.way = d.deal("rises", Object.keys(RISES)); RISES[s.way](d, { bar: s.bar, phrase, gain: even(phrase), per: 1 / d.twice }); },
  // Nobody touches it.
  still(d, s) {
    const { rand, twice } = d;
    for (let k = 0; k < s.bars / 4; k++) {
      const still = s.phrases[k], last = k === s.bars / 4 - 1, beats = plain(still, twice).map((x, b) => (last ? hushed(14)(x, b) : x));
      d.block(s.bar + 4 * k, beats, { gain: 0.8 * even(still), room: 0.34, tone: 0 });
      if (k) d.block(s.bar + 4 * k, plain(still, twice, 12).map((x, b) => ({ ...x, words: b % 4 === 3 ? [{ at: 0, len: 4, kind: "chop", from: still.beat + (b - 1) / twice, rev: true, semis: 12 }] : [] })), { gain: 0.22 * even(still), room: 0.6, tone: 0.8 });
      // Under it goes his ghost, an octave down.
      d.block(s.bar + 4 * k, beats.map((x) => ({ words: x.words.map((w) => ({ ...w, voice: "lead", semis: -12 })) })), { gain: 0.4 * even(still), room: 0.6, echo: 0.2 });
      if (last) {
        d.say(s.bar + 4 * k, [{ at: 56, len: 7.5, kind: "chop", from: s.next.beat, rev: true, room: 0.5 }], { gain: 0.8 * even(s.next), tone: 0 });
        d.drum(s.bar + 4 * k, drummed(rand, d.loops[1], { beats: beats.map((x, b) => ({ says: b < 8 ? "out" : b < 14 ? "free" : "out" })), wild: 0.3 }), { tape: 1, gain: 0.3, near: 0 });
        d.sweeps.push({ bus: "drums", bar: s.bar + 4 * k, bars: 4, high: [700, 200], low: [2500, 9000] });
      }
    }
  },
  // Everything there is, and a little more every four bars.
  all(d, s) {
    const order = s.phrases, riff = riffed(d.rand, d);
    d.drop(s, order, { wild: 0.72, heat: 1 });
    order.forEach((phrase, k) => {
      const bar = s.bar + 4 * k;
      if (k % 2) d.say(bar, agreed(d, riff, phrase).filter((w) => w.at < 56), { gain: 0.42 * even(d.slice), room: 0.2, echo: 0.2, tone: 0.6 });
      if (k % 2 === 0) for (let b = 0; b < 4; b++) d.strike(bar + b, [2, 6, 10, 14].filter((t) => (b < 3 || t < 8) && (k || 16 * b + t >= s.from)).map((t) => ({ at: t, hit: "open", vel: 0.55 })));
      // The last eight bars have a foot on every beat.
      if (k >= order.length - 2) for (let b = 0; b < 4; b++) d.strike(bar + b, [0, 4, 8, 12].filter((t) => b < 3 || t < 8).map((t) => ({ at: t, hit: "kick", vel: 0.92 })));
    });
  },
  // The hook once more, as at first; then the plug.
  end(d, s) {
    const { rand, twice } = d, many = s.bars / 4, hook = s.phrases.at(-1);
    for (let k = 0; k < many; k++) {
      const phrase = s.phrases[k], bar = s.bar + 4 * k, last = k === many - 1, beats = last ? [...plain(hook, twice, 12), { how: "dive", says: "out", words: [{ at: 0, len: 15, kind: "chop", from: hook.beat + 12 / twice, glide: 0.08 }] }, ...Array.from({ length: 3 }, () => ({ how: "dive", says: "out", words: [] }))] : spoken(rand, d, { phrase, wild: 0.25, heat: 0.5 }), how = { gain: even(phrase), room: last ? 0.22 : 0.12, tone: last ? 0.2 : 0.6 };
      if (last) d.block(bar, beats, how); else d.over(bar, beats, phrase, how);
      d.drum(bar, drummed(rand, d.loops[0], { beats: last ? beats.map((x, b) => ({ says: b < 8 ? "free" : b < 12 ? "feet" : "out" })) : beats, wild: 0.25, heat: 0.5 }), { gain: last ? 0.8 : 1 });
      if (!last) d.bass(bar, phrase, beats);
    }
    const bar = s.bar + s.bars;
    d.strike(bar, [{ at: 0, hit: "kick", vel: 1 }, { at: 0, hit: "crash", vel: 1 }]);
    d.say(bar, [{ at: 0, len: 6, kind: "chop", from: hook.beat, room: 0.7, echo: 0.6 }], { gain: even(hook), tone: 0 });
  },
};

/** Blocks of a drop, each in a mood of its own (turns.js), and come into in another way than the last drop was. What is said again is known by its first bar, and goes on otherwise. */
Desk.prototype.drop = function drop(s, phrases, { wild, heat }) {
  const { rand } = this, seen = new Map(), names = this.maker.moods;
  const fits = (name) => (s.name === "verse" ? /rolling|machine|full/.test(name) : (s.name !== "hook" || MOODS[name].hands) && (s.name !== "all" || !/rolling|machine/.test(name)));
  // (Who has nothing that fits, or one thing only, does what he can.)
  const fitting = names.filter(fits), can = fitting.length > 1 || (s.name === "hook" && fitting.length) ? fitting : names, square = this.loops.some((l) => l.square);
  phrases.slice(0, s.bars / 4).forEach((phrase, k, { length }) => {
    const bar = s.bar + 4 * k, last = k === length - 1, mood = MOODS[this.deal("moods", names, (name) => can.includes(name))], tape = this.deal("tapes", this.tapes, (i) => s.name !== "hook" || !square || this.loops[i].square), more = clamp(wild + this.maker.wild + 0.15 + 0.08 * k - (mood.eases ?? 0), 0.1, 1), old = seen.get(phrase);
    const next = spoken(rand, this, { phrase, wild: more, heat, end: last || k % 2 === 1 }), beats = old ? withEnd(old, next, 1) : next;
    seen.set(phrase, beats);
    let drums = drummed(rand, this.loops[tape], { beats, wild: more, heat }), till = 64, from = 0;
    if (!k && heat > 0.6) { s.way = this.deal("entries", Object.keys(ENTRIES)); ({ from, drums } = ENTRIES[s.way](this, bar, drums)); s.from = from; }
    else if (k % 2 === 0) { const plate = this.deal("plates", ["crash", "china"]); this.strike(bar, [{ at: 0, hit: plate, vel: 0.7 + 0.2 * heat }]); }
    const may = allowed(beats, from), chants = !!mood.chants && k > 0 && this.chant(bar, phrase, may);
    this.over(bar, beats, phrase, { gain: even(phrase), room: 0.07, tone: 0.72, sinks: heat }, heat > 0.9 ? 0.4 : 0.25, chants);
    this.drum(bar, drums, { tape, near: mood.near });
    while (till && /out|roll/.test(beats[till / 4 - 1].says)) till -= 4;
    // (Nobody else strikes where the drums were told to be silent.)
    const open = (e) => e.at < till && e.at >= from && beats[Math.floor(e.at / 4)].says !== "out", bars = (all) => [0, 1, 2, 3].flatMap((b) => all.map((e) => ({ ...e, at: 16 * b + e.at }))).filter(open);
    if (mood.feet) this.strike(bar, bars(mood.feet.map((at) => ({ at, hit: "kick", vel: at ? 0.85 : 0.95 }))));
    if (mood.plate) this.strike(bar, bars([0, 6, 12].map((at) => ({ at, hit: "china", vel: 0.42 }))));
    if (mood.hats) this.strike(bar, hats(rand, { busy: 0.4 }).filter(open).map((e) => ({ ...e, vel: 0.75 * e.vel, kit: "trap" })));
    if (mood.low === "808") this.sub(bar, phrase, { till, kick: false, busy: 0.45, may });
    if (mood.low === "reese") this.bass(bar, phrase, beats, { tape, from });
  });
};

/** How each scene stands: its heat, Hz under which the track makes room, and how far it gives way to a stroke. */
const STANDS = { intro: [0.25, 40, 0.15], cold: [0.3, 30, 0], still: [0.12, 30, 0], hook: [0.7, 125, 0.5], verse: [0.5, 115, 0.45], other: [0.78, 125, 0.5], cut: [0.85, 125, 0.35], knife: [0.8, 125, 0.4], trap: [0.55, 120, 0.35], witch: [0.35, 75, 0.3], rise: [0.6, 60, 0.25], all: [1, 135, 0.55], end: [0.45, 100, 0.4] };
export const NAMES = { intro: "Out of the dark", cold: "On its own", hook: "The hook", verse: "On its way", other: "Another side", cut: "Struck by the drums", knife: "Taken apart", trap: "Low and ticking", witch: "A copy of a copy", rise: "Winding up", still: "Breath", all: "Everything", end: "Home" };

/**
 * The score of one take of a track: `words` cut from it, `cuts` of the two breaks (`loops`), `strokes` on a kit
 * that stands before them, `notes` of the bass, `sweeps` and `scenes`; all in frames (`f`, `n`) at 48 kHz.
 * @param {import("./listen.js").Heard} heard
 */
export function write(heard, take = 1) {
  const track = random(`${heard.frames}/${heard.bpm.toFixed(3)}/${heard.key.tonic}${heard.key.mode}`), rand = track.fork(`take ${take}`), first = take === 1;
  const name = makerOf(track, take), maker = MAKERS[name], { tempo, twice, speed, semis: turned } = fit(heard.bpm, rand.fork("pace"), first, maker.pace, maker.firm), semis = clamp(turned + maker.pitch, -4, 4), long = 4 / twice, found = phrasesOf(heard, long);
  const own = cast(rand.fork("cast"), found, long, heard.bars, first), way = journey(rand.fork("way"), found, long, heard.bars, maker), casts = way ? { ...own, hook: way.find((s) => s.name === "hook").phrases[0] } : own;
  // (Six breaks, each another way of playing, on as many kits as there are: two would be known by heart before it is over.)
  const chance = rand.fork("breaks"), kits = chance.shuffle(maker.kits), beats = chance.shuffle(maker.beats), leans = leaning(heard, way ? way.filter((s) => /hook|all/.test(s.name)).flatMap((s) => s.phrases) : [casts.hook, casts.reply], twice);
  const loops = Array.from({ length: 6 }, (_, i) => breakbeat(rand.fork(`break ${i}`), kits[i % kits.length], leans, beats[i % beats.length], chance.pick(maker.treats)));
  const d = new Desk({ rand: rand.fork("scenes"), maker, tapes: loops.map((_, i) => i), heard, twice, casts, loops, slice: noteIn(heard, casts, 1 / twice) });
  const forms = FORMS[heard.frames < 14 * RATE ? "short" : "long"], shape = rand.fork("shape").pick(maker.shapes), scenes = SHAPES[shape](way ?? formed(forms[(track.fork("form").int(0, 2) + take) % forms.length], casts)), step = ((60 / tempo) * RATE) / 4;
  let bar = 0;
  const met = {};
  for (const [i, { name, phrases }] of scenes.entries()) {
    const bars = 4 * phrases.length, [heat, floor, duck] = STANDS[name], s = { name, bar, bars, phrases, follows: !!way, next: scenes[i + 1]?.phrases[0] ?? casts.hook, heat, floor, duck, nth: met[name] ??= 0 };
    d.scenes.push(s);
    SCENES[name](d, s);
    met[name]++;
    bar += bars;
  }
  const frame = (x) => Math.round(x * step), timed = ({ at, len, ...e }) => ({ ...e, f: frame(at), n: frame(at + len) - frame(at) });
  const words = merged(d.words, twice, heard).map(({ semis: own = 0, pace = 1, from, ...w }) => {
    const e = timed(w), rate = up(semis + own);
    if (w.kind === "flow") return { ...e, ...(w.sinks && { pulse: 2 * step }), from, pace: pace / (4 * step * twice), rate };
    // (A piece turned round is the same piece: it ends where it would have begun.)
    const src = heard.attack(heard.within(from));
    return { ...e, src: w.rev ? src + e.n * rate : src, rate, from };
  });
  const sorted = (all) => all.sort((a, b) => a.f - b.f);
  // The lowest note of the bass: an E a small loudspeaker can still say; or, of a song that lives under that, the B flat below it.
  const floor = heard.deep > -4.5 ? 22 : 28;
  return {
    take, tempo, twice, speed, semis, bars: bar, step, frames: frame(16 * (bar + RINGS)), casts, loops, maker: name, called: maker.called, shape, near: rand.fork("near").pick(maker.near), far: "heavy", trap: rand.fork("machine").pick("machine", "wide", "tight", "dusty"), witch: rand.fork("hall").pick("hall", "wide", "cellar"),
    words: sorted(words), cuts: sorted(d.cuts.map((c) => { const e = timed(c); return { ...e, cell: mod(c.cell, 32), rate: up(c.semis ?? 0) }; })),
    strokes: once(sorted(d.strokes.map((e) => timed({ len: 1, ...e })))),
    notes: sorted(d.notes.map(({ note, up: more, ...e }) => { const midi = note + heard.tuning + semis; const { heat } = d.scenes.findLast((s) => 16 * s.bar <= e.at); return { bite: clamp((heat - 0.55) / 0.45, 0, 1), ...timed(e), hz: 440 * up(floor + mod(midi - floor, 12) + more - 69) }; })),
    ...Object.fromEntries(["lows"].map((who) => [who, sorted(d[who].map(({ note, up: more, ...e }) => ({ ...timed(e), midi: floor + mod(note + heard.tuning + semis - floor, 12) + more })))])),
    sweeps: d.sweeps.map(({ bar, bars, ...w }) => ({ ...w, f: frame(16 * bar), n: frame(16 * (bar + bars)) - frame(16 * bar) })),
    scenes: d.scenes.map(({ bar, bars, name, heat, floor, duck, phrases, way, tricks }) => ({ name, way, tricks, from: phrases[0].bar, title: NAMES[name], heat, floor, duck, bar, bars, f: frame(16 * bar), n: frame(16 * (bar + bars)) - frame(16 * bar) })),
  };
}

/** Words that go on where the last one stopped are one word: nothing is cut there. But where the track begins again it is cut, on the beat. */
export function merged(words, twice, heard) {
  const out = [], same = (a, b) => ["gain", "tone", "room", "echo", "semis", "pace", "pan", "crush", "voice", "sinks"].every((k) => a[k] === b[k]);
  for (const w of [...words].sort((a, b) => a.at - b.at)) {
    const goes = (o) => o.kind === "flow" && Math.abs(o.at + o.len - w.at) < 1e-6 && same(o, w) && Math.abs(o.from + (o.len * (o.pace ?? 1)) / (4 * twice) - w.from) < 1e-6;
    const o = w.kind === "flow" && heard.within(w.from + 1e-7) > 1e-6 ? out.findLast(goes) : null;
    if (o) o.len += w.len; else out.push({ ...w });
  }
  return out;
}
/** Of one drum struck twice at once, the harder stroke. */
function once(strokes) {
  const top = new Map();
  for (const e of strokes) { const key = `${e.f}/${e.kit}/${e.hit}`, o = top.get(key); if (!o || e.vel > o.vel) top.set(key, e); }
  return [...top.values()];
}
