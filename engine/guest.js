// Who plays what stands round somebody's own song: he has the song, and is told a score as plain numbers. No text ever comes here. And he writes it into a file when he is asked.

import { staged } from "../ghost/song.js";
import { Ahead } from "./ahead.js";
import { loudness, lowering, weighing } from "./balance.js";
import { RATE } from "./bars.js";
import { Renderer } from "./render.js";
import { wav } from "./wav.js";

/** The songs by their numbers, who is played just now, and how she stands against the others in each remix: what is typed into one does not move her, and nor does her voice when it comes. */
const songs = new Map(), runs = new Map(), balances = new Map();
/** Seconds that whoever is heard has in hand before anything else is worked at. */
const FIRST = 3;
const playing = () => [...runs.values()].some(({ ahead }) => ahead.player && !ahead.waits && ahead.owed < FIRST * RATE);
/** Lets others have their turn, and those who are heard as many as they need. (A message to itself is the quickest way, but one after another they leave no room for a clock: so every so many ms it is one of those.) */
const ROOM = 30, { port1: turns, port2: turn } = new MessageChannel(), waits = [];
let roomy = 0;
turns.onmessage = () => waits.shift()();
async function between() {
  do {
    const late = performance.now() - roomy > ROOM;
    await new Promise((done) => { if (playing()) setTimeout(done, 20); else if (late) setTimeout(done, 0); else { waits.push(done); turn.postMessage(0); } });
    if (late) roomy = performance.now();
  } while (playing());
}
/**
 * How a remix is balanced, for `run`: weighed once, between what is played, and not to its end if everybody who asked for it has gone (nothing then). `comes` is there as soon as it may begin; how loud each section is to be
 * is found out on the way, from where it is heard on, and `all` is when that is known of each.
 */
function weighed(id, run, score, tape, want) {
  const known = balances.get(id); if (known) { known.asked.add(run); return known; }
  const one = { asked: new Set([run]) }, here = () => [...one.asked].filter((x) => !x.gone);
  balances.set(id, one);
  const through = async (work) => {
    for (;;) {
      const { done, value } = work.next(); if (done) return value;
      for (const x of here()) { x.alive(); if (value) x.ahead?.again(); }
      await between();
      if (!here().length) { if (balances.get(id) === one) balances.delete(id); return null; }
    }
  };
  one.comes = through(weighing(score, tape, want));
  one.all = one.comes.then((balance) => balance && through(lowering(score, balance.under, loudness(score, tape, balance), () => Math.max(0, ...here().map((x) => x.ahead?.player?.position ?? x.start ?? 0)))).then(() => balance));
  one.all.catch((e) => { balances.delete(id); for (const x of here()) x.fault?.(e); });
  return one;
}
// A running machine holds a fixed horizon. Further writes are beyond it.
async function stand({ score, song, want, key, until, final, live }, run, whole = false) {
  const record = songs.get(song);
  if (!record) throw new Error("that song is not here any more");
  // (A take that was begun before the stems were there keeps its clock, its tuning and its loudness.)
  const { gains, beats, first, tuning, hits } = record.first, tape = final ? live ? { ...record.full, ...record.full.live, gains, beats, first, tuning, hits } : record.full : until ? { ...record.first, net: record.net, until } : record.first;
  if (!tape) throw new Error("the voice is not ready");
  const one = weighed(`${song}/${key}/${final && !live ? "whole" : "live"}`, run, score, tape, want), balance = await (whole ? one.all : one.comes);
  return balance && staged(score, tape, balance);
}

const DOES = {
  song({ id, tape }) {
    if (tape.a) songs.set(id, { first: tape });
    else {
      const record = songs.get(id);
      record.full = { ...tape, a: record.first.a };
    }
  },
  stretch({ id, from, rows, sings }) {
    const record = songs.get(id), { a } = record.first;
    const pair = () => a.map((x) => new Int16Array(x.length));
    const net = record.net ??= { a, v: pair(), d: pair() };
    for (const [i, x] of rows.entries()) {
      const side = i % 2;
      (i < 2 ? net.v : net.d)[side].set(i < 2 && !sings ? record.first.v[side].subarray(from, from+x.length) : x, from);
    }
  },
  forget({ id }) { songs.delete(id); for (const key of balances.keys()) if (key.startsWith(`${id}/`)) balances.delete(key); },
  /** A version: it speaks by a port of its own, as engine/worker.js does. */
  open(what, [page]) {
    const fault = (e) => page.postMessage({ fault: String(e?.message ?? e), line: null }), ahead = new Ahead(page, fault), run = { ahead, fault, gone: false, start: 0, alive: () => ahead.alive() };
    runs.set(what.id, run);
    // (Asked again while it is weighed, it begins as it was asked last.)
    let asked = 0;
    page.onmessage = async ({ data, ports: [sound] }) => { const mine = ++asked; run.start = data.begin; try { const it = await stand(what, run); if (it && mine === asked && !run.gone) ahead.begin(...it, data, sound); else sound.close(); } catch (e) { if (!run.gone) fault(e); } };
  },
  close({ id }) { const run = runs.get(id); if (!run) return; run.gone = true; run.ahead.close(); runs.delete(id); },
  async save(what, [page]) {
    try {
      const [score, song] = await stand(what, { gone: false, alive() {} }, true), player = new Renderer(score, song), chunks = [], { frames } = score;
      while (player.position < frames) {
        const n = Math.min(RATE / 2, frames - player.position), l = new Float32Array(n), r = new Float32Array(n);
        player.fill(l, r); chunks.push([l, r]); page.postMessage({ part: player.position / frames });
        // (Whoever is heard meanwhile comes first.)
        await between();
      }
      const file = wav(chunks, RATE); page.postMessage({ file }, [file]);
    } catch (e) { page.postMessage({ fault: String(e?.message ?? e) }); }
  },
};
addEventListener("message", ({ data, ports }) => { DOES[data.does]?.(data, ports); });
