// How breakstep cuts. There is one knife, and it does not care what lies under it. A cut is a line of
// pieces, `a` to `p` the eighths of two bars, with marks for what is done to each (see cut.js and
// breakcore.js). Laid on a break it is tape; laid on a growl's sentence it is that sentence with the same
// piece said again, turned round, higher, torn, or out of another mouth. So the two can finish what the
// other has begun: they have two beats each, and who speaks second may take over how the first one went.

import { DRUMMER, MADMAN, SINGER, cutWell, danced, deck, differ, handsOf, hummed, knifeMoves, lived, reached, recorded, timed, tuneMoves, whole } from "./breakcore.js";
import { SAYS, hook } from "./cut.js";
import { SPEECH, TALK, clear, misheard, notUnder, telling, word } from "./dubstep.js";
import { grown, rulebook, unlike } from "./grow.js";
import { chordAt, join, notes, phrase, rest, soundsAt } from "./phrase.js";
import { growing, ownRules } from "./rules.js";
import { pitch, readKey } from "./song.js";
import { least, mod, q } from "./time.js";

/** Beats of a sentence, and how long each of them speaks. */
const SENTENCE = 16, TURN = 2;

// ---- One knife ----

/** One piece of a growl's line as the knife leaves it: `hit` is its letter and its marks. */
function piece(line, from, long, hit) {
  const has = (mark) => hit.includes(mark), times = Number(/\d+/.exec(hit)?.[0] ?? 1), each = long.over(times), slow = has("~");
  let one = line.loop(2 * SENTENCE).slice(from, from.plus(slow ? each.over(2) : each));
  if (slow) one = one.fast(1 / 2);
  if (has("<")) one = SPEECH.back.make({}, one);
  if (has("^")) one = one.up(3);
  if (has("v")) one = one.up(-3);
  if (has("#")) one = one.map((e) => ({ ...e, tone: "blink", wob: 8 }));
  // (The other tape is another mouth.)
  if (/^[A-P]/.test(hit)) one = SPEECH.mouth.make({}, one);
  const climbs = has("/") ? 7 : has("\\") ? -7 : 0;
  return join(Array.from({ length: times }, (_, i) => one.up(Math.round((climbs * i) / times))));
}
/** A growl's sentence under the knife that cuts the break: where the break is as it was taped, so is the growl, and what it holds there it holds. What is very short is bitten. */
export function sliced(line, knife) {
  const pieces = [];
  knife.events.forEach((e, i, all) => {
    const long = least(e.dur, (all[i + 1]?.at ?? knife.len).minus(e.at)), from = q((e.hit.toLowerCase().charCodeAt(0) - 97) / 2 + 8 * Math.floor(e.at / 8)), last = pieces.at(-1);
    if (!(long > 0)) return;
    // (A piece that only goes on from the one before is no cut.)
    if (last && /^[a-p]$/.test(e.hit) && last.hit.length === 1 && /[a-p]/.test(last.hit) && last.at.plus(last.long).is(e.at) && last.from.plus(last.long).is(from)) last.long = last.long.plus(long);
    else pieces.push({ at: e.at, from, long, hit: e.hit });
  });
  return phrase(pieces.flatMap(({ at, from, long, hit }) => piece(line, from, long, hit).events.map((o) => ({ ...o, at: o.at.plus(at), ...(o.dur < 1 / 4 && { tone: "bite", wob: undefined, bend: undefined }) }))), knife.len);
}

/** Two beats of the knife's line. A piece that has begun before them goes on in them. */
const during = (knife, from) => phrase(knife.events.flatMap((e) => {
  const end = least(e.at.plus(e.dur), q(from + TURN)), late = from - e.at;
  if (!(end > from) || e.at >= end) return [];
  if (late <= 0) return [{ ...e, at: e.at.minus(from), dur: end.minus(e.at) }];
  return [{ ...e, at: q(0), dur: end.minus(from), hit: /^[a-p]$/.test(e.hit) ? String.fromCharCode(97 + ((e.hit.charCodeAt(0) - 97 + Math.floor(2 * late)) % 16)) : e.hit }];
}), TURN);
/** The knife's line where a growl has just spoken, two beats later: its pieces and marks, in the rhythm of what the growl said; or as it was, where that was one long word. */
function after(knife, line, from) {
  const said = line.slice(from - TURN, from).events.map((e) => Number(e.at)), at = said.reduce((all, t) => (t - all.at(-1) >= 1 / 8 ? [...all, t] : all), [0]);
  return at.length < 3 ? during(knife, from) : phrase(at.map((t, i) => ({ at: q(t), dur: q(at[i + 1] ?? TURN).minus(t), hit: soundsAt(knife, from + t)?.hit ?? "a", vel: 1 })), TURN);
}
/**
 * Four bars in which a growl (`g`) and a break (`b`) have two beats each, in the order of `turns`: `{ drums, line }`. The break answers a
 * growl in the growl's own rhythm, and every other time with what the knife had in mind.
 */
export function dialogue({ sound }, knife, sentence, turns) {
  const line = sliced(sentence, knife), who = [...turns];
  const answer = join(who.map((x, i) => (x === "b" && who[i - 1] === "g" && i % 4 !== 3 ? after(knife, line, TURN * i) : during(knife, TURN * i))));
  const tape = sound(answer).bars(TURN), only = (all, whose) => join(all.map((x, i) => (who[i] === whose ? x : rest(TURN))));
  return { drums: only(tape, "b"), line: only(line.bars(TURN), "g") };
}
/** A tape that is stopped with a finger: it goes slower and lower until it stands. */
export function stopped(loop, beats, steps = 12) {
  const [e] = loop.events, dur = q(beats).over(steps);
  let from = 0;
  return phrase(Array.from({ length: steps }, (_, i) => {
    const rate = 2 ** (-Math.round(3600 * (i / steps) ** 1.5) / 1200), now = { ...e, at: dur.times(i), dur, from, rate };
    from = Math.round(960 * (from + dur * rate)) / 960;
    return now;
  }), beats);
}

// ---- A song's life ----

/** The sixteenths of a bar about its second and its fourth beat: with a hand there it goes at full time. */
const BACK = [3, 4, 5, 11, 12, 13];
/**
 * All that becomes of a break, a word and a tune: `knives` (four bars of pieces each, a drummer's first and then a madman's, who has listened to the growl),
 * `cuts` those on tape, `talks` (sentences, each note with its mouth in `m`), `tunes` (eight bars). `beats` are the two breaks, `says` is what a word is like.
 */
export function lives(rand, { way, beats, kit, taped, worn, room, says, sings, means }) {
  const habits = new Map(), grows = growing(rand), book = (who, rules, more) => ownRules(rand, who, () => rulebook(rand.fork(`${who}'s rules`), rules, { bent: 2, born: 1, lost: 2, ...more }));
  const say = notes(word(rand.fork("word"), says)).means("snarls").with({ m: 0 }).loop(SENTENCE), pair = ["trade", "say", ["mouth", "say"], 4];
  const first = rand.fork("first").pick(pair, ["ends", pair, ["mouth", ["ask", "say", 7]], 8], ["ends", ["trade", "say", ["mouth", "say"], 8], ["tell", "say", -12], 16]);
  const talks = grown(grows.fork("talk"), first, { env: { say }, moves: SPEECH, rules: book("talk", TALK, { lost: 3 }), many: 7, near: [0.05, 0.5], reach: 0.65, good: telling, apart: misheard, falls: 1, tries: 14, most: 22, habits }).map((x) => x.line);
  const tapes = recorded(rand, beats.map((beat) => ({ beat, kit, bpm: taped, worn, room }))), desk = deck(tapes, 4), plain = whole(4), snares = handsOf(beats[0]), well = cutWell({ meter: 4, snares }), begins = desk.hear(plain);
  const knife = { env: { knife: plain }, moves: knifeMoves(4), rules: book("knife", DRUMMER), wilder: book("mad knife", MADMAN), learnt: [], good: (x, _, wild) => well(x, wild ? 0.6 : 0.4) + danced(desk.hear(x), 4), apart: (a, b) => differ(desk.hear(a), desk.hear(b)), home: (x) => differ(desk.hear(x), begins) };
  const tame = lived(grows.fork("knife"), { ...knife, start: "knife" }, 3, { habits }), knives = lived(grows.fork("mad knife"), { ...knife, start: tame.at(-1).term }, 4, { habits, before: tame, other: timed(talks[3], plain.len) }).map((x) => x.line);
  // (At full time a bar that has lost its backbeat under the knife is as it was taped. In the fourth it has to be the first one: a rush may stand on the other.)
  const taken = desk.sound(plain).bars(), cuts = knives.map((line) => { const heard = desk.hear(line); return join(desk.sound(line).bars().map((bar, b) => (BACK.slice(0, b === 3 ? 3 : 6).some((i) => heard.get(16 * b + i)?.has("snare")) ? bar : taken[b]))); });
  const theme = hook(rand.fork("tune"), way, { says: SAYS[sings], high: 10 }).means(means);
  const tunes = lived(grows.fork("tune"), { start: "tune", env: { tune: theme }, way, moves: tuneMoves(4), rules: book("tune", SINGER), wilder: [], learnt: [], good: hummed(theme, 4), apart: unlike, home: () => 0 }, 3, { habits }).map((x) => reached(x.line, -1, 10));
  return { desk, knives, cuts, loops: tapes, snares, talks, tunes };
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
/**
 * One long wub under some scenes, from one beat of them to another: it stays where it is as long as that is no semitone from anything held over it, and then slides to the
 * nearest place that is none. Between 65 Hz and 165. Where everything would rub it is silent for two beats. It begins at 0 and lasts from `from` to `to`.
 */
export function longest(scenes, { key, octaves, from, to }) {
  const own = readKey(key), held = [];
  let start = 0;
  for (const { bars, over, ...lines } of scenes) {
    for (const [who, line] of Object.entries(lines)) for (const e of line?.events ?? []) {
      if ((e.degree === undefined && !e.chord) || e.dur < 3 / 4) continue;
      const root = e.over ? chordAt(over, e.at)[0] : 1;
      held.push({ who, at: start + e.at, end: start + e.at + e.dur, notes: (e.chord ?? [e.degree + root - 1]).map((d) => mod(pitch(own, d, octaves[who] ?? 1), 12)) });
    }
    start += 4 * bars;
  }
  const places = Array.from({ length: 21 }, (_, i) => i - 9).map((degree) => ({ degree, midi: pitch(own, degree, 2) })).filter(({ midi }) => midi >= 36 && midi <= 52), out = [];
  let last = places.find((x) => x.degree === 1);
  for (let at = from; at < to; at += 2) {
    const dur = Math.min(2, to - at), near = held.filter((e) => e.at < at + dur - 1e-6 && at < e.end - 1e-6);
    const cost = (x) => near.reduce((sum, { who, notes: all }) => sum + (all.some((n) => [1, 11].includes(mod(x.midi - n, 12))) ? 100 : who === "low" && all.some((n) => mod(x.midi - n, 12) === 6) ? 3 : who === "bed" && !all.includes(mod(x.midi, 12)) ? 0.5 : 0), 0) + (x === last ? 0 : 1 + 0.3 * Math.abs(x.midi - last.midi));
    const best = places.reduce((a, b) => (cost(b) < cost(a) ? b : a)), before = out.at(-1);
    if (cost(best) >= 100) continue;
    if (before && best === last && before.at + before.dur === at - from) before.dur += dur; else out.push({ at: at - from, dur, degree: best.degree });
    last = best;
  }
  const { src } = scenes[0].over.events[0];
  return phrase(out.map((e, i) => ({ degree: e.degree, at: q(e.at), dur: q(e.dur), vel: 0.8, src, ...(out[i + 1]?.at === e.at + e.dur && { slide: true }) })), to - from);
}
