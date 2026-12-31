// The page: one program, as it stands at the frame that is heard. All of it is worked out anew from that frame, so one can go anywhere in a song: which step it is,
// what of the next has been typed already, and which characters sound.
import { Host } from "../../studio/host.js";
import { Heard } from "../../studio/heard.js";
import { random } from "../../music/random.js";

const GENRES = ["trap", "witch-house", "dubstep", "black-metal", "breakcore"], RATE = 48000, path = (genre) => `apps/loopwright/songs/${genre}.js`;
const $ = (id) => document.getElementById(id), still = matchMedia("(prefers-reduced-motion: reduce)");
/** Characters somebody types in a second, by genre, and the longest he takes before a step (seconds). */
const TYPES = { trap: 60, "witch-house": 34, dubstep: 64, "black-metal": 80, breakcore: 110 }, LONGEST = 3.4;

let genre = "trap", number = 1, set = null, score = null, heard = null, wanted = false, shown = -1, literal = new Map();

const host = new Host((said) => {
  if (said.written) told(said.written);
  if (said.playing) { score = said.playing; heard = new Heard(score); controls(); }
  if (said.fault) { $("where").textContent = said.fault; console.error(said.fault, said.line ?? ""); wanted = false; controls(); }
  if (said.ended) go(genre, number + 1);
}, GENRES.map(path));

/** `?silent` goes by the page's own clock, for who has no loudspeaker: `?silent=40` from second 40 on. */
const silent = new URLSearchParams(location.search).get("silent"), opened = performance.now(), clock = () => (Number(silent) + (performance.now() - opened) / 1000) * RATE;

// ---- Which song ----

const address = () => { const [, g, n] = /^#([a-z-]+)(?:\/(\d+))?$/.exec(location.hash) ?? []; return [GENRES.includes(g) ? g : "trap", Math.max(1, Number(n) || 1)]; };
async function go(g, n, bar = 0) {
  if (g !== genre || n !== number || !set) {
    [genre, number] = [g, Math.max(1, Math.min(9999, n))];
    document.documentElement.dataset.genre = genre;
    history.replaceState(null, "", `#${genre}/${number}`);
    set = null; score = null; heard = null;
    $("number").value = number;
    const [g0, n0] = [genre, number], song = await import(`./songs/${genre}.js`);
    if (g0 !== genre || n0 !== number) return;
    set = song.track(random(`${genre}/${number}`));
    laidOut();
  }
  heard = null; shown = -1; literal = new Map();
  begins = bar;
  host.open(path(genre), host.files[path(genre)], `${genre}/${number}`, { bar });
  controls();
}
let begins = 0;
function told(written) {
  score = written; heard = new Heard(score);
  $("title").replaceChildren(Object.assign(document.createElement("b"), { textContent: score.title }), ` ${score.bpm} bpm, ${score.key}`);
  document.title = `${score.title} - Loopwright`;
}

// ---- The program on the screen ----

const full = ({ who, text, off }) => `${off ? "// " : ""}${who}: ${text}`;
/** From one text of a line to another: what stays before and after, what goes and what comes. */
function change(old, now) {
  let a = 0, b = 0;
  while (a < old.length && a < now.length && old[a] === now[a]) a++;
  while (b < old.length - a && b < now.length - a && old.at(-1 - b) === now.at(-1 - b)) b++;
  return { old, now, a, b, goes: old.length - a - b, comes: now.length - a - b, work: (old.length - a - b) / 4 + (now.length - a - b) + 3 };
}
/** What is changed between a step and the one before it, in the order one sees it. */
function edits(i) {
  const was = new Map((set.states[i - 1]?.lines ?? []).map((x) => [x.who, full(x)])), is = new Map(set.states[i].lines.map((x) => [x.who, full(x)])), order = [...new Set([...was.keys(), ...is.keys()])];
  return order.filter((who) => was.get(who) !== is.get(who)).map((who) => ({ who, ...change(was.get(who) ?? "", is.get(who) ?? "") }));
}
/** That change when so much of it is done (0 to 1): the text, and where the caret is. */
function typed({ old, now, a, b, goes, comes, work }, x) {
  const done = x * work, left = goes - Math.floor(done * 4), end = b ? old.slice(-b) : "";
  if (done <= 0) return { text: old, caret: null };
  if (left > 0) return { text: old.slice(0, a + left) + end, caret: a + left };
  const k = Math.min(comes, Math.floor(done - goes / 4));
  return { text: now.slice(0, a + k) + end, caret: a + k };
}

const rows = new Map();
function row(who) {
  if (!rows.has(who)) {
    const line = document.createElement("div"), code = document.createElement("span"), wave = document.createElement("canvas");
    line.className = "line"; wave.setAttribute("aria-hidden", "true"); line.append(code, wave);
    rows.set(who, { who, line, code, wave, text: null, caret: null, chars: [], from: "", lit: new Set() });
  }
  return rows.get(who);
}
/** One line's characters. Of a text that is being changed those that stay keep their place in the `from` it was. */
function write(r, text, caret, from) {
  if (r.text === text && r.caret === caret && r.from === from) return;
  Object.assign(r, { text, caret, from }); r.lit.clear();
  const off = text.startsWith("//"), name = text.indexOf(":"), quote = [];
  let inside = null;
  r.chars = [...text].map((c, i) => {
    const x = document.createElement("i");
    x.textContent = c;
    if (inside) { if (c === inside) inside = null; } else if (c === "`" || c === '"') { inside = c; quote.push(i); }
    if (i <= name) x.className = "who"; else if (/[(){}[\].,:;`"|=>-]/.test(c)) x.className = "soft";
    return x;
  });
  const parts = [...r.chars];
  if (caret !== null) parts.splice(caret, 0, Object.assign(document.createElement("span"), { className: "caret" }));
  r.code.replaceChildren(...parts);
  r.line.classList.toggle("off", off);
  // Where a character of `from` is now.
  let [a, b] = [0, 0];
  while (a < from.length && a < text.length && from[a] === text[a]) a++;
  while (b < from.length - a && b < text.length - a && from.at(-1 - b) === text.at(-1 - b)) b++;
  r.at = (i) => (i < a ? i : i >= from.length - b ? i + text.length - from.length : -1);
}

/** The largest type in which the longest state of this set stands on the screen. */
function laidOut() {
  if (!set) return;
  rows.clear(); $("program").replaceChildren(); shown = -1;
  const box = $("program").parentElement.getBoundingClientRect(), style = getComputedStyle(document.documentElement), lead = Number(style.getPropertyValue("--lead")), pads = parseFloat(getComputedStyle(document.body).paddingLeft) * 2;
  const probe = Object.assign(document.createElement("span"), { textContent: "x".repeat(50), style: "position:absolute;visibility:hidden;font-size:100px" });
  $("program").append(probe);
  const wide = probe.getBoundingClientRect().width / 5000;
  probe.remove();
  const others = document.querySelector("header").offsetHeight + $("steps").offsetHeight + document.querySelector("nav").offsetHeight + 0.07 * Math.min(innerWidth, innerHeight), tall = innerHeight - others, across = box.width - pads;
  let size = 72;
  const fits = (px) => set.states.every(({ lines }) => { const cols = Math.floor(across / (wide * px)) - 2; return lines.reduce((sum, x) => sum + Math.ceil((full(x).length + 11) / cols), 0) * px * lead <= tall; });
  while (size > 13 && !fits(size)) size -= 0.5;
  document.documentElement.style.setProperty("--size", `${size}px`);
  $("steps").replaceChildren(...set.states.map((s, i) => {
    const b = Object.assign(document.createElement("button"), { title: s.name, onclick: () => seek(i) });
    b.setAttribute("aria-label", `${s.name}, ${s.bars} bars`); b.style.setProperty("--bars", s.bars); b.classList.toggle("hot", s.heat >= 0.95);
    return b;
  }));
}

/** Where a literal stands in the program: in the line of who plays it, or in one that he names. */
function find(t, who, lines) {
  const key = `${shown}/${t}/${who}`;
  if (!literal.has(key)) {
    const text = score.texts[t], own = lines.find((x) => x.who === who && full(x).includes(text)) ?? lines.find((x) => full(x).includes(text));
    literal.set(key, own ? [own.who, full(own).indexOf(text)] : null);
  }
  return literal.get(key);
}

function draw() {
  requestAnimationFrame(draw);
  if (!set) return;
  const live = score && (silent !== null || (host.playing && host.now?.score)), at = score?.at ?? [0], frame = live ? (silent !== null ? clock() : host.frame) : at[begins] ?? 0;
  let i = 0, bar = 0;
  if (score) { while (bar < at.length - 2 && at[bar + 1] <= frame) bar++; i = Math.max(0, score.sections.findLastIndex((s) => s.bar <= bar)); }
  const state = set.states[i], next = set.states[i + 1], s = score?.sections[i], ends = s ? at[s.bar + s.bars] : 0, long = s ? ends - at[s.bar] : 1;
  if (!state) return;
  // What is typed already of what comes next.
  const typing = new Map();
  if (live && next && !still.matches) {
    const all = edits(i + 1), work = all.reduce((sum, e) => sum + e.work, 0), takes = Math.min(LONGEST, 0.6 * long / RATE, work / TYPES[genre]) * RATE;
    let done = ((frame - (ends - takes)) / takes) * work;
    for (const e of all) { if (done > 0) typing.set(e.who, { ...typed(e, Math.min(1, done / e.work)), over: done >= e.work }); done -= e.work; }
  }
  const is = new Map(state.lines.map((x) => [x.who, x])), order = [...new Set([...is.keys(), ...(typing.size ? next.lines.map((x) => x.who) : [])])].filter((who) => is.has(who) || typing.has(who));
  if (typing.size) { const place = (who) => { const a = next.lines.findIndex((x) => x.who === who); return a < 0 ? state.lines.findIndex((x) => x.who === who) : a; }; order.sort((a, b) => place(a) - place(b)); }
  const lines = order.map(row), main = $("program");
  for (const r of lines) {
    const own = is.get(r.who) ? full(is.get(r.who)) : "", t = typing.get(r.who);
    write(r, t ? t.text : own, t && !t.over ? t.caret : null, own);
  }
  if (main.children.length !== lines.length || lines.some((r, k) => main.children[k] !== r.line)) main.replaceChildren(...lines.map((r) => r.line));
  if (shown !== i) {
    const went = shown === i - 1 && live;
    shown = i;
    if (went) for (const e of edits(i)) { const r = rows.get(e.who); if (r) { r.line.classList.remove("ran"); void r.line.offsetWidth; r.line.classList.add("ran"); } }
    [...$("steps").children].forEach((b, k) => { b.setAttribute("aria-current", k === i ? "step" : "false"); b.style.setProperty("--gone", k < i ? "100%" : "0%"); });
  }
  $("steps").children[i]?.style.setProperty("--gone", `${s ? Math.min(100, (100 * (frame - at[s.bar])) / long) : 0}%`);
  const where = `// ${state.name} ${s ? `${bar + 1}/${at.length - 1}` : ""}`;
  if ($("where").textContent !== where && !(host.now === null && $("where").textContent && !set)) $("where").textContent = where;

  // ---- What sounds ----
  const lit = new Map();
  if (live && heard) for (const x of heard.at(frame, 7200)) {
    const place = find(x.t, x.who, state.lines);
    if (!place) continue;
    const [who, from] = place, r = rows.get(who);
    if (!r?.at) continue;
    for (let k = x.a; k < x.b; k++) { const c = r.chars[r.at(from + k)]; if (c) { if (!lit.has(r)) lit.set(r, new Map()); if (!x.over) lit.get(r).set(c, "on"); else if (lit.get(r).get(c) !== "on") lit.get(r).set(c, "was"); } }
  }
  for (const r of lines) {
    const now = lit.get(r) ?? new Map();
    for (const c of r.lit) if (!now.has(c)) c.classList.remove("on", "was");
    for (const [c, how] of now) { c.classList.toggle("on", how === "on"); c.classList.toggle("was", how === "was"); }
    r.lit = new Set(now.keys());
  }
  // The first blow of a drop: whoever goes from quiet to loud turns the room inside out.
  const before = set.states[i - 1], drop = live && !still.matches && s && state.heat >= 0.95 && (!before || before.heat < 0.75) && frame - at[s.bar] < (at[s.bar + 1] - at[s.bar]) / 4;
  document.body.classList.toggle("drop", !!drop);
  waves(lines, live && silent === null ? host.trace(frame) : null, !!drop);
}

/** Behind each line its own sound, a character high. */
function waves(lines, trace, drop) {
  const css = getComputedStyle(document.documentElement), colour = drop ? "#000" : css.getPropertyValue("--acid").trim(), ratio = Math.min(2, devicePixelRatio || 1);
  for (const { who, wave } of lines) {
    const p = score?.players.indexOf(who) ?? -1;
    wave.style.display = p < 0 ? "none" : "";
    if (p < 0) continue;
    const w = Math.round(wave.clientWidth * ratio), h = Math.round(wave.clientHeight * ratio);
    if (!w || !h) continue;
    if (wave.width !== w || wave.height !== h) { wave.width = w; wave.height = h; }
    const g = wave.getContext("2d"), one = trace?.scope.subarray(p * 240, (p + 1) * 240);
    g.clearRect(0, 0, w, h);
    g.fillStyle = colour;
    // (Columns, as wide as a stroke of the type: it is a word among words.)
    const thick = Math.max(2, Math.round(h * 0.09)), many = Math.floor(w / (thick * 1.6));
    for (let k = 0; k < many; k++) {
      let most = 0;
      if (one) for (let j = Math.floor((k * 240) / many); j < ((k + 1) * 240) / many; j++) most = Math.max(most, Math.abs(one[j]));
      const tall = Math.max(thick / 2, Math.min(1, (most / 127) ** 0.7) * h);
      g.fillRect(Math.round(k * thick * 1.6), (h - tall) / 2, thick, tall);
    }
  }
}

// ---- What one can press ----

function controls() {
  $("play").textContent = wanted ? "pause" : "play";
  for (const b of $("genres").children) b.setAttribute("aria-pressed", String(b.dataset.genre === genre));
}
async function toggle() {
  wanted = !wanted; controls();
  try {
    if (!wanted) { if (host.context) await host.pause(); return; }
    await host.sound();
    await host.resume();
  } catch (e) { wanted = false; controls(); $("where").textContent = e.message; }
}
const seek = (i) => { if (set) { const bar = set.states.slice(0, Math.max(0, Math.min(set.states.length - 1, i))).reduce((sum, s) => sum + s.bars, 0); go(genre, number, bar); } };
$("genres").append(...GENRES.map((g) => { const b = Object.assign(document.createElement("button"), { textContent: g.replace("-", " "), onclick: () => go(g, 1) }); b.dataset.genre = g; return b; }));
$("play").onclick = toggle;
$("before").onclick = () => go(genre, number - 1 || 1);
$("next").onclick = () => go(genre, number + 1);
$("number").onchange = () => go(genre, Number($("number").value) || 1);
addEventListener("keydown", (e) => {
  if (e.target === $("number") || e.metaKey || e.ctrlKey || e.altKey) return;
  const does = { " ": toggle, ArrowRight: () => seek(shown + 1), ArrowLeft: () => seek(shown - 1), ArrowDown: () => go(genre, number + 1), ArrowUp: () => go(genre, number - 1 || 1), n: () => go(genre, number + 1) }[e.key];
  if (does) { e.preventDefault(); does(); }
});
addEventListener("hashchange", () => { const [g, n] = address(); if (g !== genre || n !== number) go(g, n); });
addEventListener("resize", laidOut);

await host.start();
await go(...address());
draw();
