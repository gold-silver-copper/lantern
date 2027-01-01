// The words of a program, for eyes only: what colour each has, where things stand, and where marks go in before it is run.
// Nothing here decides what is heard. A text that cannot be marked is run as it is, and only its light is missing.

const TOKEN = /\s+|(\/\/[^\n]*)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(0[bB][01_]+|0[xX][0-9a-fA-F_]+|0[oO][0-7_]+|\d[\d_]*(?:\.[\d_]+)?(?:e-?\d+)?|\.\d+)|(#?[A-Za-z_$][\w$]*)|(=>|===|!==|>>>|<<|>>|\*\*|\.\.\.|&&|\|\||\?\?|\?\.|[<>=!]=|[-+*\/%&|^]=|[-+*\/%(){}[\],.:=;<>!?&|^~])/gy;
const KINDS = [, "note", "string", "number", "word", "mark"];
const SAYS = new Set(["const", "let", "return", "if", "else", "for", "of", "in", "while", "new", "typeof", "function", "yield", "class"]);

/** `{ kind, is, at, end }` one after another; what is between them is left out. */
export function tokens(text) {
  const out = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.length) {
    const at = TOKEN.lastIndex, m = TOKEN.exec(text);
    if (!m) throw new SyntaxError(`cannot read "${text.slice(at, at + 12).split("\n")[0]}"`);
    const k = m.findIndex((x, i) => i && x !== undefined);
    if (k > 0) out.push({ kind: KINDS[k], is: m[0], at, end: at + m[0].length });
  }
  return out;
}

/** A row's words with what they are to an eye: `note`, `string`, `number`, `const` (all that JavaScript itself says), `name` (what is made here), `call`, `word`, `mark`. */
const seen = new Map();
export function words(row) {
  if (seen.has(row)) return seen.get(row);
  let all;
  try {
    all = tokens(row);
    all = all.map((t, i) => (t.kind !== "word" ? t : { ...t, kind: SAYS.has(t.is) ? "const" : ["const", "let"].includes(all[i - 1]?.is) ? "name" : all[i + 1]?.is === "(" ? "call" : "word" }));
  } catch { all = [{ kind: "word", is: row, at: 0, end: row.length }]; }
  seen.set(row, all);
  return all;
}

/** Between which brackets each stands: `pair[i]` is the other one of a bracket. */
function pairs(all) {
  const pair = new Map(), open = [];
  all.forEach((t, i) => {
    if (t.kind !== "mark") return;
    if ("([{".includes(t.is)) open.push(i);
    else if (")]}".includes(t.is)) { const o = open.pop(); if (o === undefined) throw new SyntaxError("a bracket too many"); pair.set(o, i); pair.set(i, o); }
  });
  if (open.length) throw new SyntaxError("a bracket is not shut");
  return pair;
}

/** What goes on after a row has ended: an operator, before or after the break. */
const GOES_ON = new Set("=> === !== >>> << >> ** ... && || ?? ?. <= >= == != += -= *= /= %= &= |= ^= + - * / % ( { [ , . : = < > ? & | ^ ~ !".split(" "));

/**
 * A text with marks in it, and what they mean: `{ code, sites }`. Each site is `{ kind, at, end }`, from where to where it stands in the text, and
 * an `array` has its `parts` (what stands between its commas), a `function` its `inputs`: `{ name, at, end }`, the place where each is first used.
 * In the code `$a(3, [5, 1])` is that array, `$c(4, () => ask(8))` that call, `$f(5, (end) => $v([end], () => …))` that function. No row moves.
 */
export function marked(text, silent = new Set()) {
  const all = tokens(text).filter((t) => t.kind !== "note"), pair = pairs(all), sites = [], put = [];
  const is = (i, x) => all[i]?.is === x && all[i].kind !== "string", row = (i) => { let n = 0; for (let k = text.indexOf("\n"); k >= 0 && k < all[i].at; k = text.indexOf("\n", k + 1)) n++; return n; };
  const site = (kind, a, b, more) => sites.push({ kind, at: all[a].at, end: all[b].end, ...more }) - 1;
  /** `before` goes in where token `a` begins, `after` where `b` ends. */
  const wrap = (a, b, before, after) => { const at = all[a].at, end = all[b].end; put.push({ pos: at, end, open: true, is: before, n: put.length }, { pos: end, end: at, open: false, is: after, n: put.length }); };

  // Functions first: what stands in their brackets is a pattern and no array.
  const patterns = [];
  all.forEach((t, i) => {
    if (!is(i, "=>")) return;
    const last = i - 1, first = is(last, ")") ? pair.get(last) : last;
    patterns.push([first, last]);
    let end;
    if (is(i + 1, "{")) end = pair.get(i + 1);
    else for (end = i + 1; end < all.length; end++) {
      if (pair.has(end) && pair.get(end) > end) { end = pair.get(end); }
      const next = all[end + 1];
      if (!next || (next.kind === "mark" && [",", ")", "]", "}", ";"].includes(next.is))) break;
      if (row(end + 1) > row(end) && !(all[end].kind === "mark" && GOES_ON.has(all[end].is)) && !(next.kind === "mark" && GOES_ON.has(next.is) && next.is !== "(" && next.is !== "[" && next.is !== "{")) break;
    }
    // Its inputs that have a plain name.
    const inputs = [];
    for (let k = first === last ? first : first + 1; k < (first === last ? last + 1 : last); k++) {
      if (pair.has(k) && pair.get(k) > k) { k = pair.get(k); continue; }
      const p = all[k - 1];
      if (all[k].kind === "word" && (first === last || p.is === "(" || p.is === ",")) inputs.push({ name: all[k].is, k });
    }
    const block = is(i + 1, "{");
    for (const x of inputs) { let use = x.k; for (let k = i + 1; k <= end; k++) if (all[k].kind === "word" && all[k].is === x.name && !is(k - 1, ".")) { use = k; break; } Object.assign(x, { at: all[use].at, end: all[use].end }); delete x.k; }
    const id = site("function", first, end, { inputs, body: all[i + 1].at }), names = `[${inputs.map((x) => x.name).join(", ")}]`;
    wrap(first, end, `$f(${id}, `, ")");
    if (block) put.push({ pos: all[i + 1].end, end: Infinity, open: false, is: ` $v(${names});`, n: put.length });
    else { const at = all[i + 1].at; put.push({ pos: at, end: all[end].end + 0.5, open: true, is: `$v(${names}, () => `, n: put.length }, { pos: all[end].end, end: at - 0.5, open: false, is: ")", n: put.length }); }
  });
  const inPattern = (i) => patterns.some(([a, b]) => { if (i < a || i > b) return false; let k = i - 1; while (k >= a && !is(k, "=") && !is(k, ",") && !is(k, "(")) k--; return !is(k, "=") || k < a; });

  all.forEach((t, i) => {
    if (is(i, "[")) {
      const p = all[i - 1], end = pair.get(i);
      const reached = p && (p.kind === "string" || p.kind === "number" || (p.kind === "word" && !SAYS.has(p.is)) || p.is === ")" || p.is === "]" || p.is === "?.") && !(p.kind === "string" && false);
      const names = is(end + 1, "=") || is(end + 1, "of") || ["const", "let"].includes(p?.is) || inPattern(i);
      if (reached || names) return;
      const parts = [];
      let from = i + 1, spread = false;
      for (let k = i + 1; k <= end; k++) {
        if (k === end || is(k, ",")) { if (k > from) { parts.push([all[from].at, all[k - 1].end]); if (is(from, "...")) spread = true; } from = k + 1; }
        else if (pair.has(k) && pair.get(k) > k) k = pair.get(k);
      }
      wrap(i, end, `$a(${site("array", i, end, { parts: spread ? [] : parts })}, `, ")");
    } else if (t.kind === "word" && is(i + 1, ".") && ["at", "speaks"].includes(all[i + 2]?.is) && is(i + 3, "(") && !is(i - 1, ".") && !is(i - 1, "?.")) {
      // (Somebody is listened to: what is heard of him is shown over his name.)
      wrap(i, i, `$h(${site("ear", i, i)}, `, ")");
    } else if (t.kind === "word" && !SAYS.has(t.is) && !silent.has(t.is) && is(i + 1, "(") && !is(i - 1, ".") && !is(i - 1, "?.") && all[i - 1]?.is !== "function" && all[i - 1]?.is !== "new" && !is(pair.get(i + 1) + 1, "=>") && !is(pair.get(i + 1) + 1, "{") && !(is(i - 1, "*") && is(i - 2, "function"))) {
      wrap(i, pair.get(i + 1), `$c(${site("call", i, pair.get(i + 1))}, () => `, ")");
    }
  });

  // (What ends at a place goes before what begins there; of those that begin the widest is first, of those that end the narrowest.)
  put.sort((a, b) => a.pos - b.pos || (a.open !== b.open ? (a.open ? 1 : -1) : b.end - a.end || (a.open ? a.n - b.n : b.n - a.n)));
  let code = "", at = 0;
  for (const x of put) { code += text.slice(at, x.pos) + x.is; at = x.pos; }
  return { code: code + text.slice(at), sites };
}
