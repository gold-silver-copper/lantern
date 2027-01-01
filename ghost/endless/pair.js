// What has become of two who live: a song played out silently, and told in numbers. What is good is for each genre to say.
//
//   const { her, him } = lived(s.commits)                       // ghost/song.js: each his past, in beats of the song
//   const { had, whole } = pair(her, him, { from: 8, to: 24 })  // bars
//   if (still(him, { from: 8, to: 24 }) < 20 || whole < 16) …   // it was over before the blow
//
// (To play a song out costs as much as to open it, some 20 ms: do it with the few that have passed all else, or with the bars that matter: `lived(s.commits.slice(0, 9))`.)
export { lived } from "../song.js";

const NEAR = 1e-3, same = (a, b) => Math.abs(a - b) < NEAR, sounds = (e) => e.is !== null && (typeof e.is !== "object" || Object.values(e.is).some(Boolean)), told = (is) => (typeof is === "object" ? Object.keys(is).filter((k) => is[k]).join("+") : String(is));
/** The notes that begin in bars `from` to `to` (that one not any more), silence left out. All bars of it have `meter` beats; where that changes it is asked in pieces, and `since` is the beat that bar `from` begins at. */
export const within = (past, { from, to, meter = 4, since = from * meter }) => past.filter((e) => sounds(e) && e.from >= since - NEAR && e.from < since + (to - from) * meter - NEAR);
/** Each of those bars as a text: when somebody strikes in it, and what. */
export function bars(past, { from, to, meter = 4, since = from * meter }) { const all = Array.from({ length: to - from }, () => []); for (const e of within(past, { from, to, meter, since })) { const at = e.from - since, k = Math.floor(at / meter + NEAR); all[k].push(`${(at - k * meter).toFixed(2)}:${told(e.is)}`); } return all.map((x) => x.join(" ")); }

/**
 * Of two, over some bars: `had`, what part of her notes he strikes with her, and `steps`, what part with the same step, whatever the octave (`octave` steps are one); `whole`, the first bar in which he has all of hers (`null`, if none); `beside`, how many of his
 * strokes fall a sixteenth beside one of hers; `often`, his strokes a bar; `unlike`, how many unlike bars he has; `again`, what part of his bars is as the one `round` bars before.
 */
export function pair(her, him, { octave = 7, round = 4, ...where }) {
  const { from, to, meter = 4, since = from * meter } = where, a = within(her, where), b = within(him, where), mate = (e) => b.find((x) => same(x.from, e.from)), part = (n, all) => (all ? n / all : 0), his = bars(him, where);
  let whole = null;
  for (let k = 0; k < to - from && whole === null; k++) { const own = a.filter((e) => Math.floor((e.from - since) / meter + NEAR) === k); if (own.length && own.every(mate)) whole = from + k; }
  return {
    had: part(a.filter(mate).length, a.length), steps: part(a.filter((e) => { const x = mate(e); return x && typeof x.is === "number" && (((x.is - e.is) % octave) + octave) % octave === 0; }).length, a.length), whole,
    beside: b.filter((x) => a.some((e) => same(Math.abs(e.from - x.from), 1 / 4)) && !a.some((e) => same(e.from, x.from))).length, often: part(b.length, to - from), unlike: new Set(his).size, again: part(his.filter((x, k) => k >= round && x === his[k - round]).length, Math.max(0, his.length - round)),
  };
}
/** The bar from which on he only repeats what he did `round` bars before, to the end of those bars; `to`, if he never comes to rest. */
export function still(past, { round = 4, ...where }) { const all = bars(past, where); let k = all.length; while (k > round && all[k - 1] === all[k - 1 - round]) k--; return k > all.length - round ? where.to : where.from + k; }
/** How far two turns of the same song go apart in some bars, 0 to 1: what part of his bars is another, when one letter is. `a` and `b` are his pasts in the one and in the other. */
export function apart(a, b, where) { const [x, y] = [bars(a, where), bars(b, where)]; return x.filter((bar, k) => bar !== y[k]).length / x.length; }
