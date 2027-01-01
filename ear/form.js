// How a song is built: its bars by fours, which fours are alike, and which eight bars are the hook.
import { clamp, mean, quantile } from "./looks.js";

const unit = (x) => { const n = Math.hypot(...x) || 1; return x.map((y) => y / n); };
const alike = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

/**
 * `bars` are where each begins (a beat's number), `chroma` twelve notes for each beat, `loud`, `sings` (how much of it somebody leads) and `busy` numbers for each beat.
 * Gives `{ fours, hook, verse, other, quiet, letters }`: a stretch is `{ bar, bars, beat }`.
 */
export function formOf({ bars, meter, chroma, loud, sings, busy, high }) {
  const n = bars.length, usual = Array.from({ length: 12 }, (_, k) => mean(chroma.map((c) => c[k]))), own = chroma.map((c) => unit(c.map((x, k) => x - 0.8 * usual[k])));
  const of = (row, bar, many = 1) => { let [s, k] = [0, 0]; for (let b = bar; b < Math.min(n, bar + many); b++) for (let i = 0; i < meter; i++) { const x = row[bars[b] + i]; if (x !== undefined) { s += x; k++; } } return k ? s / k : 0; };
  const most = quantile(loud, 0.95) || 1, features = (bar) => [2 * of(loud, bar, 4) / most, of(sings, bar, 4), of(busy, bar, 4) / (quantile(busy, 0.9) || 1)];
  const same = (a, b, many = 4) => { let [s, k] = [0, 0]; for (let i = 0; i < many * meter; i++) { const x = own[bars[a] + i], y = own[bars[b] + i]; if (x && y) { s += alike(x, y); k++; } } return k ? s / k : 0; };
  // Where the fours begin: where what comes differs most from what was.
  let first = 0;
  if (n >= 12) {
    const told = [0, 1, 2, 3].map((o) => { let s = 0, k = 0; for (let b = o + 4; b + 4 <= n; b += 4) { const [x, y] = [features(b - 4), features(b)]; s += Math.hypot(...x.map((v, i) => v - y[i])); k++; } return k ? s / k : 0; });
    // (A song that does not say begins with its first bar.)
    told[0] += 0.02; first = told.indexOf(Math.max(...told));
  }
  const fours = [];
  for (let b = first; b + 4 <= n; b += 4) fours.push(b);
  if (!fours.length) fours.push(0);
  const letters = [], heads = [];
  for (const b of fours) { let best = 0.42, k = -1; heads.forEach((h, i) => { const s = same(h, b); if (s > best) { best = s; k = i; } }); if (k < 0) { k = heads.length; heads.push(b); } letters.push(k); }
  const many = (k) => letters.filter((x) => x === k).length, level = fours.map((b) => of(loud, b, 4) / most), lead = fours.map((b) => of(sings, b, 4)), tall = fours.map((b) => of(high, b, 4)), top = Math.max(...tall, 1e-9);
  const pairs = fours.slice(0, Math.max(1, fours.length - 1)).map((bar, i) => {
    const j = Math.min(i + 1, fours.length - 1), both = (row) => (row[i] + row[j]) / 2, again = (many(letters[i]) + many(letters[j])) / 2;
    // (It begins where a voice comes in or the band does, not in the middle of itself.)
    const enters = i ? clamp(level[i] - level[i - 1], -0.3, 0.3) : 0, sure = Math.min(1, (again - 1) / 3);
    return { i, bar, bars: Math.min(8, n - bar), beat: bars[bar], level: both(level), lead: both(lead), again: sure, whole: j > i, enters, score: 1.3 * both(level) + 0.9 * both(lead) + 0.6 * sure + 0.5 * (both(tall) / top) + 0.8 * enters - (i / fours.length < 0.1 && fours.length > 6 ? 0.25 : 0) };
  });
  const pick = (score, not = []) => { const left = pairs.filter((p) => not.every((o) => Math.abs(o.i - p.i) > 1)); return (left.length ? left : pairs).reduce((a, b) => (score(b) > score(a) ? b : a)); };
  const unlike = (p, others) => Math.max(0, ...others.map((o) => (same(o.bar, p.bar) + same(Math.min(n - 1, o.bar + 4), Math.min(n - 1, p.bar + 4))) / 2));
  const hook = pick((p) => p.score), verse = pick((p) => 1.2 * p.lead + 0.4 * p.level - 0.9 * unlike(p, [hook]) + 0.3 * p.enters, [hook]);
  const other = pick((p) => 0.8 * p.lead + 0.6 * p.level - 0.8 * unlike(p, [hook, verse]), [hook, verse]);
  const quiet = pick((p) => 0.4 * p.lead - 1.5 * Math.abs(p.level - 0.3), [hook]);
  // (The hook as it is sung another time, for a listener who has heard it once.)
  const again = pick((p) => p.score + 1.2 * same(hook.bar, p.bar), [hook]);
  return { fours, letters: letters.map((k) => String.fromCharCode(65 + (k % 26))), hook, verse, other, quiet, again, level, lead };
}
