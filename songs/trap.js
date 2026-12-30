// Trap. Three notes one hums an hour later, and what is kept from them. They, the 808,
// the hats, a knock and the chords are programs that rewrite each other (music/trap.js);
// `life` tells how. The song is made of the ages of that life, and by taking away: from
// its first bar there is something it does not have, by its kind the floor, the hats, the
// clap or its own last note, and nobody goes over the tune's height. The tune is taken
// apart, there is a bar of nothing, and then all of it comes at once.
import { best, chords, hits, join, kicked, made, notes, readKey, rest, song, stack, tape } from "../music/index.js";
import { into, leave, under808 } from "../music/club.js";
import { chordAt } from "../music/phrase.js";
import { pitch } from "../music/song.js";
import { JUDGES, TRAP, band, beaten, carried, crossed, dissolved, filled, gathered, handed, hummed, quoting, resolved, risen, rubs, together, under, unsaid } from "../music/trap.js";
import { saysFirst } from "../music/words.js";
import { growing, ownSeed } from "../music/rules.js";
import { mod, q } from "../music/time.js";
import { bell, clean, drums, epiano, flute, guitar, harp, haze, lead, monks, musicbox, piano, pluck, shout, strings, sub808, supersaw, sweeps, talkbox, tonewheels, vibraphone, voice } from "../players/index.js";

/** How a life may go: a word that is written here is what it may be, any other is a scene of it; a number is its bars. */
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
const BARS = { cold: 4, climb: 4, false: 4, stop: 1, gone: 4, first: 4, nothing: 2, handed: 4 };
/** How a song may go, as `FORM` says it of a life: what every kind has. A hush, and the greatest place; then what is easier, what is another beat, and how it gathers again. */
const ARC = {
  falls: ["apart nothing great", "apart4 nothing great"],
  eases: ["verse", "feet", "float", "verse4 feet4", "float4 verse"],
  gathers: ["gather again", "trade again", "gather trade again"],
  ends: ["handed", "feet4 handed", "float4 handed"],
};
/** At what pace a scene goes that does not go at the song's. */
const PACE = { turned: 3 / 4, half: 0.84, handed: 0.83 };
/** How far all goes in a scene. It is slow, it rushes, it holds its breath. */
const MUCH = { hook: 0.12, verse: 0.16, all: 0.2, climb: 0.1, rush: [0.2, 0.24, 0.28, 0.32], float: 0.16, alone: 0.16, other: 0.22, both: 0.2 };

/**
 * `hum`: what its three notes may be like. `much` and `air`: how many notes a beat has and how
 * much is silence; `ticks` and `counts`: strokes of the hats a beat, and how many of the eighths
 * are always there. `leans`: which rules are its own. `box`: how many of its songs have a talkbox, and
 * how it is torn. `keeps`: what its songs do not have until their greatest place; `arc`: how they go, as `FORM`
 * says how a life does; `borrows`: whether the last chord before the silence is one from outside the key.
 */
const KINDS = {
  // Cold: a bell, a flat second, much air.
  atlanta: {
    keeps: "sub", borrows: true, arc: { song: ["first hook verse hook falls eases turned gathers ends", "first hook falls eases turned gathers eases ends", "first hook verse turned trade falls eases gathers ends"] },
    bpm: [134, 146], keys: ["phrygian", "harmonic", "minor"], swing: [0.5, 0.53, 0.56], drive: 2.2, ring: [0.9, 1.7], words: ["yeah", "ay", "what"],
    middle: 5, much: 0.8, air: 0.35, ticks: 2.6, counts: 0.7, knock: "rim", tick: ["x-x-x-x-", "x-x-x-xo"], shape: [0, 2, 4],
    hum: { longs: [1 / 2, 3 / 4, 1, 3 / 2], strokes: [3, 4, 4], off: 1 }, ways: ["1 1 6 5", "1 2 1 7", "1 4 6 5", "6 6 1 1"], low: { busy: 0.4, slide: 0.12, leaves: 0.7 },
    leans: { rolls: 1.8, "holds its breath before the clap": 1.8, "leaves a word out": 1.5 },
    hook: [bell("dark", { level: -2, echo: -12 }), epiano({ level: -2 }), clean({ level: -3 }), flute({ level: -4, octave: 4, echo: -12 }), harp({ level: -3, octave: 4, echo: -14 }), piano({ level: -3 })],
    bed: [voice("oh", { choir: true, octave: 3, level: -13 }), haze("dark", { level: -12 }), haze("air", { level: -12 })],
  },
  // Bright and torn: a chant over a wall, everything in the red.
  rage: {
    keeps: "clap", arc: { song: ["first hook verse4 hook falls eases turned gathers eases again ends", "first hook verse falls eases trade turned gather again eases again ends", "first hook verse4 hook verse turned trade falls eases gathers ends"] },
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
    keeps: "hats", borrows: true, arc: { song: ["first verse hook verse hook falls eases turned gathers ends", "first hook verse falls eases turned gathers eases ends", "first verse hook trade falls eases turned gathers ends", "first hook falls eases turned gathers ends"], eases: ["verse", "float", "float4 verse"], ends: ["handed", "float4 handed", "verse4 handed"] },
    bpm: [140, 145], keys: ["minor", "harmonic", "phrygian"], swing: [0.5], drive: 2.6, ring: [1.3, 2], words: ["ay", "uh", "bow"], limp: true,
    middle: 5, much: 0.7, air: 0.35, ticks: 2, counts: 0.3, knock: "perc", tick: ["x--x--x-", "x--x--xo"], shape: [0, 2, 4],
    hum: { longs: [1 / 2, 1, 1, 3 / 2], strokes: [3, 3, 4], off: 1 }, ways: ["1 1 6 5", "1 6 4 5", "1 5 6 4", "6 5 1 1", "1 2 1 5"], low: { busy: 0.6, slide: 0.45, leaves: 0.2 },
    form: { says: ["verse hook", "verse verse4 all", "alone4 verse hook"], rises: ["rush all", "climb rush all", "rush verse4 all"], breaks: ["alone", "float4", "alone4"] },
    leans: { slides: 2.5, "sings the tune": 2.2, "goes in threes": 2.2, falls: 1.5 },
    hook: [pluck({ level: -4, octave: 4, bright: 0.5 }), clean({ level: -4 }), voice("oo", { level: -5, echo: -12 }), piano({ level: -3 }), strings("violin", { level: -5, octave: 4 }), harp({ level: -3, octave: 4 })],
    bed: [haze("dark", { level: -12 }), strings("cello", { level: -14, octave: 3 })],
  },
  // A cowbell off a worn cassette, and the cassette.
  phonk: {
    keeps: "sub", arc: { song: ["first hook verse4 hook falls eases half gathers ends", "first hook falls eases half gathers ends", "first hook feet half trade falls eases gather again handed", "first hook verse half falls eases gathers ends"] },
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
    keeps: "last", borrows: true, arc: { song: ["first hook verse hook half falls eases gathers ends", "first hook verse4 half trade falls eases gathers ends", "first hook feet4 hook falls half gathers ends"] },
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

/** What a song will not have until its greatest place, and its scenes with their bars: somewhat over two minutes. */
export function arc(rand, k, bpm) {
  const keeps = [k.keeps, ...(k.keeps !== "last" && rand.chance(0.4) ? ["last"] : [])], long = (order) => order.reduce((s, x) => s + (Number(/\d+$/.exec(x)[0]) * 240) / bpm / (PACE[sceneOf(x)] ?? 1), 0);
  // (Nothing that is told after the greatest place is told there twice, and nobody asks and answers twice in a song.)
  const fresh = (order) => { const all = order.map(sceneOf), after = all.slice(all.indexOf("great")), once = (x, some) => some.indexOf(x) === some.lastIndexOf(x); return ["verse", "feet", "float", "gather"].every((x) => once(x, after)) && once("trade", all); };
  const ways = Array.from({ length: 80 }, () => said(rand, { ...ARC, ...k.arc }, "song")).filter(fresh);
  return { keeps, order: ways.find((x) => long(x) > 132 && long(x) < 172) ?? best(ways.length, (i) => ways[i], (x) => -Math.abs(long(x) - 152)) };
}

export default function trap(rand) {
  const { kind, k, mode, scale, bpm, order: lives, hum, ages } = life(rand.fork("life")), tonic = rand.pick(Object.keys(AWAY)), chance = rand.fork("arc"), { keeps, order } = arc(chance, k, bpm);
  const key = `${tonic} ${mode}`, away = `${AWAY[tonic]} ${mode}`;

  // ---- The ages it is made of ----
  const chorded = (roots) => roots.map(({ degree, ...e }) => ({ ...e, vel: 0.7, chord: k.shape.map((d) => degree + d) }));
  // (A hand leans on the beat; a roll goes its own way.)
  const leant = (line) => line.map((e) => (e.dur < 1 / 4 ? e : { ...e, vel: Math.min(1, e.vel * (e.at % 1 === 0 ? 1.08 : 0.9)) }));
  // (The tune may do as the 808 had learnt, but it is not one: it does not fall.)
  const plain = (line) => line.map(({ slide, bend, hard, ...e }) => e);
  const cap = Math.max(...ages[0][0].tune.line.events.map((e) => e.degree));
  const played = ({ way, tune, low, hats, talk }) => ({ roots: way.line, way: chorded(way.line), tune: under(plain(tune.line), cap), low: carried(low.line), hats: leant(hats.line), talk: talk.line });
  const switched = lives.findIndex((x) => sceneOf(x) === "other"), before = ages.slice(0, switched).flat();
  // As it was at first, on its way, and come furthest; on the other side; and home again with all that.
  const [seed, ...grown] = [0, 0.45, 1].map((x) => played(before[Math.floor(x * (before.length - 1))]));
  const wild = played(ages[lives.findLastIndex((x) => sceneOf(x) === "other")].at(-1)), home = played(ages.at(-1).at(-1));
  const leap = Math.max(...hum.take(4).events.slice(1).map((e, i) => Math.abs(e.degree - hum.events[i].degree))) > 2 ? 3 : 2;
  /** The tune at its greatest: home, its leaps filled, and the second time over all that has been. */
  const whole = resolved(filled(home.tune, leap), cap), highest = resolved(risen(filled(home.tune, leap), cap, home.roots), cap);

  // ---- Those who play with it ----
  const clap = hits({ clap: k.limp ? chance.pick("--------X------- ------------X---", "--------X------- -----------X----", "--------X------- ----------X-----") : "--------X-------" });
  /** Eight bars of a beat, the feet where the 808 strikes; `then` is how it is by the fifth, `tops` who plays over the feet. Every fourth bar says that it is one: a stroke in the fourth, and in the eighth the snare has what the tune has just said, twice as fast. */
  const beat = (now, then = now, tops = ({ hats, talk }) => [hats, talk]) => {
    const line = (x) => stack(kicked(x.low).loop(16), clap.loop(16), ...tops(x));
    return join(line(now).filter((e) => e.at < 15 || e.hit === "kick").and(join(rest(15), hits({ snare: "o-x-" }))), line(then).take(12), stack(hits({ kick: "X---------------" }), beaten(then.tune.skip(12).fast(2).loop(4), "snare")));
  };
  const crossing = ({ hats, talk }) => [crossed(hats), talk];
  // (Till the greatest place a hat only counts: whatever it can say more is kept for that.)
  const counting = ({ hats }) => [hats.filter((e) => e.at % (1 / 2) === 0 && e.dur >= 1 / 4)];
  /** The 808 has the tune, and slides from each note of it to the next. */
  const sings = ({ tune }) => TRAP.quotes.make(null, notes`1:4 | 1:4 | 1:4 | 1:4`, tune, 1234);
  const cry = k.words ? notes(`1:1@${chance.pick(k.words)}`) : notes`8:1>-5`;
  // Two remember while the tune breathes: one says what it was at first and just before, one shouts it.
  const turn = chance.pick(0, 1), within = (line) => under(line, 12);
  const recalls = (tune, past) => within(quoting(tune, [seed.tune, past], { up: 7, from: turn })).means("speaks");
  const shouts = (tune, past) => quoting(tune, [past, seed.tune], { words: k.words, from: 1 - turn }).map((e) => ({ ...e, degree: mod(e.degree - 1, 7) + 1 }));
  /** The chord a semitone over home, two beats long: it wants to fall, and the silence does not let it. */
  const leaning = () => {
    const turns = [[2, 1], [4, 5], [6, 8]].filter(([step, semis]) => scale[step - 1] !== semis).map(([step, semis]) => `${semis > scale[step - 1] ? "#" : "b"}${step}`).join("");
    return chords(`II${k.shape.length > 3 ? 7 : ""}${turns && `(${turns})`}:2`);
  };

  /** Each scene: how many bars it has, how often it has been, and whether it comes after the greatest. */
  const SCENES = {
    // The three notes, and nobody else.
    first: () => ({ name: "three notes", heat: 0.4, over: seed.way, hook: seed.tune.means("aches") }),
    // Small: feet, hands, a hat that counts, and no chord under it. The second time somebody knocks.
    hook: (bars, times) => {
      const [past, now] = times ? grown : [seed, grown[0]];
      return { heat: 0.78, over: join(past.way, now.way), hook: join(past.tune, now.tune).means("sings"), low: now.low, drums: beat(now, now, (x) => [...counting(x), ...(times ? [x.talk] : [])]) };
    },
    // An 808 that says only what it must, one hat, and a dry voice. In drill the 808 has the tune.
    verse: (bars, times, late) => {
      const now = late ? home : grown[Math.min(1, times)], few = now.low.filter((e) => e.hard && e.at % 4 < 2);
      return { heat: 0.66, over: now.way, low: kind === "drill" ? sings(now) : few, drums: stack(kicked(few), clap.loop(16), hits({ hat: "x-------" }).loop(16)), word: shouts(now.tune, seed.tune) };
    },
    // Feet, hands, and the tune as low as it goes.
    feet: (bars, times, late) => {
      const now = late ? home : grown[1], low = sings(now);
      return { name: "the 808 has it", heat: 0.76, over: now.way, low, drums: stack(kicked(low), clap.loop(16)), ...(bars > 4 && { other: join(rest(16), recalls(now.tune, seed.tune)) }) };
    },
    // Nobody hits anything.
    float: (bars, times, late) => {
      const now = late ? home : grown[1];
      return { heat: 0.45, over: now.way, hook: now.tune.means("aches"), bed: now.way, other: recalls(now.tune, seed.tune) };
    },
    // Bar by bar, one asks and another answers; the hats have nothing to say to that.
    trade: (bars, times, late) => {
      const now = late ? home : grown[1], turns = now.tune.bars();
      return { name: "one asks, one answers", heat: 0.82, over: now.way, hook: join(turns[0], rest(4), turns[2], rest(4)).means("speaks"), other: within(join(rest(4), turns[1], rest(4), turns[3])).loud(1.3).means("speaks"), low: now.low, drums: beat(now, now, ({ talk }) => [talk]) };
    },
    // Word by word it is there again: the hats hear it first, then the feet.
    gather: (bars, times, late) => {
      const now = late ? home : grown[1];
      return { name: "word by word", heat: 0.78, over: now.way, hook: gathered(now.tune, 4 * bars).means("speaks"), low: join(rest(16), now.low), drums: join(rest(8), now.hats.take(8), stack(kicked(now.low), clap.loop(16), now.hats)), air: join(rest(24), hits({ rise: "x" }, 8)) };
    },
    // It forgets itself; the hands stop first, then the feet. In the last two bars there are chords, as if it all came now, and the last of them leans.
    apart: (bars) => {
      const now = grown[1], long = 4 * bars, way = k.borrows ? join(now.way.loop(long - 4), now.way.slice(12, 14), leaning()) : now.way.loop(long);
      return { name: "taken apart", heat: 0.72, over: way, hook: dissolved(now.tune, long).means("aches"), bed: join(rest(long - 8), way.slice(long - 8, long - 1), rest(1)), low: join(now.low.loop(long / 2), rest(long / 2)), drums: join(beat(now, now, counting).take(long / 2), clap.loop(long / 4), rest(long / 4)), air: join(rest(long - 16), hits({ rise: "x" }, 14), rest(2)), sweep: { bed: [1, 0.4], hook: [1, 0.7] } };
    },
    // (Rooms ring for a while. What hurts begins after that.)
    nothing: () => ({ heat: 0.6, over: home.way, word: join(rest(7), cry) }),
    // First on the beat the song was born with, then on what became of it. There are chords, somebody sings over the tune, and the second time another breaks them.
    great: () => ({ name: "all of it", heat: 1, over: home.way, hook: join(whole, highest).means("sings"), low: join(seed.low, home.low), bed: home.way, far: under(home.way.map(({ chord, ...e }) => ({ ...e, degree: chord.at(-1) })), 8).octave(2).means("sings"), other: join(rest(16), home.way.arp(k.much > 1 ? 1 / 4 : 1 / 2, [0, 1, 2, 1]).loud(0.8).means("speaks")), drums: beat(seed, home, crossing).and(hits({ crash: "x" })), air: hits({ boom: "x", fall: "x" }, 32) }),
    // And with it what it was on the other side; the next time that has the tune's place, and the tune is with it; and a third time it is told from its beginning to its height.
    again: (bars, times) => {
      const there = under(together(whole, wild.tune, scale), Math.min(cap, 12));
      const [name, hook, other] = [["both sides", whole, there], ["the other way about", there, whole], ["as it was, and as it is", join(seed.tune, highest), join(rest(16), there)]][times % 3];
      return { heat: 1, name, over: home.way, hook: hook.means("sings"), other: within(other).loud(1.2).means("sings"), low: home.low, bed: home.way, drums: beat(home, home, crossing), word: shouts(home.tune, wild.tune), air: hits({ boom: "x" }, 32) };
    },
    // The triplets before it are its sixteenths: the same hand, and another beat; somewhere else.
    turned: () => ({ name: "other side", heat: 0.84, pace: PACE.turned, key: away, over: wild.way, hook: wild.tune.octave(-1).means("speaks"), low: wild.low, drums: beat(wild, wild, ({ hats }) => [join(hits({ hat: "Xxxx" }).loop(8), hats.skip(8))]) }),
    // A beat of twice the length: one blow, one clap, and the tune takes its time. Nobody holds a chord.
    half: () => {
      const way = wild.way.fast(1 / 2), low = wild.low.filter((e) => e.at % 8 === 0).map(({ slide, ...e }) => ({ ...e, dur: q(7) }));
      return { name: "half as fast", heat: 0.7, pace: PACE.half, over: way, hook: wild.tune.fast(1 / 2).means("aches"), low, drums: stack(hits({ kick: "X" }, 8), join(rest(4), hits({ clap: "X" }, 4)), hits({ hat: "x---" }).loop(8)) };
    },
    // From hand to hand, and the 808 has its last note.
    handed: () => {
      const { lines: { hook, other, far }, end } = handed(resolved(seed.tune, cap), ["hook", "other", "far"]);
      return { name: "from hand to hand", heat: 0.4, pace: [1, 0.7], over: seed.way, hook: hook.loud(0.85).means("aches"), other: within(other).loud(1.33).means("aches"), far: far.octave(1).means("aches"), low: rest(16).and([{ at: end.at, dur: end.dur, src: end.src, degree: 1, vel: 1, hard: true }]) };
    },
  };

  const names = order.map(sceneOf), top = names.indexOf("great");
  /** What a scene is without what the song keeps back. */
  const WITHOUT = {
    // An 808 as one hears it from the street: nothing under some 60 Hz, neither of it nor of the feet.
    // (A line that is shorter than the chords goes round first: the second time it is over others.)
    sub: ({ low, drums, air, over, ...s }) => {
      const lifted = ({ bend, ...e }) => {
        const root = e.over ? chordAt(over, e.at)[0] : 1, midi = pitch(readKey(s.key ?? key), e.degree + root - 1, 1 + (e.oct ?? 0) - (root > 5 ? 1 : 0));
        return { ...e, vel: e.vel * 0.7, oct: (e.oct ?? 0) + Math.max(0, Math.ceil((37 - midi) / 12)) };
      };
      return { ...s, over, ...(low && { low: low.loop(4 * s.bars).map(lifted) }), ...(drums && { drums: drums.map((e) => (e.hit === "kick" ? { ...e, vel: e.vel * 0.7, rate: 1.7 } : e)) }), ...(air && { air: air.without("boom") }) };
    },
    hats: (s) => (s.drums ? { ...s, drums: s.drums.without("hat", "open") } : s),
    clap: (s) => (s.drums ? { ...s, name: s.name === "hook" ? "hook, no clap" : s.name, drums: s.drums.map((e) => (e.hit === "clap" || e.hit === "snare" ? { ...e, hit: "snap" } : e)) } : s),
    last: (s) => ({ ...s, ...(s.hook && { hook: unsaid(s.hook) }), ...(s.other && { other: unsaid(s.other) }) }),
  };
  const scenes = order.map((x, i) => {
    const name = names[i], bars = Number(/\d+$/.exec(x)[0]), next = names[i + 1], one = { name, bars, ...SCENES[name](bars, names.slice(0, i).filter((y) => y === name).length, i > top) };
    // (Before a voice speaks a hook stops short; before another beat the hats begin to count it.)
    const s = name === "hook" && next === "verse" ? { ...leave(one, 2), over: one.over } : next === "turned" ? into(one, 8, { drums: hits({ hat: "Xxx" }, 1 / 3) }) : one;
    return i < top ? keeps.reduce((all, what) => WITHOUT[what](all), s) : s;
  });
  // (In some, a synth with a mouth has the tune on the other side; it asks who, and somebody answers.)
  const box = k.box && rand.fork("talkbox").chance(k.box.chance), other = names.findIndex((x) => x === "turned" || x === "half");
  if (box) {
    const { hook, ...left } = scenes[other], after = scenes[other + 1];
    scenes[other] = { ...left, box: saysFirst(hook.octave(names[other] === "turned" ? 1 : 0).means("sings"), "who").how({ grit: k.box.grit }) };
    scenes[other + 1] = { ...after, word: join(notes`1:2@me`, (after.word ?? rest(32)).loop(32).skip(2)) };
  }

  const worn = tape(hits({ kick: "X-x-------x-----", snare: "----X--o-o--X--o", hat: "x-x-x-x-x-x-x-x-" }), "break", { bpm: 104, worn: 0.9 });
  const runs = join(worn, worn, worn, worn.take(3), worn.slice(1, 3 / 2).again(2), worn.take(1 / 2));
  const taped = (s) => (s.name === "nothing" ? s : { ...s, tape: s.name === "taken apart" ? runs.loop(4 * s.bars - 2).lasting(4 * s.bars) : s.heat < 0.5 ? runs.loud(0.6) : runs });
  return song({
    title: rand.pick("cold", "glass", "seven", "no", "black", "pale", "late", "velvet", "chrome", "empty", "quiet", "nine", "wrong", "foreign", "marble", "double", "stolen", "neon") + " " + rand.pick("phones", "exits", "winters", "halos", "receipts", "lobby", "saints", "teeth", "pagers", "balcony", "motel", "alibi", "diamonds", "elevator", "curtains", "witness", "passports", "swimming pool", "sirens"),
    kind, bpm, swing: rand.pick(k.swing), key,
    players: {
      drums: drums("machine", { level: -3.5, press: 0.45 }),
      ...(k.tape && { tape: drums("break", { level: -13, cut: 240, press: 0.2 }) }),
      low: sub808({ level: -4.5, drive: k.drive, ring: Math.round(100 * rand.between(...k.ring)) / 100, grit: k.grit ?? 1.15 }),
      hook: rand.pick(k.hook),
      ...(box && { box: talkbox({ level: -1, octave: 4, echo: -16 }) }),
      other: rand.pick([voice("oo", { level: -9, echo: -10 }), musicbox({ level: -8, octave: 5, echo: -10 }), pluck({ level: -8, octave: 4, echo: -12 }), clean({ level: -9, echo: -10 }), vibraphone({ level: -8, echo: -12 })]),
      bed: rand.pick(k.bed),
      far: guitar("lead", { level: -6, room: -8, echo: -10 }),
      word: k.words ? shout(k.words, { level: -9, echo: -9 }) : voice(rand.pick("ah", "oh"), { level: -9, echo: -9 }),
      air: sweeps({ level: -7 }),
    },
    master: { loud: 0.5, top: 1.5, room: k.words ? 2.8 : 4, dark: 0.42, echo: 0.75, again: 0.36 },
  }, function* () { for (const s of k.tape ? scenes.map(taped) : scenes) yield s; });
}
