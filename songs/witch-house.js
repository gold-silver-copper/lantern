// Witch house. Hip-hop slowed until it is a procession, in a very large and
// dirty room. Few notes, and they lean on the step over home. Four kinds: a
// chapel under an 808, a tape dragged slower, a hex, and a tape going bad.
import { song, chords, hits, tape, join, stack, rest, tune, notes, under, beneath, hats, low808, kicked } from "../music/index.js";
import { bell, choir, churchbell, clean, drums, haze, lead, organ, reese, strings, sub808, sweeps, tubular, voice, witch } from "../players/index.js";

const SPARSE = [[3, -1], [-1, 1, 2], [2, 2], [1, 1, -2], [3 / 2, 1 / 2, -2], [-2, 2], [4]];
const SPELLS = [["black", "white", "salt", "ash", "bone", "silver", "drowned", "opal", "grey", "crushed", "holy", "smoke", "winter", "mirror"], ["velvet", "chapel", "ritual", "teeth", "lace", "hours", "sister", "altar", "milk", "veil", "coven", "candle", "ghost", "swan", "prayer", "wrist", "garden", "lullaby"]];
const DRESSED = (rand, text) => (rand.chance(0.5) ? `† ${text} †` : text.replaceAll("a", "▲").replaceAll("o", "0"));

/** A tune with more and more of it missing: the same steps every time. */
const ruined = (line, holes) => line.filter((e) => !holes.includes(Math.floor(Number(e.at) * 2) % 16));
/** Blows where something is missing. */
const blows = (holes, hit) => hits({ [hit]: Array.from({ length: 32 }, (_, i) => (i % 2 === 0 && holes.includes(i / 2) ? "X" : "-")).join("") });

const KINDS = {
  // A hymn that is buried a bar at a time, and dug up.
  chapel(rand) {
    const hymn = tune(rand, chords`i | VI | iv | i`, { rhythms: [[2, 2], [1, 1, 2], [3, 1], [4], [3 / 2, 1 / 2, 2]], middle: 5, leap: 0.15, form: "abac" });
    const way = under(hymn, { each: 4, taste: { 6: -0.4, 2: -0.3 } }), other = beneath(hymn, way, [-3, -4, -2]);
    const grave = (n) => join(hymn.bars().map((bar, i) => (i % n === 0 ? bar.map((e) => ({ ...e, hard: true })) : rest(4))));
    const left = (n) => join(hymn.bars().map((bar, i) => (i % n === 0 ? rest(4) : bar)));
    const beat = (low) => stack(kicked(low), hits({ snare: "--------X-------" }).loop(low.len));
    return {
      bpm: rand.int(62, 74), mode: rand.pick("minor", "phrygian", "harmonic"),
      players: { drums: drums("machine", { level: -3, room: -9 }), low: sub808({ level: -4, drive: 3.4, ring: 2.4, grit: 1.3 }), sung: choir({ level: -5, octave: 4 }), other: strings("viola", { level: -8, octave: 4 }), pipes: organ("full", { level: -9, octave: 3 }), bell: churchbell({ level: -7, octave: 3 }), haze: haze("dark", { level: -15, room: -3 }), air: sweeps({ level: -8 }) },
      *form() {
        yield { name: "a hymn", bars: 8, heat: 0.44, over: way, sung: hymn, pipes: way, bell: way.roots().filter((e, i) => i % 4 === 0) };
        yield { name: "one bar under", bars: 8, heat: 0.8, over: way, sung: left(4), other, low: grave(4), drums: beat(grave(4)), pipes: way };
        yield { name: "half of it", bars: 8, heat: 0.95, over: way, sung: left(2), other: join(other.bars().map((b, i) => (i % 2 ? b : rest(4)))), low: grave(2), drums: beat(grave(2)), haze: way, air: hits({ boom: "x" }, 32) };
        yield { name: "all under the ground", bars: 8, heat: 1, over: way, low: grave(1), drums: beat(grave(1)), haze: way, bell: way.roots() };
        yield { name: "silence kept", bars: 4, heat: 0.36, over: way, pipes: way, bell: way.roots().filter((e, i) => i === 0) };
        yield { name: "dug up", bars: 16, heat: 1, over: way, sung: stack(hymn, hymn.octave(1).loud(0.5)), other, low: way.roots().map((e) => ({ ...e, hard: true })), drums: stack(kicked(way.roots().map((e) => ({ ...e, hard: true }))), hits({ snare: "--------X-------", hat: "x---x---x---x-x-" }).loop(32)), pipes: way, bell: way.roots().filter((e, i) => i % 2 === 0), air: hits({ boom: "x", fall: "x" }, 32) };
        yield { name: "a hymn", bars: 4, heat: 0.36, over: way, sung: hymn.take(16), haze: way, pace: [0.95, 0.75] };
      },
    };
  },
  // Slow drums on a tape that somebody slows further.
  drag(rand) {
    const theme = tune(rand, chords`i | II | i | VI`, { rhythms: SPARSE, middle: 5, leap: 0.2, form: "aaba" });
    const way = under(theme, { each: 8, taste: { 2: -0.8, 6: -0.4 } });
    const low = low808(rand, { busy: 0.2, slide: 1 });
    const beat = stack(kicked(low), hits({ snare: "--------X-------", rim: "---x------x-----" }).loop(16), hats(rand, { busy: 0.15, triplet: 0.7 }).loop(16));
    const worn = tape(hits({ kick: "X-----x---X-----", snare: "--------X-------", hat: "x-x-x-x-x-x-x-x-" }), "break", { bpm: 96, worn: 1, room: 0.7 });
    return {
      bpm: rand.int(60, 70), mode: rand.pick("phrygian", "minor", "hijaz"), swing: 0.56,
      players: { drums: drums("machine", { level: -4, room: -12 }), tape: drums("break", { level: -9, room: -10 }), low: sub808({ level: -4, drive: 3, ring: 2.6, grit: 1.2, glide: 0.14 }), tune: rand.pick(() => lead({ level: -7, voices: 5, detune: 0.016, open: 2600, room: -6 }), () => bell("dark", { level: -5, room: -6 }), () => clean({ level: -5, room: -4 }))(), haze: rand.pick(() => choir({ level: -13, room: -3 }), () => haze(rand.pick("dark", "air", "glass"), { level: -12, room: -3 }))(), voice: witch({ level: -8, room: -4, echo: -8 }), air: sweeps({ level: -8 }) },
      *form() {
        yield { name: "haze", bars: 4, heat: 0.44, over: way, haze: way, tune: theme.take(16), low: way.roots().take(16) };
        yield { name: "walking", bars: 8, heat: 0.86, over: way, haze: way, tune: theme, low, drums: beat, air: hits({ boom: "x" }, 32) };
        yield { name: "stuck", bars: 8, heat: 0.95, over: way, haze: way, tune: join(theme.bars().map((bar, i) => (i % 4 === 3 ? bar.take(1 / 2).loop(4) : bar))), low, drums: beat, tape: worn.slow(1.5).take(4), voice: notes`-:4 | -:4 | 5:2@whisper 3:2@whisper | -:4` };
        yield { name: "dragged", bars: 8, heat: 0.8, over: way, haze: way, tune: theme.fast(1 / 2).take(32).octave(-1), low: way.roots(), tape: worn.slow(2), pace: [1, 0.8] };
        yield { name: "a stop", bars: 2, heat: 0.4, over: way, haze: way, voice: notes`1:3@whisper -:1`, pace: 0.8 };
        yield { name: "home", bars: 16, heat: 1, over: way, haze: way, tune: stack(theme, theme.octave(1).loud(0.5)), low, drums: stack(beat, hits({ clap: "--------x-------", open: "--------------x-" }).loop(16)), voice: join(rest(8), notes`5:4@whisper`, rest(20)), air: hits({ boom: "x", fall: "x" }, 32) };
        yield { name: "haze", bars: 4, heat: 0.36, over: way, haze: way, tune: theme.take(16), pace: [0.9, 0.6], sweep: { haze: [0.9, 0.3], tune: [0.8, 0.3] } };
      },
    };
  },
  // A spell with more silence in it than words; each time it has a word more.
  hex(rand) {
    const words = rand.shuffle([1, 2, 1, 5, 3, 2, 1, 6]).map((d, i) => ({ d, at: [0, 6, 10, 14, 3, 8, 12, 5][i] }));
    const spell = (n) => { const all = words.slice(0, n).sort((a, b) => a.at - b.at); let text = "", at = 0; all.forEach(({ d, at: t }, i) => { const to = all[i + 1]?.at ?? 16; if (t > at) text += `-:${(t - at) / 2} `; const long = Math.min((to - t) / 2, 2); text += `${d}:${long} `; at = t + long * 2; }); return notes(`${text}${at < 16 ? `-:${(16 - at) / 2}` : ""}`); };
    const way = chords(rand.pick("i | II | i | i", "i | i | II | VII", "i | VI | II | i"));
    const ring = (n, turn) => { const strokes = Array.from({ length: 16 }, (_, i) => ((n * (i + turn)) % 16 < n ? "x" : "-")).join(""); return hits({ tom: strokes, floor: `X-------${rand.pick("----", "--x-")}X---` }); };
    const blow = hits({ kick: "X---------------", snare: "--------X-------" });
    return {
      bpm: rand.int(66, 78), mode: rand.pick("phrygian", "hijaz", "harmonic"),
      players: { drums: drums("metal", { level: -5, room: -7 }), great: drums("machine", { level: -4, room: -5 }), low: reese({ level: -9, open: 500, drive: 3 }), deep: sub808({ level: -5, drive: 2, ring: 3 }), spell: rand.pick(() => bell("dark", { level: -3, room: -5 }), () => tubular({ level: -5, octave: 4 }), () => witch({ level: -4 }))(), under: voice("oh", { choir: true, level: -7, octave: 2, room: -5 }), haze: strings("violin", { level: -15, octave: 5, room: -3, trem: true }), air: sweeps({ level: -6 }) },
      *form() {
        for (const [i, n] of [2, 3, 4, 6].entries()) yield { name: `${["two", "three", "four", "six"][i]} words`, bars: 8, heat: 0.45 + 0.13 * i, over: way, spell: spell(n), under: i ? spell(n - 1).late(3).take(8).octave(0) : null, drums: ring(3 + i * 2, i).loop(16), great: i ? blow : null, deep: i > 1 ? way.roots() : null, low: i > 1 ? way.roots() : null, haze: i > 2 ? way : null };
        yield { name: "nothing", bars: 2, heat: 0.4, over: way, air: hits({ rise: "x" }, 8), gap: 1 };
        yield { name: "it is heard", bars: 16, heat: 1, over: way, spell: stack(spell(8), spell(8).octave(1).loud(0.5)), under: spell(4).octave(0), drums: ring(11, 2).loop(16), great: hits({ kick: "X-----X---X-----", clap: "--------X-------", hat: "x-x-x-x-x-x-x-3-" }), deep: way.roots(), low: way.roots(), haze: way, air: hits({ boom: "x", fall: "x" }, 32) };
        yield { name: "one word", bars: 4, heat: 0.36, over: way, spell: spell(1), haze: way, pace: [0.9, 0.7] };
      },
    };
  },
  // A tape of the tune that is being ruined; what it loses is a blow.
  static(rand) {
    const theme = tune(rand, chords`i | i | VI | v`, { rhythms: [[1 / 2, 1 / 2, 1, 1 / 2, 1 / 2, 1], [1, 1, 1, 1], [1 / 2, 1 / 2, 1 / 2, 1 / 2, 2], [3 / 4, 3 / 4, 1 / 2, 2]], middle: 6, form: "aaab" });
    const way = under(theme, { each: 8, taste: { 2: -0.5 } });
    const order = [0, ...rand.shuffle([3, 6, 9, 11, 14, 5, 12])], lost = (n) => order.slice(0, n);
    const low = (n) => join(Array.from({ length: 4 }, () => { const at = [...lost(n), 16].sort((a, b) => a - b); return notes(at.slice(0, -1).map((t, i) => `^1:${(at[i + 1] - t) / 2}!`).join(" ")); }));
    const beat = (n) => stack(blows(lost(n), "kick").loop(32), hits({ clap: "--------X-------", hat: "x-x-x-x-x-x-x-x-" }).loop(32));
    return {
      bpm: rand.int(70, 84), mode: rand.pick("minor", "phrygian"),
      players: { drums: drums("machine", { level: -3, press: 0.7, room: -14 }), low: sub808({ level: -4, drive: 5, ring: 1.4, grit: 1.6 }), tune: lead({ level: -6, shape: "square", voices: 3, open: 2400, room: -9 }), ghost: bell("glass", { level: -8, room: -5, echo: -9 }), haze: haze("air", { level: -10, room: -4 }), hiss: drums("break", { level: -12 }), air: sweeps({ level: -8 }) },
      *form() {
        const noise = tape(hits({ hat: "x-x-x-x-x-x-x-x-", ride: "x---x---x---x---" }), "break", { bpm: 80, worn: 1, room: 0.9 }).crush(14);
        yield { name: "a tape", bars: 8, heat: 0.46, over: way, tune: theme, haze: way, hiss: noise };
        for (const [i, n] of [1, 3, 5].entries()) yield { name: `${["one", "three", "five"][i]} holes`, bars: 8, heat: 0.8 + 0.08 * i, over: way, tune: ruined(theme, lost(n)), low: low(n), drums: beat(n), haze: i % 2 ? null : way, ghost: i ? theme.filter((e) => Number(e.dur) >= 1) : null, hiss: noise, air: i ? null : hits({ boom: "x" }, 32) };
        yield { name: "only blows", bars: 8, heat: 1, over: way, tune: ruined(theme, lost(8)), low: low(8), drums: beat(8), hiss: noise };
        yield { name: "whole", bars: 16, heat: 1, over: way, tune: theme, ghost: theme.octave(1), low: low(3), drums: beat(3), haze: way, air: hits({ boom: "x", fall: "x" }, 32) };
        yield { name: "a tape", bars: 4, heat: 0.36, over: way, tune: theme.take(16), hiss: noise, pace: [0.95, 0.5], sweep: { tune: [0.7, 0.2] } };
      },
    };
  },
};

export default function witchHouse(rand) {
  const kind = rand.pick(Object.keys(KINDS));
  const { form, mode, ...made } = KINDS[kind](rand);
  return song({ title: DRESSED(rand, SPELLS.map((all) => rand.pick(all)).join(" ")), kind, key: `${rand.pick("d", "e", "f", "f#", "g", "c#")} ${mode}`, ...made, master: { loud: 0.5, room: 5, dark: 0.5, size: 1.8, echo: 1, again: 0.5, top: -3 } }, form);
}
