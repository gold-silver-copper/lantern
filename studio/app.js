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
const WHICH = {
  song: "Every line it plays, written out. A change here changes only this one.",
  rules: "What may become of a line, and how it went. Change a rule and this song is written anew.",
  genre: "The program that writes them all. A change here changes every song of the genre.",
};
const SETTING = "Setting up the players.";

/** The texts as they were, and what a visitor made of them, kept while they look at another: a genre by its name, a song by `name/number`, its rules by `name/number/rules`. */
const originals = new Map(), drafts = new Map();
/** What was written last for a song, by its own rules and by those a visitor has changed: `{ from, done, text }`, the text once it is there. */
const writers = new Map();
/** The song that is kept to be bred with another, `{ name, number }`. */
let kept = null;
try {
  kept = JSON.parse(localStorage.getItem("lantern.kept"));
  if (!/^\d+(x\d+)*$/.test(kept?.number)) kept = null;
} catch { /* (Who lets nothing be stored keeps it for as long as the page is there.) */ }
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
    show(m.playing); ready();
    clearTimeout(later); later = setTimeout(ahead, 4000);
    by("play").textContent = "Pause";
    if (by("say").textContent === SETTING || by("say").className === "bad") say(edited() ? "Your version plays." : HINT);
  }
  if (m.ended && numbered(at.name) && !drafts.has(seed()) && !drafts.has(`${seed()}/rules`)) next();
  else if (m.ended) { by("play").textContent = "Play again"; }
});
const ready = () => { by("play").disabled = false; };
const numbered = (name) => SONGS.find((s) => s.file === name).numbered;
const seed = () => `${at.name}/${at.number}`;
/** Which text is shown. (A song without a number is its own program.) */
const shows = ({ name, number, tab } = at) => (tab === "genre" || !numbered(name) ? name : `${name}/${number}${tab === "rules" ? "/rules" : ""}`);
const edited = () => drafts.has(shows());
const code = (which) => drafts.get(which) ?? originals.get(which);
/** What a song's text is written from: its genre's program and, if they were changed, its rules. */
const origin = (song) => { const rules = drafts.get(`${song}/rules`) ?? ""; return { rules, key: rules ? `${song}/rules` : song, from: `${code(song.split("/")[0])}\0${rules}` }; };
/** A song's own text, if it is at hand as it would be written now. */
const textOf = (song) => { const { key, from } = origin(song), w = writers.get(key); return drafts.get(song) ?? (w?.from === from ? w.text : undefined); };
/**
 * Has what is heard be this version of a text, and gives that. (Rules make no sound: it is the song written by them.)
 * A song that is not written out yet is heard at once from its genre's program, for it is the same; its text follows.
 */
function open(which, how) {
  heard = which.replace(/\/rules$/, "");
  const text = heard === at.name ? code(heard) : textOf(heard);
  if (text !== undefined) return host.open(at.name, text, seed(), how);
  // (A child is written after its parents: that takes longer.)
  const version = host.open(at.name, code(at.name), seed(), { ...how, rules: origin(heard).rules, patience: many(at.number).length });
  follow(version, heard).catch(() => {});
  return version;
}
/** Has what plays be lit in the song's text as soon as there is one. */
async function follow(version, song) {
  await fetched(song);
  const still = () => heard === song && !drafts.has(song) && (!host.now || host.now === version || host.coming === version);
  if (!still()) return;
  const seen = await host.look(at.name, originals.get(song), song);
  if (!still() || !version.score) return;
  // (Who never plays is not in the text; those who do keep their places.)
  const { players } = version.score, place = seen.players.map((who) => players.indexOf(who));
  Object.assign(seen, { players, tapes: seen.tapes.map((p) => place[p]), lit: seen.lit.map((r) => r.with(5, place[r[5]])) });
  version.score = seen;
  if (!host.now || host.now === version) show(seen);
}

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
function mark(line, which = heard) {
  lights?.wrong.clear();
  if (!line || !lights || which !== shows()) return;
  const lines = by("code").value.split("\n");
  const from = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
  lights.wrong.add(range(from, from + (lines[line - 1]?.length ?? 0) + 1));
}

/** What the genre writes for a song, `{ text, rules }`: once, until the program or the rules are others. */
function writes(song, { rules, key, from }) {
  const [name] = song.split("/");
  let w = writers.get(key);
  if (w?.from !== from) {
    w = { from };
    w.done = host.write(name, code(name), song, rules).then((all) => { w.text = all.text; return all; });
    writers.set(key, w);
    w.done.catch(() => writers.delete(key));
  }
  return w.done;
}
/** Has a text at hand: a genre's comes as a file, a song's and its rules are written by its genre as that is now. */
async function fetched(which) {
  const [name, number] = which.split("/"), song = `${name}/${number}`;
  if (!originals.has(name)) {
    const answer = await fetch(`songs/${name}.js`);
    if (!answer.ok) throw new Error(`the song did not load (${answer.status})`);
    originals.set(name, await answer.text());
  }
  if (!number) return;
  // (The rules can be looked at though no song comes of what has been made of them.)
  const { from } = origin(name), own = await writes(song, { rules: "", key: song, from }), now = origin(song);
  originals.set(`${song}/rules`, own.rules);
  if (which !== song) return;
  const { text } = now.rules ? await writes(song, now) : own;
  if (origin(song).from === now.from) originals.set(song, text);
}

const breeds = (name) => SONGS.find((s) => s.file === name).breeds;
const many = (number) => String(number).split("x");
/**
 * The number of the child of what is kept and what is looked at, if they can have one: the first gives the body, so
 * that is what was kept, unless only the other has parents of its own (an address says whose child the first is, and not the second).
 */
function child() {
  if (kept?.name !== at.name || !breeds(at.name)) return null;
  const pair = many(at.number).length > 1 ? [at.number, kept.number] : [kept.number, at.number], all = pair.flatMap(many);
  return many(pair[1]).length > 1 || new Set(all).size < all.length || all.length > 4 ? null : pair.join("x");
}
const isKept = () => kept?.name === at.name && String(kept.number) === String(at.number);
by("keep").onclick = () => {
  const number = child();
  if (number) { go(at.name, number); return; }
  kept = isKept() ? null : { name: at.name, number: at.number };
  try { localStorage.setItem("lantern.kept", JSON.stringify(kept)); } catch { /* (As above.) */ }
  tabs();
};

/** Which texts there are, and what can be done with the one that is shown. */
function tabs() {
  const there = { song: true, rules: numbered(at.name) && !!originals.get(`${seed()}/rules`), genre: numbered(at.name) };
  for (const b of by("tabs").children) { b.setAttribute("aria-pressed", String(b.dataset.tab === at.tab)); b.hidden = !there[b.dataset.tab]; }
  by("revert").hidden = !edited();
  by("keep").hidden = !breeds(at.name);
  // (Some kinds have not got what their genre lives by.)
  const why = SONGS.find((s) => s.file === at.name).barren[score?.kind];
  by("keep").disabled = !!why;
  by("keep").textContent = why ? why : child() ? `Breed with ${kept.number}` : isKept() ? "Kept" : "Keep";
  by("keep").setAttribute("aria-pressed", String(isKept()));
  // (Who has changed the song's own text keeps it, whatever becomes of the rules.)
  by("anew").hidden = !(at.tab === "rules" && edited() && drafts.has(seed()));
}

/** Puts the text that is looked at on the page. */
function lay() {
  const text = code(shows());
  by("code").value = text ?? "";
  by("code").readOnly = text === undefined;
  by("editor").scrollTop = 0;
  tabs();
  by("which").textContent = numbered(at.name) ? WHICH[at.tab] : "";
  lights?.wrong.clear();
  paint();
}

/** Has the genre one is in stand in the middle of its row, where that is wider than the page. (Nothing else moves.) */
function centred() {
  const row = by("genres"), b = row.querySelector('[aria-pressed="true"]');
  if (b) row.scrollLeft = b.offsetLeft - row.offsetLeft - (row.clientWidth - b.offsetWidth) / 2;
}
addEventListener("resize", centred);

/** The last that was asked for: whoever comes back later than that is not wanted any more. */
let asked = 0;
/** Opens a song: it takes over at once, and its text comes when it is written. */
async function go(name, number = 1, tab = at.tab) {
  clearTimeout(typing); clearTimeout(later); typing = 0;
  const mine = ++asked;
  await fetched(name);
  if (mine !== asked) return;
  at = { name, number, tab };
  history.replaceState(null, "", `#${name}/${number}`);
  // (A child has no number of its own: its parents are shown where that would be.)
  by("number").value = many(number).length > 1 ? "" : number;
  by("number").placeholder = number;
  by("number").disabled = by("next").disabled = !numbered(name);
  for (const b of by("genres").children) b.setAttribute("aria-pressed", String(b.dataset.name === name));
  centred();
  const { inks: css, ground } = look(name);
  document.documentElement.style.setProperty("--hot", css[1]);
  document.documentElement.style.setProperty("--ground", ground[0]);
  document.documentElement.style.setProperty("--raised", ground[1]);
  score = null;
  // (What was said was said of the song before.)
  if (host.out) say(drafts.has(shows()) ? "Your version plays." : HINT);
  lay();
  open(shows());
  // (The address cannot say what somebody has made of a parent's rules.)
  const changed = many(number).length > 1 ? many(number).filter((n) => drafts.has(`${name}/${n}/rules`)) : [];
  if (changed.length) say(`What you made of the rules of ${changed.join(" and ")} is not in their child: an address says only the numbers.`);
  if (!numbered(name)) return;
  let why = "";
  try { await fetched(seed()); } catch (e) { why = e.message; }
  if (mine !== asked) return;
  if (code(shows()) === undefined || !code(shows())) at.tab = why ? "genre" : "song";
  // (What is being changed already is not laid again.)
  if (by("code").readOnly || code(shows()) !== by("code").value) lay(); else tabs();
  if (why) say(`This song cannot be written out: ${why}`, true);
}
/** The timer that waits until what plays has sound in hand. */
let later = 0;
/** Writes out what may be asked for next while this one plays, so that nobody waits for it: the child of what is kept, and the next song. */
async function ahead() {
  if (!numbered(at.name)) return;
  const { name } = at, all = [child(), Number(many(at.number)[0]) + 1].filter(Boolean);
  for (const number of all) await fetched(`${name}/${number}`).catch(() => {});
}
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
  const [, name, number] = /^#([\w-]+)(?:\/(\d{1,6}(?:x\d{1,6})*))?$/.exec(location.hash) ?? [];
  return SONGS.some((s) => s.file === name) ? [name, number?.includes("x") ? number : Number(number) || 1] : [SONGS[0].file, 1];
};
addEventListener("hashchange", () => go(...addressed()));
const next = () => go(at.name, Number(many(at.number)[0]) + 1);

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
  tabs();
}
/** Counts the changes: only the last is waited for. */
let changes = 0;
/** Has what was changed be heard, from the next bar on. Rules are heard as the song that is written by them. */
async function change() {
  clearTimeout(typing); typing = 0;
  if (at.tab !== "rules") { open(shows(), { keep: true }); return; }
  const which = shows(), song = seed(), mine = ++changes, late = () => mine !== changes || song !== seed();
  try { await fetched(song); } catch (e) {
    if (late()) return;
    // (What is wrong with a rule is told with its name.)
    const name = /^("(?:\\.|[^"\\])*")/.exec(e.message)?.[1], line = e.line ?? (name ? code(which).split("\n").findIndex((l) => l.includes(name) || l.trimStart().startsWith(`${JSON.parse(name)}:`)) + 1 : null);
    say(`${line ? `Line ${line}: ` : ""}${e.message}${host.now ? " The version before goes on." : ""}`, true);
    mark(line, which);
    return;
  }
  if (late()) return;
  if (drafts.has(song)) { tabs(); say("You have changed this song's own text: that is what plays."); return; }
  open(song, { keep: true });
}
by("code").addEventListener("keydown", (e) => {
  // (Escape first, and Tab goes on to the next control as everywhere.)
  if (e.key === "Escape") by("code").blur();
});
by("revert").onclick = () => {
  by("code").value = originals.get(shows());
  keep(by("code").value);
  paint(); change();
};

by("anew").onclick = () => { drafts.delete(seed()); tabs(); open(seed(), { keep: true }); };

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
const view = () => { const bare = document.body.classList.toggle("bare"); by("view").setAttribute("aria-pressed", String(bare)); by("view").textContent = bare ? "Show the text" : "Hide the text"; };
by("view").onclick = view;
by("volume").oninput = () => host.loud(Number(by("volume").value) ** 2);
by("save").onclick = async () => {
  by("save").disabled = true;
  try {
    const name = `${at.name}-${at.number}.wav`;
    const text = await fetched(heard).then(() => code(heard), () => code(at.name));
    const { chunks } = await host.whole(at.name, text, seed(), (x) => { by("save").textContent = `Saving ${Math.round(x * 100)}%`; });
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
  // A child names its parents first, and one can go to them.
  const all = many(at.number), parents = all.length > 1 ? [all.slice(0, -1).join("x"), all.at(-1)] : [];
  by("about").replaceChildren(...parents.flatMap((n, i) => [Object.assign(document.createElement("a"), { href: `#${at.name}/${n}`, textContent: n, title: "one of its parents" }), i ? ", " : " × "]),
    `${s.kind || at.name.replace("-", " ")}, ${s.bpm} bpm, ${s.key}, ${clock(s.at.at(-1) / RATE)}`);
  tabs();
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
