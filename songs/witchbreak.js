// In the first ten seconds a dirty two-bar break drags, catches and turns back on itself.
// A sagging sub walks under a dark chord and a clear procession tune.
// Each is a print on the same tape: as notes wear through, holes open in the break.
import { join, q, readKey, rest, song, soundsAt, tape } from "../music/index.js";
import { seated } from "../music/song.js";
import { turns } from "../music/random.js";
import { breakbeat, handsOf } from "../music/breakcore.js";
import { cut } from "../music/cut.js";
import { air, ground, omen } from "../music/old.js";
import { rows } from "../music/counterpoint.js";
import { born, copied, lost, roomFor } from "../music/witch-house.js";
import { bell, churchbell, drums, epiano, haze, musicbox, organ, piano, pluck, reese, stab, sub808, supersaw, tubular, voice, witch } from "../players/index.js";

const pipes = (stop) => organ(stop, { octave: 4, level: -13, room: -10 });
const cloud = (kind, level = -12) => haze(kind, { level, octave: 4, cut: 210 });
const veil = (open) => supersaw({ level: -14, detune: 0.6, open, cut: 220 });
const mouths = (vowel) => voice(vowel, { choir: true, level: -11, room: -8 });
const blow = (kind) => stab(kind, { level: -13, echo: -11 });
const frost = () => pluck({ octave: 4, level: -11, echo: -10 });
const deep = (ring) => sub808({ level: -6, glide: 0.14, ring, drive: 1.8 });
const smoke = (open) => reese({ level: -7, open, detune: 0.011 });
const take = (knife, pulse, route, bed, strikes) => ({ knife, pulse, route, bed, strikes });

// Each row is a night: how the tape and the sub go, the procession, the chords.
const bands = [
  { name: "ice flowers", kit: "wood", bpm: [84, 88], speed: 121, room: 5, mode: "minor", low: deep(2.6),
    tune: musicbox({ level: 1, octave: 5, echo: -9 }), rhythm: "1 1 2 | 3 1 | 2 1 1", takes: [
      take("a_ c. ef g2. i_ k_ m. o<.", "X-------x-------", "chime home copy flight ash still new return", pipes("flute"), "x-------x-------"),
      take("ab c2d e_ .h< i. k_ ef g_", "X-----x-----x---", "fog home copy ash still flight new return", mouths("oo"), "--x-------x-----"),
      take("a_ .d< e. g_ ij k3. m_ .p", "X---------x-----", "heel home flight copy alone ash still new return", cloud("glass"), "x-----x-------x-"),
    ] },
  { name: "tar mouth", kit: "cellar", bpm: [78, 81], speed: 119, room: 3, mode: "phrygian", low: smoke(330),
    tune: voice("oh", { level: 3, octave: 3, echo: -11 }), takes: [
      take("a_ c_ .f g<. a2. c_ m~. o_", "X-----x---x-----", "heel home copy ash still new flight return", veil(1550), "x---------x-----"),
      take("a~. cd .f g2. i_ k. m_ p<.", "--X-----x-------", "back home copy flight ash still new return", blow("organ"), "---x---x-----x--"),
      take("ab .d e2. gh i~_ k_ n<. g.", "X-----------x---", "chime home copy ash still alone flight return new", pipes("full"), "----x-------x---"),
    ] },
  { name: "drowned bronze", kit: "hall", bpm: [90, 94], speed: 140, room: 7, mode: "harmonic", low: deep(3),
    tune: tubular({ level: 2.5, octave: 4, ring: 1.4 }), rhythm: "3 1 | 2 2 | 1 1 2", takes: [
      take("a_ c_ e. g. i_ k2. .n o_<", "X-------------x-", "fog home copy ash still new return flight", mouths("ah"), "x---------------"),
      take("a. c2. e_ g<. i_ .l mn o_", "X-------x-x-----", "heel home flight copy ash still new return", cloud("air", -16), "x-----------x---"),
      take("ab c. .f gh< i. k_ a2. o_", "X---x-------x---", "back home copy alone ash still flight new return", veil(2300), "--x-----x-----x-"),
    ] },
  { name: "salt wire", kit: "steel", bpm: [97, 100], speed: 136, room: 3.5, mode: "minor", low: smoke(610),
    tune: pluck({ level: 2, octave: 5, echo: -8 }), takes: [
      take("ab c3. ef g. i. k_ m2. op<", "X--x------x-----", "back home chase copy ash still new return", blow("brass"), "--x--x----x---x-"),
      take("a2b c_ .f gh ij .l m_ g<.", "X-----x-x-----x-", "chime home copy ash flight still new return", veil(3400), "x--x----x--x----"),
      take("a. cd e<. g_ ab k3l m. o_", "X----x-----x----", "fog home copy chase ash still return alone new", pipes("principal"), "---x-----x-----x"),
    ] },
  { name: "widow's walk", kit: "march", bpm: [82, 85], speed: 128, room: 6, mode: "phrygian", low: deep(1.6),
    tune: organ("principal", { octave: 4, level: 0 }), rhythm: "2 2 | 1 1 2 | 3 1", takes: [
      take("a_ cd e_ g2. i_ k. m_ o<.", "X---x---x---x---", "heel home copy flight ash still return new", mouths("eh"), "x---x-------x---"),
      take("a. c_ e. gh< i_ c2. m. op", "X---x-----x-x---", "fog home copy ash still new flight return", frost(), "----x--x----x--x"),
      take("ab c. a_ g<. ij k_ .n o3.", "X-------x---x---", "chime home alone flight copy ash still new return", cloud("strings"), "x-------x---x---"),
    ] },
  { name: "black glass", kit: "break", bpm: [92, 96], speed: 149, room: 4, mode: "hijaz", low: smoke(420),
    tune: bell("glass", { level: 1, octave: 5, echo: -12 }), takes: [
      take("a_ c2d .f g_ i<. k_ m. g2.", "X-----x------x--", "chime home copy ash still flight new return", veil(1850), "--x----x-----x--"),
      take("ab c. e<. g3. ij k. .n op", "X--x----x-----x-", "back home chase copy ash still return new", blow("rave"), "x----x-----x--x-"),
      take("a2. cd e_ .h i. k<. m~_ o.", "--X---x-----x---", "heel home copy chase ash alone still new return", pipes("flute"), "----x-----x-----"),
    ] },
  { name: "under breath", kit: "dusty", bpm: [79, 83], speed: 113, room: 2.8, mode: "minor", low: deep(2.2),
    tune: witch({ voiced: 0.6, level: 2, octave: 4, room: -16 }), takes: [
      take("a. c_ e~. g. i_ .l< m. o2.", "X---------x---x-", "fog home copy flight ash still new return", frost(), "x-----x----x----"),
      take("a_ c2. e_ h<. .j k. mn o.", "X---x---------x-", "chime home copy ash still return flight new", cloud("dark"), "--x-------------"),
      take("a~_ .d e2. g. i. k_ .n o_<", "----X-------x---", "back home copy ash flight still new alone return", pipes("flute"), "x--------x------"),
    ] },
  { name: "moth light", kit: "room", bpm: [86, 90], speed: 122, room: 5.5, mode: "harmonic", low: smoke(370),
    tune: epiano({ level: 2, octave: 5, echo: -10 }), rhythm: "3/2 1/2 2 | 3 1 | 2 1 1", takes: [
      take("a. cd ef g<. a_ k2l .n o.", "X-----x-----x-x-", "back home copy ash still flight new return", mouths("oh"), "x------x----x---"),
      take("a_ c. f<. g_ i2. k. m_ op", "X----x----x-----", "heel home copy flight ash still new return", cloud("warm"), "-----x-----x----"),
      take("ab c2. .f g. i_ k<. m. o_", "--X-------x-x---", "fog home chase copy alone ash still return new", blow("organ"), "--x---x----x----"),
    ] },
  { name: "flood mark", kit: "heavy", bpm: [87, 91], speed: 130, room: 4, mode: "phrygian", low: deep(3.2),
    tune: supersaw({ level: 4, open: 5400, detune: 0.5, duck: 0.2 }), rhythm: "2 1 1 | 4 | 1 1 2", takes: [
      take("a_ c. e_ g<. i2. k_ a. g_", "X-------x-----x-", "heel home copy ash flight still new return", pipes("full"), "x---x---------x-"),
      take("a2. c. ef .h< i_ kl m. o_", "X-----x--x------", "back home copy chase ash still return new", mouths("oo"), "---x--------x---"),
      take("ab c_ .f g2. i. k_ m<. o.", "X--x--------x---", "chime home copy ash still new alone return chase", frost(), "x--x---x---x----"),
    ] },
  { name: "rail sparks", kit: "press", bpm: [96, 99], speed: 153, room: 3.2, mode: "minor", low: smoke(520),
    tune: voice("eh", { level: 3, octave: 4, echo: -8 }), takes: [
      take("ab cd e2. g. i_ k<. mn o2.", "X--x--x---x--x--", "chime home chase copy ash still new return", blow("organ"), "--x---x---x---x-"),
      take("a_ c3. ef g<. i. kl a2. op", "X---x--x--x-----", "fog home copy ash still new flight return", veil(2500), "x----x----x-----"),
      take("a. c_ a. gh< i2j k_ m. o_", "X-----x----x--x-", "heel home copy alone chase ash still return new", cloud("glass"), "---x--x-----x---"),
    ] },
  { name: "stone tongue", kit: "dub", bpm: [80, 84], speed: 112, room: 7, mode: "hijaz", low: deep(2.9),
    tune: churchbell({ level: 0, octave: 4 }), rhythm: "5/2 3/2 | 1 3 | 2 2", takes: [
      take("a_ .d< e_ g. i~. k. m_ o2.", "X---------x-x---", "back home copy ash still new return flight", pipes("principal"), "x------------x--"),
      take("a. c2. .f g_ ij k_ .n o<.", "X-------x----x--", "chime home copy flight ash still new return", mouths("ah"), "-----x--------x-"),
      take("a_ c<. e. g2. i. kl m~. o_", "--X---------x---", "fog home flight copy ash still alone return new", veil(1450), "--x---------x---"),
    ] },
  { name: "paper boats", kit: "studio", bpm: [90, 93], speed: 127, room: 4.6, mode: "minor", low: smoke(460),
    tune: piano({ level: 1, worn: 0.7, octave: 4, echo: -11 }), rhythm: "1 1/2 1/2 2 | 3/2 1/2 2 | 1 2 1", takes: [
      take("ab c. e2f .h< i_ k. m. op", "X----x------x---", "fog home copy ash flight still new return", cloud("strings"), "x-----x--x------"),
      take("a. c_ .f g2. i_ k. m<. gh", "X------x--x-----", "heel home copy ash still new flight return", mouths("eh"), "---x------x-----"),
      take("a2. cd e. g_ i. .l< mn o.", "X---x---x-----x-", "back home copy flight ash still return alone new", blow("brass"), "--x-----x--x---x"),
    ] },
];

export function character(rand) {
  const n = Number(/(?:^|\/)(\d+)$/.exec(rand.seed)?.[1]) || rand.fork("band").int(1, bands.length);
  const band = bands[(n - 1) % bands.length], { takes } = band, { beat, way, voice } = turns(n);
  const { knife, pulse } = takes[beat], { route } = takes[way], { bed, strikes } = takes[voice];
  return { ...band, knife, pulse, route, bed, strikes };
}

// Let a blow ring to the next one, but never over a change of chord.
const toll = (over, rhythm, length) => over.struck(rhythm).map((e, i, all) => {
  const c = soundsAt(over, e.at), until = Math.min(c.at.plus(c.dur), all[i + 1]?.at ?? over.len, Number(e.at) + length);
  return { ...e, dur: q(until).minus(e.at) };
});

// A lost onset takes the eighth of tape under it, except for the foot of each bar.
function faded(two, seed, copy, wear) {
  const gone = new Set(lost(seed, copy).events.map((e) => Math.floor(2 * e.at)));
  const line = two.loop(16).crush(2 + 3 * wear);
  return join(Array.from({ length: 32 }, (_, i) => i % 8 && gone.has(i) ? rest(0.5) : line.slice(i / 2, (i + 1) / 2)));
}

export default function witchbreak(rand) {
  const c = character(rand), key = `${rand.pick("c#", "d", "e", "f", "g", "a")} ${c.mode}`, { scale } = readKey(key);
  const players = { drums: drums(c.kit, { level: -4, press: 0.25, room: -11 }), low: c.low, tune: c.tune, bed: c.bed };
  const beat = breakbeat(rand.fork("hands"), c.kit), loop = tape(beat, c.kit, { bpm: c.speed, worn: 0.82, room: 0.56 });
  const two = cut(loop, c.knife.replaceAll("c", handsOf(beat)[0])), fast = two.fast(2).pitch(12);
  const whole = (c.rhythm ? air(rand, { rhythm: rows(c.rhythm), leap: 0.4, top: 8 }) : omen(rand)).means("aches");
  const seed = join(whole.take(12), whole.skip(28)), under = (line) => ground(line, c.mode, 4, { more: { 2: -1.5 }, last: [1, 6, 4] });
  const learnt = [], worn = copied(rand, seed, under(seed), { learnt }), end = worn.at(-1);
  const fresh = born(rand, end, { tune: seed }, { seed, way: under(end.line), learnt });
  const play = (name, heat, line, drums) => {
    const tune = seated(line, key, c.tune, [49, 84]), over = roomFor(under(tune), [tune], scale);
    const low = seated(toll(over, c.pulse, 3.5).roots(), key, c.low, [29, 40]);
    return { name, heat, bars: line.len / 4, tune, over, low, drums, bed: toll(over, c.strikes, c.rhythm ? 3 : 1.5) };
  };
  const print = (k) => {
    const pair = worn.slice(k, k + 2), line = join(pair.map((x) => x.line));
    return play(pair.find((x) => x.by)?.by ?? "another print", k === 1 ? 0.85 : 0.72, line, join(pair.map((x, i) => faded(two, seed, x.line, k + i))));
  };
  const first = play(c.name, 0.94, whole, join(two.loop(16), two.skip(4), two.take(4), two));
  const opening = (name, heat, waits) => {
    const scene = play(name, heat, whole.take(8), two);
    return { ...scene, [waits]: join(rest(2), scene[waits].skip(2)) };
  };
  const scenes = {
    chime: () => opening("first note", 0.68, "low"),
    heel: () => opening("underfoot", 0.72, "tune"),
    fog: () => ({ ...play("through fog", 0.65, whole.take(8), two), sweep: { drums: [0.29, 1], tune: [0.48, 1] } }),
    back: () => play("the wrong side", 0.7, whole.take(8).reverse(), two.reverse()),
    home: () => first,
    copy: () => print(1),
    ash: () => print(3),
    flight: () => play("one bar running", 1, seed, join(two, fast, two.take(4))),
    chase: () => play("two bars running", 1, seed, join(two.take(4), fast, fast.reverse(), two.take(4))),
    alone: () => ({ name: "no footsteps", bars: 2, heat: 0.55, tune: seated(seed.take(8), key, c.tune, [49, 84]) }),
    still: () => {
      const dust = faded(two, seed, end.line, 6).loud(0.22);
      const last = c.rhythm ? end.line.events.some((e) => e.at >= 8) : !end.line.events.some((e) => e.at < 8);
      const drums = c.route.includes("alone") ? dust : last ? join(dust.take(8), rest(8)) : join(rest(8), dust.skip(8));
      return { name: "only the scar", bars: 4, heat: 0.34, tune: seated(end.line, key, c.tune, [49, 84]).loud(0.48), drums };
    },
    new: () => play(fresh.at(-1).by ?? "out of the holes", 0.92, join(fresh[1].line, fresh.at(-1).line), join(two.reverse(), two).loop(32)),
    return: () => play("the first print", 1, join(fresh[0].line, seed), join(faded(two, seed, end.line, 4), two.loop(16))),
  };
  const form = c.route.split(" ").map((name) => scenes[name]());
  return song({
    title: `${rand.pick("pale", "split", "sunken", "grey", "salt", "hollow", "faint", "silent")} ${rand.pick("tracks", "footsteps", "letters", "windows", "mirrors", "wings", "sisters", "gardens")}`,
    kind: c.name, key, bpm: rand.int(...c.bpm), players,
    master: { loud: 0.5, room: c.room, size: 1.6, dark: 0.48, echo: 0.75, again: 0.48, top: -2 },
  }, function* () { yield* form; });
}
