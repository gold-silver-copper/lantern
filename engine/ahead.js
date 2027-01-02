// Rendering ahead of what is heard, a little at a time, straight into a port of the sound card's thread. One of these for each version that is played; several may take turns in one worker.

import { RATE } from "./bars.js";
import { Renderer } from "./render.js";
import { guessed } from "./under.js";

const CHUNK = 2400;
/**
 * Seconds rendered ahead, and those in hand before it says that it may be heard: as many as it has worked for
 * them, but no fewer than `READY` and no more than `MOST`. (A song has most to make as it begins: who is slow at it needs more in hand.)
 */
const AHEAD = 6, READY = 0.5, MOST = 2;
/** With fewer seconds than this in hand nothing is waited for any more. */
const LEAST = 0.5;
/** How often it says that it is alive, in ms, while it is at work. (Who waits for it cannot tell slow from stuck.) */
const WORD = 300;

export class Ahead {
  /** `page` is the port that hears how it goes, `fault(e)` what goes wrong. */
  constructor(page, fault) {
    Object.assign(this, { page, fault, player: null, spoke: 0, turning: false, sound: null, waits: false });
    // (A message to itself: others are heard between two chunks.)
    this.turn = new MessageChannel();
    this.turn.port1.onmessage = () => { this.turning = false; try { this.render(); } catch (e) { this.player = null; fault(e); } };
  }
  alive() { const now = performance.now(); if (now - this.spoke > WORD) { this.spoke = now; this.page.postMessage({ alive: true }); } }
  again() { if (!this.turning) { this.turning = true; this.turn.port2.postMessage(0); } }
  /** Renders a score from a frame on into a port, which says how much of it was heard. */
  begin(score, song, { begin: start, trace, before }, sound) {
    this.sound?.close();
    this.sound = sound;
    sound.onmessage = ({ data: heard }) => { this.owed -= heard; this.again(); };
    Object.assign(this, { score, owed: 0, sent: 0, work: 0, told: false, began: performance.now() });
    try {
      this.player = new Renderer(score, song, start, trace ? (t) => this.page.postMessage({ trace: t }, [t.scope.buffer, t.seen.buffer]) : null, before);
      this.again();
    } catch (e) { this.player = null; this.fault(e); }
  }
  close() { this.player = null; this.sound?.close(); this.turn.port1.close(); }
  render() {
    const { player, score, sound, page } = this;
    if (!player) return;
    this.alive();
    // (Enough in hand: time for what will be needed later.)
    if (this.owed >= AHEAD * RATE) { if (player.prepare()) this.again(); return; }
    const n = Math.min(CHUNK, score.frames - player.position), unknown = n > 0 ? player.unknown(n) : -1;
    // (How loud it is to be is found out meanwhile, and whoever does calls `again`. Before anything is heard there is time; later it is guessed rather than that it is still.)
    this.waits = unknown >= 0 && !(this.told && this.owed < LEAST * RATE);
    if (this.waits) return;
    if (unknown >= 0) guessed(score, unknown);
    // (What these need, and what is played unheard before them, is done a little at a time, with a word after each.)
    if (n > 0 && (player.due(n) ? player.prepare(true) : player.warm())) { this.again(); return; }
    if (n > 0) {
      const l = new Float32Array(n), r = new Float32Array(n), t = performance.now();
      player.fill(l, r);
      this.work += performance.now() - t;
      sound.postMessage({ l, r }, [l.buffer, r.buffer]);
      this.owed += n; this.sent += n;
      this.again();
    } else { sound.postMessage({ end: true }); this.player = null; }
    if (!this.told && (this.owed >= RATE * Math.min(MOST, Math.max(READY, (performance.now() - this.began) / 1000)) || !this.player)) { this.told = true; page.postMessage({ ready: true }); }
    if (this.sent >= 5 * RATE) { page.postMessage({ cost: (this.work * RATE) / this.sent }); this.sent = this.work = 0; }
  }
}
