// How far each section is let down behind the master, so that what lies round a blow is softer than the blow: `under` is how many dB, by `called`, and `null` for one that has not been weighed yet.

/** A section as hot as this belongs to a blow. */
const BLOW = 0.78;
export const blows = (s) => s?.heat >= BLOW;
/** A section by what it is called and how hot it is: once somebody has typed into a song its bars lie elsewhere. */
export const called = (s) => `${s.heat} ${s.name}`;
/** So many dB under the blow before it any other section lies at least, and under the one that it leads to. */
const AFTER = 3, BEFORE = 8;
/** With what the blows before and after a section begin, `[section, how far it lies under that]`: none, one or two. */
export function beside(sections, i) {
  let before = sections.findLastIndex((s, k) => k < i && blows(s)); while (before > 0 && blows(sections[before - 1])) before--;
  return [[sections[before], AFTER], [sections.find((s, k) => k > i && blows(s)), BEFORE]].filter(([s]) => s);
}
/** How loud a section comes out, in dB; `null` if nobody knows yet. (What somebody has typed is nobody we know: it is as loud as what it took the place of.) */
export function stands({ sections, under }, i) {
  const own = sections[i].gain ?? 0; if (!under) return own;
  let k = i; while (k >= 0 && !(called(sections[k]) in under)) k--;
  const by = k < 0 ? 0 : under[called(sections[k])]; return by === null ? null : own + by;
}
/** The section with which the last blow begins: no other blow is louder than that, but as much softer as it was asked to be. */
export function greatest(sections) { let i = sections.findLastIndex(blows); while (i > 0 && blows(sections[i - 1])) i--; return sections[i]; }
/** If it cannot be waited for: a blow stays as it is, any other section comes as far down as the blow beside it, and half of the way that is asked, for most are softer in any case. It stays so. */
export function guessed({ sections, under }, i) { let k = i; while (!(called(sections[k]) in under)) k--; under[called(sections[k])] = blows(sections[k]) ? 0 : Math.min(0, ...beside(sections, k).map(([s, far]) => (s.gain ?? 0) - far / 2)); }
