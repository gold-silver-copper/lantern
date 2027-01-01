// The songs a test may ask for: the genres that have a file, and how many programs each of them has.
import { existsSync } from "node:fs";
import { write } from "../music/song.js";

export const WRITTEN = ["trap", "witch-house", "dubstep", "black-metal", "breakcore", "technical"].filter((file) => existsSync(new URL(`../songs/${file}.js`, import.meta.url)));
export const genre = async (file) => (await import(`../songs/${file}.js`)).default;
/** Song `n` of a genre. */
export const of = async (file, n) => write(await genre(file), `${file}/${n}`);
