import { Host } from "../../studio/host.js";
import { Heard } from "../../studio/heard.js";
import { RATE, barOf } from "../../engine/bars.js";

const $ = (q) => document.querySelector(q);
const genres = ["trap", "witch-house", "dubstep", "black-metal", "breakcore"];
const path = (id) => `apps/callstack/songs/${id}.js`;
const host = new Host(report, genres.map(path));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let genre, number, code, score, heard, program, section, selected, focus, running = false, bar = 0;
let cells = [], curves = [], lit = [], lastBeat = -1, viewed, position = 0;
const pad = (n) => String(n).padStart(2, "0");
const clock = (f) => `${Math.floor(f / RATE / 60)}:${pad(Math.floor(f / RATE) % 60)}`;
function add(tag, parent, text, click) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (click) el.onclick = click;
  parent.append(el);
  return el;
}

// Song files use one named declaration per musical thought, with the closing
// brace at the same indent. Link its literal tokens to the score, not a timer.
function read() {
  const calls = code.split(/\breturn;/).map((branch) => [...branch.matchAll(/\byield (\w+\(.*?\));/g)].map((m) => m[1]))
    .find((order) => order.length === score.sections.length && order.every((call, i) => call.startsWith(`${score.sections[i].name}(`)));
  const hooks = /const hook = \[([^\]]+)\]\[take\]/.exec(code)?.[1].split(", ");
  const hook = hooks?.[(number - 1) % hooks.length];
  const functions = [...code.matchAll(/^( *)function (\w+)(\([^\n]*?\)) \{\n([\s\S]*?)^\1\}/gm)].map(([, indent, name, args, text]) => {
    const body = text.trimEnd().split("\n").map((line) => line.slice(indent.length)).join("\n");
    const literals = [...body.matchAll(/(["`])([^"`\n]+)\1/g)].map((m) => ({ start: m.index + 1, text: m[2], t: score.texts.indexOf(m[2]) })).filter((s) => s.t >= 0);
    return { name, args, body, literals };
  });
  const fn = (name) => functions.find((f) => f.name === name);
  const pitches = new Map();
  for (const [f, , p, midi] of score.notes) {
    if (midi < 0) continue;
    const key = `${p}:${f}`;
    if (!pitches.has(key)) pitches.set(key, []);
    pitches.get(key).push(["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"][Math.round(midi) % 12] + (Math.floor(midi / 12) - 1));
  }
  return score.sections.map((s, i) => {
    const start = score.at[s.bar], end = score.at[s.bar + s.bars];
    const entries = score.lit.filter(([f]) => f >= start && f < end);
    const parts = score.players.flatMap((who, p) => {
      const events = entries.filter((e) => e[5] === p);
      if (!events.length) return [];
      const ids = new Set(events.map((e) => e[2]));
      const bodies = functions.filter((f) => f.literals.some((l) => ids.has(l.t)));
      return [{ who, p, bodies, events }];
    });
    const voices = parts.filter((lane) => lane.bodies.some((f) => f.name !== s.name));
    const span = s.heat >= 0.94 ? 1 : 2;
    const turns = Array.from({ length: Math.ceil(s.bars / span) }, (_, k) => {
      const a = score.at[s.bar + k * span], b = score.at[s.bar + Math.min(s.bars, (k + 1) * span)];
      return [...voices.slice(k % voices.length), ...voices.slice(0, k % voices.length)].find((lane) =>
        lane.events.some(([f, n]) => f < b && f + n > a));
    });
    const call = calls[i], bound = hook ? call.replace(/\bhook\b/, hook) : call;
    return { ...s, call, bound, i, root: fn(s.name), parts, pitches, turns, span };
  });
}
function showSection(s) {
  section = s;
  selected = null;
  focus = null;
  $("ol").querySelectorAll("button").forEach((b, i) => b.toggleAttribute("aria-current", i === s.i));
  const current = $("ol [aria-current]"), index = $("aside");
  index.scrollLeft = current.offsetLeft - 20;
  if (current.offsetTop + current.offsetHeight > index.clientHeight + index.scrollTop || current.offsetTop < index.scrollTop) index.scrollTop = current.offsetTop - 40;
}
function choosePart(part, frame) {
  const e = part?.events.findLast(([f]) => f <= frame + 1500) ?? part?.events[0];
  return part?.bodies.find((b) => b.literals.some((l) => l.t === e[2])) ?? section.root;
}
function select(part) {
  selected = part;
  draw(position);
}
function tokens(parent, text, t, p) {
  const tokens = new Map();
  for (const e of section.parts.find((a) => a.p === p)?.events ?? []) if (e[2] === t) tokens.set(e[3], e[4]);
  let offset = 0;
  for (const [a, b] of [...tokens].sort(([a], [b]) => a - b)) {
    parent.append(text.slice(offset, a));
    cells.push({ el: add("mark", parent, text.slice(a, b)), a, t, p });
    offset = b;
  }
  parent.append(text.slice(offset));
}
// For one sustained note the whole curve belongs to its duration. Crossfade
// the two control points the instrument is interpolating between.
function controls(pre, tail) {
  let at = 0;
  for (const m of tail.matchAll(/\[([-0-9., ]+)\]/g)) {
    pre.append(tail.slice(at, m.index + 1));
    const knots = m[1].split(", ").map((x, i) => {
      if (i) pre.append(", ");
      return add("span", pre, x);
    });
    curves.push(knots);
    at = m.index + m[0].length - 1;
  }
  pre.append(tail.slice(at));
}
function display(fn, part) {
  const page = $("#page"), trail = $("#trail"), parts = $("#parts"), s = section;
  const fall = !focus && s.heat >= 0.94;
  viewed = part;
  const pace = parseInt(getComputedStyle(document.body).getPropertyValue("--pace"));
  if (focus && !reduced.matches) {
    const ret = add("span", page, `${focus.name}${focus.args} ↵`);
    ret.style.cssText = "position:absolute;top:20%;left:40%;pointer-events:none";
    ret.animate([{ opacity: 0.6 }, { opacity: 0, transform: "translate(-50%,-5em) scale(.6)" }], 380).onfinish = () => ret.remove();
    page.parentNode.insertBefore(ret, page);
  }
  focus = fn;
  cells = [];
  curves = [];
  page.replaceChildren(); trail.replaceChildren(); parts.replaceChildren();
  add("button", trail, `${genre.replace(/-(.)/g, (_, x) => x.toUpperCase())}(rand)`, () => seek(0));
  const parent = add("button", trail, `yield ${fn === s.root ? s.call : s.bound}`, () => select(selected === s.root ? null : s.root));
  if (part && fn !== s.root) add("output", parent, `→ ${part.who}: ${fn.name}()`);
  const h = add("h1", page);
  add("span", h, "function ");
  h.append(fn.name + fn.args);
  add("span", h, " {");
  add("output", h);
  const pre = add("pre", page);
  let offset = 0;
  for (const { start, text, t } of fn.literals) {
    pre.append(fn.body.slice(offset, start));
    tokens(pre, text, t, part?.p ?? s.parts.find((a) => a.events.some((e) => e[2] === t))?.p);
    offset = start + text.length;
  }
  const tail = fn.body.slice(offset) + "\n}";
  if (fn.literals.length === 1 && tail.includes(".curve(")) controls(pre, tail);
  else pre.append(tail);
  for (const lane of s.parts) {
    if (lane === part && fn !== s.root) continue;
    const b = add("button", parts, "", () => select(lane));
    b.dataset.p = lane.p;
    add("span", b, lane.who);
    add("span", b);
  }
  fit();
  if (!reduced.matches) {
    page.animate([{ opacity: 0, transform: `translateY(${fall ? 145 : 32}px) scale(${fall ? 0.56 : 0.94})` }, { opacity: 1, transform: "none" }], { duration: pace, easing: "ease-out" });
    if (fall) {
      const drop = add("div", $("article"), `yield ${s.call};`);
      drop.className = "drop";
      drop.animate([
        { transform: "translateY(-100%) scale(.5)", opacity: 0 },
        { transform: "translateY(0) scale(1)", opacity: 1, offset: 0.22 },
        { transform: "scale(1)", opacity: 1, offset: 0.56 },
        { transform: "translateY(60%) scale(2)", opacity: 0 },
      ], { duration: Math.min(880, 90000 / score.bpm), easing: "ease-out" }).onfinish = () => drop.remove();
      for (const [i, layer] of [trail, page, parts].entries()) layer.animate([{ transform: `translateY(${-70 * (i + 1)}px)`, opacity: 0.1 }, { transform: "none", opacity: 1 }], { duration: pace + 110 * i, easing: "cubic-bezier(.15,.8,.2,1)" });
      page.querySelector("h1").animate([{ color: "var(--accent)" }, { color: "var(--ink)" }], pace * 3);
    }
  }
}
function fit() {
  const page = $("#page");
  page.style.fontSize = "15px";
  for (let size = 14; size >= 10 && page.scrollHeight > page.clientHeight; size--) page.style.fontSize = `${size}px`;
}
window.addEventListener("resize", fit);
function draw(frame) {
  position = frame;
  const at = Math.min(score.at.length - 1.001, barOf(score.at, frame));
  const s = program.findLast((s) => s.bar <= at);
  if (s !== section) showSection(s);
  const local = at - s.bar;
  const part = selected === s.root ? null : selected ?? s.turns[Math.floor(local / s.span)];
  const fn = choosePart(part, frame);
  if (fn && (fn !== focus || part !== viewed)) display(fn, part);
  lit = heard.at(frame, 4400);
  const hit = lit.findLast((e) => e.p === part?.p);
  const value = hit && (hit.what || s.pitches.get(`${hit.p}:${hit.f}`)?.join(" "));
  const result = $("h1 output");
  if (curves.length) {
    const note = part?.events.find(([f, n]) => f <= frame && frame < f + n);
    const x = note ? (frame - note[0]) / note[1] : -1;
    for (const knots of curves) knots.forEach((el, i) => {
      const weight = Math.max(0, 1 - Math.abs(i - x * (knots.length - 1)));
      el.style.color = weight ? `color-mix(in srgb, var(--accent) ${Math.round(100 * weight)}%, var(--ink))` : "";
    });
  }
  if (result && result.textContent !== (value || "")) result.textContent = value || "";
  for (const b of $("#parts").children) {
    const p = Number(b.dataset.p), lane = s.parts.find((v) => v.p === p);
    const t = lit.findLast((e) => e.p === p)?.t ?? lane.events.find(([f]) => f >= frame)?.[2] ?? lane.events.at(-1)[2];
    if (Number(b.dataset.t) !== t) {
      b.dataset.t = t;
      cells = cells.filter((c) => !b.contains(c.el));
      const line = b.lastChild;
      line.replaceChildren();
      const child = lane.bodies.find((f) => f.literals.some((l) => l.t === t));
      if (child && child !== s.root) add("i", line, `${child.name}() → `);
      tokens(line, score.texts[t], t, p);
    }
  }
  for (const c of cells) {
    const note = lit.find((e) => e.p === c.p && e.t === c.t && e.a === c.a);
    const active = !!note;
    if (active && c.frame !== note.f) {
      c.frame = note.f;
      if (!reduced.matches && c.el.parentElement.tagName === "PRE") {
        c.el.animate([{ opacity: 0.56 }, { opacity: 1 }], 85);
      }
    }
    if (active === c.el.classList.contains("on")) continue;
    c.el.classList.toggle("on", active);
    const line = c.el.parentElement;
    if (active && line.tagName === "SPAN" && line.scrollWidth > line.clientWidth) {
      line.scrollLeft = c.el.offsetLeft - line.clientWidth / 2;
    }
  }
  if (lastBeat !== Math.floor(at * 4)) {
    lastBeat = Math.floor(at * 4);
    $("#seek").value = Math.floor(at);
    $("time").textContent = `${clock(frame)} / ${clock(score.frames)}`;
  }
}
function loop() {
  if (score && host.now?.score === score && host.playing) draw(host.frame);
  requestAnimationFrame(loop);
}
function seek(to) {
  if (!score) return;
  bar = Math.max(0, Math.min(score.at.length - 2, Math.floor(to)));
  selected = null;
  heard.forget(); draw(score.at[bar] + 1200);
  if (host.out || !host.coming) open(); else host.coming.bar = bar;
}
function report({ written, playing, ended, fault }) {
  if (fault) { $("#page").textContent = fault; state(false); return; }
  if (ended) { state(false); return; }
  if (playing) score = playing;
  if (!written) return;
  score = written;
  heard = new Heard(score);
  program = read();
  $("#title").textContent = score.title;
  $("#key").textContent = `${score.key} · ${score.bpm} bpm`;
  $("#seek").max = score.at.length - 2;
  $("ol").replaceChildren();
  program.forEach((s) => {
    const b = add("button", add("li", $("ol")), `${s.name}()`, () => seek(s.bar));
    b.dataset.num = pad(s.bar + 1);
  });
  lastBeat = -1;
  draw(score.at[bar] + 1200);
}
function state(on) {
  running = on;
  $("#play").textContent = on ? "Ⅱ Pause" : "▶ Play";
  $("#play").ariaLabel = on ? "Pause" : "Play";
}
let changing = false;
async function play() {
  state(!running);
  if (changing) return;
  changing = true;
  try {
    await host.sound();
    let wanted;
    do {
      wanted = running;
      if (wanted) {
        if (host.status.ended && !host.coming) seek(0);
        await host.resume();
      } else await host.pause();
    } while (wanted !== running);
  } catch (e) { report({ fault: e.message }); }
  finally { changing = false; }
}
function open() { host.open(path(genre), code, `${genre}/${number}`, { bar }); }
function load() {
  const [id, n] = location.hash.slice(1).split("/");
  genre = genres.includes(id) ? id : genres[0];
  number = Math.min(9999, Math.max(1, Math.trunc(Number(n)) || 1));
  document.body.dataset.genre = genre;
  $("#number").value = number;
  $("nav").replaceChildren();
  for (const g of genres) {
    const a = add("a", $("nav"), g.replace("-", " "));
    a.href = `#${g}/${number}`;
    a.toggleAttribute("aria-current", g === genre);
  }
  code = host.files[path(genre)];
  bar = 0; score = null;
  if (code) open(); else report({ fault: "Song file unavailable" });
}
function next() { location.hash = `${genre}/${number % 9999 + 1}`; }
// Unlock sound in the gesture, even while the song files are in flight.
// Host starts the worker as soon as both the score and output are ready.
$("#play").onclick = play;
window.onkeydown = (e) => {
  if (e.metaKey || e.altKey || e.ctrlKey) return;
  if (e.key === " ") {
    e.preventDefault();
    if (!e.repeat) play();
    return;
  }
  if (!score || e.target.matches("input")) return;
  if (e.key === "ArrowRight" && e.shiftKey) next();
  else if (e.key === "ArrowRight" || e.key === "ArrowLeft") seek(+$("#seek").value + (e.key === "ArrowRight" ? 4 : -4));
  else return;
  e.preventDefault();
};
try {
  await host.start();
  load();
  window.onhashchange = load;
  $("#next").onclick = next;
  $("#number").onchange = (e) => location.hash = `${genre}/${e.target.value}`;
  $("#seek").oninput = (e) => seek(+e.target.value);
  $("#seek").onchange = (e) => e.target.blur();
  loop();
} catch (e) { report({ fault: e.message }); }
