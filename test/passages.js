// Passages of songs where somebody is heard who has been taught to play, and a way to
// render them: as they are performed, flat, or without one of the gestures.
import { Renderer } from "../engine/render.js";
import { perform } from "../music/song.js";
import { guitar, violin, wobble } from "../players/index.js";
import { spectrum } from "./like.js";
import { WRITTEN, of } from "./songs.js";

export const RATE = 48000, SECONDS = 16;
const CAN = { violin: violin().can, wobble: wobble().can, guitar: guitar("lead").can, riff: guitar("black").can };
/** The passages, from songs of number `first` on, a few of each genre for each who can play so: each from another song, `{ genre, n, name, who, scene, start, long, made }`. */
export async function passages(first = 1, many = 2) {
  const out = [];
  for (const genre of WRITTEN) for (const name of Object.keys(CAN)) {
    let left = many;
    for (let n = first; left && n < first + 24; n++) {
      if (out.some((p) => p.genre === genre && p.n === n)) continue;
      const made = await of(genre, n), who = Object.keys(made.players).find((x) => made.players[x].can === CAN[name]);
      if (!who) continue;
      const score = perform(made), p = score.players.indexOf(who), own = score.events.filter((e) => e.p === p), last = score.sounding - 8 * RATE;
      // (From where he first plays after the middle: there most songs have come to something.)
      const e = own.find((x) => x.f >= score.sounding / 2 && x.f < last) ?? own.find((x) => x.f < last);
      if (!e) continue;
      const start = Math.max(0, e.f - RATE / 2);
      out.push({ genre, n, name, who, scene: score.sections.findLast((x) => x.f <= e.f).name, start, long: Math.min(SECONDS * RATE, score.sounding - start), made });
      left--;
    }
  }
  return out;
}

/** A passage as sound: `how` is `{ flat, without, alone }`; and the milliseconds it took. */
export function render({ made, start, long, who }, { flat = false, still = false, without = null, alone = false } = {}) {
  const score = perform(made, RATE, { flat, still: still || without === "time" }), p = score.players.indexOf(who);
  const { can } = made.players[who], mine = (e) => made.players[score.players[e.p]].can === can;
  score.events = score.events.filter((e) => !alone || e.p === p).map((e) => (without && mine(e) && e.how ? { ...e, how: Object.fromEntries(Object.entries(e.how).filter(([g]) => g !== without)) } : e));
  const began = performance.now(), it = new Renderer(score, made, start), L = new Float32Array(long), R = new Float32Array(long);
  it.fill(L, R);
  return { L, R, ms: performance.now() - began };
}

/** The pitch of a sound just then in cents over 1 Hz, by when it repeats: a look short enough to see a hand rock (nothing where it does not repeat). */
function centsAt(x, at) {
  const n = 1100, from = Math.round(at * RATE), most = 900;
  if (from + n + most >= x.length) return null;
  const d = new Float64Array(most + 1);
  let sum = 0, best = 0, power = 0;
  for (let i = 0; i < n; i++) power += x[from + i] ** 2;
  if (power / n < 1e-7) return null;
  for (let t = 1; t <= most; t++) {
    let e = 0;
    for (let i = 0; i < n; i += 2) e += (x[from + i] - x[from + i + t]) ** 2;
    sum += e; d[t] = (e * t) / sum;
  }
  for (let t = 24; t < most; t++) if (d[t] < 0.15 && d[t] <= d[t - 1] && d[t] <= d[t + 1]) { best = t; break; }
  if (!best) return null;
  const [a, b, c] = [d[best - 1], d[best], d[best + 1]];
  return 1200 * Math.log2(RATE / (best + (a - c) / (2 * (a - 2 * b + c) || 1)));
}

/** How unlike two sounds are once they are equally loud: dB a band, at each twentieth of a second, those bands counting that are heard; and how many cents apart in pitch (a band is a third of an octave wide: what moves within it is not seen by that). */
export function unlike(a, b) {
  const mono = ({ L, R }) => L.map((x, i) => (x + R[i]) / 2), [x, y] = [mono(a), mono(b)], seconds = x.length / RATE;
  const times = Array.from({ length: Math.floor((seconds - 1) / 0.05) }, (_, i) => 0.2 + i * 0.05), [s, t] = [x, y].map((z) => times.map((at) => spectrum(z, at)));
  const top = Math.max(...s.flatMap((v) => [...v]), ...t.flatMap((v) => [...v])), counts = (i, k) => Math.max(0, Math.max(s[i][k], t[i][k]) - top + 45) / 45;
  let [sum, all] = [0, 0];
  s.forEach((v, i) => v.forEach((_, k) => { const w = counts(i, k); sum += w * (s[i][k] - t[i][k]); all += w; }));
  const louder = sum / all, each = s.map((v, i) => { let [d, w] = [0, 0]; v.forEach((_, k) => { const c = counts(i, k); d += c * Math.min(30, Math.abs(s[i][k] - t[i][k] - louder)); w += c; }); return w ? d / w : 0; });
  each.sort((p, q) => q - p);
  const off = Array.from({ length: Math.floor((seconds - 0.5) / 0.03) }, (_, i) => 0.1 + i * 0.03).flatMap((at) => { const [p, q] = [centsAt(x, at), centsAt(y, at)]; return p === null || q === null || Math.abs(p - q) > 300 ? [] : [(p - q) ** 2]; });
  return { cents: off.length > 20 ? Math.sqrt(off.reduce((p, q) => p + q, 0) / off.length) : 0, mean: each.reduce((p, q) => p + q, 0) / each.length, most: each[Math.floor(each.length / 10)], louder };
}
