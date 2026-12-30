// Black metal. One tune wears away under a wrist that never stops, and another
// grows. How it lives is in music/black-metal.js; here is who plays it. Each of the
// four kinds keeps something back till its greatest scene, and goes there its own way:
//
// raw           two guitars and a drummer, thin and cold, from key to key. Kept back: that there
//               is a floor. They stop; and the first riff comes at half its pace, on it.
// atmospheric   one storm. It comes nearer for as long as it lasts, and nothing on it changes, only
//               under it. Kept back: the great third. Then the tune is as it was, in the light.
// depressive    another tune is in the storm from its first bar. The rest wears away; it stops;
//               and that is heard alone. Kept back: that it is there. The same storm again: one hears it now;
//               and then the ground goes from under both.
// pagan         from fire to fire. Kept back: that people sing. Then they do, twice as broad as they play.
import { song, hits, inBars, join, notes, phrase, rest, stack } from "../music/index.js";
import { drummed, life, settled, skins, spelt, unheard } from "../music/black-metal.js";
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
  const { kind, nature, meter, bpm, key, tonic, mode, scenes: all } = life(rand), scenes = all.filter((s) => !s.silent);
  const raw = kind === "raw", night = kind === "atmospheric", sinks = kind === "depressive", pagan = kind === "pagan";
  const bar = inBars(meter), half = 4 * meter, whole = 8 * meter, at = TONICS.indexOf(tonic), high = at <= 5 ? 1 : 0;
  const figure = rand.pick([0, 2, 4, 3, 2, 1], [0, 1, 2, 4, 3, 2], [2, 0, 1, 4], [0, 2, 1, 4]), toll = notes`1:1`;

  // (In some somebody has a word to say: into the hole before the floor, or where the last note should have been.)
  const refuses = (raw || sinks) && rand.fork("word").chance(0.7);
  const arp = (w) => w.arp(1 / 2, figure), read = (line) => spelt(line, meter), howls = (sparse) => cries(rand, { meter, sparse });
  const deep = (w, how = rand.pick("held", "walk", "lilt")) => walks(w, how, { meter }), driven = (w) => picked(deep(w, "drive"), 2);
  // (In a storm the bass is of one wrist with the guitars, picked or not.)
  const storms = (w) => deep(w, "walk").means("storms");
  const strummed = (w, how) => w.struck(how.slice(0, 4 * meter)), beats = (p, runs = 1, plain) => drummed(p.beat, p.tune, meter, runs, plain);
  // Who only comes in half way through eight bars; and what gathers in the last bar of four.
  const later = (line) => join(rest(half), line.loop(whole).skip(half)), gathers = join(rest(3 * meter), hits({ rise: "x" }, meter));
  // What the tune has lost, from far off.
  const ghosts = (p) => read(p.lost), far = (p) => (p.lost.events.length ? ghosts(p) : arp(p.way));

  /** Everybody at once, for each eight bars as the tune is by then. In the one storm the drummer only says every sixteen bars that they are over. */
  const wave = (passes) => {
    const each = (f) => join(passes.map(f));
    return {
      over: each((p) => p.way), left: each((p) => picked(read(p.tune))), right: each((p) => picked(read(p.second))), drums: each((p, i) => beats(p, 2, night && i % 2 === 0)),
      ...(!raw && { chords: each((p) => spread(p.way)), bed: each((p) => p.way), bass: each((p, i) => (i % 2 ? storms(p.way) : driven(p.way))) }),
    };
  };
  /** Everybody once in so many `bars`, for so many beats; those who are there. */
  const ends = (name, long, how, who = ["left", "right", "chords", "bass"], bars = 2) => {
    const home = bar.chords("i | i"), [one, five, chords] = [bar.notes(`1:${long}`), bar.notes(`5:${long}`), fifths(home).take(long)].map((line) => line.lasting(bars * meter)), has = { left: one, right: five, chords, bass: one };
    return { name, bars, over: home, ...Object.fromEntries(who.map((w) => [w, has[w]])), drums: hits({ crash: "X", kick: "X", floor: "X" }, bars * meter), ...how };
  };
  /** Bars that a silence takes: the room rings on for some of it. */
  const hush = Math.max(2, Math.ceil(((raw ? 3.6 : 5) * bpm) / 60 / meter));

  // (Who is to be heard over an army, and least of all a piper, whose bag knows no soft, is not there where they sit: somebody plucks it.)
  const softly = (line) => (pagan ? { hand: read(line).means("speaks") } : { solo: read(line).means("aches") });

  const SCENES = {
    // ---- Nobody hits anything ----
    rain: ([p]) => ({ name: "rain", heat: 0.36, over: p.way, bed: p.way, clean: sinks ? read(p.tune) : arp(p.way), solo: !sinks && read(p.tune).means("aches") }),
    alone: ([p]) => (sinks
      // The storm has stopped, and this was in it.
      ? { name: "what was in it, alone", heat: 0.4, over: p.way, solo: read(p.tune).means("aches"), clean: join(rest(half), arp(p.way).skip(half)) }
      : { name: "one alone", heat: 0.38, over: p.way, ...softly(p.tune), clean: far(p) }),
    // What still stands, and what has fallen, from the other side of the valley.
    ruin: ([p]) => ({ name: "what still stands", heat: 0.38, over: p.way, ...softly(p.tune), clean: ghosts(p), bed: p.way, bell: toll.lasting(half) }),
    far: ([p]) => ({ name: "far off", heat: 0.34, pace: [0.95, 0.7], over: p.way, clean: arp(p.way), bed: p.way, bell: toll.lasting(2 * meter), sweep: { bed: [1, 0.4] } }),
    wind: ([p]) => ({ name: "wind", heat: 0.4, over: p.way, left: picked(read(p.tune).take(half)), sweep: { left: [0.35, 0.8] }, air: gathers }),
    cold: ([p]) => ({ name: "one guitar", heat: 0.4, over: p.way, left: picked(read(p.tune).take(half)), sweep: { left: [0.5, 0.75] }, air: gathers }),
    // One with a guitar, close by; another lays a hand on each chord once; and what is lost is out in the dark.
    fire: ([p]) => ({ name: "a fire", heat: 0.36, over: p.way, strum: strummed(p.way, "x---------------").loud(0.7), ...softly(p.tune), clean: ghosts(p).loud(0.6) }),
    gate: ([p]) => ({ name: "at the gate", heat: 0.5, over: p.way, clean: far(p), bed: p.way, drums: later(skins(p.tune, meter)), bell: toll.lasting(half) }),
    // The first tune once more, but for its last note. Somebody says why.
    no: ([p], bars) => {
      const line = read(p.tune).skip(whole - bars * meter), last = line.events.at(-1);
      return { name: refuses ? "no" : "it does not end", heat: 0.36, pace: [0.96, 0.8], over: p.way.skip(whole - bars * meter), clean: line.filter((e) => e !== last), whisper: refuses && phrase([{ ...last, dur: last.dur.over(2), degree: 5, oct: 0 }], line.len) };
    },

    // ---- They walk ----
    // (One guitar at one side, half shut, a bass and a drummer: the other side, the wall and the light are kept for the storm.)
    walk: ([p]) => ({ name: "the tune", heat: 0.52, over: p.way, left: picked(read(p.tune)), right: sinks && picked(read(p.second)).loud(0.7), sweep: { left: [0.7, 0.82], right: [0.6, 0.7] }, bass: deep(p.way), drums: beats(p) }),
    // The folk of it first; then they put down the strings they strummed, and one alone has the tune over the wall.
    dance: ([p]) => ({
      name: "the tune", heat: 0.52, over: p.way, left: join(read(p.tune).take(half), rest(half)), bass: deep(p.way, "lilt"), drums: beats(p), strum: join(p.way.struck("x-".repeat(meter)).loop(half), rest(half)),
      chords: later(strummed(fifths(p.way), "x---x-x-x---x-x-")), solo: later(read(p.tune)).loud(0.7).means("sings"),
    }),
    arms: ([p]) => ({ name: "under arms", heat: 0.58, over: p.way, left: read(p.tune), right: read(p.second), chords: later(fifths(p.way)), bass: deep(p.way, "held"), drums: join(skins(p.tune, meter).take(half), beats(p).skip(half)) }),
    climb: ([p]) => ({
      name: "nearer", heat: 0.7, over: p.way, left: picked(read(p.tune)), right: picked(read(p.second)), chords: p.way, bass: deep(p.way, "walk"), air: later(hits({ rise: "x" }, half)),
      drums: join(skins(p.tune, meter).take(7 * meter), hits({ snare: "xxxx" }).loop(meter)), sweep: { left: [0.6, 1], drums: [0.6, 1] },
    }),
    // One blow, and nobody.
    stop: () => ({ ...ends("they stop", 1, { heat: 0.8 }, raw ? ["left", "right"] : undefined, hush), whisper: raw && refuses && join(rest((hush - 1) * meter), notes`5:2`).lasting(hush * meter) }),

    // ---- They run ----
    storm: (passes) => ({ ...wave(passes), name: "all of them", heat: 0.92, voice: join(passes.map((_, i) => howls(i > 0))) }),
    // All on one string: the wall and the bass have the riff too, where there are any.
    hack: ([p]) => ({ name: "hacked", heat: 0.92, over: p.way, left: picked(read(p.tune)), right: picked(read(p.second)), ...(!raw && { chords: read(p.tune), bass: read(p.tune).octave(-1) }), drums: beats(p, 2), voice: howls() }),
    // One guitar, at its side, and the drummer: all the other had to say is a hole.
    lone: ([p]) => ({ name: "one against the drums", heat: 0.86, over: p.way, left: picked(read(p.tune)), drums: beats(p, 2), voice: howls(true) }),
    // Nobody's wrist moves: both guitars and the skins say the tune together, a blow a note, and let it ring.
    blows: ([p]) => ({ name: "a blow a note", heat: 0.88, over: p.way, left: read(p.tune), right: read(p.tune), drums: skins(p.tune, meter), voice: howls() }),
    // The wrist is as fast as it was; all else goes at half the pace, or two thirds.
    crawl: (passes) => ({ ...wave(passes), name: "under the wrist", heat: 0.9, pace: nature.slow, bass: join(passes.map((p) => storms(p.way))), drums: join(passes.map((p) => beats(p))), voice: howls(true) }),
    // It goes as it came.
    going: (passes) => ({ ...wave(passes), name: "it goes", heat: 0.8, chords: null, sweep: Object.fromEntries(["left", "right", "drums", "bass", "bed"].map((who) => [who, [0.95, 0.35]])) }),

    // ---- Where each of them was going ----
    // The first riff at half its pace, and under it what was never there: a wall, and an octave of bass. Then the drummer goes on as if nothing were slower.
    floor: ([p, fast]) => ({
      name: "the floor", heat: 1, pace: nature.slow, over: p.way, left: picked(read(p.tune)), right: join(picked(read(p.tune)).octave(-1), picked(read(p.second))), chords: read(p.tune), bass: read(p.tune).octave(-1).means("storms"),
      drums: join(beats(p), beats(fast, 2).fast(2).loop(whole)), voice: join(rest(whole), howls()),
    }),
    // It is the same storm, and the same tune, and the same home; and it is light.
    light: (passes) => { const [p] = passes, tune = read(p.tune); return { ...wave(passes), name: "the light", heat: 1, left: picked(join(tune, tune.octave(high))), solo: join(rest(whole), tune.means("sings")), clean: arp(p.way) }; },
    // The storm as it was at first; but one knows now what is in it, and somebody plays it out loud.
    again: (passes) => { const [p] = passes; return { ...wave(passes), name: "the same storm", heat: 1, solo: read(p.second).means("sings"), voice: join(rest(whole), howls(true)) }; },
    // Those who stood by sing it, twice as broad as it is played.
    hymn: (passes) => {
      const [p] = passes, slow = p.way.fast(1 / 2), tune = read(p.tune), broad = tune.fast(1 / 2).means("sings"), top = 48 + at + (12 * (Math.max(...tune.events.map((e) => e.degree)) - 1)) / 7, up = top <= 70 ? 1 : 0;
      const quick = (line) => join(...[0, 1].map((k) => picked(settled(line, slow.slice(k * whole, (k + 1) * whole)))));
      return { ...wave(passes), name: "they sing", heat: 1, over: slow, left: quick(tune), right: quick(read(p.second)), chords: spread(slow), bed: slow, bass: driven(slow), folk: stack(broad.octave(up - 1), broad.octave(up)), oath: broad.octave(-1), solo: join(rest(whole), broad.skip(whole)) };
    },
    ring: () => ends("it rings", 2 * meter, { heat: 0.7, pace: [1, 0.7] }),
    cut: () => ends("cut off", 1, { heat: 0.8 }),
  };

  // How near the one storm is by then: first only its hiss, then the bass, then the wall of it; and the light.
  const nears = scenes.filter((s) => night && ["WEAR", "RUIN", "GROW", "BACK"].includes(s.act)), long = nears.reduce((n, s) => n + s.bars, 0);
  const near = (scene, s) => {
    const k = nears.indexOf(s);
    if (k < 0) return scene;
    const came = nears.slice(0, k).reduce((n, x) => n + x.bars, 0) / long, comes = [came, came + s.bars / long].map((x) => 0.45 + 0.55 * x);
    return { ...scene, heat: 0.56 + 0.36 * came, bass: came > 0.2 && scene.bass, chords: came > 0.5 && scene.chords, bed: came > 0.35 && scene.bed, voice: came > 0.2 && scene.voice, sweep: Object.fromEntries(["left", "right", "drums"].map((who) => [who, comes])) };
  };
  // What is raw is nowhere at home: each scene is in another key, a third or a tritone off, until the floor.
  const roads = raw ? rand.fork("road").pick([0, 3, 6], [0, -4, 3], [0, 3, -4], [0, 6, 3]) : [0], runs = scenes.filter((s) => ["WEAR", "RUIN", "GROW"].includes(s.act));
  const strayed = (scene, s) => { const k = runs.indexOf(s); return k < 0 || !raw ? scene : { ...scene, key: `${TONICS[(at + roads[k % roads.length] + 12) % 12]} ${mode}` }; };
  // The first tune is never gone where they march, nor in the storm: where too little of it is heard the clean guitar, whatever it had, takes what nobody else has.
  const threaded = (scene, { word, act, passes: [{ first }] }) => {
    const least = act === "RUIN" ? 0.7 : 0.4, has = (...who) => who.map((w) => scene[w]).filter(Boolean), others = has("left", "right", "solo", "hand", "bass"), len = scene.bars * meter;
    if (!(pagan || night) || act === "HOME" || ["ring", "cut"].includes(word) || !unheard(first, [...others, ...has("clean")], len, meter, least)) return scene;
    return { ...scene, clean: read(unheard(first, others, len, meter, least)) };
  };
  const said = scenes.map((s) => Object.fromEntries(Object.entries(strayed(threaded(near({ bars: s.bars, ...SCENES[s.word](s.passes, s.bars) }, s), s), s)).filter(([, line]) => line)));

  const title = [OF, WHAT, WHERE].map((words) => rand.pick(words)).join(" ");
  // (Nobody sings where they are to sing at the end.)
  const bed = rand.pick(
    pagan ? strings("cello", { players: 4, level: -13, room: -4, octave: 3 }) : choir({ level: -13, room: -4, singers: 2 }), strings("viola", { players: 5, level: -13, room: -4, octave: 3 }), organ("principal", { level: -15, room: -4, octave: 3 }),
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
    ...(refuses && { whisper: witch({ level: -3, octave: 4, room: -5, words: ["no"], voiced: 0 }) }),
    bed,
    clean: clean({ level: -5, room: -5, octave: 3 }),
    solo,
    hand: nylon({ level: -5, room: -16, octave: 3 }),
    strum: steel({ level: -9, room: -12, octave: 3 }),
    oath: monks({ singers: 3, level: -7, room: -8, octave: 3 }),
    folk: choir({ level: -5, room: -7, octave: 3, singers: 2 }),
    bell: churchbell({ level: -12, room: -5 }),
    air: sweeps({ level: -10 }),
  };
  // (Only those who have something to do are there.)
  const players = Object.fromEntries(Object.entries(band).filter(([who]) => said.some((scene) => scene[who])));
  return song({ title, kind, meter, bpm, key, players, master: { loud: 0, room: ROOM[kind], dark: 0.3, size: 1.5, top: -3 } }, function* () { yield* said; });
}
