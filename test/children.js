// node test/children.js [GENRE...]: are they their parents' children? Forty pairs of each genre: what a
// child begins with beside its parents and beside forty strangers, what its tune has come to, whether its
// own rule was used, and how long it takes to write. Five children of each and their parents are left in out/children.
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { misheard } from "../music/dubstep.js";
import { unlike } from "../music/grow.js";
import { rest, soundsAt, stack } from "../music/phrase.js";
import { ruled, within } from "../music/rules.js";
import { bred, perform, write } from "../music/song.js";
import { strange } from "../music/thall.js";
import { written } from "../music/written.js";
import { SONGS } from "../songs/index.js";
import { differ } from "./written.js";

/** What was done to a tune, by half beats: nothing, silence, another note, a note where there was none. */
const wounds = (was, is) => Array.from({ length: 2 * was.len }, (_, i) => { const [a, b] = [was, is].map((x) => soundsAt(x, i / 2)?.degree); return a === b ? 0 : b === undefined ? 1 : a === undefined ? 3 : 2; });
/** And to a riff, by strokes: longer or shorter, bent, on another fret, left out; and how it goes round and ends. */
const gestures = (was, is) => {
  const [a, b] = [was, is].map((x) => x.cell.match(/\.|[^.][-^_~]*/g) ?? []), kind = (x) => (x === "." ? "." : x[0] === "x" ? "x" : x[0] === "0" ? "0" : "f");
  return [...Array.from({ length: 12 }, (_, i) => (!a[i] || !b[i] ? (a[i] === b[i] ? 0 : 1) : `${Math.sign(b[i].length - a[i].length)}${/[\^_]/.test(b[i]) && !/[\^_]/.test(a[i])}${kind(a[i]) === kind(b[i])}`)).map((x) => (x === "0falsetrue" ? 0 : x)), ...["home", "eats", "ask", "land"].map((k) => (String(was[k]) === String(is[k]) ? 0 : 1))];
};
/** How unlike the marks are that two songs bear from their first steps. */
const marked = (a, b) => mean(a.slice(0, 3).map((x, k) => { const y = b[k] ?? []; let [off, all] = [0, 0]; x.forEach((m, i) => { if (m || y[i]) { all++; if (m !== y[i]) off++; } }); return all ? off / all : 0; }));

/** Who has the tune in a genre, and who what the second parent gives, or how what was done to his line is seen (`marks`); and how far apart two lines are of the voice it lives by (`breeds` in songs/index.js). */
const WHO = { trap: { tune: ["hook"], beat: ["drums", "low"], apart: unlike }, breakcore: { tune: ["tune"], beat: ["drums", "low"], apart: unlike }, dubstep: { tune: ["tune"], beat: ["mouths"], apart: misheard }, "witch-house": { tune: ["hook"], marks: wounds, apart: unlike }, thall: { tune: ["riff"], marks: gestures, apart: strange } };
/** What a dubstep song is known by is its word, whichever mouths say it. */
const BAND = new Set(["over", "drums", "low", "tune", "line", "bed", "word", "air"]);
const says = (s, who) => (who === "mouths" ? stack(...Object.entries(s).filter(([x, l]) => l?.events && !BAND.has(x)).map(([, l]) => l), rest(0)) : s[who]);
const LONG = 32, HOT = { many: 2, heat: 0.9 };
/** A line as strokes and notes: of a tape what is struck on it. */
const heard = (line) => (line.events.some((e) => e.tape) ? line.events.flatMap((e) => (e.tape ? e.tape.beat.events.filter((s) => s.at >= e.from && s.at < e.from + e.dur * e.rate).map((s) => ({ ...s, at: e.at.plus(Math.round(16 * (e.rev ? Number(e.dur) - (s.at - e.from) / e.rate : (s.at - e.from) / e.rate)) / 16) })) : [e])) : line.events);
const line = (x) => { const all = x.loop(LONG); return { len: all.len, events: heard(all) }; };
/** What some of a song say first, together: their lines in the first few scenes where all of them are, and no cooler than that. */
const begins = (song, who, { many = 3, heat = 0 } = {}) => [...song.form()].filter((s) => (s.heat ?? 0.7) >= heat && who.every((x) => says(s, x)?.events.length)).slice(0, many).map((s) => who.map((x) => line(says(s, x))));
/** How near one of these is to one of those. */
const near = (a, b) => Math.min(1, ...a.flatMap((x) => b.map((y) => mean(x.map((l, i) => unlike(l, y[i]))))));
const mean = (all) => all.reduce((s, x) => s + x, 0) / all.length, median = (all) => all.toSorted((a, b) => a - b)[all.length >> 1];
/** All that has become of the voice it lives by. (Some come home at the end: how far one was is seen where he was furthest.) */
const became = ({ book }, voice) => book.lives.filter(({ rule }) => new RegExp(`\\b${voice}\\b`).test(rule.voice ?? "")).map((x) => (x.line.events ? line(x.line) : x.line));

/** Forty pairs of a genre, measured: `{ tune, beat, far, used, ms, ... }`. */
export async function measured(genre, { pairs = 40, more = () => {} } = {}) {
  const { default: exported } = await import(`../songs/${genre}.js`), { tune, beat, marks, apart: off } = WHO[genre], { breeds } = SONGS.find((s) => s.file === genre);
  const second = (song) => { const path = marks && song.book.paths.get(breeds); return marks ? (path ? path.steps.map((x) => marks(path.start, x.line)) : []) : begins(song, beat, HOT); };
  const songs = Array.from({ length: 2 * pairs }, (_, i) => { const song = write(exported, `${genre}/${i + 1}`); return { number: i + 1, song, score: perform(song), tune: begins(song, tune), beat: second(song), end: became(song, breeds) }; });
  const apart = (a, b, what) => (what === "beat" && marks ? (a.beat.length && b.beat.length ? marked(a.beat, b.beat) : 1) : near(a[what], b[what])), furthest = (it, others) => Math.max(0, ...it.end.map((x) => Math.min(1, ...others.flatMap((o) => o.end.map((y) => off(x, y))))));
  const strangers = median(songs.slice(0, pairs).flatMap((a, i) => (a.end.length && songs[i + pairs].end.length ? [off(a.end.at(-1), songs[i + pairs].end.at(-1))] : [])));
  const all = Array.from({ length: pairs }, (_, i) => {
    const [a, b] = [songs[i], songs[(i * 7 + 3) % pairs + pairs]], seed = `${genre}/${a.number}x${b.number}`, t = performance.now(), song = bred(exported, seed, [a.song, b.song]), sections = [...song.form()], ms = performance.now() - t;
    const score = perform(song), it = { song, tune: begins(song, tune), beat: second(song), end: became(song, breeds) }, others = songs.filter((x) => x !== a && x !== b).slice(0, 40);
    const sibling = bred(exported, `${genre}/${b.number}x${a.number}`, [b.song, a.song]);
    const one = {
      seed, ms, scenes: sections.length, gives: song.book.parents.gives.length > 0,
      tune: apart(it, a, "tune"), tuneOthers: Math.min(...others.map((x) => apart(it, x, "tune"))), beat: apart(it, b, "beat"), beatFirst: apart(it, a, "beat"), beatOthers: Math.min(...others.map((x) => apart(it, x, "beat"))),
      far: furthest(it, [a, b]),
      used: song.book.lives.filter(({ rule }) => within(rule).some((r) => r.kin === "own")).length,
      same: [a, b].some((x) => !differ({ ...score, title: x.score.title }, x.score)), siblings: !differ(score, perform(sibling)),
    };
    more(one, song, a.song, b.song);
    return one;
  });
  const share = (f) => all.filter(f).length / all.length;
  return {
    all, strangers, tune: share((x) => x.tune < x.tuneOthers), beat: share((x) => !x.gives || x.beat < x.beatOthers), far: share((x) => !x.gives || x.far > strangers / 2), used: share((x) => !x.gives || x.used > 0), gives: share((x) => x.gives),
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
    console.log(`   what the second gives is ${told(of("beat"))} from the second's, ${median(of("beatFirst")).toFixed(2)} from the first's, the nearest stranger's ${median(of("beatOthers")).toFixed(2)}: nearer in ${percent(m.beat)}`);
    console.log(`   where its ${SONGS.find((s) => s.file === genre).breeds} was furthest it is ${median(of("far")).toFixed(2)} from the nearest of what they had, two strangers ${m.strangers.toFixed(2)}: more than half of it in ${percent(m.far)}`);
    console.log(`   its own rule was used in ${percent(m.used)}, ${mean(of("used")).toFixed(1)} times; a parent again in ${percent(m.same)}, its sibling in ${percent(m.siblings)}; written in ${m.ms.toFixed(0)} ms, ${m.slowest.toFixed(0)} at most; ${percent(1 - m.gives)} have nothing but rules from the second and are not judged`);
    for (const x of m.all) console.log(`      ${x.seed.padEnd(18)} tune ${x.tune.toFixed(2)}/${x.tuneOthers.toFixed(2)} beat ${x.beat.toFixed(2)}/${x.beatOthers.toFixed(2)} far ${x.far.toFixed(2)} own ${x.used} ${x.ms.toFixed(0)} ms${x.gives ? "" : " (nothing but rules from the second)"}`);
  }
}
