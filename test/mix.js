// node test/mix.js 2: where a trap commit gets its top, and what survives the desk.
// Render from zero each time so notes, sidechains, room tails and limiter history are real.
import { BLOCK, Renderer } from "../engine/render.js";
import { perform, write } from "../music/song.js";
import { filters, pass } from "../players/dsp.js";
import trap from "../songs/trap.js";

const seed = `trap/${process.argv[2]}`, made = write(trap, seed), score = perform(made), { rate } = score;
const bands = [[25, 60], [60, 150], [150, 500], [500, 2000], [2000, 6000], [6000, 16000]];
const pair = (n) => [new Float32Array(n), new Float32Array(n)];
const power = (x) => x.reduce((s, v) => s + v * v, 0) / x.length;
const db = (p) => 10 * Math.log10(p + 1e-12), fmt = (v) => v.toFixed(2);
function ear() {
  const sides = [0, 1].map(() => filters(rate, ["shelf", 1682, 0.707, 4], ["high", 38.1, 0.5]));
  return (both) => -0.691 + db(both.reduce((sum, x, i) => {
    const y = Float64Array.from(x); pass(sides[i], y, y.length); return sum + power(y);
  }, 0));
}
function report(label, mid, minus) {
  const x = minus ? mid.map((v, i) => v - minus[i]) : mid, all = db(power(x));
  if (all < -100) return;
  const levels = bands.map(([a, b]) => {
    const y = Float64Array.from(x);
    pass(filters(rate, ["high", a, 0.707], ["high", a, 0.707], ["low", b, 0.707], ["low", b, 0.707]), y, y.length);
    return db(power(y));
  });
  console.log(label.padEnd(24), [all, ...levels].map((v) => fmt(v).padStart(7)).join(" "), " | ", ...levels.slice(-2).map((v) => fmt(v - all)));
}

// Before the desk and after returns the difference is a stem. After the nonlinear
// master it is the change in the mix when that player is taken away, not a solo.
function measure(scene, omit, song = made, music = score) {
  const it = new Renderer(music, song), { desk, master } = it, { f, n } = scene;
  const buffers = Object.fromEntries(["raw", "unducked", "dry", "wet", "out"].map((k) => [k, new Float32Array(n)]));
  function take(x, L, R) {
    const at = it.at - f;
    for (let i = Math.max(0, -at); i < Math.min(BLOCK, n - at); i++) x[at + i] = (L[i] + R[i]) / 2;
  }
  if (omit) {
    const strip = it.strips.find((s) => s.name === omit), mix = it.mix.bind(it), shut = strip.shut.bind(strip), [l, r] = pair(BLOCK);
    strip.shut = (L, R, at) => { take(buffers.raw, L, R); shut(L, R, at); };
    // Leave the drum detector running even when the drums themselves are muted.
    strip.sends = []; strip.near = null;
    it.mix = (s, away) => {
      if (s !== strip) return mix(s, away);
      l.set(it.L); r.set(it.R); it.L.fill(0); it.R.fill(0);
      mix(s, 0); take(buffers.unducked, it.L, it.R);
      it.L.set(l); it.R.set(r);
    };
  }
  const run = desk.run.bind(desk), apply = master.run.bind(master);
  let blocks = 0, glue = 0, limit = 0;
  desk.run = (L, R, ...args) => { take(buffers.dry, L, R); run(L, R, ...args); take(buffers.wet, L, R); };
  master.run = (L, R, size) => {
    apply(L, R, size);
    if (it.at >= f && it.at < f + n) {
      blocks++; glue += -7 * Math.log10(Math.max(1, master.level / 0.35)); limit += 20 * Math.log10(master.now);
    }
  };
  const hears = ear();
  for (const s of music.sections) {
    const both = pair(s.n); it.fill(...both);
    const loud = hears(both);
    if (s.f === f) {
      buffers.out = both[0].map((v, i) => (v + both[1][i]) / 2);
      console.log(omit ? `without ${omit}` : "full", fmt(loud), "LUFS; mean glue / limiter dB", fmt(glue / blocks), fmt(limit / blocks));
      return buffers;
    }
  }
  throw new Error(`no commit at ${f}`);
}

const it = new Renderer(score, made), hears = ear();
let loudest, best = -Infinity;
for (const scene of score.sections) {
  const both = pair(scene.n); it.fill(...both);
  const l = hears(both);
  if (l > best) { loudest = scene; best = l; }
}
console.log(seed, made.title, made.master, "loudest", loudest.name, fmt(best));
for (const scene of score.sections.filter((s) => s === loudest || s.name.startsWith("number eleven."))) {
  console.log(scene.name, "mono dBFS: total sub bass low-mid mid high-mid air | high-mid air relative to total");
  const full = measure(scene);
  for (const k of ["dry", "wet", "out"]) report(`mix ${k}`, full[k]);
  for (const [p, name] of score.players.entries()) {
    const events = score.events.filter((e) => e.p === p && e.f < scene.f + scene.n && e.f + e.n > scene.f - 6 * rate);
    if (!events.length) continue;
    const { level, trim, press, duck, room, echo } = made.players[name];
    console.log(name, JSON.stringify({ level, trim, press, duck, room, echo }), events.filter((e) => e.hit && e.f >= scene.f).reduce((a, e) => { a[e.hit] = (a[e.hit] ?? 0) + 1; return a; }, {}));
    const less = measure(scene, name);
    for (const k of ["raw", "unducked"]) report(`${name} ${k}`, less[k]);
    for (const k of ["dry", "wet", "out"]) report(`${name} ${k}`, full[k], less[k]);
    if (name === "low") report("mix without 808", less.out);
  }
  if (seed === "trap/9" || seed === "trap/2") {
    const story = trap.story(seed);
    const commits = story.commits.map((c) => ({ ...c, text: c.text.replace(/\.open\(0\.[56]\)/, "") }));
    const other = write(trap.from({ ...story, commits }), seed), changed = perform(other);
    console.log("808 without .open");
    const plain = measure(scene, null, other, changed), less = measure(scene, "low", other, changed);
    report("plain 808 dry", plain.dry, less.dry); report("plain mix", plain.out); report("change in mix", full.out, plain.out);
  }
}
