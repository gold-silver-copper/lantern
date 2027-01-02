// Songs without end: for each number what is dealt to it, some tries at a song of that, and the best of them. The same number is the same song for ever.

import { random } from "../../music/random.js";
import { deal } from "./deal.js";
import { from, hers, joined } from "./his.js";
import { NAMED, PLAIN, TELLINGS } from "./stories.js";

/** So many songs at least lie between two of the same thread; and so far back it is known how it was told. */
const APART = 22, LONG = 72;
/** So many songs at most are played out for a number: each costs as much as to open one. */
const PROVED = 3;

/**
 * A genre's songs without end, `{ write(n), fresh(heard, chance), packs, plain, named }`.
 * `packs` are what is dealt, `{ thread: THREADS, lead: [...], ... }`: a song's `cards` have one of each, and which `telling` of its thread. `counts` is how much it matters that two songs next to one another have a card in common.
 * `plain` is what is said when a thread has no more to say, and with that all that may happen; `named` the lists of a thread that are names for who plays (see stories.js).
 * `write(rand, cards, words)` writes a whole song, a `Held` (`new Held(rand, cards, words)`; one that is to be softer or louder than others where it is loudest says so: `peak: [-13, -8]`, LUFS; and a long one that has few commits on purpose says how many at least: `few: 11`); `judge(song)` says `{ y }`, how good it is (0 to 1), or `{ y: null, why, soft }`. Where what was dealt comes to no song, `redraw` says after how many tries which cards are drawn
 * anew: `[[10, ["open", "ends"]], [30, ["lead"]]]`. So whatever a song may fail by has to be in one of them.
 * `prove(song)` is asked last, and only of the best, one after another, at most `PROVED` of them: it may play a song out (pair.js) and says what is wrong with it, or nothing. If none is right the best of them is taken all the same.
 */
export function endless({ genre, packs, counts = {}, write, judge, prove = null, redraw = [], plain = PLAIN, named = NAMED }) {
  const names = Object.keys(packs), all = { ...packs, telling: Array.from({ length: TELLINGS }, (_, i) => i) }, dealt = (n) => Object.fromEntries([...names, "telling"].map((name) => [name, deal(all[name], n, name)]));
  return {
    packs, plain, named,
    /**
     * A song that has as little as can be of those that were heard, the last of them first. Out of many numbers that `chance()` (0 to 1) draws first those are kept whose story was told longest ago, or
     * otherwise: few threads are free at a time, and few of their numbers have another telling. Of these it is the one whose cards are least like those before.
     */
    fresh(heard, chance) {
      const story = (n) => [deal(all.thread, n, "thread"), deal(all.telling, n, "telling")], told = heard.slice(0, LONG).map(story), before = heard.slice(0, 11).map(dealt), apart = Math.min(APART, packs.thread.length - 2), known = new Set(heard), drawn = [];
      for (let i = 0; i < 1500; i++) {
        const n = Math.floor(chance() * 999000), [thread, telling] = story(n);
        if (!known.has(n)) drawn.push({ n, y: told.reduce((y, [t, how], k) => y + (t !== thread ? 0 : k < apart ? 1000 : how === telling ? 40 * (1 - k / LONG) : 0), 0) });
      }
      const few = drawn.sort((a, b) => a.y - b.y).slice(0, 40);
      for (const it of few) { const own = dealt(it.n); before.forEach((was, k) => { for (const card in counts) if (was[card] === own[card]) it.y += counts[card] * (1 - k / 16); }); }
      return few.reduce((a, b) => (b.y < a.y ? b : a)).n;
    },
    /** Song `n`, from 0 on: `{ title, code, commits }`, as one that somebody has written; `about` is for who measures it. With `his`, `{ heard, who }` of ear/guest.js, it is a remix of that. */
    write(n, his = null) {
      const given = dealt(n), no = [];
      let best = null, good = 0, spare = null;
      const all = [];
      for (let i = 0; i < 160 && good < 8 && !(best && i >= 40); i++) {
        const rand = random(`endless/${genre}/${n}/${i}`), other = best && best.i < 10 ? 0 : i, draw = rand.fork("cards"), cards = { ...given };
        for (const [from, which] of redraw) if (other >= from) for (const name of which) cards[name] = draw.pick(packs[name]);
        const s = from(his, genre, rand.fork("his"), n, () => { const s = write(rand, cards, { plain, named }); s.deal = hers(); return s; }), { y, why, soft } = judge(s);
        if (y === null) { no.push(why); if (soft) spare ??= { s, y: 0, cards, why }; continue; }
        good++; all.push({ s, y, cards, i }); if (!best || y > best.y) best = all.at(-1);
      }
      best ??= spare;
      if (prove) best = all.sort((a, b) => b.y - a.y).slice(0, PROVED).find(({ s }) => { const why = prove(s); if (why) no.push(why); return !why; }) ?? best;
      if (!best) throw new Error(`no song for ${n}: ${[...new Set(no)].join(", ")}`);
      if (his) best.s.commits = joined(best.s, best.s.deal, random(`endless/${genre}/${n}/joined`));
      // (He says what he has done when it is done. What he is still typing he has not said to its end.)
      const { title, commits, tells } = best.s, says = tells.tell(commits.map((c) => c.what)).map((x, i) => (commits[i].unfinished ? { ...x, why: x.why.slice(0, -4) } : x));
      return { title, ...(best.s.master && { master: best.s.master }), code: commits[0].text, commits: commits.map(({ bars, text, drop, anew, unfinished }, i) => ({ bars, why: says[i].why, ...(i && { text }), ...(drop && { drop }), ...(anew && { anew }), ...(unfinished && { unfinished }) })), about: { deal: best.s.deal ?? null, y: best.y, no, ...(best.s.duet && { duet: best.s.duet }), peak: best.s.peak ?? null, few: best.s.few ?? null, spare: best.why ?? "", what: commits.map((c) => c.what), said: says.map((x) => x.line), loud: commits.map((c) => c.loud), thread: packs.thread.indexOf(given.thread), cards: best.cards } };
    },
  };
}
