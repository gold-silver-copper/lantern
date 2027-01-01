// A single CPU thread leaves the audio worker room to breathe, even on a phone.
import { apart, sane, GRAIN } from "./parts.js";
import * as ort from "../vendor/ort/ort.wasm.min.mjs";

onmessage = async ({ data }) => {
  try {
    ort.env.wasm.wasmPaths = new URL("../vendor/ort/", import.meta.url).href;
    ort.env.wasm.numThreads = 1;
    const path = new URL("../models/scnet-small.onnx", import.meta.url);
    const net = await ort.InferenceSession.create(path.href, { executionProviders: ["wasm"] });
    const run = async (spec) => {
      const out = await net.run({ [net.inputNames[0]]: new ort.Tensor("float32", spec, [1, 4, 2049, 476]) });
      return sane(spec, out[net.outputNames[0]].data);
    };
    const { vl, vr, dl, dr } = await apart(data, run, (part) => postMessage({ part }));
    postMessage({ parts: { voice: { l: vl, r: vr }, drums: { l: dl, r: dr }, grain: GRAIN } }, [vl.buffer, vr.buffer, dl.buffer, dr.buffer]);
  } catch { postMessage({ offline: true }); }
};
