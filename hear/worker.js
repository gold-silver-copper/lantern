// Where a song is heard: it is read, taken apart by the net (or guessed at), and listened to. Told `{ file }` (a WAV) or `{ l, r }`; says `{ stage, part }` as it
// goes and at last `{ his, tape, how }` (on.js), or `{ wrong }`. Told `{ hurry: true }` it waits for the net no longer. Whoever calls it off ends the worker.

import { Unfit, readWav } from "./file.js";
import { GRAIN } from "./parts.js";
import { prepared } from "./on.js";

/** How long the net may say nothing, in ms, before it is given up. */
const SILENT = 90000;
let hurry = () => {}, by = null;
const stage = (stage, part) => postMessage({ stage, part });

/** The voice and the drums by the net; nothing, if it cannot be had or nobody waits for it. */
function byNet({ l, r }) {
  return new Promise((done) => {
    let net, patience;
    const over = (parts, why) => { clearTimeout(patience); net?.terminate(); if (why) console.info(`The net does not take this song apart: ${why}`); done(parts); };
    const wait = () => { clearTimeout(patience); patience = setTimeout(() => over(null, "it fell silent"), SILENT); };
    hurry = () => over(null, "nobody waits for it");
    try { net = new Worker(new URL("./band.js", import.meta.url), { type: "module" }); } catch (e) { over(null, e.message); return; }
    net.onmessage = ({ data }) => { wait(); if (data.by) by = data.by; else if (data.part !== undefined) stage("apart", data.part); else if (data.wrong) over(null, data.wrong); else { const loud = (x) => Float32Array.from(x, (y) => y * GRAIN); over({ voice: { l: loud(data.vl), r: loud(data.vr) }, drums: { l: loud(data.dl), r: loud(data.dr) } }); } };
    net.onerror = (e) => { e.preventDefault(); over(null, e.message || "it did not start"); };
    wait();
    try { const [a, b] = [l.slice(), r.slice()]; net.postMessage({ l: a, r: b }, [a.buffer, b.buffer]); } catch (e) { over(null, e.message); }
  });
}
async function hear({ file, l, r = l }) {
  if (file) ({ l, r } = await readWav(file, (x) => stage("read", x)));
  if (l.length < 48000) throw new Unfit("That is shorter than a second. There is nothing to cut.");
  let peak = 0; for (let i = 0; i < l.length; i += 7) peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
  if (!(peak > 1e-4)) throw new Unfit("That file is silent from one end to the other.");
  stage("apart", 0);
  const t = performance.now(), parts = await byNet({ l, r }), took = performance.now() - t;
  stage("listen", 0);
  const { tape, his } = prepared({ l, r }, parts, (x) => stage("listen", x));
  // (Where a page is shut off from all others, one copy of the song is enough for all its threads.)
  const shared = (x) => { if (!globalThis.crossOriginIsolated) return x; const y = new x.constructor(new SharedArrayBuffer(x.byteLength)); y.set(x); return y; }, sides = ([a, b]) => { const one = shared(a); return [one, b === a ? one : shared(b)]; };
  for (const side of ["a", "v", "d"]) if (tape[side]) tape[side] = sides(tape[side]);
  postMessage({ his, tape, how: parts ? `net, ${by}` : "ear", took: Math.round(took / 100) / 10 });
}
addEventListener("message", ({ data }) => {
  if (data.hurry) { hurry(); return; }
  hear(data).catch((e) => { if (!(e instanceof Unfit)) console.error(e); postMessage({ wrong: e instanceof Unfit ? e.message : e instanceof RangeError ? "There is not enough memory for this song here. A shorter one may do." : `Something went wrong with this song (${e?.message ?? e}). Drop it again, or try another.` }); });
});
