// The breaks: two bars of sixteenths nobody has played before, written by what makes one move
// to a break, struck on a kit that is worked out and not recorded, and taped. The knife (write.js)
// cuts the tape. What is on it is known stroke by stroke, so whoever cuts knows what he has in hand.

import { Room, Svf, keep, soft } from "../players/dsp.js";
import { Band } from "../players/drums.js";
import { RATE } from "./file.js";

const count = (all, f) => all.filter(f).length, beyond = (x, most) => Math.max(0, x - most);
/** The best by `good` of so many that are made. */
export function best(times, make, good) {
  let top = null, much = -Infinity;
  for (let i = 0; i < times; i++) { const x = make(), y = good(x); if (y > much) { top = x; much = y; } }
  return top;
}

/**
 * The kits there are for a tape: what tells the time on each and what falls once in two bars, how fast it is played before it is taped (so how
 * much higher it is heard), and what stands for a kick, a snare and a tom where there is none by that name.
 */
export const KITS = {
  break: { time: ["hat", "ride", "bell"], once: ["crash", "open"], bpm: [128, 148] },
  studio: { time: ["hat", "rim", "ride"], once: ["tom", "open", "floor"], bpm: [126, 140] },
  room: { time: ["rim", "hat"], once: ["tom", "open"], bpm: [124, 138] },
  wood: { time: ["ride", "hat"], once: ["open", "floor"], bpm: [120, 140] },
  hall: { time: ["ride", "bell"], once: ["floor", "crash"], bpm: [132, 150] },
  "tight-heavy": { time: ["hat", "ride"], once: ["floor", "china"], bpm: [136, 152] },
  heavy: { time: ["hat", "ride"], once: ["crash", "china"], bpm: [138, 160] },
  steel: { time: ["bell", "ride"], once: ["china", "crash"], bpm: [132, 146] },
  metal: { time: ["hat", "ride", "china"], once: ["crash", "china"], bpm: [140, 164] },
  blast: { time: ["ride", "hat"], once: ["crash", "china"], bpm: [144, 168] },
  cellar: { time: ["hat", "rim"], once: ["china", "tom"], bpm: [118, 136] },
  dub: { time: ["rim", "hat"], once: ["open", "tom"], bpm: [100, 122] },
  press: { time: ["hat", "bell"], once: ["china", "crash"], bpm: [146, 166] },
  machine: { time: ["hat", "cow", "rim"], once: ["clap", "open", "crash"], bpm: [130, 156] },
  tight: { time: ["hat", "rim"], once: ["clap", "perc"], bpm: [134, 160] },
  dusty: { time: ["hat", "rim"], once: ["clap", "open"], bpm: [92, 118] },
  wide: { time: ["hat", "ride"], once: ["snap", "crash"], bpm: [128, 150] },
  gabber: { time: ["hat", "open", "ride"], once: ["crash", "clap"], bpm: [150, 178] },
  march: { time: ["tambourine"], once: ["cymbal", "triangle"], bpm: [126, 146], as: { kick: "bass", tom: "bass" } },
  hand: { time: ["shaker", "tek"], once: ["claps", "frame"], bpm: [118, 140], as: { kick: "davul", snare: "slap", tom: "conga" } },
};
/** What a tape may have gone through: its top and its bottom cut off, more of a room on it, driven, and with every so many samples one (`hold`). */
export const TREATS = {
  plain: {}, worn: { worn: 0.9 }, wet: { room: 0.9 }, dark: { low: 3800, room: 0.4 }, thin: { high: 320, worn: 0.1 }, torn: { drive: 2.6, hold: 3, high: 70 },
};

/** What makes one move to a break: feet that talk with the hands, off the beat, never on them; and a second bar that is not the first. `leans` is how much the track itself has something low on each sixteenth, 0 to 1: feet that go with it are its own. */
export function funky({ kick, snare, ghost }, leans = []) {
  const all = new Set([...kick, ...snare, ...ghost]), hands = new Set(snare), off = count(kick, (i) => i % 4), struck = [...all].sort((a, b) => a - b);
  const talks = count(kick, (i) => hands.has(i + 1) || hands.has(i + 2) || hands.has(i - 2)), hole = Math.max(...struck.map((x, i) => (struck[i + 1] ?? 32) - x));
  const other = count([...Array(16).keys()], (i) => all.has(i) !== all.has(i + 16) || hands.has(i) !== hands.has(i + 16));
  return (kick.includes(0) ? 0 : -4) - 2 * count(kick, (i) => hands.has(i)) - 2 * count(kick, (i) => kick.includes(i + 1) && kick.includes(i + 2))
    + 0.6 * Math.min(3, talks) - 0.8 * Math.abs(off - 4) - beyond(hole, 5) - 0.4 * Math.abs(all.size - 16) - (other ? 0.5 * beyond(other, 6) : 3)
    + kick.reduce((s, i) => s + 1.6 * ((leans[i] ?? 0) - (leans.length ? 0.25 : 0)), 0);
}

/** Every so many of two bars, from one on. */
const each = (by, from = 0) => Array.from({ length: Math.ceil((32 - from) / by) }, (_, i) => from + i * by);
const both = (...bar) => [...bar, ...bar.map((i) => i + 16)];
const some = (rand, all, chance) => all.filter(() => rand.chance(chance));
/**
 * Ways of playing two bars, each `{ kick, snare, ghost, toms, every, swing }`: where the feet and the hands are, what is only breathed on the skin, what
 * goes on other drums, every how many sixteenths the time is told, and how late (in parts of a sixteenth) each second one comes. In
 * those that are SQUARE the hands are on two and four.
 */
export const BEATS = {
  // Feet that talk with the hands, off the beat; ghosts between.
  funk(rand, leans) {
    return { ...best(60, () => {
      const moved = rand.pick(0, 0, 0, 1, 2, -1, -2), snare = [4, 12, 20, 28 + moved];
      const foot = (from, to) => Array.from({ length: to - from }, (_, i) => from + i).filter((i) => rand.chance([0.25, 0.1, 0.4, 0.32][i % 4] + 0.4 * (leans[i] ?? 0)));
      const begun = [0, ...foot(1, 8)], kick = [...begun, ...foot(8, 16), ...begun.map((i) => i + 16), ...foot(24, 32)].filter((i) => !snare.includes(i));
      const ghost = snare.flatMap((s) => [s - 1, s + 1, s + 3, s + 5].filter((i) => i > 0 && i < 32 && !snare.includes(i) && !kick.includes(i) && rand.chance(0.34)));
      return { kick, snare, ghost: [...new Set(ghost)] };
    }, (beat) => funky(beat, leans)), every: rand.pick(2, 2, 2, 1, 4) };
  },
  // It never stands still: every sixteenth something is just touched.
  roller(rand) { const kick = [0, rand.pick(6, 7, 3), 10, 16, rand.pick(18, 19, 22), 26]; return { kick, snare: [4, 12, 20, 28], ghost: some(rand, each(1), 0.62), every: 2 }; },
  // A foot, a hand, a foot, a foot, a hand.
  twostep(rand) { const second = rand.pick(10, 10, 9, 7); return { kick: [0, second, 16, second + 16, ...some(rand, [22, 30, 14], 0.3)], snare: [4, 12, 20, 28], ghost: some(rand, [7, 15, 23, 31], 0.4), every: 2 }; },
  // Limping: each second sixteenth is late.
  shuffle(rand, leans) { return { ...BEATS.funk(rand, leans), swing: rand.between(0.22, 0.34), every: rand.pick(1, 2) }; },
  // A foot on every beat, and a plate between them.
  stepper(rand) { return { kick: [...each(4), ...some(rand, [14, 30, 31, 22], 0.35)], snare: rand.pick([4, 12, 20, 28], [4, 12, 20, 28, 30], [12, 28]), ghost: some(rand, [7, 23, 15], 0.3), every: 4, after: 2 }; },
  // A horse.
  gallop(rand) { const snare = [4, 12, 20, 28]; return { kick: each(4).flatMap((b) => [b, b + 3]).concat(some(rand, [2, 10, 18, 26], 0.4)).filter((i) => !snare.includes(i)), snare, ghost: [], every: rand.pick(2, 4) }; },
  // Hands without a rest, the second and the fourth of them hard; it goes like a train.
  train(rand) { return { kick: rand.pick(both(0, 8), both(0, 6, 8, 14), both(0, 10)), snare: [4, 12, 20, 28], ghost: some(rand, each(1), 0.88), every: 4, after: 2 }; },
  // The hand comes where nobody looks for it.
  broken(rand) { const snare = rand.pick([4, 10, 20, 27], [4, 11, 17, 28], [6, 12, 22, 29], [3, 12, 19, 26], [4, 14, 20, 25, 30]); return { kick: [0, ...some(rand, each(1, 1), 0.24)].filter((i) => !snare.includes(i)), snare, ghost: some(rand, each(1, 1), 0.25), every: rand.pick(1, 2, 3) }; },
  // One blow to a bar, and room round it.
  halfstep(rand) { return { kick: [0, rand.pick(3, 6, 5), 16, rand.pick(18, 21, 22), rand.pick(26, 27)], snare: [8, 24], ghost: some(rand, [11, 14, 15, 27, 30, 31], 0.45), every: rand.pick(2, 1), toms: some(rand, [13, 28, 29, 30], 0.35) }; },
  // Three, three and two.
  tresillo(rand) { return { kick: rand.pick(each(4), each(8), both(0, 6, 8)), snare: both(3, 6, 11, 14), ghost: some(rand, [1, 9, 17, 25], 0.4), every: 2 }; },
  // Feet in threes that never come out even, and one clap.
  footwork(rand) { const kick = rand.pick(both(0, 3, 6, 8, 11, 14), [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30], both(0, 3, 5, 8, 11, 13)); return { kick: kick.filter((i) => i % 16 !== 12), snare: [12, 28], ghost: some(rand, [10, 26, 14, 30], 0.35), toms: some(rand, [2, 5, 7, 18, 21, 23, 29], 0.4), every: rand.pick(2, 3) }; },
  // Six to a bar over a foot that has four.
  threes(rand) { return { kick: both(0, 8, 11), snare: rand.pick([4, 12, 20, 28], [6, 12, 22, 28]), ghost: each(3, 1).filter(() => rand.chance(0.6)), toms: some(rand, each(3, 2), 0.35), every: 3 }; },
  // Foot and hand by turns, as fast as they go.
  blast(rand) { const by = rand.pick(2, 2, 1); return { kick: each(2 * by), snare: each(2 * by, by), ghost: [], every: 2 }; },
  // A line of them with sticks: a roll with its accents, and a great drum.
  march(rand) { return { kick: rand.pick(both(0, 8), both(0, 6, 8), [0, 8, 16, 22, 24]), snare: rand.pick(both(4, 7, 12), both(0, 3, 6, 10, 12), both(4, 10, 12, 14)).filter((i) => i), ghost: some(rand, each(1), 0.8), every: 4 }; },
  // Drums that are struck with the hand, going round.
  tribal(rand) { const ring = rand.pick([3, 6, 10, 14], [2, 3, 6, 11], [2, 5, 8, 11, 14]); return { kick: rand.pick(both(0, 8), both(0, 10), both(0, 6)), snare: [4, 12, 20, 28], ghost: some(rand, [7, 15, 23, 31], 0.4), toms: both(...ring), every: 2 }; },
};
/** Those with the hands where a dancer looks for them. */
export const SQUARE = ["funk", "roller", "twostep", "shuffle", "gallop", "train", "tribal"];

/**
 * A break: who plays what on which `kit`, how fast, and what the tape went through; its strokes are `{ at, hit, vel }`, `at` in sixteenths, a `kick` and a
 * `snare` by those names whatever the kit has for them.
 */
export function breakbeat(rand, kit, leans = [], beat = "funk", treat = "plain") {
  const { time, once, bpm } = KITS[kit], { kick, snare, ghost, toms = [], every, after = 0, swing = 0 } = BEATS[beat](rand, leans);
  const fell = rand.pick(0, 14, 26, 30), ticks = rand.pick(time), falls = rand.pick(once), out = [];
  for (let i = 0; i < 32; i++) {
    if (kick.includes(i) && !snare.includes(i)) out.push({ at: i, hit: "kick", vel: i % 16 ? 0.8 : 1 });
    if (snare.includes(i)) out.push({ at: i, hit: "snare", vel: 1 }); else if (ghost.includes(i)) out.push({ at: i, hit: "snare", vel: rand.between(0.22, 0.42) });
    if (toms.includes(i) && !snare.includes(i)) out.push({ at: i, hit: "tom", vel: rand.between(0.6, 0.9) });
    if (i >= after && (i - after) % every === 0) out.push({ at: i, hit: ticks, vel: i % 4 === after % 4 ? 0.8 : i % 2 ? 0.42 : 0.58 });
    if (i === fell && !out.some((e) => e.at === i && e.hit === falls)) out.push({ at: i, hit: falls, vel: 0.8 });
  }
  const pace = Math.round(rand.between(...bpm)), sixteenth = 15 / pace;
  return { kit, beat, square: SQUARE.includes(beat), bpm: pace, strokes: out, late: Array.from({ length: 32 }, (_, i) => (i % 2 ? rand.between(0.004, 0.012) + swing * sixteenth : rand.between(0, 0.002))), worn: rand.between(0.3, 0.9), room: rand.between(0.15, 0.35), treat, ...TREATS[treat] };
}

/** Samples past its end a tape has of its beginning: a cut from its last beat may run at twice the pace. */
const OVER = 36000;
/** That break on a tape: two sides, and how many samples a sixteenth of it is. It is played round twice and the second is kept: what rings at its end rings at its beginning. */
export function* taped({ kit, bpm, strokes, late, worn, room, high = 0, low = 0, drive = 0, hold = 1 }) {
  const step = (60 / bpm / 4) * RATE, len = Math.round(32 * step), band = new Band(kit, RATE), { as = {} } = KITS[kit], small = new Room(RATE, 0.42, 0.35, 0.34);
  const all = [0, 1].flatMap((k) => strokes.map((e) => ({ ...e, hit: as[e.hit] ?? e.hit, n: Math.round(step), f: Math.round(k * len + e.at * step + late[e.at] * RATE) }))).sort((a, b) => a.f - b.f);
  const [L, R, wl, wr] = [0, 1, 2, 3].map(() => new Float32Array(2 * len));
  let at = 0;
  for (const e of all) { if (e.f > at) { band.run(L, R, at, e.f); at = e.f; yield at / (2 * len); } band.note(e); }
  band.run(L, R, at, 2 * len);
  small.run(L, R, wl, wr, 0, 2 * len);
  const tops = [0, 1].map(() => new Svf(RATE, 17000 - 7000 * worn, 0.7)), fall = keep(0.09, RATE), rise = keep(0.002, RATE);
  const cuts = [0, 1].map(() => [high && new Svf(RATE, high, 0.7), low && new Svf(RATE, low, 0.8)]), held = [0, 0];
  // (What it went through afterwards.)
  const through = (x, s, i) => { let y = drive ? soft(x * drive) / drive ** 0.55 : x; const [h, l] = cuts[s]; if (h) { h.run(y); y = h.high; } if (l) y = l.run(y); if (hold > 1) { if (i % hold === 0) held[s] = y; y = held[s]; } return y; };
  let level = 0, e = 0;
  // Through a tired compressor, which brings the ghosts and the room up to the strokes.
  for (let i = 0; i < 2 * len; i++) {
    const a = L[i] + wl[i] * room, b = R[i] + wr[i] * room, x = Math.max(Math.abs(a), Math.abs(b));
    level = x + (level - x) * (x > level ? rise : fall);
    const g = (1.5 + worn) / (0.35 + level * (0.9 + worn));
    L[i] = through(tops[0].run(soft(a * g)), 0, i); R[i] = through(tops[1].run(soft(b * g)), 1, i);
    if (i >= len) e += (L[i] ** 2 + R[i] ** 2) / 2;
  }
  // (Every tape as loud as every other.)
  const gain = 0.16 / Math.sqrt(e / len || 1);
  return { step, sides: [L, R].map((x) => { const y = new Float32Array(len + OVER); y.set(x.subarray(len)); y.set(x.subarray(len, len + OVER), len); for (let i = 0; i < y.length; i++) y[i] *= gain; return y; }) };
}
