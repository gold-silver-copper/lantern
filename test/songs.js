// The songs a test may ask for: the genres that have a file, and how many programs each of them has.
import { existsSync } from "node:fs";
import { write } from "../music/song.js";

export const WRITTEN = ["trap", "witch-house", "dubstep", "black-metal", "breakcore"].filter((file) => existsSync(new URL(`../songs/${file}.js`, import.meta.url)));
/** Songs that stand alone in their file: they are held to what is true of any program, and not to what is true of a genre. */
export const ALONE = ["fractal"];
export const genre = async (file) => (await import(`../songs/${file}.js`)).default;
/** Song `n` of a genre. */
export const of = async (file, n) => write(await genre(file), `${file}/${n}`);
