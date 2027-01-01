// A continuing part on both sides of a stem change must not dip or double in the worklet.
import { test } from "node:test";
import assert from "node:assert/strict";

test("a continuing tone moves by less than one dB through every frame of the handover", async () => {
  let Out;
  globalThis.sampleRate = 48000; globalThis.currentTime = 0;
  globalThis.AudioWorkletProcessor = class { port = { postMessage() {} }; };
  globalThis.registerProcessor = (_, processor) => { Out = processor; };
  await import("../../engine/worklet.js");
  const out = new Out(), send = (data) => out.port.onmessage({ data });
  const begin = (add, start, blend) => {
    const port = { close() {}, postMessage() {} };
    send({ add, start, port });
    const l = Float32Array.from({ length: 2048 }, (_, i) => 0.5 * Math.sin((i + start) / 12)), r = l.map((_, i) => 0.5 * Math.cos((i + start) / 12));
    port.onmessage({ data: { l, r } }); send({ play: add, at: start, blend });
  };
  const l = new Float32Array(128), r = new Float32Array(128), play = () => out.process([], [[l, r]]);
  begin(1, 0, false); play(); begin(2, 217, true);
  let step = 0;
  for (let k = 0; k < 6; k++) { play(); for (let i = 0; i < l.length; i++) step = Math.max(step, Math.abs(20 * Math.log10(2 * Math.hypot(l[i], r[i])))); }
  assert.equal(out.blends, 1); assert.ok(step < 1, `${step} dB`);
});
