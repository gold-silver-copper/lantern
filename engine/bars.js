// Bars and frames: `at` holds the frame each bar of a score begins on, and the
// one its last ends on. (A song may slow down: they are not all as long.)

/** The bar a frame is in, with how far: 3.5 is half way through the fourth. */
export function barOf(at, frame) {
  let [a, b] = [0, at.length - 2];
  while (a < b) { const m = (a + b + 1) >> 1; at[m] <= frame ? (a = m) : (b = m - 1); }
  return a + (frame - at[a]) / (at[a + 1] - at[a]);
}
/** The frame a bar begins on, within the song. */
export const frameOf = (at, bar) => at[Math.max(0, Math.min(at.length - 1, bar))];
