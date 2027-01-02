// Songs differ, and so do those who play under them: a few bars of where a remix is loudest are played unheard, her alone and the others alone, and she is made as loud against them as she should be; and all of it as bright as she was. And what leads to a blow, or comes after it, is softer than the blow.

import { Biquad, clamp, db } from "../players/dsp.js";
import { staged } from "../ghost/song.js";
import { Renderer } from "./render.js";
import { beside, blows, called, greatest } from "./under.js";

/** Bars of the last blow, in which all are together, out of the middle of which `PLAYED` are played for it (whoever has pressed "next" waits for that), how many dB she may be moved against the others, and how loud (RMS, in dB) all of it is to be there. */
const BARS = 8, PLAYED = 4, FURTHEST = 12, LOUD = -10;
/** A section is played from its beginning for so many bars, to know how loud it is (a blow for `PLAYED`). */
const LONG = 8;
/** Frames that are played at one go. */
const SLICE = 4800;
const inDb = (x) => 10 * Math.log10(x + 1e-12);
/** How much there is over 200 Hz, and over 5 kHz against what lies between. */
function measured(l, r, rate) {
  const low = new Biquad(rate, "high", 200), top = new Biquad(rate, "high", 5000), mid = new Biquad(rate, "low", 5000);
  let [all, over, under, whole] = [0, 0, 0, 0];
  for (let i = 0; i < l.length; i++) { const x = low.run(l[i] + r[i]), a = top.run(x), b = mid.run(x); all += x * x; over += a * a; under += b * b; whole += l[i] * l[i] + r[i] * r[i]; }
  return { full: inDb(whole / (2 * Math.max(1, l.length))), clear: inDb(all / Math.max(1, l.length)), bright: inDb(over) - inDb(under) };
}
/** What of a remix would be heard for `n` frames, by those of its players who are asked for; without a master if nobody has said `how` it stands. */
function* heard(score, tape, of, how, from, n) {
  const { rate } = score, own = score.events.filter((e) => of(e.p) && e.f < from + n && e.f + e.n > from), [s, song] = staged({ ...score, events: own }, tape, how ?? {}), it = new Renderer(s, how ? song : { ...song, master: { loud: -20, top: 0 } }, from, null, 0.5), l = new Float32Array(n), r = new Float32Array(n);
  yield;
  for (let at = 0; at < n; at += SLICE) { const some = Math.min(SLICE, n - at); while (it.due(some) ? it.prepare(true) : it.warm()) yield; it.fill(l.subarray(at, at + some), r.subarray(at, at + some)); yield; }
  return measured(l, r, rate);
}
/** Who of a song leads in a remix, and is not its band. */
const LEADS = new Set(["voice", "groove"]);
/** `{ trims, top, loud, under, full }` for `staged`; `full` is how loud the last blow comes out; `under` is how many dB softer a section has to come out, by `called`. (`want` may be `{ lead }` as well: then only who leads is set against all who are no guests, they stay where they are, and how far under him his own band lies is for the text to say.) `want` is how many dB she is to have over the others. */
export function balanced(score, tape, want) {
  const whole = (work) => { for (;;) { const { done, value } = work.next(); if (done) return value; } }, balance = whole(weighing(score, tape, want));
  whole(lowering(score, balance.under, loudness(score, tape, balance))); return balance;
}
/** The same a little at a time: nothing between two `yield`s takes long, for who weighs may have to play another song meanwhile. Of `under` it knows only the last blow: the rest is for `lowering`. */
export function* weighing(score, tape, want = 0) {
  const { rate } = score, most = Math.max(...score.sections.map((s) => s.heat)), hot = score.sections.findLastIndex((s) => s.heat >= most - 0.04), cold = score.sections.findLastIndex((s, i) => i < hot && s.heat < 0.7), loud = score.sections[cold + 1], bar = loud.n / loud.bars, most_ = Math.round(Math.min(BARS * bar, score.sections.filter((s) => s.f >= loud.f && s.heat > 0.7).reduce((a, s) => (s.f <= loud.f + a + 2 ? a + s.n : a), 0) || loud.n)), few = Math.min(most_, Math.round(PLAYED * bar)), from = loud.f + ((most_ - few) >> 1);
  // (Her syllables lead as her voice does. Where nobody leads in those bars, all that is hers is set against the others.)
  const brought = score.players.flatMap((name, p) => (["guest", "words"].includes(score.who[name][0]) ? [p] : [])), there = new Set(score.events.filter((e) => e.f < from + few && e.f + e.n > from).map((e) => e.p)), guests = new Set(brought);
  const leads = brought.filter((p) => { const [maker, [part]] = score.who[score.players[p]]; return maker === "words" || LEADS.has(part); }), lead = typeof want === "object" && leads.some((p) => there.has(p)), hers = lead ? new Set(leads) : guests;
  const played = (of, how = null) => heard(score, tape, of, how, from, few);
  const her = yield* played((p) => hers.has(p)), others = yield* played((p) => !guests.has(p)), off = clamp((typeof want === "object" ? want.lead : want) - (her.clear - others.clear), -FURTHEST, FURTHEST), trim = Math.round(10 * off) / 10;
  // (How bright she is herself, from the tape: a little of every second.)
  const many = Math.floor(tape.a[0].length / rate), some = [0, 1].map((side) => { const out = new Float32Array(many * 2400); for (let k = 0; k < many; k++) for (let i = 0; i < 2400; i++) out[k * 2400 + i] = tape.a[side][k * rate + i] * tape.grain; return out; }), own = measured(...some, rate).bright;
  const mix = inDb((db(her.clear + off) ** 2 * db(her.bright) ** 2 + db(others.clear) ** 2 * db(others.bright) ** 2) / (db(her.clear + off) ** 2 + db(others.clear) ** 2));
  // (Each goes half of the way to the other, or whoever is soft would be driven into the wall.)
  const half = lead ? trim : trim / 2, trims = Object.fromEntries(score.players.map((name, p) => [name, hers.has(p) ? half : lead ? 0 : -half])), bright = Math.round(10 * clamp(0.6 * (own - mix), 0, 3)) / 10, first = { trims, top: bright, loud: 0 }, all = yield* played(() => true, first);
  // (What is loud already gives back less than it is given.)
  const how = { ...first, loud: Math.round(10 * clamp(1.3 * (LOUD - all.full), -5, 5)) / 10 };
  // (The last blow stays as it is: all others are held against it.)
  const { sections } = score, top = sections.indexOf(greatest(sections));
  // (How loud that comes out has just been heard; of what it is made louder after that no more than a third gets past the limiter.)
  return { ...how, full: Math.round(10 * (all.full + how.loud * (how.loud > 0 ? 0.3 : 1))) / 10, under: Object.fromEntries(sections.map((s, i) => [called(s), top < 0 || (i >= top && blows(s)) ? 0 : null])) };
}
/** How loud a section comes out as all of it stands, each measured once. */
export function loudness(score, tape, { under: _, full, ...how }) {
  const known = new Map([[greatest(score.sections), full]]);
  return function* (s) { if (!known.has(s)) known.set(s, (yield* heard(score, tape, () => true, how, s.f, Math.round(Math.min(s.n, ((blows(s) ? PLAYED : LONG) * s.n) / s.bars)))).full); return known.get(s); };
}
/** Says of each section in `under` how far it has to come down, so that it lies under the blows next to it, and a blow under the last, `level` being how loud one is: first of those from the frame on that `where` gives, and with a `yield true` after each. */
export function* lowering({ sections }, under, level, where = () => 0) {
  const last = greatest(sections), held = function* (s) { return s === last ? 0 : Math.min(0, (yield* level(last)) + (s.gain ?? 0) - (last.gain ?? 0) - (yield* level(s))); };
  for (;;) {
    const from = where(), open = sections.filter((s) => under[called(s)] === null), next = open.find((s) => s.f + s.n > from) ?? open[0]; if (!next) return;
    let by = 0;
    for (const s of open) if (called(s) === called(next)) {
      if (blows(s)) { by = Math.min(by, Math.round(10 * (yield* held(s))) / 10); continue; }
      let most = Infinity; for (const [blow, far] of beside(sections, sections.indexOf(s))) most = Math.min(most, (yield* level(blow)) + (yield* held(blow)) - far);
      by = Math.min(by, Math.round(10 * (most - (yield* level(s)))) / 10);
    }
    // (Whoever could not wait has said it himself.)
    under[called(next)] ??= by; yield true;
  }
}
