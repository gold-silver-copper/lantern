// What each genre looks like. A scene draws only what sounds: the players'
// own waves, where a tape's head is, how far a mouth is open, where an 808 has
// slid to. `see` says what is at a frame.

const TAU = 2 * Math.PI;
const ink = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** The colours of a genre: its ground, and a colour for each player in turn. */
export const LOOKS = {
  breakcore: { ground: ["#0d0716", "#1c0b2b"], inks: ["#ff4f7b", "#ffb52e", "#7c6bff", "#5ff0d2", "#ff8fd0", "#6f7dd6", "#fff3a0", "#9b8cb8"] },
  dubstep: { ground: ["#04110c", "#0a1f1a"], inks: ["#e9f7d0", "#a8ff3e", "#ff5edb", "#2fe6c0", "#ffd84a", "#58b7ff", "#b48bff", "#7fa893"] },
  trap: { ground: ["#060a18", "#101b3a"], inks: ["#dfe8ff", "#ff7a3c", "#7fd8ff", "#c6a4ff", "#4f78d8", "#ffd9a0", "#ff9db8", "#7d8db8"] },
  thall: { ground: ["#0b0a0a", "#191312"], inks: ["#e8dcd0", "#ff6a35", "#ffb45c", "#c23b2b", "#8a4b3a", "#9fd6e8", "#f3e4b8", "#6d8c9b"] },
};
const looks = new Map();
export const look = (name) => {
  const key = name in LOOKS ? name : "breakcore";
  if (!looks.has(key)) looks.set(key, { ground: LOOKS[key].ground.map(ink), inks: LOOKS[key].inks.map(ink), css: LOOKS[key].inks, grounds: LOOKS[key].ground });
  return looks.get(key);
};

/**
 * What a scene is given of the moment. Its players are by name; `struck` says
 * how lately a player struck something (1 just now, falling), `wave` its own
 * sound at a place from 0 to 1.
 */
export class See {
  constructor(score, reels) {
    this.score = score; this.reels = reels ?? [];
    this.by = Object.fromEntries(score.players.map((name, p) => [name, { name, p, next: 0, events: score.events.filter((e) => e[2] === p) }]));
    this.trace = null; this.frame = 0;
  }
  at(frame, trace) { this.frame = frame; this.trace = trace; this.beat = (frame / this.score.perBar) * 4; this.bar = frame / this.score.perBar; this.heat = this.score.sections.findLast((s) => s.bar <= this.bar)?.heat ?? 0; }
  has(name) { return name in this.by; }
  p(name) { return this.by[name]?.p ?? 0; }
  /** The events of a player that touch from one frame to another. */
  during(name, from, to) {
    const who = this.by[name];
    if (!who) return [];
    const all = who.events;
    let [a, b] = [0, all.length];
    while (a < b) { const m = (a + b) >> 1; all[m][0] < from - this.score.perBar * 2 ? (a = m + 1) : (b = m); }
    const out = [];
    for (; a < all.length && all[a][0] < to; a++) if (all[a][0] + all[a][1] > from) out.push(all[a]);
    return out;
  }
  struck(name, what = null, fall = 0.12) {
    const all = this.during(name, this.frame - 48000 * fall * 5, this.frame + 1);
    let x = 0;
    for (const e of all) if (e[0] <= this.frame && (what === null || e[3] === what)) x = Math.max(x, e[4] * Math.exp(-(this.frame - e[0]) / 48000 / fall));
    return x;
  }
  seen(name) {
    const who = this.by[name];
    if (!who || !this.trace) return { pitch: 0, on: 0, mouth: 0 };
    const s = this.trace.seen, i = 3 * who.p;
    return { pitch: s[i], on: s[i + 1], mouth: s[i + 2] };
  }
  wave(name, x) {
    const who = this.by[name];
    if (!who || !this.trace) return 0;
    const at = clamp(x) * 238, k = at | 0, i = who.p * 240 + k;
    return ((this.trace.scope[i] + (this.trace.scope[i + 1] - this.trace.scope[i]) * (at - k)) || 0) / 127;
  }
  /** That wave as if it were as loud as it could be: its shape. */
  shape(name, x) {
    const who = this.by[name];
    if (!who || !this.trace) return 0;
    if (who.of !== this.trace) {
      who.of = this.trace; who.peak = 6;
      for (let i = who.p * 240, end = i + 240; i < end; i++) who.peak = Math.max(who.peak, Math.abs(this.trace.scope[i]));
    }
    return (this.wave(name, x) * 127) / who.peak;
  }
  loud(name) {
    const who = this.by[name];
    if (!who || !this.trace) return 0;
    let s = 0;
    for (let i = who.p * 240, end = i + 240; i < end; i += 4) s += this.trace.scope[i] ** 2;
    return Math.min(1, Math.sqrt(s / 60) / 48);
  }
  /** A pitch as a height from 0 to 1 among all a player's. */
  high(name, pitch) {
    const who = this.by[name];
    if (!who) return 0.5;
    if (!who.range) { const all = who.events.map((e) => e[3]).filter((x) => typeof x === "number"); who.range = all.length ? [Math.min(...all), Math.max(...all)] : [0, 1]; }
    const [a, b] = who.range;
    return b > a ? (pitch - a) / (b - a) : 0.5;
  }
}

/** A tune as lights that go round (or by): shared by scenes. */
const ring = (g, x, y, r, thick, color, light, n = 40, from = 0, long = TAU) => {
  for (let i = 0; i < n; i++) { const [a, b] = [from + (long * i) / n, from + (long * (i + 1)) / n]; g.line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, thick, color, light, thick * 1.5); }
};

// ---- Breakcore: the tape is a ring, and the head jumps across it ----
function breakcore(g, s, { inks }, calm) {
  const perBar = s.score.perBar;
  g.up = 0.2;
  const size = Math.min(1, g.aspect) * 0.54;
  const kick = Math.max(s.struck("stomp", null, 0.14), s.struck("drums", "kick", 0.1));
  const r = size * (1 + 0.03 * kick);
  const angle = (x) => TAU * (0.25 - x);
  const now = s.during("drums", s.frame - perBar, s.frame + 1).filter((e) => e[3] === "tape");
  const here = now.findLast((e) => e[0] <= s.frame && s.frame < e[0] + e[1]);
  const reel = s.reels[here?.[5] ?? now.at(-1)?.[5] ?? 0];
  // The tape itself, as loud as it is at each place.
  const parts = 180;
  for (let i = 0; i < parts; i++) {
    const x = i / parts, a = angle(x);
    const h = reel ? Math.max(...[0, 1, 2, 3].map((k) => reel[(i * 4 + k) % 720])) / 255 : 0.1;
    const lit = here && x >= here[6] - 0.003 && x <= here[7] + 0.003;
    const [c, n] = [Math.cos(a), Math.sin(a)];
    const out = 0.02 + 0.13 * h * size;
    g.line(c * (r - out), n * (r - out), c * (r + out), n * (r + out), 0.0028, lit ? inks[0] : inks[7], lit ? 1.1 : 0.15 + 0.3 * h, 0.004);
  }
  // Every cut of the last bar: from where the head was to where it went.
  let before = null;
  for (const e of now) {
    const age = (s.frame - e[0]) / perBar;
    const start = e[8] ? e[7] : e[6], end = e[8] ? e[6] : e[7];
    if (before !== null) {
      const [a, b] = [angle(before), angle(start)];
      const far = Math.abs(((before - start + 1.5) % 1) - 0.5);
      if (far > 0.004) g.line(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86, Math.cos(b) * r * 0.86, Math.sin(b) * r * 0.86, 0.0016 + 0.003 * (1 - age), e[8] ? inks[3] : inks[0], 0.75 * (1 - age) ** 2, 0.004);
    }
    before = end;
  }
  if (here) {
    const x = (s.frame - here[0]) / here[1];
    const place = here[8] ? here[7] + (here[6] - here[7]) * x : here[6] + (here[7] - here[6]) * x;
    const a = angle(place), hit = Math.exp(-((s.frame - here[0]) / 48000) / 0.05);
    g.dot(Math.cos(a) * r, Math.sin(a) * r, 0.014 + 0.02 * hit, here[8] ? inks[3] : inks[6], 1.6, 0.03);
    g.line(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2, 0.003, inks[6], 1.2, 0.005);
  }
  // The bass is the hub: its own wave, wound round.
  const low = s.loud("low"), hub = r * (0.2 + 0.1 * low);
  for (let i = 0; i < 96; i++) {
    const [u, v] = [i / 96, (i + 1) / 96];
    const f = (x) => hub * (1 + 0.55 * s.wave("low", Math.abs(2 * x - 1)));
    g.line(Math.cos(u * TAU) * f(u), Math.sin(u * TAU) * f(u), Math.cos(v * TAU) * f(v), Math.sin(v * TAU) * f(v), 0.003 + 0.005 * low, inks[2], 0.25 + low, 0.006);
  }
  // The tune goes round outside, once in four bars; the others further in, once in two.
  for (const [name, color, bars, from, deep] of [["tune", 3, 4, 1.24, 0.3], ["other", 4, 2, 0.42, 0.26], ["word", 6, 4, 1.24, 0.3]]) {
    for (const e of s.during(name, s.frame - perBar * bars * 0.8, s.frame + 1)) {
      const age = (s.frame - e[0]) / perBar / bars, on = s.frame < e[0] + e[1];
      const a = TAU * (0.25 - e[0] / perBar / bars), b = a - TAU * Math.min(e[1], s.frame - e[0]) / perBar / bars;
      const h = r * (from + deep * s.high(name, e[3])), light = on ? 1.3 : 0.5 * Math.max(0, 1 - age * 1.25) ** 2;
      const n = Math.max(1, Math.ceil((a - b) * 10));
      ring(g, 0, 0, h, on ? 0.007 : 0.003, inks[color], light, n, b, a - b);
      if (on) g.dot(Math.cos(b) * h, Math.sin(b) * h, 0.012, inks[color], 1.5, 0.035);
    }
  }
  // Chords are how wide the night is.
  const bed = s.loud("bed");
  for (const e of s.during("bed", s.frame, s.frame + 1)) { const h = 1.25 + 0.75 * s.high("bed", e[3]); ring(g, 0, 0, h * r, 0.03, inks[5], 0.05 + 0.1 * bed, 48); }
  const stomp = s.during("stomp", s.frame - perBar / 3, s.frame + 1).at(-1);
  if (stomp && stomp[0] <= s.frame) { const t = (s.frame - stomp[0]) / perBar * 3; ring(g, 0, 0, r * (0.3 + 1.9 * t), 0.012 * (1 - t) + 0.002, inks[1], 0.9 * (1 - t) ** 2, 64); }
  return { keep: 0.9, move: [1 + 0.004 * calm + 0.02 * kick * calm, 0.004 * calm * (here?.[8] ? -3 : 1), 0, 0], shake: [0, 0.006 * kick * calm], split: 0.0015 + 0.008 * kick * calm };
}

// ---- Dubstep: mouths, open as far as they are ----
function dubstep(g, s, { inks }, calm) {
  const { perBar } = s.score;
  const names = s.score.players.filter((n) => ["deep", "wub", "yoi", "growl", "bark", "tear"].includes(n));
  g.up = 0;
  const kick = s.struck("drums", "kick", 0.1), snare = s.struck("drums", "snare", 0.16);
  s.ease ??= Object.fromEntries(names.map((n) => [n, 0]));
  names.forEach((name, i) => {
    const m = s.seen(name), loud = s.loud(name);
    const speaks = m.on > 0.3 ? 1 : 0;
    s.ease[name] += (speaks - s.ease[name]) * (speaks ? 0.4 : 0.07);
    const big = s.ease[name];
    const side = names.length === 1 ? 0 : (i / (names.length - 1)) * 2 - 1;
    const x = side * g.aspect * 0.52 * (1 - 0.72 * big), y = 0.24 + (i % 2 ? 0.12 : -0.05) * (1 - big);
    const wide = (0.16 + 0.62 * big) * Math.min(1.25, g.aspect * 0.8), open = (0.015 + (0.62 * m.mouth + 0.05) * big) * 0.85;
    const color = inks[1 + (i % 3)], n = 56;
    // Lips: thick in the middle, and they shiver with what they say.
    for (const up of [1, -1]) {
      let [px, py] = [x - wide, y];
      for (let k = 1; k <= n; k++) {
        const u = k / n, a = Math.sin(Math.PI * u) ** 0.75;
        const bow = up > 0 ? 1 - 0.16 * Math.exp(-(((u - 0.5) / 0.1) ** 2)) : 1.12;
        const qx = x - wide + 2 * wide * u, qy = y + up * open * a * bow + 0.035 * big * s.wave(name, u) * a;
        g.line(px, py, qx, qy, 0.004 + 0.026 * big * a * (0.5 + 0.5 * loud), color, 0.22 + 0.7 * big, 0.012);
        [px, py] = [qx, qy];
      }
    }
    if (big < 0.05) return;
    // What is in it: its own sound, higher the wider it is open.
    for (let row = -2; row <= 2; row++) {
      let last = null;
      for (let k = 0; k <= n; k++) {
        const u = k / n, a = Math.sin(Math.PI * u) ** 0.75;
        const qx = x - wide * 0.96 + 1.92 * wide * u;
        const qy = y + (row / 2.6) * open * a * 0.8 + s.shape(name, (u + 0.17 * (row + 2)) % 1) * open * a * 0.2;
        if (last) g.line(last[0], last[1], qx, qy, 0.0018, mix(color, inks[0], 0.45), (0.5 - 0.1 * Math.abs(row)) * big * (0.3 + m.mouth), 0.004);
        last = [qx, qy];
      }
    }
    g.dot(x, y, wide * 0.5, color, 0.10 * big * m.mouth, wide * 0.6);
  });
  // The floor is the sub.
  const low = s.loud("low");
  for (let layer = 0; layer < 3; layer++) {
    let last = null;
    for (let k = 0; k <= 72; k++) {
      const u = k / 72, x = (u * 2 - 1) * g.aspect;
      const y = -0.5 - layer * 0.07 + s.wave("low", (u + layer * 0.21) % 1) * 0.16 * (1 - layer * 0.25) * (0.3 + low);
      if (last) g.line(last[0], last[1], x, y, 0.003 + 0.012 * low / (layer + 1), inks[4], (0.25 + 0.9 * low) / (layer + 1), 0.01);
      last = [x, y];
    }
  }
  // A snare is a wall on both sides, a kick the floor coming up.
  for (const side of [-1, 1]) for (let k = 0; k < 3; k++) g.line(side * g.aspect * (0.97 - 0.05 * k), -1, side * g.aspect * (0.97 - 0.05 * k), 1, 0.012, inks[0], (0.8 * snare * calm) / (k + 1) ** 2, 0.03);
  g.line(-g.aspect, -1, g.aspect, -1, 0.03, inks[4], 0.9 * kick, 0.14);
  // What there is before a drop: chords as fog, and the tune over it.
  const fog = s.loud("bed");
  for (const e of s.during("bed", s.frame, s.frame + 1)) { const y = -0.45 + 1.1 * s.high("bed", e[3]); g.line(-g.aspect, y, g.aspect, y + 0.05 * Math.sin(s.beat * 0.2 + e[3]), 0.02, inks[5], 0.05 + 0.2 * fog, 0.16); }
  for (const [name, color] of [["tune", 5], ["line", 6], ["word", 0]]) for (const e of s.during(name, s.frame - perBar * 1.5, s.frame + 1)) {
    const t = (s.frame - e[0]) / perBar, on = s.frame < e[0] + e[1], h = s.high(name, e[3]);
    const x = ((e[0] / perBar) % 4) / 2 - 1, y = -0.2 + 0.95 * h;
    const long = Math.min(e[1], s.frame - e[0]) / perBar / 2;
    g.line(x * g.aspect * 0.9, y, (x + long) * g.aspect * 0.9, y, on ? 0.012 : 0.005, inks[color], on ? 1.2 : 0.5 * Math.max(0, 1 - t / 1.5) ** 2, 0.02);
  }
  return { keep: 0.86 + 0.06 * (1 - s.heat), move: [1 + 0.02 * kick * calm + 0.006 * calm, 0, 0, -0.002 * calm], shake: [0.004 * snare * Math.sin(s.frame) * calm, -0.01 * kick * calm], split: 0.002 + 0.012 * snare * calm };
}

// ---- Trap: a road at night. The road is the 808 ----
function trap(g, s, { inks }, calm) {
  const { perBar } = s.score;
  const kick = s.struck("drums", "kick", 0.12);
  const ahead = perBar * 3;
  g.up = 0;
  const horizon = 0.3;
  // How large something so far ahead is: 1 here, less and less.
  const near = (f) => 1 / (1 + (5.2 * (f - s.frame)) / ahead);
  const side = (pitch) => (s.high("low", pitch) - 0.5) * 1.5;
  // Where the 808 is at a frame, as it is written.
  const line = s.during("low", s.frame - perBar, s.frame + ahead);
  const lane = (f) => {
    const i = line.findLastIndex((e) => e[0] <= f);
    if (i < 0) return line.length ? side(line[0][3]) : 0;
    const e = line[i], x = (f - e[0]) / e[1];
    const from = e[7] === 0 && i && line[i - 1][7] ? side(line[i - 1][3]) : side(e[3]);
    const slid = from + (side(e[3]) - from) * (1 - Math.exp(-(f - e[0]) / 3400));
    return e[5] ? slid + (side(e[3] + e[5]) - side(e[3])) * clamp((x - 0.2) / 0.55) ** 2 : slid;
  };
  s.road = (s.road ?? 0) + (lane(s.frame) - (s.road ?? 0)) * 0.12;
  const put = (f, x, y) => { const k = near(f); return [(x - s.road * 0.85) * k * 1.1, horizon + (y - 0.72 - horizon) * k, k]; };
  const steps = 72, low = s.loud("low");
  let last = null;
  for (let i = 0; i <= steps; i++) {
    const f = s.frame + ahead * (i / steps) ** 1.7;
    const on = line.some((e) => e[0] <= f && f < e[0] + e[1]);
    const [x, y, k] = put(f, lane(f), i < 22 ? 0.06 * s.wave("low", i / 22) * (1 - i / 22) : 0);
    if (last && on) {
      // (Flat on the ground: rungs across it, closer and closer.)
      const wide = 0.2 * k * (1 + 0.25 * low);
      for (let j = 0; j < 3; j++) { const u = j / 3, mx = last[0] + (x - last[0]) * u, my = last[1] + (y - last[1]) * u; g.line(mx - wide, my, mx + wide, my, 0.004 + 0.012 * k, inks[1], (0.07 + (i < 14 ? 0.16 * low : 0)) * (0.5 + 0.5 * k), 0.012 * k + 0.004); }
      for (const e of [-1, 1]) g.line(last[0] + e * last[2] * 0.2, last[1], x + e * k * 0.2, y, 0.003 + 0.004 * k, inks[5], 0.8 * k + 0.12, 0.005);
    }
    last = [x, y, k];
  }
  // The ground goes by in beats, and a gate stands at every clap.
  for (let b = Math.ceil(s.beat); b < s.beat + 12; b++) { const f = (b * perBar) / 4, k = near(f), y = horizon + (-0.72 - horizon) * k; g.line(-g.aspect * 1.2, y, g.aspect * 1.2, y, 0.0015 + 0.002 * k, inks[4], (b % 4 ? 0.16 : 0.42) * (0.3 + k), 0.004); }
  for (const e of s.during("drums", s.frame - perBar / 12, s.frame + ahead)) {
    const k = near(e[0]);
    if (e[0] < s.frame && e[3] !== "clap") continue;
    const at = (x, y) => put(e[0], x, y);
    if (e[3] === "clap" || (e[3] === "snare" && e[4] > 0.7)) {
      const past = e[0] < s.frame ? Math.exp(-(s.frame - e[0]) / 1500) : 1;
      const c = lane(e[0]), [xl, yl] = at(c - 0.62, 0), [xr, yr] = at(c + 0.62, 0), top = yl + 1.05 * k;
      for (const [a, b, u, v] of [[xl, yl, xl, top], [xr, yr, xr, top], [xl, top, xr, top]]) g.line(a, b, u, v, 0.004 + 0.012 * k, inks[6], (0.15 + 0.9 * k * k) * past, 0.012);
    } else if (e[3] === "hat" || e[3] === "open") {
      // Hats are the posts along the verge: a roll is a fence.
      for (const m of [-1, 1]) { const [x, y] = at(lane(e[0]) + m * 1.05, 0); g.line(x, y, x, y + (0.1 + 0.16 * e[4]) * k * (e[3] === "open" ? 2 : 1), 0.0015 + 0.005 * k, inks[0], (0.1 + 0.9 * k * k) * (0.4 + e[4] * 0.6), 0.005); }
    } else if (e[3] === "kick") { const [x, y] = at(lane(e[0]), 0); g.line(x - 0.19 * k, y, x + 0.19 * k, y, 0.006 + 0.016 * k, inks[1], 0.25 + 0.9 * k * k, 0.012); }
  }
  // The tune hangs over the road as lights, and each bursts as it is reached.
  for (const [name, color, h0, h1, off] of [["hook", 2, 0.75, 0.75, 0], ["other", 3, 0.95, 0.6, 0.5], ["far", 5, 1.2, 0.4, -0.5], ["word", 6, 0.8, 0.6, -0.35]]) for (const e of s.during(name, s.frame - perBar / 2, s.frame + ahead)) {
    const h = s.high(name, e[3]);
    if (e[0] > s.frame) {
      const [x, y, k] = put(e[0], (h - 0.5) * 1.7 + off, h0 + h1 * h);
      const [u, v] = put(e[0] + Math.min(e[1], perBar / 2), (h - 0.5) * 1.7 + off, h0 + h1 * h);
      g.line(x, y, u, v, 0.003 + 0.01 * k, inks[color], 0.2 + 0.7 * k, 0.012);
    } else {
      const t = (s.frame - e[0]) / 48000, x = ((h - 0.5) * 1.7 + off - s.road * 0.85) * 1.1, y = h0 - 0.72 + h1 * h, on = s.frame < e[0] + e[1];
      ring(g, x, y, 0.03 + 0.22 * (1 - Math.exp(-t * 3)), 0.0025, inks[color], 0.8 * Math.exp(-t * 3), 30);
      if (on) g.dot(x, y, 0.022 * (1 + 0.6 * Math.abs(s.wave(name, 0.5))), inks[color], 1.3 * Math.exp(-t * 0.8), 0.06);
    }
  }
  // The sky is whoever holds the chords.
  const bed = s.loud("bed");
  for (const e of s.during("bed", s.frame, s.frame + 1)) { const h = s.high("bed", e[3]); g.line(-g.aspect, horizon + 0.04 + 0.6 * h, g.aspect, horizon + 0.04 + 0.6 * h, 0.01, inks[4], 0.05 + 0.24 * bed, 0.14); }
  g.line(-g.aspect, horizon, g.aspect, horizon, 0.0015, inks[4], 0.5, 0.02);
  return { keep: 0.8, move: [1 + 0.016 * calm + 0.02 * kick * calm, 0, 0, 0], shake: [0, -0.008 * kick * calm], split: 0.001 + 0.004 * kick * calm };
}

// ---- Thall: strings, and very little else ----
function thall(g, s, { inks }, calm) {
  const { perBar } = s.score;
  const kick = s.struck("drums", "kick", 0.07), snare = s.struck("drums", "snare", 0.2), china = s.struck("drums", "china", 0.25);
  const lowest = Math.min(...["riff", "wall", "bass"].flatMap((n) => (s.has(n) ? s.by[n].events.map((e) => (typeof e[3] === "number" ? e[3] : 99)) : [99])));
  g.up = 0;
  const strings = 8, open = [0, 7, 12, 17, 22, 27, 31, 36];
  const y = (i) => -0.4 + i * 0.085 + 0.003 * i * i;
  // Which string a note is on, and where on it a finger stops it.
  const place = (midi) => { const up = midi - lowest; let i = 0; while (i + 1 < strings && open[i + 1] <= up) i++; return [i, 1 - 2 ** (-(up - open[i]) / 12)]; };
  const left = -g.aspect * 1.02, right = g.aspect * 1.02, long = right - left;
  const shaking = new Map();
  for (const [name, color] of [["wall", 2], ["bass", 3], ["riff", 1]]) {
    for (const e of s.during(name, s.frame - perBar / 2, s.frame + 1)) {
      if (e[0] > s.frame) continue;
      const over = Math.max(0, s.frame - e[0] - e[1]) / 48000, fade = Math.exp(-over / 0.03) * (e[8] ? Math.exp(-(s.frame - e[0]) / 48000 / 0.14) : 1);
      if (fade < 0.02) continue;
      const [i, stop] = place(e[3] + (e[5] ? e[5] * clamp((s.frame - e[0]) / e[1]) : 0));
      shaking.set(i, { name, color, stop, fade, mute: e[8], hit: Math.exp(-(s.frame - e[0]) / 48000 / 0.05) });
    }
  }
  for (let i = 0; i < strings; i++) {
    const at = shaking.get(i), thick = 0.0052 - i * 0.00045;
    if (!at) { g.line(left, y(i), right, y(i), thick, inks[4], 0.42, 0.004); continue; }
    const from = left + long * at.stop, loud = 0.35 + 0.65 * s.loud(at.name);
    g.line(left, y(i), from, y(i), thick, inks[4], 0.3, 0.003);
    const n = 120;
    let last = [from, y(i)];
    for (let k = 1; k <= n; k++) {
      const u = k / n, belly = Math.sin(Math.PI * u) ** 0.6;
      const v = y(i) + (0.3 - 0.02 * i) * belly * at.fade * loud * s.shape(at.name, u) * (at.mute ? 0.5 : 1);
      const x = from + (right - from) * u;
      g.line(last[0], last[1], x, v, thick * (1 + at.hit), mix(inks[at.color], inks[0], 0.35 * at.hit), (0.9 + 1.2 * at.hit) * (0.3 + 0.7 * at.fade), 0.007 + 0.014 * at.hit);
      last = [x, v];
    }
    if (at.stop > 0) g.dot(from, y(i), 0.012, inks[0], 0.9 * at.fade, 0.03);
  }
  // A kick is a weight on the floor; a snare a slit of light; a china its splinters.
  g.line(left, -0.66, right, -0.66, 0.02 + 0.04 * kick, inks[3], 0.15 + 1.1 * kick, 0.08);
  g.line(0, -1, 0, 1, 0.002 + 0.006 * snare, inks[0], 0.9 * snare * calm, 0.05 + 0.1 * snare);
  if (china > 0.03) for (let k = 0; k < 14; k++) { const a = k * 2.399 + Math.floor(s.beat) * 1.7, r0 = 0.25 + 0.5 * (1 - china), r1 = r0 + 0.35 * china; g.line(Math.cos(a) * r0 * g.aspect * 0.6, 0.35 + Math.sin(a) * r0 * 0.6, Math.cos(a) * r1 * g.aspect * 0.6, 0.35 + Math.sin(a) * r1 * 0.6, 0.0016, inks[2], 0.7 * china, 0.004); }
  // Far over it, somebody plays: each note a lamp that is left behind.
  for (const [name, color] of [["far", 5], ["lead", 6], ["keys", 7]]) for (const e of s.during(name, s.frame - perBar * 2, s.frame + 1)) {
    if (e[0] > s.frame) continue;
    const t = (s.frame - e[0]) / perBar, h = s.high(name, e[3]), on = s.frame < e[0] + e[1];
    const x = (((e[0] / perBar) % 4) / 4 - 0.5 + (0.5 / 4) * Math.min(t, 1) * 0.3) * 1.7 * g.aspect, v = 0.5 + 0.42 * h;
    const light = on ? 1.2 : 0.7 * Math.max(0, 1 - t / 2) ** 2;
    g.dot(x, v, on ? 0.012 : 0.006, inks[color], light, 0.07);
    ring(g, x, v, 0.05 + 0.22 * t, 0.0014, inks[color], 0.35 * Math.max(0, 1 - t / 2) ** 2, 28);
  }
  const bed = s.loud("bed");
  for (const e of s.during("bed", s.frame, s.frame + 1)) { const h = s.high("bed", e[3]); g.line(left, 0.2 + 0.7 * h, right, 0.2 + 0.7 * h, 0.01, inks[7], 0.03 + 0.14 * bed, 0.2); }
  return { keep: 0.84 + 0.1 * (1 - s.heat), move: [1 + 0.004 * calm, 0, 0, -0.001 * calm], shake: [0.003 * snare * calm * Math.sin(s.frame), -0.014 * kick * calm], split: 0.001 + 0.006 * kick * calm };
}

export const SCENES = { breakcore, dubstep, trap, thall };
