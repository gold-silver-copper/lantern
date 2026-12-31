// node test/lab/throws.js GENRE FROM TO, with origin/main at ../was: do songs stand in spaces of their own, and is the desk played?
// Of each song, here and there: for whoever sends anywhere, a click behind his fader: how loud all that comes back is (dB against the click), in how many
// seconds it is 30 dB down, and how wide it is (side against middle, dB). Then of each climb that is moved: how loud the thrown echo is against the band in its last
// two beats, and what is left of all rooms and echoes 30 ms after the floor has come down, against the loudest 100 ms of the last two beats before it.
import { BLOCK, Renderer } from "../../engine/render.js";
import { Desk } from "../../engine/desk.js";
import { perform, write } from "../../music/song.js";

const RATE = 48000, SECONDS = 6, [genre, from, to] = process.argv.slice(2), dB = (x) => 10 * Math.log10(Math.max(x, 1e-14)), WHO = ["drums", "hands", "stomp", "bed", "tune", "hook", "line", "other"];
const [now, was] = await Promise.all(["../../", "../../../was/"].map(async (root) => {
  const [song, file] = await Promise.all([import(`${root}music/song.js`), import(`${root}songs/${genre}.js`)]);
  return (n) => { const made = song.write(file.default, `${genre}/${n}`); return { made, score: song.perform(made) }; };
}));

/** What comes back of a click of one player's. */
function tail({ made, score }, who) {
  const of = made.players[who], still = { ...score, desk: score.desk ?? null, sections: score.sections.map(({ move, ...s }) => s) }, desk = new Desk(still, made.master, 0, BLOCK), out = [];
  const [L, R, sl, sr] = Array.from({ length: 4 }, () => new Float32Array(BLOCK)), sends = desk.sends(who, of);
  if (!sends.length) return null;
  for (let b = 0; b < (SECONDS * RATE) / BLOCK; b++) {
    desk.clear(); L.fill(0); R.fill(0);
    if (!b) for (const { to, much } of sends) { to.l[0] += much; to.r[0] += much; }
    desk.run(L, R, sl, sr, b * BLOCK);
    let [m, s] = [0, 0];
    for (let i = 0; i < BLOCK; i++) { m += ((L[i] + R[i]) / 2) ** 2; s += ((L[i] - R[i]) / 2) ** 2; }
    out.push([m, s]);
  }
  const all = out.map(([m, s]) => m + s), left = all.slice();
  for (let i = left.length - 2; i >= 0; i--) left[i] += left[i + 1];
  if (left[0] < 1e-9) return null;
  const sum = (k) => out.reduce((a, x) => a + x[k], 0);
  return { back: dB(left[0]), long: (left.findIndex((x) => x < left[0] / 1000) * BLOCK) / RATE, wide: dB(sum(1)) - dB(sum(0)) };
}
const told = (x) => (x ? `${x.back.toFixed(0)} dB ${x.long.toFixed(2)} s ${x.wide.toFixed(0)}` : "dry");

/** What a song sounds like without its master, from one frame on; `but` changes what its sections move. */
function heard({ made, score }, start, n, but = (x) => x) {
  const d = new Renderer({ ...score, sections: score.sections.map((s, i) => ({ ...s, move: but(s.move, i) })) }, made, start), out = [new Float32Array(n), new Float32Array(n)];
  d.master.run = () => {};
  // (Nobody looks ahead now: what the master would hear late is there at once.)
  let at = d.at;
  while (at < start + n) { d.block(); for (let i = 0; i < BLOCK; i++) { const k = at + i - start; if (k >= 0 && k < n) { out[0][k] = d.L[i]; out[1][k] = d.R[i]; } } at += BLOCK; }
  return out;
}
const power = (sides, a, b, less = null) => { let sum = 0; for (const k of [0, 1]) for (let i = Math.max(0, Math.round(a)); i < Math.min(sides[k].length, b); i++) sum += (sides[k][i] - (less?.[k][i] ?? 0)) ** 2; return sum / Math.max(1, 2 * (b - a)); };

const seen = new Map(), throws = [];
for (let n = Number(from); n <= to; n++) {
  const [a, b] = [now(n), was(n)], line = [];
  for (const who of WHO) for (const [name, it] of [["now", a], ["was", b]]) if (who in it.made.players) { const x = tail(it, who); line.push(`${who} ${name} ${told(x)}`); if (x) { const key = `${who} ${name}`; seen.set(key, [...(seen.get(key) ?? []), x]); } }
  console.log(`${genre} ${n} (${a.score.kind}): ${line.join(" | ")}`);
  const { score } = a, names = Object.keys(score.desk ?? {}), shut = Object.fromEntries(names.map((x) => [x, { level: [-60] }]));
  score.sections.forEach((s, i) => {
    if (!s.move?.dub?.again || !score.sections[i + 1]) return;
    const falls = s.f + s.n, before = Math.round(2 * score.perBeat), start = falls - before, long = before + Math.round(0.3 * RATE), full = heard(a, start, long), only = (which) => heard(a, start, long, (move) => { const out = { ...move }; for (const x of which) out[x] = { ...out[x], ...shut[x] }; return out; });
    const dry = only(["dub"]), bare = only(names), x = { n, bar: s.bar + s.bars + 1, echo: dB(power(full, 0, before, dry)) - dB(power(dry, 0, before)), space: Math.max(...Array.from({ length: Math.floor(before / (0.1 * RATE)) }, (_, j) => dB(power(full, j * 0.1 * RATE, (j + 1) * 0.1 * RATE, bare)))), left: dB(power(full, before + 0.03 * RATE, before + 0.06 * RATE, bare)) };
    throws.push(x);
    console.log(`   into bar ${x.bar}: the echo is ${x.echo.toFixed(1)} dB against the band, and 30 ms after the floor comes down ${(x.space - x.left).toFixed(0)} dB less is left of the space`);
  });
}
console.log(`\n== ${genre}: in how much they differ (least, middle, most)`);
for (const [key, all] of seen) { const of = (k) => { const x = all.map((y) => y[k]).sort((p, r) => p - r); return `${x[0].toFixed(2)} ${x[x.length >> 1].toFixed(2)} ${x.at(-1).toFixed(2)}`; }; console.log(`   ${key.padEnd(10)} (${all.length}): back ${of("back")} dB; long ${of("long")} s; wide ${of("wide")} dB`); }
const faint = throws.filter((x) => x.echo < -20), alive = throws.filter((x) => x.space - x.left < 40);
console.log(`   ${throws.length} throws: ${faint.length} under -20 dB of the band (${faint.map((x) => `${x.n}@${x.bar}`).join(" ")}), ${alive.length} less than 40 dB down at the drop (${alive.map((x) => `${x.n}@${x.bar}`).join(" ")})`);
