// node test/lab/bowed/same.js HERE THERE [HOW-MANY-SONGS]: two checkouts of the bowed players against each other.
// Every player at what test/same.js does not ask (each tone, slurs, chords, mutes, sections), then songs of every
// genre: how loud the greatest difference is under the loudest sample, in dB (-90 is rounding). Then what they cost,
// by turns, and how many tokens each file has.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { SONGS } from "../../../songs/index.js";

const RATE = 48000, [here, there, many = "0"] = process.argv.slice(2);
const load = (path) => Promise.all([here, there].map((root) => import(pathToFileURL(`${resolve(root)}/${path}`))));
const players = await load("players/index.js");
const line = (more, each = 0.4) => [0, 2, 4, 7, 7, 5, 12, 11, 24, 3].map((up, i) => ({ f: Math.round(64 + i * each * RATE), n: Math.round(each * RATE), up, vel: 0.35 + 0.07 * i, heat: 0.7, ...more }));
const chord = (ups, more) => line(more, 0.8).slice(0, 6).flatMap((e) => ups.map((up) => ({ ...e, up: (e.up % 8) + up })));
const mixed = line({}).map((e, i) => ({ ...e, tone: [, "pizz", "spic", , "trem", "pizz", , , "pizz", "spic"][i], mute: i % 4 === 3 }));
const ASKED = {
  line: line({}), quick: line({}, 0.11), slow: line({}, 1.4), apart: line({}).map((e) => ({ ...e, n: 9000 })), hard: line({ hard: true }), hot: line({ heat: 1 }, 0.13), soft: line({ vel: 0.08 }, 1.1),
  slides: line({ slide: true }, 0.6), bent: line({ bend: -3 }), rocked: line({ wob: 3 }, 0.9), muted: line({ mute: true }), twos: chord([0, 7]), fours: chord([0, 7, 12, 16]), "fours muted": chord([0, 7, 12, 16], { mute: true }),
  pizz: line({ tone: "pizz" }), "pizz chords": chord([0, 4, 7], { tone: "pizz" }), trem: line({ tone: "trem" }, 0.7), spic: line({ tone: "spic" }, 0.2), "a stranger's word": line({ tone: "bite" }), "all by turns": mixed,
};
const SOLO = { violin: 55, viola: 48, cello: 36, contrabass: 28, erhu: 62 };
const WHO = [
  ...Object.entries(SOLO).flatMap(([name, low]) => [[name, low], [name, low, { seed: 5, mute: true, pan: 0.4, level: -3 }]]),
  ...["violin", "viola", "cello", "contrabass"].map((kind) => ["strings", SOLO[kind], kind]), ["strings", 55, "violin", { players: 3, mute: true }], ["strings", 36, "cello", { players: 5, seed: 4, room: -20 }], ["strings", 48, "viola", { players: 1 }],
];
/** The two sides of a player at some events; `skip` leaves out his reading ahead, as for a note held into a place gone to. */
function heard(of, low, events, skip) {
  const inst = of.make({ rate: RATE, bpm: 150 }), all = events.map(({ up, ...e }) => ({ p: 0, ...e, midi: low + up })), n = all.at(-1).f + all.at(-1).n + 2 * RATE, [L, R] = [new Float32Array(n), new Float32Array(n)];
  if (!skip) inst.ready?.(all);
  for (let at = 0, k = 0; at < n;) {
    while (all[k]?.f <= at) inst.note(all[k++]);
    const to = Math.min(n, (Math.floor(at / 128) + 1) * 128, all[k]?.f ?? n);
    inst.run(L, R, at, to); at = to;
  }
  return [L, R];
}
/** The greatest difference of two sounds under the peak of the second, in dB, and when it first is over -90. */
function apart(a, b) {
  let [most, peak, first] = [0, 0, null];
  for (const side of b) for (const x of side) peak = Math.max(peak, Math.abs(x));
  a.forEach((side, k) => { for (let i = 0; i < side.length; i++) { const d = Math.abs(side[i] - b[k][i]); if (!(d <= most)) most = d; if (first === null && !(d <= peak * 10 ** -4.5)) first = i / RATE; } });
  if (!(peak > 0)) return { db: NaN, said: "SILENT" };
  const db = most ? 20 * Math.log10(most / peak) : -Infinity;
  return { db, said: most ? `${db.toFixed(0)}${first === null ? "" : ` (from ${first.toFixed(2)} s)`}` : "same" };
}
let worst = -Infinity;
const told = (name, all) => {
  const over = all.filter(([, { db }]) => !(db <= -90)), top = all.reduce((a, b) => (b[1].db > a[1].db ? b : a));
  worst = Math.max(worst, ...all.map(([, { db }]) => (Number.isNaN(db) ? 99 : db)));
  console.log(`${over.length ? "DIFFERS" : "same   "} ${name.padEnd(64)} worst ${top[0]} ${top[1].said}${over.length ? `; over -90: ${over.map(([what, { said }]) => `${what} ${said}`).join(", ")}` : ""}`);
};
for (const [name, low, ...how] of WHO) {
  const both = players.map((all) => all[name](...how)), strips = both.map(({ make, ...strip }) => JSON.stringify(strip));
  if (strips[0] !== strips[1]) { worst = 99; console.log(`DIFFERS ${name}: its strip`, ...strips); }
  told(`${name} ${JSON.stringify(how)}`, [...Object.entries(ASKED).map(([what, events]) => [what, apart(...both.map((of) => heard(of, low, events)))]), ["unread", apart(...both.map((of) => heard(of, low, ASKED.twos, true)))]]);
}

if (Number(many)) {
  const [songs, renders] = [await load("music/song.js"), await load("engine/render.js")];
  for (const { file, numbered } of SONGS) for (let k = 1; k <= (numbered ? Number(many) : 1); k++) {
    const texts = await load(`songs/${file}.js`);
    const all = [0, 1].map((i) => { const made = songs[i].write(texts[i].default, `${file}/${k}`), score = songs[i].perform(made); return new renders[i].Renderer(score, made); });
    const parts = [], n = 20 * RATE;
    while (!all[0].over) { const [a, b] = all.map((r) => { const s = [new Float32Array(n), new Float32Array(n)]; r.fill(...s); return s; }); parts.push([`at ${parts.length * 20} s`, apart(a, b)]); }
    told(`${file} ${k}`, parts.filter(([, p]) => p.said !== "SILENT"));
  }
}

/** Milliseconds of work a second, the best and the middle of many seconds, by turns. */
const middle = (all) => all.sort((a, b) => a - b)[all.length >> 1];
for (const [name, midis, ...how] of [["violin", [69]], ["violin", [55, 62, 71, 79]], ["cello", [48]], ["contrabass", [31]], ["erhu", [69]], ["strings", [67], "violin"], ["strings", [60, 64, 67], "violin"], ["strings", [48], "cello"], ["strings", [43], "contrabass"], ["violin", [69], { tone: "pizz" }]]) {
  const { tone, ...strip } = typeof how[0] === "object" ? how[0] : {}, args = typeof how[0] === "string" ? how : [strip], spent = [[], []], made = [[], []], [L, R] = [new Float32Array(128), new Float32Array(128)];
  for (let again = 0; again < 9; again++) {
    const insts = [];
    for (const i of again & 1 ? [1, 0] : [0, 1]) {
      const events = midis.map((midi) => ({ f: 0, n: 5 * RATE, p: 0, midi, tone, vel: 0.8, heat: 0.8 })), began = performance.now();
      insts[i] = players[i][name](...args).make({ rate: RATE, bpm: 120 }); insts[i].ready(events); events.forEach((e) => insts[i].note(e));
      made[i].push(performance.now() - began);
    }
    for (let t = 0; t < 16; t++) for (const i of (t + again) & 1 ? [1, 0] : [0, 1]) { const began = performance.now(); for (let b = 0; b < 94; b++) insts[i].run(L, R, 0, 128); if (again) spent[i].push((performance.now() - began) * 4); }
  }
  const [a, b] = spent.map(middle), [x, y] = made.map(middle);
  console.log(`${[name, ...how.map((h) => JSON.stringify(h)), midis.length].join(" ").padEnd(40)} ${a.toFixed(2)} ms/s here, ${b.toFixed(2)} there: ${(a / b).toFixed(2)}   made in ${x.toFixed(1)} and ${y.toFixed(1)} ms`);
}

const TOKEN = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`|[\w$]*\d[\w$]*(?:\.\d+)?(?:e[-+]?\d+)?|[\w$]+|\.\.\.|=>|\*\*|\?\?=?|\?\.|[-+*/|&^%]=|\+\+|--|[=!]==?|[<>]=|<<=?|>>>?=?|&&|\|\||\S/g;
for (const file of ["bowed", "bowed-string", "bowed-body"]) console.log(file, "tokens", ...[here, there].map((root) => readFileSync(`${root}/players/${file}.js`, "utf8").match(TOKEN).filter((t) => !/^\/[/*]/.test(t)).length), "(here, there)");
console.log(`the worst of all: ${worst.toFixed(0)} dB`);
process.exitCode = worst <= -90 ? 0 : 1;
