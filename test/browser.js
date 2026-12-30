// node test/browser.js [quick]: the studio in a real Firefox. Does sound go on
// while the page is stuck, does an edit land on its bar, and is a song that
// means harm held?
import { firefox } from "./firefox.js";
import { serve } from "../serve.js";
import { readFile } from "node:fs/promises";

const quick = process.argv.includes("quick");
const server = await serve(0);
const site = `http://localhost:${server.address().port}/`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (what, holds, seen = "") => { if (!holds) failed++; console.log(`${holds ? "holds" : "FAILS"}  ${what}${seen === "" ? "" : `  (${seen})`}`); };

const f = await firefox();
const state = () => f.run(() => ({ ...lantern.host.status, say: document.getElementById("say").textContent, wrong: document.getElementById("say").className, title: document.title, cost: lantern.host.cost, now: lantern.host.now?.song.id ?? 0, code: document.getElementById("code").value.length }));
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
  // Play is pressed the moment it can be, which is before there is a score or a text.
  const over = await f.first(() => {
    new MutationObserver((_, watch) => {
      const by = (id) => document.getElementById(id), play = by("play");
      if (!play || play.disabled || !globalThis.lantern) return;
      watch.disconnect();
      const early = { score: !!lantern.score, text: by("code").value.length, locked: by("code").readOnly };
      play.click();
      globalThis.early = { ...early, say: by("say").textContent, again: !play.disabled };
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["disabled"] });
  });
  await f.go(site);
  const soon = await until((s) => s.now && s.frame > 0 && s.code > 0), early = await f.run(() => globalThis.early ?? null);
  check("Play can be pressed before the text is there, and is heard", soon && !soon.wrong && soon.say !== early?.say && early && !early.score && !early.text && early.locked && !early.again && early.say === "It begins in a moment.", JSON.stringify({ early, say: soon?.say }));
  await over();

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
    // The code on the page is what is heard: characters light, and each of them has its place.
    await wait(1200);
    const seen = await f.run(async () => {
      const { host, stage } = lantern;
      let [lit, placed] = [0, 0];
      for (let i = 0; i < 20; i++) {
        const page = stage.page(stage.at);
        for (const s of stage.on.values()) if (host.frame >= s.f) { lit++; if (page.places.has(`${s.p}/${s.what}/${s.t}`)) placed++; }
        await new Promise((r) => setTimeout(r, 60));
      }
      return { trace: !!host.trace(host.frame), lit, placed, cost: stage.cost, lines: stage.page(stage.at).lines.length };
    });
    check(`${g}: what is heard is lit on the page`, seen.trace && seen.lit > 40 && seen.placed / seen.lit > 0.9, `${seen.placed} of ${seen.lit} in place, ${seen.lines} lines, ${seen.cost.toFixed(1)} ms a picture`);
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
  // (A song by hand, in the place of a genre's: somebody may write whatever he likes there.)
  { const { now } = await state(); await f.run(() => { lantern.go("trap", 1); }); await until((s) => s.now > now && s.code > 0); }
  await f.run((text) => { const c = document.getElementById("code"); c.value = text; c.dispatchEvent(new Event("input", { bubbles: true })); }, await readFile(new URL("./by-hand.js", import.meta.url), "utf8"));
  await until((s) => s.title.startsWith("salt"));
  await wait(1500);
  const a = await state();
  let began = Date.now();
  await type("10:3/2 8:1/2", "9:3/2 8:1/2");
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

  // ---- This song, and its genre ----
  const shown = () => f.run(() => document.getElementById("code").value), turn = (tab) => f.run((tab) => document.querySelector(`[data-tab="${tab}"]`).click(), tab);
  const showing = async (test) => { for (let i = 0; i < 200; i++) { const text = await shown(); if (test(text)) return text; await wait(50); } return null; };
  const at = await state(); began = Date.now();
  await f.run(() => { lantern.go("trap", 3); });
  const own = await showing((x) => x.includes("written out")), wrote = Date.now() - began, playing = await until((s) => s.now > at.now);
  check("a number is a song written out, and that is what plays", own && playing && own.includes("export default song({") && own.includes(JSON.stringify(playing.title.split(/, | · /)[0])) && own.includes(`kind: ${JSON.stringify(playing.title.split(/, | · /)[1])}`), `${own?.length} characters, there after ${wrote} ms, both by ${Date.now() - began}`);
  began = Date.now();
  { const { now } = await state(); await f.run(() => { lantern.go("black-metal", 7); }); const s = await until((s) => s.now > now), heard = Date.now() - began; await showing((x) => x.includes('seed: "black-metal/7"')); console.log(`       a number nobody was ready for: heard after ${heard} ms, its text after ${Date.now() - began}`); await f.run(() => { lantern.go("trap", 3); }); await showing((x) => x.includes('seed: "trap/3"')); await until((x) => x.now > s.now); await wait(1500); }
  const quiet = await state();
  await f.run(() => { const i = lantern.score.sections.findIndex((s) => s.heat === 1); document.getElementById("form").children[i].click(); });
  await until((s) => s.now > quiet.now);
  await wait(1500);
  const marked = await f.run(async () => { let most = 0; for (let i = 0; i < 30; i++) { most = Math.max(most, [...CSS.highlights].filter(([name]) => /^p\d/.test(name)).reduce((n, [, h]) => n + h.size, 0)); await new Promise((r) => setTimeout(r, 40)); } return most; });
  check("what sounds is lit where it is written", marked > 0, `${marked} at once`);
  const before = await state();
  await type("press: 0.45", "press: 0.4");
  check("a change in the song is heard from a bar", await until((s) => s.now > before.now && /^Heard from bar|^Your version/.test(s.say)));
  const mine = await state();
  await turn("genre");
  const program = await showing((x) => x.includes("export default function trap"));
  await wait(700);
  check("the genre's program is there too, and to look at it changes nothing", program && (await state()).now === mine.now && await f.run(() => document.getElementById("revert").hidden));
  await type("level: -3.5, press: 0.45", "level: -5.25, press: 0.45");
  check("a change there is heard too", await until((s) => s.now > mine.now && s.wrong !== "bad"));
  await turn("song");
  check("the changed song is as it was left", await showing((x) => x.includes("press: 0.4 ")));
  await f.run(() => { lantern.go("trap", 4); });
  check("and the next one is written by the changed genre", await showing((x) => x.includes("written out") && x.includes("level: -5.25")));
  await f.run(() => { lantern.go("trap", 3); });
  await showing((x) => x.includes("press: 0.4 "));
  await f.run(() => document.getElementById("revert").click());
  check("a change can be undone", await showing((x) => x.includes("press: 0.45")));
  await turn("genre"); await showing((x) => x.includes("export default function trap"));
  await f.run(() => document.getElementById("revert").click());
  await turn("song");
  check("and so can one of the genre", await showing((x) => x.includes("written out") && x.includes("level: -3.5")));
  // ---- The rules between them ----
  const there = () => f.run(() => !document.querySelector('[data-tab="rules"]').hidden);
  await f.run(() => { lantern.go("breakcore", 3); });
  const first = await showing((x) => x.includes('seed: "breakcore/3"'));
  check("a genre that goes by rules has a tab for them", await there());
  await turn("rules");
  const rules = await showing((x) => x.includes("export default {")), used = /^ +(?:"((?:\\.|[^"\\])*)"|(\w+)): (?:".*"|'.*'),$/m.exec(rules ?? "");
  check("how it went is told, and by which rules", rules && used && rules.replace(/\n\/\/ +/g, " ").includes("the rules it was written by"), `${rules?.length} characters, the first that was used: ${used?.[1] ?? used?.[2]}`);
  if (quick) await f.picture("out/rules.png", 1600, 900);
  let was = await state();
  await type(used[0], `${used[0].split(": ")[0]}: "x → nothing(x",`);
  check("a rule that cannot be read is told, with its line", await until((s) => s.wrong === "bad" && /^Line \d+: ".*there should be a \)/.test(s.say)), (await state()).say);
  await type(`${used[0].split(": ")[0]}: "x → nothing(x",`, "");
  check("a rule taken away is heard: the song is written anew", await until((s) => s.now > was.now && s.wrong !== "bad", 20000));
  await turn("song");
  const second = await showing((x) => x.includes('seed: "breakcore/3"'));
  check("       and its text is another", second && second !== first);
  await type("bars: 8", "bars: 4");
  await wait(700);
  was = await state();
  await turn("rules"); await showing((x) => x.includes("export default {"));
  await f.run(() => document.getElementById("revert").click());
  await until((s) => /own text/.test(s.say));
  check("who has changed the song's own text keeps it", (await state()).now === was.now, (await state()).say);
  await turn("song"); await showing((x) => x.includes('seed: "breakcore/3"'));
  await f.run(() => document.getElementById("revert").click());
  check("       until he lets it go: then it is as it was at first", (await showing((x) => x === first)) !== null);
  await f.run(() => { location.hash = "#thall/7"; });
  check("another song in the address is gone to", await showing((x) => x.includes('seed: "thall/7"')));
  if (quick) { await f.run(() => { document.getElementById("editor").scrollTop = 0; }); await f.picture("out/song.png", 1600, 900); }

  // ---- A child of two songs ----
  await f.run(() => { localStorage.clear(); location.hash = "#trap/7"; });
  await showing((x) => x.includes('seed: "trap/7"'));
  const keep = () => f.run(() => { const b = document.getElementById("keep"); return b.hidden ? null : b.textContent; });
  await f.run(() => document.getElementById("keep").click());
  check("a song is kept", (await keep()) === "Kept", await keep());
  await f.run(() => { location.hash = "#trap/31"; });
  await showing((x) => x.includes('seed: "trap/31"'));
  check("and another can be bred with it", (await keep()) === "Breed with 7", await keep());
  was = await state(); began = Date.now();
  await f.run(() => document.getElementById("keep").click());
  const born = await until((s) => s.now > was.now, 20000), bornAfter = Date.now() - began, its = await showing((x) => x.includes('seed: "trap/7x31"'));
  check("their child is heard, and has an address", born && its?.includes("// Child of 7 and 31") && (await f.run(() => location.hash)) === "#trap/7x31", `heard after ${bornAfter} ms, its text after ${Date.now() - began}`);
  const links = await f.run(() => [...document.querySelectorAll("#about a")].map((a) => [a.getAttribute("href"), Math.round(a.getBoundingClientRect().height)]));
  check("its parents can be gone to", links.map(([to]) => to).join() === "#trap/7,#trap/31" && links.every(([, high]) => high >= 40), JSON.stringify(links));
  await turn("rules");
  const family = await showing((x) => x.includes("export default {"));
  check("its rules say whose they are", ["// From 7.", "// From 31.", "// Its own"].every((x) => family?.includes(x)));
  if (quick) await f.picture("out/child.png", 1600, 900);
  check("a child can be kept too", (await keep()) === "Keep");
  await f.run(() => document.getElementById("keep").click());
  await f.run(() => { location.hash = "#trap/12"; });
  await turn("song"); await showing((x) => x.includes('seed: "trap/12"'));
  await f.run(() => document.getElementById("keep").click());
  check("and bred again", await showing((x) => x.includes('seed: "trap/7x31x12"')), await f.run(() => location.hash));
  await f.run(() => { location.hash = "#trap/1x2x3x4x5"; });
  check("five parents are too many, and it is said", await until((s) => /at most 4 parents/.test(s.say), 9000), (await state()).say);

  // ---- On a telephone ----
  if (quick) {
    await f.run(() => { lantern.go("trap", "7x31", "song"); });
    await showing((x) => x.includes('seed: "trap/7x31"'));
    check("another song is not told what was said of the one before", !/own text/.test((await state()).say), (await state()).say);
    for (const tab of ["song", "rules", "genre"]) {
      await f.picture(`out/phone-${tab}.png`, 375, 740);
      await turn(tab); await wait(400);
      await f.picture(`out/phone-${tab}.png`, 375, 740);
      const seen = await f.run(() => {
        const box = (x) => x.getBoundingClientRect(), tabs = [...document.getElementById("tabs").children].filter((b) => !b.hidden).map(box), editor = document.getElementById("editor"), code = document.getElementById("code"), shown = document.getElementById("shown");
        return { tabs: tabs.map((b) => [Math.round(b.left), Math.round(b.right), Math.round(b.height)]), page: document.documentElement.scrollWidth, over: editor.scrollWidth - editor.clientWidth, high: Math.round(box(editor).height), apart: code.scrollHeight - shown.offsetHeight, buttons: [...document.querySelectorAll("button")].map(box).filter((b) => b.width && b.height < 43).length, low: Math.round(box(document.querySelector("main")).bottom) };
      });
      check(`${tab}: on a telephone all of it is there`, seen.tabs.length === 3 && seen.tabs.every(([a, b, high]) => a >= 0 && b <= 375 && high >= 43) && seen.page <= 375 && seen.over <= 1 && seen.high >= 180 && Math.abs(seen.apart) <= 2 && !seen.buttons && seen.low <= 740, JSON.stringify(seen));
    }
    await f.run(() => document.getElementById("view").click()); await wait(300);
    await f.picture("out/phone-bare.png", 375, 740);
    await f.run(() => document.getElementById("view").click());
    // (A song of many sections, at every width somebody may have.)
    await f.run(() => { lantern.go("breakcore", 3, "song"); });
    await showing((x) => x.includes('seed: "breakcore/3"'));
    for (const wide of [320, 768, 1024, 1280, 1600]) {
      await f.picture(`out/wide-${wide}.png`, wide, 800);
      const seen = await f.run(() => ({ page: document.documentElement.scrollWidth, out: [...document.querySelectorAll(".deck button, #tabs button, #say")].map((b) => b.getBoundingClientRect()).filter((b) => b.width && (b.left < 0 || b.right > innerWidth + 1)).length }));
      check(`nothing hangs over the edge at ${wide}`, seen.page <= wide && !seen.out, JSON.stringify(seen));
    }
  }

  const wavs = await f.run(async () => { const t = performance.now(); const { chunks, score } = await lantern.host.whole("trap", await (await fetch("songs/trap.js")).text(), "trap/2"); return { frames: chunks.reduce((n, [l]) => n + l.length, 0), want: score.frames, ms: performance.now() - t }; });
  check("a song is saved whole", wavs.frames === wavs.want, `${(wavs.want / 48000).toFixed(0)} s of music in ${(wavs.ms / 1000).toFixed(1)} s, another playing`);
  check("the page has nothing to complain of", !f.log.some((l) => l.startsWith("error") && !/Content-Security|NetworkError|WebSocket|can’t establish/.test(l)), f.log.filter((l) => l.startsWith("error")).slice(0, 3).join(" | "));
  if (!quick) await f.picture("out/wide.png");
} catch (e) { failed++; console.log(`FAILS  ${e.stack}`); console.log(f.log.slice(-5).join("\n")); }
await f.close();
server.close();
process.exitCode = failed ? 1 : 0;
