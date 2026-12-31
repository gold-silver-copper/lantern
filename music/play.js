// The performer: what a composer says a line means, he makes into how it is
// played. He comes last, when a line has been cut, turned over and repeated, so
// what he hears is what the player gets; and he asks of a player only what that
// player says he can do.
//
//   theme.means("aches")            how it is meant: he finds the gestures
//   theme.how({ rock: [0, 1] })     a gesture drawn by hand: that one is left alone
//
// What he goes by is what players were found to do: a line swells to its highest
// note and dies away, what rubs against its chord is leant on, a note that matters
// comes late and is stayed on, and the time is made good by those after it
// (Friberg, Bresin and Sundberg 2006, the rules of KTH; Todd 1992 on the arch).
// And he saves himself: most of a line is said plainly, so that one place is not.

import { Phrase, chordAt } from "./phrase.js";
import { random } from "./random.js";
import { mod } from "./time.js";

/** How a gesture goes through a note of so many seconds, from what a calm one has (0) to what a tense one has (1). */
const GOES = {
  holds: () => [1, 1], grows: () => [0, 0.3, 1], falls: () => [1, 0.7, 0], swells: () => [0.2, 0.8, 1, 0.6, 0], blooms: () => [0, 0, 0.5, 1, 1],
  // From off its note, and there within a sixth of a second.
  scoops: (seconds) => Array.from({ length: Math.max(3, Math.round(seconds / 0.08) + 1) }, (_, i) => [1, 0.4][i] ?? 0),
};
/** What goes on under one breath: a step slid into, or only one that sighs down. */
const steps = (e, next, bar) => (typeof bar === "function" ? bar(Number(next.at)) : next.at % bar) !== 0 && Math.abs(next.degree - e.degree) <= 2, sighs = (e, next) => next.degree - e.degree === -1 && e.dur <= 2;

/**
 * What a line may mean. `loud`: how many times louder a note is that is calm, and one that
 * is tense. `joins`: which notes go on into the next. `waits` and `lingers`: seconds the
 * tensest comes late, and is stayed on. `clips`: how much of a quick note is left.
 * Each gesture: what a calm note has of it and what the tensest, from -1 to 1 where 0 is a
 * player's own way, and how it goes there.
 */
export const MEANS = {
  // Out over everybody, in one breath.
  sings: { loud: [0.8, 1.2], joins: steps, waits: 0.07, lingers: 0.12, clips: 0.95, force: [-0.35, 1, "swells"], rock: [-0.7, 1, "blooms"], bright: [-0.35, 0.6, "holds"], pitch: [0, -0.5, "scoops"], air: [0.35, -0.5, "holds"], open: [-0.3, 0.6, "swells"], rings: [0, 0.8, "holds"] },
  // It leans on what hurts, and gives in.
  aches: { loud: [0.72, 1.2], joins: sighs, waits: 0.13, lingers: 0.18, clips: 0.9, force: [-0.5, 1, "swells"], rock: [-1, 1, "blooms"], bright: [-0.6, 0.6, "falls"], pitch: [0, -1, "scoops"], air: [0.6, -0.3, "falls"], open: [-0.7, 0.5, "swells"], cracks: [0, 1, "holds"], rings: [0.2, 1, "holds"] },
  // At the top of one's lungs, until there is nothing left.
  rages: { loud: [0.9, 1.15], waits: 0.05, lingers: 0.08, force: [-0.2, 1, "falls"], grit: [-0.2, 1, "grows"], open: [-0.3, 1, "falls"], pitch: [0, -1, "scoops"], air: [0, 0.8, "grows"] },
  // Look what I can do.
  shines: { loud: [0.76, 1.24], waits: 0.04, lingers: 0.07, clips: 0.6, force: [-0.25, 0.8, "holds"], rock: [-0.5, 0.7, "holds"], bright: [-0.1, 1, "holds"], pitch: [0, -0.4, "scoops"], rings: [-0.25, 0.4, "holds"] },
  // One of several who talk: every note its weight, and nobody waits for anybody.
  speaks: { loud: [0.86, 1.14], clips: 0.85, force: [-0.25, 0.6, "swells"], rock: [-0.6, 0.4, "blooms"], bright: [-0.25, 0.5, "holds"], rings: [-0.3, 0.3, "holds"] },
  // Chords held under somebody: what a bed does if nothing else is said of it.
  breathes: { loud: [0.94, 1.06], force: [-0.35, 0.6, "swells"], rock: [-0.6, 0.7, "blooms"], bright: [-0.35, 0.6, "holds"], open: [-0.4, 0.5, "swells"], air: [0.3, -0.3, "holds"] },
  // The wrist that never stops leans into it.
  storms: { loud: [0.9, 1.1], bright: [-0.1, 0.8, "grows"], rings: [0, 0.5, "grows"] },
  // For a mouth: it says a thing, asks one, and tells how it ends.
  snarls: { loud: [0.9, 1.1], clips: 0.7, open: [-0.2, 0.8, "swells"], grit: [-0.3, 1, "grows"], turn: [0, 0.6, "grows"] },
  asks: { loud: [0.8, 1.1], clips: 0.85, open: [-0.8, 1, "grows"], grit: [-0.6, 0.8, "grows"], turn: [-0.8, 1, "grows"] },
  tells: { loud: [0.95, 1.15], open: [-0.8, 0.9, "falls"], grit: [0, 1, "falls"], turn: [-1, 0.8, "falls"] },
};

/** A scene of so many beats where `who` turns a knob of his own from place to place over all of it; a lid of the desk's on him is not needed then. */
export function turning(scene, who, knob, points, beats) {
  const { [who]: lid, ...sweep } = scene.sweep ?? {};
  return { ...scene, [who]: scene[who].loop(beats).how({ [knob]: points }), sweep: Object.keys(sweep).length ? sweep : undefined };
}

/** Who somebody is, for the length of a song: how much he makes of things, of time and of colour, and of how many breaths he lets go in one. */
export const temper = (rand) => ({ much: rand.between(0.7, 1.3), time: rand.between(0.4, 1.5), colour: rand.between(0.5, 1.3), saves: rand.pick(2, 3, 3, 4) });
/** Seconds that a line may lie behind a drummer: more is no feeling, but late. */
const BEHIND = 0.025;
const NOBODY = { much: 1, time: 1, colour: 1, saves: 3 };

const meant = (e) => e.means ?? "breathes";
/** The notes of a line that are under one breath: until a rest of half a beat, or another meaning. */
function breaths(events) {
  const out = [];
  for (const e of events) {
    const last = out.at(-1)?.at(-1);
    if (last && meant(last) === meant(e) && e.at - last.at - last.dur < 1 / 2) out.at(-1).push(e); else out.push([e]);
  }
  return out;
}

const higher = (e) => (e.degree ?? e.chord[0]) + 7 * (e.oct ?? 0);
/** How tense each note of a breath is, 0 to 1: by how high it is, how near to the highest, how long, and whether it rubs against its chord. */
function tension(notes, over) {
  const up = notes.map(higher), low = Math.min(...up), high = Math.max(...up), top = up.lastIndexOf(high);
  const from = notes[0].at, peak = notes[top].at - from, end = notes.at(-1).at - from, long = Math.max(...notes.map((e) => Number(e.dur)));
  return notes.map((e, i) => {
    const at = e.at - from, arch = at <= peak ? (peak ? at / peak : 1) : 1 - (at - peak) / (end - peak);
    const rubs = over && !e.over && !e.chord && !chordAt(over, e.at).some((d) => mod(d - e.degree, 7) === 0) ? 1 : 0;
    return Math.min(1, 0.4 * (high > low ? (up[i] - low) / (high - low) : 0.5) + 0.25 * arch + 0.2 * (e.dur / long) + 0.25 * rubs);
  });
}

/**
 * A line as `can`, a player's list of what he can do, lets it be played; `over` are the
 * chords it is over, `beat` the seconds of one, `who` the temper of him who plays. `flat`: the same notes under the same
 * bows, and nothing meant by them; `still`: all of it but what is done with time. `bar`: its beats a bar, or how far into one a beat is.
 */
export function performed(line, { can = {}, over = null, beat = 0.5, who = NOBODY, rand = random("nobody"), flat = false, still = false, kept = false, bar = 4 }) {
  // (A phrase turned round has its last note first. Chords that are held need nobody to say what they mean.)
  const said = line.events.filter((e) => ("degree" in e && e.means) || (e.chord && (e.means || e.dur >= 1))).sort((a, b) => a.at - b.at);
  if (!said.length) return line;
  // (What sounds together is one hand's: the highest of it leads, and the others go with it.)
  const leads = new Map();
  for (const e of said) { const at = String(e.at), o = leads.get(at); if (!o || higher(e) > higher(o)) leads.set(at, e); }
  const led = [...leads.values()];
  // (Who only plucks cannot carry a bar under one stroke: it would die on the way.)
  const holds = !("rings" in can), played = new Map(), all = breaths(led).map((notes) => ({ notes, tense: tension(notes, over) }));
  // (Of so many breaths in a row one is where he lets go: the tensest.)
  all.forEach((b, k) => { const near = all.slice(k - (k % who.saves), k - (k % who.saves) + who.saves); b.much = b === near.reduce((a, c) => (Math.max(...c.tense) * c.notes.length ** 0.2 > Math.max(...a.tense) * a.notes.length ** 0.2 ? c : a)) ? 1 : rand.between(0.3, 0.55); });
  for (const { notes, tense, much } of all) {
    const { loud: [soft, hard], joins, waits = 0, lingers = 0, clips = 1, ...gestures } = MEANS[meant(notes[0])];
    const most = Math.max(...tense), peak = tense.indexOf(most);
    // (Now and then what everybody waits for is whispered.)
    const hush = much === 1 && waits > 0.05 && rand.chance(0.25);
    const wild = tense.map((t) => much * (t / most) ** 3), slow = beat < 0.3 ? 0.6 * who.time : who.time;
    const late = notes.map((e, i) => Math.min(kept ? BEHIND : Infinity, 0.3 * beat * e.dur, slow * (waits * wild[i] * (hush ? 1.4 : 1) + (i > peak ? much * lingers * 0.55 ** (i - peak - 1) : 0))));
    notes.forEach((e, i) => {
      const next = notes[i + 1], touches = next && next.at.is(e.at.plus(e.dur)), whispers = hush && i === peak, w = wild[i];
      const slide = joins && touches && next.degree !== e.degree && (holds ? joins : sighs)(e, next, bar);
      if (flat) { played.set(e, slide ? { ...e, slide } : e); return; }
      const how = Object.fromEntries(Object.entries(gestures).filter(([name]) => name in can)
        .map(([name, [calm, tensest, goes]]) => [name, { points: GOES[goes](beat * e.dur).map((x) => (whispers && name !== "rock" ? calm * (name === "pitch" ? 0 : 1.6) : calm + (tensest - calm) * x * w)).map((x) => Math.max(-1, Math.min(1, x * who.much * (name === "bright" || name === "grit" ? who.colour : 1)))), from: 0, to: 1 }]));
      const time = !still && { late: late[i], ends: touches ? late[i + 1] : 0, clips: slide || e.slide || i === peak ? 1 : e.dur <= 1 / 2 ? clips : next ? 0.5 + clips / 2 : 0.92 };
      played.set(e, { ...e, ...time, vel: Math.min(1, e.vel * (whispers ? soft * 0.85 : soft + (hard - soft) * Math.max(w, 0.45 * tense[i]))), ...(slide && { slide }), how: { ...how, ...e.how } });
    });
  }
  for (const e of said) {
    if (played.has(e)) continue;
    const leader = leads.get(String(e.at)), { late = 0, ends = 0, clips = 1, how, vel, slide } = played.get(leader);
    played.set(e, flat ? e : { ...e, late, ends: e.dur.is(leader.dur) ? ends : 0, clips, vel: (e.vel * vel) / (leader.vel || 1), how: { ...how, ...e.how }, ...(slide && { slide }) });
  }
  return new Phrase(line.events.map((e) => played.get(e) ?? e), line.len);
}
