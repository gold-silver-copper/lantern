// One cell of a few strokes on one very low string, dead dry. It is not as long as the bar, so it slides against the beat; and every
// few bars something happens to it: a stroke is lost, or one is gained, it is a sixteenth shorter, it is bent, it is turned round. The
// nod stays. Over it, in a hall as endless as the string is dry, somebody very far away sings one long tune at half its pace and never
// gets to the end of it. Then all of it stops; and they meet: the string is let ring and goes where the tune goes, the light is near.
//
// Four ways to build it: a machine that is worn down, a valley where the light was first, a thing that puts itself together from
// single strokes, and something very slow that loses all it has.
import { arc, best, echo, phrase, readKey, room, sail, shade, song } from "../music/index.js";
import { onto } from "../music/phrase.js";
import { pitch, seated } from "../music/song.js";
import { mod, q } from "../music/time.js";
import { bass, choir, drums, guitar, haze, horn, monks, scream, singer, strings, sub808, sweeps, theremin, violin } from "../players/index.js";

/** How long the notes of a breath are, eight units in all: it moves on, and then it stays. */
function lengths(rand) {
  const out = [];
  for (let left = 8; left;) {
    const goes = left > 4 || (left > 2 && out.length < 3 && rand.chance(0.35)), n = goes ? Math.min(left - 2, rand.pick(...(left > 4 ? [1, 2, 2, 3, 3, 4] : [1, 2]))) : left;
    out.push(n); left -= n;
  }
  return out;
}
/**
 * The light's tune, `[degree, units]`, four breaths: one says it, one says nearly the same and ends elsewhere, one goes up to the only highest
 * note there is, and the last finds home. Of many the one that a voice would have: steps, a leap or two that are taken back, no note twice.
 */
function melody(rand) {
  const breath = (long, from, to, arch) => long.map((_, i) => { const x = i / (long.length - 1); return i === 0 ? from : x === 1 ? to : Math.round(from + (to - from) * x + arch * Math.sin(Math.PI * x)) + rand.pick(-1, 0, 0, 1); });
  return best(160, () => {
    const says = lengths(rand), again = rand.chance(0.6) ? says : lengths(rand), climbs = lengths(rand), falls = lengths(rand), [from, rests] = [rand.pick(1, 3, 5, 5, 8), rand.pick(2, 3, 4, 5)], [late, home] = rand.pick([2, 1], [2, 1], [3, 1], [6, 5], [4, 5]);
    const first = breath(says, from, rests, rand.pick(-2, 1, 2, 3)), second = again === says && rand.chance(0.7) ? first.map((d, i) => (i > first.length - 3 ? d + rand.pick(-2, -1, 1, 2) : d)) : breath(again, rests + rand.pick(-1, 1, 2), rand.pick(3, 4, 5), rand.pick(-1, 1, 2));
    const third = breath(climbs, rand.pick(3, 4, 5), rand.pick(5, 6, 7), 2), high = Math.min(10, Math.max(7, ...first, ...second, ...third) + 1), top = climbs.lastIndexOf(Math.max(...climbs.slice(0, -1)), climbs.length - 2);
    third[Math.max(0, top)] = high;
    const last = breath(falls, rand.pick(5, 6, 7), home, 0);
    if (last.length > 1) last[last.length - 2] = late;
    return [[says, first], [again, second], [climbs, third], [falls, last]].flatMap(([long, line]) => line.map((d, i) => [d, long[i]]));
  }, (line) => {
    const all = line.map(([d]) => d), goes = all.slice(1).map((d, i) => d - all[i]), high = Math.max(...all), low = Math.min(...all);
    return -12 * (all.filter((d) => d === high).length - 1) - 12 * Math.max(0, -low) - 3 * Math.max(0, 6 - (high - low)) - 3 * Math.max(0, line.length - 15) - 3 * Math.max(0, 10 - line.length)
      + goes.reduce((sum, by, i) => { const far = Math.abs(by), back = goes[i + 1] ?? 0; return sum + (far === 1 ? 1 : far === 0 ? -3 : far === 2 ? 0.6 : far > 5 ? -6 : by * back < 0 ? 0.5 : -1.5); }, 0)
      - goes.filter((by, i) => i > 2 && [1, 2, 3].every((k) => goes[i - k] === by)).length * 2;
  });
}

/** From the lightest to the darkest. */
const SCALES = ["dorian", "minor", "harmonic", "hijaz", "phrygian"];

/** Who is the light: his instrument, how loud he is when he is near, his octave and his notes (MIDI), and who holds the chords behind him then. */
const LIGHTS = {
  boy: { plays: (strip) => singer("treble", strip), level: 0, octave: 4, range: [53, 84], behind: "choir" },
  violin: { plays: violin, level: 0, octave: 4, range: [57, 93], behind: "choir" },
  guitar: { plays: (strip) => guitar("lead", strip), level: 0, octave: 4, range: [55, 90], behind: "strings" },
  theremin: { plays: theremin, level: 0, octave: 4, range: [53, 88], behind: "choir" },
  horn: { plays: horn, level: 1, octave: 3, range: [41, 77], behind: "strings" },
  choir: { plays: (strip) => choir({ parts: ["soprano", "alto"], singers: 2, vowel: "o", ...strip }), level: 1, octave: 4, range: [53, 84], behind: "strings" },
};

/**
 * `longs`: how many sixteenths a cell may have, never as many as the bar; `each` of its strokes so many at least and at most, and so many of a hundred
 * `under` the palm. `rounds`: after how many bars something happens to it, and `grows`: what.
 */
const BUILDS = {
  machine: {
    bpm: [116, 134], scales: [4, 1, 3], meters: [4, 7 / 2, 4], longs: [11, 13, 15, 17, 19], each: [2, 4], under: 0.5, lights: ["choir", "guitar", "violin"], rounds: [7, 5, 11, 9],
    grows: ["shorter", "bends", "loses", "turns", "loses", "climbs", "longer", "loses"], bare: false, from: 0, far: 0.3, hole: 1, after: 0.09, tail: "first",
    kit: "heavy", rig: "thall", lid: [[0, 1]], heat: [[0, 0.82], [0.4, 0.74], [1, 0.84]], signs: ["one string", "a light, very far", "it wears down", "nothing", "they meet", "as if nothing had been"],
  },
  valley: {
    bpm: [84, 98], scales: [1, 0, 2], meters: [4, 7 / 2, 4], longs: [13, 15, 17, 19, 21], each: [2, 5], under: 0.3, lights: ["boy", "horn", "theremin"], rounds: [5, 7, 4, 9],
    grows: ["gains", "bends", "shorter", "gains", "climbs", "opens", "longer", "gains"], bare: false, from: 0.24, far: 0, hole: 2, after: 0.16, tail: "light",
    kit: "hall", rig: "hollow", lid: [[0, 0.62], [0.5, 1]], heat: [[0, 0.3], [0.24, 0.6], [0.7, 0.82]], signs: ["somebody sings over there", "the ground answers", "it grows heavy", "only he is left", "they meet", "he goes on alone"],
  },
  gathering: {
    bpm: [138, 154], scales: [1, 4, 0], meters: [4, 4, 7 / 2], longs: [9, 10, 11, 13, 15, 17], each: [1, 3], under: 0.45, lights: ["theremin", "choir", "guitar"], rounds: [9, 11, 7, 5],
    grows: ["gains", "gains", "shorter", "gains", "bends", "turns", "gains", "climbs"], bare: true, from: 0, far: 0.18, hole: 1, after: 0.12, tail: "bare",
    kit: "press", rig: "chug", lid: [[0, 0.6], [0.45, 1]], heat: [[0, 0.45], [0.35, 0.68], [0.95, 0.86]], signs: ["single strokes", "they find each other", "it runs", "it holds its breath", "they meet", "single strokes again"],
  },
  descent: {
    bpm: [60, 70], scales: [3, 2, 4], meters: [4], longs: [17, 18, 19, 21, 22], each: [2, 6], under: 0.35, lights: ["violin", "boy", "choir"], rounds: [4, 3, 5, 6],
    grows: ["loses", "bends", "longer", "loses", "opens", "loses", "climbs", "longer"], bare: false, from: 0.06, far: 0.12, hole: 1, after: 0.13, tail: "bare",
    kit: "heavy", rig: "thall", lid: [[0, 1]], heat: [[0, 0.72], [0.5, 0.8], [1, 0.7]], signs: ["it comes down", "down again", "less and less of it", "it does not come", "they meet", "one stroke"],
  },
};
const [WHAT, OF] = [
  "rust pressure bone slow grey fault marrow blind iron deep cold ninth hollow bent sunken vast mute", "gravity orbit meridian engine tide pendulum shaft horizon monolith axis furnace glacier signal hinge abyss lantern",
].map((words) => words.split(" "));

const prime = (n) => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every((d) => n % d);
const triad = (root) => [root, root + 2, root + 4];
const total = (cell) => cell.reduce((sum, s) => sum + s.n, 0);
/**
 * A cell of so many sixteenths: strokes of `n` each, a `fret` that rings or the open string under the palm (`mute`), some pulled up, let down, let fall
 * by an octave, or slid into the next. The first is open. (One without a `fret`, later, is not struck.)
 */
const forged = (rand, long, [least, most], under) => best(60, () => {
  const out = [{ n: Math.min(long, rand.int(least + 1, most + 1)), fret: 0 }];
  for (let left = long - out[0].n; left > 0;) {
    const mute = rand.chance(under), asks = rand.int(least, mute ? Math.max(least, Math.min(3, most - 1)) : most), n = left - asks < least ? left : asks;
    const falls = !mute && n > 2 && rand.chance(0.18), away = !mute && !falls && rand.chance(0.45);
    out.push({ n, fret: away ? rand.pick(1, 1, 3, 6, 8) : 0, mute, bend: falls ? -12 : away && n > 1 ? rand.pick(1, -2, 0, 0) : 0, slide: away && rand.chance(0.25) });
    left -= n;
  }
  return out;
}, (cell) => {
  const soft = cell.filter((s) => s.mute).length / cell.length, kinds = new Set(cell.map((s) => s.n)).size;
  return 2 * Math.min(3, kinds) - 8 * Math.abs(soft - under) - 3 * Math.max(0, 4 - cell.length) + (cell.some((s) => s.bend) ? 1 : 0) + (cell.some((s) => s.fret) ? 1.5 : 0) - 2 * Math.max(0, cell.filter((s) => s.bend === -12).length - 1) - (cell.at(-1).slide ? 1 : 0) - 0.7 * Math.max(0, ...cell.map((s) => s.n - most - 1));
});

/** What may happen to a cell: each gives another one, or nothing where it cannot be done. */
const CHANGES = {
  loses(cell, rand) {
    const able = cell.flatMap((s, i) => (i && s.fret !== undefined ? [i] : []));
    if (able.length < 2) return null;
    const soft = able.filter((i) => cell[i].mute), i = rand.pick(soft.length ? soft : able);
    return cell.with(i, { n: cell[i].n, was: cell[i] });
  },
  gains(cell, rand) {
    const lost = cell.flatMap((s, i) => (s.was ? [i] : []));
    if (lost.length) { const i = rand.pick(lost); return cell.with(i, { ...cell[i].was, n: cell[i].n }); }
    const long = Math.max(...cell.map((s) => (s.slide || s.bend ? 0 : s.n))), i = cell.findLastIndex((s) => s.n === long && !s.slide && !s.bend);
    return long < 3 ? null : cell.toSpliced(i, 1, { ...cell[i], n: long - 2 }, { n: 2, fret: 0, mute: true });
  },
  shorter(cell) {
    const long = Math.max(...cell.map((s) => s.n)), i = cell.findLastIndex((s) => s.n === long);
    return total(cell) < 7 || long < 3 ? null : cell.with(i, { ...cell[i], n: long - 1 });
  },
  longer(cell, rand) { const i = rand.int(0, cell.length - 1); return total(cell) > 22 ? null : cell.with(i, { ...cell[i], n: cell[i].n + 1 }); },
  turns: (cell) => (cell[1].fret === undefined ? null : [...cell.slice(1), cell[0]]),
  bends(cell, rand) { const able = cell.flatMap((s, i) => (s.fret !== undefined && !s.mute && !s.bend && !s.slide && s.n > 1 ? [i] : [])); if (!able.length) return null; const i = rand.pick(able); return cell.with(i, { ...cell[i], bend: rand.pick(1, -2, 0.5) }); },
  climbs(cell, rand) { const able = cell.flatMap((s, i) => (i && s.fret === 0 && !s.mute && !s.bend ? [i] : [])); if (!able.length) return null; const i = rand.pick(able); return cell.with(i, { ...cell[i], fret: rand.pick(1, 3, 6) }); },
  opens(cell) { const i = cell.findIndex((s) => s.mute); return i < 0 ? null : cell.with(i, { ...cell[i], mute: false }); },
};

export default function thall(rand, mood) {
  // ---- What it is: its number says, so that neighbours are strangers ----
  const number = Number(/\/(\d+)$/.exec(rand.seed)?.[1] ?? rand.int(1, 99)), turn = Math.floor((number - 1) / 4), kind = Object.keys(BUILDS)[mod(number - 1, 4)], it = BUILDS[kind];
  const deal = (all, twist = 0) => all[mod(turn + twist * Math.floor(turn / all.length), all.length)];
  const { dark, long, wild } = mood, meter = deal(it.meters), bpm = Math.round(rand.int(...it.bpm) * shade(wild, 0.95, 1.05)), bar16 = 4 * meter;
  const scale = SCALES[Math.max(0, Math.min(4, deal(it.scales, 1) + Math.round((dark - 0.5) * 3.9)))], tonic = ["a#", "a", "g#", "g", "f#"][Math.max(0, Math.min(4, rand.int(1, 3) + Math.round((dark - 0.5) * 2)))];
  const key = `${tonic} ${scale}`, own = readKey(key), rubs = (a, b) => [1, 11].includes(Math.abs(pitch(own, a, 3) - pitch(own, b, 3)) % 12);

  // ---- How long: until all stops, a hole, where they meet, and what is left ----
  const unit = meter === 4 && bpm < 100 ? 1 / 4 : 1 / 2, sung = 32 * unit, seconds = (100 * 3.6 ** long), wanted = (seconds * bpm) / 60 / meter;
  const passes = 2 * sung < 0.34 * wanted ? 2 : 1, { hole } = it, tail = Math.max(3, Math.round(it.after * wanted)), stop = Math.max(12, Math.round(wanted) - hole - passes * sung - tail), home = stop + hole, over = home + passes * sung;
  let bars = over + tail;
  while (!prime(bars)) bars++;

  // ---- The light ----
  const tune = melody(rand.fork("light")), high = Math.max(...tune.map(([d]) => d)), who = deal(it.lights, 2), light = LIGHTS[who];
  /** Notes `[degree, units]` as a line, a unit so many beats: at the end of each breath he takes one. */
  const line = (all, beats) => {
    let at = 0;
    const said = all.map(([degree, n]) => { const from = at; at += n; return { at: q(from * beats), dur: q(n * beats * (at % 8 ? 1 : 3 / 4)), degree, vel: 0.85, means: "sings" }; });
    return seated(phrase(said, at * beats), key, { octave: light.octave }, light.range);
  };
  // Far away he may not have what is sour over a string that never moves; and each time round he remembers it a little otherwise.
  const far = Math.round(it.far * stop), slower = Math.max(1, Math.min(2, Math.round((stop - far) / sung))), clean = (d) => (rubs(d, 1) ? d + 1 : d);
  const remembered = Array.from({ length: Math.ceil((bars - far) / (sung * slower)) }, (_, k) => tune.map(([d, n]) => [clean(k && d !== high && n > 1 && rand.chance(0.3) ? Math.min(high - 1, d + rand.pick(-1, 1)) : d), n])).flat();
  const distant = line(remembered, unit * meter * slower);

  // ---- What it stands on when they meet: a root under each bar, of the tune's long notes, seldom twice the same ----
  const near = line(tune, unit * meter), stands = [1, 2, 3, 4, 5, 6, 7].filter((r) => pitch(own, r + 4, 3) - pitch(own, r, 3) === 7), ground = [];
  for (let b = 0; b < sung; b++) {
    const here = near.events.map((e) => ({ d: e.degree, for: Math.min(e.at + e.dur, (b + 1) * meter) - Math.max(e.at, b * meter) })).filter((x) => x.for > 0);
    const cost = (r) => here.reduce((sum, x) => sum + (triad(r).some((c) => mod(c - x.d, 7) === 0) ? 0 : x.for * (triad(r).some((c) => rubs(c, x.d)) ? 3 : 1)), 0)
      + (r === ground.at(-1) ? 0.9 : 0) + ((b === 0 || b === sung - 1) && r !== 1 ? 1.5 : 0) + [0, 0.5, 0.3, 0.2, 0.5, 0, 0.3][r - 1];
    ground.push(stands.reduce((a, r) => (cost(r) < cost(a) ? r : a)));
  }
  const roots = Array.from({ length: bars }, (_, b) => (b >= home && b < over ? ground[(b - home) % sung] : 1));
  const way = phrase(roots.map((r, b) => ({ at: q(b * meter), dur: q(meter), chord: triad(r), vel: 0.7 })), bars * meter);
  // (The last time he goes higher than ever before.)
  const peak = tune.findIndex(([d]) => d === high), when = tune.slice(0, peak).reduce((sum, [, n]) => sum + n, 0), crown = tune.with(peak, [onto(high + 2, triad(ground[Math.floor(when * unit)]), 1), tune[peak][1]]);
  const met = line(passes === 2 ? [...tune, ...crown] : crown, unit * meter);

  // ---- The string ----
  const struck = [], silent = [], begins = [], cast = rand.fork("cell"), first = forged(cast, cast.pick(it.longs.filter((n) => n % bar16)), it.each, it.under), bare = (cell) => { const last = cell.findLastIndex((s) => !s.mute); return cell.map((s, i) => (i === 0 || i === last ? s : { n: s.n, was: s })); };
  /** The cell round and round from a bar on, for so many bars but for `hush` beats at the end: it sets out on a one, and is cut where the next does. */
  const play = (cell, from, many, hush = 0) => {
    const end = many * bar16 - 4 * hush;
    begins.push(from);
    if (hush) silent.push([(from * bar16) + end, (from + many) * bar16]);
    for (let t = 0, i = 0; t < end; i++) {
      const s = cell[i % cell.length], n = Math.min(s.n, end - t);
      if (s.fret !== undefined) struck.push({ ...s, t: from * bar16 + t, n, slide: s.slide && n === s.n && t + n < end, degree: 1 });
      t += n;
    }
  };
  let cell = it.bare ? bare(first) : first;
  const riffs = Math.round(it.from * stop), turnsAt = rand.int(0, 3);
  for (let b = riffs, k = 0, c = 0; b < stop; k++) {
    const left = stop - b, wants = Math.max(3, Math.round(it.rounds[(k + turnsAt) % 4] * shade(wild, 1.25, 0.8))), many = left - wants < 3 ? left : wants;
    // (Where a silence hits, everybody has it but he who is far off.)
    play(cell, b, many, k && many < left && rand.chance(shade(wild, 0.4, 0.8)) ? rand.pick(1, 1, 2) : 0);
    for (let tries = 0; tries < it.grows.length; tries++) {
      const next = CHANGES[it.grows[c++ % it.grows.length]](cell, rand);
      if (next) { cell = next; break; }
    }
    b += many;
  }
  // Where they meet it is let ring: its strokes are run together, and it goes where the tune goes, by the neck.
  const open = cell.reduce((all, s) => { if (all.length && all.at(-1) < 4) all[all.length - 1] += s.n; else all.push(s.n); return all; }, []), breath = sung / 4;
  for (let b = home; b < over; b += breath) {
    begins.push(b);
    for (let t = 0, i = 0; t < breath * bar16; i++) {
      const to = Math.min(t + open[i % open.length], breath * bar16);
      // (A stroke that lies over a bar line goes on to the next root there.)
      while (t < to) { const n = Math.min(to, (Math.floor(t / bar16) + 1) * bar16) - t, at = b + Math.floor(t / bar16); struck.push({ t: b * bar16 + t, n, fret: 0, degree: roots[at], rings: true }); t += n; }
    }
  }
  struck.forEach((s, i) => { const next = struck[i + 1]; if (s.rings && next?.rings && next.degree !== s.degree) s.slide = true; });
  if (it.tail === "first") play(first, over, bars - over, 1);
  if (it.tail === "bare") play([{ ...first[0], n: 2 * bar16, bend: -2 }], over, bars - over);

  const beats = bars * meter, string = phrase(struck.map(({ t, n, fret, degree, mute, bend, slide, squeals }) => ({
    at: q(t / 4), dur: q(n / 4), degree, semis: fret, vel: mute ? 0.72 : 0.95, ...(mute ? { mute } : { hard: true }), ...(bend && { bend }), ...(slide && { slide }), ...(squeals && { tone: "squeal" }),
  })), beats);
  const low = string.map(({ tone, hard, ...e }) => (e.semis > 12 ? { ...e, semis: 0, bend: 0 } : e));
  // (The sine is only under what rings, or there would be nothing but it.)
  const deep = low.filter((e) => !e.mute && e.dur >= 3 / 4).map(({ slide, ...e }) => e);

  // ---- The nod: a foot wherever the string is struck, a hand that knows nothing of the cell, the snare where it always is ----
  // (What is a drummer's own: a second stroke in every so many bars, how his hand goes, and which plate it is on.)
  const his = rand.fork("drummer"), every = his.pick(2, 3, 4, 5), second = his.pick(meter === 4 ? [3, 6, 11, 13, 14, 15] : [3, 5, 11, 12, 13]), hand = his.pick("x---", "x---", "x-x-", "x--x--x-", "x---x-x-", "x-----x-"), plates = his.shuffle(["hat", "ride", "china", "bell"]), stays = his.pick(7, 9, 11, 13);
  const beaten = [], hushed = (t) => silent.some(([a, b]) => t >= a && t < b) || (t >= stop * bar16 && t < home * bar16), feet = new Set(struck.map((s) => s.t)), ghosts = shade(wild, 0.02, 0.15);
  const hit = (t, name, vel) => beaten.push({ at: q(t / 4), dur: q(1 / 4), hit: name, vel });
  const [snares, hands] = [riffs + 0.1 * stop, riffs + 0.2 * stop].map(Math.round);
  for (const s of struck) hit(s.t, "kick", s.mute ? 0.72 : 0.95);
  for (const b of begins) hit(b * bar16, "crash", 1);
  for (let t = riffs * bar16; t < over * bar16; t++) {
    const at = Math.floor(t / bar16), pos = t % bar16, together = at >= home;
    if (hushed(t)) continue;
    if (at >= snares && (pos === 8 || (pos === second && at % every === every - 1))) hit(t, "snare", pos === 8 ? 1 : 0.86);
    else if (at >= hands && t % 2 && !feet.has(t) && rand.chance(ghosts)) hit(t, "snare", 0.28);
    // (A quarter is a quarter, also where a bar has three and a half; and every so many bars the hand goes to another plate.)
    if (at >= hands && (together ? t % 4 === 0 : hand[t % hand.length] === "x") && !(pos === 0 && begins.includes(at))) hit(t, together ? (t % 8 ? "ride" : "crash") : plates[Math.floor(at / stays) % 4], together ? 0.7 : t % 8 ? 0.55 : 0.75);
  }
  ["tom", "tom", "floor", "floor"].forEach((name, k) => hit(home * bar16 - 4 + k, name, 0.7 + 0.08 * k));

  // ---- What lies about it ----
  const held = [], rounds = rand.shuffle([5, 7, 9, 11, 13]);
  for (let b = 0, i = 0; b < stop; i++) { const n = Math.min(rounds[i % 5], stop - b); held.push({ at: q(b * meter), dur: q(n * meter), degree: i % 2 ? 8 : 1, vel: 0.7, means: "breathes" }); b += n; }
  const fog = phrase(held, stop * meter).curve({ bright: [-0.9, -0.3, -0.7, 0.2, -0.2, 0.9] });
  const wall = phrase(roots.slice(home, over).flatMap((r, b) => [r, r + 4, r + 7].map((degree) => ({ at: q(b * meter), dur: q(meter), degree, vel: 0.8 }))), (over - home) * meter);
  const cries = begins.filter((b, k) => k % 3 === 2 && b > 0.3 * stop && b < stop - 3 && wild > 0.15).map((b, k) => [b * meter, [4, 7, 5][k % 3]]);
  const beast = phrase([...cries, [home * meter, Math.floor(2 * meter)]].map(([a, n]) => ({ at: q(a), dur: q(n), degree: 1, vel: 0.9, means: "rages" })), beats);
  const quakes = phrase([riffs, ...(it.tail === "light" ? [] : [over]), home].toSorted((a, b) => a - b).map((b) => ({ at: q(b * meter), dur: q(4), hit: "boom", vel: b === home ? 1 : 0.7 })), beats);

  // ---- The arcs ----
  const cut = (all, from, to) => arc(from, to, all.slice(from * meter, to * meter)), leaves = it.tail === "light" ? bars : Math.min(bars, over + 2);
  const lanes = {
    // (He is cut short by nobody: his last note goes on into the hole.)
    [who]: [arc(far, stop + hole / 2, distant.take((stop + hole / 2 - far) * meter)), arc(home, over, met), arc(over, leaves, distant.take((leaves - over) * meter))],
    riff: [arc(0, bars, string)], bass: [arc(0, bars, low)], sub: [arc(0, bars, deep)], drums: [arc(0, bars, phrase(beaten.sort((a, b) => a.at - b.at), beats))],
    fog: [cut(fog, Math.round(0.08 * stop), stop)], wall: [arc(home, over, wall)], [light.behind]: [cut(way, home, Math.min(bars, over + 1))], beast: [arc(0, bars, beast)], quake: [arc(0, bars, quakes)],
  };

  // ---- Where they stand: the string nowhere, he in a hall without an end ----
  const dry = { room: -60, echo: -60, endless: -60 }, duck = (much) => ({ by: "kick", under: 120, much }), quiet = kind === "descent" || kind === "valley" ? 2 : 0;
  const behind = { choir: () => choir({ singers: 2, level: -13, octave: 3, room: -60, endless: -4 }), strings: () => strings("viola", { players: 6, level: -13, octave: 3, room: -60, endless: -4 }) };
  const players = {
    [who]: light.plays({ level: light.level, octave: light.octave, room: -60, echo: -18, endless: -8 }),
    riff: guitar(it.rig, { level: -3, octave: 1, ...dry, duck: duck(0.6) }), bass: bass({ level: -4, octave: 1, grit: shade(wild, 0.3, 0.8), ...dry, duck: duck(0.5) }), sub: sub808({ level: -6, octave: 1, drive: 1.3, ring: 2.5, grit: 0.2, ...dry, duck: duck(0.5) }),
    drums: drums(it.kit, { level: -4, room: -24, echo: -60 }), wall: guitar("wall", { level: -12, octave: 2, room: -12, echo: -60, duck: duck(0.6) }),
    fog: deal([() => haze("dark", { level: -14, octave: 3, attack: 2.5, release: 4, room: -60, endless: -6 }), () => monks({ level: -14, octave: 2, singers: 2, undertone: false, vowel: "a", room: -60, endless: -5 }), () => strings("cello", { players: 4, level: -14, octave: 3, room: -60, endless: -5 })])(),
    [light.behind]: behind[light.behind](), beast: scream("growl", { level: -9, octave: 2, room: -14, echo: -60, endless: -14 }), quake: sweeps({ level: -8, room: -16, echo: -60, endless: -12 }),
  };
  const away = shade(dark, 0, 3), after = Math.min(bars, over + 1);
  const moves = {
    [who]: {
      level: [[0, light.level - 9 + quiet], [stop - 1, light.level - 6 + quiet], [stop + hole / 2, light.level - 3], [home, light.level + 1], [over, light.level + 1], [bars, light.level - 9]],
      endless: [[0, 3 + away], [stop - 1, 1 + away], [home, -12], [over, -10], [bars, 5 + away]],
    },
    // It is dry until it is struck for the last time: that stroke goes into the hall, and is what one hears while nobody plays.
    riff: { endless: [[stop - 1, -60], [stop, -8], [home, -15], [over, -15], [after, -60]], level: [[stop, -3], [home, -3.5], [over, -3.5], [after, -3]] },
    drums: { level: [[stop, -4], [home, -5.5], [over, -5.5], [after, -4]] },
    fog: { level: [[0, -17], [0.8 * stop, -12], [stop, -11]] },
  };
  const top = shade(dark, 1.04, 0.88), lid = [...it.lid.map(([x, y]) => [x * stop, y]), [home - 0.25, 1], [home, 1.1]].map(([b, y]) => [b, Math.min(1, y * top)]);
  const heat = [...it.heat.map(([x, y]) => [x * (stop - 1), y]), [stop, 0.3], [home - 0.25, 0.3], [home, 1], [over - 0.1, 1], [over, it.tail === "light" ? 0.35 : 0.65], [bars, it.tail === "first" ? 0.65 : 0.35]];
  const marks = [0, Math.round(0.34 * stop), Math.round(0.67 * stop), stop, home, over].map((b, i) => [b, it.signs[i]]);
  return song({
    title: `${rand.pick(WHAT)} ${rand.pick(OF)}`, kind, bpm, meter, key, players, master: { loud: 0.5, top: 0 },
    desk: {
      room: room({ seconds: 1.8, size: 1, dark: 0.35, over: 150 }), endless: room({ seconds: shade(dark, 9, 14), size: 3.2, dark: shade(dark, 0.2, 0.5), over: 400, under: 3500 }),
      echo: echo({ beats: 3 / 2, again: 0.45, into: { endless: -10 } }),
    },
  }, () => sail({ bars, meter, heat, over: way, lanes, moves, marks, sweeps: { riff: lid, bass: lid } }));
}
