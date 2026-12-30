// node test/lab/baroque/check.js TREE [N]: N songs of a tree as scores. What is out of bounds,
// who never plays, how long one takes to write, and of baroque how its voices go (shakes and graces left out).
import { performance } from "node:perf_hooks";
import { parallels, sounding } from "../../../music/counterpoint.js";

const [tree = ".", N = "100"] = process.argv.slice(2), genre = "baroque", from = (path) => import(new URL(path, `file://${process.cwd()}/${tree}/`));
const { perform, write } = await from("music/song.js");
/** Whether a note was there before this beat and goes down by step after it: a suspension. */
const falls = (line, n, t) => { const next = line[line.indexOf(n) + 1]; return n.at < t - 0.01 && next && [1, 2].includes(n.midi - next.midi); };
const { default: exported } = await from(`songs/${genre}.js`);
/** What a scene is like: where in a bar notes begin, and by how much its voices step. */
const likeness = (s, x) => {
  const v = new Map(), add = (k) => v.set(k, (v.get(k) ?? 0) + 1);
  s.players.forEach((_, p) => { let last = null; for (const e of s.events) if (e.p === p && e.f >= x.f && e.f < x.f + x.n && e.midi !== undefined) { const b = s.at.findLastIndex((f) => f <= e.f + 400); add(`t${Math.round((12 * s.meter * (e.f - s.at[b])) / (s.at[b + 1] - s.at[b])) || 0}`); if (last !== null) add(`s${Math.max(-12, Math.min(12, e.midi - last))}`); last = e.midi; } });
  return v;
};
const off = (a, b) => { const dot = (x, y) => [...x].reduce((n, [k, v]) => n + v * (y.get(k) ?? 0), 0); return 1 - dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b) || 1); };
const mean = (x) => (x.reduce((a, b) => a + b, 0) / x.length).toFixed(3), life = { near: [], far: [], ends: {} };
function scened(s) {
  const all = s.sections.map((x) => likeness(s, x)).filter((v) => v.size);
  life.near.push(...all.slice(1).map((v, i) => off(v, all[i])));
  life.far.push(off(all[0], all.at(-2)));
  (life.ends[s.kind] ??= []).push(all.at(-2));
}
const [names, kinds, silent, wrong, times, voices, scenes, together] = [new Set(), {}, {}, [], [], {}, {}, {}];
for (let n = 1; n <= Number(N); n++) {
  let s, made;
  const t = performance.now();
  try { made = write(exported, `${genre}/${n}`); s = perform(made); } catch (why) { wrong.push(`${n}: ${why.stack.split("\n").slice(0, 3).join(" ")}`); continue; }
  times.push([performance.now() - t, n, s.kind]);
  names.add(s.title + s.key + s.bpm); kinds[s.kind] = (kinds[s.kind] ?? 0) + 1;
  const long = s.sounding / 48000, heats = s.sections.map((x) => x.heat), out = s.events.filter((e) => e.midi !== undefined && (e.midi < 16 || e.midi > 108));
  if (long < 62 || long > 287) wrong.push(`${n} ${s.kind}: ${long.toFixed(0)} s`);
  if (out.length) wrong.push(`${n} ${s.kind}: ${[...new Set(out.map((e) => `${s.players[e.p]} ${e.midi}`))].join(", ")}`);
  if (!heats.some((h) => h >= 0.9) || !heats.some((h) => h <= 0.4)) wrong.push(`${n} ${s.kind}: heats ${heats.join(" ")}`);
  s.players.forEach((p, i) => { if (!s.events.some((e) => e.p === i)) silent[`${s.kind} ${p}`] = (silent[`${s.kind} ${p}`] ?? 0) + 1; });
  scened(s);
  if (s.kind === "concerto") continue;
  const beat = (f) => { let b = 0; while (b + 1 < s.at.length - 1 && s.at[b + 1] <= f + 400) b++; return Math.round(12 * s.meter * (b + (f - s.at[b]) / (s.at[b + 1] - s.at[b]))) / 12; };
  const lines = s.players.map((_, p) => s.events.filter((e) => e.p === p).map((e) => ({ at: beat(e.f), long: beat(e.f + e.n) - beat(e.f), midi: e.midi })).filter((n) => n.long > 0.2)), v = (voices[s.kind] ??= { songs: 0, parallels: 0, beats: 0, clashes: 0, tritones: 0, held: 0 });
  v.songs++;
  const sceneAt = (t) => s.sections.findLast((x) => x.bar * s.meter <= t + 1e-6).name;
  for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
    for (const t of parallels(lines[i], lines[j])) { v.parallels++; const pair = `${s.kind}, ${s.players[i]} and ${s.players[j]}, ${sceneAt(t)}`; together[pair] = (together[pair] ?? 0) + 1; }
    for (let t = 0; t < s.meter * s.bars; t++) { const [a, b] = [sounding(lines[i], t), sounding(lines[j], t)]; if (a && b) { v.beats++; if ([1, 2, 6, 10, 11].includes((((a.midi - b.midi) % 12) + 12) % 12)) { v.clashes++; if (Math.abs(a.midi - b.midi) % 12 === 6) v.tritones++; else if (falls(lines[i], a, t) || falls(lines[j], b, t)) v.held++; const where = `${s.kind}, ${sceneAt(t)}`; scenes[where] = (scenes[where] ?? 0) + 1; } } }
  }
}
times.sort((a, b) => a[0] - b[0]);
console.log(`${genre}: ${JSON.stringify(kinds)}, ${names.size} names; never play: ${JSON.stringify(silent)}`);
console.log(`written in ms: median ${times[times.length >> 1][0].toFixed(0)}, slowest ${times.slice(-4).map(([t, n, k]) => `${t.toFixed(0)} (${n} ${k})`).join(", ")}`);
for (const [kind, v] of Object.entries(voices)) console.log(`${kind}: ${(v.parallels / v.songs).toFixed(1)} parallels a song, ${((100 * v.clashes) / v.beats).toFixed(1)}% of beats clash, ${((100 * v.tritones) / v.beats).toFixed(1)}% by a tritone, ${((100 * v.held) / v.beats).toFixed(1)}% held over and let down by step`);
console.log(`scene to scene ${mean(life.near)}, first to the last before the close ${mean(life.far)}; ends of songs of a kind apart: ${Object.entries(life.ends).map(([k, v]) => `${k} ${mean(v.flatMap((a, i) => v.slice(i + 1).map((b) => off(a, b))))}`).join(", ")}`);
console.log(`most of them in: ${Object.entries(scenes).sort((a, b) => b[1] - a[1]).slice(0, 16).map(([w, n]) => `${w} ${n}`).join("; ")}\nin parallel: ${Object.entries(together).sort((a, b) => b[1] - a[1]).slice(0, 16).map(([w, n]) => `${w} ${n}`).join("; ")}`);
console.log(wrong.length ? `WRONG\n${wrong.join("\n")}` : "nothing wrong");
