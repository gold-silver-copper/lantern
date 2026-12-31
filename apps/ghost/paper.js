// The code, drawn. Everything here is drawn anew each frame from three things: the texts, the frame that is heard, and what sounds at it.

import { edit, placed, words } from "./editor.js";

const FACE = `ui-monospace, "SF Mono", "Cascadia Code", "JetBrains Mono", "Roboto Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace`;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), eased = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
/** Seconds in which what was struck out closes up, and in which what came is still green. */
const CLOSES = 0.35, GREEN = 2.2;
/** How much larger a row stands while it is worked on, and the seconds it takes to. */
const LARGE = 0.42, GROWS = 0.16;
/** Letters a row has at most. */
const WIDE = 54;

export class Paper {
  constructor(canvas) {
    this.canvas = canvas; this.g = canvas.getContext("2d");
    this.calm = matchMedia("(prefers-reduced-motion: reduce)");
    this.top = null; this.thump = 0; this.commits = []; this.places = []; this.edits = [];
  }
  /** Another song. */
  open(commits, look) {
    Object.assign(this, { commits, look, top: null, cursor: null });
    this.places = commits.map((c) => placed(c.text));
    this.edits = commits.map((c, i) => edit(commits[i - 1]?.text ?? c.text, c.text, { paste: c.drop }));
    this.found = new Map();
    this.fit();
  }
  fit() {
    const { canvas, g } = this, { width, height } = canvas.getBoundingClientRect(), dpr = Math.min(3, devicePixelRatio || 1);
    if (!width || !this.look) return;
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) { canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); }
    Object.assign(this, { width, height, dpr });
    const narrow = width < 620, gutter = narrow ? 12 : 64;
    g.font = `${this.look.weight} 100px ${FACE}`;
    const one = g.measureText("0").width / 100, size = clamp(Math.min((width - gutter - 14) / (narrow ? 46 : WIDE) / one, height / (narrow ? 24 : 19) / this.look.lead), 10, 32);
    Object.assign(this, { narrow, gutter, size, step: Math.round(size * this.look.lead), wide: one * size });
  }

  /** Where in a text's literals a sound was written: its row and column, and how many letters. */
  where(k, voice, text, what, a, b) {
    const id = `${k}/${voice}/${what}/${a}/${b}/${text}`;
    if (this.found.has(id)) return this.found.get(id);
    const p = this.places[k], name = voice.replace(/_\d+$/, "");
    const all = p.voices[name] ?? [], it = all.find((x) => x.text === text && (!what || x.who === what)) ?? all.find((x) => x.text === text);
    let out = null;
    if (it) { const at = it.at + a, row = p.row(at); out = { row, col: at - p.begins[row], n: b - a }; }
    this.found.set(id, out);
    return out;
  }

  /** `t` seconds into the song by the frame heard; `starts` the frame each commit lands on; `lit` what sounds; `trace` the players' waves. */
  draw({ frame, rate = 48000, starts, lit = [], score = null, trace = null, dt = 1 / 60 }) {
    const { g, look, commits, dpr, width, height, step, size, wide, gutter, narrow } = this;
    if (!width || !commits.length) return null;
    let k = 0;
    while (k + 1 < commits.length && starts[k + 1] <= frame) k++;
    const since = (frame - starts[k]) / rate, room = k + 1 < commits.length ? (starts[k + 1] - starts[k]) / rate : Infinity;
    // The next edit is done just as its bar begins.
    const next = this.edits[k + 1], long = next ? Math.min(next.long, room * 0.92) : 0, left = next ? (starts[k + 1] - frame) / rate : Infinity;
    const doing = next && left < long ? clamp(1 - left / long) : 0, closing = k && !doing && since < GREEN ? this.edits[k] : null;
    const it = doing ? next : closing, was = !!doing, heat = this.places[k].names.get("heat") ?? 0.7, hot = heat >= 0.99, c = hot ? look.hot : look.still;
    const calm = this.calm.matches;

    // ---- What rows there are, and how high each is ----
    const rows = it ? it.rows : this.places[k].text.split("\n").map((text, i) => ({ text, was: i, is: i, kind: "same" }));
    const acts = new Map(), done = it?.paste ? doing * 0.999 : doing;
    let act = null;
    if (was) for (const a of next.acts) { const x = clamp((done - a.from) / (a.to - a.from)); acts.set(a.row, x); if (done >= a.from) act = { ...a, x }; }
    const drawn = [], byRow = new Map(), large = new Map();
    if (was && !it.paste && !calm) for (const a of next.acts) {
      const from = (done - a.from) * long, to = (done - a.leaves) * long, much = LARGE * clamp((a.leaves - a.from) * long / 0.4);
      const z = much * eased(from / GROWS) * (1 - eased(to / (1.6 * GROWS)));
      if (z > 0) large.set(a.row, Math.max(z, large.get(a.row) ?? 0));
    }
    const landing = !was && it && !calm ? 1 - eased(since / (it.paste ? 0.34 : 0.4)) : 0, finished = landing && !it.paste ? it.acts.at(-1)?.row : -1;
    let y = 0;
    rows.forEach((r, i) => {
      const x = acts.get(i) ?? 1;
      let high = 1, text = r.text, shown = text.length, tint = null, a = 0;
      if (r.kind === "old") { if (was) { tint = x > 0 ? "gone" : null; a = eased(x * 3); } else { high = calm ? 0 : 1 - eased(since / CLOSES); tint = "gone"; a = 1; } }
      else if (r.kind === "new") {
        tint = "come";
        if (!was) { a = 1 - eased((since - 0.5) / (GREEN - 0.5)); }
        else if (it.paste) { high = 0; }
        else { high = eased(x * 6); a = 1; const typed = clamp((x - 0.12) / 0.86) * (r.to - r.from), end = r.text.length - r.to; text = r.text.slice(0, r.from + Math.floor(typed)) + (x > 0 ? r.text.slice(r.to) : ""); shown = r.from + Math.floor(typed); if (!end) shown = text.length; }
      } else if (r.kind === "turned") {
        const over = !was || (!it.paste && x > 0.45);
        text = over ? r.next : r.text; tint = over ? (r.next.startsWith("//") ? "gone" : "come") : null; a = was ? 0.9 : 0.9 * (1 - eased((since - 0.4) / 1.2));
      }
      // (What is thrown in comes from nearer.)
      let z = large.get(i) ?? 0;
      if (landing) z = it.paste ? (r.kind === "new" || (r.kind === "turned" && tint === "come") ? 0.5 * landing : 0) : i === finished ? LARGE * landing : 0;
      // (And a row that is too long for the screen is smaller.)
      z = Math.max(0.6, Math.min(1 + z, (width - gutter - 8) / wide / Math.max(8, r.text.length, r.next?.length ?? 0)));
      high *= z;
      if (high > 0.01) { const d = { r, i, y, high, text, shown, tint, a, z, wide: wide * z, size: size * z }; drawn.push(d); byRow.set(was ? r.was : r.is, d); y += high; }
    });
    const tall = y * step;

    // ---- Where one looks ----
    const at = act && drawn.find((d) => d.i === act.row), edge = narrow ? 14 : 30, over = tall + 2 * edge - height;
    let want = 0;
    if (over > 0) {
      if (at) this.eye = at.y * step;
      else if (it && !was) { const first = drawn.find((d) => d.tint); if (first && this.eye === undefined) this.eye = first.y * step; }
      want = clamp((this.eye ?? 0) - height * 0.45, 0, over);
    } else want = over / 2;
    this.top = this.top === null || calm ? want : this.top + (want - this.top) * (1 - Math.exp(-dt * 7));
    if (over <= 0) this.top = want;

    // ---- The paper ----
    let kick = 0;
    for (const s of lit) if (s.what === "kick" && s.age < 9000) kick = Math.max(kick, s.vel * (1 - s.age / 9000));
    this.thump = calm ? 0 : kick ** 2 * (hot ? 0.016 : 0.005);
    const landed = !was && it?.paste ? clamp(1 - since / 0.28) : 0;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = c.paper; g.fillRect(0, 0, width, height);
    const s = 1 + this.thump + (calm ? 0 : 0.05 * landed ** 2);
    g.translate(0, height * 0.5); g.scale(s, s); g.translate(0, -height * 0.5);
    g.translate(0, Math.round((edge - this.top) * dpr) / dpr);
    g.textBaseline = "middle"; g.textAlign = "left"; g.fontKerning = "none";
    const font = (d, heavy, slant) => `${slant ? `${look.slant} ` : ""}${heavy ? look.loud : look.weight} ${d.size}px ${FACE}`, seenY = (d) => d.y * step - this.top > -3 * step && d.y * step - this.top < height + step;

    for (const d of drawn) {
      if (!seenY(d)) continue;
      const top = d.y * step, high = d.high * step;
      if (d.tint && d.a > 0.01) {
        g.globalAlpha = d.a * (d.r.kind === "turned" ? 0.1 : 0.15); g.fillStyle = c[d.tint]; g.fillRect(0, top, width, high);
        g.globalAlpha = d.a; g.fillRect(0, top, narrow ? 3 : 4, high);
        // (Of a row that is changed the letters that are other.)
        if (d.r.from !== undefined && d.r.kind !== "turned") { g.globalAlpha = 0.2 * d.a; const to = d.r.kind === "new" ? Math.min(d.shown, d.r.to) : d.r.to; g.fillRect(gutter + d.r.from * d.wide, top, Math.max(0, to - d.r.from) * d.wide, high); }
        g.globalAlpha = 1;
      }
    }

    // ---- What sounds ----
    const marks = new Map();
    for (const x of lit) {
      const w = this.where(k, score.players[x.p], score.texts[x.t], x.what, x.a, x.b), d = w && byRow.get(w.row);
      if (!d || d.high < 0.9 || !seenY(d)) continue;
      const stroke = !!x.what, fade = x.over ? 1 - x.over / 12000 : 1, a = stroke ? Math.max(0, 1 - x.age / 11000) : fade ** 2, X = gutter + w.col * d.wide, W = w.n * d.wide, top = d.y * step + d.high * step * 0.1, H = d.high * step * 0.8;
      if (a <= 0) continue;
      g.fillStyle = stroke ? c.ink : c.tune;
      if (stroke) { const grow = calm ? 0 : a * a * x.vel * (x.what === "kick" || x.what === "snare" || x.what === "clap" ? 0.28 : 0.1) * wide; g.globalAlpha = a * (0.35 + 0.65 * x.vel); g.fillRect(X - grow, top - grow, W + 2 * grow, H + 2 * grow); }
      else {
        // (A note fills as it is held, and is empty again once it is over.)
        const part = x.over ? 1 : clamp(x.age / Math.max(1, x.n)); g.globalAlpha = 0.28 * a; g.fillRect(X, top, W, H); g.globalAlpha = a; g.fillRect(X, top, Math.max(wide * 0.35, W * part), H);
        for (let i = 0; i < w.n; i++) if ((i + 0.5) / w.n > part) continue; else keep(d.i, w.col + i, a);
      }
      if (stroke) for (let i = 0; i < w.n; i++) keep(d.i, w.col + i, a * (0.35 + 0.65 * x.vel));
    }
    g.globalAlpha = 1;
    function keep(i, col, a) { let m = marks.get(i); if (!m) marks.set(i, (m = new Map())); m.set(col, Math.max(m.get(col) ?? 0, a)); }

    // ---- The letters ----
    const colour = { note: c.dim, mark: c.dim, const: c.dim, text: c.ink, string: c.tune, number: c.tune, name: c.ink, call: c.ink, word: c.ink };
    for (const d of drawn) {
      if (!seenY(d) || d.high < 0.5) continue;
      const mid = (d.y + d.high / 2) * step + d.size * 0.04, m = marks.get(d.i);
      if (!narrow) { g.font = font({ size }, false); g.fillStyle = c.dim; g.globalAlpha = 0.6; g.textAlign = "right"; const n = was ? d.r.was : d.r.is; if (n >= 0) g.fillText(n + 1, gutter - 22, mid); g.textAlign = "left"; g.globalAlpha = 1; }
      if (d.r.kind === "old") g.globalAlpha = was ? 1 - 0.25 * d.a : Math.min(1, d.high);
      for (const w of words(d.text)) {
        const heavy = w.kind === "name" || w.kind === "call";
        g.font = font(d, heavy, w.kind === "note"); g.fillStyle = d.r.kind === "old" && d.a > 0.5 ? c.gone : colour[w.kind];
        g.fillText(w.is, gutter + w.at * d.wide, mid);
      }
      if (d.r.kind === "old" && d.a > 0) { g.fillStyle = c.gone; g.fillRect(gutter + (d.text.search(/\S/)) * d.wide, mid - 0.5, d.text.trim().length * d.wide * d.a, Math.max(1.5, d.size / 11)); }
      g.globalAlpha = 1;
      // (Over what is lit the letters are paper.)
      if (m) { g.font = font(d, false); g.fillStyle = c.paper; for (const [col, a] of m) if (a > 0.45 && d.text[col] && d.text[col] !== " ") g.fillText(d.text[col], gutter + col * d.wide, mid); }
    }

    // ---- The voices' waves, behind their names ----
    if (trace && score) {
      const many = trace.scope.length / score.players.length;
      g.lineWidth = Math.max(1, size / 12); g.strokeStyle = c.tune; g.lineJoin = "round";
      for (const [name, row] of Object.entries(this.places[k].heads)) {
        const d = byRow.get(row);
        if (!d || !seenY(d) || !this.places[k].voices[name]) continue;
        const x0 = gutter + (d.text.length + 2) * wide, x1 = Math.min(width - 12, gutter + WIDE * wide), ps = score.players.map((p, i) => (p.replace(/_\d+$/, "") === name ? i : -1)).filter((i) => i >= 0), n = Math.min(many, Math.floor((x1 - x0) / 1.5));
        if (n < 24) continue;
        let most = 0; const ys = new Float32Array(n);
        for (let i = 0; i < n; i++) { for (const p of ps) ys[i] += trace.scope[p * many + i]; most = Math.max(most, Math.abs(ys[i])); }
        if (most < 2) continue;
        g.beginPath();
        for (let i = 0; i < n; i++) { const X = x0 + ((x1 - x0) * i) / (n - 1), Y = (d.y + 0.5) * step - (ys[i] / 127) * step * 0.95 * Math.min(1, i / 8, (n - 1 - i) / 8); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }
        g.stroke();
      }
    }

    // ---- The hand ----
    let hand = null;
    if (was && it.paste) {
      const first = drawn.find((d) => d.tint || d.r.kind === "turned" || d.r.kind === "old") ?? drawn.at(-1), last = drawn.findLast((d) => d.r.kind !== "same") ?? first;
      g.globalAlpha = 0.16 * eased(doing * 2); g.fillStyle = c.tune; g.fillRect(gutter, first.y * step, WIDE * wide, (last.y - first.y + 1) * step * eased(doing * 1.6)); g.globalAlpha = 1;
      hand = { x: 0, y: first.y + (last.y - first.y) * eased(doing * 1.6) };
    } else if (at) {
      const { r } = at, x = act.x;
      hand = { x: act.does === "types" ? at.shown : act.does === "turns" ? 2 : r.from !== undefined ? r.from + (r.to - r.from) * eased(x) : r.text.length * eased(x), y: at.y, z: at.z };
      if (act.does === "strikes" && x < 1) { const a = r.from ?? 0; g.globalAlpha = 0.3; g.fillStyle = c.gone; g.fillRect(gutter + a * at.wide, at.y * step, (hand.x - a) * at.wide, at.high * step); g.globalAlpha = 1; }
    } else if (it && !was) { const d = drawn.findLast((x) => x.tint && x.r.kind !== "old"); if (d) hand = { x: d.text.length, y: d.y, z: d.z }; }
    if (hand) this.rests = hand; else hand = this.rests ?? { x: drawn[0]?.text.length ?? 0, y: 0 };
    if (!this.cursor || calm) this.cursor = { ...hand };
    const stands = hand.z ?? 1, quick = 1 - Math.exp(-dt * (was ? 30 : 12)), pastX = this.cursor.x, pastY = this.cursor.y;
    this.cursor.x += (hand.x - pastX) * quick; this.cursor.y += (Math.min(hand.y, y - 1) - pastY) * quick;
    const blink = was || since < 1 || (frame / rate) % 1 < 0.55 || !score;
    if (blink) {
      const w = Math.max(2, size * 0.16), fast = Math.hypot(this.cursor.x - pastX, this.cursor.y - pastY) > 0.6;
      g.fillStyle = c.tune;
      // (On its way it draws a line behind it.)
      if (fast && !calm) { g.globalAlpha = 0.3; g.beginPath(); g.moveTo(gutter + pastX * wide, pastY * step + 3); g.lineTo(gutter + this.cursor.x * wide, this.cursor.y * step + 3); g.lineTo(gutter + this.cursor.x * wide, (this.cursor.y + 1) * step - 3); g.lineTo(gutter + pastX * wide, (pastY + 1) * step - 3); g.fill(); g.globalAlpha = 1; }
      g.fillRect(gutter + this.cursor.x * wide * stands, this.cursor.y * step + step * stands * 0.08, w * stands, step * stands * 0.84);
    }
    return { k, doing, hot };
  }
}
