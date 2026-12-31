// The songs a test may ask for: those of the menu that are written. (That none is missing is a law of its own, in music.test.js.)
import { existsSync } from "node:fs";
import { write } from "../music/song.js";
import { SONGS } from "../songs/index.js";

export const WRITTEN = SONGS.map(({ file }) => file).filter((file) => existsSync(new URL(`../songs/${file}.js`, import.meta.url)));
/** Song `n` of a genre, a number, or one with a mood: `12~d0l0w0`. */
export const of = async (genre, n) => write((await import(`../songs/${genre}.js`)).default, `${genre}/${n}`);
/** The ends of the three moods: where a song has the fewest of everything, and the most. */
export const ENDS = ["~d0l0w0", "~d100l100w100"];
