// node test/play-apps.js [APP ...]: the apps in a real Firefox, PLAYED, as by a hand: real clicks and real keys. Needs a sound card, or one that is none:
//   sudo apt-get update -qq && sudo apt-get install -y -qq pulseaudio && pulseaudio --start --exit-idle-time=-1 && pactl load-module module-null-sink && node test/play-apps.js slam
// For each genre an app has a song file of: song 1 is opened, played, gone to its first drop by the app's own timeline, and left alone for eight seconds: what sound was
// missing, how often the page drew, how long it was stuck. Then the next song, another genre, pause, and the space bar. Pictures: out/play/APP/GENRE.png and APP/phone.png.
// (How often it draws is that of a machine without a graphics card: it is told, and a fault only where it is very little.)
import { readdirSync } from "node:fs";
import { serve } from "../serve.js";
import { perform, write } from "../music/song.js";
import { firefox } from "./firefox.js";

const RATE = 48000, SECONDS = 8, GENRES = ["trap", "witch-house", "dubstep", "black-metal", "breakcore"];
/** Sound comes within so many seconds of being asked for; fewer pictures a second, or stuck for longer (ms), is a fault. */
const PATIENCE = 40, FEWEST = 24, STUCK = 250;
/** Where each has its controls. `to`: how one goes to the `i`th place of its timeline; `all`: all of those; `slider`: it has one by the bar instead. */
const APPS = {
  loopwright: { genres: "#genres", all: "#steps button", ready: () => !!document.querySelector("#title b") },
  ghost: { genres: "#files", all: "#log button", ready: () => !!document.querySelector("#title").textContent, places: async (song, seed) => song.story(seed).commits.map((c) => c.bar) },
  tracker: { genres: "#genres", all: "#order button", ready: () => !!document.querySelector("#title").textContent },
  slam: { genres: "nav", slider: "#seek", ready: () => !document.querySelector("#play").disabled },
  callstack: { genres: "nav", all: "ol button", ready: () => !!document.querySelector("#title").textContent },
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const server = await serve(0), site = `http://localhost:${server.address().port}/`;
let failed = 0;

/** Runs in the page before its own programs: who makes sound and what the worklet says of it, when it draws, how long it is stuck. */
const watch = () => {
  if (self !== top) return;
  const P = globalThis.__play = { contexts: [], told: null, errors: [] };
  P.begin = () => Object.assign(P, { since: performance.now(), peak: 0, least: Infinity, pictures: 0, spent: 0, dearest: 0, held: [], first: P.told });
  P.begin();
  addEventListener("error", (e) => P.errors.push(`${e.message} (${String(e.filename).split("/").slice(-2).join("/")}:${e.lineno})`));
  addEventListener("unhandledrejection", (e) => P.errors.push(`nobody caught: ${e.reason?.message ?? e.reason}`));
  const { AudioContext: Context, AudioWorkletNode: Node } = globalThis, draws = globalThis.requestAnimationFrame.bind(globalThis);
  if (Context) globalThis.AudioContext = class extends Context { constructor(...how) { super(...how); P.contexts.push(this); } };
  if (Node) globalThis.AudioWorkletNode = class extends Node {
    constructor(...how) {
      super(...how);
      this.port.addEventListener("message", ({ data }) => { if (typeof data?.frame !== "number") return; P.told = data; P.peak = Math.max(P.peak, data.peak); if (data.id) P.least = Math.min(P.least, data.have); });
    }
  };
  // (Several may ask for the same picture: it is one.)
  let last = -1;
  globalThis.requestAnimationFrame = (f) => draws((t) => {
    const began = performance.now();
    try { f(t); } finally { const took = performance.now() - began; P.spent += took; P.dearest = Math.max(P.dearest, took); if (t !== last) { last = t; P.pictures++; } }
  });
  // (Firefox does not tell of long tasks: a clock that ticks each 10 ms is late by as long as one takes.)
  let tick = performance.now();
  setInterval(() => { const t = performance.now(); if (t - tick > 60) P.held.push(t - tick - 10); tick = t; }, 10);
};

/** One app, all of it. */
async function played(id) {
  const app = APPS[id], own = readdirSync(new URL(`../apps/${id}/songs/`, import.meta.url)), genres = GENRES.filter((g) => own.includes(`${g}.js`)), out = `out/play/${id}`;
  const missing = GENRES.filter((g) => !genres.includes(g));
  console.log(`\n== ${id}: ${genres.join(", ") || "no song"}${missing.length ? `; not there yet: ${missing.join(", ")}` : ""}`);
  const f = await firefox();
  let where = "";
  const check = (what, holds, seen = "") => { if (!holds) failed++; console.log(`${holds ? "holds" : "FAILS"}  ${id} ${where}: ${what}${seen === "" ? "" : `  (${seen})`}`); return holds; };
  const state = () => f.run(() => {
    const P = globalThis.__play, play = document.getElementById("play");
    return { ...(P.told ?? { id: 0, frame: 0, lost: 0, gaps: 0, bad: 0, have: 0 }), peak: P.peak, contexts: P.contexts.length, runs: P.contexts.at(-1)?.state ?? "none", hash: location.hash, label: `${play?.textContent.trim()} ${play?.ariaLabel ?? ""}`, says: document.body.innerText.replace(/\s+/g, " ").slice(0, 160) };
  });
  const until = async (test, seconds = PATIENCE) => { for (const end = Date.now() + 1000 * seconds; Date.now() < end; await wait(80)) { const s = await state(); if (test(s)) return s; } return null; };
  /** A thing is clicked where it is seen; why it cannot be, if so. `part`: how far along it, from 0 to 1. */
  const press = async (selector, i = 0, part = 0.5) => {
    const at = await f.run((selector, i, part) => {
      const x = document.querySelectorAll(selector)[i];
      if (!x) return { no: `there is no ${selector} ${i}` };
      x.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
      const b = x.getBoundingClientRect(), px = b.left + b.width * part, py = b.top + b.height / 2, over = document.elementFromPoint(px, py);
      if (!b.width || !b.height) return { no: `${selector} ${i} is not to be seen` };
      if (!over || !(x.contains(over) || over.contains(x) && over.tagName === "LABEL")) return { no: `${selector} ${i} is ${over ? `under ${over.tagName.toLowerCase()}#${over.id}.${over.className}` : "outside the page"}` };
      return { x: px, y: py };
    }, selector, i, part);
    if (at.no) { check("can be clicked", false, at.no); return false; }
    await f.click(at.x, at.y);
    return true;
  };
  const sounds = (was) => (s) => s.id > was.id && s.frame > 0 && s.runs === "running" && s.peak > 0.001;
  const fresh = () => f.run(() => { globalThis.__play.begin(); });
  /** Something is done, and then another song is heard: from when it was done, ms. */
  const heard = async (what, does, test = () => true) => {
    const was = await state(), began = Date.now();
    await fresh();
    if (!await does()) return null;
    const s = await until((s) => sounds(was)(s) && test(s));
    check(what, s, s ? `${Date.now() - began} ms${s.lost > was.lost ? `, ${s.lost - was.lost} frames missing on the way` : ""}` : `not within ${PATIENCE} s: ${JSON.stringify(await state())}`);
    return s;
  };
  /** The page as a number: whether anything on it has changed. */
  const looks = () => f.run(() => {
    let h = 0;
    const add = (v) => { h = (h * 31 + v) | 0; };
    for (const c of document.body.innerHTML) add(c.charCodeAt(0));
    for (const x of document.querySelectorAll("canvas")) if (x.width && x.height) { const small = new OffscreenCanvas(64, 40).getContext("2d"); small.drawImage(x, 0, 0, 64, 40); for (const v of small.getImageData(0, 0, 64, 40).data) add(v); }
    return h;
  });

  try {
    await f.first(watch);
    for (const [k, genre] of genres.entries()) {
      where = `${genre}/1`;
      const complaints = f.log.length;
      try {
        // What the song is, reckoned here: where its first drop lies, and in which place of the timeline.
        const { default: song } = await import(`../apps/${id}/songs/${genre}.js`), { sections, at } = perform(write(song, where));
        const drop = sections.findIndex((s, i) => i && s.heat >= 0.95), i = drop < 0 ? sections.indexOf(sections.reduce((a, b) => (b.heat > a.heat ? b : a))) : drop, { bar, bars, name } = sections[i];

        await f.viewport(1280, 800);
        await f.go(`${site}apps/${id}/?${k}#${where}`);
        const enabled = async () => { for (let n = 0; n < 250; n++) { if (await f.run(() => { const p = document.getElementById("play"); return !!p && !p.disabled; })) return true; await wait(80); } return false; };
        const ready = async () => { for (let n = 0; n < 250; n++) { if (await f.run(app.ready)) return true; await wait(80); } return false; };
        if (!check("its play control is there", await enabled())) continue;
        // (Once, the moment one can. A control that can be pressed and does nothing yet is a fault, and is pressed again.)
        if (k) { await ready(); await wait(800); }
        const plays = async () => {
          if (!await press("#play")) return false;
          if (await until((s) => s.contexts > 0, 4)) return true;
          check(k ? "a click on play is answered" : "a click on play is answered right after loading", false, "no sound was asked for within 4 s; it is clicked again once the page is ready");
          await ready(); await wait(800);
          return press("#play");
        };
        if (!await heard("it sounds after a click on play", plays)) continue;
        check("its control says that it can be paused", /pause|Ⅱ/i.test((await state()).label), (await state()).label);

        // To the drop.
        const places = app.places ? await app.places(song, where) : sections.map((s) => s.bar), many = app.all ? await f.run((all) => document.querySelectorAll(all).length, app.all) : 0;
        if (app.all) check("its timeline has a place for each part of the song", many === places.length, `${many} and ${places.length}`);
        const place = places.findLastIndex((b) => b <= bar), goes = app.slider ? () => press(app.slider, 0, 0.004 + 0.992 * ((bar + 0.3) / (at.length - 2))) : () => press(app.all, Math.min(place, many - 1));
        const from = at[Math.max(0, app.slider ? bar - 3 : places[place])] - 2400, to = at[Math.min(at.length - 1, (app.slider ? bar + 3 : bar) + bars)];
        const there = await heard(`it goes to "${name}", bar ${bar + 1}`, goes, (s) => s.frame >= from && s.frame < to);
        if (!there) continue;
        await wait(400);

        // And is left alone.
        await fresh();
        await wait(SECONDS * 1000);
        const m = await f.run(() => { const P = globalThis.__play, t = (performance.now() - P.since) / 1000; return { t, first: P.first, told: P.told, peak: P.peak, least: P.least, pictures: P.pictures / t, each: P.spent / Math.max(1, P.pictures), dearest: P.dearest, held: P.held }; });
        const lost = m.told.lost - m.first.lost, went = m.told.id === m.first.id ? (m.told.frame - m.first.frame) / RATE : NaN, worst = Math.max(0, ...m.held);
        check(`no sound is missing in ${SECONDS} s`, lost === 0 && m.told.bad === m.first.bad && went > 0.96 * m.t, `${lost} frames in ${m.told.gaps - m.first.gaps} holes, ${went.toFixed(2)} s heard in ${m.t.toFixed(2)}, at least ${(m.least / RATE).toFixed(1)} s in hand, peak ${m.peak.toFixed(2)}`);
        check("it draws", m.pictures >= FEWEST, `${m.pictures.toFixed(0)} pictures a second, ${m.each.toFixed(1)} ms each, the dearest ${m.dearest.toFixed(0)}`);
        check("it is not stuck", worst < STUCK, `${m.held.length} long tasks, ${m.held.reduce((a, b) => a + b, 0).toFixed(0)} ms together, the longest ${worst.toFixed(0)}`);
        const seen = new Set();
        for (let n = 0; n < 6; n++) { seen.add(await looks()); await wait(170); }
        check("what is on the page goes with the sound", seen.size > 2, `${seen.size} of 6 looks differ`);
        await f.picture(`${out}/${genre}.png`, 1280, 800);

        if (!k) {
          await f.picture(`${out}/phone.png`, 375, 740);
          const phone = await f.run((controls) => ({ wide: document.documentElement.scrollWidth, tall: document.documentElement.scrollHeight, out: controls.filter((c) => { const b = document.querySelector(c)?.getBoundingClientRect(); return !b?.width || b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1; }) }), ["#play", "#next", app.genres]);
          check("on a telephone nothing hangs over, and its controls are in sight", phone.wide <= 376 && !phone.out.length, JSON.stringify(phone));
          await f.viewport(1280, 800); await wait(300);
        }

        // Another song, another genre.
        const before = (await state()).hash;
        const next = await heard("the next song is heard", () => press("#next"));
        if (next) check("and its number stands in the address", next.hash !== before && next.hash.startsWith(`#${genre}/`), `${before} to ${next.hash}`);
        const other = genres[(k + 1) % genres.length];
        if (other !== genre) {
          const nth = await f.run((box, other) => [...document.querySelectorAll(`${box} a, ${box} button`)].findIndex((x) => x.textContent.trim().toLowerCase().replace(/\.js$/, "").replace(/[\s_]+/g, "-") === other), app.genres, other);
          if (check(`${other} can be chosen`, nth >= 0)) {
            const s = await heard(`${other} is heard while ${genre} plays`, () => press(`${app.genres} a, ${app.genres} button`, nth));
            if (s) check("and stands in the address", s.hash.startsWith(`#${other}`), s.hash);
          }
        }

        // Pause by the mouse, on by the space bar: while the button still has the focus, as it has for whoever just clicked it.
        await press("#play");
        const still = await until((s) => s.runs === "suspended", 3);
        if (check("a click pauses it", still, still ? "" : JSON.stringify(await state()))) {
          await wait(500);
          const a = await state(); await wait(600); const b = await state();
          check("and it stands still", a.frame === b.frame && !/pause|Ⅱ/i.test(b.label), `${b.frame - a.frame} frames; its control says "${b.label}"`);
          await f.key(" ");
          const on = await until((s) => s.runs === "running" && s.frame > b.frame, 5);
          if (check("the space bar plays it on from there", on && on.id === b.id && on.frame - b.frame < 2 * RATE, on ? `${((on.frame - b.frame) / RATE).toFixed(2)} s on` : JSON.stringify(await state()))) {
            await wait(900);
            const c = await state();
            check("       and once, not on and off again", c.runs === "running" && c.frame > on.frame, c.runs);
          }
        }
      } catch (e) { check("nothing falls over", false, e.stack.split("\n").slice(0, 4).join(" | ")); }
      finally {
        // (That a song file is not there yet is said above.)
        const own = await f.run(() => globalThis.__play?.errors ?? []).catch(() => ["the page does not answer"]), told = f.log.slice(complaints).filter((l) => /^(error|warn)/.test(l) && !missing.some((g) => l.includes(`${g}.js`))), all = [...new Set([...own, ...told])];
        check("the page has nothing to complain of", !all.length, all.slice(0, 6).join(" | ").slice(0, 1200));
      }
    }
  } finally { await f.close(); }
}

const asked = process.argv.slice(2);
for (const id of asked) if (!APPS[id]) throw new Error(`no app ${id}: there are ${Object.keys(APPS).join(", ")}`);
for (const id of asked.length ? asked : Object.keys(APPS)) await played(id).catch((e) => { failed++; console.log(`FAILS  ${id}: ${e.stack}`); });
server.close();
console.log(failed ? `\n${failed} FAIL` : "\nall holds");
process.exitCode = failed ? 1 : 0;
