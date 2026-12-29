// Thall. One riff has a gesture one would know it by: a string pulled, a stroke
// left out, a cold bell up the neck. Each time the riff comes back the gesture has
// grown, and the breakdown is what is left when all else has been taken away.
// Guitars, bass and feet are one; the hands listen; far over it somebody plays
// a slow, clean tune in a very large room.
import { song, chords, hits, join, stack, rest, riff } from "../music/index.js";
import { broken, closing, drummer, feet, floor, follows, gesture, gutted, plaint, shared, strokes, told } from "../music/heavy.js";
import { bass, bell, cello, clean, drums, guitar, haze, horn, scream, sub808, sweeps, vibraphone, voice } from "../players/index.js";

/** `low` is the pace of what is left at the bottom; a scene with a `?` is in one song of two. */
const KINDS = {
  // As it began: space, and something enormous moving about in it.
  void: {
    bpm: [90, 108], longs: [7, 9, 10, 11, 13], air: 0.36, keys: ["phrygian", "minor", "hijaz"],
    low: 0.8, signs: ["pull", "neck", "slide", "chime", "rub", "hole"],
    snares: ["--------X-------", "--------X-----o-"],
    tops: ["x---x---x---x---", "--x---x---x---x-", "x--x--x--x--x-x-"],
    ways: [chords`i | II | i | VI`, chords`i | VI | II | v`, chords`i | iv | II | i`],
    plans: [
      "fog whole over other? hush near fall lower home off",
      "remembered whole asks? over alone near fall twin home blow",
      "cold whole other over? hush fall feet home lower off",
      "fog over whole? hush sings near fall lower twin blow",
      "bells fall whole other alone near? lower home off",
    ],
  },
  // Slower than walking. Every stroke is a door.
  doom: {
    bpm: [66, 78], longs: [6, 9, 11, 14], air: 0.42, keys: ["phrygian", "hijaz", "harmonic"],
    low: 0.8, signs: ["pull", "slide", "rub", "hole"],
    snares: ["--------X-------"],
    tops: ["x-------x-------", "x---x---x---x---"],
    ways: [chords`i | II | i | i`, chords`i | VI | i | II`, chords`i | i | iv | II`],
    plans: [
      "fog fall over hush whole sings? lower blow",
      "cold whole over? alone near? fall home off",
      "fog whole fall alone twin? lower home blow",
      "alone over hush? other fall feet lower off",
      "bells whole hush fall feet? sings lower off",
      "remembered over other? alone near fall lower blow",
    ],
  },
  // A great many legs.
  swarm: {
    bpm: [116, 132], longs: [5, 6, 7, 10, 11], air: 0.2, keys: ["phrygian", "minor", "dorian"],
    low: 0.5, signs: ["burst", "neck", "chime", "rub", "pull"],
    snares: ["----X-------X---", "--------X-------"],
    tops: ["x-x-x-x-x-x-x-x-", "x---x---x---x---", "--x---x---x---x-"],
    ways: [chords`i | VI | VII | iv`, chords`i | III | II | VI`],
    plans: [
      "count whole other? asks over hush near fall legs? home blow",
      "cold whole legs over? other? alone near fall lower twin? home off",
      "fog whole asks? legs hush sings near fall whole blow",
      "remembered fall whole legs? over hush near lower home twin? off",
      "cold asks whole other? bells near legs fall sings lower blow",
    ],
  },
  // The one with a tune to it.
  ruin: {
    bpm: [102, 118], longs: [6, 7, 9, 12], air: 0.28, keys: ["minor", "harmonic", "dorian"],
    low: 0.7, signs: ["slide", "pull", "neck", "hole", "burst"],
    snares: ["--------X-------", "----X-------X---"],
    tops: ["x---x---x---x---", "x-x-x-x-x-x-x-x-"],
    ways: [chords`i | VI | III | VII`, chords`VI | VII | i | i`, chords`i | v | VI | iv`],
    plans: [
      "alone whole sings other? over hush near sings fall home off",
      "fog whole over twin? alone legs? sings near fall lower blow",
      "cold sings whole other? hush feet? near fall home off",
      "remembered whole asks? sings bells over near fall twin? home blow",
    ],
  },
};
const CHUGS = [
  riff("xxxxxxxxxxxxxxxx xxxxxxxxxxxxxxxx xxxxxxxxxxxxxxxx 0---0---0---0---"),
  riff("xxx.xxx.xxx.xxx. xxx.xxx.xxx.xxx. xx.xx.xx.xx.xx.x 0-0-0-0-0---...."),
];
const LEGS = [riff("0xxxxxxx0xxx0xxx 0xxxxxxx0-0-0xxx"), riff("0-xx0-xx0-xxxxxx 0-xx0-xx0-0-xxxx"), riff("0xx0xx0xx0xx0xxx 0xx0xx0xx0xx0-0-")];
const BLOW = strokes("V-------........ ................");
const [WHAT, OF] = [
  "rust pressure bone null slow grey fault marrow blind iron dead deep cold ninth hollow bent sunken vast mute",
  "machine ceiling orbit gate weight mirror spine tide room column engine axis horizon gravity colossus chamber plate shoulder trench monolith sleep",
].map((words) => words.split(" "));

/** What rings in it a fifth wider: the other guitarist's hand. */
const wider = (line) => line.and(line.events.filter((e) => e.dur >= 1 && !e.semis && !e.bend).map((e) => ({ ...e, semis: 7 })));
/** What one shouts with a riff: a word on the strokes that count. */
const shouted = (line) => gutted(line, 2, 1).filter((e) => e.at % 16 < 8).map(({ semis, bend, tone, ...e }) => e).means("rages");

export default function thall(rand) {
  const kind = rand.pick(Object.keys(KINDS)), k = KINDS[kind], way = rand.pick(k.ways), slow = kind === "doom";
  const [sign, sign2] = rand.shuffle(k.signs), [long, long2] = rand.shuffle(k.longs);
  const one = gesture(rand, { long, air: k.air, sign, slow });
  const two = gesture(rand.fork("second"), { long: long2, air: k.air + (k.air > 0.3 ? -0.15 : 0.15), sign: sign2, slow, not: one, lean: one.lean === "plain" ? "over" : "plain" });
  const theme = plaint(rand, way, { middle: 6, leap: 0.4, still: true }).means("aches");
  const far = way.arp(1 / 2, rand.pick([0, 2, 4, 3], [0, 1, 2, 4, 3, 1], [2, 0, 4, 1], [0, 4, 2]));
  const snare = rand.pick(k.snares), top = rand.pick(k.tops), growls = rand.chance(kind === "void" ? 0.3 : 0.6);
  const legs = follows(rand.pick(LEGS).loop(16), way), [hand, other] = rand.shuffle(["ride", "china", "hat"]);

  const hands = (line, how) => drummer(rand, line, { snare, top, hand, ...how });
  const half = { snare: "--------X-------", top: "x---x---x---x---", hand: "china", accent: "crash", ghosts: 1 };
  const swell = join(rest(12), hits({ crash: "x" }, 4).reverse()), boom = hits({ boom: "X" }, 32), slam = hits({ boom: "X", fall: "x" }, 32);
  const throb = { sub: way.roots().map((e) => ({ ...e, vel: 0.5 })), sweep: { sub: [0.3, 0.4] } };
  const shouts = (line) => growls && shouted(line);

  // How often the riff has been said: that is how far its gesture has grown.
  let said = 0;
  const again = () => one.said(said++), left = (keep, ring) => broken(one.said(said), keep, ring);
  const band = (line, drums = hands(line)) => ({ bars: 8, heat: 1, over: way, riff: line, wall: wider(line), bass: floor(line), sub: floor(line), drums });
  const SCENES = {
    fog: () => {
      const behind = rand.chance(0.4) && { name: "behind a wall", heat: 0.5, riff: one.said(), sweep: { riff: [0.12, 0.36] } };
      return { name: "far off", heat: 0.36, over: way, bed: way, far: theme, drums: swell, ...behind };
    },
    remembered: () => ({ name: "the riff, far off", heat: 0.38, over: way, far: one.said().octave(-1), bed: way, drums: swell, gap: 1 / 2 }),
    cold: () => ({ name: "one guitar", heat: 0.85, riff: one.said(), sweep: { riff: [0.55, 0.8] }, gap: 1 }),
    count: () => ({ name: "only the feet", heat: 0.7, drums: hands(one.said().take(16), { top: "x---x---x---x---", hand: "hat" }), bed: way.octave(-1), sweep: { drums: [0.5, 1] } }),
    bells: () => ({ name: "bells", heat: 0.34, over: way, keys: theme, bed: way, ...throb, drums: swell }),

    whole: () => {
      const grown = said > 0, line = again();
      return { ...band(line), name: grown ? "the riff, grown" : "the riff", heat: 0.95, air: boom, mouth: grown && shouts(line) };
    },
    over: () => ({ ...band(again()), name: "over it", far: theme, bed: way }),
    other: () => {
      const line = two.said(said > 2 ? 2 : 0), how = { hand: other, top: rand.pick("riff", top), snare: k.snares.at(-1) };
      return { ...band(line, hands(line, how)), name: "another", heat: 0.95, keys: theme.filter((e) => e.dur >= 1), mouth: shouts(line) };
    },
    // Two bars of it, and two in which nobody answers but the room.
    asks: () => {
      const b = again().bars(), line = join(b[0], b[1], rest(8), b[4], b[7], rest(8));
      return { ...band(line, hands(line, { ghosts: 5 })), name: "it asks", heat: 0.95, far: join(rest(8), theme.take(8), rest(8), theme.skip(24)), bed: way };
    },
    legs: () => ({ ...band(legs, hands(legs, { snare: "----X-------X---", hand: "ride", top: "x-x-x-x-x-x-x-x-", ghosts: 0 })), name: "legs", wall: way.roots(), lead: theme }),
    sings: () => {
      const line = follows(again(), way);
      return { ...band(line, hands(line, { top: "x-x-x-x-x-x-x-x-", hand: "ride" })), name: "it sings", wall: way.roots(), lead: theme, bed: way, far };
    },

    hush: () => ({ name: "nobody", heat: 0.34, over: way, bed: way, far, keys: theme.fast(1 / 2).take(16), ...throb, drums: swell }),
    alone: () => ({ name: "a voice", bars: slow ? 4 : 8, heat: 0.38, over: way, bed: way, lead: theme, far: rand.chance(0.5) && far, drums: slow ? swell : join(rest(16), swell) }),
    // What is coming, broken off sooner and sooner; or an even chug that opens; and then nothing at all.
    near: () => {
      const line = rand.chance(0.5) ? closing(left(4)) : rand.pick(CHUGS);
      const drums = stack(feet(line), hits({ hat: "x---x---x---x---" }).loop(16), join(rest(12), hits({ snare: "x-x-xxxx" })));
      return { ...band(line, drums), name: "nearer", bars: 4, heat: 0.75, wall: join(rest(12), line.skip(12)), sweep: { riff: [0.4, 1], drums: [0.5, 1] }, air: hits({ rise: "x" }, 16), gap: rand.pick(1, 2) };
    },

    fall: () => {
      const line = join(left(4).take(16), left(3).skip(16));
      return { ...band(line, hands(line, half)), name: "the fall", bed: way.octave(1), air: slam, mouth: shouts(line) };
    },
    lower: () => {
      const last = left(1, 5 / 2).take(4).map((e) => ({ ...e, semis: 0, tone: undefined, bend: -5 })), line = join(left(2, 2).take(8), last, last);
      const drums = hands(line, { ...half, top: "x-------x-------", ghosts: 0, runs: false });
      return { ...band(line, drums), name: "what is left", bars: 4, pace: k.low, air: boom, mouth: growls && line.map(({ semis, bend, ...e }) => e) };
    },
    // Each plays what the other leaves out: it is whole only between them.
    twin: () => {
      const line = again(), [riff, wall] = shared(line);
      return { ...band(line), name: "between them", riff, wall, lead: theme, far: theme.octave(1) };
    },
    feet: () => ({ name: "the feet remember", bars: 8, heat: 0.9, over: way, wall: way.roots(), bass: way.roots(), sub: way.roots(), drums: hands(one.said(), { ghosts: 5 }), far: theme, bed: way }),
    home: () => {
      const line = join(again(), one.said(3)), drums = hands(line, { hand: "crash", top: "x---x---x---x---" });
      return { ...band(line, drums), name: "whole again", bars: kind === "swarm" ? 16 : 8, lead: theme, far: rand.chance(0.5) ? theme.octave(1) : far, bed: way, air: boom, mouth: shouts(line) };
    },

    off: () => ({ name: "far off", heat: 0.3, over: way, bed: way, far: rand.chance(0.5) ? theme.skip(16) : one.said().octave(-1).take(16), sweep: { bed: [0.7, 0.3], far: [1, 0.5] } }),
    blow: () => ({ ...band(BLOW, stack(feet(BLOW), hits({ crash: "X", china: "X" }, 8))), name: "one blow", bars: 2, heat: 0.95, bed: way, air: slam }),
  };
  const scenes = told(rand, k.plans, SCENES);

  return song({
    title: `${rand.pick(WHAT)} ${rand.pick(OF)}`,
    kind, bpm: rand.int(...k.bpm), key: `${rand.pick("d", "d#", "e", "f", "f#")} ${rand.pick(k.keys)}`,
    players: {
      drums: drums("metal", { level: -3, press: 0.5, room: -22 }),
      riff: guitar("thall", { level: 5.5, cut: 105 }),
      wall: guitar("wall", { level: 3, cut: 125 }),
      bass: bass({ level: -4 }),
      sub: sub808({ level: -2, drive: 1.3, ring: 2.5, grit: 0.2, duck: 0.5 }),
      far: clean({ level: -5, octave: 4 }),
      lead: rand.pick(
        guitar("lead", { level: -3 }), guitar("lead", { level: -3 }), voice("oo", { choir: true, singers: 2, level: -4 }),
        cello({ level: -4, octave: 3 }), horn({ level: -4, octave: 3, room: -8 }),
      ),
      bed: rand.pick(
        haze("dark", { level: -13, room: -7 }), haze("glass", { level: -13, room: -7 }),
        voice("ah", { choir: true, singers: 2, octave: 3, level: -15, room: -6 }),
      ),
      keys: rand.pick(bell("dark", { level: -5, room: -5, echo: -9 }), vibraphone({ level: -6, room: -5, echo: -9, octave: 4 })),
      ...(growls && { mouth: scream("growl", { level: -8, room: -12, octave: 2 }) }),
      air: sweeps({ level: -7 }),
    },
    master: { loud: 0.5, top: 0, room: 4.2, dark: 0.3, size: 1.5, echo: 1.5, again: 0.45 },
  }, function* () { yield* scenes; });
}
