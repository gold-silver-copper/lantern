// node test/lab/dungeon/numbers.js OTHER [MANY]: what a hundred dungeon synth songs are like, here and in another checkout.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { unlike } from "../../../music/grow.js";

const [other = "../base", many = "100"] = process.argv.slice(2);
const TUNES = new Set(["sings", "shines", "aches"]);
/** Who has the tune in a section: whoever says the most of one, and those who go on where he is silent. */
function tuneOf(section, meter) {
  const lines = Object.values(section).filter((x) => x?.events?.some((e) => TUNES.has(e.means) && e.degree !== undefined)).sort((a, b) => b.events.length - a.events.length);
  if (!lines.length) return null;
  const [first, ...rest] = lines.map((x) => x.loop(meter * section.bars).take(meter * Math.min(8, section.bars)));
  return rest.reduce((a, x) => a.and(x.events.filter((e) => !a.events.some((o) => o.at < e.at.plus(e.dur) && e.at < o.at.plus(o.dur)))), first);
}
const mean = (all) => all.reduce((a, b) => a + b, 0) / (all.length || 1), at = (all, p) => [...all].sort((a, b) => a - b)[Math.floor(p * (all.length - 1))];
const row = (name, all) => console.log(`  ${name.padEnd(34)} mean ${mean(all).toFixed(3)}  p10 ${at(all, 0.1).toFixed(3)}  p90 ${at(all, 0.9).toFixed(3)}  most ${at(all, 1).toFixed(3)}`);

for (const root of [".", other]) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), [{ write, perform }, { default: exported }] = await Promise.all([load("music/song.js"), load("songs/dungeon-synth.js")]);
  for (let n = 201; n < 221; n++) perform(write(exported, `dungeon-synth/${n}`));
  const songs = Array.from({ length: Number(many) }, (_, i) => {
    const began = performance.now(), made = write(exported, `dungeon-synth/${i + 1}`), ms = performance.now() - began, score = perform(made), sections = [...made.form({ rand: () => 0.5 })];
    const all = sections.map((s) => tuneOf(s, made.meter)), tunes = all.filter(Boolean);
    return { ms, kind: made.kind, meter: made.meter, seconds: score.sounding / 48000, events: score.events.length / (score.sounding / 48000), tunes, all, names: sections.map((s) => s.name) };
  });
  console.log(`\n${root}`);
  row("neighbouring scenes, unlike", songs.flatMap((s) => s.tunes.slice(1).map((t, i) => (t.len.is(s.tunes[i].len) ? unlike(t, s.tunes[i]) : null)).filter((x) => x !== null)));
  // (A quest's doubt is another tune: not a step of this one.)
  const doubt = /doubt|storm|climb|breach/, same = songs.flatMap((s) => s.names.slice(1).flatMap((name, i) => { const [a, b] = [s.all[i], s.all[i + 1]]; return a && b && a.len.is(b.len) && !doubt.test(name) && !doubt.test(s.names[i]) ? [unlike(a, b)] : []; }));
  row("  of one tune only", same); row("  of one tune, all that changes", same.filter((x) => x > 0));
  row("any scene from the first, at most", songs.map((s) => Math.max(...s.tunes.map((t) => unlike(t, s.tunes[0].loop(t.len))))));
  row("the loudest place from the first", songs.map((s) => unlike(s.tunes.reduce((a, t) => (t.events.length >= a.events.length ? t : a)), s.tunes[0].loop(s.tunes.reduce((a, t) => (t.events.length >= a.events.length ? t : a)).len))));
  const pairs = songs.flatMap((a, i) => songs.slice(i + 1).filter((b) => b.meter === a.meter).map((b) => [a, b]));
  const beats = (t) => t.map((e) => ({ ...e, degree: 1 }));
  row("two songs, how like in tune", pairs.map(([a, b]) => 1 - unlike(a.tunes.at(-1), b.tunes.at(-1).loop(a.tunes.at(-1).len))));
  row("two songs, how like in rhythm", pairs.map(([a, b]) => 1 - unlike(beats(a.tunes.at(-1)), beats(b.tunes.at(-1).loop(a.tunes.at(-1).len)))));
  row("songs of one kind with one form", [1 - new Set(songs.map((s) => `${s.kind} ${s.names.map((x) => x.split(":")[0])}`)).size / songs.length]);
  row("seconds", songs.map((s) => s.seconds)); row("notes a second", songs.map((s) => s.events)); row("ms to write", songs.map((s) => s.ms));
  const by = (s) => s.names.flatMap((x) => (x.split(": ")[1] ?? "").split("; ")).filter(Boolean);
  row("steps by rules born in the song", songs.map((s) => by(s).filter((x) => / and |undone|elsewhere|further/.test(x)).length));
  row("steps by its own way of a rule", songs.map((s) => by(s).filter((x) => /its own way/.test(x)).length));
  row("steps a song", songs.map((s) => by(s).length));
  const used = new Map(); for (const s of songs) for (const x of by(s)) used.set(x, (used.get(x) ?? 0) + 1);
  console.log(`  ${[...used].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([name, n]) => `${n} ${name}`).join("; ")}`);
}
