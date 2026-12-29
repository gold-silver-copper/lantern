// The studio: the song's text, what of it sounds, and the buttons.

import { SONGS } from "../songs/index.js";
import { Host } from "./host.js";
import { wav } from "../engine/wav.js";
import { Stage } from "./stage.js";
import { look } from "./scenes.js";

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
const lights = globalThis.Highlight && CSS.highlights ? Object.fromEntries(["aside", "say", "word", "wrong"].map((n, i) => {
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
  const { css, grounds } = look(name);
  document.documentElement.style.setProperty("--hot", css[1]);
  document.documentElement.style.setProperty("--ground", grounds[0]);
  document.documentElement.style.setProperty("--raised", grounds[1]);
  score = null;
  paint();
  host.open(name, code, seed());
}
const next = () => go(at.name, at.number + 1);

let typing;
by("code").addEventListener("input", () => {
  dark(); lights?.wrong.clear();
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
const view = () => { const bare = document.body.classList.toggle("bare"); by("view").setAttribute("aria-pressed", String(bare)); by("view").textContent = bare ? "Show the code" : "Hide the code"; };
by("view").onclick = view;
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
  if (e.code === "KeyV") { e.preventDefault(); view(); }
  if (e.code === "KeyN" && !by("next").disabled) { e.preventDefault(); next(); }
});

for (const { file } of SONGS) {
  const b = Object.assign(document.createElement("button"), { type: "button", textContent: file.replace("-", " ") });
  b.dataset.name = file;
  b.onclick = () => go(file, file === at.name ? at.number : 1);
  by("genres").append(b);
}

// ---- What sounds ----
const stage = new Stage(by("light"), by("words"));
/** A colour for each player, and three ages of it: struck, sounding, going. */
const AGES = 3;
const inks = lights ? Array.from({ length: 16 * AGES }, (_, i) => { const h = new Highlight(); h.priority = 10 + (AGES - (i % AGES)); CSS.highlights.set(`p${i}`, h); return h; }) : [];
const colours = document.head.appendChild(document.createElement("style"));
const dark = () => { for (const h of inks) h.clear(); };
let lit = { from: 0, on: new Map() };

function show(s) {
  score = s;
  lit = { from: 0, on: new Map() };
  dark();
  const { css } = look(at.name);
  colours.textContent = css.flatMap((c, i) => [0, 1].flatMap((k) => { const n = (i + 8 * k) * AGES; return [
    `::highlight(p${n}) { background-color: ${c}; color: #0c0710; }`,
    `::highlight(p${n + 1}) { background-color: color-mix(in srgb, ${c} 48%, #0c0710); color: #fff; }`,
    `::highlight(p${n + 2}) { background-color: color-mix(in srgb, ${c} 20%, #0c0710); color: ${c}; }`,
  ]; })).join("\n");
  by("title").textContent = s.title;
  document.title = `${s.title} · lantern`;
  by("about").textContent = `${s.kind || at.name.replace("-", " ")}, ${s.bpm} bpm, ${s.key}, ${clock(s.sounding / s.rate)}`;
  by("form").replaceChildren(...s.sections.map((x) => {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: x.name || `${x.bar + 1}`, title: `${x.name} (bar ${x.bar + 1})` });
    b.style.setProperty("--heat", x.heat);
    b.style.flexGrow = x.bars;
    b.onclick = () => { if (begun) host.open(at.name, by("code").value, seed(), { bar: x.bar }); };
    return b;
  }));
  stage.open(s, at.name, host.now?.reels);
  place();
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function light(frame) {
  if (!score) return;
  // (Gone back: from the start of what could still sound.)
  if (lit.last > frame) { lit = { from: 0, on: new Map() }; stage.forget(); }
  lit.last = frame;
  for (; lit.from < score.lit.length && score.lit[lit.from][0] <= frame; lit.from++) {
    const [f, n, t, a, b, p, what] = score.lit[lit.from];
    if (f + n < frame - score.perBar) continue;
    stage.said(p, t, a, b, f, n, typeof what === "string" ? what : "");
    if (places[t] >= 0) lit.on.set(`${t}/${a}`, [f, f + Math.max(n * 0.92, 3000), places[t] + a, places[t] + b, p]);
  }
  if (!lights) return;
  dark();
  for (const [k, [from, until, a, b, p]] of lit.on) {
    if (until + 9000 < frame) { lit.on.delete(k); continue; }
    inks[(p % 16) * AGES + (frame > until ? 2 : frame - from < 3600 ? 0 : 1)].add(range(a, b));
  }
}

let slow = 0;
function tick() {
  requestAnimationFrame(tick);
  if (document.hidden) return;
  const frame = host.frame;
  if (host.now?.reels) stage.reels(host.now.reels);
  if (host.playing || !lit.on.size) light(frame);
  stage.draw(frame, host.playing ? host.trace(frame) : null, host.playing);
  if (score && slow++ % 6 === 0) {
    const bar = frame / score.perBar;
    score.sections.forEach((s, i) => {
      const b = by("form").children[i];
      const here = begun && bar >= s.bar && bar < s.bar + s.bars;
      if ((b.getAttribute("aria-current") === "true") !== here) b.setAttribute("aria-current", String(here));
      b.style.setProperty("--gone", begun ? Math.min(1, Math.max(0, (bar - s.bar) / s.bars)).toFixed(3) : 0);
    });
    const { lost, have } = host.status;
    by("health").textContent = begun ? `${clock(frame / score.rate)}  ${(have / 48000).toFixed(1)} s in hand  ${(lost / 48).toFixed(0)} ms lost${host.cost ? `  ${(host.cost / 10).toFixed(1)}% of a core` : ""}` : "";
  }
}

globalThis.lantern = { host, go, get score() { return score; }, get lit() { return lit; }, stage };

try {
  by("play").disabled = true;
  await host.start();
  const [, name, number] = /^#([\w-]+)(?:\/(\d+))?$/.exec(location.hash) ?? [];
  await go(SONGS.some((s) => s.file === name) ? name : SONGS[0].file, Number(number) || 1);
  ready();
  tick();
} catch (e) { say(`It could not start: ${e.message}`, true); }
