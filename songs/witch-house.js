// Witch house. Something was sung once, and all one has is the tape. It goes round, and
// each time round it is a copy of the last time: what is damaged stays damaged, what is
// lost somebody else has. Then there is a silence, and one hears once what it was about.
// Five kinds, and each keeps something else back till then:
//
// chapel   verse after verse there is less of a hymn, and the 808 has what nobody sings. Kept back: that
//          there is more of it than the four bars they knew, that many sing, and the great third.
// drag     all of it is on a reel that runs slower each time, and lower by as much. Kept back: its own
//          speed, and who sang. At her last note she says "stay"; and the tape does.
// static   each note that is lost leaves a blow. Kept back: that a bass can sing. When nobody has the
//          tune any more, the blows have it.
// rave     somebody goes home humming, slow, past a party behind a wall, and the nearer it is the less
//          he knows how his went. Kept back: that it is the same tune, twice as fast.
// hex      a word that gets longer, over one bare fifth. Kept back: chords. Each letter opens one.
//
// And one sign a song: something that stands alone, and that nobody explains.
import { song, hits, tape, join, stack, rest, notes, chords, beneath, hats, low808, kicked } from "../music/index.js";
import { rows } from "../music/counterpoint.js";
import { air, counted, every, journey, long, omen, ways } from "../music/old.js";
import { seated } from "../music/living.js";
import { backwards, blows, born, chanted, chorded, copied, doors, drummed, follows, hollow, inGaps, lost, opened, slowed, spell, within, words } from "../music/witch-house.js";
import { saysLast } from "../music/words.js";
import { visitor } from "../music/invented.js";
import { bell, cello, choir, churchbell, clean, drums, epiano, guitar, haze, horn, lead, musicbox, organ, oboe, piano, reese, saw, scream, singer, stab, strings, sub808, supersaw, sweeps, tamtam, theremin, trombone, tubular, viola, voice, witch } from "../players/index.js";

const SPELLS = [["black", "white", "salt", "ash", "bone", "silver", "drowned", "opal", "grey", "crushed", "holy", "smoke", "winter", "mirror", "burnt", "third"], ["velvet", "chapel", "ritual", "teeth", "lace", "hours", "sister", "altar", "milk", "veil", "coven", "candle", "ghost", "swan", "prayer", "wrist", "garden", "lullaby", "antler", "moth"]];
const DRESSED = (rand, text) => (rand.chance(0.5) ? `† ${text} †` : text.replaceAll("a", "▲").replaceAll("o", "0"));

/** For a bass: every note as hard as it goes, so that a kick is under it, and in time with it. */
const heavy = (line) => line.with({ hard: true, means: undefined });
/** A way into a hotter scene: something rises over the last bar, if nothing else is in the air. */
const rising = (from, to) => to.heat > from.heat && { ...from, air: from.air ?? join(rest(4 * from.bars - 4), long("rise", 4)) };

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

/** What the feet, the hands and the hats do under half a pace; no two scenes the same. */
const DRAWN = (rand) => {
  const snare = rand.pick("--------X-------", "--------X-------", "--------X-----o-", "--------X--o----"), clap = snare.replace(/o/g, "-");
  const top = [hats(rand, { busy: 0.15, triplet: 0.6 }), hats(rand, { busy: 0.35 }), hits({ hat: "x---x---x---x-3-" }), hits({ hat: "x--x--x--x--x-4-", open: "------x---------" }), hits({ ride: "x---x---x---x---", rim: "---x------x-----" })];
  return { snare: hits({ snare }), both: hits({ snare, clap }), top: (i) => top[i % top.length], turn: hits(rand.pick({ snare: "x-33" }, { snare: "X--X", tom: "-xx-" }, { tom: "x-x-", floor: "-X-X" }, { snare: "--46" })) };
};

/** What has just been done, for a scene to be called by: of two things in one breath the second. */
const deed = (by) => by?.split(", and ").at(-1);
/** What each kind's tapes have a weakness for. */
const LIKED = {
  chapel: ["a hole in the tape", "a hole widens", "a hole swallows its bar", "a note sinks"], drag: ["the reel drags", "a bar sticks", "it sticks closer", "it stays stuck", "it prints through"],
  static: ["a hole in the tape", "a hole widens", "the head jumps", "a bar is spliced backwards"], rave: ["a bar sticks", "it sticks closer", "it stays stuck", "the head jumps"],
};
/**
 * A tune's copies as they are told. `from(k)` are two times round from the `k`th on, under them doors that are others each time;
 * `wears(k, line)` is what the copies of two rounds before did to the tune, done to another, two rounds of it.
 */
function told(rand, seed, mode, liked) {
  const worn = copied(rand, seed, { liked }), over = (k) => doors(rand.fork(`doors ${k}`), worn[k].line, mode, { ends: k % 2 ? "open" : "home" });
  return {
    worn, last: worn.at(-1).line,
    from: (k, many = 2) => { const all = worn.slice(k, k + many); return { name: all.map((x) => deed(x.by)).find(Boolean) ?? "once more", bars: 4 * all.length, line: join(all.map((x) => x.line)), over: join(all.map((_, i) => over(k + i))), gone: join(all.map((x) => lost(seed, x.line))) }; },
    wears: (k, line) => join(line.loop(32).slices(2).map((x, i) => follows(worn, k - 2 + i, x))),
  };
}
/** Five seconds in which there is nobody, once whoever was there has put down what he had. */
const nobody = (name, bpm, hit) => ({ name, bars: 1, heat: 0.4, pace: Math.round(48000 / bpm) / 1000, bare: true, drums: hits({ [hit]: "x" }, 4) });
/** What is said and over before its time is, begun again at the next bar. */
const round = (line) => { const end = line.events.at(-1); return line.take(4 * Math.ceil((end.at + end.dur) / 4)).loop(line.len); };
/** Twelve to a bar, over feet that go in four, and slowly. */
const THREES = hits({ hat: "XooxooXooxoo" }, 1 / 3).and(hits({ open: "-----------x" }, 1 / 3).events);

const KINDS = {
  // Verse after verse there are fewer who sing, and they are less of one mind. Then all who ever sang it.
  chapel({ arc, mode, key, seed, whole, tape: { from, last, wears } }) {
    const bpm = arc.int(64, 76), { snare, both, top, turn } = DRAWN(arc), blow = long("boom", 32), own = ways(4), dark = (way) => hollow(way, mode), hand = (i) => counted(stack(i ? both : snare, i ? top(i) : null), turn, 4);
    /** What nobody sings any more is in the ground; and where all is sung, only the ground. */
    const floor = (gone, over) => heavy(join(gone.bars().map((bar, i) => (bar.events.length ? bar : over.roots().slice(4 * i, 4 * i + 4)))));
    return {
      bpm,
      who: {
        hook: arc.pick(HOOKS.chapel)(), other: strings(arc.pick("viola", "cello"), { level: -8, octave: 4 }), hum: choir({ level: -9, octave: 3, singers: 2, room: -5 }), all: choir({ level: -3, octave: 4, singers: 4, room: -7 }),
        pipes: organ(arc.pick("full", "flute", "principal"), { level: -9, octave: 3 }), bell: arc.pick(() => churchbell({ level: -7, octave: 3 }), () => tubular({ level: -9, octave: 4 }))(), haze: haze("dark", { level: -15, room: -3 }),
      },
      low: { drive: 3.4, ring: 2.4, grit: 1.3, glide: 0.12 },
      route: arc.pick("hymn verse sign verse empty hush crown after sign", "sign hymn verse verse empty hush crown after sign", "hymn sign verse verse empty hush crown after sign?"),
      scenes: {
        hymn: () => { const { line, over } = from(0, 1), way = dark(over); return { name: "four bars of a hymn", bars: 4, heat: 0.42, sings: "hook", hook: line, pipes: way, bell: every(way, 4), over: way }; },
        // (The choir holds the chords, and the pipes go up and down in them.)
        verse: (n) => {
          const k = 1 + 2 * n, { name, line, over, gone } = from(k), way = dark(over), low = floor(gone, way), apart = [0.1 + 0.4 * n, 0.5 + 0.5 * n];
          return { name, heat: 0.68 + 0.1 * n, sings: "hook", hook: line, over: way, pipes: way.arp(n ? 1 / 2 : 1, n ? [0, 1, 2, 1, 3, 1, 2, 1] : [0, 2, 1, 2]).means("speaks"), low, drums: stack(kicked(low), wears(k, hand(n))), hum: way.how({ open: [-1], apart }), ...(n && { other: beneath(line, way, [-3, -4, -2]), bell: every(way, 2) }) };
        },
        // One of them is left, and a bell that was for everybody.
        empty: () => { const { over } = from(6, 1), way = dark(over); return { name: "nobody else comes", bars: 4, heat: 0.38, bare: true, hook: last, bell: every(way, 2), over: way, pace: [0.95, 0.8] }; },
        hush: () => nobody("the door", bpm, "floor"),
        // First only those who sing, and the pipes; then the ground comes in under them, and at the end the last chord is a great one.
        crown: () => {
          const once = doors(arc.fork("many"), whole, mode, { half: "open", ends: "evaded" }), again = doors(arc.fork("all"), whole, mode, { half: "open", ends: "light" }), way = join(once, again), second = (line) => join(rest(32), line), low = heavy(again.roots());
          return {
            name: "everybody who ever sang it", bars: 16, heat: 1, bare: true, over: way, all: stack(whole, whole.octave(-1)).loop(64).means("sings").how({ apart: [0.8, 0, -0.5, -0.5, -0.5, -0.5], open: [-0.2, 0, 0.2, 0.5, 0.6] }), pipes: way, bell: join(every(once, 4), every(again, 1)),
            hook: second(whole), other: second(beneath(whole, again)), haze: second(again), low: second(low), drums: second(stack(kicked(low), hand(1).loop(32))), air: second(stack(blow, long("fall", 32))),
          };
        },
        // Now he knows how it went on.
        after: () => { const line = whole.slice(8, 24), way = dark(doors(arc.fork("after"), line, mode, { ends: "open" })); return { name: "the four bars nobody knew", bars: 4, heat: 0.36, bare: true, hook: line, pipes: way, over: way, pace: [0.95, 0.7] }; },
      },
      leaves: [own.breath, own.hole, rising],
    };
  },
  // One reel, played over and over, a semitone lower each time, and by that much slower. Then as it was recorded.
  drag({ arc, mode, key, seed, whole, tape: { from, last, wears } }) {
    const bpm = arc.int(82, 98), own = ways(4), { snare, both, top, turn } = DRAWN(arc), low = low808(arc, { busy: 0.3, slide: 1 }), SLOW = 7;
    const beat = (k, i) => { const bass = wears(k, low); return { low: bass, drums: stack(kicked(bass), wears(k, counted(stack(i ? both : snare, top(i)), turn, 4))) }; };
    const reel = tape(hits({ kick: arc.pick("X-----x---X-----", "X--x------X--x--"), snare: "--------X-------", hat: "x-x-x-x-x-x-x-x-" }), "break", { bpm: 96, worn: 1, room: 0.7 });
    const [who, ...reach] = arc.pick(["soprano", 60, 81], ["alto", 55, 76], ["treble", 60, 81]);
    return {
      bpm, swing: arc.pick(0.5, 0.56, 0.6),
      who: {
        // (She stands beside one: everybody else is in the room.)
        hook: arc.pick(HOOKS.drag)(), tape: drums("break", { level: -9, room: -10 }), she: singer(who, { level: 0, octave: 4, room: -17, echo: -30 }),
        haze: arc.pick(() => choir({ level: -13, room: -3 }), () => haze(arc.pick("dark", "air", "glass"), { level: -12, room: -3 }))(),
        other: arc.pick(() => strings("cello", { level: -7, octave: 3 }), () => horn({ level: -6, octave: 3 }), () => lead({ level: -11, shape: "square", voices: 2, open: 1200, room: -4 }))(),
      },
      low: { drive: 3, ring: 2.6, grit: 1.2, glide: 0.14 },
      route: arc.pick("sign reel copy copy both stop hush she stays", "reel copy sign copy both stop hush she stays", "reel copy copy sign both? stop hush she stays"),
      scenes: {
        reel: () => { const { line, over } = from(0, 1); return { name: "a reel", bars: 4, heat: 0.42, sings: "hook", hook: line, haze: over, over, ...slowed(key, 3) }; },
        copy: (n) => { const k = 1 + 2 * n, { name, line, over, gone } = from(k); return { name, heat: 0.72 + 0.08 * n, sings: "hook", hook: line, over, ...beat(k, n), ...(n ? { other: gone } : { haze: over }), ...slowed(key, 4 + n) }; },
        // Two copies in the time of one.
        both: () => { const { line, over } = from(5); return { name: "two copies at once", bars: 4, heat: 0.86, sings: "hook", hook: join(line.take(8), line.skip(24)), over: over.take(16), ...beat(5, 2), tape: reel.slow(1.5).take(4), ...slowed(key, 6) }; },
        stop: () => { const { over } = from(6, 1); return { name: "it stops", bars: 2, heat: 0.4, bare: true, hook: last.take(4).loop(8), haze: over.take(4), over, ...slowed(key, SLOW, 16) }; },
        hush: () => nobody("the reel is off", bpm, "rim"),
        // Two bars of her, and nobody. Then those who played that day.
        she: () => {
          const over = doors(arc.fork("that day"), whole, mode, { half: "open" }), from = (line) => join(rest(8), line.loop(32).skip(8)), bass = low808(arc.fork("low"), { busy: 0.45, slide: 0.6 }).loop(32), sung = seated(saysLast(whole, "stay"), key, { octave: 4 }, reach);
          return { name: "what was on it", heat: 1, bare: true, over, she: sung.means("sings"), haze: from(over), other: from(beneath(whole, over)), low: from(bass), drums: from(stack(kicked(bass), counted(stack(both, top(3)), turn, 4).loop(32))), air: join(rest(4), long("rise", 4), long("fall", 24)) };
        },
        // It stays: before the bar she said it in the reel sticks, closer and closer, and runs down.
        stays: () => ({ name: "it stays", bars: 3, heat: 0.37, bare: true, hook: join([2, 2, 2, 1, 1, 1 / 2, 1 / 2, 1 / 2, 1 / 2].map((beats) => whole.slice(24, 24 + beats)), rest(2)), tape: reel.slow(2).loud(0.5), over: chords("i5").loop(12), ...slowed(key, SLOW, 18) }),
      },
      leaves: [own.breath, own.hole, rising],
    };
  },
  // A spell: each word is the one before it, rewritten letter by letter, and the drums say the word of two rounds ago. Under it one fifth, and it does not move.
  hex({ rand, arc, mode, seed, rules, letters }) {
    const all = words(rules, 7), says = (k) => round(chanted(all[k], letters)).means("speaks"), bpm = arc.int(72, 84), fifth = chords("i5"), own = ways(4);
    const blow = hits({ kick: "X---------------", snare: "--------X-------" }), great = hits({ kick: "X-----X---X-----", clap: "--------X-------" }), still = (bars) => { const over = fifth.loop(4 * bars); return { over, haze: over.with({ tone: "trem" }) }; }, voices = (over) => ({ deep: over.roots(), low: over.roots() });
    const strokes = (k) => (k < 2 ? hits({ floor: "X---------------" }).loop(16) : counted(drummed(says(k - 2)), hits({ tom: "xxXx", floor: "X--X" }), 4)).means("drags");
    /** In the dark behind a word, the one before it. */
    const behind = (k) => inGaps(says(k), join(rest(8), says(k - 1).take(8)));
    // What comes of it: a word read from the right, and what grows out of that.
    const last = round(chanted(backwards(all[4]), letters)), comes = born(rand, { term: "tune", line: last }, { tune: last }, { seed, way: doors(arc.fork("comes"), last, mode) }).slice(-2);
    // The longest word that eight bars have room for, said at half its pace: each letter opens a door, and holds it.
    const slow = (k) => [...all[k]].reduce((sum, c) => sum + 2 * letters[c].long, 0), called = all.findLastIndex((_, k) => slow(k) <= 32), whole = round(chanted(all[called], letters, 16).fast(1 / 2)), way = chorded(whole, opened(arc.fork("doors"), { letters }, mode));
    return {
      bpm,
      who: {
        great: drums("machine", { level: -4, room: -5 }), low: reese({ level: -9, open: 500, drive: 3 }), hook: arc.pick(HOOKS.hex)(), called: choir({ level: -4, octave: 4, singers: 2, room: -5 }),
        born: arc.pick(() => singer("soprano", { level: -4, octave: 4, room: -7 }), () => saw({ level: -5, octave: 4, room: -5 }), () => viola({ level: -3, octave: 4, room: -5 }), () => theremin({ level: -5, octave: 4, room: -5 }))(),
        under: arc.pick(() => voice("oh", { choir: true, level: -7, octave: 3, room: -5 }), () => trombone({ level: -6, octave: 3, room: -5 }), () => cello({ level: -5, octave: 3, room: -5 }))(), haze: strings("violin", { level: -12, octave: 4, room: -3 }),
      },
      drums: "metal", low: { drive: 2, ring: 3 }, deep: true,
      route: arc.pick("one sign word word all dark? hush opens unsaid sign", "sign one word word all dark? hush opens unsaid sign", "one word sign word all hush opens unsaid sign"),
      scenes: {
        one: () => ({ name: "one letter", bars: 4, heat: 0.38, sings: "hook", hook: join(says(0).take(8), says(1).take(8)), ...still(4), pace: [0.9, 1] }),
        word: (n) => { const pair = [2 + 2 * n, 3 + 2 * n], base = still(8); return { name: `${all[pair[1]].length} letters`, heat: 0.6 + 0.14 * n, sings: "hook", hook: join(pair.map(says)), ...base, drums: join(pair.map(strokes)), under: join(pair.map(behind)), ...(n && { great: blow, ...voices(base.over), haze: null }) }; },
        all: () => { const base = still(4); return { name: `all ${all[6].length}, in one breath`, bars: 4, heat: 0.84, sings: "hook", hook: says(6), ...base, drums: strokes(6), great, ...voices(base.over) }; },
        dark: () => ({ name: "in the dark", bars: 4, heat: 0.38, bare: true, under: says(2).mirror(letters.a.says[0]).octave(1), ...still(4) }),
        hush: () => nobody("nothing comes", bpm, "floor"),
        // They say it slowly, with their mouths shut at first; and it is all doors. Then what was behind them.
        opens: () => {
          const two = way.loop(64), second = (line) => join(rest(32), line), roots = way.roots(), told = within(join(comes.map((x) => x.line)), way);
          return {
            name: "each letter is a door", bars: 16, heat: 1, bare: true, over: two, called: two.how({ open: [-1, -0.2, 0.4, 0.6, 0.6], apart: [0.6, 0, -0.5, -0.5] }), hook: join(rest(16), within(whole, way).skip(16), within(whole, way)).means("speaks"),
            deep: two.roots(), low: second(roots), great: join(blow.loop(32), stack(great, THREES).loop(32)), drums: second(join(strokes(4), strokes(5))), born: second(told), haze: second(way.with({ tone: "trem" })), air: join(long("boom", 32), stack(long("boom", 32), long("fall", 32))),
          };
        },
        unsaid: () => ({ name: "unsaid", bars: 4, heat: 0.38, bare: true, hook: join(chanted(all[2], letters, 8), chanted(all[0], letters, 8)).means("speaks"), ...still(4), pace: [1, 0.7] }),
      },
      leaves: [own.hole, own.breath, (from, to) => rising({ ...from, gap: 1 }, to)],
    };
  },
  // Where a note is lost stands a blow, and stays, until there is hardly a tune. Then nobody is there but the blows.
  static({ rand, arc, mode, key, seed, tape: { worn, from, last, wears } }) {
    const bpm = arc.int(68, 84), own = ways(4), noise = tape(hits({ hat: "x-x-x-x-x-x-x-x-", ride: "x---x---x---x---" }), "break", { bpm: 80, worn: 1, room: 0.9 }), rot = arc.int(4, 8), hiss = (n) => noise.crush(rot + 4 * n);
    const top = [hits({ hat: "x-x-x-x-x-x-x-x-" }), hats(arc, { busy: 0.5 }), hits({ hat: "xxxxxxxxxxxxxx44" })], clap = hits({ clap: "--------X-------" });
    /** Blows where any copy up to these two lost something. */
    const beat = (upto, k, i) => { const all = upto.map((n) => blows(seed, worn.slice(0, n + 1).map((x) => x.line))); return { low: join(all.map((x) => x.low)), drums: stack(join(all.map((x) => x.struck)), wears(k, counted(stack(clap, top[i]), hits({ clap: "X-33" }), 4))) }; };
    const clean = born(rand, worn.at(-1), { tune: seed }, { seed, way: doors(arc.fork("born"), last, mode) }).slice(-2).map((x) => x.line);
    return {
      bpm,
      who: {
        hook: arc.pick(HOOKS.static)(), hiss: drums("break", { level: -12 }), haze: haze(arc.pick("air", "glass", "dark"), { level: -10, room: -4 }),
        born: arc.pick(() => bell("glass", { level: -5, room: -5, echo: -9 }), () => musicbox({ level: -5, octave: 5, room: -5 }), () => strings("violin", { level: -5, octave: 4, room: -4 }), () => theremin({ level: -5, octave: 4, room: -5 }))(),
      },
      press: 0.7, low: { drive: 5, ring: 1.4, grit: 1.6 },
      route: arc.pick("clear copy sign copy eaten left hush sung alone sign", "sign clear copy copy eaten left hush sung alone sign", "clear copy copy sign eaten left? hush sung alone sign"),
      scenes: {
        clear: () => { const { line, over } = from(0, 1); return { name: "a tape", bars: 4, heat: 0.42, sings: "hook", hook: line, haze: over, over }; },
        copy: (n) => { const k = 1 + 2 * n, { name, line, over } = from(k); return { name, heat: 0.68 + 0.1 * n, sings: "hook", hook: line, over, ...beat([k, k + 1], k, n), hiss: hiss(n), haze: n ? null : over }; },
        eaten: () => { const { line, over } = from(5); return { name: "eaten by its blows", heat: 0.88, sings: "hook", hook: line, over, ...beat([5, 6], 5, 2), hiss: hiss(2) }; },
        left: () => ({ name: "what is left of it", bars: 2, heat: 0.38, bare: true, hook: last.take(8), hiss: hiss(3) }),
        hush: () => nobody("the tape is over", bpm, "rim"),
        // The bass alone has it, a blow a note. Then what was born of the last copy is over that.
        sung: () => {
          const low = heavy(seated(seed, key, sub808(), [28, 55])).map(({ bend, ...e }) => ({ ...e, slide: e.dur <= 1 })), struck = stack(kicked(low), clap.loop(16)), later = (line) => join(rest(16), line);
          const over = join([0, 1, 2].map((i) => doors(arc.fork(`sung ${i}`), seed, mode, { ends: i === 1 ? "open" : "home" })));
          return { name: "the blows have it", bars: 12, heat: 1, bare: true, over, low: low.loop(48), drums: join(struck, stack(struck, top[1].loop(16)), stack(struck, top[2].loop(16))), born: later(join(clean)), haze: later(over.skip(16)), air: join(long("boom", 16), stack(long("boom", 32), long("fall", 32))) };
        },
        // The tune as it was, by him who came of its last copy.
        alone: () => ({ name: "and it has no scratch on it", bars: 4, heat: 0.36, bare: true, born: seed, over: doors(arc.fork("alone"), seed, mode), pace: [0.95, 0.75] }),
      },
      leaves: [own.breath, own.hole, own.alone, rising],
    };
  },
  // Two times at once: somebody walks, slowly, and has a tune in his head; behind a wall they dance, twice as fast.
  rave({ arc, mode, seed, whole, tape: { from, wears } }) {
    const bpm = arc.int(70, 82), own = ways(4), { snare, both, top, turn } = DRAWN(arc), low = low808(arc, { busy: 0.4, slide: 0.8 }), quick = whole.fast(2);
    const gate = arc.pick("X--x--x-X--x--x-", "X---x-x---x-x---", "X-x-X-x-X-x-X-xx", "X--X--X--X--X-X-"), cut = (over) => over.struck(gate).short(0.7), feet = hits({ kick: "X-X-X-X-X-X-X-X-" }), hands = hits({ clap: "--X---X---X---X-", open: "-x-x-x-x-x-x-x-x" });
    const beat = (k, i) => { const bass = wears(k, low); return { low: bass, drums: stack(kicked(bass), wears(k, counted(stack(i ? both : snare, top(i)), turn, 4))) }; };
    /** How far the party is heard through its wall. */
    const wall = (a, b) => Object.fromEntries(["feet", "wall"].map((who) => [who, [a, b]]));
    return {
      bpm, swing: 0.5,
      who: {
        hook: arc.pick(() => lead({ level: -2, voices: 7, detune: 0.02, open: 3400, room: -9 }), () => stab("hoover", { level: -4, octave: 4, room: -10 }), () => supersaw({ level: -5, octave: 4, detune: 0.5, open: 5000, room: -10 }))(), feet: drums("machine", { level: -1, room: -12 }),
        wall: supersaw({ level: -11, octave: 3, detune: 0.6, open: 2600, room: -8 }), chop: voice(arc.pick("ah", "oh", "eh"), { level: -7, octave: 4, room: -8 }), haze: haze(arc.pick("warm", "air"), { level: -12, room: -4 }),
      },
      low: { drive: 4, ring: 1.8, grit: 1.4, glide: 0.09 },
      route: arc.pick("home street sign street door hush doors walks sign", "sign home street street door hush doors walks sign", "home street street sign door? hush doors walks sign"),
      scenes: {
        home: () => { const { line, over } = from(0, 1); return { name: "somebody goes home, humming", bars: 4, heat: 0.42, sings: "chop", chop: line, haze: over, over, feet: join(rest(8), feet.loop(8)), sweep: wall(0.18, 0.24) }; },
        street: (n) => { const k = 1 + 2 * n, { name, line, over } = from(k); return { name, heat: 0.62 + 0.1 * n, sings: "chop", chop: line, over, ...beat(k, n), feet, wall: cut(over), haze: n ? null : over, sweep: wall(0.24 + 0.12 * n, 0.34 + 0.14 * n) }; },
        // He stands before it, and has forgotten his.
        door: () => { const { line, over } = from(5, 1); return { name: "at the door", bars: 4, heat: 0.5, bare: true, chop: line.take(4).lasting(16), over, feet: stack(feet, hands).loop(16), wall: cut(over), sweep: wall(0.42, 0.55) }; },
        hush: () => nobody("they have heard him", bpm, "rim"),
        // It is his: twice as fast. The second time he sings it as slowly as he had it, and it fits; the third he walks as he walked, and they dance.
        doors: () => {
          const over = join([[2, "home"], [2, "open"], [4, "home"]].map(([each, ends], i) => doors(arc.fork(`doors ${i}`), quick, mode, { each, half: "open", ends }))), offs = over.struck("--X---X---X---X-").roots().short(0.8), slow = within(seed, over.slice(16, 32)), walk = low.take(16);
          return {
            name: "the doors", bars: 12, heat: 1, bare: true, over, hook: join(quick, quick, quick), feet: join(feet.loop(8), stack(feet, hands).loop(39), rest(1)), wall: cut(over), low: join(rest(8), offs.slice(8, 32), walk), chop: join(rest(16), slow, rest(16)),
            drums: join(rest(32), stack(kicked(walk), counted(stack(both, top(2)), turn, 4))), haze: join(rest(32), over.skip(32)), air: stack(long("boom", 48), join(rest(12), long("rise", 4), long("fall", 32))),
          };
        },
        // All eight bars of it, at his own pace; half way he is out of hearing of them.
        walks: () => { const over = doors(arc.fork("walks"), whole, mode, { half: "open" }), near = (line) => line.loop(16).lasting(32); return { name: "now he has it right", heat: 0.38, bare: true, over, chop: whole, feet: near(feet), wall: near(cut(over).take(16)), sweep: wall(0.36, 0.05), pace: [1, 0.9] }; },
      },
      leaves: [own.hole, own.breath, rising],
    };
  },
};
const MODES = { chapel: ["minor", "phrygian", "harmonic"], drag: ["phrygian", "minor", "hijaz"], hex: ["phrygian", "hijaz", "harmonic"], static: ["minor", "phrygian"], rave: ["minor", "phrygian", "minor"] };
/** (What sinks by seven semitones has to have them under it.) */
const TONICS = { drag: ["g", "ab", "a", "bb", "b"] };

/** What a song is made of: all that was sung, `whole`, eight bars, and `seed`, the four of them that are on the tape; or a spell and its fourth word. */
const sungOnce = (rand, kind) => {
  if (kind === "hex") { const { rules, letters } = spell(rand); return { rules, letters, seed: chanted(words(rules, 4)[3], letters).means("speaks") }; }
  if (kind !== "chapel") { const whole = omen(rand, { quick: kind === "static" || kind === "rave" }).means("aches"); return { whole, seed: join(whole.take(12), whole.skip(28)) }; }
  const whole = air(rand, { rhythm: rand.pick(rows("2 2 | 3 1 | 1 1 2"), rows("3 1 | 2 2 | 2 1 1"), rows("3/2 1/2 2 | 3 1 | 1 1 2"), rows("1 1 2 | 4 | 2 2")), leap: 0.4, top: 8, low: -1 }).means("aches");
  return { whole, seed: join(whole.take(8), whole.skip(24)) };
};

export default function witchHouse(rand) {
  // (All that is drawn after the copies is of a chance of its own.)
  const kind = rand.pick(Object.keys(KINDS)), mode = rand.pick(MODES[kind]), sung = sungOnce(rand, kind), sign = SIGNS(rand, sung.seed), arc = rand.fork("arc"), key = `${arc.pick(TONICS[kind] ?? ["d", "e", "f", "f#", "g", "c#"])} ${mode}`;
  const { bpm, swing, who, low, deep, press, route, scenes, leaves, drums: kit = "machine" } = KINDS[kind]({ rand, arc, mode, key, ...sung, ...(LIKED[kind] && { tape: told(rand, sung.seed, mode, LIKED[kind]) }) });
  const all = { ...scenes, sign: (n) => ({ name: sign.is, bars: 2, heat: 0.38, bare: true, sign: sign.says(n), pace: sign.pace ?? 1 }) };
  const guest = visitor(rand), sections = journey(arc, route, all, leaves, { bars: 8 }, (scenes) => guest.comes(scenes, { key }));
  return song({
    title: DRESSED(arc, SPELLS.map((all) => arc.pick(all)).join(" ")), kind, key, bpm, swing,
    players: { drums: drums(kit, { level: kit === "metal" ? -5 : -3, room: kit === "metal" ? -7 : -11, ...(press && { press }) }), [deep ? "deep" : "low"]: sub808({ level: -4, ...low }), ...who, sign: sign.who, air: sweeps({ level: -8 }), ...guest.players },
    master: { loud: 0.5, room: 5, dark: 0.5, size: 1.8, echo: 1, again: 0.5, top: -3 },
  }, function* () { yield* sections; });
}
