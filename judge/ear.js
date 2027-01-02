// What a judge hears of a remix, knowing nothing of how it was made: where in her song each moment of it comes from (`traced`), and from that whether it is on her beat, in her key, and hers at all. All of it is of the sound.
import { Fft, hann } from "./fft.js";

export const RATE = 48000;
/** Looks at a sound: 20 a second, each the peaks of 130 to 4400 Hz in eighths of a tone (a tape that is sped lies between the keys); and its strokes: 100 a second, what begins in 16 bands. */
const N = 8192, HOP = 2400, FPS = RATE / HOP, LOW = 130.81, FINE = 4, TONES = 61 * FINE, SN = 2048, SHOP = 480, SPS = RATE / SHOP, BANDS = 16;
export const db = (x) => 20 * Math.log10(Math.max(x, 1e-9)), mean = (x) => { let s = 0; for (const y of x) s += y; return s / Math.max(1, x.length); }, at = (x, q) => [...x].sort((a, b) => a - b)[Math.floor(q * (x.length - 1))] ?? 0, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function looks({ l, r }) {
  const fft = new Fft(N), win = hann(N), many = Math.max(0, Math.floor((l.length - N) / HOP)), tones = new Float32Array(TONES * many), chroma = Array.from({ length: FINE }, () => new Float32Array(12 * many)), bass = Array.from({ length: FINE }, () => new Float32Array(12 * many)), re = new Float64Array(N), im = new Float64Array(N), size = new Float32Array(N / 2);
  for (let t = 0; t < many; t++) {
    for (let i = 0; i < N; i++) { re[i] = 0.5 * (l[t * HOP + i] + r[t * HOP + i]) * win[i]; im[i] = 0; }
    fft.run(re, im);
    for (let i = 0; i < N / 2; i++) size[i] = Math.log1p(800 * Math.hypot(re[i], im[i]) / N);
    for (let i = 5; i < 760; i++) {
      // (A peak against its neighbours: a drum has none, a note has.)
      if (!(size[i] > size[i - 1] && size[i] >= size[i + 1])) continue;
      const off = (size[i - 1] - size[i + 1]) / (2 * (size[i - 1] - 2 * size[i] + size[i + 1]) || 1), f = ((i + off) * RATE) / N, near = i > 20 ? (size[i - 4] + size[i - 3] + size[i + 3] + size[i + 4]) / 4 : (size[i - 2] + size[i + 2]) / 2, much = Math.max(0, size[i] - near);
      // (Twelve notes, as they are if all of it lies so many quarters of a semitone too high.)
      const midi = 69 + 12 * Math.log2(f / 440), pc = (o) => ((Math.round(midi - o / FINE) % 12) + 12) % 12;
      if (f > 36 && f < 140) for (let o = 0; o < FINE; o++) bass[o][12 * t + pc(o)] += much;
      const k = Math.round(12 * FINE * Math.log2(f / LOW)); if (k < 1 || k >= TONES - 1) continue;
      tones[TONES * t + k] += much; tones[TONES * t + k - 1] += much / 2; tones[TONES * t + k + 1] += much / 2; if (f < 2100) for (let o = 0; o < FINE; o++) chroma[o][12 * t + pc(o)] += much;
    }
  }
  return { tones, chroma, bass, many, ...strokes({ l, r }) };
}
/** The strokes alone, and where the sound lies. */
export function strokes({ l, r }) {
  const fits = new Fft(SN), wins = hann(SN), count = Math.max(0, Math.floor((l.length - SN) / SHOP)), begun = new Float32Array(BANDS * count), last = new Float32Array(BANDS), levels = new Float64Array(BANDS), edge = Array.from({ length: BANDS + 1 }, (_, b) => Math.round((40 * (14000 / 40) ** (b / BANDS) * SN) / RATE)), a = new Float64Array(SN), b_ = new Float64Array(SN);
  for (let b = 1; b <= BANDS; b++) edge[b] = Math.max(edge[b], edge[b - 1] + 1);
  for (let t = 0; t < count; t++) {
    for (let i = 0; i < SN; i++) { a[i] = 0.5 * (l[t * SHOP + i] + r[t * SHOP + i]) * wins[i]; b_[i] = 0; }
    fits.run(a, b_);
    for (let b = 0; b < BANDS; b++) { let e = 0; for (let i = edge[b]; i < edge[b + 1]; i++) e += a[i] * a[i] + b_[i] * b_[i]; levels[b] += e; const x = Math.log1p(1e4 * e / SN / SN); begun[BANDS * t + b] = Math.max(0, x - last[b]); last[b] = x; }
  }
  const whole = levels.reduce((x, y) => x + y, 0) || 1;
  return { begun, count, levels: Array.from(levels, (x) => 10 * Math.log10(x / whole + 1e-6)), seconds: l.length / RATE };
}

// ---- Where it comes from ----
const LONG = 80, STEP = 20, PARTS = 8;
/** How fast a piece of her may go, against how she sang it. */
const SPEEDS = Array.from({ length: 25 }, (_, i) => 0.5 * 2 ** (i / 14.2));
/** A stretch as eight parts of twelve notes, each without its mean. */
function stretch(chroma, from, long) {
  const v = new Float32Array(12 * PARTS);
  for (let p = 0; p < PARTS; p++) {
    for (let k = Math.floor(from + (p * long) / PARTS); k < Math.floor(from + ((p + 1) * long) / PARTS); k++) for (let c = 0; c < 12; c++) v[12 * p + c] += chroma[12 * k + c];
    const own = v.subarray(12 * p, 12 * p + 12), m = mean(own); let e = 0; for (let c = 0; c < 12; c++) { own[c] -= m; e += own[c] ** 2; } e = Math.sqrt(e * PARTS) || 1; for (let c = 0; c < 12; c++) own[c] /= e;
  }
  return v;
}
/** Of each second of a remix, which second of her song is heard in it: `{ t, s, speed, up, like }`, `up` in semitones, `like` 0 to 1 by the quarter tones of four seconds. */
export function traced(remix, song) {
  const theirs = SPEEDS.map((speed) => { const long = Math.round(LONG * speed), all = []; for (let s = 0; s + long <= song.many; s += 8) all.push([s, stretch(song.chroma[0], s, long)]); return all; }), out = [];
  // (A look at the remix without its mean, and one at her at another pitch.)
  const unit = (x) => { const y = new Float32Array(x.tones.length); for (let t = 0; t < x.many; t++) { const v = x.tones.subarray(TONES * t, TONES * (t + 1)), m = mean(v); let e = 0; for (const a of v) e += (a - m) ** 2; e = Math.sqrt(e) || 1; for (let k = 0; k < TONES; k++) y[TONES * t + k] = (v[k] - m) / e; } return y; };
  const mine = unit(remix), hers = (song.unit ??= unit(song));
  const close = (t, s, speed, shift) => { let sum = 0; for (let k = 0; k < LONG; k += 2) { const q = Math.round(s + k * speed); if (q < 0 || q >= song.many) continue; const a = TONES * (t + k), b = TONES * q; for (let i = Math.max(0, shift); i < Math.min(TONES, TONES + shift); i++) sum += mine[a + i] * hers[b + i - shift]; } return sum / (LONG / 2); };
  let before = null;
  for (let t = 0; t + LONG <= remix.many; t += STEP) {
    const best = [];
    for (let o = 0; o < FINE; o++) { const v = stretch(remix.chroma[o], t, LONG); for (const [j, all] of theirs.entries()) for (const [s, w] of all) for (let up = 0; up < 12; up++) {
      let x = 0; for (let p = 0; p < 12 * PARTS; p += 12) for (let c = 0; c < 12; c++) x += v[p + ((c + up) % 12)] * w[p + c];
      if (best.length < 10 || x > best.at(-1)[0]) { best.push([x, s, SPEEDS[j], up + o / FINE]); best.sort((a, b) => b[0] - a[0]); best.length = Math.min(10, best.length); }
    } }
    // (And where it would be if it simply went on.)
    if (before) best.push([0, before.s * FPS + STEP * before.speed, before.speed, ((before.up % 12) + 12) % 12]);
    let own = { like: -1 };
    for (const [, s, speed, up] of best) for (const semis of [up, up - 12]) for (const quick of [0.975, 1, 1.025]) for (let d = -8; d <= 8; d += 2) { const like = close(t, s + d, speed * quick, FINE * semis); if (like > own.like) own = { like, s: s + d, speed: speed * quick, up: semis }; }
    for (let turn = 0; turn < 2; turn++) for (const quick of [0.99, 1, 1.01]) for (const d of [-1, 0, 1]) for (const fine of [-1, 0, 1]) { const up = own.up + fine / FINE, like = close(t, own.s + d, own.speed * quick, FINE * up); if (like > own.like) own = { like, s: own.s + d, speed: own.speed * quick, up }; }
    before = { t: t / FPS, s: own.s / FPS, speed: own.speed, up: own.up, like: own.like };
    out.push(before);
  }
  return out;
}
/** What is heard for certain: as much more like her than another song is, as another song ever is (`null_`, its likeness). */
export const sure = (trace, null_) => trace.map((x) => x.like > null_);

// ---- On her beat ----
/** A ratio without its twos: 1 if it goes straight, 3 if it is of three against two, 1/3 if of four against three; else nothing. */
export const kind = (r, loose = 0.045) => [1, 3, 1 / 3].find((f) => { const x = Math.log2(r / f); return Math.abs(x - Math.round(x)) < loose; }) ?? null;
/**
 * Strokes of a remix against her true beats: how the strokes that are new lie to her sixteenths. 1 on them, 0 anywhere, -1 between them; and how many seconds of it could be told.
 * `band` is what the program says of its own beats, if it does: `{ at, each }`, when each begins, in seconds, and how many of them go to one of hers. What it plays three against two or four against three of hers is then heard against
 * that grid, hung on her beats; but only if it says so and it is so. Else all is heard against her sixteenths, and `plain` is that in any case.
 */
export function onBeat(remix, song, trace, known, beats, band = null) {
  const stated = band && kind(band.each, 0.02), beatOf = (t) => { const { at: b } = band; if (t < b[0] || t >= b.at(-1)) return null; let [a, z] = [0, b.length - 1]; while (z - a > 1) { const m = (a + z) >> 1; if (b[m] <= t) a = m; else z = m; } return a + (t - b[a]) / (b[z] - b[a]); };
  /** How many of its beats go to one of hers there, and how her beat is told off for it: `{ r, by, hung }`; `hung`: a stroke counts for the beat it belongs to, for only its beats are where sixteenths of hers are. */
  const gridAt = (t, her) => {
    const no = { r: null, by: 4, hung: false }; if (!stated || !her) return no; const [a, z] = [beatOf(t), beatOf(t + 4)]; if (a === null || z === null) return no;
    const r = (z - a) / her, is = kind(r); if (is === null || is !== stated) return no;
    const even = is * 2 ** Math.round(Math.log2(r / is)); return is === 1 ? { r: even, by: even > 1.5 ? 8 : 4, hung: false } : is === 3 ? { r: even, by: Math.max(3, 4 * even), hung: false } : { r: even, by: Math.max(1, 3 * even), hung: true };
  };
  const even = (x) => { const y = new Float32Array(x.begun.length); for (let b = 0; b < BANDS; b++) { let s = 0; for (let t = 0; t < x.count; t++) s += x.begun[BANDS * t + b] ** 2; const g = Math.sqrt(s / Math.max(1, x.count)) || 1; for (let t = 0; t < x.count; t++) y[BANDS * t + b] = Math.min(4, x.begun[BANDS * t + b] / g); } return y; }, mine = even(remix), hers = (song.even ??= even(song)), long = 4 * SPS;
  const beatAt = (s) => { let [a, z] = [0, beats.length - 1]; if (s < beats[0] || s >= beats[z]) return null; while (z - a > 1) { const m = (a + z) >> 1; if (beats[m] <= s) a = m; else z = m; } return a + (s - beats[a]) / (beats[z] - beats[a]); };
  let [cos, sin, all, seconds, sharp] = [0, 0, 0, 0, 0]; const each = [], of = { low: [0, 0], high: [0, 0] }, was = { all: [0, 0, 0], low: [0, 0], high: [0, 0] }, went = { straight: 0, double: 0, cross: 0 }, found = [];
  trace.forEach((x, n) => {
    if (!known[n] || n % 2) return;
    // Her own strokes, where the trace says they are: moved until they fit best, by every band but the lowest, which is the new drums'.
    const t0 = Math.round(x.t * SPS), fit = (d, quick) => { let s = 0; for (let k = 0; k < long; k += 1) { const q = Math.round((x.s + (k / SPS) * x.speed * quick) * SPS + d * x.speed); if (q < 0 || q >= song.count || t0 + k >= remix.count) continue; for (let b = 4; b < BANDS; b++) s += mine[BANDS * (t0 + k) + b] * hers[BANDS * q + b]; } return s; };
    let own = { s: -1 }; const tried = [];
    for (const quick of [0.992, 0.996, 1, 1.004, 1.008]) for (let d = -14; d <= 14; d++) { const s = fit(d, quick); tried.push(s); if (s > own.s) own = { s, d, quick }; }
    const clear = own.s / (at(tried, 0.5) || 1); if (clear < 1.15) return;
    sharp += clear; let [c, w] = [0, 0];
    // (Between two looks: where the curve through them is highest.)
    const near = [-1, 1].map((d) => fit(own.d + d, own.quick)), bend = near[0] - 2 * own.s + near[1], exact = own.d + (bend < 0 ? clamp((near[0] - near[1]) / (2 * bend), -0.5, 0.5) : 0), qAt = (k) => (x.s + (k / SPS) * x.speed * own.quick) * SPS + exact * x.speed;
    const [b0, b1] = [beatAt(x.s), beatAt(x.s + 4 * x.speed * own.quick)], grid = gridAt(x.t, b0 === null || b1 === null ? null : b1 - b0); went[grid.by === 4 && !grid.hung ? "straight" : grid.r && kind(grid.r) === 1 ? "double" : "cross"] += 2;
    // (Once as it was, each stroke of hers covering 10 ms round it; and once 30, for those are what is left over of her: see COVER.)
    for (const wide of [1, COVER]) for (const [name, from, to] of [["low", 0, 4], ["high", 6, BANDS]]) {
      // What begins in it and not in her, as a line; and of that the peaks: a stroke is one moment.
      const line = new Float32Array(long); for (let k = 0; k < long; k++) { const q = Math.round(qAt(k)), i = BANDS * (t0 + k); if (q < 1 || q >= song.count - 1 || t0 + k >= remix.count) continue; let [m, h] = [0, 0]; for (let b = from; b < to; b++) { m += mine[i + b]; { let y = 0; for (let e = -wide; e <= wide; e++) y = Math.max(y, hers[BANDS * (q + e) + b] ?? 0); h += y; } } line[k] = Math.max(0, m - h) / (to - from); }
      const least = Math.max(0.5, 0.4 * at(line, 0.985));
      for (let k = 4; k < long - 4; k++) {
        const g = line[k]; if (g < least || g < line[k - 1] || g <= line[k + 1] || [2, 3, 4].some((d) => line[k - d] > g || line[k + d] > g)) continue;
        // (How deep a kick goes is heard after it has struck: it is there where its attack is, just before, and not one of hers; and if it has none, where it has half risen.)
        let when = k, own_ = line; if (name === "low") { const struck = Float32Array.from({ length: 8 }, (_, d) => { const q = Math.round(qAt(k - 6 + d)); let y = 0; for (let b = 5; b < BANDS; b++) y += Math.max(0, (mine[BANDS * (t0 + k - 6 + d) + b] ?? 0) - Math.max(hers[BANDS * q + b] ?? 0, hers[BANDS * (q - 1) + b] ?? 0, hers[BANDS * (q + 1) + b] ?? 0)); return y / (BANDS - 5); }), top = struck.indexOf(Math.max(...struck)); if (struck[top] > 0.35) { when = k - 6 + top; own_ = { [when - 1]: struck[top - 1] ?? 0, [when]: struck[top], [when + 1]: struck[top + 1] ?? 0 }; } else { while (when > k - 4 && line[when - 1] > 0.5 * g) when--; own_ = {}; } }
        const [a_, b__, c_] = [own_[when - 1] ?? 0, own_[when] ?? 0, own_[when + 1] ?? 0], curve = a_ - 2 * b__ + c_, off = curve < 0 ? clamp((a_ - c_) / (2 * curve), -0.5, 0.5) : 0, beat = beatAt((qAt(when + off) * SHOP + SN / 2) / RATE); if (beat === null) continue;
        if (wide === 1) { const a = 2 * Math.PI * 4 * beat; was.all[0] += g * Math.cos(a); was.all[1] += g * Math.sin(a); was.all[2] += g; was[name][0] += g * Math.cos(a); was[name][1] += g; continue; }
        let on = beat; if (grid.hung) { const q = beatOf(((t0 + when + off) * SHOP + SN / 2) / RATE); if (q === null) continue; on -= Math.round(4 * (q - Math.floor(q))) / 4 / grid.r; }
        const a = 2 * Math.PI * grid.by * on; c += g * Math.cos(a); w += g; cos += g * Math.cos(a); sin += g * Math.sin(a); all += g; of[name][0] += g * Math.cos(a); of[name][1] += g; found.push({ t: ((t0 + when + off) * SHOP + SN / 2) / RATE, g, a, long: 4000 / (b1 - b0) / grid.by });
      }
    }
    if (w > 0) each.push(c / w); seconds += 2;
  });
  return { on: all ? cos / all : null, steady: all ? Math.hypot(cos, sin) / all : null, low: of.low[1] ? of.low[0] / of.low[1] : null, high: of.high[1] ? of.high[0] / of.high[1] : null, told: seconds, worst: at(each, 0.1), clear: sharp / Math.max(1, each.length), went, lies: lie(found), plain: { on: was.all[2] ? was.all[0] / was.all[2] : null, steady: was.all[2] ? Math.hypot(was.all[0], was.all[1]) / was.all[2] : null, low: was.low[1] ? was.low[0] / was.low[1] : null, high: was.high[1] ? was.high[0] / was.high[1] : null } };
}

/** How many hundredths of a second round a stroke of hers are hers. Found with a band and her apart (faults.js): with one, what is left over of her is a third of what is told and pulls it to -0.2; with three it is little, and lies anywhere. */
const COVER = 3;
/**
 * Where the new strokes lie, however many of them are none: in each eight seconds which way they point together, and how surely more than by chance. `way` 1 on the beat, -1 half a sixteenth beside it; `sure` from 0 to 1; `ms` how late.
 * `says`: "on" from a way of 0.5, "beside" under 0, and nothing (null) between, or where it is less sure than 0.1.
 */
function lie(found) {
  const once = [], parts = new Map(); for (const x of found.sort((p, q) => p.t - q.t)) { const y = once.at(-1); if (y && x.t - y.t < 0.018) { if (x.g > y.g) once[once.length - 1] = x; } else once.push(x); }
  for (const x of once) { const k = Math.floor(x.t / 8); (parts.get(k) ?? parts.set(k, []).get(k)).push(x); }
  let [c, s, all, long, many] = [0, 0, 0, 0, 0];
  for (const q of parts.values()) { if (q.length < 8) continue; let [a, b, w, w2, l] = [0, 0, 0, 0, 0]; for (const x of q) { a += x.g * Math.cos(x.a); b += x.g * Math.sin(x.a); w += x.g; w2 += x.g ** 2; l += x.long; } const r = Math.hypot(a, b) / w, sure = Math.sqrt(Math.max(0, r * r - w2 / w ** 2)); c += (sure * a) / w / (r || 1); s += (sure * b) / w / (r || 1); all += sure; long += l / q.length; many++; }
  const way = all ? c / all : null, sure = many ? all / many : 0; return { way, sure, ms: all ? (Math.atan2(s, c) / 2 / Math.PI) * (long / many) : null, strokes: once.length, says: way === null || sure < 0.1 ? null : way >= 0.5 ? "on" : way < 0 ? "beside" : null };
}

// ---- In her key ----
/** What part of the notes that sound are of her key, moved as she is moved there; and the same of the bass alone. Of her own song it is what it can be at most. */
export function inKey(x, trace, known, notes) {
  const sum = { all: [0, 0], bass: [0, 0] }, usual = mode(trace.filter((_, i) => known[i]).map((y) => Math.round(y.up * FINE) / FINE)) ?? 0;
  for (let t = 0; t < x.many; t++) {
    const n = Math.min(trace.length - 1, Math.floor(t / STEP)), high = n >= 0 && known[n] ? trace[n].up : usual, up = Math.floor(high + 1e-6), o = Math.round((high - up) * FINE) % FINE, own = new Set(notes.map((p) => (((p + up) % 12) + 12) % 12));
    for (const [name, from] of [["all", x.chroma[o]], ["bass", x.bass[o]]]) for (let c = 0; c < 12; c++) { const g = from[12 * t + c]; sum[name][1] += g; if (own.has(c)) sum[name][0] += g; }
  }
  return { all: sum.all[1] ? sum.all[0] / sum.all[1] : null, bass: sum.bass[1] ? sum.bass[0] / sum.bass[1] : null };
}
const mode = (all) => { const many = new Map(); for (const x of all) many.set(x, (many.get(x) ?? 0) + 1); return [...many].sort((a, b) => b[1] - a[1])[0]?.[0]; };

// ---- Is it she ----
/** How long her voice goes on in it without a cut, in her own seconds; and for what part of the remix it is heard at all. `voice` are looks at her alone. */
export function herVoice(remix, voice, trace) {
  const has = trace.map((x, n) => {
    // (As like her voice there as it is unlike her voice elsewhere: quarter tone by quarter tone, where she sings.)
    const like = (from) => { let [xy, xx, yy] = [0, 0, 0], sings = 0; const t0 = Math.round(x.t * FPS); for (let k = 30; k < 50; k++) { const q = Math.round((from + (k / FPS) * x.speed) * FPS); if (q < 0 || q >= voice.many) continue; let e = 0; for (let i = Math.max(0, FINE * x.up); i < Math.min(TONES, TONES + FINE * x.up); i++) { const a = remix.tones[TONES * (t0 + k) + i], b = voice.tones[TONES * q + i - FINE * x.up]; xy += a * b; xx += a * a; yy += b * b; e += b; } if (e > 1) sings++; } return { c: xy / Math.sqrt(xx * yy || 1), sings }; };
    const here = like(x.s), else_ = [7.3, 13.1, -9.7, 21.9].map((d) => like(x.s + d)).filter((y) => y.sings > 5).map((y) => y.c);
    return here.sings < 8 ? null : here.c - (else_.length ? mean(else_) : 0) > 0.12 && here.c > 0.25;
  });
  let [run, whole, from, silent] = [0, 0, 0, 0];
  trace.forEach((x, n) => {
    const y = trace[n - 1], goes = y && Math.abs(x.s - y.s - y.speed) < 0.3 && Math.abs(x.up - y.up) < 1;
    // (Where she takes a breath she goes on, if the song does; but not for more than six seconds.)
    silent = has[n] ? 0 : silent + 1; if (has[n] === false || !goes || silent > 6) { run = 0; from = x.s; }
    if (has[n]) { if (!run) from = x.s; run = x.s - from + 1; }
    whole = Math.max(whole, run);
  });
  const sings = has.filter((x) => x !== null).length;
  return { whole, heard: has.filter(Boolean).length / Math.max(1, trace.length), sings: sings / Math.max(1, trace.length) };
}

// ---- As a record ----
/** What an ear makes of two sides, LUFS, every 100 ms over 400 (ITU-R BS.1770), and all of it gated. */
export function loudness({ l, r }) {
  const shelf = biquad("shelf", 1681.97, 0.7071, 3.99984), high = biquad("high", 38.135, 0.5003), step = RATE / 10, e = [];
  const k = [l, r].map((x) => { const a = shelf(), b = high(); return Float32Array.from(x, (y) => b(a(y))); });
  for (let t = 0; t + step <= l.length; t += step) { let s = 0; for (const x of k) for (let i = t; i < t + step; i++) s += x[i] ** 2; e.push(s / step); }
  const own = (x) => -0.691 + 10 * Math.log10(x + 1e-12), blocks = e.map((_, i) => mean(e.slice(i, i + 4))).slice(0, -3), loud = blocks.filter((x) => own(x) > -70), gate = own(mean(loud)) - 10;
  return { lufs: own(mean(loud.filter((x) => own(x) > gate))), each: blocks.map(own) };
}
function biquad(kind, f, q, gain = 0) {
  const w = (2 * Math.PI * f) / RATE, c = Math.cos(w), s = Math.sin(w) / (2 * q), A = 10 ** (gain / 40); let b, a;
  if (kind === "high") { b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + s, -2 * c, 1 - s]; }
  else { const t = 2 * Math.sqrt(A) * s; b = [A * (A + 1 + (A - 1) * c + t), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - t)]; a = [A + 1 - (A - 1) * c + t, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - t]; }
  const [b0, b1, b2, a1, a2] = [...b, a[1], a[2]].map((x) => x / a[0]);
  return () => { let [x1, x2, y1, y2] = [0, 0, 0, 0]; return (x) => { const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
}
/** What is wrong or right with any record. */
export function record({ l, r }) {
  const n = l.length; let [peak, bad, clicks, full, flat] = [0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) { if (!Number.isFinite(l[i]) || !Number.isFinite(r[i])) bad++; const x = Math.max(Math.abs(l[i]), Math.abs(r[i])); if (x > peak) peak = x; if (x > 0.999) full++; if (i > 2 && x > 0.5 && l[i] === l[i - 1] && l[i] === l[i - 2] && l[i] === l[i - 3]) flat++; }
  // A click: one sample that lies far off the line through its neighbours, while round it all is smooth.
  for (const x of [l, r]) for (let i = 40; i < n - 40; i++) { const d = Math.abs(x[i] - 0.5 * (x[i - 1] + x[i + 1])); if (d > 0.05) { let m = 0; for (let k = 4; k < 40; k += 3) m = Math.max(m, Math.abs(x[i - k] - 0.5 * (x[i - k - 1] + x[i - k + 1])), Math.abs(x[i + k] - 0.5 * (x[i + k - 1] + x[i + k + 1]))); if (d > 12 * m) { clicks++; i += 40; } } }
  const { lufs, each } = loudness({ l, r }); let [hole, run] = [0, 0]; for (const x of each.slice(10, -30)) { run = x < lufs - 35 ? run + 1 : 0; hole = Math.max(hole, run); }
  return { seconds: n / RATE, bad, full: full + flat, peak: db(peak), lufs, clicks, hole: hole / 10 };
}
/** Its blows: where it is at least 5 dB louder for four seconds than in the two before; `{ t, rise, sub }`, `sub` what part of it lies under 120 Hz, dB. And its range: how far what is loud stands over what is quiet. */
export function blows({ l, r }, each) {
  const slow = each.map((_, i) => 10 * Math.log10(mean(each.slice(i, i + 40).map((x) => 10 ** (x / 10))))), before = each.map((_, i) => 10 * Math.log10(mean(each.slice(Math.max(0, i - 20), Math.max(1, i)).map((x) => 10 ** (x / 10))))), top = at(slow, 0.9), out = [];
  for (let i = 20; i < each.length - 40; i++) { const rise = slow[i] - before[i]; if (rise > 5 && slow[i] > top - 3 && !(out.length && i - out.at(-1).i < 60)) { let k = i; while (k < i + 15 && slow[k + 1] - before[k + 1] > slow[k] - before[k]) k++; out.push({ i: k, t: k / 10, rise: slow[k] - before[k] }); } }
  const low = (from) => { let [a, b, s, e] = [0, 0, 0, 0]; const c = 1 - Math.exp((-2 * Math.PI * 120) / RATE); for (let i = from; i < Math.min(l.length, from + 4 * RATE); i++) { const x = 0.5 * (l[i] + r[i]); a += c * (x - a); b += c * (a - b); s += b * b; e += x * x; } return 10 * Math.log10(s / (e || 1) + 1e-9); };
  return { range: at(slow, 0.95) - at(slow, 0.1), all: out.map(({ t, rise }) => ({ t, rise, sub: low(Math.round(t * RATE)) })) };
}
/**
 * Its longest silence that is a fault, in seconds. `each` and `lufs` as of `loudness`, `bar` how long a bar of it is. A silence that is no longer than a bar, and behind which it is as loud as it gets within that bar, is the breath before a blow,
 * and none. (What is heard of a silence is 0.3 s shorter than it is, for each look is 0.4 s long.)
 */
export function holes(each, lufs, bar) {
  const slow = each.map((_, i) => 10 * Math.log10(mean(each.slice(i, i + 40).map((x) => 10 ** (x / 10))))), top = at(slow, 0.9); let [worst, breaths] = [0, 0];
  // (It is over where it is heard for the last time: what runs out behind that is no hole.)
  const over = each.findLastIndex((x) => x >= lufs - 35) + 1;
  for (let i = 10; i < over; i++) {
    if (each[i] >= lufs - 35) continue;
    let to = i; while (to < over && each[to] < lufs - 35) to++;
    const blow = (to - i) / 10 + 0.3 <= bar + 0.15 && slow.slice(to - 1, Math.max(to + 3, i + Math.ceil(10 * bar) + 1)).some((x) => x > top - 3);
    if (blow) breaths++; else worst = Math.max(worst, to - i);
    i = to;
  }
  return { hole: worst / 10, breaths, tail: (each.length - over) / 10 };
}
/** How unlike two records are: by what begins when, and by what is heard, moment by moment. 0 the same, 1 nothing in common. */
export function unlike(a, b) {
  const like = (x, y) => { const n = Math.min(x.length, y.length); let [mx, my, xy, xx, yy] = [0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) { mx += x[i]; my += y[i]; } mx /= n; my /= n; for (let i = 0; i < n; i++) { xy += (x[i] - mx) * (y[i] - my); xx += (x[i] - mx) ** 2; yy += (y[i] - my) ** 2; } return Math.max(0, xy / Math.sqrt(xx * yy || 1)); };
  return 1 - 0.5 * (like(a.begun, b.begun) + like(a.tones, b.tones));
}
