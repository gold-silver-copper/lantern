// node test/lab/floor.js GENRE. Check out origin/main at ../was and the repaired LR4 desk at ../lr4 (6df1e89).
// --bass compares one pole at both stages to one on the master alone. Isolate each bass in its busiest 12 s.
// Hypothesis: the one pole keeps main's transient energy and avoids reversal at the cost of more low side.
// LR4 may move energy past 5 ms. Reject any filter reversing a hard-left sine by more than 1 dB.
// For Butterworth, y = (warped frequency / warped corner)²: right/left power is (1+2y)/(1-2y+4y²),
// maximal at y = (√3-1)/2, about 3.33 dB. The numerical sweep below measures the actual filters.
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { Biquad, Floor } from "../../../lr4/players/dsp.js";

const genre = process.argv[2], bass = process.argv.includes("--bass"), rate = 48000, versions = bass ? ["one", "master"] : ["main", "floor", "one", "two"];
if (!["dubstep", "trap", "witchstep", "black-metal"].includes(genre)) throw new Error("name a genre");
const db = (p) => 10 * Math.log10(Math.max(1e-14, p));
const low = (hz) => {
  const a = new Biquad(rate, "low", hz, 0.541), b = new Biquad(rate, "low", hz, 1.307);
  return (x) => b.run(a.run(x));
};
function crossover(version, hz) {
  const mid = { run: (x) => x };
  if (version === "master" && hz !== 110) return { mid, side: mid };
  if (version === "floor") return new Floor(rate, hz);
  if (version === "main" && hz === 110) {
    const a = new Biquad(rate, "high", hz, 0.541), b = new Biquad(rate, "high", hz, 1.307);
    return { mid, side: { run: (x) => b.run(a.run(x)) } };
  }
  if (version === "two" || version === "main") return { mid, side: new Biquad(rate, "high", hz, version === "two" ? Math.SQRT1_2 : 0.7) };
  const g = Math.tan(Math.PI * hz / rate), gain = 1 / (1 + g);
  let z = 0;
  return { mid, side: { run(x) { const y = (x - z) * gain; z += 2 * g * y; return y; } } };
}

// Use exactly the same repaired transport and sends for the three candidates. Replace only their three filters.
let version;
globalThis.crossover = (hz) => crossover(version, hz);
registerHooks({
  load(url, context, next) {
    if (!/\/lr4\/(engine\/render|players\/bass)\.js$/.test(url)) return next(url, context);
    const text = readFileSync(new URL(url), "utf8"), source = text.replaceAll("new Floor(rate, ", "globalThis.crossover(");
    if (source === text) throw new Error(`no crossover in ${url}`);
    return { source, format: "module", shortCircuit: true };
  },
});

/** Evaluate the left and right impulse responses at 1 Hz intervals, below any compression. */
function reversal(hz, cascade = false) {
  const { mid, side } = crossover(version, hz), desk = cascade ? crossover(version, 110) : null, n = rate / 10, L = new Float64Array(n), R = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = mid.run(+(i === 0)), b = side.run(+(i === 0)), y = desk ? desk.side.run(b) : b;
    L[i] = a + y; R[i] = a - y;
  }
  let worst = 0, at = 0;
  for (let f = 30; f <= 1000; f++) {
    const w = 2 * Math.PI * f / rate, c = Math.cos(w), s = Math.sin(w);
    let a = 1, b = 0, x = 0, y = 0, u = 0, v = 0;
    for (let i = 0; i < n; i++) {
      x += a * L[i]; y += b * L[i]; u += a * R[i]; v += b * R[i];
      const t = a * c - b * s; b = b * c + a * s; a = t;
    }
    const off = db(u * u + v * v) - db(x * x + y * y);
    if (off > worst) { worst = off; at = f; }
  }
  return `${hz}: ${worst.toFixed(2)} dB${at ? ` at ${at} Hz` : ""}`;
}

/** Measure aligned attacks before and after the master, not before and after its lookahead delay. */
function analyse([L, R], attacks) {
  let peak = 0, energy = 0, early = 0, total = 0;
  for (let i = 0; i < L.length; i++) {
    energy += L[i] ** 2 + R[i] ** 2;
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  for (const at of attacks) for (let i = at; i < at + 1440; i++) {
    const p = L[i] ** 2 + R[i] ** 2;
    if (i < at + 240) early += p;
    total += p;
  }
  const width = (hz) => {
    const mid = low(hz), side = low(hz);
    let a = 0, b = 0;
    for (let i = 0; i < L.length; i++) { a += mid(L[i] + R[i]) ** 2; b += side(L[i] - R[i]) ** 2; }
    return db(b / a);
  };
  return { peak: db(peak ** 2), crest: db(peak ** 2 * 2 * L.length / energy),
    ...(attacks.length && { e5: db(early / (480 * attacks.length)), e30: db(total / (2880 * attacks.length)) }),
    w110: width(110), w170: width(170), w250: width(250) };
}
const fmt = (x) => x.toFixed(2);
const median = (xs) => { const a = xs.toSorted((x, y) => x - y); return (a[(a.length - 1) >> 1] + a[a.length >> 1]) / 2; };
const rows = [];
for (version of versions) {
  const root = version === "main" ? "../../../was/" : "../../../lr4/";
  const { Renderer } = await import(`${root}engine/render.js`), { perform, write } = await import(`${root}music/song.js`);
  const { default: writer } = await import(`${root}songs/${genre}.js`), { asked } = await import(`${root}players/dsp.js`);
  console.log(version, "worst reversal (master, reese, wobble):", [110, 150, 170].map((hz) => reversal(hz)).join(", "));
  if (bass) console.log(version, "stacked with master:", [150, 170].map((hz) => reversal(hz, true)).join(", "));
  for (let i = 1; i <= 6; i++) {
    const seed = `${genre}/${i}`, made = write(writer, seed), score = perform(made), length = 12 * rate;
    const kick = (e) => ["kick", "bass"].includes(e.hit), sub = (e) => asked.get(made.players[score.players[e.p]].make)?.name === "sub808";
    const count = (s) => score.events.filter((e) => kick(e) && e.f >= s.f && e.f < s.f + length).length;
    const scenes = score.sections.filter((s) => s.f + length <= score.sounding);
    const loud = scenes.toSorted((a, b) => count(b) - count(a) || b.heat - a.heat)[0].f;
    const stems = bass ? ["wobble", "reese"].map((part) => [part, score.events.filter((e) => asked.get(made.players[score.players[e.p]].make)?.name === part)])
      : [["mix", score.events], ["kick", score.events.filter(kick)], ["808", score.events.filter(sub)]];
    for (const [part, events] of stems) {
      // Where a bass plays most, including a single note held through much of the passage.
      const busy = (s) => events.reduce((v, e) => v + Math.max(0, Math.min(e.f + e.n, s.f + length) - Math.max(s.f, e.f)), 0);
      const start = bass ? scenes.toSorted((a, b) => busy(b) - busy(a))[0].f : loud;
      if (!events.some((e) => e.f + e.n > start && e.f < start + length)) continue;
      const d = new Renderer({ ...score, events }, made, start), master = d.master, run = master.run.bind(master);
      const pair = () => [new Float32Array(length), new Float32Array(length)], before = pair(), after = pair();
      let worst = 1, work = 0, blocks = 0;
      master.run = (L, R, n) => {
        const at = d.at - start;
        for (let j = Math.max(0, -at); j < n && at + j < length; j++) { before[0][at + j] = L[j]; before[1][at + j] = R[j]; }
        run(L, R, n);
        if (at >= 0 && at < length) { worst = Math.min(worst, master.now); work -= 2 * db(master.now); blocks++; }
      };
      d.fill(...after);
      const attacks = events.filter(kick).map((e) => e.f - start).filter((t) => t >= 0 && t + 1440 <= length);
      const pre = analyse(before, attacks), post = analyse(after, attacks), limit = { avgGR: work / blocks, maxGR: -2 * db(worst) };
      const metrics = Object.entries(post).map(([k, v]) => `${k} ${fmt(pre[k])}/${fmt(v)}`);
      console.log(seed, version, part, `@${fmt(start / rate)}s`, `${attacks.length} kicks`, ...metrics, `GR mean/max ${fmt(limit.avgGR)}/${fmt(limit.maxGR)}`);
      rows.push({ version, part, seed, values: { ...post, ...limit } });
    }
  }
}
console.log("All dB. Above pre/post, energy normalized per kick and sample, widths side/mid, limiter reduction sampled each block. Below median post and paired change from the first version.");
for (const part of new Set(rows.map((r) => r.part))) for (const v of versions) {
  const group = rows.filter((r) => r.part === part && r.version === v);
  if (!group.length) continue;
  const base = rows.filter((r) => r.part === part && r.version === versions[0]);
  console.log(genre, part, v, ...Object.keys(group[0].values).map((k) => {
    const values = group.map((r) => r.values[k]), delta = group.map((r) => r.values[k] - base.find((b) => b.seed === r.seed).values[k]);
    return `${k} ${fmt(median(values))} (${fmt(median(delta))})`;
  }));
}
