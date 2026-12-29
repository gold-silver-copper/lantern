// node test/lab/thall/numbers.js OTHER: thall here and in another checkout, over 100 songs.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { unlike } from "../../../music/grow.js";
import { heard, nods } from "../../../music/thall.js";
import { random } from "../../../music/random.js";

const MANY = 100, mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
const at = (all, p) => [...all].sort((a, b) => a - b)[Math.floor(p * (all.length - 1))], two = (x) => x.toFixed(2);
/** A riff as `unlike` hears it: frets and bends for degrees. */
const ear = (line) => { const x = line.loop(32); return { len: x.len, events: x.events.map((e) => ({ at: e.at, degree: e.mute ? -2 : 1 + (e.semis ?? 0) + (e.bend ?? 0) })) }; };
const names = (scenes) => new Set(scenes.map((x) => x.name)), common = (a, b) => [...a].filter((x) => b.has(x)).length / new Set([...a, ...b]).size;

for (const root of [process.argv[2], "."]) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`));
  const [{ write, perform }, { default: thall }] = await Promise.all([load("music/song.js"), load("songs/thall.js")]);
  const spent = [], songs = [];
  for (let n = 1; n <= MANY; n++) {
    const t = performance.now(), made = write(thall, `thall/${n}`), score = perform(made);
    spent.push(performance.now() - t);
    const scenes = [...made.form({ rand: random(`thall/${n}/form`) })], riffs = scenes.filter((x) => x.riff && x.bass && x.bars > 2).map((x) => ear(x.riff));
    songs.push({ scenes, riffs, seconds: score.sounding / score.rate, tune: scenes.find((x) => x.lead)?.lead, events: score.events.length });
  }
  const pairs = songs.map((x, i) => [x, songs[(i + 37) % MANY]]);
  console.log(`\n${root}: ${MANY} songs, ${two(mean(songs.map((x) => x.scenes.length)))} scenes, ${Math.min(...songs.map((x) => x.seconds)).toFixed(0)} to ${Math.max(...songs.map((x) => x.seconds)).toFixed(0)} s, ${mean(songs.map((x) => x.events)).toFixed(0)} events`);
  console.log(`  written in: first ${spent[0].toFixed(0)}, median ${at(spent, 0.5).toFixed(0)}, p95 ${at(spent, 0.95).toFixed(0)}, worst ${Math.max(...spent).toFixed(0)} ms`);
  console.log(`  neighbouring riffs unlike: ${two(mean(songs.flatMap((x) => x.riffs.slice(1).map((r, i) => unlike(r, x.riffs[i])))))}; the last to the first: ${two(mean(songs.map((x) => unlike(x.riffs[0], x.riffs.at(-1)))))}`);
  console.log(`  two songs: scenes in common ${two(mean(pairs.map(([a, b]) => common(names(a.scenes), names(b.scenes)))))}; first riffs unlike ${two(mean(pairs.map(([a, b]) => unlike(a.riffs[0], b.riffs[0]))))}, last ${two(mean(pairs.map(([a, b]) => unlike(a.riffs.at(-1), b.riffs.at(-1)))))}; tunes unlike ${two(mean(pairs.filter(([a, b]) => a.tune && b.tune).map(([a, b]) => unlike(a.tune, b.tune))))}`);
  console.log(`  forms: ${new Set(songs.map((x) => x.scenes.map((s) => s.name).join())).size}`);
}

const { material, default: thall } = await import("../../../songs/thall.js"), { write } = await import("../../../music/song.js");
const grid = (line) => { const out = Array(128).fill("-"); for (const e of line.events) out[Math.round(4 * e.at)] = e.hit ? "x" : e.degree < 0 ? "," : e.degree.toString(36); return out.join("").replace(/(.{16})(?=.)/g, "$1 "); };
const lived = Array.from({ length: MANY }, (_, i) => material(random(`thall/${i + 1}`)));
const used = new Map(), born = [], given = (by) => !by || !by.includes(", ") || by.endsWith("undone");
for (const x of lived) {
  const after = [...x.late.slice(1), ...x.left.slice(1)], n = after.filter(({ by }) => !given(by)).length;
  for (const life of [x.slow, x.rush, x.late, x.left]) for (const { by } of life.slice(1)) { used.set(by, (used.get(by) ?? 0) + 1); }
  born.push([x.learnt.length, n, after.length]);
}
console.log(`\nrules born a song: ${two(mean(born.map(([a]) => a)))}; after the break ${two(mean(born.map(([, , c]) => c)))} steps a song, ${two(mean(born.map(([, b]) => b)))} of them by its own rules (${Math.round((100 * mean(born.map(([, b]) => b))) / mean(born.map(([, , c]) => c)))} of 100; the least in a song: ${Math.min(...born.map(([, b]) => b))})`);
console.log([...used].filter(([by]) => !by?.includes(", ")).sort((a, b) => b[1] - a[1]).map(([by, n]) => `${by}: ${n}`).join("; "));
const rand = random("planted"), busy = { void: 0.38, doom: 0.22, swarm: 0.5, ruin: 0.42 };
const scores = lived.map((x) => { const want = { busy: busy[x.kind] }, said = heard(x.seed.text.slice(0, 48)).map((e) => e.said), all = [...said, ...Array(48 - said.join("").length).fill(".")]; return [nods(x.seed.text, want), nods(x.late.at(-1).line.text, want), nods(rand.shuffle(all).join("").padEnd(128, "."), want)]; });
["seeds", "what became of them", "the seed's strokes anywhere"].forEach((what, k) => { const all = scores.map((s) => s[k]); console.log(`critic on ${what}: ${two(at(all, 0.05))} ${two(at(all, 0.5))} ${two(at(all, 0.95))}`); });
for (let n = 1; n <= 10; n++) {
  const x = lived[n - 1];
  console.log(`\n==== thall ${n}: ${x.kind}, ${x.bpm} bpm, ${x.ways.map((w) => w.events[0].src.text).join(" then ")}`);
  console.log(`      ${[...write(thall, `thall/${n}`).form()].map((s) => `${s.name} (${s.bars})`).join(", ")}`);
  for (const part of ["slow", "rush", "late", "left"]) for (const { by, line, step, far } of x[part].slice(part === "slow" || part === "left" ? 0 : 1)) console.log(`${part.padEnd(5)} ${two(step)} ${two(far)} ${(by ?? "").slice(-60).padEnd(60)} ${line.cell.padEnd(24)} home ${line.home} eats ${line.eats}\n      ${line.text.slice(0, 64).replace(/(.{16})(?=.)/g, "$1 ")} | ${line.text.slice(112)}  nods ${two(nods(line.text, { busy: part === "left" ? 0.14 : busy[x.kind] }))}`);
  for (const [what, life] of [["plate", x.plates], ["echo", x.echoes[0]], ["echo'", x.echoes[1]], ["tune", x.tunes]]) for (const { by, line } of life) console.log(`${what.padEnd(5)} ${(by ?? "").slice(-40).padEnd(40)} ${grid(line)}`);
}
