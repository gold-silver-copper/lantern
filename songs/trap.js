// An 808 learns a tune. For half a night it only holds the ground under somebody who sings, slow notes
// that open like a gate, while his sentence of five, seven or nine bars never falls on the same place of it
// twice. Then the song turns over, once, and what comes back has heard everything.
import { along, arc, echo, hits, join, notes, phrase, q, readKey, rest, room, sail, shade, song } from "../music/index.js";
import { bell, drums, flute, haze, horn, musicbox, strings, sub808, sweeps, trombone, trumpet, voice } from "../players/index.js";

const NAMES = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];
const mod = (x, n) => ((x % n) + n) % n, clip = (x) => Math.min(1, Math.max(-1, x));

// ---- What is sung ----

const HEADS = [notes`5:3/2 3:1/2 1 -`, notes`1:3/4 3:3/4 5:3/2 -`, notes`5:1/2 5:1/2 6:1/2 5:3/2 -`, notes`3:2 2:1/2 1:1/2 -`, notes`1:1/2 5:3/2 4:1/2 3:1/2 -`, notes`6:1/2 5 3:1/2 5 -`];
const ASKS = [notes`4:1/2 2:5/2 -`, notes`6:3/2 4:1/2 2 -`, notes`1:1/2 2:1/2 5:2 -`];
const HOMES = [notes`4:3/2 3:1/2 2:2 | 1:3 -`, notes`6 5:1/2 3:1/2 2:2 | 1:3 -`, notes`3:1/2 4:1/2 3 2:2 | 1:3 -`];

/** One thought: how it begins is how one knows it. It asks, waits, and comes home late; `sun` is the one time it goes over the top. */
function thought(r, size) {
  const head = r.pick(...HEADS), ask = r.pick(...ASKS), home = r.pick(...HOMES), lift = notes`5 6 7:3/2 -:1/2`, wait = rest(4);
  const whole = { 5: [head, ask, head, home], 7: [head, ask, wait, head.up(2), lift, home], 9: [head, ask, wait, head, ask.up(1), lift, wait, home] }[size];
  return { size, first: join(head, ask), whole: join(whole), home, sun: join(head, notes`5 8:3 | 10:6 9 8`, home) };
}

/** A long note leans on its neighbour before it lets go. */
const worried = (r, line, much) => phrase(line.events.flatMap((e) => {
  if (e.dur < 1.5 || !r.chance(much)) return [e];
  const by = r.pick(1, -1), long = e.dur.minus(1 / 2);
  return [{ ...e, dur: long }, { ...e, at: e.at.plus(long), dur: q(1 / 2), degree: e.degree + by }];
}), line.len);

// ---- How it can turn over ----

/** `hush`: bars of nothing much before it; `waits`: how long the singer lets the others go first; `turn`: semitones to the new home; `pace`: how fast time goes there. */
const TURNS = {
  // A door in the floor, and a brass band behind it.
  cellar: (r) => ({ hush: r.int(1, 2), waits: r.pick(3, 5), turn: r.pick(-2, -3, -4), pace: 1, brass: true, says: ["the stairs", "a cellar full of brass"] }),
  // The 808 has the tune.
  mirror: (r, size) => ({ hush: 1, waits: size, turn: r.pick(0, 5, -2), pace: 1, sings: true, says: ["listen", "it knows the tune"] }),
  // Nobody drives; then the ice breaks.
  ice: (r) => ({ hush: r.int(5, 8), waits: 0, turn: r.pick(1, 3), pace: 1, says: ["on the ice", "it breaks"] }),
  // Another engine altogether.
  gear: (r, _, dark) => ({ hush: 2, waits: r.pick(0, 2), turn: r.pick(-5, 2), pace: r.pick(0.8, 1.2), brass: dark > 0.6, says: ["foot off", "the other gear"] }),
};

/** The whole night at once: who opens it, where it turns, whether one comes home again, and who leaves last. */
function night(r, { dark, long, wild }, size, bpm) {
  const kind = r.pick("cellar", "mirror", "ice", "gear", dark > 0.5 ? "cellar" : "ice", wild > 0.6 ? "gear" : "mirror"), turn = TURNS[kind](r, size, dark);
  const minutes = long < 0.5 ? shade(2 * long, 1.7, 2.9) : shade(2 * long - 1, 2.9, 5.9), place = r.pick(0.44, 0.54, 0.64);
  let bars = Math.round((minutes * bpm) / 4 / (place + (1 - place) / turn.pace));
  while ([2, 3, 5].some((p) => bars % p === 0)) bars++;
  const S = Math.round(bars * place), h = S - turn.hush, out = bars - r.int(4, 7);
  const opens = r.pick("singer", "engine", "road"), beat = opens === "road" ? 0 : r.int(5, 8);
  const low = { singer: r.int(2, 4), engine: 0, road: r.int(1, 3) }[opens], sung = { singer: 0, engine: r.int(3, 5), road: r.int(3, 6) }[opens];
  const back = S + Math.round((out - S) * r.between(0.6, 0.72)), home = r.chance(0.4) && back - S >= Math.max(12, turn.waits + 8) && out - back >= 3 ? back : null;
  const heat = [[0, 0.24], [beat + 1, 0.62], [Math.max(beat + 2, h - 3), 0.78], [h + 0.5, turn.hush > 3 ? 0.24 : 0.42], [S, 1], [S + 9, 0.95], ...(home ? [[home - 2, 0.66], [home, 0.92]] : []), [out, 0.6], [bars, 0.16]];
  return { ...turn, kind, bars, S, h, out, beat, low, sung, home, heat };
}

// ---- The ground: where the 808 stands, for bars at a time ----

function ground(r, plan, scale, size, long) {
  const { bars, S, h, out, home, sings } = plan, high = (d) => scale[mod(d - 1, 7)] + 12 * Math.floor((d - 1) / 7);
  const path = r.pick([1, 6, 3, 7], [1, 4, 6], [1, 7, 6, 4], [1, 4, 1, 7]).filter((d) => high(d + 4) - high(d) === 7);
  const edges = [...new Set([0, h, S, ...(sings ? [S + size] : []), ...(home ? [home] : []), out, bars])].sort((a, b) => a - b), spans = [];
  edges.slice(0, -1).forEach((from, i) => {
    const to = edges[i + 1];
    if (from === h || from === out || (sings && from === S)) { spans.push({ from, bars: to - from, root: from === h ? path.at(-1) : 1 }); return; }
    // (Whoever would leave one bar over stays for it.)
    for (let at = from, k = 0; at < to; k++) {
      const wants = at === from ? r.pick(4, 5) : r.pick(2, 3, 3, 5) + Math.round(3 * Math.max(0, long - 0.5)), left = to - at, own = left - wants < 2 ? left : wants;
      spans.push({ from: at, bars: own, root: path[k % path.length] });
      at += own;
    }
  });
  return spans;
}

// ---- The road: feet and hands ----

const HANDS = {
  nod: ["--------X-------"], drill: ["--------X-------", "------------X---"], stroll: ["----X-------X---"], creep: ["----------------", "--------X-------"],
};
/** A round of feet that is no four bars: the first stroke is on the one, the others wander. */
function road(r, gait, wild) {
  const long = r.pick(5, 7, 11), usual = r.shuffle([3, 6, 7, 10, 11, 14]).slice(0, wild > 0.6 ? 3 : 2);
  return Array.from({ length: long }, (_, i) => {
    const steps = [0, ...usual.filter(() => r.chance(0.55 + 0.4 * wild)), ...(r.chance(0.5 * wild) ? [13] : [])].sort((a, b) => a - b), hand = [...HANDS[gait][i % HANDS[gait].length]];
    if (i === long - 1) { hand[r.pick(14, 15)] = wild > 0.5 ? "3" : "x"; hand[8] = "X"; }
    else if (r.chance(0.35 * wild)) hand[r.pick(7, 15)] = "o";
    return { steps, hand: hand.join("") };
  });
}

/** Hats are weather: each step has its own threshold, and sounds when it rains harder than that. */
function weather(r, plan, wild) {
  const { bars, beat, h, S, out } = plan, round = r.pick(10, 14, 18, 22, 26), bears = Array.from({ length: round }, (_, i) => (i % 2 ? 0.42 : i % 4 ? 0.2 : 0.04) + 0.45 * r()), much = 0.6 + 0.55 * wild;
  const dry = S + (out - S) * r.between(0.45, 0.6), rain = [[Math.max(0, beat - 2), 0.12], [beat + (h - beat) * 0.7, 0.85], [h, 1], [S, 0.45], [S + (dry - S) * 0.6, 1], [dry, 0.2], [out - 1, 0.8], [bars, 0.05]];
  return hits({ hat: Array.from({ length: 16 * bars }, (_, i) => {
    const over = along(rain, i / 16) * much - bears[i % round];
    if (over <= 0) return "-";
    if (over > 0.3 && r.chance(0.03 + 0.22 * wild * over)) return r.pick("2", "3", "3", "4", "6");
    return i % 4 === 0 ? "x" : over > 0.45 ? "x" : "o";
  }).join("") });
}

// ---- The 808 ----

/** All that it does in a night, one line: it holds, it is struck with the feet, it climbs out of a long note into the next, and once it may sing. */
function engine(r, plan, spans, feet, low, thinks, wild) {
  const { h, S, out, beat, bars, low: comes, sings, heat, kind } = plan, dark = plan.dark;
  const line = join(spans.map(({ from, bars: long, root }) => {
    const beats = 4 * long, d = low(root, from);
    if (from === h && kind !== "ice") return join(notes(`${d}:1!`), rest(beats - 1));
    if (sings && from === S) {
      // (It breathes at each bar, or the last word would never be heard.)
      const { events } = thinks.whole, own = d - 1;
      return phrase(events.map((e, i) => {
        const next = events[i + 1]?.at ?? thinks.whole.len, goes = i + 1 < events.length && Math.floor(next / 4) === Math.floor(e.at / 4);
        return { ...e, degree: e.degree + own, dur: goes ? next.minus(e.at) : e.dur, vel: 0.92, ...(goes ? { slide: true } : {}) };
      }), beats);
    }
    const rides = from + long > beat && from < out && from !== h;
    if (!rides || r.chance(0.3)) {
      // Held: struck again every few bars, and at the end up through its fifth to look over the edge.
      const each = long > 3 ? Math.ceil(long / 2) : long, parts = [];
      for (let at = 0; at < long; at += each) {
        const b = 4 * Math.min(each, long - at), ends = at + each >= long;
        parts.push(!ends || b < 8 ? `${d}:${b - 1 / 2}! -:1/2` : r.chance(0.35) ? `${d + 7}:${b - 1}!>-12 -` : from >= out ? `${d}:${b}!` : `${d}:${b - 3}!~ ${d + 4}:2~ ${d + 7}:1`);
      }
      return notes(parts.join(" "));
    }
    // Struck with the feet; the last bar of a stay is one long slide.
    return join(Array.from({ length: long }, (_, i) => {
      const { steps } = feet(from + i);
      if (i === long - 1 && long > 1) return notes(r.pick(`${d}:3/2!~ ${d + 7}:3/2~ ${d + 4}:1`, `${d + 7}:5/2!~ ${d}:3/2`, `${d}:2!~ ${d + 4}:1~ ${d + 7}:1`));
      return notes(steps.map((s, k) => {
        const dur = q(((steps[k + 1] ?? 16) - s) / 4), other = k && r.chance(0.12 + 0.3 * wild) ? r.pick(4, 7) : 0;
        return `${d + other}:${dur}!${other && k + 1 < steps.length ? "~" : ""}`;
      }).join(" "));
    }));
  })).filter((e) => e.at >= 4 * comes);
  // One gate over the whole night: it opens with the heat, and swings a little by itself.
  const swings = r.between(0.4, 1.4), points = Array.from({ length: 28 }, (_, i) => i / 27);
  const open = points.map((x) => clip(-0.75 - 0.25 * dark + 1.25 * along(heat, x * bars) + 0.22 * Math.sin(6.283 * (x * 3.5 + swings))));
  const grit = points.map((x) => clip(-0.75 + along(heat, x * bars) * (0.75 + 0.65 * wild) + (x * bars > S ? 0.15 : 0)));
  return line.curve({ open, grit });
}

// ---- A song ----

export default function trap(rand, mood) {
  const { dark, long, wild } = mood, size = rand.pick(5, 7, 9), bpm = rand.int(128, 150);
  const mode = rand.chance(0.15 + 0.7 * dark) ? rand.pick("phrygian", "harmonic", "hijaz", "minor") : rand.pick("dorian", "minor", "mixolydian");
  const tonic = rand.int(0, 11), { scale } = readKey(`c ${mode}`), plan = { ...night(rand.fork("night"), mood, size, bpm), dark }, { S, h, out, beat, bars, home, kind, heat } = plan;
  const away = mod(tonic + plan.turn, 12), keyAt = (bar) => (bar >= S && !(home && bar >= home) ? away : tonic);
  const semis = (d) => scale[mod(d - 1, 7)] + 12 * Math.floor((d - 1) / 7), rubs = (a, b) => [1, 11].includes(mod(semis(a) - semis(b), 12));
  /** A degree where the 808 can say it: from 41 Hz to 82. */
  const low = (d, bar) => { let own = d; while (24 + keyAt(bar) + semis(own) < 28) own += 7; while (24 + keyAt(bar) + semis(own) >= 40) own -= 7; return own; };
  const spans = ground(rand.fork("ground"), plan, scale, size, long), rootAt = (bar) => spans.findLast((s) => s.from <= bar + 1e-9).root, thinks = thought(rand.fork("thought"), size);

  // The feet before it and the feet after it are not the same feet.
  const gaits = rand.shuffle(["nod", "drill", "stroll", "creep"]), [one, two] = [0, 1].map((i) => road(rand.fork(`road/${i}`), i && gaits[1] === "creep" ? "nod" : gaits[i], i ? Math.min(1, wild + 0.2) : wild));
  const feet = (bar) => (bar >= S ? two[(bar - S) % two.length] : one[bar % one.length]);

  // ---- Who is there ----
  const octave = tonic > 6 ? 3 : 4, near = { octave, cut: 220, room: -13, echo: -15 };
  const SINGERS = {
    bell: () => bell(dark > 0.5 ? "dark" : "glass", { ...near, level: 0 }), voice: () => voice(rand.pick("ah", "oh", "oo"), { ...near, level: -1 }), flute: () => flute({ ...near, level: -2 }),
    trumpet: () => trumpet({ ...near, mute: "harmon", level: -2 }), musicbox: () => musicbox({ ...near, octave: octave + 1, level: -2 }),
  };
  const [singer, other] = rand.shuffle(Object.keys(SINGERS)), kit = rand.pick("machine", "tight", "wide", "dusty");
  const players = {
    engine: sub808({ level: -3, ring: rand.between(3.5, 6), glide: rand.between(0.07, 0.16), drive: shade(wild, 1.6, 4), grit: shade(dark, 0.9, 1.4) }),
    [singer]: SINGERS[singer](), [other]: SINGERS[other](),
    feet: drums(kit, { level: -4, press: 0.45 }), hands: drums(kit, { level: -4, press: 0.35, room: shade(dark, -20, -12) }), hats: drums(rand.pick("tight", "machine", "dusty"), { level: -11, pan: rand.between(-0.3, 0.3), room: -20 }),
    glow: rand.pick(() => haze(dark > 0.5 ? "dark" : "air", { level: -15, octave: 3, room: -8 }), () => haze("strings", { level: -17, octave: 3, room: -8 }), () => strings("cello", { level: -15, octave: 3, room: -8 }))(),
    air: sweeps({ level: -9 }),
  };
  const lanes = Object.fromEntries(Object.keys(players).map((who) => [who, []])), bit = (line, from, to) => arc(from, to, () => line.slice(4 * from, 4 * to));

  // ---- The singer ----
  const said = [];
  /** Somebody says a line from a bar on. What he would hold a semitone from the ground gives way. */
  const says = (who, from, line, loud = 1.1) => {
    const fits = line.map((e) => {
      const root = rootAt(from + e.at / 4), sour = (d) => rubs(d, root) || rubs(d, root + 4);
      return e.dur >= 1 && sour(e.degree) ? { ...e, degree: [-1, 1, -2].map((by) => e.degree + by).find((d) => !sour(d)) ?? e.degree } : e;
    });
    said.push(...fits.events.map((e) => ({ from: from + e.at / 4, to: from + (e.at + e.dur) / 4, degree: e.degree, long: Number(e.dur) })));
    lanes[who].push(arc(from, from + line.len / 4, fits.loud(loud)));
  };
  const tells = rand.fork("telling"), breath = rand.pick(0, 2) + 2 * Math.round(3 * Math.max(0, long - 0.5)), top = S + plan.waits;
  /** Round after round of the sentence from one bar to another, never twice alike; every third is somebody else's. */
  const rounds = (from, to, k) => {
    for (let at = from; at + 2 <= to; k++) {
      const whole = k > 0 && at + size <= to, line = whole ? thinks.whole : thinks.first, own = whole ? size : 2;
      if (k > 1 && k % 3 === 2) says(other, at, line.loud(0.9).means("aches"));
      else says(singer, at, worried(tells, line, k > 1 ? 0.15 + 0.6 * wild : 0).means(k > 1 ? "sings" : "speaks"));
      if (breath >= 2 && k && at + own + 1 <= to) says(k % 3 === 2 ? singer : other, at + own + 0.25, thinks.first.take(3).up(-2), 0.7);
      at += own + (whole ? breath : 1);
    }
  };
  rounds(plan.sung, h, 0);
  // (In the quiet he has all the room there is.)
  if (kind === "ice") says(singer, h + 0.5, thinks.first.means("aches"));
  says(singer, top, thinks.sun.means("sings"), 1.25);
  if (home) { rounds(top + 7, home, 2); rounds(home, bars - 3, 1); } else rounds(top + 7, bars - 3, 2);
  says(singer, bars - 2.75, thinks.home.means("aches"), 0.85);

  // ---- Under him ----
  lanes.engine.push(arc(0, bars, engine(rand.fork("engine"), plan, spans, feet, low, thinks, wild)));
  const strokes = (from, to, what) => join(Array.from({ length: to - from }, (_, i) => what(feet(from + i), from + i)));
  const kicks = ({ steps }) => hits({ kick: Array.from({ length: 16 }, (_, i) => (steps.includes(i) ? (i ? "x" : "X") : "-")).join("") }), claps = ({ hand }) => hits({ clap: hand }), rain = weather(rand.fork("weather"), plan, wild);
  const handsIn = Math.min(h - 1, beat + rand.pick(0, 2, 4));
  lanes.feet.push(arc(beat, h, strokes(beat, h, kicks)), arc(S, out, strokes(S, out, kicks)));
  lanes.hands.push(arc(handsIn, h, strokes(handsIn, h, claps)), arc(S, out - 1, strokes(S, out - 1, claps)));
  lanes.hats.push(bit(rain, Math.max(0, beat - 1.5), h + (plan.hush > 3 ? 1.75 : 0.25)), bit(rain, S, out + 1.5));
  lanes.air.push(arc(S - 1, S, hits({ rise: "x" }, 4)), arc(S, S + 2, hits({ boom: "x" }, 8)));

  // Chords stand where the ground stands, without the note that he is leaning on.
  const chord = ({ from, bars: own, root }) => {
    const held = said.filter((e) => e.long >= 1 && e.from < from + own && e.to > from), free = (d) => !held.some((e) => rubs(e.degree, d)), all = [root, root + 4, root + 2, root + 8].filter((d, i) => !i || (free(d) && !rubs(d, root)));
    return { at: q(4 * from), dur: q(4 * own), vel: 0.7, chord: all.length > 1 ? all.slice(0, 3) : [root, root + 7] };
  };
  const veil = phrase(spans.map(chord), 4 * bars), wide = veil.curve({ bright: [-0.8, -0.2, -0.6, 0.5, 0, 0.3, -0.8], force: [-0.6, 0, -0.3, 0.4, 0.1, -0.7] }), veiled = rand.pick(1.5, 3.25, beat + 2.5);
  lanes.glow.push(bit(wide, veiled, S - 0.5), bit(wide, S + rand.pick(0, 2.5), bars - 1));

  // ---- And what is behind the door ----
  if (kind === "ice" || kind === "mirror" || dark < 0.35) {
    players.choir = voice(rand.pick("ah", "oo", "eh"), { choir: true, octave: 4, level: -16, cut: 280, room: -6, duck: 0.4 });
    const high = veil.map((e) => ({ ...e, chord: e.chord.slice(0, 2) })).curve({ force: [-0.8, 0.1, -0.5, 0.6, -0.8], open: [-0.7, 0, -0.4, 0.5, -0.6] });
    lanes.choir = [bit(high, Math.max(0, h - rand.pick(2.5, 4.5)), S), bit(high, S + 0.5, Math.min(bars - 2, S + rand.pick(13, 17, 23)))];
  }
  if (plan.brass) {
    players.brass = trombone({ ensemble: true, octave: 2, level: -7, room: -12 }); players.horns = horn({ ensemble: true, octave: 3, level: -12, room: -9 }); players.fists = drums("steel", { level: -8, press: 0.5, room: -12 });
    const until = home ?? out, figures = rand.shuffle(["-:1/2 R:1/2@stac -:1/2 R:1/2@stac - R:1", "R:1/2@stac - R:1/2@stac - O:1/2 R:1/2", "- R:3/2 -:1/2 O:1/2@stac R:1/2@stac", "R:3 -"]), down = (root) => (root > 5 ? root - 7 : root);
    lanes.brass = [arc(S, until, join(Array.from({ length: until - S }, (_, i) => { const root = down(rootAt(S + i)); return notes(figures[i % 3].replaceAll("R", root).replaceAll("O", root + 4)); })))];
    lanes.horns = [arc(S, until, join(spans.filter((s) => s.from >= S && s.from < until).map((s) => notes(`${down(s.root) + 4}:${4 * s.bars - 1} -`))).curve({ force: [0.3, -0.4, 0.2, -0.5, 0.6], open: [0.8, -0.4, 0.3, 0.9] }))];
    lanes.fists = [arc(S, until, strokes(S, until, ({ hand }) => hits({ snare: hand.replaceAll("3", "x").replaceAll("o", "-") })))];
  }

  const signs = { road: beat ? "headlights" : "already moving", back: "the same road home", out: "engine off" }, key = (bar) => `${NAMES[keyAt(bar)]} ${mode}`, there = (bar) => ({ key: key(bar), pace: plan.pace });
  const marks = [[0, beat ? "before anybody" : signs.road], ...(beat ? [[beat, signs.road]] : []), [h, plan.says[0]], [S, plan.says[1], there(S)], ...(home ? [[home, signs.back, there(home)]] : []), [out, signs.out, there(out)]];
  const moves = {
    [singer]: { room: [[0, -7], [beat + 2, -13], [h, -6], [S, -17], [out, -12], [bars, -5]], echo: [[0, -12], [h - 3, -14], [h, -6], [S, -19], [out, -13], [bars, -7]] },
    engine: { level: [[0, -6], [beat + 2, -3], [h, -5], [S, -2.5], [out, -4], [bars, -10]] },
  };
  const desk = {
    room: room({ seconds: rand.pick(rand.between(0.7, 1.4), rand.between(2.2, 6)), size: rand.between(0.5, 2.2), dark: shade(dark, 0.15, 0.8), over: 180 }),
    echo: echo({ beats: rand.pick(3 / 4, 3 / 2, 5 / 4), again: rand.between(0.34, 0.58), dark: shade(dark, 0.3, 0.8), into: "room" }),
  };
  const title = `${rand.pick("Cold", "Black", "Late", "Velvet", "Chrome", "Empty", "Borrowed", "Ninth")} ${rand.pick("exits", "headlights", "saints", "elevator", "winter", "trumpets", "motorway", "basement")}`;
  return song({ title, kind, key: key(0), bpm, swing: rand.pick(0.5, 0.5, rand.between(0.52, 0.57)), players, desk }, () => sail({ bars, heat, lanes, marks, moves }));
}
