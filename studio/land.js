// The landscape: a whole song at once, as high as it is pitched and as long as it lasts. What has been heard is lit.

/** The colours of a genre: its night, its horizon, and its players in turn. */
const LOOKS = {
  undertow: { ground: "#02090f", glow: "#0b6e78", inks: ["#38f2d0", "#ff8a5c", "#8fb7ff", "#f6f1d6", "#ff5f9e", "#b5a1ff", "#7be0a3", "#ffd166"] },
  "black-metal": { ground: "#07080b", glow: "#4a5a72", inks: ["#eef3fa", "#9fb8d6", "#e2574c", "#c9d3df", "#d9c9a8", "#7f98bd", "#b7c4b1", "#f2a65e"] },
  "ember-court": { ground: "#0d0604", glow: "#a8401a", inks: ["#ffc46b", "#ff7a3d", "#f3e2c4", "#d8a0b0", "#a8c48a", "#e8623f", "#9fb4d8", "#ffe9a8"] },
  breakcore: { ground: "#0c0514", glow: "#7a1f6e", inks: ["#ff5fb0", "#ffd45a", "#8f9cff", "#5fe6cb", "#ff8a5c", "#c9a8ff", "#fff3c0", "#7fd0ff"] },
  "witch-house": { ground: "#08070e", glow: "#4b2f78", inks: ["#c58cff", "#e6e6f2", "#7de3d1", "#f27aa8", "#8f9cff", "#d6d0a0", "#a3b0c9", "#ff9d7a"] },
  trap: { ground: "#060a18", glow: "#24489a", inks: ["#86b8ff", "#ff8c55", "#e3eaff", "#cbb0ff", "#ffd9a0", "#7f9ff0", "#ffa6bf", "#a0dcd0"] },
  thall: { ground: "#0d0a08", glow: "#7a3b1e", inks: ["#ff7c4c", "#a6d9e8", "#ffbd70", "#ece2d6", "#e06a58", "#d59a80", "#f3e4b8", "#8fb3c4"] },
  "rain-engine": { ground: "#04100c", glow: "#1f7a52", inks: ["#8ff0b0", "#ffd98a", "#7fd6ff", "#f2f7e8", "#ff9a7a", "#c2b4ff", "#d2f06a", "#6fc7b2"] },
  vigil: { ground: "#070a14", glow: "#8a7a3a", inks: ["#ffe9a8", "#9fb8ff", "#f4efe2", "#ffb48a", "#b8d8c8", "#d0b0e8", "#ffd070", "#8fa6cc"] },
  sounds: { ground: "#08090d", glow: "#3a4258", inks: ["#ffffff", "#ffd23f", "#6fd3ff", "#ff8f6b", "#9be08a", "#d0b0ff", "#ffb3cf", "#a9b8c8"] },
};
export const look = (name) => LOOKS[name] ?? LOOKS.sounds;

/** Frames a sound goes on being lit once it is over. */
const GOING = 14000;

export class Land {
  constructor(canvas) {
    this.canvas = canvas; this.pen = canvas.getContext("2d");
    this.calm = matchMedia("(prefers-reduced-motion: reduce)");
    this.score = null; this.drawn = "";
  }
  open(score, name) {
    const pitched = score.notes.filter((r) => r[3] >= 0), keys = pitched.map((r) => r[3]).sort((a, b) => a - b);
    const low = keys[Math.floor(keys.length * 0.005)] ?? 36, high = keys[Math.floor(keys.length * 0.995)] ?? 84;
    const struck = [...new Set(score.notes.filter((r) => r[3] < 0).map((r) => r[2]))];
    Object.assign(this, { score, look: look(name), low: low - 2, high: Math.max(high, low + 24) + 2, struck, long: score.at.at(-1), drawn: "", from: 0 });
    this.byStart = score.notes.toSorted((a, b) => a[0] - b[0]);
    this.longest = this.byStart.reduce((m, r) => Math.max(m, r[1]), 0);
  }
  /** Where a frame is across, and a key from above. */
  x(f, w) { return (f / this.long) * w; }
  y(midi, h) { const top = h * 0.27, floor = h * 0.74; return floor - ((midi - this.low) / (this.high - this.low)) * (floor - top); }

  /** One note as a stroke of light. */
  note(pen, [f, n, p, midi, vel, wide = []], w, h, k, whole = n) {
    const x = this.x(f, w), long = Math.max(1.2 * k, this.x(n, w));
    pen.fillStyle = this.look.inks[p % this.look.inks.length];
    if (midi < 0) {
      const row = this.struck.indexOf(p), y = h * (0.8 + (0.08 * (row + 0.5)) / Math.max(1, this.struck.length));
      const high = (3 + 11 * vel) * k;
      pen.fillRect(x, y - high / 2, Math.max(k, 0.0006 * w), high);
      return;
    }
    const thick = (1.2 + 3.4 * vel) * k, y = this.y(Math.min(this.high, Math.max(this.low, midi)), h);
    if (wide.length > 1 && long > 6 * k) {
      // One that breathes is as wide as its mouth.
      // (It fills and empties, and one that is short is slim.)
      const all = this.x(whole, w), many = Math.max(24, wide.length), part = Math.max(2, Math.ceil((many * n) / whole)), most = Math.min(h * 0.07, all * 0.16);
      const tall = (i) => {
        const at = (i / many) * (wide.length - 1), j = Math.floor(at), here = wide[j] + ((wide[j + 1] ?? wide[j]) - wide[j]) * (at - j);
        return thick / 2 + here * most * Math.sin(Math.PI * Math.min(1, i / many)) ** 0.7;
      };
      pen.beginPath(); pen.moveTo(x, y);
      for (let i = 0; i <= part; i++) pen.lineTo(x + (i / many) * all, y - tall(i));
      for (let i = part; i >= 0; i--) pen.lineTo(x + (i / many) * all, y + tall(i));
      pen.closePath(); pen.fill();
      return;
    }
    pen.beginPath(); pen.roundRect(x, y - thick / 2, long, thick, thick / 2); pen.fill();
  }

  /** The whole of it, dim and lit, once for a size. */
  paint(w, h, k) {
    const layer = (light) => {
      const c = Object.assign(document.createElement("canvas"), { width: w, height: h }), pen = c.getContext("2d"), { score, look: { glow } } = this;
      // The horizon: how hot it is.
      const at = (s) => [this.x(score.at[s.bar], w), this.x(score.at[Math.min(score.at.length - 1, s.bar + s.bars)], w), h * (0.8 - 0.52 * s.heat)];
      const sky = pen.createLinearGradient(0, h * 0.2, 0, h);
      sky.addColorStop(0, glow); sky.addColorStop(1, "transparent");
      pen.fillStyle = sky; pen.globalAlpha = light ? 0.95 : 0.5;
      pen.beginPath(); pen.moveTo(0, h);
      let last = null;
      for (const s of score.sections) { const [a, b, y] = at(s), mid = (a + b) / 2; if (last) pen.bezierCurveTo((last[0] + mid) / 2, last[1], (last[0] + mid) / 2, y, mid, y); else { pen.lineTo(0, y); pen.lineTo(mid, y); } last = [mid, y]; }
      pen.lineTo(w, last?.[1] ?? h); pen.lineTo(w, h); pen.fill();
      for (const r of this.byStart) { pen.globalAlpha = (light ? 0.9 : 0.38) * (0.35 + 0.65 * r[4]); this.note(pen, r, w, h, k); }
      return c;
    };
    this.dim = layer(false); this.lit = layer(true);
  }

  draw(frame, playing) {
    if (!this.score) return;
    const { canvas, pen } = this, k = Math.min(2, devicePixelRatio || 1), [w, h] = [Math.round(canvas.clientWidth * k), Math.round(canvas.clientHeight * k)];
    if (!w || !h) return;
    if (`${w} ${h}` !== this.drawn) { canvas.width = w; canvas.height = h; this.paint(w, h, k); this.drawn = `${w} ${h}`; }
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.globalAlpha = 1; pen.clearRect(0, 0, w, h);
    pen.drawImage(this.dim, 0, 0);
    const x = this.x(Math.min(frame, this.long), w);
    if (x < 1) return;
    pen.save(); pen.beginPath(); pen.rect(0, 0, x, h); pen.clip(); pen.drawImage(this.lit, 0, 0); pen.restore();
    // What sounds now stands out of it, its light about it.
    const began = frame - this.longest - GOING;
    let [a, b] = [0, this.byStart.length];
    while (a < b) { const m = (a + b) >> 1; if (this.byStart[m][0] < began) a = m + 1; else b = m; }
    pen.globalCompositeOperation = "lighter";
    for (let i = a; i < this.byStart.length && this.byStart[i][0] <= frame; i++) {
      const r = this.byStart[i], over = frame - r[0] - r[1];
      if (over > GOING) continue;
      const age = frame - r[0], light = over <= 0 ? 0.55 + 0.45 * Math.exp(-age / 9000) : 0.55 * (1 - over / GOING) ** 2;
      const ink = this.look.inks[r[2] % this.look.inks.length], y = r[3] < 0 ? h * (0.8 + (0.08 * (this.struck.indexOf(r[2]) + 0.5)) / Math.max(1, this.struck.length)) : this.y(Math.min(this.high, Math.max(this.low, r[3])), h);
      const size = (r[3] < 0 ? 16 : 34) * k * (0.5 + r[4]) * (this.calm.matches ? 0.8 : 0.8 + 0.5 * Math.exp(-age / 5000));
      const halo = pen.createRadialGradient(x, y, 0, x, y, size);
      halo.addColorStop(0, ink); halo.addColorStop(1, "transparent");
      pen.globalAlpha = 0.7 * light; pen.fillStyle = halo; pen.fillRect(x - size, y - size, 2 * size, 2 * size);
      if (r[3] >= 0) { pen.globalAlpha = light; this.note(pen, [r[0], Math.min(r[1], age), r[2], r[3], Math.min(1, r[4] + 0.4), r[5]], w, h, k, r[1]); }
    }
    pen.globalCompositeOperation = "source-over";
    pen.globalAlpha = playing ? 0.75 : 0.4; pen.fillStyle = "#fff"; pen.fillRect(x - 0.5 * k, h * 0.08, k, h * 0.88);
    pen.globalAlpha = 1;
  }
}
