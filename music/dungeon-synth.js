// What centuries do to a tune. Nobody wrote it down: whoever sang it wore
// something smooth, forgot a line and mended it, put a turn where he had breath
// left, and the next took the turn for the tune. Here each of these is a rule
// for `grown`, and strokes and fingers go by the same rules as the tune, so
// that what the singers have learned the drummers learn after them. The
// chords grow old with it, and its mode turns one note at a time.
//
//   const plan = planned(rand, forms, { meter, bpm });          the scenes, and which telling each has
//   const life = story(rand, { tune, plan, rules, ages, ... }); the tellings
//   met(tune, life.at(-1).tune, mode, meter)                    the oldest and the newest, sung together
//   housed(scene, { key, meter, players })                      a scene in which nobody is in anybody's way

import { best, steps } from "./compose.js";
import { rows } from "./counterpoint.js";
import { grown, joined, made, rulebook, unlike } from "./grow.js";
import { seated } from "./living.js";
import { ownRules, stillThere } from "./rules.js";
import { ground, journey, transposed } from "./old.js";
import { Phrase, chordAt, hits, inBars, join, part, soundsAt } from "./phrase.js";
import { pitch, readKey } from "./song.js";
import { ZERO, mod, q } from "./time.js";

// ---- What can become of a line ----

/** Which bars something happens to. The last is home, and is left alone. */
const WHERE = { all: () => true, answers: (i) => i % 2 === 1, turns: (i) => i % 4 > 1, climb: (i) => i === 4 || i === 5, later: (i) => i > 3, ends: (i) => i % 4 === 3 };
/** Where a bar of so many beats begins for the second time: five are three and two, six twice three, seven four and three. */
const AGAIN = { 3: 2, 4: 2, 5: 3, 6: 3, 7: 4 };
/** A note's weight in its bar: 3 on the first beat, 2 where it begins again, 0 between beats. */
const weight = ({ at }, meter) => (at % 1 ? 0 : Number(at) === 0 ? 3 : Number(at) === AGAIN[meter] ? 2 : 1);

/** What a hand puts in the place of a note so many beats long, from which it goes on by `to` steps: `[step, beats]`, or nothing. */
const GRACES = {
  turn: (long) => long >= 3 / 2 && [[0, long - 3 / 4], [1, 1 / 4], [0, 1 / 4], [-1, 1 / 4]],
  run: (long, to) => long >= 1 && Math.abs(to) >= 3 && Math.abs(to) <= 5 && [[0, long - 1 / 2], [Math.sign(to), 1 / 4], [2 * Math.sign(to), 1 / 4]],
  step: (long, to) => (long >= 1 && Math.abs(to) === 2 ? [[0, long / 2], [to / 2, long / 2]] : long >= 2 && [[0, long - 1], [1, 1 / 2], [0, 1 / 2]]),
};
/** The last two beats before home. The first is of the fourteenth century: under the leading note once more, and up. */
const CLOSES = { landini: [[1, 1], [0, 1 / 2], [-1, 1 / 2]], falls: [[4, 1 / 2], [3, 1 / 2], [2, 1]], under: [[2, 1 / 2], [1, 1 / 2], [0, 1]], horns: [[5, 1], [2, 1]] };
/** Bars that are danced. */
const CELLS = {
  4: { lilt: rows("2/3 1/3 2/3 1/3 2/3 1/3 1")[0], reel: rows("1/2 1/2 1/2 1/2 1/2 1/2 1")[0], strut: rows("3/4 1/4 3/4 1/4 1 1")[0] },
  3: { lilt: rows("1 1/2 1 1/2")[0], reel: rows("1/2 1/2 1/2 1/2 1")[0], strut: rows("3/4 1/4 1/2 1 1/2")[0] },
  5: { lilt: rows("1 1/2 1 1/2 1 1")[0], reel: rows("1/2 1/2 1/2 1/2 1 1 1")[0], strut: rows("3/4 1/4 1 1 3/4 1/4 1")[0] },
  6: { lilt: rows("2 1 2 1")[0], reel: rows("1 1 1 1 1 1")[0], strut: rows("3/2 1/2 1 2 1")[0] },
  7: { lilt: rows("2 1 1 2 1")[0], reel: rows("1 1 1 1 1 1 1")[0], strut: rows("3/2 1/2 2 3/2 1/2 1")[0] },
};

/** A bar without the notes that go: who sang before each holds on. */
function lost(bar, goes) {
  const out = [];
  for (const e of bar.events) {
    const last = out.at(-1);
    if (!last || !goes(e)) out.push(e);
    else if (!e.hit) out[out.length - 1] = { ...last, dur: e.at.plus(e.dur).minus(last.at) };
  }
  return new Phrase(out, bar.len);
}
/** Strokes put where there are none of the same yet. */
const between = (bar, strokes) => bar.and(strokes.filter((s) => s.at < bar.len && !bar.events.some((e) => e.hit === s.hit && e.at.is(s.at))));

/** Quick notes made even: what was an ornament has the weight of the tune. */
function evened(bar) {
  const groups = [];
  for (const e of bar.events) if (e.at.d === 1 || !groups.length) groups.push([e]); else groups.at(-1).push(e);
  return new Phrase(groups.flatMap((all) => {
    if (all.every((e) => e.dur >= 1 / 2)) return all;
    const span = all.reduce((s, e) => s.plus(e.dur), ZERO), first = span.minus((all.length - 1) / 2), thirds = first < 1 / 2;
    // (A run that filled a beat is three even notes; anything else as crowded stays as it is.)
    if (thirds && !(all.length === 3 && all[0].dur.is(1 / 2) && all[1].dur.is(1 / 4) && all[2].dur.is(1 / 4))) return all;
    let at = all[0].at;
    return all.map((e, i) => { const one = { ...e, at, dur: thirds ? span.over(3) : i ? q(1 / 2) : first }; at = at.plus(one.dur); return one; });
  }), bar.len);
}

/** A bar in the rhythm of a dance. Where the tune holds, the feet go to its neighbours and back. */
function danced(bar, then, cell) {
  if (bar.events.length < 2) return bar;
  let from = ZERO;
  const slots = cell.map((long) => { const at = from; from = from.plus(long); return { at, dur: q(long) }; });
  if (bar.events[0].hit) {
    const near = (e) => slots.reduce((a, s) => (Math.abs(s.at - e.at) < Math.abs(a.at - e.at) ? s : a)).at;
    return new Phrase(bar.events.map((e) => ({ ...e, at: near(e) })).filter((e, i, all) => all.findIndex((o) => o.hit === e.hit && o.at.is(e.at)) === i), bar.len);
  }
  let [was, times] = [null, 0];
  return new Phrase(slots.flatMap((slot) => {
    const e = soundsAt(bar, slot.at);
    if (!e) return [];
    times = e === was ? times + 1 : 0; was = e;
    const next = bar.events[bar.events.indexOf(e) + 1] ?? then.events[0] ?? e, to = Math.sign(next.degree - e.degree) || 1;
    return [{ ...e, ...slot, degree: e.degree + [0, to, 0, -to][times % 4], vel: e.vel * (times ? 0.88 : 1) }];
  }), bar.len);
}

/** The moves for bars of so many beats. Each does to strokes what it does to notes, where it can. */
function moves(meter) {
  const move = (make) => ({ terms: 1, make: (_, x, ...how) => make(x, ...how) });
  /** Some bars changed: `f(bar, the next, i, all)`. */
  const some = (x, where, f) => join(x.bars(meter).map((b, i, all) => (i < all.length - 1 && WHERE[where](i) ? f(b, all[i + 1], i, all) : b)));
  return {
    worn: move((x, where, least) => some(x, where, (b) => lost(b, (e) => weight(e, meter) < least))),
    // What is leapt to is reached for a step less far.
    eased: move((x, where) => some(x, where, (b, then, i, all) => b.map((e, k, own) => {
      const far = e.degree - (own[k - 1] ?? all[i - 1]?.events.at(-1))?.degree;
      return Math.abs(far) >= 3 ? { ...e, degree: e.degree - Math.sign(far) } : e;
    }))),
    graced: move((x, where, how) => some(x, where, (b, then) => {
      if (b.events[0]?.hit) return between(b, b.events.filter((e) => e.vel > 0.6).map((e) => ({ ...e, at: e.at.plus(1 / 2), vel: 0.34 })));
      return new Phrase(b.events.flatMap((e, i, all) => {
        const says = GRACES[how](Number(e.dur), (all[i + 1] ?? then.events[0] ?? e).degree - e.degree) || [[0, e.dur]];
        let at = e.at;
        return says.map(([up, long], k) => { const one = { ...e, at, dur: q(long), degree: e.degree + up, vel: e.vel * (k ? 0.88 : 1) }; at = at.plus(long); return one; });
      }), b.len);
    })),
    settled: move((x) => some(x, "all", (b) => (b.events[0]?.hit ? b : evened(b)))),
    breath: move((x, where) => some(x, where, (b) => b.take(meter - 1).lasting(meter))),
    // Two notes of the seven are nobody's any more: the fourth and seventh, or the second and sixth.
    gapped: move((x, gone) => {
      const lacks = [gone, gone === 4 ? 7 : 6];
      let was = null;
      return x.map((e, i, all) => {
        if (e.hit) return e;
        const near = [e.degree - 1, e.degree + 1].filter((d) => d !== was);
        const degree = i === all.length - 1 || !lacks.includes(mod(e.degree - 1, 7) + 1) ? e.degree : near.reduce((a, d) => (was !== null && Math.abs(d - was) < Math.abs(a - was) ? d : a));
        was = degree;
        return { ...e, degree };
      });
    }),
    // Two bars are gone; two others are sung there, from where those began.
    mended: move((x, to, from) => some(x, "all", (b, then, i, all) => {
      const other = i === to || i === to + 1 ? all[from + i - to] : null;
      if (!other?.events.length || !b.events.length) return b;
      return b.events[0].hit ? other : other.up(b.events[0].degree - other.events[0].degree);
    })),
    echoed: move((x, back, up) => some(x, back === 1 ? "answers" : "turns", (b, then, i, all) => all[i - back].up(up))),
    lifted: move((x, where, up) => some(x, where, (b) => b.up(up))),
    mirrored: move((x, where) => some(x, where, (b) => (b.events.length ? b.mirror(b.events[0].degree) : b))),
    // Before home a drummer has a roll, and who sings one of the old endings.
    closes: move((x, how) => join(x.bars(meter).map((b, i, all) => {
      if (i !== all.length - 2) return b;
      const home = x.events.at(-1), beats = home.hit ? 1 : 2, end = home.hit ? [0, 1, 2, 3].map(() => [0, 1 / 4]) : CLOSES[how];
      let at = ZERO;
      const said = end.map(([d, long], k) => { const one = { ...home, at, dur: q(long), ...(home.hit ? { vel: 0.5 + 0.1 * k } : { degree: home.degree - 1 + d }) }; at = at.plus(long); return one; });
      return join(b.take(meter - beats), new Phrase(said, beats));
    }))),
    danced: move((x, where, cell) => some(x, where, (b, then) => danced(b, then, CELLS[meter][cell]))),
    late: move((x, where) => some(x, where, (b) => b.late(1 / 2).take(meter))),
    // Two quick steps into the next bar.
    upbeat: move((x, where) => some(x, where, (b, then) => {
      const [last, next] = [b.events.at(-1), then.events[0]];
      if (!last || !next) return b;
      if (last.hit) return between(b, [1, 1 / 2].map((k) => ({ ...last, at: q(meter - k), vel: 0.5 })));
      const up = next.degree > last.degree ? 1 : -1;
      return last.at > meter - 2 ? b : join(b.take(meter - 1), new Phrase([2, 1].map((k, i) => ({ ...last, at: q(i / 2), dur: q(1 / 2), degree: next.degree - up * k, vel: 0.85 * last.vel })), 1));
    })),
    trades: move((x) => join(x.bars(meter).map((b, i, all) => { const half = all.length / 2; return i % half < Math.min(2, half - 1) ? all[(i + half) % all.length] : b; }))),
  };
}
export const MOVES = Object.fromEntries(Object.keys(CELLS).map((meter) => [meter, moves(Number(meter))]));
/** A tune as a dance, all of it or some bars. */
export const dancing = (x, meter, cell, where = "all") => MOVES[meter].danced.make(null, x, where, cell);

// ---- The rules ----

const any = (...all) => ["one of", ...all];
/** What each does is its name, as it is read behind the name of a place: "at the gate: worn smooth". */
export const RULES = {
  worn: { name: "worn smooth", from: "?x", to: ["worn", "?x", any("all", "answers", "later"), 1] },
  bare: { name: "only its long notes left", from: "?x", to: ["worn", "?x", any("answers", "later", "turns"), 2] },
  eased: { name: "its leaps worn down", from: "?x", to: ["eased", "?x", any("all", "later", "answers")] },
  graced: { name: "with more fingers", from: "?x", to: ["graced", "?x", any("answers", "later", "climb", "turns"), any("turn", "run", "step")] },
  settled: { name: "the ornament is the tune now", from: ["graced", "?x", "?w", "?h"], to: ["settled", ["graced", "?x", "?w", "?h"]], weight: 2 },
  breath: { name: "with a breath in it", from: "?x", to: ["breath", "?x", any("answers", "ends", "turns")] },
  five: { name: "on five notes", from: "?x", to: ["gapped", "?x", any(4, 4, 2)] },
  mended: { name: "a line mended from another", from: "?x", to: ["mended", "?x", any(2, 4), any(0, 2, 4, 6)] },
  known: { name: "somebody still knew that line", from: ["mended", "?x", "?a", "?b"], to: "?x" },
  twice: { name: "a line said twice", from: "?x", to: ["echoed", "?x", any(1, 2), 0] },
  sequence: { name: "step upon step", from: "?x", to: ["echoed", "?x", any(1, 2), any(-1, 1, -2)] },
  lifted: { name: "taken up from another step", from: "?x", to: ["lifted", "?x", any("climb", "answers", "turns"), any(1, 2, -1)], weight: 0.7 },
  water: { name: "as one sees it in water", from: "?x", to: ["mirrored", "?x", any("answers", "turns", "climb")] },
  landini: { name: "with an ending nobody uses any more", from: "?x", to: ["closes", "?x", "landini"] },
  close: { name: "with another ending", from: "?x", to: ["closes", "?x", any("falls", "under", "horns")] },
  dance: { name: "a dance made of it", from: "?x", to: ["danced", "?x", any("all", "answers", "later"), any("lilt", "reel", "strut")] },
  hymn: { name: "a hymn made of the dance", from: ["danced", "?x", "?w", "?c"], to: ["worn", ["danced", "?x", "?w", "?c"], "all", 1], weight: 1.5 },
  late: { name: "the words come late", from: "?x", to: ["late", "?x", any("answers", "turns", "climb")] },
  upbeat: { name: "with steps between the lines", from: "?x", to: ["upbeat", "?x", any("ends", "answers", "all")] },
  trades: { name: "its second verse first", from: "?x", to: ["trades", "?x"] },
};
const ruled = (text) => text.split(" ").map((name) => RULES[name]);

/** A rule as those have it who only heard of it: they do it in other places, or further than it ever was. Nothing if there is no room for that in it. */
export function strayed(rule) {
  const how = new Set();
  const heard = (to) => {
    if (!Array.isArray(to)) return to;
    if (to[0] !== "one of") return to.map(heard);
    const says = to.slice(1);
    if (says[0] in WHERE) { how.add("elsewhere"); return any(...Object.keys(WHERE).filter((where) => where !== "all" && !says.includes(where))); }
    if (says.some((n) => n < 0)) { how.add("further"); return any(Math.max(...says) + 1, Math.min(...says) - 1); }
    return to;
  };
  const to = rule.both ? null : heard(rule.to);
  return how.size ? { ...rule, name: `${rule.name}, ${[...how].join(" and ")}`, to, weight: 1.6 } : null;
}

// ---- Who decides what lives ----

/** How well two lines go together, 0 to 1: at how many beats they do not rub, a third or sixth the best. */
export function agrees(x, old) {
  let [sum, all] = [0, 0];
  for (let at = 0; at < x.len; at++) {
    const [a, b] = [soundsAt(x, at), soundsAt(old, mod(at, old.len))];
    if (!a || !b) continue;
    all++;
    sum += [0.6, 0, 1, 0.5, 0.8, 1, 0][mod(a.degree - b.degree, 7)];
  }
  return all ? sum / all : 0;
}

/**
 * Whether anybody would still sing it who had it from his grandmother: 0 is a tune, and each
 * thing one could not remember takes from it. `tune` is what it was, in a `mode`, for a voice that goes from
 * `low` to `high`. Somewhere it still has to say the bar it was known by.
 */
export function kept({ tune, meter, mode, low = -2, high = 11 }) {
  const { scale } = readKey(`c ${mode}`), semis = (d) => scale[mod(d - 1, 7)] + 12 * Math.floor((d - 1) / 7);
  const bars = (x) => { const out = Array.from({ length: x.len / meter }, () => []); for (const e of x.events) out[Math.floor(e.at / meter)].push({ at: e.at % meter, degree: e.degree }); return out; };
  const [face] = bars(tune);
  /** How much of the bar it was known by a bar is, from wherever it is sung. */
  const alike = (bar) => (bar.length ? face.filter((f) => bar.some((e) => Math.abs(e.at - f.at) < 0.01 && e.degree - f.degree === bar[0].degree - face[0].degree)).length / Math.max(face.length, bar.length) : 0);
  return (x) => {
    const d = x.events.map((e) => e.degree);
    if (d.length < 8) return -8;
    const goes = steps(d), all = bars(x), [top, bottom] = [Math.max(...d), Math.min(...d)], much = d.length / x.len;
    let good = -2 * Math.max(0, top - high) - 2 * Math.max(0, low - bottom) - 0.8 * Math.max(0, top - bottom - 11) - 0.8 * Math.max(0, 6 - top + bottom);
    // Leaps: few that are wide, none of three whole tones, and each made good.
    goes.forEach((s, i) => {
      const wide = Math.abs(s);
      if (wide > 5) good -= 1.2;
      if (mod(semis(d[i + 1]) - semis(d[i]), 12) === 6) good -= 0.8;
      if (wide > 2 && i + 1 < goes.length && !(Math.sign(goes[i + 1]) === -Math.sign(s) && Math.abs(goes[i + 1]) < 4)) good -= 0.35;
    });
    good -= 6 * Math.max(0, goes.filter((s) => s === 0).length / goes.length - 0.15);
    // It ends at home, by step (or by the old way, from two under it).
    good -= (mod(d.at(-1) - 1, 7) === 0 ? 0 : 5) + (Math.abs(goes.at(-1)) <= 2 ? 0 : 1);
    // One place is the highest, and one can breathe before the second half.
    good -= 0.3 * Math.max(0, d.filter((v) => v === top).length - 2) + (all.slice(2, 4).some((bar) => bar.length <= 2) ? 0 : 0.8);
    good -= 3 * Math.max(0, 0.5 - much) + 2.5 * Math.max(0, much - 1.8);
    // One bar over and over is no tune; bars that rhyme are remembered.
    good -= 0.6 * Math.max(0, 6 - new Set(all.map((bar) => bar.map((e) => `${e.at}/${e.degree}`).join())).size);
    good -= 0.4 * Math.max(0, new Set(all.map((bar) => bar.map((e) => Math.round(12 * e.at)).join())).size - 5);
    return good - 1.5 * Math.max(0, 0.75 - Math.max(...all.map(alike)));
  };
}
/** Whether one can walk to it: something falls on the first beat, it is not much busier than it was, and nobody has gone home. */
export function walked(seed, meter) {
  const crowd = (x) => x.events.length / x.len, who = (x) => new Set(x.events.map((e) => e.hit)).size, most = Math.max(...seed.events.map((e) => e.degree ?? 0));
  return (x) => {
    const first = x.events.filter((e) => e.at % meter === 0), at = new Set(first.map((e) => Number(e.at))).size / (x.len / meter), stands = first.filter((e) => e.degree === seed.events[0].degree).length / (first.length || 1);
    const strays = x.events.filter((e) => e.degree < 1 || e.degree > most + 2).length;
    return 4 * (at - 1) + 1.5 * (stands - 1) - strays - 2 * Math.max(0, crowd(x) - 1.35 * crowd(seed)) - 3 * Math.max(0, 0.6 * crowd(seed) - crowd(x)) - 1.5 * (who(seed) - who(x));
  };
}

// ---- Harmony that grows old ----

const open = ([root]) => [root, root + 4], bare = (e) => ({ ...e, chord: open(e.chord) }), triad = (root) => [root, root + 2, root + 4];
/** From how many beats on a note is held, and has to be of its chord. */
export const HELD = (meter) => (meter > 5 ? 3 : 2);
/**
 * Chords that bear what a tune holds: where a long note is not of the chord under it that is another, the nearest that has it; and
 * where two are held that no chord has together, one for each. A chord that is changed so still has the note it begins under. The tune is as it was.
 */
export function bearing(way, tune, mode, meter) {
  const { scale } = readKey(`c ${mode}`), long = HELD(meter);
  const over = (e, n) => Math.min(e.at.plus(e.dur), n.at.plus(n.dur)) - Math.max(e.at, n.at), has = (root, n) => [0, 2, 4].includes(mod(n.degree - root, 7));
  const borne = (e, changed = false) => {
    const sung = tune.events.filter((n) => over(e, n) > 0), leans = (n) => n.at <= e.at, held = (n) => n.dur >= long, bears = (some) => (root) => some.every((n) => has(root, n));
    const notes = sung.filter((n) => over(e, n) >= 1 && (held(n) || leans(n)));
    if (bears(changed ? notes : notes.filter(held))(e.chord[0])) return [e];
    const roots = [1, 2, 3, 4, 5, 6, 7].filter(bears(notes));
    if (!roots.length) { const { at } = notes[1], end = e.at.plus(e.dur); return [{ ...e, dur: at.minus(e.at) }, { ...e, at, dur: end.minus(at) }].flatMap((half) => borne(half, true)); }
    const cost = (root) => sung.reduce((x, n) => x + (has(root, n) ? 0 : over(e, n)), 0) + (mod(scale[(root + 3) % 7] - scale[root - 1], 12) === 7 ? 0 : 3) + (root === 5 ? 0.4 : 0);
    return [{ ...e, chord: triad(roots.reduce((a, b) => (cost(b) < cost(a) ? b : a))) }];
  };
  return new Phrase(way.events.flatMap((e) => borne(e)), way.len);
}
const grounded = (tune, mode, meter, how) => bearing(ground(tune, mode, meter, how), tune, mode, meter);
/** What was held under a tune, by its age. */
const AGES = {
  // One pipe that never stops, and its fifth, but where the tune stays on what they cannot bear.
  drone: (tune, mode, meter) => bearing(inBars(meter).chords(Array(tune.len / meter).fill("i").join(" | ")), tune, mode, meter).map(bare),
  fifths: (tune, mode, meter) => grounded(tune, mode, meter).map(bare),
  // As the English sang in the fifteenth century: sixths over a low third, and open where it begins and ends.
  // The one that leads home, on the second step with the seventh on top, is nobody's any more.
  sixths: (tune, mode, meter) => grounded(tune, mode, meter, { more: { 7: -0.6, 5: 0.6 } }).map((e) => (e.chord[0] === 1 ? bare(e) : { ...e, chord: [2, 4, 7].map((n) => e.chord[0] + n) })),
  plain: grounded,
  full: (tune, mode, meter) => grounded(tune, mode, meter, { each: { 4: 2, 6: 3 }[meter] ?? meter, more: { 1: 0.8 } }),
};
/** From the darkest to the brightest: from one to the next, one note of the scale turns. */
const LIGHT = ["hijaz", "phrygian", "minor", "dorian", "mixolydian", "major"];
export function road(from, to) {
  if (from === "harmonic") return [from, ...road("minor", to)];
  const [a, b] = [from, to].map((mode) => LIGHT.indexOf(mode));
  return Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => LIGHT[a + i * Math.sign(b - a)]);
}

const lowered = (root) => (root > 6 ? root - 7 : root);
/** The roots of chords, where a low player has them. */
export const roots = (way) => way.roots().map((e) => ({ ...e, degree: lowered(e.degree) }));
/**
 * A figure on chords: its first degree is their lowest note (never higher than the sixth step), the second the next, and so on.
 * A `low` player's last short note before another chord is the step under that, and what he holds goes along when the chord changes.
 */
export function placed(figure, way, { low = false } = {}) {
  const line = figure.loop(way.len), turns = (e) => way.events.find((c) => c.at > e.at && c.at < e.at.plus(e.dur) && c.chord[0] !== chordAt(way, e.at)[0]);
  const along = (e) => { const c = turns(e); return c ? [{ ...e, dur: c.at.minus(e.at) }, ...along({ ...e, at: c.at, dur: e.at.plus(e.dur).minus(c.at), degree: 1 })] : [e]; };
  return (low ? new Phrase(line.events.flatMap(along), line.len) : line).map((e, i, all) => {
    const chord = chordAt(way, e.at), n = e.degree - 1, next = all[i + 1], to = next && lowered(chordAt(way, next.at)[0]), root = lowered(chord[0]);
    if (low && n > 0 && e.dur <= 1 && next && to !== root) return { ...e, degree: to - 1 };
    return { ...e, degree: chord[mod(n, chord.length)] + 7 * Math.floor(n / chord.length) + root - chord[0] };
  });
}
/** Chords struck where somebody strikes. */
export const along = (way, strokes) => strokes.loop(way.len).map(({ hit, ...e }) => ({ ...e, chord: chordAt(way, e.at) }));

/** Chords struck in a rhythm and where they change, each held until the next, or so much of that. */
export function struck(way, rhythm, holds = 1) {
  const strokes = along(way, hits({ x: rhythm })), line = strokes.and(way.events.filter((c) => !strokes.events.some((e) => e.at.is(c.at))));
  return line.map((e, i, all) => ({ ...e, dur: (all[i + 1]?.at ?? line.len).minus(e.at).times(holds) }));
}
/** Chords held, and in the middle of each one finger moves: what lies in it goes up a step (in a bare fifth something comes in there), and leans on what follows. */
export const leaning = (way) => new Phrase(way.events.flatMap((e) => {
  const half = e.dur.over(2), [low, middle, top = middle] = e.chord;
  return [{ ...e, dur: half }, { ...e, at: e.at.plus(half), dur: half, chord: [low, e.chord.length > 2 ? middle + 1 : low + 3, top] }];
}), way.len);

/**
 * A line that is to be sung over others: it rubs against none of them on a beat (where they are more than one, as seldom as
 * can be), and of all ways to give way for that it takes the one that most goes up and down as it did.
 */
export function wed(x, ...olds) {
  const OFF = [0, 1, -1, 2, -2];
  const beats = (e) => { const out = [], end = e.at.plus(e.dur); for (let at = Math.ceil(e.at); at < end; at++) out.push(at); return out; };
  const rubs = (degree, on) => on.filter((at) => olds.some((old) => { const other = soundsAt(old, at); return other && [1, 6].includes(mod(degree - other.degree, 7)); })).length;
  // (What would rub wherever it was held is sung twice.)
  const parted = (e) => {
    const on = beats(e);
    if (on.length < 2 || OFF.some((d) => !rubs(e.degree + d, on))) return [e];
    const at = q(on[on.length >> 1]);
    return [{ ...e, dur: at.minus(e.at) }, { ...e, at, dur: e.at.plus(e.dur).minus(at) }].flatMap(parted);
  };
  const events = x.events.flatMap(parted);
  const bends = (was, is) => (Math.sign(was) === Math.sign(is) ? 0 : 1.2) + 0.25 * Math.abs(was - is) + (is === 0 && was !== 0 ? 0.6 : 0);
  let ways = [{ cost: 0, degrees: [] }];
  events.forEach((e, i) => {
    const on = beats(e), before = events[i - 1];
    ways = OFF.map((d) => {
      const degree = e.degree + d, own = Math.abs(d) * (i === events.length - 1 ? 4 : 0.6) + 100 * rubs(degree, on);
      const [cost, way] = ways.map((w) => [w.cost + (before ? bends(e.degree - before.degree, degree - w.degrees.at(-1)) : 0), w]).reduce((a, b) => (b[0] < a[0] ? b : a));
      return { cost: cost + own, degrees: [...way.degrees, degree] };
    });
  });
  const { degrees } = ways.reduce((a, b) => (b.cost < a.cost ? b : a));
  return new Phrase(events.map((e, i) => ({ ...e, degree: degrees[i] })), x.len);
}
/** The oldest telling over the chords it was learnt with, and a young one that gives way to it. */
export const met = (old, young, mode, meter) => ({ old, young: wed(young, old), way: grounded(old, mode, meter) });

// ---- A life, and the places it is told in ----

/** Whether a telling, sung with the first of them, is that one again. */
const same = (line, first) => unlike(wed(line, first), first) < 0.1;
/** The newest telling that has become something else. */
export const newest = (tellings) => tellings.findLast(({ tune }) => !same(tune, tellings[0].tune)) ?? tellings.at(-1);

/**
 * A tune's tellings, `many` of them from `start`: `{ line, term, by }`. No two villages have the same rules to begin
 * with (`rulebook`), and none does again what the last two did. At telling `turn` nobody is left who sang it, and the
 * rules themselves have changed: what the first are said to have done is done elsewhere or further by those who only
 * heard of it, two things that followed each other are done in one breath, and of the new ways (`then`) two are found.
 * From there on the tune also learns to go with what it was. `learnt` is given the rules that were born.
 */
export function centuries(rand, { start = "tune", tune, meter, mode, rules, many, turn = many >> 1, habits = new Map(), learnt = [], deep, high }) {
  const usual = { env: { tune }, moves: MOVES[meter], most: 44, tries: 40, habits, many: 2, reach: 0.27 };
  const first = made(start, usual), good = kept({ tune: first, meter, mode, low: deep, high }), half = Math.min(many - 1, Math.max(2, turn));
  const book = ownRules(rand, "those who sang it", () => rulebook(rand.fork("book"), ruled(rules.first), { lost: 1, bent: 2, born: 1, keep: [RULES.settled.name, RULES.hymn.name] }));
  const life = [{ term: start, line: first, by: null }], did = [], voice = book[0]?.voice, strangers = stillThere(rand, voice, Object.values(RULES)).map((r) => ({ ...r, voice }));
  let ways = book;
  for (let k = 1; k < many; k++) {
    if (k === half) {
      const strays = ownRules(rand, "those who only heard of it", () => ruled(rules.first).map(strayed).filter(Boolean));
      learnt.push(...strays);
      ways = [...ownRules(rand, "those who came later", () => rand.fork("given").shuffle(ruled(rules.then)).slice(0, 2)), ...strays];
    }
    // (What was born here is drawn twice as often as what was given.)
    const recent = did.slice(-2).map((rule) => rule.name), pool = [...ways, ...learnt, ...learnt].filter((rule) => !recent.includes(rule.name));
    const last = life.at(-1), wants = 0.2 + (0.55 * k) / (many - 1), born = [];
    // (Whoever sings it last has not gone back to where it began.)
    const back = (x) => k === many - 1 && same(x, first), likes = (x) => (back(x) ? -8 : 0) + good(x) - 3 * Math.abs(unlike(x, first) - wants) - (life.slice(0, -1).some((o) => unlike(o.line, x) < 0.05) ? 1.5 : 0) + (k >= half ? 2 * agrees(x, tune) : 0);
    const tries = (name, more) => grown(rand.fork(`${name} ${k}`), last.term, { ...usual, rules: pool, learnt: born, good: likes, ...more })[1];
    // (Who has no good idea sleeps on it, and is not so particular in the morning; and then asks a stranger.)
    let next = tries("telling", { near: [0.14, 0.4], falls: 1 });
    if (!next.by || back(next.line)) next = tries("morning", { near: [0.1, 0.45], falls: 3 });
    if (!next.by || back(next.line)) next = tries("stranger", { rules: strangers.filter((rule) => !recent.includes(rule.name)), near: [0.1, 0.45], falls: 3 });
    const { term, line, by } = next, rule = [...pool, ...strangers].find((r) => r.name === by), before = did.at(-1);
    life.push({ term, line, by });
    if (!rule) continue;
    if (before && !before.both && !rule.both) born.push(joined(before, rule));
    learnt.push(...born.filter((r) => !learnt.some((o) => o.name === r.name)));
    did.push(rule);
  }
  return life;
}

/**
 * The tellings of a whole song: each its `tune`, `by` which rule, the chords (`way`) and their `roots`, its `key`, and what the
 * `low` one, the `hand` and the `beat` do. Where the tune is `lost` (the first of these scenes) nobody knows its chords either. These follow at half the pace, with the habits the tune has made and the rules it found.
 */
export function story(rand, { plan, lost = [], key, to, ages, low, hand, beat, ...life }) {
  const { meter } = life, [, mode] = key.split(" "), many = plan.at(-1).k + 1, habits = new Map(), learnt = [];
  const turn = plan.find((x) => x.k && lost.includes(x.name))?.k ?? many >> 1, tellings = centuries(rand, { ...life, mode, many, turn, habits, learnt }), modes = road(mode, to), at = (all, k) => all[Math.floor((k * all.length) / many)];
  const theirs = ownRules(rand, "those who play along", () => Object.values(RULES));
  const follow = (who, seed) => grown(rand.fork(who), "it", { env: { it: seed.loop(4 * meter) }, moves: MOVES[meter], rules: theirs, learnt: [...learnt], many: (many >> 1) + 1, near: [0.04, 0.55], reach: 0.55, falls: 1, tries: 14, habits, good: walked(seed, meter) });
  const others = Object.entries({ low, hand, beat }).filter(([, seed]) => seed).map(([who, seed]) => [who, follow(who, seed)]);
  return tellings.map(({ line, by, term }, k) => {
    const now = at(modes, k), way = AGES[k === turn ? "drone" : at(ages, k)](line, now, meter), figures = Object.fromEntries(others.map(([who, lives]) => [who, lives[k >> 1].line]));
    return { k, tune: line, by, term, key: transposed(key, 0, now), way, roots: roots(way), figures, beat: figures.beat, low: low && placed(figures.low, way, { low: true }), hand: hand && placed(figures.hand, way) };
  });
}

/** Years that go by while one listens: a few bars of each telling, one after another. */
export function passing(tellings, meter) {
  const each = (8 * meter) / tellings.length, last = tellings.at(-1), by = tellings.slice(1).map((t) => t.by).filter(Boolean).join("; ");
  const goes = (name) => last[name] && join(tellings.map((t, i) => t[name].loop(8 * meter).slice(i * each, (i + 1) * each)));
  return { ...last, by, ...Object.fromEntries(["tune", "way", "roots", "beat", "low", "hand"].map((name) => [name, goes(name)])) };
}

/** A word that stands for others (`a b? | c`) unfolded until each is a scene; `?` is there more often than not. */
export const unfolded = (rand, forms, word = "song") => rand.pick(forms[word].split(" | ")).split(" ").filter((x) => !x.endsWith("?") || rand.chance(0.6)).map((x) => x.replace("?", "")).flatMap((x) => (x in forms ? unfolded(rand, forms, x) : [x]));

/**
 * The scenes of a song, `{ name, bars, k, steps }`: `gate` is eight bars and the next telling, `gate.4` four bars,
 * `=gate` the telling there is, `years+3` goes on by three. Of a dozen drawn one that lasts neither too long nor too short.
 */
export function planned(rand, forms, { meter, bpm }) {
  const one = () => {
    let k = -1;
    return unfolded(rand, forms).map((word) => {
      const [, still, name, bars = 8, goes = 1] = /^(=?)([a-z]+)(?:\.(\d+))?(?:\+(\d))?$/.exec(word), steps = still || k < 0 ? 0 : Number(goes);
      if (!still) k = Math.max(0, k + steps);
      return { name, bars: Number(bars), k: Math.max(0, k), steps };
    });
  };
  const seconds = (plan) => (plan.reduce((n, x) => n + x.bars, 0) * meter * 60) / bpm;
  /** One scene twice on end is one scene too many. */
  const again = (plan) => plan.filter((x, i) => x.name === plan[i - 1]?.name).length;
  return best(12, one, (plan) => -Math.max(0, seconds(plan) - 200, 110 - seconds(plan)) - 100 * again(plan));
}

/** The sections of a plan: `scenes[name](telling, how often it has been)`, one leading to the next by one of `ways`; `tells` is who has the tune (see `housed`). */
export function chronicle(rand, { plan, life, scenes, ways, meter, comes }) {
  const been = {};
  const all = plan.map(({ name, bars, k, steps }) => {
    const n = been[name] ?? 0, t = steps > 1 ? passing(life.slice(k - steps, k + 1), meter) : life[k], scene = scenes[name](t, n);
    been[name] = n + 1;
    return { bars, over: t.way, key: t.key, ...scene, tells: scene.sings, name: steps && t.by ? `${scene.name}: ${t.by}` : scene.name };
  });
  // (Where all are there for the first time it goes on for eight bars as it is: nobody comes in, and nobody stops.)
  all.find((scene) => scene.bars >= 8 && scene.first && scene.low && (scene.bed || scene.hand)).bare = true;
  return journey(rand, all.map((_, i) => i).join(" "), Object.fromEntries(all.map((scene, i) => [i, () => scene])), ways, {}, comes);
}

// ---- Who sits where ----

/** What nobody wants held beside a note: a semitone, or an octave and one. */
const RUBS = new Set([1, 13]), rubs = (a, b) => RUBS.has(Math.abs(a - b));
/** Where each may be heard (MIDI), if a song does not say. Only one is under C3. */
export const REACH = { guest: [48, 72], first: [53, 88], second: [65, 100], low: [31, 50], bed: [48, 69], hand: [48, 84], bell: [55, 79], wind: [60, 79] };
/** Those who can have a tune, and those who make room, in the order they sit down. */
const TUNES = ["guest", "first", "second"], ROOM = ["low", "bed", "hand", "bell", "wind"];

/** Each note of a chord somewhere in `lists`, its places: near to where the hand was, about the middle, no two on one key, and rather not over the tune (`covers`). */
function gripped(lists, before, middle, covers) {
  let best = null;
  const go = (i, got) => {
    if (i < lists.length) { for (const m of lists[i]) go(i + 1, [...got, m]); return; }
    let cost = 1.5 * Math.abs(got.reduce((a, b) => a + b, 0) / got.length - middle);
    got.forEach((m, k) => {
      if (covers(m)) cost += 5;
      if (before) cost += Math.min(...before.map((b) => Math.abs(b - m)));
      for (const o of got.slice(0, k)) cost += m === o ? 8 : rubs(m, o) ? 100 : Math.abs(m - o) < 3 ? 2 : 0;
    });
    if (!best || cost < best.cost) best = { cost, got };
  };
  go(0, []);
  return best.got;
}

/**
 * A scene with everybody in his seat. The tune stays as it is, but for the octave it is in, and is on top, or alone there: another line goes
 * an octave or two away from it (and one that only goes along is silent where it still lies on it). A second one is silent where it
 * would rub against it for longer than in passing. Then whoever is low sits down, and the chords are laid where there is room for them:
 * each of their notes where no note that is held lies a semitone from it, or it is left out. What is over in half a beat troubles nobody.
 * A hand that `yields` never plays within an octave over a tune: it goes under it, by an octave or to the next note of the chord.
 */
export function housed({ tells, ...scene }, { key, meter, players, reach = {}, yields = false }) {
  const own = readKey(scene.key ?? key), beats = meter * scene.bars, out = { ...scene }, heard = [], seats = { ...REACH, ...reach };
  /** The notes held against one from a beat to another, for so long or longer. */
  const against = (midi, from, to, least) => heard.filter((n) => rubs(n.midi, midi) && Math.min(to, n.to) - Math.max(from, n.from) >= least);
  const sit = (midi, e) => { heard.push({ midi, from: Number(e.at), to: Number(e.at.plus(e.dur)) }); };
  const at = (who, e) => pitch(own, e.degree, players[who].octave + (e.oct ?? 0));
  // (Where a beat is half as long, half of one is nothing.)
  const passing = meter > 5 ? 0.4 : 0.6;
  const tune = [], sung = [], over = (e, n) => Math.min(Number(e.at.plus(e.dur)), n.to) - Math.max(Number(e.at), n.from);
  /** Whether a note lies on the tune: over it, and less than a fifth. */
  const covers = (midi, e) => tune.some((n) => midi > n.midi && midi < n.midi + 7 && over(e, n) >= 1 / 2);
  const apart = (who, line) => {
    const [low, high] = seats[who], cost = (by) => line.events.reduce((x, e) => { const midi = at(who, e) + 12 * by; return x + (midi < low || midi > high ? 3 : 0) + (covers(midi, e) ? 1 : 0); }, 0);
    const by = [0, -1, 1, -2, 2].reduce((a, b) => (cost(b) < cost(a) ? b : a));
    return line.map((e) => { const midi = at(who, e) + 12 * by; return { ...e, oct: (e.oct ?? 0) + by + (midi > high ? -Math.ceil((midi - high) / 12) : midi < low ? Math.ceil((low - midi) / 12) : 0) }; });
  };
  for (const who of new Set(["guest", tells, ...TUNES].filter((name) => out[name]))) {
    const line = out[who].loop(beats), leads = !tune.length;
    out[who] = (leads ? seated(line, scene.key ?? key, players[who], seats[who]) : apart(who, line)).map((e) => {
      const midi = at(who, e), from = Number(e.at), stops = against(midi, from, Number(e.at.plus(e.dur)), passing).map((n) => n.from), left = Math.min(...stops) - from;
      if ((stops.length && left < 1 / 2) || (!leads && e.means === "speaks" && covers(midi, e))) return null;
      return stops.length ? { ...part(e, 0, left / e.dur), dur: q(left) } : e;
    });
    // (Who sings two at once is not in his own way.)
    for (const e of out[who].events) { sit(at(who, e), e); if (e.means !== "speaks") sung.push(heard.at(-1)); }
    if (leads) tune.push(...heard);
  }
  for (const who of ROOM.filter((name) => out[name])) {
    const [low, high] = seats[who], { octave } = players[who], line = out[who].loop(beats), way = scene.over.loop(beats);
    /** Every place of a step of the key in his reach. */
    const places = (degree) => { const home = pitch(own, degree, octave), all = []; for (let oct = Math.ceil((low - home) / 12); home + 12 * oct <= high; oct++) all.push({ degree, oct, midi: home + 12 * oct }); return all; };
    const free = (e) => (x) => !against(x.midi, Number(e.at), Number(e.at.plus(e.dur)), 1 / 4).length;
    let before = null;
    const laid = (e) => {
      const { chord, ...as } = e, lists = chord.map((d) => places(d).filter(free(e))).filter((all) => all.length);
      if (!lists.length) return [];
      const got = gripped(lists.map((all) => all.map((x) => x.midi)), before, (low + high) / 2, (m) => covers(m, e)), kept = got.filter((m, i) => !got.slice(0, i).some((o) => m === o || rubs(m, o)));
      before = kept;
      return got.map((m, i) => ({ m, ...lists[i].find((x) => x.midi === m) })).filter(({ m }, i) => kept.includes(m) && got.indexOf(m) === i)
        .map(({ degree, oct }) => ({ ...as, degree, oct, ...(e.dur >= 1 && !as.means && { means: "breathes" }) }));
    };
    const inReach = line.events.every((e) => e.degree !== undefined) ? seated(line, scene.key ?? key, players[who], [low, high]) : line;
    const under = (midi, e) => sung.every((n) => midi <= n.midi || midi >= n.midi + 12 || over(e, n) <= 0);
    const noted = who !== "hand" || !yields ? inReach : inReach.map((e) => {
      const midi = at(who, e), lower = { degree: e.degree, oct: (e.oct ?? 0) - 1, midi: midi - 12 };
      if (under(midi, e)) return e;
      const to = lower.midi >= low && under(lower.midi, e) ? lower : chordAt(way, e.at).flatMap(places).filter((x) => under(x.midi, e)).sort((a, b) => Math.abs(a.midi - midi) - Math.abs(b.midi - midi))[0];
      return to ? { ...e, degree: to.degree, oct: to.oct } : null;
    });
    out[who] = new Phrase(noted.events.flatMap((e) => {
      if (e.chord) return laid(e);
      const midi = at(who, e);
      if (e.dur < 3 / 4 || free(e)({ midi })) return [e];
      const near = chordAt(way, e.at).flatMap(places).filter((x) => free(e)(x) && (!yields || who !== "hand" || under(x.midi, e))).sort((a, b) => Math.abs(a.midi - midi) - Math.abs(b.midi - midi))[0];
      return near ? [{ ...e, degree: near.degree, oct: near.oct }] : [];
    }), beats);
    for (const e of out[who].events) if (e.dur >= 3 / 4) sit(at(who, e), e);
  }
  return out;
}
