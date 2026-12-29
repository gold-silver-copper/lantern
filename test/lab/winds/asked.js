// node test/lab/winds/asked.js BASE TWIN: what test/same.js does not ask of whoever blows
// (ensembles, mutes, tones, slurs, chords, a gaida's drone), here against BASE: how loud the
// most they differ by is, under the sound itself, in dB. How long each takes, by turns, here
// and in TWIN (which is BASE again) against BASE. And how many tokens each file has.
//
// With songs instead of TWIN (`BASE songs 3 black-metal trap`): so many songs of each kind
// that somebody blows in, whole, here against BASE.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const RATE = 48000, ROUNDS = 7, [base, second, ...more] = process.argv.slice(2);
const load = (root, path) => import(pathToFileURL(`${resolve(root)}/${path}`));
let failed = 0;
/** How far `a` is from `b`, both sides of each. */
function apart(a, b) {
  let [most, peak] = [0, 0];
  a.forEach((side, k) => side.forEach((x, i) => { const d = Math.abs(x - b[k][i]); most = Math.max(most, Number.isNaN(d) ? Infinity : d); peak = Math.max(peak, Math.abs(b[k][i])); }));
  const dB = 20 * Math.log10(most / peak);
  if (!(peak > 0.01) || !(dB < -90)) failed++;
  return peak > 0.01 ? most === 0 ? "the same" : `${dB.toFixed(0)} dB` : "SILENT";
}

if (second === "songs") {
  const [many, ...kinds] = more;
  const [here, there] = await Promise.all([".", base].map(async (root) => ({ ...await load(root, "music/song.js"), ...await load(root, "engine/render.js"), root })));
  for (const kind of kinds) for (let n = 1, found = 0; n <= 200 && found < +many; n++) {
    const sides = await Promise.all([here, there].map(async (t) => { const made = t.write((await load(t.root, `songs/${kind}.js`)).default, `${kind}/${n}`); return { made, score: t.perform(made), t }; }));
    // (Who blows is known by what makes him.)
    const { score, made } = sides[0], blows = score.players.filter((name, p) => /\bseat\b|\bDRONE\b/.test(made.players[name].make) && score.events.some((e) => e.p === p));
    if (!blows.length) continue;
    found++;
    const [a, b] = sides.map(({ made, score, t }) => { const all = [new Float32Array(score.frames), new Float32Array(score.frames)]; new t.Renderer(score, made).fill(...all); return all; });
    console.log(`${kind} ${n} (${blows.join(", ")}): ${apart(a, b)}`);
  }
} else {
  const line = (...notes) => { let at = 0.013; return notes.flatMap(([midis, seconds, how]) => { const f = Math.round(at * RATE), n = Math.round(seconds * RATE); at += seconds; return (midis === null ? [] : [midis].flat()).map((midi) => ({ f, n, midi, vel: 0.7, heat: 0.7, ...how })); }); };
  const tune = (m) => line([m, 0.5], [m + 2, 0.2], [m + 4, 0.2], [m + 4, 0.2], [m + 5, 0.9, { slide: true }], [m + 7.3, 0.6], [m, 0.7, { hard: true, vel: 1 }], [null, 0.4], [m + 12, 0.3, { vel: 0.15 }], [m - 1, 0.05], [m - 3, 1.4, { bend: -2 }], [null, 1.5], [m + 1, 2.2]);
  const tones = (m) => line(...["stac", "stac", "flutter", "fall"].flatMap((tone) => [[m, 0.6, { tone }], [m + 3, 0.2, { tone, vel: 0.9 }], [m + 5, 0.2]]), [null, 0.8], [m + 2, 1.3, { tone: "fall", hard: true }]);
  const chords = (m) => line([[m, m + 4, m + 7, m + 12], 1], [[m + 2, m + 5, m + 9, m + 14], 0.25], [[m, m + 4, m + 7, m + 12], 0.25], [[m, m + 7], 0.8, { slide: true }], [[m + 1, m + 8, m + 13], 0.9, { hard: true }]);
  const lines = { tune, tones, chords };
  const LOW = { flute: 67, clarinet: 55, oboe: 65, bassoon: 40, recorder: 70, shakuhachi: 67, ney: 64, bansuri: 60, gaida: 67, horn: 48, trumpet: 60, trombone: 46, tuba: 34 };
  const ways = (name) => name === "gaida" ? [{}, { drone: false }, { drone: 45, pan: 0.3 }] : [{}, { ensemble: true }, { ensemble: 3, pan: -0.4 }, ...(["horn", "trumpet", "trombone", "tuba"].includes(name) ? [{ mute: "straight" }, { mute: "harmon", ensemble: true }] : [])];
  const trees = await Promise.all([".", base, second].map((root) => load(root, "players/index.js")));
  function play(of, events) {
    const n = Math.ceil((Math.max(...events.map((e) => e.f + e.n)) + 1.5 * RATE) / 128) * 128, inst = of.make({ rate: RATE, bpm: 120 }), L = new Float32Array(n), R = new Float32Array(n);
    inst.ready?.(events, 0);
    // (A block is cut where a note begins, as the desk cuts it.)
    for (let at = 0, k = 0; at < n; at += 128) {
      let from = at;
      for (; events[k]?.f < at + 128; k++) { const { f } = events[k]; if (f > from) inst.run(L, R, from, f); from = f; inst.note(events[k]); }
      if (from < at + 128) inst.run(L, R, from, at + 128);
    }
    return [L, R];
  }
  const spent = [0, 0, 0];
  for (const [name, low] of Object.entries(LOW)) for (const way of ways(name)) {
    const players = trees.map((t) => t[name](way)), took = [0, 0, 0], said = [];
    if (JSON.stringify(players[0]) !== JSON.stringify(players[1])) { failed++; said.push("THE STRIPS DIFFER"); }
    for (const [what, write] of Object.entries(lines)) {
      const events = write(low), heard = [];
      for (let round = 0; round < ROUNDS; round++) for (let k = 0; k < 3; k++) {
        const i = (round + k) % 3, began = performance.now();
        heard[i] = play(players[i], events);
        if (round) took[i] += performance.now() - began;
      }
      said.push(`${what} ${apart(heard[0], heard[1])}`);
    }
    took.forEach((ms, i) => { spent[i] += ms; });
    console.log(`${`${name} ${JSON.stringify(way)}`.padEnd(44)} time ${(took[0] / took[1]).toFixed(2)}, twin ${(took[2] / took[1]).toFixed(2)}  ${said.join(", ")}`);
  }
  console.log(`time against BASE: ${(spent[0] / spent[1]).toFixed(3)}, BASE against itself ${(spent[2] / spent[1]).toFixed(3)}`);
  const TOKEN = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`|[\w$]*\d[\w$]*(?:\.\d+)?(?:e[-+]?\d+)?|[\w$]+|\.\.\.|=>|\*\*|\?\?=?|\?\.|[-+*/|&^%]=|\+\+|--|[=!]==?|[<>]=|<<=?|>>>?=?|&&|\|\||\S/g;
  const count = (root, file) => { const all = readFileSync(`${root}/players/${file}.js`, "utf8").match(TOKEN).filter((t) => !/^\/[/*]/.test(t)); return `${all.length} (${all.filter((t) => /^[\d.]/.test(t)).length} of them numbers)`; };
  for (const file of ["winds", "brass"]) console.log(`${file}: ${count(".", file)} tokens here, ${count(base, file)} there`);
}
console.log(failed ? `${failed} are not the same, or not under -90 dB` : "all the same, or under -90 dB");
process.exitCode = failed ? 1 : 0;
