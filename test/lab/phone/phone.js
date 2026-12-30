// node test/lab/phone/phone.js probe | net | GENRE... : lantern on a telephone, in Chrome.
//   probe     whom Chrome's own throttle slows: the page, a worker, a worker in the sandbox
//   net       opening it over 4G, on a phone four times slower
//   GENRE...  three songs of each (or one, as trap:3), four and six times slower: a minute from the tap, and
//             half a minute after a leap to where the song is hottest
//
// Needs playwright-core and Chrome. The page is served from a copy, and only in that copy the
// worker is told to be slow: after each piece of work it is held for as long as a slower one
// would still be at it. The page's own thread is slowed by Chrome.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright-core";

const RATE = 48000, PORT = 8000, SONGS = [1, 2, 3], FACTORS = [4, 6];
const root = mkdtempSync(join(tmpdir(), "phone-")), site = join(root, "lantern"), wait = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(site); mkdirSync("out", { recursive: true });
for (const x of ["index.html", "style.css", "engine", "music", "players", "songs", "studio"]) cpSync(x, join(site, x), { recursive: true });

// ---- The worker of a slower machine ----
const WORKER = readFileSync("engine/worker.js", "utf8");
/** What is put in the worker's text, and in place of what. */
const HELD = [
  ["  url = data.url;\n  [page] = ports;", "  const began = performance.now();\n  url = data.url;\n  [page] = ports;"],
  ["page.postMessage({ text: written(song), rules: ruled(song) });", "const told = { text: written(song), rules: ruled(song) }; held(performance.now() - began); page.postMessage(told);"],
  ["page.postMessage({ score: view(score) });", "const told = { score: view(score) }, ms = performance.now() - began; held(ms); page.postMessage({ lab: { wrote: ms, woke: WOKE } }); page.postMessage(told);"],
  ["  if (n > 0 && (player.due(n) ? player.prepare(true) : player.warm())) { again(); return; }", "  if (n > 0) { const t = performance.now(), did = player.due(n) ? player.prepare(true) : player.warm(); held(performance.now() - t); if (did) { again(); return; } }"],
  ["if (player.prepare()) again(); return;", "const t = performance.now(), did = player.prepare(); held(performance.now() - t); if (did) again(); return;"],
  ["    player.fill(l, r);\n", "    player.fill(l, r);\n    const ms = performance.now() - t; held(ms); page.postMessage({ lab: { f: player.position - n, n, ms, wall: performance.now() - t } });\n"],
  ["    player = new Renderer(", "    const t = performance.now();\n    player = new Renderer("],
  ["    again();\n  } catch (e) { fault(e); }\n}", "    const ms = performance.now() - t; held(ms); page.postMessage({ lab: { set: ms } });\n    again();\n  } catch (e) { fault(e); }\n}"],
];
function slowed(factor) {
  const text = HELD.reduce((t, [from, to]) => { if (t.split(from).length !== 2) throw new Error(`the worker has another text now: ${from}`); return t.replace(from, () => to); }, WORKER);
  // (What it took to start and to read its modules is held too.)
  writeFileSync(join(site, "engine/worker.js"), `${text}
function held(ms) { const till = performance.now() + ${factor - 1} * ms; while (performance.now() < till); }
const WOKE = performance.now();
held(WOKE);
`);
}

// ---- What is seen from within the page ----
function watching() {
  if (window !== window.top) return;
  const lab = window.lab = { marks: {}, faults: [], seconds: [], chunks: [], long: [], played: [], wrote: [], set: [], losses: [] }, mark = (name, t = performance.now()) => { lab.marks[name] ??= t; };
  new PerformanceObserver((all) => { for (const e of all.getEntries()) lab.long.push([e.startTime, e.duration]); }).observe({ type: "longtask", buffered: true });
  addEventListener("pointerdown", (e) => { if (e.target.id === "play") mark("tap", e.timeStamp); }, true);
  addEventListener("DOMContentLoaded", () => {
    mark("page");
    const play = document.getElementById("play");
    new MutationObserver(() => { if (!play.disabled && lab.marks.written) mark("ready"); }).observe(play, { attributes: true, attributeFilter: ["disabled"] });
  });
  let lantern;
  Object.defineProperty(window, "lantern", { get: () => lantern, set(x) {
    lantern = x;
    const { host } = x, { told, heard, reported, start } = host;
    let [second, last] = [null, 0];
    host.start = async () => { await start.call(host); mark("loaded"); };
    host.told = (m) => {
      if (m.fault !== undefined) lab.faults.push([performance.now(), m.fault]);
      if (m.written) mark("written");
      if (m.playing) lab.played.push(performance.now());
      told(m);
    };
    host.heard = (v, m) => {
      if (!m.lab) { heard.call(host, v, m); return; }
      if (m.lab.n) lab.chunks.push({ id: v.song.id, at: performance.now(), ...m.lab });
      else if (m.lab.wrote) lab.wrote.push(m.lab);
      else lab.set.push(m.lab.set);
    };
    host.reported = (m) => {
      if (m.id && m.frame > 0) mark("sound");
      if (m.peak > 0.001) mark("loud");
      if (m.lost > last) { lab.losses.push([performance.now(), m.frame, m.lost - last]); last = m.lost; }
      const s = Math.floor(m.time);
      if (m.id && second?.s !== s) lab.seconds.push(second = { s, at: performance.now(), have: Infinity, frame: 0, lost: 0, gaps: 0, bad: 0 });
      if (m.id) { if (!m.ended) second.have = Math.min(second.have, m.have); Object.assign(second, { frame: m.frame, lost: m.lost, gaps: m.gaps, bad: m.bad }); }
      reported.call(host, m);
    };
  } });
}
/** As much arithmetic as a fixed number of notes: how long it takes where this is run. */
const PROBE = "(() => { const t = performance.now(); let x = 0.5; for (let i = 0; i < 2e7; i++) x = x * 0.9999999 + Math.sin(i) * 1e-3; return x > 1e9 ? 0 : performance.now() - t; })()";
const probes = (probe) => ({
  page: eval(probe),
  worker: new Promise((done) => { const w = new Worker(URL.createObjectURL(new Blob([`postMessage(${probe})`], { type: "text/javascript" }))); w.onmessage = ({ data }) => { w.terminate(); done(data); }; }),
  sandbox: new Promise((done) => { const song = window.lantern.host.run("probe", `export default () => { throw new Error(String(${probe})); }`, "x", (m) => { if (m.fault !== undefined) { song.close(); done(Number(m.fault)); } }); }),
});

// ---- Memory ----
/** Megabytes that are Chrome's own, by its kinds of process. (All the Chrome there is on a runner is this one.) */
function memory() {
  const all = { renderer: 0, whole: 0 };
  for (const pid of readdirSync("/proc").filter((x) => /^\d+$/.test(x))) try {
    const line = readFileSync(`/proc/${pid}/cmdline`, "utf8");
    if (!/chrome/.test(line.split("\0")[0])) continue;
    const mb = Number(/^Pss:\s+(\d+)/m.exec(readFileSync(`/proc/${pid}/smaps_rollup`, "utf8"))?.[1] ?? 0) / 1024;
    all.whole += mb;
    if (line.includes("--type=renderer")) all.renderer += mb;
  } catch { /* It has ended meanwhile. */ }
  return all;
}

// ---- One visit ----
async function visit(factor, hash, work, { net = null } = {}) {
  slowed(factor);
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
    const cdp = await page.context().newCDPSession(page), errors = [], loads = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => { if (r.url().startsWith("http")) loads.push(new URL(r.url()).pathname); });
    let apart = 0;
    page.on("framenavigated", async (frame) => {
      if (frame === page.mainFrame()) return;
      // (A sandboxed frame may be a process of its own, that has to be slowed by itself.)
      try { const own = await page.context().newCDPSession(frame); apart++; await own.send("Emulation.setCPUThrottlingRate", { rate: factor }); } catch { /* It is on the page's own thread. */ }
    });
    await page.addInitScript(watching);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: factor });
    if (net) { await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, ...net }); }
    await page.goto(`http://127.0.0.1:${PORT}/lantern/#${hash}`, { waitUntil: "commit" });
    return await work(page, { cdp, errors, loads, apart: () => apart });
  } finally { await browser.close(); }
}
const until = (page, what, timeout = 90000) => page.waitForFunction(what, undefined, { timeout, polling: 100 });
const said = async (page) => `${await page.locator("#say").innerText().catch(() => "")}`.trim();

/** A minute from the tap, then a leap to the hottest place and half a minute there. */
const played = (genre, n, factor) => visit(factor, `${genre}/${n}`, async (page, { errors, loads, apart }) => {
  const row = { genre, n, factor };
  let most = { renderer: 0, whole: 0 };
  const sit = async (seconds) => { for (const end = Date.now() + 1000 * seconds; Date.now() < end; await wait(2500)) { const m = memory(); most = { renderer: Math.max(most.renderer, m.renderer), whole: Math.max(most.whole, m.whole) }; } };
  try {
    await until(page, () => window.lab?.marks.ready || window.lab?.faults.length);
    row.before = memory().renderer;
    row.files = loads.length;
    await page.locator("#play").tap({ timeout: 60000 });
    await until(page, () => window.lab.marks.sound);
    await sit(60);
    await page.evaluate(() => {
      const { sections } = lantern.score, hot = Math.max(...sections.map((s) => s.heat));
      window.lab.marks.leap = performance.now();
      document.getElementById("form").children[sections.findIndex((s) => s.heat === hot)].click();
    });
    await sit(30);
  } catch (e) { row.why = `${e.message.split("\n")[0]}; the page says: ${await said(page)}`; }
  return { ...row, ...(await page.evaluate(() => window.lab)), errors, most, apart: apart() };
});

const mean = (all) => all.reduce((a, b) => a + b, 0) / (all.length || 1), whole = (x) => (Number.isFinite(x) ? Math.round(x) : "-");
/** What one wants to know of a visit. `ms` of work are this runner's own; all other times are those of the slower phone. */
function told({ marks: m, seconds, chunks, losses, faults, errors, long, played, set, wrote, ...row }) {
  const leap = m.leap ?? Infinity, first = seconds.filter((s) => s.at < leap && s.at > m.sound), then = seconds.filter((s) => s.at >= leap), lost = (all) => all.reduce((s, [, , n]) => s + n, 0) / (RATE / 1000);
  // (Each second of sound by itself, of whoever rendered it.)
  const by = new Map();
  for (const c of chunks) { const key = `${c.id} ${Math.floor(c.f / RATE)}`, x = by.get(key) ?? { s: Math.floor(c.f / RATE), n: 0, ms: 0 }; x.n += c.n; x.ms += c.ms; by.set(key, x); }
  const all = [...by.values()].filter((x) => x.n >= 0.9 * RATE).map((x) => ({ s: x.s, ms: (x.ms * RATE) / x.n })), dearest = all.reduce((a, b) => (b.ms > a.ms ? b : a), { s: -1, ms: 0 });
  const least = (some) => Math.min(...some.map((s) => s.have)) / RATE;
  return {
    genre: row.genre, n: row.n, factor: row.factor, loaded: m.loaded, written: m.written, ready: m.ready, tap: m.sound - m.tap, loud: m.loud - m.tap, leap: played.find((t) => t > leap) - leap,
    lost: lost(losses.filter(([t]) => t < leap)), gaps: first.at(-1)?.gaps ?? 0, least: least(first.slice(1)), later: least(first.slice(12)), lostHot: lost(losses.filter(([t]) => t >= leap)), leastHot: least(then.slice(1)),
    work: mean(all.map((x) => x.ms)), dearest, held: chunks.reduce((s, c) => s + c.wall, 0) / chunks.reduce((s, c) => s + c.ms, 0), set, wrote, stuck: Math.max(0, ...long.map(([, d]) => d)), blocked: long.filter(([t]) => t < (m.tap ?? Infinity)).reduce((s, [, d]) => s + d, 0),
    before: row.before, most: row.most, files: row.files, apart: row.apart, faults: faults.map(([t, f]) => `${whole(t)}: ${f}`), errors, why: row.why, losses: losses.slice(0, 40).map(([t, f, n]) => [whole(t - m.tap), +(f / RATE).toFixed(1), n]),
  };
}
const HEAD = "genre          n  x  loaded written   ready | tap>sound  leap | lost ms gaps least  after10 | hot: lost least | work dearest (at s) | stuck  MB before most";
const line = (r) => `${r.genre.padEnd(14)} ${r.n}  ${r.factor} ${[r.loaded, r.written, r.ready].map((x) => String(whole(x)).padStart(7)).join(" ")} | ${String(whole(r.tap)).padStart(8)} ${String(whole(r.leap)).padStart(6)} | ${String(whole(r.lost)).padStart(7)} ${String(r.gaps).padStart(4)} ${r.least.toFixed(1).padStart(5)} ${r.later.toFixed(1).padStart(6)} | ${String(whole(r.lostHot)).padStart(9)} ${r.leastHot.toFixed(1).padStart(5)} | ${r.work.toFixed(0).padStart(4)} ${r.dearest.ms.toFixed(0).padStart(6)} (${r.dearest.s}) | ${String(whole(r.stuck)).padStart(5)} ${String(whole(r.before)).padStart(6)} ${String(whole(r.most.renderer)).padStart(5)}${r.why ? `  ${r.why}` : ""}${r.faults.length ? `  SAID ${r.faults.join("; ")}` : ""}${r.errors.length ? `  ERROR ${r.errors.join("; ")}` : ""}`;

// ---- The server, and what was asked ----
const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1", "--directory", root], { stdio: "ignore" });
for (let i = 0; i < 100; i++) try { if ((await fetch(`http://127.0.0.1:${PORT}/lantern/`)).ok) break; } catch { await wait(100); }
const asked = process.argv.slice(2);
try {
  if (asked[0] === "probe") {
    console.log("ms for the same arithmetic, by whom Chrome is told to slow, and how much");
    for (const rate of [1, 4, 6]) await visit(1, "trap/1", async (page, { cdp, apart }) => {
      await until(page, () => window.lab.marks.ready);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate });
      for (let i = 0; i < 3; i++) {
        const ran = await page.evaluate(async ([f, probe]) => { const all = eval(`(${f})`)(probe), out = {}; for (const [who, x] of Object.entries(all)) out[who] = await x; return out; }, [probes.toString(), PROBE]);
        console.log(`x${rate}: ${Object.entries(ran).map(([who, ms]) => `${who} ${ms.toFixed(0)}`).join(", ")}; the sandbox is ${apart() ? "a process of its own" : "on the page's own thread"}`);
      }
    });
  } else if (asked[0] === "net") {
    const texts = [], walk = (dir) => { for (const x of readdirSync(dir, { withFileTypes: true })) if (x.isDirectory()) walk(join(dir, x.name)); else texts.push(join(dir, x.name)); };
    walk(site);
    const packed = new Map(texts.map((f) => [f.slice(root.length), [readFileSync(f).length, gzipSync(readFileSync(f)).length]]));
    for (const [name, latency, bits] of [["none", 0, null], ["4G", 60, 9e6], ["slow 4G", 150, 1.6e6]]) for (const genre of ["trap", "black-metal"]) {
      // (GitHub sends them packed and python does not: the line is wider here by as much.)
      const [plain, small] = [...packed.values()].reduce(([a, b], [x, y]) => [a + x, b + y], [0, 0]), wide = bits ? (bits / 8) * (plain / small) : -1;
      await visit(4, `${genre}/1`, async (page, { loads }) => {
        await until(page, () => window.lab.marks.ready || window.lab.faults.length, 180000);
        const { marks, faults } = await page.evaluate(() => window.lab), got = loads.map((x) => packed.get(x.endsWith("/") ? `${x}index.html` : x)).filter(Boolean);
        console.log(`${name.padEnd(8)} ${genre.padEnd(12)} page ${whole(marks.page)}, files there ${whole(marks.loaded)}, written ${whole(marks.written)}, Play can be pressed ${whole(marks.ready)}; ${loads.length} files over the line (twice: ${[...new Set(loads.filter((x, i) => loads.indexOf(x) !== i))].map((x) => x.replace("/lantern/", "")).join(", ") || "none"}), ${whole(got.reduce((s, [x]) => s + x, 0) / 1024)} KB, ${whole(got.reduce((s, [, x]) => s + x, 0) / 1024)} KB packed${faults.length ? `  SAID ${faults.map(([, f]) => f).join("; ")}` : ""}`);
      }, { net: { latency, downloadThroughput: wide, uploadThroughput: wide } });
    }
  } else {
    console.log(HEAD);
    const all = [];
    for (const [genre, n] of asked.flatMap((x) => { const [genre, n] = x.split(":"); return n ? [[genre, Number(n)]] : SONGS.map((n) => [genre, n]); })) for (const factor of FACTORS) {
      try { const r = told(await played(genre, n, factor)); all.push(r); console.log(line(r)); } catch (e) { console.log(`${genre} ${n} x${factor}: ${e.stack}`); }
      writeFileSync(`out/phone-${asked.join("-").replaceAll(":", "")}.json`, JSON.stringify(all, null, 1));
    }
    console.log(`\nheld for ${mean(all.map((r) => r.held / r.factor).filter(Number.isFinite)).toFixed(3)} of what it should be; what each worker took by itself, in this runner's ms: to wake ${whole(mean(all.flatMap((r) => r.wrote.map((x) => x.woke))))}, to write a song ${whole(mean(all.flatMap((r) => r.wrote.map((x) => x.wrote))))}, to set up its players ${whole(mean(all.flatMap((r) => r.set)))}`);
    for (const r of all.filter((x) => x.losses.length)) console.log(`${r.genre} ${r.n} x${r.factor} lost sound, [ms after the tap, at s of the song, frames]: ${JSON.stringify(r.losses)}`);
  }
} finally { server.kill(); }
