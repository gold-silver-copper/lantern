// The desk as somebody plays it who has one hand on the faders: what is moved in a scene, as `move` wants it.
//
//   merged(caught(climb, ["tune"], 11, -3), { dub: { again: [0.5, 1.2] } })     one word said again, louder and louder
//   { room: { level: gone(drop, 2) } }                                          and as the floor comes down there is no room

/** Nothing goes there, or comes back (dB). */
export const SHUT = -60;
/** Who strikes with the hands: they stand somewhere else than the feet and the plates. */
const HANDS = ["snare", "clap", "ghost", "rim", "tom", "floor"];

/** A scene in which the hands of a drummer have a strip of their own, `hands`. */
export function apart(scene, who = "drums") {
  const all = scene[who], some = (line) => (line?.events.length ? line : undefined);
  return { ...scene, [who]: some(all?.without(...HANDS)), hands: some(all?.only(...HANDS)) };
}
/** Several moves in one. */
export const merged = (...all) => { const out = {}; for (const one of all) for (const [who, what] of Object.entries(one ?? {})) out[who] = { ...out[who], ...what }; return out; };
/** The last word that one of these begins `before` so many beats are over, sent into the echo so loud: `{ who: { dub: [...] } }`, or nothing where nobody says anything. */
export function caught(scene, whom, before, loud) {
  const long = 4 * scene.bars, all = whom.flatMap((who) => (scene[who]?.loop(long).events ?? []).filter((e) => e.at < before).map((e) => [who, e]));
  if (!all.length) return null;
  const [who, { at, dur }] = all.reduce((a, b) => (b[1].at >= a[1].at ? b : a)), from = Math.floor(at), to = Math.min(from + 2, Math.ceil(at.plus(dur)));
  return { [who]: { dub: Array.from({ length: long + 1 }, (_, b) => (b >= from && b <= to ? loud : SHUT)) } };
}
/** A fader that is shut for the first beats of a scene, and then stands where it always did. */
export const gone = (scene, beats) => Array.from({ length: 4 * scene.bars + 1 }, (_, b) => (b < beats ? SHUT : 0));
/** And one that is shut from a beat on, at once. */
export const cutAt = (scene, beat) => Array.from({ length: 61 }, (_, i) => ((i * 4 * scene.bars) / 60 < beat ? 0 : SHUT));
