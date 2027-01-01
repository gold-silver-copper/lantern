// What a page is told of a score: plain numbers and texts, and for each sound
// the place in the song's text that wrote it, and what reads that (`by`: notes, hits, riff). A cut of a tape lights the
// strokes that are on it.

import { Clock } from "../players/dsp.js";

/** How wide a held note is, from 0 to 1, four times a beat: how far it is open, and the turns of its mouth. Nothing, for one that only stands there. */
function breathing({ how, wob }, beats) {
  if (beats < 6 || !(how?.rate || how?.open || how?.force || how?.bright || wob)) return [];
  const at = (g, x, none) => { if (!g) return none; const u = (g.from + (g.to - g.from) * x) * (g.points.length - 1), i = Math.min(g.points.length - 1, Math.floor(u)); return g.points[i] + ((g.points[i + 1] ?? g.points[i]) - g.points[i]) * (u - i); };
  const many = Math.min(1600, Math.ceil(beats * 4));
  let turn = 0;
  return Array.from({ length: many }, (_, i) => {
    const x = i / many, rate = at(how?.rate, x, wob ?? 0), wide = 0.5 + 0.45 * at(how?.open ?? how?.force ?? how?.bright, x, 0);
    turn += (rate * beats) / many;
    return Math.round(100 * Math.min(1, Math.max(0.05, wide * (!rate ? 1 : rate > 1.6 ? (i % 2 ? 1 : 0.45) : 0.62 - 0.38 * Math.cos(2 * Math.PI * turn))))) / 100;
  });
}

export function view(score) {
  const texts = [], by = [];
  const known = new Map();
  const text = (src) => {
    const key = `${src.by} ${src.text}`;
    if (!known.has(key)) { known.set(key, texts.length); texts.push(src.text); by.push(src.by); }
    return known.get(key);
  };
  /** The strokes and notes on a tape, in its beats; on a copy those on what it was cut from (as many as one can follow). */
  const laid = new Map(), strokes = ({ beat }) => {
    if (!laid.has(beat)) laid.set(beat, beat.events.flatMap((e) => {
      if (!e.tape) return [e];
      const speed = e.rate / (e.slow ?? 1), long = e.dur * speed;
      return strokes(e.tape).filter((s) => s.at >= e.from && s.at < e.from + long).map((s) => ({ ...s, at: Number(e.at) + (e.rev ? e.from + long - s.at : s.at - e.from) / speed, dur: s.dur / speed }));
    }).slice(0, 4000));
    return laid.get(beat);
  };
  const { perBeat } = score, clock = new Clock(score), beatAt = (f) => clock.at(f).beat;
  /** The frame of a beat that is over within so many frames from one. */
  const frameOf = (beat, from, n) => { let [a, b] = [from, from + n]; while (b - a > 1) { const mid = (a + b) >> 1; if (beatAt(mid) <= beat) a = mid; else b = mid; } return a; };
  // A row a sound: frame, frames, text, from where to where in it, player,
  // the drum it is (or nothing), how hard.
  const lit = [];
  const light = (f, n, src, p, what, vel) => src && lit.push([f, n, text(src), src.from, src.to, p, what ?? "", vel]);
  for (const e of score.events) {
    if (!e.tape) {
      light(e.f, e.n, e.src, e.p, e.hit, e.vel);
      // (On each page it is held into it stands again.)
      if (e.through) for (const s of score.sections) if (s.f > e.f && s.f < e.f + e.n) light(s.f, e.f + e.n - s.f, e.src, e.p, e.hit, e.vel);
      continue;
    }
    // (A piece of a tape that a text has cut lights that text too.)
    light(e.f, e.n, e.src, e.p, "", e.vel);
    // (Where the song slows down its tapes do.)
    const speed = e.rate / (e.slow ?? 1), begins = beatAt(e.f), paced = clock.at(e.f + 1).pace !== 1 || clock.at(e.f + e.n - 1).pace !== 1;
    const long = (paced ? beatAt(e.f + e.n) - begins : e.n / perBeat) * speed;
    // (Of the song that somebody has brought no stroke is written.)
    if (e.tape.song) continue;
    for (const s of strokes(e.tape)) {
      const at = Number(s.at) - e.from;
      if (at < 0 || at >= long) continue;
      const gone = (e.rev ? long - at : at) / speed, f = paced ? frameOf(begins + gone, e.f, e.n) : e.f + gone * perBeat;
      light(Math.round(f), Math.round(Number(s.dur) * perBeat), s.src, e.p, s.hit, s.vel);
    }
  }
  lit.sort((a, b) => a[0] - b[0]);
  return {
    // (What a song says of its own text, for who shows that: a string, and nobody here reads it.)
    light: score.light ?? "",
    title: score.title, kind: score.kind, bpm: score.bpm, key: score.key, at: score.at,
    frames: score.frames, players: score.players, texts, by, lit,
    // The landscape: frame, frames, player, key (none: a stroke), how hard, and for one that breathes how wide it is on its way.
    notes: score.events.map((e) => [e.f, e.n, e.p, e.midi ?? -1, e.vel, breathing(e, e.n / perBeat)]),
    tapes: [...new Set(score.events.filter((e) => e.tape).map((e) => e.p))],
    sections: score.sections.map(({ name, bar, bars, meter, heat }) => ({ name, bar, bars, heat, ...(meter && { meter }) })),
  };
}
