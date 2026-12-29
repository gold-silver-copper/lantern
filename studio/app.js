// The studio: the song's text, what of it sounds, and the buttons.

import { SONGS } from "../songs/index.js";
import { Host } from "./host.js";
import { wav } from "../engine/wav.js";

const by = (id) => document.getElementById(id);
const say = (text, bad = false) => { by("say").textContent = text; by("say").classList.toggle("bad", bad); };

const HINT = "Change the text: you hear it from the next bar.";
const SETTING = "Setting up the players.";

const originals = new Map();
/** What a visitor made of a song, kept while they look at another. */
const drafts = new Map();
let at = { name: SONGS[0].file, number: 1 };
let score = null;
let places = [];
let begun = false;

const host = new Host((m) => {
  if (m.fault !== undefined) {
    say(m.line ? `Line ${m.line}: ${m.fault}` : m.fault, true);
    mark(m.line);
    if (host.now) by("say").append(" The version before goes on.");
    else { ready(); if (begun) by("play").textContent = "Play again"; }
  }
  if (m.written) { mark(null); if (!host.now) show(m.written); }
  if (m.from) say(`Heard from bar ${m.from}.`);
  if (m.playing) {
    show(m.playing); ready();
    by("play").textContent = "Pause";
    if (by("say").textContent === SETTING || by("say").className === "bad") say(edited() ? "Your version plays." : HINT);
  }
  if (m.ended && SONGS.find((s) => s.file === at.name).numbered && !edited()) next();
  else if (m.ended) { by("play").textContent = "Play again"; }
});
const ready = () => { by("play").disabled = false; };
const seed = () => `${at.name}/${at.number}`;
const edited = () => by("code").value !== originals.get(at.name);

// ---- The text ----
const shown = by("shown");
const ink = shown.appendChild(document.createTextNode(""));
const lights = globalThis.Highlight && CSS.highlights ? Object.fromEntries(["aside", "say", "word", "wrong", "lit"].map((n, i) => {
  const h = new Highlight();
  h.priority = i;
  CSS.highlights.set(n, h);
  return [n, h];
})) : null;
const range = (from, to) => {
  const r = new StaticRange({ startContainer: ink, startOffset: from, endContainer: ink, endOffset: Math.min(to, ink.length) });
  return r;
};
const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(import|from|export|default|const|let|function|return|yield|for|of|if|else|new|null|true|false)\b/g;

function paint() {
  const text = by("code").value;
  ink.data = `${text}\n`;
  if (lights) {
    for (const n of ["aside", "say", "word"]) lights[n].clear();
    for (const m of text.matchAll(TOKEN)) lights[m[1] ? "aside" : m[2] ? "say" : "word"].add(range(m.index, m.index + m[0].length));
  }
  place();
}
/** Where each of a score's texts stands on the page (none: it is not there as written). */
function place() {
  const text = by("code").value;
  places = (score?.texts ?? []).map((t) => (t.trim() ? text.indexOf(t) : -1));
}
function mark(line) {
  lights?.wrong.clear();
  if (!line || !lights) return;
  const lines = by("code").value.split("\n");
  const from = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
  lights.wrong.add(range(from, from + (lines[line - 1]?.length ?? 0) + 1));
}

async function original(name) {
  if (!originals.has(name)) {
    const answer = await fetch(`songs/${name}.js`);
    if (!answer.ok) throw new Error(`the song did not load (${answer.status})`);
    originals.set(name, await answer.text());
  }
  return originals.get(name);
}

/** Opens a song; it takes over at once. */
async function go(name, number = 1) {
  if (by("code").value && edited()) drafts.set(at.name, by("code").value);
  const code = drafts.get(name) ?? await original(name);
  await original(name);
  at = { name, number };
  history.replaceState(null, "", `#${name}/${number}`);
  by("code").value = code;
  by("editor").scrollTop = 0;
  by("number").value = number;
  const { numbered } = SONGS.find((s) => s.file === name);
  by("number").disabled = by("next").disabled = !numbered;
  for (const b of by("genres").children) b.setAttribute("aria-pressed", String(b.dataset.name === name));
  by("revert").hidden = !edited();
  score = null;
  paint();
  host.open(name, code, seed());
}
const next = () => go(at.name, at.number + 1);

let typing;
by("code").addEventListener("input", () => {
  lights?.lit.clear(); lights?.wrong.clear();
  paint();
  by("revert").hidden = !edited();
  clearTimeout(typing);
  typing = setTimeout(change, 450);
});
function change() {
  if (edited()) drafts.set(at.name, by("code").value); else drafts.delete(at.name);
  host.open(at.name, by("code").value, seed(), { keep: true });
}
by("code").addEventListener("keydown", (e) => {
  // (Escape first, and Tab goes on to the next control as everywhere.)
  if (e.key === "Escape") by("code").blur();
});
by("revert").onclick = () => {
  by("code").value = originals.get(at.name);
  paint(); by("revert").hidden = true;
  change();
};

// ---- The deck ----
async function play() {
  const button = by("play");
  try {
    if (!begun) {
      begun = true;
      button.disabled = true;
      say(SETTING);
      await host.sound();
      // (Without an output device a browser never answers.)
      await Promise.race([host.context.resume(), new Promise((_, no) => setTimeout(() => no(new Error("This browser gives no sound. Is there a speaker or a headphone it can use?")), 4000))]);
      if (host.coming?.score) host.begin(host.coming);
      return;
    }
    if (!host.now || host.status.ended) { button.disabled = true; host.open(at.name, by("code").value, seed()); return; }
    if (host.context.state === "running") { await host.pause(); button.textContent = "Play"; }
    else { await host.resume(); button.textContent = "Pause"; }
  } catch (e) { begun = !!host.out; ready(); say(e.message, true); }
}
by("play").onclick = play;
by("next").onclick = next;
by("number").onchange = () => {
  const n = Math.round(Number(by("number").value));
  if (n >= 1 && n <= 999999) go(at.name, n); else by("number").value = at.number;
};
by("volume").oninput = () => host.loud(Number(by("volume").value) ** 2);
by("save").onclick = async () => {
  by("save").disabled = true;
  try {
    const name = `${at.name}-${at.number}.wav`;
    const { chunks, rate } = await host.whole(at.name, by("code").value, seed(), (x) => { by("save").textContent = `Saving ${Math.round(x * 100)}%`; });
    const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([wav(chunks, rate)], { type: "audio/wav" })), download: name });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    say(`Saved ${name}.`);
  } catch (e) { say(`Not saved: ${e.message}`, true); }
  by("save").disabled = false;
  by("save").textContent = "Save as WAV";
};
addEventListener("keydown", (e) => {
  if (!e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.code === "KeyP") { e.preventDefault(); if (!by("play").disabled) play(); }
  if (e.code === "KeyN" && !by("next").disabled) { e.preventDefault(); next(); }
});

for (const { file } of SONGS) {
  const b = Object.assign(document.createElement("button"), { type: "button", textContent: file.replace("-", " ") });
  b.dataset.name = file;
  b.onclick = () => go(file, file === at.name ? at.number : 1);
  by("genres").append(b);
}

// ---- What sounds ----
let lit = { from: 0, on: new Map() };
let lanes = [];
function show(s) {
  score = s;
  lit = { from: 0, on: new Map() };
  by("title").textContent = s.title;
  document.title = `${s.title} · lantern`;
  by("about").textContent = `${at.name.replace("-", " ")}, ${s.bpm} bpm, ${s.key}, ${clock(s.sounding / s.rate)}`;
  by("form").replaceChildren(...s.sections.map((x) => {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: x.name || `${x.bar + 1}`, title: `${x.name} (bar ${x.bar + 1})` });
    b.style.setProperty("--heat", x.heat);
    b.style.flexGrow = x.bars;
    b.onclick = () => { if (begun) host.open(at.name, by("code").value, seed(), { bar: x.bar }); };
    return b;
  }));
  lanes = s.players.map((name, p) => {
    const events = s.events.filter((e) => e[2] === p);
    const pitches = events.map((e) => e[3]).filter((k) => typeof k === "number");
    const names = [...new Set(events.map((e) => e[3]).filter((k) => typeof k === "string"))];
    return { name, events, low: Math.min(...pitches), high: Math.max(...pitches), names };
  });
  place();
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const canvas = by("lanes");
const g = canvas.getContext("2d");
new ResizeObserver(() => {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
}).observe(canvas);

/** Two bars behind what is heard, four ahead, a lane for each player. */
function draw(frame) {
  const [w, h, k] = [canvas.width, canvas.height, devicePixelRatio];
  g.clearRect(0, 0, w, h);
  if (!score) return;
  const side = Math.min(90 * k, w * 0.18);
  const from = frame - score.perBar * 1.2, span = score.perBar * 5.2;
  const x = (f) => side + ((f - from) / span) * (w - side);
  const each = h / lanes.length;
  g.font = `${Math.min(12 * k, each * 0.7)}px system-ui, sans-serif`;
  g.textBaseline = "middle";
  g.fillStyle = "#c9cfc4";
  for (let b = Math.ceil(from / score.perBar); b * score.perBar < from + span; b++) if (b >= 0) g.fillRect(x(b * score.perBar), 0, k, h);
  lanes.forEach((lane, i) => {
    const top = i * each + 2 * k, high = each - 4 * k;
    let sounds = false;
    const range = lane.names.length ? lane.names.length : Math.max(6, lane.high - lane.low + 1);
    const thick = Math.max(2 * k, Math.min(high / range, 7 * k));
    for (let j = first(lane.events, from - score.perBar * 4); j < lane.events.length; j++) {
      const [f, n, , what, vel] = lane.events[j];
      if (f > from + span) break;
      if (f + n < from) continue;
      const y = typeof what === "number" ? (lane.high - what) / range : lane.names.indexOf(what) / range;
      const now = f <= frame && frame < f + Math.max(n, 3000);
      sounds ||= now;
      const a = Math.max(side, x(f));
      g.globalAlpha = now ? 1 : 0.35 + 0.5 * vel;
      g.fillStyle = now ? "#ff6a2b" : "#14606b";
      g.fillRect(a, top + y * (high - thick), Math.max(2 * k, x(f + n) - a - k), thick);
    }
    g.globalAlpha = 1;
    g.fillStyle = sounds ? "#1b2a2f" : "#5d6b69";
    g.fillText(lane.name, 14 * k, top + high / 2);
  });
  g.fillStyle = "#1b2a2f";
  g.fillRect(x(frame), 0, 1.5 * k, h);
}
/** The first event at a frame or after it. */
function first(events, f) {
  let [a, b] = [0, events.length];
  while (a < b) { const m = (a + b) >> 1; events[m][0] < f ? (a = m + 1) : (b = m); }
  return a;
}

function light(frame) {
  if (!lights || !score) return;
  // (Gone back: from the start of what could still sound.)
  if (lit.last > frame) lit = { from: 0, on: new Map() };
  lit.last = frame;
  for (; lit.from < score.lit.length && score.lit[lit.from][0] <= frame; lit.from++) {
    const [f, n, t, a, b] = score.lit[lit.from];
    const until = f + Math.max(n * 0.9, 4200);
    if (until < frame || !(places[t] >= 0)) continue;
    lit.on.set(`${t}/${a}`, [until, places[t] + a, places[t] + b]);
  }
  lights.lit.clear();
  for (const [k, [until, a, b]] of lit.on) until < frame ? lit.on.delete(k) : lights.lit.add(range(a, b));
}

let slow = 0;
function tick() {
  requestAnimationFrame(tick);
  if (document.hidden) return;
  const frame = host.frame;
  draw(frame);
  if (host.playing || !lit.on.size) light(frame);
  if (score && slow++ % 12 === 0) {
    const bar = frame / score.perBar;
    score.sections.forEach((s, i) => {
      const b = by("form").children[i];
      const here = begun && bar >= s.bar && bar < s.bar + s.bars;
      if ((b.getAttribute("aria-current") === "true") !== here) b.setAttribute("aria-current", String(here));
    });
    const { lost, have } = host.status;
    by("health").textContent = begun ? `${clock(frame / score.rate)}  ${(have / 48000).toFixed(1)} s in hand  ${(lost / 48).toFixed(0)} ms lost${host.cost ? `  ${(host.cost / 10).toFixed(1)}% of a core` : ""}` : "";
  }
}

globalThis.lantern = { host, go, get score() { return score; }, get lit() { return lit; } };

try {
  by("play").disabled = true;
  await host.start();
  const [, name, number] = /^#([\w-]+)(?:\/(\d+))?$/.exec(location.hash) ?? [];
  await go(SONGS.some((s) => s.file === name) ? name : SONGS[0].file, Number(number) || 1);
  ready();
  tick();
} catch (e) { say(`It could not start: ${e.message}`, true); }
