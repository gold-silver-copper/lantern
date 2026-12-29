// node test/lab/sung/same.js BASE TWIN [NAME]: whether those who sing here give the samples they give
// in BASE, on what test/same.js does not ask for: words, chords, whispers, long screams, every
// option. And how long each takes, by turns, here and in TWIN (which is BASE again) against BASE.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const RATE = 48000, ROUNDS = 9;
const trees = await Promise.all([".", ...process.argv.slice(2, 4)].map((root) => import(pathToFileURL(`${resolve(root)}/players/index.js`))));

/** Notes one after another, `[midi, seconds, more]`; several midis are a chord, no midi is a rest. */
function line(...notes) {
  let at = 0.013;
  return notes.flatMap(([midis, seconds, more]) => {
    const f = Math.round(at * RATE), n = Math.round(seconds * RATE);
    at += seconds;
    return (midis ? [midis].flat() : []).map((midi) => ({ f, n, midi, vel: 0.75, heat: 0.7, ...more }));
  });
}
const tune = (m) => line([m, 0.4], [m + 2, 0.3, { slide: true }], [m + 5, 0.5], [m + 5, 0.5, { vel: 0.2 }], [m + 4, 0.7, { vel: 1, bend: -3 }], [null, 0.8], [m, 0.13], [m, 0.13], [m - 3, 1.2, { tone: "whisper" }], [m, 0.8, { tone: "stand" }]);
const chords = (m) => line([[m, m + 7, m + 16, m + 24], 1.4], [[m + 2, m + 9, m + 17, m + 26], 1.1, { slide: true }], [[m, m + 7], 0.9, { vel: 0.3 }], [null, 0.5], [[m, m + 12, m + 19], 1, { vel: 1 }]);
const words = ["glo", "ri", "a", "san", "tus", "vez", "chant", "jay", "wing", "pack", "fish", "both"];
const CASES = {
  ...Object.fromEntries(["soprano", "alto", "tenor", "bass", "treble"].map((type, k) => [type, [(p) => p.singer(type, { words }), tune([72, 62, 57, 43, 74][k])]])),
  "still soprano": [(p) => p.singer("soprano", { vibrato: 0, vowel: "i" }), tune(80)],
  "another tenor": [(p) => p.singer("tenor", { id: 8, vibrato: 1.4, scoop: 2, breath: 3, effort: [0.3, 0.9] }), tune(57)], "a livelier choir": [(p) => p.choir({ vibrato: 0.9, effort: [0.3, 1] }), chords(50)],
  "a voiced witch": [(p) => p.witch({ voiced: 0.6 }), tune(60)], "a clean talkbox": [(p) => p.talkbox({ drive: 0.8, vowel: "e" }), tune(52)],
  choir: [(p) => p.choir({ words }), chords(48)], "two women": [(p) => p.choir({ parts: ["alto", "treble"], singers: 2, vowel: "o" }), chords(55)],
  monks: [(p) => p.monks(), tune(41)], overtone: [(p) => p.monks({ overtone: true, singers: 2 }), tune(45)], "without undertone": [(p) => p.monks({ undertone: false, words }), tune(43)],
  witch: [(p) => p.witch({ words }), tune(60)],
  shriek: [(p) => p.scream("shriek"), line([76, 6], [71, 0.5], [79, 1.5, { tone: "no" }])], howl: [(p) => p.scream("howl"), line([64, 5], [60, 1, { slide: true }], [67, 1.5])], growl: [(p) => p.scream("growl", { words }), line([50, 4], [48, 0.3], [48, 0.3], [55, 1.5])],
  shout: [(p) => p.shout(["hey", "rewind", "drop"]), tune(50)], "a woman's shout": [(p) => p.shout("yo", { who: "woman" }), tune(60)],
  ...Object.fromEntries(["ah", "eh", "ee", "oh", "oo"].flatMap((vowel) => [[`voice ${vowel}`, [(p) => p.voice(vowel), tune(64)]], [`voices ${vowel}`, [(p) => p.voice(vowel, { choir: true, singers: 2 }), chords(52)]]])),
  talkbox: [(p) => p.talkbox(), tune(50)], theremin: [(p) => p.theremin(), tune(69)], saw: [(p) => p.saw(), tune(76)],
};

function play(of, events) {
  const seconds = Math.max(...events.map((e) => e.f + e.n)) / RATE + 2, n = Math.ceil((seconds * RATE) / 128) * 128;
  const inst = of.make({ rate: RATE, bpm: 120 }), L = new Float32Array(n), R = new Float32Array(n), mouths = [];
  inst.ready?.(events, 0);
  let next = 0;
  // (A block is cut where a note begins, as the desk cuts it.)
  for (let at = 0; at < n; at += 128) {
    let from = at;
    for (; events[next]?.f < at + 128; next++) { const f = events[next].f; if (f > from) inst.run(L, R, from, f); from = f; inst.note(events[next]); }
    inst.run(L, R, from, at + 128);
    mouths.push(inst.seen?.pitch, inst.seen?.mouth);
  }
  return { L, R, mouths };
}

const spent = [0, 0, 0];
let failed = 0;
for (const [name, [make, events]] of Object.entries(CASES)) {
  if (process.argv[4] && name !== process.argv[4]) continue;
  const players = trees.map(make), took = [0, 0, 0], heard = [];
  for (let round = 0; round < ROUNDS; round++) for (let k = 0; k < 3; k++) {
    const i = (round + k) % 3, began = performance.now();
    heard[i] = play(players[i], events);
    if (round) took[i] += performance.now() - began;
  }
  took.forEach((ms, i) => { spent[i] += ms; });
  const [here, base] = heard;
  let [far, top, first] = [0, 0, -1];
  for (const side of ["L", "R"]) base[side].forEach((x, i) => { top = Math.max(top, Math.abs(x)); const d = Math.abs(x - here[side][i]); if (d > far || Number.isNaN(d)) far = d; if (d !== 0 && first < 0) first = i; });
  const strips = players.slice(0, 2).map(({ make: _, ...strip }) => JSON.stringify(strip)), mouths = here.mouths.every((x, i) => x === base.mouths[i]);
  const wrong = [first >= 0 && `frame ${first}, at most ${(20 * Math.log10(far / top)).toFixed(0)} dB`, strips[0] !== strips[1] && "strip", !mouths && "what is seen", !(top > 0.01) && "silent"].filter(Boolean).join("; ");
  if (wrong) failed++;
  console.log(`${wrong ? "DIFFERS" : "same   "} ${name.padEnd(18)} here ${(took[0] / took[1]).toFixed(3)}  twin ${(took[2] / took[1]).toFixed(3)}  ${wrong}`);
}
console.log(`time against base: here ${(spent[0] / spent[1]).toFixed(3)}, the same code again ${(spent[2] / spent[1]).toFixed(3)}; ${failed} differ`);
process.exitCode = failed ? 1 : 0;
