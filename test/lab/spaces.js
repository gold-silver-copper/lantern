// node test/lab/spaces.js OTHER GENRE FROM TO [STROKES]: the places songs stand in, in numbers, and whether what is quick is as sharp as in another
// checkout. Of the loudest eight seconds: `wet`, how loud all rooms and echoes are against what goes to them dry (dB), of the whole and of each player;
// `trail`, seconds until what is left when all stop at once has fallen by 30 dB; `sharp`, how far a stroke stands out of what was just before it: the first
// 8 ms after against 10 ms before, in dB, the middle one of all the strokes of the player STROKES (or all kicks and snares), as it leaves the master.
// It fails where that is more than 1 dB less than there in the middle song, or two dB in any.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const RATE = 48000, LONG = 8 * RATE, [other, genre, from, to, who] = process.argv.slice(2), db = (x) => 10 * Math.log10(x + 1e-15), median = (all) => all.toSorted((a, b) => a - b)[all.length >> 1];
const [now, was] = await Promise.all([".", other].map(async (root) => {
  const load = (path) => import(pathToFileURL(resolve(root, path))), [{ perform, write }, { Renderer }, { default: exported }] = await Promise.all([load("music/song.js"), load("engine/render.js"), load(`songs/${genre}.js`)]);
  return (n) => { const made = write(exported, `${genre}/${n}`), score = perform(made); return { score, from: (at, own = null) => new Renderer(own === null ? score : { ...score, events: score.events.filter((e) => e.p === own) }, made, at) }; };
}));
const plays = (desk, n) => { const both = [new Float32Array(n), new Float32Array(n)]; desk.fill(...both); return both; }, power = (both) => both.reduce((s, x) => s + x.reduce((a, v) => a + v * v, 0), 0);
const open = (desk) => { desk.master = { run() {} }; return desk; }, dry = (desk) => { for (const s of desk.strips) s.sends = []; return desk; };
/** What the rooms add, against what is there without them. */
function wet(song, at, own) {
  const [all, plain] = [open(song.from(at, own)), dry(open(song.from(at, own)))].map((desk) => plays(desk, LONG));
  return db(all.reduce((s, x, k) => s + x.reduce((a, v, i) => a + (v - plain[k][i]) ** 2, 0), 0) / power(plain));
}
function trail(song, at) {
  const desk = open(song.from(at)), step = 0.1 * RATE;
  plays(desk, LONG); desk.strips.length = 0;
  let first = null;
  for (let k = 0; k < 200; k++) { const is = db(power(plays(desk, step))); if (k === 1) first = is; if (k > 1 && is < first - 30) return k / 10; }
  return 20;
}
function sharp(song, at) {
  const { score } = song, both = plays(song.from(at), LONG), e = (a, b) => { let s = 0; for (const x of both) for (let i = a; i < b; i++) s += x[i] ** 2; return s / (b - a); };
  const strokes = [...new Set(score.events.filter((x) => (who ? score.players[x.p] === who : ["kick", "snare", "bass"].includes(x.hit)) && x.f > at + 480 && x.f < at + LONG - 480).map((x) => x.f - at))];
  return strokes.length ? median(strokes.map((f) => db(e(f, f + 384)) - db(e(f - 528, f - 48)))) : null;
}
const lost = [];
for (let n = Number(from); n <= to; n++) {
  const song = now(n), { score } = song, all = song.from(0), loud = score.sections.map((s) => ({ s, is: power(plays(all, s.n)) / s.n })).reduce((a, b) => (b.is > a.is ? b : a)).s;
  const at = Math.max(0, Math.min(loud.f, score.sounding - LONG)), there = [...new Set(score.events.filter((e) => e.f >= at && e.f < at + LONG).map((e) => e.p))];
  const [a, b] = [was(n), song].map((x) => sharp(x, at)), old = [wet(was(n), at, null), trail(was(n), at)];
  if (a !== null && b !== null) lost.push(b - a);
  console.log(`${genre} ${n} (${score.kind}) "${loud.name.slice(0, 20)}": wet ${wet(song, at, null).toFixed(1)} (${old[0].toFixed(1)}), trail ${trail(song, at).toFixed(1)} s (${old[1].toFixed(1)}), sharp ${b?.toFixed(1)} (${a?.toFixed(1)}); ${there.map((p) => `${score.players[p]} ${wet(song, at, p).toFixed(0)}`).join(", ")}`);
}
console.log(`== ${genre}: sharper by ${median(lost).toFixed(2)} dB in the middle song, ${Math.min(...lost).toFixed(2)} at worst`);
if (median(lost) < -1 || Math.min(...lost) < -2) process.exitCode = 1;
