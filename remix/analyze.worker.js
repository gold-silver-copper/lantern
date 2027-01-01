// Web Worker that reads a dropped WAV (or receives decoded stereo PCM), optionally runs SCNet
// stem separation via `band.js` (with graceful timeout/fallback when unavailable), and runs `prepare()`.
import { prepare } from "./ear.js";
import { readWav } from "./file.js";
import { GRAIN } from "./parts.js";

const SILENT = 75000;
let band = null;

function separate(id, l, r) {
  return new Promise((done) => {
    let patience;
    const finish = (parts, why) => {
      clearTimeout(patience);
      try { band?.terminate(); } catch { /* already stopped */ }
      band = null;
      if (why) postMessage({ id, note: `using fast split (${why})` });
      done(parts);
    };
    try {
      band = new Worker(new URL("./band.js", import.meta.url), { type: "module" });
    } catch (e) { finish(null, e.message || "worker blocked"); return; }
    const bump = () => { clearTimeout(patience); patience = setTimeout(() => finish(null, "timed out"), SILENT); };
    band.onmessage = ({ data }) => {
      bump();
      if (data.part !== undefined) postMessage({ id, stage: "separate", part: data.part });
      else finish(data.wrong ? null : { ...data, grain: GRAIN }, data.wrong);
    };
    band.onerror = (e) => { e.preventDefault(); finish(null, e.message || "net unavailable"); };
    bump();
    const a = l.slice(), b = r.slice();
    band.postMessage({ l: a, r: b }, [a.buffer, b.buffer]);
  });
}

addEventListener("message", async ({ data }) => {
  const { id, file, skipNet = false } = data;
  try {
    let l = data.l, r = data.r;
    if (file) {
      postMessage({ id, stage: "read", part: 0 });
      ({ l, r } = await readWav(file, (part) => postMessage({ id, stage: "read", part })));
    }
    if (!l?.length) throw new Error("empty audio file");
    let parts = null;
    if (!skipNet) {
      postMessage({ id, stage: "separate", part: 0 });
      parts = await separate(id, l, r ?? l);
    }
    postMessage({ id, stage: "listen", part: 0 });
    const { reel, heard, songInfo } = prepare({ l, r: r ?? l }, parts, (part) => postMessage({ id, stage: "listen", part }));
    // Strip heavy Float32Array fields not needed for composition before posting
    const slimHeard = {
      bpm: heard.bpm, meter: heard.meter, bars: heard.bars, seconds: heard.seconds,
      first: heard.first, sings: heard.sings, clean: heard.clean,
      key: heard.key, chords: heard.chords, bass: heard.bass, places: heard.places,
    };
    postMessage({ id, done: true, reel, heard: slimHeard, songInfo });
  } catch (e) {
    postMessage({ id, error: e?.message || String(e) });
  }
});
