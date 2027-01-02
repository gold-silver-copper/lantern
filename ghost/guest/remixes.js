// What a page and a judge ask for: a remix of a song in a genre, as commits, and the desk it is played at.

import { history } from "../commits.js";
import { endlessly } from "./endless.js";
import { DESK, GENRES } from "./genres.js";
import { planned } from "./plan.js";

export { GENRES };
export const WANT = DESK.want;
/** The desk of a genre, with a place at it for who is a guest there. `usual` is the genre's own, `{ master, house }`. */
export const desked = ({ master, house }) => ({ master, house: { ...house, ...DESK.house } });
/**
 * Who writes remixes: families, each with a way of its own to go about a song. One is `(genre, { heard, who, how }, seed) => { title, code, commits, about }`: `genre` its name ("trap"), `heard` and `who` what ear/guest.js knows of the song, `how` "net" or (while the voice is guessed at, and nobody may be left alone with it) "ear" or "part", `seed` 1, 2, 3 … counted for him alone; `commits` as
 * in a file in songs/, `about` at least `{ bpm, each, up, key }`. He writes of her with the kit's `song`, and has nothing else of her. To join he is put into this list, and that is all.
 */
export const FAMILIES = [(genre, song, seed) => planned(GENRES[genre], song, seed), endlessly];
/** Whose turn it is at a seed, and which of his own it is: they take turns, so that the next is always by somebody else. */
export const turnOf = (seed, many = FAMILIES.length) => { const n = Math.max(0, Math.round(seed) - 1); return { by: n % many, seed: Math.floor(n / many) + 1 }; };
/** What a seed makes of a song in a genre: `{ title, commits, guest, about }`. */
export function written(genre, song, seed) {
  const turn = turnOf(seed), { title, code, commits, about } = FAMILIES[turn.by](genre, song, turn.seed);
  return { title, commits: history(code, commits), guest: song.who, about: { ...about, by: turn.by } };
}
