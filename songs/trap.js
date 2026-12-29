// Trap. One cell of a few notes, said until it stays; an 808 that is one blow
// with the kick and a second tune under the first; hats that ask and answer.
// Five kinds, each with orders of its own: somewhere in every song a thing
// happens once.
import { song, chords, hits, join, stack, rest, kicked, notes, tape } from "../music/index.js";
import { closing, dressed, echoes, holes, hook, inHoles, into, leave, ordered, ticks, under808, wait } from "../music/club.js";
import { bell, clean, drums, epiano, flute, guitar, harp, haze, lead, monks, musicbox, piano, pluck, shout, strings, sub808, supersaw, sweeps, tonewheels, vibraphone, voice } from "../players/index.js";

const KINDS = {
  // Cold: a bell, a flat second, much air.
  atlanta: {
    bpm: [134, 146], keys: ["phrygian", "harmonic", "minor"], swing: [0.5, 0.53, 0.56], middle: 5, drive: 2.2, ring: [0.9, 1.7], words: ["yeah", "ay", "what"],
    orders: [
      "door hook verse verse all alone climb all all gone",
      "door hook all verse4 float climb false all all gone",
      "cold verse hook verse float4 verse climb all stop other other gone",
      "door verse verse hook alone climb all verse all all gone",
      "door hook alone verse verse all stop other other climb all gone",
      "cold hook verse all verse4 float all all gone",
      "door hook hook4 verse float4 all alone4 all all4 gone",
    ],
    cells: ["3/2 1/2 1 -1", "3/4 3/4 3/2 -1", "-1 1 3/2 -1/2", "1 -1/2 1 1/2 -1", "1/2 1/2 1 -2", "3/2 1 -3/2", "-1/2 1/2 1/2 3/2 -1", "3/4 3/4 1/2 1 -1", "1/2 -1/2 1/2 1/2 1 -1"],
    ways: [chords`i | i | VI | v`, chords`i | II | i | VII`, chords`i | iv | VI | v7`, chords`i7 | VI7 | i7 | II`, chords`VI | VI | i | i`],
    low: { busy: 0.4, slide: 0.15 },
    lows: ["^1:5/2! ^1:1/2! ^1':1>-12", "^1:3/2! ^1:1 ^1:1/2! ^5:1", "^1:3! ^1':1>-12", "^1:3/4! ^1:7/4! ^1:1/2 ^5:1>-2", "^1:5/2! ^5:3/2>-7", "^1:1/2! ^1:5/2! ^1:1", "^1:3/2! -:1/2 ^1:1/2! ^1:1/2! ^3:1", "^1:7/4! ^1:3/4! ^7,:1/2~ ^1:1"],
    turns: ["^1:1! ^1':1 ^1:1/2! ^1:1/2! ^1':1>-12", "^1:3/2! ^1:1! ^5:3/2>-7", "^1:5/2! -:1/2 ^1:1/2! ^1:1/2!", "^1:3/4! ^1:7/4! ^1:1/2! ^1':1>-12", "^1:1/2! ^1:1/2! ^3:1/2~ ^5:3/2~ ^1':1>-12"],
    halves: ["x-x-x-x-", "x-xox-x-", "x-x-xxx-", "x-----x-", "x-xxx-x-", "--x-x-xo"], licks: ["x-3-", "3-3-", "-66-", "--33", "x-64", "3---"],
    hook: (r) => r.pick(() => bell("dark", { level: -2, echo: -12 }), () => epiano({ level: -2 }), () => clean({ level: -3 }), () => flute({ level: -4, octave: 4, echo: -12 }), () => harp({ level: -3, octave: 4, echo: -14 }), () => piano({ level: -3 }))(),
    bed: (r) => r.pick([voice("oh", { choir: true, octave: 3, level: -13 }), haze(r.pick("dark", "air"), { level: -12 })]),
  },
  // Bright and torn: a chant over a wall, everything in the red.
  rage: {
    bpm: [150, 160], keys: ["minor", "major", "lydian"], swing: [0.5], middle: 5, drive: 4.6, ring: [0.8, 1.2], grit: 1.7, words: ["what", "go", "yeah"], other: 0.75,
    orders: [
      "cold hook all verse verse climb all all alone4 all gone",
      "door climb hook verse all verse stop other other climb all all gone",
      "door4 hook verse verse climb false all all float climb all gone",
      "cold verse hook verse4 alone climb all stop other other all gone",
      "door hook all float climb all verse verse all all gone",
      "cold hook4 verse hook all stop other all all gone",
      "cold all verse all float4 climb all all4 other all gone",
    ],
    cells: ["1/2 1/2 1/2 1/2 1 -1", "3/4 3/4 1/2 1 -1", "3/2 1/2 1 -1", "1/2 1/2 -1/2 1/2 1/2 1/2 -1", "3/4 3/4 1/2 3/4 3/4 1/2", "-1/2 1/2 1/2 1/2 1/2 1/2 -1", "3/4 3/4 3/4 3/4 -1"],
    ways: [chords`VI | VII | i | i`, chords`i | VI | III | VII`, chords`IV | V | vi | I`, chords`i | i | VI | VII`, chords`VI | i | VII | i`],
    low: { busy: 0.75, slide: 0, leaps: ["^1'"] },
    lows: ["^1:1! ^1':1 ^1:1/2 ^1:1/2! ^1':1>-12", "^1:3/2! ^1':1/2 ^1:1/2 ^1:1/2! ^1:1", "^1:1/2! ^1:1/2! ^1':3/2 ^1:1/2! ^1':1", "^1:1! ^1:1/2! ^1':1 ^1:1/2! ^1':1>-12", "^1:3/4! ^1':3/4 ^1:1! ^1:1/2! ^1':1"],
    turns: ["^1:1/2! ^1:1/2 ^1:1/2! ^1':1/2 ^1:1! ^1':1", "^1:3/4! ^1:3/4! ^1':1/2 ^1:1! ^1':1>-12", "^1:3/2! ^1:1! ^1:1/2! ^1':1>-12", "^1:1/2! ^1':1 ^1:1/2! ^1:1 ^5:1>-7"],
    halves: ["xoxoxoxo", "xoxxxoxo", "x-xxxox-", "xox-xoxx", "xxx-xoxo"], licks: ["x3x3", "2222", "x4x4", "3333", "xx66", "x---"],
    hook: (r) => r.pick(() => supersaw({ level: -6, open: 8000, detune: 0.42 }), () => supersaw({ level: -6, open: 6500, detune: 0.6, env: 0.4 }), () => lead({ level: -5, shape: "square", drive: 1.6, open: 5200, echo: -18 }))(),
    bed: () => haze("strings", { level: -12, attack: 0.05 }),
  },
  // The 808 is the singer: it slides, the hats go in threes, the second clap is late.
  drill: {
    bpm: [140, 145], keys: ["minor", "harmonic", "phrygian"], swing: [0.5], middle: 5, drive: 2.6, ring: [1.3, 2], words: ["ay", "uh", "bow"], limp: true, pace: 1, club: true,
    orders: [
      "door verse hook alone verse verse all all gone",
      "door hook verse verse4 float alone climb all all gone",
      "cold hook verse verse stop other other alone climb all gone",
      "door hook all verse alone climb false all verse all gone",
      "door4 alone hook verse verse all other other all gone",
      "door hook alone4 hook verse float4 all other all gone",
    ],
    cells: ["1 -1/2 1 -3/2", "3/2 3/2 1", "3/2 1 -3/2", "1/2 1 1 -3/2", "3/2 1/2 1 -1", "1 -1/2 3/2 -1", "-1/2 1 1 1/2 -1", "3/4 3/4 1 -3/2"],
    ways: [chords`i | i | VI | V`, chords`i | VI | iv | V`, chords`i | v | VI | iv`, chords`VI | v | i | i`, chords`i | II | i | v`],
    low: { busy: 0.6, slide: 0.6, ends: [">-12", ">-7", ">-2"] },
    lows: ["^1:5/2! ^1':1/2~ ^1:1>-1", "^1:3/2! ^1':3/2>-12 ^1:1>-1", "^1:3!~ ^3:1/2~ ^2:1/2", "^1:3/2!~ ^5:1~ ^1':1/2 ^1:1", "^1:3/2! ^1':5/2>-7", "^1:5/2! ^5:1/2!~ ^1':1>-12", "^1:3/2! ^5:3/2!>-2 ^1:1"],
    turns: ["^1:3/2! ^5:3/2!>-2 ^1':1>-12", "^1:3/2! ^1:1! ^5:1/2~ ^1':1>-12", "^1:3/4! ^1:3/4! ^5:3/2!~ ^1':1>-7", "^1:1!~ ^3:1/2~ ^5:1/2~ ^1':1 ^1:1!>-1"],
    halves: ["x--x--x-", "x--x--x-", "--x--x--", "x--x--xo"], licks: ["x-3-", "--x-", "x--3", "-3-3", "x--6"],
    hook: (r) => r.pick(() => pluck({ level: -4, octave: 4, bright: 0.5 }), () => clean({ level: -4 }), () => voice("oo", { level: -5, echo: -12 }), () => piano({ level: -3 }), () => strings("violin", { level: -5, octave: 4 }), () => harp({ level: -3, octave: 4 }))(),
    bed: (r) => r.pick(haze("dark", { level: -12 }), strings("cello", { level: -14, octave: 3 })),
  },
  // A cowbell off a worn cassette, and the cassette.
  phonk: {
    bpm: [126, 136], keys: ["minor", "phrygian"], swing: [0.56, 0.6], middle: 4, drive: 6, ring: [0.8, 1.2], grit: 1.7, words: ["hey", "yo"], tape: true, other: 1.12,
    orders: [
      "door hook verse all verse float all all gone",
      "cold hook verse float verse all stop other other all gone",
      "door4 verse hook all alone climb all all gone",
      "door hook all stop other other float climb false all all gone",
      "cold hook hook verse4 all float4 all other all gone",
    ],
    cells: ["1/2 1/2 1 -1/2 1/2 1/2 -1/2", "3/4 3/4 1/2 3/4 3/4 -1/2", "1/2 1 1/2 1 -1", "3/4 3/4 3/4 3/4 1", "1/2 1/2 1/2 1 1/2 -1", "1 1/2 1/2 1/2 1/2 -1"],
    ways: [chords`i | i | VI | VII`, chords`i | i | iv | v`, chords`i | II | i | i`, chords`i | i | i | i`],
    low: { busy: 0.6, slide: 0.1, leaps: ["^5", "^3", "^1'"] },
    lows: ["^1:5/2! ^1:1/2! ^3:1", "^1:3/2! ^1:1 ^1:1/2! ^5:1", "^1:3/4! ^1:5/4! ^5:1 ^3:1>-1", "^1:5/2! ^5:1/2! ^1':1>-5", "^1:1! ^1:1/2! ^1':1/2 ^1:1! ^3:1"],
    turns: ["^1:3/2! ^5:1 ^1:1/2! ^5:1", "^1:3/2! ^1:1! ^5:1/2 ^1':1", "^1:1/2! ^1:2 ^1:1/2! ^5:1>-7", "^1:3/2! ^1:3/2! ^5:1"],
    halves: ["x-o-x-o-", "x-x-x-x-", "x--ox--o", "x-xox-x-"], licks: ["x-2-", "x-xx", "--3-", "x-22"],
    hook: () => bell("cow", { level: -4, octave: 4, echo: -22, wide: 0.15 }),
    bed: (r) => r.pick(voice("ah", { choir: true, octave: 3, level: -14 }), monks({ octave: 2, level: -13 }), tonewheels({ level: -15, octave: 3 })),
  },
  // A lullaby in a big room; the 808 is held, and takes its time to fall.
  plugg: {
    bpm: [128, 140], keys: ["minor", "dorian", "major"], swing: [0.54, 0.57], middle: 5, drive: 1.7, ring: [1.8, 2.6], words: null, other: 0.84,
    orders: [
      "door verse hook float verse all all gone",
      "door hook float4 verse verse all stop other other gone",
      "cold verse hook verse alone float all all gone",
      "door hook verse float climb all stop other all gone",
      "door4 hook float hook verse4 all float4 all gone",
    ],
    cells: ["1 1 -2", "1/2 1/2 1 -2", "3/4 3/4 1 -3/2", "-1/2 1 1 -3/2", "3/2 1/2 -2", "1/2 1/2 1/2 1/2 1 -1", "1 1/2 3/2 -1", "3/4 3/4 3/4 3/4 -1"],
    ways: [chords`VI7 | v7 | i9 | i9`, chords`iv7 | v7 | i7 | VI7`, chords`i9 | iv7 | VI7 | v7`, chords`VI7 | VII | i9 | III7`, chords`IV7 | iii7 | vi7 | I7`],
    low: { busy: 0.15, slide: 0.3 },
    lows: ["^1:4!", "^1:5/2! ^3:3/2", "^1:5/2! ^1:3/2!", "^1:7/2! ^1:1/2!", "^1:3/2! ^5,:1/2~ ^1:2"],
    turns: ["^1:2! ^1':2>-12", "^1:2! ^5:2>-7", "^1:3/2! ^1:1! ^5:3/2>-7", "^1:5/2! ^1':3/2>-12", "^1:3! ^5:1>-5"],
    halves: ["x-x-x-x-", "x-x-x---", "x-x-x-xx", "x-x---x-"], licks: ["x-3-", "x-xx", "x-6-", "--x-"],
    hook: (r) => r.pick(() => epiano({ level: -2, tremolo: 0.7 }), () => flute({ level: -4, octave: 4, echo: -11 }), () => vibraphone({ level: -2, echo: -14 }), () => bell("glass", { level: -4, echo: -12 }), () => pluck({ level: -4, octave: 4, echo: -12 }))(),
    bed: () => epiano({ level: -10, octave: 3, room: -8 }),
  },
};

// ---- What goes round a clap ----
const SAID = [["rim", "------x--------- ---x------x-----"], ["perc", "---x------x----- ------x-------xx"], ["snap", "----------x--x-- ------x---------"], ["rim", "---x--x---x--x-- ---x--x---------"], ["cow", "x--x------------ ------x---x-----"], ["perc", "--------------x- x-----x---------"]];
const FILLS = ["--------X---X-X-", "--------X--X--XX", "------X-X-----XX", "--------X--2X-44", "----X---X---X-XX"];
const roll = (from) => hits({ snare: "x---x---x---x--- x---x---x---x--- x-x-x-x-x-x-x-x- xxxxxxxx33334466" }).map((e) => ({ ...e, vel: 0.2 + Number(e.at) / 28, rate: from + Number(e.at) / 40 }));
const back = hits({ crash: "x" }, 4).reverse();
/** Somewhere else for the other half of a song. */
const AWAY = { "c#": "e", d: "c", e: "c#", f: "d", "f#": "d#", g: "e" };

export default function trap(rand) {
  const kind = rand.pick(Object.keys(KINDS)), k = KINDS[kind];
  const [mode, tonic] = [rand.pick(k.keys), rand.pick(Object.keys(AWAY))];
  const plan = rand.pick("aiabaiph", "abacabph", "aaebpaeh", "aeibaeph", "oaipoaih", "aoeapoeh", "aiapbbih", "a.ia.iph", "paiapaih", "aeahabph", "abahpbah", "aaapbbch");
  const { hook: sung, way } = hook(rand, k.ways, { cells: k.cells, plan, key: mode, middle: k.middle });
  // The hook from where it first says all of its cell.
  const begins = 4 * sung.bars().findIndex((b) => b.events.length > 2), call = join(sung.skip(begins), sung.take(begins));
  // One answers in every other breath of it, and who shouts has the rest.
  const turn = rand.pick(0, 1);
  const reply = echoes(sung, { up: rand.pick(7, 7, 0), from: turn });

  // The 808: a bar, another, the first again, and one that turns round.
  const line = (r) => {
    const answers = r.chance(0.6), [a, b, c] = r.shuffle([...r.shuffle(k.lows).slice(0, 2), ...[0, 1].map((b) => under808(r, sung.slice(4 * b, 4 * b + 4), { ...k.low, answers }))]);
    const [t, u] = r.shuffle(k.turns);
    return notes([a, b, a, t, a, c, a, u].join(" | "));
  };
  const low = line(rand);
  const few = low.map((e) => (e.hard && Number(e.at) % 4 < 2 ? e : null));
  // The 808 has the tune, and slides from each note of it to the next.
  const sings = sung.map((e, i, all) => ({ ...e, vel: 0.85, slide: all[i + 1]?.at - e.at === Number(e.dur) }));

  const clap = hits({ clap: k.limp ? rand.pick("--------X------- ------------X---", "--------X------- -----------X----", "--------X------- ----------X-----") : "--------X-------" });
  const [calm, busy] = [ticks(rand, k.halves, k.licks), ticks(rand, k.halves, k.licks)];
  const [says, more] = rand.shuffle(SAID).map(([who, text]) => hits({ [who]: text }));
  const open = hits({ open: rand.pick("--------------x- ----------------", "------x--------- --------------x-", "---------------- --x-------------") });
  const fill = hits({ snare: rand.pick(FILLS), kick: rand.pick("X---------------", "X-----X---------", "X--X------------") });
  /** Eight bars of a beat; the last of them turns it over. */
  const beat = (feet, ...tops) => join(stack(kicked(feet).loop(32), clap.loop(32), ...tops.map((x) => x.loop(32))).take(28), fill);
  // What it is in the other half: a kick that a whole club knows, or a slow one.
  const others = line(rand.fork("other"));
  const club = hits({ kick: "X---X---X--X--X-", clap: "----x-------x---", hat: "--x---x---x---x-", rim: "---x--x----x--x-" });
  const upside = sung.mirror(k.middle - 1).slices(2).reverse();

  // Whoever shouts does it where the tune breathes.
  const cries = (k.words ?? ["ah"]).flatMap((w) => (k.words ? [`1:1/2@${w} 1:1/2@${w}`, `1:1@${w}`] : ["5:1/2 3':1/2", "1':1>-5"])).map((x) => notes(x));
  const word = holes(sung, 1).length > 1 ? inHoles(sung, rand.shuffle(cries), { from: 1 - turn }) : join(rest(31), cries[0].take(1));

  const opens = rand.pick("lid", "alone", "back", "hats"), ends = rand.pick("lid", "blow", "slower", "feet");
  let said = 0;
  // What a return has that the one before had not: a song goes round these from one of its own.
  const twice = (x, n) => join(x.bars(8).map((b) => [b.take(7), b.skip(7).again(n)]));
  const NEW = rand.shuffle([
    () => ({ far: sung.octave(1).loud(0.7) }),
    // Somebody else has the tune, and whose it was answers.
    () => ({ other: sung.take(16).loud(1.2), hook: join(reply.take(16), dressed(sung).skip(16)), far: join(rest(16), way.roots().octave(1).loop(16)) }),
    // Four bars of feet and hands alone; then the hats fall in.
    () => ({ hook: join(sung.take(16), dressed(sung).skip(16)), drums: join(beat(low, says).take(16), beat(low, busy, says, open).skip(16)), far: join(rest(16), sung.skip(16).octave(1).loud(0.7)) }),
    // The end of every other bar sticks.
    () => ({ hook: twice(sung, 2), drums: twice(beat(low, busy, says), 2), far: way.roots().octave(1) }),
  ]);
  const full = (more_) => ({ bars: 8, over: way, hook: sung, low, bed: way, air: hits({ boom: "x" }, 32), ...more_ });
  const SCENES = {
    door: () => {
      const it = { name: "door", bars: 8, heat: 0.38, over: way, hook: sung, bed: way, sweep: { hook: [0.42, 0.85], bed: [0.5, 0.9] }, air: join(rest(24), hits({ rise: "x" }, 8)) };
      if (opens === "alone") return [{ ...it, bed: join(rest(16), way), sweep: {} }];
      if (opens === "back") return [{ ...it, bars: 4, hook: sung.take(16).reverse(), air: rest(4) }, { ...it, bars: 4, heat: 0.4, hook: sung.take(16) }];
      if (opens === "hats") return [{ ...it, bed: undefined, drums: join(rest(16), calm.loud(0.7)), sweep: { hook: [0.6, 0.9], drums: [0.5, 0.9] } }];
      return [it];
    },
    // Straight in, as if one had opened a door on it.
    cold: () => [{ name: "door", bars: 4, heat: 0.66, over: way, hook: sung, drums: stack(clap, calm).loop(16), word: join(rest(14), word.skip(30)) }],
    hook: () => { said++; return [full({ name: "hook", heat: 0.92, drums: beat(low, calm, says), ...(said > 1 && { other: reply }) })]; },
    // With all of them; from the second time on somebody doubles the tune.
    all: () => {
      said++;
      return [full({ name: said > 2 ? "all of it" : "hook", heat: 1, drums: beat(low, busy, says, open), other: reply, word, far: way.roots().octave(1), air: hits({ boom: "x", fall: "x" }, 32), ...(said > 2 && NEW[said % 4]()) })];
    },
    // The tune says only how it begins; the 808 has thinned out, and who talks has the room.
    verse: () => {
      const n = ++verses;
      const it = { name: "verse", bars: 8, heat: 0.68 + 0.06 * n, over: way, low: n % 2 ? few : low, word };
      return [n % 2 ? { ...it, hook: call.filter((e) => Number(e.at) % 16 < 4), other: join(rest(8), call.take(4).up(-2), rest(4)).loud(0.9), drums: beat(few, calm) } : { ...it, other: call.filter((e) => Number(e.at) % 8 < 4).octave(-1), bed: way, drums: beat(low, busy.without("open"), more) }];
    },
    // Nobody hits anything.
    float: () => [{ name: "float", bars: 8, heat: 0.4, over: way, hook: rand.chance(0.5) ? sung.octave(-1) : sung.fast(1 / 2).take(32), bed: way, other: reply, far: join(rest(16), way.take(16).roots().octave(1)), drums: join(rest(28), back), sweep: { bed: [0.6, 1] } }],
    climb: () => [{ name: "climb", bars: 4, heat: 0.56, over: way, hook: rand.chance(0.5) ? closing(call) : call.take(16).up(1), bed: way, drums: stack(roll(rand.pick(0.8, 1)), join(rest(12), back)), air: hits({ rise: "x" }, 16), sweep: { drums: [0.45, 1], hook: [0.9, 0.5] } }],
    // It ought to come now. What comes is the tune, and a finger that snaps.
    false: () => [{ name: "not yet", bars: 4, heat: 0.6, over: way, hook: sung, drums: join(hits({ snap: "--------x-------" }).loop(12), hits({ snare: "x-x-xxxx33334466" })), sweep: { hook: [0.7, 1] } }],
    alone: () => [{ name: "alone", bars: 8, heat: 0.62, over: way, low: sings, drums: join(hits({ snap: "--------x-------", hat: "x---------------" }).loop(16), stack(clap, says).loop(12), rest(4)), bed: join(rest(16), way), other: join(rest(16), reply.skip(16)) }],
    // The tape is stopped with a thumb.
    stop: () => [{ name: "stop", bars: 1, heat: 0.8, pace: [1, 0.4], over: way, hook: sung.slice(28), low: notes`^1:4!>-12`, drums: hits({ kick: "X---x---x-------", hat: "x-x-x-x-x-------" }) }],
    // Another song that was in this one all along: the tune upside down, somewhere else, at another pace.
    other: () => {
      const n = ++away;
      const drums_ = k.club ? club.loop(28) : beat(others, calm, more).take(28);
      return [{ name: "other side", bars: 8, heat: 0.94, key: `${AWAY[tonic]} ${mode}`, pace: k.other ?? 1, over: way, hook: join(...upside), low: k.club ? others.map((e) => ({ ...e, hard: undefined })) : others, bed: way, drums: join(drums_, fill), ...(n > 1 && { other: echoes(join(...upside)), word }), air: hits({ boom: "x" }, 32) }];
    },
    gone: () => {
      const it = { name: "gone", bars: 4, heat: 0.32, over: way, hook: sung.take(16), bed: way };
      if (ends === "blow") return [{ ...it, hook: join(sung.skip(28), rest(12)), bed: undefined, low: join(rest(4), notes`1:8!>-12`, rest(4)), drums: join(rest(4), hits({ kick: "X", clap: "X", crash: "X" }, 12)) }];
      if (ends === "slower") return [{ ...it, pace: [1, 0.55], hook: join(sung.take(4), sung.skip(24).take(8), rest(4)) }];
      if (ends === "feet") return [{ ...it, heat: 0.4, hook: join(sung.skip(28), rest(12)), bed: undefined, low: low.loud(0.5), drums: stack(kicked(low), clap.loop(16)).loud(0.6), sweep: { low: [0.6, 0.3], drums: [0.7, 0.4] } }];
      return [{ ...it, hook: sung.take(8).lasting(16), sweep: { hook: [0.8, 0.3], bed: [0.9, 0.3] } }];
    },
  };
  let [verses, away] = [0, 0];

  // How one scene lets go of the next. Before the tune comes home there is always less, then more.
  const LETS = {
    hush: (s) => leave(s, 2, "hook", "word"),
    tune: (s) => leave(s, 4, "hook", "other"),
    low: (s) => into(leave(s, 2, "low"), 1, { low: notes`^1':1>-12` }),
    hats: (s) => into(leave(s, 2, "bed"), 2, { drums: hits({ hat: "x-x-3366" }) }),
    shout: (s) => into(leave(s, 1), 1, { word: cries[1].take(1) }),
    clap: (s) => into(leave(s, 4, "bed", "hook"), 4, { drums: hits({ clap: "x---x---x-x-xxxx" }) }),
    none: (s) => s,
  };
  const order = ordered(rand.pick(k.orders));
  let past = "";
  const scenes = order.flatMap(({ name, bars }, i) => {
    const made = SCENES[name]().map((s) => (bars ? { ...s, bars } : s)), next = order[i + 1]?.name ?? "";
    if (!next || name === "stop" || next === "stop") return made;
    const ways = /hook|all|other/.test(next) ? ["hush", "tune", "low", "hats", "shout", "clap"] : ["none", "hush", "hats", "low"];
    const how = rand.pick(ways.filter((x) => x !== past && !(x === "low" && !made.at(-1).low)));
    past = how;
    return [...made.slice(0, -1), LETS[how](made.at(-1))];
  });
  // Once, where it is wanted most, the beat comes in two bars after the tune.
  const late = rand.chance(0.3) ? scenes.findLastIndex((s) => s.name === "all of it") : -1;
  if (late >= 0) scenes[late] = wait({ ...scenes[late], air: join(rest(8), hits({ boom: "x" }, 24)) }, 8, "hook", "bed", "far");

  const worn = tape(hits({ kick: "X-x-------x-----", snare: "----X--o-o--X--o", hat: "x-x-x-x-x-x-x-x-" }), "break", { bpm: 104, worn: 0.9 });
  const runs = k.tape ? join(worn, worn, worn, join(worn.take(3), worn.slice(1, 3 / 2).again(2), worn.take(1 / 2))) : null;
  return song({
    title: rand.pick("cold", "glass", "seven", "no", "black", "pale", "late", "velvet", "chrome", "empty", "quiet", "nine", "wrong", "foreign", "marble", "double", "stolen", "neon") + " " + rand.pick("phones", "exits", "winters", "halos", "receipts", "lobby", "saints", "teeth", "pagers", "balcony", "motel", "alibi", "diamonds", "elevator", "curtains", "witness", "passports", "swimming pool", "sirens"),
    kind, bpm: Math.round(rand.int(...k.bpm) * (kind !== "rage" && kind !== "plugg" && rand.chance(0.3) ? 0.88 : 1)), swing: rand.pick(k.swing), key: `${tonic} ${mode}`,
    players: {
      drums: drums("machine", { level: -3.5, press: 0.45 }),
      ...(k.tape && { tape: drums("break", { level: -13, cut: 240, press: 0.2 }) }),
      low: sub808({ level: -4.5, drive: k.drive, ring: rand.between(...k.ring), grit: k.grit ?? 1.15 }),
      hook: k.hook(rand),
      other: rand.pick([voice("oo", { level: -9, echo: -10 }), musicbox({ level: -8, octave: 5, echo: -10 }), pluck({ level: -8, octave: 4, echo: -12 }), clean({ level: -9, echo: -10 }), vibraphone({ level: -8, echo: -12 })]),
      bed: k.bed(rand),
      far: guitar("lead", { level: -14, room: -8, echo: -10 }),
      word: k.words ? shout(k.words, { level: -9, echo: -9 }) : voice(rand.pick("ah", "oh"), { level: -9, echo: -9 }),
      air: sweeps({ level: -7 }),
    },
    master: { loud: 0.5, top: 1.5, room: k.words ? 2.8 : 4, dark: 0.42, echo: 0.75, again: 0.36 },
  }, function* () {
    for (const s of scenes) yield runs && !/alone|not yet|stop/.test(s.name) ? { ...s, tape: s.heat < 0.5 ? runs.loud(0.6) : runs } : s;
  });
}
