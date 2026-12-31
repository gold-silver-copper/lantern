// An old break crawls at half speed through hiss and a humming floor.
// A procession tune wears through, taking pieces of the break with it.
// Each time the reel slips it runs longer, cutting even the mouths and pipes to ribbons.
import { join, notes, phrase, q, readKey, rest, room, echo, song, soundsAt, tape, through } from "../music/index.js";
import { seated } from "../music/song.js";
import { asked } from "../players/dsp.js";
import { turns } from "../music/random.js";
import { breakbeat, handsOf, rush } from "../music/breakcore.js";
import { cut, lines } from "../music/cut.js";
import { air, ground, omen } from "../music/old.js";
import { rows } from "../music/counterpoint.js";
import { born, copied, lost, roomFor } from "../music/witch-house.js";
import { bell, churchbell, deck, drone, drums, epiano, haze, musicbox, organ, piano, pluck, reese, stab, sub808, supersaw, tubular, voice, witch } from "../players/index.js";

const pipes = (stop) => organ(stop, { octave: 4, level: -13, room: -10 });
const cloud = (kind, level = -12) => haze(kind, { level, octave: 4, cut: 210 });
const veil = (open) => supersaw({ level: -14, detune: 0.6, open, cut: 220 });
const mouths = (vowel) => voice(vowel, { choir: true, level: -11, room: -8 });
const blow = (kind) => stab(kind, { level: -13, echo: -11 });
const frost = () => pluck({ octave: 4, level: -11, echo: -10 });
const deep = (ring) => sub808({ level: -6, glide: 0.14, ring, drive: 3.6 });
const smoke = (open) => reese({ level: -7, drive: 3.8, open, detune: 0.011 });
const take = (knife, pulse, route, bed, strikes, chops = -1) => ({ knife, pulse, route, bed, strikes, chops });

// Each row is a night: how the tape and the sub go, the procession, the chords.
const bands = [
  { name: "ice flowers", torn: "bed", grain: 35, kit: "wood", bpm: [84, 88], hall: room({ seconds: 5, size: 2, dark: 0.28 }), hum: -6, hiss: -11, mode: "minor", low: deep(2.6),
    tune: musicbox({ level: 1, octave: 5, echo: -9 }), rhythm: "1 1 2 | 3 1 | 2 1 1", takes: [
      take("a_ c. ef g2. i_ k_ m. o<.", "X-------x-------", "chime home copy flight ash still tear new return", pipes("flute"), "x-------x-------"),
      take("ab c2d e_ .h< i. k_ ef g_", "X-----x-----x---", "fog home slip copy ash still flight new return", mouths("oo"), "--x-------x-----"),
      take("a_ .d< e. g_ ij k3. m_ .p", "X---------x-----", "heel home flight copy alone ash still tear new return", cloud("glass"), "x-----x-------x-", 0),
    ] },
  { name: "tar mouth", torn: "tune", grain: 85, kit: "cellar", bpm: [78, 81], hall: room({ seconds: 3, size: 0.88, dark: 0.78 }), hum: -3, hiss: -10, mode: "phrygian", low: smoke(330),
    tune: voice("oh", { level: 3, octave: 3, echo: -11 }), takes: [
      take("a_ c_ .f g<. a2. c_ m~. o_", "X-----x---x-----", "heel home slip copy ash still new flight return", veil(1550), "x---------x-----"),
      take("a~. cd .f g2. i_ k. m_ p<.", "--X-----x-------", "back home copy flight ash still tear new return", blow("organ"), "---x---x-----x--"),
      take("ab .d e2. gh i~_ k_ n<. g.", "X-----------x---", "chime home slip copy ash still alone flight return new", pipes("full"), "----x-------x---"),
    ] },
  { name: "drowned bronze", torn: "tune", grain: 70, kit: "hall", bpm: [81, 85], hall: room({ seconds: 7, size: 2.7, dark: 0.68 }), hum: -6, hiss: -12, mode: "harmonic", low: deep(3),
    tune: tubular({ level: 2.5, octave: 4, ring: 1.4 }), rhythm: "3 1 | 2 2 | 1 1 2", takes: [
      take("a_ c_ e. g. i_ k2. .n o_<", "X-------------x-", "fog home slip copy ash still new return flight", mouths("ah"), "x---------------"),
      take("a. c2. e_ g<. i_ .l mn o_", "X-------x-x-----", "heel home flight copy ash still tear new return", cloud("air", -16), "x-----------x---"),
      take("ab c. .f gh< i. k_ a2. o_", "X---x-------x---", "back home slip copy alone ash still flight new return", veil(2300), "--x-----x-----x-"),
    ] },
  { name: "salt wire", torn: "bed", fitBreak: 0.84, fitTune: 1.26, grain: 28, kit: "steel", bpm: [86, 88], hall: room({ seconds: 3.5, size: 1.24, dark: 0.32 }), hum: -6, hiss: -11, mode: "minor", low: smoke(610),
    tune: pluck({ level: 4, octave: 5, echo: -8 }), takes: [
      take("ab c3. ef g. i. k_ m2. op<", "X--x------x-----", "back home chase copy ash still tear new return", blow("brass"), "--x--x----x---x-"),
      take("a2b c_ .f gh ij .l m_ g<.", "X-----x-x-----x-", "chime home slip copy ash flight still new return", veil(3400), "x--x----x--x----"),
      take("a. cd e<. g_ ab k3l m. o_", "X----x-----x----", "fog home copy chase ash still tear return alone new", pipes("principal"), "---x-----x-----x"),
    ] },
  { name: "widow's walk", torn: "tune", grain: 60, kit: "march", bpm: [82, 85], hall: room({ seconds: 6, size: 2.3, dark: 0.59 }), hum: -6, hiss: -12, mode: "phrygian", low: deep(1.6),
    tune: organ("principal", { octave: 4, level: 0 }), rhythm: "2 2 | 1 1 2 | 3 1", takes: [
      take("a_ cd e_ g2. i_ k. m_ o<.", "X---x---x---x---", "heel home copy flight ash still tear return new", mouths("eh"), "x---x-------x---"),
      take("a. c_ e. gh< i_ c2. m. op", "X---x-----x-x---", "fog home slip copy ash still new flight return", frost(), "----x--x----x--x"),
      take("ab c. a_ g<. ij k_ .n o3.", "X-------x---x---", "chime home alone flight copy ash still tear new return", cloud("strings"), "x-------x---x---"),
    ] },
  { name: "black glass", torn: "tune", grain: 32, kit: "break", bpm: [84, 87], hall: room({ seconds: 4, size: 1.8, dark: 0.21 }), hum: -8, hiss: -13, mode: "hijaz", low: smoke(420),
    tune: bell("glass", { level: 1, octave: 5, echo: -12 }), takes: [
      take("a_ c2d .f g_ i<. k_ m. g2.", "X-----x------x--", "chime home slip copy ash still flight new return", veil(1850), "--x----x-----x--"),
      take("ab c. e<. g3. ij k. .n op", "X--x----x-----x-", "back home chase copy ash still tear return new", blow("rave"), "x----x-----x--x-"),
      take("a2. cd e_ .h i. k<. m~_ o.", "--X---x-----x---", "heel home copy chase ash alone still tear new return", pipes("flute"), "----x-----x-----"),
    ] },
  { name: "under breath", torn: "tune", grain: 95, kit: "dusty", bpm: [79, 83], hall: room({ seconds: 2.8, size: 0.72, dark: 0.71 }), hum: -6, hiss: -10, mode: "minor", low: deep(2.2),
    tune: witch({ voiced: 0.6, level: 2, octave: 4, room: -16 }), takes: [
      take("a. c_ e~. g. i_ .l< m. o2.", "X---------x---x-", "fog home copy flight ash still tear new return", frost(), "x-----x----x----"),
      take("a_ c2. e_ h<. .j k. mn o.", "X---x---------x-", "chime home slip copy ash still return flight new", cloud("dark"), "--x-------------"),
      take("a~_ .d e2. g. i. k_ .n o_<", "----X-------x---", "back home slip copy ash flight still new alone return", pipes("flute"), "x--------x------"),
    ] },
  { name: "moth light", torn: "bed", grain: 55, kit: "room", bpm: [82, 86], hall: room({ seconds: 5.5, size: 1.9, dark: 0.46 }), hum: -7, hiss: -12, mode: "harmonic", low: smoke(370),
    tune: epiano({ level: 2, octave: 5, echo: -10 }), rhythm: "3/2 1/2 2 | 3 1 | 2 1 1", takes: [
      take("a. cd ef g<. a_ k2l .n o.", "X-----x-----x-x-", "back home slip copy ash still flight new return", mouths("oh"), "x------x----x---"),
      take("a_ c. f<. g_ i2. k. m_ op", "X----x----x-----", "heel home copy flight ash still tear new return", cloud("warm"), "-----x-----x----"),
      take("ab c2. .f g. i_ k<. m. o_", "--X-------x-x---", "fog home chase copy alone ash still tear return new", blow("organ"), "--x---x----x----"),
    ] },
  { name: "flood mark", torn: "bed", grain: 75, kit: "heavy", bpm: [83, 85], hall: room({ seconds: 4, size: 1.43, dark: 0.75 }), hum: -3, hiss: -11, mode: "phrygian", low: deep(3.2),
    tune: supersaw({ level: 4, open: 5400, detune: 0.5, duck: 0.2 }), rhythm: "2 1 1 | 4 | 1 1 2", takes: [
      take("a_ c. e_ g<. i2. k_ a. g_", "X-------x-----x-", "heel home slip copy ash flight still new return", pipes("full"), "x---x---------x-"),
      take("a2. c. ef .h< i_ kl m. o_", "X-----x--x------", "back home copy chase ash still tear return new", mouths("oo"), "---x--------x---", 3),
      take("ab c_ .f g2. i. k_ m<. o.", "X--x--------x---", "chime home slip copy ash still new alone return chase", frost(), "x--x---x---x----"),
    ] },
  { name: "rail sparks", torn: "tune", fitBreak: 0.84, grain: 24, kit: "press", bpm: [85, 88], hall: room({ seconds: 3.2, size: 1.1, dark: 0.24 }), hum: -5, hiss: -11, mode: "minor", low: smoke(520),
    tune: voice("eh", { level: 3, octave: 4, echo: -8 }), takes: [
      take("ab cd e2. g. i_ k<. mn o2.", "X--x--x---x--x--", "chime home chase copy ash still tear new return", blow("organ"), "--x---x---x---x-"),
      take("a_ c3. ef g<. i. kl a2. op", "X---x--x--x-----", "fog home slip copy ash still new flight return", veil(2500), "x----x----x-----"),
      take("a. c_ a. gh< i2j k_ m. o_", "X-----x----x--x-", "heel home copy alone chase ash still tear return new", cloud("glass"), "---x--x-----x---"),
    ] },
  { name: "stone tongue", torn: "tune", grain: 90, kit: "dub", bpm: [80, 84], hall: room({ seconds: 7, size: 2.45, dark: 0.48 }), hum: -4, hiss: -10, mode: "hijaz", low: deep(2.9),
    tune: churchbell({ level: 5, octave: 4 }), rhythm: "5/2 3/2 | 1 3 | 2 2", takes: [
      take("a_ .d< e_ g. i~. k. m_ o2.", "X---------x-x---", "back home slip copy ash still new return flight", pipes("principal"), "x------------x--"),
      take("a. c2. .f g_ ij k_ .n o<.", "X-------x----x--", "chime home copy flight ash still tear new return", mouths("ah"), "-----x--------x-"),
      take("a_ c<. e. g2. i. kl m~. o_", "--X---------x---", "fog home flight copy ash still tear alone return new", veil(1450), "--x---------x---"),
    ] },
  { name: "paper boats", torn: "bed", grain: 45, kit: "studio", bpm: [80, 84], hall: room({ seconds: 4.6, size: 1.53, dark: 0.62 }), hum: -7, hiss: -11, mode: "minor", low: smoke(460),
    tune: piano({ level: 1, worn: 0.7, octave: 4, echo: -11 }), rhythm: "1 1/2 1/2 2 | 3/2 1/2 2 | 1 2 1", takes: [
      take("ab c. e2f .h< i_ k. m. op", "X----x------x---", "fog home slip copy ash flight still new return", cloud("strings"), "x-----x--x------"),
      take("a. c_ .f g2. i_ k. m<. gh", "X------x--x-----", "heel home slip copy ash still new flight return", mouths("eh"), "---x------x-----", 5),
      take("a2. cd e. g_ i. .l< mn o.", "X---x---x-----x-", "back home copy flight ash still tear return alone new", blow("brass"), "--x-----x--x---x"),
    ] },
];

export function character(rand) {
  const n = Number(/(?:^|\/)(\d+)$/.exec(rand.seed)?.[1]) || rand.fork("band").int(1, bands.length);
  const band = bands[(n - 1) % bands.length], { takes } = band, { beat, way, voice } = turns(n);
  const { knife, pulse } = takes[beat], { route } = takes[way], { bed, strikes, chops } = takes[voice];
  return { ...band, knife, pulse, route, bed, strikes, chops };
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

const throat = (player) => ["witch", "voice"].includes(asked.get(player.make)?.name);

// Seat each singer before the chord can be turned above the others.
function sung(line, key, player) {
  const notes = line.events.flatMap(({ chord, ...e }) => chord ? chord.map((degree) => ({ ...e, degree })) : [e]);
  return seated(phrase(notes, line.len), key, player, [50, 71]);
}

// The motor turns even when the tape catches. Its drones have no semitone neighbours in the mode.
function motor(c, key, player) {
  const [root, other] = { minor: [1, 4], phrygian: [4, 3], harmonic: [4, 4], hijaz: [7, 7] }[c.mode];
  const last = c.grain < 40 ? 22 : c.grain < 70 ? 30 : 38;
  const line = notes`${root}:22 ${other}:28 ${root}:${last}`;
  return through(seated(line, key, player, [53, 64]).curve({ bright: [-0.45, 0.15, 0.35, -0.45], force: [-0.4, 0.1, -0.55, -0.4], rock: [-0.5, 0.1, -0.5] }));
}

export default function witchbreak(rand) {
  const c = character(rand), key = `${rand.pick("c#", "d", "e", "f", "g", "a")} ${c.mode}`, { scale } = readKey(key);
  const whole = (c.rhythm ? air(rand, { rhythm: rows(c.rhythm), leap: 0.4, top: 8 }) : omen(rand)).means("aches");
  const seed = join(whole.take(12), whole.skip(28)), under = (line) => ground(line, c.mode, 4, { more: { 2: -1.5 }, last: [1, 6, 4] });
  const learnt = [], worn = copied(rand, seed, under(seed), { learnt }), end = worn.at(-1);
  const fresh = born(rand, end, { tune: seed }, { seed, way: under(end.line), learnt });
  const title = `${rand.pick("pale", "split", "sunken", "grey", "salt", "hollow", "faint", "silent")} ${rand.pick("tracks", "footsteps", "letters", "windows", "mirrors", "wings", "sisters", "gardens")}`;
  const sings = c.torn === "tune", head = sings ? "hook" : "chops";
  const bpm = rand.int(...c.bpm), players = {
    drums: drums(c.kit, { level: -3, press: 0.38, room: -9 }), low: c.low, tune: c.tune, bed: c.bed,
    [head]: deck({ level: sings ? c.tune.level + 1 : c.chops, cut: 110, duck: sings ? 0.1 : 0, room: -60 }),
    hum: drone({ octave: 3, open: 320, cut: 90, duck: 1, level: c.hum }),
    hiss: haze("air", { octave: 3, attack: 0.08, release: 0.42, open: 0.53, cut: 160, duck: 1, level: c.hiss }),
  };
  const beat = breakbeat(rand.fork("hands"), c.kit), snares = handsOf(beat);
  const loop = tape(beat, c.kit, { bpm: 2 * bpm, worn: 0.99, room: 0.73 });
  const two = cut(loop, c.knife.replaceAll("c", snares[0]));
  const lead = (line) => throat(c.tune) ? sung(line, key, c.tune) : seated(line, key, c.tune, [49, 84]);
  const play = (name, heat, line, drums) => {
    const tune = lead(line), over = roomFor(under(tune), [tune], scale);
    const low = seated(toll(over, c.pulse, 3.5).roots(), key, c.low, [29, 40]);
    const bed = toll(over, c.strikes, c.rhythm ? 3 : 1.5);
    return { name, heat, bars: line.len / 4, tune, over, low, drums, bed: throat(c.bed) ? sung(bed, key, c.bed) : bed };
  };
  const print = (k) => {
    const pair = worn.slice(k, k + 2), line = join(pair.map((x) => x.line));
    return play(pair.find((x) => x.by)?.by ?? "another print", k === 1 ? 0.85 : 0.72, line, join(pair.map((x, i) => faded(two, seed, x.line, k + i))));
  };
  const first = play(c.name, 0.94, whole, join(two.loop(16), two.skip(4), two.take(4), two));
  // The two reels turn together. Record the opening at the speed of the uncut break.
  const printOf = tape(first[c.torn].take(8), players[c.torn], { bpm: 2 * bpm, key, over: first.over.take(8), worn: 0.74, room: 0 });
  const tails = rand.fork("shreds").shuffle(["ef g<.", "a2. d<h", "k2l m<n", "g<. a3#b", "ij .p<", "av. o<o", "m4. e<f", throat(c[c.torn]) ? "i2vj n<a" : "i2^j n<a", "f<g a2b", "b. e4<g"]);
  const fit = (name, bars, deep) => {
    const hand = rand.fork(name);
    const reels = tails.splice(0, bars).map((tail, i) => {
      const snare = hand.pick(snares), foot = c.knife.split(" ")[i % 2 ? 4 : 0];
      const start = cut(loop, `${foot} ${snare}_${deep ? 4 : 2} ${tail} ${snare}_~.0${c.grain} ${snare}${deep ? 8 : 4}/${snare}<`);
      const roll = cut(loop, rush(hand, snares)).skip(2);
      return join(start, i === bars - 1 ? join(roll.take(1), rest(1)) : roll).fast(2).pitch(12);
    });
    const at = bars * 4, band = play(name, 1, whole.take(at + 4), join(reels, two.take(4)));
    // One knife: keep even the rolls and the backwards grains exactly together.
    const cuts = band.drums.take(at).with({ tape: printOf.events[0].tape });
    const torn = { ...band, move: { room: { level: -60 }, echo: { level: -60 } }, drums: band.drums.loud(c.fitBreak ?? 1), [c.torn]: null, [head]: cuts };
    if (c.fitTune) torn.tune = band.tune.loud(c.fitTune);
    const part = (s, from, to) => ({ ...lines(s, (x) => x.slice(from, to)), bars: (to - from) / 4 });
    const fall = part(torn, at - 4, at);
    return [
      ...(bars > 1 ? [part(torn, 0, at - 4)] : []),
      { ...lines(fall, (x, who) => ["low", "bed", "tune"].includes(who) ? x.take(3.5).lasting(4) : x), name: bars > 1 ? "running down" : name, pace: [1, deep ? 0.48 : 0.68] },
      { ...part(band, at, at + 4), name: "back on its feet", move: { room: { level: [-60, -9, 0] }, echo: { level: [-60, 0] } } },
    ];
  };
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
    slip: () => fit("a slip", 1, false),
    flight: () => fit("running", 3, c.route.includes("slip")),
    chase: () => fit("the chase", 4, c.route.includes("slip")),
    tear: () => fit("torn to ribbons", 6, true),
    alone: () => ({ name: "no footsteps", bars: 2, heat: 0.55, tune: lead(seed.take(8)) }),
    still: () => {
      const dust = faded(two, seed, end.line, 6).loud(0.22);
      const last = c.rhythm ? end.line.events.some((e) => e.at >= 8) : !end.line.events.some((e) => e.at < 8);
      const drums = c.route.includes("alone") ? dust : last ? join(dust.take(8), rest(8)) : join(rest(8), dust.skip(8));
      const bars = c.rhythm ? 5 : 6;
      return { name: "only the scar", bars, heat: 0.34, tune: lead(end.line).loud(0.48).lasting(bars * 4), drums: drums.lasting(bars * 4) };
    },
    new: () => play(fresh.at(-1).by ?? "out of the holes", 0.92, join(fresh[1].line, fresh.at(-1).line), join(two.reverse(), two).loop(32)),
    return: () => play("the first print", 1, join(fresh[0].line, seed), join(faded(two, seed, end.line, 4), two.loop(16))),
  };
  const motorLine = motor(c, key, players.hum);
  let caught = false;
  const form = c.route.split(" ").flatMap((name) => scenes[name]()).map((scene) => {
    const way = scene.over ?? roomFor(under(scene.tune), [scene.tune], scale);
    // The drone has a half-frequency saw. Even that one stays above the sub.
    const roots = seated(way.roots(), key, players.hum, [53, 64]);
    const hum = caught ? motorLine : roots, move = { ...scene.move };
    if (scene === first) caught = true;
    if (scene[head] || !scene.low) move.hum = { level: c.hum - (scene[head] ? 10.5 : 15) };
    const hiss = roots.octave(1).loud(scene[head] ? 0.5 : scene.low ? 1 : 0.18);
    return { ...scene, hum, hiss, ...(Object.keys(move).length && { move }) };
  });
  return song({
    title, kind: c.name, key, bpm, players,
    master: { loud: 0.5, top: -2 },
    desk: { room: c.hall, echo: echo({ beats: 3 / 4, again: 0.48, dark: c.hall.dark, into: "room" }) },
  }, function* () { yield* form; });
}
