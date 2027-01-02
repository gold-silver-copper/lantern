// A song that nobody has sung, in numbers only: what writers of remixes are told, for tests of what they write (no sound is made of it).
import { random } from "../music/random.js";

/** `{ heard, who }` as ear/guest.js gives them. */
export function made({ seed = 1, bpm = 120, bars = 64, tonic = 4, mode = "minor", somebody = 1, tuning = 0 } = {}) {
  const rand = random(`guest ${seed}`), voice = [];
  for (let b = 0; b < 4 * bars;) { const long = rand.pick(1 / 2, 1, 3 / 2, 2); if (!rand.chance(0.25)) voice.push([b, long, rand.int(-2, 10)]); b += long; }
  const places = Object.fromEntries(Object.entries({ hook: 17, verse: 9, other: 33, quiet: 41, start: 1, end: bars - 4, solo: 33, loud: 17, height: 25, aloud: 9 }).map(([name, bar]) => [name, Math.max(1, Math.min(bars, bar))])), key = { tonic, mode }, chords = Array.from({ length: bars }, (_, b) => [1, 6, 3, 7][b % 4]), words = Array.from({ length: 8 * bars }, (_, h) => (voice.some(([b]) => b === h / 2) ? 0.4 + 0.5 * rand() : 0));
  return {
    heard: { bpm, bars, key, tuning, somebody, places: Object.fromEntries(Object.entries(places).map(([n, bar]) => [n, { bar, times: 3 }])) },
    who: { bpm: bpm * 2 ** (-tuning / 12), bars, key, chords, words, places, heard: { voice, band: chords.map((c, i) => [4 * i, 4, c]), drums: Array.from({ length: 4 * bars }, (_, b) => [b, 1 / 2, { [b % 2 ? "snare" : "kick"]: true }]) } },
  };
}
