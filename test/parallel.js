// node test/parallel.js: fresh Firefox sessions on the same six windows. Compare every byte, with no live player sharing the cores.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { serve } from "../serve.js";
import { firefox } from "./firefox.js";

// Anonymous resident memory of this process's browser tree, excluding files shared through the cache.
function memory(pid = process.pid) {
  const all = new Map();
  for (const dir of readdirSync("/proc")) if (/^\d+$/.test(dir)) {
    try {
      const status = readFileSync(`/proc/${dir}/status`, "utf8"), parent = Number(/^PPid:\s+(\d+)/m.exec(status)?.[1]);
      if (!all.has(parent)) all.set(parent, []);
      all.get(parent).push([Number(dir), Number(/^RssAnon:\s+(\d+)/m.exec(status)?.[1] ?? 0)]);
    } catch { /* A process that has ended. */ }
  }
  const total = (id) => (all.get(id) ?? []).reduce((n, [child, kb]) => n + kb + total(child), 0);
  return total(pid) / 1024;
}

const server = await serve(0);
let reference, single, fetched = 0;
server.on("request", (req) => { if (req.url.endsWith(".onnx")) fetched++; });
try {
  for (const workers of [1, 2, 3]) {
    const f = await firefox(); let timer;
    try {
      await f.go(`http://localhost:${server.address().port}/ear/parts.js`);
      fetched = 0;
      const baseline = memory(); let peak = baseline;
      timer = setInterval(() => { peak = Math.max(peak, memory()); }, 200);
      const result = await f.run(async (workers) => {
        if (crossOriginIsolated) throw new Error("this must work without isolation");
        const n = 60 * 48000;
        const l = Float32Array.from({ length: n }, (_, i) => 0.24 * Math.sin(i * Math.PI / (95 + Math.floor(i / 96000))) + 0.45 * Math.sin(i * Math.PI / 400) * Math.exp(-(i % 24000) / 900));
        const r = l.map((x, i) => x * 0.7 + 0.08 * Math.sin(i / 29));
        const before = performance.now(), net = new Worker("/ear/band.js", { type: "module" }), progress = [];
        let path, count, at = 0;
        const parts = await new Promise((done, no) => {
          net.onerror = (e) => no(new Error(e.message));
          net.onmessage = ({ data }) => {
            if (data.wrong) no(new Error(data.wrong));
            if (data.path) { path = data.path; count = data.workers; }
            if (data.stretch) {
              if (data.from !== at) no(new Error(`expected frame ${at}, got ${data.from}`));
              at += data.stretch[0].length; progress.push(Math.round(performance.now() - before));
            }
            if (data.vl) done(data);
          };
          net.postMessage({ l, r, workers }, [l.buffer, r.buffer]);
        });
        const seconds = (performance.now() - before) / 1000; net.terminate();
        const digests = [];
        for (const side of [parts.vl, parts.vr, parts.dl, parts.dr]) {
          if (side.length !== n || !side.some(Boolean)) throw new Error("missing output");
          digests.push([...new Uint8Array(await crypto.subtle.digest("SHA-256", side))]);
        }
        return { path, count, seconds, progress, digests };
      }, workers);
      const { digests, ...stats } = result;
      reference ??= digests; single ??= result.seconds;
      console.log(JSON.stringify({ ...stats, fetched, speedup: single / result.seconds, peakMiB: Math.round(peak - baseline) }));
      assert.equal(result.path, "CPU"); assert.equal(result.count, workers); assert.equal(result.progress.length, 5); assert.equal(fetched, 1);
      assert.deepEqual(digests, reference);
    } finally { clearInterval(timer); await f.close(); }
  }
  console.log("identical voice and drums across 1, 2 and 3 workers");
} finally { server.close(); }
