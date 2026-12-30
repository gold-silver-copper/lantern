// node test/lab/guitar-hands.js pairs|strokes|numbers|touch|sweep|bass|pitch|palm|references OLD [NEW ...]. Each argument is a checkout.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { laid } from "../pairs.js";
import { Biquad } from "../../players/dsp.js";
import { onset, real } from "../like.js";
import { played } from "./heavy-sounds.js";
import { Amp, RIGS, String_, guitar, pickup } from "../../players/guitar.js";
import { Box, impedance } from "../../players/cabinet.js";

const rate = 48000, [job, ...roots] = process.argv.slice(2), stereo = (n) => [new Float32Array(n), new Float32Array(n)];
const trees = job === "touch" ? [] : await Promise.all(roots.map(async (root) => {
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
    if (how.keeps !== 0.12) hits.push(begin);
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
if (job === "references" || job === "palm") {
  const report = (name, notes) => {
    const all = notes.map((note) => {
      const x = onset(note), top = new Biquad(rate, "high", 500);
      if (x.length < rate * 0.3 || energy(x) < 1e-12) throw new Error(`Missing attack: ${name}`);
      return [x, x.map((v) => top.run(v))].flatMap((y) => [50, 200].map((ms) => 10 * Math.log10(energy(y, 0, 960) / (energy(y, ms * 48, 960) + 1e-15))));
    });
    const median = all[0].map((_, i) => all.map((x) => x[i]).sort((a, b) => a - b)[all.length >> 1]);
    if (job === "palm") return median;
    console.log(`${name}: median drop from attack to 50/200 ms, then above 500 Hz, dB: ${median.map((v) => v.toFixed(2)).join(" ")}`);
  };
  if (job === "palm") {
    const target = [1.53, 6.85, 6.30, 17.33], rows = [];
    const { hand, add } = String_.prototype;
    for (const palm of [0.6, 0.75, 0.95]) for (const heel of palm === 0.6 ? [0.12, 0.24, 0.36, 0.48, 0.6, 0.72] : [0.72]) for (const edge of palm === 0.6 ? [0, 0.035, 0.07, 0.105, 0.14] : [0.07]) {
      String_.prototype.hand = function (pressure, ring) {
        hand.call(this, pressure, ring);
        this.heel = heel * pressure; this.edge = edge * pressure; this.tune();
      };
      const notes = Array.from({ length: 12 }, (_, i) => {
        const n = 19200, x = new Float32Array(n), coil = pickup(rate, RIGS.thall);
        let at = 0;
        String_.prototype.add = function (out, a, b) {
          add.call(this, out, a, b);
          for (let k = a; k < b; k++) x[at++] = coil.run(out[k]);
        };
        const inst = guitar("thall", { pan: -0.7, rig: { palm } }).make({ rate, bpm: 120 }), [L, R] = stereo(128);
        inst.note({ f: 0, n, midi: 40 + i, mute: true, heat: 1, vel: 0.8 });
        for (let f = 0; f < n; f += 128) inst.run(L, R, 0, 128);
        return x;
      });
      const values = report("palm", notes), error = Math.max(...values.map((v, i) => Math.abs(v - target[i])));
      rows.push({ error, palm, heel, edge, values });
    }
    Object.assign(String_.prototype, { hand, add });
    for (const { error, palm, heel, edge, values } of rows.sort((a, b) => a.error - b.error)) console.log(`palm ${palm} heel ${heel} edge ${edge}: DI ${values.map((v) => v.toFixed(2)).join(" ")} max error ${error.toFixed(2)} dB`);
  }
  if (job === "references") for (const mute of [false, true]) {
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

// One clock per take: measure the DI and reamp at the same contact times. A dip is the loss in
// the quietest 3 ms just before release, against the preceding sustain. Also report the edge against the trough.
const median = (all) => all.toSorted((a, b) => a - b)[all.length >> 1];
const filtered = (x, ...filters) => x.map((v) => { for (const b of filters) v = b.run(v); return v; });
const treble = (x) => filtered(x, new Biquad(rate, "high", 2000), new Biquad(rate, "low", 6000));
function touch(x, hits) {
  const top = treble(x), low = filtered(x, new Biquad(rate, "low", 500));
  const db = (y, f, ms, width) => 10 * Math.log10(energy(y, f + ms * 48, width * 48) + 1e-15);
  const dips = (y, f) => Math.min(...[-5, -4, -3, -2, -1, 0].map((k) => db(y, f, k, 3)));
  const points = hits.filter((f) => f > 48 * 30 && f + 48 * 50 < x.length);
  if (!points.length) throw new Error("no complete strokes");
  return [
    median(points.map((f) => db(x, f, -25, 10) - dips(x, f))),
    median(points.map((f) => db(top, f, 0, 10) - db(top, f, 35, 10))),
    median(points.map((f) => db(top, f, 0, 10) - dips(top, f))),
    median(points.map((f) => db(low, f, -5, 10) - db(low, f, 35, 10))),
  ].map((v) => v.toFixed(2)).join(" ");
}

// Detect rises in broadband power, not in the top band we want to measure. Keep local maxima a half-stroke apart.
function releases(x, gap) {
  const env = Array.from({ length: Math.floor(x.length / 48) - 4 }, (_, i) => energy(x, i * 48, 192));
  const floor = median(env) * 0.1, slopes = env.map((v, i) => Math.log((v + floor) / ((env[i - 4] ?? v) + floor)));
  const hits = [];
  for (let i = gap; i < env.length - gap; i++) {
    if (slopes[i] <= 0 || env[i] < floor || slopes[i] < Math.max(...slopes.slice(i - gap, i + gap))) continue;
    hits.push(i * 48);
  }
  return hits;
}
function trial(step, still, ms, keeps, scrape, count = 40, diagnose = false, kind = "black", midi = 52, mute = false) {
  const n = step * count, [L, R] = stereo(n), di = new Float32Array(n), coil = pickup(rate, RIGS[kind]);
  const inst = guitar(kind, { pan: -0.7, rig: { still, contact: ms / 1000, keeps } }).make({ rate, bpm: rate * 60 / (4 * step) });
  const add = String_.prototype.add, pluck = String_.prototype.pluck;
  let at = 0;
  String_.prototype.pluck = function (how) { pluck.call(this, { ...how, scrape: scrape * how.vel }); };
  String_.prototype.add = function (out, a, b) {
    add.call(this, out, a, b);
    for (let i = a; i < b; i++) di[at++] = coil.run(out[i]);
  };
  inst.note({ f: 0, n, midi, mute, vel: 0.85, heat: 1, tone: "tremolo", wob: 4 });
  for (let f = 0; f < n; f += 128) inst.run(L, R, f, Math.min(n, f + 128));
  String_.prototype.add = add; String_.prototype.pluck = pluck;
  const hits = Array.from({ length: count - 1 }, (_, i) => (i + 1) * step);
  if (diagnose) {
    const rise = (x) => [-2, 0, 2, 4, 6, 10, 20, 35].map((ms) => median(hits.map((f) => 10 * Math.log10(energy(x, f + 48 * ms, 192) / energy(x, f + 48 * 35, 192)))).toFixed(2)).join(" ");
    console.log(`${kind} ${midi} ${step / 48} ms keeps ${keeps}: 2–6 kHz at -2/0/2/4/6/10/20/35 ms DI ${rise(treble(di))} box ${rise(treble(L))}`);
  }
  return `DI ${touch(di, hits)} box ${touch(L, hits)}`;
}
if (job === "touch") {
  console.log("dB: dip, 2–6k attack vs +35 ms, 2–6k attack vs trough, <500 Hz continuity");
  const track = async (name) => real(resolve(`refs/techs/${name}`));
  if (roots.includes("rise")) for (const step of [2880, 3600]) for (const keeps of [0, 0.45, 0.65]) {
    console.log(trial(step, 0.05, 6, keeps, 0.35, 40, true));
    console.log(trial(step, 0.05, 6, keeps, 0.35, 40, true, "thall", 28, true));
  }
  if (roots.includes("speed")) for (const step of [2880, 3600, 4500, 4800, 5333]) for (const still of [0.01, 0.05, 0.15, 0.25]) for (const ms of [4, 6, 8]) console.log(`${step} frames ${still} ${ms}`, trial(step, still, ms, 0.45, 0.35));
  if (roots.includes("fixed")) for (const step of [3600, 24000]) for (const still of [0.08, 0.15, 0.25, 0.35]) for (const ms of [2, 4, 6]) for (const keeps of [0.25, 0.45, 0.65]) console.log(`${step / 48} ms ${still} ${ms} ${keeps}`, trial(step, still, ms, keeps, 0.35, step > 3600 ? 16 : 40));
  if (roots.includes("bm")) {
    const x = await track("bm.ogg"), hits = releases(x, 32);
    const steps = hits.slice(1).map((f, i) => f - hits[i]), step = median(steps.filter((v) => v > 0.04 * rate && v < 0.17 * rate));
    console.log("CC0 Tremolo_picking-BM.ogg: intervals ms", steps.slice(0, 30).map((v) => v / 48).join(" "));
    const stable = hits.filter((_, i) => [steps[i - 1], steps[i]].every((v) => Math.abs(v / step - 1) < 0.3));
    console.log(`CC0 ${stable.length}/${hits.length} regular, ${rate / step} Hz: ${touch(x, stable)}`);
    for (const still of [0.08, 0.15, 0.25, 0.35]) for (const ms of [2, 4, 6]) for (const keeps of [0.25, 0.45, 0.65]) console.log(`BM ${still} ${ms} ${keeps}`, trial(step, still, ms, keeps, 0.35));
  }
  if (roots.includes("scales")) {
    for (const name of ["directinput", "micamp"]) {
      const x = await track(`${name}.wav`), hits = releases(x, 220);
      const regular = hits.filter((f, i) => Math.abs((hits[i + 1] - f) / rate - 0.5) < 0.08 && Math.abs((f - hits[i - 1]) / rate - 0.5) < 0.08);
      console.log(`Guitar-TECHS P1 E major ${name} ${regular.length}/${hits.length} regular, 2 Hz: ${touch(x, regular)}`);
      if (name === "directinput") {
        const level = Math.sqrt(median(regular.map((f) => energy(x, f, 480))));
        for (const rms of [0.1, 0.2, 0.4]) {
          const cab = "black", box = new Box(rate, { cab }), amp = new Amp(rate, { ...RIGS.black, load: impedance({ cab }) }), y = x.map((v) => v * rms / level);
          for (let i = 0; i < y.length; i += 32) {
            const block = y.subarray(i, i + 32);
            amp.run(block, block.length); box.run(block, block.length);
          }
          console.log(`P1 through black at ${rms} RMS: ${touch(y, regular)}`);
        }
      }
    }
    for (const scrape of [0, 0.08, 0.2, 0.35, 0.6]) console.log(`scrape ${scrape}`, trial(rate / 2, 0.45, 4, 0.45, scrape, 20));
  }
}

// Trace the fundamental of the music law's open A2 through each take and the master.
if (job === "pitch") {
  const { song, perform } = await import("../../music/song.js"), { notes } = await import("../../music/phrase.js"), { Renderer } = await import("../../engine/render.js");
  const peak = (x, f = 110) => {
    let best = 0, at = 0;
    for (let c = -40; c <= 40; c += 2) {
      const w = 2 * Math.PI * f * 2 ** (c / 1200) / rate;
      let a = 0, b = 0;
      for (let i = 12000; i < 84000; i += 4) {
        const y = x[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * (i - 12000) / 72000));
        a += y * Math.cos(w * i); b += y * Math.sin(w * i);
      }
      if (a * a + b * b > best) { best = a * a + b * b; at = c; }
    }
    return `${at}c/${(10 * Math.log10(best / 4500 ** 2)).toFixed(1)}dB`;
  };
  const pluck = String_.prototype.pluck, run = Amp.prototype.run;
  for (const [label, change, rig, gain = 1] of [
    ["as played"], ["one take", null, { takes: 1 }], ["no stretch", { sharp: 0 }], ["no stiffness", { stiff: 0 }], ["no fret", { travel: 0 }],
    ...[8, 12, 18, 24].map((wear) => [`wear ${wear}`, null, { wear }]), ...[0.75, 0.5, 0.25].map((v) => [`volume ${v}`, null, {}, v]),
  ]) {
    const takes = new Map(), [L, R] = stereo(rate * 2);
    const x = { ...guitar("thall", { octave: 2, rig }), duck: 0, room: -60, echo: -60 };
    const made = song({ bpm: 60, key: "a minor", players: { x } }, function* () { yield { bars: 1, heat: 0.7, x: notes`1:4` }; });
    String_.prototype.pluck = function (how) {
      if (label === "as played") console.log(`f ${how.f}, palm ${how.palm}, sharp ${how.sharp}, stiffness ${how.stiff}`);
      pluck.call(this, { ...how, ...change });
    };
    Amp.prototype.run = function (block, n) {
      if (!takes.has(this)) takes.set(this, { at: 0, di: new Float64Array(L.length), out: new Float64Array(L.length) });
      const t = takes.get(this);
      for (let i = 0; i < n; i++) t.di[t.at + i] = block[i] *= gain;
      run.call(this, block, n);
      for (let i = 0; i < n; i++) t.out[t.at++] = block[i];
    };
    try { new Renderer(perform(made), made).fill(L, R); } finally { String_.prototype.pluck = pluck; Amp.prototype.run = run; }
    console.log(`${label}: ${[...takes.values()].map(({ di, out }) => `DI ${peak(di)} amp ${peak(out)}`).join("; ")}; master ${peak(L)} ${peak(R)}; left partials ${peak(L, 220)} ${peak(L, 330)}`);
  }
}
