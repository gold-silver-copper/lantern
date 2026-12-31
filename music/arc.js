// A song as arcs. Somebody begins, goes on for as long as he has breath, and is done; the next has
// long begun. No scene holds them: a mark is only a signpost where one can get on.
//
//   return song({ ... }, () => sail({
//     bars: 97, heat: [[0, 0.2], [40, 0.9], [97, 0.3]], over: way,
//     lanes: { low: [arc(3, 31, breath), arc(34, 80, other)], tune: [arc(9.5, 52, (beats) => sung(beats))] },
//     moves: { low: { room: [[0, -30], [60, -8]] } }, sweeps: { bed: [[0, 0.2], [70, 1]] },
//     marks: [[0, "far off"], [31, "it is under us"], [66, "and gone"]],
//   }));
import { Phrase, rest, through } from "./phrase.js";

/** From a bar to a bar (either may lie between two), a line: a phrase goes round for as long as that, a function is told how many beats it has. */
export const arc = (from, to, line) => {
  if (!(from >= 0 && to > from)) throw new RangeError(`an arc goes from a bar to a later one, not from ${from} to ${to}`);
  return { from, to, line };
};

/** The value of a curve at a bar: `[[bar, value], ...]`, eased from point to point, and level before the first and after the last. */
export function along(points, bar) {
  const i = points.findIndex(([at]) => at > bar);
  if (i === 0) return points[0][1];
  if (i < 0) return points.at(-1)[1];
  const [[a, from], [b, to]] = [points[i - 1], points[i]], x = (bar - a) / (b - a);
  return from + (to - from) * x * x * (3 - 2 * x);
}

/** A piece of a curve, as so many points evenly apart. */
const piece = (points, from, to) => {
  const n = Math.min(48, Math.max(2, Math.ceil((to - from) * 1.5) + 1));
  return Array.from({ length: n }, (_, i) => along(points, from + ((to - from) * i) / (n - 1)));
};

/** All the arcs of a lane, one line as long as the song. */
function laid(who, arcs, bars, meter) {
  return through(arcs.reduce((all, { from, to, line }) => {
    if (to > bars + 1e-9) throw new RangeError(`${who} goes on to bar ${to}, and the song has ${bars}`);
    const beats = (to - from) * meter, said = typeof line === "function" ? line(beats) : line.loop(beats);
    if (!(said instanceof Phrase)) throw new TypeError(`${who}, from bar ${from}: an arc wants a phrase`);
    return all.and((said.len > beats ? said.take(beats) : said).late(from * meter));
  }, rest(bars * meter)));
}

/** Where one can get on, if nobody has said: where somebody begins, but not twice within six bars. */
function signposts(lanes, bars) {
  const out = [[0, ""]];
  for (const [who, { from }] of Object.entries(lanes).flatMap(([who, arcs]) => [arcs].flat().map((a) => [who, a])).sort((a, b) => a[1].from - b[1].from)) {
    const at = Math.round(from);
    if (at - out.at(-1)[0] >= 6 && bars - at >= 4) out.push([at, who]);
  }
  return out;
}

/**
 * The sections of a song of arcs. `lanes`: who, and his arcs, or the one he has. `heat`, `moves` (what of whom on the desk, in its own unit) and `sweeps`: curves over the
 * whole song, by the bar. `marks`: `[bar, name, more]`, `more` what a section may say besides (`gap`, `pace`, `key`, `meter` may not: a song of arcs has one).
 */
export function sail({ bars, meter = 4, heat, over = null, lanes, moves = {}, sweeps = {}, marks = signposts(lanes, bars) }) {
  if (marks[0]?.[0] !== 0) throw new RangeError("the first mark stands at bar 0");
  const all = Object.entries(lanes).map(([who, arcs]) => [who, laid(who, [arcs].flat(), bars, meter)]), way = over && through(over);
  return marks.map(([at, name, more = {}], i) => {
    const to = marks[i + 1]?.[0] ?? bars, [a, b] = [at * meter, to * meter];
    if (!(Number.isInteger(at) && to > at)) throw new RangeError(`the mark "${name}" stands at bar ${at}, the next at ${to}`);
    const hot = piece(heat, at, to);
    // (All of them are named at the first mark, whoever sounds there: a line's own time begins where it is first named.)
    return {
      name, bars: to - at, heat: hot.reduce((x, y) => x + y, 0) / hot.length, ...(way && { over: way }),
      ...Object.fromEntries(all.filter(([, line]) => !i || line.events.some((e) => e.at < b && e.at.plus(e.dur) > a))),
      sweep: Object.fromEntries(Object.entries(sweeps).map(([who, points]) => [who, piece(points, at, to)])),
      move: Object.fromEntries(Object.entries(moves).map(([who, what]) => [who, Object.fromEntries(Object.entries(what).map(([k, points]) => [k, piece(points, at, to)]))])),
      ...more,
    };
  });
}

/** A song's mood as a visitor sets it, each from 0 to 1 and a half if he does not: how dark, how long, how wild. In an address: `5~d80l20w50`. */
export function mood(said = "") {
  const of = (letter) => Math.min(100, Number(new RegExp(`${letter}(\\d{1,3})`).exec(said)?.[1] ?? 50)) / 100;
  return { dark: of("d"), long: of("l"), wild: of("w") };
}
/** What lies so far between two things by a mood: `shade(m.dark, 2400, 700)`. */
export const shade = (x, from, to) => from + (to - from) * x;
