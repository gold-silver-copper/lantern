// Amenable's knife tricks translated into pure Muzyka `slice(...)` lists so every trick
// (stairs, staggers, mirrors, thumbs, zooms, deals, threes, sprints) works identically on
// song tapes (`tape("bed")`, `tape("voice")`) and recorded drum breaks (`drums(...).record(...)`),
// stays readable on the page, and is live-editable by the user.

export const TRICKS = ["stairs", "staggers", "mirrors", "thumbs", "zooms", "deals", "threes", "sprints"];

/** Build a 2-bar (16-eighth, or 2*meter*2) trick array starting at eighth `at` using `slice`. */
export function makeKnife(slice) {
  return function knife(kind, at = 0, { meter = 4, up = 0, isBreak = false } = {}) {
    const m = Math.max(3, Math.round(meter)), bar = 2 * m, o = (x) => at + (isBreak ? ((x % (2 * bar)) + 2 * bar) % (2 * bar) : x);
    const s = (x, opts = {}) => slice(o(x), { up, ...opts });
    const plain = (b) => Array.from({ length: bar }, (_, i) => s(b * bar + i));

    if (kind === "stairs") {
      return [
        ...plain(0).slice(0, bar - 4),
        s(bar - 4, { times: 2 }), s(bar - 3, { times: 3, climb: 4 }),
        s(bar - 2, { times: 4, climb: 7 }), s(bar - 1, { times: 6, climb: 12 }),
        s(bar, { times: 1 }), s(bar + 1, { times: 2, up: up + 2 }),
        s(bar + 2, { times: 4, climb: 7 }), s(bar + 3, { times: 2 }),
        ...plain(1).slice(4, bar - 2),
        s(2 * bar - 2, { times: 8, climb: 12, long: 2 }),
      ];
    }
    if (kind === "staggers") {
      return [
        s(0, { long: 1 }), s(0, { times: 2 }), s(2, { long: 1 }), s(2, { back: true }),
        s(4, { times: 3 }), s(3, { long: 1 }), s(6, { times: 2 }), s(7, { times: 4, climb: 5 }),
        s(bar + 0, { long: 1 }), s(bar + 2, { times: 2 }), s(bar + 1, { back: true }), s(bar + 4, { times: 3 }),
        ...plain(1).slice(4, bar - 2), s(2 * bar - 2, { times: 6, climb: 10, long: 2 }),
      ].slice(0, 2 * bar);
    }
    if (kind === "mirrors") {
      return [
        s(0, { long: bar / 2 }), s(0, { long: bar / 2, back: true }),
        s(bar, { long: 2 }), s(bar, { long: 2, back: true }),
        s(bar + 4, { long: 2 }), s(bar + 4, { long: 2, back: true }),
      ];
    }
    if (kind === "thumbs") {
      const slowA = isBreak ? { slow: 2, long: 2 } : { runs: [1, 0.35], long: 2 };
      const spinB = isBreak ? { times: 4, climb: 12, long: 2 } : { runs: [0.35, 1.7], long: 2 };
      return [
        s(0, { long: 4 }), s(4, slowA), s(6, spinB),
        s(bar, { long: 2 }), s(bar + 2, slowA), s(bar + 4, spinB), s(bar + 6, { times: 6, climb: 12, long: 2 }),
      ];
    }
    if (kind === "zooms") {
      return [
        s(0, { long: 2 }), s(0, { long: 1 }), s(0, { times: 2 }),
        s(2, { times: 3 }), s(2, { times: 4 }), s(2, { times: 6, climb: 7 }),
        s(2, { times: 8, climb: 10 }), s(2, { times: 12, climb: 12 }),
        s(bar, { times: 12, climb: -10 }), s(bar + 1, { times: 6 }), s(bar + 2, { times: 4 }), s(bar + 3, { times: 2 }),
        s(bar + 4, { long: 2 }), s(bar + 6, { times: 16, climb: 14, long: 2 }),
      ];
    }
    if (kind === "deals") {
      const perm = m === 4 ? [0, 5, 2, 7, 1, 6, 4, 3] : Array.from({ length: bar }, (_, i) => (i * 3) % bar);
      return [
        ...perm.map((k, i) => s(k, { back: i === 5, times: i === 7 ? 4 : 1 })),
        ...perm.map((k, i) => s(bar + k, { back: i === 3, times: i === 6 ? 3 : i === 7 ? 6 : 1, climb: i === 7 ? 10 : 0 })),
      ];
    }
    if (kind === "threes") {
      return [
        s(0, { long: 1.5 }), s(2, { long: 1.5 }), s(4, { long: 1, up: up + 12, times: 2 }),
        s(4, { long: 1.5 }), s(6, { long: 1.5 }), s(2, { long: 1, times: 4, climb: 7 }),
        s(bar, { long: 1.5 }), s(bar + 2, { long: 1.5 }), s(bar + 4, { long: 1, up: up + 12, times: 3 }),
        s(bar + 4, { long: 1.5 }), s(bar + 6, { long: 1.5 }), s(bar + 2, { long: 1, times: 6, climb: 12 }),
      ];
    }
    if (kind === "sprints") {
      return [
        s(0, { times: 2, up: up + 12, long: 2 }), s(4, { times: 2, up: up + 12, long: 2 }),
        s(2, { times: 4, up: up + 12, long: 2 }), s(6, { times: 4, up: up + 12, back: true, long: 2 }),
        s(bar, { times: 2, up: up + 12, long: 2 }), s(bar + 4, { times: 2, up: up + 12, long: 2 }),
        s(bar + 2, { times: 8, climb: -10, up: up + 12, long: 4 }),
      ];
    }
    return [...plain(0), ...plain(1)];
  };
}
