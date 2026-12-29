// Black metal. A tune picked as fast as a wrist goes, on the string the feet
// and the bass are on too, over chords made from the tune. Four kinds: raw,
// atmospheric, depressive, and one that marches.
import { song, chords, hits, join, stack, rest, tune, notes, under, beneath, best, RHYTHMS } from "../music/index.js";
import { bass, choir, clean, drums, guitar, organ, scream, strings, sweeps } from "../players/index.js";

const KINDS = {
  // Cold and bare, two bars hacked at while they run.
  raw: { bpm: [176, 204], keys: ["minor", "phrygian", "harmonic"], rhythms: RHYTHMS.sung, each: 4, middle: 8, form: ["aaba", "abab", "aabc"], leap: 0.3, blast: 1, room: 1.6 },
  // One long tune and hardly anything else; the night is very large.
  atmospheric: { bpm: [150, 172], keys: ["minor", "dorian", "minor"], rhythms: RHYTHMS.broad, each: 8, middle: 8, form: ["aabc", "abac"], leap: 0.35, blast: 0.8, room: 4 },
  // It only ever sinks.
  depressive: { bpm: [84, 104], keys: ["minor", "harmonic", "phrygian"], rhythms: RHYTHMS.broad, each: 4, middle: 7, form: ["aaba", "abac"], leap: 0.2, blast: 0, room: 4.5 },
  // Three to a bar, and an army of them.
  pagan: { bpm: [138, 160], keys: ["dorian", "minor", "harmonic"], rhythms: RHYTHMS.sung, each: 4, middle: 8, form: ["aaba", "aabc"], leap: 0.3, blast: 0.5, room: 2.6 },
};

/** A line picked: every note again and again, down and up, so many to a beat; the hand leans on the first of each beat. */
const picked = (line, n = 4) => line.map(({ at, dur, ...e }) => ({ ...e, at, dur, tone: "tremolo", wob: n }));
/** Each chord as a fifth and an octave of its root, the way a hand lies. */
const fifths = (way) => way.map((e) => ({ ...e, chord: [e.chord[0], e.chord[0] + 4, e.chord[0] + 7] }));
/** Each chord spread out: root, fifth, tenth and the fifth over that. */
const spread = (way) => way.map((e) => ({ ...e, chord: [e.chord[0], e.chord[0] + 4, e.chord[0] + 7, e.chord[0] + 9] }));
/** What is left of a tune when it has begun to be forgotten: bars that become one long note. */
const forgotten = (line, which) => join(line.bars().map((bar, i) => (which.includes(i) && bar.events.length ? bar.map((e, k) => (k ? null : { ...e, dur: bar.len })) : bar)));

const BLASTS = {
  // Kick and snare by turns: the oldest.
  hammer: hits({ kick: "x-x-x-x-x-x-x-x-", snare: "-x-x-x-x-x-x-x-x", ride: "x-x-x-x-x-x-x-x-" }),
  // Both at once, under a hat.
  at_once: hits({ kick: "x-x-x-x-x-x-x-x-", snare: "x-x-x-x-x-x-x-x-", hat: "-x-x-x-x-x-x-x-x" }),
  // Feet at sixteenths, the snare on the beat.
  feet: hits({ kick: "xxxxxxxxxxxxxxxx", snare: "----X-------X---", ride: "x---x---x---x---" }),
};
const BEATS = {
  skank: hits({ kick: "X-----x-X-----x-", snare: "----X-------X---", hat: "x-x-x-x-x-x-x-x-" }),
  half: hits({ kick: "X-----x---x-----", snare: "--------X-------", ride: "x---x---x---x---" }),
  slow: hits({ kick: "X---------x-----", snare: "--------X-------", open: "x---x---x---x---" }),
  toms: hits({ kick: "X---x---X---x---", tom: "x-xxx-x-x-xxx-xx", floor: "X-------X-------" }),
};
const FILL = hits({ snare: "x-xxX-xxxxxxX---", tom: "------------x-x-", floor: "--------------xx", kick: "X---X---X---X---" });
/** A beat for so many bars, a crash where it begins and a fill where it ends. */
const kept = (beat, bars, every = 8) => {
  const parts = [];
  for (let b = 0; b < bars; b += every) { const n = Math.min(every, bars - b); parts.push(join(beat.loop(4 * n - 4), FILL).and(hits({ crash: "X" }, 4).events)); }
  return join(parts);
};

/** Two bars of raw riff: it leans on the step over home, and goes somewhere. */
const riff = (rand) => best(40, () => {
  const bar = (home) => { let [d, left] = [home, 4]; const out = []; while (left > 0) { const n = Math.min(left, rand.pick(1 / 2, 1, 1, 3 / 2)); out.push([d, n]); left -= n; d = rand.pick(home, home, home + 1, home + rand.pick(2, 3, -1, 5)); } return out; };
  return [bar(1), bar(rand.pick(1, 6, 4))];
}, ([a, b]) => new Set([...a, ...b].map(([d]) => d)).size - Math.abs(a.length + b.length - 7) + (a[0][1] >= 1 ? 1 : 0));

export default function blackMetal(rand) {
  const kind = rand.pick("raw", "atmospheric", "depressive", "pagan");
  const k = KINDS[kind];
  const home = rand.pick(chords`i | i | VI | VII`, chords`i | VI | iv | v`, chords`i | III | VII | iv`, chords`i | iv | VI | v`, chords`i | v | VI | iv`);
  const theme = tune(rand, home, { rhythms: k.rhythms, middle: k.middle, form: rand.pick(k.form), leap: k.leap });
  const taste = () => ({ 7: rand.between(0, 0.8), 5: rand.between(0.2, 1.4), 6: rand.between(-0.6, 0.3), 4: rand.between(-0.3, 0.5) });
  const way = under(theme, { each: k.each, taste: taste() });
  const other = tune(rand.fork("second"), way, { rhythms: RHYTHMS.broad, middle: k.middle - 2, leap: 0.35 });
  const far = under(other, { each: 8, taste: taste() });
  const low = beneath(theme, way);
  const sunk = under(theme.up(-1), { each: k.each, taste: taste() });
  const cut = riff(rand), text = (r) => r.map((bar) => bar.map(([d, n]) => `${d}:${n % 1 ? `${n * 2}/2` : n}`).join(" ")).join(" | ");
  const hacked = notes(`${text(cut)} | ${text([cut[1], cut[0].map(([d, n]) => [d + 1, n])])}`);
  const blast = rand.pick(BLASTS.hammer, BLASTS.at_once, BLASTS.feet);
  const figure = way.arp(1 / 2, rand.pick([0, 2, 4, 3, 2, 1], [0, 1, 2, 4, 3, 2], [2, 0, 1, 4]));
  const howl = (at, long) => join(rest(at), notes(`5:${long}`)).lasting(32);

  const title = `${rand.pick("the", "a", "of", "under")} ${rand.pick("frozen", "nameless", "burnt", "moonless", "hollow", "ashen", "northern", "drowned", "wolfish", "blackened", "sleepless", "crownless", "bitter", "starless", "thorned")} ${rand.pick("throne", "forest", "winter", "procession", "wound", "steeple", "moor", "hour", "funeral", "lantern", "sky", "fjord", "crown", "silence", "psalm", "night", "grave", "mountain")}`;
  const players = {
    drums: drums("blast", { level: kind === "depressive" ? -4 : -6, room: -12 }),
    left: guitar("black", { level: -5, pan: -0.75, octave: 3 }),
    right: guitar("black", { level: -5, pan: 0.75, octave: 3 }),
    chords: guitar("wall", { level: -9, octave: 2 }),
    bass: bass({ level: -8, grit: 0.5, octave: 2 }),
    voice: scream(kind === "depressive" ? "howl" : "shriek", { level: -7, room: -6, echo: -12 }),
    bed: rand.pick([choir({ level: -13, room: -4 }), strings("viola", { level: -13, room: -4, octave: 3 }), organ("principal", { level: -15, room: -4, octave: 3 })]),
    clean: clean({ level: -5, room: -5, octave: 3 }),
    air: sweeps({ level: -10 }),
  };
  const at = { left: picked(theme), right: picked(low) };
  const forms = {
    *raw() {
      yield { name: "wind", bars: 4, heat: 0.5, over: way, left: picked(theme.take(16)), sweep: { left: [0.35, 0.8] }, air: hits({ rise: "x" }, 16) };
      yield { name: "the tune", bars: 8, heat: 0.95, over: way, ...at, chords: fifths(way), bass: way.roots(), drums: kept(blast, 8) };
      yield { name: "hacked", bars: 8, heat: 1, left: picked(hacked), right: picked(hacked.up(-7).octave(0).map((e) => ({ ...e, degree: e.degree + 4 }))), chords: hacked.octave(0), bass: hacked, drums: kept(BEATS.skank, 8), voice: howl(8, 6) };
      yield { name: "torn higher", bars: 8, heat: 1, over: way, left: picked(theme.octave(1)), right: picked(theme), chords: fifths(way), bass: way.roots(), drums: kept(blast, 8, 4), voice: howl(2, 5) };
      yield { name: "a stop", bars: 4, heat: 0.55, over: way, chords: spread(way), bass: way.roots(), drums: hits({ floor: "X-------X---X---", tom: "------------x-xx" }) };
      yield { name: "slow", bars: 8, heat: 0.85, over: far, left: picked(other, 4), right: picked(beneath(other, far)), chords: fifths(far), bass: far.roots(), drums: kept(BEATS.half, 8), voice: howl(16, 8) };
      yield { name: "hacked", bars: 8, heat: 1, left: picked(hacked.octave(1)), right: picked(hacked), chords: hacked, bass: hacked, drums: kept(BLASTS.feet, 8, 4) };
      yield { name: "home", bars: 16, heat: 1, over: way, left: picked(join(theme, theme.octave(1))), right: picked(join(low, theme)), chords: fifths(way), bass: way.roots(), drums: kept(blast, 16, 8), bed: way, voice: howl(4, 7) };
      yield { name: "wind", bars: 2, heat: 0.7, pace: [1, 0.7], over: chords`i | i`, left: notes`1:8`, right: notes`5:8`, chords: fifths(chords`i | i`), bass: notes`1:8`, drums: hits({ crash: "X", kick: "X", floor: "X" }, 8) };
    },
    *atmospheric() {
      yield { name: "far off", bars: 8, heat: 0.4, over: way, clean: figure, bed: way, air: join(rest(16), hits({ rise: "x" }, 16)) };
      yield { name: "the tune", bars: 8, heat: 0.75, over: way, left: picked(theme), chords: fifths(way), bass: way.roots(), drums: kept(BEATS.half, 8), bed: way };
      yield { name: "all of it", bars: 16, heat: 1, over: way, ...at, chords: fifths(way), bass: way.roots(), drums: kept(blast, 16), bed: way, voice: howl(8, 8) };
      yield { name: "elsewhere", bars: 8, heat: 0.92, over: far, left: picked(other), right: picked(beneath(other, far)), chords: fifths(far), bass: far.roots(), drums: kept(BLASTS.feet, 8), bed: far };
      yield { name: "nobody", bars: 8, heat: 0.36, over: far, clean: far.arp(1 / 2, [0, 2, 4, 3, 2, 1]), bed: far, voice: join(rest(12), notes`3:4@whisper`).lasting(32) };
      yield { name: "worn to its bones", bars: 8, heat: 0.7, over: way, left: picked(forgotten(theme, [1, 2, 5, 6])), chords: spread(way), bass: way.roots(), drums: kept(BEATS.toms, 8), bed: way };
      yield { name: "come back", bars: 16, heat: 1, over: way, left: picked(join(theme.octave(1), theme.octave(1))), right: picked(join(theme, low)), chords: fifths(way), bass: way.roots(), drums: kept(blast, 16, 8), bed: way.octave(1), clean: figure, voice: howl(2, 10) };
      yield { name: "far off", bars: 4, heat: 0.4, pace: [0.95, 0.7], over: way, clean: figure, bed: way, sweep: { bed: [1, 0.4] } };
    },
    *depressive() {
      yield { name: "rain", bars: 8, heat: 0.38, over: way, clean: figure, bed: way };
      yield { name: "the lament", bars: 8, heat: 0.78, over: way, left: picked(theme, 4), chords: spread(way), bass: way.roots(), drums: kept(BEATS.slow, 8), clean: figure };
      yield { name: "a step lower", bars: 8, heat: 0.88, over: sunk, left: picked(forgotten(theme.up(-1), [2, 6])), right: picked(beneath(theme.up(-1), sunk)), chords: fifths(sunk), bass: sunk.roots(), drums: kept(BEATS.slow, 8), voice: howl(4, 10) };
      yield { name: "forgotten", bars: 8, heat: 0.42, over: far, clean: far.arp(1 / 2, [0, 2, 1, 4]), bed: far, voice: join(rest(8), notes`5:4@whisper 3:4@whisper`).lasting(32) };
      yield { name: "heavier", bars: 8, heat: 0.95, over: far, left: picked(other), right: picked(beneath(other, far)), chords: fifths(far), bass: far.roots(), drums: kept(BEATS.half, 8), bed: far, voice: howl(0, 14) };
      yield { name: "remembered at once", bars: 8, heat: 1, over: way, ...at, chords: fifths(way), bass: way.roots(), drums: kept(hits({ kick: "x-x-x-x-x-x-x-x-", snare: "----X-------X---", ride: "x-x-x-x-x-x-x-x-" }), 8), bed: way, clean: figure, voice: howl(2, 12) };
      yield { name: "rain", bars: 8, heat: 0.36, pace: [1, 0.72], over: way, clean: figure, bed: way, sweep: { clean: [0.9, 0.4] } };
    },
    *pagan() {
      yield { name: "at the gate", bars: 8, heat: 0.5, over: way, clean: figure, bed: way, drums: join(rest(16), hits({ floor: "X-----x-X---x-x-", tom: "----x-------x---" }).loop(16)) };
      yield { name: "the tune", bars: 8, heat: 0.86, over: way, left: theme.octave(0), right: low, chords: fifths(way).struck("x---x-x-x---x-x-"), bass: way.roots(), drums: kept(BEATS.skank, 8), bed: way };
      yield { name: "run", bars: 8, heat: 1, over: way, ...at, chords: fifths(way), bass: way.roots(), drums: kept(blast, 8), voice: howl(6, 8) };
      yield { name: "sworn", bars: 8, heat: 0.8, over: far, left: other, right: beneath(other, far), chords: spread(far), bass: far.roots(), drums: kept(BEATS.toms, 8), bed: far };
      yield { name: "a fire", bars: 8, heat: 0.4, over: far, clean: far.arp(1 / 2, [0, 2, 4, 3]), bed: far };
      yield { name: "home", bars: 16, heat: 1, over: way, left: picked(join(theme.octave(1), theme.octave(1))), right: picked(join(theme, low)), chords: fifths(way), bass: way.roots(), drums: kept(blast, 16, 8), bed: way, voice: howl(4, 8) };
      yield { name: "ashes", bars: 4, heat: 0.45, pace: [0.9, 0.6], over: way, clean: figure, bed: way };
    },
  };
  return song({ title, kind, bpm: rand.int(...k.bpm), key: `${rand.pick("d", "e", "f", "f#", "g", "a", "c#")} ${rand.pick(k.keys)}`, players, master: { loud: 0, room: k.room, dark: 0.3, size: 1.5, top: -3 } }, forms[kind]);
}
