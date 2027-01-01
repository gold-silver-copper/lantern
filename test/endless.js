// node test/endless.js GENRE [MANY] [FROM]: songs without end, measured. Whether each can be written and run and how long that takes, how long it lasts, what was thrown
// away; and how alike any two are beside how alike two of those that somebody has written are. Names, words and titles count for nothing in that: only what is
// played. `--print N` shows song N as it is written.
import { pack } from "../ghost/link.js";
import { HIGHEST, LOWEST, reach } from "../ghost/song.js";
import { random } from "../music/random.js";
import { perform, write } from "../music/song.js";
import { asked } from "../players/dsp.js";
import { genre } from "./songs.js";
import { refused } from "./wake.js";

const args = process.argv.slice(2), shown = args.indexOf("--print");
const [file = "breakcore", many = 60, from = 0] = args.filter((a, i) => shown < 0 || i < shown), song = await genre(file);
if (!song.endless) throw new Error(`${file} has an end`);
const { write: endless } = song.endless;
if (shown >= 0) { for (const n of args.slice(shown + 1)) { const { title, commits, about } = endless(Number(n)); console.log(`==== ${n} "${title}", ${JSON.stringify(about.cards, (k, v) => (k === "thread" ? undefined : v))}`); commits.forEach((c, i) => console.log(`\n---- ${i} ${c.bars} bars${c.drop ? ", DROP" : ""}: ${c.why}\n${c.text ?? endless(Number(n)).code}`)); } process.exit(0); }

const middle = (x) => [...x].sort((a, b) => a - b)[x.length >> 1], share = (x, p) => [...x].sort((a, b) => a - b)[Math.min(x.length - 1, Math.floor(x.length * p))], mean = (x) => x.reduce((a, b) => a + b, 0) / x.length;
const common = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / (a.size + b.size - n || 1); };

/** What a song is, its names and words taken out, by what is PLAYED in it, whoever lives in it too: `notes`, four after one another by how far apart and how long they are; `strokes`, each bar that a kit or a tape plays; `form`, what happens from commit to commit; `cast`, who plays; `curves`, what is drawn. */
function body(n) {
  const made = write(song, `${file}/${n}`), score = perform(made, 48000, { flat: true, still: true }), { commits } = song.story(`${file}/${n}`), { sections, events, clock } = score;
  const notes = new Set(), strokes = new Set(), cast = new Set(), form = [], curves = new Map(), who = score.players.map((p) => { const { name, given } = asked.get(made.players[p].make) ?? { name: p, given: [] }; return `${name} ${typeof given[0] === "string" ? given[0] : ""}`; });
  const beat = (k) => (48000 * 60) / (score.bpm * clock[k].from), section = (f) => { let k = 0; while (k + 1 < sections.length && sections[k + 1].f <= f) k++; return k; };
  const said = commits.map(({ text }) => { const number = (what, usual) => Number(new RegExp(`^const ${what} = ([\\d.]+)`, "m").exec(text)?.[1] ?? usual); return { heat: number("heat", 0.7), key: /^const key = "([^"]+)"/m.exec(text)?.[1] ?? "", hush: /^hush\(/m.test(text) }; }), on = sections.map(() => new Set()), bars = new Map(), lines = score.players.map(() => []);
  for (const e of events) {
    const k = section(e.f), long = beat(k), at = (e.f - sections[k].f) / long, meter = clock[k].beats / sections[k].bars, bar = Math.floor(at / meter + 1e-3);
    on[k].add(who[e.p]); cast.add(who[e.p]);
    if (e.midi !== undefined) { const line = lines[e.p], last = line.at(-1); if (last?.f === e.f) last.many++; else line.push({ f: e.f, midi: e.midi, n: e.n / long, many: 1 }); continue; }
    const id = `${e.p}/${k}/${bar}`;
    (bars.get(id) ?? bars.set(id, []).get(id)).push(`${e.hit ?? `${Number(e.from).toFixed(2)}${e.rev ? "r" : ""}${(e.rate ?? 1).toFixed(1)}`}@${(at - bar * meter).toFixed(2)}`);
  }
  for (const all of bars.values()) strokes.add(all.join(" "));
  for (const line of lines) line.forEach((_, i) => { const four = line.slice(i, i + 4); if (four.length === 4) notes.add(four.map((e, k) => `${k ? Math.round(2 * (e.midi - four[0].midi)) / 2 : ""}:${e.n.toFixed(2)}${e.many > 1 ? e.many : ""}`).join(" ")); });
  for (const { k, p: [at], y } of JSON.parse(score.light).curves) {
    // (A rate is heard by how many times as fast it is.)
    const what = /\.(\w+)\(\s*$/.exec(commits[k].text.slice(0, at))?.[1] ?? "", all = y.map((v) => (what === "rate" ? Math.log2(Math.max(1e-3, v)) : v)), even = Array.from({ length: 49 }, (_, i) => { const at = (i * (all.length - 1)) / 48, j = Math.min(all.length - 1, Math.floor(at)); return all[j] + ((all[j + 1] ?? all[j]) - all[j]) * (at - j); }), level = mean(even), size = Math.hypot(...even.map((v) => v - level));
    if (size > 1e-6) { const is = even.map((v) => (v - level) / size); curves.set(`${what} ${is.map((v) => v.toFixed(2)).join(" ")}`, { what, is }); }
  }
  sections.forEach((s, k) => {
    const { heat, key, hush } = said[k], before = said[k - 1], came = [...on[k]].some((x) => !on[k - 1]?.has(x)), went = k && [...on[k - 1]].some((x) => !on[k].has(x)), pace = clock[k].from, was = clock[k - 1]?.from ?? pace;
    form.push([commits[k].drop ? "D" : "", heat > 0.9 ? "h" : heat > 0.5 ? "m" : "l", came ? "+" : "", went ? "-" : "", hush ? "_" : "", pace > was ? ">" : pace < was ? "<" : "", before && key !== before.key ? "k" : "", s.bars].join(""));
  });
  return { notes, strokes, form, cast, curves: [...curves.values()] };
}
/** How far two go the same way: 1 if they do, 0 if they have nothing to do with one another or go against each other. */
const along = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) n += a[i] * b[i]; return n > 0 ? n * n : 0; };
/** How alike the curves of two songs are: for each the one most like it that the other draws of the same thing. Their shapes only, and not how far they go. Where one draws none nothing can be said. */
function curved(a, b) {
  if (!a.length || !b.length) return NaN;
  const best = (x, all) => { let y = 0; for (const z of all) if (z.what === x.what) y = Math.max(y, along(x.is, z.is)); return y; };
  return (mean(a.map((x) => best(x, b))) + mean(b.map((x) => best(x, a)))) / 2;
}
/** How much of one row of things stands in another in the same order, 0 to 1. */
function order(a, b) {
  let row = new Array(b.length + 1).fill(0);
  for (const x of a) { const now = [0]; b.forEach((y, j) => now.push(x === y ? row[j] + 1 : Math.max(row[j + 1], now[j]))); row = now; }
  return (2 * row.at(-1)) / (a.length + b.length);
}
const PARTS = ["notes", "strokes", "form", "cast"], alike = (a, b) => { const all = [common(a.notes, b.notes), common(a.strokes, b.strokes), order(a.form, b.form), common(a.cast, b.cast)]; return [...all, mean(all), curved(a.curves, b.curves)]; };

/** What it was dealt, in a few words. */
const cards = (all) => Object.entries(all).filter(([k]) => !["thread", "telling", "pace", "pad", "mode"].includes(k)).map(([k, x]) => `${k} ${Array.isArray(x) ? x.filter((y) => typeof y === "string" && y).slice(0, 2).join(" ") : typeof x === "object" ? x?.name ?? x?.kind ?? "" : x}`).join(", ");
const all = [], times = [], told = new Map(), thrown = [];
let bad = 0;
for (let i = 0; i < Number(many); i++) {
  const n = Number(from) + i;
  try {
    const t = performance.now(), { about, title, commits } = endless(n); times.push(performance.now() - t);
    const own = song.story(`${file}/${song.many + 1 + n}`).commits, { high, low } = reach(own, song.house), rows = Math.max(...own.map((c) => c.text.split("\n").length)), meter = (x) => Number(/^const meter = ([\d.]+)/m.exec(x)?.[1] ?? 4), seconds = own.reduce((s, c) => s + (c.bars * meter(c.text) * 60) / Number(/^const bpm = ([\d.]+)/m.exec(c.text)[1]), 0);
    thrown.push(about.no.length); if (about.spare) { bad++; console.log(`SPARE ${n}: nothing better than one with ${about.spare}`); }
    if (high > HIGHEST || low < LOWEST) { bad++; console.log(`OUT ${n}: sings to ${high}, bass from ${low}`); }
    const link = (await pack(own[4].text, { text: own[4].text.replace(/heat = [\d.]+/, "heat = 0.9"), why: "x" })).length;
    // (As it is heard, with all its gestures: written is not yet played.)
    const made = write(song, `${file}/${song.many + 1 + n}`), no = refused(made, perform(made));
    if (no.length) throw new Error(`nobody can play it: ${no.slice(0, 3).join(" | ")}`);
    all.push({ n, title, ...body(song.many + 1 + n) });
    for (const c of commits) told.set(c.why, (told.get(c.why) ?? 0) + 1);
    console.log(`${String(n).padStart(4)} "${title}": ${own[0].text.match(/bpm = ([\d.]+)/)[1]}, ${own[0].text.match(/key = "([^"]+)"/)[1]}; ${cards(about.cards)}; ${own.length} commits, ${seconds.toFixed(0)} s, ${rows} rows, ${about.no.length} thrown away, ${about.y.toFixed(2)}, ${times.at(-1).toFixed(0)} ms, link ${link}`);
  } catch (e) { bad++; console.log(`FALLS ${n}: ${e.row ? `row ${e.row}, ` : ""}${e.stack.split("\n").slice(0, 4).join(" | ")}`); }
}
console.log(`\n${all.length} of ${many} can be played; written in ${middle(times).toFixed(0)} ms, the slowest in ${Math.max(...times).toFixed(0)} ms; thrown away ${mean(thrown).toFixed(1)} a song, ${Math.max(...thrown)} at most`);
console.log(`${[...told.values()].reduce((a, b) => a + b, 0)} messages, ${told.size} of them unlike; most often ${[...told].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([x, n]) => `"${x}" ${n}`).join(", ")}`);
const human = Array.from({ length: song.many }, (_, i) => ({ n: i + 1, title: song.programs[i].title, ...body(i + 1) }));
const pairs = (a, b) => a.flatMap((x, i) => (a === b ? a.slice(i + 1) : b).map((y) => ({ x, y, is: alike(x, y) })));
for (const [name, p] of [["written by hand, any two", pairs(human, human)], ["without end, any two", pairs(all, all)], ["one of each", pairs(all, human)]]) {
  console.log(`${name} (${p.length}): ${[...PARTS, "ALL", "and beside them, curves"].map((part, i) => { const v = p.map((z) => z.is[i]).filter((x) => !Number.isNaN(x)); if (!v.length) return `${part}: none`; return `${part} ${mean(v).toFixed(3)} (95 %: ${share(v, 0.95).toFixed(3)}, most ${v.reduce((a, b) => Math.max(a, b), 0).toFixed(3)})`; }).join("; ")}`);
  const [top] = p.sort((a, b) => b.is[4] - a.is[4]); console.log(`   most alike: ${top.x.n} "${top.x.title}" and ${top.y.n} "${top.y.title}"`);
}
// Somebody who presses next all night: after how many songs a thread comes again, and how much of it he has heard the time before, word for word.
const rand = random("all night"), heard = [1], last = new Map(), gaps = [], shares = [], threads = [], own = [];
for (let i = 0; i < 400; i++) {
  const n = song.fresh(heard, rand), { thread, said } = endless(n - song.many - 1).about, was = last.get(thread);
  heard.unshift(n); threads.push(thread);
  if (was) { gaps.push(i - was.i - 1); shares.push(said.filter((x) => was.said.has(x)).length / said.length); }
  last.set(thread, { i, said: new Set(said) }); own.push(said);
}
const often = new Map(); for (const all of own) for (const x of new Set(all)) often.set(x, (often.get(x) ?? 0) + 1);
console.log(`400 times next: ${new Set(threads).size} threads; songs between two of the same: ${Math.min(...gaps)} at least, ${middle(gaps)} mostly; of its lines the same as the time before: ${(100 * mean(shares)).toFixed(0)} % (95 %: ${(100 * share(shares, 0.95)).toFixed(0)}, most ${(100 * Math.max(...shares)).toFixed(0)})`);
console.log(`most often heard: ${[...often].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([x, n]) => `"${x}" ${n}`).join(", ")}`);
process.exitCode = bad ? 1 : 0;
