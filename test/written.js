// node test/written.js [FROM-TO] [GENRE...]: every song written out as text and read again: is it the
// same score, event for event? The texts are left in out/written, and how long they are and take is said.
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { named } from "../music/phrase.js";
import { perform, write } from "../music/song.js";
import { written } from "../music/written.js";
import { SONGS } from "../songs/index.js";

const ROOT = new URL("../", import.meta.url).href;
/** The song a text is, as if it were a file in songs/. */
export const read = async (text) => write((await import(`data:text/javascript,${encodeURIComponent(text.replaceAll('from "../', `from "${ROOT}`))}`)).default, "no chance");
export const of = async (genre, n) => write((await import(`../songs/${genre}.js`)).default, `${genre}/${n}`);

const reel = ({ beat, kit, bpm, worn, room, print, player }) => (player ? print : JSON.stringify([kit, bpm, worn, room, String(beat.len), beat.events.map(({ at, dur, hit, vel, rate = 1 }) => [`${at}`, `${dur}`, hit, vel, rate])]));
const reels = new WeakMap(), known = (tape) => { if (!reels.has(tape)) reels.set(tape, reel(tape)); return reels.get(tape); };
/** An event as it is heard: who plays by name, no place in a text, nothing that says no, and its gestures in no order, for no player asks which was drawn first. */
const heard = (score, { p, src, tape, how, ...e }) => JSON.stringify(Object.entries({ ...e, how: how && named(how), who: score.players[p], tape: tape && known(tape), rate: e.rate ?? 1 }).filter(([, x]) => x !== undefined && x !== false && x !== 0).sort(([a], [b]) => (a < b ? -1 : 1)));
/** Where two scores first differ, or nothing. */
export function differ(a, b) {
  const [x, y] = [a, b].map((s) => s.events.map((e) => heard(s, e)));
  for (const what of ["title", "kind", "bpm", "key", "at", "meter"]) if (`${a[what]}` !== `${b[what]}`) return `${what}: ${a[what]} and ${b[what]}`;
  // (What is moved of somebody who never plays is not in a text.)
  const [d, e] = [a, b].map((s) => JSON.stringify([s.desk && Object.entries(s.desk), s.sections.map(({ move }) => Object.entries(move ?? {}).filter(([who]) => !s.players.includes(who) || s.events.some((o) => s.players[o.p] === who)))]));
  if (d !== e) return `the desk: ${d.slice(0, 300)} and ${e.slice(0, 300)}`;
  const i = x.findIndex((e, k) => e !== y[k]);
  if (i >= 0) return `event ${i}: ${x[i].slice(0, 300)} and ${y[i]?.slice(0, 300)}`;
  return x.length === y.length ? "" : `${x.length} and ${y.length} events`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [range = "1-100", ...asked] = process.argv.slice(2), [from, to] = range.split("-").map(Number);
  let failed = 0;
  mkdirSync("out/written", { recursive: true });
  for (const { file } of SONGS.filter((s) => !asked.length || asked.includes(s.file))) {
    const spent = [], long = [], wrong = [];
    for (let n = from; n <= to; n++) {
      let text = "";
      try {
        const made = await of(file, n), t = performance.now();
        text = written(made);
        spent.push(performance.now() - t); long.push(text.length);
        if (n < from + 6) writeFileSync(`out/written/${file}-${n}.js`, text);
        const not = differ(perform(made), perform(await read(text)));
        if (not) throw new Error(not);
      } catch (e) { wrong.push(`${file} ${n}: ${e.message.slice(0, 700)}`); if (text) writeFileSync(`out/written/WRONG-${file}-${n}.js`, text); }
    }
    const at = (all, p) => Math.round(all.sort((a, b) => a - b)[Math.min(all.length - 1, Math.floor(p * all.length))] ?? 0);
    console.log(`${file.padEnd(15)} ${wrong.length} wrong; characters: median ${at(long, 0.5)}, most ${at(long, 1)}; ms: median ${at(spent, 0.5)}, most ${at(spent, 1)}`);
    for (const x of wrong.slice(0, 8)) console.log(`   ${x}`);
    failed += wrong.length;
  }
  process.exitCode = failed ? 1 : 0;
}
