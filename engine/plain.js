// A score as nothing but numbers and words. So a text that anybody may have typed runs in one place, and what it comes to is played in another that has
// the song somebody has brought, which no text ever sees.

import * as MAKERS from "../players/index.js";
import { asked } from "../players/dsp.js";

/** A tape of drums as plain numbers. */
function bare(all) {
  const known = new Map(), flat = ({ src, ...e }) => e;
  return all.map((event) => {
    const e = flat(event);
    if (!e.tape || e.tape.song) return e;
    if (e.tape.player) throw new TypeError("beside a song of yours only drums are cut from a tape");
    if (!known.has(e.tape)) { const { beat, kit, worn, room, bpm, print } = e.tape; known.set(e.tape, { kit, worn, room, bpm, print, beat: { len: Number(beat.len), events: beat.events.map((s) => ({ ...flat(s), at: Number(s.at), dur: Number(s.dur) })) } }); }
    return { ...e, tape: known.get(e.tape) };
  });
}
/** What `perform` has made of a song, as it goes from one thread to another. */
export function plain({ light, ...score }, song) {
  const who = Object.fromEntries(score.players.map((name) => { const { name: maker, given } = asked.get(song.players[name].make); return [name, [maker, given]]; }));
  return { ...score, events: bare(score.events), who, master: song.master };
}
/** That as the renderer takes it: `[score, song]`. `tape` is the song somebody has brought. */
export function staged(score, tape) {
  const players = Object.fromEntries(score.players.map((name) => { const [maker, given] = score.who[name]; if (!Object.hasOwn(MAKERS, maker)) throw new TypeError(`nobody is called ${maker}`); return [name, MAKERS[maker](...given)]; }));
  return [{ ...score, tape }, { players, master: score.master }];
}
