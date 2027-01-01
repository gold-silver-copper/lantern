// From somebody's song to a remix of it in a genre, the whole way, for whoever has no page: the page does the same, in threads.
//
//   const { l, r, notes, program } = await remix({ l, r }, { parts: { voice, drums }, genre: "trap", seed: 1 })     // 48000 Hz

import { plain, staged } from "./engine/plain.js";
import { Renderer } from "./engine/render.js";
import { prepared } from "./hear/on.js";
import { perform, write } from "./music/song.js";

export const GENRES = ["trap", "witch-house", "dubstep", "black-metal", "breakcore"];
/** A genre's songs (songs/GENRE.js). */
export const genreOf = async (name) => { if (!GENRES.includes(name)) throw new RangeError(`there is no "${name}" (there is ${GENRES.join(", ")})`); return (await import(`./songs/${name}.js`)).default; };

/** A song as `{ tape, his }` (hear/on.js) and a genre's number `seed`, as `{ story, score, made }`. */
export function composed(genre, name, his, seed) {
  const story = genre.remix(his, seed), made = write(genre.from(story), `${name}/${seed}`), score = perform(made);
  return { story, made, score };
}
/** That as sound. `to`, in seconds, if not all of it is wanted. */
export function rendered({ score, made }, tape, to = Infinity) {
  const n = Math.min(score.frames, Math.round(to * 48000)), player = new Renderer(...staged(plain(score, made), tape)), l = new Float32Array(n), r = new Float32Array(n);
  for (let at = 0; at < n; at += 48000) player.fill(l.subarray(at, Math.min(n, at + 48000)), r.subarray(at, Math.min(n, at + 48000)));
  return { l, r };
}
/** How a remix is told of, in a few lines. */
export function noted({ story, score }, his) {
  const drops = story.commits.filter((c) => c.drop), mouth = story.commits.some((c) => /\bwords\(/.test(c.text)), each = /^const each = (\S+)/m.exec(story.commits[0].text)?.[1] ?? "1";
  return [
    `"${story.title}", ${score.bpm} BPM in ${score.key}; the song goes ${his.bpm.toFixed(1)} in ${his.meter}, one of its beats lasts ${each} of these`,
    `${his.sung ? "somebody sings" : "nobody is heard to sing"}; ${mouth ? "the tune is played by her own syllables, and the others listen to that" : "an instrument has her tune, and she sings over it"}`,
    `${story.commits.length} commits, ${drops.length} blows, at bars ${drops.map((c) => c.bar + 1).join(", ")}`,
  ];
}

/** `song` is `{ l, r }` at 48000 Hz, `parts` `{ voice: { l, r }, drums: { l, r } }` or nothing. The same seed is the same remix. */
export async function remix(song, { parts = null, genre = "trap", seed = 1 } = {}) {
  const { tape, his } = prepared(song, parts), all = composed(await genreOf(genre), genre, his, seed), sound = rendered(all, tape);
  return { ...sound, notes: noted(all, his), program: all.story.commits };
}
