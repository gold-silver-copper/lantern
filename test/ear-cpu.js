// The actual separation worker in Firefox, with the graphics chip turned off and a cold model.
import assert from "node:assert/strict";
import { serve } from "../serve.js";
import { firefox } from "./firefox.js";

const server = await serve(0), requests = [];
server.on("request", ({ url }) => { if (/^\/(models|vendor)\//.test(url)) requests.push(url); });
const f = await firefox({ prefs: { "dom.webgpu.enabled": false } });
try {
  await f.go(`http://localhost:${server.address().port}/`);
  await f.run(() => {
    const n = 240 * 48000, l = new Float32Array(n), r = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / 48000, beat = t % 0.5;
      l[i] = r[i] = 0.2 * Math.sin(2 * Math.PI * 220 * t + 0.35 * Math.sin(30 * t)) + 0.42 * Math.exp(-25 * beat) * Math.sin(2 * Math.PI * 50 * t);
    }
    const start = performance.now(), worker = new Worker("/ear/apart.js", { type: "module" });
    globalThis.result = {};
    worker.onerror = e => { globalThis.result = { wrong: e.message || "worker stopped" }; };
    worker.onmessage = ({ data }) => {
      globalThis.result = { seconds: (performance.now() - start) / 1000, part: data.part, wrong: data.wrong, samples: data.vl?.length };
      if (data.vl || data.wrong) worker.terminate();
    };
    worker.postMessage({ l, r }, [l.buffer, r.buffer]);
  });
  for (const end = Date.now() + 1200000; ; ) {
    const result = await f.run(() => globalThis.result);
    if (result.wrong || Date.now() > end) throw new Error(JSON.stringify(result));
    if (result.samples) {
      assert.equal(result.samples, 240 * 48000);
      assert.ok(requests.includes("/models/scnet-small.onnx"));
      assert.ok(!requests.some(path => path.includes("gpu")));
      console.log(`240s source, Firefox CPU/WASM, one thread, WebGPU off, including model load: ${result.seconds.toFixed(2)}s`);
      break;
    }
    await new Promise(done => setTimeout(done, 2000));
  }
} finally {
  console.log(requests, f.log.slice(-4)); await f.close(); server.close();
}
