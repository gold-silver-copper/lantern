// What sounds, as code: the section of the song that is heard, written out,
// and a little light on each character as it is played.

import { barOf } from "../engine/bars.js";
import { page } from "./page.js";

/** The colours of a genre: its ground, and one for each player in turn. */
const LOOKS = {
  breakcore: { ground: ["#0f0a16", "#1b1226"], inks: ["#ff5f87", "#ffb84a", "#9a8cff", "#5fe6cb", "#ff9bd4", "#8fa0ff", "#fff0a0", "#b7a6da"] },
  dubstep: { ground: ["#07120e", "#10201a"], inks: ["#eaf5d6", "#b4f45a", "#ff7ddf", "#4fe3c4", "#ffd75e", "#7cc4ff", "#c0a0ff", "#94c2ae"] },
  // A cellar with one red lamp.
  "deep-dubstep": { ground: ["#0c0507", "#1a0b0e"], inks: ["#e9d8c4", "#a83232", "#ff6b3d", "#c9a15a", "#7d8fb3", "#d98f8f", "#6fa08c", "#b98fc4"] },
  longwave: { ground: ["#03151b", "#092b35"], inks: ["#ecfaff", "#50f8db", "#ffbc72", "#73b8ff", "#ff8f88", "#b1e3cb", "#baa7ff", "#76a4b3"] },
  riddim: { ground: ["#100918", "#251134"], inks: ["#fff6db", "#fdb82d", "#64ffd6", "#ff478e", "#b099ff", "#d6f861", "#69d6ff", "#d9a4ac"] },
  tearout: { ground: ["#140707", "#231010"], inks: ["#ffe9d6", "#ff3b2f", "#ff9a3c", "#c7f05a", "#ff6fa5", "#8ad0e6", "#e0b49a", "#b39c94"] },
  trap: { ground: ["#090d1a", "#131b32"], inks: ["#e3eaff", "#ff8c55", "#86d8ff", "#cbb0ff", "#7f9ff0", "#ffd9a0", "#ffa6bf", "#a0b0dc"] },
  "black-metal": { ground: ["#0b0c0e", "#16181c"], inks: ["#eef0f2", "#c9d3df", "#9fb2c8", "#e2574c", "#8c9aa8", "#d9c9a8", "#b7c4b1", "#7f8fa6"] },
  "dungeon-synth": { ground: ["#0f0d08", "#1d1910"], inks: ["#f0d9a0", "#d99a4e", "#a8b56a", "#c7a3d1", "#8fb8a8", "#e8c9b0", "#b98a6a", "#9da7c9"] },
  baroque: { ground: ["#120b0c", "#221516"], inks: ["#f3dfc0", "#e0a458", "#d97a6c", "#9fbf9a", "#c9b3e6", "#e8c7a0", "#a9c4d6", "#d8a0b0"] },
  "witch-house": { ground: ["#0a0a10", "#15151f"], inks: ["#e6e6f2", "#c58cff", "#7de3d1", "#f27aa8", "#8f9cff", "#d6d0a0", "#a3b0c9", "#ff9d7a"] },
  witchstep: { ground: ["#070b15", "#161328"], inks: ["#f0e4fc", "#66cddd", "#b8a0ff", "#ff89a3", "#83adff", "#b5ebd6", "#cf9bc5", "#efbd90"] },
  witchbreak: { ground: ["#090e11", "#172126"], inks: ["#dce6db", "#a778af", "#81e5df", "#ffc98c", "#9da9df", "#d68da9", "#99c6a3", "#e2a690"] },
  thall: { ground: ["#100e0d", "#1d1816"], inks: ["#ece2d6", "#ff7c4c", "#ffbd70", "#e06a58", "#d59a80", "#a6d9e8", "#f3e4b8", "#8fb3c4"] },
  // No music: what sounds stands over it, as large as it can.
  sounds: { named: true, ground: ["#0a0c10", "#161a21"], inks: ["#ffffff", "#ffd23f", "#6fd3ff", "#ff8f6b", "#9be08a", "#d0b0ff", "#ffb3cf", "#a9b8c8"] },
  breakstep: { ground: ["#0c0d0a", "#191b14"], inks: ["#f2ead0", "#ffb000", "#6fd0c0", "#e8743b", "#c9d86a", "#8fa8b8", "#f0c9a0", "#a89f8c"] },
};
export const look = (name) => LOOKS[name] ?? LOOKS.breakcore;

const TEXT = "#cdc6d6", QUIET = "#8d8698", SAY = "#d9cba6", WORD = "#b9a7f0";
/** Frames a character stays bright at least, and takes to go dark again. */
const LEAST = 3000, GOING = 15000;
/** The most sparks there are at once. */
const MOST = 140;
const FONT = 'ui-monospace, "JetBrains Mono", Menlo, Consolas, monospace';
/** What is left free about a page, on a screen so wide. */
const PAD = (w) => (w < 600 ? 10 : 20);
/** How large its letters can be on so much room, each `wide` of its height. */
const fit = (page, w, h, wide = 0.6) => Math.min(21, (w - 2 * PAD(w)) / (page.wide + 1) / wide, (h - 2 * PAD(w)) / page.lines.length / 1.5);
/** How much of the stage a name has that stands over it. */
const OVER = 0.36;
/** Frames since something sounded its time: under nothing while it does. */
export const gone = (s, frame) => frame - s.f - Math.max(s.n * 0.94, LEAST);

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.pen = canvas.getContext("2d");
    this.calm = matchMedia("(prefers-reduced-motion: reduce)");
    this.kick = 0; this.last = 0; this.cost = 0;
  }

  open(score, name) {
    Object.assign(this, { score, look: look(name), pages: new Map(), at: -1, before: null });
    this.forget();
  }
  /** What sounds, and how much of the score has begun. */
  forget() { this.on = new Map(); this.begun = 0; this.heard = 0; this.sparks = []; }

  /** A section's page, its long lines broken where the letters come out largest: a telephone is narrow. */
  page(i) {
    const { clientWidth: w, clientHeight: h } = this.canvas, room = h * (1 - (this.look.named ? OVER : 0)), key = `${i} ${w} ${h}`;
    if (!this.pages.has(key)) this.pages.set(key, [66, 50, 38].map((wide) => page(this.score, i, wide)).reduce((a, b) => (fit(b, w, room) > fit(a, w, room) ? b : a)));
    return this.pages.get(key);
  }

  /** Keeps `on` what sounds at a frame, or has just: each by the characters that say it. */
  hear(frame) {
    // (Gone back, by more than a clock's trembling: from the start of what could still sound.)
    if (frame < this.heard - 4800) this.forget();
    this.heard = frame;
    for (const { lit } = this.score; lit[this.begun]?.[0] <= frame; this.begun++) {
      const [f, n, t, a, b, p, what, vel] = lit[this.begun];
      this.on.set(`${p}/${what}/${t}/${a}`, { f, n, t, a, b, p, what, vel, fresh: true });
    }
    for (const [key, s] of this.on) if (gone(s, frame) > GOING) this.on.delete(key);
  }

  draw(frame, trace, playing) {
    const { canvas, pen, score } = this;
    const began = performance.now();
    const k = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round(canvas.clientWidth * k), Math.round(canvas.clientHeight * k)];
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, w, h);
    const bar = barOf(score.at, frame);
    const i = Math.max(0, score.sections.findLastIndex((s) => s.bar <= bar + 0.01));
    if (i !== this.at) { this.before = this.at >= 0 && playing ? { i: this.at, since: began } : null; this.at = i; }
    const quick = began - this.last < 100 ? (began - this.last) / 16.7 : 1;
    this.last = began;
    const calm = this.calm.matches;

    // The page before goes up and out as this one comes.
    const t = this.before ? Math.min(1, (began - this.before.since) / 260) : 1;
    if (t < 1 && !calm) this.paint(this.page(this.before.i), w, h, k, { light: (1 - t) ** 2, up: -t * 26 * k });
    else this.before = null;
    this.kick *= 0.8 ** quick;
    if (this.look.named) this.name(score.sections[i].name, w, h * OVER, k, t);
    const at = this.paint(this.page(i), w, h, k, { light: t, up: (calm ? 0 : (1 - t) ** 2 * 26 + this.kick * 1.6) * k, head: score.sections[i], bar });
    this.effects(this.page(i), at, frame, trace, k, playing && !calm, quick);
    this.cost += (performance.now() - began - this.cost) * 0.05;
  }

  /** What one hears, by its name, in the room over the page: in as many rows as make it largest. */
  name(text, w, h, k, light) {
    const { pen } = this, pad = PAD(w / k) * k, words = text.split(" ");
    const size = (rows) => Math.min((w - 2 * pad) / Math.max(...rows.map((r) => r.length)) / 0.62, (h - pad) / rows.length / 1.2);
    const rows = [40, 26, 18, 12].map((most) => words.reduce((all, x) => { const more = all.length ? `${all.at(-1)} ${x}` : x; return all.length && more.length > most ? [...all, x] : [...all.slice(0, -1), more]; }, [])).reduce((a, b) => (size(b) > size(a) ? b : a));
    pen.font = `700 ${size(rows)}px ${FONT}`;
    pen.textBaseline = "middle";
    pen.globalAlpha = light;
    pen.fillStyle = this.look.inks[1];
    rows.forEach((row, i) => pen.fillText(row, pad, pad + (i + 0.5) * size(rows) * 1.2));
    pen.globalAlpha = 1;
  }

  /** The letters of a page as they are when nothing sounds. */
  paint(page, w, h, k, { light, up, head, bar }) {
    const { pen, look: { inks, named } } = this, over = named ? h * OVER : 0;
    const pad = PAD(w / k) * k;
    pen.font = `100px ${FONT}`;
    // As large as the whole of it fits.
    const size = Math.max(8, fit(page, w / k, (h - over) / k, pen.measureText("0").width / 100)) * k;
    const at = { size, row: size * 1.5, letter: 0, x: pad, y: over + Math.max(pad, (h - over - page.lines.length * size * 1.5) / 2) + up };
    pen.font = `${size}px ${FONT}`;
    at.letter = pen.measureText("0000000000").width / 10;
    pen.textBaseline = "middle";
    pen.globalAlpha = light;
    page.lines.forEach((line, i) => {
      const y = at.y + (i + 0.5) * at.row;
      for (const { text, kind, p, col } of line) {
        pen.fillStyle = kind === "name" ? inks[p % inks.length] : kind === "say" ? SAY : kind === "word" ? WORD : TEXT;
        pen.fillText(text, at.x + col * at.letter, y);
      }
    });
    if (head) {
      const now = Math.min(head.bars, Math.max(1, Math.floor(bar - head.bar + 0.01) + 1));
      pen.fillStyle = QUIET;
      pen.fillText(`// bar ${now} of ${head.bars}`, at.x + 9 * at.letter, at.y + 0.5 * at.row);
    }
    pen.globalAlpha = 1;
    return at;
  }

  effects(page, at, frame, trace, k, lively, quick) {
    const { pen, score, look: { inks, ground: [ground] } } = this;
    const { size, row, letter } = at;
    const wave = [];
    for (const s of this.on.values()) {
      const age = frame - s.f, over = gone(s, frame);
      const ink = inks[s.p % inks.length];
      const sounding = over <= 0;
      const fresh = Math.exp(-age / 2600);
      const [pitch, mouthed] = trace ? trace.seen.subarray(2 * s.p, 2 * s.p + 2) : [0, 0];
      if (s.fresh) s.pitch = pitch;
      for (const { line, col, from, to, name: whole } of page.places.get(`${s.p}/${s.what}/${s.t}`) ?? []) {
        if (!whole && !(from <= s.a && s.a < to)) continue;
        const text = whole ?? score.texts[s.t].slice(s.a, Math.min(s.b, to));
        const x = at.x + (whole ? col : col + s.a - from) * letter, y = at.y + line * row, long = text.length * letter;
        // A held sound is a bright field, one that has gone a tint that goes too.
        const light = sounding ? 0.5 + 0.5 * fresh : 0.5 * (1 - over / GOING) ** 2;
        // (What wobbles opens and shuts, and what is bent sinks or climbs.)
        const mouth = sounding && mouthed > 0 ? 0.3 + 0.7 * mouthed : 1;
        const bent = sounding && trace && s.pitch && !s.what ? Math.max(-0.5, Math.min(0.5, (s.pitch - pitch) / 14)) * row : 0;
        const swell = lively ? fresh * size * 0.17 * (0.5 + s.vel) : 0;
        const high = (row * 0.86 + 2 * swell) * mouth;
        if (lively && fresh > 0.05) {
          const r = size * (1.3 + 1.6 * s.vel), cx = x + long / 2, cy = y + row / 2 + bent;
          const glow = pen.createRadialGradient(cx, cy, 0, cx, cy, r + long / 2);
          glow.addColorStop(0, ink); glow.addColorStop(1, "transparent");
          pen.globalAlpha = 0.34 * fresh * s.vel;
          pen.fillStyle = glow;
          pen.fillRect(cx - r - long, cy - r - long / 2, 2 * (r + long), 2 * r + long);
        }
        pen.globalAlpha = light;
        pen.fillStyle = ink;
        pen.beginPath();
        pen.roundRect(x - swell - size * 0.08, y + (row - high) / 2 + bent, long + 2 * swell + size * 0.16, high, size * 0.2);
        pen.fill();
        // Its letters again: dark where they lie on the light, alight where they stand out of it.
        const big = lively && text.length < 12 ? 1 + 0.24 * fresh * s.vel : 1;
        const say = (colour) => {
          pen.fillStyle = colour;
          pen.save();
          pen.translate(x + long / 2, y + row / 2 + bent); pen.scale(big, big);
          pen.fillText(text, -long / 2, 0);
          pen.restore();
        };
        pen.globalAlpha = 1;
        if (light < 0.42 || mouth < 1) say(ink);
        if (light >= 0.42) { if (mouth < 1) { pen.save(); pen.clip(); say(ground); pen.restore(); } else say(ground); }
        if (sounding && !s.what && !whole && age > 1500) wave.push({ x, y: y + row * 0.98 + Math.max(0, bent), long, p: s.p, ink });
        if (lively && s.fresh && age < 4800 && s.vel >= 0.9 && !whole) this.burst(x + long / 2, y + row * 0.2, ink, k);
      }
      if (s.fresh && s.what === "kick" && age < 4800) this.kick = Math.max(this.kick, s.vel);
      s.fresh = false;
    }
    // Under what is held, the sound of whoever holds it.
    if (trace) {
      pen.lineWidth = 1.3 * k;
      for (const { x, y, long, p, ink } of wave) {
        const from = p * 240;
        let peak = 8;
        for (let i = 0; i < 240; i++) peak = Math.max(peak, Math.abs(trace.scope[from + i]));
        const n = Math.max(12, Math.round(long / (2 * k))), tall = row * 0.16 * Math.min(1, peak / 50);
        pen.globalAlpha = 0.8;
        pen.strokeStyle = ink;
        pen.beginPath();
        for (let i = 0; i <= n; i++) {
          const v = (trace.scope[from + Math.round((i / n) * 160)] / peak) * tall * Math.sin((Math.PI * i) / n);
          i ? pen.lineTo(x + (long * i) / n, y - v) : pen.moveTo(x, y - v);
        }
        pen.stroke();
      }
    }
    for (const s of this.sparks) {
      s.x += s.vx * quick; s.y += s.vy * quick; s.vy += 0.09 * k * quick; s.life -= 0.035 * quick;
      if (s.life <= 0) continue;
      pen.globalAlpha = s.life ** 1.5;
      pen.fillStyle = s.ink;
      const r = 1.5 * k * s.life + 0.4 * k;
      pen.fillRect(s.x - r, s.y - r, 2 * r, 2 * r);
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    pen.globalAlpha = 1;
  }

  burst(x, y, ink, k) {
    for (let i = 0; i < 5 && this.sparks.length < MOST; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.42 + (Math.random() - 0.5) * 0.3, v = (1.1 + Math.random() * 1.5) * k;
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.75 + 0.25 * Math.random(), ink });
    }
  }
}
