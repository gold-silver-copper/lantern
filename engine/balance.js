// Songs differ, and so do those who play under them: a few bars of where a remix is loudest are played unheard, her alone and the others alone, and she is made as loud against them as she should be; and all of it as bright as she was.

import { Biquad, clamp, db } from "../players/dsp.js";
import { staged } from "../ghost/song.js";
import { Renderer } from "./render.js";

/** Bars of the last blow, in which all are together, that are played for it, how many dB she may be moved against the others, and how loud (RMS, in dB) all of it is to be there. */
const BARS = 8, FURTHEST = 12, LOUD = -10;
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
/** `{ trims, top, loud }` for `staged`. (`want` may be `{ lead }` as well: then only who leads is set against all who are no guests, they stay where they are, and how far under him his own band lies is for the text to say.) `want` is how many dB she is to have over the others. */
export function balanced(score, tape, want = 0, on = () => {}) {
  const { rate } = score, most = Math.max(...score.sections.map((s) => s.heat)), hot = score.sections.findLastIndex((s) => s.heat >= most - 0.04), cold = score.sections.findLastIndex((s, i) => i < hot && s.heat < 0.7), loud = score.sections[cold + 1], bar = loud.n / loud.bars, n = Math.round(Math.min(BARS * bar, score.sections.filter((s) => s.f >= loud.f && s.heat > 0.7).reduce((a, s) => (s.f <= loud.f + a + 2 ? a + s.n : a), 0) || loud.n));
  // (Her syllables lead as her voice does. Where nobody leads in those bars, all that is hers is set against the others.)
  const brought = score.players.flatMap((name, p) => (["guest", "words"].includes(score.who[name][0]) ? [p] : [])), there = new Set(score.events.filter((e) => e.f < loud.f + n && e.f + e.n > loud.f).map((e) => e.p)), guests = new Set(brought);
  const leads = brought.filter((p) => { const [maker, [part]] = score.who[score.players[p]]; return maker === "words" || LEADS.has(part); }), lead = typeof want === "object" && leads.some((p) => there.has(p)), hers = lead ? new Set(leads) : guests;
  const played = (of, how = null) => {
    on();
    const own = score.events.filter((e) => of(e.p) && e.f < loud.f + n && e.f + e.n > loud.f), [s, song] = staged({ ...score, events: own }, tape, how ?? {}), it = new Renderer(s, how ? song : { ...song, master: { loud: -20, top: 0 } }, loud.f, null, 0.5), l = new Float32Array(n), r = new Float32Array(n);
    for (let at = 0; at < n; at += rate) { it.fill(l.subarray(at, Math.min(n, at + rate)), r.subarray(at, Math.min(n, at + rate))); on(); }
    return measured(l, r, rate);
  };
  const her = played((p) => hers.has(p)), others = played((p) => !guests.has(p)), off = clamp((typeof want === "object" ? want.lead : want) - (her.clear - others.clear), -FURTHEST, FURTHEST), trim = Math.round(10 * off) / 10;
  // (How bright she is herself, from the tape: a little of every second.)
  const many = Math.floor(tape.a[0].length / rate), some = [0, 1].map((side) => { const out = new Float32Array(many * 2400); for (let k = 0; k < many; k++) for (let i = 0; i < 2400; i++) out[k * 2400 + i] = tape.a[side][k * rate + i] * tape.grain; return out; }), own = measured(...some, rate).bright;
  const mix = inDb((db(her.clear + off) ** 2 * db(her.bright) ** 2 + db(others.clear) ** 2 * db(others.bright) ** 2) / (db(her.clear + off) ** 2 + db(others.clear) ** 2));
  // (Each goes half of the way to the other, or whoever is soft would be driven into the wall.)
  const half = lead ? trim : trim / 2, trims = Object.fromEntries(score.players.map((name, p) => [name, hers.has(p) ? half : lead ? 0 : -half])), bright = Math.round(10 * clamp(0.6 * (own - mix), 0, 3)) / 10, first = { trims, top: bright, loud: 0 }, all = played(() => true, first);
  // (What is loud already gives back less than it is given.)
  return { ...first, loud: Math.round(10 * clamp(1.3 * (LOUD - all.full), -5, 5)) / 10 };
}
