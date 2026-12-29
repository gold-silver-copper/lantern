// Thall. One riff in a length of its own is the guitars', the bass's and the
// kick's at once; it leans over the bar until the fourth bar cuts it off. The
// hands stay in plain time above it. Far over all that, somebody plays a slow,
// clean tune in a very large room.
import { song, chords, hits, join, stack, rest, tune, riffs, riff, stomped, RHYTHMS } from "../music/index.js";
import { bass, bell, clean, drums, guitar, haze, sub808, sweeps, voice } from "../players/index.js";

const KINDS = {
  // As it began: space, and something enormous moving about in it.
  void: {
    bpm: [92, 108], longs: [7, 9, 10, 11, 13], air: 0.42, keys: ["phrygian", "minor", "hijaz"],
    hands: ["--------X-------", "--------X-----o-"], top: "x---x---x---x---", ways: [chords`i | II | i | VI`, chords`i | VI | II | v`, chords`i | iv | II | i`],
  },
  // Slower than walking. Every stroke is a door.
  doom: {
    bpm: [66, 78], longs: [6, 9, 11, 14], air: 0.5, keys: ["phrygian", "hijaz", "harmonic"],
    hands: ["--------X-------"], top: "x-------x-------", ways: [chords`i | II | i | i`, chords`i | VI | i | II`],
  },
  // A great many legs.
  swarm: {
    bpm: [116, 132], longs: [5, 6, 7, 10, 11], air: 0.26, keys: ["phrygian", "minor", "dorian"],
    hands: ["----X-------X---", "--------X-------"], top: "x-x-x-x-x-x-x-x-", ways: [chords`i | VI | VII | iv`, chords`i | III | II | VI`],
  },
  // The one with a tune to it.
  ruin: {
    bpm: [104, 118], longs: [6, 7, 9, 12], air: 0.34, keys: ["minor", "harmonic", "dorian"],
    hands: ["--------X-------", "----X-------X---"], top: "x---x---x---x---", ways: [chords`i | VI | III | VII`, chords`VI | VII | i | i`, chords`i | v | VI | iv`],
  },
};

/** The riff with every bar's first half kept and the rest let ring: what is left of it in a breakdown. */
const ruined = (line) => join(line.bars().map((bar, i) => (i % 2 ? bar.fast(1 / 2).take(4) : bar.take(2).lasting(4))));
/** Two guitars that finish each other's bars. */
const shared = (line) => [0, 1].map((k) => join(line.slices(8).map((cut, i) => (i % 2 === k ? cut : cut.filter(() => false)))));

export default function thall(rand) {
  const kind = rand.pick(Object.keys(KINDS));
  const k = KINDS[kind];
  const way = rand.pick(k.ways);
  const one = riffs(rand, { long: rand.pick(k.longs), air: k.air });
  const two = riffs(rand.fork("second"), { long: rand.pick(k.longs), air: Math.min(0.5, k.air + 0.1), high: [1, 6, 8, 13] });
  const broken = rand.pick(
    riff("0-------....x.0- ------..1-------0-------....x.0- --....8-7---v---"), riff("0-----..0-----.. xx0-......1-----0-----..0-----.. s-......v-------"),
    riff("0---........0--- ....0---....1---0---........0--- ........v-------"), riff("0-x.0-x.0------- 1-x.1-x.1-------0-x.0-x.0------- 6-------v-------"));
  const theme = tune(rand, way, { rhythms: RHYTHMS.broad, middle: 6, leap: 0.4, form: rand.pick("aaba", "abac", "aabc") });
  const chugs = riff("xxxxxxxxxxxxxxxx xxxxxxxxxxxxxxxx xxxxxxxxxxxxxxxx 0---0---0---0---");

  const hands = (line, { cymbal = "ride", top = k.top, snare = rand.pick(k.hands) } = {}) => stack(stomped(line), hits({ snare, [cymbal]: top }).loop(line.len), hits({ crash: "X" }, line.len));
  const fill = hits({ snare: "----X-xxX-------", tom: "x-x-----x-x-----", floor: "------------x-xx", kick: "X-------X---X---" });
  const filled = (line, times = 2) => { const all = line.loop(16 * times); return join(all.take(16 * times - 4), fill); };
  const [groove, second] = [hands(one, { cymbal: "china" }), hands(two)];
  const fall = hands(broken, { cymbal: "china", snare: "--------X-------", top: "x-------x-------" });
  const far = way.arp(1 / 2, rand.pick([[0, 2, 4, 3], [0, 1, 2, 4, 3, 1], [2, 0, 4, 1]]));
  const [mine, yours] = shared(one);
  const back = hits({ crash: "x" }, 4).reverse();

  return song({
    title: rand.pick("rust", "pressure", "bone", "null", "slow", "grey", "fault", "marrow", "blind", "iron", "dead", "deep", "cold", "ninth", "hollow", "bent", "sunken", "vast", "mute") + " " + rand.pick("machine", "ceiling", "orbit", "gate", "weight", "mirror", "spine", "tide", "room", "column", "engine", "axis", "horizon", "gravity", "colossus", "chamber", "plate", "shoulder", "trench", "monolith", "sleep"),
    kind, bpm: rand.int(...k.bpm), key: `${rand.pick("d", "d#", "e", "f", "f#")} ${rand.pick(k.keys)}`,
    players: {
      drums: drums("metal", { level: -3, press: 0.5, room: -22 }),
      riff: guitar("thall", { level: 5.5, cut: 105 }),
      wall: guitar("wall", { level: 3, cut: 125 }),
      bass: bass({ level: -2 }),
      sub: sub808({ level: -5, drive: 1.3, ring: 2.5, grit: 0.2, duck: 0.5 }),
      far: clean({ level: -5, octave: 4 }),
      lead: rand.pick([guitar("lead", { level: -3 }), guitar("lead", { level: -3 }), voice("oo", { choir: true, level: -4 })]),
      bed: rand.pick([haze(rand.pick("dark", "glass"), { level: -13, room: -7 }), voice("ah", { choir: true, octave: 3, level: -15, room: -6 })]),
      keys: bell("dark", { level: -5, room: -5, echo: -9 }),
      air: sweeps({ level: -7 }),
    },
    master: { loud: 0.5, top: 0, room: 4.2, dark: 0.3, size: 1.5, echo: 1.5, again: 0.45 },
  }, function* () {
    const low = (line) => ({ bass: line, sub: line.filter((e) => e.semis < 12) });
    yield { name: "far off", bars: 4, heat: 0.36, over: way, bed: way, far: theme, riff: rand.chance(0.5) ? one : null, sweep: { riff: [0.3, 0.42] }, drums: join(rest(12), back), gap: 1 / 2 };
    yield { name: "the riff", bars: 8, heat: 0.95, over: way, riff: one, wall: one, ...low(one), drums: filled(groove), air: hits({ boom: "x" }, 32) };
    yield { name: "over it", bars: 8, heat: 1, over: way, riff: one, wall: one, ...low(one), drums: filled(hands(one)), far: theme, bed: way };
    yield { name: "another", bars: 8, heat: 0.95, over: way, riff: two, wall: two, ...low(two), drums: filled(second), keys: theme.filter((e) => Number(e.dur) >= 1) };
    yield { name: "nobody", bars: 4, heat: 0.34, over: way, bed: way, far, keys: theme.fast(1 / 2).take(16), sub: way.roots().map((e) => ({ ...e, vel: 0.5 })), sweep: { sub: [0.3, 0.4] }, drums: join(rest(12), back) };
    yield { name: "it sings", bars: 8, heat: 1, over: way, riff: one, wall: way.roots(), ...low(one), drums: filled(hands(one, { top: "x-x-x-x-x-x-x-x-" })), lead: theme, bed: way, far: far.octave(0) };
    yield { name: "nearer", bars: 4, heat: 0.7, over: way, riff: chugs, wall: join(rest(12), chugs.skip(12)), bass: chugs, drums: stack(stomped(chugs), hits({ hat: "x---x---x---x---" }).loop(16), join(rest(12), back)), sweep: { riff: [0.4, 1], drums: [0.5, 1] }, air: hits({ rise: "x" }, 16), gap: rand.pick(1, 2) };
    yield { name: "the fall", bars: 8, heat: 1, over: way, riff: broken, wall: broken, ...low(broken), drums: filled(fall), air: hits({ boom: "x", fall: "x" }, 32), bed: way.octave(1) };
    yield { name: "what is left", bars: 4, heat: 1, over: way, riff: ruined(broken), wall: ruined(broken), ...low(ruined(broken)), drums: hands(ruined(broken), { cymbal: "china", snare: "--------X-------", top: "x-------x-------" }) };
    yield { name: "whole again", bars: 8, heat: 1, over: way, riff: mine, wall: yours, ...low(one), drums: filled(groove), lead: theme, far: theme.octave(1), bed: way };
    yield { name: "far off", bars: 4, heat: 0.3, over: way, bed: way, far: theme.take(12).lasting(16), sweep: { bed: [0.7, 0.3], far: [1, 0.5] } };
  });
}
