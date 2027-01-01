// Real Firefox end-to-end test of the unified app:
// 1. Confirms Muzyka opens cleanly WITHOUT fetching models/ or vendor/ort/
// 2. Drops a synthesized WAV file, checks breakcore remix, all 5 genre switches, `next`, live code edit, WAV export, and clean return to Muzyka
// 3. Benchmarks 1 real SCNet chunk through remix/band.js in the browser worker (reporting WebGPU vs WASM CPU time for a 4-minute song)
import assert from "node:assert/strict";
import { serve } from "../serve.js";
import { firefox } from "./firefox.js";

const server = await serve(0);
const port = server.address().port;
const f = await firefox();

async function diag() {
  try {
    const d = await f.run(() => ({
      title: globalThis.ghost?.at?.title,
      genre: globalThis.ghost?.at?.genre,
      score: !!globalThis.ghost?.at?.score,
      commits: globalThis.ghost?.at?.commits?.length,
      why: document.getElementById("why")?.textContent,
      broken: globalThis.ghost?.broken ?? null,
      ready: globalThis.ghost?.ready ?? null,
      mute: globalThis.ghost?.mute ?? null,
      slip: document.body.classList.contains("slip"),
      git: document.getElementById("git")?.textContent,
      active: globalThis.ghost?.remixed?.active?.name ?? null,
      seed: globalThis.ghost?.remixed?.seed,
      trace: (globalThis.ghost?.remixed?.trace ?? []).slice(-10),
    }));
    return { ...d, console: f.log.slice(-10) };
  } catch (e) { return { diagError: e.message, console: f.log.slice(-10) }; }
}

try {
  // 1. Open Muzyka without a song: verify normal song loads cleanly with ZERO ML net fetched
  await f.go(`http://localhost:${port}/?mute=0#breakcore/1`);
  for (let i = 0; i < 200 && !(await f.run(() => !!globalThis.ghost?.at.score)); i++) await new Promise((r) => setTimeout(r, 100));
  const initialTitle = await f.run(() => globalThis.ghost.at.title);
  assert.ok(initialTitle && initialTitle.length > 0, `normal Muzyka did not open: ${JSON.stringify(await diag())}`);
  const lazyCheck = await f.run(() => performance.getEntriesByType("resource").some((r) => /models\/|vendor\/ort/.test(r.name)));
  assert.equal(lazyCheck, false, "models/ or vendor/ort/ was fetched before dropping a song!");
  console.log("1. Normal Muzyka opened (zero net fetched):", initialTitle);

  // 2. Drop a synthesized 14s WAV file (skipNet for deterministic fast E2E flow; real SCNet tested in step 8)
  const wavBytes = await f.run(async () => {
    const rate = 48000, n = rate * 14, l = new Float32Array(n), r = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / rate, beat = t * (128 / 60), frac = beat - Math.floor(beat);
      const kick = frac < 0.2 ? 0.5 * Math.exp(-frac * 20) * Math.sin(2 * Math.PI * 65 * t) : 0;
      const tone = 0.22 * Math.sin(2 * Math.PI * 220 * t) + 0.14 * Math.sin(2 * Math.PI * 330 * t);
      l[i] = r[i] = Math.tanh(kick + tone);
    }
    const { encodeWav } = await import("./remix/wav.js");
    const buf = encodeWav(l, r, rate);
    const file = new File([buf], "demo-track.wav", { type: "audio/wav" });
    globalThis.ghost.handleFiles([file], { skipNet: true });
    return buf.byteLength;
  });
  assert.ok(wavBytes > 44, "WAV file built");

  for (let i = 0; i < 300; i++) {
    const st = await f.run(() => ({ active: !!globalThis.ghost.remixed.active, title: globalThis.ghost.at.title, score: !!globalThis.ghost.at.score, broken: globalThis.ghost.broken }));
    if ((st.active && st.score && st.title.includes("demo-track")) || st.broken) break;
    await new Promise((r) => setTimeout(r, 150));
  }
  const bc = await diag();
  assert.equal(bc.genre, "breakcore", `expected breakcore: ${JSON.stringify(bc)}`);
  assert.ok(bc.score && bc.commits >= 10, `breakcore remix score failed: ${JSON.stringify(bc)}`);
  console.log("2. Breakcore remix live:", { title: bc.title, commits: bc.commits, why: bc.why });

  // 3. Switch genre to all other 4 genres — song must travel along!
  for (const target of ["dubstep", "trap", "witch-house", "black-metal"]) {
    await f.run((g) => globalThis.ghost.openRemix(g, 1), target);
    for (let i = 0; i < 150; i++) {
      const ok = await f.run((g) => globalThis.ghost.at.genre === g && !!globalThis.ghost.at.score, target);
      if (ok) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    const cur = await diag();
    assert.equal(cur.genre, target, `genre switch mismatch: ${JSON.stringify(cur)}`);
    assert.ok(cur.score && cur.title.includes("demo-track"), `genre switch to ${target} failed: ${JSON.stringify(cur)}`);
  }
  console.log("3. All 5 genre switches carried the song cleanly");

  // 4. Click `next` for seed 2
  await f.run(() => document.getElementById("next").click());
  for (let i = 0; i < 150; i++) {
    const ok = await f.run(() => globalThis.ghost.remixed.seed === 2 && !!globalThis.ghost.at.score);
    if (ok) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  const s2 = await diag();
  assert.equal(s2.seed, 2, `next remix seed mismatch: ${JSON.stringify(s2)}`);
  assert.ok(s2.score, `next remix failed: ${JSON.stringify(s2)}`);
  console.log("4. Next remix (seed 2) live:", s2.title);

  // 5. Live-edit the remix program on the page (`enter` -> edit -> `input` -> verify clean compile!)
  await f.run(async () => {
    await globalThis.ghost.enter();
    const ta = globalThis.ghost.typed;
    ta.value = ta.value.replace(/const heat = [\d.]+/, "const heat = 0.85");
    ta.dispatchEvent(new Event("input"));
  });
  await new Promise((r) => setTimeout(r, 1600));
  const editCheck = await diag();
  assert.equal(editCheck.slip, false, `live edit of remix code had a fault: ${JSON.stringify(editCheck)}`);
  assert.equal(editCheck.score, true, `live edit lost score: ${JSON.stringify(editCheck)}`);
  await f.run(() => globalThis.ghost.release());
  console.log("5. Live code edit of remix verified cleanly");

  // 6. Save WAV directly through the worker path
  const wavLen = await f.run(async () => {
    const code = `import { told } from "../ghost/song.js";\nexport default () => told(${JSON.stringify(globalThis.ghost.at.genre)}, ${JSON.stringify({ title: globalThis.ghost.at.title, commits: globalThis.ghost.at.commits.slice(0, 2) })}, { master: { loud: 0, top: 0 }, house: ${JSON.stringify(globalThis.ghost.remixed.house)} });\n`;
    const buf = await globalThis.ghost.host.saveWav("songs/yours.js", code, "remix/save-test");
    const hdr = String.fromCharCode(...new Uint8Array(buf, 0, 4));
    return { hdr, bytes: buf.byteLength };
  });
  assert.equal(wavLen.hdr, "RIFF");
  assert.ok(wavLen.bytes > 100000, "saved WAV too small");
  console.log("6. WAV export verified:", wavLen);

  // 7. Leave remix and return to normal Muzyka cleanly
  await f.run(() => document.getElementById("clear").click());
  for (let i = 0; i < 100; i++) {
    const ok = await f.run(() => !globalThis.ghost.remixed.active && !!globalThis.ghost.at.score);
    if (ok) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.equal(await f.run(() => globalThis.ghost.remixed.active), null);
  console.log("7. Returned cleanly to endless Muzyka");

  // 8. Real SCNet separation timing (1 chunk = 10 s audio) + WebGPU / COI / cores report
  const sep = await f.run(async () => {
    const env = {
      webgpu: !!navigator.gpu,
      coi: !!globalThis.crossOriginIsolated,
      cores: navigator.hardwareConcurrency ?? 1,
    };
    const n = 48000 * 10, l = new Float32Array(n), r = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / 48000; l[i] = r[i] = 0.25 * Math.sin(2 * Math.PI * 220 * t); }
    const t0 = performance.now();
    const res = await new Promise((resolve, reject) => {
      const w = new Worker("./remix/band.js", { type: "module" });
      const timer = setTimeout(() => { w.terminate(); reject(new Error("SCNet chunk timed out after 90s")); }, 90000);
      w.onmessage = ({ data }) => {
        if (data.wrong) { clearTimeout(timer); w.terminate(); reject(new Error(data.wrong)); }
        else if (data.vl) { clearTimeout(timer); w.terminate(); resolve({ len: data.vl.length, ms: performance.now() - t0 }); }
      };
      w.onerror = (e) => { clearTimeout(timer); w.terminate(); reject(new Error(e.message || "band worker error")); };
      w.postMessage({ l, r }, [l.buffer, r.buffer]);
    });
    return { ...env, chunkMs: Math.round(res.ms), est4MinSec: Number(((res.ms * 24) / 1000).toFixed(1)), len: res.len };
  });
  assert.equal(sep.len, 48000 * 10, "SCNet output length mismatch");
  console.log(`8. SCNet separation (real ONNX worker): webgpu=${sep.webgpu}, coi=${sep.coi}, cores=${sep.cores}, 1-chunk(10s)=${(sep.chunkMs / 1000).toFixed(2)}s, est-4min(24ch)=${sep.est4MinSec}s`);
} finally {
  await f.close();
  server.close();
}
