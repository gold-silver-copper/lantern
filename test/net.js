// The net (remix/band.js) in Node, for the tests: the same net and the same engine, by the door that engine has for Node (npm install --no-save onnxruntime-web@1.31.1).
import { readFileSync } from "node:fs";
import { cpus } from "node:os";
import * as ort from "onnxruntime-web";
import { GRAIN, apart } from "../hear/parts.js";

export async function net(file = new URL("../models/scnet-small.onnx", import.meta.url), threads = Math.min(8, cpus().length)) {
  ort.env.wasm.numThreads = threads;
  const one = await ort.InferenceSession.create(new Uint8Array(readFileSync(file)), { executionProviders: ["wasm"], graphOptimizationLevel: "all" }), [input] = one.inputNames, [output] = one.outputNames;
  return async (spec) => (await one.run({ [input]: new ort.Tensor("float32", spec, [1, 4, 2049, 476]) }))[output].data;
}
/** What `told` (remix/stems.js) is given. */
export const partsOf = async (track, run, tell) => ({ ...(await apart(track, run, tell)), grain: GRAIN });
