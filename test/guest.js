// node test/guest.js LANTERN "genre n" (or "genre n~0.04": its pace wanders by so much) [GENRES by commas] [SEEDS] [nonet] (APART=1: each remix also without her and without us): a song of Lantern's, of which everything is known, as if somebody had dropped it; how well it is heard, and what becomes of it in each genre, as files and as numbers. Into out/guest.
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

const [folder, what, genres = "trap,witch-house,dubstep,black-metal,breakcore", seeds = "1", nonet] = process.argv.slice(2), RATE = 48000, at = (file) => import(pathToFileURL(resolve(folder, file))), [genre, n] = what.split("~")[0].split(" "), wanders = Number(what.split("~")[1] ?? 0), name = `${genre}-${n}${wanders ? " wandering" : ""}`, f = (x, d = 2) => Number(x).toFixed(d);
const { default: exported } = await at(`songs/${genre}.js`), old = await at("music/song.js"), { Renderer: Old } = await at("engine/render.js"), own_ = old.write(exported, `${genre}/${n}`), made = !wanders ? own_ : { ...own_, *form(...all) { let k = 0; for (const s of own_.form(...all)) { const p = [s.pace ?? 1].flat(), a = 1 + wanders * (k % 2 ? 1 : -1); k++; yield { ...s, pace: [p[0] * a, p.at(-1) * (2 - a)] }; } } }, score = old.perform(made), song = { l: new Float32Array(score.frames), r: new Float32Array(score.frames) }, player = new Old(score, made);
for (let t = 0; t < score.frames; t += RATE) player.fill(song.l.subarray(t, Math.min(score.frames, t + RATE)), song.r.subarray(t, Math.min(score.frames, t + RATE)));
mkdirSync("out/guest", { recursive: true });
const keep = (x, file) => { writeFileSync(`out/guest/${file}.wav`, new Uint8Array(wav([[x.l, x.r]], RATE))); const { status } = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", `out/guest/${file}.wav`, "-b:a", "192k", `out/guest/${file}.mp3`]); if (!status) spawnSync("rm", [`out/guest/${file}.wav`]); };
keep(song, `${name} 0 the song`);
let parts = null;
if (!nonet) { const { net } = await import("./net.js"), { GRAIN, apart } = await import("../ear/parts.js"), t = performance.now(), p = await apart({ l: song.l.slice(), r: song.r.slice() }, await net()), side = (x) => Float32Array.from(x, (y) => y * GRAIN); parts = { voice: { l: side(p.vl), r: side(p.vr) }, drums: { l: side(p.dl), r: side(p.dr) } }; console.log(`NET ${name}: ${f((performance.now() - t) / 1000, 0)} s`); }

// ---- How it is heard ----
const t0 = performance.now(), ready = prepared(song, parts), { heard, tape, who } = ready, own = [...heard.beats], off0 = score.at.length ? await (async () => { const { cleaned } = await import("../ear/listen.js"), copy = { l: song.l.slice(), r: song.r.slice() }, work = cleaned(copy); let now; do now = work.next(); while (!now.done); return now.value.l.byteOffset / 4; })() : 0;
/** Where a frame of the song is on the grid that was heard, in beats from its first bar; and how far, in ms, each true bar is from one of that grid. */
const place = (x) => { let k = own.findLastIndex((b) => b <= x); k = Math.max(0, Math.min(own.length - 2, k)); return k - heard.first + (x - own[k]) / (own[k + 1] - own[k]); }, ms = (beats) => (beats * 60000) / heard.bpm;
const bars = Array.from({ length: score.bars }, (_, b) => score.at[b] - off0).filter((x) => x > own[0] && x < own.at(-1)), lies = bars.map((x) => { const p = place(x); return ms(p - 4 * Math.round(p / 4)); }), sorted = lies.map(Math.abs).sort((a, b) => a - b), part = (q) => f(sorted[Math.floor(q * (sorted.length - 1))] ?? 0, 0);
console.log(`HEARD ${name}: ${f(heard.bpm, 1)} BPM, it is ${score.bpm} in ${score.meter}; its bars lie off ours by ${part(0.5)} ms, 90 % within ${part(0.9)}; sure ${f(heard.sure)}; key ${heard.key.tonic} ${heard.key.mode}, it is ${made.key}; somebody sings ${f(heard.somebody)}, ${who.heard.voice.length} notes; gains ${JSON.stringify(Object.fromEntries(Object.entries(heard.gains).map(([k, x]) => [k, Number(f(x))])))}; ${f((performance.now() - t0) / 1000, 0)} s`);
console.log(`BARS ${name}, every fourth, ms off and how fast it goes: ${lies.slice(0, -1).map((x, b) => [x, b]).filter(([, b]) => b % 4 === 0).map(([x, b]) => `${f(x, 0)}@${f((60 * RATE * score.meter) / (bars[b + 1] - bars[b]), 0)}`).join(" ")}`);
{ const steps = new Map(); for (const [, b, d] of who.heard.voice) steps.set(d, (steps.get(d) ?? 0) + b); console.log(`TUNE ${name}: steps ${[...steps].sort((a, b) => a[0] - b[0]).map(([d, b]) => `${d}:${f(b, 0)}`).join(" ")}; chords ${who.chords.slice(0, 32).join(" ")}; places ${JSON.stringify(who.places)}`); }
/** Where something clicks, and who it is: her tape by itself, or the others. */
function whose({ l, r, score, balance }) {
  const out = []; for (let i = 40; i < l.length - 40; i++) { const d = Math.abs(l[i] - 0.5 * (l[i - 1] + l[i + 1])); if (d > 0.05) { let m = 0; for (let k = 4; k < 40; k += 3) m = Math.max(m, Math.abs(l[i - k] - 0.5 * (l[i - k - 1] + l[i - k + 1])), Math.abs(l[i + k] - 0.5 * (l[i + k - 1] + l[i + k + 1]))); if (d > 12 * m) { out.push(i); i += 40; } } }
  return out.slice(0, 8).map((at) => { const from = Math.max(0, at - 2400), jump = (only) => { const [s, song] = staged({ ...score, events: score.events.filter((e) => e.p === only && e.f < at + 2400 && e.f + e.n > from - 48000) }, tape, balance), p = new Renderer(s, song, from, null, 1), a = new Float32Array(4800), b = new Float32Array(4800); p.fill(a, b); let top = 0; for (let i = 2300; i < 2500; i++) top = Math.max(top, Math.abs(a[i] - 0.5 * (a[i - 1] + a[i + 1]))); return top; }, all = score.players.map((name, p) => [name, jump(p)]).sort((a, b) => b[1] - a[1]), near = score.events.filter((e) => Math.abs(e.f - at) < 600 || Math.abs(e.f + e.n - at) < 600).map((e) => `${score.players[e.p]}${e.hit ? ` ${e.hit}` : ""} ${Math.abs(e.f - at) < 600 ? "begins" : "ends"}`).slice(0, 4); return `${f(at / RATE)} s: ${all.slice(0, 2).map(([n, x]) => `${n} ${f(x)}`).join(", ")} (${near.join(", ")})`; });
}
/** Whether her tape lies on our beat: where in an eighth most of it begins. */
async function phase(genre, each, bpm, key) {
  const { default: own } = await import(`../songs/${genre}.js`), made = write(() => told(genre, { title: "x", guest: who, commits: [{ bars: 8, bar: 0, why: "x", text: `const bpm = ${bpm}\nconst key = "${key}"\nconst all = song.all.play(song.hook(0, 8))` }] }, desked(own.usual)), "x/1"), s = plain(made, perform(made)), r = new Renderer(...staged(s, tape)), len = s.sounding, l = new Float32Array(len), x = new Float32Array(len); r.fill(l, x);
  const step = 96, e = new Float32Array(Math.floor(len / step)); let low = 0; for (let t = 0; t < e.length; t++) { let a = 0; for (let i = t * step; i < (t + 1) * step; i++) { const y = l[i] + x[i], h = y - low; low = y; a += h * h; } e[t] = Math.log1p(1e4 * a); }
  // (By the eighths of the song itself: a band that goes across it has others.)
  const eighth = (30 * RATE * each) / bpm / step, sums = new Float64Array(40), many = new Float64Array(40); for (let t = 2; t < e.length; t++) { const k = Math.floor(40 * ((t / eighth) % 1)); sums[k] += Math.max(0, e[t] - Math.max(e[t - 1], e[t - 2])); many[k]++; }
  const mean = sums.map((x, k) => x / Math.max(1, many[k])), top = mean.indexOf(Math.max(...mean)), all = mean.reduce((a, b) => a + b) / 40; return `most begins ${f(((top > 20 ? top - 40 : top) / 40) * ((30000 * each) / bpm), 0)} ms from its eighths, ${f(mean[top] / all, 1)} times as much as elsewhere`;
}
// ---- What becomes of it ----
const song_ = looks(song), lay = new Map();
for (const g of genres.split(",")) for (let seed = 1; seed <= Number(seeds); seed++) {
  const t = performance.now();
  try {
    const x = await remix(song, { parts, genre: g, seed, ready }), took = (performance.now() - t) / 1000, s = sound(x), look = looks(x), k = known(look, song_), b = pace(x), [, bpm, key, each] = /: ([\d.]+) BPM in ([^,]+), .*?, ([\d.]+) of our/.exec(x.notes);
    console.log(`REMIX ${name} ${g} ${seed}, she at ${/her speed ([\d.]+)/.exec(x.notes)?.[1]}: ${f(s.seconds, 0)} s in ${f(took, 0)}; like her ${f(k.like)} (best ${f(k.top)}); sure of its pace ${f(b.sure)} at ${f(b.bpm, 0)}; loud ${f(s.loud, 1)}, peak ${f(s.peak, 1)}, range ${f(s.range, 1)}; clicks ${s.clicks}, hole ${f(s.hole, 1)}, bad ${s.bad}; ${await phase(g, Number(each), Number(bpm), key)}\n  ${x.notes.replaceAll("\n", "\n  ")}`);
    const levels1 = [], levels = x.program.map((c, i, all) => { const a = x.score.at[c.bar], z = x.score.at[c.bar + c.bars]; let e = 0; for (let i = a; i < z; i += 3) e += x.l[i] ** 2 + x.r[i] ** 2; const dB = 10 * Math.log10(e / (2 * (z - a) / 3) + 1e-9); levels1.push(dB); return `${c.drop ? "+" : ""}${f(dB, 0)}`; }); console.log(`  levels ${levels.join(" ")}`);
    // (What leads to a blow is softer than that by six dB and more, and what follows it by two; half a dB is given for what eight bars do not tell of more, and one and a half to whoever writes without end, for his sections are longer.)
    const over = x.score.sections.flatMap((c, i, all) => { const hot = (k) => all[k]?.heat >= 0.78; if (hot(i)) { let last = all.findLastIndex((_, k) => hot(k)); while (last > 0 && hot(last - 1)) last--; const by = levels1[i] - levels1[last] - (c.gain ?? 0); return i < last && by > 1 ? [`${i} "${c.name}", a blow above the last, by ${f(by, 1)}`] : []; } let before = all.findLastIndex((_, k) => k < i && hot(k)); while (before > 0 && hot(before - 1)) before--; const after = all.findIndex((_, k) => k > i && hot(k)), by = Math.max(before < 0 ? -99 : levels1[i] + 2 - levels1[before], after < 0 ? -99 : levels1[i] + 6 - levels1[after]); return by > (seed % 2 ? 0.5 : 1.5) ? [`${i} "${c.name}" by ${f(by, 1)}`] : []; }); if (over.length && x.balance.under) { console.log(`  TOO LOUD beside a blow: ${over.join(", ")}`); process.exitCode = 1; }
    for (const [other, y] of lay) console.log(`  unlike ${other}: ${f(unlike(look, y))}`); lay.set(`${g} ${seed}`, look);
    if (s.clicks) console.log(`  clicks ${whose(x).join(" | ")}`);
    keep(x, `${name} ${g} ${seed}`);
    // (Same levels, same master; only whose tape is hers, or whose is not, is left out.)
    if (process.env.APART) for (const [what, ours] of [["without her", true], ["without us", false]]) { const s = { ...x.score, events: x.score.events.filter((e) => !e.tape?.song === ours) }, y = { l: new Float32Array(x.l.length), r: new Float32Array(x.l.length) }, p = new Renderer(...staged(s, tape, x.balance)); for (let t = 0; t < y.l.length; t += RATE) p.fill(y.l.subarray(t, t + RATE), y.r.subarray(t, t + RATE)); console.log(`  ${what}: loud ${f(sound(y).loud, 1)}`); keep(y, `${name} ${g} ${seed} ${what}`); }
    writeFileSync(`out/guest/${name} ${g} ${seed}.txt`, x.program.map((c) => `==== ${c.bars} bars${c.drop ? ", DROP" : ""}: ${c.why}\n${c.text}`).join("\n\n"));
  } catch (e) { console.log(`FAILS ${name} ${g} ${seed}: ${e.stack.split("\n").slice(0, 5).join(" | ")}`); process.exitCode = 1; }
}
// ---- And amenable, whom he prefers: the same song, the same parts ----
if (process.env.AMENABLE && parts) {
  const from = (file) => import(pathToFileURL(resolve(process.env.AMENABLE, file))), { cleaned, listen } = await from("remix/listen.js"), { told } = await from("remix/stems.js"), { render } = await from("remix/render.js"), { write } = await from("remix/write.js"), { GRAIN } = await import("../ear/parts.js"), whole = (work) => { for (let now; ;) { now = work.next(); if (now.done) return now.value; } };
  const clean = whole(cleaned({ l: song.l.slice(), r: song.r.slice() })), at = clean.l.byteOffset / 4, n = clean.l.length, known_ = whole(listen(clean)), gain = clean.l[n >> 1] / (song.l[at + (n >> 1)] || 1), side = (x) => Int16Array.from(x.subarray(at, at + n), (y) => Math.max(-32767, Math.min(32767, (y * gain) / GRAIN))), kept = new Map();
  whole(told(clean, known_, kept, { vl: side(parts.voice.l), vr: side(parts.voice.r), dl: side(parts.drums.l), dr: side(parts.drums.r), grain: GRAIN }));
  for (let take = 1; take <= 2; take++) { const t = performance.now(), x = whole(render(write(known_, take), known_, clean, { kept })), s = sound(x), look = looks(x), k = known(look, song_), b = pace(x); console.log(`AMENABLE ${name} ${take}: ${f(s.seconds, 0)} s in ${f((performance.now() - t) / 1000, 0)}; like her ${f(k.like)} (best ${f(k.top)}); sure of its pace ${f(b.sure)} at ${f(b.bpm, 0)}; loud ${f(s.loud, 1)}, peak ${f(s.peak, 1)}, range ${f(s.range, 1)}; clicks ${s.clicks}, hole ${f(s.hole, 1)}`); keep(x, `${name} amenable ${take}`); }
}
process.exit();
