// The net at work, in a worker of its own: so that whoever asked can go on listening, and can end it in the middle of anything. It is told
// `{ l, r }`, a track at 48 kHz, says `{ part }` as it goes, and at last `{ vl, vr, dl, dr }` (parts.js), or `{ wrong }`.
import { gpuNet } from "./gpu.js";
import { apart, trusted } from "./parts.js";

const beside = (path) => new URL(path, import.meta.url).href;
onmessage = async ({ data }) => {
  try {
    postMessage({ part: 0 });
    const run = trusted(quickNet, () => slowNet(beside("../models/scnet-small.onnx")));
    let from = 0;
    const { vl, vr, dl, dr } = await apart(data, run, (part, rows, end) => {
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
  postMessage({ path: "WebGPU" }); return run;
}
/** The net on the processor. (On several processors where a page may have them, which is where it is shut off from all others.) */
async function slowNet(model) {
  // (Asked for only here: of a worker whose own imports fail, not every browser says so.)
  const ort = await import("../vendor/ort/ort.wasm.min.mjs");
  ort.env.wasm.wasmPaths = beside("../vendor/ort/");
  ort.env.wasm.numThreads = globalThis.crossOriginIsolated ? Math.max(1, Math.min(8, (navigator.hardwareConcurrency ?? 2) - 1)) : 1;
  const net = await ort.InferenceSession.create(model, { executionProviders: ["wasm"], graphOptimizationLevel: "all" }), [input] = net.inputNames, [output] = net.outputNames;
  postMessage({ path: "CPU" });
  return async (spec) => { const said = await net.run({ [input]: new ort.Tensor("float32", spec, [1, 4, 2049, 476]) }), { data } = said[output]; return data; };
}
