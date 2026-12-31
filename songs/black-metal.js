// One melody inside a wall of tremolo. Each time round one note of it has given way, so slowly that nobody sees it go, until it
// is another melody. Then all of it stops, somebody comes home with the first one, and only then does one know what was lost.
//
// Three ways to build it: a cellar, where all is there at once and breaks off; snow, which comes up over a minute and never
// quite ends; a funeral, slow, that sinks. The drums are weather: they have no scenes, they open and shut.
import { along, echo, notes, phrase, join, readKey, rest, room, sail, arc, shade, song } from "../music/index.js";
import { onto } from "../music/phrase.js";
import { pitch, seated } from "../music/song.js";
import { mod, q } from "../music/time.js";
import {
  bass, cello, choir, churchbell, clean, drums, guitar, haze, horn, monks, organ, piano, scream, strings, violin,
} from "../players/index.js";

/** Tunes by how long their notes are, in beats: those of one row can turn into each other. Each has one highest note, and only once. */
const FIVE = { meter: 4, long: [3, 1, 2, 2, 3, 1, 2, 2, 4], tunes: [[1, 2, 3, 2, 5, 4, 3, 2, 1], [5, 6, 5, 3, 8, 7, 5, 4, 5], [1, 3, 2, 1, 6, 5, 3, 4, 2], [8, 7, 5, 6, 9, 8, 6, 7, 5]] };
const SEVEN = {
  meter: 4, long: [4, 3, 1, 4, 2, 2, 4, 3, 1, 4],
  tunes: [[5, 6, 5, 3, 4, 5, 8, 7, 4, 5], [1, 2, 3, 5, 4, 3, 7, 5, 2, 1], [3, 4, 3, 1, 2, 3, 6, 5, 4, 2], [8, 7, 5, 6, 5, 3, 10, 9, 7, 8]],
};
const NINE = { meter: 4, long: [6, 2, 6, 2, 4, 3, 1, 8, 4], tunes: [[1, 2, 3, 5, 8, 7, 5, 6, 5], [5, 4, 3, 1, 6, 5, 3, 4, 2], [3, 5, 6, 5, 10, 9, 7, 8, 7], [8, 7, 5, 6, 9, 8, 6, 7, 5]] };
const TURNING = {
  meter: 3, long: [2, 1, 3, 2, 1, 3, 2, 1, 2, 1, 3],
  tunes: [[5, 6, 5, 3, 4, 5, 8, 7, 6, 4, 5], [1, 2, 3, 5, 4, 3, 6, 5, 4, 2, 1], [3, 2, 1, 4, 3, 2, 7, 6, 5, 3, 2], [8, 7, 5, 6, 7, 8, 10, 9, 8, 7, 5]],
};
const SLOW = { meter: 4, long: [3, 1, 4, 2, 2, 4, 4], tunes: [[5, 6, 8, 7, 5, 6, 5], [3, 4, 5, 4, 2, 3, 1], [1, 3, 6, 5, 3, 4, 2], [8, 7, 10, 9, 7, 8, 5]] };

/** Two notes that share a bar, or two bars, may share them otherwise: by how long they are together. */
const SHARES = { 3: [[2, 1], [1, 2], [3 / 2, 3 / 2], [5 / 2, 1 / 2]], 4: [[3, 1], [2, 2], [5 / 2, 3 / 2], [7 / 2, 1 / 2], [1, 3]], 8: [[6, 2], [5, 3], [4, 4], [7, 1], [11 / 2, 5 / 2]] };
/** The same number of notes in the same bars, in a rhythm of this song's own. */
function swayed(rand, long, meter) {
  const out = [...long];
  for (let i = 0, at = 0; i < out.length; i++) {
    const both = long[i] + (long[i + 1] ?? 0);
    if (at % meter === 0 && long[i] % meter && both % meter === 0 && SHARES[both]) { [out[i], out[i + 1]] = rand.pick(SHARES[both]); at += both; i++; } else at += long[i];
  }
  return out;
}

/** From the lightest to the darkest. */
const SCALES = ["dorian", "minor", "harmonic", "phrygian"];

/** Who comes home: his name, his instrument, and the octave and the notes (MIDI) he has it in. */
const HOME = {
  men: [() => choir({ parts: ["tenor", "bass"], singers: 3, vowel: "a", level: 0, octave: 3, room: -7 }), 3, [41, 75]],
  solo: [() => guitar("lead", { level: -1, octave: 4, room: -9 }), 4, [57, 92]],
  violin: [() => violin({ level: -1, octave: 4, room: -7 }), 4, [57, 92]],
  horn: [() => horn({ level: 0, octave: 3, room: -5 }), 3, [43, 77]],
  cello: [() => cello({ level: 0, octave: 3, room: -6 }), 3, [43, 79]],
  piano: [() => piano({ level: 1, octave: 4, room: -6 }), 4, [55, 91]],
};

/**
 * The three ways. `parts`: who is there when, in shares of the way to where all stops, and how far into what comes after he
 * stays (nothing: he does not go beyond it). `sky`: how bad the weather is, over the same way.
 */
const BUILDS = {
  cellar: {
    bpm: [178, 202], shapes: [FIVE, SEVEN, TURNING], scales: [3, 1, 2], homes: ["solo", "men", "violin"], hole: 1, after: 0.02, kit: "cellar", wrist: 4, strings: [0, 4],
    fars: [() => haze("dark", { level: -14, octave: 3, attack: 2, release: 3, room: -8 }), () => monks({ singers: 2, level: -12, octave: 2, room: -6 }), () => strings("viola", { players: 2, level: -14, octave: 3, room: -8 })],
    guitars: ["black", "crunch", "fuzz"], throat: "shriek", space: { seconds: 0.7, size: 0.4, dark: 0.5 }, sends: -20,
    parts: { tune: [[[0, 1]], 1], wall: [[[0.07, 0.46], [0.56, 1]], 0], bass: [[[0.03, 0.49], [0.6, 1]], 0], drums: [[[0, 0.51], [0.63, 1]], 0], frost: [[[0.31, 0.54], [0.72, 1]], 0], far: [[[0.38, 1]], 1] },
    sky: [[0, 0.95], [0.3, 0.6], [0.45, 1], [0.6, 0.5], [0.8, 0.9], [1, 1]], lid: [[0, 0.9], [0.5, 0.58], [0.62, 1]], heat: [[0, 0.86], [0.5, 0.7], [0.7, 0.92]],
    signs: ["under the house", "one guitar left", "it has come loose", "nothing", "", "cut off"],
  },
  snow: {
    bpm: [150, 170], shapes: [NINE, TURNING, SEVEN], scales: [1, 0, 2], homes: ["men", "horn", "violin"], hole: 3, after: 0.17, kit: "blast", wrist: 4, strings: [0, 4, 7, 9],
    fars: [() => choir({ parts: ["soprano", "alto"], singers: 2, level: -10, octave: 4, room: -3 }), () => strings("viola", { players: 5, level: -10, octave: 3, room: -3 }), () => organ("reed", { level: -14, octave: 3, room: -3 })],
    guitars: ["cold", "hollow", "ember"], throat: "howl", space: { seconds: 6, size: 2.1, dark: 0.25 }, sends: -10,
    parts: { far: [[[0, 1]], 1], thread: [[[0, 0.27]], 0.9], tune: [[[0.05, 1]], 0.85], wall: [[[0.17, 1]], 0.5], drums: [[[0.13, 1]], 0.65], bass: [[[0.29, 0.66], [0.71, 1]], 0.35], frost: [[[0.44, 1]], 0.2] },
    sky: [[0, 0.05], [0.3, 0.55], [0.48, 0.95], [0.62, 0.35], [0.82, 0.9], [1, 1]], lid: [[0, 0.46], [0.42, 1], [0.6, 0.7], [0.85, 1]], heat: [[0, 0.3], [0.3, 0.6], [0.5, 0.86], [0.63, 0.66], [0.9, 0.95]],
    signs: ["far off", "it has begun to snow", "nobody knows since when", "white", "", "and it goes on"],
  },
  funeral: {
    bpm: [64, 78], shapes: [SLOW, TURNING], scales: [2, 1, 3], homes: ["cello", "piano", "men"], hole: 2, after: 0.14, kit: "hall", wrist: 6, strings: [0, 4, 9], slow: true,
    fars: [() => monks({ singers: 2, undertone: false, vowel: "a", level: -12, octave: 3, room: -4 }), () => strings("cello", { players: 4, level: -12, octave: 3, room: -4 }), () => organ("reed", { level: -15, octave: 3, room: -4 })],
    guitars: ["ember", "doom", "cold"], throat: "growl", space: { seconds: 8, size: 1.9, dark: 0.45 }, sends: -9,
    parts: { bell: [[[0, 1]], 1], thread: [[[0, 0.36]], 1], tune: [[[0.14, 1]], 0.4], far: [[[0.22, 1]], 1], drums: [[[0.27, 1]], 0.25], wall: [[[0.36, 0.79], [0.84, 1]], 0.15], bass: [[[0.43, 1]], 0.5], frost: [[[0.66, 1]], 0] },
    sky: [[0, 0.2], [0.35, 0.5], [0.6, 0.62], [0.75, 0.95], [1, 0.7]], lid: [[0, 0.52], [0.45, 0.85], [0.8, 1]], heat: [[0, 0.32], [0.4, 0.62], [0.75, 0.9], [1, 0.8]],
    signs: ["they set out", "with the wall behind them", "it sinks", "they stand still", "", "earth"],
  },
};
const [WHAT, WHERE] = [
  "frozen nameless burnt moonless hollow ashen northern drowned blackened sleepless crownless starless thorned",
  "throne forest winter procession wound steeple moor hour lantern sky fjord crown silence psalm night mountain",
].map((words) => words.split(" "));

const prime = (n) => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every((d) => n % d);
const triad = (root) => [root, root + 2, root + 4];

/** All that a tune is on its way to another, one note after the other: each time the one that can go most quietly. */
function drift(from, to) {
  const uneasy = (line) => {
    const high = Math.max(...line);
    return line.reduce((sum, d, i) => sum + Math.max(0, Math.abs(d - line[(i + 1) % line.length]) - 2) ** 2, 0) + 4 * (line.filter((d) => d === high).length - 1);
  };
  const road = [from];
  for (let now = from; now.some((d, i) => d !== to[i]);) {
    now = now.flatMap((d, i) => (d === to[i] ? [] : [now.with(i, to[i])])).reduce((a, b) => (uneasy(b) < uneasy(a) ? b : a));
    road.push(now);
  }
  return road;
}

export default function blackMetal(rand, mood) {
  // ---- What it is: its number says, so that neighbours are strangers ----
  const number = Number(/\/(\d+)$/.exec(rand.seed)?.[1] ?? rand.int(1, 99)), turn = Math.floor((number - 1) / 3), kind = Object.keys(BUILDS)[mod(number - 1, 3)], it = BUILDS[kind];
  /** One of these, by turns; `twist` lets it lag behind the others from time to time. */
  const deal = (all, twist = 0) => all[mod(turn + twist * Math.floor(turn / all.length), all.length)];
  const { dark, long, wild } = mood, { meter, long: usual, tunes } = deal(it.shapes, 1), beats = swayed(rand.fork("rhythm"), usual, meter), bpm = Math.round(rand.int(...it.bpm) * shade(wild, 0.94, 1.06));
  const scale = SCALES[Math.max(0, Math.min(3, deal(it.scales) + Math.round((dark - 0.5) * 3.9)))], key = `${rand.pick("c", "d", "e", "f", "f#", "g", "a")} ${scale}`, own = readKey(key);
  const rubs = (a, b) => [1, 11].includes(Math.abs(pitch(own, a, 3) - pitch(own, b, 3)) % 12);

  // ---- Its tune, and the one it turns into ----
  // (What sinks begins with a high one.)
  const [first, last] = it.slow ? [rand.pick(tunes[0], tunes[3]), rand.pick(tunes[1], tunes[2])] : rand.shuffle(tunes), road = drift(first, last);
  const written = (line) => notes(line.map((d, i) => `${d}:${beats[i]}`).join(" "));
  const round = beats.reduce((a, b) => a + b) / meter, stands = Array.from({ length: 7 }, (_, i) => i + 1).filter((r) => pitch(own, r + 4, 3) - pitch(own, r, 3) === 7);
  /** The root under each bar of a line: what its long notes are of, not twice the same, and as it was last time if that will still do. */
  function ground(line, was = []) {
    const out = [];
    for (let b = 0; b < round; b++) {
      const here = line.events.map((e) => ({ d: e.degree, for: Math.min(e.at + e.dur, (b + 1) * meter) - Math.max(e.at, b * meter) })).filter((x) => x.for > 0);
      const cost = (r) => here.reduce((sum, x) => sum + (triad(r).some((c) => mod(c - x.d, 7) === 0) ? 0 : x.for * (triad(r).some((c) => rubs(c, x.d)) ? 3 : 1)), 0)
        + (r === out.at(-1) ? 0.9 : 0) - (r === was[b] ? 0.8 : 0) + (b === 0 && r !== 1 ? 1.2 : 0) + [0, 0.8, 0.4, 0.2, 0.5, 0.1, 0.3][r - 1];
      out.push(stands.reduce((a, r) => (cost(r) < cost(a) ? r : a)));
    }
    return out;
  }

  // ---- How long: so many times round, a hole, home, and what comes after ----
  const minutes = (100 * 3.6 ** long) / 60, wanted = (minutes * bpm) / meter, lasts = (round * meter) / bpm, homes = Math.max(2, Math.min(4, Math.round(0.4 / lasts)));
  const { hole } = it, rounds = Math.max(3, Math.round((wanted * (1 - it.after) - hole - homes * round) / round)), stop = rounds * round, home = stop + hole, over = home + homes * round;
  let bars = over + Math.max(3, Math.round(wanted * it.after));
  while (!prime(bars)) bars++;
  const after = bars - over;

  // The first is heard twice as it is, if there is time; and it is another by the time all stops.
  const learnt = rounds > 5 ? 1 : 0, blocks = [];
  for (let k = 0; k < rounds; k++) {
    const line = written(road[Math.round((road.length - 1) * Math.max(0, (k - learnt) / (rounds - 1 - learnt)))]);
    blocks.push({ line, roots: ground(line, blocks.at(-1)?.roots) });
  }
  blocks.push({ line: rest(hole * meter), roots: Array(hole).fill(1) });
  // At home it is the first again, over what it stood on; and the last time it goes higher than anybody has been.
  const { line: known, roots: old } = blocks[0], peak = first.indexOf(Math.max(...first)), at = beats.slice(0, peak).reduce((a, b) => a + b, 0);
  const crowned = written(first.with(peak, onto(first[peak] + 2, triad(old[Math.floor(at / meter)]), 1)));
  for (let k = 0; k < homes; k++) blocks.push({ line: k === homes - 1 ? crowned : known, roots: old });
  // (And then it begins to go again.)
  const gone = written(road[Math.min(2, road.length - 1)]), under = ground(gone, old);
  blocks.push({ line: gone.loop(after * meter), roots: Array.from({ length: after }, (_, b) => under[b % round]) });
  const tune = join(blocks.map((b) => b.line)), roots = blocks.flatMap((b) => b.roots), measures = tune.bars(meter);
  const way = phrase(roots.map((r, b) => ({ at: q(b * meter), dur: q(meter), chord: triad(r), vel: 0.7 })), bars * meter);

  // ---- The wall about it ----
  const wrist = Math.max(3, it.wrist + (it.slow ? Math.round((wild - 0.5) * 4) : wild > 0.75 ? 2 : 0)), picked = (line) => line.with({ tone: "tremolo", wob: wrist });
  const each = (f) => join(measures.map((bar, b) => phrase(bar.events.flatMap((e) => f(e, roots[b])), meter)));
  // The tune is one string of it. A string that rubs against the tune is not struck.
  const wall = picked(each((e, r) => {
    const low = r > 4 ? r - 7 : r, own = e.degree + 7;
    return [...it.strings.map((s) => low + s).filter((d) => d !== own && !rubs(d, own)), own].map((degree) => ({ ...e, degree, vel: degree === own ? 0.85 : 0.7 }));
  }));
  // Another guitar goes with it, on the next note of the chord above.
  const frost = picked(each((e, r) => { const up = onto(e.degree + 2, triad(r), 1); return [{ ...e, degree: rubs(up, e.degree) ? e.degree : up, vel: 0.7 }]; }));
  const deep = (r) => { let d = r; while (pitch(own, d, 1) < 28) d += 7; return d; };
  // (Every fifth bar the bass looks up, whatever the tune is doing.)
  const low = phrase(roots.flatMap((r, b) => [{ at: q(b * meter), dur: q(meter - 1), degree: deep(r), vel: 0.8 }, { at: q(b * meter + meter - 1), dur: q(1), degree: deep(r) + (b % 5 === 4 ? 4 : 0), vel: 0.72 }]), bars * meter);
  const thread = way.arp(1 / 2, meter === 3 ? [0, 2, 4, 3, 2, 1] : [0, 2, 3, 4, 3, 2, 1, 2]);

  // ---- Far off: a note for as long as it rubs against nothing, five bars, seven, thirteen ----
  const calm = (d, b) => !triad(roots[b]).some((c) => rubs(c, d)) && !measures[b].events.some((e) => e.dur >= 2 && rubs(e.degree, d)), held = [], breaths = rand.shuffle([5, 7, 9, 11, 13]);
  for (let b = 0, i = 0, was = 0; b < bars;) {
    const most = breaths[i % 5], runs = [1, 2, 3, 4, 5, 6, 7, 8].filter((d) => d !== was).map((d) => { let n = 0; while (n < most && b + n < bars && calm(d, b + n)) n++; return { d, n }; });
    const best = runs.reduce((a, x) => (x.n > a.n || (x.n === a.n && Math.abs(x.d - was) < Math.abs(a.d - was)) ? x : a));
    if (best.n < 2) { b++; continue; }
    held.push({ at: q(b * meter), dur: q(best.n * meter), degree: best.d, vel: 0.75, means: "breathes" });
    b += best.n; i++; was = best.d;
  }

  // ---- The weather ----
  const [one, other] = [rand.between(0, 6.28), rand.between(0, 6.28)], sky = [...it.sky.map(([x, y]) => [x * stop, y]), [over, 0.9], [bars, 0.1]];
  const weather = (bar) => (bar >= home && bar < over ? 0.96 : Math.max(0, Math.min(1, along(sky, bar) * (0.84 + 0.16 * Math.sin((6.28 * bar) / 11 + one)) + shade(wild, 0.06, 0.26) * Math.sin((6.28 * bar) / 17 + other))));
  const storm = shade(wild, 0.8, 0.52), beaten = [];
  let blasts = false;
  for (let i = 0; i < bars * meter; i++) {
    const bar = Math.floor(i / meter), v = weather((i - (i % 2)) / meter), pos = i % meter, was = blasts, hit = (who, later, vel) => beaten.push({ at: q(i + later), dur: q(1 / 4), hit: who, vel: Math.min(1, vel) });
    if (bar >= stop && bar < home) {
      if (i === home * meter - 1) ["floor", "floor", "tom", "snare"].forEach((who, k) => hit(who, k / 4, 0.7 + 0.1 * k));
      continue;
    }
    blasts = v > storm;
    const homecoming = bar >= home && bar < over && pos === 0 && (bar - home) % round === 0, crash = homecoming || (blasts && !was);
    if (crash) hit("crash", 0, 1); else if (v > 0.12 && (v > 0.4 || pos % 2 === 0)) hit(v > 0.4 ? "ride" : "bell", 0, 0.3 + 0.4 * v);
    if (v <= 0.12) continue;
    if (blasts && it.slow) for (let k = 0; k < 4; k++) hit("kick", k / 4, k ? 0.62 : 0.9);
    // (A storm sets in at half its speed.)
    else if (blasts && v < storm + 0.1) { hit("kick", 0, 0.55 + 0.4 * v); hit("snare", 1 / 2, 0.5 + 0.4 * v); }
    else if (blasts) for (const k of [0, 1 / 2]) { hit("kick", k, 0.5 + 0.4 * v - k / 4); hit("snare", k + 1 / 4, 0.45 + 0.4 * v); }
    else if (pos === 0) hit("kick", 0, 0.55 + 0.4 * v);
    else if (pos === 1 && v > 0.4) hit("kick", 1 / 2, 0.6);
    if (pos === 2 && v > 0.4 && (it.slow || !blasts)) hit("snare", 0, 0.6 + 0.4 * v);
  }

  // ---- Who has something to say ----
  // (He screams every eleven bars or thirteen, not where the others do anything; and once as they come home.)
  const cries = [];
  for (let b = Math.round(shade(wild, 0.45, 0.12) * stop) + 2, k = 0; b < stop - 2; b += k++ % 2 ? 13 : 11) cries.push([b * meter + 1, [6, 3, 7][k % 3]], ...(wild > 0.4 ? [[(b + 2) * meter + 2, 2]] : []));
  cries.push([home * meter, 2 * meter]);
  const cried = phrase(cries.filter(([a, n]) => a + n <= stop * meter || a >= home * meter).map(([a, n]) => ({ at: q(a), dur: q(n), degree: roots[Math.floor(a / meter)], vel: 0.9, means: "rages" })), bars * meter);
  const tolls = phrase(roots.flatMap((r, b) => (b % 7 === 0 || b === stop || b === over ? [{ at: q(b * meter), dur: q(meter), degree: r, vel: 0.7 }] : [])), bars * meter);
  const who = deal(it.homes, 1), [sings, octave, range] = HOME[who], hymn = seated(tune.slice(home * meter, over * meter), key, { octave }, range).means("sings");

  // ---- The arcs: nobody begins with anybody, until all do ----
  const near = (x) => Math.round(2 * x) / 2, lines = { tune: picked(tune).means("storms"), wall, frost, bass: it.slow ? low : low.with({ tone: "tremolo", wob: 2 }), drums: phrase(beaten, bars * meter), thread, bell: tolls, far: phrase(held, bars * meter) };
  const cut = (line, from, to) => arc(from, to, line.slice(from * meter, to * meter));
  const lanes = Object.fromEntries(Object.entries(it.parts).map(([name, [there, stays]]) => {
    // (The bells, the picked chords and he who is far off are not in what hits: they were there, or they come when it is over.)
    const full = !["thread", "bell", "far"].includes(name), end = over + near(stays * after), before = there.map(([a, b]) => cut(lines[name], near(a * stop), near(b * stop)));
    if (name === "thread") return [name, [...before, cut(lines[name], over, Math.max(over + 1, end))]];
    if (!full) return [name, [...before.slice(0, -1), cut(lines[name], near(there.at(-1)[0] * stop), Math.max(over, end))]];
    return [name, [...before, cut(lines[name], name === "drums" ? home - 1 : home, Math.max(over, end))]];
  }));
  Object.assign(lanes, { voice: [arc(0, bars, cried)], [who]: [arc(home, over, who === "piano" ? hymn.and(hymn.octave(1)) : hymn)] });

  // ---- Where they stand ----
  const [mine, theirs, thick] = [0, 1, 2].map((k) => it.guitars[mod(turn + k, 3)]), sends = it.sends, duck = (much) => ({ by: "kick", under: 120, much });
  const seats = {
    tune: guitar(mine, { level: -4, pan: -0.55, octave: 3, room: sends }), wall: guitar(thick, { level: -9, octave: 2, room: sends - 3, duck: duck(0.6) }), frost: guitar(theirs, { level: -8, pan: 0.6, octave: 3, room: sends + 1 }),
    bass: bass({ level: -7, grit: shade(wild, 0.2, 0.8), octave: 1, duck: duck(0.5) }), drums: drums(it.kit, { level: -6, room: sends - 8 }), thread: clean({ level: -7, octave: 3, room: sends + 3 }), bell: churchbell({ level: -13, octave: 3, room: -5 }),
    far: deal(it.fars)(), voice: scream(it.throat, { level: -9, room: -60, woods: -3 }), [who]: sings(),
  };
  const players = Object.fromEntries(Object.entries(seats).filter(([name]) => name in lanes)), quiet = players.far.level, every = Array.from({ length: Math.ceil(bars / 3) }, (_, i) => 3 * i);
  // (Who has the same tune as he who comes home makes room for him.)
  const moves = {
    tune: { level: [[stop, -4], [home, -8], [over, -8], [Math.min(bars, over + 3), -5]] }, wall: { level: [[stop, -9], [home, -11]] }, frost: { level: [[stop, -8], [home, -12]] },
    drums: { level: every.map((b) => [b, -9 + 4 * weather(b)]) },
    far: { level: [[0, quiet + 3], [0.3 * stop, quiet], [stop - 1, quiet - 1], [stop + 0.5, quiet + 6], [home, quiet - 3], [over, quiet - 1], [Math.min(bars, over + 2), quiet + 4]] },
  };
  const lid = [...it.lid.map(([x, y]) => [x * stop, Math.max(0.36, y - (dark - 0.5) * 0.4 * (1 - 0.5 * y))]), [home, 1], [over, 1], [bars, kind === "cellar" ? 0.8 : 0.34]].map(([b, y]) => [b, Math.min(1, y)]);
  const heat = [...it.heat.map(([x, y]) => [x * (stop - 1), y]), [stop - 0.5, 0.85], [stop, 0.34], [home - 0.25, 0.34], [home, 1], [over - 0.1, 1], [over, it.slow ? 0.4 : 0.55], [bars, 0.3]];
  const marks = [0, Math.round(0.34 * stop), Math.round(0.67 * stop), stop, home, over].map((bar, i) => [bar, it.signs[i] || (who === "men" ? "the men come home" : `the ${who} comes home`)]);
  const { seconds, size, dark: dull } = it.space, scenes = sail({
    bars, meter, heat, over: way, lanes, moves, marks,
    sweeps: { tune: lid, wall: lid, drums: every.map((b) => [b, 0.55 + 0.45 * weather(b)]) },
  });
  return song({
    title: `${rand.pick("the", "a", "under a", "of the")} ${rand.pick(WHAT)} ${rand.pick(WHERE)}`, kind, bpm, meter, key, players, master: { loud: 0, top: -3 },
    desk: {
      room: room({ seconds: seconds * shade(dark, 0.8, 1.2), size, dark: Math.min(0.8, dull + 0.3 * (dark - 0.5) + 0.05), over: 250 }),
      woods: room({ seconds: 1.5 * seconds + 1, size: Math.min(3.5, 1.5 * size + 0.5), dark: 0.5, over: 350, under: 5000 }), echo: echo({ beats: 3 / 4, into: "woods" }),
    },
  }, () => scenes);
}
