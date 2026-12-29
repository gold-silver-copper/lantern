// node test/browser.js [quick]: the studio in a real Firefox. Does sound go on
// while the page is stuck, does an edit land on its bar, and is a song that
// means harm held?
import { firefox } from "./firefox.js";
import { serve } from "../serve.js";

const quick = process.argv.includes("quick");
const server = await serve(0);
const site = `http://localhost:${server.address().port}/`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (what, holds, seen = "") => { if (!holds) failed++; console.log(`${holds ? "holds" : "FAILS"}  ${what}${seen === "" ? "" : `  (${seen})`}`); };

const f = await firefox();
const state = () => f.run(() => ({ ...lantern.host.status, say: document.getElementById("say").textContent, wrong: document.getElementById("say").className, title: document.title, cost: lantern.host.cost, now: lantern.host.now?.id ?? 0, code: document.getElementById("code").value.length }));
const until = async (test, ms = 12000) => { for (const end = Date.now() + ms; Date.now() < end; await wait(60)) { const s = await state(); if (test(s)) return s; } return null; };
const type = (from, to) => f.run((a, b) => { const c = document.getElementById("code"); if (!c.value.includes(a)) throw new Error(`no ${a}`); c.value = c.value.replace(a, b); c.dispatchEvent(new Event("input")); }, from, to);
/** The page's thread held for `ms` each `every`, for so many seconds. */
const stall = (ms, every, seconds) => f.run(async (ms, every, seconds) => {
  for (const end = performance.now() + seconds * 1000; performance.now() < end;) {
    const go = performance.now() + ms;
    while (performance.now() < go);
    await new Promise((r) => setTimeout(r, Math.max(0, every - ms)));
  }
}, ms, every, seconds);

try {
  await f.go(site);
  await until((s) => s.code > 0);
  await wait(300);
  const t = Date.now();
  await f.run(() => document.getElementById("play").click());
  check("a song begins after a click", await until((s) => s.now && s.frame > 0), `${Date.now() - t} ms, looked at every 60`);

  for (const g of ["breakcore", "dubstep", "trap", "thall"]) {
    if (g !== "breakcore") { const { now } = await state(); await f.run((g) => lantern.go(g, 1), g); await until((s) => s.now > now); }
    // (The loudest part, where the most is played.)
    const before = await state();
    await f.run(() => { const i = lantern.score.sections.findIndex((s) => s.heat === 1); document.getElementById("form").children[i].click(); });
    await until((s) => s.now > before.now);
    const a = await state();
    // The picture is of what is heard: traces come, something moves in each of two moments, and no shader fails.
    await wait(1200);
    const seen = await f.run(async () => {
      const { host, stage } = lantern;
      const look = () => { const gl = stage.light?.gl; if (!gl) return null; const c = document.createElement("canvas"); c.width = 64; c.height = 36; const x = c.getContext("2d"); return new Promise((r) => requestAnimationFrame(() => { x.drawImage(stage.light.canvas, 0, 0, 64, 36); r([...x.getImageData(0, 0, 64, 36).data]); })); };
      const a = await look(); await new Promise((r) => setTimeout(r, 700)); const b = await look();
      return { trace: !!host.trace(host.frame), gl: !!stage.light, moved: a && b ? a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0) / a.length : 0, light: b ? b.reduce((s, x) => s + x, 0) / b.length - 64 : 0, rows: stage.lines.size, slow: stage.slow };
    });
    check(`${g}: its picture moves with what is heard`, seen.trace && seen.gl && seen.moved > 0.5 && seen.light > 1 && seen.rows > 2, `moved ${seen.moved.toFixed(1)}, light ${seen.light.toFixed(1)}, ${seen.rows} rows of text, ${seen.slow.toFixed(1)} ms a picture`);
    await stall(100, 200, quick ? 4 : 15);
    await stall(1000, 1200, quick ? 2 : 5);
    await stall(4000, 4000, 4);
    const b = await state();
    check(`${g}: no sound is lost while the page is stuck for 0.1, 1 and 4 s`, b.lost === a.lost && b.bad === 0, `${b.lost - a.lost} frames of ${b.frame - a.frame}; ${(b.cost / 10).toFixed(1)}% of a core`);
  }

  // The same renderer on the page's own thread, with 0.35 s in hand: what the split buys.
  const control = await f.run(async (seconds) => {
    const [{ write, perform }, { Renderer }, song] = await Promise.all([import("./music/song.js"), import("./engine/render.js"), import("./songs/trap.js")]);
    const made = write(song.default, "trap/1");
    const score = perform(made);
    const r = new Renderer(score, made, score.sections[2].f);
    const { port1, port2 } = new MessageChannel();
    const out = new AudioWorkletNode(lantern.host.context, "lantern-out", { numberOfInputs: 0, outputChannelCount: [2] });
    out.connect(lantern.host.context.destination);
    let [owed, last] = [0, null];
    out.port.onmessage = ({ data }) => { if (data.id) last = data; };
    port2.onmessage = ({ data }) => { owed -= data; };
    const feed = () => { while (owed < 0.35 * 48000) { const [l, R] = [new Float32Array(1024), new Float32Array(1024)]; r.fill(l, R); port2.postMessage({ l, r: R }); owed += 1024; } };
    feed();
    out.port.postMessage({ add: 1, start: 0, port: port1 }, [port1]);
    out.port.postMessage({ play: 1 });
    const timer = setInterval(feed, 8);
    for (const [ms, every, long] of [[100, 200, seconds], [1000, 1200, 5]]) {
      for (const end = performance.now() + long * 1000; performance.now() < end;) {
        const go = performance.now() + ms;
        while (performance.now() < go);
        await new Promise((r) => setTimeout(r, every - ms));
      }
    }
    await new Promise((r) => setTimeout(r, 200));
    clearInterval(timer);
    out.disconnect();
    return last;
  }, quick ? 4 : 15);
  console.log(`       on the page's own thread with 0.35 s in hand, stuck for 0.1 and 1 s: ${((100 * control.lost) / (control.lost + control.frame)).toFixed(1)}% lost, ${control.gaps} gaps`);

  // ---- Edits ----
  await f.run(() => lantern.go("salt-lantern", 1));
  await until((s) => s.title.startsWith("salt"));
  await wait(1500);
  const a = await state();
  let began = Date.now();
  await type("6:3 5:1", "8:3 7:1");
  const b = await until((s) => s.now > a.now);
  check("an edit is heard from the next bar or the one after", b && b.lost === a.lost && /^Heard from bar \d+/.test(b.say), b && `${b.say} ${Date.now() - began} ms after the last key, the typing pause of 450 ms among them`);

  const bad = async (what, from, to, says, ms) => {
    const a = await state();
    await type(from, to);
    const b = await until((s) => s.wrong === "bad", ms);
    await wait(1200);
    const c = await state();
    check(what, b && says.test(b.say) && c.now === a.now && c.lost === a.lost && c.frame > a.frame, b?.say ?? "nothing said");
    await type(to, from);
    check("       and mended it plays again", await until((s) => s.now > c.now && s.wrong !== "bad"));
  };
  await bad("a slip of the hand is told, with its line, and the music goes on", "3:2 1:2 |", "3:2 1:3 |", /bar line at beat 9/);
  await bad("so is a word JavaScript cannot read", "let tune = theme;", "let tune = = theme;", /./);
  await bad("a loop without an end is ended", "let tune = theme;", "let tune = theme; for (;;);", /never finished/, 9000);
  await bad("a player that never comes back is ended", "bed: pad() },", "bed: { ...pad(), make: () => ({ note() {}, run() { for (;;); } }) } },", /writes no sound/, 9000);
  await bad("a song cannot fetch", "let tune = theme;", `let tune = theme; fetch("${site}index.html").then(() => { throw 1; }, () => { throw new Error("held: no network"); }).catch((e) => postMessage({ fault: e.message }));`, /held: no network/);
  await bad("nor by a socket", "let tune = theme;", `let tune = theme; { let s; try { s = new WebSocket("ws://localhost:${server.address().port}/"); s.onerror = () => postMessage({ fault: "held: no socket" }); } catch { postMessage({ fault: "held: no socket" }); } }`, /held: no socket/);
  await bad("nor import from elsewhere", 'from "../players/index.js"', `from "${site}players/index.js"`, /there is no/);
  await bad("nor while it runs", "let tune = theme;", `let tune = theme; import("${site}players/index.js").then(() => postMessage({ fault: "OPEN" }), () => postMessage({ fault: "held: no import" }));`, /held: no import/);
  await bad("nor see the page or keep anything", "let tune = theme;", `let tune = theme; { let kept = "none"; try { indexedDB.open("x"); kept = "indexedDB"; } catch {} if (typeof document !== "undefined" || self.origin !== "null" || kept !== "none") throw new Error("OPEN " + self.origin + kept); throw new Error("held: " + self.origin); }`, /held: null/);
  await bad("a player that fails is told", "bed: pad() },", "bed: { ...pad(), make: () => ({ note() {}, run() { throw new Error(\"my own fault\"); } }) } },", /my own fault/);
  await bad("so is one whose sound is no number", "bed: pad() },", "bed: { ...pad(), make: () => ({ note() {}, run(L) { L.fill(NaN); } }) } },", /bed writes sound that is no number/);

  // One that fails while it is heard: silence, said plainly, and it can be begun again.
  const late = await state();
  await type("let tune = theme;", 'let tune = theme; setTimeout(() => postMessage({ fault: "too late" }), 6000);');
  const heard = await until((s) => s.now > late.now);
  const gone = await until((s) => /too late/.test(s.say), 9000);
  check("a version that fails while it is heard does not say that another goes on", heard && gone && gone.now === 0 && !/goes on/.test(gone.say), gone?.say);
  await type('let tune = theme; setTimeout(() => postMessage({ fault: "too late" }), 6000);', "let tune = theme;");
  check("       and mended it plays again", await until((s) => s.now > 0 && s.wrong !== "bad"));

  const wavs = await f.run(async () => { const t = performance.now(); const { chunks, score } = await lantern.host.whole("trap", await (await fetch("songs/trap.js")).text(), "trap/2"); return { frames: chunks.reduce((n, [l]) => n + l.length, 0), want: score.frames, ms: performance.now() - t }; });
  check("a song is saved whole", wavs.frames === wavs.want, `${(wavs.want / 48000).toFixed(0)} s of music in ${(wavs.ms / 1000).toFixed(1)} s, another playing`);
  check("the page has nothing to complain of", !f.log.some((l) => l.startsWith("error") && !/Content-Security|NetworkError|WebSocket|can’t establish/.test(l)), f.log.filter((l) => l.startsWith("error")).slice(0, 3).join(" | "));
  if (!quick) { await f.picture("out/wide.png"); await f.picture("out/phone.png", 390, 844); }
} catch (e) { failed++; console.log(`FAILS  ${e.stack}`); console.log(f.log.slice(-5).join("\n")); }
await f.close();
server.close();
process.exitCode = failed ? 1 : 0;
