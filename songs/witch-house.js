// Witch house. Hip-hop slowed until it is a procession, in a very large and dirty room:
// an 808, a snare on three, triplets, a bed, and four bars that go round over their own
// four chords. Each time round the tune is a copy of the last time, and what is lost
// somebody else has. Once the beat stops and the last copy is hummed; something clean
// comes of it. Five kinds: a hymn, a tape, a spell whose letters are rewritten, a tape
// whose holes are blows, and a rave. And one sign a song, that stands alone.
import { song, hits, tape, join, stack, rest, notes, beneath, hats, low808, kicked } from "../music/index.js";
import { rows } from "../music/counterpoint.js";
import { air, counted, every, ground, journey, long, omen } from "../music/old.js";
import { seated } from "../music/living.js";
import { WEAR, backwards, blows, born, chanted, copied, drummed, follows, inGaps, lost, spell, words } from "../music/witch-house.js";
import { saysLast } from "../music/words.js";
import { visitor } from "../music/invented.js";
import { bell, cello, choir, churchbell, clean, drums, epiano, flute, guitar, haze, horn, lead, musicbox, organ, oboe, piano, reese, saw, scream, singer, stab, strings, sub808, supersaw, sweeps, tamtam, theremin, trombone, trumpet, tubular, viola, voice, witch } from "../players/index.js";
const SPELLS = [["black", "white", "salt", "ash", "bone", "silver", "drowned", "opal", "grey", "crushed", "holy", "smoke", "winter", "mirror", "burnt", "third"], ["velvet", "chapel", "ritual", "teeth", "lace", "hours", "sister", "altar", "milk", "veil", "coven", "candle", "ghost", "swan", "prayer", "wrist", "garden", "lullaby", "antler", "moth"]];
const DRESSED = (rand, text) => (rand.chance(0.5) ? `† ${text} †` : text.replaceAll("a", "▲").replaceAll("o", "0"));

/** For a bass: every note as hard as it goes, so that a kick is under it, and in time with it. */
const heavy = (line) => line.with({ hard: true, means: undefined });
/** A bare fifth where a chord would be bright. */
const gloom = (way) => way.map((e) => (e.chord[0] === 3 ? { ...e, chord: [3, 7, 10] } : e));
/** With something that rises over its last beats, if nothing else is in the air. */
const rising = (from, beats = 4) => ({ ...from, air: from.air ?? join(rest(4 * from.bars - beats), long("rise", beats)) });

/** The one thing a song is remembered by: who does it, and what he does the `n`th time. `tune` is the song's own. */
const SIGNS = (rand, tune) => rand.pick(
  // A bell on the wrong note, a stroke more each time.
  () => ({ is: "the wrong bell", who: churchbell({ level: -3, octave: 3 }), says: (n) => notes(["2:8", "2:4 2:4", "2:8/3 2:8/3 2:8/3"][Math.min(n, 2)]) }),
  // Somebody close to the ear.
  () => ({ is: "a word", who: witch({ level: 1, octave: 4, room: -12, words: [rand.pick("come", "sleep", "no", "down", "one")] }), says: (n) => notes(n ? "5:3/2@whisper 2:3/2@whisper 1:4@whisper -:1" : "-:1 1:4@whisper -:3") }),
  // Far off, and it falls.
  () => ({ is: "from the woods", who: scream(rand.pick("howl", "shriek"), { level: -7, octave: 4, room: 1, echo: -4 }), says: (n) => notes(n ? "5:3>-5 -:1 6:4>-12" : "5:5>-7 -:3") }),
  // The tune's first bar on a box that is running down.
  () => ({ is: "a box runs down", who: musicbox({ level: -1, octave: 5, room: -8 }), says: () => tune.take(4).fast(1 / 2), pace: [1, 0.5] }),
  // An organ's full hand, a fourth too wide, cut dead.
  () => ({ is: "the whole organ", who: organ("full", { level: -4, octave: 3 }), says: (n) => stack(notes("1:2 -:6"), notes("4#:2 -:6"), notes(n ? "8:2 -:6" : "7:2 -:6"), notes(n ? "11#:2 -:6" : "2:2 -:6")) }),
  // A hand in the air that comes down two octaves.
  () => ({ is: "it comes down", who: rand.pick(theremin, saw)({ level: -3, octave: 4, room: -5 }), says: (n) => notes(n ? "8:2~ 9:2~ 5:1~ 2:3" : "8:3~ 1:5") }),
  // A child sings the first of it, and nobody is with her.
  () => ({ is: "a child", who: singer("treble", { level: -1, octave: 4, room: -5, vowel: rand.pick("a", "u") }), says: () => join(tune.take(4), rest(4)) }),
  // A great gong, and a voice under it.
  () => ({ is: "something shuts", who: tamtam({ level: 0 }), says: () => notes("1:8!") }),
  // The lowest key of a piano, and the one beside it.
  () => ({ is: "two keys", who: piano({ level: 0, octave: 2, room: -4, worn: 0.6 }), says: (n) => notes(n ? "1:1! 2:3! 1:4!" : "1:2! 2:6!").how({ rings: [1] }) }),
)();

/** Whoever has the tune. Real voices seldom: one in six is enough. */
const HOOKS = {
  chapel: [() => horn({ level: -2, octave: 4 }), () => trombone({ level: -4, octave: 3 }), () => cello({ level: -1, octave: 3 }), () => viola({ level: -2, octave: 4 }), () => choir({ level: -4, octave: 4 }), () => oboe({ level: -4, octave: 4 })],
  drag: [() => lead({ level: -6, voices: 5, detune: 0.016, open: 2600, room: -6 }), () => bell("dark", { level: -5, room: -6 }), () => clean({ level: -5, room: -4 }), () => epiano({ level: -4, room: -5 }), () => guitar("doom", { level: -8, octave: 3, room: -8 }), () => witch({ level: -4, octave: 4 })],
  hex: [() => bell("dark", { level: -3, room: -5 }), () => tubular({ level: -5, octave: 4 }), () => musicbox({ level: -4, octave: 5 }), () => piano({ level: -3, octave: 4, worn: 0.7, room: -6 }), () => witch({ level: -4 })],
  static: [() => lead({ level: -6, shape: "square", voices: 3, open: 2400, room: -9 }), () => epiano({ level: -4, room: -9, bark: 1.4 }), () => lead({ level: -6, shape: "saw", voices: 2, open: 1500, room: -9 }), () => piano({ level: -3, octave: 4, worn: 1, room: -9 })],
};

/** Triplets over a slow pulse. */
const THREES = hits({ hat: "XooxooXooxoo" }, 1 / 3);
/** A bass on the chords, for who has no other. */
const PULSE = notes("^1:5/2! ^1:3/2!");
/** The beat for a bass: a kick under it and the snare on three, always; only the hats wear as the tune's `k`th copy did, and are others in each scene. */
const DRAWN = (rand, wears) => {
  const snare = rand.pick("--------X-------", "--------X-------", "--------X-----o-", "--------X--o----"), clap = snare.replace(/o/g, "-");
  const top = [THREES, hats(rand, { busy: 0.15, triplet: 0.6 }), hats(rand, { busy: 0.35 }), hits({ hat: "x--x--x--x--x-4-", open: "------x---------" })];
  const turn = hits(rand.pick({ snare: "x-33" }, { snare: "X--X", tom: "-xx-" }, { tom: "x-x-", floor: "-X-X" }, { snare: "--46" }));
  return (low, k, i) => ({ low, drums: stack(kicked(low.loop(32)), counted(hits(i ? { snare, clap } : { snare }), turn, 4).loop(32), wears(k, top[i])) });
};

/** Who comes in half way through four bars. */
const late = (parts) => Object.fromEntries(Object.entries(parts).map(([who, line]) => [who, join(rest(8), line.loop(16).skip(8))]));
/** How a scene ends: a beat short where it gets softer or louder, or with something that rises. */
const ENDS = {
  breath: (from, to) => to.heat < from.heat - 0.2 && { ...from, gap: 1 }, hole: (from, to) => to.heat > from.heat + 0.15 && { ...from, gap: 1 },
  alone: (from, to) => from.sings && to.heat > from.heat && { ...from, gap: 1 }, rises: (from, to) => to.heat > 0.88 && rising(from),
};
/** What has just been done, for a scene to be called by: of two things in one breath the second. */
const deed = (by) => by?.split(", and ").at(-1);
/** A tune's copies, what is born of them, and how both are told over `way`, its own chords; `wears(k, line)` is what the copies of two rounds before did to it, done to another line. */
function lived(rand, seed, mode, { liked, more, stays = rand.fork("word").chance(0.5) }) {
  const under = (line) => gloom(ground(line, mode, 4, { more, last: [1, 6, 4] })), learnt = [], way = under(seed);
  const worn = copied(rand, seed, way, { liked, learnt }), end = worn.at(-1);
  const clean = seatedOn(way, born(rand, end, { tune: seed }, { seed, way: under(end.line), learnt }));
  return { under, way, worn, clean, ...telling(seed, way, stays), wears: (k, line) => join(line.loop(32).slices(2).map((x, i) => follows(worn, k - 2 + i, x))) };
}
/** With its long notes on the chords it is to be sung over. */
const seatedOn = (way, life) => life.map((x) => ({ ...x, line: WEAR.fits.make({ way }, x.line) }));
const telling = (seed, way, stays) => {
  const rounds = (life, k, many = 2) => {
    const all = life.slice(k, k + many), lines = all.map((x) => x.line);
    return { name: all.map((x) => deed(x.by)).find(Boolean) ?? "once more", bars: 4 * all.length, lines, line: join(lines), over: way };
  };
  return {
    rounds,
    /** The one place without a beat: the ruin breaks off, and many hold its notes with their mouths shut, that open; in some songs what they say then is "stay". */
    turned: (last, clean) => ({ name: "the last copy", bars: 4, heat: 0.38, sings: "hum", hook: last.take(8).lasting(16), hum: (stays ? saysLast(clean[0].line, "stay") : clean[0].line).how({ open: [-1, -1, -0.6, 0.1, 0.5], force: [-0.8, -0.5, -0.1, 0.3, 0.5], air: [0.4, 0, -0.3], apart: [0, 1, 1, -0.5] }), over: way }),
    together: (clean) => { const { line, over } = rounds(clean, clean.length - 2); return { name: "both of them", bars: 8, heat: 1, sings: "born", born: line, hook: join(rest(16), seed), over }; },
  };
};

const KINDS = {
  // A hymn: what it no longer sings the 808 has. In the end a choir sings it, all eight bars.
  chapel(rand, mode, { tune: seed, whole }) {
    const life = lived(rand, seed, mode, { liked: ["a hole in the tape", "a hole widens", "a hole swallows its bar", "a note sinks"], more: { 2: -1.6, 3: 0.4 } }), beat = DRAWN(rand, life.wears), blow = long("boom", 32);
    const grave = (line) => heavy(line).map((e, i, all) => (all[i + 1] && rand.chance(0.35) ? { ...e, slide: true } : e));
    const floor = (down) => join(down.bars().map((bar) => (bar.events[0]?.at.is(0) ? bar : PULSE)));
    return {
      bpm: rand.int(64, 78),
      who: {
        hook: rand.pick(HOOKS.chapel)(), other: strings(rand.pick("viola", "cello"), { level: -8, octave: 4 }),
        born: rand.pick(() => choir({ level: -5, octave: 4, room: -6 }), () => organ("principal", { level: -6, octave: 4 }), () => trumpet({ level: -6, octave: 4, room: -5 }), () => singer("soprano", { level: -3, octave: 4, room: -6 }))(),
        pipes: organ(rand.pick("full", "flute", "principal"), { level: -9, octave: 3 }),
        bell: rand.pick(() => churchbell({ level: -7, octave: 3 }), () => tubular({ level: -9, octave: 4 }))(), all: choir({ level: -4, octave: 4, room: -7 }),
      },
      low: { drive: 3.4, ring: 2.4, grit: 1.3, glide: 0.12 },
      route: rand.pick("seed copy sign copy ground kept? turn born both sign", "sign seed copy copy ground/kept turn born both sign", "seed copy copy sign ground turn sign? born both sign"),
      scenes: {
        seed: () => { const { line, over } = life.rounds(life.worn, 0, 1); return { name: "a hymn", bars: 4, heat: 0.4, sings: "hook", hook: line, pipes: over, bell: every(over, 4), over, ...late(beat(PULSE, 0, 0)) }; },
        copy: (n) => {
          const k = 1 + 2 * n, { name, lines, line, over } = life.rounds(life.worn, k), down = grave(join(lines.map((x) => lost(seed, x))));
          return { name, heat: 0.8 + 0.07 * n, sings: "hook", hook: line, over, ...beat(floor(down), k, n), pipes: over, ...(n && { other: beneath(line, over, [-3, -4, -2]) }) };
        },
        ground: () => { const { line, over } = life.rounds(life.worn, 5); return { name: "all of it under the ground", heat: 1, sings: "low", hook: line, over, ...beat(grave(seed.loop(32)), 5, 2), pipes: over, bell: every(over, 2), air: blow }; },
        kept: () => ({ name: "silence kept", bars: 2, heat: 0.36, pipes: life.way.take(8), bell: every(life.way, 4).take(8), over: life.way }),
        turn: () => ({ ...life.turned(life.worn.at(-1).line, life.clean), bell: every(life.way, 4) }),
        born: () => { const { name, line, over } = life.rounds(life.clean, 1); return { name, heat: 0.9, sings: "born", born: line, pipes: over, over, ...beat(PULSE, 0, 1) }; },
        both: () => {
          const over = join(life.way.take(8), life.under(whole).slice(8, 24), life.way.skip(8));
          return { name: "all of it, by all of them", heat: 1, sings: "born", all: stack(whole, whole.octave(-1)).means("sings"), hook: whole, over, ...beat(PULSE, 3, 3), other: beneath(whole, over, [-3, -4, -2]), pipes: over, bell: every(over, 2), air: stack(blow, long("fall", 32)) };
        },
      },
      leaves: [ENDS.breath, ENDS.hole, ENDS.alone, (from, to) => to.heat >= 0.9 && from.heat < 0.9 && rising(from)],
    };
  },
  // A tape under slow drums; what it loses hangs in the air behind it. In the end one hears who was on it.
  drag(rand, mode, { tune: seed, whole }) {
    const life = lived(rand, seed, mode, { liked: ["the reel drags", "a bar sticks", "it sticks closer", "it stays stuck", "it prints through"], more: { 2: -1.8, 3: 0.4 }, stays: false }), beat = DRAWN(rand, life.wears), low = low808(rand, { busy: 0.3, slide: 1 }), blow = long("boom", 32);
    const reel = tape(hits({ kick: rand.pick("X-----x---X-----", "X--x------X--x--"), snare: "--------X-------", hat: "x-x-x-x-x-x-x-x-" }), "break", { bpm: 96, worn: 1, room: 0.7 });
    return {
      bpm: rand.int(64, 78), swing: rand.pick(0.5, 0.56, 0.6),
      who: {
        hook: rand.pick(HOOKS.drag)(), she: singer("soprano", { level: 0, octave: 4, room: -14 }), tape: drums("break", { level: -9, room: -10 }),
        born: rand.pick(() => piano({ level: -3, octave: 4, room: -6 }), () => flute({ level: -4, octave: 5, room: -5 }), () => singer("soprano", { level: -3, octave: 4, room: -5 }), () => bell("glass", { level: -6, octave: 5, room: -5 }))(),
        haze: rand.pick(() => choir({ level: -13, room: -3 }), () => haze(rand.pick("dark", "air", "glass"), { level: -12, room: -3 }))(),
        other: rand.pick(() => strings("cello", { level: -7, octave: 3 }), () => horn({ level: -6, octave: 3 }), () => lead({ level: -11, shape: "square", voices: 2, open: 1200, room: -4 }))(),
      },
      low: { drive: 3, ring: 2.6, grit: 1.2, glide: 0.14 },
      route: rand.pick("seed copy sign copy rush/copy stop? turn born both sign", "sign seed copy copy rush stop? turn born both sign", "seed copy copy sign rush turn stop? born both sign", "seed copy stop? copy sign copy turn born both sign"),
      scenes: {
        seed: () => { const { line, over } = life.rounds(life.worn, 0, 1); return { name: "a tape", bars: 4, heat: 0.4, sings: "hook", hook: line, haze: over, over, ...late(beat(low, 0, 0)) }; },
        copy: (n) => { const k = 1 + 2 * n, { name, lines, line, over } = life.rounds(life.worn, k); return { name, heat: 0.82 + 0.06 * n, sings: "hook", hook: line, over, ...beat(low, k, n), haze: over, ...(n && { other: join(lines.map((x) => lost(seed, x))), air: blow }) }; },
        rush: () => { const [a, b] = life.worn.slice(5); return { name: "two copies at once", bars: 4, heat: 0.93, sings: "hook", hook: join(a.line.take(8), b.line.skip(8)), haze: life.way, over: life.way, ...beat(low, 5, 3) }; },
        stop: () => ({ name: "it stops", bars: 2, heat: 0.4, sings: "hook", hook: life.worn.at(-1).line.take(4).loop(8), haze: life.way.take(8), over: life.way, tape: reel, pace: [0.85, 0.45] }),
        turn: () => ({ ...life.turned(life.worn.at(-1).line, life.clean), haze: life.way }),
        born: () => { const { name, line, over } = life.rounds(life.clean, 1); return { name, heat: 0.9, sings: "born", born: line, haze: over, over, ...beat(low, 0, 1) }; },
        // All eight bars of it, once, over all of them; then the tape is with her.
        both: () => {
          const over = join(life.under(whole).take(16), life.way), she = seated(saysLast(whole, "stay").means("sings"), `e ${mode}`, { octave: 4 }, [63, 80]);
          return { name: "she who was on it", heat: 1, sings: "born", she, hook: join(rest(16), seed), other: beneath(whole, over), over, ...beat(low, 3, 3), haze: over, air: stack(blow, long("fall", 32)) };
        },
      },
      leaves: [ENDS.breath, ENDS.hole, ENDS.alone, ENDS.rises],
    };
  },
  // A spell: each word is the one before it, rewritten letter by letter, and a tom says the word of two rounds ago.
  hex(rand, mode, { rules, letters, tune: seed }) {
    const all = words(rules, 7), says = (k) => chanted(all[k], letters).means("speaks"), under = (line) => gloom(ground(line, mode, 4, { more: { 2: -1.8, 5: 0.6 }, last: [1, 6, 4] }));
    // (At the turn the words are read from the right, and begun again at the next bar.)
    const back = chanted(backwards(all[4]), letters), home = under(seed), life = telling(seed, home, rand.fork("word").chance(0.5)), end = back.events.at(-1);
    const last = back.take(4 * Math.ceil((end.at + end.dur) / 4)).loop(16), clean = seatedOn(home, born(rand, { term: "tune", line: last }, { tune: last }, { seed, way: under(last) }));
    const great = stack(hits({ kick: "X-----X---X-----", clap: "--------X-------" }), THREES).loop(16), more = hits({ kick: "X-----X---X--X--", clap: "--------X-------", hat: "x-xxx-x-x-xxx-6-", china: "X---------------" }).loop(16);
    const shiver = (over) => over.with({ tone: "trem" }), beat = (over, drums) => ({ over, deep: over.roots(), low: over.roots(), drums }), chant = (k) => stack(great, drummed(says(k - 2)));
    const behind = (k) => inGaps(says(k), join(rest(8), says(k - 1).take(8)));
    return {
      bpm: rand.int(72, 86),
      who: {
        low: reese({ level: -9, open: 500, drive: 3 }), hook: rand.pick(HOOKS.hex)(),
        born: rand.pick(() => choir({ level: -5, octave: 4, room: -5 }), () => singer("soprano", { level: -4, octave: 4, room: -5 }), () => saw({ level: -5, octave: 4, room: -5 }), () => viola({ level: -3, octave: 4, room: -5 }))(),
        under: rand.pick(() => voice("oh", { choir: true, level: -7, octave: 2, room: -5 }), () => trombone({ level: -6, octave: 2, room: -5 }), () => cello({ level: -5, octave: 2, room: -5 }))(),
        haze: strings("violin", { level: -15, octave: 5, players: 5, room: -3 }),
      },
      low: { drive: 2, ring: 3 }, deep: true,
      route: rand.pick("one sign word word dark? heard turn born both unsaid sign", "sign one word sign? word heard turn born both unsaid sign", "one word word sign heard dark? turn born both unsaid sign", "sign one word dark word heard turn born both unsaid sign"),
      scenes: {
        one: () => { const line = join(chanted(all[0], letters, 8), chanted(all[1], letters, 8)).means("speaks"), over = under(line); return { name: "one letter", bars: 4, heat: 0.36, sings: "hook", hook: line, haze: shiver(over), ...late(beat(over, great)), over }; },
        word: (n) => {
          const k = 2 + 2 * n, pair = [k, k + 1], line = join(pair.map(says)), over = join(pair.map((i) => under(says(i))));
          return { name: `${all[k + 1].length} letters`, heat: 0.62 + 0.2 * n, sings: "hook", hook: line, haze: shiver(over), ...beat(over, join(pair.map(chant))), under: join(pair.map(behind)) };
        },
        dark: () => { const line = says(2).mirror(letters.a.says[0]).octave(1), over = under(line); return { name: "in the dark", bars: 4, heat: 0.4, sings: "under", under: line, haze: shiver(over), ...beat(over, great) }; },
        heard: () => { const line = join(says(6), chanted(backwards(all[6]), letters)).means("speaks"), over = under(line); return { name: `all ${all[6].length}, and back`, heat: 1, sings: "hook", hook: line, ...beat(over, join(chant(5), more)), haze: shiver(over), air: stack(long("boom", 32), long("fall", 32)) }; },
        turn: () => ({ ...life.turned(last, clean), name: "read from the right", haze: shiver(home) }),
        born: () => { const { name, line, over } = life.rounds(clean, 1); return { name, heat: 0.88, sings: "born", born: line, haze: shiver(over), ...beat(over, join(chant(3), chant(4))) }; },
        both: () => ({ ...life.together(clean), haze: shiver(home), ...beat(home, join(chant(5), more)), air: stack(long("boom", 32), long("fall", 32)) }),
        unsaid: () => { const line = join(chanted(all[2], letters, 8), chanted(all[0], letters, 8)).means("speaks"), over = under(line); return { name: "unsaid", bars: 4, heat: 0.38, sings: "hook", hook: line, haze: shiver(over), over, pace: [1, 0.7] }; },
      },
      leaves: [ENDS.hole, ENDS.breath, (from, to) => to.heat > 0.9 && rising({ ...from, gap: 1 })],
    };
  },
  // A tape with holes: where a note is lost stands a blow, and it stays, under what is born too.
  static(rand, mode, { tune: seed }) {
    const life = lived(rand, seed, mode, { liked: ["a hole in the tape", "a hole widens", "the head jumps", "a bar is spliced backwards"], more: { 2: -1.4, 3: 0.4 } }), rot = rand.int(4, 8);
    const top = [THREES, hats(rand, { busy: 0.5 }), hits({ hat: "xxxxxxxxxxxxxx44" }), hits({ ride: "x---x---x---x---", hat: "x-x-x-x-x-x-x-x-" })], clap = hits({ clap: "--------X-------" });
    /** Blows where any copy up to these two lost something. */
    const beat = (upto, k, i) => { const all = upto.map((n) => blows(seed, life.worn.slice(0, n + 1).map((x) => x.line))); return { low: join(all.map((x) => x.low)), drums: stack(join(all.map((x) => x.struck)), counted(clap, hits({ clap: "X-33" }), 4).loop(32), life.wears(k, top[i])) }; };
    const noise = tape(hits({ ride: "x---x---x---x---" }), "break", { bpm: 80, worn: 1, room: 0.9 }), hiss = (n) => noise.crush(rot + 4 * n);
    return {
      bpm: rand.int(68, 86),
      who: {
        hook: rand.pick(HOOKS.static)(),
        born: rand.pick(() => bell("glass", { level: -5, room: -5, echo: -9 }), () => musicbox({ level: -5, octave: 5, room: -5 }), () => strings("violin", { level: -5, octave: 4, room: -4 }), () => theremin({ level: -5, octave: 4, room: -5 }))(),
        haze: haze(rand.pick("air", "glass", "dark"), { level: -10, room: -4 }), hiss: drums("break", { level: -12 }),
      },
      press: 0.7, low: { drive: 5, ring: 1.4, grit: 1.6 },
      route: rand.pick("seed copy sign copy eaten turn born both sign", "sign seed copy copy eaten turn sign? born both sign", "seed copy copy sign eaten turn born both sign", "seed sign copy copy eaten sign turn born both sign"),
      scenes: {
        seed: () => { const { line, over } = life.rounds(life.worn, 0, 1); return { name: "a tape", bars: 4, heat: 0.38, sings: "hook", hook: line, haze: over, hiss: hiss(0), over, ...late(beat([0], 0, 0)) }; },
        copy: (n) => { const k = 1 + 2 * n, { name, line, over } = life.rounds(life.worn, k); return { name, heat: 0.8 + 0.08 * n, sings: "hook", hook: line, over, ...beat([k, k + 1], k, n), hiss: hiss(n + 1), haze: over }; },
        eaten: () => { const { line, over } = life.rounds(life.worn, 5); return { name: "eaten by its blows", heat: 1, sings: "hook", hook: line, over, ...beat([5, 6], 5, 2), haze: over, hiss: hiss(3), air: long("boom", 32) }; },
        turn: () => ({ ...life.turned(life.worn.at(-1).line, life.clean), hiss: hiss(3).take(4).lasting(16) }),
        born: () => { const { name, line, over } = life.rounds(life.clean, 1); return { name, heat: 0.9, sings: "born", born: line, haze: over, over, ...beat([2, 3], 0, 0) }; },
        both: () => ({ ...life.together(life.clean), ...beat([4, 6], 3, 3), haze: life.way, air: stack(long("boom", 32), long("fall", 32)) }),
      },
      leaves: [ENDS.breath, ENDS.hole, ENDS.alone, ENDS.rises],
    };
  },
  // Dance music at half its pace: a cut voice has the tune, behind a wall of saws that comes nearer; then the doors open.
  rave(rand, mode, { tune: seed }) {
    const life = lived(rand, seed, mode, { liked: ["a bar sticks", "it sticks closer", "it stays stuck", "the head jumps"], more: { 2: -1.6, 5: 0.4 } }), beat = DRAWN(rand, life.wears), low = low808(rand, { busy: 0.45, slide: 0.8 }), blow = long("boom", 32);
    const gate = rand.pick("X--x--x-X--x--x-", "X---x-x---x-x---", "X-x-X-x-X-x-X-xx", "X--X--X--X--X-X-"), cut = life.way.struck(gate).short(0.7);
    return {
      bpm: rand.int(70, 84), swing: rand.pick(0.5, 0.5, 0.55),
      who: {
        hook: rand.pick(() => lead({ level: -6, voices: 7, detune: 0.02, open: 3400, room: -7 }), () => stab("hoover", { level: -8, octave: 4, room: -8 }), () => supersaw({ level: -9, octave: 4, detune: 0.5, open: 5000, room: -8 }))(),
        born: rand.pick(() => lead({ level: -7, voices: 3, detune: 0.01, open: 6000, room: -6 }), () => piano({ level: -3, octave: 5, room: -7 }), () => choir({ level: -5, octave: 4, room: -6 }), () => bell("glass", { level: -6, octave: 5, room: -6 }))(),
        wall: supersaw({ level: -13, octave: 3, detune: 0.6, open: 2600, room: -6 }),
        chop: voice(rand.pick("ah", "oh", "eh"), { level: -7, octave: 4, room: -8 }), haze: haze(rand.pick("warm", "air"), { level: -12, room: -4 }),
      },
      low: { drive: 4, ring: 1.8, grit: 1.4, glide: 0.09 },
      route: rand.pick("far bits sign bits doors turn born both sign", "sign far bits bits doors sign? turn born both sign", "far bits bits sign doors turn sign? born both sign", "far sign bits bits doors turn born both sign"),
      scenes: {
        far: () => ({ name: "through a wall", bars: 4, heat: 0.38, sings: "chop", chop: seed, wall: cut, haze: life.way, over: life.way, ...late(beat(low, 0, 0)), sweep: { wall: [0.35, 0.5] } }),
        bits: (n) => { const k = 1 + 2 * n, { name, line, over } = life.rounds(life.worn, k); return { name, heat: 0.76 + 0.08 * n, sings: "chop", chop: line, wall: cut, haze: over, over, ...beat(low, k, n), sweep: { wall: [0.5 + 0.1 * n, 0.6 + 0.15 * n] } }; },
        doors: () => ({ name: "the doors", heat: 0.96, sings: "hook", hook: seed.loop(32), wall: cut, chop: join(rest(16), lost(seed, life.worn.at(-1).line)), haze: life.way, over: life.way, ...beat(low, 5, 2), air: stack(blow, long("fall", 32)) }),
        turn: () => ({ ...life.turned(life.worn.at(-1).line, life.clean), haze: life.way }),
        born: () => { const { name, line, over } = life.rounds(life.clean, 1); return { name, heat: 0.9, sings: "born", born: line, wall: cut, haze: over, over, ...beat(low, 0, 1) }; },
        both: () => ({ ...life.together(life.clean), wall: cut, haze: life.way, ...beat(low, 3, 3), air: stack(blow, long("fall", 32)) }),
      },
      leaves: [ENDS.hole, ENDS.breath, ENDS.alone, ENDS.rises],
    };
  },
};
const MODES = { chapel: ["minor", "phrygian", "harmonic"], drag: ["phrygian", "minor", "hijaz"], hex: ["phrygian", "hijaz", "harmonic"], static: ["minor", "phrygian"], rave: ["minor", "phrygian", "minor"] };

/** Four bars that go round, `tune`, and the `whole` of eight they are from: its first and last; or a spell and its fourth word. */
const seeded = (rand, kind) => {
  if (kind === "hex") { const { rules, letters } = spell(rand); return { rules, letters, tune: chanted(words(rules, 4)[3], letters).means("speaks") }; }
  if (kind !== "chapel") { const whole = omen(rand, { quick: kind === "static" || kind === "rave" }).means("aches"); return { whole, tune: join(whole.take(12), whole.skip(28)) }; }
  const whole = air(rand, { rhythm: rand.pick(rows("2 2 | 3 1 | 1 1 2"), rows("3 1 | 2 2 | 2 1 1"), rows("3/2 1/2 2 | 3 1 | 1 1 2"), rows("1 1 2 | 4 | 2 2")), leap: 0.4, top: 8, low: -1 }).means("aches");
  return { whole, tune: join(whole.take(8), whole.skip(24)) };
};

export default function witchHouse(rand) {
  const kind = rand.pick(Object.keys(KINDS)), mode = rand.pick(MODES[kind]), seed = seeded(rand, kind);
  const sign = SIGNS(rand, seed.tune), { bpm, swing, who, low, deep, press, route, scenes, leaves } = KINDS[kind](rand, mode, seed);
  const all = { ...scenes, sign: (n) => ({ name: sign.is, bars: 2, heat: 0.38, bare: true, sign: sign.says(n), pace: sign.pace ?? 1 }) };
  // (Its tonic is drawn later, from three semitones under e to three over it.)
  const guest = visitor(rand), sections = journey(rand, route, all, leaves, { bars: 8 }, (scenes) => guest.comes(scenes, { key: `e ${mode}` }));
  // (A sign on the way would stop the beat: it opens a song, or ends it.)
  const told = sections.filter((s, i) => !s.sign || !i || i === sections.length - 1);
  return song({
    title: DRESSED(rand, SPELLS.map((all) => rand.pick(all)).join(" ")), kind, key: `${rand.pick("d", "e", "f", "f#", "g", "c#")} ${mode}`, bpm, swing,
    players: { drums: drums("machine", { level: -3, room: -11, ...(press && { press }) }), [deep ? "deep" : "low"]: sub808({ level: -4, ...low }), ...who, hum: choir({ level: -6, octave: 4, room: -5 }), sign: sign.who, air: sweeps({ level: -8 }), ...guest.players },
    master: { loud: 0.5, room: 5, dark: 0.5, size: 1.8, echo: 1, again: 0.5, top: -3 },
  }, function* () { yield* told; });
}
