// How breakstep rewrites itself. Two bars of a break are played, taped, and cut by a drummer who
// wants to be danced to: he has breakcore's knife and none of its madness. A bass says a phrase
// of two bars between the kicks, and it is rewritten by what dubstep's growls have learnt to do,
// as long as it goes on leaving holes. The tune takes a step now and then.

import { DRUMMER, SINGER, cutWell, danced, deck, differ, handsOf, hummed, knifeMoves, lived, reached, recorded, tuneMoves, whole } from "./breakcore.js";
import { SAYS, hook } from "./cut.js";
import { SPEECH, TALK, clear, misheard, notUnder } from "./dubstep.js";
import { grown, rulebook, unlike } from "./grow.js";
import { chordAt, join } from "./phrase.js";
import { growing, ownRules } from "./rules.js";
import { pitch, readKey } from "./song.js";
import { least, mod, q } from "./time.js";

const beyond = (x, most) => Math.max(0, x - most);

// ---- What may be done ----

/** A drummer's rules without what shreds: a roll is three or four strokes, and only where a line ends. */
export const GENTLE = [
  ...DRUMMER.filter((r) => r.name !== "rolls").map((r) => (r.name === "goes backwards" ? { ...r, weight: 0.4 } : r)),
  { name: "rolls", from: "?x", to: ["rolls", "?x", 3, ["one of", 2, 4], ["one of", "2", "3", "4"]], weight: 0.7 },
];
/** What a growl can do that has two mouths and no hurry. */
export const CHATTER = TALK.filter((r) => !["is barked at", "is wound up", "drawls", "loses patience"].includes(r.name));

/** Of a bass that talks: it leaves half of the time to others, has said something by the end of two bars, says a thing again, and both mouths have a word. */
export function brief(x) {
  const all = x.events, bars = x.bars(), air = 1 - all.reduce((s, e) => s + Number(e.dur), 0) / x.len, kinds = new Set(bars.map((b) => b.events.map((e) => `${e.at} ${e.degree}`).join())).size;
  const alone = all.every((e) => e.m === all[0]?.m), silent = bars.filter((b, i) => !b.events.length && !bars[i + 1]?.events.length).length;
  return -6 * beyond(0.45, air) - 5 * beyond(air, 0.76) - 0.5 * beyond(all.length / 4, 6) - beyond(1.5, all.length / 4) - (kinds === 1 ? 1 : kinds === 4 ? 0.5 : 0) - (alone ? 3 : 0) - 2 * silent;
}

/** A beat whose every second sixteenth comes late: of each half beat the first takes this much. */
export const shuffled = (beat, swing) => beat.map((e) => { const half = Math.floor(e.at * 2) / 2, on = e.at.minus(half); return on.is(1 / 4) ? { ...e, at: q(half).plus(q(swing).over(2)) } : e; });

/** The sixteenths of a bar about its second and its fourth beat: one hand there, and it is no half time. */
const BACK = [3, 4, 5, 11, 12, 13];

// ---- A song's life ----

/**
 * All that becomes of a break, a phrase and a tune: `cuts` (four bars of tape each), `loops` the two tapes, `talks`
 * (four bars, each note with its mouth in `m`), `tunes` (eight bars). `beats` are the two breaks, `say` two bars of bass.
 */
export function lives(rand, { way, beats, kit, taped, worn, room, swing, say, sings, means }) {
  const habits = new Map(), grows = growing(rand), book = (who, rules, more) => ownRules(rand, who, () => rulebook(rand.fork(`${who}'s rules`), rules, { bent: 2, born: 1, ...more }));
  const tapes = recorded(rand, beats.map((beat) => ({ beat: shuffled(beat, swing), kit, bpm: taped, worn, room }))), desk = deck(tapes, 4), plain = whole(4), snares = handsOf(beats[0]), well = cutWell({ meter: 4, snares });
  const knives = lived(grows.fork("knife"), { start: "knife", env: { knife: plain }, moves: knifeMoves(4), rules: book("knife", GENTLE, { lost: 1 }), wilder: [], learnt: [], good: (x) => well(x, 0.25) + danced(desk.hear(x), 4), apart: (a, b) => differ(desk.hear(a), desk.hear(b)), home: () => 0 }, 6, { habits });
  // (A bar that has lost its backbeat under the knife is as it was taped. In the fourth it has to be the first one: a fill may stand on the other.)
  const whole4 = desk.sound(plain).bars(), cuts = knives.map(({ line }) => { const heard = desk.hear(line); return join(desk.sound(line).bars().map((bar, b) => (BACK.slice(0, b === 3 ? 3 : 6).some((i) => heard.get(16 * b + i)?.has("snare")) ? bar : whole4[b]))); });
  const phrase = say.means("snarls").with({ m: 0 }).loop(16);
  const talks = grown(grows.fork("talk"), ["trade", "say", ["mouth", "say"], 8], { env: { say: phrase }, moves: SPEECH, rules: book("talk", CHATTER, { lost: 3 }), many: 7, near: [0.05, 0.5], reach: 0.5, good: brief, apart: misheard, falls: 1, tries: 14, most: 20, habits }).map((x) => x.line);
  const theme = hook(rand.fork("tune"), way, { says: SAYS[sings], high: 10 }).means(means);
  const tunes = lived(grows.fork("tune"), { start: "tune", env: { tune: theme }, way, moves: tuneMoves(4), rules: book("tune", SINGER, { lost: 2 }), wilder: [], learnt: [], good: hummed(theme, 4), apart: unlike, home: () => 0 }, 3, { habits }).map((x) => reached(x.line, -1, 10));
  return { cuts, loops: tapes, snares: beats.map(handsOf), talks, tunes };
}

// ---- Everybody in his place ----

/** A growl's line with nothing over `highest` (midi) and nothing under 65 Hz: what it says in one breath goes down by octaves together, for note by note it would be another phrase. */
function tucked(line, highest, { key, way }) {
  const own = readKey(key), heard = (e) => { const root = e.over ? chordAt(way, e.at)[0] : 1; return pitch(own, e.degree + root - 1, 1 + (e.oct ?? 0) - (root > 5 ? 1 : 0)); }, breaths = [];
  line.events.forEach((e, i, all) => { if (i && e.at.minus(all[i - 1].at.plus(all[i - 1].dur)) < 1 / 2) breaths.at(-1).push(e); else breaths.push([e]); });
  const down = new Map(breaths.flatMap((all) => { const by = Math.max(0, Math.ceil((Math.max(...all.map(heard)) - highest) / 12)); return all.map((e) => [e, Math.min(by, Math.max(0, Math.floor((heard(e) + Math.min(0, e.bend ?? 0) - 36) / 12)))]); }));
  return line.map((e) => (down.get(e) ? { ...e, oct: (e.oct ?? 0) - down.get(e) } : e));
}
/**
 * A scene as it can be played: the sub from 41 Hz to 123, a growl from 65 Hz to 392 and out of the mud, and nobody
 * holds a note a semitone from one that somebody before him holds: a chord leaves that note out, one alone lets go. The tune is first and gives way to nobody.
 */
export function placed(scene, { key, mouths, octaves }) {
  const len = 4 * scene.bars, where = { key, way: scene.over }, out = { ...scene }, held = [], own = readKey(key);
  if (scene.low) out.low = notUnder(scene.low.loop(len), 28, { ...where, highest: 47 });
  for (const who of mouths) if (scene[who]) out[who] = tucked(out.low ? clear(scene[who].loop(len), out.low, 36, where) : notUnder(scene[who].loop(len), 36, where), 67, where);
  const LONG = 3 / 4;
  for (const who of ["tune", "low", ...mouths, "bed", "other"]) {
    if (!out[who]) continue;
    out[who] = out[who].loop(len).map((e) => {
      if (e.dur < LONG) return e;
      const root = e.over ? chordAt(scene.over, e.at)[0] : 1, end = e.at.plus(e.dur);
      const free = (degree) => {
        const note = mod(pitch(own, degree, octaves[who]), 12);
        if (held.some((h) => h.who !== who && least(end, h.end) - Math.max(e.at, h.at) >= LONG && [1, 11].includes(Math.abs(note - h.note)))) return false;
        held.push({ who, at: Number(e.at), end, note });
        return true;
      };
      if (!e.chord) return free(e.degree + root - 1) ? e : { ...e, dur: q(1 / 2), slide: undefined };
      const chord = e.chord.filter(free);
      return chord.length > 1 ? { ...e, chord } : { ...e, dur: q(1 / 2) };
    });
  }
  return out;
}
