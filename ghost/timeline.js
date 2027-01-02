// What has been done to a program and when, once somebody else has his hand in it: the same list of commits a song is made of,
// cut at the bar one is at and gone on with otherwise. What lies behind is never changed, so what sounds goes on.

/** Bars a text goes on for while nobody knows what comes next, and the most a song may have. */
export const HOLD = 64;
const MOST = 440;

/** The commits up to a bar, the last of them ending there. */
function until(commits, bar) {
  const out = commits.filter((c) => c.bar < bar).map((c) => ({ ...c })), last = out.at(-1);
  if (last) last.bars = bar - last.bar;
  return out;
}
/** Which commit a bar is in. (One that is only typed is no text to stand on.) */
export const which = (commits, bar) => { let k = Math.max(0, commits.findLastIndex((c) => c.bar <= bar)); while (k && commits[k].unfinished) k--; return k; };

/** The ghost lifts his hands: what stands at that bar stays, for as long as it may. */
export function held(commits, bar) {
  const k = which(commits, bar), out = commits.slice(0, k + 1).map((c) => ({ ...c })), last = out.at(-1);
  last.bars = Math.min(MOST, bar + HOLD) - last.bar;
  return out;
}
/** Another text from that bar on, by whoever has his hand in it: as loud as what was there. */
export function written(commits, bar, more) { const { gain } = commits[which(commits, bar)] ?? {}; return [...until(commits, bar), { ...more, ...(gain && { gain }), bar, bars: Math.max(1, Math.min(MOST, bar + HOLD) - bar), drop: false, by: "you" }]; }
/**
 * The ghost goes on where he was: `story` is what he had in mind, `k` the commit of it that he was at. What was written meanwhile is taken back, if anything
 * was; and what comes next comes on the bar of four on which it would have.
 */
export function resumed(commits, bar, story, k, taken) {
  const before = until(commits, bar), next = story[k + 1], own = story[k];
  let rest = next ? (((next.bar - bar) % 4) + 4) % 4 || 4 : Math.max(4, own.bar + own.bars - bar);
  const out = taken ? [...before, { ...own, bar, bars: rest, drop: false, why: `revert "${taken}"` }] : before;
  if (!taken) out.at(-1).bars += rest;
  let at = bar + rest;
  for (const c of story.slice(k + 1)) { out.push({ ...c, bar: at }); at += c.bars; }
  return out;
}
/** Bars that what somebody has sent stands there before the ghost goes on. */
const SENT = 32;
/** The ghost's story with a commit in it that somebody else has sent: it comes where the one after `k` would have, stays a while, and is taken back. */
export function received(story, k, { text, why, hash }) {
  const bar = story[k].bar + story[k].bars, before = story.slice(0, k + 1).map((c) => ({ ...c }));
  return resumed([...before, { text, why, hash, bar, bars: SENT, drop: false, by: "somebody", sent: true }], bar + SENT, story, k, why);
}
/** What of a text is other than it was, by the names of those it is made of: `ask, hook`. */
export function touched(before, after) {
  const parts = (text) => { const out = new Map(); let name = ""; for (const row of text.split("\n")) { const m = /^(?:const|let|function)?\s*([A-Za-z_$][\w$]*)/.exec(row); if (m && !/^\s/.test(row)) name = m[1]; out.set(name, `${out.get(name) ?? ""}\n${row}`.trim()); } return out; };
  const [a, b] = [parts(before), parts(after)], names = [...new Set([...a.keys(), ...b.keys()])].filter((n) => n && a.get(n) !== b.get(n));
  return names.length > 3 ? `${names.slice(0, 3).join(", ")} …` : names.join(", ") || "nothing much";
}
