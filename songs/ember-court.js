// A little falling song, handed from the hand that plucks it to the last voice in the gallery.
// The organ remembers its bass all the way through. Only when the court is full again for
// one instant does anyone sing the beginning up an octave, and finish the line unbroken.
import { against, along, arc, echo, hits, inBars, join, phrase, q, readKey, rest, room, sail, shade, song } from "../music/index.js";
import { lined, phrased, stepped } from "../music/counterpoint.js";
import { choir, drums, harp, harpsichord, lute, ney, organ, oud, pad, recorder, sub808, viola } from "../players/index.js";

const meter = 3, { notes } = inBars(meter);
const mod = (x, n) => ((x % n) + n) % n;
const at = (scale, d) => scale[mod(d - 1, 7)] + 12 * Math.floor((d - 1) / 7);
const pitchClass = (scale, d) => mod(at(scale, d), 12);
const rub = (scale, a, b) => Math.abs(mod(at(scale, a) - at(scale, b) + 6, 12) - 6) === 1;

// Six ways to leave the tonic, six ways to lean back. Read the same square
// on the slant for the metre, so neither the steps nor the stresses of the
// question repeat in thirty-six seals. Durations here count half beats.
const feet = [[3, 1, 2], [1, 1, 4], [2, 2, 2], [4, 1, 1], [1, 3, 2], [2, 1, 3]];
const sing = (degrees, foot) => notes(degrees.map((d, i) => `${d}:${foot[i]}/2`).join(" "));
const triad = (root, scale) => [1, 2, 3, 4, 5, 6, 7, 8].filter((d) => {
  const step = mod(d - root, 7);
  return step === 0 || step === 2 || (step === 4 && mod(at(scale, d) - at(scale, root), 12) === 7);
});

// A sweep across the chord, a turn on two notes, or a step through
// the space between them. Prefer to begin where the last breath ended.
function sweep(rand, chord, from, foot) {
  const figures = [];
  for (const a of chord) for (const b of chord) {
    if (a === b || Math.abs(b - a) > 4) continue;
    figures.push([a, b, a]);
    if (foot[1] === 1 && Math.abs(b - a) <= 3) figures.push([a, a + Math.sign(b - a), b]);
    for (const c of chord) if ((c - b) * (b - a) > 0 && Math.abs(c - b) <= 3) figures.push([a, b, c]);
  }
  const near = figures.filter(([a]) => Math.abs(a - from) <= 2);
  return rand.pick([...figures, ...near, ...near]);
}

function songbook(rand, n, period, scale) {
  const seal = mod((n - 1) * 5, 36), i = seal % 6, j = Math.floor(seal / 6);
  const roots = [1, [6, 4, 3, 5, 4, 6][j]];
  while (roots.length < period - 3) {
    const up = rand.pick([4, 3, 6].filter((r) => r !== roots.at(-1)));
    roots.push(up, rand.pick(1, 5));
  }
  roots.push(rand.pick(4, 6), 5, 1);
  const chords = roots.map((r) => triad(r, scale));
  const [low, third, fifth, top] = chords[0];
  const head = [[fifth, 4, third], [third, fifth, top], [low, third, fifth], [fifth, third, low], [top, fifth, third], [third, low, fifth]][i];
  const lean = chords[1], high = lean.at(-1);
  const back = [lean.includes(3) ? [1, 3] : [6, 8], [6, 4], [high, lean.at(-2)], [lean[0], lean[1]], [4, 6], [high, 6]][j];
  const foot = feet[mod(2 * j - i, 6)];
  const air = [sing(head, foot), sing(back, j < 3 ? [4, 2] : [2, 4])];
  let from = back[1];
  for (let bar = 2; bar < period - 3; bar += 2) {
    const beat = bar === 2 ? feet[[2, 0, 0, 2, 0, 1][j]] : rand.pick(foot, ...feet);
    const rise = sweep(rand, chords[bar], from, beat), close = chords[bar + 1];
    air.push(sing(rise, beat));
    if (bar === 2 && j === 2) {
      from = close[0];
      air.push(notes`${from}:2 -`);
    } else if (rand.chance(0.24)) {
      from = close[0];
      air.push(notes`${from}:3`);
    } else {
      const a = rand.pick(close);
      from = rand.pick(close.filter((b) => b !== a && Math.abs(b - a) <= 4));
      air.push(sing([a, from], rand.pick([4, 2], [2, 4], [3, 3])));
    }
  }
  // The octave outlasts its bass: a fourth over V, falling to the third.
  const prepare = rand.pick(chords.at(-3).filter((d) => d >= 4 && d < 8));
  const hold = rand.pick(1, 1.5), lead = chords.at(-2)[0];
  air.push(notes`${prepare}:${hold} 8:${4 - hold} 7`, rand.pick(notes`5:1/2 ${lead}:1/2 1:3`, notes`${lead} 1:3`, notes`5:1/2 7,:1/2 1:3`));
  return { roots, tune: join(air) };
}

// Take the third or fifth away if the tune is holding its neighbour. A narrow
// fifth over a half-flat second is left to the ney, not laid on the keys.
function harmony(roots, tune, scale) {
  return roots.map((r, i) => {
    const held = tune.events.filter((e) => e.at >= i * meter && e.at < (i + 1) * meter && e.dur >= 1);
    const clear = (d) => held.every((e) => !rub(scale, d, e.degree));
    const third = r + 2, fifth = r + 4;
    return [r, ...(clear(third) ? [third] : []), ...(at(scale, fifth) - at(scale, r) === 7 && clear(fifth) ? [fifth] : [])];
  });
}

// Each new owner knows the notes the last one forgot. A grace takes its time
// from the note it leans on, never from the downbeat after it.
function handed(rand, book, turn, crown, missing, wild) {
  const { tune, roots } = book, high = turn === crown, broken = turn === crown - 1;
  const lost = new Set(), line = [];
  for (const [i, e] of lined(tune).entries()) {
    const { at, long, degree } = e, bar = Math.floor(at / meter);
    if (high && bar === 0) {
      if (!at) line.push({ at, long: 3, degree: 12 });
      continue;
    }
    if (broken && bar === roots.length - 1) continue;
    if (bar < roots.length - 1 && !high && !missing.has(i) && (bar >= 2 || turn) && at > 0 && rand.chance(broken ? 0.5 : 0.24 - 0.18 * wild)) {
      lost.add(i);
      continue;
    }
    const d = high && bar === 1 ? degree + (degree <= 3 ? 7 : 0) : degree;
    if (turn && !high && bar < roots.length - 1 && long >= 1.5 && rand.chance(0.12 + 0.55 * wild)) {
      const by = rand.pick(1, -1);
      line.push({ at, degree: d, long: long - 0.5 }, { at: at + long - 0.5, degree: d + by, long: 0.5 });
    } else line.push({ at, long, degree: d });
  }
  return { lost, tune: phrased(line, tune.len) };
}

// Look for contrary motion on the nearest keyboard. Give the notes their own
// intonation back before admitting them to the duet.
function answer(rand, tune, chords, scale, wild) {
  const keys = scale.map(Math.round), midi = (d) => 60 + at(keys, d);
  const upper = lined(tune).map((e) => ({ ...e, midi: midi(e.degree) }));
  const bass = chords.map(([r], i) => ({ at: i * meter, long: meter, midi: midi(r) - 24 }));
  const rhythm = chords.flatMap((_, i) => {
    const at = i * meter;
    if (!i) return [{ at: 1.5, long: 1.5 }];
    if (i === chords.length - 1) return [{ at, long: 2 }];
    return rand.chance(wild) ? [{ at, long: 1 }, { at: at + 1, long: 1.5 }, { at: at + 2.5, long: 0.5 }] : [{ at, long: 2 }, { at: at + 2, long: 1 }];
  });
  const part = against(rand, [upper, bass], rhythm, {
    scale: Array.from({ length: 12 }, (_, i) => midi(i - 6)), from: 55, low: 49, high: 64,
    chord: (t) => chords[Math.floor(t / meter)].map((d) => pitchClass(keys, d)),
    higher: [upper], lower: [bass], holds: true, width: 9,
  });
  const heard = part.map((e) => ({ ...e, degree: stepped(e.midi, keys, 60).degree })).filter((e) => {
    if (e.long < 1) return true;
    const near = (n) => Math.min(n.at + n.long, e.at + e.long) - Math.max(n.at, e.at) >= 1;
    return !upper.some((n) => near(n) && rub(scale, n.degree, e.degree)) && !chords[Math.floor(e.at / meter)].some((d) => rub(scale, d, e.degree));
  });
  return phrased(heard, tune.len).means("sings");
}

// The bass walks in three. Its lifts come every fifth bar, its left hand's
// extra stroke every seventh. When the chair is empty it misses a whole step.
function foundation(rand, chords, start, broken, wild) {
  return join(chords.map((chord, i) => {
    if (broken && i === chords.length - 1) return rest(meter);
    const root = chord[0], bass = root > 5 ? root - 7 : root, bar = start + i;
    if (bar % 5 === 4) return notes(`${bass}:2 -:1/2 ${bass}:1/2`);
    if (bar % 7 === 2 || rand.chance(0.45 * wild)) return notes(`${bass}:3/2 ${chord.at(-1)}:1/2 ${bass}:1`);
    return notes(`${bass}:3`);
  }));
}

// Strings go over the changing chords in a round of their own. Their last
// pluck anticipates the next by an eighth, whatever the length of the song.
function sparks(rand, chords, wild) {
  const path = rand.pick([0, 1, 2, 1, 0], [2, 1, 0, 1, 2, 1, 0], [0, 2, 1, 2, 0, 1, 2, 1, 0]);
  return join(chords.map((chord, i) => {
    const touch = (n) => chord[path[(i + n) % path.length] % chord.length];
    if (i % 11 === 7) return rest(3);
    if (rand.chance(wild)) return notes(`-:1/2 ${touch(0)}:1/2 ${touch(2)}:1/2 ${touch(1)}:1/2 -:1/2 ${touch(3)}:1/2`);
    return notes(`- ${touch(0)}:3/2 ${touch(1)}:1/2`);
  }));
}

const heart = (wild, march) => join(Array.from({ length: 13 }, (_, i) => {
  const davul = i === 12 ? "X-----x--x--" : march ? "X-------x---" : "X--o--------";
  const frame = i % 5 === 3 ? "-----x---o-o" : wild > 0.6 ? "------o---x-" : "------------";
  return hits({ davul, frame });
}));

function court(east, dark, wild) {
  const near = { octave: 4, level: -2, room: -12, echo: -19 };
  const wind = { ...near, pan: 0.14, room: -9, echo: -13 };
  return {
    organ: organ(dark > 0.65 ? "flute" : "principal", { octave: 3, level: -10, room: -12 }),
    lute: lute({ ...near, pan: -0.2 }), oud: oud({ ...near, pan: -0.12 }), harp: harp({ ...near, pan: 0.22 }),
    keys: harpsichord({ ...near, pan: -0.18 }), viol: viola({ ...near, pan: -0.08 }),
    recorder: recorder(wind), ney: ney(wind),
    // A held vowel rings much harder on some pitches. Press the voices alone,
    // before the fader and the gallery, so the quieter syllables still carry.
    choir: choir({ parts: ["alto", "soprano"], singers: 3, octave: 4, press: 1, level: -2.5, vowel: east ? "a" : "e", room: -7 }),
    mist: pad({ open: shade(dark, 1900, 520), attack: 1.3, release: 0.8, level: -15, room: -8 }),
    sub: sub808({ octave: 1, level: -12, ring: 3.5, drive: shade(wild, 1, 2.8), grit: 0.14, cut: 28, duck: 0.45 }),
    heart: drums("hand", { level: -7, room: -14 }),
  };
}

export default function emberCourt(rand, mood) {
  const { dark, long, wild } = mood, n = Number(rand.seed.split("/").at(-1)) || rand.int(1, 144);
  const east = n % 2 === 0, march = rand.chance(0.45), period = [7, 9, 11][n % 3];
  const mode = east ? dark > 0.6 ? "bayati" : rand.fork("mode").pick("husayni", "rast") : dark > 0.55 ? "minor" : rand.fork("mode").pick("dorian", "mixolydian");
  const key = `${rand.pick("d", "eb", "e", "f")} ${mode}`, { tonic, scale } = readKey(key);
  const bpm = march ? rand.int(94, 103) : rand.int(81, 92), minutes = long < 0.5 ? shade(2 * long, 1.7, 2.95) : shade(2 * long - 1, 2.95, 5.9);
  const rounds = Math.max(4, Math.round((minutes * bpm / meter - 3) / period));
  const end = rounds * period, bars = end + [2, 3, 4, 5, 6, 7].find((k) => [2, 3, 5].every((p) => (end + k) % p));
  const book = songbook(rand.fork("the seal"), n, period, scale), crown = Math.min(rounds - 2, Math.round(rounds * rand.pick(0.55, 0.68, 0.78)));
  const peak = crown * period, silence = peak - 1, fall = peak + period;
  const heat = [[0, 0.24], [period, 0.46], [peak - period, 0.74], [silence, 0.28], [peak, 1], [fall, 0.98], [end - 1, 0.42], [bars, 0.18]];
  const procession = east ? ["oud", "ney", "harp", "viol", "recorder", "keys", "lute"] : ["lute", "viol", "keys", "recorder", "harp", "ney", "oud"];
  const first = rand.int(0, 2), circle = [...procession.slice(first), ...procession.slice(0, first)];
  const players = court(east, dark, wild), lanes = Object.fromEntries(Object.keys(players).map((name) => [name, []]));
  const all = [], ground = [];
  let missing = new Set();
  for (let turn = 0; turn < rounds; turn++) {
    const here = rand.fork(`telling/${turn}`), start = turn * period, stop = start + period;
    const high = turn === crown, broken = turn === crown - 1, last = turn === rounds - 1;
    const reach = along(heat, start + period / 2), restless = 0.65 * wild + 0.35 * reach;
    const { tune, lost } = handed(here, book, turn, crown, missing, restless);
    missing = lost;
    const chords = harmony(book.roots, tune, scale);
    all.push(...chords);
    ground.push(foundation(here, chords, start, broken, restless));
    const step = turn > crown ? rounds - 1 - turn : turn;
    const who = high ? "choir" : circle[step % circle.length];
    const sung = tune.means(high ? "sings" : broken ? "aches" : "speaks");
    const heard = high ? sung.curve({ open: [0.9, 0.25, 0.75, -0.2], apart: [-0.9, -0.4, 0.4] }) : sung;
    const voice = dark > 0.7 && !high && ["lute", "oud", "harp", "keys"].includes(who) ? heard.octave(-1) : heard;
    const enter = turn ? 0 : 0.25;
    lanes[who].push(arc(start, stop, () => voice.skip(enter).late(enter).loud(last ? 0.78 : 1.12)));
    if (turn && !broken && !last && (high || turn === 1 || here.chance(0.25 + 0.65 * restless))) {
      const other = who === "viol" ? "keys" : "viol";
      lanes[other].push(arc(start, stop, answer(here, tune, chords, scale, restless).loud(high ? 0.9 : 0.68)));
    }
  }
  const bass = join(ground, notes(`1:${(bars - end) * meter}`)).curve({ force: [-0.7, -0.2, 0.1, -0.2, 0.45, -0.8] });
  lanes.organ.push(arc(0, bars, bass));
  const way = phrase([...all, [1, 3, 5]].map((chord, i) => ({ at: q(i * meter), dur: q(i === end ? (bars - end) * meter : meter), vel: 0.68, chord })), bars * meter);
  const backing = (who, from, to, line) => lanes[who].push(arc(from, to, () => line.slice(from * meter, to * meter)));
  const veil = way.curve({ bright: [-0.85, 0.2, -0.5, 0.8, 0], force: [-0.55, 0.35, -0.3] });
  backing("mist", 2.5, silence, veil);
  backing("mist", peak, end - 1.5, veil);
  const below = way.roots().map((e) => ({ ...e, degree: e.degree === 1 && tonic < 4 ? 8 : e.degree }));
  backing("sub", peak - period + 1, silence, below);
  backing("sub", peak, fall + 0.5, below);
  const pulse = heart(wild, march);
  lanes.heart.push(arc(peak - period + 2.5, silence, pulse.loud(0.72)), arc(peak, fall + 1.5, pulse));
  const thread = sparks(rand.fork("filigree"), all, wild);
  for (const [from, to] of [[period + 0.5, silence], [peak, end - 2]]) {
    const hand = east ? "lute" : "oud";
    const free = thread.filter((e) => !lanes[hand].some((a) => e.at >= a.from * meter && e.at < a.to * meter));
    backing(hand, from, to, free.loud(0.56));
  }
  const coal = notes`5:1/2 3:1/2 5:1/2 1:3`.fast(1.5 / (bars - end)).loud(0.65);
  lanes.harp.push(arc(end - 0.5, bars - 0.5, () => coal));
  return song({
    title: `${rand.pick("Ashes", "The seal", "An oath", "The last lamp", "Salt", "A ring", "One glove", "The falconer", "Bread", "The empty chair", "A letter", "The cupbearer")} ${rand.pick("of the heir", "at the threshold", "in the orchard", "under the snow", "on the stair", "by the well", "in the long gallery", "after the feast", "beyond the river", "in the mint", "before dawn")}`,
    kind: east ? "the eastern gate" : "winter court", key, tuning: east ? null : "meantone", meter, bpm, players,
    desk: { room: room({ seconds: shade(dark, 3.2, 7.5), size: march ? 1.75 : 2.6, dark: shade(dark, 0.28, 0.74), over: 145 }),
      echo: echo({ beats: east ? 5 / 4 : 3 / 4, again: shade(wild, 0.22, 0.49), dark: 0.57, into: "room" }) },
    master: { loud: 0.2, top: -2 },
  }, () => sail({
    bars, meter, heat, over: way, lanes,
    moves: {
      organ: { level: [[silence, -10], [peak, -13], [fall, -10]], room: [[0, -16], [silence, -6], [peak, -13], [bars, -4]] },
      choir: { level: [[peak, -2.5], [peak + 1, -2], [fall, -3.5]] },
      echo: { level: [[0, -3], [silence, -15], [peak, -6], [bars, -1]] },
    },
    sweeps: { mist: [[0, 0.35], [peak, 1], [bars, 0.32]] },
    marks: [[0, "the empty chair"], [period, "a second witness"], [silence, "the missing bar"], [peak, "the court stands"], [fall, "the gates close"], [end, "one coal"]],
  }));
}
