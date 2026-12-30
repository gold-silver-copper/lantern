// Dungeon synth. One tune a song, old enough that nobody knows who made it, and
// what becomes of it: each place it comes to has it from the one before, and
// tells it a little otherwise. Half way it is nearly lost. At the end the
// oldest telling and the newest are sung together, and fit. Five kinds, each a
// world with its own way of getting there: two processions meet in a square; a
// crypt sings its new chant over the old one, grown slow as stone; at a hearth
// a tale finds out that the dance was made of it; a quest's call finds that its
// doubt was; and at a vigil's one old keyboard all its ages sound at once.
import { song, hits, inBars, join, rest, stack, beneath } from "../music/index.js";
import { AIRS, air, bones, counted, counter, every, leading, long, round, transposed, ways } from "../music/old.js";
import { along, chronicle, closing, crowned, dancing, met, placed, planned, roots, story, wed } from "../music/dungeon-synth.js";
import { TASTES, travelled } from "../music/harmony.js";
import { saysLast } from "../music/words.js";
import { visitor } from "../music/invented.js";
import { accordion, bassoon, bowl, cello, choir, churchbell, contrabass, drums, flute, gaida, glockenspiel, gong, harp, harpsichord, haze, horn, kanun, lead, lute, monks, musicbox, ney, nylon, oboe, organ, oud, recorder, singer, strings, tamtam, trombone, trumpet, tubular, viola, violin } from "../players/index.js";

const modeOf = (key) => key.split(" ")[1];
/** Figures a hand begins with, on the notes of a chord from its lowest: eighths. */
const HANDS = { 4: ["1 2 3 4 5 4 3 2", "1 3 2 3 4 3 2 3", "1 3 4 3 5 3 4 3", "1 2 3 5 4 3 2 3"], 3: ["1 2 3 4 3 2", "1 3 2 3 4 3", "1 3 4 5 4 3", "1 4 3 2 3 4"] };
const fingers = (rand, meter) => inBars(meter).notes(rand.pick(HANDS[meter]).replaceAll(/\d/g, "$&:1/2")).means("speaks");
/** And a low one: `1` is the root, `3` the fifth, `4` the octave. */
const LOWS = { 4: ["1:2 3:1 3:1", "1:1 1:1 3:1 3:1", "1:3 3:1", "1:3/2 1:1/2 3:1 4:1"], 3: ["1:2 3:1", "1:1 3:1 4:1", "1:2 1:1"] };
const treads = (rand, meter) => inBars(meter).notes(rand.pick(LOWS[meter])).means("speaks");

/** Those who can have a tune, where each has it. */
const PIPES = {
  recorder: () => recorder({ level: -3, octave: 4 }), flute: () => flute({ level: -3, octave: 4 }), shawm: () => oboe({ level: -4, octave: 4 }), ney: () => ney({ level: -3, octave: 4 }), horn: () => horn({ level: -3, octave: 3 }),
  sackbut: () => trombone({ level: -5, octave: 3 }), trumpet: () => trumpet({ level: -6, octave: 4 }), bagpipe: () => gaida({ level: -6, octave: 4 }), crumhorn: () => bassoon({ level: -3, octave: 3 }), viol: () => viola({ level: -3, octave: 4 }),
};
/** Two of them that differ, the first to lead. */
const two = (rand, ...names) => rand.shuffle(names).slice(0, 2).map((n) => PIPES[n]());
/** What of a tune is on the page that was found: every other line of it. */
const scraps = (tune, meter) => join(tune.slices(4).map((line, i) => (i % 2 ? rest(2 * meter) : line)));
/** Two lines of it by one, and two by the other. */
const shared = (one, other, meter) => [0, 1].map((k) => join([one, other, one, other].map((line, i) => (i % 2 === k ? line.slice(2 * meter * i, 2 * meter * (i + 1)) : rest(2 * meter)))));

const NAMES = [["the", "a", "beneath the", "beyond the", "within the", "last night at the", "songs of the"], ["sunken", "ninth", "silent", "candlelit", "forgotten", "winter", "raven's", "last", "mossy", "kingless", "drowned", "bramble", "iron", "hollow"], ["keep", "stair", "abbey", "well", "crown", "gate", "library", "road", "vault", "watchtower", "orchard", "ferry", "bell", "lantern"]];

const TREADS = {
  4: [["X-----x-X---x---", "----x-oox---x-xo"], ["X---x---X---x---", "x-ooX-oox-ooX-xx"], ["X-------X-x-x---", "--x-x-o---x-xoxo"], ["X--x--x-X-------", "----X--x--x-X-oo"]],
  3: [["X---x-x-----", "----x-xox-x-"], ["X-------x---", "x-oox-oox-xo"], ["X-----x-x---", "--x-x-o-x-oo"], ["X---x---x---", "----X-ooX-oo"]],
};

/** Where a quest goes: over land, over water, or to a wall. Its pace, its hooves or waves, what its scenes are called, and its ways there. */
const QUESTS = {
  land: {
    meter: 4, bpm: [100, 122], hooves: ["x-xxx-xxx-xxx-xx", "x-xoX-xox-xoX-xx"],
    says: { map: "a map", out: "setting out", wide: "the plain", storm: "the climb", calm: "above the clouds", crown: "the crown", home: "the way home" },
    forms: { song: "in road storm after crown.16 end", in: "map out | =signal.4 out | out | map =signal.4 out", road: "wide doubt | doubt wide | doubt", after: "calm | calm years+3 | =signal.4 years+3", end: "=home | =map" },
  },
  sea: {
    meter: 3, bpm: [104, 132], hooves: ["X-o-x-o-x-o-", "X---o-x-o-o-"],
    says: { map: "a harbour", out: "out of the harbour", wide: "open water", storm: "the storm", calm: "no wind", crown: "land", home: "a lamp in a window" },
    forms: { song: "in road storm after crown.16 end", in: "map out | calm out | map wide", road: "wide doubt | doubt wide? | out doubt", after: "calm | calm years+3 | calm doubt? =signal.4", end: "=home | =home | =map" },
  },
  siege: {
    meter: 4, bpm: [88, 106], hooves: ["X-xxX-x-X-xxX-x-", "X--xx-X--xx-X-x-"],
    says: { map: "a letter", out: "they march", wide: "the wall", storm: "the breach", calm: "who is left", crown: "the gate falls", home: "names on a stone" },
    forms: { song: "in road storm after crown.16 end", in: "=signal.4 out | doubt =signal.4 out | map out", road: "wide | doubt | wide =signal.4", after: "calm | calm =signal.4 | years+3", end: "=home | =map" },
  },
};

const KINDS = {
  // A march and a hymn, from village to village. In the last square it meets another, that has kept the hymn as it was.
  procession(rand, key, mode, guest) {
    const meter = rand.pick(3, 3, 4), T = meter === 3, bpm = rand.int(...(T ? [88, 116] : [86, 108]));
    const plan = planned(rand, {
      song: "coming lost after square all.16 leaving", coming: "=bell.4 far near | far answer near | far near gate | =bell.4 near gate | far gate", lost: "chapel | lament | lament chapel | chapel lament.4",
      after: "years+3 | near years+3 | answer gate | years+3 gate | answer years+3", leaving: "=going | =door.4 | =going =door.4",
    }, { meter, bpm });
    const hymn = air(rand, { meter, from: [1, 3, 5, 5] }).means("sings"), [bass, side] = rand.pick(TREADS[meter]);
    const life = story(rand, {
      plan, lost: ["chapel", "lament"], tune: hymn, meter, key, to: rand.pick("major", "mixolydian", "dorian", mode), ages: rand.pick(["plain", "fifths", "plain", "full"], ["fifths", "plain", "sixths", "full"], ["fifths", "sixths", "plain"]),
      rules: rand.pick({ first: "twice lifted close mended worn eased", then: "upbeat sequence dance graced settled water" }, { first: "graced settled close lifted worn upbeat", then: "mended sequence twice landini trades dance" }),
      low: treads(rand, meter), hand: fingers(rand, meter), beat: hits({ bass, snare: side }), taste: TASTES.court,
    });
    const [first, second] = two(rand, "recorder", "horn", "shawm", "sackbut", "trumpet", "bagpipe", "viol"), end = life.at(-1), last = rand.pick(end.key, end.key, transposed(end.key, 2)), full = crowned(rand, hymn, end.tune, modeOf(last), meter, { taste: TASTES.court, light: rand.fork("light").chance(0.6), each: T ? 3 : 2 });
    const one = "X" + "-".repeat(4 * meter - 1), own = ways(meter), turn = hits(rand.pick({ bass: "X---", snare: "xxXx" }, { bass: "X-X-", snare: "oxX-" }, { bass: "X---", snare: "33X-" })), turned = stack(hits({ bass: "X--- ".repeat(meter) }), long("roll", meter));
    const beaten = (t) => counted(t.beat.take(4 * meter), turn, meter), loud = (t) => stack(beaten(t).loud(1.15), hits({ cymbal: one, tambourine: "--x-".repeat(4 * meter) }).loop(4 * meter)), thin = (t) => t.beat.only("bass");
    const scenes = {
      bell: (t) => ({ name: "before anybody comes", heat: 0.36, bell: every(t.way, 2), pipes: t.way }),
      far: (t) => ({ name: "far off", heat: 0.4, sings: "first", march: thin(t), first: t.tune, sweep: { march: [0.35, 0.6], first: [0.45, 0.8] } }),
      near: (t, n) => ({ name: n ? "nearer again" : "nearer", heat: 0.6, sings: n ? "second" : "first", march: beaten(t), ...(n ? { second: t.tune, first: beneath(t.tune, t.way) } : { first: t.tune }), low: t.low, pipes: t.way }),
      answer: (t) => { const [asks, answers] = shared(t.tune, t.tune, meter); return { name: "one asks, one answers", heat: 0.66, sings: "first", march: beaten(t), first: asks, second: answers, low: t.low, harp: t.hand }; },
      gate: (t) => ({ name: "at the gate", heat: 0.86, sings: "second", march: loud(t), second: t.tune, first: counter(rand, t.tune, t.way, modeOf(t.key), { meter }), choir: t.way, low: t.low, bell: every(t.way, 4) }),
      // The village is empty. Of the hymn there is a page, with holes.
      chapel: (t) => ({ name: "a page in an empty chapel", heat: 0.38, sings: "harp", harp: scraps(t.tune, meter), choir: bones(t.tune, meter).loud(0.7), pipes: t.way }),
      lament: (t) => ({ name: "for those who are not here", heat: 0.44, sings: "second", second: t.tune, low: t.roots.with({ slide: true }), march: hits({ bass: one }), pace: 0.84 }),
      years: (t) => { const [here, there] = shared(t.tune, t.tune, meter); return { name: "from village to village", heat: 0.74, sings: "second", march: beaten(t), second: here, first: there, low: t.low, harp: t.hand, pipes: t.way, pace: [1, 1.08] }; },
      // From one street the hymn as it is here, from another as it always was.
      square: (t) => { const both = met(hymn, t.tune, modeOf(t.key), meter), [old, young] = shared(both.old, both.young, meter); return { name: "two come into one square", heat: 0.64, sings: "first", over: both.way, march: thin(t), first: old, second: young, low: placed(t.figures.low, both.way, { low: true }), pipes: both.way }; },
      // They sing it at each other; then each takes up the other's, and those who stood by and hummed have the words.
      all: (t) => ({ name: "the oldest and the newest", heat: 1, over: full.twice, key: last, sings: "first", march: loud(t), first: join(full.old, full.young), second: join(full.young, full.old), choir: full.twice.how({ open: [-1, -0.9, -0.5, 0, 0] }), pipes: full.twice, low: placed(t.figures.low, full.twice, { low: true }), bell: every(full.twice, 2), harp: join(rest(8 * meter), placed(t.figures.hand, full.way)) }),
      going: (t) => ({ name: "going by", heat: 0.4, march: thin(t), over: full.way, first: closing(full), low: roots(full.way), sweep: { march: [0.8, 0.3], first: [0.8, 0.35], low: [0.8, 0.4] }, pace: [1, 0.86] }),
      door: (t) => { const way = t.way.skip(4 * meter); return { name: "the door is shut", heat: 0.36, over: way, bell: every(way, 4), pipes: way.take(3 * meter).lasting(4 * meter), harp: t.tune.skip(4 * meter), march: hits({ tamtam: "X" }, 4 * meter), pace: [0.9, 0.6] }; },
    };
    return {
      meter, bpm,
      players: {
        march: drums("march", { level: -4, room: -8 }), first: { ...first, pan: 0.2 }, second: { ...second, pan: -0.3 },
        pipes: organ(rand.pick("principal", "flute", "reed"), { level: -11, octave: 3 }),
        choir: choir({ level: -9, octave: 3, vowel: rand.pick("a", "o", "u") }), low: rand.pick(contrabass, cello)({ level: -5, octave: 2 }),
        harp: rand.pick(() => harp({ level: -6, octave: 3, pan: 0.3 }), () => lute({ level: -5, octave: 3, pan: 0.3 }), () => kanun({ level: -7, octave: 3, pan: 0.3 }))(),
        bell: churchbell({ level: -9, octave: 3 }),
      },
      sections: chronicle(rand, { plan, life, scenes, meter, comes: (all) => guest.comes(all, { key, beats: meter }), ways: [own.calls, own.hole, own.breath, (from, to) => to.heat > from.heat && leading(from, meter, { march: turned }), (from, to) => to.heat >= 0.9 && leading(from, meter, { march: turned }, meter)], waits: { beat: { march: join(rest(2 * meter), long("roll", 2 * meter - 2), rest(2)) } } }),
    };
  },
  // A chant on few notes, and a bell that counts its verses. What is new is sung over what is old, and the old grows slow as stone.
  crypt(rand, key, mode, guest) {
    const meter = 4, bpm = rand.int(62, 78);
    const plan = planned(rand, {
      song: "in deeper lost risen tenor.16 =bell.4", in: "=bell.4 chant | =alone.4 chant | chant hollow | =bell.4 she", deeper: "hollow | she | room | stairs | answered", lost: "water | below | water.4 | below water.4", risen: "years+3 | years+3 vault | stairs years+3 | answered years+3",
    }, { meter, bpm });
    const chant = air(rand, { rhythm: rand.pick(AIRS.chant), from: [1, 1, 3], top: 7, low: -2, leap: 0.3 }).means("sings"), heart = hits({ davul: rand.pick("X--x------------", "X-------x-------", "X--x----x-------") });
    const life = story(rand, {
      plan, lost: ["water", "below"], tune: chant, meter, key, to: rand.pick("major", "mixolydian", "phrygian", "dorian"), deep: -2, high: 9, ages: rand.pick(["fifths", "sixths", "plain"], ["fifths", "sixths"], ["fifths", "plain", "sixths"]),
      rules: rand.pick({ first: "graced settled breath five late", then: "landini graced settled water sequence" }, { first: "landini eased breath graced late", then: "settled graced upbeat lifted twice" }),
      hand: fingers(rand, meter), beat: heart, taste: TASTES.crypt,
    });
    const drops = rand.pick(2, 3, 5), own = ways(meter);
    let verse = 0;
    /** Blows on the first degree. */
    const home = (blows) => blows.map(({ hit, ...e }) => ({ ...e, degree: 1 }));
    /** As many strokes as verses there have been. */
    const count = () => { verse++; return home(hits({ x: "X-------".repeat(Math.min(6, verse)).padEnd(128, "-") }).short(6)); };
    const scenes = {
      bell: (t, n) => {
        if (t !== life.at(-1) && !n) return { name: "one bell", heat: 0.38, bell: every(t.way, 4), drone: t.roots };
        const way = t.way.skip(16);
        return { name: "nobody", heat: 0.38, over: way, bell: every(way, 4), drone: roots(way), monks: t.tune.skip(16), pace: [0.9, 0.7] };
      },
      alone: (t) => ({ name: "somebody, alone", heat: 0.38, sings: "song", song: t.tune.take(16) }),
      chant: (t) => ({ name: "the chant", heat: 0.5, sings: "monks", monks: t.tune, bell: count(), drone: t.roots }),
      hollow: (t) => ({ name: "hollow", heat: 0.58, sings: "above", above: t.tune, monks: t.tune.up(-3), drone: t.roots, bell: count() }),
      room: (t) => ({ name: "a small room", heat: 0.4, sings: "hand", hand: t.tune.octave(1), pipes: t.way }),
      she: (t) => ({ name: "she sings it", heat: 0.62, sings: "song", song: t.tune, pipes: t.way, drone: t.roots, bell: count() }),
      answered: (t) => { const [asks, answers] = shared(t.tune, t.tune, meter); return { name: "asked and answered", heat: 0.6, sings: "song", song: asks, monks: answers, drone: t.roots, bell: count() }; },
      stairs: (t) => ({ name: "down the stairs", heat: 0.64, sings: "above", above: t.tune, breath: counter(rand, t.tune, t.way, modeOf(t.key), {}).octave(0), monks: t.roots, drone: t.roots, hand: t.hand, bell: count() }),
      // Only what the drops leave of it.
      water: (t) => ({ name: "water", heat: 0.4, sings: "hand", hand: scraps(t.tune, meter).octave(1), breath: bones(t.tune, 4), drone: t.roots, pipes: t.hand.filter((e, i) => i % drops === 0).octave(1).loud(0.6) }),
      below: (t) => ({ name: "something below", heat: 0.66, sings: "above", drum: t.beat, drone: t.roots, monks: t.roots, above: t.tune.mirror(3), pace: [0.9, 1.08] }),
      years: (t) => { const [here, there] = shared(t.tune, t.tune, meter); return { name: "abbot after abbot", heat: 0.7, sings: "above", above: here, song: there, monks: t.roots, drone: t.roots, pipes: t.way, bell: count() }; },
      vault: (t) => ({ name: "the vault", heat: 0.88, sings: "song", song: t.tune, breath: t.tune.octave(1).loud(0.6), monks: t.tune.up(-3), pipes: t.way, drone: t.roots, bell: every(t.way, 2), drum: t.beat, hand: t.hand }),
      // It begins with their mouths shut: only when all are there does one hear that it has words.
      tenor: (t) => {
        const { old, young } = met(chant.fast(1 / 2), join(t.tune, t.tune), modeOf(t.key), meter), way = travelled(rand.fork("crown"), stack(old, young), { mode: modeOf(t.key), taste: TASTES.crypt, half: "evaded" }), second = (line) => join(rest(32), line.skip(32));
        return { name: "the old chant, slow as stone, and the new one over it", heat: 1, over: way, sings: "song", monks: stack(old.how({ open: [-1, -0.8, -0.3, 0, 0] }), second(roots(way))), song: young, above: second(beneath(young, way)), breath: second(young.octave(1).loud(0.45)), pipes: way, drone: roots(way), bell: every(way, 2), hand: placed(t.figures.hand, way), drum: join(heart.loop(32), stack(heart, hits({ davul: "--------X-----x-" })).loop(32)), great: home(hits({ x: "X" }, 32)).short(1 / 8) };
      },
    };
    return {
      bpm,
      players: {
        monks: monks({ level: -1, octave: 2, overtone: rand.chance(0.3) }),
        above: rand.pick(() => monks({ level: -6, octave: 3, pan: 0.3 }), () => trombone({ level: -8, octave: 3, pan: 0.3 }), () => singer("tenor", { level: -6, octave: 3, pan: 0.3 }))(),
        pipes: organ(rand.pick("flute", "principal"), { level: -9, octave: 3 }), drone: organ("pedal", { level: -11, octave: 2 }),
        bell: rand.pick(() => churchbell({ level: -6, octave: 3 }), () => tubular({ level: -9, octave: 3 }), () => bowl({ level: -7, octave: 4 }))(),
        hand: rand.pick(() => harp({ level: -4, octave: 3, pan: -0.25 }), () => oud({ level: -4, octave: 3, pan: -0.25 }), () => kanun({ level: -6, octave: 3, pan: -0.25 }))(),
        song: singer(rand.pick("alto", "soprano", "treble"), { level: -6, octave: 4, vowel: rand.pick("a", "o") }),
        breath: rand.pick(() => ney({ level: -7, octave: 4 }), () => recorder({ level: -7, octave: 4 }), () => viola({ level: -7, octave: 4, mute: true }))(),
        drum: drums("hand", { level: -6, room: -5 }), great: rand.pick(tamtam, gong)({ level: -9 }),
      },
      sections: chronicle(rand, { plan, life, scenes, meter, comes: (all) => guest.comes(all, { key, beats: meter }), ways: [own.calls, own.hole, own.breath, own.alone], waits: { on: [1, "major"], beat: { drum: hits({ davul: "X-------------------------------X---------------X---X---X-------" }) } } }),
    };
  },
  // A tale and a dance, a table and whoever comes in. They are the same tune; at the end they know.
  hearth(rand, key, mode, guest) {
    const meter = rand.pick(3, 3, 4), T = meter === 3, bpm = rand.int(...(T ? [104, 138] : [94, 116]));
    const plan = planned(rand, {
      song: "in more late again both.16 end", in: "=light.4 tale | hum tale | dance tale | tale joins", more: "joins dance | dance hum | joins | dance", late: "embers | =outside.4 embers | hum =outside.4 | embers hum", again: "years+3 | joins dance | years+3 dance | tale dance", end: "=last | =quicker =last",
    }, { meter, bpm });
    const tale = air(rand, { meter, from: [1, 3, 5] }).means("sings"), cell = rand.pick("lilt", "reel", "strut");
    const life = story(rand, {
      plan, lost: ["embers", "outside"], tune: tale, meter, key, to: rand.pick("major", "mixolydian", "dorian", mode), ages: rand.pick(["plain", "full"], ["fifths", "plain", "full"], ["plain", "sixths", "plain"]),
      rules: rand.pick({ first: "dance hymn graced close worn", then: "settled graced upbeat trades twice dance hymn" }, { first: "graced settled upbeat twice lifted", then: "dance hymn late mended close five" }),
      low: treads(rand, meter), hand: fingers(rand, meter), beat: hits(T ? { frame: rand.pick("X---o-x-o-x-", "X-x-o-x-oox-"), shaker: "x-o-x-o-x-o-" } : { frame: rand.pick("X--ox-o-X-o-x-oo", "X-o-x--xX-o-x-o-"), shaker: "x-o-x-o-x-o-x-o-" }), taste: TASTES.village,
    });
    const strum = (w) => w.struck(T ? "X---x-x---x-" : "X---x-x-X-x-x-x-").short(0.7), clap = hits(T ? { claps: "----x---x---" } : { claps: "----X-------X---" }).loop(4 * meter), turn = hits({ frame: rand.pick("xoxX", "ooxX", "x-X-", "33X-") });
    const beaten = (t) => counted(stack(t.beat.take(4 * meter), clap), turn, meter), feet = (line, where) => dancing(line, meter, cell, where).means("shines"), own = ways(meter);
    const end = life.at(-1), full = crowned(rand, tale, feet(end.tune), modeOf(end.key), meter, { taste: TASTES.village });
    const scenes = {
      light: (t) => ({ name: "a light", heat: 0.38, lute: t.hand }),
      tale: (t, n) => ({ name: n ? "the tale goes on" : "a tale", heat: 0.54, sings: n ? "fiddle" : "pipe", lute: t.hand, [n ? "fiddle" : "pipe"]: t.tune, ...(n && { low: t.roots }) }),
      hum: (t, n) => ({ name: n ? "somebody finds the words" : "somebody hums it", heat: 0.4, sings: "voice", voice: (n ? saysLast(t.tune, "sleep") : t.tune).how({ open: n ? [-1, -0.5, 0] : [-1] }), lute: t.hand.filter((e) => e.at % 1 === 0) }),
      joins: (t) => ({ name: "somebody joins", heat: 0.7, sings: "fiddle", lute: t.hand, fiddle: t.tune, pipe: round(t.tune, meter) ?? counter(rand, t.tune, t.way, modeOf(t.key), { meter }), low: t.low, drum: t.beat }),
      // At first the feet only answer.
      dance: (t, n) => ({ name: n ? "they dance again" : "they dance", heat: 0.9, sings: "reed", lute: strum(t.way), reed: feet(t.tune, n ? "all" : "answers"), ...(n && { pipe: beneath(feet(t.tune), t.way) }), low: t.low, drum: beaten(t), harp: strum(t.way), pace: 1.12 }),
      embers: (t) => ({ name: "embers", heat: 0.38, sings: "box", box: scraps(t.tune, meter), harp: t.hand.filter((e) => e.at % 1 === 0) }),
      outside: (t) => ({ name: "the wind outside", heat: 0.4, fiddle: t.roots.octave(1).with({ tone: "trem" }), low: t.roots, box: t.tune.take(2 * meter).lasting(4 * meter) }),
      years: (t) => { const [here, there] = shared(t.tune, t.tune, meter); return { name: "winters go by", heat: 0.66, sings: "pipe", pipe: here, fiddle: there, lute: t.hand, low: t.low, drum: t.beat }; },
      // First the tale alone, then the feet begin under it.
      both: (t) => {
        const { old, young, twice: way } = full;
        return { name: "the tale, and the dance that was made of it", heat: 1, over: way, sings: "voice", voice: old, reed: join(rest(8 * meter), young), pipe: join(counter(rand, tale, way, modeOf(t.key), { meter, up: true }).loud(0.75), beneath(old, full.way)), fiddle: join(rest(8 * meter), young.loud(0.6)), lute: strum(way), low: placed(t.figures.low, way, { low: true }), drum: join(t.beat, beaten(t).loop(8 * meter)), harp: placed(t.figures.hand, way), pace: [1, 1.12] };
      },
      quicker: (t) => ({ name: "once more, faster", heat: 0.96, sings: "reed", reed: feet(t.tune), box: feet(t.tune), fiddle: beneath(feet(t.tune), t.way), lute: strum(t.way), harp: strum(t.way), low: t.low, drum: beaten(t), pace: [1.12, 1.26] }),
      last: () => ({ name: "the last light", heat: 0.36, sings: "lute", over: full.way, lute: stack(closing(full), roots(full.way).octave(-1)), pace: [0.96, 0.68] }),
    };
    return {
      meter, bpm,
      players: {
        lute: rand.pick(lute, nylon, oud)({ level: -4, octave: 3, pan: -0.25 }),
        pipe: rand.pick(() => recorder({ level: -4, octave: 4 }), () => flute({ level: -4, octave: 4 }), () => oboe({ level: -5, octave: 4 }))(),
        reed: rand.pick(() => gaida({ level: -7, octave: 4 }), () => accordion({ level: -6, octave: 4 }), () => violin({ level: -4, octave: 4 }))(),
        fiddle: viola({ level: -4, octave: 4, pan: 0.3 }),
        voice: rand.pick(() => singer("alto", { level: -5, octave: 4, vowel: "u" }), () => singer("tenor", { level: -5, octave: 3, vowel: "o" }), () => singer("bass", { level: -4, octave: 3, vowel: "u" }))(),
        low: cello({ level: -6, octave: 2 }), drum: drums("hand", { level: -6, room: -14 }), box: rand.pick(musicbox, glockenspiel)({ level: -9, octave: 5 }),
        harp: harp({ level: -8, octave: 3, pan: 0.2 }),
      },
      sections: chronicle(rand, { plan, life, scenes, meter, comes: (all) => guest.comes(all, { key, beats: meter }), ways: [own.calls, own.alone, own.breath, (from, to) => from.drum && to.heat > from.heat && leading(from, meter, { drum: hits({ frame: "xoxXxoxXxxXX" }) }, 3)], waits: { beat: { drum: stack(hits({ frame: T ? "x-----x-----x---x---x-x-x-xxXX" : "x-------x-------x---x---x-x-x-x-xxxxxxXX" }).late(T ? 3 : 4).take(4 * meter - 2).lasting(4 * meter)) } } }),
    };
  },
  // A call, and a doubt: the call as one sees it in water. Each goes its own way for years; at the end one answers the other.
  quest(rand, key, mode, guest) {
    const { meter, bpm: [slow, fast], hooves, says, forms } = QUESTS[rand.pick(Object.keys(QUESTS))], T = meter === 3, bpm = rand.int(slow, fast), plan = planned(rand, forms, { meter, bpm });
    const call = air(rand, { meter, from: [1, 5, 1], leap: 1, top: 10 }).means("shines"), to = rand.pick("major", "mixolydian", "dorian", "major");
    const life = story(rand, {
      plan, lost: ["storm"], tune: call, meter, key, to, ages: rand.pick(["fifths", "plain", "full"], ["plain", "sixths", "plain", "full"], ["plain", "fifths", "full"]),
      rules: rand.pick({ first: "lifted upbeat sequence worn close", then: "trades dance bare mended graced settled" }, { first: "sequence eased bare upbeat twice", then: "lifted graced settled landini trades" }),
      low: treads(rand, meter), hand: fingers(rand, meter), beat: hits({ frame: rand.pick(hooves), davul: T ? "X-------x---" : rand.pick("X-------X---X---", "X-----X-X-------") }), taste: TASTES.legend,
    });
    const doubts = story(rand.fork("doubt"), { plan: plan.filter((x) => x.k <= Math.max(3, plan.at(-1).k >> 1)), start: ["mirrored", "tune", "all"], tune: call, meter, key, to: mode === "harmonic" ? "minor" : mode, ages: ["fifths", "plain"], rules: { first: "breath eased late worn", then: "bare graced settled five" } }).map((t) => ({ ...t, tune: t.tune.means("aches") }));
    const dark = (t) => doubts[Math.min(doubts.length - 1, t.k >> 1)], end = life.at(-1), day = rand.pick(end.key, transposed(end.key, 2)), full = crowned(rand, call, end.tune, modeOf(day), meter, { taste: TASTES.legend, light: rand.fork("light").chance(0.6), each: T ? 3 : 2 });
    const own = ways(meter), roll = long("swell", meter), fill = hits(rand.pick({ frame: "xxXx", davul: "X-X-" }, { davul: "X-XX" }, { frame: "x-4-", davul: "X---" }));
    const ride = (t) => counted(t.beat.take(4 * meter), fill, meter), storm = hits({ davul: T ? "X-----X-x-x-" : "X-----X-X---X-X-", frame: T ? "x-xxx-xxxxx4" : "xxx-xxx-xxxxxx46" });
    /** The bows ride with the hooves, whatever these have learned. */
    const bow = (t, way = t.way) => along(way, t.beat.only("frame").filter((e) => e.vel > 0.5)).short(0.6), shake = (w) => w.with({ tone: "trem" }), strike = (w) => w.struck(T ? "X-------x-x-" : "X-----x-X-------").roots(), clash = hits({ cymbal: "X" }, 8 * meter);
    /** The head of the call from one to another, further and further off. */
    const signal = (t, n) => t.tune.take(meter * n);
    const scenes = {
      map: (t, n) => (t === end || n ? { name: "the map, folded", heat: 0.38, sings: "keys", over: full.way, keys: closing(full), harp: placed(t.figures.hand, full.way), choir: full.way, pace: [1, 0.72] } : { name: says.map, heat: 0.4, sings: "keys", keys: t.tune, harp: t.hand }),
      out: (t) => ({ name: says.out, heat: 0.7, sings: "horns", horns: t.tune, mid: bow(t), low: t.low, drums: ride(t) }),
      wide: (t) => ({ name: says.wide, heat: 0.86, sings: "high", high: t.tune, horns: counter(rand, t.tune, t.way, modeOf(t.key), { meter }), mid: bow(t), low: t.low, drums: ride(t), kettle: strike(t.way) }),
      doubt: (t, n) => { const d = dark(t); return { name: n ? "doubt again" : "doubt", heat: 0.4, over: d.way, key: d.key, sings: n ? "pipe" : "high", [n ? "pipe" : "high"]: d.tune, harp: placed(t.figures.hand, d.way).filter((e) => e.at % 1 === 0), choir: n ? null : d.way }; },
      signal: (t) => ({ name: "a signal, and one far off", heat: 0.5, sings: "trumpets", trumpets: join(signal(t, 1), rest(3 * meter)), horns: join(rest(meter), signal(t, 1).loud(0.7), rest(2 * meter)), pipe: join(rest(2 * meter), signal(t, 1).loud(0.5), rest(meter)), low: shake(t.roots) }),
      storm: (t) => { const d = dark(t); return { name: says.storm, heat: 0.92, over: d.way, key: d.key, sings: "horns", high: shake(d.roots.octave(1)), horns: d.tune, trumpets: join(rest(6 * meter), wed(signal(t, 2), d.tune.skip(6 * meter))), mid: shake(d.way), low: d.roots, drums: storm, kettle: strike(d.way) }; },
      calm: (t) => ({ name: says.calm, heat: 0.38, sings: "pipe", pipe: scraps(t.tune, meter), high: t.roots.octave(1), harp: t.hand.filter((e) => e.at % 1 === 0) }),
      years: (t) => { const [here, there] = shared(t.tune, t.tune, meter); return { name: "years on the road", heat: 0.74, sings: "horns", horns: here, high: there, mid: bow(t), low: t.low, drums: ride(t), pace: [1, 1.06] }; },
      // The call as it was and as it is; and then the doubt, that was the same tune, under both.
      crown: (t) => {
        const { old, young, twice: way } = full, below = wed(doubts.at(-1).tune, old, young);
        return { name: `${says.crown}, and the call as it was`, heat: 1, over: way, key: day, sings: "trumpets", trumpets: join(old, young), high: join(young, old).octave(1), horns: join(beneath(old, way), below), choir: way.how({ open: [-1, -0.8, -0.3, 0, 0] }), mid: bow(t, way), low: placed(t.figures.low, way, { low: true }), drums: storm, kettle: strike(way).and(clash.loop(16 * meter).events), bells: every(way, 2) };
      },
      home: (t) => ({ name: says.home, heat: 0.36, sings: "pipe", over: full.way, pipe: closing(full), harp: placed(t.figures.hand, full.way), choir: full.way, pace: [1, 0.68] }),
    };
    return {
      meter, bpm,
      players: {
        horns: horn({ level: -3, octave: 3, ensemble: true }), trumpets: trumpet({ level: -6, octave: 4, ensemble: rand.chance(0.4) }),
        high: strings("violin", { level: -5, octave: 4, pan: 0.25 }), mid: strings("viola", { level: -7, octave: 3, pan: -0.25 }),
        low: strings("contrabass", { level: -4, octave: 2 }), pipe: PIPES[rand.pick("recorder", "flute", "ney", "shawm")](),
        drums: drums("hand", { level: -4, room: -8 }), kettle: drums("march", { level: -5, octave: 2, drums: false, press: 0 }),
        choir: choir({ level: -7, octave: 3 }), harp: harp({ level: -6, octave: 3 }), bells: tubular({ level: -10, octave: 4 }),
        keys: rand.pick(() => harpsichord({ level: -8, octave: 3 }), () => lute({ level: -4, octave: 3 }), () => organ("flute", { level: -8, octave: 4 }))(),
      },
      sections: chronicle(rand, { plan, life, scenes, meter, comes: (all) => guest.comes(all, { key, beats: meter }), ways: [own.calls, own.hole, own.breath, own.alone, (from, to) => to.heat > from.heat && leading(from, meter, { kettle: roll }), (from, to) => to.heat >= 0.9 && from.heat > 0.45 && leading(from, meter, { kettle: roll, high: true }, meter)], waits: { beat: { kettle: join(rest(meter), long("swell", 3 * meter - 2), rest(2)) } } }),
    };
  },
  // One old keyboard in a cold room, and one theme, let go on. At the end its layers lie on one another: as it was, as it was half way, as it is.
  vigil(rand, key, mode, guest) {
    const meter = rand.pick(4, 4, 3), T = meter === 3, bpm = rand.int(...(T ? [84, 104] : [70, 90]));
    const plan = planned(rand, { song: "in on far on? layers.16 =bare", in: "=snow.4 theme | theme | =snow.4 under", on: "floor | second | theme floor | floor second", far: "dream years+3 | under years+3 | dream under | under theme | years+3" }, { meter, bpm });
    const theme = air(rand, { meter, from: [1, 5, 3], top: 8 }).means("sings");
    const life = story(rand, {
      plan, lost: ["dream", "under"], tune: theme, meter, key, to: rand.pick("phrygian", "minor", "dorian", "mixolydian"), ages: rand.pick(["fifths", "plain", "full"], ["plain", "fifths", "sixths", "full"], ["fifths", "sixths", "plain"]),
      rules: rand.pick({ first: "worn mended five bare", then: "known lifted sequence water landini graced" }, { first: "twice sequence breath eased", then: "graced settled late landini lifted" }),
      low: treads(rand, meter), hand: fingers(rand, meter), beat: hits(T ? { bass: "X-------x---", snare: rand.pick("----x---x---", "----x-xxx-x-") } : { bass: "X-----------x-x-", snare: rand.pick("----X-------X---", "--------X-----xx", "----X--x----X-xx") }), taste: TASTES.legend,
    });
    const end = life.at(-1), full = crowned(rand, theme, end.tune, modeOf(end.key), meter, { taste: TASTES.legend }), own = ways(meter), toll = (t, way = t.way) => along(way, t.beat.only("bass")).roots();
    const scenes = {
      snow: (t) => ({ name: "snow", heat: 0.36, pad: t.way, wind: t.roots }),
      theme: (t, n) => (n ? { name: "the theme, by hand", heat: 0.4, sings: "box", box: t.tune, turn: t.hand } : { name: "the theme", heat: 0.48, sings: "lead", lead: t.tune, pad: t.way }),
      floor: (t) => ({ name: "it has a floor", heat: 0.66, sings: "lead", lead: t.tune, pad: t.way, low: t.low, turn: t.hand, kettle: toll(t) }),
      second: (t) => ({ name: "a second hand", heat: 0.76, sings: "brass", brass: t.tune, lead: counter(rand, t.tune, t.way, modeOf(t.key), { meter, up: true }), pad: t.way, low: t.low, kettle: toll(t) }),
      dream: (t) => ({ name: "under other stars", heat: 0.44, sings: "lead", lead: t.tune.octave(1).loud(0.8), pad: t.way, choir: t.way, low: t.roots }),
      under: (t) => ({ name: "under the floor", heat: 0.4, sings: "brass", brass: t.tune.octave(-1), wind: t.roots, box: t.hand.filter((e, i) => i % 3 === 0).octave(-1) }),
      years: (t) => ({ name: "winter after winter", heat: 0.62, sings: "lead", lead: t.tune, pad: t.way, low: t.low, turn: t.hand, kettle: toll(t) }),
      layers: (t) => {
        const { old, young, twice: way } = full, middle = wed(life[life.length >> 1].tune, old, young);
        return { name: "all its ages at once", heat: 1, over: way, key: rand.pick(t.key, transposed(t.key, 2)), sings: "lead", lead: join(old, old.octave(1).loud(0.65)), brass: young, box: join(rest(8 * meter), middle), choir: way.how({ open: [-1, -1, -0.4, 0, 0], apart: [0, 1, 1, 0, -0.5] }), pad: way, low: placed(t.figures.low, way, { low: true }), turn: placed(t.figures.hand, way), kettle: stack(toll(t, way), t.beat.only("snare").loop(16 * meter), hits({ cymbal: "X" }, 8 * meter).loop(16 * meter)), bell: every(way, 2) };
      },
      bare: () => ({ name: "one hand", heat: 0.36, sings: "box", over: full.way, box: closing(full), wind: roots(full.way), pace: [0.95, 0.65] }),
    };
    return {
      meter, bpm,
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
      sections: chronicle(rand, { plan, life, scenes, meter, comes: (all) => guest.comes(all, { key, beats: meter }), ways: [own.calls, own.hole, own.breath, (from, to) => to.heat > 0.6 && leading(from, meter, { kettle: stack(long("roll", meter), long("swell", meter)) })], waits: { beat: { kettle: join(rest(2 * meter), long("swell", 2 * meter - 2), rest(2)) } } }),
    };
  },
};
const MODES = { procession: ["minor", "dorian", "minor", "phrygian"], crypt: ["phrygian", "dorian", "minor", "hijaz"], hearth: ["dorian", "minor", "major", "mixolydian"], quest: ["minor", "minor", "dorian", "harmonic"], vigil: ["minor", "minor", "dorian", "phrygian"] };

export default function dungeonSynth(rand) {
  const kind = rand.pick(Object.keys(KINDS)), key = `${rand.pick("c", "d", "e", "f", "g", "a")} ${rand.pick(MODES[kind])}`;
  const guest = visitor(rand), { sections, players, ...made } = KINDS[kind](rand, key, modeOf(key), guest);
  return song({ title: NAMES.map((all) => rand.pick(all)).join(" "), kind, key, ...made, players: { ...players, ...guest.players }, master: { loud: 0, room: 4.2, dark: 0.45, size: 1.7, top: -2 } }, function* () { yield* sections; });
}
