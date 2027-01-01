// Send the first four bars as soon as the downbeat is known. Never block a performance on the net.
import { learn } from "./ear.js";

onmessage = async ({ data: { track, parts } }) => {
  try {
    const memories = [];
    for (const m of learn(track, parts)) {
      memories.push(m);
      if (!parts && memories.length === 1) {
        postMessage({ memories, complete: false });
        await new Promise((go) => { onmessage = go; });
      }
    }
    postMessage({ memories, complete: true });
  } catch (e) { postMessage({ fault: e.message }); }
};
