// A song's own instrument: one nobody has built, made for this song and with a name of its own.
//
//   const { name, player } = invented(rand, { level: -6 });
//
// It is one of `strange`'s pairs, made larger or smaller, to ring longer or shorter, within what
// can be played: so whatever comes of it is in tune and as loud as anybody.

import { strange } from "../players/index.js";

/** Where strings are moved, which others sound with each (none, its fifth, its octave, its twelfth), and what they are strung on: each is heard at once. */
const strung = (rand) => ({ stands: rand.pick(0.12, 0.27, 0.5), others: rand.pick([[], [1.5], [2], [3]]), body: rand.pick("piano", "violin", "throat", "none") });
/** What each pair may be made like, and what such things are called: by their sound, not by how they are made. */
const KINDS = [
  { by: "bow", on: "strings", like: (rand) => strung(rand), called: ["loom", "ladder", "winter harp", "drawbridge", "weir", "long bed"] },
  { by: "pluck", on: "throat", like: (rand) => ({ size: rand.pick(0.75, 1, 1.35), says: rand.pick("uai", "iau", "uei", "aiu", "oeo", "eua") }), called: ["beggar", "gossip", "toad", "ferryman", "old aunt", "doorkeeper"] },
  { by: "breath", on: "bell", like: (rand) => ({ of: rand.pick("templebell", "bowl", "saron", "bonang"), wind: rand.pick(0.4, 1, 2.5) }), called: ["kettle", "well", "lantern", "chimney", "snow bell", "sleeper"] },
  { by: "breath", on: "strings", like: (rand) => ({ ...strung(rand), wind: rand.pick(0.6, 1.5) }), called: ["aspen", "rigging", "reed bed", "long grass", "attic", "telegraph"] },
];
const WHOSE = ["the drowned", "the glass", "the seventh", "the patient", "the salt", "the borrowed", "the blind", "the northern", "the unlit", "the hollow"];

/** An instrument of a song's own, its `strip` as the song wants it: `{ name, by, on, player }`. */
export function invented(rand, strip = {}) {
  const own = rand.fork("an instrument nobody has built"), { by, on, like, called } = own.pick(KINDS);
  const player = strange({ by, on, ...like(own), ring: own.pick(0.7, 1, 1, 1.5), seed: own.int(1, 999), ...strip });
  return { name: `${own.pick(WHOSE)} ${own.pick(called)}`, by, on, player };
}
