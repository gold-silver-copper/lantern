// The song as it lies on the tape: whole numbers of 16 bits, both sides of all of it, of its voice and of its drums. (Its bed is what is
// left, and is worked out as it is played.) So eight minutes of it fit into a telephone.

/** What may be heard of it, each as sides of the tape and how much of them: all, the voice, the drums, the bed (neither), the band (no voice), the groove (no drums). */
export const PARTS = { all: [["a", 1]], voice: [["v", 1]], drums: [["d", 1]], bed: [["a", 1], ["v", -1], ["d", -1]], band: [["a", 1], ["v", -1]], groove: [["a", 1], ["d", -1]] };

/** A sample is so many of these steps: what is twice as loud as full still fits. */
export const GRAIN = 1 / 16384;
const LIMIT = 32767;

export const steps = (x, from = 1) => { const out = new Int16Array(x.length), g = from / GRAIN; for (let i = 0; i < x.length; i++) { const y = Math.round(x[i] * g); out[i] = y > LIMIT ? LIMIT : y < -LIMIT ? -LIMIT : y || 0; } return out; };

/** `song` is `{ l, r }`; `parts` `{ voice: { l, r }, drums: { l, r } }`, of a loudness `grain` a step (1 for numbers up to 1). */
export function taped({ l, r }, parts) {
  const { grain = 1 } = parts, side = (x) => [steps(x.l, grain), steps(x.r, grain)], a = [steps(l), l === r ? null : steps(r)];
  a[1] ??= a[0];
  return { a, v: side(parts.voice), d: side(parts.drums), grain: GRAIN };
}
