// Root contract for the judge & Node usage (no browser needed):
//   export async function remix(song, { parts, genre, seed }) -> { l, r, notes, program }
// Uses the exact same preparation, producer composition, ghost kit, and Renderer as the browser page.

import { Renderer } from "./engine/render.js";
import { setSong } from "./ghost/kit.js";
import { told } from "./ghost/song.js";
import { perform, write } from "./music/song.js";
import { prepare } from "./remix/ear.js";
import { HOUSE, compose } from "./remix/produce.js";

export const name = "producer";

/**
 * Remix `song` (`{ l, r }` Float32Array at 48000 Hz) in `genre` (`trap`, `witch-house`, `dubstep`, `black-metal`, `breakcore`)
 * with optional separated `parts` (`{ voice: { l, r }, drums: { l, r } }`) and deterministic `seed` (1, 2, 3...).
 * Never mutates inputs. Returns `{ l, r, notes, program }`.
 */
export async function remix(song, { parts = null, genre = "breakcore", seed = 1 } = {}) {
  if (!song?.l?.length) throw new TypeError("remix requires song { l, r } at 48000 Hz");
  const { reel, heard, songInfo } = prepare(song, parts);
  const built = compose(heard, songInfo, { genre, seed });

  // Run the honest Muzyka program through the exact same ghost/song + music/song + Renderer pipeline
  setSong(built.songInfo);
  let made, score;
  try {
    const programSong = told(built.genre, { title: built.title, commits: built.commits }, {
      master: { loud: 2.0, top: 0.4 },
      house: HOUSE,
    });
    made = write(programSong, `remix/${built.genre}/${seed}`);
    score = perform(made, 48000);
    score.tape = reel;
  } finally {
    setSong(null);
  }

  const l = new Float32Array(score.frames), r = new Float32Array(score.frames);
  const player = new Renderer(score, made, 0, null, 0);
  const CHUNK = 48000;
  let at = 0;
  while (at < score.frames) {
    const n = Math.min(CHUNK, score.frames - at);
    player.fill(l.subarray(at, at + n), r.subarray(at, at + n));
    at += n;
  }

  // Final safety check: guarantee finite samples and strict < 0 dBFS ceiling
  let peak = 0;
  for (let i = 0; i < l.length; i++) {
    if (!Number.isFinite(l[i])) l[i] = 0;
    if (!Number.isFinite(r[i])) r[i] = 0;
    const m = Math.max(Math.abs(l[i]), Math.abs(r[i]));
    if (m > peak) peak = m;
  }
  if (peak >= 0.99) {
    const s = 0.96 / peak;
    for (let i = 0; i < l.length; i++) { l[i] *= s; r[i] *= s; }
  }

  const secs = (score.frames / 48000).toFixed(1);
  const notes = [
    built.notes,
    `song: ${heard.bpm.toFixed(1)} bpm, ${heard.key.name}, ${heard.meter}/4, ${heard.bars} bars, ${heard.sings ? "vocal" : "instrumental"}${heard.clean ? " (scnet)" : " (split)"} -> ${secs}s`,
    built.commits.map((c) => `${(score.at[c.bar] / 48000).toFixed(0)}s ${c.drop ? "+ " : ""}${c.why}`).join(" | "),
  ].join("\n");

  return { l, r, notes, program: built.commits };
}
