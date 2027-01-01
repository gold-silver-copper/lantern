// Who plays what stands round somebody's own song: he has the song, and is told a score as plain numbers. No text ever comes here. And he writes it into a file when he is asked.

import { staged } from "../ghost/song.js";
import { Ahead } from "./ahead.js";
import { balanced } from "./balance.js";
import { RATE } from "./bars.js";
import { Renderer } from "./render.js";
import { wav } from "./wav.js";

/** The songs by their numbers, who is played just now, and how she stands against the others in each remix: what is typed into one does not move her. */
const songs = new Map(), runs = new Map(), balances = new Map();
const stand = ({ score, song, want, key }, alive) => { const tape = songs.get(song), id = `${song}/${key}`; if (!tape) throw new Error("that song is not here any more"); if (!balances.has(id)) balances.set(id, balanced(score, tape, want, alive)); return staged(score, tape, balances.get(id)); };

const DOES = {
  song({ id, tape }) { songs.set(id, tape); },
  forget({ id }) { songs.delete(id); for (const key of balances.keys()) if (key.startsWith(`${id}/`)) balances.delete(key); },
  /** A version: it speaks by a port of its own, as engine/worker.js does. */
  open(what, [page]) {
    const fault = (e) => page.postMessage({ fault: String(e?.message ?? e), line: null }), ahead = new Ahead(page, fault);
    runs.set(what.id, ahead);
    page.onmessage = ({ data, ports: [sound] }) => { try { ahead.begin(...stand(what, () => ahead.alive()), data, sound); } catch (e) { fault(e); } };
  },
  close({ id }) { runs.get(id)?.close(); runs.delete(id); },
  async save(what, [page]) {
    try {
      const [score, song] = stand(what, () => {}), player = new Renderer(score, song), chunks = [], { frames } = score;
      while (player.position < frames) {
        const n = Math.min(RATE / 2, frames - player.position), l = new Float32Array(n), r = new Float32Array(n);
        player.fill(l, r); chunks.push([l, r]); page.postMessage({ part: player.position / frames });
        // (Whoever is heard meanwhile comes first.)
        await new Promise((done) => setTimeout(done, 0));
        while ([...runs.values()].some((a) => a.player && a.owed < 3 * RATE)) await new Promise((done) => setTimeout(done, 20));
      }
      const file = wav(chunks, RATE); page.postMessage({ file }, [file]);
    } catch (e) { page.postMessage({ fault: String(e?.message ?? e) }); }
  },
};
addEventListener("message", ({ data, ports }) => { DOES[data.does]?.(data, ports); });
