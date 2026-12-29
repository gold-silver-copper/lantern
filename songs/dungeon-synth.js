// Dungeon synth. Old instruments in a hall, a tune that can be sung, chords
// made from it. Four kinds: a procession that comes by and goes, a crypt that
// is only chanted in, a hearth with a tale told at it, and a quest.
import { song, hits, join, rest, tune, under, beneath, inBars, IN_THREE, RHYTHMS } from "../music/index.js";
import { cello, choir, churchbell, contrabass, drums, flute, harp, harpsichord, horn, lute, monks, musicbox, organ, recorder, strings, trumpet, tubular, singer, viola } from "../players/index.js";

/** Notes of the chord spread by the hand from the bottom up, one after another. */
const spread = (way, step, order) => way.arp(step, order);
/** A hollow voice: a line's fifths under it. */
const hollow = (line) => line.up(-4);
/** Each bar begun one note further on, as bells change places. */
const changed = (line, meter, by) => join(line.bars(meter).map((bar) => {
  const own = bar.events;
  return own.length < 2 ? bar : bar.map((e, i) => ({ ...e, degree: own[(i + by) % own.length].degree }));
}));
/** A line's bones: what is held, over what goes by. */
const bones = (line, meter) => join(line.bars(meter).map((bar) => { const long = bar.events.reduce((a, b) => (a && a.dur >= b.dur ? a : b), null); return long ? bar.map((e) => (e.at.is(long.at) ? { ...e, at: e.at.minus(e.at), dur: bar.len } : null)) : bar; }));

const NAMES = [["the", "a", "beneath the", "beyond the", "within the"], ["sunken", "ninth", "silent", "candlelit", "forgotten", "winter", "raven's", "last", "mossy", "kingless"], ["keep", "stair", "abbey", "well", "crown", "gate", "library", "road", "vault", "watchtower", "orchard"]];

const KINDS = {
  procession(rand) {
    const meter = rand.pick(3, 3, 4), T = meter === 3;
    const home = inBars(meter).chords(rand.pick("i | VII | VI | v", "i | iv | VII | i", "i | VI | VII | i"));
    const hymn = tune(rand, home, { rhythms: T ? IN_THREE.broad : RHYTHMS.broad, meter, form: rand.pick("aaba", "abac"), middle: 5 });
    const way = under(hymn, { each: meter, meter, taste: { 5: 0.3, 2: 0.6 } });
    const other = beneath(hymn, way);
    const tread = T ? "X---x-x-----" : "X-----x-X---x---";
    const march = hits({ bass: tread, snare: T ? "----x-xxx-x-" : "----x-xxx---x-xx" }), full = hits({ bass: tread, snare: T ? "x-xxx-xxx-46" : "x-xxx-xxx-xxx346", cymbal: T ? "X-----------" : "X---------------" });
    const thin = hits({ bass: T ? "X-----------" : "X-------x-------" });
    const lead = rand.pick(() => recorder({ level: -3, octave: 4 }), () => horn({ level: -3, octave: 3 }), () => trumpet({ level: -6, octave: 4 }))();
    return {
      meter, bpm: rand.int(T ? 88 : 80, T ? 108 : 96), mode: rand.pick("minor", "dorian", "minor", "phrygian"),
      players: { march: drums("march", { level: -4, room: -8 }), lead, second: horn({ level: -6, octave: 3, pan: -0.3 }), pipes: organ("principal", { level: -10, octave: 3 }), choir: choir({ level: -9, octave: 3 }), low: contrabass({ level: -5, octave: 2 }), harp: harp({ level: -7, octave: 3, pan: 0.3 }), bell: churchbell({ level: -9, octave: 3 }) },
      *form() {
        yield { name: "far off", bars: 8, heat: 0.4, over: way, march: thin, lead: hymn, sweep: { march: [0.35, 0.6], lead: [0.45, 0.75] } };
        yield { name: "nearer", bars: 8, heat: 0.6, over: way, march, lead: hymn, second: other, low: way.roots(), pipes: way };
        yield { name: "at the gate", bars: 8, heat: 0.9, over: way, march: full, lead: hymn, second: other, choir: way, pipes: way, low: way.roots(), bell: way.roots().filter((e, i) => i % 4 === 0) };
        yield { name: "in the chapel", bars: 8, heat: 0.42, over: way, harp: spread(way, 1 / 2, T ? [0, 1, 2, 3, 2, 1] : [0, 1, 2, 3, 4, 3, 2, 1]), pipes: bones(hymn, meter), choir: way };
        yield { name: "an answer", bars: 8, heat: 0.7, over: way, march, second: hymn.octave(0), lead: hymn.mirror(5), low: way.roots(), pipes: way };
        yield { name: "all of them", bars: 16, heat: 1, over: way, march: full, lead: join(hymn, hymn.octave(1)), second: other, choir: way, pipes: way, low: way.roots(), bell: way.roots().filter((e, i) => i % 2 === 0), harp: spread(way, 1 / 2, [0, 1, 2, 3, 4, 3]) };
        yield { name: "going by", bars: 8, heat: 0.5, over: way, march: thin, lead: hymn, low: way.roots(), sweep: { march: [0.8, 0.3], lead: [0.8, 0.35], low: [0.8, 0.4] }, pace: [1, 0.86] };
      },
    };
  },
  crypt(rand) {
    const { chords } = inBars(4);
    const chant = tune(rand, chords`i | i | VII | i`, { rhythms: [[1, 1, 2], [2, 1, 1], [3 / 2, 1 / 2, 2], [4], [1, 1, 1, 1]], middle: 3, leap: 0.06, form: "abac" });
    const way = under(chant, { each: 8, taste: { 7: -0.6, 3: 0.4, 5: 0.6 } });
    const toll = way.roots().filter((e, i) => i % 4 === 0);
    return {
      bpm: rand.int(58, 70), mode: rand.pick("phrygian", "dorian", "minor", "hijaz"),
      players: { monks: monks({ level: -3, octave: 2 }), above: monks({ level: -6, octave: 3, pan: 0.3 }), pipes: organ("flute", { level: -9, octave: 3 }), drone: organ("pedal", { level: -11, octave: 2 }), bell: churchbell({ level: -6, octave: 3 }), harp: harp({ level: -5, octave: 3, pan: -0.25 }), song: singer("alto", { level: -4, octave: 4 }) },
      *form() {
        yield { name: "one bell", bars: 4, heat: 0.4, over: way, bell: toll, drone: way.roots().take(16) };
        yield { name: "the chant", bars: 8, heat: 0.5, over: way, monks: chant, bell: toll, drone: way.roots() };
        yield { name: "hollow", bars: 8, heat: 0.56, over: way, above: chant, monks: hollow(chant), drone: way.roots(), bell: toll };
        yield { name: "a small room", bars: 8, heat: 0.42, over: way, harp: chant.octave(1), pipes: way };
        yield { name: "places changed", bars: 8, heat: 0.56, over: way, monks: changed(chant, 4, 1), harp: spread(way, 1, [0, 1, 2, 3]), drone: way.roots() };
        yield { name: "she sings it", bars: 8, heat: 0.62, over: way, song: chant, pipes: way, bell: toll };
        yield { name: "upside down", bars: 8, heat: 0.6, over: way, above: chant.mirror(4), monks: way.roots(), pipes: way, drone: way.roots() };
        yield { name: "the vault", bars: 8, heat: 0.92, over: way, song: chant.octave(1).loud(0.8), above: chant, monks: hollow(chant), pipes: way, drone: way.roots(), bell: way.roots().filter((e, i) => i % 2 === 0), harp: spread(way, 1 / 2, [0, 2, 4, 2]) };
        yield { name: "one bell", bars: 4, heat: 0.36, over: way, bell: toll, drone: way.roots().take(16), monks: chant.take(8).lasting(16), pace: [0.9, 0.7] };
      },
    };
  },
  hearth(rand) {
    const meter = 3, home = inBars(3).chords(rand.pick("i | VII | i | v", "i | III | VII | i", "i | iv | v | i", "I | V | vi | IV"));
    const air = tune(rand, home, { rhythms: IN_THREE.sung, meter, form: "aaba", middle: 5, leap: 0.25 });
    const way = under(air, { each: 3, meter: 3 }), lilt = spread(way, 1 / 2, rand.pick([0, 2, 1, 2, 3, 2], [0, 1, 2, 3, 2, 1]));
    const jig = tune(rand.fork("jig"), way, { rhythms: IN_THREE.quick, meter, form: "abab", middle: 7 });
    const drum = hits({ frame: rand.pick("X---x-x-x-x-", "X-x-x---x-x-"), shaker: "x-o-x-o-x-o-" });
    return {
      meter, bpm: rand.int(104, 132), mode: rand.pick("dorian", "minor", "major", "mixolydian"),
      players: { lute: lute({ level: -4, octave: 3, pan: -0.25 }), pipe: rand.pick(() => recorder({ level: -4 }), () => flute({ level: -4 }))(), fiddle: viola({ level: -4, octave: 4, pan: 0.3 }), low: cello({ level: -6, octave: 2 }), drum: drums("hand", { level: -6, room: -14 }), box: musicbox({ level: -8, octave: 5 }), harp: harp({ level: -7, octave: 3, pan: 0.2 }) },
      *form() {
        yield { name: "a light", bars: 8, heat: 0.42, over: way, lute: lilt };
        yield { name: "a tale", bars: 8, heat: 0.56, over: way, lute: lilt, pipe: air };
        yield { name: "somebody joins", bars: 8, heat: 0.68, over: way, lute: lilt, pipe: air, fiddle: beneath(air, way), low: way.roots(), drum };
        yield { name: "they dance", bars: 16, heat: 0.86, over: way, lute: lilt, fiddle: jig, low: way.roots(), drum, harp: way.struck("x---x-x---x-") };
        yield { name: "embers", bars: 8, heat: 0.38, over: way, box: air, harp: spread(way, 1, [0, 1, 2]) };
        yield { name: "all sing", bars: 16, heat: 0.95, over: way, lute: lilt, pipe: air, fiddle: join(beneath(air, way), jig), low: way.roots(), drum, harp: way.struck("x---x-x---x-") };
        yield { name: "a light", bars: 8, heat: 0.36, over: way, lute: lilt, pipe: bones(air, 3), pace: [0.96, 0.7] };
      },
    };
  },
  quest(rand) {
    const { chords } = inBars(4);
    const call = tune(rand, chords(rand.pick("i | VI | III | VII", "i | VII | VI | VII", "i | iv | VI | v")), { rhythms: RHYTHMS.broad, middle: 6, leap: 0.45, form: rand.pick("aaba", "abac") });
    const way = under(call, { each: 4, taste: { 6: -0.4, 7: -0.2 } });
    const doubt = tune(rand.fork("doubt"), chords`iv | i | II | v`, { rhythms: RHYTHMS.sung, middle: 4, form: "aabc" }), dark = under(doubt, { each: 4, last: [5, 1] });
    const gallop = hits({ frame: "x-xxx-xxx-xxx-xx", davul: "X-------X---X---" }), storm = hits({ davul: "X-----X-X---X-X-", frame: "xxx-xxx-xxxxxx46" }), clash = hits({ cymbal: "X" }, 32);
    const ost = way.struck("x-xxx-xxx-xxx-xx").short(0.6);
    return {
      bpm: rand.int(92, 116), mode: rand.pick("minor", "minor", "dorian", "harmonic"),
      players: { horns: horn({ level: -3, octave: 3, ensemble: true }), trumpets: trumpet({ level: -6, octave: 4 }), high: strings("violin", { level: -5, octave: 4, pan: 0.25 }), mid: strings("viola", { level: -7, octave: 3, pan: -0.25 }), low: strings("contrabass", { level: -4, octave: 2 }), drums: drums("hand", { level: -4, room: -8 }), kettle: drums("march", { level: -5, octave: 2, drums: false, press: 0 }), choir: choir({ level: -7, octave: 3 }), harp: harp({ level: -7, octave: 3 }), bells: tubular({ level: -10, octave: 4 }), keys: harpsichord({ level: -11, octave: 3 }) },
      *form() {
        yield { name: "a map", bars: 8, heat: 0.42, over: way, harp: spread(way, 1 / 2, [0, 1, 2, 3, 4, 3, 2, 1]), keys: call, low: way.roots() };
        yield { name: "setting out", bars: 8, heat: 0.7, over: way, horns: call, mid: ost, low: way.roots(), drums: gallop };
        yield { name: "the plain", bars: 8, heat: 0.88, over: way, high: call, horns: beneath(call, way), mid: ost, low: way.roots(), drums: gallop, kettle: way.roots() };
        yield { name: "doubt", bars: 8, heat: 0.45, over: dark, high: doubt, harp: spread(dark, 1, [0, 1, 2, 3]), choir: dark };
        yield { name: "the climb", bars: 8, heat: 0.75, over: dark, mid: dark.struck("x-xxx-xxx-xxx-xx").short(0.6), horns: doubt, low: dark.roots(), drums: gallop, kettle: join(rest(24), dark.roots().skip(24)) };
        yield { name: "the crown", bars: 16, heat: 1, over: way, trumpets: join(call, call.octave(0)), high: call.octave(1), horns: beneath(call, way), choir: way, mid: ost, low: way.roots(), drums: storm, kettle: way.roots().loop(64).and(clash.loop(64).events), bells: way.roots().filter((e, i) => i % 2 === 0) };
        yield { name: "the way home", bars: 8, heat: 0.4, over: way, keys: call, harp: spread(way, 1 / 2, [0, 1, 2, 3, 4, 3, 2, 1]), choir: way, pace: [1, 0.72] };
      },
    };
  },
};

export default function dungeonSynth(rand) {
  const kind = rand.pick(Object.keys(KINDS));
  const { form, mode, ...made } = KINDS[kind](rand);
  return song({ title: NAMES.map((all) => rand.pick(all)).join(" "), kind, key: `${rand.pick("c", "d", "e", "f", "g", "a")} ${mode}`, ...made, master: { loud: 0, room: 4.2, dark: 0.45, size: 1.7, top: -2 } }, form);
}
