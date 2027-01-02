// A session can run out of memory after it has already accepted a window.
import { test } from "node:test";
import assert from "node:assert/strict";

test("the surviving session gets the missing window, and only finished sound arrives in order", async () => {
  const sent = [], closed = [], asked = [];
  let made = 0, fetched = 0;
  globalThis.onmessage = null;
  globalThis.postMessage = (data) => sent.push(data);
  globalThis.fetch = async () => { fetched++; return { ok: true, blob: () => new Blob() }; };
  globalThis.Worker = class {
    constructor() { this.id = ++made; if (this.id === 3) throw new RangeError("out of memory"); }
    terminate() { closed.push(this.id); }
    postMessage(pair) {
      const reply = (data) => queueMicrotask(() => this.onmessage({ data }));
      if (pair.model) { reply({ ready: true }); return; }
      const x = pair[0][100]; asked.push([this.id, x]);
      if (this.id === 1) { reply({ wrong: "out of memory" }); return; }
      reply({ rows: Array.from({ length: 4 }, () => new Float32Array(485100).fill(x)) });
    }
  };
  await import("../../ear/band.js");
  const l = Float32Array.from({ length: 30 * 48000 }, (_, i) => i < 10 * 48000 ? 0.25 : 0.5);
  await globalThis.onmessage({ data: { l, r: l, workers: 3 } });
  const result = sent.at(-1);
  assert.ok(result.vl, result.wrong); assert.equal(fetched, 1);
  assert.deepEqual(asked.map(([id]) => id), [1, 2, 2, 2]); assert.equal(asked[0][1], asked[2][1]);
  assert.deepEqual(closed, [1, 2]);
  assert.deepEqual(sent.filter((x) => x.path).map((x) => x.workers), [3, 2, 1]);
  const stretches = sent.filter((x) => x.stretch);
  assert.deepEqual(stretches.map((x) => x.from), [0, stretches[0].stretch[0].length]);
  assert.ok(result.vl[48000] > 0 && result.vl[48000] < result.vl[15 * 48000]);
});
