// What songs are dealt, as from shuffled cards: neighbours have none in common until a pack is through.
import { random } from "../../music/random.js";

/** The card of song `n` (from 0) out of a pack; a new shuffle each time round. */
export const deal = (pack, n, name) => random(`endless/${name}/${Math.floor(n / pack.length)}`).shuffle(pack)[n % pack.length];
/** One of several, each as likely as its weight says: `[[3, "a"], [1, "b"]]`. */
export function weighed(rand, all) {
  let at = rand() * all.reduce((s, [w]) => s + w, 0);
  for (const [w, x] of all) if ((at -= w) < 0) return x;
  return all.at(-1)[1];
}
/** So many different ones out of a list, in any order. */
export const some = (rand, all, many) => rand.shuffle(all).slice(0, many);
/** A number as one turns a knob to it. */
export const dec = (x) => String(Math.round(x * 100) / 100);
/** Beats as one writes them: 3/2. */
export const num = (x) => { if (Number.isInteger(x)) return String(x); for (const d of [2, 3, 4, 6, 8]) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return `${Math.round(x * d)}/${d}`; return String(Math.round(x * 100) / 100); };
/** The widest row there may be. */
export const WIDE = 54;
/** Things after one another in rows that are not too wide: the first behind `head`, all others under it or `under` letters in. */
export function wrapped(head, all, tail = "", under = head.length) {
  const rows = [head];
  all.forEach((x, i) => {
    const last = i === all.length - 1, more = x + (last ? tail : ","), row = rows.at(-1), first = row.length === (rows.length === 1 ? head.length : under);
    if (!first && row.length + 1 + more.length > WIDE) rows.push(" ".repeat(under) + more); else rows[rows.length - 1] += (first ? "" : " ") + more;
  });
  return rows.join("\n");
}
