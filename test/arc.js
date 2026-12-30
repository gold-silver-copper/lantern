// node test/arc.js OTHER GENRE FROM TO: how songs go, in this checkout and in another, by numbers: what is
// asked of an arc, and whether what makes it hurts. No number here says that it is good.
//
// node test/arc.js OTHER pairs GENRE:N...: the way into the greatest scene of each, there and here, for ears (test/pairs.js).
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { isMainThread } from "node:worker_threads";
import { spread } from "./cores.js";

const RATE = 48000, db = (x) => 10 * Math.log10(Math.max(x, 1e-12)), mean = (all) => all.reduce((a, b) => a + b, 0) / (all.length || 1), mod = (x, n) => ((x % n) + n) % n;
/** A song of a checkout, and what plays it. */
async function song(root, genre, n) {
  const load = (path) => import(pathToFileURL(`${resolve(root)}/${path}`)), [{ write, perform, readKey, pitch }, { Renderer }, file] = await Promise.all([load("music/song.js"), load("engine/render.js"), load(`songs/${genre}.js`)]);
  const from = performance.now(), made = write(file.default, `${genre}/${n}`), score = perform(made), wrote = performance.now() - from;
  return { made, score, wrote, Renderer, readKey, pitch, again: () => perform(write(file.default, `${genre}/${n}`)) };
}
/** The greatest scene: the hottest, and of those the last. */
const crown = ({ sections }) => sections.findLastIndex((s) => s.heat === Math.max(...sections.map((x) => x.heat)));

function written({ made, score, readKey, pitch, wrote, again }) {
  const sections = [...made.form()], chords = new Set(), notes = score.events.filter((e) => e.midi !== undefined && e.n > RATE / 20);
  let [out, all, slots] = [0, 0, 0];
  score.sections.forEach((s, i) => {
    const key = readKey(sections[i].key ?? made.key), own = new Set(key.scale.map((x) => (x + key.tonic) % 12));
    for (const e of notes) if (e.f >= s.f && e.f < s.f + s.n) { all += e.n; if (!own.has(mod(Math.round(e.midi), 12))) out += e.n; }
    for (const { chord, turns } of sections[i].over?.events ?? []) { slots++; chords.add([...new Set(chord.map((d) => mod(pitch(key, d, 4, turns), 12)))].sort((a, b) => a - b).join()); }
  });
  // A semitone, or that and an octave, held against another for a quarter of a second and more.
  let rubs = 0;
  notes.forEach((a, i) => { for (let k = i + 1; k < notes.length && notes[k].f < a.f + a.n; k++) { const b = notes[k], both = Math.min(a.f + a.n, b.f + b.n) - b.f, x = Math.abs(a.midi - b.midi); if (both > RATE / 4 && [1, 11, 13].includes(Math.round(x))) rubs += both; } });
  const same = JSON.stringify(score.events.map(({ f, n, p, midi, hit, vel }) => [f, n, p, midi, hit, vel])) === JSON.stringify(again().events.map(({ f, n, p, midi, hit, vel }) => [f, n, p, midi, hit, vel]));
  return { chords: chords.size, outside: (100 * out) / all, rubs: (100 * rubs) / all, seconds: score.sounding / RATE, wrote, same: same ? 1 : 0 };
}

/** What `work` is given is one song: played in both, by turns. */
export async function work([other, genre, n]) {
  const out = [];
  for (const root of n % 2 ? [other, "."] : [".", other]) {
    const one = await song(root, genre, n), { score, made, Renderer } = one, it = new Renderer(score, made), block = RATE / 10, levels = [], L = new Float32Array(block), R = new Float32Array(block), from = performance.now();
    let [l, r] = [0, 0];
    while (!it.over) {
      it.fill(L, R);
      // (What is under 100 Hz counts for less to an ear.)
      let s = 0;
      for (let i = 0; i < block; i++) { l += 0.013 * (L[i] - l); r += 0.013 * (R[i] - r); s += (L[i] - 0.8 * l) ** 2 + (R[i] - 0.8 * r) ** 2; }
      levels.push(db(s / block / 2));
    }
    const ms = performance.now() - from, top = crown(score), own = (s) => levels.slice(Math.round(s.f / block), Math.round((s.f + s.n) / block)), loud = score.sections.map((s) => db(mean(own(s).map((x) => 10 ** (x / 10))))), sorted = [...levels.slice(0, Math.round(score.sounding / block))].sort((a, b) => a - b);
    const most = loud[top], rest = loud.filter((_, i) => i !== top), hush = (from, to) => { let [run, best] = [0, 0]; for (const x of levels.slice(from, to)) { run = x < most - 18 ? run + 1 : 0; best = Math.max(best, run); } return best / 10; };
    const at = Math.round(score.sections[top].f / block);
    out[root === "." ? 1 : 0] = { ...written(one), "crown over the scene before": top ? most - loud[top - 1] : 0, "crown over the mean": most - mean(rest), "crown is loudest": most >= Math.max(...rest) ? 1 : 0, range: sorted[Math.floor(0.95 * sorted.length)] - sorted[Math.floor(0.1 * sorted.length)], "silence before it, s": hush(Math.max(0, at - 40), at + 3), "cost, ms a second": (ms * RATE) / score.frames, told: score.sections.map((s, i) => `${s.name.slice(0, 22)} ${loud[i].toFixed(0)}`).join(" | ") };
  }
  return out;
}

if (isMainThread) {
  const [other, genre, ...more] = process.argv.slice(2);
  if (genre === "pairs") {
    const { laid } = await import("./pairs.js"), pairs = [];
    for (const [genre, n] of more.map((x) => x.split(":"))) {
      const heard = async (root) => {
        const { score, made, Renderer } = await song(root, genre, n), at = score.sections[crown(score)].f, start = Math.max(0, at - 24 * RATE), long = Math.min(score.sounding - start, 46 * RATE), L = new Float32Array(long), R = new Float32Array(long);
        new Renderer(score, made, start).fill(L, R);
        return { L, R, title: made.title, scene: score.sections[crown(score)].name };
      };
      const [then, now] = [await heard(other), await heard(".")];
      pairs.push({ ask: `${genre.replace("-", " ")}: “${now.title}”`, what: `${genre} ${n}, into "${now.scene}"`, sought: now, other: then });
    }
    laid("arc", pairs, { title: "Which one gets to you?", says: "Each pair is the way into the greatest place of one song, twice: as Lantern wrote it before, and as it writes it now. Equally loud. Which one would you rather go on listening to?", choice: "gets to me" });
  } else {
    const [from, to] = more.map(Number), all = await spread(import.meta.url, Array.from({ length: to - from + 1 }, (_, i) => [other, genre, from + i]));
    all.forEach(([a, b], i) => console.log(`${genre} ${from + i}\n  then ${a.told}\n  now  ${b.told}`));
    console.log(`\n${`${genre} ${from} to ${to}`.padEnd(30)} then     now   better in, least and most now`);
    for (const key of Object.keys(all[0][0]).filter((k) => k !== "told")) { const [a, b] = [0, 1].map((k) => all.map((x) => x[k][key])); console.log(`${key.padEnd(30)} ${mean(a).toFixed(2).padStart(6)} ${mean(b).toFixed(2).padStart(7)}   up in ${b.filter((x, i) => x > a[i] + 1e-9).length} of ${b.length}   ${Math.min(...b).toFixed(1)} to ${Math.max(...b).toFixed(1)}`); }
  }
}
