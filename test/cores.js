// Much work on all the cores there are: `await spread(new URL("./x.js", import.meta.url), jobs)` has
// `work(job)`, which that file exports, done for each of them, and gives what came of each in order.
import { availableParallelism } from "node:os";
import { Worker, parentPort, workerData } from "node:worker_threads";

/** What one of them throws is thrown, and the others are ended. */
export async function spread(url, jobs) {
  const left = jobs.entries(), done = [], hands = [];
  const hand = () => new Promise((yes, no) => {
    const one = new Worker(new URL(import.meta.url), { workerData: { work: String(url) } });
    hands.push(one);
    const next = () => { const { value, done: over } = left.next(); if (over) yes(); else one.postMessage(value); };
    one.on("message", ({ i, out, fault }) => { if (fault) no(new Error(fault)); else { done[i] = out; next(); } });
    one.on("error", no);
    next();
  });
  try { await Promise.all(Array.from({ length: Math.min(jobs.length, availableParallelism()) }, hand)); } finally { for (const one of hands) one.terminate(); }
  return done;
}

// (Not awaited: that file may import this one, and each would wait for the other.)
if (workerData?.work) import(workerData.work).then(({ work }) => parentPort.on("message", async ([i, job]) => {
  try { parentPort.postMessage({ i, out: await work(job) }); } catch (e) { parentPort.postMessage({ i, fault: e.message }); }
}));
