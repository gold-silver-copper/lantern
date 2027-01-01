// One version of one song, on a thread of its own: it imports the song, writes
// its score and renders ahead of what is heard. The sound goes to a port of its
// own without passing the page, so a page that is busy cannot hold it up.
// One that stands round somebody's own song (`plain`) only writes: what it comes to is told as numbers, and played where that song is (guest.js).

import { plain } from "../ghost/song.js";
import { perform, write } from "../music/song.js";
import { Ahead } from "./ahead.js";
import { RATE } from "./bars.js";
import { view } from "./view.js";

let url, page, ahead;

/** Tells the page what went wrong, and on which line of the song where the browser says it. */
function fault(e) {
  // (A song that runs a text of its own says itself which row it was.)
  if (e?.row !== undefined) { page.postMessage({ fault: String(e.message), line: e.row }); return; }
  const line = String(e?.stack ?? "").split("\n").find((l) => l.includes(url))?.match(/:(\d+):\d+/)?.[1];
  page.postMessage({ fault: String(e?.message ?? e), line: line ? Number(line) : e?.fileName === url ? e.lineNumber : null });
}
addEventListener("error", (e) => { e.preventDefault(); fault(e.error ?? e.message); });

addEventListener("message", async ({ data, ports }) => {
  url = data.url;
  [page] = ports;
  ahead = new Ahead(page, fault);
  try {
    ahead.alive();
    const song = write((await import(url)).default, data.seed);
    ahead.alive();
    const score = perform(song, RATE, { on: () => ahead.alive() });
    if (data.plain) { page.postMessage({ score: view(score), plain: plain(song, score) }); return; }
    page.onmessage = ({ data: what, ports: [sound] }) => ahead.begin(score, song, what, sound);
    page.postMessage({ score: view(score) });
  } catch (e) { fault(e); }
}, { once: true });
