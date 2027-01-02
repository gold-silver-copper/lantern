// Songs differ, and so do those who play under them: a few bars of where a remix is loudest are played unheard, her alone and the others alone, and she is made as loud against them as she should be; and all of it as bright as she was. And what leads to a blow, or comes after it, is softer than the blow.

import { PARTS } from "../ear/tape.js";
import { Biquad, clamp, db } from "../players/dsp.js";
import { called, staged } from "../ghost/song.js";
import { Renderer } from "./render.js";

/** Bars of the last blow, in which all are together, that are played for it, how many dB she may be moved against the others, and how loud (RMS, in dB) all of it is to be there. */
const BARS = 8, FURTHEST = 12, LOUD = -10;
/** A section as hot as this belongs to a blow. So many dB under the blows next to it any other lies at least, and so many bars of each are played for that, where the song itself is loudest; of a blow all with which it begins, up to `BARS`. */
const BLOW = 0.78, UNDER = 3.5, SHORT = 2;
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
/** Who of a song leads in a remix, and is not its band. */
const LEADS = new Set(["voice", "groove"]);
/** `{ trims, top, loud, under }` for `staged`; `under` is how many dB softer a section has to come out, by `called`. (`want` may be `{ lead }` as well: then only who leads is set against all who are no guests, they stay where they are, and how far under him his own band lies is for the text to say.) `want` is how many dB she is to have over the others. */
export function balanced(...of) { const work = weighing(...of); for (;;) { const { done, value } = work.next(); if (done) return value; } }
/** The same a little at a time: nothing between two `yield`s takes long, for who weighs may have to play another song meanwhile. */
export function* weighing(score, tape, want = 0) {
  const { rate } = score, most = Math.max(...score.sections.map((s) => s.heat)), hot = score.sections.findLastIndex((s) => s.heat >= most - 0.04), cold = score.sections.findLastIndex((s, i) => i < hot && s.heat < 0.7), loud = score.sections[cold + 1], bar = loud.n / loud.bars, many_ = Math.round(Math.min(BARS * bar, score.sections.filter((s) => s.f >= loud.f && s.heat > 0.7).reduce((a, s) => (s.f <= loud.f + a + 2 ? a + s.n : a), 0) || loud.n));
  // (Her syllables lead as her voice does. Where nobody leads in those bars, all that is hers is set against the others.)
  const brought = score.players.flatMap((name, p) => (["guest", "words"].includes(score.who[name][0]) ? [p] : [])), there = new Set(score.events.filter((e) => e.f < loud.f + many_ && e.f + e.n > loud.f).map((e) => e.p)), guests = new Set(brought);
  const leads = brought.filter((p) => { const [maker, [part]] = score.who[score.players[p]]; return maker === "words" || LEADS.has(part); }), lead = typeof want === "object" && leads.some((p) => there.has(p)), hers = lead ? new Set(leads) : guests;
  const played = function* (of, how = null, from = loud.f, n = many_) {
    const own = score.events.filter((e) => of(e.p) && e.f < from + n && e.f + e.n > from), [s, song] = staged({ ...score, events: own }, tape, how ?? {}), it = new Renderer(s, how ? song : { ...song, master: { loud: -20, top: 0 } }, from, null, 0.5), l = new Float32Array(n), r = new Float32Array(n);
    yield;
    for (let at = 0; at < n; at += SLICE) { const some = Math.min(SLICE, n - at); while (it.due(some) ? it.prepare(true) : it.warm()) yield; it.fill(l.subarray(at, at + some), r.subarray(at, at + some)); yield; }
    return measured(l, r, rate);
  };
  const her = yield* played((p) => hers.has(p)), others = yield* played((p) => !guests.has(p)), off = clamp((typeof want === "object" ? want.lead : want) - (her.clear - others.clear), -FURTHEST, FURTHEST), trim = Math.round(10 * off) / 10;
  // (How bright she is herself, from the tape: a little of every second.)
  const many = Math.floor(tape.a[0].length / rate), some = [0, 1].map((side) => { const out = new Float32Array(many * 2400); for (let k = 0; k < many; k++) for (let i = 0; i < 2400; i++) out[k * 2400 + i] = tape.a[side][k * rate + i] * tape.grain; return out; }), own = measured(...some, rate).bright;
  const mix = inDb((db(her.clear + off) ** 2 * db(her.bright) ** 2 + db(others.clear) ** 2 * db(others.bright) ** 2) / (db(her.clear + off) ** 2 + db(others.clear) ** 2));
  // (Each goes half of the way to the other, or whoever is soft would be driven into the wall.)
  const half = lead ? trim : trim / 2, trims = Object.fromEntries(score.players.map((name, p) => [name, hers.has(p) ? half : lead ? 0 : -half])), bright = Math.round(10 * clamp(0.6 * (own - mix), 0, 3)) / 10, first = { trims, top: bright, loud: 0 }, all = yield* played(() => true, first);
  // (What is loud already gives back less than it is given.)
  const how = { ...first, loud: Math.round(10 * clamp(1.3 * (LOUD - all.full), -5, 5)) / 10 };
  // (A blow is as loud as what it begins with.)
  const { sections } = score, blow = (s) => s?.heat >= BLOW, levels = new Map();
  for (const [i, s] of sections.entries()) if (!blow(s) || !blow(sections[i - 1])) { const long = s.n / s.bars, n = Math.round(Math.min(s.n, (blow(s) ? BARS : SHORT) * long)); levels.set(s, (yield* played(() => true, how, blow(s) ? s.f : s.f + Math.round(loudest(score, tape, s, n / long) * long), n)).full); }
  return { ...how, under: softer(score, (s) => levels.get(s)) };
}
/** From which bar of a section on what is played of the song that was dropped is loudest for so many bars, as it lies on the tape: that costs next to nothing. The last ones, if nothing of it is there. */
function loudest({ events, rate, bpm }, tape, { f, n, bars }, many) {
  const { beats, first } = tape;
  const bar = n / bars, each = Array.from({ length: bars }, () => 0);
  for (const e of events) if (e.tape?.song && e.f < f + n && e.f + e.n > f) for (let b = 0; b < bars; b++) for (let k = 0; k < 400; k++) {
    const t = f + (b + k / 400) * bar; if (t < e.f || t >= e.f + e.n) continue;
    const x = first + (e.from + ((t - e.f) * bpm) / (60 * rate) / (e.slow ?? 1)) / e.tape.each, i = Math.max(0, Math.min(beats.length - 2, Math.floor(x))), at = Math.round(beats[i] + (x - i) * (beats[i + 1] - beats[i])); each[b] += PARTS[e.tape.song].reduce((sum, [side, much]) => sum + much * (tape[side]?.[0][at] ?? 0), 0) ** 2;
  }
  let best = Math.max(0, bars - many), top = 0; for (let b = 0; b + many <= bars; b++) { const sum = each.slice(b, b + many).reduce((x, y) => x + y, 0); if (sum > top * 1.02) { top = sum; best = b; } }
  return best;
}
/** How many dB softer each section outside the blows has to come out, so that it lies under those next to it. `level` says how loud one is. */
export function softer(score, level) {
  const { sections } = score, hot = (s) => s.heat >= BLOW, out = {}, first = sections.map((s, i) => hot(s) && !hot(sections[i - 1] ?? { heat: 0 })), stands = new Map();
  const blow = (i) => { if (i < 0) return Infinity; while (i && !first[i]) i--; if (!stands.has(i)) stands.set(i, level(sections[i])); return stands.get(i); };
  sections.forEach((s, i) => {
    if (hot(s)) { out[called(s)] = 0; return; }
    const before = sections.findLastIndex((x, k) => k < i && hot(x)), after = sections.findIndex((x, k) => k > i && hot(x)), most = Math.min(blow(before), blow(after)) - UNDER;
    if (most < Infinity) { const name = called(s); out[name] = Math.min(out[name] ?? 0, Math.round(10 * (most - level(s))) / 10); }
  });
  return out;
}
