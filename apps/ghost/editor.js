// How one text becomes the next, as somebody does it at a keyboard: which rows go, which come, where his cursor is and how much he
// has typed. All of it follows from the frame alone, so a place that is gone to looks as it would have.

import { read, tokens } from "./code.js";

/** Rows of two texts laid over each other: `{ text, was, is }`, the number it has in the one before and in the one after, or -1. */
function laid(a, b) {
  const n = a.length, m = b.length, best = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) best[i][j] = a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const out = [];
  for (let i = 0, j = 0; i < n || j < m;) {
    if (i < n && j < m && a[i] === b[j]) out.push({ text: a[i], was: i++, is: j++ });
    else if (i < n && (j === m || best[i + 1][j] >= best[i][j + 1])) out.push({ text: a[i], was: i++, is: -1 });
    else out.push({ text: b[j], was: -1, is: j++ });
  }
  return out;
}
/** What a row was and is, but for the two slashes that put it to sleep. */
const bare = (x) => x.replace(/^(\/\/|  )(?=[ .])/, "");

/** An edit: its rows and what is done to them in turn, `acts`, each with where it begins and ends on the way from 0 to 1. `long`: the seconds it would take a good typist. */
export function edit(before, after, { paste = false } = {}) {
  const all = laid(before.split("\n"), after.split("\n")), rows = [], acts = [];
  let group = 0;
  for (let i = 0; i < all.length;) {
    group++;
    if (all[i].was >= 0 && all[i].is >= 0) { rows.push({ ...all[i++], kind: "same" }); continue; }
    const old = [], come = [];
    for (; i < all.length && (all[i].was < 0 || all[i].is < 0); i++) (all[i].is < 0 ? old : come).push(all[i]);
    // Rows that only fall asleep or wake stay where they are.
    const twins = old.map((o) => { const k = come.findIndex((c) => !c.taken && bare(c.text) === bare(o.text)); if (k < 0) return null; come[k].taken = true; return come[k]; });
    let left = come.filter((c) => !c.taken);
    old.forEach((o, k) => {
      const twin = twins[k];
      if (twin) { left.filter((c) => c.is < twin.is).forEach(fresh); left = left.filter((c) => c.is > twin.is); rows.push({ text: o.text, next: twin.text, was: o.was, is: twin.is, kind: "turned" }); acts.push({ row: rows.length - 1, group, does: "turns", cost: 5 }); }
      else { rows.push({ ...o, kind: "old" }); acts.push({ row: rows.length - 1, group, does: "strikes", cost: 5 }); }
    });
    left.forEach(fresh);
    function fresh(c) {
      // (What the row it takes the place of has already is not typed again.)
      const from = rows.at(-1)?.kind === "old" ? rows.at(-1).text : "";
      let a = 0, z = 0;
      while (a < c.text.length && from[a] === c.text[a]) a++;
      while (z < c.text.length - a && z < from.length - a && from.at(-1 - z) === c.text.at(-1 - z)) z++;
      rows.push({ ...c, kind: "new", from: a, to: c.text.length - z });
      if (from) Object.assign(rows.at(-2), { from: a, to: from.length - z });
      acts.push({ row: rows.length - 1, group, does: "types", cost: 4 + Math.max(1, c.text.length - z - a) });
    }
  }
  // (A row stands large from when he comes to it until what takes its place is there.)
  for (const x of acts) x.last = x.does === "strikes" ? acts.findLastIndex((y) => y.group === x.group) : acts.indexOf(x);
  const cost = acts.reduce((s, x) => s + x.cost, 0) || 1;
  let at = 0;
  for (const x of acts) { x.from = at / cost; at += x.cost; x.to = at / cost; }
  for (const x of acts) x.leaves = acts[x.last].to;
  return { rows, acts, long: paste ? 1.4 : Math.min(6, 0.5 + cost * 0.036), paste };
}

/** A text with its places: `row(at)`, the literals of each voice, and its words by rows. */
export function placed(text) {
  const begins = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") begins.push(i + 1);
  const row = (at) => { let a = 0, b = begins.length; while (b - a > 1) { const m = (a + b) >> 1; if (begins[m] <= at) a = m; else b = m; } return a; };
  const { names } = read(text), voices = {};
  for (const [name, x] of names) if (x?.chain) voices[name] = x.chain.filter((y) => y.text !== undefined);
  const heads = {};
  for (const m of text.matchAll(/^const (\w+) = /gm)) heads[m[1]] = row(m.index);
  return { text, begins, row, voices, heads, names };
}

/** A row's words with what they are to the eye. */
const seen = new Map();
export function words(text) {
  if (seen.has(text)) return seen.get(text);
  const out = [];
  if (/^\/\//.test(text)) out.push({ at: 0, is: text, kind: "note" });
  else if (/^\s+[^.\s]/.test(text)) out.push({ at: 0, is: text, kind: "text" });
  else if ((text.match(/`/g) ?? []).length & 1) {
    // (A row inside of a literal, or one that begins or ends it.)
    const tick = text.indexOf("`"), opens = /`[^`]*$/.test(text) && /[\w]`/.test(text);
    if (opens) out.push(...plain(text.slice(0, tick), 0), { at: tick, is: text.slice(tick), kind: "text" });
    else out.push({ at: 0, is: text, kind: "text" });
  } else out.push(...plain(text, 0));
  seen.set(text, out);
  return out;
}
function plain(text) {
  let all;
  try { all = tokens(text); } catch { return [{ at: 0, is: text, kind: "mark" }]; }
  return all.map((t, i) => (t.kind !== "word" ? t : { ...t, kind: t.is === "const" ? "const" : all[i - 1]?.is === "const" ? "name" : all[i + 1]?.is === "(" || all[i + 1]?.kind === "text" ? "call" : "word" }));
}
