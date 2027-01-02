// node test/browser.js [quick] [net] [yours]: the page in a real Firefox. Does sound go on while it is stuck, does the ghost's edit land on its bar, is what a visitor types heard
// from a bar on and given back, and is a text that means harm held?
// `net` has the song that is dropped taken apart by the net, which takes some minutes; `yours` asks for nothing but that song.
import { serve } from "../serve.js";
import { firefox } from "./firefox.js";
import { WRITTEN, genre } from "./songs.js";

const quick = process.argv.includes("quick"), byNet = process.argv.includes("net"), only = process.argv.includes("yours"), server = await serve(0), site = `http://localhost:${server.address().port}/`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (what, holds, seen = "") => { if (!holds) failed++; console.log(`${holds ? "holds" : "FAILS"}  ${what}${seen === "" ? "" : `  (${seen})`}`); return holds; };

const f = await firefox();
const state = () => f.run(() => {
  const { host, at, typed } = globalThis.ghost ?? {}, by = (id) => document.getElementById(id);
  return { ...host?.status, now: host?.now?.song.id ?? 0, how: at?.mine?.how, score: !!at?.score, hash: location.hash, k: at?.shown, log: [...document.querySelectorAll("#log li:not([hidden])")].map((li) => li.lastChild.lastChild.textContent), slip: document.body.classList.contains("slip") ? by("git").textContent : "", why: by("why").textContent, typing: !!typed && !typed.hidden, label: by("play").textContent, cost: host?.cost };
});
const until = async (test, ms = 15000) => { for (const end = Date.now() + ms; Date.now() < end; await wait(60)) { const s = await state(); if (test(s)) return s; } return null; };
const press = (id) => f.run((id) => document.getElementById(id).click(), id);
/** One text of what is typed for another, as by a hand. */
const type = (from, to) => f.run((a, b) => { const c = globalThis.ghost.typed; if (!c.value.includes(a)) throw new Error(`no ${a} in\n${c.value}`); c.value = c.value.replace(a, () => b); c.dispatchEvent(new Event("input", { bubbles: true })); }, from, to);
/** The row of what is typed that says what a name is: `const bpm = 142`. */
const row = (name) => f.run((name) => { const { value } = globalThis.ghost.typed, own = value.split("\n").find((r) => r.startsWith(`const ${name} = `)); if (!own) throw new Error(`no ${name} in\n${value}`); return own; }, name);
/** What each commit of the score that is heard has come to: who began anew in it, and what was shown beside `who`, who lives in it, one note after another. */
const lives = (who) => f.run((who) => {
  const { at } = globalThis.ghost, { marks, at: lit, born } = JSON.parse(at.score.light);
  return at.commits.map(({ why, by, text }, k) => ({ why, by, text, born: born[k], says: lit[k].filter((_, i) => i % 2).map((i) => marks[i].w).filter((w) => w?.[3] === who).map((w) => w[2]) }));
}, who);
/** The page's thread held for `ms` each `every`, for so many seconds. */
const stall = (ms, every, seconds) => f.run(async (ms, every, seconds) => {
  for (const end = performance.now() + seconds * 1000; performance.now() < end;) { const go = performance.now() + ms; while (performance.now() < go); await new Promise((r) => setTimeout(r, Math.max(0, every - ms))); }
}, ms, every, seconds);
const goes = async (hash) => { const { now } = await state(); await f.run((hash) => { location.hash = hash; }, hash); return until((s) => s.now > now && s.hash === hash && s.frame > 0, 30000); };

try {
  await f.go(`${site}#${WRITTEN[0]}/1`);
  await until((s) => s.score !== undefined);
  await wait(500);
  const t = Date.now();
  await press("run");
  check("a song begins after a click", await until((s) => s.now && s.frame > 0, 30000), `${Date.now() - t} ms`);

  if (!only) {
  for (const [i, genre] of WRITTEN.entries()) {
    if (i) check(`${genre} is gone to`, await goes(`#${genre}/1`));
    const a = await state(), hot = await f.run(() => { const { at } = globalThis.ghost, k = at.score.sections.findIndex((s) => s.heat >= 0.95); document.querySelectorAll("#log button")[k].click(); return k; });
    const b = await until((s) => s.now > a.now && s.k === hot, 30000);
    check(`${genre}: a commit is gone to`, b, `${hot}`);
    await stall(100, 200, quick ? 2 : 15); await stall(1000, 1200, quick ? 2 : 5); await stall(4000, 4000, 4);
    const c = await state();
    check(`${genre}: no sound is lost while the page is stuck for 0.1, 1 and 4 s`, c.lost === b?.lost && c.bad === 0 && c.frame > b.frame, `${c.lost - b?.lost} frames of ${c.frame - b?.frame}; ${(c.cost / 10).toFixed(1)}% of a core`);
    const lit = await f.run(async () => { const { paper, at, host } = globalThis.ghost; let most = 0; for (let i = 0; i < 40; i++) { most = Math.max(most, at.heard.at(host.frame).filter((x) => paper.mark(at.shown, x.a)).length); await new Promise((r) => setTimeout(r, 40)); } return most; });
    check(`${genre}: what sounds is lit where it is written`, lit > 2, `${lit} at once`);
    await f.picture(`out/${genre}.png`, 1280, 800);
  }

  // ---- The visitor's hand ----
  await goes(`#${WRITTEN[0]}/1`);
  const begun = await until((s) => s.k >= 1, 30000);
  await f.run(() => { globalThis.ghost.enter(); });
  const held = await until((s) => s.now > begun.now && s.typing);
  check("the ghost waits as soon as somebody puts his hand in, and the music goes on", held && held.lost === begun.lost && held.log.length < begun.log.length, JSON.stringify(held?.log));
  await wait(1500);
  const before = await state(), began = Date.now();
  await type("const bpm = ", "const own = 1\nconst bpm = ");
  const key = await row("key");
  await type(key, `const key = "${key.includes('"g minor"') ? "a" : "g"} minor"`);
  const mine = await until((s) => s.now > before.now);
  check("what he types is heard from a bar on, and stands in the log", mine && mine.lost === before.lost && mine.log.at(-1).startsWith("you: "), `${Date.now() - began} ms; ${mine?.log.at(-1)}`);

  const bad = async (what, from, to, says, ms) => {
    const a = await state();
    await type(from, to);
    const b = await until((s) => s.slip, ms); await wait(1000); const c = await state();
    check(what, b && says.test(b.slip) && c.now === a.now && c.lost === a.lost && c.frame > a.frame, b?.slip ?? "nothing said");
    await type(to, from);
    await wait(900);
    check("       and mended nothing is wrong", !(await state()).slip);
  };
  await bad("a slip is told in a line, with its row, and the music goes on", "const own = 1", "const own = (1", /^\d+: /);
  await bad("so is a name that nobody has", "const own = 1", "const own = nobody", /^\d+: .*nobody/);
  await bad("and a note that is none", "const own = 1", 'const own = bell("dark").play([[1]])', /^\d+: a note is/);
  await bad("a loop without an end is ended", "const own = 1", "const own = 1; for (;;);", /never finished/, 12000);
  await bad("a text cannot fetch", "const own = 1", `const own = 1; { const r = new XMLHttpRequest(); r.open("GET", "${site}index.html", false); r.send(); }`, /./);
  await bad("nor see the page or keep anything", "const own = 1", 'const own = 1; { if (typeof document !== "undefined" || self.origin !== "null") throw new Error("OPEN"); throw new Error("held: " + self.origin); }', /held: null/);

  await type("const own = 1\n", "");
  await until((s) => s.now > mine.now);
  await f.run(() => { const m = document.getElementById("mine"); m.value = "a tone up, please"; m.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  const named = await until((s) => s.log.at(-1) === "a tone up, please", 6000);
  check("he may say why", named, named?.log.at(-1));
  await wait(1500);
  const last = await state();
  await f.run(() => { globalThis.ghost.release(); });
  const back = await until((s) => s.now > last.now && !s.typing);
  check("and he gives it back: the ghost goes on where he was", back && back.lost === last.lost && back.log.includes('revert "a tone up, please"') && back.log.length > last.log.length + 3, JSON.stringify(back?.log.slice(1, 7)));
  check("       and comes to his next commit", await until((s) => s.k > back.k + 1, 30000));

  // ---- His hand among those who live ----
  // (She tells, and he guesses each of her notes from what she has told: `then 7`. So what he says beside his name shows what he remembers.)
  {
    const { programs } = await genre("trap"), n = programs.findIndex((x) => x.title === "he knows how it ends") + 1, hash = `#trap/${n}`, was = await state();
    if (!n) throw new Error("the song of the two who live is gone");
    if (was.hash !== hash) await goes(hash);
    const there = await state(), blow = await f.run(() => { const k = globalThis.ghost.at.commits.findIndex((c) => c.drop); document.querySelectorAll("#log button")[k].click(); return k; });
    const on = await until((s) => s.now > there.now && s.k === blow && s.frame > 0, 30000);
    await f.run(() => { globalThis.ghost.enter(); });
    const held = await until((s) => s.now > on.now && s.typing, 20000), ends = await row("ends"), old = JSON.parse(ends.split(" = ")[1]);
    // (A step that she never comes to by herself.)
    await type(ends, "const ends = [2, 2, 2, 2]");
    const typed = await until((s) => s.now > held.now && s.log.at(-1).startsWith("you: "), 20000), his = (await lives("him")).at(-1), first = his.says.slice(0, 6);
    check("he types into a song in which two live: both go on, and nobody begins anew", typed && typed.lost === on.lost && his.by === "you" && !his.born.length, `${typed?.log.at(-1)}; anew: ${his.born.join(", ") || "nobody"}`);
    check("       he who listens still expects what she told before", old.some((d) => first.includes(`then ${d}`)), first.join(", "));
    check("       and then he knows what was typed", his.says.includes("then 2"), `${his.says.filter((x) => x === "then 2").length} times in ${his.says.length} notes`);
    await wait(4000);
    await type("caught + 1 : 0", "caught + 2 : 0");
    const other = await until((s) => s.now > typed.now, 20000), hers = (await lives("him")).at(-1);
    check("whose own function is typed anew begins anew, and only she", other && other.lost === on.lost && hers.by === "you" && hers.born.join() === "her", hers.born.join(", ") || "nobody");
    await wait(4000);
    await f.key("\uE00C");
    const back = await until((s) => s.now > other.now && !s.typing, 20000), all = await lives("him"), k = all.findLastIndex((c) => c.why.startsWith("revert ")), story = await f.run(() => globalThis.ghost.at.story.map(({ why, text }) => ({ why, text }))), rest = all.slice(k + 1), from = story.length - rest.length;
    check("Escape gives all of it back: the ghost's text, his commits and the address", back && k > 0 && back.lost === on.lost && from > 0 && all[k].text === story[from - 1].text && rest.every((c, i) => c.text === story[from + i].text && c.why === story[from + i].why) && back.hash === hash, `${all[k]?.why}; then ${rest.length} commits; ${back?.hash}`);
    const after = all[k]?.says.slice(0, 6) ?? [];
    check("       and he who listens goes on, and remembers what the visitor had her say", k > 0 && !all[k].born.includes("him") && after.includes("then 2"), after.join(", "));
  }

  // ---- Songs without end ----
  for (const endless of WRITTEN) {
    const { many, endless: has } = await genre(endless);
    if (!has) continue;
    await goes(`#${endless}/1`);
    const began = Date.now(), written = (await goes(`#${endless}/2`)) && Date.now() - began, took = [];
    const went = [`#${endless}/1`];
    for (let i = 0; i < 4; i++) {
      const a = await state(), t = Date.now();
      await press("next");
      const b = await until((s) => s.hash !== a.hash && s.now > a.now && s.score && s.frame > 0 && s.k >= 0, 30000), ms = Date.now() - t, n = Number(b?.hash.split("/")[1]);
      // (Until it is drawn for the first time its title stands where its messages will; and a message may be half typed.)
      const title = await f.run(() => document.getElementById("title").textContent), says = (s) => !!s.why && s.log.some((x) => x.startsWith(s.why)), told = b && (await until((s) => s.hash === b.hash && says(s), 2000));
      const wrong = !b ? ["it does not play"] : [!(n > many) && "it is one of the written", went.includes(b.hash) && "it was there before", b.log.length < 5 && `${b.log.length} commits`, b.why !== title && !says(b) && `it begins under "${b.why}"`, !told && "none of its messages is shown"].filter(Boolean);
      check(`${endless}, next, ${i + 1}: a song that was not there before, it plays and says what it does`, !wrong.length, `${b?.hash} "${title}", ${ms} ms${wrong.length ? `: ${wrong.join(", ")}; the page says "${(await state()).why}"` : `, "${told.why}"`}`);
      went.push(b?.hash); took.push(ms);
    }
    // (How long it takes until it is heard, beside one that is there already; and what of that is writing and choosing.)
    const own = await f.run(() => { const { song, n } = globalThis.ghost.at, t = performance.now(); for (let i = 1; i <= 8; i++) song.endless.write(n + 7919 * i); const w = performance.now(); for (let i = 0; i < 8; i++) song.fresh([n], Math.random); return { writes: (w - t) / 8, draws: (performance.now() - w) / 8 }; });
    check(`${endless}: the next is there soon`, Math.max(...took) < 5000, `next ${took.join(", ")} ms, a written one ${written} ms; of that ${own.writes.toFixed(0)} ms to write it and ${own.draws.toFixed(0)} to choose it`);
    const there = await state();
    await f.run(() => { history.back(); });
    check("and a step back is the song before", await until((s) => s.hash === went.at(-2) && s.now > there.now && s.frame > 0, 30000), `${went.at(-1)} to ${(await state()).hash}`);
  }

  // ---- For as long as he likes ----
  // (A quick song: sixty-four of its bars are over in fifty seconds.)
  await goes(`#${WRITTEN[0]}/1`);
  const alone = await until((s) => s.k >= 1, 30000);
  await f.run(() => { globalThis.ghost.enter(); });
  // (First what the ghost has left standing takes over, on a bar some seconds on. Only then is it typed: or that would be taken for what was typed.)
  const slow = await until((s) => s.now > alone.now && s.typing, 20000);
  await type(await row("bpm"), "const bpm = 310");
  const quickly = await until((s) => s.now > slow.now && s.log.at(-1).startsWith("you: "), 20000);
  const end = await f.run(() => { const { at } = globalThis.ghost; return at.score.at.at(-1); }), left = (end - quickly.frame) / 48000;
  check("what is typed quicker is over sooner, if nobody goes on with it", left > 30 && left < 60, `${left.toFixed(1)} s`);
  const longer = await until((s) => s.now > quickly.now, 1000 * (left + 5)), past = await until((s) => s.frame > end + 3 * 48000 && s.peak > 0.01, 1000 * (left + 20));
  check("he may take longer than any song: what stands there goes on past its sixty-four bars, and sounds", longer && past && past.typing && past.lost === quickly.lost && !past.ended, past ? `${((past.frame - end) / 48000).toFixed(1)} s past the end it had, ${past.lost - quickly.lost} frames lost` : `it stands at ${JSON.stringify(await state())}, and its end was ${end}`);

  // ---- What he sends ----
  const link = (await state()).hash;
  check("what he has written stands in the address", /^#[\w-]+\/1\/\d+\.[\w-]{10,200}$/.test(link), `${link.length} letters`);
  await f.run(() => { globalThis.ghost.release(); });
  check("and is out of it when he gives it back", await until((s) => s.hash === `#${WRITTEN[0]}/1`, 3000));
  await f.go(`${site}?again${link}`);
  await until((s) => s.score !== undefined); await wait(800); await press("run");
  const got = await until((s) => s.log?.[s.k]?.startsWith("somebody: "), 60000);
  check("whoever opens it hears it", got && await f.run(() => globalThis.ghost.at.score.sections[globalThis.ghost.at.shown].name.startsWith("somebody: ") && globalThis.ghost.at.commits[globalThis.ghost.at.shown].text.includes("310")), JSON.stringify(got?.log.slice(0, 5)));
  await f.go(`${site}?other#${WRITTEN[0]}/1/3.bm9uc2Vuc2U`);
  await until((s) => s.score !== undefined); await wait(800); await press("run");
  const plain = await until((s) => s.frame > 0 && s.now, 30000), own = await f.run(() => { const { at } = globalThis.ghost; return { why: at.song.story(`${at.genre}/${at.n}`).commits.map((c) => c.why), same: at.commits === at.story, heard: at.score?.sections.length }; });
  check("and what is no text of anybody's is the song as it is", plain && own.same && own.heard === own.why.length && JSON.stringify(plain.log) === JSON.stringify(own.why), `${plain?.log.length} commits, ${own.why.length} of its own`);

  }

  // ---- A song of one's own ----
  {
    // In the two fast runs the real first pass is followed by either a missing net or a stalled one.
    const early = process.argv.includes("early");
    if (!byNet) await f.run((early) => {
      const Worker = window.Worker;
      window.Worker = class extends Worker {
        constructor(url, options) {
          super(url, options);
          if (String(url).endsWith("/ear/worker.js")) this.addEventListener("message", ({ data }) => {
            if (data.how !== "ear") return;
            this.terminate();
            setTimeout(() => this.onmessage({ data: early ? { stage: "apart", part: 0.25 } : { report: { why: "offline", seconds: 0 } } }), 50);
          });
        }
      };
    }, early);
    const asked = () => f.run(() => performance.getEntriesByType("resource").map((e) => e.name).filter((x) => /models\/|vendor\//.test(x)).length), before = await state();
    check("before there is a song of one's own nothing of a net is asked for", (await asked()) === 0);
    // (Forty seconds that nobody has sung: a beat of 120, a tune in A minor.)
    await f.run(() => {
      const R = 48000, n = 40 * R, view = new DataView(new ArrayBuffer(44 + 2 * n)), word = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0))), x = new Float32Array(n), tune = [0, 3, 7, 5, 3, 0, 10, 7];
      word(0, "RIFF"); view.setUint32(4, 36 + 2 * n, true); word(8, "WAVEfmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, R, true); view.setUint32(28, 2 * R, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); word(36, "data"); view.setUint32(40, 2 * n, true);
      for (let b = 0; b < 80; b++) { const at = b * R / 2, hz = 220 * 2 ** (tune[b % 8] / 12); let p = 0; for (let i = 0; i < R / 2 && at + i < n; i++) { p += hz / R; x[at + i] = 0.5 * Math.sin(2 * Math.PI * (b % 2 ? 900 : 60) * i / R) * Math.exp(-i / 900) + 0.15 * (2 * (p % 1) - 1) * Math.min(1, i / 400, (R / 2 - i) / 2000) + 0.08 * Math.sin(2 * Math.PI * 110 * i / R); } }
      for (let i = 0; i < n; i++) view.setInt16(44 + 2 * i, 32767 * Math.max(-1, Math.min(1, x[i])), true);
      globalThis.ghost.dropped([new File([view.buffer], "a tune of mine.wav")]);
    });
    const shown = async (test, ms = 15000) => { for (const end = Date.now() + ms; Date.now() < end; await wait(60)) { const s = await f.run(() => ({ part: document.getElementById("part").value, doing: document.getElementById("work").hidden ? "" : document.getElementById("doing").textContent, offer: !document.getElementById("as-is").hidden, songs: [...document.querySelectorAll("#songs span")].map((x) => x.textContent), save: document.getElementById("save").textContent, can: !document.getElementById("save").hidden, mine: !!globalThis.ghost.at.mine, text: globalThis.ghost.at.commits[globalThis.ghost.at.shown]?.text ?? "" })); if (test(s)) return s; } return null; };
    const began = Date.now(), doing = await shown((s) => s.doing);
    check("it says in plain words what it does, and what was heard goes on", doing && (await state()).lost === before.lost, doing?.doing);
    const hers = await until((s) => s.now > before.now && /^#[\w-]+\/~1$/.test(s.hash) && s.score && s.frame > 0, byNet ? 600000 : 90000), page = await shown((s) => s.mine);
    check("a song of one's own is dropped, and a remix of it plays", hers && page.songs.length === 1 && /song\.\w+/.test(page.text), `${hers?.hash} after ${((Date.now() - began) / 1000).toFixed(0)} s; ${page?.songs}`);
    // (A page that is not shut off from all others has one processor for the net; and a runner has no graphics chip.)
    if (byNet) check("the band starts without waiting for stems", await f.run(() => globalThis.ghost.at.mine.how !== "net"));
    if (byNet) {
      const via = await shown((s) => /CPU.*worker/.test(s.doing));
      const hint = await f.run(() => document.getElementById("faster").textContent);
      check("the CPU says how many workers and how to use the chip", via && /7×/.test(hint) && /dom.webgpu.enabled/.test(hint), `${via?.doing}; ${hint}`);
    }
    for (const genre of ["breakcore", "dubstep"]) {
      const was = await state();
      await f.run((genre) => [...document.querySelectorAll("#files a")].find((a) => a.dataset.genre === genre).click(), genre);
      const there = await until((s) => s.now > was.now && s.hash === `#${genre}/~1` && s.score && s.frame > 0, 60000); check(`it goes along to ${genre}`, there && (await shown((s) => s.mine)), there?.hash);
    }
    const a = await state(), blow = await f.run(() => { const k = globalThis.ghost.at.commits.findIndex((c) => c.drop); document.querySelectorAll("#log button")[k].click(); return k; }), b = await until((s) => s.now > a.now && s.k === blow && s.frame > 0, 60000);
    await wait(2500); const c = await state(), lit = await f.run(() => { const { at, host } = globalThis.ghost; return at.heard.at(host.frame).map((x) => x.who); });
    check("one goes to its blow: it sounds, nothing is lost, and she is in it", b && c.peak > 0.05 && c.lost === b.lost && lit.includes("lead"), `peak ${c.peak?.toFixed(2)}; ${[...new Set(lit)].join(", ")}; ${(c.cost / 10).toFixed(1)}% of a core`);
    await f.picture("out/yours.png", 1280, 800);
    await f.run(() => { globalThis.ghost.enter(); }); const held = await until((s) => s.now > c.now && s.typing, 30000), level = await row("heat");
    if (!held) throw new Error("the editor did not open");
    await f.run((line) => { const c = ghost.typed, from = c.value.indexOf(line) + "const heat = ".length; c.focus(); c.setSelectionRange(from, c.value.indexOf(line) + line.length); }, level);
    for (const key of "0.6") await f.key(key);
    const typed = await until((s) => s.now > held.now && s.log.at(-1).startsWith("you: "), 30000);
    check("one types into it, and it is heard from a bar on", typed && typed.lost === c.lost, typed?.log.at(-1));
    if (byNet) {
      const update = await shown((s) => s.part > 0 || !s.doing, 240000);
      check("the editor keeps what was typed across a stretch", update && (await state()).typing && (await row("heat")) === "const heat = 0.6");
    }
    await f.run(() => { globalThis.ghost.release(); }); const back = await until((s) => s.now > typed.now && !s.typing, 30000); check("       and gives it back", back);
    await f.run(() => { globalThis.saved = []; const own = URL.createObjectURL; URL.createObjectURL = (x) => { if (x.type === "audio/wav") globalThis.saved.push(x.size); return own.call(URL, x); }; HTMLAnchorElement.prototype.click = function () { if (this.download) globalThis.saved.push(this.download); }; });
    await press("save");
    if (!byNet) {
      const offer = await shown((s) => s.offer && (early ? s.part === 0.25 : /could not be separated/.test(s.doing)));
      check("a second press can save what is heard", offer && !await f.run(() => saved.length), offer?.doing);
      await press("as-is");
    }
    if (byNet) {
      const waits = await shown((s) => s.save === "waiting for stems" || /%/.test(s.save));
      check("the WAV waits for the rest of her voice", waits, waits?.save);
      const whole = await shown((s) => !s.doing, 480000);
      await until((s) => s.blends > 0 && s.how === "net", 45000);
      const way = await f.run(() => ({ how: ghost.at.mine.how, report: ghost.at.mine.data.report, ...ghost.host.status }));
      check("the net has finished and stems have entered on a line", whole && way.how === "net" && way.blends > 0 && way.step < 0.35 && !way.late && !way.gaps && !way.lost, JSON.stringify(way));
    }
    await shown((s) => /%/.test(s.save), 30000); const done = await shown((s) => s.save === "save", 300000), saved = await f.run(() => globalThis.saved), long = await f.run(() => globalThis.ghost.at.score.frames);
    check("it is saved as a WAV, all of it, while it plays", done && saved[0] === 44 + 4 * long && /^a tune of mine \(dubstep 1\)\.wav$/.test(saved[1]) && (await state()).lost === back.lost, `${saved.join(", ")}; ${(await state()).lost - back.lost} frames lost`);
    const at = await state(), pressed = Date.now(); await press("next"); check("next is another remix of it", await until((s) => s.now > at.now && s.hash === "#dubstep/~2" && s.frame > 0, 60000), `heard after ${((Date.now() - pressed) / 1000).toFixed(1)} s`);
    if (byNet) check("the next take uses all the stems", await f.run(() => ghost.at.mine.how === "net" && !ghost.at.mine.live));
    const on = await state();
    await f.run(() => { globalThis.ghost.dropped([new File([new Uint8Array(3000)], "broken.wav")]); });
    const bad = await shown((s) => /broken/.test(s.doing)); check("what is no song is told in plain words, and the music goes on", bad && bad.songs.length === 1 && (await state()).lost === on.lost, bad?.doing); await press("leave");
    await f.picture("out/yours-375.png", 375, 740); const wide = await f.run(() => document.documentElement.scrollWidth); check("with it nothing hangs over the edge of a telephone", wide <= 375, `${wide}`);
    const last = await state(); await f.run(() => document.querySelector("#songs button:last-child").click());
    check("it is taken away, and the song of the genre is there", await until((s) => s.now > last.now && s.hash === "#dubstep/1" && s.frame > 0, 60000));
  }
  if (!only) {

  // ---- On a telephone, and at every width somebody may have ----
  for (const [wide, high] of [[320, 640], [375, 740], [768, 900], [1280, 800], [1600, 900]]) for (const typing of [false, true]) {
    if (typing) { await f.run(() => { globalThis.ghost.enter(); }); await until((s) => s.typing); await wait(300); }
    await f.picture(`out/wide-${wide}${typing ? "-hand" : ""}.png`, wide, high);
    const seen = await f.run(() => ({ page: document.documentElement.scrollWidth, out: [...document.querySelectorAll("footer button, #mine, #log button")].filter((x) => { const b = x.getBoundingClientRect(); return b.width && x.closest("ol") === null && (b.left < 0 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1); }).map((x) => x.id) }));
    check(`nothing hangs over the edge at ${wide}${typing ? ", with a hand in it" : ""}`, seen.page <= wide && !seen.out.length, JSON.stringify(seen));
    if (typing) { await f.run(() => { globalThis.ghost.release(); }); await until((s) => !s.typing); await wait(1500); }
  }
  }
  const errors = f.log.filter((l) => l.startsWith("error") && !/Content-Security|NetworkError|XMLHttpRequest/.test(l));
  check("the page has nothing to complain of", !errors.length, errors.slice(0, 3).join(" | "));
} catch (e) { failed++; console.log(`FAILS  ${e.stack}`); console.log(f.log.slice(-5).join("\n")); }
for (const line of f.log) if (/audio {|SCNet /.test(line)) console.log(line);
await f.close();
server.close();
process.exitCode = failed ? 1 : 0;
