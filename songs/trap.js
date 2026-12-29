// Trap. A hook of eight bars in few, long notes; an 808 that is one blow with
// the kick; hats with holes in them. Everything after that is an edit of it.
import { song, notes, chords, hits, join, stack, rest } from "../music/index.js";
import { bell, drums, pad, pluck, sub808, sweeps, voice } from "../players/index.js";

// Two bars that ask, two that answer.
const CALLS = [
  notes`5:3/2 6:1/2 5:1 -:1 | 1':1 7:1/2 5:3/2 -:1`,
  notes`1:1 -:1/2 2:1 3:1/2 -:1 | 5:3/2 3:1/2 2:1 -:1`,
  notes`-:1/2 1':1/2 -:1/2 7:1/2 5:1 6:1 | 5:2 -:2`,
  notes`3:3/4 2:3/4 1:3/2 -:1 | 3:3/4 5:3/4 6:3/2 -:1`,
  notes`5:1/2 5:1/2 -:1/2 6:1/2 5:1 3:1 | 2:5/2 -:3/2`,
  notes`1':3/2 7:1/2 6:1 5:1 | 3:3/2 5:1/2 -:2`,
];
const ANSWERS = [
  notes`3:3/2 2:1/2 1:1 -:1 | 2:1 0:1/2 1:3/2 -:1`,
  notes`6:1 5:1/2 3:3/2 -:1 | 2:1/2 3:1/2 1:2 -:1`,
  notes`-:1 3:1/2 2:1/2 1:1 2:1 | 1:5/2 -:3/2`,
  notes`5:3/4 3:3/4 2:3/2 -:1 | 0:1 1:2 -:1`,
];
// What the 808 does. `!` is the kick's too; `~` slides into the next.
const LOWS = [
  notes`^1:3/2! ^1:1 ^1:1/2! ^5,:1 | ^1:5/2! ^1:1/2! ^1':1>-12`,
  notes`^1:5/2! ^1:1/2! ^1:1/2~ ^3:1/2 | ^1:3/4! ^1:7/4! ^1:1/2! ^1':1>-12`,
  notes`^1:3/4! ^1:3/4! ^1:3/2 ^1:1/2! ^0:1/2 | ^1:3/2! ^1:1/2! -:1/2 ^1:1/2~ ^1':1/2~ ^5,:1/2`,
  notes`^1:3! ^1':1>-12 | ^1:3/2! ^1:3/2! ^5,:1>-5`,
];
const WAYS = [chords`i | VI | iv | v`, chords`i | i | VI | VII`, chords`i | iv | i | II`, chords`VI | VII | i | i`];

const HATS = [
  "x-x-x-x-x-x-x-3- x-x-x-x-x-4-x-x-", "x-x-xxx-x-x-x-6- x-x-x-x3x-x-x-x-",
  "x-xxx-x-x-xxx-3- x-xxx-x-x-6-x-x-", "x--x--x-x--x--x- x--x--x-3-3-4-6-",
  "x-x-3-x-x-x-x-x- x-x-x-6-x-x-3---",
];
const PERCS = ["------x---------", "---x------x-----", "----------x--x--", "-------x------x-"];

/** The kick strikes where the bass was struck hard. */
const kickOf = (low) => low.filter((e) => e.hard).map(({ at, dur, src }) => ({ at, dur, src, hit: "kick", vel: 0.95 }));
/** Every fourth bar the last beat is torn. */
const turned = (beat) => {
  const last = beat.skip(beat.len.minus(1));
  return join(beat.take(beat.len.minus(1)), last.only("hat", "clap", "snare").again(2));
};

export default function trap(rand) {
  const call = rand.pick(CALLS);
  const answer = rand.pick(ANSWERS);
  const hook = join(call, answer, call, answer.map((e, i, all) => (i === all.length - 1 ? { ...e, degree: 1 } : e)));
  const low = rand.pick(LOWS);
  const [calm, busy] = rand.shuffle(HATS);
  const way = rand.pick(WAYS);

  const clap = hits({ clap: "--------X-------" });
  const perc = hits({ perc: rand.pick(PERCS), open: rand.pick("--------------x-", "----------------", "------x---------") });
  const beat = stack(kickOf(low), clap, hits({ hat: calm }), perc);
  const rush = stack(kickOf(low), clap, hits({ hat: busy, snare: "-------------o-- ----------o-o4-6" }), perc);
  const roll = hits({ snare: "x---x---x---x--- x-x-x-x-xxxx3346", hat: "x-x-x-x-x-x-x-x-" });

  // The hook seen from elsewhere: sunk, thinned to its first notes, or turned over.
  const sunk = hook.up(-1);
  const bare = hook.filter((e) => Number(e.at) % 4 < 2);
  const above = hook.mirror(3).octave(1).late(1 / 2).take(hook.len);

  const slow = rand.chance(0.3);
  return song({
    title: rand.pick("cold", "glass", "seven", "no", "black", "pale", "late") + " " + rand.pick("phones", "exits", "winters", "halo", "receipts", "lobby", "saints"),
    bpm: slow ? rand.int(118, 128) : rand.int(134, 148),
    key: `${rand.pick("c#", "d", "e", "f", "f#", "g", "g#")} ${rand.pick("phrygian", "harmonic", "minor", "minor")}`,
    swing: rand.pick(0.5, 0.52, 0.54),
    players: {
      drums: drums("machine", { level: -4 }),
      low: sub808({ level: -2, drive: rand.between(2, 3.4) }),
      hook: rand.pick([bell("dark", { level: -5 }), bell("glass", { level: -6 }), pluck({ level: -4, bright: 0.45 }), bell("keys", { level: -5 })]),
      other: rand.pick([voice("oo", { level: -9, echo: -12 }), bell("box", { level: -9, echo: -12 }), pluck({ level: -9, octave: 4 })]),
      bed: rand.pick([pad({ level: -15, open: 800 }), voice("oh", { choir: true, octave: 3, level: -17 })]),
      air: sweeps(),
    },
    master: { loud: 1.5, room: 2.6, echo: 0.75 },
  }, function* () {
    yield { name: "door", bars: 8, heat: 0.4, over: way, hook, bed: way, sweep: { hook: [0.45, 0.9] }, air: join(rest(24), hits({ rise: "x" }, 8)), gap: 1 };
    yield { name: "hook", bars: 8, heat: 0.9, over: way, hook, low, drums: beat, bed: way, air: hits({ boom: "x" }, 32) };
    yield { name: "hook", bars: 8, heat: 1, over: way, hook, low, drums: join(beat, turned(rush), beat, rush), bed: way, other: above };
    yield { name: "verse", bars: 8, heat: 0.65, over: way, hook: bare, low, drums: beat.without("open") };
    yield { name: "verse", bars: 8, heat: 0.75, over: way, hook: sunk, low, drums: rush, other: rand.chance(0.5) ? bare.octave(1).late(3 / 4).take(32) : null };
    yield { name: "climb", bars: 4, heat: 0.55, over: way, hook: sunk, bed: way, drums: join(roll.only("hat"), roll), air: join(rest(8), hits({ rise: "x" }, 8)), sweep: { drums: [0.5, 1] }, gap: rand.pick(1 / 2, 1, 2) };
    yield { name: "hook", bars: 8, heat: 1, over: way, hook, low, drums: join(beat, rush), bed: way, other: above, air: hits({ boom: "x" }, 32) };
    yield { name: "alone", bars: 4, heat: 0.35, over: way, hook: bare, bed: way, air: join(rest(12), hits({ rise: "x" }, 4)), gap: 1 };
    yield { name: "last", bars: 8, heat: 1, over: way, hook: stack(hook, hook.octave(1).loud(0.6)), low, drums: join(rush, beat, rush, rush), bed: way, other: above, air: hits({ boom: "x" }, 32) };
    yield { name: "gone", bars: 4, heat: 0.3, over: way, hook: call.loop(8).lasting(16), bed: way, sweep: { hook: [0.9, 0.3], bed: [1, 0.3] } };
  });
}
