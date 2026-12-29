// node test/lab/heavy/broken.js GENRE FROM TO: six seconds about the head of every section,
// gone to as a listener would, looking only for sound that is no number. Who writes it is
// then played alone, and what he plays is cut down to the least that still breaks him.
// node test/lab/heavy/broken.js pairs: every soloist, a held note cut short by a jump, and the next.
import { perform, write } from "../../../music/song.js";
import { Renderer } from "../../../engine/render.js";
import { accordion, cello, flute, gaida, piano, violin } from "../../../players/index.js";

const RATE = 48000, BLOCK = 128;

/** Plays events by one player from a frame on, as a strip does. Where it first is no number, or null. */
function breaks(of, bpm, events, all, from, seconds) {
  const inst = of.make({ rate: RATE, bpm }), [L, R] = [new Float32Array(BLOCK), new Float32Array(BLOCK)], peaks = [];
  for (const job of inst.ready?.(all, from) ?? []) job();
  let next = 0;
  for (; events[next]?.f < from; next++) { const e = events[next]; if (e.f + e.n > from) inst.note({ ...e, n: e.f + e.n - from, f: from }); }
  for (let begin = from; begin < from + seconds * RATE; begin += BLOCK) {
    L.fill(0); R.fill(0);
    let at = 0;
    for (; events[next]?.f < begin + BLOCK; next++) { const to = Math.max(at, events[next].f - begin); if (to > at) inst.run(L, R, at, to); inst.note(events[next]); at = to; }
    if (at < BLOCK) inst.run(L, R, at, BLOCK);
    const bad = L.findIndex((x, i) => !(Math.abs(x) + Math.abs(R[i]) < 1e3));
    if (bad >= 0) return { after: begin + bad - from, value: [L[bad], R[bad]], before: peaks.slice(-6) };
    peaks.push(Math.max(...L.map(Math.abs)).toPrecision(3));
  }
  return null;
}

const told = ({ f, n, midi, vel, heat, slide, hard, tone, bend }, from) => ({ f: f - from, n, midi, vel, heat, slide, hard, tone, bend });
/** The least of these events that breaks him still, and how. */
function least(of, bpm, events, from, seconds) {
  let kept = events;
  for (let i = 0; i < kept.length;) { const less = kept.filter((_, k) => k !== i); if (breaks(of, bpm, less, less, from, seconds)) kept = less; else i++; }
  return { how: breaks(of, bpm, kept, kept, from, seconds), kept: kept.map((e) => told(e, from)) };
}

const [genre, first, last] = process.argv.slice(2);
let wrong = 0;
if (genre === "pairs") {
  const soloists = { violin: violin(), cello: cello({ octave: 3 }), flute: flute({ octave: 4 }), gaida: gaida(), accordion: accordion(), piano: piano() };
  for (const [name, of] of Object.entries(soloists)) for (const cut of [1, 2, 5, 31, 32, 33, 127, 128, 129, 400, 575, 576, 577, 900]) for (const slide of [false, true]) for (const [a, b] of [[74, 72], [72, 72], [81, 91], [60, 69]]) {
    const from = 96000, events = [{ f: from - 9000, n: 9000 + cut, midi: a, vel: 0.5, heat: 0.4, slide }, { f: from + cut, n: 14400, midi: b, vel: 0.5, heat: 0.4 }];
    const how = breaks(of, 150, events, events, from, 0.6);
    if (how) { wrong++; console.log(name, JSON.stringify({ cut, slide, a, b, how })); }
  }
} else {
  const { default: made } = await import(`../../../songs/${genre}.js`);
  for (let n = Number(first); n <= Number(last); n++) {
    const song = write(made, `${genre}/${n}`), score = perform(song);
    for (const section of score.sections) {
      const start = section.f + Math.min(RATE, section.n >> 2), length = Math.min(3 * RATE, section.f + section.n - start);
      try { new Renderer(score, song, start).fill(new Float32Array(length), new Float32Array(length)); } catch (why) {
        wrong++;
        console.log(`${genre} ${n} (${score.kind}, ${score.bpm} bpm), ${section.name}: ${why.message}`);
        const who = why.message.split(" ")[0], p = score.players.indexOf(who), of = song.players[who];
        if (p < 0) continue;
        const { make, ...strip } = of, events = score.events.filter((e) => e.p === p), from = Math.max(0, start - 3 * RATE), seconds = (start + length - from) / RATE;
        console.log(`  ${who}: ${JSON.stringify(strip)}`);
        const how = breaks(of, score.bpm, events, events, from, seconds);
        console.log(`  alone: ${JSON.stringify(how)}`);
        if (how) console.log(`  least: ${JSON.stringify(least(of, score.bpm, events.filter((e) => e.f + e.n > from - RATE && e.f < from + how.after + 1), from, seconds))}`);
        // (Is it only for who jumps there?)
        console.log(`  from its beginning: ${JSON.stringify(breaks(of, score.bpm, events, events, 0, (start + length) / RATE))}`);
      }
    }
  }
}
console.log(`${genre} ${first ?? ""} to ${last ?? ""}: ${wrong} broken`);
process.exitCode = wrong ? 1 : 0;
