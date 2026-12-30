// One version of one song, on a thread of its own: it imports the song, writes
// its score and renders ahead of what is heard. The sound goes to a port of its
// own without passing the page, so a page that is busy cannot hold it up.

import { perform, write } from "../music/song.js";
import { ruled } from "../music/rules.js";
import { written } from "../music/written.js";
import { RATE } from "./bars.js";
import { Renderer } from "./render.js";
import { view } from "./view.js";

const CHUNK = 2400;
/**
 * Seconds rendered ahead, and those in hand before it says that it may be heard: as many as it has worked for
 * them, but no fewer than `READY` and no more than `MOST`. (A song has most to make as it begins: who is slow at it needs more in hand.)
 */
const AHEAD = 6, READY = 0.5, MOST = 2;

/** How often it says that it is alive, in ms, while it is at work. (Who waits for it cannot tell slow from stuck.) */
const WORD = 300;

let url, page, song, score, player, sound, spoke = 0;
let owed, told, sent, work, began;

function alive() {
  const now = performance.now();
  if (now - spoke > WORD) { spoke = now; page.postMessage({ alive: true }); }
}

/** Tells the page what went wrong, and on which line of the song where the browser says it. */
function fault(e) {
  player = null;
  const line = String(e?.stack ?? "").split("\n").find((l) => l.includes(url))?.match(/:(\d+):\d+/)?.[1];
  page.postMessage({ fault: String(e?.message ?? e), line: line ? Number(line) : e?.fileName === url ? e.lineNumber : null });
}
addEventListener("error", (e) => { e.preventDefault(); fault(e.error ?? e.message); });

// (A message to itself: others are heard between two chunks.)
const turn = new MessageChannel();
let turning = false;
const again = () => { if (!turning) { turning = true; turn.port2.postMessage(0); } };
turn.port1.onmessage = () => { turning = false; try { render(); } catch (e) { fault(e); } };

function render() {
  if (!player) return;
  alive();
  // (Enough in hand: time for what will be needed later.)
  if (owed >= AHEAD * RATE) { if (player.prepare()) again(); return; }
  const n = Math.min(CHUNK, score.frames - player.position);
  // (What these need, and what is played unheard before them, is done a little at a time, with a word after each.)
  if (n > 0 && (player.due(n) ? player.prepare(true) : player.warm())) { again(); return; }
  if (n > 0) {
    const l = new Float32Array(n), r = new Float32Array(n), t = performance.now();
    player.fill(l, r);
    work += performance.now() - t;
    sound.postMessage({ l, r }, [l.buffer, r.buffer]);
    owed += n; sent += n;
    again();
  } else { sound.postMessage({ end: true }); player = null; }
  if (!told && (owed >= RATE * Math.min(MOST, Math.max(READY, (performance.now() - began) / 1000)) || !player)) { told = true; page.postMessage({ ready: true }); }
  if (sent >= 5 * RATE) { page.postMessage({ cost: (work * RATE) / sent }); sent = work = 0; }
}

/** Renders from a frame on into a port, which says how much of it was heard. */
function begin({ data: { begin: start, trace, before }, ports }) {
  sound?.close();
  [sound] = ports;
  sound.onmessage = ({ data: heard }) => { owed -= heard; again(); };
  owed = sent = work = 0;
  told = false;
  began = performance.now();
  try {
    player = new Renderer(score, song, start, trace ? (t) => page.postMessage({ trace: t }, [t.scope.buffer, t.seen.buffer]) : null, before);
    again();
  } catch (e) { fault(e); }
}

addEventListener("message", async ({ data, ports }) => {
  url = data.url;
  [page] = ports;
  try {
    alive();
    // (Rules that somebody has changed are a file too: while that is read, what is wrong is on a line of it.)
    if (data.rules) url = data.rules;
    const rules = data.rules && (await import(url)).default;
    url = data.url;
    song = write((await import(url)).default, data.seed, { rules });
    alive();
    // (Asked only for the song's own texts, it plays nothing.)
    if (data.writes) { page.postMessage({ text: written(song), rules: ruled(song) }); return; }
    score = perform(song, RATE, { on: alive });
    page.onmessage = begin;
    page.postMessage({ score: view(score) });
  } catch (e) { fault(e); }
}, { once: true });
