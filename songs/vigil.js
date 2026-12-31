// A choir that waits through a night for the morning, and gets it. One living
// four-voice chord carries the song from beginning to end: never quite at rest,
// turning one singer at a time on breaths of 5 to 13 bars with real voice leading,
// while one awake voice invents its tune over a distant footstep. Every night has
// its own shape, darkens before it opens, and breaks into morning with everybody in it.
import { arc, echo, hits, inBars, join, phrase, q, readKey, room, sail, shade, song } from "../music/index.js";
import { bowl, choir, churchbell, drone, drums, erhu, horn, monks, organ, saw, singer, strings, templebell, theremin } from "../players/index.js";

const meter = 4, { notes } = inBars(meter);
const PRIMES = [47, 53, 59, 67, 73, 79, 83, 89, 97, 107, 113, 127, 137, 149, 157, 167];
const mod = (x, n) => ((x % n) + n) % n, clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const atSemi = (scale, d) => scale[mod(d - 1, 7)] + 12 * Math.floor((d - 1) / 7);
const pcDiff = (scale, a, b) => Math.abs(mod(atSemi(scale, a) - atSemi(scale, b) + 6, 12) - 6);
const rubs = (scale, a, b) => { const d = pcDiff(scale, a, b); return d >= 0.45 && d <= 1.55; };
const fifthOrOct = (scale, a, b) => { const d = Math.abs(mod(atSemi(scale, a) - atSemi(scale, b), 12)); return d < 0.35 || Math.abs(d - 7) < 0.35; };

function lineOf(steps, total, vel = 0.78) {
  const ev = [];
  let at = 0;
  for (const [deg, d] of steps) {
    const dur = Math.min(d, total - at);
    if (dur <= 0) break;
    if (deg !== null) ev.push({ at: q(at), dur: q(dur), degree: deg, vel });
    at += dur;
  }
  return phrase(ev, total);
}

// Compose the awake voice's tune anew per song: one highest note kept strictly for morning.
function composeTune(rand, dark, wild) {
  const anchor = rand.pick(1, 3, 5), leap = rand.pick(2, 3, 4), topNight = clamp(anchor + leap + rand.pick(1, 2), 6, 9);
  const dawnPeak = topNight + rand.pick(2, 3), apex = clamp(anchor + leap, 4, topNight);
  const hang1 = rand.pick([2, 5, 6, 3].filter((d) => d !== anchor)), hang2 = rand.pick([2, 5, 6, 4].filter((d) => d !== hang1));
  const leadIn = rand.pick(0, 1, 2), turn = (d, delta) => clamp(d + delta, 1, topNight);
  const rA = rand.pick([[2, 1, 1], [3 / 2, 1 / 2, 2], [1, 2, 1], [2, 2], [1, 1, 2]]);
  const rB = rand.pick([[2, 2], [3, 1], [1, 1, 2], [3 / 2, 1 / 2, 2]]);
  const callS = leadIn ? [[null, leadIn]] : [];
  const head = [anchor, turn(anchor, Math.max(1, leap - 1)), apex], sigh = [apex - 1, turn(apex - 2, rand.pick(-1, 0)), hang1];
  rA.forEach((b, i) => callS.push([head[i % head.length], b]));
  rB.forEach((b, i) => callS.push([sigh[i % sigh.length], b]));
  const used = callS.reduce((s, [, b]) => s + b, 0);
  if (used < 12) callS.push([null, 1], [turn(hang1, rand.pick(-1, 1)), 1], [hang1, Math.max(2, 14 - used)]);
  const remC = 16 - callS.reduce((s, [, b]) => s + b, 0);
  if (remC > 0) callS.push([hang1, remC]);

  const repS = [], rHead = [hang1, turn(topNight, -1), topNight];
  rB.forEach((b, i) => repS.push([rHead[i % rHead.length], b]));
  repS.push([topNight - 1, rand.pick(2, 3)], [turn(topNight - 2, dark > 0.55 ? -1 : 0), rand.pick(1, 2)]);
  if (wild > 0.45) repS.push([turn(hang2, 1), 1], [hang2, 1]);
  const remR = 16 - repS.reduce((s, [, b]) => s + b, 0);
  if (remR > 1) repS.push([hang2, remR - 1], [null, 1]); else if (remR > 0) repS.push([hang2, remR]);

  const bridge = [[anchor, 2], [apex, 2], [topNight, 3], [topNight - 1, 1], [turn(apex, -1), 2], [turn(hang1, 1), 2], [hang1, 2], [rand.pick(2, 3, 5), 2]];
  const call = lineOf(callS, 16, 0.78), reply = lineOf(repS, 16, 0.8), mid = join(call, lineOf(bridge, 16, 0.84));
  const answer = lineOf([[null, 2], [apex, 3], [apex - 1, 1], [hang1, 4], [turn(anchor, 2), 2], [anchor, 4]], 16, 0.7);
  const climb = rand.pick([[anchor, 2], [5, 2], [Math.min(8, topNight), 2]]), s3 = Math.max(4, dawnPeak - 4);
  const dawn = lineOf([climb, [Math.min(8, dawnPeak - 2), 2], [dawnPeak, 6], [dawnPeak - 1, 1], [dawnPeak - 2, 1], [s3 + 1, 2], [s3, 2], [5, 3], [4, 1], [3, 2], [2, 2], [1, 6], [null, 2]], 32, 0.96);
  return { call, reply, mid, answer, dawn };
}

function clearTune(line, barChord, scale, fromBar) {
  return line.map((e) => {
    if (!("degree" in e) || e.dur < 1) return e;
    const held = barChord[clamp(Math.floor(fromBar + e.at / meter), 0, barChord.length - 1)];
    if (held.every((v) => !rubs(scale, e.degree, v))) return e;
    const alt = [e.degree + 1, e.degree - 1, e.degree + 2, e.degree - 2].find((d) => held.every((v) => !rubs(scale, d, v)));
    return alt !== undefined ? { ...e, degree: alt } : e;
  });
}

// Four shapes of the night: own marks, proportions, heat curves, and ways morning arrives.
function nightPlan(rand, bars, shape) {
  if (shape === "long-dawn") {
    const darkAt = Math.max(6, Math.round(bars * rand.between(0.24, 0.3))), dawn = Math.max(darkAt + 6, Math.round(bars * rand.between(0.5, 0.56)));
    const full = Math.max(dawn + 6, Math.round(bars * rand.between(0.68, 0.74))), after = Math.min(bars - 5, Math.max(full + 5, Math.round(bars * 0.86)));
    return { shape, darkAt, dawn, climax: full, after, warn: true,
      heat: [[0, 0.24], [darkAt, 0.16], [dawn - 2, 0.45], [dawn, 0.72], [full, 1], [after, 0.55], [bars, 0.18]],
      marks: [[0, "night already"], [darkAt, "the darkest watch"], [dawn, "first grey"], [full, "the sun comes up"], [after, "broad day"]] };
  }
  if (shape === "false-dawns") {
    const f1 = Math.max(6, Math.round(bars * rand.between(0.2, 0.25))), f2 = Math.max(f1 + 7, Math.round(bars * rand.between(0.44, 0.49)));
    const darkAt = Math.max(f2 + 6, Math.round(bars * rand.between(0.63, 0.68))), dawn = Math.max(darkAt + 5, Math.round(bars * 0.79));
    const after = Math.min(bars - 5, dawn + Math.max(5, Math.round(bars * 0.1)));
    return { shape, f1, f2, darkAt, dawn, climax: dawn, after, warn: true,
      heat: [[0, 0.16], [f1, 0.66], [f1 + 4, 0.28], [f2, 0.78], [darkAt, 0.18], [dawn - 2, 0.56], [dawn, 1], [after, 0.42], [bars, 0.14]],
      marks: [[0, "one voice"], [f1, "first false light"], [f2, "a second glow"], [darkAt, "the deepest dark"], [dawn, "morning at last"], [after, "stillness"]] };
  }
  if (shape === "answered") {
    const joinAt = Math.max(5, Math.round(bars * rand.between(0.14, 0.19))), silentAt = Math.max(joinAt + 7, Math.round(bars * rand.between(0.39, 0.45)));
    const darkAt = Math.max(silentAt + 7, Math.round(bars * rand.between(0.64, 0.69))), dawn = Math.max(darkAt + 5, Math.round(bars * 0.79));
    const after = Math.min(bars - 5, dawn + Math.max(5, Math.round(bars * 0.09)));
    return { shape, joinAt, silentAt, darkAt, dawn, climax: dawn, after, warn: true,
      heat: [[0, 0.22], [joinAt, 0.44], [silentAt, 0.58], [darkAt, 0.2], [dawn - 2, 0.54], [dawn, 1], [after, 0.42], [bars, 0.14]],
      marks: [[0, "who watches"], [joinAt, "the choir wakes"], [silentAt, "she falls silent"], [darkAt, "the cold hour"], [dawn, "she returns"], [after, "daybreak"]] };
  }
  const watch = Math.max(6, Math.round(bars * rand.between(0.17, 0.22))), mid = Math.max(watch + 8, Math.round(bars * rand.between(0.44, 0.5)));
  const dawn = Math.max(mid + 8, Math.round(bars * rand.between(0.72, 0.77))), after = Math.min(bars - 5, dawn + Math.max(6, Math.round(bars * 0.11)));
  return { shape, watch, mid, darkAt: mid, dawn, climax: dawn, after, warn: false,
    heat: [[0, 0.18], [watch, 0.34], [mid, 0.46], [dawn - 1, 0.24], [dawn, 1], [after - 1, 0.9], [after + 1, 0.36], [bars, 0.14]],
    marks: [[0, "footsteps in the dark"], [watch, "a voice on the wall"], [mid, "the long dark"], [dawn, "all at once"], [after, "after the light"]] };
}

// Four voice-led lines turning one singer at a time on 5-to-13-bar breaths.
function turning(rand, plan, bars, scale, wild) {
  const { shape, darkAt, dawn, climax, after, warn } = plan, ranges = [[1, 7], [8, 15], [12, 19], [15, 22]];
  const order = shape === "false-dawns" ? [3, 2, 1, 0] : shape === "sudden" ? [1, 2, 0, 3] : rand.shuffle([0, 1, 2, 3]);
  const starts = [0, 0, 0, 0], base = shape === "answered" ? 3 : 0;
  order.forEach((k, i) => { starts[k] = base + i * rand.pick(2, 3); });
  const periods = rand.shuffle([5, 7, 11, 13]), cur = rand.pick([[1, 8, 12, 16], [1, 9, 12, 17], [6, 10, 14, 17], [2, 9, 12, 16], [1, 8, 11, 16]]).slice();
  const nextAt = starts.map((s, k) => s + periods[k]), spans = [[], [], [], []], openSpan = starts.map((s, k) => ({ from: s, deg: cur[k], phase: "night" }));
  const barChord = Array.from({ length: bars }, () => cur.slice());
  let lastMoved = -1, lastDir = 0;

  const safe = (t) => t.reduce((out, d) => { const ok = (x) => out.every((o) => !rubs(scale, x, o)); return [...out, ok(d) ? d : [d + 1, d - 1, d + 2].find(ok) ?? d]; }, []);
  const susSafe = safe([5, 12, 15, 18]), leadSafe = safe([5, 12, 14, 17]), morning = safe([1, 8, 12, 17]), plagal = safe([1, 8, 11, 16]), restC = safe([1, 8, 12, 15]);
  const peelAt = [bars - 1, Math.min(bars - 2, after + 3), Math.min(bars - 3, after + 2), Math.min(bars - 4, after + 1)], gatherBar = warn ? climax - 2 : climax;

  const pickMove = (k, bar) => {
    const [lo, hi] = ranges[k], was = cur[k], others = cur.filter((_, j) => j !== k);
    const cands = [was - 1, was + 1, was - 2, was + 2].filter((d) => d >= Math.max(lo, k > 0 ? cur[k - 1] + 2 : lo) && d <= Math.min(hi, k < 3 ? cur[k + 1] - 2 : hi));
    const clean = cands.filter((d) => others.every((o) => !rubs(scale, d, o))), pool = clean.length ? clean : cands;
    if (!pool.length) return was;
    const darkPhase = bar >= darkAt && bar < dawn;
    let best = was, bestScore = -1e9;
    for (const d of pool) {
      const dir = Math.sign(d - was), pcs = others.map((o) => Math.round(pcDiff(scale, d, o)));
      let s = (Math.abs(d - was) === 1 ? 3.2 : 1.4) + (lastDir && dir === -lastDir ? 1.5 : 0);
      if (lastMoved >= 0 && lastMoved !== k && fifthOrOct(scale, was, cur[lastMoved]) && fifthOrOct(scale, d, cur[lastMoved])) s -= 4.5;
      if (pcs.includes(2) || pcs.includes(5)) s += 1.4;
      if (pcs.includes(0) && k > 0 && k < 3) s -= 0.8;
      if (darkPhase && dir < 0) s += 1.8;
      if (bar >= dawn && bar < climax && dir > 0) s += 1.4;
      if (darkPhase && k === 0 && [6, 4, 2].includes(mod(d - 1, 7) + 1)) s += 1.6;
      s += rand.between(-0.6, 0.6 + 1.4 * wild);
      if (s > bestScore) { bestScore = s; best = d; }
    }
    return best;
  };
  const turn = (k, bar, deg, phase) => { const p = openSpan[k]; if (p && bar > p.from) spans[k].push({ ...p, to: bar }); openSpan[k] = { from: bar, deg, phase }; cur[k] = deg; };

  for (let bar = 0; bar < bars; bar++) {
    if (bar < gatherBar) {
      for (let k = 0; k < 4; k++) if (bar >= nextAt[k] && bar < gatherBar - 1) {
        const to = pickMove(k, bar);
        if (to !== cur[k]) { lastDir = Math.sign(to - cur[k]); lastMoved = k; turn(k, bar, to, bar >= darkAt && bar < dawn ? "dark" : "night"); }
        nextAt[k] = bar + periods[k];
      }
    } else if (warn && bar === climax - 2) for (let k = 0; k < 4; k++) turn(k, bar, susSafe[k], "gather");
    else if (warn && bar === climax - 1) for (let k = 0; k < 4; k++) if (leadSafe[k] !== cur[k]) turn(k, bar, leadSafe[k], "gather");
    else if (bar === climax) for (let k = 0; k < 4; k++) turn(k, bar, morning[k], "morning");
    else if (bar === after) for (let k = 0; k < 4; k++) turn(k, bar, plagal[k], "light");
    else if (bar === after + 2 && after + 2 < bars - 2) for (let k = 0; k < 4; k++) if (bar < peelAt[k]) turn(k, bar, restC[k], "light");
    barChord[bar] = cur.slice();
  }
  for (let k = 0; k < 4; k++) spans[k].push({ ...openSpan[k], to: Math.min(bars, Math.max(openSpan[k].from + 1, peelAt[k])) });
  return { spans, barChord, morning, susSafe };
}

function voiceLine(list, offset, dark, isAlone) {
  return list.filter(({ from, to }) => to > from).map(({ from, to, deg, phase }) => {
    const dur = (to - from) * meter, vel = { morning: 0.92, gather: 0.8, dark: 0.52, light: 0.48 }[phase] ?? 0.66;
    const force = phase === "morning" ? [-0.1, 0.95, 0.72, 0.25] : phase === "gather" ? [-0.3, 0.55, 0.85] : phase === "dark" ? [-0.4, -0.65, -0.25] : [-0.45, 0.15, -0.35];
    const open = phase === "morning" ? [0.1, 0.85, 0.65] : phase === "dark" ? [-0.35, -0.6, -0.25] : [shade(dark, 0.15, -0.3), shade(dark, 0.35, -0.15), shade(dark, -0.1, -0.45)];
    const air = phase === "morning" ? [-0.2, -0.45, -0.15] : phase === "dark" ? [0.25, 0.55, 0.2] : [isAlone ? 0.25 : 0.1, isAlone ? 0.4 : 0.18, 0.08];
    return arc(from, to, () => phrase([{ at: q(0), dur: q(dur), degree: deg - offset, vel }], dur).curve({ force, open, air }));
  });
}

function footstep(rand, handKit, walks, wild) {
  const len = rand.pick(12, 16, 20, 24), row = (m) => Array.from({ length: len }, (_, i) => m[i] ?? "-").join(" ");
  const [a, b] = handKit ? ["frame", "davul"] : ["bass", "timpani"], mA = { 0: walks ? "x" : "o" }, mB = {};
  if (walks) {
    const step = rand.pick(4, 6, 8);
    for (let i = step; i < len; i += step) mA[i] = rand.chance(0.6) ? "x" : "o";
    mB[rand.int(2, Math.min(len - 2, step + 2))] = "o";
    if (len >= 16) mB[len - rand.pick(2, 4)] = "o";
  } else mB[Math.floor(len * rand.between(0.45, 0.7))] = "o";
  const rows = { [a]: row(mA), [b]: row(mB) };
  if (handKit && walks && wild > 0.4) { const mS = {}, sk = rand.pick(3, 4); for (let i = 2; i < len; i += sk) mS[i] = "o"; rows.shaker = row(mS); }
  return hits(rows, 1 / 2).loud(walks ? 0.58 : 0.46);
}

function ensemble(rand, cast, watcher, handKit, dark) {
  const air = shade(dark, 0.9, 1.45), v = dark > 0.6 ? "a" : "e";
  const voices = cast === "monks" ? {
    deep: singer("bass", { id: 3, octave: 2, vowel: "a", vibrato: 0.25, breath: air, level: -9, pan: -0.42, room: -5 }),
    low: singer("bass", { id: 17, octave: 2, vowel: v, vibrato: 0.25, breath: air, level: -9, pan: 0.36, room: -5 }),
    mid: singer("tenor", { id: 29, octave: 3, vowel: "a", vibrato: 0.28, breath: air, level: -8.5, pan: -0.22, room: -5 }),
    high: singer("tenor", { id: 41, octave: 3, vowel: v, vibrato: 0.3, breath: air, level: -8, pan: 0.26, room: -5 }),
    choir: monks({ singers: 2, undertone: dark > 0.7, vowel: "a", octave: 2, level: -7.5, room: -4 }),
  } : cast === "alone" ? {
    deep: singer("alto", { id: 5, octave: 3, vowel: "a", vibrato: 0.2, breath: air * 1.2, level: -10, pan: -0.5, room: -4, echo: -7 }),
    low: singer("soprano", { id: 11, octave: 3, vowel: v, vibrato: 0.25, breath: air, level: -9.5, pan: 0.48, room: -4, echo: -6 }),
    mid: singer("soprano", { id: 19, octave: 3, vowel: "a", vibrato: 0.3, breath: air, level: -9, pan: -0.25, room: -4, echo: -5 }),
    high: singer("soprano", { id: 29, octave: 4, vowel: v, vibrato: 0.35, breath: air, level: -8.5, pan: 0.22, room: -4, echo: -5 }),
    choir: choir({ parts: ["soprano", "alto"], singers: 2, vowel: "a", octave: 3, level: -8, room: -3, echo: -7 }),
  } : {
    deep: singer("tenor", { id: 7, octave: 2, vowel: "a", vibrato: 0.25, breath: air, level: -9, pan: -0.45, room: -5 }),
    low: singer("alto", { id: 13, octave: 3, vowel: v, vibrato: 0.28, breath: air, level: -9, pan: 0.4, room: -5 }),
    mid: singer("soprano", { id: 23, octave: 3, vowel: "a", vibrato: 0.3, breath: air, level: -8.5, pan: -0.2, room: -5 }),
    high: singer("treble", { id: 37, octave: 4, vowel: "a", vibrato: 0.2, breath: air, level: -8, pan: 0.25, room: -5 }),
    choir: choir({ parts: ["soprano", "alto"], singers: 2, vowel: "a", octave: 3, level: -7.5, room: -4 }),
  };
  const awake = watcher === "erhu" ? erhu({ octave: 4, level: -1.5, pan: 0.08, room: -7, echo: -11 })
    : watcher === "theremin" ? theremin({ octave: 4, level: -2, pan: 0.08, room: -6, echo: -9 })
      : saw({ octave: 4, level: -2, pan: 0.08, room: -6, echo: -9 });
  return {
    ...voices, awake,
    strings: strings(rand.pick(dark > 0.55 ? "cello" : "viola", "cello", "viola"), { players: 4, octave: 3, level: -8.5, room: -5 }),
    horn: horn({ octave: 3, level: -5.5, pan: -0.32, room: -5, echo: -14 }),
    organ: organ(dark > 0.62 ? "flute" : rand.pick("principal", "flute", "reed"), { octave: 3, level: -9.5, room: -5 }),
    drone: drone({ open: shade(dark, 540, 210), octave: 2, level: -11.5, pan: 0, room: -8 }),
    step: drums(handKit ? "hand" : "march", { level: -8.5, room: -3 }),
    bell: rand.pick(churchbell, templebell, bowl)({ octave: 4, level: -6, room: -3, echo: -10 }),
  };
}

function pts(list, bars, lo = -60, hi = 12) {
  const out = [];
  for (const [b, v] of list) { const at = clamp(b, 0, bars); if (!out.length || at > out.at(-1)[0]) out.push([at, clamp(v, lo, hi)]); }
  return out;
}

export default function vigil(rand, mood) {
  const { dark, long, wild } = mood;
  const cast = rand.fork("cast").pick("women", "monks", "alone"), sky = rand.fork("sky").pick("meantone", "quarter", "just");
  const shape = rand.fork("shape").pick("long-dawn", "false-dawns", "answered", "sudden"), watcher = rand.fork("watcher").pick("erhu", "theremin", "saw");
  const walks = rand.fork("walk").chance(0.55) || wild > 0.65, handKit = rand.fork("kit").chance(sky === "quarter" ? 0.7 : 0.45);
  const mode = sky === "quarter" ? (dark > 0.65 ? "bayati" : dark < 0.28 ? "rast" : "husayni")
    : sky === "meantone" ? (dark > 0.66 ? "phrygian" : dark < 0.25 ? "lydian" : "dorian")
      : (dark > 0.65 ? "phrygian" : dark < 0.28 ? "mixolydian" : "minor");
  const key = `${rand.pick("c", "d", "eb", "e", "f", "g")} ${mode}`, { scale } = readKey(key), tuning = sky === "quarter" ? null : sky, bpm = rand.int(88, 108);
  const minutes = long < 0.5 ? shade(2 * long, 1.85, 3.05) : shade(2 * long - 1, 3.05, 5.6);
  const bars = PRIMES.reduce((a, b) => (Math.abs(b - (minutes * bpm) / meter) < Math.abs(a - (minutes * bpm) / meter) ? b : a));

  const plan = nightPlan(rand.fork("night"), bars, shape), { darkAt, dawn, climax, after, warn } = plan;
  const players = ensemble(rand.fork("band"), cast, watcher, handKit, dark);
  const lanes = Object.fromEntries(Object.keys(players).map((name) => [name, []]));
  const { spans, barChord, morning, susSafe } = turning(rand.fork("voices"), plan, bars, scale, wild);
  const offsets = cast === "monks" ? [0, 0, 7, 7] : cast === "alone" ? [7, 7, 7, 14] : [0, 7, 7, 14];
  ["deep", "low", "mid", "high"].forEach((who, k) => lanes[who].push(...voiceLine(spans[k], offsets[k], dark, cast === "alone")));

  const way = phrase(barChord.map((ch, i) => ({ at: q(i * meter), dur: q(meter), vel: 0.65, chord: ch.map((d) => mod(d - 1, 7) + 1) })), bars * meter);
  const halo = (ch) => cast === "monks" ? ch.slice(0, 2).map((d) => (d > 11 ? d - 7 : d)) : ch.slice(2).map((d) => d - 7);
  const bed = (who, from, to, chord, vel, gestures) => {
    const a = Math.max(0, from), b = Math.min(bars, to);
    if (b <= a) return;
    const dur = (b - a) * meter;
    lanes[who].push(arc(a, b, () => phrase([Array.isArray(chord) ? { at: q(0), dur: q(dur), vel, chord } : { at: q(0), dur: q(dur), vel, degree: chord }], dur).curve(gestures)));
  };

  const tune = composeTune(rand.fork("tune"), dark, wild);
  const shapeAwake = (p, f, r) => watcher === "erhu" ? p.curve({ force: f, bright: f.map((x) => clamp(x * 0.8, -1, 1)), rock: r }) : p.curve({ force: f, rock: r });
  const placeTune = (from, raw, vel, means, f, r, cap = bars) => {
    const a = Math.max(0, from), n = Math.min(cap - a, raw.len / meter);
    if (n > 0) lanes.awake.push(arc(a, a + n, () => shapeAwake(clearTune(raw.take(n * meter), barChord, scale, a).loud(vel).means(means), f, r)));
  };
  const hornLine = (from, p, vel, f, cap = bars) => {
    const a = Math.max(0, from), n = Math.min(cap - a, p.len / meter);
    if (n > 0) lanes.horn.push(arc(a, a + n, () => clearTune(p.take(n * meter), barChord, scale, a).loud(vel).means("sings").curve({ force: f })));
  };

  if (shape === "answered") {
    placeTune(0, tune.call, 0.78, "aches", [-0.25, 0.4, 0.1, -0.3], [-0.3, 0.4, 0.1], plan.joinAt + 2);
    placeTune(plan.joinAt + 1, tune.mid, 0.88, "sings", [-0.15, 0.65, 0.35, -0.2], [-0.2, 0.6, 0.2], plan.silentAt);
    hornLine(plan.silentAt + 1, tune.answer, 0.72, [-0.35, 0.45, -0.25], darkAt);
    hornLine(darkAt + 1, tune.call.take(4 * meter), 0.56, [-0.5, 0.15, -0.45], dawn - 2);
  } else if (shape === "false-dawns") {
    placeTune(Math.max(4, plan.f1 - 4), join(tune.call, tune.reply), 0.8, "aches", [-0.35, 0.55, -0.2], [-0.35, 0.5, 0.1], plan.f2 - 1);
    placeTune(plan.f2 - 1, tune.mid, 0.9, "sings", [-0.1, 0.75, 0.2, -0.45], [-0.2, 0.65, 0.1], darkAt);
    bed("choir", plan.f1, plan.f1 + 4, halo(barChord[plan.f1]), 0.58, { force: [-0.4, 0.45, -0.5], open: [-0.2, 0.4, -0.3], apart: [0.1, 0.3, 0.1] });
    bed("choir", plan.f2, plan.f2 + 5, halo(barChord[plan.f2]), 0.7, { force: [-0.3, 0.65, -0.55], open: [-0.1, 0.55, -0.4], apart: [0.1, 0.25, 0.1] });
    hornLine(plan.f1, notes`5:4 | 6:2 5:6`, 0.6, [-0.35, 0.4, -0.45], plan.f2);
    hornLine(plan.f2, notes`5:2 8:2 | 7:2 5:6`, 0.7, [-0.2, 0.55, -0.4], darkAt);
  } else if (shape === "long-dawn") {
    placeTune(4, tune.call, 0.72, "aches", [-0.4, 0.25, -0.35], [-0.4, 0.3], darkAt);
    placeTune(dawn, tune.mid, 0.86, "sings", [-0.2, 0.55, 0.7], [-0.2, 0.55, 0.6], climax);
    bed("choir", dawn, climax - 2, halo(barChord[dawn]), 0.64, { force: [-0.5, 0.2, 0.55], open: [-0.3, 0.3, 0.6], apart: [0.2, 0.1, -0.1] });
    hornLine(dawn + 2, notes`5:4 | 6:2 8:6`, 0.68, [-0.35, 0.45, 0.2], climax - 2);
  } else {
    placeTune(plan.watch, join(tune.call, tune.reply), 0.76, "aches", [-0.35, 0.35, -0.25], [-0.4, 0.4, 0.1], plan.mid);
    placeTune(plan.mid + 1, tune.mid, 0.82, "aches", [-0.3, 0.45, -0.3], [-0.3, 0.4, 0.1], dawn - 1);
  }
  placeTune(climax, tune.dawn, 1.08, "sings", [0.2, 1, 0.8, 0.35, -0.35], [0.2, 0.9, 0.55, 0.1], bars);
  if (warn) bed("choir", climax - 2, climax, halo(susSafe), 0.78, { force: [-0.2, 0.75], open: [-0.1, 0.5], apart: [0.15, -0.3] });
  bed("choir", climax, after + 1, halo(morning), 0.96, { force: [0.3, 1, 0.65, -0.1], open: [0.3, 0.95, 0.6], apart: [-0.25, 0.1, 0.25] });

  const darkRoot = mod(barChord[darkAt][0] - 1, 7) + 1, darkTop = rubs(scale, darkRoot, 5) ? darkRoot + 2 : 5;
  const darkBed = darkRoot === darkTop ? [darkRoot, darkRoot + 4] : [darkRoot, darkTop], gatherAt = warn ? climax - 2 : climax;
  bed("strings", shape === "long-dawn" ? 2 : Math.min(11, darkAt - 2), darkAt, [1, 5, 8], 0.54, { force: [-0.55, 0.25, -0.3], bright: [-0.5, 0.15, -0.35] });
  bed("strings", darkAt, gatherAt, darkBed, 0.44, { force: [-0.5, -0.2, 0.15], bright: [-0.7, -0.4] });
  if (warn) bed("strings", climax - 2, climax, [5, 8, 11], 0.72, { force: [-0.1, 0.7], bright: [-0.2, 0.45] });
  bed("strings", climax, Math.min(bars - 1, after + 3), [1, 5, 8, 10], 0.95, { force: [0.35, 1, 0.65, -0.45], bright: [0.2, 0.85, 0.5, -0.3] });

  hornLine(warn ? climax - 2 : climax, warn ? notes`5:6 5:2 | 8:8 | 5:4 1:4` : notes`8:8 | 5:4 1:4`, 0.95, [0.1, 0.95, 0.8, 0.2, -0.45], bars);
  bed("organ", shape === "long-dawn" ? 0 : Math.max(4, darkAt - 8), darkAt, [1, 5], 0.46, { force: [-0.65, -0.15, -0.5] });
  bed("organ", darkAt, gatherAt, darkBed, 0.56, { force: [-0.55, -0.15, 0.2] });
  if (warn) bed("organ", climax - 2, climax, [5, 8], 0.78, { force: [0.1, 0.85] });
  bed("organ", climax, Math.min(bars, after + 2), [1, 5, 8], 0.96, { force: [0.45, 1, 0.55, -0.55] });

  bed("drone", shape === "sudden" ? 0 : shape === "false-dawns" ? 5 : 1, darkAt, 1, 0.6, { force: [-0.45, 0.15, -0.25, -0.4], bright: [-0.4, 0.1, -0.3] });
  bed("drone", darkAt, gatherAt, darkRoot, 0.54, { force: [-0.35, 0.05, 0.25], bright: [-0.75, -0.45] });
  if (warn) bed("drone", climax - 2, climax, 5, 0.7, { force: [0.1, 0.65], bright: [-0.2, 0.3] });
  bed("drone", climax, bars - 1, 1, 0.85, { force: [0.4, 0.95, 0.45, -0.6], bright: [0.25, 0.85, 0.3, -0.4] });

  const stepFrom = shape === "sudden" ? 0 : Math.max(3, Math.round(bars * 0.18)), stepEnd = shape === "sudden" ? climax - 1 : darkAt - 1;
  if (stepEnd > stepFrom + 2) lanes.step.push(arc(stepFrom, stepEnd, footstep(rand.fork("step"), handKit, walks, wild)));
  const arrive = warn
    ? (handKit
      ? hits({ davul: "- - - - - - - - - - - - o - o - X - - - - - - - - - - - - - - -", frame: "- - - - - - - - - - - - - - - - X - - - - - - - - - - - - - - -" }, 1 / 2).loud(0.75)
      : hits({ swell: "x - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -", tamtam: "- - - - - - - - - - - - - - - - X - - - - - - - - - - - - - - -", bass: "- - - - - - - - - - - - - - - - x - - - - - - - - - - - - - - -" }, 1 / 2).loud(0.72))
    : hits(handKit ? { davul: "X - - - - - - - - - - - - - - -", frame: "X - - - - - - - - - - - - - - -" } : { tamtam: "X - - - - - - - - - - - - - - -", bass: "x - - - - - - - - - - - - - - -" }, 1 / 2).loud(0.78);
  lanes.step.push(arc(warn ? climax - 2 : climax, Math.min(bars, climax + 2), arrive));
  lanes.bell.push(arc(darkAt, Math.min(bars, darkAt + 2), () => notes`5:8`.loud(0.55)), arc(climax, Math.min(bars, climax + 3), () => notes`1:12`.loud(0.88)));

  const title = `${rand.pick("The third watch", "A candle", "Ash", "One lamp", "Who stays awake", "Bread and salt", "The long hour", "A coat", "Nobody sleeps", "The last psalm", "Frost", "A key", "Still water", "Her brothers")} ${rand.pick("over the stone", "until daybreak", "in the cold choir", "before the morning", "by the east window", "at four", "behind the door", "under the bells", "for the drowned", "on the stairs", "in the nave", "while it snows")}`;
  return song({
    title, kind: `${cast} · ${sky} · ${shape}`, key, tuning, meter, bpm, players,
    desk: { room: room({ seconds: shade(dark, 4.4, 8.6), size: shade(dark, 2.0, 3.1), dark: shade(dark, 0.22, 0.68), over: 130 }),
      echo: echo({ beats: 3 / 2, again: shade(wild, 0.26, 0.56), dark: 0.55, into: "room" }) },
    master: { loud: 0.15, top: -2 },
  }, () => sail({
    bars, meter, heat: pts(plan.heat, bars, 0.08, 1), over: way, lanes,
    moves: {
      awake: { room: pts([[0, -10], [darkAt, -4], [climax, -8], [bars, -3]], bars), echo: pts([[0, -14], [darkAt, -7], [climax, -11], [bars, -6]], bars) },
      organ: { level: pts([[0, -14], [darkAt, -10], [climax, -6.5], [after + 2, -14]], bars) },
      choir: { level: pts([[0, -11], [climax, -5.5], [after + 2, -12]], bars) },
      step: { level: pts([[0, -14], [Math.max(2, stepEnd - 2), -8.5], [stepEnd, -16], [climax, -7.5], [climax + 2, -18]], bars) },
      echo: { again: pts([[0, shade(wild, 0.24, 0.45)], [darkAt, shade(wild, 0.42, 0.68)], [climax, shade(wild, 0.3, 0.52)]], bars, 0, 1.5) },
    },
    marks: plan.marks,
  }));
}
