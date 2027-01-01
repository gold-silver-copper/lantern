// What a page and a judge ask for: a remix of a song in a genre, as commits, and the desk it is played at.

import { history } from "../commits.js";
import { DESK, GENRES } from "./genres.js";
import { planned } from "./plan.js";

export { GENRES };
export const WANT = DESK.want;
/** The desk of a genre, with a place at it for who is a guest there. `usual` is the genre's own, `{ master, house }`. */
export const desked = ({ master, house }) => ({ master, house: { ...house, ...DESK.house } });
/** What a seed makes of a song in a genre: `{ title, commits, guest, about }`. */
export function written(genre, { heard, who }, seed) { const { title, code, commits, about } = planned(GENRES[genre], heard, seed); return { title, commits: history(code, commits), guest: who, about }; }

