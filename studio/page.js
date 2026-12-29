// A section of a song written out as code: who plays, and the very lines they
// play, whatever wrote them. Every character that can sound knows its place.

/** Whether a text is strokes, a character each. */
const strokes = (t) => /^[xXo2-8\-| ]+$/.test(t) && !/:/.test(t);
const tab = (t) => /^[0-9a-nxXvs.\-| ]+$/.test(t) && !/:/.test(t);
const roman = (t) => /^[\sivIV0-9|sus]+$/.test(t) && /[iv]/i.test(t);

/** A text in rows of a few bars, each with where it begins in the text. */
function rows(text, wide) {
  const out = [];
  let from = 0;
  while (from < text.length) {
    let to = text.length;
    if (to - from > wide) {
      const near = text.slice(from, from + wide);
      const bar = near.lastIndexOf("|"), gap = near.lastIndexOf(" ");
      to = from + (bar > wide * 0.4 ? bar + 1 : gap > 0 ? gap + 1 : wide);
    }
    const piece = text.slice(from, to);
    const lead = piece.length - piece.trimStart().length;
    if (piece.trim()) out.push({ text: piece.trim(), from: from + lead });
    from = to;
  }
  return out;
}

/**
 * The page of section `i`: `{ lines, places }`. A line is pieces of text, each
 * with a kind (`word`, `say`, `name`, `aside` or none) and maybe a player; a
 * place, by player, drum, text and character, is where on the page it stands.
 */
export function page(score, i, wide = 66) {
  const section = score.sections[i];
  const [from, to] = [section.bar * score.perBar - 480, (section.bar + section.bars) * score.perBar - 480];
  const by = new Map();
  for (const [f, , t, , , p, what] of score.lit) {
    if (f < from || f >= to) continue;
    if (!by.has(p)) by.set(p, new Map());
    const own = by.get(p);
    if (!own.has(what)) own.set(what, []);
    if (!own.get(what).includes(t)) own.get(what).push(t);
  }
  const lines = [], places = new Map();
  let line = [];
  let col = 0;
  const put = (text, kind = "", p = -1) => { line.push({ text, kind, p, col }); col += text.length; };
  const end = () => { lines.push(line); line = []; col = 0; };
  const mark = (key, at, long) => { if (!places.has(key)) places.set(key, []); places.get(key).push({ line: lines.length, col: at, long }); };
  /** A text between its quotes; more than one row if it is long. */
  const say = (t, p, what, open, close, indent) => {
    const text = score.texts[t];
    const all = rows(text, wide - indent.length);
    put(open, "say");
    if (all.length > 1) end();
    all.forEach((r, k) => {
      if (all.length > 1) put(indent);
      put(r.text, "say", p);
      mark(`${p}/${what}/${t}`, col - r.text.length - r.from, 0);
      places.get(`${p}/${what}/${t}`).at(-1).from = r.from;
      places.get(`${p}/${what}/${t}`).at(-1).to = r.from + r.text.length;
      if (k < all.length - 1) end();
    });
    put(close, "say");
  };

  put("yield", "word"); put(" {"); end();
  put("  name: "); put(JSON.stringify(section.name), "say"); put(`, bars: ${section.bars}, heat: ${Math.round(section.heat * 100) / 100},`); end();

  // Whose line a text is: the first who is no drummer.
  const owner = new Map();
  for (const [p, own] of [...by].sort((a, b) => a[0] - b[0])) for (const [what, all] of own) if (!what) for (const t of all) if (!owner.has(t)) owner.set(t, p);
  for (const [p, own] of [...by].sort((a, b) => a[0] - b[0])) {
    const name = score.players[p];
    const drums = [...own].filter(([what]) => what);
    put("  "); put(name, "name", p); put(": ");
    if (drums.length) {
      const taped = score.tapes.includes(p);
      put(taped ? "tape(hits({" : "hits({"); end();
      const long = Math.max(...drums.map(([w]) => w.length));
      for (const [what, all] of drums) all.forEach((t, k) => {
        put("    ");
        if (k) put(" ".repeat(long + 2)); else { put(what, "name", p); put(`: ${" ".repeat(long - what.length)}`); }
        if (all.length > 1) put(k ? " " : "[");
        // (Feet that follow somebody's line are said to.)
        if (!strokes(score.texts[t]) && owner.has(t)) {
          const whose = `${tab(score.texts[t]) ? "stomped" : "kicked"}(${score.players[owner.get(t)]})`;
          mark(`${p}/${what}/${t}/*`, col, whose.length); put(whose, "", p);
        } else say(t, p, what, '"', '"', " ".repeat(6 + long));
        put(all.length > 1 && k === all.length - 1 ? "]," : ","); end();
      });
      put(taped ? "  }))," : "  }),"); end();
      continue;
    }
    const all = own.get("");
    const others = all.filter((t) => owner.get(t) !== p);
    const mine = all.filter((t) => owner.get(t) === p);
    if (!mine.length) {
      // The same as somebody else's.
      const names = [...new Set(others.map((t) => score.players[owner.get(t)]))].join(", ");
      const whole = others.length > 1 && names.includes(",") ? `[${names}]` : names;
      for (const t of others) mark(`${p}//${t}/*`, col, whole.length);
      put(whole, "", p); put(","); end();
      continue;
    }
    if (mine.length > 1) { put("["); end(); }
    mine.forEach((t) => {
      if (mine.length > 1) put("    ");
      const text = score.texts[t];
      put(strokes(text) ? "hits" : tab(text) ? "riff" : roman(text) ? "chords" : "notes");
      say(t, p, "", "`", "`", "    ");
      if (mine.length > 1) { put(","); end(); }
    });
    for (const t of others) mark(`${p}//${t}/*`, 2, name.length);
    if (mine.length > 1) put("  ]");
    put(","); end();
  }
  put("};"); end();
  return { lines, places, wide: Math.max(...lines.map((l) => l.reduce((n, x) => n + x.text.length, 0))) };
}
