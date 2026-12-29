// What a page is told of a score: plain numbers and texts, and for each sound
// the place in the song's text that wrote it. A cut of a tape lights the
// strokes that are on it.

const kind = (e) => (e.midi !== undefined ? e.midi : e.hit ?? (e.rev ? "tape-back" : "tape"));

export function view(score) {
  const texts = [];
  const known = new Map();
  const text = (t) => {
    if (!known.has(t)) { known.set(t, texts.length); texts.push(t); }
    return known.get(t);
  };
  const perBeat = score.perBar / 4;
  const lit = [];
  const light = (f, n, src) => src && lit.push([f, n, text(src.text), src.from, src.to]);
  for (const e of score.events) {
    if (!e.tape) { light(e.f, e.n, e.src); continue; }
    const long = (e.n / perBeat) * e.rate;
    for (const s of e.tape.beat.events) {
      const at = Number(s.at) - e.from;
      if (at < 0 || at >= long) continue;
      const f = e.f + ((e.rev ? long - at : at) / e.rate) * perBeat;
      light(Math.round(f), Math.round(Number(s.dur) * perBeat), s.src);
    }
  }
  lit.sort((a, b) => a[0] - b[0]);
  return {
    title: score.title, bpm: score.bpm, key: score.key, rate: score.rate, bars: score.bars, perBar: score.perBar,
    frames: score.frames, sounding: score.sounding, players: score.players, texts, lit,
    sections: score.sections.map(({ name, bar, bars, heat }) => ({ name, bar, bars, heat })),
    events: score.events.map((e) => [e.f, e.n, e.p, kind(e), e.vel]),
  };
}
