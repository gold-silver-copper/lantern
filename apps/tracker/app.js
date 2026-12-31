// Hexen Tracker: the page. A module's patterns scroll up through one bright row that never moves; what is in that row is what one hears.
import { Host } from "../../studio/host.js";
import { engraved, midiOf, read, sheet, turnsOf, whichOf, GESTURES } from "./tracker.js";

/** Each genre in two colours, and how it is set: how heavy, how far apart its rows stand (of its type), how big. */
const GENRES = {
  trap: { says: "trap", paper: "#1f0a2e", ink: "#ffc83d", weight: 600, lead: 1.75, size: 1.05 },
  "witch-house": { says: "witch house", paper: "#15111f", ink: "#cbb7ff", weight: 300, lead: 2.05, size: 1 },
  dubstep: { says: "dubstep", paper: "#06261f", ink: "#ff7d3b", weight: 700, lead: 1.6, size: 1.1 },
  "black-metal": { says: "black metal", paper: "#0b0c0f", ink: "#e9eff3", weight: 500, lead: 1.42, size: 1 },
  breakcore: { says: "breakcore", paper: "#1414d2", ink: "#fff27a", weight: 700, lead: 1.32, size: 0.95 },
};
const RATE = 48000, FONT = getComputedStyle(document.documentElement).getPropertyValue("--mono"), still = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (id) => document.getElementById(id), canvas = $("field"), pen = canvas.getContext("2d");
const path = (genre) => `apps/tracker/songs/${genre}.js`;

const files = {};
await Promise.all(Object.keys(GENRES).map(async (g) => { try { files[g] = (await import(`./songs/${g}.js`)).MODULES; } catch (e) { console.warn(g, e.message); } }));
const known = Object.keys(GENRES).filter((g) => files[g]);

const host = new Host(told, known.map(path)), ready = host.start();
/** What is shown: the genre, the number, the module engraved, and its rows from the first to the last. */
let now = null, score = null, asked = false, fault = "", shift = 0, from = 0;

// ---- A module laid out ----
function laid(genre, number) {
  const it = files[genre][whichOf(files[genre], number)], cut = engraved(it), starts = [];
  let total = 0;
  for (const i of it.order) { starts.push(total); total += cut.patterns[i].rows; }
  // Of each column at each row: the cell that sounds there, and since when.
  const lines = cut.columns.map((name, c) => {
    const line = Array(total).fill(null), cells = it.order.flatMap((i, k) => cut.patterns[i].cells.flatMap((r, row) => (r[c] ? [{ text: r[c], row: starts[k] + row }] : [])));
    cells.forEach((cell, k) => {
      const next = (cells[k + 1]?.row ?? total) - cell.row, said = read(cell.text);
      Object.assign(cell, { said, rows: Math.max(1, Math.min(said.rows || (said.index === null ? 1 : Math.min(next, 16)), next)), hit: /^\w+\(-?\.?\d/.test(cell.text) && midiOf(said.name) === null && !it.chords?.[said.name] && !["rise", "fall", "boom"].includes(said.name) });
      if (cell.hit) cell.rows = 1;
      for (let r = 0; r < cell.rows; r++) line[cell.row + r] = cell;
    });
    return line;
  });
  const wide = cut.columns.map((name, c) => Math.max(name.length, 3, ...cut.patterns.flatMap((p) => p.cells.map((r) => Math.max(...chain(r[c]).map((l) => l.length))))));
  const said = sheet(it).split("\n"), before = said.slice(0, said.findIndex((l) => l.startsWith("pattern[")) + 1);
  return { genre, number, it, said: before, ...cut, starts, total, lines, wide };
}

/** A cell that says much says it as one writes a chain of calls: one a row, under each other. */
const chain = (text) => (text.length > 26 ? text.split(/(?=\.(?:rate|open|grit|into|glide|turn)\()/) : [text]);
const short = (x, n = 2) => x.toFixed(n).replace(/^(-?)0\./, "$1.");
/** What a cell that is held is at, so many rows in: its curve, its pitch as it slides, its mouth, or how many rows are left of it. */
function inside(cell, k) {
  const { calls, name } = cell.said, x = k / cell.rows, said = chain(cell.text);
  if (k < said.length) return `  ${said[k]}`;
  const curves = Object.keys(calls).filter((what) => GESTURES.has(what)).slice(0, 3).map((what) => {
    const p = calls[what].split(",").map((v) => { const [a, b] = v.split("/").map(Number); return b ? a / b : a; }), at = x * (p.length - 1), i = Math.min(Math.floor(at), Math.max(0, p.length - 2));
    return `${what} ${short(p[i] + ((p[i + 1] ?? p[i]) - p[i]) * (at - i))}`;
  });
  if (curves.length) return `  ${curves.join("  ")}`;
  if (calls.slide) { const a = midiOf(name), b = midiOf(calls.slide); return `  ${Math.round(440 * 2 ** ((a + (b - a) * x - 69) / 12))} Hz`; }
  if (calls.wub) return `  ${short(0.5 - 0.5 * Math.cos(2 * Math.PI * ((turnsOf(calls.wub) * k) / 4)))}`;
  return `  ${cell.rows - k}`;
}

// ---- The words about it ----
function show(genre, number) {
  now = laid(genre, number); score = null; fault = ""; shift = 0;
  const g = GENRES[genre], { it } = now;
  $("where").textContent = `${g.says.replace(" ", "_")}[${number}]`;
  $("title").textContent = it.name;
  $("order").replaceChildren(...it.order.map((i, k) => Object.assign(document.createElement("button"), { type: "button", textContent: `${i}${k < it.order.length - 1 ? "," : ""}`, title: now.patterns[i].name, onclick: () => go(k) })));
  for (const b of $("genres").children) b.setAttribute("aria-current", b.dataset.genre === genre);
  document.title = `${it.name}, ${g.says}`;
  document.body.style.setProperty("--weight", g.weight);
  history.replaceState(null, "", `#${genre}/${number}`);
  last = -1; from = 0; dressed = null; about(0);
}
let last = -1, dressed = null;
/** The page's colours: turned over while a pattern burns. */
function dress(hot) {
  if (dressed === hot) return;
  dressed = hot;
  const { paper, ink } = GENRES[now.genre], s = document.documentElement.style;
  s.setProperty("--paper", hot ? ink : paper); s.setProperty("--ink", hot ? paper : ink);
}
function about(k) {
  if (k === last) return;
  last = k;
  const { it } = now, p = now.patterns[it.order[k]];
  $("about").textContent = fault || `${it.key}, ${it.bpm} bpm, ${it.meter ?? 4}/4   // pattern ${it.order[k]}: ${p.name}`;
  [...$("order").children].forEach((b, i) => b.setAttribute("aria-current", i === k));
  const b = $("order").children[k]; if ($("order").scrollWidth > $("order").clientWidth) $("order").scrollLeft = b.offsetLeft - $("order").clientWidth / 2;
  dress((p.heat ?? 0.8) >= 0.95);
}

// ---- The field ----
let [width, height, dpr] = [0, 0, 1];
new ResizeObserver(() => { dpr = Math.min(3, devicePixelRatio || 1); width = canvas.clientWidth; height = canvas.clientHeight; canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); }).observe(canvas);
/** Who plays in this pattern or is about to in the next: the fewer they are, the larger they stand. */
const seen = new Map();
function using(k) {
  const pair = [k, Math.min(k + 1, now.it.order.length - 1)].map((i) => now.patterns[now.it.order[i]]), key = `${now.genre}/${now.number}/${k}`;
  if (!seen.has(key)) seen.set(key, now.columns.map((_, c) => c).filter((c) => pair.some((p) => p.cells.some((r) => r[c]))));
  return seen.get(key);
}
/** Which columns there is room for: all, or those that carry the pattern. */
function fitting(k) {
  const { size } = GENRES[now.genre], all = using(k), most = 20 * size, least = width < 640 ? 13 : 12.5, room = (width - 36) / 0.602, gap = 2.2;
  const need = (list) => list.reduce((sum, c) => sum + now.wide[c] + gap, 5);
  let list = all;
  if (room / need(all) < least) {
    const p = now.patterns[now.it.order[k]], used = all.filter((c) => p.cells.some((r) => r[c])), rank = [...used].sort((a, b) => weight(b) - weight(a)), turned = rank.map((_, i) => rank[(i + shift) % rank.length]);
    list = [];
    for (const c of turned) if (!list.length || room / need([...list, c]) >= least) list.push(c);
    list.sort((a, b) => a - b);
  }
  return { list, px: Math.min(most, Math.max(least, room / need(list))), gap };
}
const weight = (c) => { const n = now.columns[c]; return now.it.leads?.includes(n) ? 3 : ["kick", "snare"].includes(n) ? 1.5 : ["hat", "perc", "hands", "stomp"].includes(n) ? 0 : 2 - c / 100; };

/** The row being heard, with what is over of it. */
function place() {
  if (!score || !host.now || host.now.score !== score) return now.starts[from] ?? 0;
  const f = host.frame, { at } = score;
  let b = 0;
  while (b < at.length - 2 && at[b + 1] <= f) b++;
  return Math.min(now.total - 0.001, (b + Math.min(1, (f - at[b]) / (at[b + 1] - at[b]))) * now.bar);
}

function draw() {
  requestAnimationFrame(draw);
  if (!now || !width) return;
  const pos = place(), row = Math.floor(pos), over = pos - row, k = now.starts.findLastIndex((s) => s <= row);
  about(k);
  const { paper, ink, weight: usual, lead } = GENRES[now.genre], [back, front] = dressed ? [ink, paper] : [paper, ink], { list, px, gap } = fitting(k), char = px * 0.602, high = Math.round(px * lead * 1.08), head = 58;
  // It goes on just before the next row is heard, and stands in it.
  const slid = still.matches ? 0 : Math.max(0, (over - 0.62) / 0.38), scroll = row + slid * slid * (3 - 2 * slid), middle = Math.round(head + (height - head) * 0.44), tall = Math.round(high * 1.55);
  pen.setTransform(dpr, 0, 0, dpr, 0, 0);
  pen.fillStyle = back; pen.fillRect(0, 0, width, height);
  pen.textBaseline = "middle"; pen.fontVariantCaps = "normal";
  const font = (w, s = px) => { pen.font = `${w} ${s}px ${FONT}`; };
  const left = [];
  let x = 20 + char * 5;
  for (const c of list) { left.push(x); x += (now.wide[c] + gap) * char; }
  // (The row that never moves is hit by the snare.)
  const hit = !still.matches && over < 0.7 && host.now?.score === score && list.some((c) => (["snare", "hands"].includes(now.columns[c]) ? /^(snare|clap)\(1|^(snare|clap)\(\.[7-9]/ : /^\w+\[(4|12|20|28|30)\]/).test(now.lines[c][row]?.text ?? "")), jolt = hit ? Math.round((1 - over / 0.7) * high * 0.24) : 0;
  const y = (r) => middle + (r - scroll) * high + (r > row + 0.5 ? (tall - high) / 2 : r < row - 0.5 ? -(tall - high) / 2 : 0);
  const first = Math.max(0, Math.floor(scroll - (middle - head) / high) - 1), end = Math.min(now.total, Math.ceil(scroll + (height - middle) / high) + 2);
  pen.save(); pen.beginPath(); pen.rect(0, head, width, height - head); pen.clip();
  // Over the first row is what is said before it.
  now.said.forEach((line, i) => { const at = y(i - now.said.length); if (at > head - high) { pen.globalAlpha = line.startsWith("//") ? 0.5 : 1; font(usual); pen.fillStyle = front; pen.fillText(line, 20, at); } });
  for (let r = first; r < end; r++) {
    if (r === row) continue;
    const at = y(r), start = now.starts.includes(r), in_ = r - now.starts[now.starts.findLastIndex((s) => s <= r)], beat = in_ % 4 === 0;
    pen.globalAlpha = beat ? 0.85 : 0.32; font(beat ? 700 : usual); pen.fillStyle = front;
    pen.fillText(String(in_).padStart(3, "0"), 20, at);
    if (start && r) { pen.globalAlpha = 1; pen.fillRect(20, Math.round(at - high / 2) - 1, width - 40, 2); }
    list.forEach((c, i) => {
      const cell = now.lines[c][r];
      if (!cell) { if (beat) { pen.globalAlpha = 0.3; font(usual); pen.fillText("·", left[i], at); } return; }
      const sounds = row >= cell.row && row < cell.row + cell.rows, begins = cell.row === r;
      const struck = begins && cell.hit; pen.globalAlpha = sounds ? 1 : r < row ? (struck ? 0.55 : 0.38) : struck ? 0.95 : begins ? 0.78 : 0.3; font(sounds || struck ? 800 : usual);
      pen.fillText(begins ? chain(cell.text)[0] : inside(cell, r - cell.row), left[i], at);
      if (cell.rows > 1) { pen.globalAlpha = sounds ? 1 : 0.25; pen.fillRect(left[i] - char, Math.round(at - high / 2) + (begins ? 3 : 0), sounds ? 3 : 1, high - (r === cell.row + cell.rows - 1 ? 3 : 0) - (begins ? 3 : 0)); }
    });
  }
  // The bright row.
  const trace = host.now && host.now.score === score ? host.trace(host.frame) : null;
  pen.globalAlpha = 1; pen.fillStyle = front; pen.fillRect(0, middle - tall / 2 - jolt / 2, width, tall + jolt * 1.5);
  const big = Math.min(px * 1.12, px + 2), in_ = row - now.starts[k];
  pen.fillStyle = back; font(800); pen.fillText(String(in_).padStart(3, "0"), 20, middle + 1);
  list.forEach((c, i) => {
    const cell = now.lines[c][row];
    if (!cell) return;
    const begins = cell.row === row, long = (chain(cell.text)[0].length + 1.6) * char, p = score?.players.indexOf(playerOf(c)) ?? -1;
    pen.save(); pen.beginPath(); pen.rect(left[i] - char, middle - tall / 2, (now.wide[c] + gap) * char - 2, tall); pen.clip();
    // What is struck now is cut out of it.
    if (begins && trace) { const gone = still.matches ? 0 : over; pen.fillStyle = back; pen.fillRect(left[i] - char * 0.8, middle - tall / 2 + 3, long, tall - 6); pen.fillStyle = front; if (gone > 0.55 && cell.rows > 1) { pen.fillStyle = front; } }
    else pen.fillStyle = back;
    font(800, px);
    let said = begins ? chain(cell.text)[0] : inside(cell, row - cell.row);
    // (A mouth's own word on how far it is open, where there is one.)
    if (!begins && trace && cell.said.calls.wub && p >= 0) { const m = trace.seen[2 * p + 1]; if (m > 0) said = `  ${short(m)}`; }
    pen.fillText(said, left[i], middle + 1);
    pen.restore();
  });
  pen.restore();
  heads(list, left, char, gap, trace, front, usual);
}
const playerOf = (c) => { const n = now.columns[c]; return now.it.columns?.[n]?.by ?? (["kick", "snare", "hat", "perc"].includes(n) ? "drums" : n); };
/** Over each column who it is, and his wave. */
function heads(list, left, char, gap, trace, front, usual) {
  pen.fillStyle = pen.strokeStyle = front; pen.globalAlpha = 1; pen.lineWidth = 1.5;
  let drums = null;
  list.forEach((c, i) => {
    const who = playerOf(c), wide = (now.wide[c] + gap) * char - char * 1.4, p = score?.players.indexOf(who) ?? -1;
    pen.font = `800 13px ${FONT}`; pen.fillText(now.columns[c], left[i], 46);
    if (who === "drums") { drums ??= { p, from: left[i], to: 0 }; drums.to = left[i] + wide; } else wave(p, left[i], wide, trace);
  });
  if (drums) wave(drums.p, drums.from, drums.to - drums.from, trace);
  pen.globalAlpha = 1; pen.fillRect(0, 56, width, 2);
}
function wave(p, x, wide, trace) {
  pen.beginPath(); pen.moveTo(x, 20);
  if (trace && p >= 0) for (let i = 0; i < 240; i += 2) pen.lineTo(x + (i / 238) * wide, 20 - Math.max(-16, Math.min(16, trace.scope[p * 240 + i] / 4)));
  else pen.lineTo(x + wide, 20);
  pen.stroke();
}

// ---- Hands ----
function told(m) {
  if (m.written) { if (host.coming) score = m.written; }
  if (m.playing) { score = m.playing; label(); }
  if (m.fault !== undefined) { fault = `throw "${m.fault}"${m.line ? `  // line ${m.line}` : ""}`; last = -1; score = null; label(); }
  if (m.ended) step(1);
}
const code = (g) => host.files[path(g)];
async function sing(k = 0) {
  await ready;
  fault = ""; last = -1; from = k; score = null;
  const bar = now.it.order.slice(0, k).reduce((sum, i) => sum + now.patterns[i].bars, 0);
  host.open(path(now.genre), code(now.genre), `${now.genre}/${now.number}`, { bar });
}
const label = () => { $("play").textContent = asked && host.context?.state !== "suspended" ? "pause()" : "play()"; };
async function play() {
  try {
    if (!asked) { asked = true; label(); await ready; await host.sound(); await host.resume(); await sing(from); } else if (host.context.state === "running") await host.pause(); else await host.resume();
  } catch (e) { fault = `throw "${e.message}"`; last = -1; asked = false; }
  label();
}
async function pick(genre, number) { show(genre, number); if (asked) { if (host.context?.state === "suspended") await host.resume(); await sing(0); label(); } }
function step(by) { const n = files[now.genre].length; pick(now.genre, ((now.number - 1 + by + n) % n) + 1); }
async function go(k) { const to = Math.max(0, Math.min(now.it.order.length - 1, k)); if (!asked) { from = to; last = -1; await play(); return; } if (host.context?.state === "suspended") await host.resume(); await sing(to); label(); }
const at = () => now.starts.findLastIndex((s) => s <= place());

$("genres").append(...known.map((g) => Object.assign(document.createElement("button"), { type: "button", textContent: GENRES[g].says, onclick: () => { pick(g, now.genre === g ? (now.number % files[g].length) + 1 : 1); } })));
[...$("genres").children].forEach((b, i) => { b.dataset.genre = known[i]; });
$("play").onclick = play; $("next").onclick = () => step(1);
$("open").onclick = () => { $("path").textContent = `${now.genre}/${now.number}.js`; $("text").textContent = sheet(now.it); $("file").showModal(); };
let swipe = null;
canvas.onpointerdown = (e) => { swipe = e.clientX; };
canvas.onpointerup = (e) => { const by = e.clientX - (swipe ?? e.clientX); swipe = null; if (Math.abs(by) > 40) shift = Math.max(0, shift + (by < 0 ? 1 : -1)); else play(); };
addEventListener("keydown", (e) => {
  if ($("file").open || e.metaKey || e.ctrlKey || e.altKey) return;
  const does = { " ": play, ArrowRight: () => go(at() + 1), ArrowLeft: () => go(at() - 1), ArrowDown: () => step(1), ArrowUp: () => step(-1), n: () => step(1), o: () => $("open").click() }[e.key];
  if (does) { e.preventDefault(); if (!e.repeat) does(); }
});
const called = () => { const [, g, n] = /^#([\w-]+)\/(\d+)$/.exec(location.hash) ?? []; return known.includes(g) ? [g, Number(n)] : [known.includes("black-metal") ? "black-metal" : known[0], 1]; };
addEventListener("hashchange", () => { const [g, n] = called(); if (g !== now.genre || n !== now.number) pick(g, n); });
show(...called());
requestAnimationFrame(draw);
