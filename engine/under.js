// How far each section is let down behind the master, so that what lies round a blow is softer than the blow: `under` is how many dB, by `called`, and `null` for one that has not been weighed yet.

/** A section as hot as this belongs to a blow. */
const BLOW = 0.78;
export const blows = (s) => s?.heat >= BLOW;
/** A section by what it is called and how hot it is: once somebody has typed into a song its bars lie elsewhere. */
export const called = (s) => `${s.heat} ${s.name}`;
/** With what the blows before and after a section begin: none, one or two. */
export function beside(sections, i) {
  let before = sections.findLastIndex((s, k) => k < i && blows(s)); while (before > 0 && blows(sections[before - 1])) before--;
  return [sections[before], sections.find((s, k) => k > i && blows(s))].filter(Boolean);
}
/** How loud a section comes out, in dB; `null` if nobody knows yet. (What somebody has typed is nobody we know: it is as loud as what it took the place of.) */
export function stands({ sections, under }, i) {
  const own = sections[i].gain ?? 0; if (!under) return own;
  let k = i; while (k >= 0 && !(called(sections[k]) in under)) k--;
  const by = k < 0 ? 0 : under[called(sections[k])]; return by === null ? null : own + by;
}
/** If it cannot be waited for: as far down as the blow beside it, and a little. It stays so. */
export function guessed({ sections, under }, i) { let k = i; while (!(called(sections[k]) in under)) k--; under[called(sections[k])] = Math.min(0, ...beside(sections, k).map((s) => s.gain ?? 0)) - 1; }
