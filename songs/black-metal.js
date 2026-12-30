// Black metal. One tune wears away under a wrist that never stops, until only a
// few notes stand; somebody far off plays those it has lost. Out of the ruin
// another grows, and at the end the two are heard together. How it lives is in
// music/black-metal.js; here is who plays it. Four kinds: raw, atmospheric,
// depressive, and one that marches. Where it comes home somebody comes to the whole band: under what is
// raw a floor, the first riff at half its pace; those who march sing; and what sinks has had the second tune in its storms all along.
import { song, hits, inBars, join, notes, rest, stack } from "../music/index.js";
import { drummed, life, skins, spelt, unheard } from "../music/black-metal.js";
import { cries, walks } from "../music/heavy.js";
import {
  accordion, bass, cello, choir, churchbell, clean, drums, flute, gaida, guitar, monks, nylon, organ, piano, scream, steel, strings, sweeps, violin, witch,
} from "../players/index.js";

/** How large the night is about each kind. */
const ROOM = { raw: 1.6, atmospheric: 4, depressive: 4.5, pagan: 2.6 };
const TONICS = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];
const [OF, WHAT, WHERE] = [
  "the a of under",
  "frozen nameless burnt moonless hollow ashen northern drowned wolfish blackened sleepless crownless bitter starless thorned",
  "throne forest winter procession wound steeple moor hour funeral lantern sky fjord crown silence psalm night grave mountain",
].map((words) => words.split(" "));

/** A line picked: every note again and again, down and up; the hand leans on the first of each beat. */
const picked = (line, n = 4) => line.with({ tone: "tremolo", wob: n, means: "storms" });
/** Each chord as a hand lies on it, in steps over its root: a fifth and an octave; or spread out, with the tenth. */
const laid = (...hand) => (way) => way.map((e) => ({ ...e, chord: hand.map((d) => e.chord[0] + d) }));
const fifths = laid(0, 4, 7), spread = laid(0, 4, 7, 9);

export default function blackMetal(rand) {
  const { kind, nature, meter, bpm, key, tonic, scenes } = life(rand), raw = kind === "raw", sinks = kind === "depressive", pagan = kind === "pagan";
  const bar = inBars(meter), half = 4 * meter, whole = 8 * meter, high = TONICS.indexOf(tonic) <= 5 ? 1 : 0, under = raw ? 0 : -1;
  const figure = rand.pick([0, 2, 4, 3, 2, 1], [0, 1, 2, 4, 3, 2], [2, 0, 1, 4], [0, 2, 1, 4]), toll = notes`1:1`;

  // (In some, when all stop, somebody whispers a word into the hole.)
  const refuses = rand.fork("word").chance(0.6), hole = (line) => (refuses ? join(line.take(meter), rest(meter), line.skip(2 * meter)) : line);
  const arp = (w) => w.arp(1 / 2, figure), read = (line) => spelt(line, meter), howls = (sparse) => cries(rand, { meter, sparse });
  const deep = (w, how = rand.pick("held", "walk", "lilt")) => walks(w, how, { meter }), driven = (w) => picked(deep(w, "drive"), 2);
  // (In a storm the bass is of one wrist with the guitars, picked or not.)
  const storms = (w) => deep(w, "walk").means("storms");
  const strummed = (w, how) => w.struck(how.slice(0, 4 * meter)), beats = (p, runs = 1) => drummed(p.beat, p.tune, meter, runs);
  // Who only comes in half way through eight bars; and what gathers in the last bar of four.
  const later = (line) => join(rest(half), line.loop(whole).skip(half)), gathers = join(rest(3 * meter), hits({ rise: "x" }, meter));
  // What the tune has lost, from far off.
  const ghosts = (p) => read(p.lost), far = (p) => (p.lost.events.length ? ghosts(p) : arp(p.way));
  /** Everybody at once, for each eight bars as the tune is by then. */
  const wave = (passes) => {
    const all = (f) => join(passes.map(f));
    return {
      heat: 1, over: all((p) => p.way), left: all((p) => picked(read(p.tune))), right: all((p) => picked(read(p.second))), chords: all((p) => spread(p.way)), bed: !raw && all((p) => p.way),
      bass: all((p, i) => (i % 2 ? storms(p.way) : driven(p.way))), drums: all((p) => beats(p, 2)), clean: !raw && passes.some((p) => p.lost.events.length) && all(ghosts),
    };
  };
  /** Everybody once, for so many beats. */
  const ends = (name, long, how) => {
    const home = bar.chords("i | i"), [one, five, chords] = [bar.notes(`1:${long}`), bar.notes(`5:${long}`), fifths(home).take(long)].map((line) => line.lasting(2 * meter));
    return { name, over: home, left: one, right: five, chords, bass: one, drums: hits({ crash: "X", kick: "X", floor: "X" }, 2 * meter), ...how };
  };

  // (Who is to be heard over an army, and least of all a piper, whose bag knows no soft, is not there where they sit: somebody plucks it.)
  const softly = (line) => (pagan ? { hand: read(line).means("speaks") } : { solo: read(line).means("aches") });

  const SCENES = {
    // ---- Nobody hits anything ----
    rain: ([p]) => ({ name: "rain", heat: 0.36, over: p.way, clean: arp(p.way), bed: p.way, solo: later(read(p.tune).means("aches")) }),
    alone: ([p]) => ({ name: "one alone", heat: 0.38, over: p.way, ...softly(p.tune), clean: far(p) }),
    // What still stands, and what has fallen, from the other side of the valley.
    ruin: ([p]) => ({ name: "what still stands", heat: 0.38, over: p.way, ...softly(p.tune), clean: ghosts(p), bed: p.way, bell: toll.lasting(half) }),
    far: ([p]) => ({ name: "far off", heat: 0.34, pace: [0.95, 0.7], over: p.way, clean: arp(p.way), bed: p.way, bell: toll.lasting(2 * meter), sweep: { bed: [1, 0.4] } }),
    wind: ([p]) => ({ name: "wind", heat: 0.4, over: p.way, left: picked(read(p.tune).take(half)), sweep: { left: [0.35, 0.8] }, air: gathers }),
    cold: ([p]) => ({ name: "one guitar", heat: 0.4, over: p.way, left: picked(read(p.tune).take(half)), sweep: { left: [0.5, 0.75] }, air: gathers }),
    // The bass, all by itself under the hats: it has not forgotten.
    bones: ([p]) => ({ name: "bones", heat: 0.4, over: p.way, bass: read(p.first).octave(under), drums: join(rest(2 * meter), hits({ hat: "x---" }).loop(meter), hits({ snare: "x-xx" }).loop(meter)) }),
    fire: ([p]) => ({ name: "a fire", heat: 0.36, over: p.way, strum: strummed(p.way, "x---------------").loud(0.7), ...softly(p.tune), clean: ghosts(p).loud(0.6) }),
    gate: ([p]) => ({ name: "at the gate", heat: 0.5, over: p.way, clean: far(p), bed: p.way, drums: later(skins(p.tune, meter)), bell: toll.lasting(half) }),

    // ---- They walk ----
    // (One guitar at one side, a wall, a bass and a drummer: the other side and the light come with the storm.)
    walk: ([p]) => ({ name: "the tune", heat: 0.52, over: p.way, left: picked(read(p.tune)), chords: spread(p.way), bass: deep(p.way), drums: beats(p), clean: p.lost.events.length > 0 && ghosts(p) }),
    // The folk of it first; then they put down the strings they strummed, and one alone has the tune over the wall.
    dance: ([p]) => ({
      name: "the tune", heat: 0.52, over: p.way, left: join(read(p.tune).take(half), rest(half)), bass: deep(p.way, "lilt"), drums: beats(p), strum: join(p.way.struck("x-".repeat(meter)).loop(half), rest(half)),
      chords: later(strummed(fifths(p.way), "x---x-x-x---x-x-")), solo: later(read(p.tune)).loud(0.7).means("sings"),
    }),
    sworn: ([p]) => ({ name: "sworn", heat: 0.56, over: p.way, left: read(p.tune), right: read(p.second), chords: later(fifths(p.way)), bass: deep(p.way, "held"), oath: read(p.tune).octave(-1), drums: join(skins(p.tune, meter).take(half), beats(p).skip(half)) }),
    climb: ([p]) => ({
      name: "nearer", heat: 0.75, over: p.way, left: picked(read(p.tune)), right: picked(read(p.second)), chords: p.way, bass: deep(p.way, "walk"), bed: p.way, air: later(hits({ rise: "x" }, half)),
      drums: join(skins(p.tune, meter).take(7 * meter), hits({ snare: "xxxx" }).loop(meter)), sweep: { left: [0.6, 1], drums: [0.6, 1] },
    }),
    stop: ([p]) => ({ name: "a stop", heat: 0.6, over: p.way, chords: hole(spread(p.way)), bass: hole(deep(p.way, "walk")), clean: hole(read(p.first).take(half)), whisper: refuses && join(rest(meter), notes`5:2`).lasting(whole), drums: join(hits({ crash: "X", kick: "X" }, meter), rest(meter), skins(p.tune, meter).skip(6 * meter)) }),

    // ---- They run ----
    storm: (all) => ({ ...wave(all), name: "all of it", voice: join(all.map((_, i) => howls(i > 0))) }),
    // All on one string: the wall and the bass have the riff too.
    hack: ([p]) => ({ name: "hacked", heat: 1, over: p.way, left: picked(read(p.tune)), right: picked(read(p.second)), chords: read(p.tune), bass: read(p.tune).octave(under), drums: beats(p, 2), voice: howls() }),
    // The wrist is as fast as it was; all else goes at half the pace, or two thirds.
    crawl: (all) => ({ ...wave(all), name: "under the wrist", heat: 0.95, pace: nature.slow, bass: join(all.map((p) => storms(p.way))), drums: join(all.map((p) => beats(p))), voice: howls(true) }),
    // The first tune whole, and what became of it at the other side; then higher, and one alone has the other over everybody. Those who march sing.
    home: (all) => {
      const [p] = all, [was, now] = [read(p.tune), read(p.second)];
      return {
        ...wave(all), name: "home", left: picked(join(was, was.octave(high))), clean: join(arp(p.way), rest(whole)), solo: join(rest(whole), now.means("aches")), voice: join(howls(), howls(true)),
        ...(pagan && { folk: stack(was.octave(-1), was).means("sings"), oath: was.octave(-1) }),
      };
    },
    // The first riff at half its pace, and everybody has it, an octave under it too. Then the drummer goes on as if nothing were slower.
    floor: ([p, quick]) => {
      const was = read(p.tune);
      return {
        name: "the floor", heat: 1, pace: nature.slow, over: p.way, left: picked(was), right: join(picked(was.octave(-1)), picked(read(p.second))), chords: was, bass: was.octave(-1).means("storms"),
        drums: join(beats(p), beats(quick, 2).fast(2).loop(whole)), voice: join(howls(true), howls()),
      };
    },
    ring: () => ends("it rings", 2 * meter, { heat: 0.7, pace: [1, 0.7] }),
    cut: () => ends("cut off", 1, { heat: 0.8 }),
  };
  // The first tune is never gone: where too little of it is heard the clean guitar, whatever it had, takes what nobody else has.
  const threaded = (scene, { word, act, bars, passes: [{ first }] }) => {
    const least = act === "RUIN" ? 0.7 : 0.4, has = (...who) => who.map((w) => scene[w]).filter(Boolean), others = has("left", "right", "solo", "hand", "bass");
    if (["ring", "cut"].includes(word) || !unheard(first, [...others, ...has("clean")], bars * meter, meter, least)) return scene;
    return { ...scene, clean: read(unheard(first, others, bars * meter, meter, least)) };
  };
  const said = scenes.map((s) => Object.fromEntries(Object.entries(threaded({ ...SCENES[s.word](s.passes), bars: s.bars }, s)).filter(([, line]) => line)));

  const title = [OF, WHAT, WHERE].map((words) => rand.pick(words)).join(" ");
  const bed = rand.pick(
    choir({ level: -13, room: -4, singers: 2 }), strings("viola", { players: 5, level: -13, room: -4, octave: 3 }), organ("principal", { level: -15, room: -4, octave: 3 }),
  );
  const solo = pagan
    ? rand.pick(violin({ level: -6, room: -9 }), flute({ level: -6, room: -9, octave: 4 }), gaida({ level: -9, room: -9, octave: 4 }), accordion({ level: -8, room: -9, octave: 4 }))
    : rand.pick(cello({ level: -6, room: -7, octave: 3 }), piano({ level: -7, room: -7, octave: 4 }), violin({ level: -8, room: -6, octave: 4 }), guitar("lead", { level: -8, room: -6 }));
  const band = {
    drums: drums("blast", { level: sinks ? -4 : -6, room: -12 }),
    left: guitar("black", { level: -5, pan: -0.75, octave: 3 }),
    right: guitar("black", { level: -5, pan: 0.75, octave: 3 }),
    chords: guitar("wall", { level: -4, octave: 2 }),
    bass: bass({ level: -7, grit: 0.5, octave: 2 }),
    voice: scream(sinks ? "howl" : "shriek", { level: -7, room: -6, echo: -12 }),
    ...(refuses && { whisper: witch({ level: -3, octave: 4, room: -5, words: ["no"], voiced: 0 }) }),
    bed,
    clean: clean({ level: -5, room: -5, octave: 3 }),
    solo,
    hand: nylon({ level: -5, room: -16, octave: 3 }),
    strum: steel({ level: -9, room: -12, octave: 3 }),
    oath: monks({ singers: 3, level: -11, room: -8, octave: 3 }),
    folk: choir({ level: -5, room: -7, octave: 3, singers: 2 }),
    bell: churchbell({ level: -12, room: -5 }),
    air: sweeps({ level: -10 }),
  };
  // (Only those who have something to do are there.)
  const players = Object.fromEntries(Object.entries(band).filter(([who]) => said.some((scene) => scene[who])));
  return song({ title, kind, meter, bpm, key, players, master: { loud: 0, room: ROOM[kind], dark: 0.3, size: 1.5, top: -3 } }, function* () { yield* said; });
}
