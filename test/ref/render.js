// Plays a score, once, into memory: what is heard on the page and what is saved are the same samples.
// The track, the drums and the bass each have a bus. The track gives way to the strokes that stand in
// front, makes room for the bass under it, and has the room and the echo nearly to itself.

import { Biquad, Echo, Noise, Room, Svf, clamp, db, keep, on, saw, sine, soft } from "../../players/dsp.js";
import { sub808 } from "../../players/bass.js";
import { Band } from "../../players/drums.js";
import { between } from "../../players/tape.js";
import { taped } from "../../remix/breaks.js";
import { RATE } from "../../remix/file.js";
import { NOTHING, struckOf } from "../../remix/stems.js";

/** Frames worked on at a time. */
const BLOCK = 480;
/** Frames in which a piece is let in and out. It is let in before it is due, so its attack is whole, while the last one is let out: together they are always one. */
export const EDGE = 96;
/** Frames from one splice of stretched sound to the next, how far a splice may be from its place, and how far the sound may stray before there is one. */
const HOP = 1200, REACH = 600, STRAY = 240;
/** The highest a sample goes, and how loud the louder half of a remix is made (RMS) before the master presses it. */
export const CEILING = db(-1.2);
const LOUD = 0.24;
/** How the buses stand to each other, before they are weighed against each other in the first drop. */
const MIX = { source: 1.25, tape: 0.72, near: 0.72, far: 0.95, trap: 0.9, witch: 0.95, bass: 0.27, low: 0.3 };
/**
 * What keeps cuts apart (measured, test/what-blurs.js): a bass and a band that go on and on fill every hole a drum leaves.
 * `falls` is how much of a bass note is gone once it has been struck, in `within` seconds; `beats` how far the band under whoever
 * leads sinks from one eighth to the next, where it is hottest; `ring` how long an 808 does, in seconds.
 */
export const FEEL = { falls: 0.9, within: 0.07, beats: 0.9, ring: 1.6 };
/** How many dB a scene without any heat stands under the hottest. (With all of them alike a drop is no drop; records swing 7 to 14 dB, and this by itself brought 4 to 7.) */
const ARC = 9;
/** What is wanted there: the track against the drums as an ear has them (over 200 Hz), and the bass against all of the drums. */
export const WANTED = { source: db(0.5), bass: db(-4), low: db(-1) };

// ---- Pieces of sound ----

/** A piece of a recording, `n` frames from now, and `EDGE` more before them to be let in. `strokes` is what of it is struck, and `tone` how much of that is left out. */
class Piece {
  constructor({ l, r }, e, strokes, tone, gain) {
    const pan = e.pan ?? 0, back = e.rev ? -1 : 1;
    Object.assign(this, { l, r, n: e.n, i: -EDGE, step: back * e.rate, p: e.src - EDGE * back * e.rate, q: 0, mix: 1, bends: e.glide ? e.glide ** (1 / e.n) : 1 });
    this.strokes = strokes; this.tone = Math.min(1, tone); this.near = strokes.near(-1);
    this.gl = gain * e.gain * Math.min(1, 1 - pan); this.gr = gain * e.gain * Math.min(1, 1 + pan);
    this.room = e.room ?? 0; this.echo = e.echo ?? 0; this.crush = e.crush ?? 1; this.voice = e.voice ?? "all"; this.pulse = e.pulse ?? 0; this.sinks = FEEL.beats * (e.sinks ?? 0);
  }
  /** Asked before each splice there could be. */
  turn() {}
  /** Adds itself, and what the room and the echo hear of it. Whether there is more. */
  run([L, R], [rl, rr], [el, er], from, to) {
    const { l, r, n, tone, gl, gr, room, echo, bends, crush, voice, pulse, sinks } = this, deep = tone || voice !== "all", last = l.length - 3;
    let { i, p, step } = this;
    const read = (x, struck, place) => {
      // (Crushed, only every so many samples is one, and it is held.)
      const at = crush > 1 ? Math.floor(place / crush) * crush : place;
      const k = Math.floor(at), t = at - k;
      if (k < 1 || k > last) return 0;
      let y = voice === "lead" ? 0 : between(x, k, t);
      if (deep) {
        let { near } = this, j = k - near.from;
        if (j < 1 || j > near.size - 3) { near = this.near = this.strokes.near(k); j = k - near.from; }
        if (j >= 1 && j <= near.size - 3) {
          const sung = struck === "l" ? near.vl : near.vr, { grain } = near;
          if (voice === "lead") return grain * between(sung, j, t);
          if (tone) y -= tone * grain * between(near[struck], j, t);
          if (voice === "bed") y -= grain * between(sung, j, t);
        }
      }
      return y;
    };
    for (let o = from; o < to && i < n; o++, i++) {
      if (i >= 0 && i % HOP === 0) { this.p = p; this.turn(i); p = this.p; }
      let u = read(l, "l", p), v = r === l ? u : read(r, "r", p);
      if (this.mix < 1) {
        const m = 0.5 - 0.5 * Math.cos(Math.PI * this.mix), a = read(l, "l", this.q), b = r === l ? a : read(r, "r", this.q);
        u = a + (u - a) * m; v = b + (v - b) * m;
        this.q += step; this.mix += 1 / HOP;
      }
      const g = i < 0 ? 1 + i / EDGE : i > n - EDGE ? (n - i) / EDGE : 1;
      // (It sinks through each eighth and is back a moment before the next.)
      if (sinks && i >= 0) { const x = (i % pulse) / pulse, much = 1 - sinks * Math.min(1, x * 1.6) * Math.min(1, ((1 - x) * pulse) / EDGE); u *= much; v *= much; }
      u *= g * gl; v *= g * gr;
      L[o] += u; R[o] += v;
      if (room) { rl[o] += u * room; rr[o] += v * room; }
      if (echo) { el[o] += u * echo; er[o] += v * echo; }
      p += step;
      if (i >= 0 && bends !== 1) step *= bends;
    }
    this.i = i; this.p = p; this.step = step;
    return i < n;
  }
}

/**
 * A piece that keeps the time of the track's own beats while its pitch is what its `rate` makes of it: it is
 * read straight on, and where it has strayed from its beat it is spliced to a place near there that looks the
 * same. Where rate and time agree there is no splice at all.
 */
class Flow extends Piece {
  constructor(track, e, strokes, tone, gain, heard) {
    super(track, { ...e, src: heard.at(heard.within(e.from)) }, strokes, tone, gain);
    this.heard = heard; this.from = e.from; this.pace = e.pace;
  }
  turn(i) {
    const { heard, l, step } = this, want = heard.at(heard.within(this.from + i * this.pace));
    if (Math.abs(this.p - want) < STRAY || this.mix < 1 - 1e-6) return;
    const here = Math.floor(this.p), long = Math.min(HOP * step, l.length - here - 1);
    // How much it is like what would have come: the nearest in shape, wherever it is louder.
    const like = (at, by) => {
      let [x, y] = [0, 1e-9];
      for (let j = 0; j < long; j += by) { const a = l[here + j] ?? 0, b = l[at + j] ?? 0; x += a * b; y += b * b; }
      return x / Math.sqrt(y);
    };
    const middle = Math.round(want);
    // (Where nothing is more like it than its own place, as in silence, it is that place.)
    let [best, top] = [middle, like(middle, 5)];
    for (let d = -REACH; d <= REACH; d += 6) { const x = like(middle + d, 5); if (x > top) { top = x; best = middle + d; } }
    const about = best;
    top = like(about, 2);
    for (let d = -6; d <= 6; d++) { const x = like(about + d, 2); if (x > top) { top = x; best = about + d; } }
    this.q = this.p; this.p = best; this.mix = 0;
  }
}

/**
 * The bass: a sine pushed until it has an edge that small loudspeakers can play. Where it is hot it has teeth (`bite`, 0 to 1):
 * two saws an octave up that are not quite in tune, so that they grind against each other, under a filter that opens and shuts.
 */
class Low {
  constructor({ n, hz, gain, bite = 0 }) { Object.assign(this, { n, gain, bite, i: 0, turn: 0, by: hz / RATE, a: 0, b: 0.37, lids: [new Svf(RATE, 300, 1.6), new Svf(RATE, 300, 1.6)] }); }
  run(L, R, from, to) {
    const { n, gain, by, bite, lids } = this, out = 0.014 * RATE;
    let { i, turn } = this;
    for (let o = from; o < to && i < n + out; o++, i++) {
      const g = gain * Math.min(1, i / 192) * (i > n ? 1 - (i - n) / out : 1) * (1 - FEEL.falls * (1 - Math.exp(-i / (FEEL.within * RATE))));
      // (It begins a little sharp, as a string does that is struck.)
      turn += by * (1 + 0.6 * Math.exp(-i / 500));
      const y = soft(1.9 * sine(turn) + 0.35 * sine(2 * turn)) * g;
      L[o] += y; R[o] += y;
      if (!bite) continue;
      if (i % 32 === 0) { const f = 220 + 1500 * bite * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (0.33 * RATE))); lids[0].set(f, 1.6); lids[1].set(1.13 * f, 1.6); }
      const s = 2 * by, p = saw(this.a, s * 0.993), q = saw(this.b, s * 1.007);
      this.a = on(this.a, s * 0.993); this.b = on(this.b, s * 1.007);
      L[o] += soft(2.2 * lids[0].run(p + 0.6 * q)) * 0.36 * bite * g; R[o] += soft(2.2 * lids[1].run(q + 0.6 * p)) * 0.36 * bite * g;
    }
    this.i = i; this.turn = turn - Math.floor(turn);
    return i < n + out;
  }
}

// ---- The desk ----

/** How far a filter is open: a line in pitch over so many frames, or where it stands. */
const swept = (sweeps, f, bus, what, stands) => { const w = sweeps.find((w) => w.bus === bus && w[what] && f >= w.f && f < w.f + w.n); return w ? w[what][0] * (w[what][1] / w[what][0]) ** ((f - w.f) / w.n) : stands; };
class Filters {
  constructor(high, low) { this.at = [high, low]; this.of = [0, 1].map(() => [new Svf(RATE, high), new Svf(RATE, low)]); }
  run(sides, high, low) {
    const { at, of } = this;
    // (It moves there in a few hundredths of a second, and never jumps.)
    at[0] *= (high / at[0]) ** 0.3; at[1] *= (low / at[1]) ** 0.3;
    sides.forEach((x, s) => { const [h, l] = of[s]; h.set(at[0]); l.set(at[1]); for (let i = 0; i < BLOCK; i++) { h.run(x[i]); x[i] = l.run(h.high); } });
  }
}
/** Beside a bus as it is, the same squeezed flat: what is soft comes up, what is hard keeps its point. */
class Press {
  constructor(much) { this.much = much; this.held = 0; this.up = keep(0.0015, RATE); this.down = keep(0.09, RATE); }
  run([L, R]) {
    const { much, up, down } = this;
    for (let i = 0; i < BLOCK; i++) {
      const x = Math.max(Math.abs(L[i]), Math.abs(R[i]));
      this.held = x + (this.held - x) * (x > this.held ? up : down);
      const g = 0.42 / (0.12 + this.held);
      L[i] = L[i] * (1 - 0.35 * much) + soft(L[i] * g * 1.3) * 0.5 * much; R[i] = R[i] * (1 - 0.35 * much) + soft(R[i] * g * 1.3) * 0.5 * much;
    }
    if (this.held < 1e-9) this.held = 0;
  }
}

/** Stretches of the track a score asks to be rid of its strokes. */
export function* asked(score, heard) {
  for (const w of score.words) if (w.tone || w.voice) {
    if (w.kind === "chop") { yield [w.src, w.src + (w.rev ? -1 : 1) * w.n * w.rate]; continue; }
    for (let i = 0; i < w.n; i += 6000) { const a = heard.at(heard.within(w.from + i * w.pace)); yield [a, a + 9000]; }
  }
}

/** A player who has his notes before him: `inst` is told of each at its frame, and plays on till the next. */
class Chair {
  constructor(inst, events, gain) { Object.assign(this, { inst, events, gain, next: 0 }); }
  /** A block of his, added to a bus. `own` is a pair to play into. */
  run(at, [L, R], own) {
    const { inst, events, gain } = this, [l, r] = own;
    l.fill(0); r.fill(0);
    let from = 0;
    for (let e; (e = events[this.next]) && e.f < at + BLOCK; this.next++) { const to = Math.max(from, e.f - at); if (to > from) inst.run(l, r, from, to); inst.note(e); from = to; }
    if (from < BLOCK) inst.run(l, r, from, BLOCK);
    for (let i = 0; i < BLOCK; i++) { L[i] += l[i] * gain; R[i] += r[i] * gain; }
  }
}

/** Voices that are heard now, taken from a list in order of time. */
class Seat {
  constructor(events, make) { this.events = events; this.make = make; this.next = 0; this.now = []; }
  run(at, play) {
    for (let e; (e = this.events[this.next]) && e.f < at + BLOCK; this.next++) this.now.push({ voice: this.make(e), f: e.f });
    let kept = 0;
    for (const v of this.now) { const from = Math.max(0, v.f - at); if (play(v.voice, from)) this.now[kept++] = v; }
    this.now.length = kept;
  }
}

/** So many frames of a score from one of its scenes on, as a score of its own. */
function excerpt(score, scene, n) {
  const from = (all) => all.filter((e) => e.f >= scene.f && e.f < scene.f + n).map((e) => ({ ...e, f: e.f - scene.f }));
  return { ...score, frames: n, scenes: [{ ...scene, f: 0, n }], sweeps: [], words: from(score.words), cuts: from(score.cuts), strokes: from(score.strokes), notes: from(score.notes), lows: from(score.lows) };
}

/**
 * A score as sound: `{ l, r, meters }`, the meters being the RMS of each bus in each scene (and, for the
 * track and the drums, `clear`: of what is over 200 Hz). `only` leaves out all buses but those named.
 */
export function* render(score, heard, track, { only = ["source", "drums", "bass"], kept } = {}) {
  const strokes = only.includes("source") ? yield* within(struckOf(track, [...asked(score, heard)], heard, kept), 0, 0.3) : NOTHING;
  // (A track that is all strokes keeps them: there would be nothing left of it.)
  // (What a net has told apart can be left out altogether; what was guessed at, not without a hole.)
  const spare = (strokes.clean ? 1.5 : 1) * (1 - clamp((strokes.share - 0.35) / 0.4, 0, 0.85)), tapes = [];
  for (const [i, loop] of score.loops.entries()) tapes.push(yield* within(taped(loop), 0.3 + (0.06 * i) / score.loops.length, 0.3 + (0.06 * (i + 1)) / score.loops.length));

  // Tracks differ, and so do breaks: eight bars of the first drop are played unheard, to see who is in whose way.
  const all = { heard, track, strokes, spare, tapes, only }, drop = score.scenes.find((s) => s.name === "hook"), trims = { source: 1, bass: 1, low: {} }, usual = { ...trims };
  const tried = (scene) => mixed(excerpt(score, scene, Math.min(scene.n, Math.round(128 * score.step))), { ...all, trims: usual }), { meters: [m] } = yield* within(tried(drop), 0.36, 0.38);
  if (m.clear.source && m.clear.drums) trims.source = clamp((WANTED.source * m.clear.drums) / m.clear.source, 0.5, 2.5);
  // (Some songs live under 60 Hz. Of those the remix does too: as much as they have more than six dB under all of it, its own lows are the louder.)
  const heavy = db(clamp(heard.deep + 6, 0, 4.5));
  // The bass and the 808 likewise, each in the first scene that is his.
  for (const [i, [bus, events, names, kind]] of [["bass", score.notes, [/hook/, /other|all/, /./]], ...["trap", "witch", "drop"].map((kind) => ["low", score.lows, [kind === "drop" ? /hook|other|verse|all/ : RegExp(kind)], kind])].entries()) {
    const inside = (e, s) => e.f >= s.f && e.f < s.f + Math.min(s.n, 128 * score.step), scene = names.map((name) => score.scenes.find((s) => name.test(s.name) && events.some((e) => inside(e, s)))).find(Boolean);
    if (!scene) continue;
    // (How loud he is while he speaks: not over the bars he only listens to.)
    const speaks = events.filter((e) => inside(e, scene)).reduce((n, e) => n + e.n, 0) / Math.min(scene.n, 128 * score.step);
    const { meters: [own] } = scene === drop ? { meters: [m] } : yield* within(tried(scene), 0.38 + 0.01 * i, 0.39 + 0.01 * i);
    const much = own[bus] && own.drums ? clamp((WANTED[bus] * own.drums * Math.sqrt(clamp(speaks, 0.02, 1))) / own[bus], 0.15, 3) : 1;
    // (Long notes and short ones, over a break or over a clap: the 808 is another in each kind of scene.)
    if (kind) trims.low[kind] = much * heavy; else trims[bus] = much * heavy;
  }
  const { L, R, meters } = yield* within(mixed(score, { ...all, trims }), 0.42, 0.86), frames = score.frames + EDGE;
  // (A song of today is brighter than a break and what is left of it: the remix is made nearly as bright as it was, if it was the brighter.)
  const lift = clamp(0.8 * (brightness(track.l, track.r) - brightness(L, R)), 0, 6);
  yield* within(mastered(L, R, lift), 0.86, 1);
  return { lift, l: L.subarray(EDGE, frames), r: R.subarray(EDGE, frames), meters };
}

/** All buses together, before the master: `{ L, R, meters }`. */
function* mixed(score, { heard, track, strokes, spare, tapes, only, trims }) {
  // Everything is `EDGE` late, so that there is time to let in what begins at once.
  const frames = score.frames + EDGE, blocks = Math.ceil(frames / BLOCK), L = new Float32Array(blocks * BLOCK), R = new Float32Array(blocks * BLOCK);
  const pairs = () => [new Float32Array(BLOCK), new Float32Array(BLOCK)], [source, sung, tape, front, bass, low, room, echo, wet] = Array.from({ length: 9 }, pairs);
  const says = new Seat(score.words, (e) => (e.kind === "flow" ? new Flow(track, e, strokes, (e.tone ?? 0) * spare, MIX.source * trims.source, heard) : new Piece(track, e, strokes, (e.tone ?? 0) * spare, MIX.source * trims.source)));
  const cuts = new Seat(score.cuts, (e) => { const { step, sides: [l, r] } = tapes[e.tape], fast = (step / score.step) * e.rate, src = e.cell * step; return new Piece({ l, r }, { ...e, rate: fast, src: e.rev ? src + e.n * fast : src }, NOTHING, 0, MIX.tape); });
  const lows = new Seat(score.notes.map((e) => ({ ...e, f: e.f + EDGE })), (e) => new Low({ ...e, gain: e.gain * MIX.bass * trims.bass }));
  const late = (events) => events.map((e) => ({ ...e, f: e.f + EDGE }));
  const kits = ["near", "far", "trap", "witch"].map((kit) => new Chair(new Band(score[kit], RATE), late(score.strokes.filter((e) => e.kit === kit)), MIX[kit]));
  const sat = (player, events, gain) => new Chair(player.make({ rate: RATE, bpm: score.tempo }), late(events), gain * db(player.trim)), deep808 = sat(sub808({ glide: 0.07, ring: FEEL.ring, drive: 2.6 }), score.lows, MIX.low), hall = pairs();
  const [lids, sungLids, drumLids] = [new Filters(40, 20000), new Filters(40, 20000), new Filters(25, 20000)], press = new Press(0.4), rooms = new Room(RATE, 2, 0.42, 1.1), echoes = new Echo(RATE, (3 * score.step) / RATE, 0.45);
  const down = keep(0.002, RATE), up = keep(0.09, RATE), meters = score.scenes.map(({ name, f, n }) => ({ name, f, n, source: 0, drums: 0, bass: 0, low: 0, clear: { source: 0, drums: 0 } })), ears = Array.from({ length: 4 }, () => new Svf(RATE, 200));
  let [follow, away, under, stands] = [0, 0, 1, 1], s = 0;
  for (let b = 0; b < blocks; b++) {
    const at = b * BLOCK;
    while (score.scenes[s + 1]?.f <= at) s++;
    const scene = score.scenes[s], meter = meters[s], mute = (name) => !only.includes(name);
    for (const bus of [source, sung, tape, front, bass, low, room, echo, wet]) { bus[0].fill(0); bus[1].fill(0); }
    says.run(at, (v, from) => v.run(v.voice === "lead" ? sung : source, room, echo, from, BLOCK));
    cuts.run(at, (v, from) => v.run(tape, room, echo, from, BLOCK));
    lows.run(at, (v, from) => v.run(...bass, from, BLOCK));
    for (const kit of kits) kit.run(at, front, hall);
    deep808.run(at, low, hall);
    const open = [swept(score.sweeps, at, "source", "high", scene.floor), swept(score.sweeps, at, "source", "low", 20000)];
    lids.run(source, ...open); sungLids.run(sung, ...open);
    for (let i = 0; i < BLOCK; i++) { tape[0][i] += front[0][i]; tape[1][i] += front[1][i]; }
    drumLids.run(tape, swept(score.sweeps, at, "drums", "high", 25), swept(score.sweeps, at, "drums", "low", 20000));
    // (The hotter, the flatter the drums are pressed.)
    press.much += (0.3 + 0.35 * scene.heat - press.much) * 0.05;
    press.run(tape);
    const lifted = trims.low[/trap|witch/.exec(scene.name)?.[0] ?? "drop"] ?? 1;
    if (!b) under = lifted;
    echoes.run(...echo, ...wet, 0, BLOCK);
    for (let i = 0; i < BLOCK; i++) {
      const x = Math.min(1, 1.4 * Math.max(Math.abs(front[0][i]), Math.abs(front[1][i])));
      follow = x + (follow - x) * (x > follow ? down : up);
      away += (scene.duck - away) * 0.001;
      // (Who leads hardly gives way.)
      const g = 1 - away * follow, lead = 1 - 0.35 * away * follow, h = 1 - 0.6 * follow;
      const [a, c] = [source[0][i] * g + sung[0][i] * lead, source[1][i] * g + sung[1][i] * lead], [d, e] = [tape[0][i], tape[1][i]], floor = bass[0][i] * h, deep = bass[1][i] * h;
      // (The 808 gives way to the very point of the kick only.)
      under += (lifted - under) * 0.0004;
      const z = under * (1 - 0.3 * follow), [ll, lr] = [low[0][i] * z, low[1][i] * z];
      meter.source += a * a + c * c; meter.drums += d * d + e * e; meter.bass += floor * floor + deep * deep; meter.low += ll * ll + lr * lr;
      ears[0].run(a); ears[1].run(c); ears[2].run(d); ears[3].run(e);
      meter.clear.source += ears[0].high ** 2 + ears[1].high ** 2; meter.clear.drums += ears[2].high ** 2 + ears[3].high ** 2;
      if (!mute("source")) { L[at + i] += a + wet[0][i]; R[at + i] += c + wet[1][i]; room[0][i] += 0.3 * wet[0][i]; room[1][i] += 0.3 * wet[1][i]; }
      if (!mute("drums")) { L[at + i] += d; R[at + i] += e; }
      if (!mute("bass")) { L[at + i] += floor + ll; R[at + i] += deep + lr; }
    }
    if (!mute("source")) { wet[0].fill(0); wet[1].fill(0); rooms.run(...room, ...wet, 0, BLOCK); for (let i = 0; i < BLOCK; i++) { L[at + i] += wet[0][i]; R[at + i] += wet[1][i]; } }
    // (It steps up at once, and goes down as a hand on a fader does.)
    const wants = db(ARC * (scene.heat - 1)), was = b ? stands : wants;
    stands = wants > was ? was + (wants - was) * 0.6 : was + (wants - was) * 0.08;
    for (let i = 0; i < BLOCK; i++) { const g = was + ((stands - was) * i) / BLOCK; L[at + i] *= g; R[at + i] *= g; }
    if (b % 50 === 0) yield b / blocks;
  }
  const root = (all, n) => { for (const bus of Object.keys(all)) if (["source", "drums", "bass", "low"].includes(bus)) all[bus] = Math.sqrt(all[bus] / (2 * n)); };
  for (const m of meters) { root(m, m.n); root(m.clear, m.n); }
  return { L, R, meters };
}
/** Another's way, as a part of one's own. */
export function* within(work, from, to) { for (let step; ; ) { step = work.next(); if (step.done) return step.value; yield from + (to - from) * clamp(step.value ?? 0, 0, 1); } }

// ---- The master ----

/** RMS of the louder half of it, in pieces of 0.4 s. */
export function loudness(l, r) {
  const n = 19200, all = [];
  for (let at = 0; at + n <= l.length; at += n) { let e = 0; for (let i = at; i < at + n; i++) e += l[i] * l[i] + r[i] * r[i]; all.push(e / (2 * n)); }
  all.sort((a, b) => b - a);
  const loud = all.slice(0, Math.max(1, all.length >> 1));
  return Math.sqrt(loud.reduce((a, b) => a + b, 0) / loud.length) || 0;
}

/** How bright a sound is: what lies over 5 kHz against what lies from 300 Hz to there, in dB. (A quarter of it is looked at.) */
export function brightness(l, r) {
  const over = new Biquad(RATE, "high", 5000), under = new Biquad(RATE, "low", 5000), floor = new Biquad(RATE, "high", 300);
  let [top, mid] = [1e-9, 1e-9];
  for (let at = 0; at + 4800 <= l.length; at += 19200) for (let i = at; i < at + 4800; i++) { const x = l[i] + r[i]; top += over.run(x) ** 2; mid += floor.run(under.run(x)) ** 2; }
  return 10 * Math.log10(top / mid);
}

/** What is done to the whole, in place: `lift` dB more over 5 kHz, as loud as every other remix, a glue, a soft edge, and a limiter that looks ahead. The end is let go. */
export function* mastered(L, R, lift = 0) {
  const n = L.length, gain = LOUD / Math.max(1e-4, loudness(L, R)), ahead = 144, back = keep(0.07, RATE), ease = keep(0.0007, RATE), rise = keep(0.012, RATE), fall = keep(0.16, RATE);
  const lows = [new Svf(RATE, 26), new Svf(RATE, 26)], narrow = new Biquad(RATE, "high", 110, Math.SQRT1_2), shelves = [new Biquad(RATE, "shelf", 5000, 0.7, lift), new Biquad(RATE, "shelf", 5000, 0.7, lift)], past = new Float64Array(6), [l, r] = [new Float32Array(ahead), new Float32Array(ahead)];
  let [level, limit, now, held] = [0, 1, 1, 0];
  // (What lies half way between two samples can be higher than both.)
  const half = (x, at) => { const y = Math.abs(0.5625 * (past[at + 1] + past[at + 2]) - 0.0625 * (past[at] + x)) * 1.03; past[at] = past[at + 1]; past[at + 1] = past[at + 2]; past[at + 2] = x; return y; };
  for (let i = 0; i < n + ahead; i++) {
    const x = i < n ? L[i] * gain : 0, y = i < n ? R[i] * gain : 0, mid = 0.5 * (x + y), side = narrow.run(0.5 * (x - y));
    lows[0].run(mid + side); lows[1].run(mid - side);
    let [a, b] = [shelves[0].run(lows[0].high), shelves[1].run(lows[1].high)];
    const top = Math.max(Math.abs(a), Math.abs(b));
    level = top + (level - top) * (top > level ? rise : fall);
    const glue = level > 0.4 ? (level / 0.4) ** -0.35 : 1;
    a = 1.25 * soft(a * glue * 0.95); b = 1.25 * soft(b * glue * 0.95);
    const high = Math.max(Math.abs(a), Math.abs(b), half(a, 0), half(b, 3)), want = high > CEILING ? CEILING / high : 1;
    if (want < limit) { limit = want; held = ahead; } else if (held > 0) held--; else limit = 1 + (limit - 1) * back;
    now = limit + (now - limit) * ease;
    const at = i % ahead;
    if (i >= ahead) { const to = i - ahead, out = Math.min(1, (n - to) / (0.5 * RATE)); L[to] = clamp(l[at] * now, -CEILING, CEILING) * out; R[to] = clamp(r[at] * now, -CEILING, CEILING) * out; }
    l[at] = a; r[at] = b;
    if (i % 48000 === 0) yield i / n;
  }
}

/** A WAV of it, 16 bits. (A grain of noise smaller than its smallest step keeps what is soft from turning harsh.) */
export function wavOf(l, r) {
  const n = l.length, out = new DataView(new ArrayBuffer(44 + n * 4)), text = (at, s) => [...s].forEach((c, i) => out.setUint8(at + i, c.charCodeAt(0))), grain = new Noise(5);
  text(0, "RIFF"); out.setUint32(4, 36 + n * 4, true); text(8, "WAVEfmt "); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
  out.setUint32(24, RATE, true); out.setUint32(28, RATE * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); text(36, "data"); out.setUint32(40, n * 4, true);
  const put = (at, x) => out.setInt16(at, Math.round(clamp(x, -1, 1) * 32766 + 0.5 * (grain.next() + grain.next())), true);
  for (let i = 0; i < n; i++) { put(44 + 4 * i, l[i]); put(46 + 4 * i, r[i]); }
  return out.buffer;
}
