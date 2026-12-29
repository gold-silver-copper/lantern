// One version of one song, on a thread of its own: it imports the song, writes
// its score and renders ahead of what is heard. The sound goes to `port`
// without passing the page, so a page that is busy cannot hold it up.

import { perform, write } from "../music/song.js";
import { Renderer } from "./render.js";
import { view } from "./view.js";

const CHUNK = 2400;
/** Seconds in hand before it says that it may be heard. */
const READY = 0.5;

let score, song, player, port;
let ahead = 6;
let owed = 0;
let sent = 0;
let told = false;
let turning = false;
let work = 0;

const turn = new MessageChannel();
turn.port1.onmessage = () => { turning = false; render(); };
const again = () => { if (!turning) { turning = true; turn.port2.postMessage(0); } };

const fault = (e) => {
  // The line of the song, where the browser says it: its own file is the last blob.
  const line = /blob:[^\s)]*?:(\d+):\d+/.exec(String(e?.stack ?? "").split("\n").find((l) => l.includes(self.songURL)) ?? "")?.[1];
  postMessage({ fault: String(e?.message ?? e).slice(0, 500), line: line ? Number(line) : e?.fileName === self.songURL ? e.lineNumber : null });
};

function render() {
  if (!player) return;
  try {
    if (player.over) { if (!told) { told = true; postMessage({ ready: true }); } port.postMessage({ end: true }); player = null; return; }
    // (Enough in hand: time for what will be needed later.)
    if (owed >= ahead * score.rate) { if (player.prepare()) again(); return; }
    const n = Math.min(CHUNK, score.frames - player.position);
    const [l, r] = [new Float32Array(n), new Float32Array(n)];
    const t = performance.now();
    player.fill(l, r);
    work += performance.now() - t;
    port.postMessage({ l, r }, [l.buffer, r.buffer]);
    owed += n; sent += n;
    if (!told && owed >= READY * score.rate) { told = true; postMessage({ ready: true }); }
    if (sent >= 5 * score.rate) { postMessage({ cost: (work * score.rate) / sent }); sent = 0; work = 0; }
    again();
  } catch (e) { player = null; fault(e); }
}

onmessage = async ({ data }) => {
  try {
    if (data.song) {
      self.songURL = data.song;
      song = write((await import(data.song)).default, data.seed);
      score = perform(song);
      postMessage({ score: view(score) });
    } else if (data.begin !== undefined) {
      port?.close();
      port = data.port;
      ahead = data.ahead ?? ahead;
      port.onmessage = ({ data: heard }) => { owed -= heard; again(); };
      [owed, sent, work, told] = [0, 0, 0, false];
      player = new Renderer(score, song, data.begin, data.trace ? (trace) => postMessage({ trace }, [trace.scope.buffer, trace.seen.buffer]) : null, () => postMessage({ setting: true }));
      again();
    }
  } catch (e) { fault(e); }
};
postMessage({ here: true });
