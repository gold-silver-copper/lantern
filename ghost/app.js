// Muzyka: a song is a file that edits itself while it plays.

import { Heard } from "../studio/heard.js";
import { Host } from "../studio/host.js";
import { LOOKS } from "./looks.js";
import { FACE, Paper } from "./paper.js";
import { pack, unpack } from "./link.js";
import { HOLD, held, received, resumed, touched, which, written } from "./timeline.js";

const GENRES = ["trap", "witch-house", "dubstep", "black-metal", "breakcore", "technical"], path = (genre) => `songs/${genre}.js`;
/** What is there by its address only. */
const HIDDEN = ["etude"];
const $ = (id) => document.getElementById(id), root = document.documentElement;
const paper = new Paper($("code"));
/** What the page is at: the genre, the number, its commits, and the score once there is one. */
const at = { genre: "trap", n: 1, commits: [], score: null, heard: null, starts: [], shown: -1, hot: null, asked: 0 };
let ready = false, broken = null;
const REMIX_GENRES = ["trap", "witch-house", "dubstep", "black-metal", "breakcore"];
const remixed = { queue: [], index: 0, job: 0, worker: null, active: null, seed: 1, house: null, saving: false, trace: [] };

const host = new Host((m) => {
  if (m.playing) playing(m.playing);
  else if (m.fault !== undefined) fault(m.fault, m.line);
  else if (m.ended) { if (hand) again(); else next(); }
}, [...GENRES, ...HIDDEN].map(path));

/** Watched without a sound (`?mute=SECONDS`): the frame goes by the clock, from so many seconds in. */
const mute = new URLSearchParams(location.search).get("mute"), clock = { from: 0, still: null };
function playing(score) {
  if (at.next) { at.commits = at.next; at.next = null; paper.follow(at.commits); log(); at.shown = -1; if (hand) addressed(at.commits.at(-1)); }
  if (hand) { hand.slip = null; slip(); }
  prepare();
  at.score = score; at.heard = new Heard(score); paper.lights(score.light); at.starts = at.commits.map((c) => score.at[c.bar]);
}

/** Where the commits lie before anybody has reckoned the song. */
const about = (commits) => commits.map((c) => c.bar * 48000 * 1.7);

/** Those commits are what is played from here on: from a bar of what is heard, or from bar `bar`. (What nobody has touched is the song as its file has it.) */
function programCode(commits) {
  if (remixed.active) {
    return `import { told } from "../ghost/song.js";\nexport default () => told(${JSON.stringify(at.genre)}, ${JSON.stringify({ title: at.title, commits })}, { master: { loud: 0, top: 0 }, house: ${JSON.stringify(remixed.house)} });\n`;
  }
  const own = commits === at.story && at.n <= at.song.many, seed = `${at.genre}/${at.n}`;
  return own ? host.files[path(at.genre)] : `import song from "./${at.genre}.js";\nexport default song.from(${JSON.stringify({ title: at.title, commits, desk: at.song.desk(seed) })});\n`;
}
async function launch(commits, { keep = false, bar = 0 } = {}) {
  // (One without end is not written a second time.)
  const own = !remixed.active && commits === at.story && at.n <= at.song.many, name = own ? path(at.genre) : "songs/yours.js", seed = remixed.active ? `remix/${at.genre}/${remixed.seed}` : `${at.genre}/${at.n}`;
  const code = programCode(commits);
  at.next = commits === at.commits ? null : commits;
  if (mute === null) { host.open(name, code, seed, { keep, bar }); return; }
  if (remixed.active) remixed.trace.push(`look:${name}:${seed}`);
  try { const score = await host.look(name, code, seed); if (remixed.active) remixed.trace.push(`look:ok:${score.frames}`); if (at.next !== commits && commits !== at.commits) return; playing(score); if (!keep) clock.from = performance.now() - score.at[bar] / 48; } catch (e) { if (remixed.active) remixed.trace.push(`look:err:${e.message}`); fault(e.message); }
}
/** What is wrong, in one line; what was heard goes on. */
function fault(what, row) {
  // (What somebody has sent and is no song is let go: his is played.)
  if (!hand && at.sent) { at.sent = null; go(at.genre, at.n); return; }
  if (!hand) { broken = what; remixed.trace.push(`fault:${what}`); $("why").textContent = what; return; }
  // (A name in quotes at its head is the commit's own, and he knows which.)
  hand.slip = { says: what.replace(/^"[^"]*", (?:row \d+: )?/, ""), row: row ?? Number(/row (\d+):/.exec(what)?.[1] ?? 0) }; at.next = null; slip();
}
/** The commits as they stand in the log. */
function log() {
  $("log").replaceChildren(...at.commits.map((c, i, all) => {
    const li = document.createElement("li"), b = document.createElement("button");
    if (c.drop) li.className = "drop";
    // (Of what is still being typed only the last is a commit.)
    li.hidden = !!c.work && all[i + 1]?.work === c.work;
    li.style.setProperty("--bars", c.bars); b.append(span(c.hash), span(c.why)); b.ariaLabel = c.why; b.onclick = () => seek(i);
    li.append(b); return li;
  }));
}

/** The numbers heard of each genre, the last first. */
const heard = (() => { try { return JSON.parse(localStorage.getItem("heard")) ?? {}; } catch { return {}; } })();
function hears(genre, n) {
  heard[genre] = [n, ...(heard[genre] ?? []).filter((x) => x !== n)].slice(0, 80);
  try { localStorage.setItem("heard", JSON.stringify(heard)); } catch { /* It is known for as long as the page is open. */ }
}
/** To the next song: where there is no end of them, one that nobody has heard. It is chosen, and written, while this one plays. */
const after = () => (at.after ??= at.song?.fresh?.(heard[at.genre], Math.random) ?? at.song?.next(at.n) ?? 1), next = () => (remixed.active ? openRemix(at.genre, remixed.seed + 1) : go(at.genre, after(), { on: true }));
let soon = 0;
const prepare = () => { if (remixed.active) return; clearTimeout(soon); soon = setTimeout(() => { try { at.song.story(`${at.genre}/${after()}`); } catch { /* It is told when one goes to it. */ } }, 4000); };

let turn = 0;
async function go(genre, n, { keep = false, sent = null, on = false } = {}) {
  if (remixed.active && REMIX_GENRES.includes(genre)) { return openRemix(genre, 1); }
  if (remixed.active && !REMIX_GENRES.includes(genre)) { leaveRemix(false); }
  const mine = ++turn;
  let title, commits, song, own;
  try { ({ default: song } = await import(`../songs/${genre}.js`)); ({ title, commits, look: own } = song.story(`${genre}/${n}`)); hears(genre, n); } catch (e) { $("why").textContent = e.message; return; }
  // `6.xY…`: what somebody has written at the ghost's sixth commit.
  const [k, said] = sent?.split(".") ?? [], theirs = said && commits[k] && !commits[k].unfinished ? await unpack(commits[k].text, said) : null;
  if (mine !== turn) return;
  if (hand) leave();
  Object.assign(at, { genre, n, after: null, song, title, commits, story: commits, next: null, sent: null, first: 0, score: null, heard: null, starts: about(commits), shown: -1, hot: null }); broken = null;
  if (theirs) { commits = received(commits, Number(k), { ...theirs, hash: hashed(theirs.text, 0) }); Object.assign(at, { commits, sent, first: Number(k), starts: about(commits) }); }
  const look = LOOKS[own ?? genre.replace("-", " ")];
  root.style.setProperty("--weight", look.weight); root.style.setProperty("--loud", look.loud);
  paper.open(commits, look); paper.rests = null; paper.eye = undefined;
  $("title").textContent = title; document.title = `${title} · Muzyka`;
  $("why").textContent = title;
  for (const a of $("files").children) if ((a.ariaCurrent = a.dataset.genre === genre ? "page" : null)) $("files").scrollLeft = a.offsetLeft - $("files").offsetLeft - 40;
  log();
  // (The one before is a step back.)
  if (!keep) history[on ? "pushState" : "replaceState"](null, "", `#${genre}/${n}`);
  if (!ready) return;
  await launch(commits, { bar: commits[at.first].bar });
  if (mute !== null) { $("run").hidden = true; clock.from -= 1000 * Number(mute); }
}
const span = (text) => Object.assign(document.createElement("span"), { textContent: text });

/** To a commit: the song is begun there. */
async function seek(i) {
  if (mute === null) await sound();
  const bar = at.commits[i].bar, own = at.story;
  if (hand) { const { k } = hand, what = taken(); leave(); launch(resumed(at.commits, now(1.2), own, k, what), { bar }); }
  else { launch(at.commits, { bar }); addressed(at.commits[i]); }
}
async function sound() {
  $("run").hidden = true;
  try { await host.sound(); if (host.context.state !== "running") await host.resume(); } catch (e) { $("why").textContent = e.message; }
}
// ---- The visitor's own hand ----

/** What he who types is at, or nothing: the ghost waits meanwhile. `k` is the commit of the ghost's own story that he was at. */
let hand = null, works = 0;
/** The bar after next to come, some seconds on. */
function now(more) {
  const { at: bars } = at.score, frame = (mute !== null ? (performance.now() - clock.from) * 48 : host.frame) + more * 48000;
  let b = 0; while (b + 1 < bars.length && bars[b] < frame) b++;
  return Math.max(1, b);
}
const typed = $("hand"), mine = $("mine");
/** Somebody puts his hand into the code, at a place of the page or where the ghost has his. */
async function enter(x = null, y = null) {
  if (hand || !ready || broken) return;
  if (mute === null) { if (!host.out || host.context.state !== "running") await sound(); for (let i = 0; i < 200 && !at.score; i++) await new Promise((r) => setTimeout(r, 50)); }
  if (!at.score || hand) return;
  const bar = now(1.4), k = which(at.commits, bar), base = at.commits[k], spot = x === null ? null : paper.spot(x, y);
  // (After a commit of a visitor's the ghost is still where he was before it.)
  hand = { k: Math.max(0, at.story.findIndex((c) => c.hash === (at.commits.slice(0, k + 1).findLast((c) => !c.by) ?? base).hash)), base: base.text, said: base.text, work: ++works, first: works, slip: null };
  document.body.classList.add("mine"); $("why").hidden = true; mine.hidden = false; mine.value = ""; mine.placeholder = "…"; $("edit").textContent = "revert";
  typed.hidden = false; typed.value = base.text;
  const pad = Math.max(paper.edge, paper.edge - paper.top);
  Object.assign(typed.style, { font: `${paper.look.weight} ${paper.size}px/${paper.step}px ${FACE}`, padding: `${pad}px 24px ${paper.height * 0.4}px ${paper.gutter}px` });
  hand.pad = pad - paper.edge;
  typed.scrollTop = Math.max(0, paper.top);
  const rows = base.text.split("\n"), row = Math.min(rows.length - 1, spot ? (rows[spot.row] === spot.text ? spot.row : Math.max(0, rows.indexOf(spot.text))) : Math.floor(paper.cursor?.y ?? 0));
  const place = rows.slice(0, row).reduce((n, r) => n + r.length + 1, 0) + Math.min(rows[row].length, spot ? spot.col : rows[row].length);
  typed.focus({ preventScroll: true }); typed.setSelectionRange(place, place);
  if (matchMedia("(pointer: coarse)").matches) document.querySelector("meta[name=viewport]").content = "width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover, interactive-widget=resizes-content";
  scrolled();
  launch(held(at.commits, bar), { keep: true });
}
const scrolled = () => { if (hand) paper.mine = { ...paper.mine, text: typed.value, top: typed.scrollTop - hand.pad, left: typed.scrollLeft, slip: hand.slip?.row }; };
/** What he has written is heard from the next bar on. */
function commit() {
  if (!hand || typed.value === hand.said) return;
  hand.said = typed.value;
  // (What is heard already need not be begun again.)
  if (!at.next && typed.value === at.commits.at(-1).text) return;
  const bar = now(1.2), why = `you: ${touched(hand.base, typed.value)}`;
  mine.placeholder = why;
  launch(written(at.commits, bar, { text: typed.value, why, work: hand.work, k: hand.k, hash: hashed(typed.value, bar) }), { keep: true });
}
const hashed = (text, bar) => { let h = 0x811c9dc5; for (const c of `${text}/${bar}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193); return (h >>> 0).toString(36).padStart(7, "0").slice(-7); };
/** `git commit -m`: what is there has a name, and what comes is another. */
function named() {
  const said = mine.value.trim();
  if (/^git\s+(revert|checkout|reset|stash)\b|^revert$/.test(said)) { release(); return; }
  if (!said) { typed.focus(); return; }
  commit();
  for (const all of [at.commits, at.next ?? []]) for (const c of all) if (c.work === hand.work) c.why = said;
  hand.work = ++works; hand.base = typed.value;
  mine.value = ""; mine.placeholder = "…"; log(); at.shown = -1; typed.focus(); addressed(at.commits.at(-1));
}
/** Whoever copies the address sends what is written there: his commit stands in it for as long as it is the one that is heard. */
async function addressed(c) {
  if (remixed.active) return;
  const plain = `#${at.genre}/${at.n}`, { story } = at, said = c?.work ? await pack(story[c.k].text, { text: c.text, why: c.why.replace(/^you: /, "somebody: ") }) : null;
  if (story === at.story && at.commits.includes(c)) history.replaceState(null, "", said ? `${plain}/${c.k}.${said}` : plain);
}
/** The song has nobody who goes on with it: what stands there, once more from its first bar. */
function again() { const last = at.commits.at(-1); launch([{ ...last, bar: 0, bars: HOLD, drop: true, by: "you" }]); }
/** He takes his hand out. */
function leave() {
  hand = null; paper.mine = null; paper.cursor = null; typed.hidden = true; typed.blur(); mine.hidden = true; $("why").hidden = false; $("edit").textContent = "edit";
  document.body.classList.remove("mine", "slip"); $("git").textContent = "git commit -m"; clearTimeout(waits);
  document.querySelector("meta[name=viewport]").content = "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content";
}
/** What of his has been heard, by the name of the last of it. */
const taken = () => at.commits.findLast((c) => c.by && c.work >= hand.first)?.why ?? "";
/** And the ghost goes on where he was. */
function release() { if (!hand) return; const { k } = hand, what = taken(), bar = now(1.2); leave(); addressed(at.commits[0]); launch(resumed(at.commits, bar, at.story, k, what), { keep: true }); }
function slip() { document.body.classList.toggle("slip", !!hand?.slip); $("git").textContent = hand?.slip ? `${hand.slip.row ? `${hand.slip.row}: ` : ""}${hand.slip.says}` : "git commit -m"; scrolled(); }
let waits = 0;
typed.addEventListener("input", () => { if (hand.slip) { hand.slip = null; slip(); } scrolled(); clearTimeout(waits); waits = setTimeout(commit, 700); });
typed.addEventListener("scroll", scrolled);
typed.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { e.preventDefault(); release(); }
  else if ((e.ctrlKey || e.metaKey) && (e.key === "Enter" || e.key === "s")) { e.preventDefault(); clearTimeout(waits); commit(); mine.focus(); }
  else if ((e.ctrlKey || e.metaKey) && e.key === "/") {
    // Rows to sleep, and awake again.
    e.preventDefault();
    const { value, selectionStart: a, selectionEnd: b } = typed, from = value.lastIndexOf("\n", a - 1) + 1, to = value.indexOf("\n", b) < 0 ? value.length : value.indexOf("\n", b), rows = value.slice(from, to).split("\n"), sleeps = rows.every((r) => !r.trim() || r.startsWith("// "));
    typed.setSelectionRange(from, to); document.execCommand("insertText", false, rows.map((r) => (sleeps ? r.replace(/^\/\/ /, "") : r.trim() ? `// ${r}` : r)).join("\n"));
  }
});
mine.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); named(); } else if (e.key === "Escape") { e.preventDefault(); release(); } });
$("code").addEventListener("click", (e) => { const b = $("code").getBoundingClientRect(); enter(e.clientX - b.left, e.clientY - b.top); });
$("edit").onclick = () => (hand ? release() : enter());
// (On a telephone the keys take half of the screen.)
visualViewport?.addEventListener("resize", () => root.style.setProperty("--tall", document.activeElement === typed || document.activeElement === mine ? `${visualViewport.height}px` : "100dvh"));

async function toggle() { if (!host.out) await sound(); else if (host.context.state === "running") await host.pause(); else await host.resume(); }

function follow({ k, doing, hot }) {
  if (hot !== at.hot) {
    at.hot = hot;
    const c = paper.look[hot ? "hot" : "still"];
    for (const x of ["paper", "ink", "dim", "tune", "gone"]) root.style.setProperty(`--${x}`, c[x]);
  }
  const why = at.commits[k + (doing ? 1 : 0)].why;
  if (!broken && at.score) { const said = doing ? why.slice(0, Math.ceil(why.length * Math.min(1, doing * 1.15))) : why; if ($("why").textContent !== said) $("why").textContent = said; }
  if (k !== at.shown) {
    at.shown = k;
    [...$("log").children].forEach((li, i) => { li.classList.toggle("past", i < k); li.classList.toggle("now", i === k); });
    const li = $("log").children[k], log = $("log");
    if (log.scrollHeight > log.clientHeight + 4) log.scrollTo({ top: li.offsetTop - log.offsetTop - log.clientHeight * 0.45, behavior: paper.calm.matches ? "auto" : "smooth" });
  }
  const says = host.playing ? "pause" : "play";
  if ($("play").textContent !== says) { $("play").textContent = says; $("play").ariaLabel = says; }
}

/** Seconds before the end of what is held that more of it is asked for: a slow telephone needs some of them. */
const SOON = 20;
let last = 0;
function draw(time) {
  requestAnimationFrame(draw);
  const dt = Math.min(0.1, (time - last) / 1000); last = time;
  const frame = !at.score ? at.starts[at.first] ?? 0 : mute !== null ? clock.still ?? (time - clock.from) * 48 : host.frame;
  const seen = paper.draw({ frame, starts: at.starts, lit: at.heard?.at(frame) ?? [], score: at.score, trace: at.score && host.playing ? host.trace(frame) : null, dt });
  if (seen) follow(seen);
  // (Whoever takes his time has more of it.)
  if (hand && at.score && !at.next && (now(0) > at.score.at.length - 10 || at.score.at.at(-1) - frame < SOON * 48000)) { const more = held(at.commits, now(1.2)); if (more.at(-1).bars > at.commits.at(-1).bars + 8) launch(more, { keep: true }); }
}

$("files").append(...GENRES.map((genre) => { const a = Object.assign(document.createElement("a"), { href: `#${genre}/1`, textContent: `${genre}.js` }); a.dataset.genre = genre; a.onclick = (e) => { if (remixed.active) { e.preventDefault(); if (REMIX_GENRES.includes(genre)) openRemix(genre, 1); else { leaveRemix(false); go(genre, 1, { on: true }); } } }; return a; }));
$("run").onclick = sound; $("play").onclick = toggle; $("next").onclick = next;
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target === typed || e.target === mine) return;
  if (e.key === " ") { e.preventDefault(); toggle(); }
  else if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); if (at.shown + 1 < at.commits.length) seek(at.shown + 1); }
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); seek(Math.max(0, at.shown - 1)); }
  else if (e.key === "n") next();
  else if (e.key === "e") { e.preventDefault(); enter(); }
  else if (e.key === "Escape") release();
  else if (e.key === "o") { e.preventDefault(); $("pick").click(); }
  else if (e.key === "s" && remixed.active) { e.preventDefault(); saveCurrentWav(); }
});
const address = () => { const [, genre, n, sent] = /^#([a-z-]+)(?:\/(\d+))?(?:\/(\d+\.[\w-]+))?/.exec(location.hash) ?? []; return [[...GENRES, ...HIDDEN].includes(genre) ? genre : "trap", Number(n) || 1, sent ?? null]; };
addEventListener("hashchange", () => { const [genre, n, sent] = address(); if (genre !== at.genre || n !== at.n || sent !== at.sent) go(genre, n, { keep: true, sent }); });
new ResizeObserver(() => paper.fit()).observe($("code"));


// ---- Dropping your own songs to remix in any genre ----

const cleanName = (file) => String(file?.name ?? "song").replace(/\.[^.]+$/, "").slice(0, 40) || "song";
function updateTrackBar() {
  const tr = $("track"), cl = $("clear"), sv = $("save");
  if (!remixed.active && !remixed.queue.length) {
    tr.hidden = cl.hidden = sv.hidden = true;
    return;
  }
  cl.hidden = false;
  sv.hidden = !remixed.active;
  tr.hidden = false;
  const cur = remixed.queue[remixed.index];
  if (remixed.queue.length > 1) {
    const btn = Object.assign(document.createElement("button"), {
      type: "button",
      textContent: `${cleanName(cur)} (${remixed.index + 1}/${remixed.queue.length})`,
      title: "next file in queue",
      onclick: () => loadQueued((remixed.index + 1) % remixed.queue.length),
    });
    tr.replaceChildren(btn);
  } else {
    tr.textContent = cleanName(cur);
  }
}

async function decodeNonWav(file) {
  const buf = await file.arrayBuffer();
  const ctx = new AudioContext();
  try {
    const decoded = await ctx.decodeAudioData(buf);
    const rate = 48000, len = Math.max(1, Math.round(decoded.duration * rate));
    if (decoded.sampleRate === rate) {
      const l = decoded.getChannelData(0).slice();
      const r = decoded.numberOfChannels > 1 ? decoded.getChannelData(1).slice() : l.slice();
      return { l, r };
    }
    const off = new OfflineAudioContext(2, len, rate);
    const src = off.createBufferSource();
    src.buffer = decoded;
    src.connect(off.destination);
    src.start(0);
    const out = await off.startRendering();
    return { l: out.getChannelData(0).slice(), r: out.getChannelData(1).slice() };
  } finally { await ctx.close().catch(() => {}); }
}

function stopAnalysis() {
  remixed.job++;
  if (remixed.worker) { try { remixed.worker.terminate(); } catch { /* stopped */ } remixed.worker = null; }
}

function leaveRemix(reopen = true) {
  stopAnalysis();
  remixed.active = null;
  remixed.queue = [];
  remixed.index = 0;
  remixed.seed = 1;
  host.setSong(null, null);
  updateTrackBar();
  if (reopen) go(at.genre, at.n, { keep: true });
}

async function openRemix(genre, seed = 1) {
  if (!remixed.active) return;
  const g = REMIX_GENRES.includes(genre) ? genre : "breakcore";
  const { compose, HOUSE } = await import("../remix/produce.js");
  if (!remixed.active) return;
  if (hand) leave();
  remixed.seed = seed;
  remixed.house = HOUSE;
  const built = compose(remixed.active.heard, remixed.active.songInfo, { genre: g, seed });
  const commits = built.commits.map((c) => ({ ...c, hash: hashed(c.text, c.bar) }));
  const title = `${remixed.active.name} · ${built.producer}`;
  host.setSong(remixed.active.reel, built.songInfo);
  Object.assign(at, { genre: g, n: seed, after: null, song: null, title, commits, story: commits, next: null, sent: null, first: 0, score: null, heard: null, starts: about(commits), shown: -1, hot: null });
  broken = null;
  const look = LOOKS[g.replace("-", " ")];
  root.style.setProperty("--weight", look.weight); root.style.setProperty("--loud", look.loud);
  paper.open(commits, look); paper.rests = null; paper.eye = undefined;
  $("title").textContent = title; document.title = `${title} · Muzyka`;
  $("why").textContent = `${built.producer} · ${built.bpm} bpm · ${built.key}`;
  for (const a of $("files").children) if ((a.ariaCurrent = a.dataset.genre === g ? "page" : null)) $("files").scrollLeft = a.offsetLeft - $("files").offsetLeft - 40;
  log();
  updateTrackBar();
  if (!ready) return;
  await launch(commits, { bar: 0 });
  if (mute !== null) { $("run").hidden = true; clock.from -= 1000 * Number(mute); }
}

async function loadQueued(idx, { skipNet = false } = {}) {
  const file = remixed.queue[idx];
  if (!file) return;
  stopAnalysis();
  const id = ++remixed.job;
  remixed.index = idx;
  updateTrackBar();
  const name = cleanName(file);
  $("why").textContent = `reading ${name}…`;
  try {
    const isWav = /\.wav$/i.test(file.name) || file.type === "audio/wav" || file.type === "audio/x-wav";
    let payload;
    if (isWav) {
      payload = { id, file, skipNet };
    } else {
      const { l, r } = await decodeNonWav(file);
      if (id !== remixed.job) return;
      payload = { id, l, r, skipNet };
    }
    const w = new Worker(new URL("../remix/analyze.worker.js", import.meta.url), { type: "module" });
    remixed.worker = w;
    const result = await new Promise((done, no) => {
      w.onmessage = ({ data }) => {
        if (data.id !== id) return;
        if (data.stage) {
          const pct = Math.round(100 * (data.part ?? 0));
          const label = data.stage === "read" ? "reading" : data.stage === "separate" ? "separating voice and drums" : "listening to beat and key";
          $("why").textContent = `${label} (${name}) ${pct}%`;
        } else if (data.done) done(data);
        else if (data.error) no(new Error(data.error));
      };
      w.onerror = (e) => no(new Error(e.message || "analysis worker failed"));
      if (payload.l) w.postMessage(payload, [payload.l.buffer, payload.r.buffer]);
      else w.postMessage(payload);
    });
    w.terminate();
    if (remixed.worker === w) remixed.worker = null;
    if (id !== remixed.job) return;
    remixed.active = { name, reel: result.reel, heard: result.heard, songInfo: result.songInfo };
    const targetGenre = REMIX_GENRES.includes(at.genre) ? at.genre : "breakcore";
    await openRemix(targetGenre, 1);
  } catch (e) {
    if (id !== remixed.job) return;
    $("why").textContent = `could not remix ${name}: ${e?.message || e}`;
  }
}

function handleFiles(fileList, opts = {}) {
  const audio = [...fileList].filter((f) => /\.(wav|mp3|ogg|flac|m4a|aac|webm)$/i.test(f.name) || (f.type && f.type.startsWith("audio/")));
  if (!audio.length) { $("why").textContent = "drop an MP3 or WAV audio file to remix"; return; }
  remixed.queue = audio;
  loadQueued(0, opts);
}

async function saveCurrentWav() {
  if (!remixed.active || remixed.saving || !ready) return;
  remixed.saving = true;
  const btn = $("save");
  btn.textContent = "0%";
  try {
    const code = programCode(at.commits);
    const seed = `remix/${at.genre}/${remixed.seed}`;
    const wav = await host.saveWav("songs/yours.js", code, seed, (p) => { btn.textContent = `${Math.round(100 * p)}%`; });
    const url = URL.createObjectURL(new Blob([wav], { type: "audio/wav" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${remixed.active.name}-${at.genre}-${remixed.seed}.wav` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch (e) {
    $("why").textContent = `could not save WAV: ${e?.message || e}`;
  } finally {
    remixed.saving = false;
    btn.textContent = "save";
  }
}

$("drop").onclick = () => $("pick").click();
$("pick").onchange = (e) => { if (e.target.files?.length) handleFiles(e.target.files); e.target.value = ""; };
$("clear").onclick = () => leaveRemix(true);
$("save").onclick = saveCurrentWav;

let dragDepth = 0;
addEventListener("dragenter", (e) => { if (e.dataTransfer?.types?.includes("Files")) { e.preventDefault(); dragDepth++; $("veil").hidden = false; } });
addEventListener("dragover", (e) => { if (e.dataTransfer?.types?.includes("Files")) e.preventDefault(); });
addEventListener("dragleave", () => { if (dragDepth > 0 && --dragDepth === 0) $("veil").hidden = true; });
addEventListener("drop", (e) => { e.preventDefault(); dragDepth = 0; $("veil").hidden = true; if (e.dataTransfer?.files?.length) handleFiles(e.dataTransfer.files); });

globalThis.ghost = { host, at, paper, seek, enter, release, typed: $("hand"), still: (seconds) => { clock.still = seconds * 48000; }, remixed, handleFiles, openRemix, leaveRemix, saveCurrentWav, get broken() { return broken; }, get ready() { return ready; }, get mute() { return mute; } };
const opened = () => { const [genre, n, sent] = address(); return go(genre, n, { keep: true, sent }); };
await opened();
requestAnimationFrame(draw);
try { await host.start(); ready = true; opened(); } catch (e) { broken = e.message; $("why").textContent = e.message; }
