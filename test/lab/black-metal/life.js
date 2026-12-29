// node test/lab/black-metal/life.js text N...: songs as they are rewritten, each step, its rules, its lines.
// node test/lab/black-metal/life.js against OTHER [MANY]: what is heard of the tune, eight bars at a
// time, here and in another checkout: how unlike neighbours are, how far the end is, how alike songs are.
import { resolve } from "node:path";
import { life } from "../../../music/black-metal.js";
import { random } from "../../../music/random.js";

const [what, ...rest] = process.argv.slice(2), mean = (x) => x.reduce((a, b) => a + b, 0) / Math.max(1, x.length);
const read = (line, meter) => Array.from({ length: Math.round(line.len / meter) }, (_, b) => line.events.filter((e) => e.at >= b * meter && e.at < (b + 1) * meter).map((e) => `${e.degree}:${e.dur}`).join(" ") || "-").join(" | ");
const struck = (beat) => { const rows = {}; for (const e of beat.events) (rows[e.hit] ??= Array(Math.round(4 * beat.len)).fill("-"))[Math.round(4 * e.at)] = "x"; return Object.entries(rows).map(([hit, row]) => `${hit} ${row.join("")}`).join("  "); };

if (what === "text") for (const n of rest) {
  const it = life(random(`black-metal/${n}`));
  console.log(`\n#### ${n}: ${it.kind}, ${it.meter} beats, ${it.bpm} bpm, ${it.key}`);
  let was = "", second = "", way = "", beat = "";
  for (const { word, act, bars, passes } of it.scenes) for (const p of passes) {
    const now = [read(p.tune, it.meter), read(p.second, it.meter), p.way.events.map((e) => e.chord[0]).join(" "), struck(p.beat)];
    console.log(`${act} ${word} ${bars}${p.by.length ? `: ${p.by.join("; ")}` : ""}`);
    if (now[0] !== was) console.log(`   tune   ${now[0]}`);
    if (now[1] !== second) console.log(`   second ${now[1]}`);
    if (now[2] !== way) console.log(`   ground ${now[2]}`);
    if (now[3] !== beat && ["storm", "walk", "dance", "crawl", "hack", "home", "sworn"].includes(word)) console.log(`   beat   ${now[3]}`);
    [was, second, way, beat] = now;
  }
  console.log(`   learnt ${Object.values(it.learnt).flat().map((r) => r.name).join(" / ")}`);
}

/** The tune as it is heard: who has it, by quarters of a beat, for each eight bars. */
async function heard(root, many) {
  const load = (file) => import(resolve(root, file)), [{ perform, write }, { default: made }] = await Promise.all([load("music/song.js"), load("songs/black-metal.js")]);
  const songs = [], ms = [];
  for (let n = 1; n <= many; n++) {
    const began = performance.now(), it = write(made, `black-metal/${n}`);
    ms.push(performance.now() - began);
    const s = perform(it), parts = [];
    for (const x of s.sections) for (let b = x.bar; b < x.bar + x.bars; b += 8) {
      const from = s.at[b], to = s.at[Math.min(x.bar + x.bars, b + 8)], bar = s.at[b + 1] - from;
      const who = ["left", "solo", "bass"].find((w) => s.events.some((e) => e.p === s.players.indexOf(w) && e.f >= from - 900 && e.f < to - 900));
      if (!who || Math.min(x.bar + x.bars, b + 8) - b < 8) continue;
      const at = new Map();
      for (const e of s.events) if (e.p === s.players.indexOf(who) && e.f >= from - 900 && e.f < to - 900) at.set(Math.round((4 * s.meter * (e.f - from)) / bar), e.midi % 12);
      if (at.size > 2) parts.push(at);
    }
    songs.push({ parts, form: s.sections.map((x) => `${x.name} ${x.bars}`).join(), meter: s.meter, seconds: s.sounding / 48000 });
  }
  return { songs, ms };
}
/** 0 the same, 1 nothing in common: when a note begins, and which. */
const unlike = (a, b, pitch = true) => { const all = new Set([...a.keys(), ...b.keys()]); let off = 0; for (const k of all) off += !a.has(k) || !b.has(k) ? 1 : pitch && a.get(k) !== b.get(k) ? 0.6 : 0; return off / all.size; };

if (what === "against") for (const root of [rest[0], "."]) {
  const { songs, ms } = await heard(root, Number(rest[1] ?? 100)), pairs = (f) => mean(songs.flatMap((a, i) => songs.slice(i + 1).filter((b) => b.meter === a.meter && a.parts.length && b.parts.length).map((b) => f(a, b))));
  const steps = songs.flatMap(({ parts }) => parts.slice(1).map((p, i) => unlike(p, parts[i])));
  console.log(`${root}: eight bars and the next are ${mean(steps).toFixed(2)} unlike, ${(100 * mean(steps.map((s) => +(s < 0.02)))).toFixed(0)}% of them the same, ${(100 * mean(steps.map((s) => +(s > 0.7)))).toFixed(0)}% another thing altogether`);
  console.log(`  the last from the first ${mean(songs.map(({ parts }) => (parts.length > 1 ? unlike(parts[0], parts.at(-1)) : 0))).toFixed(2)}; the furthest ${mean(songs.map(({ parts }) => Math.max(0, ...parts.map((p) => unlike(p, parts[0]))))).toFixed(2)}; different eights in a song ${mean(songs.map(({ parts }) => new Set(parts.map((p) => JSON.stringify([...p].sort((a, b) => a[0] - b[0])))).size)).toFixed(1)} of ${mean(songs.map((s) => s.parts.length)).toFixed(1)}`);
  console.log(`  songs from each other: first eights ${pairs((a, b) => unlike(a.parts[0], b.parts[0])).toFixed(2)}, by rhythm ${pairs((a, b) => unlike(a.parts[0], b.parts[0], false)).toFixed(2)}; last ${pairs((a, b) => unlike(a.parts.at(-1), b.parts.at(-1))).toFixed(2)}, by rhythm ${pairs((a, b) => unlike(a.parts.at(-1), b.parts.at(-1), false)).toFixed(2)}`);
  ms.sort((a, b) => a - b);
  console.log(`  ${new Set(songs.map((s) => s.form)).size} forms in ${songs.length}; ${Math.min(...songs.map((s) => s.seconds)).toFixed(0)} to ${Math.max(...songs.map((s) => s.seconds)).toFixed(0)} s; written in ${ms[ms.length >> 1].toFixed(0)} ms, at most ${ms.at(-1).toFixed(0)}`);
}
