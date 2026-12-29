// The picture: a genre's scene in light, and over it, in letters, the lines of
// the song that sound just now, each character lit as it is played.

import { Light } from "./light.js";
import { SCENES, See, look } from "./scenes.js";

/** Frames a line of text stays after it last said something. */
const STAYS = 48000 * 2.4;

export class Stage {
  constructor(canvas, words) {
    this.words = words;
    this.pen = words.getContext("2d");
    this.calm = matchMedia("(prefers-reduced-motion: reduce)");
    try { this.light = new Light(canvas); } catch { this.light = null; }
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.light = null; });
    canvas.addEventListener("webglcontextrestored", () => { try { this.light = new Light(canvas); } catch { this.light = null; } });
    this.lines = new Map();
    this.sharp = 1.5; this.slow = 0;
  }

  open(score, name, reels) {
    this.see = new See(score, reels);
    this.score = score;
    this.scene = SCENES[name] ?? SCENES.breakcore;
    this.look = look(name);
    this.lines.clear();
  }
  reels(reels) { if (this.see) this.see.reels = reels; }
  forget() { this.lines.clear(); }

  /** A player said one character (or word) of one of its texts. */
  said(p, t, a, b, f, n, what) {
    // (A row for each drum, and one for anybody else: what they say now, not what they said.)
    const key = `${p}/${what}`;
    let line = this.lines.get(key);
    if (!line || line.t !== t) this.lines.set(key, (line = { p, t, what, on: new Map(), last: f, born: line?.born ?? f }));
    line.last = Math.max(line.last, f + n);
    line.on.set(a, [f, n, b]);
  }

  draw(frame, trace, playing) {
    if (!this.score) return;
    const began = performance.now();
    if (this.light) {
      const calm = this.calm.matches ? 0 : 1;
      this.light.fit(this.sharp);
      this.see.at(frame, trace);
      const how = this.scene(this.light, this.see, this.look, playing ? calm : 0);
      const [low, high] = this.look.ground;
      this.light.show({ ...how, low, high: high.map((x) => x * (0.7 + 1.1 * this.see.heat)), t: frame / 48000 });
    }
    this.write(frame);
    // (On a slow machine fewer dots, before fewer pictures.)
    const cost = performance.now() - began;
    this.slow += (cost - this.slow) * 0.05;
    if (this.slow > 11 && this.sharp > 0.6) { this.sharp *= 0.85; this.slow = 6; }
  }

  write(frame) {
    const { words, pen, score, look: { css } } = this;
    const k = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [Math.round(words.clientWidth * k), Math.round(words.clientHeight * k)];
    if (words.width !== w || words.height !== h) { words.width = w; words.height = h; }
    pen.clearRect(0, 0, w, h);
    for (const [key, line] of this.lines) if (frame > line.last + STAYS || frame < line.born - 4800) this.lines.delete(key);
    const all = [...this.lines.values()].sort((a, b) => a.p - b.p || a.born - b.born);
    if (!all.length) return;
    const size = Math.max(9.5 * k, Math.min(16 * k, w / 62, (h * 0.36) / all.length / 1.5));
    const row = size * 1.55;
    pen.textBaseline = "middle";
    const letter = (pen.font = `500 ${size}px ui-monospace, "JetBrains Mono", Menlo, Consolas, monospace`, pen.measureText("0").width);
    const left = 14 * k, side = Math.max(...all.map((l) => (l.what || score.players[l.p]).length)) * letter + 14 * k;
    const room = Math.floor((w - left * 2 - side) / letter);
    let y = h - all.length * row - 4 * k;
    pen.fillStyle = `color-mix(in srgb, ${this.look.grounds[0]} 62%, transparent)`;
    pen.fillRect(0, y - row * 0.4, w, h);
    for (const line of all) {
      const text = score.texts[line.t], ink = css[line.p % css.length];
      const gone = Math.min(1, Math.max(0, (frame - line.last) / STAYS));
      pen.globalAlpha = (1 - gone) ** 1.5;
      pen.fillStyle = ink; pen.fillText(line.what || score.players[line.p], left, y + row / 2);
      // (A long line is seen where it is being said.)
      const now = [...line.on].reduce((a, b) => (b[1][0] > a[1][0] && b[1][0] <= frame ? b : a), [0, [-1e9]])[0];
      const page = text.length <= room ? 0 : Math.min(Math.floor(now / (room * 0.8)) * Math.floor(room * 0.8), Math.max(0, text.length - room));
      const x = left + side;
      pen.fillStyle = "#cfc8d8";
      pen.globalAlpha *= 0.72;
      pen.fillText(text.slice(page, page + room), x, y + row / 2);
      for (const [a, [f, n, b]] of line.on) {
        const age = frame - f;
        if (age < 0) continue;
        const over = age - Math.max(n * 0.92, 3000);
        if (over > 14000) { line.on.delete(a); continue; }
        const light = over > 0 ? (1 - over / 14000) ** 2 * 0.6 : 0.6 + 0.4 * Math.exp(-age / 4000);
        const [from, to] = [Math.max(a, page), Math.min(b, page + room)];
        if (to <= from) continue;
        pen.globalAlpha = light;
        pen.fillStyle = ink;
        const swell = age < 3000 ? (1 - age / 3000) * size * 0.16 : 0;
        pen.fillRect(x + (from - page) * letter - swell, y + row * 0.06 - swell, (to - from) * letter + 2 * swell, row * 0.88 + 2 * swell);
        pen.fillStyle = "#0c0710";
        pen.fillText(text.slice(from, to), x + (from - page) * letter, y + row / 2);
      }
      pen.globalAlpha = 1;
      y += row;
    }
  }
}
