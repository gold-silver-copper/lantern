// node test/browser.js [quick]: the page in a real Firefox. Does sound go on
// while it is stuck, is the whole song on the landscape, does an edit land on its bar,
// and is a song that means harm held?
import { firefox } from "./firefox.js";
import { serve } from "../serve.js";
import { readFile } from "node:fs/promises";
import { WRITTEN } from "./songs.js";

const quick = process.argv.includes("quick");
const server = await serve(0);
const site = `http://localhost:${server.address().port}/`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (what, holds, seen = "") => { if (!holds) failed++; console.log(`${holds ? "holds" : "FAILS"}  ${what}${seen === "" ? "" : `  (${seen})`}`); };

const f = await firefox();
const state = () => f.run(() => ({ ...lantern.host.status, say: document.getElementById("say").textContent, wrong: document.getElementById("say").className, title: document.title, score: !!lantern.score, cost: lantern.host.cost, now: lantern.host.now?.song.id ?? 0, code: document.getElementById("code").value.length }));
const until = async (test, ms = 12000) => { for (const end = Date.now() + ms; Date.now() < end; await wait(60)) { const s = await state(); if (test(s)) return s; } return null; };
/** Something on the page changed as a hand would. */
const set = (id, value) => f.run((id, value) => { const x = document.getElementById(id); x.value = value; x.dispatchEvent(new Event("input", { bubbles: true })); }, id, value);
const type = (from, to) => f.run((a, b) => { const c = document.getElementById("code"); if (!c.value.includes(a)) throw new Error(`no ${a}`); c.value = c.value.replace(a, () => b); c.dispatchEvent(new Event("input", { bubbles: true })); }, from, to);
const press = (id) => f.run((id) => document.getElementById(id).click(), id);
/** Goes somewhere, and gives how it is once that is heard. */
const go = async (...to) => { const { now } = await state(); await f.run((...to) => { lantern.go(...to); }, ...to); return until((s) => s.now > now, 20000); };
/** Which mark stands where it is hottest. */
const hottest = () => f.run(() => { const { sections } = lantern.score, i = sections.indexOf(sections.reduce((a, b) => (b.heat > a.heat ? b : a))); document.getElementById("marks").children[i].click(); return i; });
/** The page's thread held for `ms` each `every`, for so many seconds. */
const stall = (ms, every, seconds) => f.run(async (ms, every, seconds) => {
  for (const end = performance.now() + seconds * 1000; performance.now() < end;) {
    const go = performance.now() + ms;
    while (performance.now() < go);
    await new Promise((r) => setTimeout(r, Math.max(0, every - ms)));
  }
}, ms, every, seconds);

try {
  // Play is pressed the moment it can be, which is before there is a score.
  const over = await f.first(() => {
    new MutationObserver((_, watch) => {
      const by = (id) => document.getElementById(id), play = by("play");
      if (!play || play.disabled || !globalThis.lantern) return;
      watch.disconnect();
      const score = !!lantern.score;
      play.click();
      globalThis.early = { score, say: by("say").textContent, again: !play.disabled };
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["disabled"] });
  });
  await f.go(site);
  const soon = await until((s) => s.now && s.frame > 0), early = await f.run(() => globalThis.early ?? null);
  check("Play can be pressed before there is a song, and is heard", soon && !soon.wrong && early && !early.score && !early.again && early.say === "It begins in a moment.", JSON.stringify({ early, say: soon?.say }));
  await over();

  await f.go(site);
  await until((s) => s.score);
  await wait(300);
  const t = Date.now();
  await press("play");
  check("a song begins after a click", await until((s) => s.now && s.frame > 0), `${Date.now() - t} ms, looked at every 60`);

  for (const [i, g] of WRITTEN.entries()) {
    if (i) check(`${g} is gone to`, await go(g, 1));
    // (Where most is played.)
    const before = await state(), hot = await hottest();
    check(`${g}: a mark is gone to`, await until((s) => s.now > before.now, 20000));
    const a = await state();
    await wait(1200);
    // The whole song is on the landscape, what has been heard brighter, and the mark one is at is known.
    const seen = await f.run(() => {
      const { host, land, score } = lantern, { canvas } = land, frame = host.frame, pen = canvas.getContext("2d"), t = performance.now();
      land.draw(frame, true);
      const cost = performance.now() - t, x = Math.round((frame / score.at.at(-1)) * canvas.width), light = (a, b) => { const w = Math.max(1, b - a), { data } = pen.getImageData(a, 0, w, canvas.height); let sum = 0; for (let k = 3; k < data.length; k += 4) sum += data[k]; return sum / (w * canvas.height); };
      const own = document.querySelectorAll('#marks [aria-current="true"]'), { sections } = score, here = sections.findIndex((s) => frame >= score.at[s.bar] && frame < score.at[s.bar + s.bars]);
      return { heard: light(0, Math.max(2, x - 4)), all: light(0, canvas.width), marks: document.getElementById("marks").children.length, sections: sections.length, at: [...own].map((b) => [...b.parentNode.children].indexOf(b)), here, notes: score.notes.length, sounding: score.notes.filter(([f, n]) => frame >= f && frame < f + n).length, cost };
    });
    check(`${g}: it lies there whole, and where one is is seen`, seen.heard > 2 && seen.all > 2 && seen.marks === seen.sections && seen.at.length === 1 && Math.abs(seen.at[0] - seen.here) <= 1 && seen.here >= hot && seen.notes > 20, `${JSON.stringify(seen)}`);
    await stall(100, 200, quick ? 2 : 15);
    await stall(1000, 1200, quick ? 2 : 5);
    await stall(4000, 4000, 4);
    const b = await state();
    check(`${g}: no sound is lost while the page is stuck for 0.1, 1 and 4 s`, b.lost === a.lost && b.bad === 0 && b.frame > a.frame, `${b.lost - a.lost} frames of ${b.frame - a.frame}; ${(b.cost / 10).toFixed(1)}% of a core`);
    if (i === 0) await f.picture("out/land.png", 1600, 900);
  }

  // The same renderer on the page's own thread, with 0.35 s in hand: what the split buys.
  const control = await f.run(async (seconds) => {
    const [{ write, perform }, { Renderer }, song] = await Promise.all([import("./music/song.js"), import("./engine/render.js"), import("./songs/undertow.js")]);
    const made = write(song.default, "undertow/1");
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

  // ---- Where one goes ----
  await go("undertow", 2);
  let was = await state();
  await f.run(() => { const c = document.getElementById("land"), b = c.getBoundingClientRect(); c.dispatchEvent(new MouseEvent("click", { clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, bubbles: true })); });
  await until((s) => s.now > was.now);
  const half = await f.run(() => lantern.host.frame / lantern.score.at.at(-1));
  check("a click on the landscape goes to that place", half > 0.44 && half < 0.6, half.toFixed(3));
  was = await state();
  await f.run(() => { const x = document.querySelector('[data-mood="d"]'); x.value = 90; x.dispatchEvent(new Event("change", { bubbles: true })); });
  let then = await until((s) => s.now > was.now, 20000);
  const mooded = await f.run(() => ({ hash: location.hash, number: document.getElementById("number").value }));
  check("a mood is heard from the next bar, stands in the address, and the number stays", then && then.lost === was.lost && then.wrong !== "bad" && then.frame > 48000 && mooded.hash === "#undertow/2~d90l50w50" && mooded.number === "2", JSON.stringify({ ...mooded, frame: then?.frame, say: then?.say }));
  was = await state();
  await f.run(() => { location.hash = "#ember-court/3~d10l0w100"; });
  await until((s) => s.now > was.now, 20000);
  const moods = await f.run(() => [...document.querySelectorAll("[data-mood]")].map((x) => x.value).join());
  check("an address with a mood is gone to as it says", moods === "10,0,100", moods);
  was = await state();
  await press("next");
  await until((s) => s.now > was.now, 20000);
  check("another song is the next number in the same mood", (await f.run(() => location.hash)) === "#ember-court/4~d10l0w100", await f.run(() => location.hash));

  // ---- Edits ----
  // (A song by hand, in the place of one that was written: somebody may write whatever he likes there.)
  await go("undertow", 1, "");
  await press("view");
  await until((s) => s.code > 0, 20000);
  await set("code", await readFile(new URL("./by-hand.js", import.meta.url), "utf8"));
  await until((s) => s.title.startsWith("salt"));
  await wait(1500);
  const a = await state();
  let began = Date.now();
  await type("10:3/2 8:1/2", "9:3/2 8:1/2");
  const b = await until((s) => s.now > a.now);
  check("an edit is heard from the next bar or the one after", b && b.lost === a.lost && b.frame > a.frame, `${Date.now() - began} ms after the last key, the typing pause of 450 ms among them`);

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
  await bad("a slip of the hand is told, with its line, and the music goes on", "3:1/2 1:2 |", "3:1/2 1:3 |", /bar line at beat 9/);
  await bad("so is a word JavaScript cannot read", "let heat = 0.6;", "let heat = = 0.6;", /./);
  await bad("a loop without an end is ended", "let heat = 0.6;", "let heat = 0.6; for (;;);", /never finished/, 9000);
  await bad("a player that never comes back is ended", "bed: pad() },", "bed: { ...pad(), make: () => ({ note() {}, run() { for (;;); } }) } },", /writes no sound/, 9000);
  { const a = await state(), loop = "heat += 0.2;", slow = `${loop} for (const end = performance.now() + 2000; performance.now() < end;);`, began = Date.now();
    await type(loop, slow);
    const b = await until((s) => s.now > a.now || s.wrong === "bad", 20000);
    check("a song that is only slow to write is waited for", b && b.now > a.now && b.lost === a.lost, `${Date.now() - began} ms${b?.wrong === "bad" ? `, ${b.say}` : ""}`);
    await type(slow, loop); await until((s) => b && s.now > b.now); }
  await bad("a song cannot fetch", "let heat = 0.6;", `let heat = 0.6; fetch("${site}index.html").then(() => { throw 1; }, () => { throw new Error("held: no network"); }).catch((e) => reportError(e));`, /held: no network/);
  await bad("nor by a socket", "let heat = 0.6;", `let heat = 0.6; { let s; try { s = new WebSocket("ws://localhost:${server.address().port}/"); s.onerror = () => reportError(new Error("held: no socket")); } catch { reportError(new Error("held: no socket")); } }`, /held: no socket/);
  await bad("nor import from elsewhere", 'from "../players/index.js"', `from "${site}players/index.js"`, /there is no/);
  await bad("nor while it runs", "let heat = 0.6;", `let heat = 0.6; import("${site}players/index.js").then(() => reportError(new Error("OPEN")), () => reportError(new Error("held: no import")));`, /held: no import/);
  await bad("nor see the page or keep anything", "let heat = 0.6;", `let heat = 0.6; { let kept = "none"; try { indexedDB.open("x"); kept = "indexedDB"; } catch {} if (typeof document !== "undefined" || self.origin !== "null" || kept !== "none") throw new Error("OPEN " + self.origin + kept); throw new Error("held: " + self.origin); }`, /held: null/);
  await bad("a player that fails is told", "bed: pad() },", "bed: { ...pad(), make: () => ({ note() {}, run() { throw new Error(\"my own fault\"); } }) } },", /my own fault/);
  await bad("so is one whose sound is no number", "bed: pad() },", "bed: { ...pad(), make: () => ({ note() {}, run(L) { L.fill(NaN); } }) } },", /bed writes sound that is no number/);

  // One that fails while it is heard: silence, said plainly, and it can be begun again.
  const late = await state();
  await type("let heat = 0.6;", 'let heat = 0.6; setTimeout(() => reportError(new Error("too late")), 6000);');
  const heard = await until((s) => s.now > late.now);
  const gone = await until((s) => /too late/.test(s.say), 9000);
  check("a version that fails while it is heard does not say that another goes on", heard && gone && gone.now === 0 && !/goes on/.test(gone.say), gone?.say);
  await type('let heat = 0.6; setTimeout(() => reportError(new Error("too late")), 6000);', "let heat = 0.6;");
  check("       and mended it plays again", await until((s) => s.now > 0 && s.wrong !== "bad"));

  // ---- This song, and what writes it ----
  const shown = () => f.run(() => document.getElementById("code").value), turn = (tab) => f.run((tab) => document.querySelector(`[data-tab="${tab}"]`).click(), tab);
  const showing = async (test) => { for (let i = 0; i < 300; i++) { const text = await shown(); if (test(text)) return text; await wait(50); } return null; };
  const pace = (text) => Number(/\bbpm: (\d+)/.exec(text ?? "")?.[1]), written = (n, more = () => true) => showing((x) => x.includes("written out") && x.includes(`seed: "undertow/${n}"`) && more(x));
  began = Date.now();
  const playing = await go("undertow", 3), own = await written(3);
  check("a number is a song written out, and that is what plays", own && playing && own.includes("export default song({") && own.includes(JSON.stringify(playing.title.split(" · ")[0])), `${own?.length} characters, ${Date.now() - began} ms`);
  was = await state();
  await hottest();
  await until((s) => s.now > was.now);
  await wait(1500);
  const lit = await f.run(async () => { let most = 0; for (let i = 0; i < 30; i++) { most = Math.max(most, CSS.highlights.get("now")?.size ?? 0); await new Promise((r) => setTimeout(r, 40)); } return most; });
  check("what sounds is lit where it is written", lit > 0, `${lit} at once`);
  if (quick) await f.picture("out/song.png", 1600, 900);
  was = await state();
  await type(`bpm: ${pace(own)}`, "bpm: 151");
  check("a change in the song is heard from a bar", await until((s) => s.now > was.now && s.wrong !== "bad"));
  was = await state();
  await turn("genre");
  const program = await showing((x) => x.includes("export default function undertow"));
  await wait(700);
  check("what writes it is there too, and to look at it changes nothing", program && (await state()).now === was.now && await f.run(() => document.getElementById("revert").hidden));
  const [draws] = /bpm = rand\.int\(\d+, \d+\)/.exec(program);
  await type(draws, "bpm = rand.int(122, 123)");
  check("a change there is heard too", await until((s) => s.now > was.now && s.wrong !== "bad"));
  await turn("song");
  check("the changed song is as it was left", await showing((x) => pace(x) === 151));
  await go("undertow", 4);
  check("and the next one is written by the changed program", await written(4, (x) => [122, 123].includes(pace(x))));
  await go("undertow", 3);
  await showing((x) => pace(x) === 151);
  await press("revert");
  check("a change can be undone, though the program has changed since", await written(3, (x) => [122, 123].includes(pace(x))), `${(await shown()).slice(0, 60)}`);
  await turn("genre"); await showing((x) => x.includes("rand.int(122, 123)"));
  await press("revert");
  await turn("song");
  check("and so can one of the program", (await written(3, (x) => pace(x) === pace(own))) === own);
  await f.run(() => { location.hash = "#ember-court/7"; });
  check("another song in the address is gone to", await showing((x) => x.includes('seed: "ember-court/7"')));

  // ---- On a telephone, and at every width somebody may have ----
  if (quick) {
    for (const coding of [true, false]) {
      if (!coding) await press("view");
      await f.picture(`out/phone-${coding ? "code" : "land"}.png`, 375, 740);
      const seen = await f.run(() => {
        const box = (x) => x.getBoundingClientRect(), editor = document.getElementById("editor"), code = document.getElementById("code"), shown = document.getElementById("shown");
        return { page: document.documentElement.scrollWidth, low: Math.round(box(document.querySelector("footer")).bottom), land: Math.round(box(document.getElementById("land")).height), high: Math.round(box(editor).height), over: code.scrollHeight - Math.max(shown.offsetHeight, code.clientHeight), tabs: [...document.getElementById("tabs").children].map(box).filter((b) => b.width && (b.left < 0 || b.right > 376)).length, small: [...document.querySelectorAll("button")].filter((b) => box(b).width && box(b).height < 43).map((b) => b.id || b.textContent) };
      });
      check(`${coding ? "with its text" : "with the landscape alone"} all of it is there on a telephone`, seen.page <= 375 && seen.low <= 741 && seen.land >= (coding ? 90 : 250) && (!coding || (seen.high >= 150 && seen.over <= 2 && !seen.tabs)) && !seen.small.length, JSON.stringify(seen));
    }
    await press("view");
    for (const wide of [320, 768, 1024, 1280, 1600]) {
      await f.picture(`out/wide-${wide}.png`, wide, 800);
      const seen = await f.run(() => ({ page: document.documentElement.scrollWidth, out: [...document.querySelectorAll("footer button, footer input, #tabs button, #view, #say")].filter((x) => { const b = x.getBoundingClientRect(); return b.width && (b.left < 0 || b.right > innerWidth + 1); }).map((x) => x.id || x.textContent) }));
      check(`nothing hangs over the edge at ${wide}`, seen.page <= wide && !seen.out.length, JSON.stringify(seen));
    }
  }

  const wavs = await f.run(async () => { const t = performance.now(); const { chunks, score } = await lantern.host.whole("undertow", await (await fetch("songs/undertow.js")).text(), "undertow/2~d50l0w50"); return { frames: chunks.reduce((n, [l]) => n + l.length, 0), want: score.frames, ms: performance.now() - t }; });
  check("a song is saved whole", wavs.frames === wavs.want, `${(wavs.want / 48000).toFixed(0)} s of music in ${(wavs.ms / 1000).toFixed(1)} s, another playing`);
  check("the page has nothing to complain of", !f.log.some((l) => l.startsWith("error") && !/Content-Security|NetworkError|WebSocket|can’t establish/.test(l)), f.log.filter((l) => l.startsWith("error")).slice(0, 3).join(" | "));
} catch (e) { failed++; console.log(`FAILS  ${e.stack}`); console.log(f.log.slice(-5).join("\n")); }
await f.close();
server.close();
process.exitCode = failed ? 1 : 0;
