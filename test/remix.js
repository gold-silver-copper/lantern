// node test/remix.js SONG GENRES [SEEDS]: remixes of a song nobody has sung, as files in out/, and what can be measured of them. SONG is one of tracks.js (`made:song`, `made:drift`, `made:waltz`), or one of our own
// (`trap/2`), of which beat and key are known. With NET=1 the net takes voice and drums apart (npm install --no-save onnxruntime-web@1.31.1), else they are guessed at.
import { mkdirSync, writeFileSync } from "node:fs";
import { plain, staged } from "../engine/plain.js";
import { Renderer } from "../engine/render.js";
import { wav } from "../engine/wav.js";
import { prepared } from "../hear/on.js";
import { perform, readKey, write } from "../music/song.js";
import { GENRES, composed, genreOf, noted, rendered } from "../remix.js";
import { measure } from "./measure.js";
import * as TRACKS from "./tracks.js";

const RATE = 48000, db = (x) => 10 * Math.log10(x + 1e-12), clock = () => performance.now() / 1000;
const played = (score, song, tape = null) => { const r = new Renderer({ ...score, tape }, song), a = new Float32Array(score.frames), b = new Float32Array(score.frames); for (let f = 0; f < a.length; f += RATE) r.fill(a.subarray(f, Math.min(a.length, f + RATE)), b.subarray(f, Math.min(a.length, f + RATE))); return { l: a, r: b }; };
async function songOf(name) {
  if (name.startsWith("made:")) return { song: { song: () => TRACKS.song({ bpm: 128, bars: 64 }), drift: () => TRACKS.song({ bpm: 92, to: 99, bars: 40 }), waltz: () => TRACKS.waltz(156, 90) }[name.slice(5)]() };
  const [genre] = name.split("/"), made = write((await import(`../songs/${genre}.js`)).default, name), score = perform(made);
  return { song: played(score, made), known: score };
}
/** How loud a stretch is, dB. */
const loud = ({ l, r }, a, b) => { let s = 0; for (let i = a; i < b; i++) s += l[i] * l[i] + r[i] * r[i]; return db(s / (2 * Math.max(1, b - a))); };

const [name = "made:song", which = "all", seeds = "1"] = process.argv.slice(2), { song, known } = await songOf(name), out = `out/remix/${name.replace(/[:/]/g, "-")}`;
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/0 the song.wav`, new Uint8Array(wav([[song.l, song.r]], RATE)));
let t = clock(), parts = null;
if (process.env.NET) {
  const { net, partsOf } = await import("./net.js"), p = await partsOf(song, await net()), of = (x) => Float32Array.from(x, (y) => y * p.grain);
  parts = { voice: { l: of(p.vl), r: of(p.vr) }, drums: { l: of(p.dl), r: of(p.dr) } };
}
const apart = clock() - t, work = process.cpuUsage().user / 1e6; t = clock();
const { tape, his } = prepared(song, parts);
console.log(`==== ${name}: ${(song.l.length / RATE).toFixed(0)} s; apart in ${apart.toFixed(0)} s (${work.toFixed(0)} s of processor, all of them together), learnt in ${(clock() - t).toFixed(1)} s: ${his.bpm.toFixed(1)} BPM in ${his.meter}, tonic ${his.tonic} ${his.mode}, ${his.sung ? "somebody sings" : "nobody sings"}, ${his.tune.length} notes, sure ${Object.entries(his.sure).map(([k, x]) => `${k} ${x.toFixed(2)}`).join(", ")}`);
if (known) {
  const key = readKey(known.key), beats = known.at.slice(0, known.bars).flatMap((a, b) => Array.from({ length: known.meter }, (_, k) => a + ((known.at[b + 1] - a) * k) / known.meter)).filter((f) => f < tape.beats.at(-1)), off = beats.map((f) => Math.min(...tape.beats.map((x) => Math.abs(x - f))) / 48).sort((a, b) => a - b);
  console.log(`KNOWN ${known.bpm} BPM in ${known.meter}, ${known.key} (tonic ${key.tonic}): a beat is off by ${off[off.length >> 1].toFixed(0)} ms, nine of ten by ${off[Math.floor(0.9 * off.length)].toFixed(0)}`);
}
for (const genre of which === "all" ? GENRES : which.split(",")) for (let seed = 1; seed <= Number(seeds); seed++) try {
  t = clock();
  const all = composed(await genreOf(genre), genre, his, seed), sound = rendered(all, tape), took = clock() - t, { score, story, made } = all;
  let peak = 0; for (const side of [sound.l, sound.r]) for (const x of side) peak = Math.max(peak, Math.abs(x));
  const rows = score.sections.map((s, i) => ({ drop: story.commits[i].drop, y: loud(sound, s.f, s.f + s.n) })), blows = rows.filter((x) => x.drop).map((x) => x.y), still = Math.min(...rows.filter((x) => x.y > -45).map((x) => x.y));
  // (What of it is hers: the same score, and only those play who have her tape.)
  const p = plain(score, made), hers = new Set(score.players.map((who, i) => (["reel", "words"].includes(p.who[who][0]) ? i : -1))), own = { ...p, events: p.events.filter((e) => hers.has(e.p)) }, r = new Renderer(...staged(own, tape)), alone = { l: new Float32Array(score.frames), r: new Float32Array(score.frames) };
  for (let f = 0; f < score.frames; f += RATE) r.fill(alone.l.subarray(f, Math.min(score.frames, f + RATE)), alone.r.subarray(f, Math.min(score.frames, f + RATE)));
  const share = score.sections.map((s, i) => ({ drop: story.commits[i].drop, y: loud(alone, s.f, s.f + s.n) - rows[i].y })), m = measure(sound.l, sound.r);
  console.log(`\n-- ${genre} ${seed}: ${(score.frames / RATE).toFixed(0)} s in ${took.toFixed(0)} s, peak ${peak.toFixed(2)}; blows ${blows.map((x) => x.toFixed(1)).join(" ")} dB, the stillest ${still.toFixed(1)}; hers in the blows ${share.filter((x) => x.drop).map((x) => x.y.toFixed(1)).join(" ")} dB to all of it\n   ${noted(all, his).join("\n   ")}`);
  console.log(`   ${rows.map((x) => `${x.drop ? "+" : ""}${x.y.toFixed(0)}`).join(" ")}\n   hers ${share.map((x) => (x.drop ? "+" : "") + Math.max(-99, x.y).toFixed(0)).join(" ")}\n   ${JSON.stringify(m, (k, x) => (typeof x === "number" ? Math.round(x * 10) / 10 : x)).slice(0, 700)}`);
  writeFileSync(`${out}/${genre} ${seed}.wav`, new Uint8Array(wav([[sound.l, sound.r]], RATE)));
  writeFileSync(`${out}/${genre} ${seed}.txt`, story.commits.map((c) => `#### bar ${c.bar + 1}, ${c.bars} bars${c.drop ? ", blow" : ""}: ${c.why}\n${c.text}`).join("\n\n"));
} catch (e) { console.log(`FAILED ${name} ${genre} ${seed}: ${e.stack}`); process.exitCode = 1; }
