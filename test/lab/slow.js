// A song on a slow machine, by the rules of engine/worker.js.
//   node test/lab/slow.js trace FILE GENRE FROM TO     what every step of it costs here: each piece of what is made ahead, each chunk of sound
//   node test/lab/slow.js rules FILE,FILE ...        when a song may be heard, by other rules: gaps and waiting beside each other
//   node test/lab/slow.js say OLD,OLD NEW,NEW          both told as if a machine were so many times slower: when it can be heard, and where nothing is left to hear
import { readFileSync, writeFileSync } from "node:fs";
import { Renderer } from "../../engine/render.js";
import { perform, write } from "../../music/song.js";

const RATE = 48000, CHUNK = 2400, BLOCK = 128, AHEAD = 6, READY = 0.5, START = 10;
const [what, ...more] = process.argv.slice(2), timed = (f) => { const t = performance.now(), it = f(); return [performance.now() - t, it]; };

/** Everything is made just before it is needed, and timed by itself: `jobs` as `{ at, first, steps }`, `chunks`, and what comes before any sound. */
function traced(exported, seed) {
  const [writing, made] = timed(() => write(exported, seed)), [performing, score] = timed(() => perform(made)), [building, player] = timed(() => new Renderer(score, made));
  const jobs = [], chunks = [], L = new Float32Array(CHUNK), R = new Float32Array(CHUNK);
  const makes = (all, first, to) => { while (all[0]?.at < to) { const at = all[0].at, steps = []; for (let left = true; left;) { const [ms, it] = timed(() => all[0].make()); steps.push(ms); left = it; } all.shift(); jobs.push({ at, first, steps }); } };
  while (!player.over) {
    makes(player.first, true, player.at + CHUNK + BLOCK); makes(player.later, false, player.at + CHUNK + BLOCK);
    chunks.push(timed(() => player.fill(L, R))[0]);
  }
  return { before: writing + performing + building, jobs, chunks };
}

/** The same steps on a machine `slower` times as slow: seconds until it is heard, seconds of nothing in the first ten and after them, and the least that was in hand after them. */
function played({ before, jobs, chunks }, slower, { share = 0, most = AHEAD, front = 0 } = {}) {
  const waiting = [true, false].map((first) => jobs.filter((j) => j.first === first).map((j) => ({ at: j.at, steps: [...j.steps] }))), [firsts, laters] = waiting;
  let [t, hand, heard, ready, early, late, least] = [0, 0, 0, null, 0, 0, AHEAD];
  // (`share`: so much of the time it has worked for its sound has to be in hand, up to `most` seconds. `front`: what is needed so soon is made before anybody hears a thing.)
  const began = (before * slower) / 1000, enough = () => hand >= Math.min(most, Math.max(READY, share * (t - began))) && (!front || !firsts.concat(laters).some((j) => j.at < front * RATE));
  const goes = (seconds, given = 0) => {
    t += seconds;
    if (ready !== null) {
      const had = Math.min(hand, seconds), missing = seconds - had;
      if (heard < START) early += missing; else late += missing;
      heard += had; hand -= had;
      if (heard >= START) least = Math.min(least, hand);
    }
    hand += given;
    if (ready === null && enough()) ready = t;
  };
  const step = (all) => { const ms = all[0].steps.shift(); if (!all[0].steps.length) all.shift(); return (ms * slower) / 1000; };
  goes((before * slower) / 1000);
  for (let k = 0; k < chunks.length;) {
    if (front && ready === null && hand >= READY && !enough()) { goes(step(firsts[0]?.at < front * RATE ? firsts : laters)); continue; }
    if (hand >= AHEAD) {
      const [a, b] = [firsts[0], laters[0]];
      if (a || b) goes(step(a && (!b || a.at <= b.at) ? firsts : laters)); else goes(CHUNK / RATE);
      continue;
    }
    const to = (k + 1) * CHUNK + BLOCK;
    if (firsts[0]?.at < to) { goes(step(firsts)); continue; }
    // (What has not been made by then is made as it is struck.)
    let ms = chunks[k++];
    while (laters[0]?.at < to) { ms += laters[0].steps.reduce((a, b) => a + b, 0); laters.shift(); }
    goes((ms * slower) / 1000, CHUNK / RATE);
  }
  return { ready, early, late, least };
}
/** The slowest machine, to a tenth, on which nothing is missing: at all, and after the first ten seconds. */
const bears = (trace, which) => { let [low, high] = [0, 64]; while (high - low > 0.1) { const mid = (low + high) / 2, it = played(trace, mid); if (which.every((w) => it[w] < 1e-6)) low = mid; else high = mid; } return low; };

const median = (all) => all.toSorted((a, b) => a - b)[all.length >> 1], sum = (all) => all.reduce((a, b) => a + b, 0);
if (what === "trace") {
  const [file, genre, from, to] = more, { default: exported } = await import(`../../songs/${genre}.js`), out = {};
  // (One that is not counted: a machine that has just been started compiles.)
  traced(exported, `${genre}/300`);
  for (let n = Number(from); n <= Number(to); n++) out[`${genre} ${n}`] = traced(exported, `${genre}/${n}`);
  writeFileSync(file, JSON.stringify(out));
} else {
  // (Of two times the same step was done the quicker: the other had company.)
  const best = (names) => { const [a, b] = names.split(",").map((f) => JSON.parse(readFileSync(f, "utf8"))), least = (x, y) => x.map((v, i) => Math.min(v, y[i])); return Object.fromEntries(Object.entries(a).map(([song, x]) => { const y = b[song]; if (x.chunks.length !== y.chunks.length || x.jobs.length !== y.jobs.length) throw new Error(`${song}: two traces of it are not alike`); return [song, { before: Math.min(x.before, y.before), chunks: least(x.chunks, y.chunks), jobs: x.jobs.map((j, i) => ({ ...j, steps: j.steps.length === y.jobs[i].steps.length ? least(j.steps, y.jobs[i].steps) : j.steps })) }]; })); };
  if (what === "rules") {
    const songs = more.flatMap((names) => Object.entries(best(names))), rules = { "as it is": {}, "share 1/4": { share: 0.25 }, "share 1/2": { share: 0.5 }, "share 1": { share: 1 }, "share 1/2, most 2": { share: 0.5, most: 2 }, "share 1, most 2": { share: 1, most: 2 }, "share 1, most 3": { share: 1, most: 3 }, "front 2": { front: 2 }, "front 4": { front: 4 } };
    for (const [name, rule] of Object.entries(rules)) console.log(`   ${name.padEnd(18)} ${[1, 2, 4, 5, 6, 8].map((slower) => { const them = songs.map(([, x]) => played(x, slower, rule)), waits = them.map((x) => x.ready); return `${slower}x: ${them.filter((x) => x.early > 0.001).length} gaps, heard ${median(waits).toFixed(1)}/${Math.max(...waits).toFixed(1)}`; }).join(" | ")}`);
    process.exit(0);
  }
  const sides = more.map(best), names = ["old", "new"];
  for (const [i, side] of sides.entries()) {
    const all = Object.entries(side), tell = (f, digits = 1) => { const x = all.map(([, trace]) => f(trace)); return `${median(x).toFixed(digits)} (${Math.min(...x).toFixed(digits)} to ${Math.max(...x).toFixed(digits)})`; };
    const second = (trace) => Math.max(...trace.chunks.map((_, k) => sum(trace.chunks.slice(k, k + 20)))), six = (trace) => { const each = [...trace.chunks]; for (const j of trace.jobs) each[Math.min(each.length - 1, Math.max(0, Math.floor(j.at / CHUNK)))] += sum(j.steps); let [now, most] = [0, 0]; each.forEach((v, k) => { now += v - (each[k - 120] ?? 0); if (k >= 200) most = Math.max(most, now); }); return most / 6; };
    console.log(`== ${names[i]}, ${all.length} songs`);
    console.log(`   before any sound ${tell((x) => x.before, 0)} ms; made ahead ${tell((x) => sum(x.jobs.flatMap((j) => j.steps)), 0)} ms, its longest step ${tell((x) => Math.max(0, ...x.jobs.flatMap((j) => j.steps)), 0)}, needed in the first ten seconds ${tell((x) => sum(x.jobs.filter((j) => j.at < START * RATE).flatMap((j) => j.steps)), 0)}`);
    console.log(`   sound alone, heaviest second ${tell(second, 0)} ms; with all that is made for it, heaviest six seconds after the first ten ${tell(six, 0)} ms a second`);
    console.log(`   bears a machine so many times slower: without any gap ${tell((x) => bears(x, ["early", "late"]))}; without one after ten seconds ${tell((x) => bears(x, ["late"]))}`);
    for (const slower of [2, 4, 6, 8, 10]) { const them = all.map(([song, x]) => [song, played(x, slower)]), bad = (w) => them.filter(([, x]) => x[w] > 0.001); console.log(`   ${String(slower).padStart(2)} times: heard after ${median(them.map(([, x]) => x.ready)).toFixed(1)} s (at most ${Math.max(...them.map(([, x]) => x.ready)).toFixed(1)}); gaps at the start in ${bad("early").length}, later in ${bad("late").length}; least in hand later ${median(them.map(([, x]) => x.least)).toFixed(1)} s (${Math.min(...them.map(([, x]) => x.least)).toFixed(1)})${bad("late").length ? `: ${bad("late").map(([song, x]) => `${song.split(" ").at(-1)} ${x.late.toFixed(1)} s`).join(", ")}` : ""}`); }
  }
  const [a, b] = sides, songs = Object.keys(a);
  console.log(`== the same number, old and new, without a gap after ten seconds: ${songs.map((s) => `${s.split(" ").at(-1)} ${bears(a[s], ["late"]).toFixed(1)}/${bears(b[s], ["late"]).toFixed(1)}`).join(", ")}`);
}
