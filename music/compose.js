// Writers: each draws many lines from a seed, asks of each what a listener
// would, and keeps the best. They write notation, so that a page can show it.

import { q } from "./time.js";
import { chordAt, hits, notes, riff } from "./phrase.js";

/** The best of so many by how good each is said to be. */
export function best(times, make, good) {
  let [kept, high] = [null, -Infinity];
  for (let i = 0; i < times; i++) {
    const one = make(i);
    const x = good(one);
    if (x > high) [kept, high] = [one, x];
  }
  return kept;
}

/** How far each number is from the one before it. */
export const steps = (d) => d.slice(1).map((x, i) => x - d[i]);

/** Rhythms of a bar in beats; a minus is a rest. */
export const RHYTHMS = {
  broad: [[3, 1], [2, 2], [3 / 2, 1 / 2, 2], [2, 1, 1], [1, 1, 2], [4]],
  sung: [[3 / 2, 1 / 2, 1, 1], [1, 1 / 2, 1 / 2, 2], [1 / 2, 1 / 2, 1, 2], [3 / 2, 3 / 2, 1], [1, 3 / 2, 1 / 2, 1], [-1 / 2, 1 / 2, 1, 2]],
  sparse: [[3 / 2, 1 / 2, 1, -1], [-1, 1, 1, -1], [3 / 4, 3 / 4, 3 / 2, -1], [1 / 2, 1 / 2, -1, 1, -1], [2, -2], [1, -1 / 2, 3 / 2, -1], [-1 / 2, 1 / 2, 1 / 2, 3 / 2, -1]],
  quick: [[1 / 2, 1 / 2, 1 / 2, 1 / 2, 1, 1], [3 / 4, 3 / 4, 1 / 2, 1, 1], [1 / 2, 1 / 4, 1 / 4, 1, 1 / 2, 1 / 2, 1], [3 / 4, 3 / 4, 1 / 2, 3 / 4, 3 / 4, 1 / 2], [1, 1 / 2, 1 / 2, 1 / 2, 1 / 2, 1]],
};

/** Where a tune holds its breath, a few quick notes of the chord. */
export function answers(rand, sung, way, { step = 1 / 4, up = 7 } = {}) {
  const text = [];
  const n = Number(sung.len) / step;
  const held = (at) => sung.events.some((e) => e.at <= at && at < Number(e.at) + Math.min(1, Number(e.dur)));
  let [run, still] = [0, 0];
  const waited = () => { if (still) text.push(`-:${q(still)}`); still = 0; };
  for (let i = 0; i < n; i++) {
    const at = i * step;
    if (i && at % 4 === 0) { waited(); text.push("|"); }
    if (held(at) || (run === 0 && !rand.chance(0.5))) { still += step; run = 0; continue; }
    waited();
    const chord = chordAt(way, at);
    text.push(`${chord[(run * 2) % chord.length] + up}:${q(step)}`);
    run = (run + 1) % 6;
  }
  waited();
  return notes(text.join(" "));
}

/** Eight bars of a machine's hats: eighths, holes, and rolls where a line turns over. */
export function hats(rand, { busy = 0.4, triplet = 0 } = {}) {
  const bar = (turns) => {
    let text = "";
    for (let i = 0; i < 16; i++) {
      const late = i >= 12;
      if (i % 2 === 0) text += rand.chance((turns && late ? 0.55 : 0.1) * (0.5 + busy)) ? rand.pick("2", "3", "3", "4", "6") : i % 8 === 0 ? "X" : rand.chance(0.06) ? "-" : "x";
      else text += rand.chance(busy * 0.5) ? "o" : "-";
    }
    return text;
  };
  if (rand.chance(triplet)) return hits({ hat: rand.pick("x--x--x--x--x-x-", "x--x--x-x--x--3-", "x-x--x-x--x-x--3") });
  const [a, b] = [bar(false), bar(true)];
  return hits({ hat: `${a} ${b} ${a} ${bar(true)}` });
}

/** Two bars, twice, of an 808 that leaves the clap alone; `!` is the kick's too. */
export function low808(rand, { busy = 0.4, slide = 0.4 } = {}) {
  const bar = (turns) => {
    const at = best(12, () => [0, ...[3, 5, 6, 7, 10, 11, 12, 14].filter((i) => rand.chance(i === 6 || i === 10 ? busy + 0.2 : busy * 0.55))],
      (x) => -Math.abs(x.length - (2.6 + 2 * busy)) + (x.includes(10) || x.includes(6) ? 1 : 0) - x.filter((y, i) => x[i + 1] - y === 1).length);
    return at.map((from, i) => {
      const long = ((at[i + 1] ?? 16) - from) / 4;
      const last = i === at.length - 1;
      const note = last && turns ? rand.pick("^1'", "^5,", "^3", "^1'") : i && rand.chance(0.18) ? rand.pick("^1'", "^7,") : "^1";
      const end = last && turns && rand.chance(0.6) ? `>${rand.pick(-12, -7, -5)}` : long >= 0.5 && i + 1 < at.length && rand.chance(slide * 0.5) ? "~" : "";
      return `${note}:${q(long)}${i === 0 || rand.chance(0.6) ? "!" : ""}${end}`;
    }).join(" ");
  };
  const [a, b] = [bar(false), bar(true)];
  return notes(`${a} | ${b} | ${a} | ${bar(true)}`);
}

/** Rhythms of a bar of three. */
export const IN_THREE = {
  broad: [[2, 1], [3], [3 / 2, 1 / 2, 1], [1, 2], [1, 1, 1]],
  sung: [[1, 1 / 2, 1 / 2, 1], [3 / 2, 1 / 2, 1], [1, 1, 1], [2, 1 / 2, 1 / 2], [1 / 2, 1 / 2, 1, 1], [2, 1]],
  quick: [[1 / 2, 1 / 2, 1 / 2, 1 / 2, 1], [1, 1 / 2, 1 / 2, 1 / 2, 1 / 2], [3 / 4, 1 / 4, 1, 1], [1 / 2, 1 / 2, 1 / 2, 1 / 2, 1 / 2, 1 / 2]],
};

/** What a riff's hand does in so many sixteenths. */
const HANDS = {
  1: ["0", "x"], 2: ["0.", "0-", "xx", "0x"], 3: ["0--", "0.x", "0x.", "0-.", "xx0"], 4: ["0---", "0-x.", "0..x", "0.xx", "0--."], 5: ["0----", "0--x.", "0-..x", "xx0--"],
};
/**
 * A riff of four bars: a cell in a length of its own (`long` sixteenths) leans
 * across three of them and is cut off by the fourth. `air` is how much of it is silence.
 */
export function riffs(rand, { long = rand.pick(5, 6, 7, 9, 10, 11, 13), air = 0.3, high = [1, 3, 6, 7, 8], turns } = {}) {
  const cell = () => {
    let text = "";
    while (text.length < long) {
      const n = Math.min(long - text.length, rand.pick(2, 3, 3, 4, 5));
      const hand = rand.pick(HANDS[n]);
      text += rand.chance(air) && text.length ? ".".repeat(n) : hand;
    }
    // One place in it is not the open string.
    const at = [...text].map((c, i) => (c === "0" ? i : -1)).filter((i) => i > 1);
    if (at.length) { const i = rand.pick(at); text = text.slice(0, i) + rand.pick(high).toString(24) + text.slice(i + 1); }
    return text;
  };
  const one = best(24, cell, (t) => {
    const struck = [...t].filter((c) => !"-.".includes(c)).length / t.length, still = [...t].filter((c) => c === ".").length / t.length;
    return -4 * Math.abs(struck - 0.45) - 4 * Math.abs(still - air) + (t[0] === "0" ? 1 : 0) + (/^0-/.test(t) ? 0.4 : 0);
  });
  const three = one.repeat(Math.ceil(48 / long)).slice(0, 48);
  const end = turns ?? rand.pick("0---..1-0---....", "0-.0-.0-.0-.6---", "8-----7-....0---", "0...0...xx0-v---", "0-------....s---", "3---1---0-------");
  return riff(`${three.replace(/(.{16})/g, "$1 ")}${end}`);
}

/** A stroke is as long as a stroke, whatever it goes with. */
const STROKE = q(1 / 4);
/** The feet of a riff: a kick wherever the low string is struck. */
export const stomped = (line) => line.map(({ at, src, degree, semis = 0, vel }) => (degree === undefined || semis > 12 ? null : { at, dur: STROKE, src, hit: "kick", vel: Math.max(0.6, vel) }));
/** The kick strikes where a bass is struck hard. */
export const kicked = (line) => line.filter((e) => e.hard).map(({ at, src }) => ({ at, dur: STROKE, src, hit: "kick", vel: 0.95 }));
