// The words of a program, for eyes only: what colour each has, where things stand, and where marks go in before it is run.
// Nothing here decides what is heard. A text that cannot be marked is run as it is, and only its light is missing.

const TOKEN = /\s+|(\/\/[^\n]*|\/\*[^]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(0[bB][01_]+n?|0[xX][0-9a-fA-F_]+n?|0[oO][0-7_]+n?|\d[\d_]*(?:\.[\d_]*)?(?:e[-+]?\d+)?n?|\.\d+)|(#?[A-Za-z_$][\w$]*)|(=>|===|!==|>>>=|\*\*=|<<=|>>=|&&=|\|\|=|\?\?=|>>>|<<|>>|\*\*|\.\.\.|&&|\|\||\?\?|\?\.(?!\d)|\+\+|--|[<>=!]=|[-+*\/%&|^]=|[-+*\/%(){}[\],.:=;<>!?&|^~])/gy;
const PATTERN = /\/(?:[^\/\\[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[a-z]*/y;
const KINDS = [, "note", "string", "number", "word", "mark"];
const SAYS = new Set(["const", "let", "return", "if", "else", "for", "of", "in", "while", "new", "typeof", "function", "yield", "class", "extends", "static", "break", "continue", "switch", "case", "default", "do", "try", "catch", "finally", "throw", "void", "delete", "instanceof", "var"]);
/** Words behind which something begins, and no thing has ended. */
const BEGINS = new Set(["return", "if", "else", "for", "of", "in", "while", "new", "typeof", "yield", "case", "do", "throw", "void", "delete", "instanceof", "extends", "const", "let", "var", "default", "static"]);

/** Where a template that begins at `at` is over, whatever stands in its `${}`. */
function template(text, at) {
  for (let i = at + 1; i < text.length; i++) {
    if (text[i] === "\\") i++;
    else if (text[i] === "`") return i + 1;
    else if (text[i] === "$" && text[i + 1] === "{") { let deep = 1; for (i += 2; i < text.length && deep; i++) { if (text[i] === "`") i = template(text, i) - 1; else if (text[i] === "{") deep++; else if (text[i] === "}") deep--; } i--; }
  }
  throw new SyntaxError("a template is not shut");
}
/** `{ kind, is, at, end }` one after another; what is between them is left out. */
export function tokens(text) {
  const out = [];
  let last = null;
  const put = (kind, at, end) => { const t = { kind, is: text.slice(at, end), at, end }; out.push(t); if (kind !== "note") { t.reached = last?.is === "." || last?.is === "?."; last = t; } };
  for (let at = 0; at < text.length;) {
    if (text[at] === "`") { const end = template(text, at); put("string", at, end); at = end; continue; }
    // (A stroke divides what has ended; where nothing has it begins a pattern.)
    if (text[at] === "/" && !"/*".includes(text[at + 1]) && !(last && (last.kind === "string" || last.kind === "number" || (last.kind === "word" && (last.reached || !BEGINS.has(last.is))) || [")", "]", "}"].includes(last.is)))) { PATTERN.lastIndex = at; if (PATTERN.exec(text)) { put("string", at, PATTERN.lastIndex); at = PATTERN.lastIndex; continue; } }
    TOKEN.lastIndex = at;
    const m = TOKEN.exec(text);
    if (!m) throw new SyntaxError(`cannot read "${text.slice(at, at + 12).split("\n")[0]}"`);
    const k = m.findIndex((x, i) => i && x !== undefined);
    if (k > 0) put(KINDS[k], at, at + m[0].length);
    at += m[0].length;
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
const GOES_ON = new Set("=> === !== >>> << >> ** ... && || ?? ?. <= >= == != += -= *= /= %= &= |= ^= **= <<= >>= >>>= &&= ||= ??= + - * / % ( { [ , . : = < > ? & | ^ ~ !".split(" "));

/** A text as it has to be known before anything is done to it: its tokens, which brackets belong together, where an expression ends, and which brackets are patterns: names for what is given, and no lists. */
function known(text) {
  const all = tokens(text).filter((t) => t.kind !== "note"), pair = pairs(all), names = new Set(), is = (i, x) => all[i]?.is === x && all[i].kind !== "string", mark = (i, ...x) => all[i]?.kind === "mark" && x.includes(all[i].is), word = (i) => all[i]?.kind === "word";
  const line = []; let n = 0, from = 0; for (const t of all) { for (let k = text.indexOf("\n", from); k >= 0 && k < t.at; k = text.indexOf("\n", k + 1)) { n++; from = k + 1; } line.push(n); }
  /** The last token of the expression that begins at `i`. */
  const ended = (i) => {
    for (let end = i; end < all.length; end++) {
      if (pair.get(end) > end) end = pair.get(end);
      const next = all[end + 1];
      if (!next || mark(end + 1, ",", ")", "]", "}", ";")) return end;
      if (line[end + 1] > line[end] && !(all[end].kind === "mark" && GOES_ON.has(all[end].is)) && !(next.kind === "mark" && GOES_ON.has(next.is) && !mark(end + 1, "(", "[", "{"))) return end;
    }
    return all.length - 1;
  };
  /** A name or a pattern at `i`, with what it is if nothing is given: how far it goes. What it names goes into `into`. */
  const taken = (i, into = []) => {
    if (is(i, "...")) i++;
    if (mark(i, "[", "{")) {
      const end = pair.get(i), list = is(i, "[");
      names.add(i);
      for (let k = i + 1; k < end; k++) {
        if (is(k, ",")) continue;
        // (`{ key: name }`: the key names nothing, and one that is reckoned is an expression.)
        if (!list && !is(k, "...")) { const key = is(k, "[") ? pair.get(k) : k; if (is(k, "[")) names.add(k); if (is(key + 1, ":")) k = key + 2; }
        k = taken(k, into);
      }
      i = end;
    } else if (word(i)) into.push(all[i].is);
    return is(i + 1, "=") ? ended(i + 2) : i;
  };
  const inputs = (open) => { const out = []; for (let k = open + 1; k < pair.get(open); k++) if (!is(k, ",")) k = taken(k, out); return out; };
  /** What is declared from a `const`, `let` or `var` at `i` on: `{ end, names }`. */
  const declared = (i) => { const into = []; let end = i; for (let k = i + 1; ; k = end + 2) { end = taken(k, into); if (!is(end + 1, ",")) return { end, names: into }; } };
  /** Whether what stands before `i` has ended, so that a bracket there reaches into it. */
  const reaches = (i) => { const p = all[i - 1]; return !!p && (p.kind === "string" || p.kind === "number" || (p.kind === "word" && (p.reached || !BEGINS.has(p.is))) || mark(i - 1, ")", "]", "?.")); };
  /** Whether brackets at `i` are the inputs of a function or a method, or what is caught: a body follows, and no `if` stands before. */
  const takes = (i) => is(i, "(") && is(pair.get(i) + 1, "{") && !(word(i - 1) && !all[i - 1].reached && ["if", "for", "while", "switch", "with"].includes(all[i - 1].is)) && (word(i - 1) || mark(i - 1, "]", "*") || all[i - 1]?.kind === "string" || all[i - 1]?.kind === "number");
  all.forEach((t, i) => {
    if (word(i) && !t.reached && ["const", "let", "var"].includes(t.is)) declared(i);
    else if (is(i, "=>") && is(i - 1, ")")) inputs(pair.get(i - 1));
    else if (takes(i)) inputs(i);
    else if (mark(i, "[", "{") && !reaches(i) && (is(pair.get(i) + 1, "=") || (is(i - 1, "(") && is(pair.get(i) + 1, "of")))) taken(i);
    // (`{ [key]: 1 }` and `[key]() {}`: no list either.)
    else if (is(i, "[") && ((mark(i - 1, "{", ",") && is(pair.get(i) + 1, ":")) || takes(pair.get(i) + 1))) names.add(i);
  });
  return { all, pair, is, mark, word, ended, declared, reaches, names };
}

/** What a program says at its top: `{ at, end, is, names }` for each `const`, `let`, `var`, `function` and `class` that begins a row. */
export function tops(text) {
  const { all, is, declared } = known(text);
  return all.flatMap((t, i) => {
    if (t.kind !== "word" || (t.at && text[t.at - 1] !== "\n")) return [];
    if (["const", "let", "var"].includes(t.is)) { const { end, names } = declared(i); return [{ is: t.is, at: t.at, end: all[end].end, names }]; }
    if (["function", "class"].includes(t.is)) { const k = is(i + 1, "*") ? i + 2 : i + 1; return [{ is: t.is, at: t.at, end: all[k].at, names: [all[k].is] }]; }
    return [];
  });
}

/**
 * A text with marks in it, and what they mean: `{ code, sites }`. Each site is `{ kind, at, end }`, from where to where it stands in the text, and
 * an `array` has its `parts` (what stands between its commas), a `function` its `inputs`: `{ name, at, end }`, the place where each is first used.
 * In the code `$a(3, [5, 1])` is that array, `$c(4, () => ask(8))` that call, `$f(5, (end) => $v([end], () => …))` that function. No row moves.
 */
export function marked(text, silent = new Set()) {
  const { all, pair, is, ended, reaches, names: patterns } = known(text), sites = [], put = [];
  const site = (kind, a, b, more) => sites.push({ kind, at: all[a].at, end: all[b].end, ...more }) - 1;
  /** `before` goes in where token `a` begins, `after` where `b` ends. */
  const wrap = (a, b, before, after) => { const at = all[a].at, end = all[b].end; put.push({ pos: at, end, open: true, is: before, n: put.length }, { pos: end, end: at, open: false, is: after, n: put.length }); };

  all.forEach((t, i) => {
    if (!is(i, "=>")) return;
    const last = i - 1, first = is(last, ")") ? pair.get(last) : last;
    const end = is(i + 1, "{") ? pair.get(i + 1) : ended(i + 1);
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
  all.forEach((t, i) => {
    if (is(i, "[")) {
      const end = pair.get(i);
      if (patterns.has(i) || reaches(i)) return;
      const parts = [];
      let from = i + 1, spread = false;
      for (let k = i + 1; k <= end; k++) {
        if (k === end || is(k, ",")) { if (k > from) { parts.push([all[from].at, all[k - 1].end]); if (is(from, "...")) spread = true; } from = k + 1; }
        else if (pair.has(k) && pair.get(k) > k) k = pair.get(k);
      }
      wrap(i, end, `$a(${site("array", i, end, { parts: spread ? [] : parts })}, `, ")");
    } else if (t.is === "song" && t.kind === "word" && !t.reached && is(i + 1, ".") && all[i + 2]?.kind === "word" && is(i + 3, "(")) {
      // (A place in somebody's own song is a call like any other.)
      wrap(i, pair.get(i + 3), `$c(${site("call", i, pair.get(i + 3))}, () => `, ")");
    } else if (t.kind === "word" && is(i + 1, ".") && ["at", "speaks"].includes(all[i + 2]?.is) && is(i + 3, "(") && !t.reached) {
      // (Somebody is listened to: what is heard of him is shown over his name.)
      wrap(i, i, `$h(${site("ear", i, i)}, `, ")");
    } else if (t.kind === "word" && !t.reached && !SAYS.has(t.is) && !["super", "import", "async"].includes(t.is) && !silent.has(t.is) && is(i + 1, "(") && !["function", "new", "get", "set", "#"].includes(all[i - 1]?.is) && !is(pair.get(i + 1) + 1, "=>") && !is(pair.get(i + 1) + 1, "{") && !(is(i - 1, "*") && is(i - 2, "function"))) {
      // (One that waits for what it is given, `f(yield x)`, cannot be wrapped: nobody yields out of another function.)
      if (all.slice(i, pair.get(i + 1)).some((x) => x.kind === "word" && x.is === "yield")) return;
      wrap(i, pair.get(i + 1), `$c(${site("call", i, pair.get(i + 1))}, () => `, ")");
    }
  });

  // (What ends at a place goes before what begins there; of those that begin the widest is first, of those that end the narrowest.)
  put.sort((a, b) => a.pos - b.pos || (a.open !== b.open ? (a.open ? 1 : -1) : b.end - a.end || (a.open ? a.n - b.n : b.n - a.n)));
  let code = "", at = 0;
  for (const x of put) { code += text.slice(at, x.pos) + x.is; at = x.pos; }
  return { code: code + text.slice(at), sites };
}
