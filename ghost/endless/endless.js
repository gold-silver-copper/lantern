// Songs without end: for each number what is dealt to it, some tries at a song of that, and the best of them. The same number is the same song for ever.

import { random } from "../../music/random.js";
import { deal } from "./deal.js";
import { NAMED, PLAIN, TELLINGS } from "./stories.js";

/** So many songs at least lie between two of the same thread; and so far back it is known how it was told. */
const APART = 22, LONG = 72;

/**
 * A genre's songs without end, `{ write(n), fresh(heard, chance), packs, plain, named }`.
 * `packs` are what is dealt, `{ thread: THREADS, lead: [...], ... }`: a song's `cards` have one of each, and which `telling` of its thread. `counts` is how much it matters that two songs next to one another have a card in common.
 * `plain` is what is said when a thread has no more to say, and with that all that may happen; `named` the lists of a thread that are names for who plays (see stories.js).
 * `write(rand, cards, words)` writes a whole song, a `Held` (`new Held(rand, cards, words)`; one that is to be softer or louder than others where it is loudest says so: `peak: [-13, -8]`, LUFS); `judge(song)` says `{ y }`, how good it is (0 to 1), or `{ y: null, why, soft }`. Where what was dealt comes to no song, `redraw` says after how many tries which cards are drawn
 * anew: `[[10, ["open", "ends"]], [30, ["lead"]]]`. So whatever a song may fail by has to be in one of them.
 */
export function endless({ genre, packs, counts = {}, write, judge, redraw = [], plain = PLAIN, named = NAMED }) {
  const names = Object.keys(packs), all = { ...packs, telling: Array.from({ length: TELLINGS }, (_, i) => i) }, dealt = (n) => Object.fromEntries([...names, "telling"].map((name) => [name, deal(all[name], n, name)]));
  return {
    packs, plain, named,
    /** A song that has as little as can be of those that were heard, the last of them first: out of some numbers that `chance()` (0 to 1) draws. */
    fresh(heard, chance) {
      const before = heard.slice(0, LONG).map(dealt), apart = Math.min(APART, packs.thread.length - 2);
      let best = null;
      for (let i = 0; i < 100; i++) {
        const n = Math.floor(chance() * 999000), own = dealt(n);
        let y = 0;
        before.forEach((was, k) => {
          if (was.thread === own.thread) y += k < apart ? 1000 : was.telling === own.telling ? 40 * (1 - k / LONG) : 0;
          if (k < 11) for (const card in counts) if (was[card] === own[card]) y += counts[card] * (1 - k / 16);
        });
        if (!heard.includes(n) && (!best || y < best.y)) best = { n, y };
      }
      return best.n;
    },
    /** Song `n`, from 0 on: `{ title, code, commits }`, as one that somebody has written; `about` is for who measures it. */
    write(n) {
      const given = dealt(n), no = [];
      let best = null, good = 0, spare = null;
      for (let i = 0; i < 160 && good < 8 && !(best && i >= 40); i++) {
        const rand = random(`endless/${genre}/${n}/${i}`), other = best && best.i < 10 ? 0 : i, draw = rand.fork("cards"), cards = { ...given };
        for (const [from, which] of redraw) if (other >= from) for (const name of which) cards[name] = draw.pick(packs[name]);
        const s = write(rand, cards, { plain, named }), { y, why, soft } = judge(s);
        if (y === null) { no.push(why); if (soft) spare ??= { s, y: 0, cards, why }; continue; }
        good++; if (!best || y > best.y) best = { s, y, cards, i };
      }
      best ??= spare;
      if (!best) throw new Error(`no song for ${n}: ${[...new Set(no)].join(", ")}`);
      // (He says what he has done when it is done. What he is still typing he has not said to its end.)
      const { title, commits, tells } = best.s, says = tells.tell(commits.map((c) => c.what)).map((x, i) => (commits[i].unfinished ? { ...x, why: x.why.slice(0, -4) } : x));
      return { title, code: commits[0].text, commits: commits.map(({ bars, text, drop, unfinished }, i) => ({ bars, why: says[i].why, ...(i && { text }), ...(drop && { drop }), ...(unfinished && { unfinished }) })), about: { y: best.y, no, peak: best.s.peak ?? null, spare: best.why ?? "", what: commits.map((c) => c.what), said: says.map((x) => x.line), loud: commits.map((c) => c.loud), thread: packs.thread.indexOf(given.thread), cards: best.cards } };
    },
  };
}
