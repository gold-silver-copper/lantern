// A producer of black metal. First he decides what kind of band this is, its temper, and all else hangs on that: how long it plays, how fast, in how many
// scenes, and which. Then a riff that two guitars share, one list of chords for wall and bass, and a drummer who thinks. The riff goes on; what changes is the world round it.

import { hers, motifOf } from "./his.js";
import { pitch, readKey } from "../../music/song.js";
import { SINGS } from "../song.js";
import { WIDE, dec, num, some, wrapped } from "./deal.js";
import { endless } from "./endless.js";
import { Held, ROWS, grounded, raised, unfit } from "./held.js";
import { bars as barred, lived, still, within } from "./pair.js";
import { THREADS } from "./black-metal-threads.js";
import { sung } from "./tune.js";

/** What happens in these songs, as a programmer says it. */
const PLAIN = {
  open: ["first commit", "one file, one guitar", "start with what is there"], join: ["add bass", "one more", "someone beside it", "add the other hand", "not alone", "and under it, another"], riff: ["the riff again, closer", "same riff, more of it", "again. it is not done", "and round", "keep it", "once more with the wall"],
  climb: ["the tune, higher", "one step up than is wise", "raise high", "over the wall"], against: ["the other guitar disagrees", "turn the second guitar round", "two lines, one riff"], feet: ["feet, sixteenths", "other drums, same riff", "double the feet", "hands off the ride", "let the drummer think"],
  chords: ["the chords go somewhere", "same riff, other ground", "change key"], scream: ["add a throat", "say it out loud", "someone has to scream"], guest: ["somebody else has the tune", "add a lead", "give it away"], crawl: ["slow it down", "half, and heavier", "on its knees"],
  cold: ["take out the amps", "clean. cold", "no drums here", "what it is without us"], alone: ["one voice", "add a singer, far away", "only breath"], dip: ["nearly nothing", "keep walking", "thin it out"], crack: ["something taps", "again, closer", "and closer", "every second one", "all of them"],
  revert: ["revert", "revert that too", "and that", "back to an empty file"], faster: ["faster", "and faster", "a notch", "it can go faster", "more bpm", "the same, sooner", "who set this tempo", "ten more", "no time for this", "push it"], hole: ["nothing", "one bar of nothing", "hold", "wait for it", "lights off", "everybody stop", "hands off", "count to three", "an empty bar", "breathe", "not yet", "and then it was quiet"], blow: ["all of it", "everything, now", "back, all of it", "this"],
  false: ["no", "not this either", "nobody"], undo: ["remove one", "and one", "less"], last: ["done", "leave it running", "close the file"],
};

// ---- Cells, sung before they were written down: degree:beats, home is 1 ----

const cells = (text) => text.split("|").map((cell) => cell.trim().split(/\s+/).map((word) => { const [d, b] = word.split(":"), [x, y = 1] = b.split("/").map(Number); return [d === "-" ? null : Number(d), x / y]; }));
/** Two bars of four, or two of three. A tune is one that calls, and one that answers it, climbs away from it or brings it home. */
const CALLS = {
  4: cells("5:3 3:1 4:3 5:1 | 1:2 3:1 5:1 4:4 | 5:3/2 5:1/2 6:1 5:1 3:4 | 8:3 7:1 5:4 | 3:1 4:1 5:2 1:4 | 5:2 8:2 7:3 5:1 | 1:1 5:3 6:1 5:3 | 8:2 7:1 8:1 5:4 | 3:3 2:1 1:2 5:2 | 5:1 6:1 7:1 5:1 8:4 | 1:3/2 2:1/2 3:2 2:3 1:1 | 5:4 -:1 5:1 4:1 3:1 | 5:2 4:1 5:1 7:2 5:2 | 8:1 5:1 6:2 3:4 | 3:2 5:3 4:1 3:2"),
  3: cells("5:1 8:1 7:1 5:3 | 1:2 3:1 5:3 | 8:1 7:1 8:1 5:2 3:1 | 5:1 6:1/2 5:1/2 4:1 3:3 | 3:1 5:1 8:1 7:2 6:1 | 1:1 2:1 3:1 5:2 4:1 | 5:2 4:1 5:1 3:2 | 8:3/2 7:1/2 6:1 5:2 8:1"),
};
const REPLIES = {
  4: cells("6:3 5:1 3:4 | 4:2 5:1 4:1 2:4 | 3:1 2:1 1:2 2:4 | 6:1 5:1 4:1 3:1 5:4 | 7:3 6:1 5:3 3:1 | 4:3/2 3:1/2 4:2 6:2 5:2 | 2:2 3:1 4:1 3:4 | 8:1 6:1 5:2 4:4 | 5:2 4:2 3:2 2:2 | -:1 6:1 5:1 3:1 4:4 | 5:1 6:1 7:2 10:3 8:1 | 8:2 9:2 10:3 7:1 | 3:1 5:1 8:2 10:2 9:2 | 7:2 8:1 9:1 12:3 10:1 | 6:1 8:1 10:2 9:3 8:1 | 3:2 2:2 1:4 | 5:1 4:1 3:1 2:1 1:4 | 4:3 2:1 1:4 | 7:2 9:2 8:4 | 6:2 5:1 7:1 8:4 | 2:3 0:1 1:4"),
  3: cells("6:2 5:1 4:3 | 4:1 3:1 2:1 3:3 | 7:1 6:1 5:1 4:2 2:1 | 6:3/2 5:1/2 4:1 5:3 | 8:1 9:1 10:1 12:2 10:1 | 5:1 8:1 10:1 9:3 | 3:1 2:1 0:1 1:3 | 4:2 2:1 1:3 | 6:1 7:1 10:1 8:3"),
};
/** From where it was to where it is: what goes before, from the first step, and what comes after, from the second. Any of one goes with any of the other. */
const GAUGES = {
  4: [cells("0:2 -1:1 0:1 2:4 | 0:1 0:1 1:2 -2:4 | 0:3/2 -1:1/2 -2:2 0:4 | 0:4 2:3 1:1 | -2:1 -1:1 0:2 3:4 | 0:3 -3:1 -2:4 | 0:2 2:2 1:1 0:1 -1:2 | 0:1 2:1 1:2 0:4 | 0:3 1:1 3:4 | 0:2 -2:2 -1:1 0:3 | 0:1 -1:1 -2:1 -1:1 0:4 | 3:2 2:1 1:1 0:4 | 0:6 1:1 2:1 | 0:3/2 2:1/2 4:2 3:4"), cells("0:2 1:1 -1:1 0:4 | 0:3 -1:1 0:4 | 0:3/2 1:1/2 0:2 -3:4 | 0:2 1:2 0:4 | 2:1 1:1 0:6 | 0:1 1:1 2:1 1:1 0:4 | 0:3 2:1 0:4 | 2:2 1:2 0:4 | 0:1 2:1 1:1 -1:1 0:4 | 1:3 -1:1 0:4 | -1:2 0:6 | 3:1 2:1 1:2 0:4 | 0:2 -1:1 -2:1 0:4 | 4:2 2:1 1:1 0:4")],
  3: [cells("0:2 1:1 -1:2 -2:1 | 0:1 -1:1 0:1 2:3 | 0:3/2 1:1/2 0:1 -3:3 | 0:2 2:1 1:3 | 0:1 1:1 2:1 0:3 | 0:3 -1:1 -2:2 | 0:2 -1:1 0:2 1:1 | 3:2 2:1 0:3 | 0:1 0:1 2:1 1:2 0:1 | 0:5 1:1"), cells("0:3 1:2 0:1 | 0:2 -1:1 0:3 | 1:1 2:1 1:1 0:3 | 0:1 1:1 -1:1 0:3 | 2:2 1:1 0:3 | -1:2 1:1 0:3 | 1:2 -1:1 0:3 | 0:2 2:1 0:3 | 3:1 2:1 1:1 0:3 | 0:6")],
};
/** Eighths over a root for one bar, one of them (`K`, never the first or the last) told how far it goes: over a note that stays, up and down again, in threes across the bar, or as the hand falls. */
function eighths(rand, M) {
  const many = 2 * M, knee = rand.int(2, many - 2);
  const all = rand.pick(
    () => { const stays = rand.pick(0, 0, 7), odd = knee % 2 ? knee : knee + 1; return Array.from({ length: many }, (_, i) => (i === Math.min(odd, many - 1) && i < many - 1 ? "K" : i % 2 ? rand.pick(2, 4, 4, 7) : stays)); },
    () => { const top = rand.int(3, many - 3), up = [0, 2, 4, 7], from = Math.max(0, 4 - top); return Array.from({ length: many }, (_, i) => (i === top ? "K" : i < top ? up[Math.min(3, from + i)] : [7, 4, 2, 4, 2][i - top - 1] ?? 0)); },
    () => { const three = rand.shuffle([0, 4, 7]), at = Math.max(3, knee); return Array.from({ length: many }, (_, i) => (i === Math.min(at, many - 2) ? "K" : three[i % 3])); },
    () => { let last = 0; return Array.from({ length: many }, (_, i) => { if (!i) return 0; if (i === knee) return (last = "K"); return (last = rand.pick([0, 2, 4, 7, 7].filter((x) => x !== last))); }); },
  )();
  if (!all.includes("K")) all[many - 2] = "K";
  return all;
}
/** Low and raw: a bar of a root and what bites it, and a bar that ends where it is told; `N` is the step that is nearest over it, `L` the last. */
const bites = (text) => text.split("|").map((bar) => bar.trim().split(/\s+/).map((word) => { const [d, b] = word.split(":"), [x, y = 1] = b.split("/").map(Number); return [d, x / y]; }));
const BITES = [bites("1:1 1:1/2 1:1/2 N:1 1:1 | 1:3/2 1:1/2 N:1 0:1 | 1:1/2 1:1/2 1:1 N:1/2 N:1/2 1:1 | 1:2 N:1 1:1 | 1:1 N:1 1:1 1:1 | 1:3/2 N:3/2 1:1 | 1:1/2 N:1/2 1:1 1:1/2 N:1/2 1:1 | 1:3 N:1 | 1:1/2 1:1/2 1:1/2 N:1/2 1:2 | 1:1 1:1 1:1 0:1"), bites("1:1 0:1 L:2 | 1:1 1:1 L:2 | 0:1 1:1 L:1 N:1 | 4:1 3:1 L:2 | 1:1/2 1:1/2 3:1 0:1 L:1 | 3:3/2 1:3/2 L:1 | N:1 0:1 L:2 | 3:2 L:2 | 1:1/2 1:1/2 N:1/2 N:1/2 L:2 | 0:3/2 1:1/2 L:2")];

// ---- Chords ----

/** By mode, the roots of four chords: only such as have a true fifth over them, for a low wall is laid on no other. */
const WAYS = {
  minor: [[1, 6, 3, 7], [1, 4, 6, 5], [1, 7, 6, 5], [6, 7, 1, 1], [1, 3, 4, 6], [1, 5, 4, 5], [1, 6, 4, 5], [1, 1, 6, 7], [4, 6, 1, 7], [1, 3, 7, 4], [6, 3, 7, 1]], dorian: [[1, 4, 3, 7], [1, 7, 3, 1], [1, 4, 1, 7], [3, 7, 1, 4], [1, 2, 4, 1], [1, 5, 4, 7]],
  phrygian: [[1, 2, 1, 7], [1, 1, 2, 1], [1, 2, 3, 2], [1, 7, 2, 1], [1, 4, 2, 1], [6, 2, 1, 1]], harmonic: [[1, 6, 4, 5], [1, 4, 1, 5], [6, 4, 5, 1], [1, 1, 4, 5], [4, 1, 5, 1]], major: [[4, 1, 5, 6], [1, 5, 6, 4], [6, 4, 1, 5], [4, 5, 6, 6], [6, 3, 4, 1]],
};
const TONES = ["c", "c#", "d", "eb", "e", "f", "f#", "g", "g#", "a", "bb", "b"];

// ---- Who there is ----

const LEFTS = ["black", "cold", "lead", "ember", "fuzz", "black", "cold", "lead"], RIGHTS = { black: ["cold", "hollow", "ember"], cold: ["black", "hollow", "crunch"], lead: ["black", "cold", "crunch"], ember: ["black", "cold", "doom"], fuzz: ["cold", "black", "crunch"] };
/** Who stands lower at the desk than the others do, and leads all the same. */
const LOUDER = { fuzz: -5, lead: -5 };
/** Who may have the tune beside them: how he is asked for, his octave, from where to where he is good (midi), and how he is meant. */
const GUESTS = [
  ["organ", '"reed"', 4, 50, 86], ["violin", "", 4, 57, 93, "sings"], ["horn", "", 3, 45, 74, "sings"], ["cello", "", 3, 40, 74, "aches"], ["piano", "", 4, 52, 93], ["guitar", '"lead"', 4, 57, 90, "sings"], ["accordion", "", 4, 52, 88, "sings"], ["flute", "", 5, 62, 93, "sings"],
  ["choir", '', 4, 52, 79, "sings"], ["organ", '"full"', 3, 45, 79], ["strings", '"viola"', 4, 52, 84, "sings"], ["trumpet", "", 4, 55, 81, "sings"],
];
/** Who plays where there is no amp: the octave he has the roots in. */
const COLDS = [["clean", 3], ["nylon", 3], ["steel", 3], ["harp", 3], ["harpsichord", 3], ["piano", 3], ["musicbox", 5], ["bell", 4, '"dark"'], ["clean", 3]];
const PADS = [["haze", '"air", { octave: 3 }'], ["haze", '"dark", { octave: 3 }'], ["choir", "{ octave: 3 }"], ["organ", '"principal", { octave: 3 }'], ["haze", '"strings", { octave: 3 }'], ["strings", '"viola", { octave: 3 }']];
/** One who sings alone, before it all comes back. */
const ALONE = [["singer", '"alto"', 4, 53, 75, "aches"], ["singer", '"soprano"', 4, 60, 83, "aches"], ["singer", '"tenor"', 3, 48, 70, "aches"], ["singer", '"treble"', 4, 58, 82, "sings"], ["witch", "", 4, 50, 76], ["voice", '"oo"', 4, 52, 80, "aches"]];
const THROATS = [["shriek", 5, 72, 84], ["howl", 4, 62, 80], ["growl", 2, 40, 57], ["fry", 3, 52, 70], ["shriek", 5, 72, 84]];
/** What he says, from the lowest he says: `[steps, beats, bent by]`. */
const CRIES = { 4: [[[0, 6, -3], [null, 2], [2, 6, -5], [null, 2]], [[null, 4], [0, 3, -5], [null, 5], [2, 3], [null, 1]], [[0, 1], [null, 1], [0, 1], [null, 1], [1, 3], [null, 1]], [[0, 3], [null, 1], [2, 3], [null, 1], [1, 4, -7], [null, 4]], [[2, 2], [null, 2], [0, 2], [null, 2], [1, 6, -7], [null, 2]]], 3: [[[0, 5], [null, 1], [2, 5, -5], [null, 1]], [[null, 6], [1, 5, -7], [null, 1]], [[0, 2], [null, 1], [0, 2], [null, 1], [2, 5], [null, 1]]] };
const KITS = ["blast", "metal", "hall", "wood", "break", "studio", "blast", "metal"];

// ---- The drummer ----

const EVEN = "n => n % 2 === 0", ODD = "n => n % 2 === 1", ALL = "n => true", BEAT = "n => n % 4 === 0";
/** What feet and hands do, `[kick, snare, how much of it there is]`. */
const BOMB = [ALL, ODD, 0.6];
const FAST = {
  4: [[EVEN, ODD, 0.55], BOMB, [EVEN, EVEN, 0.55], ["(n, bar) => n % (bar % 8 > 6 ? 4 : 2) === 0", ODD, 0.55], [ODD, EVEN, 0.55], ["n => n % 8 < 6", ODD, 0.58], ["n => n % 4 < 2", ODD, 0.55], [ALL, "n => n % 4 === 2", 0.52], ["n => n % 4 !== 1", ODD, 0.58], ["n => n % 3 === 0", ODD, 0.52], [EVEN, "n => n % 8 > 0 && n % 2 === 0", 0.55]],
  3: [[EVEN, ODD, 0.55], BOMB, [EVEN, "(n, bar) => (12 * bar + n) % 13 === 0", 0.5], [ODD, EVEN, 0.55], ["n => n % 6 < 4", ODD, 0.56], ["n => n % 3 === 0", ODD, 0.52], [ALL, "n => n % 4 === 2", 0.52], ["n => n % 4 < 2", ODD, 0.55], [EVEN, EVEN, 0.55]],
};
const FEET = { 4: [2, 3, 6, 7, 8, 10, 11, 14], 3: [2, 3, 5, 6, 8, 10] }, HANDS = { 4: ["[4, 12]", "[4, 12]", "[8]", "[4, 12, 15]", "[4, 10]", "[4, 11, 12]", "[6, 12]"], 3: ["[4, 8]", "[6]", "[8]", "[4, 10]", "[4]", "[4, 8, 11]"] };
/** One who drums his own way: three or four beats that are fast, as many that are not, and two that crawl. At the end of a few bars his hands go over all of them. */
function drummer(rand, M) {
  const end = 4 * M, feet = (many) => `[${[0, ...some(rand, FEET[M], many)].sort((a, b) => a - b).join(", ")}]`, hands = (snare) => (snare === ODD ? `(n, bar) =>\n    n % 2 === 1 || (bar % ${rand.pick(4, 4, 8)} === ${rand.pick(3, 3, 1)} && n > ${end - rand.pick(3, 5, 7)})` : snare);
  const fast = some(rand, FAST[M], 4), own = rand.int(0, 3);
  return {
    fast: fast.map(([kick, snare, much], i) => [kick, i === own ? hands(snare) : snare, much]),
    middle: rand.shuffle([[ALL, rand.pick(HANDS[M]), 0.45], ...(M === 3 ? [[ALL, "(n, bar) => n === 4 + 4 * (bar % 2)", 0.48]] : [[rand.pick("n => n % 4 !== 1", "n => n % 4 !== 3"), rand.pick(HANDS[4]), 0.45], [feet(3), "n => n % 4 === 2", 0.45]]), [feet(2), rand.pick(HANDS[M]), 0.36], [feet(3), rand.pick(HANDS[M]), 0.4]]),
    slow: M === 4 ? some(rand, [3, 5, 6, 7, 10, 11], 2).map((x) => [`[0, ${x}]`, "[8]", 0.3]) : some(rand, [5, 8, 10, null], 2).map((x) => [x === null ? "[0]" : `[0, ${x}]`, rand.pick("[6]", "[8]", "[4]"), 0.28]),
  };
}
const limp = (M) => `(n, bar) => (${4 * M} * bar + n) % ${M === 4 ? 7 : 5} === 0`;

// ---- Riffs and tunes: functions with inputs one hears ----

/** A fraction as a number. */
const eval_ = (x) => { const [a, b = 1] = String(x).split("/").map(Number); return a / b; };
const bare = (x) => ((((x - 1) % 7) + 7) % 7) + 1;
/** A motif as held.js wants it. `tokens` are how each note is written. */
const made = (inputs, notes, body, more = {}) => ({ inputs, notes, head: `(${inputs.map(([n, usual]) => (usual === undefined ? n : `${n} = ${num(usual)}`)).join(", ")})`, rows: (name, self) => `const ${name} = ${self.head} =>\n${body()}`, ...more });
const pairs = (tokens, lengths) => wrapped("  [", tokens.map((t, i) => `[${t}, ${num(lengths[i])}]`), "]", 3);
const plus = (name, x) => (x ? `${name} ${x < 0 ? "-" : "+"} ${Math.abs(x)}` : name);

/** A cell that is not known again: with the feet of another, turned over, or with one leap more. */
function worn(rand, cell, all) {
  let out = cell.map(([d, b]) => [d, b]);
  const same = all.filter((c) => c !== cell && c.length === cell.length && c.every(([d], i) => (d === null) === (cell[i][0] === null)));
  if (same.length && rand.chance(0.45)) { const feet = rand.pick(same); out = out.map(([d], i) => [d, feet[i][1]]); }
  const first = out.find(([d]) => d !== null)[0];
  if (rand.chance(0.25)) out = out.map(([d, b]) => [d === null ? null : 2 * first - d, b]);
  if (rand.chance(0.2)) { const by = rand.pick(2, -2, 1, 3); out = out.map(([d, b]) => [d === null ? null : d + by, b]); }
  const low = Math.min(...out.map(([d]) => d ?? 99)); if (low < 0) out = out.map(([d, b]) => [d === null ? null : d + 7, b]);
  return out;
}
const NAMES = { high: ["high", "top", "peak"], last: ["last", "end", "home"], at: ["at", "from"] };
/** A tune of two cells that is asked twice: each time for its highest note and for its end. Of many the best over these chords, `way` a bar each. */
function tune(rand, { meter: M, way, pair: [a, b], keys, slow = 1, asks = 2 }) {
  const calls = CALLS[M], replies = REPLIES[M], [high, last] = [rand.pick(NAMES.high), rand.pick(NAMES.last)];
  let best = null;
  for (let i = 0; i < 70; i++) {
    const A = worn(rand, i < 50 ? calls[a % calls.length] : rand.pick(calls), calls), B = worn(rand, i < 50 ? replies[b % replies.length] : rand.pick(replies), replies), long = [...A, ...B].map(([, n]) => n * slow), degrees = [...A, ...B].map(([d]) => d), n = degrees.length, tops = degrees.slice(A.length, n - 1);
    const top = Math.max(...tops.filter((d) => d !== null)), at = A.length + tops.lastIndexOf(top);
    if (!(top > Math.max(...A.map(([d]) => d ?? -9)) - 3) || at === n - 1) continue;
    const near = at + 1 < n - 1 && degrees[at + 1] === top - 1;
    const notes = (h, l) => degrees.map((d, k) => [k === at ? h : near && k === at + 1 ? h - 1 : k === n - 1 ? l : d, long[k]]);
    const bars = long.reduce((x, y) => x + y, 0) / M, args = [];
    for (let k = 0; k < asks; k++) {
      const root = way[((k + 1) * bars - 1) % way.length], home = k === asks - 1, ends = (home ? [1, 8, 5, 3, 10] : [root, root + 2, root + 4]).flatMap((x) => [x, x - 7, x + 7]).filter((x) => x >= 0 && x <= 12).sort((x, y) => Math.abs(x - degrees[n - 1]) - Math.abs(y - degrees[n - 1]));
      args.push([top + (k ? rand.pick(1, 2, 2, 3) : rand.pick(0, 0, 1)), rand.pick(ends.slice(0, 2))]);
    }
    const line = args.flatMap((x) => notes(...x)), y = sung(line, way, M) - 0.5 * rubs(keys[0], line, ground(way, 0, M)) - 0.3 * rubs(keys[0], line, ground(way, 4, M)) + 0.05 * rand();
    if (Math.max(...line.map(([d]) => d ?? 0)) > 14) continue;
    if (!best || y > best.y) {
      const tokens = degrees.map((d, k) => (d === null ? "rest" : k === at ? high : near && k === at + 1 ? `${high} - 1` : k === n - 1 ? last : d));
      best = { y, args, self: made([[high, args[0][0]], [last, args[0][1]]], notes, () => pairs(tokens, long), { bars, calls: args, tall: 0 }) };
    }
  }
  return best && Object.assign(best.self, { y: best.y });
}
/** Long notes, asked for twice, each time with another end; both stay open until they are told to go home. */
function hour(rand, { way, pair: [a, b], keys }) {
  const all = [...CALLS[4], ...REPLIES[4]];
  const end = rand.pick("end", "home", "last");
  let best = null;
  for (let i = 0; i < 50; i++) {
    const cell = worn(rand, i < 30 ? all[(a * 7 + b) % all.length] : rand.pick(all), all), degrees = cell.map(([d]) => d), long = cell.map(([, b]) => 2 * b), n = degrees.length, [open, other] = rand.shuffle([way[3], way[3] + 2, way[3] + 4, way[3] + 7].map((x) => (x === way[3] + 7 ? bare(way[3]) + 7 : bare(x)))), notes = (e) => degrees.map((d, k) => [k === n - 1 ? e : d, long[k]]);
    const both = [...notes(open), ...notes(other)], y = sung(both, way, 4) - 0.6 * rubs(keys[0], both, ground(way, 0, 4)) + 0.05 * rand();
    if (!best || y > best.y) best = { y, self: made([[end, open]], notes, () => pairs(degrees.map((d, k) => (d === null ? "rest" : k === n - 1 ? end : d)), long), { bars: 4, calls: [[open], [other]], homes: true }) };
  }
  return Object.assign(best.self, { y: best.y });
}
/** A figure that goes from one step to another: some calls of it are a tune, and the numbers are where it stands. */
function gauge(rand, { meter: M, way, keys, many = 4 }) {
  const [was, is] = rand.pick(["was", "is"], ["here", "there"], ["low", "near"]), [before, after] = GAUGES[M].map((all) => rand.pick(all));
  const notes = (p, r) => [...before.map(([d, b]) => [p + d, b]), ...after.map(([d, b]) => [r + d, b])], bars = 4;
  let best = null;
  for (let i = 0; i < 90; i++) {
    const args = [];
    let at = rand.int(5, 8);
    for (let k = 0; k < many; k++) { const root = way[((k + 1) * bars - 1) % way.length], to = [root, root + 2, root + 4].flatMap((x) => [x - 7, x, x + 7]).filter((x) => x !== at && Math.abs(x - at) < 5 && x > 2 && x < 12); if (!to.length) break; const next = rand.pick(to); args.push([at, next]); at = next + rand.pick(0, 1, 1, -1, 2); }
    if (args.length < many) continue;
    const line = args.flatMap((x) => notes(...x)), y = sung(line, way, M) - 0.5 * rubs(keys[0], line, ground(way, 0, M)) + 0.05 * rand();
    if (!best || y > best.y) best = { y, args };
  }
  if (!best) return null;
  return made([[was], [is]], notes, () => wrapped("  [", [...before.map(([d, b]) => `[${plus(was, d)}, ${num(b)}]`), ...after.map(([d, b]) => `[${plus(is, d)}, ${num(b)}]`)], "]", 3), { bars, calls: best.args, y: best.y, gauge: true });
}
/** The riff that never stops: eighths, put down where `way` says. */
function step(rand, { meter: M }) {
  const at = rand.pick(NAMES.at), knee = rand.pick("knee", "reach", "high"), cell = eighths(rand, M);
  const of = (far) => made([[at], [knee, far]], (x, k = far) => cell.map((n) => [x + (n === "K" ? k : n), 1 / 2]), () => `${wrapped("  [", cell.map((n) => (n === "K" ? knee : String(n))), "]", 3)}\n    .map(n => [${at} + n, 1/2])`, { bars: 1, flow: true, y: 0.75, other: (up) => of(up ? (far < 11 ? 11 : 13) : far === 9 ? rand.pick(11, 8) : 9) });
  return of(9);
}
/** Low and raw, for wall and bass together. */
function bite(rand, { mode, keys }) {
  const last = rand.pick("last", "end"), cell = BITES.flatMap((all) => rand.pick(all)), near = mode === "phrygian" ? 2 : 3, plain = (d) => (d === "N" ? near : d === "L" ? "L" : Number(d)), told = mode === "phrygian" ? [2, 3, 0, 4, 6] : [3, 4, 0, 6, 7];
  // (Its lowest at the bottom of the bass in every key, and so is all of it.)
  const base = grounded([0], keys)[0], usual = rand.pick(told.slice(0, 3)), notes = (l = usual + base) => cell.map(([d, b]) => [plain(d) === "L" ? l : plain(d) + base, b]);
  return made([[last, usual + base]], notes, () => pairs(cell.map(([d]) => (plain(d) === "L" ? last : plain(d) + base)), cell.map(([, b]) => b)), { bars: 2, calls: [[usual + base]], others: told.filter((x) => x !== usual).map((x) => [x + base]), y: 0.7 });
}

/** One list of roots as a line, so many steps over them. */
const ground = (way, over, M) => way.map((r) => [r + over, M]);
/** How much of two lines lies a semitone apart for a beat and more, 0 to 1. By pitch, for a degree does not say it. */
function rubs(key, a, b) {
  const own = readKey(key), events = (line) => { let at = 0; return line.map(([d, n]) => { const e = { from: at, to: at + n, m: d === null ? null : pitch(own, d, 3) }; at += n; return e; }); }, x = events(a), y = events(b), long = x.at(-1)?.to ?? 1, round = y.at(-1)?.to ?? 1;
  let bad = 0;
  for (const p of x) { if (p.m === null) continue; for (let turn = Math.floor(p.from / round) * round; turn < p.to; turn += round) for (const o of y) { if (o.m === null) continue; const both = Math.min(p.to, o.to + turn) - Math.max(p.from, o.from + turn); if (both >= 1 && [1, 11].includes((((p.m - o.m) % 12) + 12) % 12)) bad += both; } }
  return bad / long;
}

/** A line laid where somebody can play it: in another octave, or as many steps away as `by` allows. (A guitar has none: how it stands to the chords and to the other guitar is what was chosen.) */
function seated(s, [who, kind, octave, low, high, means], calls, keys, by = [0, -2, 2]) {
  let best = null;
  for (const o of [octave, octave - 1, octave + 1]) for (const steps of by) {
    const all = calls.flatMap((c) => s.given(c)).filter(([d]) => d !== null).flatMap(([d]) => keys.map((k) => pitch(readKey(k), d + steps, o))), out = all.filter((m) => m < low || m > high).length / all.length, y = out * 10 + Math.abs(steps) * 0.12 + (o === octave ? 0 : 0.25);
    if (!best || y < best.y) best = { y, o, steps, out };
  }
  return { make: `${who}(${[kind, `{ octave: ${best.o} }`].filter(Boolean).join(", ")})`, octave: best.o, range: [low, high], means, calls: best.steps ? calls.map((c) => raised(c, best.steps)) : calls, fits: best.out < 0.12, mouth: SINGS.has(who) };
}

// ---- A song of this kind, as he holds it ----

class Metal extends Held {
  spelt(c) { return c.flow ? `way.flatMap(at => ${(c.m ?? this.motif).name}(at))` : super.spelt(c); }
  given(c) { return c.flow ? this.way.flatMap((r) => (c.m ?? this.motif).notes(r)) : super.given(c); }
  stops() { const all = this.voices.filter((v) => v.is === "off").map((v) => v.name); return all.length > 3 ? [wrapped("quiet(", all, ")")] : all.map((x) => `${x}.stop()`); }
  /** (Who walks is taken out, and not told to stop: he comes back with his pace.) */
  /** (Everybody who ever plays has a strip at the desk, and there are sixteen.) */
  say(...all) { super.say(...all); this.strips ??= new Set(); for (const v of this.voices) if (v.is !== "gone") this.strips.add(`${v.name} ${v.make}`); }
  off(...ids) { super.off(...ids); for (const v of this.voices) if ((v.leaves || v.passes) && v.is === "off") v.is = "gone"; return this; }
  /** (A text in which somebody lives has his function in it: there the players stand close.) */
  render() {
    // (Who hears him goes where he goes.)
    if (!this.playing("left")) for (const v of this.voices) if (v.hears || v.leaves) v.is = "gone";
    if (!this.playing("low") && this.get("ropes")) this.get("ropes").is = "gone";
    const { numbers } = this, live = this.voices.filter((v) => v.is !== "gone"), said = ((this.numbers = Object.fromEntries(Object.entries(numbers).filter(([name]) => live.some((v) => v.reads?.includes(name))))), this.rendered()), left = this.get("left"), there = (v) => v && v.is !== "gone", text = there(left) ? said : there(this.get("wall")) ? said.replaceAll("left.speaks()", "wall.speaks()") : said.replaceAll("() => left.speaks()", "n => n % 4 === 0").replaceAll(" && !left.speaks()", "");
    this.numbers = numbers;
    if (!this.close) return text;
    const [head, ...more] = text.split("\n\n");
    return `${head}\n\n${more.join("\n")}`;
  }
  rendered() {
    const off = this.voices.filter((v) => v.is === "off");
    if (off.length < 4) return super.render();
    const [v] = off, { needs } = v; v.needs = [...(needs ?? []), "quiet"];
    const text = super.render(); v.needs = needs; return text;
  }
  // (Where somebody lives a text may be some rows longer before anybody has to go.)
  spare() { return ["pad", "voice", "guest", "throat", "cold", "floor"].map((id) => () => (this.close && this.render().split("\n").length <= ROWS + 4 ? false : this.loses(id))); }
  // (By the eight that were rendered: all of it -9, a guitar told to be soft -17, the cold passages -15 to -20.)
  loud() { return 10 * Math.log10(this.power()) + 14 * Math.log10(0.46 + 0.54 * this.heat); }
}

// ---- Who hears whom ----

/** What of a beat in the bar may stand over a root, when everybody steps: a bar each. */
const STEPPED = { 4: [[7, 7, 6, 4], [7, 4, 2, 4], [4, 4, 7, 9], [9, 7, 4, 7], [7, 8, 7, 4], [4, 2, 0, 2], [7, 7, 9, 11], [2, 4, 7, 4], [7, 6, 4, 2], [0, 4, 7, 4], [4, 7, 8, 7], [11, 9, 7, 7]], 3: [[7, 4, 2], [4, 7, 9], [7, 7, 4], [9, 7, 4], [2, 4, 7], [7, 8, 7], [4, 2, 4], [11, 9, 7]] };
/** What he sings who goes before: a note a step, a bar for each of four roots, and the best of many; and the same with a last bar that climbs. */
function steps(rand, four, M) {
  let best = null;
  for (let i = 0; i < 80; i++) {
    const of = four.map(() => rand.pick(STEPPED[M])), low = (x) => { let d = x; while (d > 12) d -= 7; while (d < 3) d += 7; return d; };
    if (new Set(of).size < 3) continue;
    const all = of.flatMap((bar, k) => { const first = bare(four[k]) + bar[0], by = low(first) - first; return bar.map((x) => bare(four[k]) + x + by); });
    if (Math.max(...all) > 13 || Math.min(...all) < 2) continue;
    const y = sung(all.map((d) => [d, 1]), four, M) - 0.03 * all.slice(1).filter((d, k) => Math.abs(d - all[k]) > 4).length + 0.06 * rand();
    if (!best || y > best.y) best = { y, all };
  }
  const { all } = best, top = Math.max(...all);
  return { y: best.y, all, high: all.map((d, k) => (k < all.length - M ? d : Math.min(15, d + (k === all.length - 1 ? 3 : top - d > 3 ? 4 : 2)))) };
}
/** The paces of those who walk behind him, in steps of his. */
const PACES = [["7/6", "5/6"], ["13/12", "11/12"], ["5/4", "5/6"], ["7/6", "5/4"], ["11/12", "7/6"], ["5/6", "13/12"], ["4/3", "7/6"], ["3/4", "5/4"]];
const FIRST = (many) => `function* first() {
  for (let i = 0;; i++) yield [tune[i % ${many}], stride]
}`, WALK = (many) => `function* walk(front, own, by) {
  for (let i = 0, pace = own;; i++) {
    const he = ear ? front() : null
    const gap = he ? he.tune.at(-1)[1] : own
    const gone = he ? he.since() : 0
    const late = gone > gap / 2 ? gone - gap : gone
    pace += (gap - pace) / 4
    yield show(Math.round(12 * late), [
      (he && !late ? he.at() : tune[i % ${many}]) + by,
      Math.round(12 * (pace - ear * late)) / 12])
  }
}`;
/** He knows what follows what: as far back as he minds, and no further. */
const GUESS = `function* guess(by) {
  const know = {}, past = []
  for (;;) {
    const is = left.at()
    const says = know[past.slice(-mind)] ?? way[0]
    for (let m = 1; m < 9; m++)
      know[past.slice(-m)] = is
    past.push(is)
    yield show(says === is ? "yes" : "no",
      [says + by, 1/2])
  }
}`;
/** He hears nobody: always the same steps, and he believes that they are two beats. */
const DEAF = `function* deaf() {
  for (let i = 0;; i++)
    yield show("la la", [lick[i % 8], step])
}`;
/** They wait until he holds a note, and sing what he had so long ago, in the one octave that is theirs from `low` on. */
const RECALL = (turn, low) => `function* recall() {
  for (const heard = [];;) {
    heard.push(left.at())
    const says = heard.at(-1 - late) ?? null
    yield [left.since() < 1 || says === null
      ? rest : (says + ${turn}) % 7 + ${low}, 1]
  }
}`;

// ---- Time, and what is made of itself ----

/** So fast the three clocks go that agree at noon. */
const RATES = [["1", "3/2", "7/4"], ["1", "4/3", "5/3"], ["1", "5/4", "3/2"], ["1", "3/2", "2"], ["1", "5/4", "7/4"], ["1", "4/3", "2"]];
/** A riff that is no bar long: so many sixteenths, the last of them a hole that is told how long it is. `{ code(name), other }`: what the hole may be told instead. */
function odd(rand, M, mode) {
  const [many, more] = rand.pick(...(M === 4 ? [[17, 6], [13, 4], [19, 4], [17, 2], [23, -4], [15, 4], [21, -4]] : [[13, 4], [17, 2], [11, 2], [19, -4], [17, -4]])), gap = more < 0 ? 6 : rand.pick(2, 2, 3), near = mode === "phrygian" ? 1 : rand.pick(1, 2, 2), out = [];
  for (let left = many - gap; left > 0;) { const last = out.at(-1)?.[1], n = Math.min(left, rand.pick(...[3, 3, 2, 2, 1, 4].filter((x) => x !== 1 || last !== 1))); out.push([rand.chance(0.24) && out.length ? near : 0, n]); left -= n; }
  const notes = out.map(([d, n]) => `[root${d ? ` + ${d}` : ""}, ${num(n / 4)}${n === 1 ? ", mute" : ""}]`);
  return { code: (name) => `const ${name} = (root, gap = ${num(gap / 4)}) =>\n${wrapped("  [", [...notes, "[rest, gap]"], "]", 3)}`, other: num((gap + more) / 4), usual: num(gap / 4), part: "gap" };
}
/** A riff that is written by a rule: every letter becomes others, so many times. */
function written_(rand, mode) {
  const [a, b, n, other] = rand.pick(["ab", "a", 6, 5], ["ab", "a", 5, 6], ["aab", "a", 3, 4], ["abb", "a", 3, 4], ["aba", "b", 3, 2]), near = mode === "phrygian" ? 1 : 2, second = rand.pick("[rest, 1/4]", "[rest, 1/4]", `[root + ${near}, 1/4]`, "[root, 1/4, mute]");
  return { code: (name) => `const rule = { a: "${a}", b: "${b}" }\nconst grow = (n, w = "a") => n === 0 ? w :\n  grow(n - 1, w.replace(/./g, x => rule[x]))\nconst ${name} = (root, n = ${n}) => [...grow(n)]\n  .map(x => x === "a" ? [root, 1/2]\n    : ${second})`, other: String(other), usual: String(n), part: "n" };
}
/** What a pulse is heard as before it is the beat, and how much faster the beat is then. */
const TURNS = { slow: [["2/3", 3 / 2, "3/2"], ["4/5", 5 / 4, "5/4"], ["3/4", 4 / 3, "4/3"]], middle: [["4/5", 5 / 4, "5/4"], ["3/4", 4 / 3, "4/3"], ["4/3", 3 / 4, "3/4"]], quick: [["4/3", 3 / 4, "3/4"], ["3/2", 2 / 3, "2/3"], ["5/4", 4 / 5, "4/5"]] };
/** Three branches: how many steps each stands over where it grows, and its part of the time. */
const BRANCHES = [[0, 4, 2], [0, 2, 4], [2, 0, 4], [0, 4, 1], [4, 0, 2], [0, 2, 1], [0, 3, 4], [1, 0, 4], [0, 4, 3]], PARTS = [["1/2", "1/4", "1/4"], ["1/4", "1/2", "1/4"], ["1/4", "1/4", "1/2"], ["1/2", "1/4", "1/4"]];
/** A row of cells: what stands in it comes of the three over it, by one number; and where the guitar strikes one turns over. */
const SNOW = (kick, snare, M) => `class Snow {
  row = Array(${4 * M}).fill(0)
  fall = law => this.row = this.row.map((x, i, a) =>
    law >> (4*a.at(i-1) + 2*x + a[(i+1)%${4 * M}]) & 1)
}
function* snow(sky = new Snow()) {
  for (let n = 0;; n = (n + 1) % ${4 * M}) {
    if (!n) sky.fall(law)
    if (left.speaks()) sky.row[n] ^= 1
    yield show(sky.row.join(""), [{ ${kick}: sky.row[n],
      ${snare}, crash: n % 4 === 0 }, 1/4])
  }
}`;
/** The laws by which snow neither melts nor lies still, where it falls on a tune: 16 to 32 unlike bars of 32. (On even eighths it freezes by any law.) */
const LAWS = [30, 45, 54, 62, 73, 105, 106, 110, 150];

// ---- What kinds of band there are ----

const TEMPERS = {
  raw: { pace: [196, 214], lasts: [94, 118], commits: [15, 22], seconds: [84, 128] }, cold: { pace: [168, 202], lasts: [134, 164], commits: [15, 28], seconds: [112, 190] }, vast: { pace: [136, 164], lasts: [178, 212], commits: [11, 19], seconds: [152, 236] },
  sunk: { pace: [64, 86], lasts: [160, 205], commits: [11, 20], seconds: [152, 236] }, dance: { pace: [136, 166], lasts: [132, 164], commits: [15, 27], seconds: [110, 190] }, mass: { pace: [182, 206], lasts: [132, 168], commits: [15, 28], seconds: [112, 192] },
};
const listed = (text) => text.split(" | ").map((row) => row.split(" "));
/** How each of them may begin, to its first blow or to where the band is together; what it may do at full height; how often it falls, and how many things happen between; and how it may be over. */
const WAYS_ON = {
  raw: { opens: listed("blow | one blow | drums low hole blow | low hole blow | drums one hole blow | one low hole blow | cold hole blow"), high: listed("throat sting climb riff chords feet crawl faster")[0], falls: [1, 1, 2], first: [3, 6], then: [2, 5], ends: ["typed", "dead", "walks", "dead", "undone"] },
  cold: { opens: listed("one blow | cold one hole blow | one join hole blow | blow | weather verse | cold guest hole blow | drums join join verse | cold join verse | voice one hole blow"), high: listed("throat climb riff chords feet against guest crawl")[0], falls: [1, 1, 2], first: [2, 5], then: [2, 5], ends: ["home", "walks", "undone", "goes", "dead", "toll"] },
  vast: { opens: listed("one join join verse | weather guest | cold join verse | drums join join verse | drone one join verse | cold voice one join verse | weather against"), high: listed("throat climb riff chords feet against guest sinks")[0], falls: [1], first: [1, 4], then: [2, 5], ends: ["walks", "home", "goes", "walks", "dead"] },
  sunk: { opens: listed("cold join verse | one join verse | drone cold join verse | bell one verse | drums join verse | one verse | drone voice verse"), high: listed("throat chords feet against guest crawl climb")[0], falls: [1], first: [1, 3], then: [2, 4], ends: ["goes", "home", "toll", "undone", "walks"] },
  dance: { opens: listed("cold guest claps hole blow | one claps blow | cold voice hole blow | blow | drums one hole blow | cold one claps hole blow | bell claps hole blow"), high: listed("throat climb chords feet against guest crawl riff")[0], falls: [1, 1, 2], first: [2, 4], then: [2, 4], ends: ["home", "dead", "undone", "goes", "walks"] },
  mass: { opens: listed("bell guest hole false | bell join gears hole false | drone voice hole blow | bell voice hole blow | bell one hole blow | voice bell hole false | drone one hole blow"), high: listed("throat climb chords feet against guest crawl riff")[0], falls: [1, 1, 2], first: [2, 4], then: [2, 4], ends: ["toll", "toll", "goes", "walks", "dead"] },
};
/** The ways down from there, all of them to something soft; and the ways back up. */
const DOWNS = { raw: listed("stop one | one | stop low | low | dip | reverts one | stop cold"), all: listed("cold | cold voice | stop voice | stop one | reverts cold | cold guest | dip voice | voice | stop cold voice | dip") }, BACKS = listed("hole | knock hole | crack hole | gears hole | hole");
/** What lasts as long as it lasts; all else has a share of the time. */
const OWN = new Set(["stop", "knock", "hole", "crack", "gears", "reverts", "curve", "undone", "dead", "typed", "wClose", "wStop", "kCanon", "kStrike", "kGear", "kBend", "kTwelve", "kStop", "fNeedle", "fMelt", "fFall", "fThaw", "fStop"]);
/** The scenes of one song, `[name, share]`. */
function planned(rand, cards) {
  const { temper } = cards, { opens, high, falls, first, then, ends } = WAYS_ON[temper], raw = temper === "raw", plan = [...opens[cards.first % opens.length]], downs = rand.shuffle(DOWNS[raw ? "raw" : "all"]), backs = rand.shuffle(BACKS);
  let deck = [];
  const highs = (from, to) => Array.from({ length: rand.int(from, to) }, (_, i) => { if (!deck.length) deck = rand.shuffle(high); return temper === "dance" && i % 2 ? ["faster", deck.pop()] : [deck.pop()]; }).flat();
  // (Where much is loud after one another some of it steps back, so that what comes then is loud again.)
  const eased = (all) => { const free = all.map((_, i) => i).filter((i) => i > 0 && i < all.length - 1 && all[i] !== "faster"), one = free.length ? rand.pick(free) : -1, two = all.length > 5 ? free.filter((i) => Math.abs(i - one) > 1) : []; return all.map((x, i) => (i === one || (two.length && i === two.at(-1)) ? "ease" : x)); };
  // (A false blow is believed for a moment; then somebody is alone, and then it is true.)
  const truth = () => [rand.pick("voice", "cold", "knock"), "hole", "blow"];
  // (Who listens has heard the tune in three times before all of it comes.)
  if (["guess", "recall", "deaf", "snow"].includes(cards.bond)) backs.splice(0, backs.length, ...backs.map(() => ["kCanon", "kStrike"]));
  if (plan.at(-1) === "false") plan.push(...truth());
  const many = rand.pick(falls);
  for (let k = 0; k < many; k++) {
    plan.push(...eased(highs(first[0], Math.max(first[0], first[1] + 1 - many))), ...downs.pop());
    if (temper === "mass" && !plan.includes("false")) plan.push("hole", "false", ...truth()); else plan.push(...(temper === "vast" && !cards.bond && rand.chance(0.7) ? ["curve"] : backs.pop()), "blow");
  }
  plan.push(...eased(highs(then[0], Math.max(then[0], then[1] + 1 - many))), ends[cards.over % ends.length]);
  return plan.map((name) => (OWN.has(name) ? [name] : [name, rand.pick(0.6, 0.8, 1, 1, 1.5)]));
}

/** The scenes of a procession: everybody at his own pace, then a limp, then in a bar they close, and that is the blow; they fall apart, and it comes to it once more. */
function walked(rand, { temper }) {
  const raw = temper === "raw", much = () => rand.shuffle(["wHigh", "wKey", "wThroat", "wHurry"]).slice(0, raw ? 2 : rand.int(2, 3)), limp = () => rand.pick(["wLimp"], ["wLimp"], ["wApart", "wLimp"], ["wJam", "wLimp"]);
  const plan = [...rand.pick(["wAlone", "wSecond", "wApart"], ["wAlone", "wApart"], ["cold", "wSecond", "wApart"], ["drone", "wAlone", "wApart"], ["wApart"], ["wSecond", "wApart"]), "wLimp", "wClose", "wBlow", ...much(), "wFall", ...rand.pick(["hole"], []), ...rand.pick(["cold"], ["cold", "voice"], ["wAlone"], ["voice"]), ...limp(), "wClose", "wBlow", ...much(), ...rand.pick(["wRopes", "wTwo", "wOne"], ["wRopes", "wOne"], ["wStop"], ["wFall", "home"], ["wRopes", "wTwo", "wOne"])];
  return plan.map((name) => (OWN.has(name) ? [name] : [name, rand.pick(0.6, 0.8, 1, 1, 1.4)]));
}

/** The scenes of a song that goes by clocks: a canon to noon, one strike, the blow; then what is other in the riff, a pulse that becomes the beat; and once more, by clocks or by one that bends. */
function clocked(rand, { temper }) {
  const raw = temper === "raw", much = rand.shuffle(["kGap", "kKey", "kThroat", "kFive", "kGap"]), [x, y] = [much.slice(0, rand.int(1, 2)), much.slice(2, 2 + rand.int(1, 2))], gear = rand.chance(0.5), turned = ["kPulse", "kGear"];
  const plan = [...rand.pick(...(raw ? [["kVerse"], ["kBlow", "kGap", "kVerse"]] : [[], ["kVerse"], ["kOne"], []])), "kCanon", "kStrike", "kBlow", ...x, ...(gear ? turned : ["kEase", "kGap"]), "stop", ...rand.pick(["kOne"], ["kOne", "kVerse"], ["kTwo"], ["kTwo", "kVerse"]), ...rand.pick(["kBend"], ["kBend"], ["kCanon", "kStrike"]), "kBlow", ...y, ...(gear ? [] : turned), ...rand.pick(["kTwelve"], ["kLast"], ["kStop"], ["kTwelve"])];
  return plan.map((name) => (OWN.has(name) ? [name] : [name, rand.pick(0.6, 0.8, 1, 1, 1.4)]));
}
/** The scenes of a song that grows: deeper and deeper, a needle, the blow; a branch is changed; it is one note again, and grows once more, or melts. */
function grown(rand, { temper }) {
  const raw = temper === "raw", much = rand.shuffle(["fBranch", "fKey", "fThroat", "fBranch", "fOther"]), [x, y] = [much.slice(0, 2), much.slice(2, 2 + rand.int(1, 3))];
  const plan = [...(raw ? rand.pick(["fTwo"], ["fTwo", "fVerse"]) : rand.pick(["fNone", "fOne", "fTwo"], ["fOne", "fTwo"], ["fNone", "fTwo"], ["fNone", "fOne"])), "fVerse", ...rand.pick(["fNeedle"], ["fMelt"], ["fNeedle"]), "fBlow", ...x, ...rand.pick(["fEase"], []), "fFall", ...rand.pick(["fOne"], ["fOne", "fTwo"], ["fNone", "fOne"], ["fTwo"]), "fVerse", ...rand.pick(["fMelt"], ["fNeedle"], ["fMelt"]), "fBlow", ...y, ...rand.pick(["fThaw"], ["fThaw"], ["fStop"])];
  return plan.map((name) => (OWN.has(name) ? [name] : [name, rand.pick(0.6, 0.8, 1, 1, 1.4)]));
}

/** One whole song, as long as its temper plays. */
function written(rand, cards, words) {
  const his = hers();
  if (his) { const near = (t) => { const [lo, hi] = TEMPERS[t].pace; return Math.max(lo - his.bpm, his.bpm - hi, 0); }, all = ["raw", "cold", "vast", "mass"].filter((t) => near(t) < 12); if (his.meter === 3) cards.temper = "dance"; else if (cards.temper === "sunk") his.slowed(); else if (!all.includes(cards.temper)) cards.temper = all.length ? rand.pick(all) : "cold"; }
  const temper = TEMPERS[cards.temper], raw = cards.temper === "raw", vast = cards.temper === "vast", sunk = cards.temper === "sunk", M = cards.temper === "dance" ? 3 : 4, s = new Metal(rand, cards, words);
  s.helpers = {
    ...s.helpers, ground: { get code() { return `const ground = (over = 0) =>\n  way.map(root => [root + over, ${s.head.meter}])`; }, of: (x) => x },
    quiet: { code: "const quiet = (...all) =>\n  all.forEach(x => x.stop())" },
    against: { code: "const against = (line, axis = 9) =>\n  line.map(([n, b]) => [n === null ? n : axis - n, b])", of: (line, axis = 9) => line.map(([n, b]) => [n === null ? n : axis - n, b]) },
  };
  s.helpers.first = { get code() { return `${wrapped("const tune = [", (s.tune ?? []).map(String), "]", 2)}\n${FIRST(4 * M)}`; }, of: (x) => x }; s.helpers.walk = { code: WALK(4 * M), of: (x) => x };
  s.helpers.guess = { code: GUESS, of: (x) => x };
  for (const x of ["left", "right", "wall", "ground", "against", "crack", "quiet", "tune", "first", "walk", "guess", "recall", "sway", "ear", "stride", "mind", "late", "know", "past", "heard", "says", "pace", "front", "own", "deaf", "lick", "step"]) s.names.add(x);
  // ---- Key and chords ----
  const mode = his ? his.mode : raw ? rand.pick("phrygian", "phrygian", "minor") : cards.mode, at = his ? his.his.tonic : raw ? rand.int(6, 9) : rand.int(0, 11), lift = rand.pick([3, 2, 1, -2, 5].filter((x) => at + x >= 0 && at + x < 12)), home = `${TONES[at]} ${mode}`, away = `${TONES[at + lift]} ${mode}`, pace = his?.bpm ?? Math.round(rand.between(...temper.pace));
  s.keys = [home, away];
  s.head = { bpm: pace, key: home, meter: M, room: [dec({ raw: rand.between(0.6, 1.2), cold: rand.between(1.6, 3.2), vast: rand.between(3, 4.6), sunk: rand.between(4, 6), dance: rand.between(2, 3.4), mass: rand.between(3.6, 5) }[cards.temper]), dec(rand.int(30, 50) / 100)], echo: [rand.pick(3 / 4, 1 / 2, 1), dec(rand.int(25, 42) / 100)] };
  const four = his?.way ?? rand.pick(WAYS[mode]), spread = sunk || vast ? 1 : rand.chance(0.75) ? 2 : 1;
  s.way = grounded(four.flatMap((r) => Array(spread).fill(r)), s.keys);
  const how = { meter: M, way: s.way, pair: cards.pair, keys: s.keys, mode };
  // ---- What it is about ----
  const kind = raw || (cards.bond === "snow" && !sunk) ? "tune" : sunk ? "hour" : vast ? "step" : cards.kind === "step" && !["dance", "cold"].includes(cards.temper) ? "gauge" : cards.kind;
  const sings_ = his && ((r) => motifOf(his, r, { name: "", meter: M }));
  const main = (sings_ && ["tune", "hour"].includes(kind) && sings_(rand.fork("hers"))) || { tune, hour, gauge, step }[kind](rand.fork("riff"), kind === "gauge" ? { ...how, many: 4 } : how);
  if (!main) return Object.assign(s, { none: "no tune" });
  s.motif = main; main.name = s.name("motif");
  // (Who has a figure for a riff has a tune as well, for those who come to it.)
  const song = (sings_ && !main.his && sings_(rand.fork("song"))) || (main.flow ? tune(rand.fork("song"), { ...how, asks: 2 }) : main);
  if (!song) return Object.assign(s, { none: "no tune" });
  if (song !== main) song.name = s.name("motif");
  const teeth = raw ? bite(rand.fork("bite"), how) : null; if (teeth) teeth.name = s.name("motif");
  const asks = (m) => (m.flow ? [{ flow: true, m }] : m.calls.map((args) => ({ m, args }))), ask = asks(main), sings = asks(song);

  // ---- Who plays ----
  const strokes = [4, 8].reduce((a, b) => (Math.abs((b * pace) / 60 - 11.6) < Math.abs((a * pace) / 60 - 11.6) ? b : a)), pick = strokes === 4 ? ".pick()" : `.pick(${strokes})`, panned = (make, pan) => make.replace("{ ", `{ pan: ${pan}, `);
  const left = seated(s, ["guitar", `"${cards.left}"`, 3, 48, 88], ask, s.keys, [0]), other = rand.pick(RIGHTS[cards.left]), seatRight = (calls) => seated(s, ["guitar", `"${other}"`, 3, 45, 84], calls, s.keys, [0]), line = (calls) => calls.flatMap((c) => s.given(c));
  // (How the other guitar stands to it: whatever rubs least has the best chance.)
  const ways = [["third", ask.map((c) => raised(c, -2))], ["under", ask.map((c) => raised(c, -7))], ...(main.flow ? [] : [6, 9, 11, 13].map((axis) => ["against", ask.map((c) => ({ wrap: "against", of: c, args: axis === 9 ? [] : [axis] }))]))];
  if (!main.flow && main.calls[0].length === 2 && !main.gauge && !main.his) for (const by of [0, 1, 2]) ways.push(["third", ask.map((c) => raised({ ...c, args: [c.args[0], c.args[1] + by] }, -2))]);
  const own = line(ask), ranked = ways.filter(([name, calls]) => { const sits = seatRight(calls); return sits.fits && (name === "against" || sits.octave === left.octave); }).map(([name, calls]) => ({ name, calls, bad: rubs(home, line(calls), own) + 0.7 * rubs(home, line(calls), ground(s.way, 0, M)) + 0.02 * rand() })).sort((a, b) => a.bad - b.bad), stands = { name: "stands", calls: null, bad: 0 };
  const second = !ranked.length || rand.chance(vast ? 0.6 : 0.2) ? stands : ranked[0], third = [...ranked, stands].find((x) => x.name !== second.name) ?? stands;
  const setLeft = ({ calls = left.calls, level = null, filter = null } = {}) => s.put({ id: "left", name: "left", ...left, make: panned(left.make, -0.7), calls, way: ask.some((c) => c.flow), loud: 0.34, dim: level === null ? 1 : 0.14, tail: [`  ${pick}`, ...((level ?? LOUDER[cards.left]) === undefined ? [] : [`  .level(${level ?? LOUDER[cards.left]})`]), ...(filter ? [`  .filter(${filter})`] : [])] });
  const setRight = (rel = second) => {
    const more = { id: "right", name: "right", loud: 0.3, tail: [`  ${pick}`] };
    if (!rel.calls) s.put({ ...more, hears: false, reads: [], calls: undefined, range: undefined, needs: ["ground"], way: true, make: `guitar("${other}", { pan: 0.7, octave: 3 })`, rows: () => "  .play(ground(2))" });
    else { const sits = seatRight(rel.calls); s.put({ ...more, needs: undefined, ...sits, make: panned(sits.make, 0.7), way: rel.calls.some((c) => c.flow || c.of?.flow) }); }
    s.rel = rel;
  };
  // ---- Who of them lives ----
  const bond = cards.bond === "recall" && main.flow ? "guess" : cards.bond, stays = ranked.find((x) => x.name !== "against"), under = stays?.name === "under" ? -7 : -2, few = rand.pick(2, 2, 3);
  s.bond = bond ?? null;
  /** The other guitar says with the first what he thinks that comes next. */
  const setPupil = () => { s.close = true; s.numbers.mind = s.heat > 0.97 ? 8 : few; s.put({ id: "right", name: "right", make: `guitar("${other}", { pan: 0.7, octave: 3 })`, calls: undefined, range: undefined, needs: ["guess"], reads: ["mind"], hears: true, way: true, loud: 0.3, rows: () => `  .play(guess(${under})).pick(${strokes === 4 ? "" : strokes})`, tail: [] }); s.rel = second; };
  const [who, octave, more_, top_] = rand.fork("answer").pick(["choir", 3, "", 77], ["organ", 3, '"reed", ', 82], ["bell", 4, '"dark", ', 88], ["horn", 3, "", 74], ["strings", 3, '"viola", ', 81]);
  let sits = 12; while (sits > 1 && Math.max(...s.keys.map((k) => pitch(readKey(k), sits + 6, octave))) > top_) sits--;
  // (A third over what he had, whatever octave it was in.)
  s.helpers.recall = { code: RECALL((((2 - sits) % 7) + 7) % 7 + 14, sits), of: (x) => x };
  // Somebody has the tune in steps of his own, and the cymbal strikes where he does: so it was meant. The last time all of it comes his step is right.
  const notes_ = sings.flatMap((c) => s.given(c)).map(([d]) => d).filter((d) => d !== null), lick = Array.from({ length: 8 }, (_, i) => notes_[i % notes_.length]), deafly = seated(s, cards.guest, [{ m: { notes: () => lick.map((d) => [d, 1]), inputs: [], name: "" }, args: [] }], s.keys), shift = deafly.calls[0].args?.[0] ?? 0, wrong = rand.fork("deaf").pick("7/4", "7/4", "5/4", "9/4");
  s.helpers.deaf = { code: `${wrapped("const lick = [", lick.map((d) => String(d + shift)), "]", 2)}\n${DEAF}`, of: (x) => x };
  if (bond === "deaf" && deafly.mouth && Math.max(...lick.flatMap((d) => s.keys.map((k) => pitch(readKey(k), d + shift, deafly.octave)))) > 86) return Object.assign(s, { none: "too high" });
  const setDeaf = () => { s.close = true; s.numbers.step = blows > 1 && (rights ||= rand.chance(0.5)) ? M / 2 : Number(wrong.split("/")[0]) / 4; s.put({ id: "deaf", name: s.get("deaf")?.name ?? s.name("lead"), make: deafly.make, needs: ["deaf"], reads: ["step"], hears: true, loud: 0.14, rows: () => "  .play(deaf())", tail: [] }); };
  let rights = false;
  const setAnswer = () => { s.close = true; s.numbers.late = s.numbers.late ?? M * s.way.length; s.put({ id: "answer", name: s.get("answer")?.name ?? s.name("voice"), make: `${who}(${more_}{ octave: ${octave} })`, needs: ["recall"], reads: ["late"], hears: true, loud: 0.12, rows: () => "  .play(recall())", tail: [] }); };
  const wallKind = raw ? rand.pick("crunch", "wall", "crunch") : sunk ? rand.pick("doom", "wall") : rand.pick("wall", "wall", "doom", "hollow"), lowPick = sunk ? 2 : rand.pick(2, 2, 1);
  const setWall = (calls = null) => s.put({ id: "wall", name: "wall", make: `guitar("${wallKind}", { octave: 2 })`, loud: 0.42, ...(calls ? { calls, needs: undefined, way: false, tail: [`  .and(${calls.map((c) => s.spelt(raised(c, 4))).join(", ")})`] } : { calls: undefined, needs: ["ground"], way: true, rows: () => "  .play(ground()).and(ground(4))", tail: [`  ${pick}`] }) });
  const setLow = (calls = null, more = []) => s.put({ id: "low", name: s.get("low")?.name ?? s.name("low"), make: raw ? "bass({ octave: 1, grit: 0.9 })" : "bass({ octave: 1 })", octave: 1, loud: more.length ? 0.04 : 0.3, lows: () => (calls ? calls.flatMap((c) => s.given(c)).map(([d]) => d) : s.way), ...(calls ? { calls, needs: undefined, way: false, tail: more } : { calls: undefined, needs: ["ground"], way: true, rows: () => "  .play(ground())", tail: [`  .pick(${lowPick})`, ...more] }) });
  /** What one feels of it, under all that is loud. */
  const setFloor = (calls) => s.put({ id: "floor", name: s.get("floor")?.name ?? s.name("low"), make: calls ? "sub808()" : "sub808().play(ground())", calls: calls ?? undefined, loud: 0.25, needs: calls ? undefined : ["ground"], way: !calls, rows: () => "", tail: [] });
  const laws = rand.fork("snow").shuffle(LAWS), snows = rand.fork("flake").pick([["kick", "snare: n % 2 === 1"], ["kick", `snare: n % 8 === ${M === 4 ? 4 : 0}`], ["snare", "kick: n % 2 === 0"]]).flat();
  s.cells = snows[0]; s.helpers.snow = { code: SNOW(snows[0], snows[1], M), of: (x) => x };
  const plays = drummer(rand.fork("drummer"), M), crawls = new Set(plays.slow);
  // (One who drums what he hears: a foot for every note of the first guitar, or hands that fill what it leaves.)
  if (cards.bond === "follow") { plays.middle = [["() => left.speaks()", rand.pick(HANDS[M]), 0.42], ["() => left.speaks()", "n => n % 4 === 2", 0.45], ...plays.middle.slice(0, 1)]; plays.fast = [["() => left.speaks()", ODD, 0.56], [ODD, "n => n % 2 === 0 && !left.speaks()", 0.5], ...plays.fast.slice(0, 2)]; }
  const hard = sunk ? EVEN : M === 3 ? rand.pick(BEAT, BEAT, "[0, 4, 8, 10]", "(n, bar) => n % (bar % 2 ? 6 : 4) === 0") : rand.pick(BEAT, BEAT, "n => n % 4 === 0 || n === 14", "(n, bar) => n % (bar % 2 ? 2 : 4) === 0"), easy = rand.pick(BEAT, EVEN, "n => n % 4 === 2", "n => n % 3 === 0");
  const cymbal = () => (raw ? rand.pick("china", "crash", "crash") : "crash"), softly = () => rand.pick("ride", "bell", "ride");
  const setBeat = (beat, top) => {
    const [kick, snare, much] = beat, loud = top === "crash" || top === "china"; if (!crawls.has(beat)) s.beats = beat;
    // (Snow is asked for no beat: he has his own.)
    if (bond === "snow" && s.playing("left") && !crawls.has(beat) && s.heat > 0.6) { s.close = true; s.numbers.law = s.numbers.law ?? laws[0]; s.put({ id: "beat", name: s.get("beat")?.name ?? s.name("drums"), make: `drums("${cards.kit}")`, place: "after", needs: ["snow"], reads: ["law"], hears: true, loud: 0.55, fn: undefined, rows: () => "  .play(snow())", tail: [] }); return; }
    // (Who has no room over him and a dull guitar has an open hat as well.)
    s.put({ id: "beat", needs: [], reads: [], hears: false, name: s.get("beat")?.name ?? s.name("drums"), make: `drums("${cards.kit}")`, place: "after", loud: much + (top === "crash" ? 0.1 : 0), fn: undefined, rows: () => [`  .kick(${kick})`, `  .snare(${snare})`, `  .${top}(${s.playing("deaf") ? `() => ${s.get("deaf").name}.speaks()` : loud ? hard : easy})`, ...(loud && (raw || sunk) ? [`  .open(${BEAT})`] : [])].join("\n"), tail: [] });
  };
  const taps = (rows, { cracks = false, loud = 0.05 } = {}) => s.put({ id: "beat", needs: [], reads: [], hears: false, name: s.get("beat")?.name ?? s.name("drums"), make: `drums("${cards.kit}")`, place: "after", loud, fn: cracks ? () => "const crack = every => n => n % every === 0" : undefined, rows: () => rows, tail: [] });
  const [coldWho, coldOctave, coldKind] = raw ? ["clean", 3] : cards.cold, arps = eighths(rand.fork("cold"), M).map((n) => (n === "K" ? 9 : n));
  const setCold = (filter = null) => s.put({ id: "cold", name: s.get("cold")?.name ?? s.name("voice"), make: `${coldWho}(${[coldKind, `{ octave: ${coldOctave} }`].filter(Boolean).join(", ")})`, way: true, loud: 0.09, rows: () => `  .play(way.flatMap(root =>\n    [${arps.join(", ")}]\n      .map(n => [root + n, 1/2])))`, tail: filter ? [`  .filter(${filter})`] : [] });
  const [padWho, padArgs] = cards.pad, setPad = () => s.put({ id: "pad", name: s.get("pad")?.name ?? s.name("pad"), make: `${padWho}(${padArgs})`, way: true, loud: 0.08, rows: () => `  .play(way.map(root => chord(root${M === 4 ? "" : ", 3"})))`, tail: [] });
  const guest = seated(s, cards.guest, sings, s.keys), setGuest = (calls = guest.calls) => s.put({ id: "guest", name: s.get("guest")?.name ?? s.name("lead"), ...guest, calls, loud: 0.12, tail: guest.means ? [`  .means("${guest.means}")`] : [] });
  const slowly = sings.slice(0, 1).map((c) => (pace > 150 ? { wrap: "slow", of: c } : c)), alone = seated(s, cards.alone, slowly, s.keys), setVoice = () => s.put({ id: "voice", name: s.get("voice")?.name ?? s.name("voice"), ...alone, loud: 0.07, tail: alone.means ? [`  .means("${alone.means}")`] : [] });
  // A throat is seated by pitch, in all keys there will be: another octave or another step, and no note is ever cut.
  const [throat, usually, lowest, highest] = raw ? rand.pick([["fry", 3, 52, 70], ["shriek", 5, 72, 84], ["howl", 4, 62, 80]]) : cards.throat, cry = rand.pick(CRIES[M]), says = cry.filter(([d]) => d !== null).map(([d]) => d);
  let cries = null;
  for (const o of [usually, usually - 1, usually + 1]) for (const from of [1, 3, 5, 8, 4, 2, 6]) { const all = says.flatMap((d) => s.keys.map((k) => pitch(readKey(k), from + d, o))), out = all.filter((m) => m < lowest || m > highest).length / all.length; if (Math.max(...all) <= highest && (!cries || out < cries.out - 1e-9)) cries = { o, from, out }; }
  const setThroat = () => s.put({ id: "throat", name: s.get("throat")?.name ?? s.name("throat"), make: `scream("${throat}", { octave: ${cries.o} })`, loud: 0.14, rows: () => wrapped("  .play([", cry.map(([d, b, bent]) => `[${d === null ? "rest" : cries.from + d}, ${num(b)}${bent ? `, bend(${bent})` : ""}]`), "])"), tail: [] });
  if (!cries) return Object.assign(s, { none: "nobody can scream that" });

  // ---- How long ----
  const plan = ({ walk: walked, clocks: clocked, frost: grown }[bond] ?? planned)(rand.fork("plan"), cards), lasts = rand.between(...temper.lasts), beat = 60 / pace, weight = plan.reduce((x, [, w]) => x + Number(w ?? 0), 0);
  // (A canon is as long as its tune.)
  const few_ = sunk ? 1 : 2, asked = sings.slice(0, Math.max(1, Math.round((few_ * 4) / song.bars))), noon = asked.length * song.bars * M, fixed = plan.reduce((x, [name, w]) => x + (w ? 0 : ["kCanon", "kBend", "fMelt", "kTwelve", "fThaw"].includes(name) ? noon * beat : 3.2), 0);
  /** So many bars for a scene that has this much of the time: a length one can count. */
  const bars = (w) => { const want = ((lasts - fixed) * Number(w)) / weight / (M * beat), all = M === 3 ? [4, 8, 12, 16] : sunk ? [2, 4, 8] : [2, 4, 8, 12, 16]; return all.reduce((a, b) => (Math.abs(Math.log(b / want)) < Math.abs(Math.log(a / want)) ? b : a)); };

  // ---- The scenes ----
  const quietAll = (...but) => { for (const v of s.voices) if (!but.includes(v.id)) s.off(v.id); };
  let blows = 0, highest_ = 0, slowed = false, gone = 1;
  const tempo = (x = 1) => { s.head.bpm = Math.round(pace * gone * x); slowed = x < 1; };
  const wallAs = (riff) => { const calls = raw && riff ? asks(teeth) : null; setWall(calls); setLow(calls); if (s.heat > 0.93) setFloor(calls); else s.off("floor"); };
  const full = (kind, top, { riff = false } = {}) => { s.eased = false; if (slowed) tempo(); s.off("cold", "pad", "voice", "clock0", "clock1", "clock2"); if (!raw || !riff) setLeft({ calls: s.now_ ?? left.calls }); else s.off("left"); if (bond === "guess" && s.playing("left")) setPupil(); else if (bond === "guess") s.off("right"); else if (!raw) setRight(s.rel ?? second); if (bond === "recall" && blows && s.playing("left")) setAnswer(); else s.off("answer"); if (bond === "deaf" && blows && s.playing("left")) setDeaf(); else s.off("deaf"); wallAs(riff); setBeat(kind, top); };
  const fast = () => rand.pick(plays.fast.filter((x) => x !== s.beats)), middle = () => rand.pick(plays.middle.filter((x) => x !== s.beats)), same = () => s.beats ?? fast();
  const soft = () => (s.heat = dec(rand.between(0.34, 0.42)) * 1);
  /** In the middle of something long one thing moves, so that there is something to read: an argument, and no new scene. */
  const long = (act, many, change) => { if (many >= 12 && change) { s.say(act, 8); change(); s.say("riff", many - 8); } else s.say(act, many); };
  const moved = (up = false) => { const now = s.get("left"); if (s.numbers.law && s.get("beat")?.reads?.includes("law") && !up) { s.numbers.law = laws[(laws.indexOf(s.numbers.law) + 1) % 3]; return; } if (bond === "guess" && s.playing("right") && !up) { s.numbers.mind = s.numbers.mind === 8 ? few : 8; return; } if (bond === "recall" && s.playing("answer") && !up) { s.numbers.late = s.numbers.late === M * s.way.length ? M * s.way.length - rand.pick(1, 2) : M * s.way.length; return; } if (!now?.calls || s.rel === undefined) return setBeat(middle(), softly()); if (main.flow) { const other = s.motif.other(up); other.name = main.name; s.motif = other; for (const v of [...s.voices, left, second, third]) if (v.calls) v.calls = v.calls.map((c) => swapped(c, other)); s.now_ = s.now_?.map((c) => swapped(c, other)); } else setRight(s.rel === second ? third : second); };
  const swapped = (c, to) => (c.wrap ? { ...c, of: swapped(c.of, to) } : c.m && c.m.name === to.name ? { ...c, m: to } : c);
  const scenes = {
    // ---- To begin with ----
    one: (b) => { quietAll(); soft(); setLeft({ level: -13, filter: s.commits.length ? null : `t => 0.5 + ${rand.pick(0.3, 0.4, 0.5)} * t` }); s.say(s.commits.length ? "cold" : "open", b); },
    cold: (b) => { s.head.key = home; quietAll(); soft(); if (slowed) tempo(); setCold(); if (rand.chance(0.4)) setPad(); s.say(s.commits.length ? "cold" : "open", b); },
    drums: (b) => { s.heat = 0.5; taps(`  .kick(${limp(M)})\n  .ride(${BEAT})`, { loud: 0.12 }); s.say("open", b); },
    drone: (b) => { soft(); setPad(); s.say("open", b); },
    bell: (b) => { soft(); s.put({ id: "pad", name: s.name("pad"), make: 'organ("full", { octave: 3 })', way: true, loud: 0.1, rows: () => "  .play(way.map(root => chord(root)))", tail: [] }); s.say("open", b); s.put({ id: "bell", name: s.name("extra"), make: "churchbell({ octave: 3 })", loud: 0.06, rows: () => "  .play([[8, 16], [5, 16]])", tail: [] }); s.say("join", Math.max(2, b / 2)); },
    weather: (b) => { s.heat = 0.7; const open = `t => 0.25 + ${rand.pick(0.5, 0.6)} * t`; setLeft({ filter: open }); setLow(); setBeat(middle(), "ride"); s.get("beat").tail = [`  .filter(${open})`]; s.get("left").dim = 0.5; s.say("open", b); },
    // ---- One after another ----
    join: (b) => {
      s.heat = Math.min(0.62, Math.max(0.46, s.heat + 0.06));
      if (!s.playing("low")) { setLow(null, ["  .level(-9)"]); if (!s.playing("beat")) taps(`  .ride(${BEAT})`, { loud: 0.04 }); } else if (!s.playing("left")) setLeft({ level: -10 }); else if (!s.playing("pad")) setPad(); else setVoice();
      s.say("join", b);
    },
    verse: (b) => { s.off("cold", "pad", "voice"); s.heat = 0.86; setLeft(); if (bond === "guess") setPupil(); else if (!raw) setRight(); wallAs(false); setBeat(middle(), softly()); long("riff", b, moved); },
    low: (b) => { quietAll(); s.heat = 0.55; setLow(raw ? asks(teeth) : null, ["  .level(-3)"]); taps("  .kick([0, 8])", { loud: 0.1 }); s.get("low").loud = 0.1; s.say("dip", b); },
    claps: (b) => { s.heat = 0.5; taps("  .hat([0, 4, 8])\n  .rim([4, 8])", { loud: 0.08 }); s.say("join", b); },
    // ---- All of it ----
    blow: (b) => {
      blows++; s.heat = 1; s.off("bell"); const last = blows > 1;
      // (The highest note is an argument, and it is kept for the last time all of it comes.)
      if (last && highest_ === 0 && !main.flow && !main.homes && !main.gauge && !raw) { highest_ = 1; s.now_ = left.calls.map((c, i, all) => (i === all.length - 1 ? higher(c, 2) : c)); }
      const opened = s.commits.length; full(s.cracked ? BOMB : fast(), cymbal(), { riff: raw && rand.chance(0.6) }); s.cracked = false; if (raw && !opened) s.off("throat"); if (last && vast) setGuest();
      if (b >= 12) { s.say("blow", 8, { drop: true }); moved(); s.say("feet", b - 8); } else s.say("blow", b, { drop: true });
    },
    riff: (b) => { s.heat = raw ? 0.94 : 0.9; full(middle(), raw ? "china" : softly(), { riff: true }); s.off("guest"); if (raw && teeth.others.length) { const calls = [{ m: teeth, args: [] }, { m: teeth, args: rand.pick(teeth.others) }].map((c) => (c.args.length ? c : { ...c, args: [teeth.inputs[0][1]] })); setWall(calls); setLow(calls); if (s.playing("floor")) setFloor(calls); } s.say("riff", b); },
    // Half of them, and half the drums.
    ease: (b) => {
      full(middle(), softly(), { riff: raw && rand.chance(0.5) }); s.off("throat", "guest", "floor"); s.heat = dec(rand.between(0.66, 0.76)) * 1;
      const who = s.playing("left") ? rand.pick("one", "two", "low") : "low";
      if (who === "one") { s.off("wall", "right"); setBeat(rand.pick(plays.slow), softly()); } else if (who === "two") { s.off("wall"); taps(`  .kick(${s.beats[0]})\n  .${softly()}(${BEAT})`, { loud: 0.2 }); } else { s.off("left", "right"); setBeat(rand.pick(plays.slow), softly()); if (!raw && rand.chance(0.5)) setGuest(); }
      s.say("riff", b); s.eased = true;
    },
    sting: (b) => { s.heat = 1; full(fast(), cymbal()); s.say("guest", b); },
    climb: (b) => {
      s.heat = 1; const up = (c) => raised(c, s.up_ ? 0 : 7), range = left.calls.flatMap((c) => s.given(c)).filter(([d]) => d !== null).map(([d]) => d + 7), fits = s.keys.every((k) => pitch(readKey(k), Math.max(...range), left.octave) <= 90);
      if (!main.flow && !main.homes && !main.gauge && rand.chance(0.6)) s.now_ = left.calls.map((c, i, all) => (i === all.length - 1 ? higher(c, s.now_ ? 3 : 2) : c)); else if (fits && !s.up_) { s.now_ = (s.now_ ?? left.calls).map(up); s.up_ = true; } else if (main.flow) moved(true); else { s.off("throat"); setGuest(); }
      full(same(), cymbal()); long("climb", b, () => setBeat(fast(), cymbal()));
    },
    against: (b) => { s.heat = 0.96; full(rand.chance(0.5) ? middle() : fast(), softly()); if (bond === "guess") { if (s.playing("right")) s.numbers.mind = few; } else setRight(s.rel === third ? second : third); long("against", b, () => setBeat(fast(), "crash")); },
    feet: (b) => { s.heat = Math.max(0.94, s.heat); full(rand.chance(0.5) ? middle() : fast(), rand.pick("crash", "bell", "ride")); s.say("feet", b); },
    chords: (b) => { s.heat = Math.max(0.94, s.heat); s.head.key = s.head.key === home ? away : home; full(same(), cymbal(), { riff: raw }); long("chords", b, () => { s.head.key = home; }); },
    throat: (b) => { s.heat = Math.max(0.92, s.heat); if (!s.playing("beat") || s.eased) full(middle(), softly()); s.off("guest"); setThroat(); long("scream", b, () => setBeat(middle(), softly())); s.off("throat"); },
    guest: (b) => { if (s.eased) { s.heat = 0.96; full(middle(), softly()); } if (s.heat > 0.7) { s.off("throat"); setGuest(); } else { setGuest(); s.heat = Math.min(0.5, s.heat + 0.04); } s.say("guest", b); if (s.heat > 0.7 && rand.chance(0.5)) s.off("guest"); },
    faster: (b) => { s.heat = 1; gone *= rand.pick(1.05, 1.06, 1.08); tempo(); full(fast(), cymbal(), { riff: raw && rand.chance(0.5) }); s.say("faster", b); },
    crawl: (b) => { s.heat = 0.92; tempo(sunk ? 0.8 : rand.pick(0.58, 0.64, 0.7)); setLeft({ calls: s.now_ ?? left.calls }); if (bond === "guess") setPupil(); else if (!raw) setRight(s.rel ?? second); wallAs(raw); s.off("throat"); setBeat(rand.pick(plays.slow), rand.pick("ride", "crash", "china")); slowed = true; if (rand.chance(0.4)) setThroat(); s.say("crawl", Math.max(2, b >= 8 ? b / 2 : b)); s.off("throat"); },
    // ---- Down ----
    stop: () => { quietAll(); s.heat = 0.4; s.hush = M - 1; s.say("hole", M === 3 ? 2 : 1); },
    voice: (b) => { if (slowed) tempo(); s.off("left", "right", "wall", "beat", "throat", "guest", "floor"); if (!vast) s.off("low"); soft(); if (!s.playing("cold") && !s.playing("pad") && !vast) setPad(); setVoice(); s.say("alone", b); },
    dip: (b) => { if (slowed) tempo(); quietAll(); s.heat = 0.45; setLeft({ calls: s.now_ ?? left.calls, level: -15 }); if (rand.chance(0.6)) setLow(null, ["  .level(-12)"]); s.say("dip", b); },
    curve: () => { s.off("voice", "pad"); s.heat = 0.6; setLeft({ calls: s.now_ ?? left.calls }); Object.assign(s.get("left"), { dim: 0.25, tail: [`  ${pick}`, `  .level(t => ${rand.pick(8, 7)} * t - 15)`] }); setLow(null, ["  .level(-9)"]); taps(`  .kick(${EVEN})\n  .snare(${ODD})\n  .filter(t => 0.25 + 0.35 * t)`, { loud: 0.06 }); s.say("dip", 4); },
    knock: () => { quietAll(rand.chance(0.3) ? "cold" : ""); s.heat = 0.45; taps("  .floor(crack(8))", { cracks: true }); s.say("crack", M === 3 ? 4 : 2); taps("  .floor(crack(4))", { cracks: true }); s.say("crack", M === 3 ? 2 : 1); },
    crack: () => { quietAll(); s.heat = 0.45; s.cracked = true; for (const [every, b] of M === 3 ? [[12, 2], [6, 2], [4, 1], [2, 1]] : [[16, 2], [8, 2], [4, 1], [2, 1]]) { taps(`  .snare(crack(${every}))`, { cracks: true, loud: 0.03 + 0.02 * (16 / every) ** 0.5 }); s.say("crack", b); } },
    gears: () => { for (const x of [0.72, 0.86]) { tempo(x); s.heat = 0.46; taps("  .snare(n => n % 4 === 0)\n  .floor([0, 8])", { loud: 0.08 }); s.say("faster", 2); } tempo(); },
    // (Each takes out what came in with it, until the file is as short as it was.)
    reverts: () => { s.off("throat", "guest", "pad"); for (const [k, id] of [["left"], ["wall", "right"], ["low", "floor"], ["beat"]].entries()) { const there = id.filter((x) => s.get(x)); if (!there.length) continue; for (const x of there) s.get(x).is = "gone"; for (const v of s.voices) if (v.is === "off") v.is = "gone"; s.heat = [0.8, 0.62, 0.5, 0.4][k]; if (!s.voices.some((v) => v.is === "on")) break; if (id[0] === "low") taps("  .kick([0])", { loud: 0.05 }); s.say("revert", M === 3 ? 4 : 2); } },
    hole: () => { const stays = rand.chance(0.3) ? rand.pick("voice", "cold", "bell") : ""; s.heat = 0.38; quietAll(stays); s.hush = s.voices.some((v) => v.is === "on") ? M - 1 : 1; s.say("hole", M === 3 ? 2 : 1); },
    false: (b) => { quietAll(); s.heat = 0.4; s.put({ id: "pad", name: s.get("nuns")?.name ?? s.name("pad"), make: "choir({ octave: 3 })", way: true, loud: 0.08, rows: () => "  .play(way.map(root => chord(root)))", tail: [] }); s.say("false", b, { drop: true }); },
    sinks: (b) => { if (s.eased) full(middle(), softly()); s.heat = 0.9; tempo(sunk ? 0.8 : 0.6); setBeat(rand.pick(plays.slow), "ride"); s.off("throat", "guest"); setPad(); s.say("crawl", Math.max(2, b >= 8 ? b / 2 : b)); },
    // ---- How it is over ----
    home: (b) => { s.head.key = home; s.now_ = null; quietAll(); if (slowed) tempo(); s.heat = 0.36; if (main.homes || rand.chance(0.5)) setCold("t => 0.9 - 0.55 * t"); else setLeft({ level: -13, filter: "t => 0.85 - 0.5 * t" }); s.say("last", b); },
    goes: (b) => { s.head.key = home; quietAll(); s.heat = 0.38; if (slowed) tempo(); setCold(); setGuest(guest.calls.map((c) => homeward(c))); s.say("last", b); },
    walks: (b) => { s.head.key = home; quietAll("low"); s.heat = 0.5; setLeft({ calls: left.calls, level: -11 }); setLow(null, ["  .level(-9)"]); s.say("undo", Math.max(2, b / 2)); s.off("low"); s.heat = 0.38; setLeft({ calls: left.calls, level: -14, filter: "t => 0.8 - 0.55 * t" }); s.say("last", Math.max(4, b / 2)); },
    undone: () => { s.head.key = home; s.off("throat", "guest"); for (const [k, id] of ["right", "wall", "low", "floor"].entries()) { if (!s.get(id)) continue; s.get(id).is = "gone"; s.heat = [0.8, 0.62, 0.5, 0.5][k]; if (id === "low" && s.get("floor")) s.get("floor").is = "gone"; if (id !== "floor") s.say("undo", 2); } for (const v of s.voices) v.is = v.id === "left" ? "on" : "gone"; setLeft({ level: -13 }); s.heat = 0.36; s.say("last", 4); },
    toll: (b) => { s.head.key = home; quietAll(); s.heat = 0.36; const v = s.get("bell"); s.put({ id: "bell", name: v?.name ?? s.name("extra"), make: "churchbell({ octave: 3 })", loud: 0.06, rows: () => "  .play([[8, 16]])", tail: [] }); s.say("last", Math.max(4, b)); },
    dead: () => { s.heat = 1; full(fast(), cymbal(), { riff: raw }); s.hush = rand.pick(1, 2); s.say("undo", 2); s.hush = M - 1; s.say("last", 1); },
    typed: () => { s.heat = 1; full(fast(), cymbal()); s.say("faster", 4); s.typing(s.playing("left") ? "left" : "wall", 3); },
  };
  // ---- Clocks ----
  s.head.echo = null; s.names.add("peal"); for (const x of ["noon", "clock", "tired", "steps", "strike", "rule", "grow", "frost", "wood", "deep", "root", "law", "snow", "Snow", "sky"]) s.names.add(x);
  s.noon = bond === "frost" ? 8 * M : noon;
  const NOON = `const noon = ${noon}\nconst clock = rate => x => noon - (noon - x) / rate`, LATE = "const late = x => noon - (noon - x) ** 2 / noon";
  Object.assign(s.helpers, {
    noon: { code: NOON, of: (x) => x }, late: { get code() { return s.voices.some((v) => v.is !== "gone" && v.needs?.includes("noon")) ? LATE : `const noon = ${s.noon}\n${LATE}`; }, of: (x) => x },
    peal: { get code() { const own = s.voices.some((v) => v.is !== "gone" && v.calls); return `${own ? "" : `${song.rows(song.name, song)}\n`}${wrapped("const peal = [", asked.map((c) => `...${s.spelt(c)}`), "]", 2)}`; }, of: (x) => x },
  });
  const empty = () => { for (const v of s.voices) v.is = "gone"; s.close = true; }, fit_ = (row) => (row.length > WIDE && /\.level\([^)]*\)$/.test(row) ? row.replace(/\.level\([^)]*\)$/, (x) => `\n  ${x}`) : row), plain_ = (id, name, make, rows, more = {}) => s.put({ id, name, make, rows: () => rows.split("\n").map((x) => fit_(x)).join("\n"), calls: undefined, range: undefined, way: false, tail: [], fn: undefined, loud: 0.1, dim: 1, needs: [], ...more });
  const three_ = rand.fork("three"), rates = three_.pick(...RATES), says_ = three_.shuffle([[...cards.cold.slice(0, 1), cards.cold[2] ?? "", cards.cold[1], 45, 96], ...three_.shuffle([["bell", '"dark"', 4, 50, 91], ["harpsichord", "", 4, 48, 88], ["musicbox", "", 5, 62, 103], ["piano", "", 4, 45, 96], ["organ", '"reed"', 4, 48, 86], ["tubular", "", 3, 48, 84], ["steel", "", 3, 45, 84], ["harp", "", 4, 45, 96]].filter(([x]) => x !== cards.cold[0])).slice(0, 2)]).map((who) => seated(s, who, asked, s.keys, [0])), called = ["lead", "voice", "extra"].map((x) => s.name(x));
  /** So many of the three clocks, each with how soft it is. */
  const tell = (many, line = "peal", at = rates, level = -9) => { for (let k = 0; k < many; k++) plain_(`clock${k}`, k === 0 && bond !== "clocks" ? s.get("cold")?.name ?? called[0] : called[k], k === 0 && bond !== "clocks" && s.get("cold") ? s.get("cold").make : says_[k].make, `  .play(timed(${line}, clock(${at[k]}))).level(${level - 2 * k})`, { needs: line === "peal" ? ["noon", "peal"] : ["noon", "strike"], loud: 0.05, passes: true }); };
  s.helpers.strike = { code: `const strike = [[${song.homes || !main.flow ? 8 : 8}, ${M}]]`, of: (x) => x };
  Object.assign(scenes, {
    // (It begins where all rounds begin, and is over at noon.)
    kCanon: () => {
      const many = noon / M, two = Math.max(1, Math.floor(many * (1 - 1 / eval_(rates[1])))), three = Math.max(two + 1, Math.floor(many * (1 - 1 / eval_(rates[2])))), first = s.commits.length === 0;
      empty(); if (slowed) tempo(); s.heat = 0.36; tell(1); s.say(first ? "open" : "cold", two, { drop: !first }); s.heat = 0.4; tell(2); s.say("join", three - two); s.heat = 0.44; tell(3);
      if (bond === "clocks" && rand.chance(0.6)) { plain_("beat", s.get("beat")?.name ?? s.name("drums"), `drums("${cards.kit}")`, "  .floor(timed(steps, late)).level(-14)", { needs: ["late", "steps"], place: "after", loud: 0.03 }); }
      s.say("join", many - three);
    },
    kStrike: () => { empty(); s.heat = 0.5; tell(3, "strike", ["1", "1", "1"], -7); s.hush = M - 1; s.say("hole", 1); },
  });
  s.helpers.steps = { code: `const steps = Array(${noon}).fill([${s.way[0]}, 1, mute])`, of: (x) => x };
  if (bond === "clocks") {
    const own = rand.fork("clocks"), riff = own.chance(0.35) ? written_(own, mode) : odd(own, M, mode), name = s.name("motif"), roots = [s.way[0], s.way[0], ...[...new Set(s.way)].slice(1, 3)], kind = raw ? own.pick("crunch", "wall") : own.pick("wall", "crunch", "doom", "hollow"), turn = own.pick(...TURNS[pace < 152 ? "slow" : pace < 184 ? "middle" : "quick"]);
    let usual = riff.usual, five = null;
    s.helpers.riff = { get code() { return `${riff.code(name).replace(`${riff.part} = ${riff.usual}`, `${riff.part} = ${usual}`)}\n${wrapped("const low = [", roots.map(String), `].flatMap(x => ${name}(x))`)}`; }, of: (x) => x }; s.names.add("low");
    const tail = (x) => `.pick(${strokes === 4 ? "" : strokes})${LOUDER[x] === undefined ? "" : `.level(${LOUDER[x]})`}`;
    /** The band: the riff below, `many` clocks with the tune over it. */
    const all = (many, { level = null, feel = true } = {}) => {
      empty(); if (slowed) tempo(); const at = level === null ? "" : `.level(${level})`, dim = level === null ? 1 : 0.16, own_ = (x) => (level === null ? tail(x) : `.pick(${strokes === 4 ? "" : strokes}).level(${level})`);
      if (many > 0) plain_("left", "left", `guitar("${cards.left}", { pan: -0.7 })`, `  .play(timed(peal, clock(${rates[0]})))${own_(cards.left)}`, { needs: ["noon", "peal"], loud: 0.34, dim });
      if (many > 1) plain_("right", "right", `guitar("${other}", { pan: 0.7 })`, `  .play(timed(peal, clock(${rates[1]})))${own_(other)}`, { needs: ["noon", "peal"], loud: 0.3, dim });
      plain_("wall", "wall", `guitar("${kind}", { octave: 2 })`, `  .play(low).and(up(low, 4))${at}`, { needs: ["riff"], loud: 0.42, dim });
      plain_("low", s.get("low")?.name ?? s.name("low"), `bass({ octave: 1${raw ? ", grit: 0.9" : ""} })`, `  .play(low)${at}`, { needs: ["riff"], loud: 0.3, dim, octave: 1 });
      if (feel) plain_("floor", s.get("floor")?.name ?? s.name("low"), "sub808().play(low)", "", { needs: ["riff"], loud: 0.25 });
    };
    /** Who keeps to the riff with his feet, and to the beat with his hands. */
    const feet = (top, hands, soft_ = false) => plain_("beat", s.get("beat")?.name ?? s.name("drums"), `drums("${cards.kit}")`, [`  .kick(${name}(1))`, `  .snare(${hands})`, `  ${top}`, ...(soft_ ? ["  .room(-40).level(-9)"] : [])].join("\n"), { needs: ["riff"], place: "after", loud: soft_ ? 0.08 : 0.6 });
    // (His feet go with the riff and seldom with the beat: so mostly the hands do.)
    const hands = () => (pace > 150 || rand.chance(0.3) ? rand.pick(EVEN, EVEN, EVEN, ODD) : rand.pick(HANDS[M])), calm = () => rand.pick(HANDS[M]), crash = () => `.crash(${hard})`;
    let many = 1; const loudly = (top = crash(), by = hands()) => { all(many); feet(top, by); };
    Object.assign(scenes, {
      kVerse: (b) => { s.heat = 0.64; all(s.commits.length ? 1 : 0, { level: -9, feel: false }); feet(`.ride(${easy})`, calm(), true); s.say(s.commits.length ? "riff" : "open", b); },
      kOne: (b) => { soft(); empty(); tell(1, "peal", rates, -6); s.say(s.commits.length ? "cold" : "open", Math.max(4, b)); },
      kTwo: (b) => { soft(); empty(); tell(2, "peal", rates, -7); s.say("alone", Math.max(4, b)); },
      kBlow: (b) => { blows++; s.heat = 1; many = blows > 1 ? 2 : 1; loudly(); s.say("blow", Math.max(4, b), { drop: true }); },
      kGap: (b) => { s.heat = 0.97; usual = usual === riff.usual ? riff.other : riff.usual; loudly(); s.say("riff", b); },
      kKey: (b) => { s.heat = 1; s.head.key = s.head.key === home ? away : home; loudly(); s.say("chords", b); },
      kFive: (b) => { s.heat = 1; loudly(`.bell([[1, ${rand.pick(...(M === 4 ? ["4/5", "4/7", "8/7"] : ["3/4", "3/5", "3/2"]))}]])`); s.say("feet", b); },
      kThroat: (b) => { s.heat = 0.96; loudly(); setThroat(); s.say("scream", b); s.get("throat").is = "gone"; },
      kEase: (b) => { s.heat = 0.7; all(1, { level: -8, feel: false }); feet(`.ride(${easy})`, calm(), true); s.say("dip", b); },
      // (So many bars that the pulse is whole at their end, and then it is the beat.)
      kPulse: (b) => { s.heat = 0.68; all(0, { level: -8, feel: false }); feet(`.bell([[1, ${turn[0]}]])`, calm(), true); const len = eval_(turn[0]), fits = [4, 3, 6, 8, 2, 5].find((x) => Math.abs((x * M) / len - Math.round((x * M) / len)) < 1e-9) ?? 4; s.say("dip", b > 6 && Math.abs((2 * fits * M) / len % 1) < 1e-9 ? 2 * fits : fits); },
      kGear: () => { s.heat = 1; gone *= turn[1]; s.head.bpm = pace * gone; s.head.says = `${pace} * ${turn[2]}`; many = 2; all(many); feet(`.crash(${BEAT})`, hands()); s.say("faster", Math.max(4, bars(1)), { drop: true }); },
      kBend: () => {
        empty(); if (slowed) tempo(); const many_ = noon / M;
        plain_("left", "left", `guitar("${cards.left}", { pan: -0.7 })`, "  .play(timed(up(steps, 7), late))\n  .filter(t => 0.2 + t / 4)", { needs: ["late", "steps"], loud: 0.06 });
        s.heat = 0.42; s.say("dip", many_ / 2); plain_("beat", s.get("beat")?.name ?? s.name("drums"), `drums("${cards.kit}")`, "  .kick(timed(steps, late))\n  .filter(t => 0.2 + t / 4)", { needs: ["late", "steps"], place: "after", loud: 0.04 }); s.heat = 0.46; s.say("crack", many_ / 2);
      },
      kTwelve: () => { empty(); s.head.key = home; s.heat = 0.34; gone = 1; tempo(); s.head.says = null; plain_("clock0", called[0], rand.pick("tubular({ octave: 3 })", "churchbell({ octave: 3 })"), `  .play(timed(twelve, tired), [[rest, ${4 * M * Math.ceil(18 / (4 * M)) - 18}]])`, { needs: ["tired"], loud: 0.05 }); s.say("last", 4 * Math.ceil(18 / (4 * M))); },
      kLast: (b) => { empty(); s.head.key = home; s.heat = 0.34; tell(1, "peal", rates, -7); s.say("last", Math.max(4, b)); },
      kStop: () => { s.heat = 1; loudly(); s.say("undo", 2); s.hush = M - 1; s.say("last", 1); },
    });
    s.helpers.tired = { code: "const tired = x => x + x ** 2 / 24\nconst twelve = Array(12).fill([8, 1])", of: (x) => x }; s.names.add("twelve");
    s.clocks = { noon, rates: rates.map(eval_) };
  }
  // ---- Frost ----
  if (bond === "frost") {
    const own = rand.fork("frost"), parts = own.pick(...PARTS), ups = own.pick(...BRANCHES), swapped_ = own.pick(BRANCHES.filter((x) => x.filter((d, i) => d !== ups[i]).length === 1).concat([ups.map((d, i) => (i === ups.indexOf(Math.max(...ups)) ? d + 1 : d))])), second_ = own.pick(...[...new Set(four)].filter((x) => x !== 1), 6), third_ = own.pick(PARTS.filter((x) => String(x) !== String(parts))), by = own.pick(2, 2, -3, 4), kind = raw ? "crunch" : own.pick("wall", "wall", "doom", "hollow"), sky = cards.pad;
    let rule = [ups, parts], deep = 3;
    let low = -6; while (Math.min(...s.keys.map((k) => pitch(readKey(k), low, 1))) < 28) low++;
    const turn = ((-low % 7) + 7) % 7;
    s.helpers.frost = { get code() { return `${wrapped("const rule = [", rule[0].map((d, i) => `[${d}, ${rule[1][i]}]`), "]")}\nconst frost = (n, d, b) => n < 1 ? [[d, b]] :\n  rule.flatMap(([up, part]) =>\n    frost(n - 1, d + up, b * part))\nconst deep = ${deep}\nconst wood = n => [...frost(n, 1, ${4 * M}),\n  ...frost(n, ${second_}, ${4 * M})]`; }, of: (x) => x };
    s.helpers.root = { code: `const root = ([d, b]) => [${turn ? `(d + ${turn})` : "d"} % 7${low ? ` ${low < 0 ? "-" : "+"} ${Math.abs(low)}` : ""}, b]`, of: (x) => x };
    const tail = (x, level) => `.pick(${strokes === 4 ? "" : strokes})${level === null ? (LOUDER[x] === undefined ? "" : `.level(${LOUDER[x]})`) : `.level(${level})`}`, at_ = (x) => (x ? `deep ${x < 0 ? "-" : "+"} ${Math.abs(x)}` : "deep"), melts = (line, on) => (on ? `timed(${line}, late)` : line);
    /** What has grown so far, without an amp: the sky at its depth, and something that is one deeper. */
    const still_ = (n, with_) => { empty(); if (slowed) tempo(); deep = n; plain_("pad", s.get("pad")?.name ?? s.name("pad"), `${sky[0]}(${sky[1]})`, "  .play(wood(deep))", { needs: ["frost"], loud: 0.06 }); if (with_) plain_("cold", s.get("cold")?.name ?? s.name("voice"), `${coldWho}(${[coldKind, `{ octave: ${coldOctave} }`].filter(Boolean).join(", ")})`, "  .play(wood(deep + 1))", { needs: ["frost"], loud: 0.08 }); };
    /** Everybody, each at his own depth of the same thing. */
    const all = (n, { level = null, feel = true, melt = false, top = null, by_ = null } = {}) => {
      empty(); if (slowed) tempo(); deep = n; const dim = level === null ? 1 : 0.16, need = melt ? ["frost", "late"] : ["frost"], more = level === null ? "" : `.level(${level})`;
      plain_("left", "left", `guitar("${cards.left}", { pan: -0.7 })`, `  .play(${melts("wood(deep)", melt)})${tail(cards.left, level)}`, { needs: need, loud: 0.34, dim });
      plain_("right", "right", `guitar("${other}", { pan: 0.7 })`, `  .play(${melts(`up(wood(deep), ${by})`, melt)})${tail(other, level)}`, { needs: need, loud: 0.3, dim });
      plain_("wall", "wall", `guitar("${kind}", { octave: 2 })`, `  .play(wood(deep - 2)).pick()${more}`, { needs: ["frost"], loud: 0.42, dim });
      plain_("low", s.get("low")?.name ?? s.name("low"), `bass({ octave: 1${raw ? ", grit: 0.9" : ""} })`, `  .play(wood(deep - 1).map(root))${more}`, { needs: ["frost", "root"], loud: 0.3, dim });
      if (feel) plain_("floor", s.get("floor")?.name ?? s.name("low"), "sub808()", "  .play(wood(deep - 1).map(root))", { needs: ["frost", "root"], loud: 0.25 });
      plain_("beat", s.get("beat")?.name ?? s.name("drums"), `drums("${cards.kit}")`, [`  .kick(${melts("wood(deep)", melt)})`, `  .snare(${by_ ?? (pace > 130 ? rand.pick(EVEN, EVEN, EVEN, ODD) : rand.pick(HANDS[M]))})`, `  ${top ?? `.crash(${hard})`}`, ...(level === null ? [] : ["  .room(-40).level(-9)"])].join("\n"), { needs: need, place: "after", loud: level === null ? 0.6 : 0.08 });
    };
    Object.assign(scenes, {
      fNone: (b) => { soft(); still_(0, false); s.say(s.commits.length ? "cold" : "open", b); },
      fOne: (b) => { s.heat = 0.38; still_(s.commits.length ? 1 : 0, true); s.say(s.commits.length ? "join" : "open", b); },
      fTwo: (b) => { s.heat = 0.44; still_(2, false); plain_("left", "left", `guitar("${cards.left}", { pan: -0.7 })`, "  .play(wood(deep)).pick().level(-13)", { needs: ["frost"], loud: 0.34, dim: 0.14 }); s.say(s.commits.length ? "join" : "open", b); },
      fVerse: (b) => { s.heat = 0.64; all(2, { level: -9, feel: false, top: `.ride(${easy})`, by_: rand.pick(HANDS[M]) }); s.say("riff", b); },
      fNeedle: () => { s.heat = 0.5; all(4, { level: -14, feel: false, top: `.ride(${BEAT})`, by_: "[0]" }); s.get("wall").is = s.get("low").is = "gone"; s.say("crack", M === 3 ? 2 : 1); empty(); deep = 0; s.heat = 0.4; plain_("pad", s.get("pad")?.name ?? s.name("pad"), `${sky[0]}(${sky[1]})`, "  .play(wood(deep))", { needs: ["frost"], loud: 0.02 }); s.hush = M - 1; s.say("hole", 1); },
      fMelt: () => { s.heat = 0.46; all(2, { level: -11, feel: false, melt: true, top: `.ride(${BEAT})`, by_: rand.pick(HANDS[M]) }); s.get("low").is = "gone"; s.say("dip", s.noon / M / 2); s.heat = 0.5; s.get("wall").is = "gone"; s.say("crack", s.noon / M / 2); },
      fBlow: (b) => { blows++; s.heat = 1; all(3); s.say("blow", Math.max(4, b), { drop: true }); },
      fBranch: (b) => { s.heat = 1; rule = [rule[0] === ups ? swapped_ : ups, rule[1]]; all(3); s.say("climb", b); },
      fOther: (b) => { s.heat = 1; rule = [rule[0], rule[1] === parts ? third_ : parts]; all(3); s.say("against", b); },
      fKey: (b) => { s.heat = 1; s.head.key = s.head.key === home ? away : home; all(3); s.say("chords", b); },
      fThroat: (b) => { s.heat = 0.96; all(3); setThroat(); s.say("scream", b); s.get("throat").is = "gone"; },
      fEase: (b) => { s.heat = 0.68; all(2, { level: -7, feel: false, top: `.bell(${easy})`, by_: rand.pick(HANDS[M]) }); s.say("dip", b); },
      fFall: () => { s.heat = 0.42; empty(); still_(0, false); s.say("hole", M === 3 ? 4 : 2); },
      fThaw: () => { s.head.key = home; s.heat = 0.62; all(2, { level: -9, feel: false, top: `.ride(${BEAT})`, by_: "[8]" }); s.say("undo", 4); s.heat = 0.42; still_(1, true); s.say("undo", 4); s.heat = 0.34; still_(0, false); s.say("last", 4); },
      fStop: () => { s.heat = 1; all(3); s.say("undo", 2); s.hush = M - 1; s.say("last", 1); },
    });
    s.grows = true;
  }
  // ---- A procession ----
  if (bond === "walk") {
    const own = rand.fork("walk"), sung_ = steps(own, four, M), paces = own.pick(...PACES), by = own.pick(-2, -2, 2, -4), three = own.pick("crunch", "wall", "doom");
    // (The bridge lies as low as a bass goes in both keys, whatever he sings.)
    let low = -6; while (Math.min(...s.keys.map((k) => pitch(readKey(k), low, 1))) < 28) low++;
    const turn = ((-low % 7) + 7) % 7, deep = `${turn ? `(left.at() + ${turn})` : "left.at()"} % 7${low ? ` ${low < 0 ? "-" : "+"} ${Math.abs(low)}` : ""}`;
    s.tune = sung_.all; s.head.echo = null; s.walks = { y: sung_.y, high: sung_.high }; s.close = true;
    const live = { leaves: true, calls: undefined, range: undefined, way: false, place: undefined };
    /** So many of them walk (1 to 3), each with so much ear, and he who goes before with such a step. */
    const band = (all, { ear = 0, stride = 1, level = null, bridge = false } = {}) => {
      Object.assign(s.numbers, { ear, stride }); if (slowed) tempo(); s.off("cold", "pad", "voice", "guest", "bell");
      const at = level === null ? (x) => (LOUDER[x] === undefined ? "" : `.level(${LOUDER[x]})`) : () => `.level(${level})`, dim = level === null ? 1 : level > -9 ? 0.4 : 0.16;
      const put = (id, kind, pan, octave, rows, loud, needs, reads) => s.put({ id, name: id, ...live, make: `guitar("${kind}", { ${pan ? `pan: ${pan}` : ""}${pan && octave !== 3 ? ", " : ""}${octave !== 3 ? `octave: ${octave}` : ""} })`.replace(", {  })", ")"), needs, reads, loud, dim, tail: [], rows: () => { const row = `  .play(${rows})${pick}`, more = at(kind); return row.length + more.length > WIDE ? `${row}\n  ${more}` : row + more; } });
      put("left", cards.left, -0.7, 3, "first()).anew(", 0.34, ["first"], ["stride"]);
      if (all > 1) put("right", other, 0.7, 3, `walk(() => left, ${paces[0]}, ${by})`, 0.3, ["walk"], ["ear"]); else s.off("right");
      if (all > 2) put("wall", three, 0, 2, `walk(() => right, ${paces[1]}, ${-by})`, 0.42, ["walk"], ["ear"]); else s.off("wall");
      if (bridge) for (const [id, make, loud] of [["low", "sub808().play(sway())", 0.3], ["ropes", "bass({ octave: 1 }).play(sway())", 0.25]]) s.put({ id, name: s.get(id)?.name ?? s.name("low"), ...live, make, loud: level === null ? loud : 0.02, tail: [], fn: id === "low" ? () => `function* sway() {\n  for (;;) yield [left, right, wall]\n    .every(x => x.speaks())\n      ? [${deep}, stride]\n      : [rest, 1/4]\n}` : undefined, rows: () => "" });
      else s.off("low", "ropes");
      s.off("throat");
    };
    const dry = (beat, top, much = -9) => { setBeat(beat, top); const v = s.get("beat"); v.tail = [`  .room(-40).level(${much})`]; v.dim = 0.15; }, near = (beat) => { setBeat(beat, "crash"); s.get("beat").tail = ["  .level(-3)"]; };
    let ear = 0;
    const loudly = (more = {}) => { ear = 3 / 4; band(3, { ear, bridge: true, ...more }); };
    Object.assign(scenes, {
      wAlone: (b) => { soft(); band(1, { level: -13 }); s.off("beat"); s.say(s.commits.length ? "cold" : "open", b); },
      wSecond: (b) => { s.heat = 0.42; band(2, { level: -14 }); s.off("beat"); s.say(s.commits.length ? "join" : "open", b); },
      wApart: (b) => { ear = 0; s.heat = s.commits.length ? 0.66 : 0.6; band(3, { level: -10, bridge: true }); dry(middle(), softly()); s.say(s.commits.length ? "against" : "open", b); },
      wLimp: (b) => { ear = 1 / 2; s.heat = 0.64; band(3, { ear, level: -10, bridge: true }); dry(middle(), softly()); s.say("riff", b); },
      wJam: (b) => { ear = 3 / 4; s.heat = 0.66; band(3, { ear, stride: 3 / 2, level: -9, bridge: true }); dry(rand.pick(plays.slow), "ride", -7); s.say("crawl", M === 3 ? Math.max(4, b) : Math.max(sunk ? 3 : 6, 3 * Math.round(b / 3))); },
      wClose: () => { ear = 3 / 4; s.heat = 0.66; band(3, { ear, level: -10, bridge: true }); s.say("crack", M === 3 ? 2 : 1); },
      wBlow: (b) => { blows++; s.heat = 1; if (blows > 1 && rand.chance(0.6)) s.tune = s.walks.high; loudly(); near(blows > 1 ? BOMB : fast()); s.say("blow", Math.max(4, b), { drop: true }); },
      wHigh: (b) => { s.heat = 1; s.tune = s.tune === s.walks.high ? sung_.all : s.walks.high; loudly(); near(fast()); s.say("climb", b); },
      wKey: (b) => { s.heat = 1; s.head.key = s.head.key === home ? away : home; loudly(); near(same()); s.say("chords", b); },
      wThroat: (b) => { s.heat = 0.96; loudly(); near(fast()); setThroat(); s.say("scream", b); },
      wHurry: (b) => { s.heat = 0.82; loudly({ stride: 3 / 4, level: -8 }); setBeat(middle(), softly()); s.say("faster", M === 3 ? Math.max(4, b) : Math.max(sunk ? 3 : 6, 3 * Math.round(b / 3))); },
      wFall: (b) => { s.heat = 0.7; band(3, { level: -9, bridge: true }); dry(middle(), softly()); s.say("undo", b); },
      wRopes: (b) => { s.head.key = home; s.heat = 0.5; band(3, { level: -11 }); s.off("beat"); s.get("beat").is = "gone"; s.say("undo", b); },
      wTwo: (b) => { s.heat = 0.42; band(2, { level: -13 }); s.say("undo", b); },
      wOne: (b) => { s.head.key = home; s.heat = 0.36; band(1, { level: -15 }); s.off("beat"); s.say("last", b); },
      wStop: () => { s.heat = 1; loudly(); near(fast()); s.say("undo", 2); s.hush = M - 1; s.say("last", 1); },
    });
  }
  const higher = (c, by) => (c.wrap ? { ...c, of: higher(c.of, by) } : { ...c, args: [c.args[0] + by, ...c.args.slice(1)] }), homeward = (c) => (c.wrap ? { ...c, of: homeward(c.of) } : song.homes ? { ...c, args: [1] } : c);
  for (const [name, w] of plan) { if (!scenes[name]) throw new Error(`no scene is called ${name}`); scenes[name](w ? bars(w) : 0); }
  s.stays(["cold", "blow", "riff", "guest", "climb", "alone", "open"], temper.seconds[0] + 6, 8);
  if (vast || sunk) s.few = 11;
  return Object.assign(s, { temper, seats: ["walk", "clocks", "frost"].includes(bond) ? [] : [left, ...(s.voices.some((v) => v.id === "guest") ? [guest] : []), ...(s.voices.some((v) => v.id === "voice") ? [alone] : [])], tuneful: bond === "walk" ? s.walks.y : (main.y + song.y) / 2, rough: ["walk", "clocks", "frost"].includes(bond) ? 0 : second.bad });
}

/** Whether what should happen between them does: what is wrong, or nothing. It is played out silently, and counted. */
function alive(s) {
  const snowy = (is) => ((s.cells === "kick" ? is?.kick : is?.snare) ? "on" : "no");
  const all = s.commits.filter((c) => !c.unfinished), M = s.head.meter, past = lived(all), no = (why) => why;
  let bar = 0;
  const places = all.map((c) => { const from = bar; bar += c.bars; return { ...c, from, to: bar, meter: M }; }), of = (name, c) => within(past[name] ?? [], c), feet = (name, c) => new Set(of(name, c).map((e) => e.from.toFixed(3)));
  if (s.bond === "walk") {
    const together = (c) => { const [right, wall] = [feet("right", c), feet("wall", c)], left = [...feet("left", c)]; return left.filter((t) => right.has(t) && wall.has(t)).length / (left.length || 1); };
    for (const c of places) {
      if (c.what === "blow" && together(c) < 0.9) return no("a blow out of step");
      if (c.what === "riff" && together(c) > 0.3) return no("a limp that is none");
    }
    return null;
  }
  if (s.bond === "guess") {
    const own = places.filter((c) => of("right", c).length);
    if (own.length < 3) return no("nobody listens");
    return new Set(own.flatMap((c) => barred(past.right, c))).size < 6 || still(past.right, { from: own[0].from, to: own.at(-1).to, meter: M }) < own[0].from + 8 ? no("he has nothing to learn") : null;
  }
  if (s.bond === "snow") {
    const name = s.get("beat")?.name, own = places.filter((c) => of(name, c).length), fell = own.flatMap((c) => barred((past[name] ?? []).map((e) => ({ ...e, is: { [snowy(e.is)]: true } })), c)), much = fell.reduce((n, x) => n + x.split("on").length - 1, 0) / (fell.length || 1);
    return new Set(fell).size < 6 ? "snow that lies still" : much < 2.5 || much > 3.4 * M ? "too little snow, or too much" : null;
  }
  if (s.bond === "recall" || s.bond === "deaf") { const name = s.get(s.bond === "deaf" ? "deaf" : "answer")?.name, notes = places.reduce((n, c) => n + of(name, c).length, 0); return notes < 12 ? no("nobody answers") : null; }
  return null;
}

/** How good it is, as far as that can be told by who has not heard it: its tune above all, what rubs in it, and how many different things happen. */
function judged(s) {
  if (s.none) return { y: null, why: s.none };
  // (A function that lives takes its rows: such a text may be some longer.)
  if (s.close) s.most = Math.max(0, s.most - 3);
  if (s.strips.size > 16) return { y: null, why: "too many players" };
  const none = unfit(s, { seats: s.seats, commits: s.temper.commits, seconds: s.temper.seconds, over: 4.5, aside: ["hole", "false", "cold"] });
  if (none) return none;
  return { y: 0.74 * s.tuneful + 0.16 * (1 - Math.min(1, 4 * s.rough)) + 0.1 * Math.min(1, new Set(s.commits.map((c) => c.what)).size / 9) };
}

export default endless({
  genre: "black-metal", plain: PLAIN, write: written, judge: judged, prove: alive,
  packs: {
    // (About half of the songs have somebody in them who lives and hears.)
    bond: ["walk", "clocks", "frost", "guess", "clocks", "frost", "recall", "clocks", "walk", "frost", "deaf", "clocks", "frost", "snow", "clocks", "guess", "frost", "recall", "deaf", "snow"],
    thread: THREADS, temper: ["raw", "cold", "vast", "dance", "cold", "mass", "sunk", "raw", "cold", "vast", "dance", "sunk", "mass"], left: LEFTS, guest: GUESTS, cold: COLDS, pad: PADS, alone: ALONE, throat: THROATS, kit: KITS,
    mode: ["minor", "harmonic", "dorian", "minor", "phrygian", "major", "minor", "harmonic", "dorian"], kind: ["tune", "gauge", "tune", "step", "tune"],
    // (Which of its temper's ways to begin, and to be over.)
    first: Array.from({ length: 63 }, (_, i) => i), over: Array.from({ length: 30 }, (_, i) => i),
    // (Two cells together are a tune's own: they come again when all the others have.)
    pair: Array.from({ length: 315 }, (_, i) => [i % 15, (i + Math.floor(i / 105)) % 21]),
  },
  counts: { temper: 4, bond: 3, left: 2, guest: 1.5, kit: 1, mode: 1, kind: 2, cold: 0.5, throat: 0.5, pad: 0.5 },
  // (What a song fails by is mostly somebody who cannot play its tune, and then its tune.)
  redraw: [[8, ["guest", "alone", "first", "over"]], [16, ["pair", "kind", "mode"]], [40, ["left", "throat"]]],
});

