// Her voice as an instrument: who plays notes on it plays the song that was dropped, syllable by syllable.

import { Machine } from "./guest.js";
import { player } from "./dsp.js";

/** How much is in the way of a syllable that is moved by a semitone from where a tape that runs so fast has it, whose length is another (by a factor of two), that lies outside the hook, and of which the ear is not sure; and what speaks for one that follows the last. */
const MOVED = 0.55, LENGTH = 0.8, ELSEWHERE = 0.9, UNSURE = 1.2, FOLLOWS = 1.6;
/** Notes are played by her own syllables: the one that is most like the note, moved by as little as that takes, in her own octave. Those that come one after another as she sang them are one piece of tape, and no cut is heard between them. */
class Words {
  constructor(how, time) {
    const { tape } = time;
    if (!tape) throw new TypeError("there is no song on the tape");
    const { each, lies } = how; this.each = each; this.lies = lies; this.m = new Machine(tape.who, how, time); this.cuts = new Map(); this.seen = { pitch: 0 };
  }
  ready(events) {
    const { words } = this.m.tape, { m, each, lies, cuts } = this, known = new Map(), on = (e) => m.clock.at(e.f).beat;
    let last = null, was = null;
    for (const e of [...events].sort((a, b) => a.f - b.f || b.midi - a.midi)) {
      // (Of a chord she sings the highest.)
      if (!words.length || (was && was.f === e.f)) continue;
      const beats = m.clock.at(e.f + e.n).beat - on(e), gone = was ? on(e) - on(was) : 0, far = (w) => { return lies + ((((e.midi - w.midi - lies) % 12) + 18) % 12) - 6; };
      const cost = (w) => MOVED * Math.abs(far(w) - lies) + LENGTH * Math.abs(Math.log2(beats / (w.long * each))) + (w.hook ? 0 : ELSEWHERE) + UNSURE * (1 - w.sure);
      const after = last !== null && words[last + 1] && Math.abs((words[last + 1].from - words[last].from) * each - gone) < 0.06 ? last + 1 : null;
      const name = `${Math.round(e.midi * 2)}:${beats.toFixed(2)}`;
      let k = known.get(name);
      if (k === undefined) { k = 0; words.forEach((w, i) => { if (cost(w) < cost(words[k])) k = i; }); known.set(name, k); }
      if (after !== null && cost(words[after]) < cost(words[k]) + FOLLOWS) k = after;
      const w = words[k], own = w.long * each, slow = beats > own * 1.15 ? Math.min(2.2, beats / own) : 1;
      cuts.set(e, { f: e.f, n: e.n, vel: Math.min(1, 0.55 + 0.45 * (e.vel ?? 0.75) / 0.75), tape: { each }, from: w.from * each, up: far(w), slow, rate: 1 });
      last = k; was = e;
    }
    return m.ready([...cuts.values()]);
  }
  note(e) { const c = this.cuts.get(e.whole ?? e); if (!c) return; this.seen.pitch = e.midi; if (e.whole) this.m.resume(c, e.f - c.f); else this.m.note(c); }
  run(L, R, from, to) { this.m.run(L, R, from, to); }
}
export const words = ({ up = 0, worn = 0, crush = 1, each = 1, lies = 0, ...strip } = {}) => player((time) => new Words({ up, worn, crush, each, lies }, time), { octave: 4, level: -4, room: -16, echo: -20, duck: 0.1, cut: 130, ...strip });
