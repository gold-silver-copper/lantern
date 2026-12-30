// The amp alone against real ones: the same direct signal through both.
// node test/lab/measured-amps.js jvm SETTING [TRIES]   Marshall's JVM 410H at the speaker's terminals, no box in it: B5_M5_T5_G8
// node test/lab/measured-amps.js ipt [TRIES]           EVH's 5150 III through a real box and a close microphone
//
// JVM: Miklánek and others 2023, Zenodo 7970723. EG-IPT: Zenodo 15205644. Both
// CC BY 4.0; of each only the files that are asked for are fetched, and nothing
// of them is kept. The old amp has as many knobs to be turned as the new, and as
// many tries: on some passages, and both are judged on others. The error is the
// mean distance in dB of what lies in each band from moment to moment, in long
// windows and in short; `evened` with one filter more, the same for all
// passages, learned on the first: that takes a real box out again.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";
import { random } from "../../music/random.js";
import { Amp } from "../../players/amp.js";
import { decode } from "../measure.js";
import { before, through } from "./amp.js";

const RATE = 48000, folder = mkdtempSync(join(tmpdir(), "amps-"));

/** The files in an archive that lies far off, and one of them: only what is asked for travels. */
async function archive(url) {
  // (Its other address, under /api, gives all of it or nothing.)
  const asked = async (from, to) => {
    for (let k = 0; ; k++) {
      const answer = await fetch(url, { headers: { range: `bytes=${from}-${to}` } }).catch((why) => ({ status: why.message }));
      if (answer.status === 206 && answer.headers.get("content-range")) return answer;
      await answer.body?.cancel();
      const seconds = Math.min(120, Number(answer.headers?.get("retry-after")) || 5 * 2 ** k);
      if (k > 6) throw new Error(`${url} gives no part of itself: ${answer.status}`);
      console.log(`  ${answer.status} instead of a part; again in ${seconds} s`);
      await new Promise((done) => setTimeout(done, seconds * 1000));
    }
  };
  // (One a second, so that nobody minds.)
  const part = async (from, to) => { await new Promise((done) => setTimeout(done, 1000)); return Buffer.from(await (await asked(from, to)).arrayBuffer()); };
  const head = await asked(0, 0), size = Number(head.headers.get("content-range").split("/")[1]);
  await head.arrayBuffer();
  const end = await part(size - 70000, size - 1), wide = end.lastIndexOf("PK\x06\x06", undefined, "latin1"), short = end.lastIndexOf("PK\x05\x06", undefined, "latin1");
  const [long, at] = wide >= 0 ? [Number(end.readBigUInt64LE(wide + 40)), Number(end.readBigUInt64LE(wide + 48))] : [end.readUInt32LE(short + 12), end.readUInt32LE(short + 16)];
  const list = await part(at, at + long - 1), files = new Map();
  for (let i = 0; i + 46 <= list.length && list.readUInt32LE(i) === 0x02014b50;) {
    const [name, extra, note] = [28, 30, 32].map((k) => list.readUInt16LE(i + k)), file = { method: list.readUInt16LE(i + 10), size: list.readUInt32LE(i + 20), whole: list.readUInt32LE(i + 24), at: list.readUInt32LE(i + 42) };
    // (What does not fit in 32 bits stands further on, in this order.)
    for (let k = i + 46 + name; k < i + 46 + name + extra; k += 4 + list.readUInt16LE(k + 2)) if (list.readUInt16LE(k) === 1) {
      let j = k + 4;
      for (const what of ["whole", "size", "at"]) if (file[what] === 0xffffffff) { file[what] = Number(list.readBigUInt64LE(j)); j += 8; }
    }
    files.set(list.toString("utf8", i + 46, i + 46 + name), file);
    i += 46 + name + extra + note;
  }
  const get = async (name) => {
    const { method, size: long, at: from } = files.get(name), all = await part(from, Math.min(size - 1, from + 30 + 1024 + long)), body = 30 + all.readUInt16LE(26) + all.readUInt16LE(28);
    const data = all.subarray(body, body + long), file = join(folder, name.replaceAll("/", "_"));
    writeFileSync(file, method ? inflateRawSync(data) : data);
    return decode(file)[0];
  };
  return { names: [...files.keys()], get };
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
/** Of pairs of pictures `[ours, real]`: `[as it is, evened]`, each what has to be added in every band. */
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
function compared(known, kept, tries, evened) {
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
      const all = pairs(make, turned(at), a), far = distance(all, learned(all)[evened ? 1 : 0]);
      if (far < least) [best, least] = [at, far];
    }
    const k = turned(best), [here, there] = [a, b].map((all) => pairs(make, k, all)), added = learned(here);
    row(name, [distance(here, added[0]), distance(there, added[0]), distance(here, added[1]), distance(there, added[1])].map((x) => x.toFixed(2)));
    console.log(`  ${Object.entries(k).map(([what, v]) => `${what} ${v.toPrecision(3)}`).join(", ")}`);
  }
}

const [what, ...rest] = process.argv.slice(2);
if (what === "jvm") {
  const [setting = "B5_M5_T5_G5", tries = 300] = rest, { get } = await archive("https://zenodo.org/records/7970723/files/MarshallJVM410H.zip");
  const [x, y] = [await get(`final/${setting}/${setting}-input.wav`), await get(`final/${setting}/${setting}-speakerout.wav`)], n = Math.min(x.length, y.length);
  // The first half to learn from, the second to be judged by: six passages of four seconds from each.
  const from = (half) => Array.from({ length: 6 }, (_, i) => { const at = Math.round(n * (half / 2 + (i + 0.5) / 13)); return [Float64Array.from(x.subarray(at, at + 4.5 * RATE)), Float64Array.from(y.subarray(at, at + 4.5 * RATE))]; });
  console.log(`JVM 410H, ${setting}`);
  compared(from(0), from(1), Number(tries), false);
} else if (what === "ipt") {
  const [tries = 300] = rest, { names, get } = await archive("https://zenodo.org/records/15205644/files/EG-IPT.zip"), rand = random("which notes"), known = [], kept = [];
  for (const [how, many] of [["ordinario", 16], ["muted", 12], ["tremolo", 8], ["palmstrike", 6]]) {
    const all = rand.shuffle(names.filter((f) => f.startsWith(`EG-IPT/HB-bridge/DI/${how}/`) && f.endsWith("_DI.wav") && names.includes(f.replace("/DI/", "/dyn/").replace("_DI.wav", "_dyn.wav"))).sort()).slice(0, many);
    for (const [i, file] of all.entries()) {
      const two = [await get(file), await get(file.replace("/DI/", "/dyn/").replace("_DI.wav", "_dyn.wav"))], n = Math.min(two[0].length, two[1].length, 3 * RATE);
      // (With silence before it, for the amp to wake in.)
      (i % 2 ? kept : known).push(two.map((x) => { const out = new Float64Array(n + RATE / 2); out.set(x.subarray(0, n), RATE / 2); return out; }));
    }
  }
  console.log(`EVH 5150 III, ${known.length} notes known and ${kept.length} kept`);
  compared(known, kept, Number(tries), true);
} else throw new Error("jvm or ipt");
