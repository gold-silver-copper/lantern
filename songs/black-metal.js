// Black metal. A tune picked as fast as a wrist goes; and the wrist never stops:
// it is the band under it that changes, from a blast to half its pace, to other
// chords, to a waltz. The other guitar has a line of its own, the bass goes
// somewhere, and who screams does it in phrases. Four kinds: raw, atmospheric,
// depressive, and one that marches.
import { song, hits, inBars, join, rest, notes, under, beneath, best, RHYTHMS, IN_THREE } from "../music/index.js";
import { apart, cries, kept, plaint, slurred, walks } from "../music/heavy.js";
import { accordion, bass, cello, choir, churchbell, clean, drums, flute, gaida, guitar, monks, organ, piano, scream, steel, strings, sweeps, violin } from "../players/index.js";

const KINDS = {
  // Cold and bare, two bars hacked at while they run.
  raw: {
    bpm: [176, 204], keys: ["minor", "phrygian", "harmonic"], meters: [4], rhythms: ["sung", "broad"], middle: 8, each: 1, room: 1.6, slow: 1 / 2,
    storms: ["hammer 8", "hammer 4 feet 4", "at_once 4 hammer 4", "feet 4 at_once 4", "hammer 6 half 2"], walk: ["skank 8", "dbeat 8", "dbeat 4 skank 4", "skank 6 toms 2"],
    plans: ["cold storm hack higher? stop crawl hack home cut", "bones hack storm crawl hack? higher stop storm home ring", "wind storm other? hack bones crawl storm higher? home cut", "cold hack storm stop hack? other crawl? home ring", "bones storm crawl hack stop? higher hack home crawl ring", "wind hack storm higher bones? hack crawl hack home cut"],
  },
  // One long tune and hardly anything else; the night is very large.
  atmospheric: {
    bpm: [150, 172], keys: ["minor", "dorian", "minor"], meters: [4, 4, 3], rhythms: ["broad"], middle: 8, each: 2, room: 4, slow: 2 / 3,
    storms: ["hammer 8", "feet 8", "feet 4 hammer 4", "half 4 feet 4", "at_once 8"], walk: ["half 8", "sway 8", "sway 4 toms 4"],
    plans: ["rain walk storm astray? still worn climb home rain", "alone storm astray crawl? still climb? home far", "wind storm other? still walk astray higher? home rain", "rain climb storm crawl alone worn? storm home far", "still walk astray? other rain climb? storm home alone", "wind astray walk still storm crawl higher alone"],
  },
  // It only ever sinks.
  depressive: {
    bpm: [84, 104], keys: ["minor", "harmonic", "phrygian"], meters: [4, 4, 3], rhythms: ["broad"], middle: 7, each: 1, room: 4.5, slow: 2 / 3,
    storms: ["double 8", "slow 4 double 4", "half 4 double 4"], walk: ["slow 8", "half 8", "slow 4 half 4"],
    plans: ["rain walk sink still sink storm rain", "rain walk sink alone sink? sink storm far", "alone sink rain sink other? storm far", "bones walk sink alone storm crawl? rain", "rain walk? sink storm still sink storm alone", "still walk other? rain sink storm crawl far"],
  },
  // Three to a bar, and an army of them.
  pagan: {
    bpm: [138, 160], keys: ["dorian", "minor", "harmonic"], meters: [3, 3, 4], rhythms: ["sung"], middle: 8, each: 1, room: 2.6, slow: 2 / 3,
    storms: ["hammer 8", "feet 8", "skank 4 hammer 4", "sway 4 feet 4"], walk: ["sway 8", "skank 8", "sway 4 toms 4"],
    plans: ["gate dance storm sworn? fire climb home alone", "alone dance storm other? fire storm higher? home gate", "fire dance hack? storm sworn alone climb home cut", "gate storm dance crawl? fire hack? storm home fire", "wind dance storm alone sworn higher dance? home ring"],
  },
};

/** Beats by who is meant, for a bar of four and for a bar of three. */
const BEATS = {
  4: {
    // Kick and snare by turns, the oldest blast; both at once, under a hat; feet at sixteenths, the snare on the beat.
    hammer: hits({ kick: "x-x-x-x-x-x-x-x-", snare: "-x-x-x-x-x-x-x-x", ride: "x---x---x---x---" }), at_once: hits({ kick: "x-x-x-x-x-x-x-x-", snare: "x-x-x-x-x-x-x-x-", hat: "-x-x-x-x-x-x-x-x" }), feet: hits({ kick: "xxxxxxxxxxxxxxxx", snare: "----X-------X---", ride: "x-x-x-x-x-x-x-x-" }),
    skank: hits({ kick: "X-----x-X-----x-X-----x-X-x---x-", snare: "----X-------X---", hat: "x-x-x-x-x-x-x-x-" }), dbeat: hits({ kick: "X--x--x-X--x--x-", snare: "----X-------X--o", open: "x---x---x---x---" }), sway: hits({ kick: "X-----x---x-----X-----x-x-----x-", snare: "--------X--o--o-", ride: "x---x-x-x---x-x-" }),
    half: hits({ kick: "X-----x---x-----X---x-----x---x-", snare: "--------X-------", ride: "x---x---x---x---" }), slow: hits({ kick: "X---------x-----X-----x---x-----", snare: "--------X------o", open: "x---x---x---x---" }), double: hits({ kick: "x-x-x-x-x-x-x-x-x-x-x-x-xxxxxxxx", snare: "--------X-------", crash: "x---x---x---x---" }),
    toms: hits({ kick: "X---x---X---x---", tom: "x-xxx-x-x-xxx-xx", floor: "X-------X-------" }), gate: hits({ floor: "X-----x-X---x-x-", tom: "----x-------x---" }),
  },
  3: {
    hammer: hits({ kick: "x-x-x-x-x-x-", snare: "-x-x-x-x-x-x", ride: "x-----x-----" }), at_once: hits({ kick: "x-x-x-x-x-x-", snare: "x-x-x-x-x-x-", hat: "-x-x-x-x-x-x" }), feet: hits({ kick: "xxxxxxxxxxxx", snare: "------X-----", ride: "x---x---x---" }),
    skank: hits({ kick: "X---x-----x-", snare: "------X-----", hat: "x-x-x-x-x-x-" }), dbeat: hits({ kick: "X--x----x---", snare: "------X----o", open: "x-----x-----" }), sway: hits({ kick: "X---------x-X-----------", snare: "------------------X--o--", ride: "x---x-x-x---" }),
    half: hits({ kick: "X-------x---X---x-----x-", snare: "------------X-----------", ride: "x---x---x---" }), slow: hits({ kick: "X-----------x-------x---", snare: "------------X----------o", open: "x-----x-----" }), double: hits({ kick: "x-x-x-x-x-x-x-x-xxxxxxxx", snare: "------------X-----------", crash: "x-----x-----" }),
    toms: hits({ kick: "X-----X-----", tom: "x-xxx-x-xx-x", floor: "X-----------" }), gate: hits({ floor: "X---x-X-----", tom: "--------x-x-" }),
  },
};
const RUNS = [hits({ snare: "xxxxX---" }), hits({ snare: "x-xxxx--", tom: "------x-", floor: "-------x", kick: "X---X---" }), hits({ tom: "xxxx----", floor: "----xxxX", kick: "x-x-x-x-" }), hits({ snare: "X--X--X-", crash: "X--X--X-", kick: "X--X--X-" }), hits({ snare: "xxxX" }), hits({ snare: "X-xx" }), hits({ tom: "xx--", floor: "--xx" }), hits({ snare: "xx----xx----", tom: "--xx----xx--", floor: "----xx----xX" }, 1 / 6), hits({ snare: "xxxxxxxx", kick: "x-x-x-x-" }), hits({ kick: "xxxx", china: "X---" })];

/** A line picked: every note again and again, down and up; the hand leans on the first of each beat. */
const picked = (line, n = 4) => line.map((e) => ({ ...e, tone: "tremolo", wob: n }));
/** Each chord as a fifth and an octave of its root, the way a hand lies; or spread out: root, fifth, octave and tenth. */
const [fifths, spread] = [[0, 4, 7], [0, 4, 7, 9]].map((hand) => (way) => way.map((e) => ({ ...e, chord: hand.map((d) => e.chord[0] + d) })));
/** What is left of a tune when it has begun to be forgotten: bars that become one long note. */
const forgotten = (line, which, meter) => join(line.bars(meter).map((bar, i) => (which.includes(i) && bar.events.length ? bar.map((e, k) => (k ? null : { ...e, dur: bar.len })) : bar)));

/** Two bars of raw riff: it leans on the step over home, and goes somewhere; then the same two pushed about. */
function riff(rand, meter) {
  const bar = (home) => { let [d, left] = [home, meter]; const out = []; while (left > 0) { const n = Math.min(left, rand.pick(1 / 2, 1 / 2, 1, 1, 3 / 2)); out.push([d, n]); left -= n; d = rand.pick(home, home, home + 1, home + rand.pick(2, 3, -1, 5)); } return out; };
  const [a, b] = best(60, () => [bar(1), bar(rand.pick(1, 6, 4))], ([a, b]) => new Set([...a, ...b].map(([d]) => d)).size - Math.abs(a.length + b.length - 2 * meter) + (a[0][1] >= 1 ? 1 : 0) + (a.some(([d]) => d === 2) ? 1 : 0) - (a.some(([d], i) => i && d === a[i - 1][0]) ? 1 : 0));
  const text = (r) => r.map((x) => x.map(([d, n]) => `${d}:${n % 1 ? `${n * 2}/2` : n}`).join(" ")).join(" | ");
  return inBars(meter).notes(`${text([a, b])} | ${text(rand.pick([a, a.map(([d, n]) => [d + 1, n])], [b, a.map(([d, n]) => [d + 2, n])], [a, [[5, meter - 1], [2, 1]]]))}`);
}

/** The chords of a mode that have no true fifth, and who stands in for them: a hand laid on those is only sour. */
const SOUR = { minor: {}, phrygian: { v: "VII" }, dorian: { VI: "iv" }, harmonic: { III: "VI", VII: "v" } };
const TONICS = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];

export default function blackMetal(rand) {
  const kind = rand.pick("raw", "atmospheric", "depressive", "pagan"), k = KINDS[kind], meter = rand.pick(k.meters), bar = inBars(meter);
  const [tonic, mode] = [rand.pick("d", "e", "f", "f#", "g", "a", "c#"), rand.pick(k.keys)], key = `${tonic} ${mode}`, at = TONICS.indexOf(tonic);
  const rhythms = rand.pick(k.rhythms), sung = meter === 3 ? IN_THREE[rhythms] : RHYTHMS[rhythms].filter((r) => r[0] > 0), taste = () => ({ 7: rand.between(0, 0.8), 5: rand.between(0.2, 1.4), 6: rand.between(-0.6, 0.3), 4: rand.between(-0.3, 0.5), ...{ minor: { 2: 6 }, phrygian: { 5: 6 }, dorian: { 6: 6 }, harmonic: { 2: 6, 3: 6, 7: 6 } }[mode] });

  // The tune, what the others make of it, and the same tune over chords it did not have at first.
  const way = bar.chords(rand.pick("i | i | VI | VII", "i | VI | iv | v", "i | III | VII | iv", "i | iv | VI | v", "i | v | VI | iv", "i | VII | VI | v", "i | VI | III | iv", "i | i | VI | VI | III | III | VII | VII", "i | i | iv | iv | VI | VI | v | v").replace(/\w+/g, (word) => SOUR[mode][word] ?? word));
  const theme = plaint(rand, way, { rhythms: sung, middle: k.middle, meter, sighs: kind === "depressive" ? 0.7 : 0.35 });
  const low = beneath(theme, way), against = apart(rand, theme, way, key, { meter }), astray = under(theme, { each: k.each * meter, meter, taste: taste() });
  const second = plaint(rand.fork("second"), way, { rhythms: meter === 3 ? IN_THREE.broad : RHYTHMS.broad, middle: k.middle - 2, meter }), far = under(second, { each: 2 * meter, meter, taste: taste() });
  const cut = riff(rand, meter), figure = rand.pick([0, 2, 4, 3, 2, 1], [0, 1, 2, 4, 3, 2], [2, 0, 1, 4], [0, 2, 1, 4]), arp = (w) => w.arp(1 / 2, figure);
  const both = join(rand.shuffle([low, against])), high = at <= 5 ? 1 : 0;

  const beat = (said) => kept(rand, RUNS, meter, ...said.split(" ").reduce((all, x, i, words) => (i % 2 ? [...all, [BEATS[meter][words[i - 1]], Number(x)]] : all), []));
  const storm = (bars) => join(Array.from({ length: bars / 8 }, () => beat(rand.pick(k.storms)))), walk = () => beat(rand.pick(k.walk)), scream_ = (sparse) => cries(rand, { meter, sparse });
  const deep = (w, how = rand.pick("held", "walk", "lilt")) => walks(w, how, { meter }), driven = (w) => picked(deep(w, "drive"), 2);
  // (A long wave is eight bars, and the same eight with the other line beside them and a bass that walks.)
  const long = kind !== "depressive" || meter === 3 ? 16 : 8, bare = kind === "raw";
  const wave = (tune, line, w, bars = long) => ({ bars, heat: 1, over: w, left: picked(tune), right: picked(line), chords: spread(w), bass: bars === 16 ? join(driven(w).loop(8 * meter), deep(w, "walk").loop(8 * meter)) : driven(w), bed: bare ? null : w });
  // Who only comes in half way through eight bars.
  const later = (line) => join(rest(4 * meter), line.loop(8 * meter).skip(4 * meter));
  const roll = (line) => line.take(4 * meter), swell = join(rest(3 * meter), hits({ rise: "x" }, meter)), blow = hits({ crash: "X", kick: "X", floor: "X" }, 2 * meter), home = bar.chords("i | i");

  // How often it has sunk, and forgotten a little more of itself.
  let sunk = 0;
  const SCENES = {
    // ---- Nobody hits anything ----
    rain: () => ({ name: "rain", bars: 8, heat: 0.36, over: way, clean: arp(way), bed: way, solo: rand.chance(0.4) ? join(rest(4 * meter), slurred(theme).skip(4 * meter)) : null }),
    alone: () => ({ name: "one alone", bars: 8, heat: 0.38, over: way, solo: slurred(theme), clean: arp(way) }),
    still: () => ({ name: "nobody", bars: 8, heat: 0.36, over: far, clean: arp(far), bed: far, bell: bar.notes("1:1").lasting(4 * meter), voice: join(rest(3 * meter), notes`3:2@whisper`).lasting(8 * meter) }),
    far: () => ({ name: "far off", heat: 0.34, pace: [0.95, 0.7], over: way, clean: arp(way), bed: way, bell: notes`1:1`.lasting(2 * meter), sweep: { bed: [1, 0.4] } }),
    wind: () => ({ name: "wind", heat: 0.4, over: way, left: picked(roll(theme)), sweep: { left: [0.35, 0.8] }, air: swell }),
    cold: () => ({ name: "one guitar", heat: 0.4, left: picked(cut), sweep: { left: [0.5, 0.75] }, air: swell }),
    // The bass, all by itself under the hats.
    bones: () => ({ name: "bones", heat: 0.4, over: way, bass: bare ? cut : deep(way, "walk"), drums: join(rest(2 * meter), hits({ hat: "x---" }).loop(meter), hits({ snare: "x-xx" }).loop(meter)) }),
    fire: () => ({ name: "a fire", bars: 8, heat: 0.4, over: far, strum: far.struck(meter === 3 ? "x---x-x-x-x-" : "x---x-x-x-x-x-x-"), solo: slurred(second), bed: rand.chance(0.5) ? far : null }),

    // ---- They walk ----
    walk: () => ({ name: "the tune", bars: 8, heat: 0.78, over: way, left: picked(theme), right: rand.chance(0.5) ? picked(against) : null, chords: fifths(way), bass: deep(way), drums: walk(), bed: way }),
    gate: () => ({ name: "at the gate", bars: 8, heat: 0.5, over: way, clean: arp(way), bed: way, drums: join(rest(4 * meter), BEATS[meter].gate.loop(4 * meter)), bell: notes`1:1`.lasting(4 * meter) }),
    // The folk of it first; then they put down the strings they strummed, and the wall is under the tune.
    dance: () => ({ name: "the tune", bars: 8, heat: 0.76, over: way, left: theme, right: later(both), chords: later(fifths(way).struck(meter === 3 ? "x---x-x-x---" : "x---x-x-x---x-x-")), bass: deep(way, "lilt"), solo: later(theme).loud(0.8), strum: join(way.struck(meter === 3 ? "x-x-x-" : "x-x-x-x-").loop(4 * meter), rest(4 * meter)), drums: walk() }),
    sworn: () => ({ name: "sworn", bars: 8, heat: 0.82, over: far, left: second, right: beneath(second, far), chords: fifths(far), bass: deep(far, "held"), oath: second.octave(-1), drums: beat("toms 8") }),
    worn: () => ({ name: "worn to its bones", bars: 8, heat: 0.7, over: way, left: picked(forgotten(theme, [1, 2, 5, 6], meter)), chords: spread(way), bass: deep(way, "walk"), drums: beat("toms 8"), bed: way }),
    // A step lower, and a little more of it gone.
    sink: () => { const line = theme.up(-++sunk), w = under(line, { each: meter, meter, taste: taste() }); return { name: "a step lower", bars: 8, heat: 0.84 + 0.05 * sunk, over: w, left: picked(forgotten(line, [[2, 6], [1, 2, 5, 6], [0, 1, 2, 4, 5, 6]][sunk - 1], meter)), right: picked(beneath(line, w)), chords: fifths(w), bass: deep(w), drums: walk(), voice: scream_(true), solo: sunk > 1 ? slurred(theme.up(-sunk)) : null }; },
    climb: () => ({ name: "nearer", bars: 8, heat: 0.75, over: far, left: picked(second), chords: far, bass: deep(far, "walk"), drums: join(BEATS[meter].gate.loop(4 * meter), BEATS[meter].toms.loop(3 * meter), hits({ snare: "xxxx" }).loop(meter)), sweep: { left: [0.6, 1], drums: [0.6, 1] }, air: join(rest(4 * meter), hits({ rise: "x" }, 4 * meter)), bed: far }),
    stop: () => ({ name: "a stop", heat: 0.6, over: way, chords: spread(way), bass: deep(way, "walk"), drums: join(hits({ crash: "X", kick: "X" }, meter), rest(meter), BEATS[meter].gate, BEATS[meter].toms) }),

    // ---- They run ----
    storm: () => ({ ...wave(theme, both, way, 16), name: "all of it", clean: kind === "depressive" ? join(rest(8 * meter), arp(way).loop(8 * meter)) : null, drums: storm(16), voice: scream_() }),
    // The same tune, and the ground under it has moved.
    astray: () => ({ ...wave(theme, beneath(theme, astray), astray), name: "over other ground", drums: storm(long), voice: scream_(true) }),
    higher: () => ({ ...wave(theme, both, way), name: "torn higher", key: `${TONICS[Math.min(at + 3, 11)]} ${mode}`, bed: null, drums: storm(long), voice: scream_() }),
    other: () => ({ ...wave(second, beneath(second, far), far), name: "elsewhere", heat: 0.92, drums: beat(rand.pick("feet 8", "half 4 feet 4", "toms 2 feet 6")) }),
    hack: () => ({ name: "hacked", bars: 8, heat: 1, left: picked(cut), right: picked(cut.up(4).octave(-1)), chords: cut.octave(0), bass: cut, drums: beat(rand.pick("skank 8", "dbeat 8", "dbeat 4 feet 4", "skank 4 hammer 4")), voice: scream_() }),
    // The wrist is as fast as it was; all else goes at half the pace, or two thirds.
    crawl: () => ({ ...wave(second, beneath(second, far), far, bare ? 8 : long), name: "under the wrist", heat: 0.95, pace: k.slow, bass: deep(far, "walk"), drums: beat("slow 8"), voice: scream_(true) }),
    // From below, and then over everybody.
    home: () => ({ ...wave(join(theme.octave(high - 1), theme.octave(high)), join(against.octave(high - 1), theme.octave(high - 1)), way, 16), name: "home", bass: driven(way), clean: bare ? null : join(arp(way).loop(8 * meter), rest(8 * meter)), solo: bare ? null : join(rest(8 * meter), slurred(theme)), drums: storm(16), voice: join(scream_(), scream_(true)) }),

    ring: () => ({ name: "it rings", bars: 2, heat: 0.7, pace: [1, 0.7], over: home, left: bar.notes(`1:${2 * meter}`), right: bar.notes(`5:${2 * meter}`), chords: fifths(home), bass: bar.notes(`1:${2 * meter}`), drums: blow }),
    cut: () => ({ name: "cut off", bars: 2, heat: 0.95, over: home, left: notes`1:1`.lasting(2 * meter), right: notes`5:1`.lasting(2 * meter), chords: fifths(home).map((e) => (e.at.n ? null : { ...e, dur: home.len.over(2 * meter) })), bass: notes`1:1`.lasting(2 * meter), drums: blow }),
  };
  const plan = rand.pick(k.plans).split(" ").filter((word) => !word.endsWith("?") || rand.chance(0.5)).map((word) => word.replace("?", ""));
  const said = plan.map((word) => Object.fromEntries(Object.entries({ bars: 4, ...SCENES[word]() }).filter(([, line]) => line)));

  const title = `${rand.pick("the", "a", "of", "under")} ${rand.pick("frozen", "nameless", "burnt", "moonless", "hollow", "ashen", "northern", "drowned", "wolfish", "blackened", "sleepless", "crownless", "bitter", "starless", "thorned")} ${rand.pick("throne", "forest", "winter", "procession", "wound", "steeple", "moor", "hour", "funeral", "lantern", "sky", "fjord", "crown", "silence", "psalm", "night", "grave", "mountain")}`;
  const all = {
    drums: drums("blast", { level: kind === "depressive" ? -4 : -6, room: -12 }),
    left: guitar("black", { level: -5, pan: -0.75, octave: 3 }),
    right: guitar("black", { level: -5, pan: 0.75, octave: 3 }),
    chords: guitar("wall", { level: -4, octave: 2 }),
    bass: bass({ level: -7, grit: 0.5, octave: 2 }),
    voice: scream(kind === "depressive" ? "howl" : "shriek", { level: -7, room: -6, echo: -12 }),
    bed: rand.pick([choir({ level: -13, room: -4, singers: 2 }), strings("viola", { players: 5, level: -13, room: -4, octave: 3 }), organ("principal", { level: -15, room: -4, octave: 3 })]),
    clean: clean({ level: -5, room: -5, octave: 3 }),
    solo: kind === "pagan" ? rand.pick([violin({ level: -6, room: -9 }), flute({ level: -6, room: -9, octave: 4 }), gaida({ level: -9, room: -9, octave: 4 }), accordion({ level: -8, room: -9, octave: 4 })]) : rand.pick([cello({ level: -6, room: -7, octave: 3 }), piano({ level: -7, room: -7, octave: 4 }), violin({ level: -8, room: -6, octave: 4 })]),
    strum: steel({ level: -9, room: -12, octave: 3 }),
    oath: monks({ singers: 3, level: -8, room: -8, octave: 3 }),
    bell: churchbell({ level: -12, room: -5 }),
    air: sweeps({ level: -10 }),
  };
  // (Only those who have something to do are there.)
  const players = Object.fromEntries(Object.entries(all).filter(([who]) => said.some((scene) => scene[who])));
  return song({ title, kind, meter, bpm: rand.int(...k.bpm), key, players, master: { loud: 0, room: k.room, dark: 0.3, size: 1.5, top: -3 } }, function* () { yield* said; });
}
