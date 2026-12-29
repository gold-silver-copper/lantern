// The studio: the song's text, what of it sounds, and the buttons.

import { SONGS } from "../songs/index.js";
import { Host } from "./host.js";
import { wav } from "../engine/wav.js";
import { RATE, barOf } from "../engine/bars.js";
import { Stage, gone, look } from "./stage.js";

const by = (id) => document.getElementById(id);
const say = (text, bad = false) => { by("say").textContent = text; by("say").classList.toggle("bad", bad); };

const HINT = "Change the text: you hear it from the next bar.";
/** What the two texts are: a song written out, and the program that writes one for every number. */
const WHICH = { song: "Every line it plays, written out. A change here changes only this one.", genre: "The program that writes them all. A change here changes every song of the genre." };
const SETTING = "Setting up the players.";

/** The texts as they were, and what a visitor made of them, kept while they look at another: a genre by its name, a song by `name/number`. */
const originals = new Map(), drafts = new Map();
/** For each song the program that wrote it out, and whether it has: `{ program, done }`. */
const writers = new Map();
/** What is looked at; and which of the texts it is that is heard. */
let at = { name: SONGS[0].file, number: 1, tab: "song" }, heard = "";
let score = null;
let places = [];

const host = new Host((m) => {
  if (m.fault !== undefined) {
    say(m.line ? `Line ${m.line}: ${m.fault}` : m.fault, true);
    mark(m.line);
    if (host.now) by("say").append(" The version before goes on.");
    else { ready(); if (host.out) by("play").textContent = "Play again"; }
  }
  if (m.written) { mark(null); if (!host.now) show(m.written); }
  if (m.from) say(`Heard from bar ${m.from}.`);
  if (m.playing) {
    show(m.playing); ready(); ahead();
    by("play").textContent = "Pause";
    if (by("say").textContent === SETTING || by("say").className === "bad") say(edited() ? "Your version plays." : HINT);
  }
  if (m.ended && numbered(at.name) && !drafts.has(seed())) next();
  else if (m.ended) { by("play").textContent = "Play again"; }
});
const ready = () => { by("play").disabled = false; };
const numbered = (name) => SONGS.find((s) => s.file === name).numbered;
const seed = () => `${at.name}/${at.number}`;
/** Which text is shown. (A song without a number is its own program.) */
const shows = ({ name, number, tab } = at) => (tab === "genre" || !numbered(name) ? name : `${name}/${number}`);
const edited = () => drafts.has(shows());
const code = (which) => drafts.get(which) ?? originals.get(which);
/** Has what is heard be this version of a text. */
const open = (which, how) => { heard = which; host.open(at.name, code(which), seed(), how); };

// ---- The text ----
const shown = by("shown");
const ink = shown.appendChild(document.createTextNode(""));
const lights = globalThis.Highlight && CSS.highlights ? Object.fromEntries(["aside", "say", "word", "wrong"].map((n, i) => {
  const h = new Highlight();
  h.priority = i;
  CSS.highlights.set(n, h);
  return [n, h];
})) : null;
const range = (from, to) => new StaticRange({ startContainer: ink, startOffset: from, endContainer: ink, endOffset: Math.min(to, ink.length) });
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
  if (!line || !lights || heard !== shows()) return;
  const lines = by("code").value.split("\n");
  const from = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
  lights.wrong.add(range(from, from + (lines[line - 1]?.length ?? 0) + 1));
}

/** Has a text at hand: a genre's comes as a file, a song's is written by its genre as that is now. */
async function fetched(which) {
  const [name] = which.split("/");
  if (which !== name) {
    await fetched(name);
    const program = code(name);
    let w = writers.get(which);
    if (w?.program !== program) {
      w = { program };
      w.done = host.write(name, program, which).then((text) => { if (writers.get(which) === w) originals.set(which, text); });
      writers.set(which, w);
    }
    try { await w.done; } catch (e) { writers.delete(which); throw e; }
    return;
  }
  if (originals.has(which)) return;
  const answer = await fetch(`songs/${name}.js`);
  if (!answer.ok) throw new Error(`the song did not load (${answer.status})`);
  originals.set(name, await answer.text());
}

/** Puts the text that is looked at on the page. */
function lay() {
  by("code").value = code(shows());
  by("editor").scrollTop = 0;
  by("revert").hidden = !edited();
  for (const b of by("tabs").children) { b.setAttribute("aria-pressed", String(b.dataset.tab === at.tab)); b.hidden = !numbered(at.name) && b.dataset.tab === "genre"; }
  by("which").textContent = numbered(at.name) ? WHICH[at.tab] : "";
  lights?.wrong.clear();
  paint();
}

/** The last that was asked for: whoever comes back later than that is not wanted any more. */
let asked = 0;
/** Opens a song; it takes over at once. */
async function go(name, number = 1, tab = at.tab) {
  clearTimeout(typing); typing = 0;
  const mine = ++asked, to = { name, number, tab };
  let why = "";
  // (What cannot be written out is heard from its genre's program, and that is shown.)
  try { await fetched(shows(to)); } catch (e) { why = e.message; to.tab = "genre"; await fetched(name); }
  if (mine !== asked) return;
  at = to;
  history.replaceState(null, "", `#${name}/${number}`);
  by("number").value = number;
  by("number").disabled = by("next").disabled = !numbered(name);
  for (const b of by("genres").children) b.setAttribute("aria-pressed", String(b.dataset.name === name));
  const { inks: css, ground } = look(name);
  document.documentElement.style.setProperty("--hot", css[1]);
  document.documentElement.style.setProperty("--ground", ground[0]);
  document.documentElement.style.setProperty("--raised", ground[1]);
  score = null;
  lay();
  open(shows());
  if (why) say(`This song cannot be written out: ${why}`, true);
}
/** Writes the next song out while this one plays, so that nobody waits for it. */
const ahead = () => { if (numbered(at.name)) fetched(shows({ ...at, number: at.number + 1 })).catch(() => {}); };
/** Shows the other text. What is heard goes on until one of them is changed. */
async function turn(tab) {
  if (typing) change();
  const mine = ++asked, to = { ...at, tab };
  try { await fetched(shows(to)); } catch (e) { say(`This song cannot be written out: ${e.message}`, true); return; }
  if (mine !== asked) return;
  at = to;
  lay();
}
for (const b of by("tabs").children) b.onclick = () => turn(b.dataset.tab);
/** The song that the address asks for, or the first there is. */
const addressed = () => {
  const [, name, number] = /^#([\w-]+)(?:\/(\d{1,6}))?$/.exec(location.hash) ?? [];
  return SONGS.some((s) => s.file === name) ? [name, Number(number) || 1] : [SONGS[0].file, 1];
};
addEventListener("hashchange", () => go(...addressed()));
const next = () => go(at.name, at.number + 1);

/** The timer that waits for a hand to stop typing. */
let typing = 0;
by("code").addEventListener("input", () => {
  dark(); lights?.wrong.clear();
  keep(by("code").value);
  paint();
  clearTimeout(typing);
  typing = setTimeout(change, 450);
});
/** Remembers what a text has become. */
function keep(text) {
  const which = shows();
  if (text === originals.get(which)) drafts.delete(which); else drafts.set(which, text);
  by("revert").hidden = !edited();
}
const change = () => { clearTimeout(typing); typing = 0; open(shows(), { keep: true }); };
by("code").addEventListener("keydown", (e) => {
  // (Escape first, and Tab goes on to the next control as everywhere.)
  if (e.key === "Escape") by("code").blur();
});
by("revert").onclick = () => {
  by("code").value = originals.get(shows());
  keep(by("code").value);
  paint(); change();
};

// ---- The deck ----
async function play() {
  const button = by("play");
  try {
    if (!host.out) {
      button.disabled = true;
      say(SETTING);
      await host.sound();
      // (Without an output device a browser never answers.)
      await Promise.race([host.context.resume(), new Promise((_, no) => setTimeout(() => no(new Error("This browser gives no sound. Is there a speaker or a headphone it can use?")), 4000))]);
      return;
    }
    if (!host.now || host.status.ended) { button.disabled = true; open(heard); return; }
    if (host.context.state === "running") { await host.pause(); button.textContent = "Play"; }
    else { await host.resume(); button.textContent = "Pause"; }
  } catch (e) { ready(); say(e.message, true); }
}
by("play").onclick = play;
by("next").onclick = next;
by("number").onchange = () => {
  const n = Math.round(Number(by("number").value));
  if (n >= 1 && n <= 999999) go(at.name, n); else by("number").value = at.number;
};
const view = () => { const bare = document.body.classList.toggle("bare"); by("view").setAttribute("aria-pressed", String(bare)); by("view").textContent = bare ? "Show the editor" : "Hide the editor"; };
by("view").onclick = view;
by("volume").oninput = () => host.loud(Number(by("volume").value) ** 2);
by("save").onclick = async () => {
  by("save").disabled = true;
  try {
    const name = `${at.name}-${at.number}.wav`;
    const { chunks } = await host.whole(at.name, code(heard), seed(), (x) => { by("save").textContent = `Saving ${Math.round(x * 100)}%`; });
    const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([wav(chunks, RATE)], { type: "audio/wav" })), download: name });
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
  const b = Object.assign(document.createElement("button"), { type: "button", textContent: file.replaceAll("-", " ") });
  b.dataset.name = file;
  b.onclick = () => go(file, file === at.name ? at.number : 1);
  by("genres").append(b);
}

// ---- What sounds ----
const stage = new Stage(by("now"));
/** A colour for each player, and three ages of it: struck, sounding, going. */
const AGES = 3;
const inks = lights ? Array.from({ length: 16 * AGES }, (_, i) => { const h = new Highlight(); h.priority = 10 + (AGES - (i % AGES)); CSS.highlights.set(`p${i}`, h); return h; }) : [];
const colours = document.head.appendChild(document.createElement("style"));
const dark = () => { for (const h of inks) h.clear(); };

function show(s) {
  score = s;
  dark();
  const { inks: css } = look(at.name);
  colours.textContent = css.flatMap((c, i) => [0, 1].flatMap((k) => { const n = (i + 8 * k) * AGES; return [
    `::highlight(p${n}) { background-color: ${c}; color: #0c0710; }`,
    `::highlight(p${n + 1}) { background-color: color-mix(in srgb, ${c} 48%, #0c0710); color: #fff; }`,
    `::highlight(p${n + 2}) { background-color: color-mix(in srgb, ${c} 20%, #0c0710); color: ${c}; }`,
  ]; })).join("\n");
  by("title").textContent = s.title;
  document.title = `${s.title} · lantern`;
  by("about").textContent = `${s.kind || at.name.replace("-", " ")}, ${s.bpm} bpm, ${s.key}, ${clock(s.at.at(-1) / RATE)}`;
  by("form").replaceChildren(...s.sections.map((x) => {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: x.name || `${x.bar + 1}`, title: `${x.name} (bar ${x.bar + 1})` });
    b.style.setProperty("--heat", x.heat);
    b.style.flexGrow = x.bars;
    b.onclick = () => { if (host.out) open(heard, { bar: x.bar }); };
    return b;
  }));
  stage.open(s, at.name);
  place();
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** The same in the song's own text: what sounds is lit where it is written. */
function light(frame) {
  dark();
  for (const s of stage.on.values()) {
    const over = gone(s, frame), from = places[s.t];
    if (from >= 0 && over < 9000) inks[(s.p % 16) * AGES + (over > 0 ? 2 : frame - s.f < 3600 ? 0 : 1)].add(range(from + s.a, from + s.b));
  }
}

let slow = 0;
function tick() {
  requestAnimationFrame(tick);
  if (document.hidden) return;
  const { frame, playing } = host;
  // (What is heard is drawn until another song is heard, whatever is being written.)
  if (stage.score) {
    if (playing) { stage.hear(frame); if (lights) light(frame); }
    stage.draw(frame, playing ? host.trace(frame) : null, playing);
  }
  if (score && slow++ % 6 === 0) {
    const bar = barOf(score.at, frame);
    score.sections.forEach((s, i) => {
      const b = by("form").children[i];
      const here = host.out && bar >= s.bar && bar < s.bar + s.bars;
      if ((b.getAttribute("aria-current") === "true") !== here) b.setAttribute("aria-current", String(here));
      b.style.setProperty("--gone", host.out ? Math.min(1, Math.max(0, (bar - s.bar) / s.bars)).toFixed(3) : 0);
    });
    const { lost, have } = host.status;
    by("health").textContent = host.out ? `${clock(frame / RATE)}  ${(have / RATE).toFixed(1)} s in hand  ${(lost / 48).toFixed(0)} ms lost${host.cost ? `  ${(host.cost / 10).toFixed(1)}% of a core` : ""}` : "";
  }
}

globalThis.lantern = { host, go, get score() { return score; }, stage };

try {
  by("play").disabled = true;
  await host.start();
  await go(...addressed());
  ready();
  tick();
} catch (e) { say(`It could not start: ${e.message}`, true); }
