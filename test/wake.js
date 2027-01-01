// Every player of a song woken with all that he is asked for, without a sound: what only an instrument refuses (a rate it has not, a word it does not know) is told here, and not first to who listens.
//
// node test/wake.js [GENRE...] [--many 120]: who refuses what, in the songs that are written and in so many of those without end.
import { fileURLToPath } from "node:url";
import { perform, write } from "../music/song.js";
import { WRITTEN, genre } from "./songs.js";

/** What of an event makes it another thing to be asked for: a drum, a word, the gestures that are drawn on it, and how far they go. */
const kind = (e) => JSON.stringify([e.hit ?? "", e.tone ?? "", !!e.tape, !!e.slide, !!e.hard, e.bend ?? 0, Object.keys(e.how ?? {})]);
/** Who of a song refuses what he is asked for, each a line: his name, where it is, and what he says. Nothing, if all are content. */
export function refused(made, score) {
  const { rate, bpm, players, events, sections } = score, wrong = [];
  for (const [p, name] of players.entries()) {
    const own = events.filter((e) => e.p === p), says = (what, e) => wrong.push(`${name}${e ? `, "${sections.findLast((s) => s.f <= e.f)?.name}"` : ""}: ${what.message}`), make = () => made.players[name].make({ rate, bpm, clock: score.clock, ...(score.tape && { tape: score.tape }) });
    let inst;
    try { inst = make(); inst.ready?.(own, 0); } catch (e) {
      // (Whose note it was he does not say: so each is asked alone.)
      says(e, own.find((x) => { try { make().ready?.([x], 0); return false; } catch { return true; } }) ?? own[0]); continue;
    }
    // (He is given the note itself and no copy: a singer knows his notes again.)
    const known = new Set();
    for (const e of own) { const k = kind(e); if (known.has(k)) continue; known.add(k); try { inst.note(e); } catch (x) { says(x, e); } }
  }
  return wrong;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), k = args.indexOf("--many"), many = k < 0 ? 120 : Number(args[k + 1]), files = args.filter((_, i) => k < 0 || (i !== k && i !== k + 1));
  let bad = 0;
  for (const file of files.length ? files : WRITTEN) {
    const song = await genre(file), numbers = [...Array.from({ length: song.many }, (_, i) => i + 1), ...(song.endless ? Array.from({ length: many }, (_, i) => song.many + 1 + i) : [])], t = performance.now();
    let own = 0;
    for (const n of numbers) { const made = write(song, `${file}/${n}`), all = refused(made, perform(made)); if (all.length) { own++; if (own <= 6) console.log(`  REFUSED ${file} ${n}: ${all.slice(0, 3).join(" | ")}`); } }
    bad += own; console.log(`${file}: ${own} of ${numbers.length} songs have somebody who refuses; ${((performance.now() - t) / numbers.length).toFixed(0)} ms a song`);
  }
  process.exitCode = bad ? 1 : 0;
}
