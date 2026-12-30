// Trap. Three notes one hums an hour later, and what becomes of them. They, the
// 808, the hats, a knock and the chords are programs that rewrite each other from
// scene to scene (music/trap.js). In the middle the beat switches: the programs
// stay, and what they are about is another thing. Then all comes home: half of it is
// as it was and half as it came to be, and once the two sides are heard together.
import { best, hits, join, kicked, made, notes, readKey, rest, song, stack, tape } from "../music/index.js";
import { ROLL, back, closing, into, leave, staged, swell, under808, wait } from "../music/club.js";
import { JUDGES, TRAP, band, beaten, hummed, quoting, rubs, together } from "../music/trap.js";
import { saysFirst } from "../music/words.js";
import { growing, ownSeed } from "../music/rules.js";
import { mod } from "../music/time.js";
import { bell, clean, drums, epiano, flute, guitar, harp, haze, lead, monks, musicbox, piano, pluck, shout, strings, sub808, supersaw, sweeps, talkbox, tonewheels, vibraphone, voice } from "../players/index.js";

/** How a song may go: a word that is written here is what it may be, any other is a scene; a number is its bars. */
const FORM = {
  song: ["opens says rises breaks switch returns gone"],
  opens: ["door hook", "cold hook", "cold verse hook", "door4 hook", "door verse hook"],
  says: ["verse hook", "hook4 verse", "verse all", "verse4 all verse4", "hook verse4"],
  rises: ["climb rush all", "rush climb all", "rush all", "climb false rush all"],
  breaks: ["alone", "float", "alone4", "float4", "alone4 climb"],
  switch: ["stop other other", "stop other4 other", "other other", "stop other other4"],
  returns: ["both all", "all both", "climb both all", "float4 both all"],
};
/** Scenes that are no eight bars. */
const BARS = { cold: 4, climb: 4, false: 4, stop: 1, gone: 4 };
/** How far all goes in a scene. It is slow, it rushes, it holds its breath. */
const MUCH = { hook: 0.12, verse: 0.16, all: 0.2, climb: 0.1, rush: [0.2, 0.24, 0.28, 0.32], float: 0.16, alone: 0.16, other: 0.22, both: 0.2 };

/**
 * `hum`: what its three notes may be like. `much` and `air`: how many notes a beat has and how
 * much is silence; `ticks` and `counts`: strokes of the hats a beat, and how many of the eighths
 * are always there. `leans`: which rules are its own. `box`: how many of its songs have a talkbox, and
 * how it is torn.
 */
const KINDS = {
  // Cold: a bell, a flat second, much air.
  atlanta: {
    bpm: [134, 146], keys: ["phrygian", "harmonic", "minor"], swing: [0.5, 0.53, 0.56], drive: 2.2, ring: [0.9, 1.7], words: ["yeah", "ay", "what"],
    middle: 5, much: 0.8, air: 0.35, ticks: 2.6, counts: 0.7, knock: "rim", tick: ["x-x-x-x-", "x-x-x-xo"], shape: [0, 2, 4],
    hum: { longs: [1 / 2, 3 / 4, 1, 3 / 2], strokes: [3, 4, 4], off: 1 }, ways: ["1 1 6 5", "1 2 1 7", "1 4 6 5", "6 6 1 1"], low: { busy: 0.4, slide: 0.12, leaves: 0.7 },
    leans: { rolls: 1.8, "holds its breath before the clap": 1.8, "leaves a word out": 1.5 },
    hook: [bell("dark", { level: -2, echo: -12 }), epiano({ level: -2 }), clean({ level: -3 }), flute({ level: -4, octave: 4, echo: -12 }), harp({ level: -3, octave: 4, echo: -14 }), piano({ level: -3 })],
    bed: [voice("oh", { choir: true, octave: 3, level: -13 }), haze("dark", { level: -12 }), haze("air", { level: -12 })],
  },
  // Bright and torn: a chant over a wall, everything in the red.
  rage: {
    bpm: [150, 160], keys: ["minor", "major", "lydian"], swing: [0.5], drive: 4.6, ring: [0.8, 1.2], grit: 1.7, words: ["what", "go", "yeah"], other: 0.75, box: { chance: 0.4, grit: [-0.3, 0, 0.4, 1] },
    middle: 5, much: 1.25, air: 0.12, ticks: 4, counts: 0.8, knock: "perc", tick: ["xoxoxoxo", "xoxxxoxo"], shape: [0, 2, 4],
    hum: { longs: [1 / 2, 1 / 2, 3 / 4, 1], strokes: [4, 5, 5], off: 2 }, ways: ["6 7 1 1", "1 6 3 7", "4 5 6 1", "1 1 6 7", "6 1 7 1"], low: { busy: 0.75, slide: 0.05, leaves: 0.2 },
    form: { says: ["verse4 all", "all verse4", "verse4 hook"], rises: ["climb rush all", "climb rush climb all", "climb false rush all"], breaks: ["float4 climb", "alone4 climb", "alone4"] },
    leans: { "says it from elsewhere": 2, leaps: 2, runs: 1.8 },
    hook: [supersaw({ level: -6, open: 8000, detune: 0.42 }), supersaw({ level: -6, open: 6500, detune: 0.6, env: 0.4 }), lead({ level: -5, shape: "square", drive: 1.6, open: 5200, echo: -18 })],
    bed: [haze("strings", { level: -12, attack: 0.05 })],
  },
  // The 808 is the singer: it slides, the hats go in threes, the second clap is late.
  drill: {
    bpm: [140, 145], keys: ["minor", "harmonic", "phrygian"], swing: [0.5], drive: 2.6, ring: [1.3, 2], words: ["ay", "uh", "bow"], limp: true, club: true,
    middle: 5, much: 0.7, air: 0.35, ticks: 2, counts: 0.3, knock: "perc", tick: ["x--x--x-", "x--x--xo"], shape: [0, 2, 4],
    hum: { longs: [1 / 2, 1, 1, 3 / 2], strokes: [3, 3, 4], off: 1 }, ways: ["1 1 6 5", "1 6 4 5", "1 5 6 4", "6 5 1 1", "1 2 1 5"], low: { busy: 0.6, slide: 0.45, leaves: 0.2 },
    form: { says: ["verse hook", "verse verse4 all", "alone4 verse hook"], rises: ["rush all", "climb rush all", "rush verse4 all"], breaks: ["alone", "float4", "alone4"] },
    leans: { slides: 2.5, "sings the tune": 2.2, "goes in threes": 2.2, falls: 1.5 },
    hook: [pluck({ level: -4, octave: 4, bright: 0.5 }), clean({ level: -4 }), voice("oo", { level: -5, echo: -12 }), piano({ level: -3 }), strings("violin", { level: -5, octave: 4 }), harp({ level: -3, octave: 4 })],
    bed: [haze("dark", { level: -12 }), strings("cello", { level: -14, octave: 3 })],
  },
  // A cowbell off a worn cassette, and the cassette.
  phonk: {
    bpm: [126, 136], keys: ["minor", "phrygian"], swing: [0.56, 0.6], drive: 6, ring: [0.8, 1.2], grit: 1.7, words: ["hey", "yo"], tape: true, other: 1.12,
    middle: 4, much: 1.35, air: 0.08, ticks: 2.6, counts: 0.7, knock: "rim", tick: ["x-o-x-o-", "x-x-x-x-"], shape: [0, 2, 4],
    hum: { longs: [1 / 2, 1 / 2, 3 / 4, 1], strokes: [4, 5, 5], off: 2 }, ways: ["1 1 6 7", "1 1 4 5", "1 2 1 1", "1 1 1 1"], low: { busy: 0.6, slide: 0.1, leaves: 0.3 },
    form: { says: ["verse hook", "verse all", "hook verse4"], rises: ["rush all", "all rush", "rush all4"], breaks: ["float", "float4", "alone4"], returns: ["both all", "all both", "float4 both all"] },
    leans: { "changes its end": 2.4, "changes places": 1.6, leaps: 1.5 },
    hook: [bell("cow", { level: -4, octave: 4, echo: -22, wide: 0.15 })],
    bed: [voice("ah", { choir: true, octave: 3, level: -14 }), monks({ octave: 2, level: -13 }), tonewheels({ level: -15, octave: 3 })],
  },
  // A lullaby in a big room; the 808 is held, and takes its time to fall.
  plugg: {
    bpm: [128, 140], keys: ["minor", "dorian", "major"], swing: [0.54, 0.57], drive: 1.7, ring: [1.8, 2.6], other: 0.84, box: { chance: 1 / 3, grit: [-0.6, -0.3] },
    middle: 5, much: 0.65, air: 0.4, ticks: 2, counts: 0.7, knock: "snap", tick: ["x-x-x-x-", "x-x-x---"], shape: [0, 2, 4, 6],
    hum: { longs: [1 / 2, 3 / 4, 1, 1], strokes: [3, 3, 4], off: 1 }, ways: ["6 5 1 1", "4 5 1 6", "1 4 6 5", "6 7 1 3", "4 3 6 1"], low: { busy: 0.15, slide: 0.25, leaves: 0.4 },
    form: { says: ["verse hook", "float4 verse hook", "hook verse"], rises: ["rush all", "rush float4 all"], breaks: ["float", "float4", "alone"], returns: ["both all", "all both", "float4 both all"] },
    leans: { "is dressed": 1.8, "runs up to it": 1.5, "holds its breath": 1.6, falls: 1.8 },
    hook: [epiano({ level: -2, tremolo: 0.7 }), flute({ level: -4, octave: 4, echo: -11 }), vibraphone({ level: -2, echo: -14 }), bell("glass", { level: -4, echo: -12 }), pluck({ level: -4, octave: 4, echo: -12 })],
    bed: [epiano({ level: -10, octave: 3, room: -8 })],
  },
};
/** Somewhere else for the other half of a song. */
const AWAY = { "c#": "e", d: "c", e: "c#", f: "d", "f#": "d#", g: "e" };

/** A word of a grammar said out: scenes with their bars. */
const said = (rand, grammar, word) => (grammar[word] ? rand.pick(grammar[word]).split(" ").flatMap((x) => said(rand, grammar, x)) : [/\d$/.test(word) ? word : `${word}${BARS[word] ?? 8}`]);
const sceneOf = (x) => /^\D+/.exec(x)[0];
const seconds = (order, bpm, other = 1) => order.reduce((s, x) => s + (Number(/\d+$/.exec(x)[0]) * 240) / bpm / (sceneOf(x) === "other" ? other : 1), 0);

/** What a song is before anybody plays it: its kind and form, its three notes, and for each scene how all had become by then (a rush is four such ages). */
export function life(rand) {
  // (Nothing is made of these two: but every song there is was written after them, and would be another without.)
  rand(); rand();
  const kind = rand.pick(Object.keys(KINDS)), k = KINDS[kind], mode = rand.pick(k.keys), { scale } = readKey(`c ${mode}`);
  const bpm = Math.round(rand.int(...k.bpm) * (kind !== "rage" && kind !== "plugg" && rand.chance(0.3) ? 0.88 : 1));
  const orders = Array.from({ length: 30 }, () => said(rand, { ...FORM, ...k.form }, "song"));
  const order = orders.find((x) => seconds(x, bpm, k.other) < 205) ?? orders.reduce((a, b) => (seconds(b, bpm, k.other) < seconds(a, bpm, k.other) ? b : a));

  const roots = notes(rand.pick(k.ways).split(" ").map((r) => `${r}:4`).join(" | "));
  const bar = hummed(rand, roots, scale, { ...k.hum, middle: k.middle }), hum = bar.loop(16);
  const under = () => under808(rand, bar, { ...k.low, slide: 0, answers: k.low.leaves > 0.25, leaps: ["^8", "^5", "^3", "^0"], ends: [""] });
  const begins = (who, draw) => ownSeed(rand, [who], draw);
  const env = { hum, roots, bass: begins("low", () => notes(`${under()} | ${under()}`).loop(16)), tick: begins("hats", () => hits({ hat: rand.pick(k.tick) }).loop(16)), knock: begins("talk", () => beaten(hum, k.knock)) };
  // How it asks and how it comes home: whatever suits it.
  const asks = [2, 4, 5, 7].flatMap((x) => [1, 5].map((home) => ["ends", ["ends", "hum", 24, x], 4, home])), sour = rubs(roots, scale);
  const term = best(asks.length, (i) => asks[i], (x) => JUDGES.tune(made(x, { env, moves: TRAP }), { hum, sour, kind: k }) + rand());
  const five = band(growing(rand), {
    env, about: { hum, scale, kind: k }, leans: k.leans,
    voices: {
      way: { leaf: "roots", term: "roots", turns: [["swap", "roots"], ["goes", "roots", 1, -2], ["goes", "roots", 3, 2]] },
      tune: { leaf: "hum", term, turns: [["turn", "hum"], ["back", "hum"], ["sung", "hum", "low"], ["sung", ["turn", "hum"], "low"]] },
      low: { leaf: "bass", term: "bass", turns: [["sung", "bass", "tune"], ["swap", "bass"], ["quotes", "bass", "tune", 24]] },
      hats: { leaf: "tick", term: "tick", turns: [["sung", "tick", "tune"], ["hush", "tick", 1, 1], ["threes", "tick", 13]] },
      talk: { leaf: "knock", term: ["late", "knock", 2], turns: [["sung", "knock", "low"], ["late", "knock", 1]] },
    },
  });
  let away = false, back = false;
  const ages = order.map(sceneOf).map((name, i) => {
    // (It is said twice before anything is done to it.)
    if (i < 2) return [five.now()];
    if (name === "other" && !away) { five.turn(); away = true; return [five.now()]; }
    if (name !== "other" && away && !back) { five.home(); back = true; return [five.now()]; }
    if (!MUCH[name]) return [five.now()];
    return [MUCH[name]].flat().map((much) => {
      // (Once home it does not run away again.)
      five.grow(back ? much / 2 : much, [...(/all|float|other|both/.test(name) && rand.chance(0.6) ? ["way"] : []), "tune", "low", "hats", ...(name !== "rush" && rand.chance(0.7) ? ["talk"] : [])]);
      return five.now();
    });
  });
  return { kind, k, mode, scale, bpm, order, hum, ages, habits: five.habits };
}

export default function trap(rand) {
  const { kind, k, mode, scale, bpm, order, ages } = life(rand.fork("life")), tonic = rand.pick(Object.keys(AWAY)), seed = ages[0][0].tune.line;
  const chorded = (roots) => roots.map(({ degree, ...e }) => ({ ...e, vel: 0.7, chord: k.shape.map((d) => degree + d) }));
  // (A hand leans on the beat; a roll goes its own way.)
  const leant = (line) => line.map((e) => (e.dur < 1 / 4 ? e : { ...e, vel: Math.min(1, e.vel * (e.at % 1 === 0 ? 1.08 : 0.9)) }));
  // (The tune may do as the 808 had learnt, but it is not one: it does not fall.)
  const plain = (line) => line.map(({ slide, bend, hard, ...e }) => e);
  const played = ({ way, tune, low, hats, talk }) => ({ way: chorded(way.line), tune: plain(tune.line), low: low.line, hats: leant(hats.line), talk: talk.line });
  const home = played(ages[0][0]), wild = plain(ages[order.findLastIndex((x) => sceneOf(x) === "other")].at(-1).tune.line);

  const clap = hits({ clap: k.limp ? rand.pick("--------X------- ------------X---", "--------X------- -----------X----", "--------X------- ----------X-----") : "--------X-------" });
  /** Eight bars of a beat, the feet where the 808 strikes; at the end the snare says what the tune has just said, twice as fast. */
  const beat = ({ tune }, feet, ...tops) => join(stack(kicked(feet).loop(32), clap.loop(32), ...tops.map((x) => x.loop(32))).take(28), stack(hits({ kick: "X---------------" }), beaten(tune.skip(12).fast(2).loop(4), "snare")));
  // What it is in the other half: a kick that a whole club knows, or its own.
  const club = hits({ kick: "X---X---X--X--X-", clap: "----x-------x---", rim: "---x--x----x--x-" });
  const sings = ({ low, tune }) => TRAP.quotes.make(null, low, tune, 1234);
  const cry = k.words ? notes(`1:1@${rand.pick(k.words)}`) : notes`8:1>-5`;

  // Two remember while the tune breathes: one what it was at first and just before, one shouts it. Each has every other breath.
  const turn = rand.pick(0, 1), up = rand.pick(7, 7, 0);
  const within = (line) => line.map((e) => (e.degree > 12 ? { ...e, degree: e.degree - 7 } : e));
  const recalls = (tune, past) => within(quoting(tune, [seed, past], { up, from: turn })).means("speaks");
  const shouts = (tune, past) => quoting(tune, [past, seed], { words: k.words, from: 1 - turn }).map((e) => ({ ...e, degree: mod(e.degree - 1, 7) + 1 }));

  // ---- How it begins, and how it ends ----
  const door = rand.pick([
    {},
    { bed: join(rest(16), home.way) },
    { bed: undefined, drums: join(rest(16), home.hats.loud(0.7)), sweep: { hook: [0.6, 0.9], drums: [0.5, 0.9] } },
  ]);
  const gone = rand.pick([
    () => ({ hook: seed.take(8).lasting(16).means("aches"), sweep: { hook: [0.8, 0.3], bed: [0.9, 0.3] } }),
    // One blow, that rings out.
    ({ tune }) => ({ hook: join(tune.skip(12), rest(12)).means("aches"), bed: undefined, low: join(rest(4), notes`1:8!>-12`, rest(4)), drums: join(rest(4), hits({ kick: "X", clap: "X", crash: "X" }, 12)) }),
    ({ tune }) => ({ pace: [1, 0.55], hook: join(tune.skip(12), seed.take(4), seed.take(4), rest(4)).means("aches") }),
    // The feet walk off by themselves.
    ({ tune, low }) => ({ heat: 0.4, hook: join(tune.skip(12), rest(12)).means("aches"), bed: undefined, low: low.loud(0.5), drums: stack(kicked(low), clap.loop(16)).loud(0.6), sweep: { low: [0.6, 0.3], drums: [0.7, 0.4] } }),
    // The 808 has the last word, and it is the first one.
    ({ low }) => ({ heat: 0.4, hook: undefined, low: join(sings({ low, tune: seed }).take(12), notes`1:4!>-12`), drums: hits({ snap: "--------x-------" }).loop(12).lasting(16) }),
  ]);
  // What a return has that the one before had not.
  const returns = [
    ({ tune }) => ({ far: tune.octave(1).loud(0.7).means("sings") }),
    // Four bars of feet and hands alone; then the hats fall in.
    (now) => ({ drums: join(beat(now, now.low, now.talk).take(16), beat(now, now.low, now.hats, now.talk).skip(16)), far: join(rest(16), now.tune.octave(1).loud(0.7).means("sings")) }),
  ];
  const first = rand.pick(0, 1);

  const loud = ({ tune, low, way }) => ({ hook: tune.means("sings"), low, bed: way, air: hits({ boom: "x" }, 32) });
  /** Each scene of an age: `now`, the tune as it was before (`past`), how often it has been, and all the ages of a rush. */
  const SCENES = {
    door: (now) => ({ heat: 0.38, hook: seed.means("aches"), bed: now.way, sweep: { hook: [0.42, 0.85], bed: [0.5, 0.9] }, air: join(rest(24), hits({ rise: "x" }, 8)), ...door }),
    // Straight in, as if one had opened a door on it.
    cold: (now) => ({ name: "door", heat: 0.66, hook: seed.means("sings"), drums: stack(clap, now.hats).loop(16), word: join(rest(15), cry) }),
    hook: (now, past, times) => ({ ...loud(now), heat: 0.92, drums: beat(now, now.low, now.hats, now.talk), other: times("hook", "all") ? recalls(now.tune, past) : undefined }),
    all: (now, past, times) => {
      const before = times("hook", "all"), it = { ...loud(now), name: "hook", heat: 1, drums: beat(now, now.low, now.hats, now.talk), other: recalls(now.tune, past), word: shouts(now.tune, past), far: now.way.roots().octave(1), air: hits({ boom: "x", fall: "x" }, 32) };
      return before > 1 ? { ...it, name: "all of it", ...returns[(before + first) % 2](now) } : it;
    },
    // The tune says only its first half, and who talks has the room; the second time the 808 is all there and the other has the tune.
    verse: (now, past, times) => {
      const n = times("verse"), few = now.low.filter((e) => e.hard && e.at % 4 < 2), begins = now.tune.filter((e) => e.at < 8), it = { heat: 0.74 + 0.06 * Math.min(2, n), word: shouts(begins, past) };
      return n % 2
        ? { ...it, low: now.low, other: now.tune.filter((e) => e.at % 8 < 4).octave(-1).means("speaks"), bed: now.way, drums: beat(now, now.low, now.hats, now.talk) }
        : { ...it, low: few, hook: begins.means("speaks"), other: join(rest(8), begins.take(4).up(-2), rest(4)).means("speaks"), drums: beat(now, few, now.hats) };
    },
    // It cannot stop: every two bars are rewritten.
    rush: (now, past, times, ages) => {
      const all = Object.fromEntries(Object.keys(now).map((who) => [who, join(ages.map((x, i) => x[who].slice(8 * (i % 2), 8 * (i % 2) + 8)))]));
      return { ...loud(all), over: all.way, heat: 0.94, drums: beat({ tune: now.tune }, all.low, all.hats, all.talk), word: shouts(all.tune, seed) };
    },
    // Nobody hits anything.
    float: (now, past) => ({ heat: 0.4, hook: now.tune.means("aches"), bed: now.way, other: recalls(now.tune, past), far: join(rest(16), now.way.roots().octave(1)), drums: join(rest(28), back), sweep: { bed: [0.6, 1] } }),
    climb: ({ tune, way }) => ({ heat: 0.56, hook: (rand.chance(0.5) ? closing(tune) : tune).means("sings"), bed: way, drums: stack(swell(ROLL, 0.57, 40, rand.pick(0.8, 1)), join(rest(12), back)), air: hits({ rise: "x" }, 16), sweep: { drums: [0.45, 1], hook: [0.9, 0.5] } }),
    // It ought to come now. What comes is the tune, and a finger that snaps.
    false: ({ tune }) => ({ name: "not yet", heat: 0.6, hook: tune.means("sings"), drums: join(hits({ snap: "--------x-------" }).loop(12), hits({ snare: "x-x-xxxx33334466" })), sweep: { hook: [0.7, 1] } }),
    // The 808 has the tune, and slides from each note of it to the next.
    alone: (now, past) => ({ heat: 0.62, low: sings(now), drums: join(hits({ snap: "--------x-------", hat: "x---------------" }).loop(16), stack(clap.loop(12), now.talk.take(12)), rest(4)), bed: join(rest(16), now.way), other: join(rest(16), recalls(now.tune, past)) }),
    // The tape is stopped with a thumb.
    stop: ({ tune }) => ({ heat: 0.8, pace: [1, 0.4], hook: tune.skip(12).means("aches"), low: notes`^1:4!>-12`, drums: hits({ kick: "X---x---x-------", hat: "x-x-x-x-x-------" }) }),
    // The same programs about another thing, somewhere else, at another pace.
    other: (now, past, times) => ({ ...loud(now), name: "other side", heat: 0.94, pace: k.other ?? 1, drums: k.club ? join(stack(club, now.hats.take(4)).loop(28), beat(now, now.low).skip(28)) : beat(now, now.low, now.hats, now.talk), ...(times("other") && { other: recalls(now.tune, past), word: shouts(now.tune, past) }) }),
    // The tune as it was, over the chords it had; then as it came home, and with it what it was on the other side.
    both: (now) => ({ ...loud(now), name: "both", over: join(home.way, now.way), bed: join(home.way, now.way), heat: 0.96, hook: join(seed, now.tune).means("sings"), other: join(rest(16), within(together(now.tune, wild, scale)).loud(1.2)).means("sings"), drums: join(beat(now, now.low, now.talk).take(16), beat(now, now.low, now.hats, now.talk).skip(16)) }),
    gone: (now) => ({ heat: 0.32, hook: now.tune.means("aches"), bed: now.way, ...gone(now) }),
  };
  let at = 0;
  const aged = (scene) => (times) => {
    const all = ages[at].map(played), now = all.at(-1), past = ages.slice(0, at).flat().map((x) => x.tune.line).findLast((x) => x !== now.tune) ?? seed;
    at++;
    return { over: now.way, ...scene(now, past, times, all) };
  };

  // How one scene lets go of the next. Before the tune comes home there is always less, then more.
  // (Whoever falls silent, the chords an 808 counts from go on.)
  const LETS = {
    hush: (s) => leave(s, 2, "hook", "word"),
    tune: (s) => leave(s, 4, "hook", "other"),
    low: (s) => into(leave(s, 2, "low"), 1, { low: notes`^1':1>-12` }),
    hats: (s) => into(leave(s, 2, "bed"), 2, { drums: hits({ hat: "x-x-3366" }) }),
    shout: (s) => into(leave(s, 1), 1, { word: cry }),
    clap: (s) => into(leave(s, 4, "bed", "hook"), 4, { drums: hits({ clap: "x---x---x-x-xxxx" }) }),
    none: (s) => s,
  };
  const scenes = staged(order.join(" "), Object.fromEntries(Object.entries(SCENES).map(([name, scene]) => [name, aged(scene)])), Object.fromEntries(Object.entries(LETS).map(([name, lets]) => [name, (s) => ({ ...lets(s), over: s.over })])), (name, next, scene, past) => {
    if (name === "stop" || next === "stop") return null;
    const ways = /hook|all|other|rush|both/.test(next) ? ["hush", "tune", "low", "hats", "shout", "clap"] : ["none", "hush", "hats", "low"];
    return rand.pick(ways.filter((x) => x !== past && (x !== "low" || scene.low)));
  });
  // Some stay in the key of the other side.
  const switched = scenes.findIndex((s) => s.name === "other side"), stays = rand.chance(0.25), away = `${AWAY[tonic]} ${mode}`;
  const placed = scenes.map((s, i) => (s.name === "other side" || (stays && i > switched) ? { ...s, key: away } : s));
  // (In some, a synth with a mouth has the tune when the beat switches, and gives it back.)
  const box = k.box && rand.fork("talkbox").chance(k.box.chance);
  if (box) placed[switched] = { ...placed[switched], hook: undefined, box: saysFirst(placed[switched].hook, "who").how({ grit: k.box.grit }) };
  // (It asks who; and when the tune is home somebody answers.)
  const answer = box ? placed.findIndex((s) => s.name === "both") : -1;
  if (answer >= 0) placed[answer] = { ...placed[answer], word: join(notes`1:2@me`, (placed[answer].word ?? rest(32)).skip(2)) };
  // Once, where it is wanted most, the beat comes in two bars after the tune.
  const late = rand.chance(0.3) ? placed.findLastIndex((s) => s.name === "all of it") : -1;
  if (late >= 0) placed[late] = wait({ ...placed[late], air: join(rest(8), hits({ boom: "x" }, 24)) }, 8, "hook", "bed", "far", "over");

  const worn = tape(hits({ kick: "X-x-------x-----", snare: "----X--o-o--X--o", hat: "x-x-x-x-x-x-x-x-" }), "break", { bpm: 104, worn: 0.9 });
  const runs = join(worn, worn, worn, worn.take(3), worn.slice(1, 3 / 2).again(2), worn.take(1 / 2));
  const taped = (s) => (/alone|not yet|stop/.test(s.name) ? s : { ...s, tape: s.heat < 0.5 ? runs.loud(0.6) : runs });
  return song({
    title: rand.pick("cold", "glass", "seven", "no", "black", "pale", "late", "velvet", "chrome", "empty", "quiet", "nine", "wrong", "foreign", "marble", "double", "stolen", "neon") + " " + rand.pick("phones", "exits", "winters", "halos", "receipts", "lobby", "saints", "teeth", "pagers", "balcony", "motel", "alibi", "diamonds", "elevator", "curtains", "witness", "passports", "swimming pool", "sirens"),
    kind, bpm, swing: rand.pick(k.swing), key: `${tonic} ${mode}`,
    players: {
      drums: drums("machine", { level: -3.5, press: 0.45 }),
      ...(k.tape && { tape: drums("break", { level: -13, cut: 240, press: 0.2 }) }),
      low: sub808({ level: -4.5, drive: k.drive, ring: Math.round(100 * rand.between(...k.ring)) / 100, grit: k.grit ?? 1.15 }),
      hook: rand.pick(k.hook),
      ...(box && { box: talkbox({ level: -1, octave: 4, echo: -16 }) }),
      other: rand.pick([voice("oo", { level: -9, echo: -10 }), musicbox({ level: -8, octave: 5, echo: -10 }), pluck({ level: -8, octave: 4, echo: -12 }), clean({ level: -9, echo: -10 }), vibraphone({ level: -8, echo: -12 })]),
      bed: rand.pick(k.bed),
      far: guitar("lead", { level: -14, room: -8, echo: -10 }),
      word: k.words ? shout(k.words, { level: -9, echo: -9 }) : voice(rand.pick("ah", "oh"), { level: -9, echo: -9 }),
      air: sweeps({ level: -7 }),
    },
    master: { loud: 0.5, top: 1.5, room: k.words ? 2.8 : 4, dark: 0.42, echo: 0.75, again: 0.36 },
  }, function* () { for (const s of k.tape ? placed.map(taped) : placed) yield s; });
}
