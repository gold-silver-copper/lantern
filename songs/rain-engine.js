// A song passed from tooth to tooth. Listen for the two quick drops and the long one:
// first they travel across the roof, then the floor sings them, then somebody in the room.
import { along, arc, echo, hits, join, phrase, q, room, sail, shade, song } from "../music/index.js";
import { bell, bonang, drums, marimba, pluck, reese, saron, vibraphone, voice } from "../players/index.js";

const meter = 7 / 2;

// Two bars to a line, counted in eighths. The catch jumps away and comes one
// step back. Keep its rhythm and intervals when it returns higher up the ladder.
function songbird(r, minor) {
  const scale = minor ? [1, 3, 4, 5, 7, 8] : [1, 2, 3, 5, 6, 8];
  const falling = r.chance(0.4), foot = r.int(0, 1), span = r.int(2, 3);
  const from = falling ? foot + span : foot, to = falling ? foot : foot + span;
  const turn = to + (falling ? 1 : -1), lift = r.int(1, 5 - foot - span);
  const catchAt = r.int(1, 4), linger = r.int(1, Math.min(2, 5 - catchAt));
  const hook = (up) => [[0, scale[from + up]], [catchAt, scale[to + up]], [catchAt + linger, scale[turn + up]]];
  const land = r.int(6, 8), answer = r.pick([1, 2, 3].filter((x) => x !== turn));
  const ask = [...hook(0), [land, scale[answer]], [r.int(land + 2, 12), scale[r.pick(answer - 1, answer + 1)]]];
  // The answer hangs on the octave. Only the second climb clears it.
  const high = r.int(3, 4), back = r.int(2, 3), last = r.pick([1, 2, 4].filter((x) => x !== back));
  const wait = [[0, scale[high]], [r.int(1, 3), 8], [r.int(4, 6), scale[4]], [r.int(7, 8), scale[back]], [r.int(9, 11), scale[last]]];
  const ledge = turn + lift === 3 ? 2 : 3;
  const rise = [...hook(lift), [land, scale[ledge]], [land + 1, scale[r.int(4, 5)]], [r.int(land + 2, 11), 10]];
  const steps = r.shuffle([1, 1, 1, 2, 2]), way = [8, scale[4], 5, scale[2], scale[1], 1];
  if (r.chance(0.5)) [way[2], way[3]] = [way[3], way[2]];
  let at = 0;
  const home = way.map((degree, i) => { const note = [at, degree]; at += steps[i] ?? 0; return note; });
  return { ask, wait, rise, home, scale };
}

// Leave room for a breath at the comma, none at the top of the climb.
function sung({ ask, wait, rise, home }) {
  const say = (line, breath) => phrase(line.map(([at, degree], i) => ({
    at: q(at / 2), degree, vel: degree === 10 ? 1 : i === 1 ? 0.77 : 0.9,
    dur: q(((line[i + 1]?.[0] ?? (14 - breath)) - at) / 2),
  })), 7);
  return join(say(ask, 0.5), say(wait, 1), say(rise, 0), say(home, 0.5)).curve({
    open: [-0.45, 0, 0.16, -0.28, 0, 0.3, 0.87, 0.42, -0.5], air: [0.36, 0, 0.27, -0.3, 0.5],
    force: [-0.3, 0, 0.12, -0.22, 0, 0.23, 0.42, 0.12, -0.48],
  });
}

function course(r, long) {
  const n = Math.round(long <= 0.5 ? shade(2 * long, 53, 91) : shade(2 * long - 1, 91, 181));
  const bars = n + 2 * r.int(-2, 2) + (n % 2 ? 0 : 1);
  const flood = r.chance(0.5), sing = Math.floor(bars * (flood ? 0.6 : 0.71));
  const throb = Math.floor(sing * r.between(0.28, 0.43)), ridge = Math.floor(sing * 0.65);
  const clear = sing - (flood ? 3 : 6), after = sing + 8, ebb = Math.floor((after + bars) / 2);
  const heat = [[0, 0.16], [throb, 0.52], [ridge, flood ? 0.68 : 0.97], [clear, 0.42], [sing - 1, 0.22],
    [sing, 1], [after, 1], [after + 1, flood ? 0.95 : 0.61], [ebb, flood ? 0.84 : 0.37], [bars, 0.12]];
  return { bars, throb, ridge, clear, sing, after, ebb, heat, flood };
}

// Tie a bright thread through the wheels. A stroke goes to the wheel whose next tooth
// is nearest. As the bass learns the words, more of the syllables come through.
function thread(r, path, bird) {
  const { throb, ridge, sing, after, bars } = path, { ask, wait, home } = bird;
  const drops = new Map(), roots = [];
  function line(bar, words, stretch, hear, low) {
    const end = (bar + 2 * stretch) * 14;
    for (const [i, [at, degree]] of words.entries()) {
      const tick = bar * 14 + at * 2 * stretch;
      if (hear.includes(i)) drops.set(tick, degree);
      if (low.includes(i)) roots.push({ tick, degree, end });
    }
  }
  for (let bar = 0; bar + 4 <= sing - 8;) {
    const far = bar < throb, middle = bar < ridge, words = far || r.chance(0.57) ? ask : r.pick(wait, home);
    const stretch = middle ? 2 : 1;
    line(bar, words, stretch, far ? [0, 1, 2] : middle ? [0, 1, 2, 4] : [0, 1, 2, 3, 4], far ? [] : middle ? [0, 4] : [0, 2, 4]);
    bar += 2 * stretch + r.pick(1, 3, 5);
  }
  // First the whole question in the bass, then in half the time, almost alone.
  line(sing - 8, ask, 2, [0, 3, 4], [0, 1, 2, 3, 4]);
  line(sing - 4, ask, 1, [0, 1, 2], [0, 1, 2, 3, 4]);
  line(sing - 2, wait, 1, [0, 1], [0, 2]);
  for (const [i, degree] of [ask[0][1], 5, 1, 5, ask[0][1], 8, 5, 1].entries()) {
    roots.push({ tick: (sing + i) * 14, degree, end: (sing + i + 1) * 14 });
  }
  for (let bar = after; bar + 4 <= bars - 4; bar += r.pick(5, 7)) {
    line(bar, r.pick(ask, home), 2, [1, 2, 3, 4], [0, 3]);
  }
  line(bars - 4, home, 2, [0, 1, 2, 3, 4, 5], [0, 5]);
  const bass = phrase(roots.map(({ tick, degree, end }, i) => {
    const next = roots[i + 1]?.tick ?? bars * 14, to = Math.min(next, end);
    const held = tick < (sing - 1) * 14 && next === to;
    return { at: q(tick / 4), degree, dur: q((to - tick - (held ? 0 : 1)) / 4), vel: 0.84, slide: held };
  }), bars * meter).curve({ bright: [-0.65, -0.22, 0.33, 0.02, -0.6], force: [-0.35, 0, 0.12, -0.12, -0.5] });
  return { drops, bass };
}

// Four rims, each with a wide space for a thumb. Their phases go on through rests.
function wheels(r, path, bird, drops, wild) {
  const { bars, throb, clear, sing, after, ebb, flood, heat } = path;
  const rims = r.shuffle([[5, [0, 3]], [7, [0, 2, 5]], [11, [0, 3, 6, 8]], [13, [0, 4, 6, 9, 11]]]);
  const starts = [0, r.int(1, 3), throb - 2, throb + 1], ends = [bars, bars - 1, ebb + 1, ebb];
  const wheels = rims.map(([size, teeth], i) => {
    const offset = r.int(0, size - 1), step = i === 0 || r.chance(wild * 0.6) ? 1 : 2;
    const beads = teeth.map((_, j) => j === 0 ? 1 : r.pick(...bird.scale.slice(0, 5)));
    const taps = new Map();
    for (let t = offset; t < 14 * bars; t += step) {
      const at = t / 14, turn = (t - offset) / step, tooth = teeth.indexOf(turn % size);
      if (tooth < 0 || at < starts[i] || at >= ends[i]) continue;
      if (at >= clear + i / 2 && at < sing || at >= sing && at < after && i > 0) continue;
      if (!flood && at >= after && i === 3) continue;
      const hot = along(heat, at), first = tooth === 0;
      if (!first && !r.chance((0.22 + 0.56 * hot) * (0.6 + wild))) continue;
      const shift = Math.floor(turn / (size * (5 + 2 * i)));
      const degree = beads[(tooth + shift) % beads.length];
      taps.set(t, { degree, vel: (first ? 0.55 : 0.32) + hot * 0.13 });
    }
    return taps;
  });
  for (const [tick, degree] of drops) {
    let who = 0, near = Infinity;
    for (const [i, taps] of wheels.entries()) {
      if (tick < starts[i] * 14 || tick >= ends[i] * 14) continue;
      for (let d = 0; d <= 3; d++) if (taps.has(tick + d) && d < near) { near = d; who = i; }
    }
    for (const taps of wheels) { taps.delete(tick); taps.delete(tick + 1); }
    if (near < Infinity) wheels[who].delete(tick + near);
    wheels[who].set(tick, { degree, vel: 1 });
  }
  // All four hammers come down with the bass on the singer's last tonic.
  const cadence = (after - 1) * 14;
  for (const taps of wheels) {
    for (let t = cadence - 2; t < cadence + 5; t++) taps.delete(t);
    taps.set(cadence, { degree: 1, vel: 1 });
  }
  return wheels.map((taps) => {
    const notes = [...taps].sort(([a], [b]) => a - b);
    return phrase(notes.map(([t, e], i) => ({ ...e, at: q(t / 4), dur: q(Math.min(e.vel === 1 ? 5 : 2, (notes[i + 1]?.[0] ?? bars * 14) - t) / 4) })), bars * meter);
  });
}

// The long step belongs at the front, between the two short steps, or at the back.
// The heel never forgets which. A second hand goes round in eleven eighths against it.
function dance(r, path, wild) {
  const { throb, ridge, clear, sing, after, ebb, flood } = path;
  const [a, b] = r.pick([3, 5], [2, 5], [2, 4]);
  const heel = join(Array.from({ length: 5 }, (_, i) => {
    const skin = [..."X------"], palm = [..."-------"];
    skin[b] = i === 3 ? "-" : "x"; palm[a] = "X";
    if (i === 4 || r.chance(0.5 * wild)) palm[6] = "o";
    return hits({ davul: skin.join(""), conga: palm.join("") }, 0.5);
  }));
  const quick = hits({ tek: "--x----x--o", ka: "o---o----o-" }, 0.5);
  const lift = hits({ shaker: wild > 0.57 ? "x-ox-oX-o-oxo" : "x--o--x---o--" });
  const enter = flood ? throb : throb - 3, leave = flood ? ebb : after - 1;
  return {
    heel: [arc(enter, clear, heel), arc(sing, leave, heel)],
    palm: [arc(enter - 1.5, clear + 0.5, quick), arc(sing + 6.5, ebb + 0.5, quick.reverse())],
    sand: [arc(ridge - 1.5, clear + 1, lift), arc(sing + 4.5, ebb - 0.5, lift)],
  };
}

export default function rainEngine(rand, mood) {
  const { dark, wild, long } = mood, path = course(rand.fork("sky"), long);
  const { bars, throb, ridge, clear, sing, after, ebb, heat } = path;
  const minor = rand.chance(0.16 + 0.72 * dark), bird = songbird(rand.fork("bird"), minor);
  const key = `${rand.pick("c", "d", "eb", "e", "f")} ${minor ? "minor" : "major"}`;
  const { drops, bass } = thread(rand.fork("thread"), path, bird);
  const lines = wheels(rand.fork("teeth"), path, bird, drops, wild);
  const close = rand.chance(0.5), wooden = rand.chance(0.5), octave = dark > 0.73 ? 3 : 4;
  const players = {
    wood: marimba({ level: wooden ? -5 : -8, ring: 0.74, octave, pan: -0.21, room: -13 }),
    keys: vibraphone({ level: wooden ? -8 : -5, octave: 4, motor: rand.between(3, 6), pan: 0.18, echo: -16 }),
    bronze: (rand.chance(0.5) ? bonang : saron)({ octave: 4, level: -10, ring: 0.6, pan: 0.46, room: -11 }),
    thumb: pluck({ octave: 4, ring: 0.72, bright: shade(dark, 0.87, 0.42), level: -8, pan: -0.42, echo: -13 }),
    glass: bell("glass", { octave: 5, level: -13, room: -8, echo: -12 }),
    heel: drums("hand", { level: -2, room: -18 }), palm: drums("hand", { level: -7, pan: 0.25, room: -14 }),
    sand: drums("hand", { level: -9, pan: -0.3, room: -17 }),
    bass: reese({ octave: 2, level: -8, open: shade(dark, 490, 235), drive: 1.28, detune: 0.003, sub: 0.48, duck: 0.2 }),
    song: voice(minor ? "oh" : "ah", { level: 0.5, octave: 4, room: close ? -14 : -10, echo: -17 }),
  };
  const lanes = { ...dance(rand.fork("feet"), path, wild), bass: arc(0, bars, bass), song: arc(sing, after, sung(bird)) };
  const moves = {};
  const names = wooden ? ["wood", "keys", "thumb", "bronze"] : ["keys", "wood", "bronze", "thumb"];
  for (const [i, name] of names.entries()) {
    lanes[name] = arc(0, bars, lines[i]);
    const db = players[name].level;
    moves[name] = { level: [[0, db + 0.5], [throb, db], [ridge, db], [clear, db - 1], [sing, db - 7], [after - 1, db - 5], [after, db], [bars, db - 5]] };
  }
  // Only the brightest drops strike the glass. One last pair after the singer has gone.
  const glints = lines.reduce((all, line) => all.and(line)).filter((e) => e.vel === 1 &&
    ((e.at >= ridge * meter && e.at < clear * meter && e.degree <= 5) || e.at >= (bars - 2) * meter - 1));
  lanes.glass = arc(0, bars, glints);
  const desk = {
    room: room({ seconds: close ? 1.6 : 3.7, size: close ? 0.7 : 1.8, over: 230, dark: shade(dark, 0.24, 0.82) }),
    echo: echo({ beats: rand.pick(0.75, 1.25, 1.75), again: close ? 0.27 : 0.43, dark: shade(dark, 0.35, 0.77), into: "room" }),
  };
  const marks = [[0, "on the roof"], [throb, "underfoot"], [ridge, "the gutters run"], [clear, "a breath"], [sing, "somebody knows it"], [after, "through the leaves"], [ebb, "one by one"]];
  const first = rand.pick("Mango", "Copper", "Paper", "Garden", "Tin", "Orchid", "Bamboo", "Honey", "Jade", "Summer", "Clay", "Amber", "Lotus", "Cedar", "Pepper", "Apricot");
  const last = Number(rand.seed.split("/").at(-1)) % 2 ? rand.pick("roof", "steps", "window", "porch", "bridge", "gate", "eaves", "canopy")
    : rand.pick("clock", "weather", "chimes", "shower", "mist", "thunder", "drizzle", "song");
  const title = `${first} ${last}`;
  return song({ title, kind: "rain-engine", bpm: rand.int(103, 113), meter, swing: rand.between(0.51, 0.56), key, players, desk, master: { loud: 1.9 } }, () => sail({ bars, meter, lanes, marks, heat, moves }));
}
