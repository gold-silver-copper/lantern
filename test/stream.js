// node test/stream.js: a full take on the page's ports must be the same samples as a remix without the page.
import assert from "node:assert/strict";
import { studied, separated, toTake } from "../ear/guest.js";
import { WANT, written, desked } from "../ghost/guest/remixes.js";
import { plain } from "../ghost/song.js";
import { perform, write } from "../music/song.js";
import { RATE, remix } from "../remix.js";

let send;
globalThis.addEventListener = (_, on) => { send = (data, ...ports) => on({ data, ports }); };
await import("../engine/guest.js");
const voice = Float32Array.from({ length: 20 * RATE }, (_, i) => 0.24 * Math.sin(i * Math.PI / 100) * Math.min(1, (i % 24000) / 600)), drums = voice.map((_, i) => 0.45 * Math.sin(i * Math.PI / 400) * Math.exp(-(i % 24000) / 900));
const stereo = (x) => ({ l: x, r: x }), song = stereo(voice.map((x, i) => x + drums[i])), parts = { voice: stereo(voice), drums: stereo(drums) };
const source = studied(song), first = separated(source, null), full = separated(source, parts);
// (Whatever the whole ear makes of key and first beat, a take that is playing keeps those it was begun with; and where both are the same nothing is listened for twice.)
const moved = { ...full, heard: { ...full.heard, key: { tonic: (first.heard.key.tonic + 3) % 12, mode: "major" } }, tape: { ...full.tape, first: full.tape.first + 1 } }, { who: take, lies } = toTake(source, first, moved, parts);
assert.deepEqual(take.key, first.heard.key); assert.equal(take.bars, first.who.bars); assert.equal(take.bpm, first.who.bpm); assert.equal(toTake(source, full, full, parts).who, full.who); assert.ok(Array.isArray(lies.words) && lies.who);
send({ does: "song", id: 1, tape: first.tape });
const { a, ...tape } = full.tape;
assert.deepEqual(a, first.tape.a);
send({ does: "song", id: 1, tape });
for (const [genre, seed] of [["dubstep", 2], ["breakcore", 1]]) {
  const { default: own } = await import(`../songs/${genre}.js`), key = `${genre}/remix ${seed}`;
  const { title, commits } = written(genre, full, seed), text = JSON.stringify({ title, commits, desk: desked(own.usual), guest: full.who });
  const made = write(own.from(JSON.parse(text)), key), score = structuredClone(plain(made, perform(made, RATE)));
  const expected = await remix(song, { parts, genre, seed });
  assert.equal(score.frames, expected.l.length);
  const { port1, port2 } = new MessageChannel(), sound = new MessageChannel();
  send({ does: "open", id: seed, song: 1, score, key, final: true, want: WANT[genre] }, port2);
  // (A second of it stays in hand, as if it was heard: whoever has nothing left does not wait to be told how loud a section is.)
  let at = 0, held = 0;
  try {
    await new Promise((done, no) => {
      port1.onmessage = ({ data }) => { if (data.fault) no(new Error(data.fault)); };
      sound.port1.onmessage = ({ data }) => {
        if (data.end) { done(); return; }
        const n = data.l.length;
        for (const side of ["l", "r"]) for (let i = 0; i < n; i++) if (data[side][i] !== expected[side][at + i]) { no(new Error(`${genre} ${side} differs at frame ${at + i}`)); return; }
        at += n; held += n; if (held > RATE) { sound.port1.postMessage(held - RATE); held = RATE; }
      };
      port1.postMessage({ begin: 0, trace: true }, [sound.port2]);
    });
    assert.equal(at, score.frames);
    console.log(`${key}: ${at} identical stereo frames`);
  } finally { send({ does: "close", id: seed }); port1.close(); sound.port1.close(); }
}
// (The worker it has started in itself would wait for ever.)
process.exit();
