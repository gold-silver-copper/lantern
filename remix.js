// From somebody's song to a remix of it in any genre, for whoever has no page: what the page does in its workers is these same calls.

import { prepared } from "./ear/guest.js";
import { Renderer } from "./engine/render.js";
import { planned } from "./ghost/guest/plan.js";
import { DESK, GENRES } from "./ghost/guest/genres.js";
import { history } from "./ghost/commits.js";
import { plain, staged, told } from "./ghost/song.js";
import { balanced } from "./engine/balance.js";
import { perform, write } from "./music/song.js";

export const RATE = 48000;
/** The desk of a genre, with a place at it for who is a guest there. `usual` is the genre's own, `{ master, house }`. */
export const desked = ({ master, house }) => ({ master, house: { ...house, ...DESK.house } });
/** What a seed makes of a song in a genre: `{ title, commits, guest, about }`. */
export function written(genre, { heard, who }, seed) { const { title, code, commits, about } = planned(GENRES[genre], heard, seed); return { title, commits: history(code, commits), guest: who, about }; }

/** `song` is `{ l, r }` at 48 kHz, `parts` nothing or `{ voice: { l, r }, drums: { l, r } }`; `genre` trap, witch-house, dubstep, black-metal or breakcore; `seed` 1, 2, 3 …: another each. Gives `{ l, r, notes, program }`. */
export async function remix(song, { parts = null, genre = "breakcore", seed = 1, ready = null } = {}) {
  if (!Object.hasOwn(GENRES, genre)) throw new RangeError(`there is no genre "${genre}" (there is ${Object.keys(GENRES).join(", ")})`);
  const { default: own } = await import(`./songs/${genre}.js`), it = ready ?? prepared(song, parts), what = written(genre, it, seed), made = write(() => told(genre, what, desked(own.usual)), `${genre}/remix ${seed}`);
  const score = plain(made, perform(made, RATE)), balance = balanced(score, it.tape, DESK.want[genre]), player = new Renderer(...staged(score, it.tape, balance)), l = new Float32Array(score.frames), r = new Float32Array(score.frames);
  for (let at = 0; at < l.length; at += RATE) player.fill(l.subarray(at, Math.min(l.length, at + RATE)), r.subarray(at, Math.min(l.length, at + RATE)));
  const { heard } = it, { about } = what, near = (x) => Math.round(10 * x) / 10;
  const notes = [
    `"${what.title}", ${genre}: ${about.bpm} BPM in ${about.key}, she at ${near(heard.bpm)}, ${about.each} of our beats to one of hers, ${about.up} semitones; the way "${about.way}", ${what.commits.length} commits; balance ${JSON.stringify(balance)}`,
    `heard: ${heard.bars} bars, ${heard.key.tonic} ${heard.key.mode}, hook at bar ${heard.places.hook.bar} (${heard.places.hook.times} times), verse ${heard.places.verse.bar}, quiet ${heard.places.quiet.bar}; somebody sings ${near(heard.somebody)}, ${it.who.heard.voice.length} notes of hers`,
    what.commits.map((c) => `${Math.round(score.at[c.bar] / RATE)}s ${c.drop ? "+ " : ""}${c.why}`).join(" | "),
  ].join("\n");
  return { l, r, notes, program: what.commits };
}
