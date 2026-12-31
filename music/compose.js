// What those who write lines have in common: each draws many from a seed, asks of each what a
// listener would, and keeps the best.

/** The best of so many by how good each is said to be. */
export function best(times, make, good) {
  let [kept, high] = [null, -Infinity];
  for (let i = 0; i < times; i++) {
    const one = make(i);
    const x = good(one);
    if (x > high) [kept, high] = [one, x];
  }
  return kept;
}

/** How far each number is from the one before it. */
export const steps = (d) => d.slice(1).map((x, i) => x - d[i]);

/** Four bars of strokes, louder and louder by `loud`, and higher the smaller `slow` is. */
export const swell = (line, loud, slow, from = 1) => line.map((e) => ({ ...e, vel: 0.2 + (loud * Number(e.at)) / 16, rate: from + Number(e.at) / slow }));
