// node test/lab/living/lives.js numbers OTHER [HOW-MANY]   this version of living against another checkout's, from the scores alone
// node test/lab/living/lives.js text N...                   what is thought in a song, and what its scenes play
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [what, ...given] = process.argv.slice(2);
const load = (root) => async (path) => import(pathToFileURL(`${resolve(root)}/${path}`));
const mean = (all) => all.reduce((a, b) => a + b, 0) / (all.length || 1), say = (x) => x.toFixed(2).padStart(7);

/** Of a scene, by quarters of a beat: what is struck there, or which notes begin, as far as eight bars. */
const steps = (s, x, who) => {
  const p = s.players.indexOf(who), out = new Map(), end = Math.min(x.bars, 8) * 4 * s.perBeat;
  for (const e of s.events) if (e.p === p && e.f >= x.f - 99 && e.f < x.f + Math.min(x.n, end)) { const k = Math.round((4 * (e.f - x.f)) / s.perBeat); out.set(k, [...(out.get(k) ?? []), e.hit ?? (e.tape ? `${Math.round(4 * e.from)}${e.rev}` : e.midi)]); }
  return out;
};
/** How unlike two are, 0 to 1; a tune in whatever key makes them most alike. */
function unlike(a, b) {
  const keys = [...new Set([...a.keys(), ...b.keys()])];
  if (!keys.length) return null;
  const by = (up) => mean(keys.map((k) => { const [x, y] = [a.get(k), b.get(k)]; if (!x || !y) return 1; const z = y.map((v) => (typeof v === "number" ? (v + up) % 12 : v)), w = x.map((v) => (typeof v === "number" ? v % 12 : v)); return 1 - w.filter((v) => z.includes(v)).length / Math.max(w.length, z.length); }));
  return Math.min(...Array.from({ length: 12 }, (_, i) => by(i)));
}
const melody = (s, x) => { const [a, b] = ["tune", "other"].map((who) => steps(s, x, who)); return a.size > 3 ? a : b; };

async function numbers(root, many) {
  const get = load(root), [{ write, perform }, { default: living }] = [await get("music/song.js"), await get("songs/living.js")];
  const all = [], times = [];
  for (let n = 1; n <= many; n++) { const began = performance.now(), s = perform(write(living, `living/${n}`)); times.push(performance.now() - began); all.push(s); }
  const each = (f) => mean(all.map(f).filter((x) => x !== null && Number.isFinite(x)));
  const near = (f) => each((s) => mean(s.sections.slice(1).map((x, i) => unlike(f(s, s.sections[i]), f(s, x))).filter((x) => x !== null)));
  const last = (s) => s.sections.findLast((x) => x.name !== "a seed" && !/^home|^a seed that|^everything|^all it/.test(x.name) && melody(s, x).size > 6);
  const pairs = all.flatMap((a, i) => all.slice(i + 1, i + 9).map((b) => [a, b])), alike = (f) => mean(pairs.map(([a, b]) => f(a, b)).filter((x) => x !== null));
  const seed = (s) => melody(s, s.sections[0]), rhythm = (m) => new Map([...m.keys()].map((k) => [k, ["x"]]));
  const secs = all.map((s) => s.sounding / 48000).sort((a, b) => a - b), sorted = [...times].sort((a, b) => a - b);
  console.log(`\n${root}: ${many} songs`);
  for (const [name, x] of [
    ["seconds, mean", mean(secs)], ["seconds, least", secs[0]], ["seconds, most", secs.at(-1)], ["scenes", each((s) => s.sections.length)], ["events a second", each((s) => s.events.length / (s.sounding / 48000))],
    ["tune, scene to scene", near(melody)], ["beat, scene to scene", near((s, x) => steps(s, x, "beat"))], ["low, scene to scene", near((s, x) => steps(s, x, "low"))],
    ["tune, first to last", each((s) => unlike(seed(s), melody(s, last(s))))], ["beat, first to last", each((s) => { const b = s.sections.map((x) => steps(s, x, "beat")).filter((x) => x.size > 6); return unlike(b[0], b.at(-3) ?? b.at(-1)); })],
    ["songs: first tunes unlike", alike((a, b) => unlike(seed(a), seed(b)))], ["songs: rhythm of it", alike((a, b) => unlike(rhythm(seed(a)), rhythm(seed(b))))], ["songs: last tunes unlike", alike((a, b) => unlike(melody(a, last(a)), melody(b, last(b))))],
    ["songs: forms unlike", alike((a, b) => { const [x, y] = [a, b].map((s) => s.sections.flatMap((x) => Array(x.bars).fill(Math.round(5 * x.heat)))); const n = Math.max(x.length, y.length); return mean(Array.from({ length: n }, (_, i) => (x[i] === y[i] ? 0 : 1))); })],
    ["written in ms, mean", mean(times)], ["written in ms, 95 of 100", sorted[Math.floor(0.95 * many)]], ["written in ms, most", sorted.at(-1)],
  ]) console.log(`  ${name.padEnd(28)} ${say(x)}`);
}

const spell = (x) => { for (const d of [1, 2, 3, 4, 6, 8, 12, 16]) if (Math.abs(x * d - Math.round(x * d)) < 1e-6) return d === 1 ? `${Math.round(x)}` : `${Math.round(x * d)}/${d}`; return x.toFixed(2); };
/** Notes as one writes them, bars where they fall: `-` is silence, `+` what sounds with the one before. */
const written = (line) => line.bars().map((bar) => { let at = 0; const out = []; for (const e of [...bar.events].sort((a, b) => a.at - b.at)) { if (e.at - at > 1e-6) out.push(`-:${spell(e.at - at)}`); out.push(`${e.at - at < -1e-6 ? "+" : ""}${e.hit ?? (e.tape ? `t${spell(e.from)}${e.rev ? "<" : ""}` : e.chord ? `[${e.chord.join(" ")}]` : `${e.degree}${"'".repeat(Math.max(0, e.oct ?? 0))}${",".repeat(Math.max(0, -(e.oct ?? 0)))}`)}:${spell(Number(e.dur))}`); at = Math.max(at, Number(e.at) + Number(e.dur)); } return out.join(" "); }).join(" | ");

async function text(n) {
  const get = load("."), [{ write, perform }, { random }, { default: living, begun }, { spelled }, { agrees, apart }] = await Promise.all(["music/song.js", "music/random.js", "songs/living.js", "music/grow.js", "music/living.js"].map(get));
  const { title, name, bpm, key, words, think, theme } = begun(random(`living/${n}`)), told = think(), made = write(living, `living/${n}`), s = perform(made);
  console.log(`\n==== ${n}. ${title}: ${name}, ${bpm} bpm, ${key}, ${(s.sounding / 48000).toFixed(0)} s: ${words.join(" ")}`);
  for (const { word, now, may, two } of told) {
    if (["kept", "turned", "born", "quick", "forgets", "met"].includes(word)) {
      console.log(`${word}: ${now.name} (step ${now.step.toFixed(2)}, from the seed ${apart(theme, now.line).toFixed(2)}, key +${now.up})\n    ${spelled(now.term)}\n    ${written(now.line)}`);
      for (const [who, v] of Object.entries(now.voices)) console.log(`    ${who}, which ${v.by?.name ?? "stays"}: ${spelled(v.term)}`);
    }
    if (may && word !== "yes") console.log(`${word}: ${may.by.name}? for it: ${Object.entries(may.votes).filter(([, yes]) => yes).map(([who]) => who).join(" ") || "nobody"}\n    ${written(may.line)}`);
    if (word === "parted") console.log(`parted (they agree ${agrees(two[0].line, two[1].line).toFixed(2)}): ${two.map((x) => `\n    ${x.by.name}: ${written(x.line)}`).join("")}`);
  }
  const scenes = [...made.anew()({ rand: random("x") })];
  scenes.forEach((x, i) => {
    console.log(`-- ${(s.sections[i].f / 48000).toFixed(0)} s  ${x.name} (${x.bars} bars, heat ${x.heat.toFixed(2)}, ${x.key}): ${s.players.filter((who) => x[who]).join(" ")}`);
    for (const who of ["tune", "other", "low"]) if (x[who]?.events.length) console.log(`     ${who.padEnd(6)} ${written(x[who].take(Math.min(16, 4 * x.bars)))}`);
  });
}

if (what === "numbers") {
  const many = Number(given[1] ?? 100);
  for (const root of [given[0], "."]) await numbers(root, many);
  const { begun } = await import("../../../songs/living.js"), { random } = await import("../../../music/random.js"), { THOUGHTS, agrees, apart } = await import("../../../music/living.js");
  const old = new Set(THOUGHTS.map((r) => r.name)), used = new Map(), births = [], opening = [], pair = [], many_ = [], kinds = {};
  let [own, split, still, voices, stood] = [0, 0, 0, 0, 0];
  for (let n = 1; n <= many; n++) {
    const { name, think, theme } = begun(random(`living/${n}`)), told = think(), made = told.filter((x) => ["kept", "turned", "born", "quick"].includes(x.word)).map((x) => x.now);
    kinds[name] = (kinds[name] ?? 0) + 1;
    opening.push(apart(told.at(-1).now.line.take(8), theme.take(8))); pair.push(told.find((x) => x.word === "met").two.map((x) => x.line)); many_.push(made.length);
    births.push(new Set(made.map((g) => g.name).filter((x) => !old.has(x))).size);
    if (made.some((g) => /does as the/.test(g.name)) || made.some((g) => Object.values(g.voices).some((v) => /does as the/.test(v.by?.name)))) own++;
    split += told.filter((x) => x.word === "yes" && x.may.ayes === 2).length; still += made.filter((g) => g.name === "keeps still").length;
    for (const g of made) { used.set(g.name, (used.get(g.name) ?? 0) + 1); for (const v of Object.values(g.voices)) { voices++; if (!v.by) stood++; } }
  }
  console.log(`\nkinds ${JSON.stringify(kinds)}; new rules used in a song ${mean(births).toFixed(2)}; songs that use the rule they bore ${own}; votes of two to one ${split}; steps that stood still ${still}; of ${voices} steps under the tune ${stood} stood still`);
  console.log(`rewritings a song ${mean(many_).toFixed(1)}; the first two bars at the end, unlike the seed's ${mean(opening).toFixed(2)}; two lives unlike ${mean(pair.map(([a, b]) => apart(a, b))).toFixed(2)}, and agree ${mean(pair.map(([a, b]) => agrees(a, b))).toFixed(2)}`);
  console.log([...used].sort((a, b) => b[1] - a[1]).map(([name, k]) => `${String(k).padStart(4)} ${name}`).slice(0, 70).join("\n"));
} else for (const n of given) await text(n);
