// What a page is told of a score: plain numbers and texts, and for each sound
// the place in the song's text that wrote it, and what reads that (`by`: notes, hits, riff). A cut of a tape lights the
// strokes that are on it.

import { Clock } from "../players/dsp.js";

export function view(score) {
  const texts = [], by = [];
  const known = new Map();
  const text = (src) => {
    const key = `${src.by} ${src.text}`;
    if (!known.has(key)) { known.set(key, texts.length); texts.push(src.text); by.push(src.by); }
    return known.get(key);
  };
  const { perBeat } = score, clock = new Clock(score), beatAt = (f) => clock.at(f).beat;
  /** The frame of a beat that is over within so many frames from one. */
  const frameOf = (beat, from, n) => { let [a, b] = [from, from + n]; while (b - a > 1) { const mid = (a + b) >> 1; if (beatAt(mid) <= beat) a = mid; else b = mid; } return a; };
  // A row a sound: frame, frames, text, from where to where in it, player,
  // the drum it is (or nothing), how hard.
  const lit = [];
  const light = (f, n, src, p, what, vel) => src && lit.push([f, n, text(src), src.from, src.to, p, what ?? "", vel]);
  for (const e of score.events) {
    if (!e.tape) { light(e.f, e.n, e.src, e.p, e.hit, e.vel); continue; }
    // (Where the song slows down its tapes do.)
    const speed = e.rate / (e.slow ?? 1), begins = beatAt(e.f), paced = clock.at(e.f + 1).pace !== 1 || clock.at(e.f + e.n - 1).pace !== 1;
    const long = (paced ? beatAt(e.f + e.n) - begins : e.n / perBeat) * speed;
    for (const s of e.tape.beat.events) {
      const at = Number(s.at) - e.from;
      if (at < 0 || at >= long) continue;
      const gone = (e.rev ? long - at : at) / speed, f = paced ? frameOf(begins + gone, e.f, e.n) : e.f + gone * perBeat;
      light(Math.round(f), Math.round(Number(s.dur) * perBeat), s.src, e.p, s.hit, s.vel);
    }
  }
  lit.sort((a, b) => a[0] - b[0]);
  return {
    title: score.title, kind: score.kind, bpm: score.bpm, key: score.key, at: score.at,
    frames: score.frames, players: score.players, texts, by, lit,
    tapes: [...new Set(score.events.filter((e) => e.tape).map((e) => e.p))],
    sections: score.sections.map(({ name, bar, bars, heat }) => ({ name, bar, bars, heat })),
  };
}
