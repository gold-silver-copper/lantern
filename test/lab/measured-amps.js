// The amp alone against a real one: the same direct signal through both.
// node test/lab/measured-amps.js [SETTING...] [TRIES]   Marshall's JVM 410H at the speaker's terminals, no box in it: B5_M5_T5_G10
//
// Miklánek and others 2023, Zenodo 7970723, CC BY 4.0. The archive (4.4 GB) is
// read from its beginning, for it gives no parts of itself, and only as far as
// what is asked for: B0_M5_T5_G5 lies 0.3 GB in, B5_M5_T5_G1 2.3 and
// B5_M5_T5_G10 2.5, further than which one should not ask. The old amp has as
// many knobs to be turned as the new, and as many tries: on some passages, and
// both are judged on others. The error is the mean distance in dB of what lies in
// each band from moment to moment, in long windows and in short; `evened` with
// one filter more, the same for all passages, learned on the first.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";
import { random } from "../../music/random.js";
import { Amp } from "../../players/amp.js";
import { decode } from "../measure.js";
import { before, through } from "./amp.js";

const RATE = 48000, FOLDER = fileURLToPath(new URL("../../refs/jvm/", import.meta.url));
const ARCHIVE = "https://zenodo.org/api/records/7970723/files/MarshallJVM410H.zip/content";
const file = (setting, what) => join(FOLDER, `${setting}-${what}.wav`);

/** Reads the archive as it comes and keeps what is wanted of it: its files stand one behind the other, each with its name and its size before it. */
async function carried(wanted) {
  const left = new Map(wanted.flatMap((setting) => ["input", "speakerout"].map((what) => [`final/${setting}/${setting}-${what}.wav`, file(setting, what)])).filter(([, to]) => !existsSync(to)));
  if (!left.size) return;
  mkdirSync(FOLDER, { recursive: true });
  let answer;
  for (let k = 0; ; k++) {
    answer = await fetch(ARCHIVE);
    if (answer.ok) break;
    await answer.body?.cancel();
    const seconds = Math.min(300, Number(answer.headers.get("retry-after")) || 30 * 2 ** k);
    if (k > 3) throw new Error(`${ARCHIVE}: ${answer.status}`);
    console.log(`  ${answer.status}; again in ${seconds} s`);
    await new Promise((done) => setTimeout(done, seconds * 1000));
  }
  const reader = answer.body.getReader();
  let chunk = Buffer.alloc(0), read = 0;
  /** The next `n` bytes, or nothing but the way past them. */
  const next = async (n, keep = true) => {
    const some = [];
    for (let missing = n; missing > 0;) {
      if (!chunk.length) { const { done, value } = await reader.read(); if (done) throw new Error(`the archive ends after ${read} bytes`); chunk = Buffer.from(value.buffer, value.byteOffset, value.byteLength); }
      const piece = chunk.subarray(0, missing);
      if (keep) some.push(piece);
      chunk = chunk.subarray(piece.length); missing -= piece.length; read += piece.length;
    }
    return keep ? Buffer.concat(some, n) : null;
  };
  while (left.size) {
    const head = await next(30);
    if (head.readUInt32LE(0) !== 0x04034b50) throw new Error(`not in the archive: ${[...left.keys()].join(", ")}`);
    if (head.readUInt16LE(6) & 8) throw new Error("the archive does not say how long its files are");
    const name = (await next(head.readUInt16LE(26))).toString("utf8"), to = left.get(name);
    await next(head.readUInt16LE(28), false);
    const data = await next(head.readUInt32LE(18), !!to);
    if (!to) continue;
    writeFileSync(to, head.readUInt16LE(8) ? inflateRawSync(data) : data);
    left.delete(name);
    console.log(`  ${name}, ${(read / 1e9).toFixed(2)} GB in`);
  }
  await reader.cancel();
}

/** In how many samples, in how many bands, and from where on. */
const SCALES = [[2048, 22, 60], [256, 8, 300]].map(([n, many, low]) => {
  const edges = Array.from({ length: many + 1 }, (_, k) => (low * (10000 / low) ** (k / many) * n) / RATE);
  // (A band holds at least one line, the nearest.)
  const bands = edges.slice(1).map((to, k) => { const from = Math.round(edges[k]); return [from, Math.max(from + 1, Math.round(to))]; });
  return { n, bands, window: Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)), turns: Float64Array.from({ length: n }, (_, i) => (i < n / 2 ? Math.cos : (x) => -Math.sin(x))((2 * Math.PI * (i % (n / 2))) / n)) };
});
function transformed(re, im, turns) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let long = 2; long <= n; long <<= 1) for (let i = 0, step = n / long; i < n; i += long) for (let k = 0; k < long / 2; k++) {
    const a = i + k, b = a + long / 2, c = turns[k * step], s = turns[k * step + n / 2], x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c;
    re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
  }
}
/** What lies in each band of each moment, dB, by scale. (Two moments in one transform, as its two parts.) */
function picture(x, from) {
  return SCALES.map(({ n, bands, window, turns }) => {
    const out = [], re = new Float64Array(n), im = new Float64Array(n);
    for (let at = from; at + 1.5 * n <= x.length; at += n) {
      for (let i = 0; i < n; i++) { re[i] = x[at + i] * window[i]; im[i] = x[at + n / 2 + i] * window[i]; }
      transformed(re, im, turns);
      const two = [[], []];
      for (const [a, b] of bands) {
        let [p, q] = [0, 0];
        for (let k = a; k < b; k++) { const j = n - k; p += (re[k] + re[j]) ** 2 + (im[k] - im[j]) ** 2; q += (im[k] + im[j]) ** 2 + (re[j] - re[k]) ** 2; }
        two[0].push(10 * Math.log10(p + 1e-14)); two[1].push(10 * Math.log10(q + 1e-14));
      }
      out.push(...two);
    }
    return out;
  });
}
/** Of pairs of pictures `[ours, real, floors]`: `[as it is, evened]`, each what has to be added in every band. */
function learned(pairs) {
  const sums = SCALES.map(({ bands }) => bands.map(() => [0, 0]));
  for (const [ours, real, floors] of pairs) ours.forEach((of, s) => of.forEach((moment, m) => moment.forEach((v, b) => { const r = real[s][m][b]; if (r > floors[s]) { sums[s][b][0] += r - v; sums[s][b][1]++; } })));
  const every = sums.flat(), one = every.reduce((a, [v]) => a + v, 0) / every.reduce((a, [, n]) => a + n, 0);
  return [sums.map((of) => of.map(() => one)), sums.map((of) => of.map(([v, n]) => (n ? v / n : one)))];
}
/** How far apart they are, dB, with that added: only where the real one sounds, and nothing counts that is 60 dB under its loudest. */
function distance(pairs, added) {
  const each = SCALES.map(() => [0, 0]);
  for (const [ours, real, floors] of pairs) ours.forEach((of, s) => of.forEach((moment, m) => {
    if (Math.max(...real[s][m]) <= floors[s] + 10) return;
    moment.forEach((v, b) => { each[s][0] += Math.abs(Math.max(floors[s], v + added[s][b]) - Math.max(floors[s], real[s][m][b])); each[s][1]++; });
  }));
  return each.reduce((a, [v, n]) => a + v / n, 0) / each.length;
}

const between = (low, high) => (x) => low + (high - low) * x, times = (low, high) => (x) => low * (high / low) ** x, unit = (x) => x;
const old = await before("players/amp.js");
/** Seven knobs each. (`volts`: how large the recorded signal was at the amp's input.) */
const AMPS = {
  "the old amp": [{ gain: times(1, 300), tight: times(30, 400), boost: between(0, 12), mids: between(-12, 12), bite: between(-12, 12), body: between(0, 1.5), master: times(0.2, 5) }, (k) => [1, new old.Amp(RATE, k)]],
  ...Object.fromEntries(["marshall", "peavey", "rectifier"].map((name) => [name, [{ volts: times(0.3, 30), gain: times(0.003, 1), treble: unit, middle: unit, low: unit, presence: unit, master: times(0.1, 10) }, ({ volts, ...k }) => [volts, new Amp(RATE, { head: [name, k] })]]])),
};

/** Turns every amp's knobs on the passages `[direct, real]` of `known`, and tells how far each is from the real one there and on those of `kept`. */
function compared(known, kept, tries) {
  // (Half a second of each only wakes the amp.)
  const wakes = RATE / 2, seen = (all) => all.map(([x, y]) => { const real = picture(y, wakes); return [x, real, real.map((of) => of.reduce((a, m) => Math.max(a, ...m), -Infinity) - 60)]; });
  const [a, b] = [known, kept].map(seen), pairs = (make, k, all) => all.map(([x, real, floors]) => { const [volts, amp] = make(k); return [picture(through(amp, x.map((v) => v * volts)), wakes), real, floors]; });
  const row = (name, all) => console.log(`${name.padEnd(12)}${all.map((x) => String(x).padStart(12)).join("")}`);
  row("", ["known", "kept", "evened", "kept evened"]);
  for (const [name, [knobs, make]] of Object.entries(AMPS)) {
    const names = Object.keys(knobs), rand = random(`turned ${name}`), turned = (at) => Object.fromEntries(names.map((k, i) => [k, knobs[k](at[i])]));
    let best = null, least = Infinity;
    for (let i = 0; i < tries; i++) {
      // A quarter of the tries anywhere, then nearer and nearer to the best.
      const near = 0.3 * 0.05 ** (i / tries), at = names.map((_, j) => (i < tries / 4 ? rand() : Math.min(1, Math.max(0, best[j] + near * (rand() + rand() + rand() - 1.5)))));
      const all = pairs(make, turned(at), a), far = distance(all, learned(all)[0]);
      if (far < least) [best, least] = [at, far];
    }
    const k = turned(best), [here, there] = [a, b].map((all) => pairs(make, k, all)), added = learned(here);
    row(name, [distance(here, added[0]), distance(there, added[0]), distance(here, added[1]), distance(there, added[1])].map((x) => x.toFixed(2)));
    console.log(`  ${Object.entries(k).map(([what, v]) => `${what} ${v.toPrecision(3)}`).join(", ")}`);
  }
}

const asked = process.argv.slice(2), tries = Number(asked.find((x) => /^\d+$/.test(x)) ?? 300), settings = asked.filter((x) => /^B/.test(x));
if (!settings.length) settings.push("B0_M5_T5_G5");
await carried(settings);
for (const setting of settings) {
  const [x, y] = ["input", "speakerout"].map((what) => decode(file(setting, what))[0]), n = Math.min(x.length, y.length);
  // The first half to learn from, the second to be judged by: six passages of four seconds from each.
  const from = (half) => Array.from({ length: 6 }, (_, i) => { const at = Math.round(n * (half / 2 + (i + 0.5) / 13)); return [x, y].map((of) => Float64Array.from(of.subarray(at, at + 4.5 * RATE))); });
  console.log(`JVM 410H, ${setting}`);
  compared(from(0), from(1), tries);
}
