// node test/lab/sung/box.js FROM TO: how loud trap's talkbox is where it leads, alone, against the
// hook alone in the last scene it led before; and against the hook if it had kept the same notes.
import { Renderer } from "../../../engine/render.js";
import { perform, write } from "../../../music/song.js";
import { Svf } from "../../../players/dsp.js";
import trap from "../../../songs/trap.js";

const RATE = 48000, off = [];
/** Of what lies from 300 Hz to 5 kHz, where it sounds at all: its level in dB. */
function level(score, made, { f, n }) {
  const L = new Float32Array(n), R = new Float32Array(n);
  new Renderer(score, made, f).fill(L, R);
  const [low, high] = [new Svf(RATE, 300), new Svf(RATE, 5000)], parts = [];
  for (let i = 0, e = 0; i < n; i++) { low.run((L[i] + R[i]) / 2); high.run(low.high); e += high.low ** 2; if (i % 2400 === 2399) { parts.push(e / 2400); e = 0; } }
  const top = Math.max(...parts), heard = parts.filter((e) => e > top / 1000);
  return 10 * Math.log10(heard.reduce((a, b) => a + b, 0) / heard.length);
}
const [from, to] = process.argv.slice(2).map(Number);
for (let n = from; n <= to; n++) {
  const made = write(trap, `trap/${n}`), score = perform(made), box = score.players.indexOf("box"), hook = score.players.indexOf("hook");
  if (box < 0) continue;
  const only = (p) => ({ ...score, events: score.events.filter((e) => e.p === p) }), within = (p, s) => score.events.filter((e) => e.p === p && e.f >= s.f && e.f < s.f + s.n).length;
  const at = score.sections.findIndex((s) => within(box, s)), here = score.sections[at], before = score.sections.slice(0, at).findLast((s) => within(hook, s) > 5);
  const same = { ...score, events: score.events.filter((e) => e.p === box).map(({ how, ...e }) => ({ ...e, p: hook })) };
  const [it, was, would] = [level(only(box), made, here), level(only(hook), made, before), level(same, made, here)];
  off.push([it - was, it - would]);
  console.log(`trap ${n}, ${made.bpm} bpm: the talkbox ${it.toFixed(1)}; the hook in "${before.name}" ${was.toFixed(1)} (${(it - was).toFixed(1)}), on the same notes ${would.toFixed(1)} (${(it - would).toFixed(1)})`);
}
const middle = (k) => off.map((x) => x[k]).sort((a, b) => a - b)[off.length >> 1];
console.log(`${off.length} songs: the middle ${middle(0).toFixed(1)} dB against the scene before, ${middle(1).toFixed(1)} on the same notes`);
