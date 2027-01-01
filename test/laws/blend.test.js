// A continuing part on both sides of a stem change must not dip or double in the worklet.
import { test } from "node:test";
import assert from "node:assert/strict";

let Processor;
globalThis.sampleRate = 48000; globalThis.currentTime = 0;
globalThis.AudioWorkletProcessor = class { port = { postMessage() {} }; };
globalThis.registerProcessor = (_, processor) => { Processor = processor; };
await import("../../engine/worklet.js");

test("a continuing tone moves by less than one dB through every frame of the handover", () => {
  const out = new Processor(), send = (data) => out.port.onmessage({ data });
  const begin = (add, start, blend) => {
    const port = { close() {}, postMessage() {} };
    send({ add, start, port });
    const l = Float32Array.from({ length: 24000 }, (_, i) => 0.5 * Math.sin((i + start) / 12)), r = l.map((_, i) => 0.5 * Math.cos((i + start) / 12));
    port.onmessage({ data: { l, r } }); send({ play: add, at: start, blend });
  };
  const l = new Float32Array(128), r = new Float32Array(128), play = () => out.process([], [[l, r]]);
  begin(1, 0, false); play(); begin(2, 217, true);
  let step = 0;
  for (let k = 0; k < 6; k++) { play(); for (let i = 0; i < l.length; i++) step = Math.max(step, Math.abs(20 * Math.log10(2 * Math.hypot(l[i], r[i])))); }
  assert.equal(out.blends, 1); assert.ok(step < 1, `${step} dB`);
});

test("a play command ahead of its audio keeps the last version sounding and misses a planned line rather than starting late", () => {
  const events = [], out = new Processor();
  out.port.postMessage = (m) => { if (m.event) events.push(m); };
  const send = (data) => out.port.onmessage({ data }), play = () => out.process([], [[new Float32Array(128), new Float32Array(128)]]);
  function ask(id, at = null) {
    const port = { close() {}, postMessage() {} };
    send({ add: id, start: at ?? 0, port }); send({ play: id, at, blend: at !== null });
    return (n) => { const l = new Float32Array(n).fill(0.1); port.onmessage({ data: { l, r: l } }); };
  }
  ask(1)(24000); play();
  const more = ask(2); play(); more(23999); play();
  assert.equal(out.now.id, 1); assert.equal(out.now.frame, 384);
  more(1); play(); assert.equal(out.now.id, 2);
  ask(3, 173)(100); play();
  assert.equal(out.now.id, 2); assert.equal(events.at(-1).event, "missed");
  ask(3, 316)(24000); play();
  assert.equal(out.now.id, 3); assert.equal(out.now.frame, 384);
  assert.equal(out.lost, 0); assert.equal(out.gaps, 0);
});
