// The code a song is on the screen: a small part of JavaScript, read here and nowhere else. What plays is made from this text
// and from nothing beside it, so an edit that is seen is an edit that is heard.
//
//   const hook = bell("dark")
//     .plays`5:3/2 6:1/2 5:2 | 3:1 2:1 1:2`
//   //.echo(-6)
//
// A row that begins with `//` is asleep.

const TOKEN = /\s+|(\/\/[^\n]*)|(`[^`]*`)|("[^"]*")|(\d+(?:\.\d+)?|\.\d+)|([A-Za-z_$][\w$]*)|([-+*/(){}[\],.:=;])/gy;
const KINDS = [, "note", "text", "string", "number", "word", "mark"];

/** A text's words: `{ kind, is, at }`; what is between them is left out. */
export function tokens(text) {
  const out = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.length) {
    const at = TOKEN.lastIndex, m = TOKEN.exec(text);
    if (!m) throw new SyntaxError(`cannot read "${text.slice(at, at + 12)}" on line ${text.slice(0, at).split("\n").length}`);
    const k = m.findIndex((x, i) => i && x !== undefined);
    if (k > 0) out.push({ kind: KINDS[k], is: m[0], at });
  }
  return out;
}

/** `{ names, loose }`: what each `const` is, and what stands alone. A call is `{ who, args, text, at, chain }`, with `text` what its backticks hold and `at` where that begins. */
export function read(text) {
  const all = tokens(text).filter((t) => t.kind !== "note"), names = new Map(), loose = [];
  let i = 0;
  const is = (x) => all[i]?.is === x && all[i].kind !== "string", takes = (x) => is(x) && ++i > 0;
  const wants = (x) => { if (!takes(x)) throw new SyntaxError(`"${x}" is missing before "${all[i]?.is ?? "the end"}" on line ${text.slice(0, all[i]?.at).split("\n").length}`); };
  const list = (end, one) => { const out = []; while (!takes(end)) { out.push(one()); if (!is(end)) wants(","); } return out; };
  /** What follows a name: its brackets or its backticks. */
  const called = (who) => {
    if (all[i]?.kind === "text") { const t = all[i++]; return { who, text: t.is.slice(1, -1), at: t.at + 1 }; }
    wants("(");
    return { who, args: list(")", sum) };
  };
  const word = () => { const t = all[i++]; if (t?.kind !== "word") throw new SyntaxError(`a name is missing at "${t?.is ?? "the end"}"`); return t.is; };
  const one = () => {
    if (takes("-")) return -one();
    if (takes("(")) { const x = sum(); wants(")"); return x; }
    if (takes("[")) return list("]", sum);
    if (takes("{")) return Object.fromEntries(list("}", () => { const name = word(); wants(":"); return [name, sum()]; }));
    const t = all[i++];
    if (t?.kind === "number") return Number(t.is);
    if (t?.kind === "string") return t.is.slice(1, -1);
    if (t?.kind !== "word") throw new SyntaxError(`cannot read "${t?.is ?? "the end"}"`);
    if (t.is === "true" || t.is === "false") return t.is === "true";
    if (!is("(") && all[i]?.kind !== "text") { if (!names.has(t.is)) throw new ReferenceError(`nothing is called ${t.is}`); return names.get(t.is); }
    const it = { ...called(t.is), chain: [] };
    while (takes(".")) it.chain.push(called(word()));
    return it;
  };
  const times = () => { let x = one(); for (;;) if (takes("*")) x *= one(); else if (takes("/")) x /= one(); else return x; };
  const sum = () => { let x = times(); for (;;) if (takes("+")) x += times(); else if (takes("-")) x -= times(); else return x; };
  while (i < all.length) {
    if (takes(";")) continue;
    if (takes("const")) do { const name = word(); wants("="); names.set(name, sum()); } while (takes(","));
    else loose.push(sum());
  }
  return { names, loose };
}

// ---- Editing it ----

/** The widest what stands between backticks may be. */
const WIDE = 38;
/** A literal in rows that end on a bar, or between groups of strokes, each under the first. */
function laid(text, under) {
  const words = text.trim().split(/\s+/), bars = [[]];
  for (const w of words) if (w === "|") bars.push([]); else bars.at(-1).push(w);
  const parts = bars.map((b, i) => b.join(" ") + (i < bars.length - 1 ? " |" : "")), rows = [];
  for (const p of parts) {
    if (rows.length && rows.at(-1).length + 1 + p.length <= WIDE) { rows[rows.length - 1] += ` ${p}`; continue; }
    let row = "";
    for (const w of p.split(" ")) if (row && row.length + 1 + w.length > WIDE) { rows.push(row); row = w; } else row += (row && " ") + w;
    rows.push(row);
  }
  return rows.join("\n" + " ".repeat(under));
}

/** A text as things that can be edited: `{ name, head, rows: [{ who, body, off }] }`, or `{ raw }`. A body stands in backticks, or is brackets. */
function things(source) {
  const out = [];
  for (const row of source.replace(/^\n+|\s+$/g, "").split("\n")) {
    const named = /^const (\w+) = (.*)$/.exec(row), chained = /^(  |\/\/)\.(\w+)(.*)$/.exec(row);
    if (named) out.push({ name: named[1], head: named[2], rows: [] });
    else if (chained) out.at(-1).rows.push({ who: chained[2], body: chained[3], off: chained[1] === "//" });
    else if (/^(  |\/\/)\s/.test(row) && out.at(-1)?.rows?.length) out.at(-1).rows.at(-1).body += ` ${row.slice(2).trim()}`;
    else out.push({ raw: row });
  }
  return out;
}
const ticked = (body, under) => (body[0] === "`" ? `\`${laid(body.slice(1, -1), under)}\`` : body);
const printed = (all) => all.map((x) => {
  if (x.raw !== undefined) return x.raw;
  const head = `const ${x.name} = `, tag = /^(\w+)(`.*)$/s.exec(x.head);
  return [head + (tag ? tag[1] + ticked(tag[2], head.length + tag[1].length + 1) : x.head), ...x.rows.map(({ who, body, off }) => {
    const row = `  .${who}${ticked(body, who.length + 4)}`;
    return off ? row.replace(/^  /gm, "//") : row;
  })].join("\n");
}).join("\n");

/**
 * One edit done to those things. `+hook beat.hat` wakes, `-hook` puts to sleep; `hook.plays: 5:2 3:2` says what stands in its backticks,
 * `hook.echo: (-6)` in its brackets, `hook.then+: ...` adds one more; `~hook.echo` takes it out; `hook = flute()` is who plays, `way: i | VI` the chords;
 * `hush(2)` is there until the next edit; what begins with `const` is written at the end.
 */
function edited(all, op) {
  const thing = (name) => all.find((x) => x.name === name) ?? (() => { throw new ReferenceError(`the edit "${op}" is of ${name}, which is not there`); })();
  let m;
  if (/^[+-]/.test(op)) for (const to of op.slice(1).trim().split(/\s+/)) {
    const [name, who] = to.split("."), rows = thing(name).rows.filter((r) => !who || r.who === who);
    if (!rows.length) throw new ReferenceError(`the edit "${op}" finds no ${to}`);
    for (const r of rows) r.off = op[0] === "-";
  } else if ((m = /^~(\w+)(?:\.(\w+))?$/.exec(op))) {
    if (m[2]) { const x = thing(m[1]), left = x.rows.filter((r) => r.who !== m[2]); if (left.length === x.rows.length) throw new ReferenceError(`the edit "${op}" finds nothing`); x.rows = left; }
    else { const i = all.indexOf(thing(m[1])), more = all[i - 1]?.raw === "" ? 1 : 0; all.splice(i - more, 1 + more); }
  } else if (op.startsWith("hush(")) all.push({ raw: op, brief: true });
  else if (op.startsWith("const ")) all.push({ raw: "" }, ...things(op));
  else if ((m = /^(\w+)\.(\w+)(\+?):\s*(.*)$/s.exec(op))) {
    const [, name, who, more, said] = m, { rows } = thing(name), row = !more && rows.find((r) => r.who === who), body = said[0] === "(" ? said : `\`${said}\``;
    if (row) Object.assign(row, { body, off: false });
    // (Notes and strokes stand over what is done to them.)
    else { const last = rows.findLastIndex((r) => r.body[0] === "`"); rows.splice(body[0] === "`" ? last + 1 : rows.length, 0, { who, body, off: false }); }
  } else if ((m = /^(\w+) = (.*)$/s.exec(op))) thing(m[1]).head = m[2];
  else if ((m = /^(\w+):\s*(.*)$/s.exec(op))) { const x = thing(m[1]); x.head = `${/^\w+/.exec(x.head)[0]}\`${m[2]}\``; }
  else throw new SyntaxError(`no edit is written "${op}"`);
}

/** A program and what is done to it, `[bars, "why", ...edits]` one after another: the whole text after each. A `!` before the why says that it is thrown in at once, and that all begin anew there. */
export function history(source, edits) {
  let all = things(source);
  return edits.map(([bars, why, ...ops]) => {
    all = all.filter((x) => !x.brief).map((x) => (x.rows ? { ...x, rows: x.rows.map((r) => ({ ...r })) } : x));
    for (const op of ops) edited(all, op);
    return { bars, why: why.replace(/^! */, ""), drop: why[0] === "!", text: printed(all) };
  });
}
