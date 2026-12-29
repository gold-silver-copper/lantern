// What a page is told of a score: plain numbers and texts, and for each sound
// the place in the song's text that wrote it. A cut of a tape lights the
// strokes that are on it.

const kind = (e) => (e.midi !== undefined ? e.midi : e.hit ?? "tape");

export function view(score) {
  const texts = [];
  const known = new Map();
  const text = (t) => {
    if (!known.has(t)) { known.set(t, texts.length); texts.push(t); }
    return known.get(t);
  };
  const perBeat = score.perBar / 4;
  const tapes = [];
  // A row an event: frame, frames, player, what, how hard; then of a note its
  // bend, its turns a beat, whether it slides and whether it is muted; of a cut
  // which tape, from where to where on it (0 to 1), and whether it runs back.
  const more = (e) => {
    if (!e.tape) return [e.bend ?? 0, e.wob ?? 0, e.slide ? 1 : 0, e.mute ? 1 : 0];
    if (!tapes.includes(e.tape)) tapes.push(e.tape);
    const len = Number(e.tape.beat.len);
    return [tapes.indexOf(e.tape), e.from / len, (e.from + ((e.n / perBeat) * e.rate) / (e.slow ?? 1)) / len, e.rev ? 1 : 0];
  };
  const lit = [];
  const light = (f, n, src, p, what = "") => src && lit.push([f, n, text(src.text), src.from, src.to, p, what]);
  for (const e of score.events) {
    if (!e.tape) { light(e.f, e.n, e.src, e.p, e.hit); continue; }
    const speed = e.rate / (e.slow ?? 1);
    const long = (e.n / perBeat) * speed;
    for (const s of e.tape.beat.events) {
      const at = Number(s.at) - e.from;
      if (at < 0 || at >= long) continue;
      const f = e.f + ((e.rev ? long - at : at) / speed) * perBeat;
      light(Math.round(f), Math.round(Number(s.dur) * perBeat), s.src, e.p, s.hit);
    }
  }
  lit.sort((a, b) => a[0] - b[0]);
  const events = score.events.map((e) => [e.f, e.n, e.p, kind(e), e.vel, ...more(e)]);
  return { tapes, page: {
    title: score.title, kind: score.kind, bpm: score.bpm, key: score.key, rate: score.rate, bars: score.bars, perBar: score.perBar,
    frames: score.frames, sounding: score.sounding, players: score.players, texts, lit,
    sections: score.sections.map(({ name, bar, bars, heat }) => ({ name, bar, bars, heat })),
    events,
  } };
}
