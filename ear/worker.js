// Where a song is heard: it is read, taken apart by the net (or guessed at), and listened to. Told `{ file }` (a WAV) or `{ l, r }`; says `{ stage, part }` as it
// goes and at last `{ heard, who, tape, how }`, or `{ wrong }`. Told `{ hurry: true }` it waits for the net no longer. Whoever calls it off ends the worker.

import { Unfit, readWav } from "./file.js";
import { prepared } from "./guest.js";
import { GRAIN } from "./parts.js";

/** How long the net may say nothing, in ms, before it is given up. */
const SILENT = 90000;
let hurry = () => {};
const stage = (stage, part) => postMessage({ stage, part });

/** The voice and the drums by the net; nothing, if it cannot be had or nobody waits for it. */
function byNet({ l, r }) {
  return new Promise((done) => {
    let net, patience;
    const over = (parts, why) => { clearTimeout(patience); net?.terminate(); if (why) console.info(`The net does not take this song apart: ${why}`); done(parts); };
    const wait = () => { clearTimeout(patience); patience = setTimeout(() => over(null, "it fell silent"), SILENT); };
    hurry = () => over(null, "nobody waits for it");
    try { net = new Worker(new URL("./band.js", import.meta.url), { type: "module" }); } catch (e) { over(null, e.message); return; }
    net.onmessage = ({ data }) => { wait(); if (data.part !== undefined) stage("apart", data.part); else if (data.wrong) over(null, data.wrong); else over({ voice: { l: data.vl, r: data.vr }, drums: { l: data.dl, r: data.dr }, grain: GRAIN }); };
    net.onerror = (e) => { e.preventDefault(); over(null, e.message || "it did not start"); };
    wait();
    try { const [a, b] = [l.slice(), r.slice()]; net.postMessage({ l: a, r: b }, [a.buffer, b.buffer]); } catch (e) { over(null, e.message); }
  });
}
async function hear({ file, l, r = l }) {
  if (file) ({ l, r } = await readWav(file, (x) => stage("read", x)));
  if (l.length < 48000) throw new Unfit("That is shorter than a second. There is nothing to work with.");
  let peak = 0; for (let i = 0; i < l.length; i += 7) peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
  if (!(peak > 1e-4)) throw new Unfit("That file is silent from one end to the other.");
  // (More than eight minutes of it nobody uses.)
  const most = 480 * 48000; if (l.length > most) [l, r] = [l.slice(0, most), r.slice(0, most)];
  stage("apart", 0);
  const parts = await byNet({ l, r });
  stage("listen", 0);
  const { heard: { bpm, bars, key, tuning, somebody, places, seconds }, who, tape } = prepared({ l, r }, parts, (x) => stage("listen", x));
  postMessage({ heard: { bpm, bars, key, tuning, somebody, places, seconds }, who, tape, how: parts ? "net" : "ear" }, [...new Set(["a", "v", "d"].flatMap((side) => tape[side].map((x) => x.buffer)))]);
}
addEventListener("message", ({ data }) => {
  if (data.hurry) { hurry(); return; }
  hear(data).catch((e) => { if (!(e instanceof Unfit)) console.error(e); postMessage({ wrong: e instanceof Unfit ? e.message : e instanceof RangeError ? "There is not enough memory for this song here. A shorter one may do." : `Something went wrong with this song (${e?.message ?? e}). Drop it again, or try another.` }); });
});
