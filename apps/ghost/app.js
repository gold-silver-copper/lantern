// Ghost Commit: a song is a file that edits itself while it plays.

import { Heard } from "../../studio/heard.js";
import { Host } from "../../studio/host.js";
import { LOOKS } from "./looks.js";
import { Paper } from "./paper.js";

const GENRES = ["trap", "witch-house", "dubstep", "black-metal", "breakcore"], path = (genre) => `apps/ghost/songs/${genre}.js`;
const $ = (id) => document.getElementById(id), root = document.documentElement;
const paper = new Paper($("code"));
/** What the page is at: the genre, the number, its commits, and the score once there is one. */
const at = { genre: "trap", n: 1, commits: [], score: null, heard: null, starts: [], shown: -1, hot: null, asked: 0 };
let ready = false, broken = null;

const host = new Host((m) => {
  if (m.playing) playing(m.playing);
  else if (m.fault !== undefined) { broken = m.fault; $("why").textContent = m.fault; }
  else if (m.ended) go(at.genre, at.n + 1);
}, GENRES.map(path));

/** Watched without a sound (`?mute=SECONDS`): the frame goes by the clock, from so many seconds in. */
const mute = new URLSearchParams(location.search).get("mute"), clock = { from: 0 };
async function watch(genre, n) {
  try { playing(await host.look(path(genre), host.files[path(genre)], `${genre}/${n}`)); } catch (e) { broken = e.message; $("why").textContent = broken; return; }
  $("run").hidden = true; clock.from = performance.now() - 1000 * Number(mute);
}
function playing(score) { at.score = score; at.heard = new Heard(score); at.starts = at.commits.map((c) => score.at[c.bar]); }

/** Where the commits lie before anybody has reckoned the song. */
const about = (commits) => commits.map((c) => c.bar * 48000 * 1.7);

let turn = 0;
async function go(genre, n, { keep = false } = {}) {
  const mine = ++turn;
  let song;
  try { ({ default: song } = await import(`./songs/${genre}.js`)); } catch (e) { $("why").textContent = e.message; return; }
  if (mine !== turn) return;
  const { title, commits } = song.story(`${genre}/${n}`);
  Object.assign(at, { genre, n, title, commits, score: null, heard: null, starts: about(commits), shown: -1, hot: null }); broken = null;
  const look = LOOKS[genre.replace("-", " ")];
  root.style.setProperty("--weight", look.weight); root.style.setProperty("--loud", look.loud);
  paper.open(commits, look); paper.rests = null; paper.eye = undefined;
  $("title").textContent = title; document.title = `${title} · Ghost Commit`;
  $("why").textContent = title;
  for (const a of $("files").children) if (a.toggleAttribute("aria-current", a.dataset.genre === genre)) $("files").scrollLeft = a.offsetLeft - $("files").offsetLeft - 40;
  $("log").replaceChildren(...commits.map((c, i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    if (c.drop) li.className = "drop";
    li.style.setProperty("--bars", c.bars); b.append(span(c.hash), span(c.why)); b.ariaLabel = c.why; b.onclick = () => seek(i);
    li.append(b); return li;
  }));
  if (!keep) history.replaceState(null, "", `#${genre}/${n}`);
  if (ready && mute !== null) watch(genre, n);
  else if (ready) host.open(path(genre), host.files[path(genre)], `${genre}/${n}`);
}
const span = (text) => Object.assign(document.createElement("span"), { textContent: text });

/** To a commit: the song is begun there. */
async function seek(i) {
  await sound();
  host.open(path(at.genre), host.files[path(at.genre)], `${at.genre}/${at.n}`, { bar: at.commits[i].bar });
}
async function sound() {
  $("run").hidden = true;
  try { await host.sound(); if (host.context.state !== "running") await host.resume(); } catch (e) { $("why").textContent = e.message; }
}
async function toggle() { if (!host.out) await sound(); else if (host.context.state === "running") await host.pause(); else await host.resume(); }

function follow({ k, doing, hot }) {
  if (hot !== at.hot) {
    at.hot = hot;
    const c = paper.look[hot ? "hot" : "still"];
    for (const x of ["paper", "ink", "dim", "tune"]) root.style.setProperty(`--${x}`, c[x]);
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

let last = 0;
function draw(now) {
  requestAnimationFrame(draw);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const frame = !at.score ? 0 : mute !== null ? (now - clock.from) * 48 : host.frame;
  const seen = paper.draw({ frame, starts: at.starts, lit: at.heard?.at(frame) ?? [], score: at.score, trace: at.score && host.playing ? host.trace(frame) : null, dt });
  if (seen) follow(seen);
}

$("files").append(...GENRES.map((genre) => { const a = Object.assign(document.createElement("a"), { href: `#${genre}/1`, textContent: `${genre}.js` }); a.dataset.genre = genre; return a; }));
$("run").onclick = sound; $("play").onclick = toggle; $("next").onclick = () => go(at.genre, at.n + 1);
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === " ") { e.preventDefault(); toggle(); }
  else if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); if (at.shown + 1 < at.commits.length) seek(at.shown + 1); }
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); seek(Math.max(0, at.shown - 1)); }
  else if (e.key === "n") go(at.genre, at.n + 1);
});
const address = () => { const [, genre, n] = /^#([a-z-]+)(?:\/(\d+))?/.exec(location.hash) ?? []; return [GENRES.includes(genre) ? genre : "trap", Number(n) || 1]; };
addEventListener("hashchange", () => { const [genre, n] = address(); if (genre !== at.genre || n !== at.n) go(genre, n, { keep: true }); });
new ResizeObserver(() => paper.fit()).observe($("code"));

await go(...address(), { keep: true });
requestAnimationFrame(draw);
try { await host.start(); ready = true; go(at.genre, at.n, { keep: true }); } catch (e) { broken = e.message; $("why").textContent = e.message; }
