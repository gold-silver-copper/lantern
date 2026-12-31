// node test/lab/bowed/erhu.js OTHER: this erhu and OTHER's against recordings that neither is fitted to: the test half of
// ErhuPT (CC BY, zenodo.org/records/4320991), its long notes with and without vibrato. A clip counts if it is one note: if
// its pitch, looked at in eight places, stays within one and a half semitones. It passes if it is nearer in the mean over
// all of them for every seed, and costs at most 1.1 times as much.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { distance, pitchOf, plays, real, unfolds } from "../../like.js";
import { level } from "../../level.js";

const RATE = 48000, SEEDS = [1, 2, 3, 4, 5, 6], home = resolve("refs/erhupt"), clips = join(home, "test_data/11 classes");
if (!existsSync(clips)) {
  mkdirSync(home, { recursive: true });
  const url = "https://zenodo.org/api/records/4320991/files/ErhuPT.zip/content", zip = join(home, "ErhuPT.zip");
  let answer = await fetch(url, { headers: { "User-Agent": "curl/8.7.1" } });
  if (answer.status === 429) {
    const seconds = Math.min(60, Number(answer.headers.get("retry-after")) || 15);
    await new Promise((done) => setTimeout(done, seconds * 1000));
    answer = await fetch(url, { headers: { "User-Agent": "curl/8.7.1" } });
  }
  if (!answer.ok) throw new Error(`the recordings: ${answer.status}`);
  writeFileSync(zip, new Uint8Array(await answer.arrayBuffer()));
  const { status, stderr } = spawnSync("unzip", ["-qo", zip, "test_data/11 classes/*", "-d", home]);
  if (status) throw new Error(String(stderr));
  rmSync(zip);
}
const [now, was] = await Promise.all([".", process.argv[2]].map((root) => import(pathToFileURL(resolve(root, "players/index.js")).href)));

/** Seconds until it falls away for good. */
function held(x) {
  const n = 2400, loud = Array.from({ length: Math.floor(x.length / n) }, (_, k) => Math.hypot(...x.subarray(k * n, k * n + n))), top = Math.max(...loud);
  return (Math.max(1, loud.findLastIndex((v) => v > top * 0.25)) * n) / RATE;
}
const notes = [];
for (const how of ["detache", "vibrato"]) for (const file of readdirSync(join(clips, how)).filter((f) => f.endsWith(".wav")).sort()) {
  const x = await real(join(clips, how, file)), seconds = held(x), room = seconds * RATE - 18000;
  const pitches = room < 0 ? [] : Array.from({ length: 8 }, (_, k) => pitchOf(x.subarray(Math.round((room * k) / 7)), 250, 2000)).filter(Boolean).map((f) => 69 + 12 * Math.log2(f / 440)).sort((a, b) => a - b);
  if (pitches.length < 8 || pitches[7] - pitches[0] > 1.5) { console.log(`left out ${file}: ${pitches.map((p) => p.toFixed(1)).join(" ")}`); continue; }
  notes.push({ file, how, midi: (pitches[3] + pitches[4]) / 2, seconds, total: Math.min(6, x.length / RATE + 0.1), seen: unfolds(x) });
}
for (const n of notes) n.far = [now, was].map((all) => SEEDS.map((seed) => distance(n.seen, unfolds(plays(all.erhu({ seed }), { midi: n.midi, vel: 0.7, seconds: n.seconds, total: n.total })))));
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
for (const { file, midi, far: [a, b] } of notes) console.log(`  ${file.padEnd(24)} ${midi.toFixed(1)}  now ${mean(a).toFixed(1)}  was ${mean(b).toFixed(1)}`);
for (const how of ["detache", "vibrato"]) { const some = notes.filter((n) => n.how === how); console.log(`${how}, ${some.length} notes: now ${mean(some.map((n) => mean(n.far[0]))).toFixed(2)}, was ${mean(some.map((n) => mean(n.far[1]))).toFixed(2)}`); }
const bySeed = SEEDS.map((_, s) => [0, 1].map((i) => mean(notes.map((n) => n.far[i][s]))));
console.log("by seed, now / was:", bySeed.map(([a, b]) => `${a.toFixed(2)} / ${b.toFixed(2)}`).join("   "), `  nearer in ${notes.filter(({ far: [a, b] }) => mean(a) < mean(b)).length} of ${notes.length} notes`);

const spent = [[], []], [L, R] = [new Float32Array(128), new Float32Array(128)], e = { f: 0, n: 100 * RATE, midi: 69, vel: 0.8, heat: 0.8 };
const both = [now, was].map((all) => { const inst = all.erhu().make({ rate: RATE, bpm: 120 }); inst.ready([e]); inst.note(e); return inst; });
for (let t = 0; t < 160; t++) for (const i of t & 1 ? [1, 0] : [0, 1]) { const began = performance.now(); for (let b = 0; b < 188; b++) both[i].run(L, R, 0, 128); if (t > 20) spent[i].push(performance.now() - began); }
const cost = spent.map((all) => all.sort((a, b) => a - b)[all.length >> 1]), dear = cost[0] / cost[1];
console.log(`it costs ${dear.toFixed(2)} times as much`);
for (const [who, of] of [["erhu", now.erhu()], ["muted", now.erhu({ mute: true })], ["a section", now.strings("erhu")]]) console.log(`level, ${who}: ${level(of).toFixed(1)}`);
const passes = notes.length > 0 && bySeed.every(([a, b]) => a < b) && dear <= 1.1;
console.log(passes ? "PASSES" : "DOES NOT PASS");
process.exitCode = passes ? 0 : 1;
