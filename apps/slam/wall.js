// Set a fresh sheet at each section. A part keeps its place even in its rests:
// the type stays inked but only a sounding character gets a block of its own.
const ink = "#101010", paper = "#f4f2e9";
const quiet = matchMedia("(prefers-reduced-motion: reduce)");
const orders = {
  dubstep: ["jaw", "kick", "hook", "snare", "hat"], trap: ["low", "clap", "hook", "kick", "hat"],
  "witch-house": ["ghost", "wall", "kick", "hook", "low"], "black-metal": ["left", "cry", "snare", "right", "kick"],
  breakcore: ["snare", "kick", "tune", "hat", "low"],
};
const lane = (s) => s.what || s.who;
export class Wall {
  constructor(canvas) { this.canvas = canvas; this.ctx = canvas.getContext("2d"); }
  set(score, genre, colour, file) {
    Object.assign(this, { score, genre, colour, file, section: -1 });
    this.delay = { trap: 4400, "witch-house": 9500, dubstep: 5600, "black-metal": 3000, breakcore: 2600 }[genre];
  }
  print(i) {
    const { sections, players, lit, at } = this.score, s = sections[i], first = new Map();
    for (const [f, n, t, a, b, p, what] of lit) {
      if (f >= at[s.bar + s.bars]) break;
      if (f < at[s.bar]) continue;
      const who = players[p], key = what || who;
      if (!first.has(key)) first.set(key, { f, n, t, a, b, p, what, who });
    }
    const order = orders[this.genre], rank = (key) => order.includes(key) ? order.indexOf(key) : 9;
    const keys = [...first.keys()].sort((a, b) => rank(a) - rank(b));
    if (s.heat >= 0.95 && keys.includes("kick")) keys.unshift(...keys.splice(keys.indexOf("kick"), 1));
    this.pages = keys.slice(0, 5).map((key) => first.get(key));
    this.section = i;
  }
  draw(i, voices, frame, trace) {
    const { ctx: c, canvas, score } = this;
    if (this.section !== i) this.print(i);
    const width = canvas.clientWidth, height = canvas.clientHeight, ratio = Math.min(2, devicePixelRatio);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    }
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.fillStyle = ink; c.fillRect(0, 0, width, height);
    const n = this.pages.length, mobile = width < 660, hot = score.sections[i].heat >= 0.95;
    const split = mobile ? 0.49 : [0.62, 0.53, 0.69][i % 3], flip = i % 2;
    const top = n <= 2 ? 1 : mobile ? 0.53 : 0.57;
    const boxes = n <= 1 ? [[0, 0, 1, 1]] : mobile || hot ? [[0, 0, 1, top * 0.64], [0, top * 0.64, 1, top * 0.36]]
      : [[flip ? 1 - split : 0, 0, split, top], [flip ? 0 : split, 0, 1 - split, top]];
    if (n === 3) boxes.push([0, top, 1, 1 - top]);
    if (n === 4 || (mobile && n === 5)) boxes.push([0, top, 1, (1 - top) / 2], [0, (1 + top) / 2, 1, (1 - top) / 2]);
    if (n === 5 && !mobile) {
      const a = flip ? 0.31 : 0.42, b = flip ? 0.68 : 0.72;
      boxes.push([0, top, a, 1 - top], [a, top, b - a, 1 - top], [b, top, 1 - b, 1 - top]);
    }
    const recent = new Map();
    for (const s of voices) if (s.age >= 0 && s.f >= score.at[score.sections[i].bar] && (!recent.has(lane(s)) || recent.get(lane(s)).f < s.f)) recent.set(lane(s), s);
    boxes.forEach(([x, y, w, h], j) => {
      if (!this.pages[j]) return;
      const active = recent.get(lane(this.pages[j]));
      if (active) this.pages[j] = active;
      c.save(); c.translate(x * width + 2, y * height + 2);
      this.poster(this.pages[j], active, w * width - 4, h * height - 4, j, frame, trace);
      c.restore();
    });
  }
  poster(s, active, w, h, j, frame, trace) {
    const { ctx: c, score, colour, genre } = this, text = score.texts[s.t], by = score.by[s.t];
    const dark = j === 1 || j === 3, bg = j === 0 ? colour : dark ? ink : paper, fg = dark ? paper : ink;
    const accent = j === 0 ? paper : colour, pad = Math.min(18, w * 0.045, h * 0.1), small = Math.min(15, Math.max(10, w / 31), h * 0.14);
    c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    if (dark) { c.lineWidth = 3; c.strokeStyle = paper; c.strokeRect(0, 0, w, h); }
    c.fillStyle = fg; c.textBaseline = "top"; c.font = `bold ${small}px monospace`;
    const label = `${String(j + 1).padStart(2, "0")} / ${lane(s).toUpperCase()}`;
    c.fillText(label, pad, pad * 0.82);
    const line = this.file.indexOf(text), loc = line < 0 ? by : `L${this.file.slice(0, line).split("\n").length}`;
    c.textAlign = "right"; c.fillText(loc, w - pad, pad * 0.82); c.textAlign = "left";
    const from = pad + c.measureText(label).width + 12, end = w - pad - c.measureText(loc).width - 12;
    for (let x = from; x < end; x += 4) {
      const k = Math.floor((x - from) / (end - from) * 240), v = Math.abs(trace?.scope[240 * s.p + k] ?? 0);
      const size = 1 + v / 127 * small * 1.8;
      c.fillRect(x, pad + (small - size) / 2, 2, size);
    }
    const live = active && !active.over, hit = live && !quiet.matches ? Math.max(0, 1 - active.age / this.delay) : 0;
    const mouth = !quiet.matches && trace ? trace.seen[s.p * 2 + 1] : 0;
    const digits = by === "hits" || by === "riff";
    const floor = h - pad - small, ceiling = pad * 1.2 + small;
    const prefix = by === "hits" ? `${s.what}: "` : by === "riff" ? 'riff("' : `${by}\``;
    const suffix = by === "hits" ? '"' : by === "riff" ? '")' : '`';
    // The baseline keeps the whole literal in sight. The poster above it is a crop.
    const full = prefix + text + suffix;
    c.save(); c.translate(pad, floor); c.scale(Math.min(1, (w - 2 * pad) / c.measureText(full).width), 1);
    c.fillText(full, 0, 0);
    if (live) {
      const x = c.measureText(prefix + text.slice(0, s.a)).width, part = text.slice(s.a, s.b);
      c.fillStyle = fg; c.fillRect(x, -1, c.measureText(part).width, small + 3); c.fillStyle = bg; c.fillText(part, x, 0);
    }
    c.restore();
    const pos = digits ? Math.floor(s.a / 8) * 8 : s.a;
    const crop = digits ? text.slice(pos, pos + 8) : text.slice(s.a, s.b);
    const size = Math.max(1, floor - ceiling - pad * 1.3), shift = quiet.matches ? 0 : s.who === "low" && live ? 0.05 * Math.sin(Math.min(1, s.age / s.n) * Math.PI) : 0;
    c.font = `${genre === "trap" ? "italic " : ""}${genre === "witch-house" ? 600 : 1000} 100px ${digits ? "monospace" : "Arial, sans-serif"}`;
    c.textBaseline = "alphabetic";
    const rect = c.measureText(crop), up = rect.actualBoundingBoxAscent, down = rect.actualBoundingBoxDescent, tall = Math.max(1, up + down);
    const shear = (genre === "black-metal" ? -0.13 : 0) - mouth * 0.17 - hit * 0.08;
    c.translate(w * (0.5 + shift), (ceiling + floor) / 2);
    c.transform(1, 0, shear, 1, 0, 0);
    c.scale((w - 2 * pad) / (rect.width || 1) * (0.94 + hit * 0.06), size / tall * (0.85 + hit * 0.15 + mouth * 0.14));
    c.translate(-rect.width / 2, (up - down) / 2);
    if (live) {
      const a = c.measureText(crop.slice(0, s.a - pos)).width, length = c.measureText(text.slice(s.a, s.b)).width;
      c.fillStyle = accent; c.fillRect(a, -up - tall * 0.04, length, tall * 1.08);
    }
    c.fillStyle = fg; c.lineWidth = digits ? 2 : 3; c.strokeStyle = fg;
    const print = () => { c.strokeText(crop, 0, 0); c.fillText(crop, 0, 0); };
    if ((s.who === "cry" || genre === "breakcore") && hit) {
      for (let i = 0; i < 4; i++) {
        c.save(); c.beginPath(); c.rect(-50, -up - 3 + i * (tall + 6) / 4, rect.width + 100, (tall + 6) / 4); c.clip();
        c.translate((i % 2 ? -1 : 1) * 8 * hit, 0); print(); c.restore();
      }
    } else print();
  }
}
