// The net at work, in a worker of its own: so that whoever asked can go on listening, and can end it in the middle of anything. It is told
// `{ l, r }`, a track at 48 kHz, says `{ part }` as it goes, and at last `{ vl, vr, dl, dr }` (parts.js), or `{ wrong }`.
import { gpuNet } from "./gpu.js";
import { assembled, serial, sane } from "./parts.js";

const beside = (path) => new URL(path, import.meta.url).href;
onmessage = async ({ data }) => {
  try {
    postMessage({ part: 0 });
    let from = 0;
    const { vl, vr, dl, dr } = await assembled(data, (windows) => parts(windows, data.workers), (part, rows, end) => {
      if (!rows) return;
      const stretch = rows.map((x) => x.slice(from, end));
      postMessage({ part, from, stretch }, stretch.map((x) => x.buffer));
      from = end;
    });
    postMessage({ vl, vr, dl, dr }, [vl.buffer, vr.buffer, dl.buffer, dr.buffer]);
  } catch (error) { postMessage({ wrong: String(error?.message ?? error) }); }
};
/** The net on the graphics chip. */
async function quickNet() {
  if (!navigator.gpu) throw new Error("WebGPU unavailable");
  const ort = await import("../vendor/ort/ort.webgpu.min.mjs");
  ort.env.wasm.wasmPaths = beside("../vendor/ort/");
  ort.env.wasm.numThreads = 1;
  const run = await gpuNet(ort, async () => { const file = await fetch(beside("../models/scnet-small-gpu.bin")); if (!file.ok) throw new Error("its net is not there"); return file.arrayBuffer(); });
  postMessage({ path: "WebGPU", workers: 1 }); return run;
}

/** Reserve at least half the cores for the player and browser. */
function count() {
  const cores = Math.floor((navigator.hardwareConcurrency ?? 2) / 2), phone = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  const memory = navigator.deviceMemory ?? (phone ? 2 : 8);
  return Math.max(1, Math.min(cores, phone ? 2 : 6, Math.floor(memory * 0.75)));
}

async function* parts(windows, workers) {
  let done = 0;
  if (!workers) try {
    const run = await quickNet();
    for await (const rows of serial(windows, async (spec) => sane(spec, await run(spec)))) { done++; yield rows; }
    return;
  } catch (error) { console.info(`The net does without the graphics chip: ${error?.message ?? error}`); }
  // Keep windows already heard if the chip goes away in the middle.
  yield* parallel(windows.slice(done), Math.min(windows.length - done, workers ?? count(), 6));
}

async function* parallel(windows, many) {
  postMessage({ path: "CPU", workers: many });
  const file = await fetch(beside("../models/scnet-small.onnx"));
  if (!file.ok) throw new Error("its net is not there");
  const model = await file.blob(), pool = new Set(), finished = new Map(), again = [];
  let next = 0, heard = 0, wake, failure;
  // A straggler may hold up the overlap, but not leave a whole song in memory waiting for it.
  function ask(w) {
    if (w.at !== null) return;
    if (!again.length && (next >= windows.length || next >= heard + 2 * many)) return;
    w.at = again.shift() ?? next++;
    const pair = windows[w.at].map((x) => x.slice());
    w.postMessage(pair, pair.map((x) => x.buffer));
  }
  function lost(w, why) {
    if (!pool.delete(w)) return;
    w.terminate();
    if (!pool.size) failure = new Error(why);
    else {
      if (w.at !== null && w.at >= 0) again.push(w.at);
      postMessage({ path: "CPU", workers: pool.size });
      for (const other of pool) ask(other);
    }
    wake?.();
  }
  try {
    for (let i = 0; i < many; i++) {
      const w = new Worker(new URL("./cpu.js", import.meta.url), { type: "module" });
      pool.add(w); w.at = -1;
      w.onerror = (e) => { e.preventDefault(); lost(w, e.message || "CPU worker did not start"); };
      w.onmessage = ({ data }) => {
        if (data.wrong) { lost(w, data.wrong); return; }
        if (data.rows) finished.set(w.at, data.rows);
        w.at = null; ask(w); wake?.();
      };
      w.postMessage({ model });
    }
    while (heard < windows.length) {
      if (failure) throw failure;
      if (!finished.has(heard)) { await new Promise((done) => { wake = done; }); continue; }
      const rows = finished.get(heard); finished.delete(heard++);
      for (const w of pool) ask(w);
      yield rows;
    }
  } finally { for (const w of pool) w.terminate(); }
}
