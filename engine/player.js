// The thread that has the song somebody has brought. It is told what to play as plain numbers (plain.js), and renders that ahead of what is heard, straight to
// the sound card's thread; two at once while one takes over from the other; and a file of one, when there is time.

import { RATE } from "./bars.js";
import { Renderer } from "./render.js";
import { wav } from "./wav.js";
import { staged } from "./plain.js";

const CHUNK = 2400;
/** Seconds rendered ahead, those in hand before it says that it may be heard, and those that have to be in hand before a file is worked on. */
const AHEAD = 6, READY = 1, MOST = 2, SPARE = 2.5, SAFE = 2.5;
const WORD = 300;

let reel = null, spoke = 0, saving = null;
/** Who is played, by number: `{ id, player, score, sound, owed, told, began, sent, work }`. */
const runs = new Map();

const alive = () => { const now = performance.now(); if (now - spoke > WORD) { spoke = now; postMessage({ alive: true }); } };
const door = new MessageChannel();
let turning = false;
const again = () => { if (!turning) { turning = true; door.port2.postMessage(0); } };
door.port1.onmessage = () => { turning = false; if (turn()) again(); };

/** Does one thing: for whoever has the least in hand. Whether there is more to do. */
function turn() {
  alive();
  const all = [...runs.values()].filter((r) => r.player), poor = all.filter((r) => r.owed < AHEAD * RATE).sort((a, b) => a.owed - b.owed)[0];
  if (saving && (!poor || poor.owed > SPARE * RATE)) { try { save(); } catch (e) { postMessage({ id: saving.id, fault: String(e?.message ?? e) }); saving = null; } return true; }
  // (Who is heard already has enough in hand before one who is to come gets any.)
  const heard = all.filter((r) => r.told && r.owed < SAFE * RATE).sort((a, b) => a.owed - b.owed)[0] ?? poor;
  if (heard) { try { render(heard); } catch (e) { heard.player = null; postMessage({ id: heard.id, fault: String(e?.message ?? e) }); } return true; }
  let more = false;
  for (const r of all) try { more = r.player.prepare() || more; } catch (e) { r.player = null; postMessage({ id: r.id, fault: String(e?.message ?? e) }); }
  return more;
}
function render(run) {
  const { player, score, sound } = run, n = Math.min(CHUNK, score.frames - player.position);
  if (n > 0 && (player.due(n) ? player.prepare(true) : player.warm())) return;
  if (n > 0) {
    const l = new Float32Array(n), r = new Float32Array(n), t = performance.now();
    player.fill(l, r);
    run.work += performance.now() - t; run.owed += n; run.sent += n;
    sound.postMessage({ l, r }, [l.buffer, r.buffer]);
  } else { sound.postMessage({ end: true }); run.player = null; }
  if (!run.told && (run.owed >= RATE * Math.min(MOST, Math.max(READY, (performance.now() - run.began) / 1000)) || !run.player)) { run.told = true; postMessage({ id: run.id, ready: true }); }
  if (run.sent >= 5 * RATE) { postMessage({ id: run.id, cost: (run.work * RATE) / run.sent }); run.sent = run.work = 0; }
}
function save() {
  const { player, score, chunks, id } = saving, n = Math.min(RATE / 2, score.frames - player.position);
  if (n > 0) { const l = new Float32Array(n), r = new Float32Array(n); player.fill(l, r); chunks.push([l, r]); if (chunks.length % 4 === 0) postMessage({ id, part: player.position / score.frames }); return; }
  const file = wav(chunks, RATE);
  saving = null; postMessage({ id, file }, [file]);
}

const DOES = {
  tape({ tape }) { runs.clear(); saving = null; reel = tape; },
  open({ id, score, start, before }, [sound]) {
    const run = { id, score, sound, owed: 0, told: false, began: performance.now(), sent: 0, work: 0 };
    sound.onmessage = ({ data: heard }) => { run.owed -= heard; again(); };
    run.player = new Renderer(...staged(score, reel), start, (t) => postMessage({ id, trace: t }, [t.scope.buffer, t.seen.buffer]), before);
    runs.set(id, run);
  },
  close({ id }) { const run = runs.get(id); if (run) { run.sound.onmessage = null; run.sound.close(); runs.delete(id); } if (saving?.id === id) saving = null; },
  save({ id, score }) { saving = { id, score, chunks: [], player: new Renderer(...staged(score, reel)) }; },
};
addEventListener("message", ({ data, ports }) => {
  try { DOES[data.does](data, ports); } catch (e) { postMessage({ id: data.id, fault: String(e?.message ?? e) }); }
  again();
});
