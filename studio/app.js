// The page: a song as a landscape one can walk in, a mood, and its text for who wants to change it.

import { MENU } from "../songs/index.js";
import { Host } from "./host.js";
import { wav } from "../engine/wav.js";
import { RATE, barOf } from "../engine/bars.js";
import { Land, look } from "./land.js";

const by = (id) => document.getElementById(id), root = document.documentElement;
let quiet = 0;
/** Says something; what is no fault goes again. */
const say = (text, bad = false) => { clearTimeout(quiet); by("say").textContent = text; by("say").classList.toggle("bad", bad); if (text && !bad) quiet = setTimeout(() => say(""), 5000); };
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const names = (file) => file.replaceAll("-", " ");

/** Texts as they were and as a visitor has them: a genre by its name, a song by its whole address. */
const originals = new Map(), drafts = new Map(), writing = new Map();
let at = { name: MENU[0].file, number: 1, mood: "" }, tab = "song", heard = "", score = null, asked = 0;

const seed = () => `${at.name}/${at.number}${at.mood && `~${at.mood}`}`;
const shows = () => (tab === "genre" ? at.name : seed());
const code = (which) => drafts.get(which) ?? originals.get(which);
const land = new Land(by("land"));

const host = new Host((m) => {
  if (m.fault !== undefined) {
    say(`${m.line ? `Line ${m.line}: ` : ""}${m.fault}${host.now ? " The version before goes on." : ""}`, true);
    mark(m.line);
    by("play").disabled = false; playing(!!host.now);
  }
  if (m.written) { mark(null); if (!host.now) show(m.written); }
  if (m.playing) { show(m.playing); by("play").disabled = false; playing(true); if (by("say").classList.contains("bad")) say(""); }
  if (m.ended) { if (drafts.has(heard)) playing(false); else next(); }
});
const playing = (on) => { by("play").classList.toggle("on", on); by("play").setAttribute("aria-label", on ? "Pause" : "Play"); };

/** Has a text be heard: the song's own if somebody changed it, or its genre's program, for that is the same song. */
function open(which, how) {
  heard = which;
  return host.open(at.name, which === at.name || !drafts.has(which) ? code(at.name) : code(which), seed(), how);
}

function show(s) {
  score = s;
  by("title").textContent = s.title;
  by("about").textContent = [names(s.kind || at.name), clock(s.at.at(-1) / RATE), `${s.bpm} bpm`, s.key].join("  ·  ");
  document.title = `${s.title} · lantern`;
  land.open(s, at.name);
  by("marks").replaceChildren(...s.sections.map((x) => {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: x.name || "·", title: x.name });
    b.style.left = `${(100 * s.at[x.bar]) / s.at.at(-1)}%`;
    b.style.width = `${(100 * (s.at[x.bar + x.bars] - s.at[x.bar])) / s.at.at(-1)}%`;
    b.onclick = () => jump(x.bar);
    return b;
  }));
  place();
}
/** Goes to a bar; who has not begun yet begins there. */
async function jump(bar) {
  if (!host.out) { await play(); if (!host.out) return; }
  open(heard, { bar });
  if (host.context.state !== "running") { await host.resume(); playing(true); }
}
by("land").onclick = (e) => { if (score) jump(Math.min(score.at.length - 2, Math.floor(barOf(score.at, (e.offsetX / by("land").clientWidth) * score.at.at(-1))))); };

// ---- Where one is ----
async function go(name, number = 1, mood = at.mood, how) {
  const mine = ++asked;
  if (!originals.has(name)) {
    try {
      const answer = await fetch(`songs/${name}.js`);
      if (!answer.ok) throw new Error(`the song did not load (${answer.status})`);
      originals.set(name, await answer.text());
    } catch (e) { if (mine === asked) say(e.message, true); return; }
    if (mine !== asked) return;
  }
  at = { name, number, mood };
  history.replaceState(null, "", `#${seed()}`);
  by("number").value = number;
  for (const b of by("genres").children) b.setAttribute("aria-pressed", String(b.dataset.name === name));
  const row = by("genres"), here = row.querySelector('[aria-pressed="true"]');
  if (here) row.scrollLeft = here.offsetLeft - row.offsetLeft - (row.clientWidth - here.offsetWidth) / 2;
  for (const x of document.querySelectorAll("[data-mood]")) x.value = new RegExp(`${x.dataset.mood}(\\d+)`).exec(mood)?.[1] ?? 50;
  const { ground, glow, inks } = look(name);
  root.style.setProperty("--ground", ground); root.style.setProperty("--glow", glow); root.style.setProperty("--hot", inks[0]);
  open(seed(), how);
  if (!host.context) by("play").disabled = false;
  if (!by("desk").hidden) lay();
}
const next = () => go(at.name, at.number + 1);
const addressed = () => {
  const [, name, number, mood = ""] = /^#([\w-]+)(?:\/(\d{1,6}))?(?:~((?:[dlw]\d{1,3})+))?$/.exec(location.hash) ?? [];
  return MENU.some((s) => s.file === name) ? [name, Math.max(1, Number(number) || 1), mood] : [MENU[0].file, 1, ""];
};
addEventListener("hashchange", () => { if (location.hash !== `#${seed()}`) go(...addressed()); });
for (const { file, says } of MENU) {
  const b = Object.assign(document.createElement("button"), { type: "button", textContent: names(file), title: says });
  b.dataset.name = file;
  b.onclick = () => go(file, file === at.name ? at.number : 1);
  by("genres").append(b);
}
for (const x of document.querySelectorAll("[data-mood]")) x.onchange = () => {
  const all = [...document.querySelectorAll("[data-mood]")], mood = all.every((i) => Number(i.value) === 50) ? "" : all.map((i) => `${i.dataset.mood}${i.value}`).join("");
  if (host.now) say("From the next bar.");
  go(at.name, at.number, mood, { keep: true });
};

// ---- The text ----
const ink = by("shown").appendChild(document.createTextNode(""));
const lights = globalThis.Highlight && CSS.highlights ? Object.fromEntries(["aside", "say", "word", "wrong", "now"].map((n, i) => { const h = new Highlight(); h.priority = i; CSS.highlights.set(n, h); return [n, h]; })) : null;
const range = (from, to) => new StaticRange({ startContainer: ink, startOffset: from, endContainer: ink, endOffset: Math.min(to, ink.length) });
const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(import|from|export|default|const|let|function|return|yield|for|of|if|else|new|null|true|false)\b/g;
let places = [], typing = 0;
function paint() {
  const text = by("code").value;
  ink.data = `${text}\n`;
  if (lights) {
    for (const n of ["aside", "say", "word"]) lights[n].clear();
    for (const m of text.matchAll(TOKEN)) lights[m[1] ? "aside" : m[2] ? "say" : "word"].add(range(m.index, m.index + m[0].length));
  }
  place();
}
/** Where each of a score's texts stands on the page. */
function place() { const text = by("code").value; lights?.now.clear(); places = by("desk").hidden ? [] : (score?.texts ?? []).map((t) => (t.trim() ? text.indexOf(t) : -1)); }
function mark(line) {
  lights?.wrong.clear();
  if (!line || !lights || heard !== shows()) return;
  const lines = by("code").value.split("\n"), from = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
  lights.wrong.add(range(from, from + (lines[line - 1]?.length ?? 0) + 1));
}
/** Has the text that is asked for on the page; a song's own is written out when somebody first wants to see it. */
async function lay() {
  const which = shows(), { name } = at;
  const set = () => {
    const text = code(which);
    by("code").value = text ?? ""; by("code").readOnly = text === undefined;
    for (const b of by("tabs").children) b.setAttribute("aria-pressed", String(b.dataset.tab === tab));
    by("revert").hidden = !drafts.has(which);
    paint();
  };
  set(); by("editor").scrollTop = 0;
  if (code(which) !== undefined) return;
  const program = code(name);
  if (!writing.has(which)) writing.set(which, host.write(name, program, which).finally(() => writing.delete(which)));
  try {
    const text = await writing.get(which);
    // (Somebody has changed the program meanwhile: that was the song of the one before.)
    if (code(name) !== program) return lay();
    originals.set(which, text);
  } catch (e) { if (which === shows()) say(`This song cannot be written out: ${e.message}`, true); return; }
  if (which === shows() && by("code").readOnly) set();
}
for (const b of by("tabs").children) b.onclick = () => { tab = b.dataset.tab; lay(); };
/** Another program writes other songs: what was written out by the one before is no longer so. */
const forget = () => { if (tab === "genre") for (const k of [...originals.keys()]) if (k.startsWith(`${at.name}/`)) originals.delete(k); };
by("code").addEventListener("input", () => {
  const which = shows(), text = by("code").value;
  // (Kept at once, for one may go elsewhere before it is heard.)
  if (text === originals.get(which)) drafts.delete(which); else drafts.set(which, text);
  forget();
  by("revert").hidden = !drafts.has(which);
  lights?.wrong.clear(); paint(); clearTimeout(typing);
  typing = setTimeout(() => { if (which === shows()) open(which, { keep: true }); }, 450);
});
by("revert").onclick = () => { clearTimeout(typing); drafts.delete(shows()); forget(); open(shows(), { keep: true }); lay(); };
by("view").onclick = () => {
  const on = by("desk").hidden;
  by("desk").hidden = !on; document.body.classList.toggle("coding", on); by("view").setAttribute("aria-expanded", String(on));
  if (on) lay(); else place();
};

// ---- The deck ----
async function play() {
  try {
    if (!host.out) {
      by("play").disabled = true; say("It begins in a moment.");
      await host.sound();
      // (Without an output device a browser never answers.)
      await Promise.race([host.context.resume(), new Promise((_, no) => setTimeout(() => no(new Error("This browser gives no sound. Is there a speaker or a headphone it can use?")), 4000))]);
      return;
    }
    if (!host.now || host.status.ended) { open(heard); return; }
    if (host.context.state === "running") { playing(false); await host.pause(); } else { await host.resume(); playing(true); }
  } catch (e) { by("play").disabled = false; say(e.message, true); }
}
by("play").onclick = play;
by("next").onclick = next;
by("number").onchange = () => { const n = Math.round(Number(by("number").value)); if (n >= 1 && n <= 999999) go(at.name, n); else by("number").value = at.number; };
by("volume").oninput = () => host.loud(Number(by("volume").value) ** 2);
by("share").onclick = async () => { try { await navigator.clipboard.writeText(location.href); say("The link to this song is copied."); } catch { say(location.href); } };
by("save").onclick = async () => {
  by("save").disabled = true;
  try {
    const name = `${seed().replace(/[/~]/g, "-")}.wav`, { chunks } = await host.whole(at.name, code(drafts.has(heard) ? heard : at.name), seed(), (x) => { by("save").textContent = `${Math.round(x * 100)}%`; });
    const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([wav(chunks, RATE)], { type: "audio/wav" })), download: name });
    link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    say(`Saved ${name}.`);
  } catch (e) { say(`Not saved: ${e.message}`, true); }
  by("save").disabled = false; by("save").textContent = "Save";
};
addEventListener("keydown", (e) => {
  if (e.target === by("code")) { if (e.key === "Escape") by("code").blur(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches("input")) return;
  if (e.code === "Space" && !e.target.matches("button")) { e.preventDefault(); if (!by("play").disabled) play(); }
  if (e.key === "n") next();
  if (e.key === "c") by("view").click();
  if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && score && host.out) jump(Math.min(score.at.length - 2, Math.max(0, Math.floor(barOf(score.at, host.frame)) + (e.key === "ArrowRight" ? 8 : -8))));
});

// ---- What sounds ----
let slow = 0;
function tick() {
  requestAnimationFrame(tick);
  if (document.hidden || !score) return;
  const { frame } = host;
  land.draw(host.now ? frame : 0, host.playing);
  if (slow++ % 6) return;
  const bar = host.now ? barOf(score.at, frame) : -1;
  score.sections.forEach((s, i) => { const b = by("marks").children[i], here = String(bar >= s.bar && bar < s.bar + s.bars); if (b.getAttribute("aria-current") !== here) b.setAttribute("aria-current", here); });
  if (lights && !by("desk").hidden && host.playing) {
    lights.now.clear();
    for (const [f, n, t, a, b] of score.lit) { if (f > frame) break; if (frame < f + Math.max(n, 4000) && places[t] >= 0) lights.now.add(range(places[t] + a, places[t] + b)); }
  }
}

globalThis.lantern = { host, go, land, get score() { return score; } };

try { await host.start(); tick(); await go(...addressed()); } catch (e) { say(`It could not start: ${e.message}`, true); }
