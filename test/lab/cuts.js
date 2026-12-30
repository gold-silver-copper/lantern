// node test/lab/cuts.js OTHER FROM TO GENRE...: the attacks of cuts here against another checkout: energy of the first 3 ms and
// of the first 30, and the peak in those, in dB. Every tape of a song is played dry, cut after cut, with nobody else there. It is done
// with three ways to bring a kit's sides in (`Front`): `two poles` as it was in the first tapes, with which only the cutting is
// another; `crossover`, the middle turned with the sides; and `one pole`, as it is here.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Floor } from "../../players/dsp.js";
import { Front } from "../../players/tape.js";

const RATE = 48000, SHORT = 0.003 * RATE, LONG = 0.03 * RATE, [other, from, to, ...genres] = process.argv.slice(2);
const trees = [".", other].map((root) => (path) => import(pathToFileURL(`${resolve(root)}/${path}`)));

/** What each `Front` made so far remembers of its own way. */
const states = new WeakMap(), state = (front, make) => { if (!states.has(front)) states.set(front, make()); return states.get(front); };
const FRONTS = {
  "two poles": function run(l, r, n) {
    const s = state(this, () => ({ u: 0, v: 0 })), a = 1 - Math.exp((-2 * Math.PI * 350) / RATE);
    for (let i = 0; i < n; i++) {
      const mid = 0.5 * (l[i] + r[i]), side = this.wide * (l[i] - r[i]);
      s.u += (side - s.u) * a; const once = side - s.u;
      s.v += (once - s.v) * a;
      l[i] = mid + once - s.v; r[i] = mid - once + s.v;
    }
  },
  crossover: function run(l, r, n) {
    const floor = state(this, () => new Floor(RATE, 350));
    for (let i = 0; i < n; i++) { const mid = floor.mid.run(0.5 * (l[i] + r[i])), side = floor.side.run(this.wide * (l[i] - r[i])); l[i] = mid + side; r[i] = mid - side; }
  },
  "one pole": Front.prototype.run,
};

/** Each cut of a song in order: what kind it is, the energy of its beginnings and its peak. */
async function attacks(load, genre, n) {
  const [{ perform, write }, { default: exported }] = await Promise.all([load("music/song.js"), load(`songs/${genre}.js`)]), made = write(exported, `${genre}/${n}`), score = perform(made), out = [];
  score.players.forEach((who, p) => {
    // (Without its print a tape is recorded anew, and not taken from the shelf as another `Front` left it.)
    const bare = new Map(), plain = (tape) => { if (!bare.has(tape)) bare.set(tape, { ...tape, print: undefined }); return bare.get(tape); };
    const events = score.events.filter((e) => e.p === p && e.tape).map((e) => ({ ...e, tape: plain(e.tape) }));
    if (!events.length) return;
    const inst = made.players[who].make(score), L = new Float32Array(128), R = new Float32Array(128);
    for (const job of inst.ready(events, 0)) while (job.make());
    let at = events[0].f;
    const run = (till, cut) => {
      while (at < till) {
        const many = Math.min(128, till - at);
        L.fill(0); R.fill(0); inst.run(L, R, 0, many);
        if (cut) for (let i = 0; i < many; i++) { const e = L[i] ** 2 + R[i] ** 2; cut.long += e; if (cut.gone++ < SHORT) cut.short += e; cut.peak = Math.max(cut.peak, Math.abs(L[i]), Math.abs(R[i])); }
        at += many;
      }
    };
    events.forEach((e, i) => {
      run(e.f);
      inst.note(e);
      const next = events[i + 1]?.f ?? Infinity, struck = e.tape.beat.events.some((x) => Math.abs(x.at - e.from) < 1 / 480), way = e.rev ? "turned round" : (e.slow ?? 1) !== 1 ? "drawn out" : `${e.crush > 1 ? "crushed" : "as it is"}, ${struck ? "on a stroke" : "between strokes"}`;
      const cut = { kind: Math.min(next - e.f, e.n) < LONG ? null : way, short: 0, long: 0, peak: 0, gone: 0 };
      run(Math.min(next, e.f + LONG), cut);
      out.push(cut);
    });
  });
  return out;
}

for (const genre of genres) {
  const told = new Map();
  for (let n = Number(from); n <= to; n++) {
    const there = await attacks(trees[1], genre, n);
    for (const [front, run] of Object.entries(FRONTS)) {
      Front.prototype.run = run;
      const here = await attacks(trees[0], genre, n);
      if (here.length !== there.length) throw new Error(`${genre} ${n}: ${here.length} cuts here and ${there.length} there`);
      // (What is as good as silent there has no attack to lose.)
      here.forEach((cut, i) => {
        const was = there[i], key = `${cut.kind}/${front}`;
        if (!cut.kind || was.short < 1e-3) return;
        if (!told.has(key)) told.set(key, []);
        told.get(key).push([10 * Math.log10(cut.short / was.short + 1e-12), 10 * Math.log10(cut.long / was.long + 1e-12), 20 * Math.log10(cut.peak / was.peak + 1e-12)]);
      });
    }
  }
  console.log(`\n${genre} ${from} to ${to}, dB against ${other}: a tenth of the cuts are under, the middle, a tenth over\n${"".padEnd(52)}${["first 3 ms", "first 30 ms", "peak"].map((x) => x.padEnd(24)).join("")}`);
  for (const [key, all] of [...told].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const [kind, front] = key.split("/"), row = [0, 1, 2].map((k) => { const x = all.map((v) => v[k]).sort((a, b) => a - b); return [0.1, 0.5, 0.9].map((p) => x[Math.floor(p * (x.length - 1))].toFixed(1).padStart(6)).join(""); });
    console.log(`${kind.padEnd(28)} ${front.padEnd(12)} ${String(all.length).padStart(6)}    ${row.map((x) => x.padEnd(24)).join("")}`);
  }
}
