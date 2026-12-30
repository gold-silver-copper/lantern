// node test/children.js [GENRE...]: are they their parents' children? Forty pairs of each genre: what a
// child begins with beside its parents and beside forty strangers, what its tune has come to, whether its
// own rule was used, and how long it takes to write. Five children of each and their parents are left in out/children.
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { unlike } from "../music/grow.js";
import { ruled, within } from "../music/rules.js";
import { bred, perform, write } from "../music/song.js";
import { written } from "../music/written.js";
import { SONGS } from "../songs/index.js";
import { differ } from "./written.js";

/** Who has the tune in a genre, and who the beat and what is under it. */
const WHO = { trap: { tune: ["hook"], beat: ["drums", "low"] }, breakcore: { tune: ["tune"], beat: ["drums", "low"] }, dubstep: { tune: ["tune"], beat: ["drums"] } };
const LONG = 32;
/** A line as strokes and notes: of a tape what is struck on it. */
const heard = (line) => (line.events.some((e) => e.tape) ? line.events.flatMap((e) => (e.tape ? e.tape.beat.events.filter((s) => s.at >= e.from && s.at < e.from + e.dur * e.rate).map((s) => ({ ...s, at: e.at.plus(Math.round(16 * (e.rev ? Number(e.dur) - (s.at - e.from) / e.rate : (s.at - e.from) / e.rate)) / 16) })) : [e])) : line.events);
const line = (x) => { const all = x.loop(LONG); return { len: all.len, events: heard(all) }; };
/** What a song says first, by who says it: his lines in the first three scenes he is in. */
const begins = (song, who) => [...song.form()].filter((s) => s[who]?.events.length).slice(0, 3).map((s) => line(s[who]));
const near = (a, b) => Math.min(1, ...a.flatMap((x) => b.map((y) => unlike(x, y))));
const mean = (all) => all.reduce((s, x) => s + x, 0) / all.length, median = (all) => all.toSorted((a, b) => a - b)[all.length >> 1];
/** What its tune has come to. */
const became = ({ book }) => { const all = book.lives.filter(({ rule }) => /tune$/.test(rule.voice ?? "")); return all.length ? [line(all.at(-1).line)] : []; };

/** Forty pairs of a genre, measured: `{ tune, beat, far, used, ms, ... }`. */
export async function measured(genre, { pairs = 40, more = () => {} } = {}) {
  const { default: exported } = await import(`../songs/${genre}.js`), { tune, beat } = WHO[genre];
  const songs = Array.from({ length: 2 * pairs }, (_, i) => { const song = write(exported, `${genre}/${i + 1}`); return { number: i + 1, song, score: perform(song), tune: tune.map((who) => begins(song, who)), beat: beat.map((who) => begins(song, who)), end: became(song) }; });
  const apart = (a, b, what) => mean(a[what].map((x, i) => near(x, b[what][i])));
  const strangers = median(songs.slice(0, pairs).flatMap((a, i) => (a.end.length && songs[i + pairs].end.length ? [near(a.end, songs[i + pairs].end)] : [])));
  const all = Array.from({ length: pairs }, (_, i) => {
    const [a, b] = [songs[i], songs[(i * 7 + 3) % pairs + pairs]], seed = `${genre}/${a.number}x${b.number}`, t = performance.now(), song = bred(exported, seed, [a.song, b.song]), sections = [...song.form()], ms = performance.now() - t;
    const score = perform(song), it = { song, tune: tune.map((who) => begins(song, who)), beat: beat.map((who) => begins(song, who)), end: became(song) }, others = songs.filter((x) => x !== a && x !== b).slice(0, 40);
    const sibling = bred(exported, `${genre}/${b.number}x${a.number}`, [b.song, a.song]);
    const one = {
      seed, ms, scenes: sections.length, meters: a.song.meter === b.song.meter,
      tune: apart(it, a, "tune"), tuneOthers: Math.min(...others.map((x) => apart(it, x, "tune"))), beat: apart(it, b, "beat"), beatFirst: apart(it, a, "beat"), beatOthers: Math.min(...others.map((x) => apart(it, x, "beat"))),
      far: it.end.length ? Math.min(...[a, b].flatMap((x) => [near(it.end, x.tune[0]), x.end.length ? near(it.end, x.end) : 1])) : 0,
      used: song.book.lives.filter(({ rule }) => within(rule).some((r) => r.kin === "own")).length,
      same: [a, b].some((x) => !differ({ ...score, title: x.score.title }, x.score)), siblings: !differ(score, perform(sibling)),
    };
    more(one, song, a.song, b.song);
    return one;
  });
  const share = (f) => all.filter(f).length / all.length;
  return {
    all, strangers, tune: share((x) => x.tune < x.tuneOthers), beat: share((x) => !x.meters || x.beat < x.beatOthers), far: share((x) => x.far > strangers / 2), used: share((x) => x.used > 0),
    same: share((x) => x.same), siblings: share((x) => x.siblings), ms: median(all.map((x) => x.ms)), slowest: Math.max(...all.map((x) => x.ms)),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const asked = process.argv.slice(2);
  mkdirSync("out/children", { recursive: true });
  for (const genre of SONGS.filter((s) => s.breeds && (!asked.length || asked.includes(s.file))).map((s) => s.file)) {
    let left = 5;
    const save = (song) => writeFileSync(`out/children/${song.seed.replace("/", "-")}.js`, `${written(song)}\n/*\n${ruled(song).replaceAll("*/", "* /")}*/\n`);
    const m = await measured(genre, { more: (one, ...songs) => { if (left-- > 0) songs.forEach(save); } });
    const of = (what) => m.all.map((x) => x[what]), told = (all) => `${median(all).toFixed(2)} (most ${Math.max(...all).toFixed(2)})`, percent = (x) => `${Math.round(100 * x)}%`;
    console.log(`${genre}: its first tune is ${told(of("tune"))} from the first parent's, the nearest stranger's ${median(of("tuneOthers")).toFixed(2)}: nearer in ${percent(m.tune)}`);
    console.log(`   its beat is ${told(of("beat"))} from the second's, ${median(of("beatFirst")).toFixed(2)} from the first's, the nearest stranger's ${median(of("beatOthers")).toFixed(2)}: nearer in ${percent(m.beat)}`);
    console.log(`   what its tune came to is ${median(of("far")).toFixed(2)} from the nearest of what they had, two strangers ${m.strangers.toFixed(2)}: more than half of it in ${percent(m.far)}`);
    console.log(`   its own rule was used in ${percent(m.used)}, ${mean(of("used")).toFixed(1)} times; a parent again in ${percent(m.same)}, its sibling in ${percent(m.siblings)}; written in ${m.ms.toFixed(0)} ms, ${m.slowest.toFixed(0)} at most`);
    for (const x of m.all) console.log(`      ${x.seed.padEnd(18)} tune ${x.tune.toFixed(2)}/${x.tuneOthers.toFixed(2)} beat ${x.beat.toFixed(2)}/${x.beatOthers.toFixed(2)} far ${x.far.toFixed(2)} own ${x.used} ${x.ms.toFixed(0)} ms${x.meters ? "" : " (bars of another length)"}`);
  }
}
