// Send the first eight bars as soon as the downbeat is known. Never block a performance on the net.
import { learn } from "./ear.js";

onmessage = ({ data: { track, parts } }) => {
  try {
    const memories = [];
    for (const m of learn(track, parts)) {
      memories.push(m);
      if (!parts && memories.length === 2) postMessage({ memories, complete: false });
    }
    postMessage({ memories, complete: true });
  } catch (e) { postMessage({ fault: e.message }); }
};
