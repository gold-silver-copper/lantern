// What is heard as a genre where somebody's own song lies over it? A remix is band and guest at once, and genre.js learnt from bands alone.
//   node judge/over.js LANTERN GENRE [MANY]   our own songs of GENRE, each bare and with each song of songs.js laid over it, in its time: once her voice alone, once all of her; measured, into out/over-GENRE.json
//   node judge/over.js told FOLDER            what was measured, all genres together: how often genre.js is right about it (the control), and how often who has learnt from it, of songs and guests he does not know: judge/genres-over.json
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { loudness, strokes } from "./ear.js";
import { GENRES, taught, traits } from "./genre.js";
import { RATE, SONGS, songOf } from "./songs.js";

/** From how many of a hundred right a genre counts as told. Written down before anything was measured. */
const ENOUGH = 0.75;
const [folder, genre, many = "12"] = process.argv.slice(2), most = (p) => Object.entries(p).sort((a, b) => b[1] - a[1])[0][0];
if (folder === "told") {
  const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /^over-.*\.json$/.test(e.name) ? [join(dir, e.name)] : [])), rows = files(genre).flatMap((x) => JSON.parse(readFileSync(x, "utf8"))), own = JSON.parse(readFileSync(new URL("./genres.json", import.meta.url), "utf8")), old = new Map(), fresh = new Map();
  const has = new Set(rows.map((r) => r.genre)), missing = GENRES.filter((g) => !has.has(g)); if (missing.length) throw new Error(`nothing was measured of ${missing.join(", ")}`);
  for (const r of rows) {
    // Neither may know the song he is asked about, and the new one not the guest either.
    const a = `${r.genre} ${r.n}`; if (!old.has(a)) old.set(a, taught(own.filter((x) => x.genre !== r.genre || x.n !== r.n))); r.old = most(old.get(a)(r.traits));
    const b = `${r.i % 4} ${r.over}`; if (!fresh.has(b)) fresh.set(b, taught(rows.filter((x) => x.i % 4 !== r.i % 4 && (r.over === null || x.over !== r.over)))); r.fresh = most(fresh.get(b)(r.traits));
  }
  const share = (x, k) => (x.length ? x.filter((r) => r[k] === r.genre).length / x.length : 0), pc = (x) => `${Math.round(100 * x)} %`, told = {};
  for (const [k, says] of [["old", "AS IT WAS (learnt from bands alone)"], ["fresh", "LEARNT WITH GUESTS"]]) { console.log(`\n${says}`); for (const g of GENRES) { const x = rows.filter((r) => r.genre === g), as = {}; for (const r of x) if (r.over && r[k] !== g) as[r[k]] = (as[r[k]] ?? 0) + 1; console.log(`${g.padEnd(12)} bare ${pc(share(x.filter((r) => !r.over), k))} | her voice over it ${pc(share(x.filter((r) => r.kind === "voice"), k))} | all of her over it ${pc(share(x.filter((r) => r.kind === "song"), k))} | else heard as ${JSON.stringify(as)} | by guest ${Object.keys(SONGS).map((s) => `${s} ${pc(share(x.filter((r) => r.over === s), k))}`).join(", ")}`); if (k === "fresh") told[g] = share(x.filter((r) => r.over), k); } }
  console.log(`\nTOLD from ${pc(ENOUGH)}: ${GENRES.map((g) => `${g} ${pc(told[g])}${told[g] >= ENOUGH ? "" : " NOT JUDGED"}`).join(", ")}; ${rows.length} measured`);
  writeFileSync(new URL("./genres-over.json", import.meta.url), `{"told":${JSON.stringify(Object.fromEntries(GENRES.map((g) => [g, told[g] >= ENOUGH])))},"right":${JSON.stringify(told)},"rows":[\n${rows.map(({ genre, n, i, over, kind, traits }) => JSON.stringify({ genre, n, i, over, kind, traits })).join(",\n")}\n]}\n`);
  process.exit(0);
}
const { Renderer } = await import("../engine/render.js"), { perform, write } = await import("../music/song.js"), { default: song } = await import(`../songs/${genre}.js`), LONG = 90 * RATE, guests = [], rows = [];
for (const name of Object.keys(SONGS)) { const s = await songOf(folder, name); guests.push({ name, kind: "song", x: s.song, truth: s.truth }); if (s.voice) guests.push({ name, kind: "voice", x: s.voice, truth: s.truth }); }
for (const g of guests) g.loud = loudness(g.x).lufs;
const measured = (x) => traits(strokes(x), loudness(x).each).map((y) => Math.round(1000 * y) / 1000);
for (let i = 0; i < Number(many); i++) {
  const n = i < 2 ? i + 1 : song.many + 1 + i * 7, made = write(song, `${genre}/${n}`), score = perform(made), it = new Renderer(score, made), long = Math.min(score.sounding, LONG), l = new Float32Array(long), r = new Float32Array(long);
  for (let f = 0; f < long; f += RATE) it.fill(l.subarray(f, Math.min(long, f + RATE)), r.subarray(f, Math.min(long, f + RATE)));
  const own = loudness({ l, r }).lufs; rows.push({ genre, n, i, over: null, kind: "bare", traits: measured({ l, r }) });
  for (const [j, g] of guests.entries()) {
    // She goes at whatever speed is nearest to her own at which her beats fall with the band's, from the first beat of one of her sections; and is as loud as it, or 3 or 6 dB softer.
    const { beats, bpm, sections } = g.truth, k = [1 / 2, 2 / 3, 3 / 4, 1, 4 / 3, 3 / 2, 2].map((m) => score.bpm / (bpm * m)).sort((a, b) => Math.abs(Math.log(a)) - Math.abs(Math.log(b)))[0], from = sections[(i + j) % sections.length].from * RATE, gain = 10 ** ((own - g.loud - [0, 3, 6][(i + j) % 3]) / 20), a = l.slice(), b = r.slice(), end = Math.min(g.x.l.length, beats.at(-1) * RATE);
    for (let t = 0; t < long; t++) { const p = (from + t * k) % (end - 1), q = Math.floor(p), w = p - q; a[t] = Math.tanh(0.7 * (a[t] + gain * (g.x.l[q] * (1 - w) + g.x.l[q + 1] * w))); b[t] = Math.tanh(0.7 * (b[t] + gain * (g.x.r[q] * (1 - w) + g.x.r[q + 1] * w))); }
    rows.push({ genre, n, i, over: g.name, kind: g.kind, traits: measured({ l: a, r: b }) });
  }
  console.log(`${genre} ${n}: ${score.bpm} BPM, ${guests.length} guests`);
}
mkdirSync("out", { recursive: true }); writeFileSync(`out/over-${genre}.json`, JSON.stringify(rows)); console.log(`${rows.length} measured`); process.exit(0);
