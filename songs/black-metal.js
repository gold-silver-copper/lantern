// Black metal. A tune picked as fast as a wrist goes; and the wrist never stops:
// it is the band under it that changes, from a blast to half its pace, to other
// chords, to a waltz. The other guitar has a line of its own, the bass goes
// somewhere, and who screams does it in phrases. Four kinds: raw, atmospheric,
// depressive, and one that marches.
import { song, hits, inBars, join, q, rest, notes, under, beneath, best, RHYTHMS, IN_THREE } from "../music/index.js";
import { apart, cries, kept, plaint, sour, told, walks } from "../music/heavy.js";
import {
  accordion, bass, cello, choir, churchbell, clean, drums, flute, gaida, guitar, monks, organ, piano, scream, steel, strings, sweeps, violin,
} from "../players/index.js";

/** `each` is how many bars a chord lasts on other ground, `slow` how fast a band goes under the wrist; a scene with a `?` is in one song of two. */
const KINDS = {
  // Cold and bare, two bars hacked at while they run.
  raw: {
    bpm: [176, 204], keys: ["minor", "phrygian", "harmonic"], meters: [4], rhythms: ["sung", "broad"],
    middle: 8, each: 1, room: 1.6, slow: 1 / 2,
    storms: ["hammer 8", "hammer 4 feet 4", "at_once 4 hammer 4", "feet 4 at_once 4", "hammer 6 half 2"],
    walk: ["skank 8", "dbeat 8", "dbeat 4 skank 4", "skank 6 toms 2"],
    plans: [
      "cold storm hack higher? stop crawl hack home cut",
      "bones hack storm crawl hack? higher stop storm home ring",
      "wind storm other? hack bones crawl storm higher? home cut",
      "cold hack storm stop hack? other crawl? home ring",
      "bones storm crawl hack stop? higher hack home crawl ring",
      "wind hack storm higher bones? hack crawl hack home cut",
    ],
  },
  // One long tune and hardly anything else; the night is very large.
  atmospheric: {
    bpm: [150, 172], keys: ["minor", "dorian", "minor"], meters: [4, 4, 3], rhythms: ["broad"],
    middle: 8, each: 2, room: 4, slow: 2 / 3,
    storms: ["hammer 8", "feet 8", "feet 4 hammer 4", "half 4 feet 4", "at_once 8"],
    walk: ["half 8", "sway 8", "sway 4 toms 4"],
    plans: [
      "rain walk storm astray? still worn climb home rain",
      "alone storm astray crawl? still climb? home far",
      "wind storm other? still walk astray higher? home rain",
      "rain climb storm crawl alone worn? storm home far",
      "still walk astray? other rain climb? storm home alone",
      "wind astray walk still storm crawl higher alone",
    ],
  },
  // It only ever sinks.
  depressive: {
    bpm: [84, 104], keys: ["minor", "harmonic", "phrygian"], meters: [4, 4, 3], rhythms: ["broad"],
    middle: 7, each: 1, room: 4.5, slow: 2 / 3,
    storms: ["double 8", "slow 4 double 4", "half 4 double 4"],
    walk: ["slow 8", "half 8", "slow 4 half 4"],
    plans: [
      "rain walk sink still sink storm rain",
      "rain walk sink alone sink? sink storm far",
      "alone sink rain sink other? storm far",
      "bones walk sink alone storm crawl? rain",
      "rain walk? sink storm still sink storm alone",
      "still walk other? rain sink storm crawl far",
    ],
  },
  // Three to a bar, and an army of them.
  pagan: {
    bpm: [138, 160], keys: ["dorian", "minor", "harmonic"], meters: [3, 3, 4], rhythms: ["sung"],
    middle: 8, each: 1, room: 2.6, slow: 2 / 3,
    storms: ["hammer 8", "feet 8", "skank 4 hammer 4", "sway 4 feet 4"],
    walk: ["sway 8", "skank 8", "sway 4 toms 4"],
    plans: [
      "gate dance storm sworn? fire climb home alone",
      "alone dance storm other? fire storm higher? home gate",
      "fire dance hack? storm sworn alone climb home cut",
      "gate storm dance crawl? fire hack? storm home fire",
      "wind dance storm alone sworn higher dance? home ring",
    ],
  },
};

/** Beats by who is meant, for a bar of four and for a bar of three. */
const BEATS = {
  4: {
    // Kick and snare by turns: the oldest blast.
    hammer: { kick: "x-x-x-x-x-x-x-x-", snare: "-x-x-x-x-x-x-x-x", ride: "x---x---x---x---" },
    // Both at once, under a hat.
    at_once: { kick: "x-x-x-x-x-x-x-x-", snare: "x-x-x-x-x-x-x-x-", hat: "-x-x-x-x-x-x-x-x" },
    // Feet at sixteenths, the snare on the beat.
    feet: { kick: "xxxxxxxxxxxxxxxx", snare: "----X-------X---", ride: "x-x-x-x-x-x-x-x-" },
    skank: { kick: "X-----x-X-----x-X-----x-X-x---x-", snare: "----X-------X---", hat: "x-x-x-x-x-x-x-x-" },
    dbeat: { kick: "X--x--x-X--x--x-", snare: "----X-------X--o", open: "x---x---x---x---" },
    sway: { kick: "X-----x---x-----X-----x-x-----x-", snare: "--------X--o--o-", ride: "x---x-x-x---x-x-" },
    half: { kick: "X-----x---x-----X---x-----x---x-", snare: "--------X-------", ride: "x---x---x---x---" },
    slow: { kick: "X---------x-----X-----x---x-----", snare: "--------X------o", open: "x---x---x---x---" },
    double: { kick: "x-x-x-x-x-x-x-x-x-x-x-x-xxxxxxxx", snare: "--------X-------", crash: "x---x---x---x---" },
    toms: { kick: "X---x---X---x---", tom: "x-xxx-x-x-xxx-xx", floor: "X-------X-------" },
    gate: { floor: "X-----x-X---x-x-", tom: "----x-------x---" },
  },
  3: {
    hammer: { kick: "x-x-x-x-x-x-", snare: "-x-x-x-x-x-x", ride: "x-----x-----" },
    at_once: { kick: "x-x-x-x-x-x-", snare: "x-x-x-x-x-x-", hat: "-x-x-x-x-x-x" },
    feet: { kick: "xxxxxxxxxxxx", snare: "------X-----", ride: "x---x---x---" },
    skank: { kick: "X---x-----x-", snare: "------X-----", hat: "x-x-x-x-x-x-" },
    dbeat: { kick: "X--x----x---", snare: "------X----o", open: "x-----x-----" },
    sway: { kick: "X---------x-X-----------", snare: "------------------X--o--", ride: "x---x-x-x---" },
    half: { kick: "X-------x---X---x-----x-", snare: "------------X-----------", ride: "x---x---x---" },
    slow: { kick: "X-----------x-------x---", snare: "------------X----------o", open: "x-----x-----" },
    double: { kick: "x-x-x-x-x-x-x-x-xxxxxxxx", snare: "------------X-----------", crash: "x-----x-----" },
    toms: { kick: "X-----X-----", tom: "x-xxx-x-xx-x", floor: "X-----------" },
    gate: { floor: "X---x-X-----", tom: "--------x-x-" },
  },
};
/** What a drummer says at the end of a beat. */
const RUNS = [
  hits({ snare: "xxxxX---" }),
  hits({ snare: "x-xxxx--", tom: "------x-", floor: "-------x", kick: "X---X---" }),
  hits({ tom: "xxxx----", floor: "----xxxX", kick: "x-x-x-x-" }),
  hits({ snare: "X--X--X-", crash: "X--X--X-", kick: "X--X--X-" }),
  hits({ snare: "xxxX" }),
  hits({ snare: "X-xx" }),
  hits({ tom: "xx--", floor: "--xx" }),
  hits({ snare: "xx----xx----", tom: "--xx----xx--", floor: "----xx----xX" }, 1 / 6),
  hits({ snare: "xxxxxxxx", kick: "x-x-x-x-" }),
  hits({ kick: "xxxx", china: "X---" }),
];

/** A line picked: every note again and again, down and up; the hand leans on the first of each beat. */
const picked = (line, n = 4) => line.with({ tone: "tremolo", wob: n, means: "storms" });
/** Each chord as a hand lies on it, in steps over its root: a fifth and an octave; or spread out, with the tenth. */
const laid = (...hand) => (way) => way.map((e) => ({ ...e, chord: hand.map((d) => e.chord[0] + d) }));
const fifths = laid(0, 4, 7), spread = laid(0, 4, 7, 9);
/** What is left of a tune when it has begun to be forgotten: bars that become one long note. */
const forgotten = (line, which, meter) => join(line.bars(meter).map((bar, i) => (which.includes(i) ? bar.map((e, k) => (k ? null : { ...e, dur: bar.len })) : bar)));

/** Two bars of raw riff: it leans on the step over home, and goes somewhere; then the same two pushed about. */
function riff(rand, meter) {
  const bar = (home) => {
    const out = [];
    let [degree, left] = [home, meter];
    while (left > 0) {
      const long = Math.min(left, rand.pick(1 / 2, 1 / 2, 1, 1, 3 / 2));
      out.push([degree, long]);
      left -= long;
      degree = rand.pick(home, home, home + 1, home + rand.pick(2, 3, -1, 5));
    }
    return out;
  };
  const [a, b] = best(60, () => [bar(1), bar(rand.pick(1, 6, 4))], ([a, b]) => {
    const again = a.some(([d], i) => i && d === a[i - 1][0]);
    return new Set([...a, ...b].map(([d]) => d)).size - Math.abs(a.length + b.length - 2 * meter) + (a[0][1] >= 1 ? 1 : 0) + (a.some(([d]) => d === 2) ? 1 : 0) - (again ? 1 : 0);
  });
  const up = (bar, steps) => bar.map(([d, long]) => [d + steps, long]);
  const answer = rand.pick([a, up(a, 1)], [b, up(a, 2)], [a, [[5, meter - 1], [2, 1]]]);
  return inBars(meter).notes([a, b, ...answer].map((bar) => bar.map(([d, long]) => `${d}:${q(long)}`).join(" ")).join(" | "));
}

const WAYS = [
  "i | i | VI | VII", "i | VI | iv | v", "i | III | VII | iv", "i | iv | VI | v", "i | v | VI | iv", "i | VII | VI | v", "i | VI | III | iv",
  "i | i | VI | VI | III | III | VII | VII", "i | i | iv | iv | VI | VI | v | v",
];
/** Who stands in for a chord where it has no true fifth, by its degree. */
const STANDS_IN = { 3: { III: "VI" }, 5: { v: "VII" }, 6: { VI: "iv" }, 7: { VII: "v" } };
const TONICS = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];
const [OF, WHAT, WHERE] = [
  "the a of under",
  "frozen nameless burnt moonless hollow ashen northern drowned wolfish blackened sleepless crownless bitter starless thorned",
  "throne forest winter procession wound steeple moor hour funeral lantern sky fjord crown silence psalm night grave mountain",
].map((words) => words.split(" "));

export default function blackMetal(rand) {
  const kind = rand.pick(Object.keys(KINDS)), k = KINDS[kind], raw = kind === "raw", sinks = kind === "depressive";
  const meter = rand.pick(k.meters), bar = inBars(meter), half = 4 * meter, whole = 8 * meter;
  const tonic = rand.pick("d", "e", "f", "f#", "g", "a", "c#"), mode = rand.pick(k.keys), key = `${tonic} ${mode}`, at = TONICS.indexOf(tonic);
  const rhythms = meter === 3 ? IN_THREE : RHYTHMS, sung = rhythms[rand.pick(k.rhythms)].filter(([first]) => first > 0);

  // The tune, what the others make of it, and the same tune over chords it did not have at first.
  const wrong = sour(key), instead = Object.assign({}, ...wrong.map((d) => STANDS_IN[d]));
  const way = bar.chords(rand.pick(WAYS).replace(/\w+/g, (chord) => instead[chord] ?? chord));
  const ground = (line, bars) => under(line, {
    each: bars * meter, meter,
    taste: { 7: rand.between(0, 0.8), 5: rand.between(0.2, 1.4), 6: rand.between(-0.6, 0.3), 4: rand.between(-0.3, 0.5), ...Object.fromEntries(wrong.map((d) => [d, 6])) },
  });
  const theme = plaint(rand, way, { rhythms: sung, middle: k.middle, meter, sighs: sinks ? 0.7 : 0.35 });
  const low = beneath(theme, way), against = apart(rand, theme, way, key, { meter }), astray = ground(theme, k.each);
  const second = plaint(rand.fork("second"), way, { rhythms: rhythms.broad, middle: k.middle - 2, meter }), far = ground(second, 2);
  const cut = riff(rand, meter), figure = rand.pick([0, 2, 4, 3, 2, 1], [0, 1, 2, 4, 3, 2], [2, 0, 1, 4], [0, 2, 1, 4]);
  const both = join(rand.shuffle([low, against])), high = at <= 5 ? 1 : 0, home = bar.chords("i | i");

  const arp = (w) => w.arp(1 / 2, figure), plays = (name) => hits(BEATS[meter][name]), toll = notes`1:1`;
  // "skank 6 toms 2": those beats for so many bars.
  const beat = (said) => kept(rand, RUNS, meter, ...[...said.matchAll(/(\w+) (\d)/g)].map(([, name, bars]) => [plays(name), Number(bars)]));
  const storm = (bars) => join(Array.from({ length: bars / 8 }, () => beat(rand.pick(k.storms)))), walk = () => beat(rand.pick(k.walk));
  const deep = (w, how = rand.pick("held", "walk", "lilt")) => walks(w, how, { meter }), driven = (w) => picked(deep(w, "drive"), 2);
  const howls = (sparse) => cries(rand, { meter, sparse });
  // Strummed so, for a bar.
  const strummed = (w, how) => w.struck(how.slice(0, 4 * meter));
  // Who only comes in half way through eight bars.
  const later = (line) => join(rest(half), line.loop(whole).skip(half));
  // (A long wave is eight bars, and the same eight with the other line beside them and a bass that walks.)
  const long = sinks && meter === 4 ? 8 : 16;
  const wave = (tune, line, w, bars = long) => ({
    bars, heat: 1, over: w, left: picked(tune), right: picked(line), chords: spread(w), bed: !raw && w,
    bass: bars === 16 ? join(driven(w).loop(whole), deep(w, "walk").loop(whole)) : driven(w),
  });

  // How often it has sunk, and forgotten a little more of itself.
  let sunk = 0;
  const SCENES = {
    // ---- Nobody hits anything ----
    rain: () => ({ name: "rain", bars: 8, heat: 0.36, over: way, clean: arp(way), bed: way, solo: rand.chance(0.4) && later(theme.means("aches")) }),
    alone: () => ({ name: "one alone", bars: 8, heat: 0.38, over: way, solo: theme.means("aches"), clean: arp(way) }),
    still: () => ({ name: "nobody", bars: 8, heat: 0.36, over: far, clean: arp(far), bed: far, bell: toll.lasting(half), voice: join(rest(3 * meter), notes`3:2@whisper`).lasting(whole) }),
    far: () => ({ name: "far off", heat: 0.34, pace: [0.95, 0.7], over: way, clean: arp(way), bed: way, bell: toll.lasting(2 * meter), sweep: { bed: [1, 0.4] } }),
    wind: () => ({ name: "wind", heat: 0.4, over: way, left: picked(theme.take(half)), sweep: { left: [0.35, 0.8] }, air: join(rest(3 * meter), hits({ rise: "x" }, meter)) }),
    cold: () => ({ name: "one guitar", heat: 0.4, left: picked(cut), sweep: { left: [0.5, 0.75] }, air: join(rest(3 * meter), hits({ rise: "x" }, meter)) }),
    // The bass, all by itself under the hats.
    bones: () => ({ name: "bones", heat: 0.4, over: way, bass: raw ? cut : deep(way, "walk"), drums: join(rest(2 * meter), hits({ hat: "x---" }).loop(meter), hits({ snare: "x-xx" }).loop(meter)) }),
    fire: () => ({ name: "a fire", bars: 8, heat: 0.4, over: far, strum: strummed(far, "x---x-x-x-x-x-x-"), solo: second.means("aches"), bed: rand.chance(0.5) && far }),

    // ---- They walk ----
    walk: () => ({ name: "the tune", bars: 8, heat: 0.78, over: way, left: picked(theme), right: rand.chance(0.5) && picked(against), chords: fifths(way), bass: deep(way), drums: walk(), bed: way }),
    gate: () => ({ name: "at the gate", bars: 8, heat: 0.5, over: way, clean: arp(way), bed: way, drums: later(plays("gate")), bell: toll.lasting(half) }),
    // The folk of it first; then they put down the strings they strummed, and the wall is under the tune.
    dance: () => ({
      name: "the tune", bars: 8, heat: 0.76, over: way, left: theme, bass: deep(way, "lilt"), drums: walk(), strum: join(way.struck("x-".repeat(meter)).loop(half), rest(half)),
      right: later(both), chords: later(strummed(fifths(way), "x---x-x-x---x-x-")), solo: later(theme).loud(0.8).means("sings"),
    }),
    sworn: () => ({ name: "sworn", bars: 8, heat: 0.82, over: far, left: second, right: beneath(second, far), chords: fifths(far), bass: deep(far, "held"), oath: second.octave(-1), drums: beat("toms 8") }),
    worn: () => ({ name: "worn to its bones", bars: 8, heat: 0.7, over: way, left: picked(forgotten(theme, [1, 2, 5, 6], meter)), chords: spread(way), bass: deep(way, "walk"), drums: beat("toms 8"), bed: way }),
    // A step lower, and a little more of it gone.
    sink: () => {
      const gone = [[2, 6], [1, 2, 5, 6], [0, 1, 2, 4, 5, 6]][sunk++], line = theme.up(-sunk), w = ground(line, 1);
      return {
        name: "a step lower", bars: 8, heat: 0.84 + 0.05 * sunk, over: w, left: picked(forgotten(line, gone, meter)), right: picked(beneath(line, w)),
        chords: fifths(w), bass: deep(w), drums: walk(), voice: howls(true), solo: sunk > 1 && line.means("aches"),
      };
    },
    climb: () => ({
      name: "nearer", bars: 8, heat: 0.75, over: far, left: picked(second), chords: far, bass: deep(far, "walk"), bed: far, air: later(hits({ rise: "x" }, half)),
      drums: join(plays("gate").loop(half), plays("toms").loop(3 * meter), hits({ snare: "xxxx" }).loop(meter)), sweep: { left: [0.6, 1], drums: [0.6, 1] },
    }),
    stop: () => ({ name: "a stop", heat: 0.6, over: way, chords: spread(way), bass: deep(way, "walk"), drums: join(hits({ crash: "X", kick: "X" }, meter), rest(meter), plays("gate"), plays("toms")) }),

    // ---- They run ----
    storm: () => ({ ...wave(theme, both, way, 16), name: "all of it", clean: sinks && join(rest(whole), arp(way).loop(whole)), drums: storm(16), voice: howls() }),
    // The same tune, and the ground under it has moved.
    astray: () => ({ ...wave(theme, beneath(theme, astray), astray), name: "over other ground", drums: storm(long), voice: howls(true) }),
    higher: () => ({ ...wave(theme, both, way), name: "torn higher", key: `${TONICS[Math.min(at + 3, 11)]} ${mode}`, bed: null, drums: storm(long), voice: howls() }),
    other: () => ({ ...wave(second, beneath(second, far), far), name: "elsewhere", heat: 0.92, drums: beat(rand.pick("feet 8", "half 4 feet 4", "toms 2 feet 6")) }),
    hack: () => ({ name: "hacked", bars: 8, heat: 1, left: picked(cut), right: picked(cut.up(4).octave(-1)), chords: cut, bass: cut, drums: beat(rand.pick("skank 8", "dbeat 8", "dbeat 4 feet 4", "skank 4 hammer 4")), voice: howls() }),
    // The wrist is as fast as it was; all else goes at half the pace, or two thirds.
    crawl: () => ({ ...wave(second, beneath(second, far), far, raw ? 8 : long), name: "under the wrist", heat: 0.95, pace: k.slow, bass: deep(far, "walk"), drums: beat("slow 8"), voice: howls(true) }),
    // From below, and then over everybody.
    home: () => ({
      ...wave(join(theme.octave(high - 1), theme.octave(high)), join(against, theme).octave(high - 1), way, 16), name: "home", bass: driven(way),
      clean: !raw && join(arp(way).loop(whole), rest(whole)), solo: !raw && join(rest(whole), theme.means("aches")), drums: storm(16), voice: join(howls(), howls(true)),
    }),

    ring: () => ends("it rings", 2 * meter, { heat: 0.7, pace: [1, 0.7] }),
    cut: () => ends("cut off", 1, { heat: 0.95 }),
  };
  /** Everybody once, for so many beats. */
  const ends = (name, beats, how) => {
    const [one, five, chords] = [bar.notes(`1:${beats}`), bar.notes(`5:${beats}`), fifths(home).take(beats)].map((line) => line.lasting(2 * meter));
    return { name, bars: 2, over: home, left: one, right: five, chords, bass: one, drums: hits({ crash: "X", kick: "X", floor: "X" }, 2 * meter), ...how };
  };
  const scenes = told(rand, k.plans, SCENES);

  const title = [OF, WHAT, WHERE].map((words) => rand.pick(words)).join(" ");
  const bed = rand.pick(
    choir({ level: -13, room: -4, singers: 2 }), strings("viola", { players: 5, level: -13, room: -4, octave: 3 }), organ("principal", { level: -15, room: -4, octave: 3 }),
  );
  const solo = kind === "pagan"
    ? rand.pick(violin({ level: -6, room: -9 }), flute({ level: -6, room: -9, octave: 4 }), gaida({ level: -9, room: -9, octave: 4 }), accordion({ level: -8, room: -9, octave: 4 }))
    : rand.pick(cello({ level: -6, room: -7, octave: 3 }), piano({ level: -7, room: -7, octave: 4 }), violin({ level: -8, room: -6, octave: 4 }), guitar("lead", { level: -8, room: -6 }));
  const band = {
    drums: drums("blast", { level: sinks ? -4 : -6, room: -12 }),
    left: guitar("black", { level: -5, pan: -0.75, octave: 3 }),
    right: guitar("black", { level: -5, pan: 0.75, octave: 3 }),
    chords: guitar("wall", { level: -4, octave: 2 }),
    bass: bass({ level: -7, grit: 0.5, octave: 2 }),
    voice: scream(sinks ? "howl" : "shriek", { level: -7, room: -6, echo: -12 }),
    bed,
    clean: clean({ level: -5, room: -5, octave: 3 }),
    solo,
    strum: steel({ level: -9, room: -12, octave: 3 }),
    oath: monks({ singers: 3, level: -8, room: -8, octave: 3 }),
    bell: churchbell({ level: -12, room: -5 }),
    air: sweeps({ level: -10 }),
  };
  // (Only those who have something to do are there.)
  const players = Object.fromEntries(Object.entries(band).filter(([who]) => scenes.some((scene) => scene[who])));
  return song({ title, kind, meter, bpm: rand.int(...k.bpm), key, players, master: { loud: 0, room: k.room, dark: 0.3, size: 1.5, top: -3 } }, function* () { yield* scenes; });
}
