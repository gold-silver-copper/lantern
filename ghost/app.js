// Muzyka: a song is a file that edits itself while it plays.

import { Heard } from "../studio/heard.js";
import { Host } from "../studio/host.js";
import { LOOKS } from "./looks.js";
import { FACE, Paper } from "./paper.js";
import { pack, unpack } from "./link.js";
import { HOLD, held, received, resumed, touched, which, written } from "./timeline.js";

const GENRES = ["trap", "witch-house", "dubstep", "black-metal", "breakcore", "technical"], REMIXED = GENRES.slice(0, 5), path = (genre) => `songs/${genre}.js`;
/** What is there by its address only. */
const HIDDEN = ["etude"];
const $ = (id) => document.getElementById(id), root = document.documentElement;
const paper = new Paper($("code"));
/** What the page is at: the genre, the number, its commits, and the score once there is one; and `mine`, if it is a remix: the visitor's own song, and the desk it is played at. */
const at = { genre: "trap", n: 1, commits: [], score: null, heard: null, starts: [], shown: -1, hot: null, asked: 0, mine: null };
let ready = false, broken = null;

const host = new Host((m) => {
  if (m.playing) playing(m.playing);
  else if (m.passed) { at.next = null; at.upgrade = null; }
  else if (m.fault !== undefined) fault(m.fault, m.line);
  else if (m.ended) { if (hand) again(); else next(); }
}, [...GENRES, ...HIDDEN].map(path));

/** Watched without a sound (`?mute=SECONDS`): the frame goes by the clock, from so many seconds in. */
const mute = new URLSearchParams(location.search).get("mute"), clock = { from: 0, still: null };
function playing(score) {
  if (at.upgrade) { Object.assign(at, at.upgrade); at.upgrade = null; }
  if (at.next) { at.commits = at.next; at.next = null; paper.follow(at.commits); log(); at.shown = -1; if (hand) addressed(at.commits.at(-1)); }
  if (hand) { hand.slip = null; slip(); }
  prepare();
  at.score = score; at.heard = new Heard(score); paper.lights(score.light); at.starts = at.commits.map((c) => score.at[c.bar]);
  if (at.mine) changed(yours.now);
}

/** Where the commits lie before anybody has reckoned the song. */
const about = (commits) => commits.map((c) => c.bar * 48000 * 1.7);

/** Those commits are what is played from here on: from a bar of what is heard, or from bar `bar`. (What nobody has touched is the song as its file has it.) */
function script({ genre, title }, commits, mine) {
  return `import song from "./${genre}.js";\nexport default song.from(${JSON.stringify({ title, commits, desk: mine.desk, guest: mine.who })});\n`;
}
const seat = (mine, seed) => ({ song: mine.id, want: mine.want, key: seed, live: mine.live, until: mine.data.until, final: mine.data.how === "net" });
async function launch(commits, { keep = false, bar = 0, upgrade = null } = {}) {
  // (One without end is not written a second time.)
  at.upgrade = upgrade;
  const mine = upgrade?.mine ?? at.mine, own = !mine && commits === at.story && at.n <= at.song.many, name = own ? path(at.genre) : "songs/yours.js", seed = mine ? `${at.genre}/remix ${at.n}` : `${at.genre}/${at.n}`;
  const code = own ? host.files[name] : mine ? script(at, commits, mine) : `import song from "./${at.genre}.js";\nexport default song.from(${JSON.stringify({ title: at.title, commits, desk: at.song.desk(seed) })});\n`;
  at.next = commits === at.commits ? null : commits;
  if (mute === null) { host.open(name, code, seed, { keep, bar, guest: mine && { ...seat(mine, seed), blend: !!upgrade } }); return; }
  try { const score = await host.look(name, code, seed); if (at.next !== commits && commits !== at.commits) return; playing(score); if (!keep) clock.from = performance.now() - score.at[bar] / 48; } catch (e) { fault(e.message); }
}
/** What is wrong, in one line; what was heard goes on. */
function fault(what, row) {
  // (What somebody has sent and is no song is let go: his is played.)
  if (!hand && at.sent) { at.sent = null; go(at.genre, at.n); return; }
  if (!hand) { broken = what; $("why").textContent = what; return; }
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
const after = () => (at.mine ? at.n + 1 : at.after ??= at.song?.fresh?.(heard[at.genre], Math.random) ?? at.song?.next(at.n) ?? 1), next = () => go(at.genre, after(), { on: true, mine: !!at.mine });
let soon = 0;
const prepare = () => { clearTimeout(soon); soon = setTimeout(() => { if (at.mine) return; try { at.song.story(`${at.genre}/${after()}`); } catch { /* It is told when one goes to it. */ } }, 4000); };

let turn = 0;
async function go(genre, n, { keep = false, sent = null, on = false, mine: remixed = false } = {}) {
  const mine = ++turn;
  let title, commits, song, own, guest = null;
  const one = remixed && REMIXED.includes(genre) ? yours?.now : null;
  try {
    ({ default: song } = await import(`../songs/${genre}.js`));
    if (one) { const { WANT, desked, written } = await import("./guest/remixes.js"); ({ title, commits } = written(genre, one.data, n)); commits = commits.map((c) => ({ ...c, hash: hashed(c.text, c.bar) })); guest = { id: one.id, written, original: one.data, data: one.data, live: one.data.how !== "net", how: one.data.how, who: one.data.who, want: WANT[genre], desk: desked(song.usual) }; }
    else { ({ title, commits, look: own } = song.story(`${genre}/${n}`)); hears(genre, n); }
  } catch (e) { $("why").textContent = e.message; return; }
  // `6.xY…`: what somebody has written at the ghost's sixth commit.
  const [k, said] = sent?.split(".") ?? [], theirs = said && commits[k] && !commits[k].unfinished ? await unpack(commits[k].text, said) : null;
  if (mine !== turn) return;
  if (hand) leave();
  Object.assign(at, { genre, n, mine: guest, after: null, song, title, commits, story: commits, next: null, sent: null, first: 0, score: null, heard: null, starts: about(commits), shown: -1, hot: null }); broken = null;
  if (theirs) { commits = received(commits, Number(k), { ...theirs, hash: hashed(theirs.text, 0) }); Object.assign(at, { commits, sent, first: Number(k), starts: about(commits) }); }
  const look = LOOKS[own ?? genre.replace("-", " ")];
  root.style.setProperty("--weight", look.weight); root.style.setProperty("--loud", look.loud);
  paper.open(commits, look); paper.rests = null; paper.eye = undefined;
  $("save").hidden = !guest; for (const a of $("files").children) a.href = `#${a.dataset.genre}/${guest && REMIXED.includes(a.dataset.genre) ? "~" : ""}1`;
  $("title").textContent = title; document.title = `${title} · Muzyka`;
  $("why").textContent = title;
  for (const a of $("files").children) if ((a.ariaCurrent = a.dataset.genre === genre ? "page" : null)) $("files").scrollLeft = a.offsetLeft - $("files").offsetLeft - 40;
  log();
  // (The one before is a step back.)
  if (!keep) history[on ? "pushState" : "replaceState"](null, "", `#${genre}/${guest ? "~" : ""}${n}`);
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
  // (What stands round a song of one's own says nothing to who has not got it.)
  if (at.mine) return;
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
typed.addEventListener("input", () => { if (!hand) return; if (hand.slip) { hand.slip = null; slip(); } scrolled(); clearTimeout(waits); waits = setTimeout(commit, 700); });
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

$("files").append(...GENRES.map((genre) => { const a = Object.assign(document.createElement("a"), { href: `#${genre}/1`, textContent: `${genre}.js` }); a.dataset.genre = genre; return a; }));
$("run").onclick = sound; $("play").onclick = toggle; $("next").onclick = next;
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target === typed || e.target === mine) return;
  if (e.key === " ") { e.preventDefault(); toggle(); }
  else if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); if (at.shown + 1 < at.commits.length) seek(at.shown + 1); }
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); seek(Math.max(0, at.shown - 1)); }
  else if (e.key === "n") next();
  else if (e.key === "o") $("file").click();
  else if (e.key === "s") save();
  else if (e.key === "e") { e.preventDefault(); enter(); }
  else if (e.key === "Escape") release();
});
const address = () => { const [, genre, own, n, sent] = /^#([a-z-]+)(?:\/(~?)(\d+))?(?:\/(\d+\.[\w-]+))?/.exec(location.hash) ?? []; return [[...GENRES, ...HIDDEN].includes(genre) ? genre : "trap", Number(n) || 1, sent ?? null, !!own]; };
addEventListener("hashchange", () => { const [genre, n, sent, mine] = address(); if (genre !== at.genre || n !== at.n || sent !== at.sent || mine !== !!at.mine) go(genre, n, { keep: true, sent, mine }); });
new ResizeObserver(() => paper.fit()).observe($("code"));

globalThis.ghost = { host, at, dropped, paper, seek, enter, release, typed: $("hand"), still: (seconds) => { clock.still = seconds * 48000; } };
// ---- A song of the visitor's own ----

/** Who has them (yours.js), from the first one on. */
let yours = null;
async function dropped(files) {
  const all = [...files].filter((f) => f instanceof File);
  if (!all.length) return;
  const { Yours } = await import("./yours.js");
  yours ??= new Yours(host, { changed, heard: () => go(REMIXED.includes(at.genre) ? at.genre : "trap", 1, { on: true, mine: true }), gone: () => { if (at.mine) go(at.genre, 1); } });
  yours.add(all);
}
$("yours").onclick = () => $("file").click();
$("file").onchange = () => { dropped($("file").files); $("file").value = ""; };
addEventListener("dragover", (e) => { e.preventDefault(); document.body.classList.add("over"); });
addEventListener("dragleave", (e) => { if (!e.relatedTarget) document.body.classList.remove("over"); });
addEventListener("drop", (e) => { e.preventDefault(); document.body.classList.remove("over"); dropped(e.dataTransfer.files); });
// Keep this take’s deck of cards, clock and places. Only the lead and its accompaniment change; what was typed is never regenerated.
function revised({ genre, n, commits, story, mine }, data) {
  const who = { ...data.take, places: mine.original.who.places };
  const heard = { ...mine.original.heard, somebody: data.heard.somebody };
  const next = { mine: { ...mine, data, who, how: data.how }, commits, story };
  if (mine.how === "net" || data.how !== "net" && data.heard.somebody === mine.data.heard.somebody) return next;
  const fresh = mine.written(genre, { who, heard, how: data.how }, n).commits;
  const replace = new Map(story.map((c, i) => [c.hash, fresh[i]?.text]));
  const update = (c) => {
    const text = replace.get(c.hash);
    return c.by || !text || c.text === text ? c : { ...c, text, hash: hashed(text, c.bar) };
  };
  next.story = story.map(update); next.commits = commits.map(update);
  return next;
}
function changed(song) {
  if (!song || at.mine?.id !== song.id || at.mine.data === song.data || host.coming || hand || !at.score) return;
  const upgrade = revised(at, song.data);
  launch(upgrade.commits, { keep: true, upgrade });
}

let waiting = null;
/** What is heard now, as a file. */
async function save() {
  const { now } = yours ?? {}, name = `${now?.name} (${at.genre} ${at.n})`, b = $("save");
  if (!now || !at.mine || b.disabled) return;
  if (waiting) { waiting(); return; }
  const take = { ...at }, seed = `${at.genre}/remix ${at.n}`, early = $("as-is");
  try {
    let asIs = false;
    if (now.data.how !== "net") {
      b.textContent = "waiting for stems"; early.hidden = false;
      const pressed = new Promise((done) => { waiting = early.onclick = () => done(true); });
      asIs = await Promise.race([now.ready.then(() => false), pressed]);
      if (!asIs && now.data?.how !== "net" && yours.now === now && !yours.wants) {
        yours.says("Her voice could not be separated. Save it as you hear it?");
        b.textContent = "save as heard";
        asIs = await pressed;
        yours.says("");
      }
      early.hidden = true; waiting = early.onclick = null;
      if (yours.now !== now || !now.data || (!asIs && now.data.how !== "net")) { b.textContent = "save"; return; }
    }
    b.disabled = true; b.textContent = "0 %";
    const { commits, mine } = asIs ? take : revised(take, now.data);
    const plain = await host.look("songs/yours.js", script(take, commits, mine), seed, true);
    const file = await host.save((part) => { b.textContent = `${Math.round(100 * part)} %`; }, { plain, guest: seat(mine, seed) });
    const url = URL.createObjectURL(new Blob([file], { type: "audio/wav" })), a = Object.assign(document.createElement("a"), { href: url, download: `${name}.wav` });
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  catch (e) { yours.says(`It could not be saved: ${e.message}`); }
  b.disabled = false; b.textContent = "save";
}
$("save").onclick = save;

const opened = () => { const [genre, n, sent] = address(); return go(genre, n, { keep: true, sent }); };
await opened();
requestAnimationFrame(draw);
try { await host.start(); ready = true; opened(); } catch (e) { broken = e.message; $("why").textContent = e.message; }

// ?check times only the net, with forty seconds that never leave this machine.
if (new URLSearchParams(location.search).has("check")) {
  const line = document.createElement("output");
  $("songs").after(line); line.textContent = "SCNet · checking 40\u00a0s…";
  const net = new Worker(new URL("../ear/band.js", import.meta.url), { type: "module" });
  const x = Float32Array.from({ length: 40 * 48000 }, (_, i) => 0.24 * Math.sin(i * Math.PI / 100) + 0.45 * Math.sin(i * Math.PI / 400) * Math.exp(-(i % 24000) / 900));
  const start = performance.now(); let path;
  const finish = (s) => { line.textContent = `SCNet · ${s} · 40\u00a0s in ${((performance.now() - start) / 1000).toFixed(1)}\u00a0s`; net.terminate(); };
  net.onerror = (e) => finish(e.message || "unavailable");
  net.onmessage = ({ data }) => {
    if (data.path) { path = `${data.path} · ${data.workers}\u00a0worker${data.workers === 1 ? "" : "s"}`; line.textContent = `SCNet · ${path} · checking 40\u00a0s…`; }
    if (data.wrong || data.vl) finish(data.wrong || path);
    else if (data.part !== undefined) line.textContent = `SCNet · ${path ?? "starting"} · ${Math.round(data.part * 100)} %`;
  };
  net.postMessage({ l: x, r: x }, [x.buffer]);
}
