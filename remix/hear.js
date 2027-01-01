// Send the first four bars as soon as the downbeat is known. Never block a performance on the net.
import { learn } from "./ear.js";

onmessage = async ({ data: { track } }) => {
  try {
    const memories = [];
    for (const m of learn(track)) {
      memories.push(m);
      if (memories.length === 1) {
        postMessage({ memories, complete: false });
        await new Promise((go) => { onmessage = go; });
      }
    }
    postMessage({ memories, complete: true, track }, [...new Set([track.l.buffer, track.r.buffer])]);
  } catch (e) { postMessage({ fault: e.message }); }
};
