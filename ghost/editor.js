// How one text becomes the next, as somebody does it at a keyboard: which rows go, which come, where his cursor is and how much he
// has typed. All of it follows from the frame alone, so a place that is gone to looks as it would have.

/** Rows of two texts laid over each other: `{ text, was, is }`, the number it has in the one before and in the one after, or -1. */
export function laid(a, b) {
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
/** An edit: its rows and what is done to them in turn, `acts`, each with where it begins and ends on the way from 0 to 1. `long`: the seconds it would take a good typist. */
export function edit(before, after, { paste = false } = {}) {
  const all = laid(before.split("\n"), after.split("\n")), rows = [], acts = [];
  let group = 0;
  for (let i = 0; i < all.length;) {
    group++;
    if (all[i].was >= 0 && all[i].is >= 0) { rows.push({ ...all[i++], kind: "same" }); continue; }
    const old = [], come = [];
    for (; i < all.length && (all[i].was < 0 || all[i].is < 0); i++) (all[i].is < 0 ? old : come).push(all[i]);
    for (const o of old) { rows.push({ ...o, kind: "old" }); acts.push({ row: rows.length - 1, group, does: "strikes", cost: 5 }); }
    come.forEach(fresh);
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

/** A text with its places: where each row begins, the row and column of a place, and the row in which each thing is made. */
export function placed(text) {
  const begins = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") begins.push(i + 1);
  const row = (at) => { let a = 0, b = begins.length; while (b - a > 1) { const m = (a + b) >> 1; if (begins[m] <= at) a = m; else b = m; } return a; };
  const heads = {};
  for (const m of text.matchAll(/^const (\w+) = /gm)) heads[m[1]] = row(m.index);
  /** What stands from one place to another as pieces of rows, `{ row, col, n }`, what is empty before a row left out. */
  const pieces = (a, b) => {
    const out = [];
    for (let r = row(a); r < begins.length && begins[r] < b; r++) {
      const end = Math.min(b, (begins[r + 1] ?? text.length + 1) - 1), from = Math.max(a, begins[r] + (/^\s*/.exec(text.slice(begins[r], end))?.[0].length ?? 0));
      if (end > from) out.push({ row: r, col: from - begins[r], n: end - from });
    }
    return out;
  };
  return { text, begins, row, heads, pieces, heat: Number(/^const heat = ([\d.]+)/m.exec(text)?.[1] ?? 0.7) };
}
