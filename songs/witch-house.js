// Witch house. Hip-hop slowed until it is a procession, in a very large and
// dirty room. A few notes that lean on the step over home, and one sign a song:
// something that stands alone two or three times, and is the last one heard. Five
// kinds: a chapel under an 808, a tape dragged slower, a hex, a tape going bad,
// and a rave that somebody buried.
import { song, hits, tape, join, stack, rest, notes, beneath, hats, low808, kicked } from "../music/index.js";
import { air, counted, every, ground, journey, long, omen, phrased, upbeat, ways } from "../music/old.js";
import { bell, cello, choir, churchbell, clean, drums, epiano, guitar, haze, horn, lead, musicbox, organ, oboe, piano, reese, saw, scream, singer, stab, strings, sub808, supersaw, sweeps, tamtam, theremin, trombone, tubular, viola, voice, witch } from "../players/index.js";

const SPELLS = [["black", "white", "salt", "ash", "bone", "silver", "drowned", "opal", "grey", "crushed", "holy", "smoke", "winter", "mirror", "burnt", "third"], ["velvet", "chapel", "ritual", "teeth", "lace", "hours", "sister", "altar", "milk", "veil", "coven", "candle", "ghost", "swan", "prayer", "wrist", "garden", "lullaby", "antler", "moth"]];
const DRESSED = (rand, text) => (rand.chance(0.5) ? `† ${text} †` : text.replaceAll("a", "▲").replaceAll("o", "0"));

/** Every note as hard as it goes, so that a kick is under it. */
const heavy = (line) => line.with({ hard: true });
/** A bare fifth where a chord would be bright. */
const gloom = (way) => way.map((e) => (e.chord[0] === 3 ? { ...e, chord: [3, 7, 10] } : e));
/** A bar of blows on these of its sixteenths. */
const blowsOn = (places) => Array.from({ length: 16 }, (_, i) => (places.includes(i) ? "X" : "-")).join("");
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
  () => ({ is: "two keys", who: piano({ level: 0, octave: 2, room: -4, worn: 0.6, pedal: true }), says: (n) => notes(n ? "1:1! 2:3! 1:4!" : "1:2! 2:6!") }),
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

const KINDS = {
  // A hymn that is buried a bar at a time, and dug up; or it begins under the ground.
  chapel(rand, mode, sign) {
    const hymn = sign.tune, way = gloom(ground(hymn, mode, 4, { more: { 2: -1.6, 3: 0.4 } })), over = way, other = beneath(hymn, way, [-3, -4, -2]), { snare, both, top, turn } = DRAWN(rand), own = ways(4);
    const gone = rand.pick([3, 1, 6, 4, 0, 2, 5, 7], [7, 3, 5, 1, 6, 2, 4, 0], [1, 5, 3, 7, 2, 6, 0, 4]), under = (n, bar) => gone.indexOf(bar) < n;
    const grave = (n) => join(hymn.bars().map((bar, i) => (under(n, i) ? heavy(bar).map((e, k, all) => (all[k + 1] && rand.chance(0.4) ? { ...e, slide: true } : e)) : way.roots().slice(4 * i, 4 * i + 4).loud(0.7)))), left = (line, n) => join(line.bars().map((bar, i) => (under(n, i) ? rest(4) : bar)));
    const beat = (low, i) => stack(kicked(low), counted(i ? stack(both, top(i)) : snare, turn, 4).loop(32)), blow = long("boom", 32);
    const buried = (n, name, heat) => (i) => ({ name, bars: 8, heat, over, sings: "sung", sung: left(hymn, n), other: left(other, n), low: grave(n), drums: beat(grave(n), n > 2 ? i + 1 : 0), pipes: n < 5 ? way : null, haze: n > 2 ? way : null, bell: n > 6 ? every(way, 1) : null, air: n > 2 ? blow : null });
    return {
      bpm: rand.int(60, 76),
      who: {
        sung: rand.pick(HOOKS.chapel)(), other: strings(rand.pick("viola", "cello"), { level: -8, octave: 4 }),
        pipes: organ(rand.pick("full", "flute", "principal"), { level: -9, octave: 3 }),
        bell: rand.pick(() => churchbell({ level: -7, octave: 3 }), () => tubular({ level: -9, octave: 4 }))(), haze: haze("dark", { level: -15, room: -3 }),
      },
      low: { drive: 3.4, ring: 2.4, grit: 1.3, glide: 0.12 },
      route: rand.pick(
        "hymn few/half half? ground sign kept? risen sign",
        "ground sign half few/kept risen hymn? sign",
        "hymn sign ground kept half risen sign",
        "kept half sign ground few? risen sign hymn",
        "hymn few sign risen kept ground risen? sign",
        "sign hymn half ground kept/hymn risen sign",
      ),
      scenes: {
        hymn: (n) => ({ name: n ? "the hymn again" : "a hymn", bars: n ? 4 : 8, heat: 0.4, over, sings: "sung", sung: hymn, pipes: way, bell: every(way, 4), other: n ? null : join(rest(16), other.skip(16)) }),
        few: buried(2, "two bars under", 0.82), half: buried(4, "half of it", 0.93), ground: buried(8, "all under the ground", 1),
        kept: () => ({ name: "silence kept", bars: 4, heat: 0.36, over, pipes: way, bell: every(way, 4), sings: "other", other: hymn.octave(-1).take(16) }),
        risen: (n) => ({ name: n ? "risen again" : "dug up", bars: n ? 8 : 16, heat: 1, over, sings: "sung", sung: hymn, other: join(other, hymn.octave(1).loud(0.7)), low: heavy(way.roots()), drums: stack(kicked(heavy(way.roots())), counted(stack(both, top(2 + n)), turn, 4).loop(32)), pipes: way, haze: way, bell: every(way, 2), air: stack(blow, long("fall", 32)) }),
      },
      leaves: [own.breath, own.hole, (from, to) => to.heat >= 0.9 && from.heat < 0.9 && rising(from)],
    };
  },
  // Slow drums on a tape that somebody slows further.
  drag(rand, mode, sign) {
    const theme = sign.tune, way = gloom(ground(theme, mode, 4, { each: 8, more: { 2: -1.8, 3: 0.4 } })), over = way, own = ways(4), { snare, both, top, turn } = DRAWN(rand);
    const lows = [low808(rand, { busy: 0.2, slide: 1 }), low808(rand, { busy: 0.45, slide: 0.8 })], beat = (i) => stack(kicked(lows[i % 2]).loop(32), counted(stack(i ? both : snare, top(i)), turn, 4).loop(32));
    const worn = tape(hits({ kick: rand.pick("X-----x---X-----", "X--x------X--x--"), snare: "--------X-------", hat: "x-x-x-x-x-x-x-x-" }), "break", { bpm: 96, worn: 1, room: 0.7 }), at = rand.pick(1 / 2, 1, 3 / 4), blow = long("boom", 32);
    // (Its double: under it if it lies high.)
    const twin = Math.max(...theme.events.map((e) => e.degree)) > 7 ? theme.octave(-1).loud(0.7) : theme.octave(1).loud(0.5);
    let met = 0;
    return {
      bpm: rand.int(58, 72), swing: rand.pick(0.5, 0.56, 0.6),
      who: {
        hook: rand.pick(HOOKS.drag)(), tape: drums("break", { level: -9, room: -10 }),
        haze: rand.pick(() => choir({ level: -13, room: -3 }), () => haze(rand.pick("dark", "air", "glass"), { level: -12, room: -3 }))(),
        other: rand.pick(() => strings("cello", { level: -7, octave: 3 }), () => horn({ level: -6, octave: 3 }), () => lead({ level: -11, shape: "square", voices: 2, open: 1200, room: -4 }))(),
      },
      low: { drive: 3, ring: 2.6, grit: 1.2, glide: 0.14 },
      route: rand.pick(
        "haze walk stuck sign dragged/astray home sign",
        "sign walk dragged stuck? sign home haze",
        "haze dragged sign walk astray stop home sign",
        "walk sign astray dragged home stop? stuck sign",
        "haze walk astray? stop stuck sign home sign",
        "stop walk stuck dragged sign home/walk haze",
      ),
      scenes: {
        haze: (n) => ({ name: "haze", bars: 4, heat: n || met ? 0.36 : 0.4, over, sings: "hook", haze: way, hook: theme.take(16), ...(met && { pace: [0.9, 0.6], sweep: { haze: [0.9, 0.3], hook: [0.8, 0.4] } }) }),
        walk: (n) => ({ name: n ? "walking on" : "walking", bars: 8, heat: 0.86, over, sings: "hook", haze: way, hook: n ? join(theme.take(12), rest(4), theme.skip(16)) : theme, other: join(rest(n ? 12 : 28), upbeat(theme, 2), rest(n ? 18 : 2)), low: lows[n % 2], drums: beat(met++), air: blow }),
        stuck: () => ({ name: "stuck", bars: 8, heat: 0.95, over, sings: "hook", haze: way, hook: join(theme.bars().map((bar, i) => (i % 4 === 3 || i === 6 ? bar.take(at).loop(4) : bar))), low: lows[1], drums: beat(met++), tape: worn.slow(1.5).take(4), other: way.roots() }),
        dragged: () => ({ name: "dragged", bars: 8, heat: 0.8, over, sings: "hook", haze: way, hook: theme.take(16).fast(1 / 2).octave(-1), low: way.roots(), tape: worn.slow(2), pace: [1, 0.8] }),
        astray: () => ({ name: "somebody else has it", bars: 8, heat: 0.72, over, sings: "other", haze: way, other: theme.mirror(4), hook: join(rest(12), theme.slice(12, 16), rest(12), theme.skip(28)), low: heavy(way.roots()), drums: stack(kicked(heavy(way.roots())), hits({ rim: "--------x-------", hat: "x-------x-------" }).loop(32)) }),
        stop: () => ({ name: "a stop", bars: 2, heat: 0.4, over, sings: "hook", hook: join(theme.take(4), rest(4)), haze: way.take(4), pace: [0.9, 0.5] }),
        home: () => ({ name: "home", bars: 16, heat: 1, over, sings: "hook", haze: way, hook: join(theme, stack(theme, twin)), other: join(theme.mirror(4).octave(-1).take(16), beneath(theme, way).skip(16), beneath(theme, way)), low: join(lows[0].loop(32), lows[1].loop(32)), drums: join(beat(3), beat(1)), air: stack(blow, long("fall", 32)) }),
      },
      leaves: [own.breath, own.hole, own.alone, (from, to) => to.heat > 0.9 && rising(from)],
    };
  },
  // A spell with more silence in it than words; each time it has a word more. Or it is undone.
  hex(rand, mode) {
    const words = rand.shuffle([1, 2, 1, 5, 3, 2, 4, 6]), places = [0, rand.pick(6, 3, 4), rand.pick(10, 8, 11), 14, rand.pick(2, 5), 12, 9, 7].map((at, i) => ({ d: words[i], at }));
    /** So many words of it, each let ring for two beats at most. */
    const spell = (n) => { const all = places.slice(0, n).sort((a, b) => a.at - b.at); let [text, at] = ["", 0]; all.forEach(({ d, at: t }, i) => { const to = all[i + 1]?.at ?? 16, long = Math.min((to - t) / 2, 2); text += `${t > at ? `-:${(t - at) / 2} ` : ""}${d}:${long} `; at = t + 2 * long; }); return notes(`${text}${at < 16 ? `-:${(16 - at) / 2}` : ""}`); };
    // (The second time round its last word is another.)
    const twice = (n, up = 1) => join(spell(n), spell(n).map((e, i, all) => (i === all.length - 1 ? { ...e, degree: e.degree + up } : e)));
    const way = gloom(ground(twice(4), mode, 4, { more: { 2: -1.8, 5: 0.6 } })), over = way, own = ways(4), side = rand.pick("----", "--x-", "x---");
    const ring = (n, turn) => hits({ tom: Array.from({ length: 16 }, (_, i) => ((n * (i + turn)) % 16 < n ? (i % 4 ? "o" : "x") : "-")).join(""), floor: `X-------${side}X---` }), blow = hits({ kick: "X---------------", snare: "--------X-------" }), growl = way.roots();
    const said = (name, n, i) => ({ name, bars: 8, heat: Math.min(0.9, 0.34 + 0.1 * n), over, sings: "hook", hook: twice(n), under: n > 2 ? spell(n - 1).late(3).take(8) : null, drums: counted(ring(2 * n - 1, i), hits({ tom: "xxXx", floor: "X--X" }), 4), great: n > 2 ? blow : null, deep: n > 3 ? way.roots() : null, low: n > 3 ? growl : null, haze: n > 4 ? way : null });
    return {
      bpm: rand.int(64, 80),
      who: {
        great: drums("machine", { level: -4, room: -5 }), low: reese({ level: -9, open: 500, drive: 3 }), hook: rand.pick(HOOKS.hex)(),
        under: rand.pick(() => voice("oh", { choir: true, level: -7, octave: 2, room: -5 }), () => trombone({ level: -6, octave: 2, room: -5 }), () => cello({ level: -5, octave: 2, room: -5 }))(),
        haze: strings("violin", { level: -15, octave: 5, room: -3, trem: true }),
      },
      drums: "metal", low: { drive: 2, ring: 3 }, deep: true,
      route: rand.pick(
        "two three/four six sign heard dark? sign one",
        "one two four sign dark six heard sign",
        "sign heard six three sign two all one",
        "two four sign heard dark three all sign",
        "three sign two dark six? all sign one",
        "dark two four six sign? heard all? sign",
      ),
      scenes: {
        one: () => ({ name: "one word", bars: 4, heat: 0.36, over, sings: "hook", hook: spell(1), haze: way, pace: [0.9, 0.7] }),
        two: (i) => said("two words", 2, i), three: (i) => said("three words", 3, i + 1), four: (i) => said("four words", 4, i), six: (i) => said("six words", 6, i + 2),
        dark: () => ({ name: "in the dark", bars: 4, heat: 0.4, over, sings: "under", under: twice(4, -1), haze: way, drums: hits({ floor: "X---------------" }) }),
        heard: () => ({ name: "it is heard", bars: 16, heat: 1, over, sings: "hook", hook: stack(twice(8), twice(8).octave(1).loud(0.5)), under: spell(4), drums: counted(ring(11, 2), hits({ tom: "4-4-", floor: "X-X-" }), 4), great: join(hits({ kick: "X-----X---X-----", clap: "--------X-------", hat: "x-x-x-x-x-x-x-3-" }).loop(32), hits({ kick: "X-----X---X--X--", clap: "--------X-------", hat: "x-xxx-x-x-xxx-6-", china: "X---------------" }).loop(32)), deep: way.roots(), low: growl, haze: way, air: stack(long("boom", 32), long("fall", 32)) }),
        all: () => ({ name: "only the blow", bars: 8, heat: 0.94, over, sings: "hook", hook: spell(8), great: hits({ kick: blowsOn(places.slice(0, 5).map((p) => p.at)), clap: "--------X-------" }), deep: way.roots(), low: growl, air: long("boom", 32) }),
      },
      leaves: [own.hole, own.breath, (from, to) => to.heat > 0.9 && rising({ ...from, air: null, gap: 1 }, 8)],
    };
  },
  // A tape of the tune that is being ruined; what it loses is a blow. Or it mends.
  static(rand, mode, sign) {
    const theme = sign.tune, way = gloom(ground(theme, mode, 4, { each: 8, more: { 2: -1.4, 3: 0.4 } })), over = way, own = ways(4), order = [0, ...rand.shuffle([3, 6, 9, 11, 14, 5, 12])], lost = (n) => order.slice(0, n);
    /** The tune with so many of its steps gone, the same ones in every bar. */
    const ruined = (n) => join(theme.bars().map((bar) => bar.filter((e) => !lost(n).some((s) => Math.floor(Number(e.at) * 4) === s || Math.floor(Number(e.at) * 2) === s / 2))));
    const blows = (n) => hits({ kick: blowsOn(lost(n)) }), low = (n) => { const at = [...lost(n), 16].sort((a, b) => a - b), bar = (end) => notes(at.slice(0, -1).map((t, i, all) => `^1:${(at[i + 1] - t) / 4}!${end && i === all.length - 1 ? ">-12" : ""}`).join(" ")); return join(bar(false), bar(false), bar(false), bar(true)); };
    const top = [hits({ hat: "x-x-x-x-x-x-x-x-" }), hats(rand, { busy: 0.5 }), hits({ hat: "xxxxxxxxxxxxxx44" }), hits({ ride: "x---x---x---x---" })], beat = (n, i) => stack(blows(n).loop(32), counted(stack(hits({ clap: "--------X-------" }), top[i % 4]), hits({ clap: "X-33" }), 4).loop(32)), rot = rand.int(8, 18);
    const noise = tape(hits({ hat: "x-x-x-x-x-x-x-x-", ride: "x---x---x---x---" }), "break", { bpm: 80, worn: 1, room: 0.9 }).crush(rot), long_ = theme.filter((e) => Number(e.dur) >= 1);
    const holed = (n, name) => (i) => ({ name, bars: 8, heat: 0.78 + 0.024 * n, over, sings: "hook", hook: ruined(n), low: low(n), drums: beat(n, i + n), haze: n < 4 ? way : null, ghost: n > 2 ? long_ : null, hiss: noise, air: n < 3 ? long("boom", 32) : null });
    return {
      bpm: rand.int(68, 86),
      who: {
        hook: rand.pick(HOOKS.static)(),
        ghost: rand.pick(() => bell("glass", { level: -8, room: -5, echo: -9 }), () => musicbox({ level: -9, octave: 5, room: -5 }), () => strings("violin", { level: -10, octave: 5, room: -4 }))(),
        haze: haze(rand.pick("air", "glass", "dark"), { level: -10, room: -4 }), hiss: drums("break", { level: -12 }),
      },
      press: 0.7, low: { drive: 5, ring: 1.4, grit: 1.6 },
      route: rand.pick(
        "tape two four sign blows whole tape sign",
        "blows sign five two? tape whole sign",
        "tape three/two sign blows tape five whole sign",
        "sign tape five blows sign? whole tape",
        "tape blows sign tape three whole sign",
        "two five sign tape blows whole sign",
      ),
      scenes: {
        tape: (n) => ({ name: n ? "what is on the tape" : "a tape", bars: n ? 4 : 8, heat: 0.38, over, sings: "hook", hook: n ? theme.take(16) : theme, haze: n ? null : way, hiss: noise, ...(n && { pace: [0.95, 0.6], sweep: { hook: [0.8, 0.3] } }) }),
        two: holed(2, "two holes"), three: holed(3, "three holes"), four: holed(4, "four holes"), five: holed(5, "five holes"),
        blows: () => ({ name: "only blows", bars: 8, heat: 1, over, low: low(8), drums: beat(8, 2), sings: "hook", hook: ruined(8), hiss: noise }),
        whole: () => ({ name: "whole", bars: 16, heat: 1, over, sings: "hook", hook: theme, ghost: join(theme.octave(1).loud(0.8), beneath(theme, way).octave(1)), low: join(low(3).loop(32), low(5).loop(32)), drums: join(beat(3, 1), beat(5, 2)), haze: way, air: stack(long("boom", 32), long("fall", 32)) }),
      },
      leaves: [own.breath, own.hole, own.alone, (from, to) => to.heat > 0.9 && rising(from)],
    };
  },
  // Dance music as it comes through the ground: a great chord of saws, a voice cut small, and half the pace.
  rave(rand, mode, sign) {
    const theme = sign.tune, way = gloom(ground(theme, mode, 4, { more: { 2: -1.6, 5: 0.4 } })), over = way, own = ways(4), { snare, both, top, turn } = DRAWN(rand), low = [low808(rand, { busy: 0.35, slide: 0.7 }), low808(rand, { busy: 0.6, slide: 1 })];
    const gate = rand.pick("X--x--x-X--x--x-", "X---x-x---x-x---", "X-x-X-x-X-x-X-xx", "X--X--X--X--X-X-"), cut = way.struck(gate).short(0.7), bit = rand.pick("1:1/2 -:1/2 1:1/4 1:1/4 5:1/2 -:1 3:1/2 2:1/2", "-:1/2 5:1/4 5:1/4 6:1/2 -:1/2 5:1/2 2:1/2 -:1", "1:1/4 1:1/4 -:1/2 2:1/2 1:1/2 -:1 5:1/2 6:1/2"), chop = join(notes(bit), notes(bit).mirror(4)), blow = long("boom", 32);
    const beat = (i) => stack(kicked(low[i % 2]).loop(32), counted(stack(both, top(i)), turn, 4).loop(32));
    return {
      bpm: rand.int(66, 82), swing: rand.pick(0.5, 0.5, 0.55),
      who: {
        hook: rand.pick(() => lead({ level: -6, voices: 7, detune: 0.02, open: 3400, room: -7 }), () => stab("hoover", { level: -8, octave: 4, room: -8 }), () => supersaw({ level: -9, octave: 4, detune: 0.5, open: 5000, room: -8 }))(),
        wall: supersaw({ level: -13, octave: 3, detune: 0.6, open: 2600, room: -6 }),
        chop: voice(rand.pick("ah", "oh", "eh"), { level: -7, octave: 4, room: -8 }), haze: haze(rand.pick("warm", "air"), { level: -12, room: -4 }),
      },
      low: { drive: 4, ring: 1.8, grit: 1.4, glide: 0.09 },
      route: rand.pick(
        "far bits sign wall under? wall sign",
        "bits wall sign far wall far sign",
        "sign bits under wall sign far wall",
        "far under bits? wall sign bits wall sign",
        "wall far sign bits wall under sign",
      ),
      scenes: {
        far: (n) => ({ name: n ? "through two walls" : "through a wall", bars: n ? 4 : 8, heat: 0.38, over, sings: "wall", wall: cut, haze: way, drums: hits({ kick: "X---X---X---X---" }).loud(0.8), sweep: { wall: [0.35, n ? 0.25 : 0.55], drums: [0.3, 0.42] }, chop: n ? null : join(rest(16), chop, chop) }),
        bits: (n) => ({ name: "a voice, cut small", bars: 8, heat: 0.76, over, sings: "chop", chop: n ? chop.mirror(3) : chop, haze: way, low: low[n % 2], drums: stack(kicked(low[n % 2]).loop(32), counted(stack(snare, top(n + 1)), turn, 4).loop(32)) }),
        under: () => ({ name: "under the floor", bars: 4, heat: 0.5, over, low: way.roots(), haze: way, sings: "chop", chop: chop.octave(-1), drums: hits({ rim: "---x------x---x-" }) }),
        wall: (n) => ({ name: n ? "all the doors are open" : "the doors", bars: n ? 16 : 8, heat: n ? 1 : 0.94, over, sings: "hook", hook: n ? join(theme, stack(theme, beneath(theme, way).loud(0.8))) : theme, wall: cut, chop: n ? join(rest(32), chop, chop, chop, chop) : null, haze: way, low: low[(n + 1) % 2], drums: beat(n + 1), air: stack(blow, long("fall", 32)) }),
      },
      leaves: [own.hole, own.breath, (from, to) => to.heat > 0.9 && rising({ ...from, air: null, drums: from.drums && join(from.drums.loop(4 * from.bars - 4), hits({ snare: "x---x---x-x-xx46" })) }, 8)],
    };
  },
};
const MODES = { chapel: ["minor", "phrygian", "harmonic"], drag: ["phrygian", "minor", "hijaz"], hex: ["phrygian", "hijaz", "harmonic"], static: ["minor", "phrygian"], rave: ["minor", "phrygian", "minor"] };

export default function witchHouse(rand) {
  const kind = rand.pick(Object.keys(KINDS)), mode = rand.pick(MODES[kind]);
  const tune = phrased(kind === "chapel" ? air(rand, { rhythm: rand.pick([[2, 2], [3, 1], [1, 1, 2]], [[3, 1], [2, 2], [2, 1, 1]], [[3 / 2, 1 / 2, 2], [3, 1], [1, 1, 2]], [[1, 1, 2], [4], [2, 2]]), leap: 0.4, top: 8, low: -1 }) : omen(rand, { quick: kind === "static" || kind === "rave" }));
  const sign = { ...SIGNS(rand, tune), tune }, { bpm, swing, who, low, deep, press, route, scenes, leaves, drums: kit = "machine" } = KINDS[kind](rand, mode, sign);
  const all = { ...scenes, sign: (n) => ({ name: sign.is, bars: 2, heat: 0.38, bare: true, sign: sign.says(n), pace: sign.pace ?? 1 }) };
  const sections = journey(rand, route, all, leaves);
  return song({
    title: DRESSED(rand, SPELLS.map((all) => rand.pick(all)).join(" ")), kind, key: `${rand.pick("d", "e", "f", "f#", "g", "c#")} ${mode}`, bpm, swing,
    players: { drums: drums(kit, { level: kit === "metal" ? -5 : -3, room: kit === "metal" ? -7 : -11, ...(press && { press }) }), [deep ? "deep" : "low"]: sub808({ level: -4, ...low }), ...who, sign: sign.who, air: sweeps({ level: -8 }) },
    master: { loud: 0.5, room: 5, dark: 0.5, size: 1.8, echo: 1, again: 0.5, top: -3 },
  }, function* () { yield* sections; });
}
