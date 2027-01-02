// One window at a time in a single-threaded WASM session. Only the small time-domain buffers cross ports.
import * as ort from "../vendor/ort/ort.wasm.min.mjs";
import { reader } from "./parts.js";

async function session(model) {
  ort.env.wasm.wasmPaths = new URL("../vendor/ort/", import.meta.url).href;
  ort.env.wasm.numThreads = 1;
  const net = await ort.InferenceSession.create(new Uint8Array(await model.arrayBuffer()), { executionProviders: ["wasm"], graphOptimizationLevel: "all" }), [input] = net.inputNames, [output] = net.outputNames;
  return reader(async (spec) => (await net.run({ [input]: new ort.Tensor("float32", spec, [1, 4, 2049, 476]) }))[output].data);
}
let read;
onmessage = async ({ data }) => {
  try {
    if (data.model) { read = await session(data.model); postMessage({ ready: true }); return; }
    const rows = await read(data);
    postMessage({ rows }, rows.map((x) => x.buffer));
  } catch (error) { postMessage({ wrong: String(error?.message ?? error) }); }
};
