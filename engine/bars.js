// Bars and frames: `at` holds the frame each bar of a score begins on, and the
// one its last ends on. (A song may slow down: they are not all as long.)

/** Frames a second, everywhere. */
export const RATE = 48000;

/** The bar a frame is in, with how far: 3.5 is half way through the fourth. */
export function barOf(at, frame) {
  const bar = Math.max(0, Math.min(at.length - 2, at.findLastIndex((f) => f <= frame)));
  return bar + (frame - at[bar]) / (at[bar + 1] - at[bar]);
}
