// A worker per selected file. The expensive separation can be skipped without reading the file again.
import { readWav } from "./file.js";
import { learn } from "./learn.js";
import { GRAIN } from "./parts.js";

function isolate(song) {
  return new Promise((done) => {
    const worker = new Worker(new URL("./apart.js", import.meta.url), { type: "module" });
    let timer;
    function finish(value) {
      clearTimeout(timer); worker.terminate(); onmessage = null; done(value);
    }
    const wait = () => { clearTimeout(timer); timer = setTimeout(() => finish(null), 60000); };
    onmessage = () => finish(null);
    worker.onerror = (e) => { e.preventDefault(); finish(null); };
    worker.onmessage = ({ data: { part, vl, vr, dl, dr, wrong } }) => {
      if (wrong) { finish(null); return; }
      if (part !== undefined) { wait(); postMessage({ say: `separating the voice · ${Math.round(100 * part)}%`, skip: true }); return; }
      const pair = (a, b) => ({ l: Float32Array.from(a, x => x * GRAIN), r: Float32Array.from(b, x => x * GRAIN) });
      finish({ voice: pair(vl, vr), drums: pair(dl, dr) });
    };
    wait(); worker.postMessage(song);
  });
}

onmessage = async ({ data: { file, decoded } }) => {
  try {
    const song = decoded ?? await readWav(file);
    const parts = await isolate(song).catch(() => null);
    const heard = learn(song, parts, (_, say) => postMessage({ say }));
    heard.tracks = heard.tracks.map(side => new Blob([side]));
    postMessage({ heard });
  } catch (error) { postMessage({ wrong: error.message }); }
};
