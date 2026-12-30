// Chance from a seed: the same seed draws the same things everywhere.

function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/** A short name for a long text: the same for the same, and as good as never for two (53 bits of it). */
export function mark(text) {
  let [a, b] = [0xdeadbeef, 0x41c6ce57];
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (b & 2097151) + (a >>> 0)).toString(36);
}

/** `rand()` is 0..1; the rest are drawn from it. `seed` is what it was made of. `book` is what a song is written down in while it is thought of (`notebook` in rules.js): every fork has it too. */
export function random(seed, book = null) {
  const name = String(seed);
  let a = hash(name);
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rand.chance = (p) => rand() < p;
  rand.int = (from, to) => from + Math.floor(rand() * (to - from + 1));
  rand.between = (from, to) => from + rand() * (to - from);
  rand.pick = (...all) => {
    const from = all.length === 1 && Array.isArray(all[0]) ? all[0] : all;
    return from[Math.floor(rand() * from.length)];
  };
  rand.shuffle = (all) => {
    const out = [...all];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  /** Chance of its own: what is drawn there moves nothing here. */
  rand.fork = (what) => random(`${name}/${what}`, book);
  rand.book = book;
  rand.seed = name;
  return rand;
}

export const turns = (n) => { const r = Math.floor((n - 1) / 12), q = Math.floor(r / 3); return { beat: r % 3, way: (r + q) % 3, voice: (r + 2 * q) % 3 }; };
