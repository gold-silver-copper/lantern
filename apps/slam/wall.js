import { asks } from "../../players/dsp.js";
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
    this.mouth = file.split("\n").find((line) => line.includes(`"${score.title}"`))?.match(/wobble\(.+?\)/)?.[0];
    this.long = score.notes.find(([f, n, p]) => score.players[p] === "jaw" && n > 60 * 48000 * 70 / score.bpm);
    if (this.long) {
      const curve = file.slice(file.indexOf("const deep ="));
      this.rate = curve.match(/rate: \[.*?\]/)[0];
      this.rates = this.rate.slice(7, -1).split(",").map((x) => { const [a, b = 1] = x.split("/"); return a / b; });
      this.into = curve.match(/into: \[(.*?)\]/)[1].split(",").map(Number);
    }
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
  // The note is lit again at each mark; the wheel itself never resets.
  solo(frame, trace, width, height) {
    const { ctx: c, colour, long: [f, n, p], rates, rate, into, mouth } = this;
    const at = (frame - f) / n, index = at * (rates.length - 1), i = Math.min(rates.length - 2, Math.floor(index));
    const speed = rates[i] * (rates[i + 1] / rates[i]) ** (index - i);
    const jaw = asks({ points: into, smooth: true, from: 0, to: 1 }, at);
    const open = quiet.matches ? 0 : trace?.seen[p * 2 + 1] ?? 0;
    const words = [...mouth.matchAll(/"(.*?)"/g)].map((m) => m[0]);
    const face = words[Math.round(jaw)], pad = Math.min(width, height) * 0.045;
    c.save(); c.fillStyle = colour; c.fillRect(0, 0, width, height);
    c.fillStyle = ink; c.textBaseline = "top"; c.font = `bold ${Math.min(18, width / 26)}px monospace`;
    c.fillText(`JAW / ${(at * 20).toFixed(2)} BAR`, pad, pad);
    c.textAlign = "right"; c.fillText(`${speed.toFixed(2)} × BEAT`, width - pad, pad);
    c.textAlign = "left";
    const fit = (text, y, h, font, fill, shear = 0) => {
      c.save(); c.font = font; c.textBaseline = "alphabetic"; c.fillStyle = fill;
      const m = c.measureText(text), up = m.actualBoundingBoxAscent, down = m.actualBoundingBoxDescent;
      c.translate(width / 2, y + h / 2); c.transform(1, 0, shear, 1, 0, 0);
      c.scale((width - 2 * pad) / m.width, h / (up + down)); c.fillText(text, -m.width / 2, (up - down) / 2); c.restore();
    };
    fit(mouth, height * 0.15, height * 0.055, "bold 100px monospace", ink);
    fit(face, height * (0.3 - open * 0.04), height * (0.43 + open * 0.08), "1000 100px Arial", ink, -0.13 * open);
    c.fillStyle = ink; c.fillRect(0, height * 0.81, width, height * 0.19);
    fit(rate, height * 0.855, height * 0.085, "bold 100px monospace", paper);
    c.fillStyle = colour; c.fillRect(0, height - 6, width * at, 6); c.restore();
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
    const scene = score.sections[i], until = (score.at[scene.bar + scene.bars] - frame) * score.bpm / (60 * 48000);
    const fuse = scene.name.startsWith("Fuse"), build = fuse || ["Wind up", "Rewind", "Seance", "Calling"].includes(scene.name);
    if (build && until <= 1) {
      c.save(); c.fillStyle = this.colour; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `bold ${Math.min(height * 0.25, width / 5)}px monospace`;
      c.fillText("gap", width / 2, height / 2); c.restore(); return;
    }
    if (this.long && frame >= this.long[0] && frame < this.long[0] + this.long[1]) return this.solo(frame, trace, width, height);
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
    if (build) {
      const columns = mobile ? 2 : 4, rows = 12 / columns;
      boxes.length = 0;
      for (let j = 0; j < 12; j++) boxes.push([j % columns / columns, Math.floor(j / columns) / rows, 1 / columns, 1 / rows]);
    }
    const recent = new Map();
    for (const s of voices) if (s.age >= 0 && s.f >= score.at[score.sections[i].bar] && (!recent.has(lane(s)) || recent.get(lane(s)).f < s.f)) recent.set(lane(s), s);
    boxes.forEach(([x, y, w, h], j) => {
      const slot = j % n;
      if (!this.pages[slot]) return;
      const active = recent.get(lane(this.pages[slot]));
      if (active) this.pages[slot] = active;
      c.save(); c.translate(x * width + 2, y * height + 2);
      this.poster(this.pages[slot], active, w * width - 4, h * height - 4, j, frame, trace);
      c.restore();
    });
  }
  poster(s, active, w, h, j, frame, trace) {
    const { ctx: c, score, colour, genre } = this, text = score.texts[s.t], by = score.by[s.t];
    const dark = j % 2 === 1, bg = j % 4 === 0 ? colour : dark ? ink : paper, fg = dark ? paper : ink;
    const accent = j % 4 === 0 ? paper : colour, pad = Math.min(18, w * 0.045, h * 0.1), small = Math.min(19, Math.max(11, w / 26), h * 0.14);
    c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = bg; c.fillRect(0, 0, w, h);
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
    const prefix = by === "hits" ? (this.file.includes(`${s.what}: "${text}"`) ? `${s.what}: "` : `"`) : by === "riff" ? 'riff("' : `${by}\``;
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
    const held = s.who === "jaw" && this.mouth && s.n > 35000 && (!active || active.age > 4800 || !trace);
    const word = text.slice(s.a, s.b), pos = held ? 0 : digits ? Math.floor(s.a / 8) * 8 : s.a;
    const opening = held ? "" : digits ? prefix : (w > 280 ? `${by}\`` : "");
    const crop = held ? this.mouth.slice(0, this.mouth.indexOf(",")) : opening + (digits ? text.slice(pos, pos + 8) : word) + (digits ? suffix : opening ? "`" : "");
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
      const a = c.measureText(crop.slice(0, held ? 7 : opening.length + s.a - pos)).width, length = c.measureText(held ? crop.slice(7) : word).width;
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
