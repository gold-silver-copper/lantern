// One remix, and all that is measured of it, against what is true of her song.
import { readFileSync, existsSync } from "node:fs";
import { at, blows, herVoice, holes, inKey, looks, loudness, mean, onBeat, record, sure, traced } from "./ear.js";
import { pace, taught, traits } from "./genre.js";

const file = new URL("./genres.json", import.meta.url), tells = existsSync(file) ? taught(JSON.parse(readFileSync(file, "utf8"))) : null;
// What was learnt with somebody's song laid over (over.js), for each song of hers without what was learnt with that one; and which genres it can tell at all.
const laid = new URL("./genres-over.json", import.meta.url), over = existsSync(laid) ? JSON.parse(readFileSync(laid, "utf8")) : null, learnt = new Map();
const without = (name) => { if (!over) return null; if (!learnt.has(name)) learnt.set(name, taught(over.rows.filter((r) => r.over !== name))); return learnt.get(name); };
/** A song made ready to be listened for: looks at it and at her voice, and how like it another song is at most by chance. */
export function ready({ name, song, voice, truth }, other) {
  const x = looks(song), o = looks(other), chance = traced(o, x).map((y) => y.like);
  return { name, looks: x, voice: voice && looks(voice), truth, chance: at(chance, 0.95), other: o, self: inKey(x, traced({ ...x }, x), Array(1e4).fill(true), truth.notes) };
}
/** Everything about `out`, `{ l, r }`. `genre` is the one it is meant to be; `band` what the program says of its beats, `{ at, each }`. What ends in `0` is as it was measured up to REPORT.md. */
export function heard(out, her, genre = null, band = null) {
  const x = looks(out), good = record(out), { each } = loudness(out), trace = traced(x, her.looks), known = sure(trace, her.chance), beat = onBeat(x, her.looks, trace, known, her.truth.beats, band), key = inKey(x, trace, known, her.truth.notes), voice = her.voice && herVoice(x, her.voice, trace), b = blows(out, each), is = traits(x, each), odds0 = tells?.(is), odds = without(her.name)?.(is), strokes = pace(x);
  // Her hook: of the ten seconds after each blow, how much is surely from where her song is at its height.
  const inHook = (s) => her.truth.hooks.some(([from, to]) => s >= from - 2 && s < to + 1), after = b.all.length ? b.all : [{ t: each.indexOf(Math.max(...each)) / 10 }], hook = mean(after.map(({ t }) => { const own = trace.map((y, n) => [y, known[n]]).filter(([y]) => y.t >= t - 1 && y.t < t + 8); return own.length ? own.filter(([y, k]) => k && inHook(y.s + 2)).length / own.length : 0; }));
  // (A bar: four of its beats as the program says, or as they are heard, between 100 and 200 a minute.)
  const folded = strokes * 2 ** Math.ceil(Math.log2(100 / strokes)), gaps = band && band.at.slice(1).map((y, i) => y - band.at[i]), bar = 4 * (gaps ? at(gaps, 0.5) : 60 / folded), { hole, breaths, tail } = holes(each, good.lufs, bar);
  const ratio = at(trace.filter((_, n) => known[n]).map((y) => y.speed), 0.5);
  return { ...good, hole, hole0: good.hole, breaths, tail, on0: beat.plain.on, steady0: beat.plain.steady, low0: beat.plain.low, high0: beat.plain.high, went: beat.went, lies: beat.lies, on: beat.on, steady: beat.steady, low: beat.low, high: beat.high, told: beat.told, worst: beat.worst, key: key.all === null ? null : key.all / her.self.all, bass: key.bass === null ? null : key.bass / her.self.bass, hers: known.filter(Boolean).length / Math.max(1, known.length), like: mean(trace.map((y) => y.like)) - her.chance, whole: voice?.whole ?? null, sings: voice?.heard ?? null, hook, range: b.range, blows: b.all.length, rise: b.all.length ? mean(b.all.map((y) => y.rise)) : 0, sub: b.all.length ? mean(b.all.map((y) => y.sub)) : null, pace: strokes, speed: ratio, genre0: odds0?.[genre] ?? null, odds0, genre: odds && over.told[genre] ? odds[genre] : null, odds, x, traits: is };
}
