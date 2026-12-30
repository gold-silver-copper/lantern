// Who plays tapes and nothing else: what is on them, and how it is cut, is the song's to say.

import { player } from "./dsp.js";
import { Band } from "./drums.js";
import { Tapes } from "./tape.js";

/** A tape machine: it plays the cuts of any `tape(line, player)`, and of a kit's; and of a copy, `tape(cut(print, "ab cd"), deck())`, which it makes over a wire: its strip has no part in that. */
export const deck = (strip = {}) => player((time) => {
  const tapes = new Tapes(time, (kit) => new Band(kit, time.rate));
  return {
    ready(events, from) {
      if (events.some((e) => !e.tape)) throw new TypeError("a deck plays tapes: tape(line, player), or cuts of one");
      return tapes.ready(events, from);
    },
    note(e) { tapes.note(e); },
    resume(e, elapsed) { tapes.note(e, elapsed); },
    run(L, R, from, to) { tapes.run(L, R, from, to); },
  };
}, { level: -6, trim: -7, room: -22, duck: 0.2, cut: 30, ...strip });
