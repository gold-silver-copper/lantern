// A song's own instrument: one nobody has built, made for this song and with a name of its own.
//
//   const { name, player } = invented(rand, { level: -6 });
//
// It is one of `strange`'s pairs, made larger or smaller, to ring longer or shorter, within what
// can be played: so whatever comes of it is in tune and as loud as anybody.
//
//   const guest = visitor(rand);          in one song of three somebody brings such a thing,
//   guest.comes(scenes, { key })          once: he has the tune of a scene, at first alone

import { strange } from "../players/index.js";
import { seated } from "./living.js";
import { Phrase, join, rest } from "./phrase.js";

/** Where strings are moved, which others sound with each (none, its fifth, its octave, its twelfth), and what they are strung on: each is heard at once. */
const strung = (rand) => ({ stands: rand.pick(0.12, 0.27, 0.5), others: rand.pick([[], [1.5], [2], [3]]), body: rand.pick("piano", "violin", "throat", "none") });
/** What each pair may be made like, from where to where it is played (MIDI), and what such things are called: by their sound, not by how they are made. */
const KINDS = [
  { by: "bow", on: "strings", reach: [40, 84], like: (rand) => strung(rand), called: ["loom", "ladder", "winter harp", "drawbridge", "weir", "long bed"] },
  { by: "pluck", on: "throat", reach: [36, 72], like: (rand) => ({ size: rand.pick(0.75, 1, 1.35), says: rand.pick("uai", "iau", "uei", "aiu", "oeo", "eua") }), called: ["beggar", "gossip", "toad", "ferryman", "old aunt", "doorkeeper"] },
  { by: "breath", on: "bell", reach: [45, 86], like: (rand) => ({ of: rand.pick("templebell", "bowl", "saron", "bonang"), wind: rand.pick(0.4, 1, 2.5) }), called: ["kettle", "well", "lantern", "chimney", "snow bell", "sleeper"] },
  { by: "breath", on: "strings", reach: [40, 82], like: (rand) => ({ ...strung(rand), wind: rand.pick(0.6, 1.5) }), called: ["aspen", "rigging", "reed bed", "long grass", "attic", "telegraph"] },
];
const WHOSE = ["the drowned", "the glass", "the seventh", "the patient", "the salt", "the borrowed", "the blind", "the northern", "the unlit", "the hollow"];

/** An instrument of a song's own, its `strip` as the song wants it: `{ name, by, on, reach, player }`. */
export function invented(rand, strip = {}) {
  const own = rand.fork("an instrument nobody has built"), { by, on, reach, like, called } = own.pick(KINDS);
  const player = strange({ by, on, ...like(own), ring: own.pick(0.7, 1, 1, 1.5), seed: own.int(1, 999), ...strip });
  return { name: `${own.pick(WHOSE)} ${own.pick(called)}`, by, on, reach, player };
}

/** Who has something to do in a scene besides him who has its tune. */
const others = (scene, sings) => Object.entries(scene).filter(([who, line]) => line instanceof Phrase && who !== "over" && who !== sings);
/** A scene with somebody else at its tune, by himself for its first four bars; then those come in who were there. `beats` are a bar's. */
function brought({ sings, name, ...scene }, what, beats) {
  const bars = Math.max(8, scene.bars), alone = 4 * beats, late = (line) => join(rest(alone), line.loop(bars * beats).skip(alone));
  const [, told] = name.split(": ");
  // (What was drawn for another's throat or said to another's mouth is not his.)
  return { ...scene, ...Object.fromEntries(others(scene, sings).map(([who, line]) => [who, late(line)])), bars, name: `somebody brings ${what}${told ? `: ${told}` : ""}`, [sings]: null, guest: scene[sings].map(({ how, tone, ...e }) => e) };
}

/**
 * Who may come by: `players` and `seats` are for a song's own (empty, if nobody does). `comes(scenes)` gives the scenes with
 * his among them: one somewhere on the way, neither the first nor the last two nor the greatest, that says who `sings` it and has others in it. With
 * a `key` he has the tune where he can play it. The same every time it is asked.
 */
export function visitor(rand, { level = -3 } = {}) {
  if (!rand.fork("does anybody come").chance(1 / 3)) return { players: {}, seats: {}, comes: (scenes) => scenes };
  const { name, player, reach } = invented(rand, { level });
  return {
    players: { guest: player }, seats: { guest: [player, ...reach] },
    comes(scenes, { key = null, beats = 4 } = {}) {
      const may = scenes.filter((s, i) => i > 0 && i < scenes.length - 2 && !s.bare && s[s.sings] && s.heat < 0.95 && others(s, s.sings).length), best = may.filter((s) => s.heat >= 0.45);
      if (!may.length) return scenes;
      const at = rand.fork("and when").pick(best.length ? best : may), scene = brought(at, name, beats);
      return scenes.map((s) => (s === at ? { ...scene, guest: key ? seated(scene.guest, s.key ?? key, player, reach) : scene.guest } : s));
    },
  };
}
