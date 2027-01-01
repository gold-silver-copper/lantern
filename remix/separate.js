// Hand over the finished part of each window. The overlap belongs to the next one.
import { gpuNet } from "./gpu.js";
import { apart, trusted, GRAIN } from "./parts.js";
import { learn } from "./ear.js";

const beside = (path) => new URL(path, import.meta.url).href;
onmessage = async ({ data: { track, ends } }) => {
  try {
    const run = trusted(quickNet, () => slowNet(beside("../models/scnet-small.onnx")));
    let ear, from = 0, known = 0;
    await apart(track, run, (buffers, end, complete) => {
      const [l, r] = buffers;
      ear ??= learn(track, { voice: { l, r }, grain: GRAIN });
      const heard = [];
      while (known < ends.length && (complete || ends[known] <= end)) {
        heard.push(ear.next().value); known++;
      }
      const rows = buffers.map((x) => x.slice(from, end));
      postMessage({ rows, heard, complete, grain: GRAIN, part: end / track.l.length }, rows.map((x) => x.buffer));
      from = end;
    });
  } catch (error) { postMessage({ offline: true, why: error.message }); }
};
/** The net on the graphics chip. */
async function quickNet() {
  if (!navigator.gpu) throw new Error("this browser lends none");
  const ort = await import("../vendor/ort/ort.webgpu.min.mjs");
  ort.env.wasm.wasmPaths = beside("../vendor/ort/");
  ort.env.wasm.numThreads = 1;
  const net = await gpuNet(ort, async () => { const file = await fetch(beside("../models/scnet-small-gpu.bin")); if (!file.ok) throw new Error("its net is not there"); return file.arrayBuffer(); });
  console.info("SCNet: WebGPU"); return net;
}
/** The net on the processor. (On several processors where a page may have them, which is where it is shut off from all others.) */
async function slowNet(model) {
  // (Asked for only here: of a worker whose own imports fail, not every browser says so.)
  const ort = await import("../vendor/ort/ort.wasm.min.mjs");
  ort.env.wasm.wasmPaths = beside("../vendor/ort/");
  ort.env.wasm.numThreads = globalThis.crossOriginIsolated ? Math.max(1, Math.min(8, (navigator.hardwareConcurrency ?? 2) - 1)) : 1;
  const net = await ort.InferenceSession.create(model, { executionProviders: ["wasm"], graphOptimizationLevel: "all" }), [input] = net.inputNames, [output] = net.outputNames;
  console.info("SCNet: CPU");
  return async (spec) => { const said = await net.run({ [input]: new ort.Tensor("float32", spec, [1, 4, 2049, 476]) }), { data } = said[output]; return data; };
}
