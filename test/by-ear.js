// The songs that everybody is judged by: songs of an older Lantern (commit db3aba6), each rendered from its score. So all is known of them that a remix has to find: when each beat falls, the key, who sings and what,
// and which part is the hook. Where nobody sings in one that should, its tune is given to a singer. None of them is anybody's record.
// (Where somebody screams, `sings` is null: a scream has no pitch, and a judge that goes by pitch cannot tell whether it is there.)
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

export const RATE = 48000, COMMIT = "db3aba61c812556c4f2bcb11d7fcf65527deb792";
/** `of` which song; `sings` who in it is the voice, and by whom; `hook` what its loudest parts are called; `drifts` how far its pace wanders, both ways. */
export const SONGS = {
  spring: { of: "dungeon-synth 2" }, cradle: { of: "dungeon-synth 5" }, older: { of: "trap 6", sings: ["hook", "voice", ["oo"]] }, dance: { of: "dubstep 1" },
  pop: { of: "breakcore 10", says: "dense pop, major, fast, sung", sings: ["tune", "singer", ["soprano"]] },
  rap: { of: "trap 2", says: "slow rap, the tune in an autotuned voice", sings: ["hook", "voice", ["oh"]] },
  three: { of: "black-metal 10", says: "black metal in three, screamed", sings: null },
  band: { of: "baroque 6", says: "an instrumental, no drums", sings: null },
  drift: { of: "black-metal 9", says: "black metal whose pace drifts by 4 %, screamed", sings: null, drifts: 0.04 },
  slow: { of: "witch-house 6", says: "64 a minute, a voice far back", sings: ["hook"] },
  choir: { of: "baroque 1", says: "four voices and nothing else", sings: ["soprano"] },
  heavy: { of: "thall 5", says: "low guitars, a lead that sings", sings: ["lead", "singer", ["tenor"]] },
};
/** The song `name` and what is true of it, out of the older Lantern in `folder`. */
export async function songOf(folder, name) {
  const { of, says, sings, drifts = 0 } = SONGS[name], [genre, n] = of.split(" "), at = (file) => import(pathToFileURL(resolve(folder, file)));
  const [{ default: exported }, { perform, readKey, write }, { Renderer }, MAKERS] = await Promise.all([at(`songs/${genre}.js`), at("music/song.js"), at("engine/render.js"), at("players/index.js")]);
  let made = write(exported, `${genre}/${n}`);
  if (sings?.[1]) { const was = made.players[sings[0]], who = MAKERS[sings[1]](...sings[2], { octave: was.octave ?? 4, level: was.level ?? -6, room: -12 }); made = { ...made, players: { ...made.players, [sings[0]]: who } }; }
  if (drifts) { const own = made; made = { ...own, *form(...all) { let k = 0; for (const s of own.form(...all)) { const p = [s.pace ?? 1].flat(), a = 1 + drifts * (k % 2 ? 1 : -1); k++; yield { ...s, pace: [p[0] * a, p.at(-1) * (2 - a)] }; } } }; }
  const score = perform(made), key = readKey(made.key), frames = Math.min(score.frames, score.sounding + 2 * RATE);
  const heard = (only) => {
    const s = only ? { ...score, events: score.events.filter((e) => only(score.players[e.p])) } : score, it = new Renderer(s, made), l = new Float32Array(frames), r = new Float32Array(frames);
    for (let f = 0; f < frames; f += RATE) it.fill(l.subarray(f, Math.min(frames, f + RATE)), r.subarray(f, Math.min(frames, f + RATE)));
    return { l, r };
  };
  const song = heard(), voice = sings ? heard((p) => p === sings[0]) : null;
  // (As loud as a record is, and no louder than it can be.)
  let peak = 0; for (const x of [song.l, song.r]) for (const y of x) peak = Math.max(peak, Math.abs(y));
  const gain = 0.97 / peak; for (const x of [song.l, song.r, ...(voice ? [voice.l, voice.r] : [])]) for (let i = 0; i < x.length; i++) x[i] *= gain;
  // (Where its pace changes in a section the beats in a bar do as well: a bar is short enough to have them evenly.)
  const beats = [], { meter } = score, top = Math.max(...score.sections.map((s) => s.heat));
  for (const s of score.sections) { const m = s.meter ?? meter; for (let b = s.bar; b < s.bar + s.bars; b++) for (let k = 0; k < m; k++) beats.push((score.at[b] + ((score.at[b + 1] - score.at[b]) * k) / m) / RATE); }
  return { name, says, title: score.title, song, voice, truth: { melody: sings ? score.events.filter((e) => score.players[e.p] === sings[0] && e.midi) : [], beats, bpm: score.bpm, meter, key: made.key, notes: key.scale.map((s) => Math.round(key.tonic + s) % 12), tonic: key.tonic, hooks: score.sections.filter((s) => s.heat >= top - 0.03).map((s) => [s.f / RATE, (s.f + s.n) / RATE]), sections: score.sections.map((s) => ({ name: s.name, from: s.f / RATE, heat: s.heat })) } };
}

// Compare the two earlier listeners in separate worktrees, never loaded by the page.
import { prepared } from "../ear/guest.js";
import { melody } from "../ear/tune.js";
import { cleaned, listen, SCALES } from "../ear/listen.js";
const through = (work) => { for (;;) { const now = work.next(); if (now.done) return now.value; } };
const nearest = (a, b) => Math.min(...a.map((x) => Math.abs(x - b)));
const percentile = (a, q) => [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * q)];
function report(name, which, truth, bpm, meter, bars, key, somebody, tune) {
  const times = truth.beats.filter((_, i) => i % truth.meter === 0), errors = times.map((t) => Math.round(nearest(bars, t * RATE) / 48));
  let right = 0;
  for (const e of truth.melody) {
    const t = e.f + e.n / 2;
    if (tune.some(([a, b, midi]) => a <= t && t < b && (midi - e.midi) % 12 === 0)) right++;
  }
  console.log(`${name} ${which} common ${SCALES[key.mode].filter((n) => truth.notes.includes((n + key.tonic) % 12)).length} bpm ${bpm.toFixed(1)}/${truth.bpm} metre ${meter}/${truth.meter} bars ms 50/90 ${percentile(errors, 0.5)}/${percentile(errors, 0.9)} key ${key.tonic}:${key.mode}/${truth.tonic}:${truth.key} singer ${Number(somebody).toFixed(2)}/${Number(!!truth.melody.length)} notes ${right}/${truth.melody.length}`);
  if (name === "spring") console.log(which, errors.join(" "));
  return { truth, bpm, meter, errors, key, somebody, right };
}
export async function compare(folder, name, previous) {
  const { song, voice, truth } = await songOf(folder, name), silent = new Float32Array(song.l.length), drums = { l: silent, r: silent }, parts = { voice: voice ?? drums, drums };
  if (previous) {
    const { hear } = await import("../../old-ear/ear/hear.js"), h = hear(song, parts);
    const at = (c) => h.beats[c >> 2] + ((c % 4) * ((h.beats[(c >> 2) + 1] ?? h.beats.at(-1)) - h.beats[c >> 2])) / 4;
    report(name, "ear", truth, h.bpm, h.meter, h.bars.map((b) => h.beats[b]), h.key, h.sung, h.tune.map((e) => [at(e.at), at(e.at + e.long), e.midi]));
  }
  const clean = through(cleaned({ l: song.l.slice(), r: song.r.slice() })), off = clean.l.byteOffset / 4;
  for (const which of previous ? ["guest", "now"] : ["now"]) {
    const { prepared: prepare } = which === "guest" ? await import("../../old-guest/ear/guest.js") : { prepared }, { listen: read } = which === "guest" ? await import("../../old-guest/ear/listen.js") : { listen };
    const cut = (x) => x.subarray(off, off + clean.l.length);
    const grid = through(read(clean, voice ? { grain: clean.gain, voice: { l: cut(voice.l), r: cut(voice.r) } } : null)), { heard: h, who, tape } = prepare(song, parts), { meter } = grid;
    grid.beats = h.beats; grid.first = h.first;
    if (name === "spring" && which === "now") {
      const delta = truth.beats.slice(92, 128).map((t, i) => Math.round((off + grid.at(i + 92) - t * RATE) / 48));
      console.log(`return ms ${delta.join(" ")}`);
    }
    const at = (t) => off + grid.at(t), bars = h.each.map((b) => b.from * RATE + off), tune = who.heard.voice.map(([t, n, d]) => [at(t), at(t + n), h.key.tonic + SCALES[h.key.mode][((d - 1) % 7 + 7) % 7]]);
    const result = report(name, which, truth, h.bpm * meter / 4, meter, bars, h.key, h.somebody, tune);
    if (which === "now" && voice) {
      const raw = melody(tape.v, h).map(([t, n, midi]) => [at(t), at(t + n), midi]);
      const counts = new Float32Array(12);
      for (const [a, b, m] of raw) counts[m % 12] += Math.min(1, (b - a) * h.bpm / (60 * RATE));
      console.log(`${name} C to B ${Array.from(counts, (n) => n.toFixed(1)).join(" ")}`);
      const inKey = truth.melody.filter((e) => SCALES[h.key.mode].includes((e.midi - h.key.tonic + 12) % 12)).length;
      const notes = truth.melody.filter((e) => raw.some(([a, b, m]) => a <= e.f + e.n / 2 && e.f + e.n / 2 < b && (e.midi - m) % 12 === 0)).length;
      console.log(`${name} raw ${notes} in-key ceiling ${inKey}/${truth.melody.length}`);
    }
    if (which === "now") return result;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) for (const name of process.argv.slice(2)) await compare("../scores", name, !process.env.NOW);
