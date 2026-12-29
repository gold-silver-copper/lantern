// What a page is told of a score: plain numbers and texts, and for each sound
// the place in the song's text that wrote it, and what reads that (`by`: notes, hits, riff). A cut of a tape lights the
// strokes that are on it.

export function view(score) {
  const texts = [], by = [];
  const known = new Map();
  const text = (src) => {
    const key = `${src.by} ${src.text}`;
    if (!known.has(key)) { known.set(key, texts.length); texts.push(src.text); by.push(src.by); }
    return known.get(key);
  };
  const { perBeat } = score;
  // A row a sound: frame, frames, text, from where to where in it, player,
  // the drum it is (or nothing), how hard.
  const lit = [];
  const light = (f, n, src, p, what, vel) => src && lit.push([f, n, text(src), src.from, src.to, p, what ?? "", vel]);
  for (const e of score.events) {
    if (!e.tape) { light(e.f, e.n, e.src, e.p, e.hit, e.vel); continue; }
    const speed = e.rate / (e.slow ?? 1);
    const long = (e.n / perBeat) * speed;
    for (const s of e.tape.beat.events) {
      const at = Number(s.at) - e.from;
      if (at < 0 || at >= long) continue;
      const f = e.f + ((e.rev ? long - at : at) / speed) * perBeat;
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
