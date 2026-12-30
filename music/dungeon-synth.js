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

import { best, steps } from "./compose.js";
import { rows } from "./counterpoint.js";
import { grown, joined, made, rulebook, unlike } from "./grow.js";
import { TASTES, standing, travelled } from "./harmony.js";
import { ownRules, stillThere } from "./rules.js";
import { ground, journey, leading, transposed } from "./old.js";
import { Phrase, chordAt, inBars, join, rest, soundsAt, stack } from "./phrase.js";
import { readKey } from "./song.js";
import { ZERO, mod, q } from "./time.js";

// ---- What can become of a line ----

/** Which bars something happens to. The last is home, and is left alone. */
const WHERE = { all: () => true, answers: (i) => i % 2 === 1, turns: (i) => i % 4 > 1, climb: (i) => i === 4 || i === 5, later: (i) => i > 3, ends: (i) => i % 4 === 3 };
/** A note's weight in its bar: 3 on the first beat, 2 on the third, 0 between beats. */
const weight = ({ at }) => (at % 1 ? 0 : Number(at) === 0 ? 3 : Number(at) === 2 ? 2 : 1);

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
    worn: move((x, where, least) => some(x, where, (b) => lost(b, (e) => weight(e) < least))),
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
export const MOVES = { 3: moves(3), 4: moves(4) };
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

const open = ([root]) => [root, root + 4];
/** What was held under a tune, by its age. */
const AGES = {
  // One pipe that never stops, and its fifth.
  drone: (tune, mode, meter) => inBars(meter).chords(Array(tune.len / meter).fill("i").join(" | ")).map((e) => ({ ...e, chord: open(e.chord) })),
  fifths: (tune, mode, meter) => ground(tune, mode, meter).map((e) => ({ ...e, chord: open(e.chord) })),
  // As the English sang in the fifteenth century: sixths over a low third, and open where it begins and ends.
  // The one that leads home, on the second step with the seventh on top, is nobody's any more.
  sixths: (tune, mode, meter) => ground(tune, mode, meter, { more: { 7: -0.6, 5: 0.6 } }).map((e) => ({ ...e, chord: e.chord[0] === 1 ? open(e.chord) : [2, 4, 7].map((n) => e.chord[0] + n) })),
  plain: (tune, mode, meter) => ground(tune, mode, meter),
  full: (tune, mode, meter) => ground(tune, mode, meter, { each: meter === 4 ? 2 : 3, more: { 1: 0.8 } }),
};
/** How long each chord of eight bars lasts: before it is home they come quicker. */
const QUICKENS = { 4: [4, 4, 4, 4, 4, 4, 2, 2, 4], 3: [3, 3, 3, 3, 3, 3, 2, 1, 3] };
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
 * A `low` player's last short note before another chord is the step under that.
 */
export function placed(figure, way, { low = false } = {}) {
  return figure.loop(way.len).map((e, i, all) => {
    const chord = chordAt(way, e.at), n = e.degree - 1, next = all[i + 1], to = next && lowered(chordAt(way, next.at)[0]), root = lowered(chord[0]);
    if (low && n > 0 && e.dur <= 1 && next && to !== root) return { ...e, degree: to - 1 };
    return { ...e, degree: chord[mod(n, chord.length)] + 7 * Math.floor(n / chord.length) + root - chord[0] };
  });
}
/** Chords struck where somebody strikes. */
export const along = (way, strokes) => strokes.loop(way.len).map(({ hit, ...e }) => ({ ...e, chord: chordAt(way, e.at) }));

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
/** The oldest telling and a young one together, and chords that are under both. */
export function met(old, young, mode, meter, each = meter) {
  const over = wed(young, old), both = stack(old, over), leans = both.filter((e) => e.at % each === 0);
  // (What both lean on where a chord begins counts for more than what goes by.)
  return { old, young: over, way: ground(stack(both, leans, leans), mode, meter, { each }) };
}
/**
 * The same for the place that all of it was for: under them chords that go somewhere (`taste`). `way` comes home;
 * `twice` is sixteen bars, which the first time are led to another's door. `light`: whether home has a great third.
 */
export function crowned(rand, old, young, mode, meter, { taste, light = false, each } = {}) {
  const both = met(old, young, mode, meter, each), own = rand.fork("crown"), ends = light && mode !== "major" ? "light" : "home";
  const goes = (ends, half = "open") => travelled(own, stack(both.old, both.young), { mode, meter, each: QUICKENS[meter], taste, ends, half });
  const way = goes(ends);
  return { ...both, way, twice: join(goes("evaded"), way) };
}

// ---- Its word: the bar one hums ----

/**
 * The first bar of a tune, for that is heard three times and known, and where one who has forgotten it breaks off: before the widest
 * step in it lands (`index` is that note, `edge` its beat). Where none is wider than a third, there is no leap to fear: it breaks off before its last note.
 */
export function wordOf(tune, meter) {
  const head = tune.take(meter), goes = head.events.slice(1).map((e, i) => Math.abs(e.degree - head.events[i].degree)), widest = Math.max(...goes), index = widest > 2 ? 1 + goes.indexOf(widest) : goes.length;
  return { head, index, edge: head.events[index].at };
}
/** Whether a bar says a word, from whatever step: its first `many` notes, or all. */
export const saysWord = (bar, { head }, many = head.events.length) => head.events.slice(0, many).every((h, i) => { const e = bar.events[i]; return e?.degree !== undefined && e.at.is(h.at) && e.degree - bar.events[0].degree === h.degree - head.events[0].degree; });
/** The bars in which a line goes on where they break off. */
const dares = (tune, word, meter) => tune.bars(meter).map((bar, i, all) => i < all.length - 1 && saysWord(bar, word, word.index + 1));
/** A tune by those who have forgotten how its word goes on: each time they stop there. */
export function halted(tune, word, meter) {
  const at = dares(tune, word, meter);
  return join(tune.bars(meter).map((bar, i) => (at[i] ? bar.take(word.edge).lasting(meter) : bar)));
}
/**
 * The word whole and as it always was, low down, twice at most and before the scene is nearly over, where those above break it off (or
 * where it sits best, if they have none of it left).
 * `alone`: silence but for that; `within(line)`: a low player's line that has it in it.
 */
function sunk({ whole, way }, word, meter) {
  const own = whole.bars(meter), at = dares(whole, word, meter), said = new Map(own.flatMap((bar, i) => (at[i] && i < 5 ? [[i, word.head.up(bar.events[0].degree - word.head.events[0].degree)]] : [])).slice(0, 2));
  if (!said.size) {
    const sits = (bar, i) => bar.events.reduce((bad, e) => bad + e.dur * (chordAt(way, i * meter + Number(e.at)).some((c) => mod(c - e.degree, 7) === 0) ? 0 : 1), 0);
    const all = [0, 2, 4].flatMap((i) => [-3, -2, -1, 0, 1, 2, 3].map((up) => [i, word.head.up(up)])), [i, bar] = all.reduce((a, b) => (sits(b[1], b[0]) < sits(a[1], a[0]) ? b : a));
    said.set(i, bar);
  }
  const low = (bar) => (bar.events.reduce((n, e) => n + e.degree, 0) > 4 * bar.events.length ? bar.up(-7) : bar), put = (f) => join(own.map((_, i) => (said.has(i) ? low(said.get(i)) : f(i))));
  return { alone: put(() => rest(meter)), within: (line) => { const bars = line.loop(own.length * meter).bars(meter); return put((i) => bars[i]); } };
}
/** The leap at last walked through, step by step, by somebody else, in the bar where the tune hangs open. Silence but for that; and none, where the widest step is only one. */
export function filled(tune, word, meter) {
  const bars = tune.bars(meter), [a, b] = [word.index - 1, word.index].map((i) => bars[2].events[i]), held = bars[3].events[0];
  const rubs = ({ degree }) => !!held && [1, 6].includes(mod(degree - held.degree, 7)), [from, to] = rubs(b) && !rubs(a) ? [b, a] : [a, b];
  if (Math.abs(to.degree - from.degree) < 2) return rest(tune.len);
  const many = Math.abs(to.degree - from.degree) + 1, long = many <= meter ? q(1) : many <= 2 * meter ? q(1 / 2) : q(meter).over(many), begins = q(3 * meter);
  return new Phrase(Array.from({ length: many }, (_, i) => { const at = long.times(i); return { ...from, at: begins.plus(at), dur: i < many - 1 ? long : q(meter).minus(at), degree: from.degree + i * Math.sign(to.degree - from.degree) }; }), tune.len);
}

// ---- Chords as voices ----

/**
 * Chords sung by `voices` who each go their own way, as little as they can: what two chords share is held, no
 * two go in fifths or octaves, and where a line closes (the fourth, seventh and eighth bar) somebody holds on to what was, and
 * gives in a beat or two later: a fourth into the third, a seventh into the sixth, a ninth into the octave. `tune` is who is not to be told the end before.
 */
export function led(way, meter, { tune = null, voices = 3 } = {}) {
  const SEATS = Array.from({ length: voices }, (_, k) => 1 + 3 * k), lines = SEATS.map(() => []), of = (chord, d) => chord.some((c) => mod(c - d, 7) === 0);
  let now = SEATS, turned = null;
  way.events.forEach(({ at, dur, chord, turns }, i) => {
    const closes = i > 0 && dur >= 2 && [3, 6, 7].includes(Math.floor(at / meter) % 8), sung = tune && soundsAt(tune, mod(at, tune.len));
    /** Whether a voice may be late with its step down. */
    const late = (k, d) => closes && d === now[k] - 1 && !of(chord, now[k]) && [0, 2, 5].includes(mod(d - chord[0], 7)) && !(sung && mod(sung.degree - d, 7) === 0);
    let ways = [{ cost: 0, seats: [] }];
    SEATS.forEach((seat, k) => {
      const may = Array.from({ length: 11 }, (_, n) => now[k] - 5 + n).filter((d) => of(chord, d) && d >= seat - 4 && d <= seat + 4);
      ways = ways.flatMap(({ cost, seats }) => may.filter((d) => !seats.length || d > seats.at(-1)).map((d) => {
        const far = Math.abs(d - now[k]), hollow = seats.filter((o, j) => d !== now[k] && [0, 4].includes(mod(d - o, 7)) && mod(d - o, 7) === mod(now[k] - now[j], 7) && Math.sign(d - now[k]) === Math.sign(o - now[j])).length;
        return { cost: cost + far + Math.max(0, far - 2) + 0.15 * Math.abs(d - seat) + 5 * hollow - (late(k, d) ? 3 : 0), seats: [...seats, d] };
      }));
    });
    const lacks = (seats) => chord.reduce((bad, c, n) => bad + (seats.some((d) => mod(d - c, 7) === 0) ? 0 : n === 1 ? 5 : 2), 0);
    const { seats } = ways.map((w) => ({ ...w, cost: w.cost + lacks(w.seats) })).reduce((a, b) => (b.cost < a.cost ? b : a), { cost: Infinity, seats: now });
    const waits = seats.findIndex((d, k) => late(k, d));
    seats.forEach((d, k) => {
      const last = lines[k].at(-1), step = mod(d - 1, 7) + 1, holds = k === waits ? q(dur >= 4 ? 2 : 1) : q(0);
      if (last && holds > 0) last.dur = last.dur.plus(holds);
      // (What is held is not struck again; but nobody has breath for ever, and a step that turns is another note.)
      if (last && d === last.degree && (turns?.[step] ?? 0) === (turned?.[step] ?? 0) && last.dur < 2 * meter) last.dur = last.dur.plus(dur);
      else lines[k].push({ at: at.plus(holds), dur: dur.minus(holds), degree: d, vel: 0.7 });
    });
    now = seats; turned = turns;
  });
  return new Phrase(lines.flat().sort((a, b) => a.at - b.at), way.len).means("breathes");
}
/** How a song leaves off: the first half as it always was, the second as nobody had it before. */
export const closing = ({ old, young }) => join(old.slices(2)[0], young.slices(2)[1]);

// ---- A life, and the places it is told in ----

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
    const likes = (x) => good(x) - 3 * Math.abs(unlike(x, first) - wants) - (life.slice(0, -1).some((o) => unlike(o.line, x) < 0.05) ? 1.5 : 0) + (k >= half ? 2 * agrees(x, tune) : 0);
    const tries = (name, more) => grown(rand.fork(`${name} ${k}`), last.term, { ...usual, rules: pool, learnt: born, good: likes, ...more })[1];
    // (Who has no good idea sleeps on it, and is not so particular in the morning; and then asks a stranger.)
    let next = tries("telling", { near: [0.14, 0.4], falls: 1 });
    if (!next.by) next = tries("morning", { near: [0.1, 0.45], falls: 3 });
    if (!next.by) next = tries("stranger", { rules: strangers.filter((rule) => !recent.includes(rule.name)), near: [0.1, 0.45], falls: 3 });
    const { term, line, by } = next, rule = [...pool, ...strangers].find((r) => r.name === by), before = did.at(-1);
    life.push({ term, line, by });
    if (!rule) continue;
    if (before && !before.both && !rule.both) born.push(joined(before, rule));
    learnt.push(...born.filter((r) => !learnt.some((o) => o.name === r.name)));
    did.push(rule);
  }
  return life;
}

/** At which telling the tune is lost: that of the first of these scenes. */
const turnOf = (plan, lost) => plan.find((x) => x.k && lost.includes(x.name))?.k ?? (plan.at(-1).k + 1) >> 1;
/**
 * The tellings of a whole song. Till the tune is lost its chords are as old as it is (`ages`); those who found it again have
 * others (`taste`), that lead on; and the last before all is known are led to a door that is not home. Of each telling its `tune`, `by` which rule, the chords (`way`) and their `roots`, its `key`, and what the
 * `low` one, the `hand` and the `beat` do. Where the tune is `lost` (the first of these scenes) nobody knows its chords either. These follow at half the pace, with the habits the tune has made and the rules it found.
 */
export function story(rand, { plan, lost = [], key, to, ages, taste = TASTES.village, low, hand, beat, ...life }) {
  const { meter } = life, [, mode] = key.split(" "), many = plan.at(-1).k + 1, habits = new Map(), learnt = [];
  const turn = turnOf(plan, lost), tellings = centuries(rand, { ...life, mode, many, turn, habits, learnt }), modes = road(mode, to), at = (all, k) => all[Math.floor((k * all.length) / many)];
  const theirs = ownRules(rand, "those who play along", () => Object.values(RULES));
  const follow = (who, seed) => grown(rand.fork(who), "it", { env: { it: seed.loop(4 * meter) }, moves: MOVES[meter], rules: theirs, learnt: [...learnt], many: (many >> 1) + 1, near: [0.04, 0.55], reach: 0.55, falls: 1, tries: 14, habits, good: walked(seed, meter) });
  const others = Object.entries({ low, hand, beat }).filter(([, seed]) => seed).map(([who, seed]) => [who, follow(who, seed)]);
  return tellings.map(({ line, by, term }, k) => {
    const now = at(modes, k), leads = k > turn || (k && k === turn - 1);
    const way = leads ? travelled(rand.fork(`way ${k}`), line, { mode: now, meter, each: k > turn ? QUICKENS[meter] : meter, taste, ends: k === turn - 1 || k === many - 2 ? "evaded" : "home", half: "open" }) : AGES[k === turn ? "drone" : at(ages, k)](line, now, meter), figures = Object.fromEntries(others.map(([who, lives]) => [who, lives[k >> 1].line]));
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

/**
 * What stands before the greatest scene: the band that will be there, held where it wants to go home, and who will sing
 * with the tune in pieces. `beat` are strokes that swell, by who has them; `on` and `hush` as in `standing`.
 */
function waiting(to, tune, meter, { beat, on, hush }) {
  const mode = to.key.split(" ")[1], { way, tune: said, root } = standing(tune, { mode, meter, hush, ...(on && { on }) }), here = Object.entries(to).filter(([who, line]) => who !== "over" && line instanceof Phrase);
  const beds = here.filter(([who, { events }]) => who !== to.sings && events.length && events.every((e) => e.chord)).map(([who]) => who), low = here.find(([who]) => /^(low|drone)$/.test(who))?.[0];
  return { name: "it wants to go home", bare: true, bars: 4, heat: 0.62, over: way, key: to.key, ...Object.fromEntries(beds.map((who) => [who, way.means("breathes")])), ...(low && { [low]: root.map((e) => ({ ...e, degree: lowered(e.degree) })) }), [to.sings]: said.means("aches"), ...beat, sweep: Object.fromEntries(beds.map((who) => [who, [0.45, 1]])) };
}

/**
 * The sections of a plan: `scenes[name](telling, how often it has been)`, one leading to the next by one of `ways`. From where the tune is `lost`
 * to the greatest scene (the one of sixteen bars) nobody gets to the end of its `word`: his `tune` stops there, and `whole` is what he would have
 * sung. Once somebody low has it all, in the last scene of those it can be `hidden` in: there `low` has it, `deep` (else the roots) too, and
 * `hidden` is it alone. `hush`: for how many beats all are silent before the greatest. `waits`: how all wait for it, where that is a kind's way.
 */
export function chronicle(rand, { plan, life, lost, word, hides, scenes, ways, meter, comes, hush = 0, waits = null }) {
  const been = {}, crown = plan.findIndex((x) => x.bars === 16), turn = turnOf(plan, lost), from = plan.findIndex((x) => x.k >= turn);
  const hints = plan.findLastIndex((x, i) => i < crown && i >= from && x.steps && hides.includes(x.name));
  const all = plan.map(({ name, bars, k, steps }, i) => {
    const n = been[name] ?? 0, told = steps > 1 ? passing(life.slice(k - steps, k + 1), meter) : life[k], t = { ...told, whole: told.tune, deep: told.roots, hidden: null };
    if (i >= from && i < crown) t.tune = halted(t.whole, word, meter);
    if (i === hints) { const { alone, within } = sunk(t, word, meter); Object.assign(t, { hidden: alone, deep: within(t.roots), ...(t.low && { low: within(t.low) }) }); }
    const scene = scenes[name](t, n);
    been[name] = n + 1;
    const all = { bars, over: t.way, key: t.key, ...(i === hints && { bare: true }), ...scene, name: steps && t.by ? `${scene.name}: ${t.by}` : scene.name };
    // (Written, and no `gap`: through that whoever plucks plays on.)
    return hush && i === crown - 1 ? { ...leading(all, meter, {}, hush), bare: true } : all;
  });
  if (waits) all.splice(crown, 0, waiting(all[crown], halted(life[0].tune, word, meter), meter, waits));
  return journey(rand, all.map((_, i) => i).join(" "), Object.fromEntries(all.map((scene, i) => [i, () => scene])), ways, {}, comes);
}
