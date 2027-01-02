// A family of remixes: the songs without end themselves (ghost/endless/), dealt her tune, her chords, her key and her tempo. Each of their songs is one of hers.

import blackMetal from "../endless/black-metal.js";
import breakcore from "../endless/breakcore.js";
import dubstep from "../endless/dubstep.js";
import { firstOf } from "../endless/his.js";
import { host } from "../kit.js";
import trap from "../endless/trap.js";
import witchHouse from "../endless/witch-house.js";

const WHO = { trap, "witch-house": witchHouse, dubstep, "black-metal": blackMetal, breakcore };

/** A song of theirs; where her tune is none that it could be made of, one further on. */
function one(genre, n, song) {
  // (Who lives in it is played through before it is taken: so she has to be there.)
  host(song.who);
  try { for (let k = 0; ; k++) try { return WHO[genre].write(n + 1009 * k, song); } catch (e) { if (k > 8) throw e; } } finally { host(null); }
}
/** See FAMILIES in remixes.js. `about.mouth` says whether her own syllables play the tune. */
export function endlessly(genre, song, seed) {
  const { title, code, commits, about: { deal, cards } } = one(genre, firstOf(song) + seed, song), { bpm, each, up, key, sings, speed } = deal;
  return { title, code, commits, about: { bpm, each, up, key, sings, speed, mouth: commits.some((c) => /\bwords\(/.test(c.text ?? "")), way: `${cards.thread?.titles?.[0] ?? title}` } };
}
