// A tracker whose cells are JavaScript. A song is a module: patterns of columns, sixteenth by sixteenth, and an order they are played in.
//
// A pattern is written down a lane at a time, lying on its side, for that is how one hears it:
//
//   { kick: "X---x---", bass: "e2:8 g2:4 a2", tune: "[b4:8 g4:4 a4]*2" }
//
// `engraved` stands it up: a column a lane, a row a sixteenth, a call in each cell, `e2(8)`, `kick(1)`, `amen[7].roll(4)`. That text is the
// music: `played` reads it cell by cell and nothing else. So what the page shows is what one hears.
//
// Lanes of strokes are a character a row. All others are words: a note (`fs3` is F sharp, `bb3` B flat), several (`e3+b3`), a chord by its name in
// `chords`, a slice of a break, or a sweep (`rise`). `:8` is how many rows, and stays until another is said. `-` is a rest, `off` ends what is
// held. After a word: `~` runs on into the next, `>g2` slides there, `!` hard, `_` under the palm, `%60` how loud, `*4` turns a beat, `@bite` how
// a mouth goes, `{open:-1,1;rate:4,1}` curves over all of it. Of a slice: `<` backwards, `r4` four times, `/` climbing, `\` falling, `'5` and `,5`
// up and down, `#` crushed, `=` drawn out. `[ ]*4` is all of that four times. A lane shorter than its pattern goes round.
import { phrase, q, song, through } from "../../music/index.js";
import { drawn } from "../../music/cut.js";

const TWELVE = "c 0 1 2 3 4 5 6 7 8 9 10 11", PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, NOTE = /^([a-g])([sb]?)(-?\d)$/;
const GRID = {
  kick: { X: "kick(1)", x: "kick(.8)", o: "kick(.5)" },
  snare: { X: "snare(1)", x: "snare(.75)", o: "snare(.3)", C: "clap(1)", c: "clap(.7)", R: "rim(.7)", T: "tom(.9)", F: "floor(.95)", S: "snap(.8)" },
  hat: { X: "hat(.85)", x: "hat(.6)", o: "hat(.35)", O: "open(.7)", R: "ride(.7)", B: "bell(.7)", C: "crash(1)", H: "china(.9)", P: "foot(.6)", Z: "crash(1).rev()" },
  perc: { X: "perc(.9)", x: "perc(.6)", o: "perc(.35)", W: "cow(.8)", w: "cow(.5)", R: "rim(.7)", r: "rim(.45)", S: "shaker(.6)", s: "shaker(.35)", T: "tom(.8)", F: "floor(.85)" },
  stomp: { X: "kick(1)", x: "kick(.8)", o: "kick(.5)" },
};
GRID.hands = GRID.snare;
const SWEEPS = ["rise", "fall", "boom"];
const short = (x) => String(Math.round(x * 100) / 100).replace(/^(-?)0\./, "$1.");
export const midiOf = (name) => { const m = NOTE.exec(name); return m && 12 * (Number(m[3]) + 1) + PC[m[1]] + (m[2] === "s" ? 1 : m[2] === "b" ? -1 : 0); };
const unrolled = (text) => { let out = text; for (let k = 0; /\[[^[\]]*\]\*\d+/.test(out) && k < 9; k++) out = out.replace(/\[([^[\]]*)\]\*(\d+)/g, (_, all, n) => Array(Number(n)).fill(all).join(" ")); return out; };

/** A lane as cells, `{ row, text }`, and how many rows it has. */
function cellsOf(name, text, spec, chords) {
  const cells = [], said = unrolled(text), no = (word) => { throw new SyntaxError(`the lane "${name}" cannot read "${word}"`); };
  let row = 0;
  if (GRID[name]) {
    for (const c of said.replace(/[\s|]/g, "")) {
      if (/[2-8]/.test(c)) cells.push({ row, text: `${name === "hat" ? "hat" : name === "snare" || name === "hands" ? "snare" : "kick"}(${name === "hat" ? ".6" : ".8"}).roll(${c})` });
      else if (c !== "-") cells.push({ row, text: GRID[name][c] ?? no(c) });
      row++;
    }
    return { cells, rows: row };
  }
  let long = spec.long ?? 4;
  for (const word of said.trim().split(/\s+/)) {
    if (word === "|") continue;
    const m = /^(-|[A-Za-z][A-Za-z0-9+]*|\d+)(?::(\d+))?(.*)$/.exec(word);
    if (!m) no(word);
    const [, head, rows, marks] = m;
    if (rows) long = Number(rows);
    if (head === "-") { row += long; continue; }
    let cell;
    if (head === "off") cell = "off()";
    else if (/^\d/.test(head)) cell = `${name}[${head}]`;
    else if (head.includes("+")) cell = `[${head.split("+").map((x) => (midiOf(x) === null ? no(word) : x)).join(",")}](${long})`;
    else if (midiOf(head) !== null || SWEEPS.includes(head) || chords[head]) cell = `${head}(${long})`;
    else no(word);
    let left = marks;
    for (const [mark, call] of [
      [/~/, () => ".tie()"], [/>([a-g][sb]?-?\d)/, (_, to) => `.slide(${to})`], [/!/, () => ".hard()"], [/_/, () => ".mute()"], [/%(\d+)/, (_, x) => `.v(${short(x / 100)})`], [/\*(\d+(?:\/\d+)?)/, (_, n) => `.wub(${n.includes("/") ? n.split("/")[1] / 4 : `1/${4 * n}`})`],
      [/@([a-z]+)/, (_, x) => `.${x}()`], [/\{([^}]*)\}/, (_, all) => all.split(";").map((g) => { const [what, points] = g.split(":"); return `.${what}(${points})`; }).join("")],
      [/</, () => ".rev()"], [/r(\d+)/, (_, n) => `.roll(${n})`], [/\//, () => ".climb()"], [/\\/, () => ".dive()"], [/'(\d+)/, (_, n) => `.up(${n})`], [/,(\d+)/, (_, n) => `.down(${n})`], [/#/, () => ".crush()"], [/=/, () => ".slow()"],
    ]) { const found = mark.exec(left); if (found) { cell += call(...found); left = left.replace(found[0], ""); } }
    if (left) no(word);
    if (spec.pick && head !== "off") cell += `.pick(${spec.pick})`;
    cells.push({ row, text: cell });
    row += long;
  }
  return { cells, rows: row };
}

/** A module's patterns stood up: `{ columns, patterns: [{ name, bars, rows, cells: [row][column] }] }`. */
export function engraved(it) {
  const { meter = 4, chords = {}, columns = {} } = it, all = it.patterns, bar = 4 * meter, names = [...new Set(all.flatMap((p) => Object.keys(p).filter((k) => typeof p[k] === "string" && k !== "name")))];
  const order = Object.keys(it.columns ?? {}).concat(["kick", "stomp", "snare", "hands", "hat", "perc"]), at = (n) => { const i = order.indexOf(n); return GRID[n] ? ["kick", "stomp", "snare", "hands", "hat", "perc"].indexOf(n) - 100 : i < 0 ? 99 : i; };
  names.sort((a, b) => at(a) - at(b));
  const patterns = all.map((p, i) => {
    const lanes = names.map((name) => { try { return p[name] ? cellsOf(name, p[name], columns[name] ?? {}, chords) : null; } catch (e) { throw new SyntaxError(`${it.name}, pattern ${i} (${p.name}): ${e.message}`); } });
    const bars = p.bars ?? Math.ceil(Math.max(...lanes.map((l) => l?.rows ?? 0)) / bar), rows = bars * bar, cells = Array.from({ length: rows }, () => Array(names.length).fill(""));
    lanes.forEach((l, c) => { if (l?.rows && !p.free && rows % l.rows && !(p.bars && l.rows > rows && l.cells.at(-1).row < rows)) throw new SyntaxError(`${it.name}, pattern ${i} (${p.name}): the lane "${names[c]}" has ${l.rows} rows, and the pattern ${rows}`); });
    lanes.forEach((l, c) => { if (l?.rows) for (let from = 0; from < rows; from += l.rows) for (const x of l.cells) if (from + x.row < rows) cells[from + x.row][c] = x.text; });
    return { ...p, bars, rows, cells };
  });
  return { columns: names, patterns, bar };
}

/** The module as the text of a file: chords, patterns upright, order. */
export function sheet(it) {
  const { columns, patterns, bar } = engraved(it), out = [`// ${it.name}`, `// ${it.key}, ${it.bpm} bpm, ${it.meter ?? 4}/4. A row is a sixteenth.`, ""];
  for (const [name, notes] of Object.entries(it.chords ?? {})) out.push(`const ${name} = chord(${notes.split("+").join(", ")});`);
  patterns.forEach((p, i) => {
    const used = columns.map((_, c) => c).filter((c) => p.cells.some((r) => r[c])), wide = used.map((c) => Math.max(columns[c].length, ...p.cells.map((r) => r[c].length)));
    const line = (cells) => cells.map((x, k) => x.padEnd(wide[k])).join(" | ").trimEnd();
    out.push("", `pattern[${i}] = rows\`  // ${p.name}`, `     ${line(used.map((c) => columns[c]))}`, ...p.cells.flatMap((r, k) => [...(k && k % bar === 0 ? [""] : []), `${String(k).padStart(3, "0")}  ${line(used.map((c) => r[c]))}`.trimEnd()]), "`;");
  });
  return [...out, "", `play([${it.order.join(", ")}]);`, ""].join("\n");
}

const CELL = /^(?:\[([^\]]+)\]|(\w+?)(?:\[(\d+)\])?)(?:\(([^)]*)\))?((?:\.\w+\([^)]*\))*)$/;
/** A cell, read: `{ notes, name, index, args, calls }`. */
export function read(text) {
  const m = CELL.exec(text);
  if (!m) throw new SyntaxError(`no cell reads "${text}"`);
  const calls = Object.fromEntries([...m[5].matchAll(/\.(\w+)\(([^)]*)\)/g)].map(([, name, args]) => [name, args]));
  return { notes: m[1]?.split(","), name: m[2] ?? "", index: m[3] === undefined ? null : Number(m[3]), args: m[4] ?? "", calls, rows: Number(m[4]) || 0 };
}
export const GESTURES = new Set(["open", "rate", "ratio", "grit", "into", "glide", "turn", "bright", "force", "air", "rock", "pitch", "cracks", "rings"]);
const PLAIN = new Set(["tie", "slide", "hard", "mute", "v", "wub", "pick", "roll", "climb", "dive", "up", "down", "crush", "slow", "rev"]);
const points = (args) => args.split(",").map((x) => { const [a, b] = x.split("/").map(Number); return b ? a / b : a; });
/** Turns of a mouth a beat, from how long one turn is said to be: `1/8` is two. */
export const turnsOf = (args) => 1 / (4 * points(args)[0]);

/** What a cell sounds like for so many rows: events from beat 0. `octave` is where its player counts from. */
function sounds(text, rows, spec, { chords, breaks, octave }) {
  const { notes, name, index, args, calls } = read(text), dur = q(rows / 4), v = calls.v ? Number(calls.v) : null, roll = Number(calls.roll ?? 1);
  if (index !== null) {
    let loop = breaks[name];
    if (!loop) throw new ReferenceError(`there is no break called ${name}`);
    const from = q(index / 4), one = q(rows / 4 / roll), slow = "slow" in calls;
    let piece = loop.loop(Math.max(64, Number(from) + rows)).slice(from, from.plus(slow ? one.over(2) : one));
    if (slow) piece = drawn(piece, 0.045);
    if ("rev" in calls) piece = piece.reverse();
    if ("crush" in calls) piece = piece.crush(12);
    const semis = Number(calls.up ?? 0) - Number(calls.down ?? 0), way = "climb" in calls ? 12 : "dive" in calls ? -12 : 0;
    return Array.from({ length: roll }, (_, i) => piece.pitch(semis + (way * i) / roll).loud((v ?? 1) * (roll > 2 ? 0.55 + (0.45 * (i + 1)) / roll : 1)).events.map((e) => ({ ...e, at: e.at.plus(one.times(i)) }))).flat();
  }
  const how = {};
  let tone = null;
  for (const [what, said] of Object.entries(calls)) if (GESTURES.has(what)) how[what] = { points: points(said), from: 0, to: 1, smooth: true }; else if (!PLAIN.has(what)) tone = what;
  const more = { ...(spec.means && { means: spec.means }), ...(Object.keys(how).length && { how }), ...("hard" in calls && { hard: true }), ...("mute" in calls && { mute: true }), ...("tie" in calls && { slide: true }), ...(tone && { tone }), ...(calls.wub && { wob: turnsOf(calls.wub) }), ...(calls.pick && { tone: "tremolo", wob: Number(calls.pick) / 4 }) };
  const pitches = notes ?? chords[name]?.split("+") ?? (midiOf(name) === null ? null : [name]);
  if (!pitches) {
    if (SWEEPS.includes(name)) return [{ at: q(0), dur, hit: name, vel: v ?? 0.8 }];
    const vel = Number(args), each = q(1 / 4 / roll);
    return Array.from({ length: roll }, (_, i) => ({ at: each.times(i), dur: each, hit: name, vel: roll > 1 ? vel * (0.65 + (0.35 * (i + 1)) / roll) : vel, ...("rev" in calls && { rev: true }) }));
  }
  const each = dur.over(roll);
  return Array.from({ length: roll }, (_, i) => pitches.map((p) => {
    const midi = midiOf(p);
    if (midi === null) throw new SyntaxError(`"${p}" is no note`);
    return { at: each.times(i), dur: each, degree: midi - 12 * (octave + 1) + 1, vel: v ?? spec.vel ?? 0.8, ...more, ...(calls.slide && { bend: midiOf(calls.slide) - midi }) };
  })).flat();
}

/** The module as a song: each column one line from the first row to the last, so that what is held goes on until its column says something else. */
export function played(it) {
  const { columns, patterns, bar } = engraved(it), specs = it.columns ?? {}, players = it.players(), who = (c) => specs[c]?.by ?? (GRID[c] && c !== "stomp" && c !== "hands" ? "drums" : c), lines = {}, breaks = it.breaks?.() ?? {}, chords = it.chords ?? {};
  let total = 0;
  const starts = it.order.map((i) => { const at = total; if (!patterns[i]) throw new RangeError(`${it.name}: there is no pattern ${i}`); total += patterns[i].rows; return at; });
  columns.forEach((name, c) => {
    const said = it.order.flatMap((i, k) => patterns[i].cells.flatMap((r, row) => (r[c] ? [{ at: starts[k] + row, text: r[c], i, row }] : []))), player = players[who(name)];
    if (!player) throw new ReferenceError(`${it.name}: nobody plays the column "${name}"`);
    const events = (lines[who(name)] ??= []);
    said.forEach(({ at, text, i, row }, k) => {
      if (text === "off()") return;
      const next = (said[k + 1]?.at ?? total) - at, asks = GRID[name] ? 1 : read(text).rows || Math.min(next, 16);
      try { for (const e of sounds(text, Math.min(asks, next), specs[name] ?? {}, { chords, breaks, octave: player.octave ?? 4 })) events.push({ ...e, at: e.at.plus(q(at / 4)) }); } catch (e) { throw new SyntaxError(`${it.name}, pattern ${i} row ${row}, ${name}: ${e.message}`); }
    });
  });
  const run = Object.fromEntries(Object.entries(lines).map(([p, events]) => [p, through(phrase(events.map((e) => (p === "drums" && it.locks ? { ...e, means: "locks" } : e)).sort((a, b) => a.at - b.at), q(total / 4)))]));
  return song({
    title: it.name, kind: it.kind ?? "", bpm: it.bpm, key: TWELVE, swing: it.swing ?? 0.5, meter: bar / 4, players: Object.fromEntries(Object.entries(players).filter(([p]) => run[p])), master: it.master ?? {}, ...(it.desk && { desk: it.desk() }),
  }, () => it.order.map((i) => { const { name, bars, heat = 0.8, sweep, move } = patterns[i]; return { name, bars, heat, ...run, ...(sweep && { sweep }), ...(move && { move }) }; }));
}

/** What a song's file exports: the number says which of its modules, and goes round. */
export const songs = (modules) => (rand) => played(modules[whichOf(modules, Number(/\/(\d+)/.exec(rand.seed)?.[1] ?? 1))]);
export const whichOf = (modules, n) => (((n - 1) % modules.length) + modules.length) % modules.length;
