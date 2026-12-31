// A choir that waits through a night for the morning, and gets it. One living
// four-voice chord carries the song from beginning to end: never quite at rest,
// turning one singer at a time on breaths of 5 to 13 bars with real voice leading,
// while one awake voice searches for its tune over a distant footstep. The night
// darkens before it opens, and morning breaks in a single open cadence with everybody in it.
import { arc, echo, hits, inBars, join, phrase, q, readKey, room, sail, shade, song } from "../music/index.js";
import { choir, churchbell, drone, drums, erhu, horn, monks, organ, singer, strings, templebell, theremin } from "../players/index.js";

const meter = 4, { notes } = inBars(meter);
const PRIMES = [47, 53, 59, 67, 73, 79, 83, 89, 97, 107, 113, 127, 137, 149, 157, 167];
const mod = (x, n) => ((x % n) + n) % n;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const atSemi = (scale, d) => scale[mod(d - 1, 7)] + 12 * Math.floor((d - 1) / 7);
const pcDiff = (scale, a, b) => Math.abs(mod(atSemi(scale, a) - atSemi(scale, b) + 6, 12) - 6);
const rubs = (scale, a, b) => { const d = pcDiff(scale, a, b); return d >= 0.45 && d <= 1.55; };
const fifthOrOct = (scale, a, b) => { const d = Math.abs(mod(atSemi(scale, a) - atSemi(scale, b), 12)); return d < 0.35 || Math.abs(d - 7) < 0.35; };

// Three hummable themes: a question that hangs, a yearning reply, a fuller middle watch,
// and the sunrise line that climbs once to its highest note and resolves home.
const THEMES = [
  {
    call: notes`5:3/2 6:1/2 8:2 | 7:1 6:1 5:2 | -:1 3:1 4:1 5:1 | 5:4`,
    reply: notes`5:2 8:2 | 9:3 8:1 | 7:2 6:1 5:1 | 6:3 -:1`,
    mid: notes`5:3/2 6:1/2 8:2 | 9:2 8:2 | 7:1 6:1 5:2 | 4:2 5:2 | 6:2 8:2 | 7:3 5:1 | 4:2 3:2 | 2:4`,
    dawn: notes`5:2 8:2 | 10:6 9:1 8:1 | 7:2 6:2 | 5:3 4:1 | 3:2 2:2 | 1:6 -:2`,
  },
  {
    call: notes`1:1 5:2 4:1 | 3:2 2:2 | -:1 3:1 5:2 | 6:4`,
    reply: notes`6:2 5:2 | 8:3 7:1 | 5:2 4:2 | 5:3 -:1`,
    mid: notes`1:2 5:2 | 6:3 5:1 | 8:2 7:1 6:1 | 5:4 | 4:2 6:2 | 5:2 3:2 | 2:3 3:1 | 2:4`,
    dawn: notes`5:2 8:2 | 9:2 12:6 | 10:2 8:2 | 7:2 5:2 | 4:2 3:1 2:1 | 1:6 -:2`,
  },
  {
    call: notes`3:2 5:2 | 6:3 5:1 | 4:2 3:2 | 2:3 -:1`,
    reply: notes`2:1 3:1 5:2 | 7:3 6:1 | 5:2 3:2 | 5:3 -:1`,
    mid: notes`3:2 5:2 | 8:3 7:1 | 6:2 5:2 | 4:3 -:1 | 5:2 7:2 | 8:2 6:2 | 5:2 4:2 | 3:4`,
    dawn: notes`5:2 7:2 | 11:6 10:1 9:1 | 8:2 6:2 | 5:3 3:1 | 2:2 3:1 2:1 | 1:6 -:2`,
  },
];

// Keep any held melody note clear of a semitone or quarter-tone rub against the live chord.
function clearTune(line, barChord, scale, fromBar) {
  return line.map((e) => {
    if (!("degree" in e) || e.dur < 1) return e;
    const held = barChord[clamp(Math.floor(fromBar + e.at / meter), 0, barChord.length - 1)];
    if (held.every((v) => !rubs(scale, e.degree, v))) return e;
    const alt = [e.degree + 1, e.degree - 1, e.degree + 2, e.degree - 2].find((d) => held.every((v) => !rubs(scale, d, v)));
    return alt !== undefined ? { ...e, degree: alt } : e;
  });
}

// Four voice-led lines across the whole night: each singer breathes alone on a 5-to-13-bar
// cycle without parallel fifths or semitone rubs, darkens inward before dawn, and resolves
// together in one open morning cadence before peeling away into first light.
function turning(rand, { bars, mid, darkAt, dawn, after }, scale, wild) {
  const ranges = [[1, 7], [8, 15], [12, 19], [15, 22]], starts = [0, 2, 4, 6];
  const periods = rand.shuffle([5, 7, 11, 13]);
  const cur = rand.pick([[1, 8, 12, 16], [1, 9, 12, 17], [6, 10, 14, 17]]).slice();
  const nextAt = starts.map((s, k) => s + periods[k]);
  const spans = [[], [], [], []], openSpan = starts.map((s, k) => ({ from: s, deg: cur[k], phase: "night" }));
  const barChord = Array.from({ length: bars }, () => cur.slice());
  let lastMoved = -1, lastDir = 0;

  const safeChord = (target) => target.reduce((out, d) => {
    const ok = (x) => out.every((o) => !rubs(scale, x, o));
    return [...out, ok(d) ? d : [d + 1, d - 1, d + 2].find(ok) ?? d];
  }, []);
  const susSafe = safeChord([5, 12, 15, 18]), leadSafe = safeChord([5, 12, 14, 17]);
  const morning = safeChord([1, 8, 12, 17]), plagal = safeChord([1, 8, 11, 16]), restChord = safeChord([1, 8, 12, 15]);
  const peelAt = [bars - 1, Math.min(bars - 2, after + 3), Math.min(bars - 3, after + 2), Math.min(bars - 4, after + 1)];

  const pickMove = (k, bar) => {
    const [lo, hi] = ranges[k], was = cur[k], others = cur.filter((_, j) => j !== k);
    const minSep = k > 0 ? cur[k - 1] + 2 : lo, maxSep = k < 3 ? cur[k + 1] - 2 : hi;
    const cands = [was - 1, was + 1, was - 2, was + 2].filter((d) => d >= Math.max(lo, minSep) && d <= Math.min(hi, maxSep));
    const clean = cands.filter((d) => others.every((o) => !rubs(scale, d, o)));
    const pool = clean.length ? clean : cands;
    if (!pool.length) return was;
    const darkPhase = bar >= darkAt, midPhase = bar >= mid && bar < darkAt;
    let best = was, bestScore = -1e9;
    for (const d of pool) {
      const step = Math.abs(d - was), dir = Math.sign(d - was);
      let s = step === 1 ? 3.2 : 1.4;
      if (lastDir && dir === -lastDir) s += 1.5;
      if (lastMoved >= 0 && lastMoved !== k && fifthOrOct(scale, was, cur[lastMoved]) && fifthOrOct(scale, d, cur[lastMoved])) s -= 4.5;
      const pcs = others.map((o) => Math.round(pcDiff(scale, d, o)));
      if (pcs.includes(2) || pcs.includes(5)) s += 1.4;
      if (pcs.includes(0) && k > 0 && k < 3) s -= 0.8;
      if (midPhase && dir > 0) s += 0.9;
      if (darkPhase && dir < 0) s += 1.8;
      if (darkPhase && k === 0 && [6, 4, 2].includes(mod(d - 1, 7) + 1)) s += 1.6;
      s += rand.between(-0.6, 0.6 + 1.4 * wild);
      if (s > bestScore) { bestScore = s; best = d; }
    }
    return best;
  };

  const turn = (k, bar, deg, phase) => {
    const prev = openSpan[k];
    if (prev && bar > prev.from) spans[k].push({ ...prev, to: bar });
    openSpan[k] = { from: bar, deg, phase };
    cur[k] = deg;
  };

  for (let bar = 0; bar < bars; bar++) {
    if (bar < dawn - 2) {
      for (let k = 0; k < 4; k++) if (bar >= nextAt[k] && bar < dawn - 3) {
        const to = pickMove(k, bar);
        if (to !== cur[k]) { lastDir = Math.sign(to - cur[k]); lastMoved = k; turn(k, bar, to, bar >= darkAt ? "dark" : "night"); }
        nextAt[k] = bar + periods[k];
      }
    } else if (bar === dawn - 2) {
      for (let k = 0; k < 4; k++) turn(k, bar, susSafe[k], "gather");
    } else if (bar === dawn - 1) {
      for (let k = 0; k < 4; k++) if (leadSafe[k] !== cur[k]) turn(k, bar, leadSafe[k], "gather");
    } else if (bar === dawn) {
      for (let k = 0; k < 4; k++) turn(k, bar, morning[k], "morning");
    } else if (bar === after) {
      for (let k = 0; k < 4; k++) turn(k, bar, plagal[k], "light");
    } else if (bar === after + 2 && after + 2 < bars - 2) {
      for (let k = 0; k < 4; k++) if (bar < peelAt[k]) turn(k, bar, restChord[k], "light");
    }
    barChord[bar] = cur.slice();
  }
  for (let k = 0; k < 4; k++) spans[k].push({ ...openSpan[k], to: Math.min(bars, Math.max(openSpan[k].from + 1, peelAt[k])) });
  return { spans, barChord, morning, susSafe };
}

// Each voice's held spans breathe with smooth force, jaw open and breath curves.
function voiceLine(list, offset, dark, isAlone) {
  return list.filter(({ from, to }) => to > from).map(({ from, to, deg, phase }) => {
    const dur = (to - from) * meter;
    const vel = { morning: 0.92, gather: 0.8, dark: 0.52, light: 0.48 }[phase] ?? 0.66;
    const force = phase === "morning" ? [-0.1, 0.95, 0.72, 0.25] : phase === "gather" ? [-0.3, 0.55, 0.85] : phase === "dark" ? [-0.4, -0.65, -0.25] : [-0.45, 0.15, -0.35];
    const open = phase === "morning" ? [0.1, 0.85, 0.65] : phase === "dark" ? [-0.35, -0.6, -0.25] : [shade(dark, 0.15, -0.3), shade(dark, 0.35, -0.15), shade(dark, -0.1, -0.45)];
    const air = phase === "morning" ? [-0.2, -0.45, -0.15] : phase === "dark" ? [0.25, 0.55, 0.2] : [isAlone ? 0.25 : 0.1, isAlone ? 0.4 : 0.18, 0.08];
    return arc(from, to, () => phrase([{ at: q(0), dur: q(dur), degree: deg - offset, vel }], dur).curve({ force, open, air }));
  });
}

function footstep(handKit, walks, wild) {
  if (handKit) {
    return walks
      ? hits({ frame: "x - - - - - - - x - - - - - x -", davul: "- - - - x - - - - - - - o - - -", ...(wild > 0.45 ? { shaker: "- - o - - - o - - - o - - - o -" } : {}) }, 1 / 2).loud(0.62)
      : hits({ frame: "x - - - - - - - - - - - - - - -", davul: "- - - - - - - - - - o - - - - -" }, 1 / 2).loud(0.48);
  }
  return walks
    ? hits({ bass: "x - - - - - - - x - - - - - - -", timpani: "- - - - o - - - - - - - o - - -" }, 1 / 2).loud(0.56)
    : hits({ bass: "x - - - - - - - - - - - - - - -", timpani: "- - - - - - - - - - o - - - - -" }, 1 / 2).loud(0.46);
}

function ensemble(cast, watcher, handKit, dark) {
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
  return {
    ...voices,
    awake: watcher === "erhu"
      ? erhu({ octave: 4, level: -1.5, pan: 0.08, room: -7, echo: -11 })
      : theremin({ octave: 4, level: -2, pan: 0.08, room: -6, echo: -9 }),
    strings: strings(dark > 0.55 ? "cello" : "viola", { players: 4, octave: 3, level: -8.5, room: -5 }),
    horn: horn({ octave: 3, level: -5.5, pan: -0.32, room: -5, echo: -14 }),
    organ: organ(dark > 0.62 ? "flute" : "principal", { octave: 3, level: -9.5, room: -5 }),
    drone: drone({ open: shade(dark, 540, 210), octave: 2, level: -11.5, pan: 0, room: -8 }),
    step: drums(handKit ? "hand" : "march", { level: -8.5, room: -3 }),
    bell: (dark > 0.5 ? churchbell : templebell)({ octave: 4, level: -6, room: -3, echo: -10 }),
  };
}

export default function vigil(rand, mood) {
  const { dark, long, wild } = mood;
  const n = Number(rand.seed.split("/").at(-1)) || rand.int(1, 144);
  const cast = ["women", "monks", "alone"][n % 3];
  const sky = ["meantone", "quarter", "just"][Math.floor(n / 3) % 3];
  const watcher = ["erhu", "theremin"][(n + Math.floor(n / 9)) % 2];
  const walks = ((n >> 2) & 1) === 1 || wild > 0.62;
  const handKit = sky === "quarter" || cast === "alone";
  const mode = sky === "quarter"
    ? (dark > 0.65 ? "bayati" : dark < 0.28 ? "rast" : "husayni")
    : sky === "meantone"
      ? (dark > 0.66 ? "phrygian" : dark < 0.25 ? "lydian" : "dorian")
      : (dark > 0.65 ? "phrygian" : dark < 0.28 ? "mixolydian" : "minor");
  const key = `${rand.pick("c", "d", "eb", "e", "f")} ${mode}`, { scale } = readKey(key);
  const tuning = sky === "quarter" ? null : sky, bpm = rand.int(92, 106);
  const minutes = long < 0.5 ? shade(2 * long, 1.85, 3.05) : shade(2 * long - 1, 3.05, 5.6);
  const want = (minutes * bpm) / meter;
  const bars = PRIMES.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));

  const watch = Math.max(6, Math.round(bars * 0.16));
  const mid = Math.max(watch + 6, Math.round(bars * 0.42));
  const darkAt = Math.max(mid + 6, Math.round(bars * 0.66));
  const dawn = Math.max(darkAt + 5, Math.round(bars * 0.79));
  const after = Math.min(bars - 5, dawn + Math.max(5, Math.round(bars * 0.09)));

  const heat = [
    [0, 0.18], [watch, 0.36], [mid, 0.62], [darkAt - 2, 0.58],
    [darkAt + 1, 0.22], [dawn - 2, 0.54], [dawn, 1], [after - 1, 0.92], [after + 1, 0.38], [bars, 0.14],
  ];
  const players = ensemble(cast, watcher, handKit, dark);
  const lanes = Object.fromEntries(Object.keys(players).map((name) => [name, []]));
  const { spans, barChord, morning, susSafe } = turning(rand.fork("voices"), { bars, mid, darkAt, dawn, after }, scale, wild);
  const offsets = cast === "monks" ? [0, 0, 7, 7] : cast === "alone" ? [7, 7, 7, 14] : [0, 7, 7, 14];
  ["deep", "low", "mid", "high"].forEach((who, k) => lanes[who].push(...voiceLine(spans[k], offsets[k], dark, cast === "alone")));

  const way = phrase(barChord.map((ch, i) => ({ at: q(i * meter), dur: q(meter), vel: 0.65, chord: ch.map((d) => mod(d - 1, 7) + 1) })), bars * meter);
  const halo = (ch) => cast === "monks" ? ch.slice(0, 2).map((d) => (d > 11 ? d - 7 : d)) : ch.slice(2).map((d) => d - 7);
  const choirSpan = (from, to, chord, vel, force, open, apart) => {
    if (to <= from) return;
    const dur = (to - from) * meter;
    lanes.choir.push(arc(from, to, () => phrase([{ at: q(0), dur: q(dur), vel, chord }], dur).curve({ force, open, apart })));
  };
  choirSpan(mid + 1, Math.min(darkAt - 1, mid + 9), halo(barChord[mid]), 0.56, [-0.5, 0.35, -0.4], [-0.2, 0.35, -0.2], [0.1, 0.3, 0.1]);
  choirSpan(dawn - 2, dawn, halo(susSafe), 0.78, [-0.2, 0.75], [-0.1, 0.5], [0.15, -0.3]);
  choirSpan(dawn, after + 1, halo(morning), 0.96, [0.3, 1, 0.65, -0.1], [0.3, 0.95, 0.6], [-0.25, 0.1, 0.25]);

  // The one who is awake carries the tune, falls quiet in the dark hour, and peaks once at morning.
  const theme = THEMES[n % THEMES.length];
  const shape = (p, f, r) => watcher === "erhu" ? p.curve({ force: f, bright: f.map((x) => clamp(x * 0.8, -1, 1)), rock: r }) : p.curve({ force: f, rock: r });
  const placeTune = (from, raw, vel, means, f, r, cap = bars) => {
    const lenBars = Math.min(cap - from, raw.len / meter);
    if (lenBars <= 0) return;
    lanes.awake.push(arc(from, from + lenBars, () => shape(clearTune(raw.take(lenBars * meter), barChord, scale, from).loud(vel).means(means), f, r)));
  };
  placeTune(watch, join(theme.call, theme.reply), 0.76, "aches", [-0.35, 0.35, 0.15, -0.25], [-0.4, 0.4, 0.1], mid);
  placeTune(mid + 1, theme.mid, 0.9, "sings", [-0.15, 0.65, 0.45, 0.1], [-0.2, 0.65, 0.3], darkAt);
  if (dawn - darkAt >= 6) placeTune(darkAt + 2, theme.call.take(2 * meter), 0.45, "aches", [-0.6, -0.3, -0.7], [-0.7, -0.4], dawn - 1);
  placeTune(dawn, theme.dawn, 1.08, "sings", [0.2, 1, 0.8, 0.35, -0.35], [0.2, 0.9, 0.55, 0.1], bars);

  const bed = (who, from, to, chord, vel, gestures) => {
    if (to <= from) return;
    const dur = (to - from) * meter;
    const ev = Array.isArray(chord) ? { at: q(0), dur: q(dur), vel, chord } : { at: q(0), dur: q(dur), vel, degree: chord };
    lanes[who].push(arc(from, to, () => phrase([ev], dur).curve(gestures)));
  };
  const darkRoot = mod(barChord[darkAt][0] - 1, 7) + 1, darkTop = rubs(scale, darkRoot, 5) ? darkRoot + 2 : 5;
  const darkBed = darkRoot === darkTop ? [darkRoot, darkRoot + 4] : [darkRoot, darkTop];
  bed("strings", watch + 3, darkAt - 1, [1, 5, 8], 0.55, { force: [-0.55, 0.25, 0.4, -0.3], bright: [-0.5, 0.1, 0.25, -0.35] });
  bed("strings", darkAt, dawn - 2, darkBed, 0.42, { force: [-0.5, -0.25, 0.1], bright: [-0.7, -0.45] });
  bed("strings", dawn - 2, dawn, [5, 8, 11], 0.72, { force: [-0.1, 0.7], bright: [-0.2, 0.45] });
  bed("strings", dawn, Math.min(bars - 1, after + 3), [1, 5, 8, 10], 0.95, { force: [0.35, 1, 0.65, -0.45], bright: [0.2, 0.85, 0.5, -0.3] });

  const hornCall = (from, p, vel, f, cap = bars) => {
    const lenBars = Math.min(cap - from, p.len / meter);
    if (lenBars <= 0) return;
    lanes.horn.push(arc(from, from + lenBars, () => clearTune(p.take(lenBars * meter), barChord, scale, from).loud(vel).means("sings").curve({ force: f })));
  };
  hornCall(watch + 5, notes`5:4 | 6:2 5:6`, 0.55, [-0.5, 0.2, -0.4], mid);
  hornCall(mid + 5, notes`5:2 8:2 | 7:2 5:6`, 0.68, [-0.3, 0.45, -0.2], darkAt);
  hornCall(dawn - 2, notes`5:6 5:2 | 8:8 | 5:4 1:4`, 0.95, [-0.1, 0.95, 0.85, 0.2, -0.45], bars);

  bed("organ", mid - 2, darkAt, [1, 5], 0.46, { force: [-0.65, -0.1, -0.5] });
  bed("organ", darkAt, dawn - 2, darkBed, 0.58, { force: [-0.55, -0.15, 0.25] });
  bed("organ", dawn - 2, dawn, [5, 8], 0.78, { force: [0.1, 0.85] });
  bed("organ", dawn, Math.min(bars, after + 2), [1, 5, 8], 0.96, { force: [0.45, 1, 0.55, -0.55] });

  bed("drone", 1, darkAt, 1, 0.62, { force: [-0.45, 0.15, -0.25, 0.2, -0.4], bright: [-0.4, 0.1, -0.3] });
  bed("drone", darkAt, dawn - 2, darkRoot, 0.56, { force: [-0.35, 0.05, 0.3], bright: [-0.75, -0.45] });
  bed("drone", dawn - 2, dawn, 5, 0.7, { force: [0.1, 0.65], bright: [-0.2, 0.3] });
  bed("drone", dawn, bars - 1, 1, 0.85, { force: [0.4, 0.95, 0.45, -0.6], bright: [0.25, 0.85, 0.3, -0.4] });

  if (darkAt - 1 > watch + 2) lanes.step.push(arc(watch + 2, darkAt - 1, footstep(handKit, walks, wild)));
  const arrive = handKit
    ? hits({ davul: "- - - - - - - - - - - - o - o - X - - - - - - - - - - - - - - -", frame: "- - - - - - - - - - - - - - - - X - - - - - - - - - - - - - - -" }, 1 / 2).loud(0.75)
    : hits({ swell: "x - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -", tamtam: "- - - - - - - - - - - - - - - - X - - - - - - - - - - - - - - -", bass: "- - - - - - - - - - - - - - - - x - - - - - - - - - - - - - - -" }, 1 / 2).loud(0.72);
  lanes.step.push(arc(dawn - 2, dawn + 2, arrive));

  lanes.bell.push(arc(darkAt, darkAt + 2, () => notes`5:8`.loud(0.55)), arc(dawn, dawn + 3, () => notes`1:12`.loud(0.88)));

  const title = `${rand.pick("The third watch", "A candle", "Ash", "One lamp", "Who stays awake", "Bread and salt", "The long hour", "A coat", "Nobody sleeps", "The last psalm", "Frost", "A key", "Still water", "Her brothers")} ${rand.pick("over the stone", "until daybreak", "in the cold choir", "before the morning", "by the east window", "at four", "behind the door", "under the bells", "for the drowned", "on the stairs", "in the nave", "while it snows")}`;
  return song({
    title, kind: `${cast} · ${sky}`, key, tuning, meter, bpm, players,
    desk: {
      room: room({ seconds: shade(dark, 4.4, 8.6), size: shade(dark, 2.0, 3.1), dark: shade(dark, 0.22, 0.68), over: 130 }),
      echo: echo({ beats: 3 / 2, again: shade(wild, 0.26, 0.56), dark: 0.55, into: "room" }),
    },
    master: { loud: 0.15, top: -2 },
  }, () => sail({
    bars, meter, heat, over: way, lanes,
    moves: {
      awake: { room: [[0, -10], [darkAt, -4], [dawn, -8], [bars, -3]], echo: [[0, -14], [darkAt, -7], [dawn, -11], [bars, -6]] },
      organ: { level: [[0, -14], [darkAt, -10], [dawn, -6.5], [after + 2, -14]] },
      choir: { level: [[0, -11], [dawn, -5.5], [after + 2, -12]] },
      step: { level: [[0, -15], [mid, -8.5], [darkAt - 1, -16], [dawn - 2, -7.5], [dawn + 2, -18]] },
      echo: { again: [[0, shade(wild, 0.24, 0.45)], [darkAt, shade(wild, 0.42, 0.68)], [dawn, shade(wild, 0.3, 0.52)]] },
    },
    marks: [[0, "first watch"], [watch, "the awake"], [mid, "middle watch"], [darkAt, "the dark hour"], [dawn, "morning"], [after, "first light"]],
  }));
}
