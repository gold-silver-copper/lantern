// node test/guest.js LANTERN "genre n" [GENRES by commas] [SEEDS] [nonet]: a song of Lantern's, of which everything is known, as if somebody had dropped it; how well it is heard, and what becomes of it in each genre, as files and as numbers. Into out/guest.
import { mkdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { wav } from "../engine/wav.js";
import { Renderer } from "../engine/render.js";
import { prepared } from "../ear/guest.js";
import { plain, staged, told } from "../ghost/song.js";
import { perform, write } from "../music/song.js";
import { desked } from "../ghost/guest/remixes.js";
import { remix } from "../remix.js";
import { known, looks, pace, sound, unlike } from "./judge.js";

const [folder, what, genres = "trap,witch-house,dubstep,black-metal,breakcore", seeds = "1", nonet] = process.argv.slice(2), RATE = 48000, at = (file) => import(pathToFileURL(resolve(folder, file))), [genre, n] = what.split(" "), name = `${genre}-${n}`, f = (x, d = 2) => Number(x).toFixed(d);
const { default: exported } = await at(`songs/${genre}.js`), old = await at("music/song.js"), { Renderer: Old } = await at("engine/render.js"), made = old.write(exported, `${genre}/${n}`), score = old.perform(made), song = { l: new Float32Array(score.frames), r: new Float32Array(score.frames) }, player = new Old(score, made);
for (let t = 0; t < score.frames; t += RATE) player.fill(song.l.subarray(t, Math.min(score.frames, t + RATE)), song.r.subarray(t, Math.min(score.frames, t + RATE)));
mkdirSync("out/guest", { recursive: true });
const keep = (x, file) => { writeFileSync(`out/guest/${file}.wav`, new Uint8Array(wav([[x.l, x.r]], RATE))); const { status } = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", `out/guest/${file}.wav`, "-b:a", "192k", `out/guest/${file}.mp3`]); if (!status) spawnSync("rm", [`out/guest/${file}.wav`]); };
keep(song, `${name} 0 the song`);
let parts = null;
if (!nonet) { const { net } = await import("./net.js"), { GRAIN, apart } = await import("../ear/parts.js"), t = performance.now(), p = await apart({ l: song.l.slice(), r: song.r.slice() }, await net()), side = (x) => Float32Array.from(x, (y) => y * GRAIN); parts = { voice: { l: side(p.vl), r: side(p.vr) }, drums: { l: side(p.dl), r: side(p.dr) } }; console.log(`NET ${name}: ${f((performance.now() - t) / 1000, 0)} s`); }

// ---- How it is heard ----
const t0 = performance.now(), ready = prepared(song, parts), { heard, tape, who } = ready, own = [...heard.beats], beats = Array.from({ length: score.bars }, (_, b) => Array.from({ length: score.meter }, (_, k) => score.at[b] + ((score.at[b + 1] - score.at[b]) * k) / score.meter)).flat(), nearest = (x) => own.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)), off = beats.map((x) => Math.abs(nearest(x) - x) / 48).sort((a, b) => a - b);
console.log(`HEARD ${name}: ${f(heard.bpm, 1)} BPM, it is ${score.bpm} in ${score.meter}; beats off by ${f(off[off.length >> 1], 0)} ms, 90 % within ${f(off[Math.floor(0.9 * off.length)], 0)}; key ${heard.key.tonic} ${heard.key.mode}, it is ${made.key}; somebody sings ${f(heard.somebody)}, ${who.heard.voice.length} notes; gains ${JSON.stringify(Object.fromEntries(Object.entries(heard.gains).map(([k, x]) => [k, Number(f(x))])))}; ${f((performance.now() - t0) / 1000, 0)} s`);
{ const steps = new Map(); for (const [, b, d] of who.heard.voice) steps.set(d, (steps.get(d) ?? 0) + b); console.log(`TUNE ${name}: steps ${[...steps].sort((a, b) => a[0] - b[0]).map(([d, b]) => `${d}:${f(b, 0)}`).join(" ")}; chords ${who.chords.slice(0, 32).join(" ")}; places ${JSON.stringify(who.places)}`); }
/** Whether her tape lies on our beat: where in an eighth most of it begins. */
async function phase(genre, each, bpm, key) {
  const { default: own } = await import(`../songs/${genre}.js`), made = write(() => told(genre, { title: "x", guest: who, commits: [{ bars: 8, bar: 0, why: "x", text: `const bpm = ${bpm}\nconst key = "${key}"\nconst all = song.all.play(song.hook(0, 8))` }] }, desked(own.usual)), "x/1"), s = plain(made, perform(made)), r = new Renderer(...staged(s, tape)), len = s.sounding, l = new Float32Array(len), x = new Float32Array(len); r.fill(l, x);
  const step = 96, e = new Float32Array(Math.floor(len / step)); let low = 0; for (let t = 0; t < e.length; t++) { let a = 0; for (let i = t * step; i < (t + 1) * step; i++) { const y = l[i] + x[i], h = y - low; low = y; a += h * h; } e[t] = Math.log1p(1e4 * a); }
  const eighth = (30 * RATE) / bpm / step, sums = new Float64Array(40), many = new Float64Array(40); for (let t = 2; t < e.length; t++) { const k = Math.floor(40 * ((t / eighth) % 1)); sums[k] += Math.max(0, e[t] - Math.max(e[t - 1], e[t - 2])); many[k]++; }
  const mean = sums.map((x, k) => x / Math.max(1, many[k])), top = mean.indexOf(Math.max(...mean)), all = mean.reduce((a, b) => a + b) / 40; return `most begins ${f(((top > 20 ? top - 40 : top) / 40) * (30000 / bpm), 0)} ms from our eighths, ${f(mean[top] / all, 1)} times as much as elsewhere`;
}
// ---- What becomes of it ----
const song_ = looks(song), lay = new Map();
for (const g of genres.split(",")) for (let seed = 1; seed <= Number(seeds); seed++) {
  const t = performance.now();
  try {
    const x = await remix(song, { parts, genre: g, seed, ready }), took = (performance.now() - t) / 1000, s = sound(x), look = looks(x), k = known(look, song_), b = pace(x), [, bpm, key, each] = /: ([\d.]+) BPM in ([^,]+), .*?, ([\d.]+) of our/.exec(x.notes);
    console.log(`REMIX ${name} ${g} ${seed}: ${f(s.seconds, 0)} s in ${f(took, 0)}; like her ${f(k.like)} (best ${f(k.top)}); sure of its pace ${f(b.sure)} at ${f(b.bpm, 0)}; loud ${f(s.loud, 1)}, peak ${f(s.peak, 1)}, range ${f(s.range, 1)}; clicks ${s.clicks}, hole ${f(s.hole, 1)}, bad ${s.bad}; ${await phase(g, Number(each), Number(bpm), key)}\n  ${x.notes.replaceAll("\n", "\n  ")}`);
    const levels = x.program.map((c, i, all) => { const a = Math.round((x.l.length * c.bar) / (all.at(-1).bar + all.at(-1).bars)), z = Math.round((x.l.length * (c.bar + c.bars)) / (all.at(-1).bar + all.at(-1).bars)); let e = 0; for (let i = a; i < z; i += 3) e += x.l[i] ** 2 + x.r[i] ** 2; return `${c.drop ? "+" : ""}${f(10 * Math.log10(e / (2 * (z - a) / 3) + 1e-9), 0)}`; }); console.log(`  levels ${levels.join(" ")}`);
    for (const [other, y] of lay) console.log(`  unlike ${other}: ${f(unlike(look, y))}`); lay.set(`${g} ${seed}`, look);
    keep(x, `${name} ${g} ${seed}`); writeFileSync(`out/guest/${name} ${g} ${seed}.txt`, x.program.map((c) => `==== ${c.bars} bars${c.drop ? ", DROP" : ""}: ${c.why}\n${c.text}`).join("\n\n"));
  } catch (e) { console.log(`FAILS ${name} ${g} ${seed}: ${e.stack.split("\n").slice(0, 5).join(" | ")}`); process.exitCode = 1; }
}
process.exit();
