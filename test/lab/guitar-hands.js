// node test/lab/guitar-hands.js pairs|strokes|numbers|sweep|bass|references OLD [NEW ...]. Each argument is a checkout.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { laid } from "../pairs.js";
import { Biquad } from "../../players/dsp.js";
import { onset, real } from "../like.js";
import { played } from "./heavy-sounds.js";

const rate = 48000, [job, ...roots] = process.argv.slice(2), stereo = (n) => [new Float32Array(n), new Float32Array(n)];
const trees = await Promise.all(roots.map(async (root) => {
  const load = (path) => import(pathToFileURL(resolve(root, path)));
  const [{ perform, write }, { Renderer }, { String_, guitar, bass }, { asked }] = await Promise.all([load("music/song.js"), load("engine/render.js"), load("players/guitar.js"), load("players/dsp.js")]);
  const song = async (genre, n) => {
    const made = write((await load(`songs/${genre}.js`)).default, `${genre}/${n}`), score = perform(made);
    return { score, made, render: (start) => new Renderer(score, made, start) };
  };
  return { root, song, String_, guitar, bass, asked };
}));
const energy = (x, at = 0, n = x.length) => {
  let sum = 0;
  for (let i = at; i < at + n; i++) sum += x[i] * x[i];
  return sum / n;
};

if (job === "pairs") {
  const sets = trees.slice(1).map(() => []), length = 20 * rate;
  for (const [genre, n] of [["black-metal", 1], ["black-metal", 4], ["black-metal", 7], ["thall", 1], ["thall", 5]]) {
    const versions = await Promise.all(trees.map((t) => t.song(genre, n))), [old] = versions, all = old.render(0);
    const best = old.score.sections.map((s) => {
      const sides = stereo(s.n);
      all.fill(...sides);
      return { s, power: energy(sides[0]) + energy(sides[1]) };
    }).sort((a, b) => b.power - a.power)[0].s;
    const at = Math.max(0, Math.min(best.f, old.score.sounding - length)), ask = `${genre}/${n}: ${best.name}`;
    console.log(ask, (at / rate).toFixed(3), "seconds");
    const [other, ...newer] = versions.map((v) => {
      const [L, R] = stereo(length);
      v.render(at).fill(L, R);
      return { L, R };
    });
    newer.forEach((sought, i) => sets[i].push({ what: `${ask} (${roots[i + 1]})`, ask, other, sought }));
  }
  sets.forEach((set, i) => laid(`hands-${i + 1}`, set, { title: "Two performances", says: "Which guitar would you keep?", choice: "sounds better" }));
}

// Count actual releases, not scheduled strokes or peaks of a distorted note. Every string of each take counts once.
if (job === "strokes") for (const { root, song, asked, String_ } of trees) {
  const original = String_.prototype.pluck, [L, R] = stereo(128);
  let askedFor = 0, missed = 0, extra = 0, begin = 0, hits = [];
  String_.prototype.pluck = function (how) {
    if (how.keeps === 0.45) hits.push(begin);
    original.call(this, how);
  };
  for (let number = 1; number <= 36; number++) {
    const { render, score } = await song("black-metal", number), before = [askedFor, missed, extra];
    for (const strip of render(0).strips) {
      const source = asked.get(strip.of.make);
      if (source?.name !== "guitar" || !strip.events.some((e) => e.tone === "tremolo")) continue;
      const takes = strip.of.pan || source.given[0] === "lead" ? 1 : 2, want = [];
      let until = 0, next = 0, period = 0;
      for (const [i, e] of strip.events.entries()) {
        if (strip.events[i - 1]?.f === e.f) continue;
        const following = strip.events.findIndex((v, k) => k > i && v.f > e.f), j = following < 0 ? strip.events.length : following;
        const step = e.tone === "tremolo" ? score.perBeat / (e.wob || 4) : 0;
        if (e.f > until || step !== period) next = e.f;
        period = step; until = Math.min(strip.events[j]?.f ?? Infinity, Math.max(...strip.events.slice(i, j).map((x) => x.f + x.n)));
        if (step) for (; Math.round(next) < until; next += step) for (let s = 0; s < takes * (j - i); s++) want.push(Math.round(next));
      }
      hits = [];
      for (begin = 0; begin < score.frames; begin += 128) strip.run(L, R, begin);
      askedFor += want.length;
      // A block can start 127 frames before the stroke. Allow 8 ms of lag and a rake across four strings.
      let k = 0;
      for (const f of want) {
        while (hits[k] < f - 160) { k++; extra++; }
        if (hits[k] <= f + 0.018 * rate) k++; else missed++;
      }
      extra += hits.length - k;
    }
    console.log(`${root} black-metal/${number}: ${askedFor - before[0]} asked, ${missed - before[1]} missed, ${extra - before[2]} extra`);
  }
  String_.prototype.pluck = original;
  console.log(`${root} total: ${askedFor} asked, ${askedFor - missed + extra} played, ${missed} missed, ${extra} extra`);
}

if (job === "numbers" || job === "sweep") for (const { root, guitar, String_ } of trees) {
  const sweep = job === "sweep", original = String_.prototype.pluck;
  const trials = sweep ? [5, 12, 24].flatMap((wear) => [0, 0.2, 0.35, 0.6, 1].map((scrape) => ({ wear, scrape }))) : [{}];
  const step = 3600, n = 64 * step, [L, R] = stereo(n);
  for (const { wear, scrape } of trials) for (const [kind, pitches, mute] of [["black", [52], false], ["black", [40, 47, 52], false], ["thall", [28], true], ["thall", [28], false]]) {
    if (sweep) {
      if (kind !== "black") continue;
      String_.prototype.pluck = function (how) { original.call(this, { ...how, scrape: scrape * how.vel, wear }); };
    }
    const of = guitar(kind, { pan: -0.7 });
    const run = () => {
      const inst = of.make({ rate, bpm: 200 });
      L.fill(0); R.fill(0);
      for (const midi of pitches) inst.note({ midi, f: 0, n, wob: 4, tone: "tremolo", mute, vel: 0.85, heat: 1 });
      for (let i = 0; i < n; i += 128) inst.run(L, R, i, Math.min(n, i + 128));
    };
    if (!sweep) for (let i = 0; i < 3; i++) run();
    const start = performance.now();
    for (let i = 0; i < (sweep ? 1 : 6); i++) run();
    const cost = (performance.now() - start) * rate / (6 * n);
    const median = (fn) => Array.from({ length: 62 }, (_, i) => fn((i + 1) * step)).sort((a, b) => a - b)[31].toFixed(2);
    const db = (f, ms, width) => 10 * Math.log10(energy(L, f + ms * 48, width * 48) + 1e-15);
    const dip = median((f) => db(f, -25, 10) - Math.min(...[-5, -4, -3, -2, -1, 0].map((k) => db(f, k, 3))));
    const attack = median((f) => db(f, 0, 10) - db(f, 50, 10));
    const band = (...filters) => L.map((v) => { for (const b of filters) v = b.run(v); return v; });
    const pick = band(new Biquad(rate, "high", 2000), new Biquad(rate, "low", 6000));
    const low = band(new Biquad(rate, "low", 500));
    const contrast = (x, at, ms) => median((f) => 10 * Math.log10((energy(x, f + at * 48, ms * 48) + 1e-15) / (energy(x, f + 35 * 48, ms * 48) + 1e-15)));
    if (sweep) console.log(`${pitches} wear ${wear} scrape ${scrape} 2–6kHz ${contrast(pick, 0, 10)} dB, lows ${contrast(low, -5, 10)} dB`);
    else console.log(`${root} ${kind} ${pitches} ${mute ? "palm" : "open"}: dip ${dip} dB, attack vs +50 ms ${attack} dB, 2-6 kHz 0:10 vs 35:45 ms ${contrast(pick, 0, 10)} dB, <500 Hz -5:5 vs 35:45 ms ${contrast(low, -5, 10)} dB, ${cost.toFixed(2)} ms/s/take`);
  }
  String_.prototype.pluck = original;
}

// Guitar-TECHS, Pedroza et al. (CC BY 4.0, Zenodo 14963133), P1, bridge pickup.
// The first twelve 4-second slots on the low E string. Align each by its own onset, not the MIDI clock.
if (job === "references") {
  const report = (name, notes) => {
    const all = notes.map((note) => {
      const x = onset(note), top = new Biquad(rate, "high", 500);
      if (x.length < rate * 0.3 || energy(x) < 1e-12) throw new Error(`Missing attack: ${name}`);
      return [x, x.map((v) => top.run(v))].flatMap((y) => [50, 200].map((ms) => 10 * Math.log10(energy(y, 0, 960) / (energy(y, ms * 48, 960) + 1e-15))));
    });
    const median = all[0].map((_, i) => all.map((x) => x[i]).sort((a, b) => a - b)[all.length >> 1]);
    console.log(`${name}: median drop from attack to 50/200 ms, then above 500 Hz, dB: ${median.map((v) => v.toFixed(2)).join(" ")}`);
  };
  for (const mute of [false, true]) {
    const label = mute ? "palm" : "open";
    const track = await real(resolve(`refs/techs/${label}.wav`));
    const notes = Array.from({ length: 12 }, (_, i) => track.subarray(Math.max(0, (4 * i - 0.2) * rate), (4 * i + 1.5) * rate));
    report(`P1 ${label} DI`, notes);
    for (const { root, String_, guitar } of trees) {
      const add = String_.prototype.add;
      const dry = notes.map((_, i) => {
        const inst = guitar("thall", { pan: -0.7 }).make({ rate, bpm: 120 }), x = new Float32Array(rate), [L, R] = stereo(128);
        let at = 0;
        String_.prototype.add = function (out, a, b) {
          add.call(this, out, a, b);
          for (let k = a; k < b; k++) x[at++] = out[k];
        };
        inst.note({ f: 0, n: rate, midi: 40 + i, mute, heat: 1, vel: 0.8 });
        for (let f = 0; f < rate; f += 128) inst.run(L, R, 0, 128);
        return x;
      });
      String_.prototype.add = add;
      report(`${root} ${label} string before electronics`, dry);
    }
  }
}

// Below 120 Hz, where the guitar leaves space for the bass. Check the attack and the tail separately.
if (job === "bass") for (const grit of [0, 0.6, 1]) for (const midi of [23, 26, 28, 33]) {
  const levels = trees.map(({ bass }) => {
    const [x] = played(bass({ grit }), [{ midi, f: 0, n: 1.6 }], 1.6), low = new Biquad(rate, "low", 120);
    const floor = x.map((v) => low.run(v));
    return [0.05, 0.6, 1.1].map((s) => 10 * Math.log10(energy(floor, Math.round(rate * s), rate * 0.4)) + bass({ grit }).trim);
  });
  console.log(`bass ${midi} grit ${grit}, <120 Hz at 50/600/1100 ms: ${levels.map((row) => row.map((v) => v.toFixed(2)).join(" ")).join(" -> ")} dB`);
  if (levels.some((row) => row.some((v, i) => !Number.isFinite(v) || v < levels[0][i] - 1.5))) process.exitCode = 1;
}
