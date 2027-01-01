// The code, drawn. Everything here is drawn anew each frame from three things: the texts, the frame that is heard, and what sounds at it.

import { edit, laid, placed } from "./editor.js";
import { words } from "./tokens.js";

export const FACE = `ui-monospace, "SF Mono", "Cascadia Code", "Roboto Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace`;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), eased = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
/** Seconds in which what was struck out closes up, and in which what came is still green. */
const CLOSES = 0.35, GREEN = 2.2;
/** How much larger a row stands while it is worked on, and the seconds it takes to. */
const LARGE = 0.42, GROWS = 0.16;
/** Letters a row has at most. */
const WIDE = 54, TAU = 2 * Math.PI;

export class Paper {
  /** What somebody types: `{ text, top, left, slip }`, or nothing. */
  mine = null;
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
    this.light = null; this.slots = new Map(); this.struck = new Map();
    this.fit();
  }
  /** Other commits of the same song: one stays where one looks. */
  follow(commits) {
    const known = new Map(this.commits.map((c, i) => [c.text, this.places[i]]));
    this.commits = commits; this.places = commits.map((c) => known.get(c.text) ?? placed(c.text)); this.slots = new Map(); this.warm = null;
    this.edits = commits.map((c, i) => edit(commits[i - 1]?.text ?? c.text, c.text, { paste: c.drop }));
  }
  /** Where somebody has put his finger: the row and the letter of the text that stands there. */
  spot(x, y) {
    const d = this.last?.find((d) => (y - this.edge + this.top) / this.step < d.y + d.high) ?? this.last?.at(-1);
    return d ? { text: d.r.text, row: d.r.is >= 0 ? d.r.is : d.r.was, col: Math.max(0, Math.round((x - this.gutter) / d.wide)) } : null;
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

  /** What the song says of the places in its texts. */
  lights(light) { try { this.light = JSON.parse(light); } catch { this.light = null; } this.slots = new Map(); this.kept = new Map(); }
  /** What a sound lights in the text of commit `k`: `{ l, c, v }`, where it is written, who asked for it and with what. */
  mark(k, slot) {
    if (!this.light) return null;
    if (!this.slots.has(k)) { const own = new Map(), all = this.light.at[k] ?? []; for (let i = 0; i < all.length; i += 2) own.set(all[i], all[i + 1]); this.slots.set(k, own); }
    return this.light.marks[this.slots.get(k).get(slot)] ?? null;
  }

  /** `t` seconds into the song by the frame heard; `starts` the frame each commit lands on; `lit` what sounds; `trace` the players' waves. */
  draw({ frame, rate = 48000, starts, lit = [], score = null, trace = null, dt = 1 / 60 }) {
    const { g, look, commits, dpr, width, height, step, size, wide, gutter, narrow } = this;
    if (!width || !commits.length) return null;
    let k = 0;
    while (k + 1 < commits.length && starts[k + 1] <= frame) k++;
    const since = (frame - starts[k]) / rate, room = k + 1 < commits.length ? (starts[k + 1] - starts[k]) / rate : Infinity;
    // The next edit is done just as its bar begins.
    const mine = this.mine, next = mine || (commits[k + 1]?.by && !commits[k + 1].sent) ? null : this.edits[k + 1], long = next ? Math.min(next.long, room * 0.92) : 0, left = next ? (starts[k + 1] - frame) / rate : Infinity;
    const doing = next && left < long ? clamp(1 - left / long) : 0, closing = k && !mine && !doing && since < GREEN && (!commits[k].by || commits[k].sent) ? this.edits[k] : null;
    const it = doing ? next : closing, was = !!doing, heat = score?.sections[k]?.heat ?? this.places[k].heat, hot = heat >= 0.99, c = hot ? look.hot : look.still;
    const calm = this.calm.matches;

    // ---- What rows there are, and how high each is ----
    if (mine && (mine.of !== mine.text || mine.k !== k || mine.now !== this.places[k].text)) Object.assign(mine, { of: mine.text, k, now: this.places[k].text, rows: laid(this.places[k].text.split("\n"), mine.text.split("\n")).filter((r) => r.is >= 0).map((r) => ({ ...r, kind: "same", waits: r.was < 0 })) });
    const rows = mine ? mine.rows : it ? it.rows : this.places[k].text.split("\n").map((text, i) => ({ text, was: i, is: i, kind: "same" }));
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
      }
      // (What he who types has written is green until it is heard, and red where it is a slip.)
      if (mine) { tint = mine.slip === r.is + 1 ? "gone" : r.waits ? "come" : null; a = tint ? 0.8 : 0; }
      // (What is thrown in comes from nearer.)
      let z = large.get(i) ?? 0;
      if (landing) z = it.paste ? (r.kind === "new" ? 0.5 * landing : 0) : i === finished ? LARGE * landing : 0;
      // (And a row that is too long for the screen is smaller.)
      z = mine ? 1 : Math.max(0.6, Math.min(1 + z, (width - gutter - 8) / wide / Math.max(8, r.text.length)));
      high *= z;
      if (high > 0.01) { const d = { r, i, y, high, text, shown, tint, a, z, wide: wide * z, size: size * z }; drawn.push(d); byRow.set(was || mine ? r.was : r.is, d); y += high; }
    });
    const tall = y * step;

    // ---- Where one looks ----
    const at = act && drawn.find((d) => d.i === act.row), edge = narrow ? 14 : 30, over = tall + 2 * edge - height;
    let want = 0;
    if (over > 0) {
      if (at) { this.eye = at.y * step; this.busy = 0; }
      else if (it && !was) { const first = drawn.find((d) => d.tint); if (first && this.eye === undefined) this.eye = first.y * step; }
      // Where nobody types one looks at where most sounds: another place has to be well worth the way.
      else if (since > 1.6 && this.warm?.k === k && !it) {
        const rowsSeen = Math.floor((height - 2 * edge) / step), sum = (from) => { let n = 0; for (let i = from; i < from + rowsSeen; i++) n += this.warm.rows[i] ?? 0; return n; };
        const now = clamp(Math.round(((this.goes ?? this.top ?? 0) - edge) / step), 0, rows.length), last = Math.max(0, rows.length - rowsSeen);
        let best = 0, much = -1; for (let i = 0; i <= last; i++) { const n = sum(i); if (n > much + 1e-6) { best = i; much = n; } }
        this.busy = (this.busy ?? 0) + dt;
        if (this.busy > 1.5 && much > 1.3 * sum(now) + 0.4) { let end = best; while (end < last && sum(end + 1) >= much - 1e-6) end++; this.eye = ((best + end) / 2) * step + edge + height * 0.45; this.busy = 0; }
      }
      want = clamp((this.eye ?? 0) - height * 0.45, 0, over); this.goes = want;
    } else want = over / 2;
    this.top = this.top === null || calm ? want : this.top + (want - this.top) * (1 - Math.exp(-dt * (was ? 7 : 3.5)));
    if (over <= 0) this.top = want;
    if (mine) { this.top = mine.top; this.eye = mine.top + height * 0.45; }
    this.last = drawn; this.edge = edge;

    // ---- The paper ----
    let kick = 0;
    for (const s of lit) if (s.what === "kick" && s.age < 9000) kick = Math.max(kick, s.vel * (1 - s.age / 9000));
    this.thump = calm ? 0 : kick ** 2 * (hot ? 0.016 : 0.005);
    const landed = !was && it?.paste ? clamp(1 - since / 0.28) : 0;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = c.paper; g.fillRect(0, 0, width, height);
    const s = mine ? 1 : 1 + this.thump + (calm ? 0 : 0.05 * landed ** 2);
    g.translate(0, height * 0.5); g.scale(s, s); g.translate(0, -height * 0.5);
    g.translate(mine ? -mine.left : 0, Math.round((edge - this.top) * dpr) / dpr);
    g.textBaseline = "middle"; g.textAlign = "left"; g.fontKerning = "none";
    const font = (d, heavy, slant) => `${slant ? `${look.slant} ` : ""}${heavy ? look.loud : look.weight} ${d.size}px ${FACE}`, seenY = (d) => d.y * step - this.top > -3 * step && d.y * step - this.top < height + step;

    for (const d of drawn) {
      if (!seenY(d)) continue;
      const top = d.y * step, high = d.high * step;
      if (d.tint && d.a > 0.01) {
        g.globalAlpha = d.a * 0.15; g.fillStyle = c[d.tint]; g.fillRect(0, top, width, high);
        g.globalAlpha = d.a; g.fillRect(0, top, narrow ? 3 : 4, high);
        // (Of a row that is changed the letters that are other.)
        if (d.r.from !== undefined) { g.globalAlpha = 0.2 * d.a; const to = d.r.kind === "new" ? Math.min(d.shown, d.r.to) : d.r.to; g.fillRect(gutter + d.r.from * d.wide, top, Math.max(0, to - d.r.from) * d.wide, high); }
        g.globalAlpha = 1;
      }
    }

    // ---- A function that calls itself, behind all of it: each depth a band of the page, each call a piece of that, and which are at work ----
    let bar = 0;
    if (score) { while (bar + 2 < score.at.length && score.at[bar + 1] <= frame) bar++; bar += clamp((frame - score.at[bar]) / Math.max(1, score.at[bar + 1] - score.at[bar])); }
    const round = (a, n) => (((bar - a) / n) % 1 + 1) % 1;
    for (const t of score ? this.light?.trees ?? [] : []) {
      if (t.k !== k) continue;
      const x = round(t.a, t.n), high = height / t.y.length, all = width - gutter, top = this.top - edge;
      g.fillStyle = c.tune;
      t.y.forEach((row, i) => { for (const [x0, x1] of row) { const W = (x1 - x0) * all; g.globalAlpha = x >= x0 && x < x1 ? 0.2 : x >= x1 ? 0.07 : 0.03; g.fillRect(gutter + x0 * all, top + i * high, W > 3 ? W - 2 : W * 0.7, high - 2); } });
      g.globalAlpha = 1;
    }

    // ---- What sounds ----
    const marks = new Map(), here = this.places[k], says = new Map();
    /** A small number over a word: what it is just now; of two the later. */
    const tells = (at, text, a, age) => { const id = at[0]; if (!says.has(id) || says.get(id).age > age) says.set(id, { at, text, a, age }); };
    const upon = (at, f) => { for (const w of here.pieces(...at)) { const d = byRow.get(w.row); if (d && d.high >= 0.9 && seenY(d)) f(gutter + w.col * d.wide, d.y * step + d.high * step * 0.1, w.n * d.wide, d.high * step * 0.8, d, w); } };
    if (this.warm?.k !== k) this.warm = { k, rows: {} };
    for (const r in this.warm.rows) this.warm.rows[r] *= Math.exp(-dt / 1.5);
    for (const x of lit) {
      const m = this.mark(k, x.a);
      if (!m) continue;
      if (m.w) { const id = `${k}/${m.w[3] ?? m.w[0]}`, was = this.kept?.get(id); if (!was || x.f >= was.f || was.f > frame) this.kept?.set(id, { f: x.f, k, w: m.w }); }
      const stroke = !!x.what, a = stroke ? Math.max(0, 1 - x.age / 9000) : (x.over ? 1 - x.over / 12000 : 1) ** 2;
      if (a <= 0) continue;
      for (const at of [m.l[0], ...m.c]) if (at) for (const w of here.pieces(...at)) this.warm.rows[w.row] = Math.min(1, (this.warm.rows[w.row] ?? 0) + dt * 2);
      const hard = a * (0.35 + 0.65 * x.vel), part = x.over ? 1 : clamp(x.age / Math.max(1, x.n));
      // Who asked for it, for as long as it sounds; and where it was made of what is written elsewhere.
      g.fillStyle = stroke ? c.ink : c.tune;
      for (const at of m.c) upon(at, (X, Y, W, H) => { g.globalAlpha = 0.2 * a; g.fillRect(X, Y, W, H); g.globalAlpha = a; g.fillRect(X, Y + H, W, Math.max(1, size / 12)); });
      for (const at of m.l.slice(1)) upon(at, (X, Y, W, H) => { g.globalAlpha = 0.16 * a; g.fillRect(X, Y, W, H); });
      if (m.l[0]) {
        // (A rule that strikes all the time glows less than one that is waited for.)
        const id = `${x.p}/${x.what}`, last = this.struck.get(id) ?? { f: x.f - 24000, gap: 24000 };
        if (x.f > last.f) this.struck.set(id, { f: x.f, gap: Math.min(48000, x.f - last.f) }); else if (x.f < last.f - 48000) this.struck.delete(id);
        const wide_ = m.s ? 0.16 + 0.5 * clamp(((this.struck.get(id)?.gap ?? 24000) - 6000) / 30000) : 1;
        upon(m.l[0], (X, Y, W, H, d, w) => {
          if (stroke) {
            const grow = calm ? 0 : a * a * x.vel * (/kick|snare|clap/.test(x.what) ? 0.22 : 0.06) * d.wide;
            g.globalAlpha = hard * wide_; g.fillRect(X - grow, Y - grow, W + 2 * grow, H + 2 * grow);
            if (hard * wide_ > 0.45) for (let i = 0; i < w.n; i++) keep(d.i, w.col + i, hard * wide_);
          } else {
            // (A note fills as it is held, and is empty again once it is over.)
            g.globalAlpha = 0.28 * a; g.fillRect(X, Y, W, H); g.globalAlpha = a; g.fillRect(X, Y, Math.max(d.wide * 0.35, W * part), H);
            for (let i = 0; i < w.n; i++) if ((i + 0.5) / w.n <= part) keep(d.i, w.col + i, a);
          }
        });
      }
      for (const [from, to, is] of m.v) tells([from, to], is, stroke ? hard : a, x.age);
      if (m.s && score) {
        // (Which step it is, and which bar since all began anew: told by when it is struck.)
        let b = 0; while (b + 2 < score.at.length && score.at[b + 1] <= x.f + 600) b++;
        const many = m.s * (score.sections[k]?.meter ?? 4), n = Math.round(((x.f - score.at[b]) / (score.at[b + 1] - score.at[b])) * many);
        if (m.i[0]) tells(m.i[0], String(n), hard, x.age);
        if (m.i[1]) tells(m.i[1], String(b - (this.commits.findLast((y) => y.drop && y.bar <= b)?.bar ?? 0)), hard, x.age);
      }
    }
    // Curves: how far each has come, and what it gives just now.
    for (const v of this.light?.curves ?? []) {
      if (v.k !== k || !score) continue;
      const u = v.round ? (((bar - v.a) / v.n) % 1 + 1) % 1 : clamp((bar - v.a) / v.n), at = u * (v.y.length - 1), i = Math.min(v.y.length - 2, Math.floor(at)), y = v.y.length > 1 ? v.y[i] + (v.y[i + 1] - v.y[i]) * (at - i) : v.y[0];
      g.fillStyle = c.tune;
      let left = here.pieces(...v.p).reduce((n, w) => n + w.n, 0) * u;
      upon(v.p, (X, Y, W, H, d, w) => { const n = clamp(left / w.n); left -= w.n; g.globalAlpha = 0.25; g.fillRect(X, Y + H, W, Math.max(1, size / 14)); g.globalAlpha = 1; g.fillRect(X, Y + H - 1, W * n, Math.max(2, size / 9)); });
      if (v.t) tells(v.t, y.toFixed(2), 1, 0);
    }
    g.globalAlpha = 1;
    function keep(i, col, a) { let m = marks.get(i); if (!m) marks.set(i, (m = new Map())); m.set(col, Math.max(m.get(col) ?? 0, a)); }

    // ---- The letters ----
    const colour = { note: c.dim, mark: c.dim, const: c.dim, text: c.ink, string: c.tune, number: c.tune, name: c.ink, call: c.ink, word: c.ink };
    for (const d of drawn) {
      if (!seenY(d) || d.high < 0.5) continue;
      const mid = (d.y + d.high / 2) * step + d.size * 0.04, m = marks.get(d.i);
      if (!narrow) { g.font = font({ size }, false); g.fillStyle = c.dim; g.globalAlpha = 0.6; g.textAlign = "right"; const n = was && !mine ? d.r.was : d.r.is; if (n >= 0) g.fillText(n + 1, gutter - 22, mid); g.textAlign = "left"; g.globalAlpha = 1; }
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

    // ---- What each input is ----
    g.textAlign = "center"; g.fillStyle = c.tune;
    for (const { at, text, a } of says.values()) upon(at, (X, Y, W, H, d) => {
      const small = d.size * 0.64; g.font = `${look.loud} ${small}px ${FACE}`; g.globalAlpha = clamp(a * 1.4);
      const wide = g.measureText(text).width + small * 0.5, x = X + W / 2;
      g.fillStyle = c.paper; g.fillRect(x - wide / 2, Y - small * 0.72, wide, small * 0.96); g.fillStyle = c.tune; g.fillText(text, x, Y - small * 0.22);
    });
    g.textAlign = "left"; g.globalAlpha = 1;

    // ---- What is kept in sight beside its row ----
    /** A text beside a row: that where a place ends, or begins (`first`), or that of somebody by his `name`. */
    const beside = (p, text, hot = -1, { first, name } = {}) => {
      const all = here.pieces(p[0], p[1]), d = byRow.get(name ? here.heads[name] : (first ? all[0] : all.at(-1))?.row);
      if (!d || d.high < 0.9 || !seenY(d)) return;
      const x = gutter + (d.text.length + 2) * d.wide, mid = (d.y + d.high / 2) * step + d.size * 0.04;
      g.fillStyle = c.dim; g.globalAlpha = 0.16; g.fillRect(x - d.wide * 0.35, d.y * step + step * 0.1, (text.length + 0.7) * d.wide, step * 0.8);
      g.font = font(d, true); g.globalAlpha = 0.92; g.fillStyle = c.ink; g.fillText(text, x, mid);
      if (hot >= 0 && hot < text.length) { g.globalAlpha = 1; g.fillStyle = c.tune; g.fillRect(x + hot * d.wide, d.y * step + step * 0.1, d.wide, step * 0.8); g.fillStyle = c.paper; g.fillText(text[hot], x + hot * d.wide, mid); }
      g.globalAlpha = 1;
    };
    for (const v of score ? this.light?.sights ?? [] : []) if (v.k === k) beside(v.p, ...[v.v[clamp(Math.floor((bar - v.a) * v.s), 0, v.v.length - 1)]].flat());
    for (const { k: own, w: [a, b, text, name] } of this.kept?.values() ?? []) if (own === k) beside([a, b], text, -1, { first: true, name });
    // (Who lived and has been born anew says so, for as long as what came is green.)
    if (since < GREEN) for (const name of this.light?.born?.[k] ?? []) { const d = byRow.get(here.heads[name]); if (d && seenY(d)) { g.font = font(d, true); g.fillStyle = c.come; g.globalAlpha = 1 - since / GREEN; g.fillText("anew", gutter + (d.text.length + 2) * d.wide, (d.y + d.high / 2) * step); g.globalAlpha = 1; } }

    // ---- Who keeps a time of his own: a dial, and the hand at 12 where his bar or his round begins ----
    const R = step * 0.92, hung = new Map();
    for (const { k: own, v, a, n, w } of score ? this.light?.dials ?? [] : []) {
      const d = own === k && byRow.get(here.heads[v]), nth = hung.get(v) ?? 0;
      if (!d || !seenY(d)) continue;
      hung.set(v, nth + 1);
      const u = round(a, n), i = Math.max(1, w.findIndex(([t], i) => t >= u || i === w.length - 1)), [t0, x0] = w[i - 1], [t1, x1] = w[i], waits = u < w[0][0], x = waits ? w[0][1] : t1 > t0 ? x0 + (x1 - x0) * clamp((u - t0) / (t1 - t0)) : x1;
      const turn = TAU * x, X = Math.min(width - 8, gutter + WIDE * wide) - R - nth * 2.3 * R, Y = (d.y + 0.9) * step, near = waits ? 0 : Math.max(0, 1 - (x - Math.floor(x + 1e-6)) * 6), disc = (size, fill, alpha) => { g.globalAlpha = alpha; g.fillStyle = fill; g.beginPath(); g.arc(X, Y, size, 0, TAU); g.fill(); };
      disc(R * 1.12, c.paper, 0.9); disc(R, c.tune, 0.45 * near);
      g.globalAlpha = waits ? 0.5 : 1; g.strokeStyle = waits ? c.dim : c.ink; g.lineWidth = Math.max(1, size / 11); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.moveTo(X, Y - R); g.lineTo(X, Y - R * 0.74); g.stroke();
      g.strokeStyle = waits ? c.dim : c.tune; g.lineWidth = Math.max(2, size / 6); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.sin(turn) * R * 0.8, Y - Math.cos(turn) * R * 0.8); g.stroke();
    }
    g.globalAlpha = 1;

    // ---- The voices' waves, behind their names ----
    if (trace && score) {
      const many = trace.scope.length / score.players.length;
      g.lineWidth = Math.max(1, size / 12); g.strokeStyle = c.tune; g.lineJoin = "round";
      for (const [name, row] of Object.entries(this.places[k].heads)) {
        const d = byRow.get(row);
        if (!d || !seenY(d) || !score.players.some((p) => p.replace(/_\d+$/, "") === name)) continue;
        const x0 = gutter + (d.text.length + 2) * wide, x1 = Math.min(width - 12, gutter + WIDE * wide) - (hung.get(name) ?? 0) * 2.4 * R, ps = score.players.map((p, i) => (p.replace(/_\d+$/, "") === name ? i : -1)).filter((i) => i >= 0), n = Math.min(many, Math.floor((x1 - x0) / 1.5));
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
      const first = drawn.find((d) => d.tint || d.r.kind === "old") ?? drawn.at(-1), last = drawn.findLast((d) => d.r.kind !== "same") ?? first;
      g.globalAlpha = 0.16 * eased(doing * 2); g.fillStyle = c.tune; g.fillRect(gutter, first.y * step, WIDE * wide, (last.y - first.y + 1) * step * eased(doing * 1.6)); g.globalAlpha = 1;
      hand = { x: 0, y: first.y + (last.y - first.y) * eased(doing * 1.6) };
    } else if (at) {
      const { r } = at, x = act.x;
      hand = { x: act.does === "types" ? at.shown : r.from !== undefined ? r.from + (r.to - r.from) * eased(x) : r.text.length * eased(x), y: at.y, z: at.z };
      if (act.does === "strikes" && x < 1) { const a = r.from ?? 0; g.globalAlpha = 0.3; g.fillStyle = c.gone; g.fillRect(gutter + a * at.wide, at.y * step, (hand.x - a) * at.wide, at.high * step); g.globalAlpha = 1; }
    } else if (it && !was) { const d = drawn.findLast((x) => x.tint && x.r.kind !== "old"); if (d) hand = { x: d.text.length, y: d.y, z: d.z }; }
    if (hand) this.rests = hand; else hand = this.rests ?? { x: drawn[0]?.text.length ?? 0, y: 0 };
    if (!this.cursor || calm) this.cursor = { ...hand };
    const stands = hand.z ?? 1, quick = 1 - Math.exp(-dt * (was ? 30 : 12)), pastX = this.cursor.x, pastY = this.cursor.y;
    this.cursor.x += (hand.x - pastX) * quick; this.cursor.y += (Math.min(hand.y, y - 1) - pastY) * quick;
    const blink = mine ? false : was || since < 1 || (frame / rate) % 1 < 0.55 || !score;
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
