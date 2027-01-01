// What a track is made of, for whoever takes it apart: which few bars are its hook, what
// answers them, what is unlike them, and where it holds its breath. Places are its own beats.

import { clamp } from "../players/dsp.js";
import { like } from "./listen.js";

const mean = (all) => (all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0);
/** Where each stands among all: 0 for the least, 1 for the most. */
const ranked = (all) => { const s = [...all].sort((a, b) => a - b); return all.map((x) => (s.length > 1 ? (s.indexOf(x) + s.lastIndexOf(x)) / 2 / (s.length - 1) : 0.5)); };

/** What one bar sounds like: its notes beat by beat, and where in it something is struck. */
function portrait(heard, bar) {
  const v = new Float32Array(64);
  for (let b = 0; b < 4; b++) {
    const c = heard.of("chroma", heard.within(4 * bar + b)), sum = Math.hypot(...c) || 1;
    for (let i = 0; i < 12; i++) v[12 * b + i] = c[i] / sum;
    for (let q = 0; q < 4; q++) v[48 + 4 * b + q] = 0.3 * Math.min(2, heard.struck[heard.cell(heard.within(4 * bar + b + q / 4))]);
  }
  return v;
}

/**
 * Its phrases, each `long` of its bars: `{ bar, beat, power, notes, said, busy, hook }`. `said` is how
 * often something much like it comes again, `power` and `notes` how loud and how tuneful it is among the
 * others, `busy` how many strokes it has to a beat. `kin(a, b)` is how alike two of them are.
 */
export function phrasesOf(heard, long) {
  const { bars } = heard, faces = Array.from({ length: bars }, (_, b) => portrait(heard, b)), many = bars >= 2 * long ? bars - long + 1 : bars;
  const alike = faces.map((a) => faces.map((b) => like(a, b)));
  const kin = (a, b) => mean(Array.from({ length: long }, (_, k) => alike[(a.bar + k) % bars][(b.bar + k) % bars]));
  const all = Array.from({ length: many }, (_, bar) => {
    const cells = Array.from({ length: 16 * long }, (_, i) => heard.cell(heard.within(4 * bar + i / 4)));
    return { bar, beat: 4 * bar, loud: Math.sqrt(mean(cells.map((c) => heard.loud[c] ** 2))), pure: mean(Array.from({ length: 4 * long }, (_, i) => heard.of("pure", heard.within(4 * bar + i)))), busy: cells.filter((c) => heard.struck[c] > 0.8).length / (4 * long), sung: heard.sung ? Math.sqrt(mean(cells.map((c) => heard.sung[c] ** 2))) : 0 };
  });
  const others = all.map((p) => all.filter((o) => Math.abs(o.bar - p.bar) >= long).map((o) => kin(p, o)).sort((a, b) => b - a).slice(0, 3));
  const said = ranked(others.map(mean)), power = ranked(all.map((p) => p.loud)), notes = ranked(all.map((p) => p.pure)), voice = ranked(all.map((p) => p.sung));
  all.forEach((p, i) => Object.assign(p, { said: said[i], power: power[i], notes: notes[i], hook: 0.35 * said[i] + 0.25 * power[i] + 0.2 * notes[i] + 0.2 * voice[i] + (p.bar % long ? 0 : 0.06) + (p.bar % 4 ? 0 : 0.04) - (p.loud < 0.02 ? 1 : 0) }));
  return { all, kin };
}

/** One of the best by `good`; the further it may be from the best (`loose`), the more there are. */
const oneOf = (rand, all, good, loose) => { const top = Math.max(...all.map(good)); return rand.pick(all.filter((p) => good(p) >= top - loose)); };

/**
 * The parts a remix gives its phrases: `hook` and the `reply` that follows it, `other` that is not like
 * either, `still`, where it is quiet and has notes, and `tour`, some from its beginning to its end.
 */
export function cast(rand, { all, kin }, long, bars, first) {
  const loose = first ? 0 : 0.14, hook = oneOf(rand, all, (p) => p.hook, loose);
  const after = all.find((p) => p.bar === hook.bar + long), reply = after && after.loud > 0.4 * hook.loud ? after : hook;
  const other = oneOf(rand, all, (p) => p.hook + 0.9 * (1 - kin(p, hook)) + 0.3 * Math.min(1, Math.abs(p.bar - hook.bar) / bars), loose);
  const audible = all.filter((p) => p.loud > 0.12 * hook.loud), still = oneOf(rand, audible.length ? audible : all, (p) => 0.6 * p.notes - 0.7 * p.power - 0.3 * p.busy, loose);
  const length = Math.min(6, all.length), tour = Array.from({ length }, (_, i) => { const a = Math.floor((i * all.length) / length), z = Math.floor(((i + 1) * all.length) / length); return oneOf(rand, all.slice(a, Math.max(a + 1, z)), (p) => p.hook, loose); });
  return { hook, reply, other, still, tour };
}

// ---- The way it goes ----

/** Phrases in a remix, at the most. */
const MOST = 30;
/** Where the track turns: its parts in order, each a list of phrases that follow each other. A part begins where what is heard or how loud it is changes, and is one to four phrases long. */
function partsOf({ all, kin }, long, bars) {
  const here = (bar) => all[clamp(bar, 0, all.length - 1)], turns = (bar) => { if (bar < long) return 0; const a = here(bar - long), b = here(bar); return 1.5 * (1 - kin(a, b)) + Math.min(1.5, Math.abs(20 * Math.log10((b.loud + 1e-4) / (a.loud + 1e-4))) / 6); };
  const best = Array(bars + 1).fill(-Infinity), from = Array(bars + 1).fill(null);
  best[0] = 0;
  for (let bar = 0; bar < bars; bar++) {
    if (best[bar] === -Infinity) continue;
    const edge = turns(bar), reach = (to, worth, part) => { if (to <= bars && best[bar] + worth > best[to]) { best[to] = best[bar] + worth; from[to] = { bar, part }; } };
    for (const [many, costs] of [[1, 1], [2, 0.5], [3, 0.8], [4, 0.5]]) reach(bar + many * long, edge - costs, many);
    // (An odd bar between two parts is passed over.)
    reach(bar + 1, -0.6, 0);
  }
  const parts = [];
  for (let at = bars; at > 0; at = from[at].bar) if (from[at].part) parts.unshift(Array.from({ length: from[at].part }, (_, k) => here(from[at].bar + k * long)));
  return parts;
}

/**
 * The track's own way as scenes of a remix, in its own order: `{ name, phrases }` each. Its first loud part is the first
 * drop, its loudest late one the last, and between them it breathes where it is quietest itself. What becomes of the others is `maker`'s to say (makers.js). Nothing for a track too short to have a way.
 */
export function journey(rand, found, long, bars, maker) {
  if (bars < 7 * long) return null;
  const parts = partsOf(found, long, bars).map((phrases) => ({ phrases, loud: Math.sqrt(phrases.reduce((s, p) => s + p.loud ** 2, 0) / phrases.length) }));
  const total = () => parts.reduce((n, p) => n + p.phrases.length, 0);
  // What it has said before is left out first, or said shorter; never its beginning or its end.
  while (total() > MOST) {
    const again = parts.map((p, i) => (i && i < parts.length - 1 ? Math.max(...parts.slice(0, i).map((o) => found.kin(o.phrases[0], p.phrases[0]))) : -1)), i = again.indexOf(Math.max(...again));
    const longest = parts.reduce((a, p) => (p.phrases.length > a.phrases.length ? p : a));
    if (parts.length > 6 && again[i] >= 0) { if (parts[i].phrases.length > 2) parts[i].phrases.length = 2; else parts.splice(i, 1); } else longest.phrases.pop();
  }
  const n = parts.length;
  if (n < 4) return null;
  const top = Math.max(...parts.map((p) => p.loud)), under = parts.map((p) => 20 * Math.log10((p.loud + 1e-5) / top)), most = (from, to, worth) => { let who = from; for (let i = from; i <= to; i++) if (worth(i) > worth(who)) who = i; return who; };
  const last = most(Math.max(2, n >> 1), n - 1, (i) => under[i] + 0.3 * i), loud = under.findIndex((x, i) => x > -2.5 && i > 0 && i <= last - 2);
  const first = loud >= 0 ? loud : most(0, last - 2, (i) => under[i]), still = most(first + 1, last - 1, (i) => 0.4 * i - under[i]);
  const from = (all) => { const k = rand.int(0, all.length - 1); return [...all.slice(k), ...all.slice(0, k)]; }, strong = from(maker.strong), soft = from(maker.soft), slows = maker.soft.some((x) => x === "trap" || x === "witch");
  let [a, b] = [0, 0];
  const scenes = parts.map(({ phrases }, i) => {
    const name = i === first ? "hook" : i === last ? "all" : i === still ? "still" : i === 0 ? "intro" : i === n - 1 ? "end" : i < first ? "verse" : under[i] > -2.5 ? strong[a++ % 4] : soft[b++ % 4];
    // (A breath is short, and the last drop is not.)
    // (Many a song comes out of nothing and goes back there. A remix begins with what can be heard, and ends with its hook.)
    if (under[i] < -11 && name === "intro") return { name, phrases: parts[still].phrases.slice(0, 1) };
    if (under[i] < -11 && name === "end") return { name, phrases: parts[first].phrases.slice(0, 2) };
    if (name === "still" || name === "intro" || name === "end") return { name, phrases: phrases.slice(0, 2) };
    return { name, phrases: name === "all" ? Array.from({ length: Math.max(4, phrases.length) }, (_, k) => phrases[k % phrases.length]) : phrases };
  });
  // (Somewhere on the way it is taken apart, and somewhere it slows down, if there is any way between the drops.)
  const between = scenes.map((s, i) => i).filter((i) => i > first && i < last && i !== still), is = (name) => scenes.some((s) => s.name === name);
  if (between.length && !is("knife")) scenes[between.reduce((a, i) => (under[i] > under[a] ? i : a))].name = "knife";
  if (slows && between.length > 1 && !is("trap") && !is("witch")) scenes[between.filter((i) => scenes[i].name !== "knife").reduce((a, i) => (under[i] < under[a] ? i : a))].name = rand.pick("trap", "witch");
  if (last === n - 1) scenes.push({ name: "end", phrases: scenes[last].phrases.slice(-1) });
  // What comes next winds up out of the end of what was.
  for (const i of [last, first]) {
    const before = scenes[i - 1], next = scenes[i].phrases[0];
    if (!before) { scenes.unshift({ name: "cold", phrases: [next] }); continue; }
    if (before.phrases.length > 1) before.phrases = before.phrases.slice(0, -1);
    scenes.splice(i, 0, { name: "rise", phrases: [next] });
  }
  // (Where there was no room for them on the way, a scene is made for them out of what stands beside it.)
  const where = (name) => scenes.findIndex((s) => s.name === name);
  if (where("knife") < 0) scenes.splice(where("hook") + 1, 0, { name: "knife", phrases: scenes[where("hook")].phrases.slice(-2) });
  if (slows && where("trap") < 0 && where("witch") < 0) scenes.splice(where("still"), 0, { name: rand.pick("trap", "witch"), phrases: scenes[where("still")].phrases.slice(0, 2) });
  return scenes;
}
