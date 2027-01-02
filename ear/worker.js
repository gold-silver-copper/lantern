// First lend the tape with an estimated lead. The network then owns the decoded buffers, and hands back only finished stretches until the last pass.
import { Unfit, readWav } from "./file.js";
import { studied, separated, toTake } from "./guest.js";
import { GRAIN } from "./parts.js";
import { steps } from "./tape.js";

const SILENT = 120000;
const stage = (stage, part) => postMessage({ stage, part });
const buffers = (rows) => [...new Set(rows.map((x) => x.buffer))];

function byNet({ l, r }, { off, n, clean, clean: { gain } }) {
  return new Promise((done) => {
    let net, patience, path, workers, finished = 0;
    const windows = Math.max(1, Math.ceil((l.length - 48000) / 480000));
    const start = performance.now();
    const over = (parts, why) => {
      clearTimeout(patience); net?.terminate();
      done({ parts, path, workers, why, seconds: (performance.now() - start) / 1000 });
    };
    const wait = () => { clearTimeout(patience); patience = setTimeout(() => over(null, "no progress"), SILENT); };
    try {
      net = new Worker(new URL("./band.js", import.meta.url), { type: "module" });
      net.onmessage = ({ data }) => {
        wait();
        if (data.path) {
          ({ path, workers } = data);
          postMessage({ stage: "apart", path, workers, part: finished / windows }); return;
        }
        if (data.wrong) { over(null, data.wrong); return; }
        if (data.part !== undefined) {
          if (data.stretch) finished++;
          const rounds = workers ? Math.ceil(finished / workers) : 0, left = Math.ceil(windows / workers) - rounds;
          const seconds = rounds ? (performance.now() - start) * left / (1000 * rounds) : null;
          postMessage({ stage: "apart", part: data.part, path, workers, seconds });
          if (!data.stretch) return;
          const from = Math.max(0, off - data.from), end = Math.min(off + n - data.from, data.stretch[0].length);
          if (end <= from) return;
          const stretch = data.stretch.map((x) => steps(x.subarray(from, end), gain * GRAIN));
          const offset = data.from + from - off;
          let voice = 0, all = 0;
          for (let i = 0; i < stretch[0].length; i += 31) {
            voice += (data.stretch[0][from+i] ** 2 + data.stretch[1][from+i] ** 2) * (gain * GRAIN) ** 2;
            all += clean.l[offset+i] ** 2 + clean.r[offset+i] ** 2;
          }
          postMessage({ stretch, from: offset, sings: voice > 0.025 * all }, buffers(stretch));
        } else over({ voice: { l: data.vl, r: data.vr }, drums: { l: data.dl, r: data.dr }, grain: GRAIN });
      };
      net.onerror = (e) => { e.preventDefault(); over(null, e.message || "did not start"); };
      wait(); net.postMessage({ l, r }, buffers([l, r]));
    } catch (e) { over(null, e.message); }
  });
}
function lend({ heard: { bpm, bars, key, tuning, somebody, places, seconds }, who, tape }, how, report, take = who) {
  if (how === "net") delete tape.a;
  postMessage({ heard: { bpm, bars, key, tuning, somebody, places, seconds }, who, take, tape, how, report }, buffers([...(tape.a ?? []), ...tape.v, ...tape.d]));
}
async function hear({ file, l, r = l }) {
  if (file) ({ l, r } = await readWav(file, (x) => stage("read", x)));
  if (l.length < 48000) throw new Unfit("That is shorter than a second. There is nothing to work with.");
  const tell = (x) => stage("listen", x), source = studied({ l, r }, tell);
  const begun = separated(source, null, tell), { key } = begun.heard, clock = { heard: { key }, tape: { first: begun.tape.first, tuning: begun.tape.tuning, beats: begun.tape.beats.slice() } };
  lend(begun, "ear");
  const { parts, ...report } = await byNet({ l, r }, source);
  if (!parts) { postMessage({ report }); return; }
  stage("listen", 1);
  const full = separated(source, parts);
  const { who, lies } = toTake(source, clock, full, parts);
  full.tape.live = lies;
  lend(full, "net", report, who);
}
addEventListener("message", ({ data }) => {
  hear(data).catch((e) => { if (!(e instanceof Unfit)) console.error(e); postMessage({ wrong: e instanceof Unfit ? e.message : e instanceof RangeError ? "There is not enough memory for this song here. A shorter one may do." : `Something went wrong with this song (${e?.message ?? e}). Drop it again, or try another.` }); });
});
