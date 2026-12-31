// A set is one short program and what somebody does to it while it plays. Every line of it is a function that is really called, and what a page
// shows is the text of that very function: so nothing can be on the screen that is not heard, nor the other way about.
//
//   track({ title, bpm, key, players, ... }, [
//     step("intro", 4, 0.4, { hook: () => notes`...` }),
//     step("drop", 8, 1, { kick: () => hits({ ... }), low: () => notes`...` }),        // lines come in
//     step("break", 4, 0.5, { hook: ({ hook }) => ..., kick: OFF, gap: () => 1 }),     // one is changed, one commented out
//     step("again", 8, 1, { kick: ON, gap: GONE }),                                     // and comes back; one is deleted
//   ])
//
// `way` are the chords all others stand over, a line nobody plays (a tape) is there for others to name, `gap` the beats of silence a step ends with. A line may name another, `({ hook }) => hook.octave(1)`; if it names itself, that is what it was before.
import { join, phrase, q, song } from "../../music/index.js";

export const OFF = Symbol("off"), ON = Symbol("on"), GONE = Symbol("gone");
export const step = (name, bars, heat, edits = {}) => ({ name, bars, heat, edits });

// ---- What a line may say besides notes ----
/** A filter over it that opens or shuts, 0 to 1, while the step lasts. */
export const lid = (line, ...points) => ({ line, sweep: points });
/** Every so many times round it is another. */
export const every = (many, line, f) => join(line.loop(line.len.times(many - 1)), f(line));

/** Every note struck again and again, so many beats each, for as long as it lasts. */
export const pulse = (line, each) => phrase(line.events.flatMap((e) => Array.from({ length: Math.round(e.dur / each) }, (_, i) => ({ ...e, at: e.at.plus(q(each).times(i)), dur: q(each) }))), line.len);

/** The text of a line, without the arrow it is called by. */
const textOf = (f) => String(f).replace(/^\s*(?:\(\s*(?:\{[^}]*\})?\s*\)|\w+)\s*=>\s*/, "").replace(/\s*\n\s*/g, " ");

/** A set as a list of whole programs: `states[i].lines` are `{ who, make, text, off }` in the order they stand. */
export function track(about, steps, order) {
  let now = new Map();
  const states = steps.map(({ name, bars, heat, edits }) => {
    now = new Map(now);
    for (const [who, what] of Object.entries(edits)) {
      if (what === GONE) now.delete(who);
      // (Who has not come yet cannot be commented out, nor come back.)
      else if (what === OFF || what === ON) { if (now.has(who)) now.set(who, { ...now.get(who), off: what === OFF }); }
      else {
        // (What it was before stands in its text where its own name is: so a program is always whole.)
        const was = now.get(who), text = textOf(what);
        now.set(who, { who, make: what, was, text: was ? text.replace(new RegExp(`(?<![.\\w])${who}\\b(?!:)`, "g"), () => was.text) : text, off: false });
      }
    }
    const place = (who) => { const i = order.indexOf(who); if (i < 0) throw new ReferenceError(`nobody knows where "${who}" stands`); return i; };
    return { name, bars, heat, lines: [...now.values()].sort((a, b) => place(a.who) - place(b.who)) };
  });
  return { about, states };
}

/** A set, played. */
export const play = ({ about, states }) => song(about, function* () {
  for (const { name, bars, heat, lines } of states) {
    const made = new Map(), all = new Map(lines.map((x) => [x.who, x]));
    const said = (who) => { if (!made.has(who)) { if (!all.has(who)) throw new ReferenceError(`${name}: a line names "${who}", and there is none`); made.set(who, told(all.get(who))); } return made.get(who); };
    // (Who names another line hears it as it is written, whether it is commented out or not.)
    const told = (own) => own.make(new Proxy({}, { get: (_, who) => { const x = who === own.who ? told(own.was) : said(who); return x.line ?? x; } }));
    const section = { name, bars, heat }, sweep = {};
    for (const { who, off } of lines) {
      if (off) continue;
      const x = said(who);
      if (who === "way") section.over = x; else if (who !== "gap" && !(who in about.players)) continue; else if (x.line) { section[who] = x.line; sweep[who] = x.sweep; } else section[who] = x;
    }
    yield { ...section, sweep };
  }
});
