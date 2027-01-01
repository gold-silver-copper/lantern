// node judge/run.js ENTRY LANTERN AMENABLE SONG [SEEDS] (`2f`: two of each family of writers that ENTRY has, who take turns): what one app makes of one song in every genre it has, heard and measured. ENTRY is a folder with a remix.js at its root (or a bakeoff.js, which knows breakcore only),
// LANTERN the older Lantern the songs are of, AMENABLE the folder of the net that takes her voice and the drums apart. Into out/judge: a row for each remix (json), and the remixes.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { unlike } from "./ear.js";
import { GENRES } from "./genre.js";
import { heard, ready } from "./hear.js";
import { RATE, SONGS, songOf } from "./songs.js";

const [folder, lantern, amenable, name, seeds = "2"] = process.argv.slice(2), at = (where, file) => import(pathToFileURL(resolve(where, file))), who = basename(resolve(folder)).replace(/^one-/, ""), f = (x, d = 2) => (x === null || x === undefined ? "-" : Number(x).toFixed(d)), out = "out/judge";
mkdirSync(out, { recursive: true });
const wav = ({ l, r }) => { const b = Buffer.alloc(44 + 4 * l.length); b.write("RIFF", 0); b.writeUInt32LE(36 + 4 * l.length, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(4 * RATE, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(4 * l.length, 40); const s = (x) => Math.round(32767 * Math.max(-1, Math.min(1, x || 0))); for (let i = 0; i < l.length; i++) { b.writeInt16LE(s(l[i]), 44 + 4 * i); b.writeInt16LE(s(r[i]), 46 + 4 * i); } return b; };
const kept = (what, x) => { const file = `${out}/${what}.wav`; writeFileSync(file, wav(x)); if (spawnSync("ffmpeg", ["-v", "error", "-nostdin", "-y", "-i", file, "-b:a", "160k", `${out}/${what}.mp3`]).status === 0) rmSync(file); };
const mark = (x) => { let h = 0; for (const side of [x.l, x.r]) for (let i = 0; i < side.length; i += 97) h = (Math.imul(h, 31) + Math.round(side[i] * 1e6)) | 0; return h; };

const s = await songOf(lantern, name), other = await songOf(lantern, name === "rap" ? "heavy" : "rap"), her = ready(s, other.song);
const { net } = await at(amenable, "test/net.js"), { GRAIN, apart } = await at(amenable, "remix/parts.js"), told = await apart({ l: s.song.l.slice(), r: s.song.r.slice() }, await net()), float = (x) => Float32Array.from(x, (y) => y * GRAIN), parts = { voice: { l: float(told.vl), r: float(told.vr) }, drums: { l: float(told.dl), r: float(told.dr) } };
console.log(`SONG ${name}: "${s.title}", ${SONGS[name].says}; ${s.truth.bpm} BPM in ${s.truth.meter}, ${s.truth.key}, ${f(s.song.l.length / RATE, 0)} s; by chance another is like it by ${f(her.chance)}`);
/** What its program says of its own beats, if it does: when each begins, and how many go to one of hers. (What it calls a beat of hers may itself be three to four of hers: so that is told off by her true ones.) */
const told_ = (x) => { const [, she, each] = /she at ([\d.]+), ([\d.]+) of our beats to one of hers/.exec(x.notes ?? "") ?? []; if (!x.score?.at || !each) return null; const { at: bars, sections, meter } = x.score, beats = []; for (const part of sections) { const m = part.meter ?? meter; for (let b = part.bar; b < part.bar + part.bars; b++) if (bars[b + 1] > bars[b]) for (let k = 0; k < m; k++) beats.push((bars[b] + ((bars[b + 1] - bars[b]) * k) / m) / RATE); } return beats.length > 8 ? { at: beats, each: (Number(each) * Number(she)) / s.truth.bpm } : null; };
const rows = [], put = (row) => { const { x, ...own } = row; void x; if (own.traits) own.traits = own.traits.map((y) => Math.round(1000 * y) / 1000); rows.push({ who, song: name, ...own }); writeFileSync(`${out}/${name} ${who}.json`, JSON.stringify(rows)); };
const say = (genre, seed, h, took) => console.log(`JUDGE ${who} | ${name} | ${genre} ${seed} | on her beat ${f(h.on)} (low ${f(h.low)} high ${f(h.high)}; ${f(h.told, 0)} s told) of it cross ${h.went.cross}, double ${h.went.double}; as of old ${f(h.on0)} | key ${f(h.key)} bass ${f(h.bass)} | hers ${f(h.hers)} like ${f(h.like)}, voice whole ${f(h.whole, 0)} s, heard ${f(h.sings)}, hook ${f(h.hook)} | range ${f(h.range, 1)}, blows ${h.blows} by ${f(h.rise, 1)}, sub ${f(h.sub, 1)} | LUFS ${f(h.lufs, 1)} peak ${f(h.peak, 1)} clicks ${h.clicks} full ${h.full} hole ${f(h.hole, 1)} (any silence ${f(h.hole0, 1)}, ${h.breaths} breaths) bad ${h.bad} | ${f(h.genre)} ${genre}${h.odds ? ` (most ${Object.entries(h.odds).sort((a, b) => b[1] - a[1])[0][0]})` : ""}, strokes at ${h.pace}, she at ${f(h.speed)} | ${f(h.seconds, 0)} s in ${f(took, 0)} s`);
const entry = existsSync(resolve(folder, "remix.js")) ? "remix.js" : "bakeoff.js", all = new Map(), genres = entry === "remix.js" ? GENRES : ["breakcore"];
let remix; try { ({ remix } = await at(folder, entry)); } catch (e) { console.log(`JUDGE ${who} | FAILS TO LOAD ${e?.stack ?? e}`); put({ fails: String(e) }); process.exit(1); }
const families = seeds.endsWith("f") && existsSync(resolve(folder, "ghost/guest/remixes.js")) ? (await at(folder, "ghost/guest/remixes.js")).FAMILIES?.length ?? 1 : 1, many = Number.parseInt(seeds, 10) * families; console.log(`FAMILIES ${who}: ${families}, so ${many} seeds`);
const before = [s.song, parts.voice, parts.drums].map(mark);
for (const genre of genres) for (let seed = 1; seed <= many; seed++) {
  try {
    const t = performance.now(), x = await remix(s.song, { parts, genre, seed }), took = (performance.now() - t) / 1000;
    if (!(x?.l instanceof Float32Array) || x.l.length !== x.r?.length) throw new TypeError("it gives no two sides of sound");
    const h = heard(x, her, genre, told_(x)); all.set(`${genre}/${seed}`, { h, mark: mark(x) }); say(genre, seed, h, took); put({ seed, family: (seed - 1) % families, took, notes: String(x.notes ?? "").slice(0, 400), ...h, meant: genre }); kept(`${name} ${genre} ${seed} ${who}`, x);
  } catch (e) { console.log(`JUDGE ${who} | ${name} | ${genre} ${seed} | FAILS ${e?.stack ?? e}`); put({ meant: genre, seed, fails: String(e) }); }
}
if ([s.song, parts.voice, parts.drums].some((x, i) => mark(x) !== before[i])) { console.log(`JUDGE ${who} | ${name} | CHANGED WHAT IT WAS GIVEN`); put({ changed: true }); }
// How unlike: what it makes of her in two genres, and with two seeds.
const of = (a, b) => (all.has(a) && all.has(b) ? unlike(all.get(a).h.x, all.get(b).h.x) : null), between = genres.flatMap((g, i) => genres.slice(i + 1).map((h) => of(`${g}/1`, `${h}/1`))).filter((x) => x !== null), seeded = genres.map((g) => of(`${g}/1`, `${g}/2`)).filter((x) => x !== null);
console.log(`UNLIKE ${who} | ${name} | genres ${between.map((x) => f(x)).join(" ")} | seeds ${seeded.map((x) => f(x)).join(" ")}`); put({ between, seeded });
// The same again, and without the net.
const g = genres.at(-1);
try { const x = await remix(s.song, { parts, genre: g, seed: 1 }), same = all.get(`${g}/1`)?.mark === mark(x); console.log(`AGAIN ${who} | ${name} | ${g} 1 is the same again: ${same}`); put({ same }); } catch (e) { console.log(`AGAIN ${who} | ${name} | FAILS ${e}`); }
try { const x = await remix(s.song, { parts: null, genre: g, seed: 1 }), h = heard(x, her, g, told_(x)); say(`${g} without the net`, 1, h, 0); put({ seed: 1, ...h, bare: true, meant: g }); } catch (e) { console.log(`JUDGE ${who} | ${name} | without the net | FAILS ${e?.stack ?? e}`); put({ bare: true, fails: String(e) }); }
process.exit(0);
