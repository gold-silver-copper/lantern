// Dungeon synth. Old instruments in a hall, a tune that can be sung, chords
// made from it. Five kinds: a procession that comes by, a crypt that is
// chanted in, a hearth with a tale told at it, a quest, and a vigil at one old
// keyboard. Each is a place with rooms, and every song takes its own way
// through them.
import { song, hits, join, rest, stack, beneath } from "../music/index.js";
import { AIRS, air, bones, counted, counter, every, graced, ground, journey, leading, long, phrased, round, stepped, transposed, ways } from "../music/old.js";
import { accordion, bassoon, bowl, cello, choir, churchbell, contrabass, drums, flute, gaida, glockenspiel, gong, harp, harpsichord, haze, horn, kanun, lead, lute, monks, musicbox, ney, nylon, oboe, organ, oud, recorder, singer, strings, tamtam, trombone, trumpet, tubular, viola, violin } from "../players/index.js";

/** Notes of the chord by the hand, one after another. */
const HANDS = { 4: [[0, 1, 2, 3, 4, 3, 2, 1], [0, 2, 1, 2, 3, 2, 1, 2], [0, 2, 3, 2, 4, 2, 3, 2], [0, 1, 2, 4, 3, 2, 1, 2]], 3: [[0, 1, 2, 3, 2, 1], [0, 2, 1, 2, 3, 2], [0, 2, 3, 4, 3, 2], [0, 3, 2, 1, 2, 3]] };
const modeOf = (key) => key.split(" ")[1];
/** The key with its third raised: the same tune by day. */
const byDay = (key) => transposed(key, 0, /minor|harmonic/.test(key) ? "major" : "mixolydian");
/** The major key whose notes are nearly the same. */
const near = (key) => transposed(key, /major|mixolydian/.test(key) ? 5 : 3, "major");

/** Those who can have a tune, where each has it. */
const PIPES = {
  recorder: () => recorder({ level: -3, octave: 4 }), flute: () => flute({ level: -3, octave: 4 }), shawm: () => oboe({ level: -4, octave: 4 }), ney: () => ney({ level: -3, octave: 4 }), horn: () => horn({ level: -3, octave: 3 }),
  sackbut: () => trombone({ level: -5, octave: 3 }), trumpet: () => trumpet({ level: -6, octave: 4 }), bagpipe: () => gaida({ level: -6, octave: 4 }), crumhorn: () => bassoon({ level: -3, octave: 3 }), viol: () => viola({ level: -3, octave: 4 }),
};
/** Two of them that differ, the first to lead. */
const two = (rand, ...names) => rand.shuffle(names).slice(0, 2).map((n) => PIPES[n]());

/** The ways a tune is told again: who has it (`one`), and what the `other` does meanwhile. */
const tellings = (rand, tune, way, mode, meter) => rand.shuffle([
  () => ({ one: graced(rand, tune), other: beneath(tune, way) }),
  () => ({ one: tune, other: counter(rand, tune, way, mode, { meter }) }),
  () => ({ one: join(tune.take(4 * meter), rest(4 * meter)), other: join(rest(4 * meter), graced(rand, tune.skip(4 * meter))) }),
  () => (round(tune, meter) ? { one: tune, other: round(tune, meter) } : { one: tune, other: counter(rand, tune, way, mode, { meter, busy: 0.9 }) }),
]);

const NAMES = [["the", "a", "beneath the", "beyond the", "within the", "last night at the", "songs of the"], ["sunken", "ninth", "silent", "candlelit", "forgotten", "winter", "raven's", "last", "mossy", "kingless", "drowned", "bramble", "iron", "hollow"], ["keep", "stair", "abbey", "well", "crown", "gate", "library", "road", "vault", "watchtower", "orchard", "ferry", "bell", "lantern"]];

const TREADS = {
  4: [["X-----x-X---x---", "----x-oox---x-xo"], ["X---x---X---x---", "x-ooX-oox-ooX-xx"], ["X-------X-x-x---", "--x-x-o---x-xoxo"], ["X--x--x-X-------", "----X--x--x-X-oo"]],
  3: [["X---x-x-----", "----x-xox-x-"], ["X-------x---", "x-oox-oox-xo"], ["X-----x-x---", "--x-x-o-x-oo"], ["X---x---x---", "----X-ooX-oo"]],
};

/** Where a quest goes: over land, over water, or to a wall. Its pace, its hooves or waves, what its scenes are called, and its routes. */
const QUESTS = {
  land: {
    meter: 4, bpm: [96, 120], hooves: ["x-xxx-xxx-xxx-xx", "x-xoX-xox-xoX-xx"],
    says: { map: "a map", out: "setting out", wide: "the plain", storm: "the climb", calm: "above the clouds", crown: "the crown", home: "the way home" },
    routes: ["map out wide doubt storm signal? crown home", "signal out doubt wide calm? storm crown map/home", "map out calm wide? signal storm doubt crown home", "crown doubt map out storm calm/home"],
  },
  sea: {
    meter: 3, bpm: [104, 132], hooves: ["X-o-x-o-x-o-", "X---o-x-o-o-"],
    says: { map: "a harbour", out: "out of the harbour", wide: "open water", storm: "the storm", calm: "no wind", crown: "land", home: "a lamp in a window" },
    routes: ["map out wide? storm calm crown home", "calm signal? out wide doubt storm crown home", "map wide doubt out? storm calm doubt? crown home"],
  },
  siege: {
    meter: 4, bpm: [84, 104], hooves: ["X-xxX-x-X-xxX-x-", "X--xx-X--xx-X-x-"],
    says: { map: "a letter", out: "they march", wide: "the wall", storm: "the breach", calm: "who is left", crown: "the gate falls", home: "names on a stone" },
    routes: ["signal out wide doubt signal? storm calm crown home", "doubt signal out storm calm crown map/home", "map signal wide? storm calm/doubt out crown home"],
  },
};

const KINDS = {
  // A march and a hymn. From far off, or out of the gate; and it does not always go by.
  procession(rand, key, mode) {
    const meter = rand.pick(3, 3, 4), T = meter === 3;
    const hymn = phrased(air(rand, { meter, from: [1, 3, 5, 5] })), way = ground(hymn, mode, meter), last = rand.pick(byDay(key), transposed(key, 2), key), full = ground(hymn, modeOf(last), meter, { each: T ? 3 : 2, more: { 1: 0.8 } });
    // (What the horns have between two hymns: another tune, in the bright key next door.)
    const trio = phrased(air(rand.fork("trio"), { meter, from: [5, 3, 8], low: 0 })), light = ground(trio, "major", meter), third = near(key);
    const [bass, side] = rand.pick(TREADS[meter]), one = "X" + "-".repeat(4 * meter - 1);
    const beat = { thin: hits({ bass }), march: hits({ bass, snare: side }), loud: hits({ bass, snare: side.replaceAll("o", "x"), cymbal: one, tambourine: "--x-".repeat(meter) }) };
    const turned = stack(hits({ bass: "X--- ".repeat(meter) }), long("roll", meter)), told = tellings(rand, hymn, way, mode, meter), hand = way.arp(1 / 2, rand.pick(HANDS[meter]));
    const [first, second] = two(rand, "recorder", "horn", "shawm", "sackbut", "trumpet", "bagpipe", "viol"), low = way.roots(), walk = stepped(way, rand.pick(T ? ["1->", "1-5", "15>"] : ["1-5>", "1-1-5-5>", "1-5-"]), meter), bars = 8, over = way;
    const own = ways(meter), beaten = (b) => counted(b, turn, meter), turn = hits(rand.pick({ bass: "X---", snare: "xxXx" }, { bass: "X-X-", snare: "oxX-" }, { bass: "X---", snare: "33X-" }));
    const scenes = {
      bell: () => ({ name: "before anybody comes", bars: 4, heat: 0.36, over, bell: every(way, 2), pipes: way }),
      far: (n) => ({ name: n ? "from the next street" : "far off", bars, heat: 0.4, over, sings: "first", march: beat.thin, first: hymn, sweep: { march: [0.35, 0.6], first: [0.45, 0.8] } }),
      near: (n) => ({ name: n ? "nearer again" : "nearer", bars, heat: 0.6, over, sings: n ? "second" : "first", march: beaten(beat.march), ...(n ? { second: hymn, first: told[2]().other } : { first: hymn }), low: walk, pipes: way }),
      gate: () => { const { one, other } = told[0](); return { name: "at the gate", bars, heat: 0.9, over, sings: "second", march: beaten(beat.loud), second: one, first: other, choir: way, low: walk, bell: every(way, 4) }; },
      chapel: (n) => ({ name: n ? "a candle" : "in the chapel", bars, heat: 0.4, over, sings: "harp", harp: n ? graced(rand, hymn, 0.8) : hand, choir: n ? null : bones(hymn, meter), pipes: way }),
      answer: () => ({ name: "one asks, one answers", bars, heat: 0.7, over, sings: "second", march: beaten(beat.march), first: join(hymn.take(2 * meter), rest(2 * meter)), second: join(rest(2 * meter), hymn.slice(2 * meter, 4 * meter).octave(0), rest(2 * meter), hymn.skip(6 * meter)), low: walk, harp: hand }),
      trio: () => ({ name: "the horns alone", bars, heat: 0.62, over: light, key: third, sings: "second", second: trio, first: beneath(trio, light), low: stepped(light, T ? "1.5" : "1.5.", meter), march: beat.march.only("snare").loud(0.6), harp: light.arp(1 / 2, rand.pick(HANDS[meter])) }),
      lament: () => ({ name: "for those who are not here", bars, heat: 0.46, over, sings: "second", second: graced(rand, hymn, 0.9), low: low.with({ slide: true }), march: hits({ bass: one }), pace: 0.8 }),
      all: () => { const { one, other } = tellings(rand, hymn, full, modeOf(last), meter)[0](); return { name: "all of them", bars: 16, heat: 1, over: full, key: last, sings: "first", march: beaten(beat.loud), first: join(hymn, one), second: join(beneath(hymn, full), other), choir: full, pipes: full, low: stepped(full, T ? "1->" : "1-1>", meter), bell: every(full, T ? 2 : 4), harp: full.arp(1 / 2, rand.pick(HANDS[meter])) }; },
      going: () => ({ name: "going by", bars, heat: 0.4, over, march: beat.thin, first: hymn, low, sweep: { march: [0.8, 0.3], first: [0.8, 0.35], low: [0.8, 0.4] }, pace: [1, 0.86] }),
      door: () => ({ name: "the door is shut", bars: 4, heat: 0.36, over, bell: every(way, 4), pipes: way.take(3 * meter).lasting(4 * meter), harp: hymn.skip(4 * meter), march: hits({ tamtam: "X" }, 4 * meter), pace: [0.9, 0.6] }),
    };
    return {
      meter, bpm: rand.int(...(meter === 3 ? [88, 116] : [76, 100])),
      players: {
        march: drums("march", { level: -4, room: -8 }), first, second: { ...second, pan: -0.3 },
        pipes: organ(rand.pick("principal", "flute", "reed"), { level: -11, octave: 3 }),
        choir: choir({ level: -9, octave: 3, vowel: rand.pick("a", "o", "u") }), low: rand.pick(contrabass, cello)({ level: -5, octave: 2 }),
        harp: rand.pick(() => harp({ level: -6, octave: 3, pan: 0.3 }), () => lute({ level: -5, octave: 3, pan: 0.3 }), () => kanun({ level: -7, octave: 3, pan: 0.3 }))(),
        bell: churchbell({ level: -9, octave: 3 }),
      },
      sections: journey(rand, rand.pick(
        "bell? far near gate trio chapel/lament all going",
        "bell? far near all chapel far answer? all going/door",
        "far answer lament gate trio all door",
        "gate going chapel near trio all door",
        "bell chapel far near? gate lament all going",
        "all lament far near? trio gate door",
      ), scenes, [own.calls, own.hole, own.breath, (from, to) => to.heat > from.heat && leading(from, meter, { march: turned }), (from, to) => to.heat >= 0.9 && leading(from, meter, { march: turned }, meter)]),
    };
  },
  // A chant on few notes, and a bell that counts its verses.
  crypt(rand, key, mode) {
    const chant = phrased(air(rand, { rhythm: rand.pick(AIRS.chant), from: [1, 1, 3], top: 7, low: -2, leap: 0.3 }), { bars: 2 });
    const way = ground(chant, mode, 4, { each: 8, more: { 5: 0.5 } }), light = ground(chant, modeOf(byDay(key)), 4, { more: { 5: 0.5 } }), hollow = chant.up(-3), low = way.roots(), over = way, bars = 8;
    const drip = way.arp(1 / 2, rand.pick([0, 4, 2, 5], [3, 2, 4, 1, 3, 0], [5, 3, 1])).filter(() => rand.chance(0.6)), told = tellings(rand, chant, way, mode, 4), own = ways(4);
    let verse = 0;
    /** Blows on the first degree. */
    const home = (blows) => blows.map(({ hit, ...e }) => ({ ...e, degree: 1 }));
    /** As many strokes as verses there have been. */
    const count = () => { verse++; return home(hits({ x: "X-------".repeat(Math.min(6, verse)).padEnd(128, "-") }).short(6)); };
    const heart = hits({ davul: "X--x------------" });
    const scenes = {
      bell: (n) => ({ name: n ? "nobody" : "one bell", bars: 4, heat: 0.38, over, bell: every(way, 4), drone: low, ...(n && { monks: chant.skip(16), pace: [0.9, 0.7] }) }),
      chant: () => ({ name: "the chant", bars, heat: 0.5, over, sings: "monks", monks: chant, bell: count(), drone: low }),
      hollow: () => ({ name: "hollow", bars, heat: 0.58, over, sings: "above", above: chant, monks: hollow, drone: low, bell: count() }),
      room: (n) => ({ name: n ? "the same room" : "a small room", bars, heat: 0.4, over, sings: "hand", hand: graced(rand, chant.octave(n ? 0 : 1), 0.8), pipes: n ? null : way, drone: n ? low : null }),
      she: () => ({ name: "she sings it", bars, heat: 0.62, over, sings: "song", song: graced(rand, chant, 0.3), pipes: way, bell: count() }),
      alone: () => ({ name: "somebody, alone", bars: 4, heat: 0.38, over, sings: "song", song: chant.take(16) }),
      answered: () => ({ name: "asked and answered", bars, heat: 0.6, over, sings: "song", song: join(chant.take(8), rest(8), chant.slice(16, 24), rest(8)), monks: join(rest(8), chant.slice(8, 16), rest(8), chant.skip(24)), drone: low, bell: count() }),
      water: () => ({ name: "water", bars, heat: 0.44, over, sings: "breath", hand: drip.octave(1), breath: bones(chant, 4), drone: low }),
      below: () => ({ name: "something below", bars, heat: 0.66, over, sings: "above", drum: heart, drone: low, monks: low, above: chant.mirror(3), pace: [0.9, 1.08] }),
      stairs: () => { const { one, other } = told[0](); return { name: "down the stairs", bars, heat: 0.64, over, sings: "above", above: one, breath: other.octave(0), monks: low, hand: way.arp(1, [3, 2, 1, 0]), bell: count() }; },
      vault: (n) => { const way = n ? light : over; return { name: n ? "the vault, open" : "the vault", bars, heat: n ? 1 : 0.92, over: way, key: n ? byDay(key) : key, sings: "song", song: chant, breath: chant.octave(1).loud(0.7), above: chant, monks: hollow, pipes: way, drone: way.roots(), bell: every(way, 1), hand: way.arp(1 / 2, [0, 2, 4, 2]), drum: stack(heart, hits({ davul: "--------X-----x-" })), great: home(hits({ x: "X" }, 32)) }; },
    };
    return {
      bpm: rand.int(58, 74),
      players: {
        monks: monks({ level: -3, octave: 2, overtone: rand.chance(0.3) }),
        above: rand.pick(() => monks({ level: -6, octave: 3, pan: 0.3 }), () => trombone({ level: -8, octave: 3, pan: 0.3 }), () => singer("tenor", { level: -6, octave: 3, pan: 0.3 }))(),
        pipes: organ(rand.pick("flute", "principal"), { level: -9, octave: 3 }), drone: organ("pedal", { level: -11, octave: 2 }),
        bell: rand.pick(() => churchbell({ level: -6, octave: 3 }), () => tubular({ level: -9, octave: 3 }), () => bowl({ level: -7, octave: 4 }))(),
        hand: rand.pick(() => harp({ level: -4, octave: 3, pan: -0.25 }), () => oud({ level: -4, octave: 3, pan: -0.25 }), () => kanun({ level: -6, octave: 3, pan: -0.25 }))(),
        song: singer(rand.pick("alto", "soprano", "treble"), { level: -4, octave: 4, vowel: rand.pick("a", "o") }),
        breath: rand.pick(() => ney({ level: -5, octave: 4 }), () => recorder({ level: -5, octave: 4 }), () => viola({ level: -5, octave: 4, mute: true }))(),
        drum: drums("hand", { level: -6, room: -5 }), great: rand.pick(tamtam, gong)({ level: -9 }),
      },
      sections: journey(rand, rand.pick(
        "bell chant hollow? room she/stairs vault bell",
        "alone answered room/water below vault water/alone vault bell",
        "bell water chant below hollow/stairs alone vault bell",
        "chant room answered/hollow stairs vault alone vault? bell",
        "alone chant hollow? below she? vault room bell",
        "bell she room? answered below water vault bell",
      ), scenes, [own.calls, own.hole, own.breath, own.alone]),
    };
  },
  // A song and a dance, a table and whoever comes in.
  hearth(rand, key, mode) {
    const meter = rand.pick(3, 3, 4), T = meter === 3, bars = 8;
    const tale = phrased(air(rand, { meter, from: [1, 3, 5] }), { slur: true }), way = ground(tale, mode, meter), over = way;
    const quick = T ? rand.pick([[1 / 2, 1 / 2, 1 / 2, 1 / 2, 1 / 2, 1 / 2], [1, 1 / 2, 1 / 2, 1], [1 / 2, 1 / 2, 1, 1 / 2, 1 / 2]], [[1, 1 / 2, 1 / 2, 1 / 2, 1 / 2], [1 / 2, 1 / 2, 2], [1 / 2, 1 / 2, 1 / 2, 1 / 2, 1]]) : rand.pick([[1 / 2, 1 / 2, 1 / 2, 1 / 2, 1, 1], [1, 1 / 2, 1 / 2, 2], [1 / 2, 1 / 2, 1, 1 / 2, 1 / 2, 1]], [[3 / 4, 1 / 4, 3 / 4, 1 / 4, 1, 1], [3 / 4, 1 / 4, 1, 2], [3 / 4, 1 / 4, 3 / 4, 1 / 4, 3 / 4, 1 / 4, 1]]);
    const jig = phrased(air(rand.fork("jig"), { meter, rhythm: quick, from: [5, 8, 3], top: 12, low: 0 })), step = ground(jig, mode, meter, { more: { 5: -0.4 } });
    const pick = (w) => w.arp(1 / 2, picked), picked = rand.pick(HANDS[meter]), strum = (w) => w.struck(T ? "X---x-x---x-" : "X---x-x-X-x-x-x-").short(0.7);
    const drum = hits(T ? { frame: rand.pick("X---o-x-o-x-", "X-x-o-x-oox-"), shaker: "x-o-x-o-x-o-" } : { frame: rand.pick("X--ox-o-X-o-x-oo", "X-o-x--xX-o-x-o-"), shaker: "x-o-x-o-x-o-x-o-" }), clap = hits(T ? { claps: "----x---x---" } : { claps: "----X-------X---" });
    const turns = (beat) => counted(beat, hits({ frame: rand.pick("xoxX", "ooxX", "x-X-", "33X-") }), meter);
    const told = tellings(rand, tale, way, mode, meter), own = ways(meter), pipe = rand.pick(() => recorder({ level: -4, octave: 4 }), () => flute({ level: -4, octave: 4 }), () => oboe({ level: -5, octave: 4 }))();
    const scenes = {
      light: () => ({ name: "a light", bars: 4, heat: 0.38, over, lute: pick(way) }),
      last: () => ({ name: "the last light", bars, heat: 0.36, over, sings: "lute", lute: stack(tale, way.roots().octave(-1)), pace: [0.96, 0.68] }),
      tale: (n) => ({ name: n ? "the tale goes on" : "a tale", bars, heat: 0.54, over, sings: n ? "fiddle" : "pipe", lute: pick(way), [n ? "fiddle" : "pipe"]: n ? graced(rand, tale) : tale, ...(n && { low: way.roots() }) }),
      hum: () => ({ name: "somebody hums it", bars, heat: 0.42, over, sings: "voice", voice: tale, lute: way.arp(1, [0, 2, 1]) }),
      joins: () => { const { one, other } = told[0](); return { name: "somebody joins", bars, heat: 0.7, over, sings: "fiddle", lute: pick(way), fiddle: one, pipe: other, low: stepped(way, T ? "1.5" : "1.5>", meter), drum }; },
      dance: (n) => ({ name: n ? "once more, faster" : "they dance", bars: n ? 8 : 16, heat: n ? 1 : 0.9, over: step, sings: "reed", lute: strum(step), reed: jig, ...(!n && { pipe: join(rest(8 * meter), beneath(jig, step)) }), ...(n && { fiddle: beneath(jig, step), box: jig }), low: stepped(step, T ? "1-5" : "1.5.1.5>", meter), drum: turns(stack(drum, clap)), harp: strum(step), pace: n ? [1.05, 1.22] : 1 }),
      embers: () => ({ name: "embers", bars, heat: 0.38, over, sings: "box", box: tale, harp: way.arp(1, T ? [0, 1, 2] : [0, 2, 1, 3]) }),
      outside: () => ({ name: "the wind outside", bars: 4, heat: 0.4, over: step, fiddle: step.roots().octave(1).with({ tone: "trem" }), low: step.roots(), box: tale.take(2 * meter).lasting(4 * meter) }),
      sing: () => { const again = round(tale, meter); return { name: "all sing", bars: 16, heat: 0.96, over, key: rand.pick(key, transposed(key, 2)), sings: "voice", lute: strum(way), voice: tale, pipe: join(again ? rest(8 * meter) : beneath(tale, way), again ?? graced(rand, tale)), fiddle: counter(rand, tale, way, mode, { meter }), low: stepped(way, T ? "1->" : "1-5>", meter), drum: turns(stack(drum, clap)), harp: strum(way) }; },
      both: () => ({ name: "the tale and the dance", bars: 16, heat: 1, over, sings: "voice", lute: strum(way), voice: join(tale, beneath(tale, way)), reed: join(rest(8 * meter), tale), fiddle: graced(rand, tale, 0.8), low: stepped(way, T ? "15>" : "1.5.1.5>", meter), drum: turns(stack(drum, clap)), harp: pick(way) }),
    };
    return {
      meter, bpm: rand.int(...(T ? [108, 144] : [92, 116])),
      players: {
        lute: rand.pick(() => lute({ level: -4, octave: 3, pan: -0.25 }), () => nylon({ level: -4, octave: 3, pan: -0.25 }), () => oud({ level: -4, octave: 3, pan: -0.25 }))(),
        pipe, reed: rand.pick(() => gaida({ level: -7, octave: 4 }), () => accordion({ level: -6, octave: 4 }), () => violin({ level: -4, octave: 4 }))(),
        fiddle: viola({ level: -4, octave: 4, pan: 0.3 }),
        voice: rand.pick(() => singer("alto", { level: -5, octave: 4, vowel: "u" }), () => singer("tenor", { level: -5, octave: 3, vowel: "o" }), () => singer("bass", { level: -4, octave: 3, vowel: "u" }))(),
        low: cello({ level: -6, octave: 2 }), drum: drums("hand", { level: -6, room: -14 }), box: rand.pick(musicbox, glockenspiel)({ level: -9, octave: 5 }),
        harp: harp({ level: -8, octave: 3, pan: 0.2 }),
      },
      sections: journey(rand, rand.pick(
        "light tale joins dance embers sing/both last",
        "dance tale outside? hum joins dance last",
        "light? hum tale joins embers/outside dance sing last",
        "tale dance outside/embers tale sing dance last",
        "light tale outside joins? dance hum both last",
        "dance hum joins embers tale? both last",
      ), scenes, [own.calls, own.alone, own.breath, (from, to) => from.drum && to.heat > from.heat && leading(from, meter, { drum: hits({ frame: "xoxXxoxXxxXX" }) }, 3)]),
    };
  },
  // A call and a doubt.
  quest(rand, key, mode) {
    const { meter, bpm, hooves, says, routes } = QUESTS[rand.pick(Object.keys(QUESTS))], T = meter === 3, bars = 8;
    const call = phrased(air(rand, { meter, from: [1, 5, 1], leap: 1, top: 10 })), way = ground(call, mode, meter), over = way;
    const doubt = phrased(air(rand.fork("doubt"), { meter, from: [3, 5, 6], leap: 0.4, top: 8 }), { slur: true }), dark = ground(doubt, mode, meter, { more: { 1: 0.5, 4: -0.3 } }), day = rand.chance(0.5) ? byDay(key) : transposed(key, 2), full = ground(call, modeOf(day), meter, { each: T ? 3 : 2, more: { 1: 0.8 } });
    const hoof = rand.pick(hooves), foot = T ? "X-------x---" : rand.pick("X-------X---X---", "X-----X-X-------");
    const beaten = (b) => counted(b, hits(rand.pick({ frame: "xxXx", davul: "X-X-" }, { davul: "X-XX" }, { frame: "x-4-", davul: "X---" })), meter), ride = beaten(hits({ frame: hoof, davul: foot })), storm = hits({ davul: T ? "X-----X-x-x-" : "X-----X-X---X-X-", frame: T ? "x-xxx-xxxxx4" : "xxx-xxx-xxxxxx46" });
    const bow = (w) => w.struck(hoof.replaceAll("o", "-")).short(0.6), shake = (w) => w.with({ tone: "trem" }), strike = (w) => w.struck(T ? "X-------x-x-" : "X-----x-X-------").roots(), clash = hits({ cymbal: "X" }, 8 * meter);
    const hand = rand.pick(HANDS[meter]), told = tellings(rand, call, way, mode, meter), own = ways(meter), low = way.roots(), walk = stepped(way, rand.pick(T ? ["1-5", "1->"] : ["1.1.5.5>", "1-5>", "1-8-5->-"]), meter), roll = long("swell", meter);
    /** The head of the call from one to another, further and further off. */
    const signal = (n) => call.take(meter * n);
    const scenes = {
      map: (n) => ({ name: n ? "the map, folded" : says.map, bars, heat: 0.4, over, sings: "keys", keys: call, harp: way.arp(1 / 2, hand), ...(n && { choir: way, pace: [1, 0.72] }) }),
      out: () => ({ name: says.out, bars, heat: 0.7, over, sings: "horns", horns: call, mid: bow(way), low: walk, drums: ride }),
      wide: () => { const { one, other } = told[0](); return { name: says.wide, bars, heat: 0.88, over, sings: "high", high: one, horns: other, mid: bow(way), low: walk, drums: ride, kettle: strike(way) }; },
      doubt: (n) => ({ name: n ? "doubt again" : "doubt", bars, heat: 0.42, over: dark, sings: n ? "pipe" : "high", [n ? "pipe" : "high"]: doubt, harp: dark.arp(1, hand), choir: n ? null : dark }),
      signal: () => ({ name: "a signal, and one far off", bars: 4, heat: 0.5, over, sings: "trumpets", trumpets: join(signal(1), rest(3 * meter)), horns: join(rest(meter), signal(1).loud(0.7), rest(2 * meter)), pipe: join(rest(2 * meter), signal(1).loud(0.5), rest(meter)), low: shake(way.roots()) }),
      storm: () => ({ name: says.storm, bars, heat: 0.92, over: dark, sings: "horns", high: shake(dark.roots().octave(1)), horns: doubt, trumpets: join(rest(6 * meter), signal(2)), mid: shake(dark), low: dark.roots(), drums: storm, kettle: strike(dark) }),
      calm: () => ({ name: says.calm, bars, heat: 0.38, over, sings: "pipe", pipe: graced(rand, bones(call, meter), 0.5), high: way.roots().octave(1), harp: way.arp(1, hand).filter((e, i) => i % 4 !== 3) }),
      crown: () => { const { one } = tellings(rand, call, full, modeOf(day), meter)[0](); return { name: says.crown, bars: 16, heat: 1, over: full, key: day, sings: "trumpets", trumpets: join(call, one), high: join(call.octave(1), counter(rand, call, full, modeOf(day), { meter, up: true })), horns: join(beneath(call, full), counter(rand, call, full, modeOf(day), { meter })), choir: full, mid: bow(full), low: stepped(full, T ? "1->" : "1-1>", meter), drums: storm, kettle: strike(full).loop(8 * meter).and(clash.events), bells: every(full, T ? 2 : 4) }; },
      home: () => ({ name: says.home, bars, heat: 0.36, over, sings: "pipe", pipe: call, harp: way.arp(1 / 2, hand), choir: way, pace: [1, 0.68] }),
    };
    return {
      meter, bpm: rand.int(...bpm),
      players: {
        horns: horn({ level: -3, octave: 3, ensemble: true }), trumpets: trumpet({ level: -6, octave: 4, ensemble: rand.chance(0.4) }),
        high: strings("violin", { level: -5, octave: 4, pan: 0.25 }), mid: strings("viola", { level: -7, octave: 3, pan: -0.25 }),
        low: strings("contrabass", { level: -4, octave: 2 }), pipe: PIPES[rand.pick("recorder", "flute", "ney", "shawm")](),
        drums: drums("hand", { level: -4, room: -8 }), kettle: drums("march", { level: -5, octave: 2, drums: false, press: 0 }),
        choir: choir({ level: -7, octave: 3 }), harp: harp({ level: -6, octave: 3 }), bells: tubular({ level: -10, octave: 4 }),
        keys: rand.pick(() => harpsichord({ level: -8, octave: 3 }), () => lute({ level: -4, octave: 3 }), () => organ("flute", { level: -8, octave: 4 }))(),
      },
      sections: journey(rand, rand.pick(routes), scenes, [own.calls, own.hole, own.breath, own.alone, (from, to) => to.heat > from.heat && leading(from, meter, { kettle: roll }), (from, to) => to.heat >= 0.9 && from.heat > 0.45 && leading(from, meter, { kettle: roll, high: true }, meter)]),
    };
  },
  // One old keyboard in a cold room, and one theme: it is let go on until it is a place.
  vigil(rand, key, mode) {
    const meter = rand.pick(4, 4, 3), bars = 8;
    const theme = phrased(air(rand, { meter, from: [1, 5, 3], top: 8 }), { slur: true }), way = ground(theme, mode, meter, { more: { 5: 0.3 } }), over = way, low = way.roots();
    const dream = ground(theme, mode, meter, { more: { 1: 1.6, 3: -0.4 }, last: [6, 4] }), own = ways(meter), walk = stepped(way, rand.pick(meter === 3 ? ["1->", "1-5"] : ["1--5", "1-5>", "1---1->-"]), meter), turn = way.arp(1 / 2, rand.pick(HANDS[meter]));
    const toll = way.struck(meter === 3 ? "X-------x---" : "X-----------x-x-").roots(), second = counter(rand, theme, way, mode, { meter }), over_ = counter(rand, theme, way, mode, { meter, up: true });
    const scenes = {
      snow: () => ({ name: "snow", bars: 4, heat: 0.36, over, pad: way, wind: way.roots() }),
      theme: (n) => ({ name: n ? "the theme, by hand" : "the theme", bars, heat: n ? 0.4 : 0.5, over, sings: n ? "box" : "lead", [n ? "box" : "lead"]: theme, pad: n ? null : way, turn: n ? turn : null }),
      floor: () => ({ name: "it has a floor", bars, heat: 0.66, over, sings: "lead", lead: theme, pad: way, low: walk, turn, kettle: toll }),
      second: () => ({ name: "a second hand", bars, heat: 0.76, over, sings: "brass", brass: theme, lead: over_, pad: way, low: walk, kettle: toll }),
      dream: () => ({ name: "the same, under other stars", bars, heat: 0.46, over: dream, sings: "lead", lead: theme.octave(1).loud(0.8), pad: dream, choir: dream, low: dream.roots() }),
      under: () => ({ name: "under the floor", bars, heat: 0.44, over, sings: "brass", brass: theme.octave(-1), wind: way.roots(), box: turn.filter((e, i) => i % 3 === 0) }),
      wall: (n) => ({ name: n ? "all the windows" : "the hall", bars: n ? 16 : 8, heat: n ? 1 : 0.92, over, key: n ? transposed(key, 2) : key, sings: "lead", lead: n ? join(theme, theme.octave(1)) : theme, brass: second, choir: way, pad: way, low: walk, turn, kettle: stack(toll, hits({ snare: rand.pick(meter === 3 ? ["----x---x---", "----x-xxx-x-"] : ["----X-------X---", "--------X-----xx", "----X--x----X-xx"]) }).loop(8 * meter), hits({ cymbal: "X" }, 8 * meter)), bell: every(way, 2) }),
      bare: () => ({ name: "one hand", bars, heat: 0.36, over, sings: "box", box: theme, wind: way.roots(), pace: [0.95, 0.65] }),
    };
    return {
      meter, bpm: rand.int(...(meter === 3 ? [84, 104] : [66, 86])),
      players: {
        lead: lead({ level: -7, octave: 4, shape: rand.pick("square", "saw"), voices: 2, detune: 0.006, open: rand.int(1800, 3000), room: -6 }),
        brass: rand.pick(() => horn({ level: -4, octave: 3 }), () => organ("reed", { level: -9, octave: 3 }), () => haze("warm", { level: -8, octave: 3, attack: 0.1 }))(),
        pad: haze(rand.pick("strings", "strings", "warm", "dark"), { level: -9, octave: 3 }),
        choir: choir({ level: -9, octave: 3, vowel: rand.pick("a", "u") }),
        low: rand.pick(() => organ("pedal", { level: -8, octave: 2 }), () => strings("contrabass", { level: -5, octave: 2 }))(),
        turn: rand.pick(() => harpsichord({ level: -10, octave: 3 }), () => harp({ level: -7, octave: 3 }), () => kanun({ level: -9, octave: 3 }))(),
        box: rand.pick(() => musicbox({ level: -7, octave: 5 }), () => harpsichord({ level: -6, octave: 4, stop: "lute" }), () => lute({ level: -4, octave: 3 }))(),
        wind: haze("air", { level: -13, octave: 4 }), kettle: drums("march", { level: -4, octave: 2, room: -7 }), bell: tubular({ level: -9, octave: 4 }),
      },
      sections: journey(rand, rand.pick(
        "snow? theme floor second? dream wall under wall bare",
        "theme floor/second under wall theme wall bare",
        "snow under theme second? dream floor wall bare",
        "wall snow theme floor? dream second wall bare",
        "theme dream floor theme second? wall bare",
      ), scenes, [own.calls, own.hole, own.breath, (from, to) => to.heat > 0.6 && leading(from, meter, { kettle: stack(long("roll", meter), long("swell", meter)) })]),
    };
  },
};
const MODES = { procession: ["minor", "dorian", "minor", "phrygian"], crypt: ["phrygian", "dorian", "minor", "hijaz"], hearth: ["dorian", "minor", "major", "mixolydian"], quest: ["minor", "minor", "dorian", "harmonic"], vigil: ["minor", "minor", "dorian", "phrygian"] };

export default function dungeonSynth(rand) {
  const kind = rand.pick(Object.keys(KINDS)), key = `${rand.pick("c", "d", "e", "f", "g", "a")} ${rand.pick(MODES[kind])}`;
  const { sections, ...made } = KINDS[kind](rand, key, modeOf(key));
  return song({ title: NAMES.map((all) => rand.pick(all)).join(" "), kind, key, ...made, master: { loud: 0, room: 4.2, dark: 0.45, size: 1.7, top: -2 } }, function* () { yield* sections; });
}
