// Basses, each one line at a time: the 808, the wobble and its growls, the reese.

import { Clock, HOLE, Half, KNOBS, Svf, asks, bent, blep, chosen, clamp, hz, keep, leans, on, player, saw, sine, soft } from "./dsp.js";

/** How far over its pitch a loud 808 begins: some 20 cents. */
const SIGH = 0.012;

/**
 * The 808: one long sine, driven until a telephone can hear it. A note marked
 * `~` slides into the next, which is not struck again.
 */
export const sub808 = ({ drive = 2.2, ring = 1.1, glide = 0.06, grit = 1, ...strip } = {}) => player(({ rate }) => {
  let [turns, f, to, amp, level, left, t, bend, tied] = [0, 50, 50, 0, 0, 0, 1, null, false];
  const move = keep(glide, rate), leak = keep(0.07, rate);
  let sigh = 0;
  const [fade, die] = [keep(0.014, rate), keep(ring, rate)];
  const high = new Svf(rate, 105, 0.8), low = new Svf(rate, 1900, 0.6), seen = { pitch: 0 };
  let [tick, long, how, push] = [0, 1, {}, drive];
  return {
    seen,
    note(e) {
      const target = hz(e.midi);
      // (A note that ends just now is not over yet: the next is slid into. Only after a hole is it struck.)
      if (!tied || left < -HOLE * rate) { f = target; level = e.vel; t = 0; sigh = SIGH; if (amp < 0.02) turns = 0; }
      to = target; left = long = e.n; tied = !!e.slide; how = e.how ?? {};
      bend = e.bend ? { from: target, to: target * 2 ** (e.bend / 12), n: e.n, i: 0 } : null;
    },
    run(L, R, from, end) {
      if (left <= 0 && amp < 1e-5) return;
      for (let i = from; i < end; i++) {
        if (bend) {
          const x = clamp((bend.i++ / bend.n - 0.2) / 0.55, 0, 1);
          to = bend.from + (bend.to - bend.from) * x * x * (3 - 2 * x);
        }
        f = to + (f - to) * move;
        if (!(t & 31)) {
          // The envelope closes the driven branch as it dies. The sub stays out of that sweep.
          const x = 1 - left / long;
          low.set((650 + 1800 * amp) * 2 ** (2 * asks(how.open, x)), 0.6);
          push = drive * 2 ** (1.3 * asks(how.grit, x));
        }
        const s = t++ / rate;
        // As the circuit has it: over an octave up for some 6 ms, not a slide; and its pitch
        // sinks with its strength, a sigh (Werner, Abel & Smith, DAFx 2014, on the TR-808).
        const up = s < 0.0055 ? 1.35 : 1.35 * Math.exp(-(s - 0.0055) / 0.0022);
        // The transistor stops leaking even when the note is held (bridged in drums-machine.js).
        turns += (f * (1 + up + sigh * amp * amp)) / rate;
        sigh *= leak;
        if (turns > 1) turns -= 1;
        level *= die;
        const want = left-- > 0 ? level : 0;
        amp = want + (amp - want) * (want > amp ? 0.98 : fade);
        const x = sine(turns);
        // Its floor stays a sine; beside it the same sine torn, without its bottom.
        const y = torn((x + 0.3 * x * x) * push * (0.4 + 0.6 * amp) * 1.8, 0.35);
        high.run(y); low.run(high.high);
        // (The pulse that strikes it lasts 1 ms, and some of it is heard.)
        if (s < 0.004) tick += ((s < 0.001 ? level : 0) - tick) * 0.35; else tick = 0;
        const z = (soft(x * 1.35) * 0.82 + low.low * grit) * amp + tick * 0.45;
        L[i] += z; R[i] += z;
      }
      seen.pitch = 69 + 12 * Math.log2(f / 440);
    },
  };
}, { octave: 1, level: -3, ...strip }, KNOBS.line);

/**
 * What a wobble is made of: how much of it is pushed sine (`fm`) or saw, how far
 * and how rough the push, the mouth's filter shut and open, the drive and how
 * much of that folds over, the vowel shut and open, and the filter that closes
 * on it all. (`octave`: over its sub. Under some 70 Hz a buzz is no note any more, but puffs.)
 */
const WUBS = {
  // Round and low: the filter does the talking.
  deep: { fm: 0.1, ratio: 1, back: 0, push: [0, 0.8], cut: [95, 1500], res: 1.9, drive: 1.8, fold: 0, talk: 0.15, vowel: [[320, 520], [760, 1100]], shut: [140, 3200], ring: 1, octave: 1, apart: 9, open: 0.6 },
  // A wub as one hums it.
  wub: { fm: 0.05, ratio: 1, back: 0, push: [0, 1], cut: [130, 4200], res: 2.3, drive: 2.6, fold: 0.05, talk: 0.45, vowel: [[320, 740], [780, 1300]], shut: [140, 9000], ring: 1.4, octave: 1, apart: 14, open: 0.9 },
  // It says "yoi": the second resonance runs up while the first stays.
  yoi: { fm: 0.45, ratio: 1, back: 0.6, push: [0.5, 3], cut: [220, 5600], res: 1.6, drive: 3, fold: 0.22, talk: 1.15, vowel: [[330, 560], [700, 2150]], shut: [170, 9000], ring: 1.6, octave: 1, apart: 13, open: 1.2 },
  // Throat and metal.
  growl: { fm: 0.68, ratio: 1, back: 0.95, push: [0.5, 4.4], cut: [190, 6800], res: 0.9, drive: 3.8, fold: 0.5, talk: 0.75, vowel: [[380, 780], [820, 1800]], shut: [150, 12000], ring: 1.8, octave: 1, apart: 12, open: 1.7 },
  // Short, square and hollow: riddim.
  bark: { fm: 0.3, ratio: 2, back: 0.2, push: [0.6, 2.2], cut: [170, 3400], res: 3.4, drive: 3.4, fold: 0.35, talk: 0.9, vowel: [[520, 900], [1150, 1500]], shut: [220, 5200], ring: 2.4, octave: 1, apart: 7, open: 1 },
  // Two vowels, further apart than anybody's.
  talk: { fm: 0.35, ratio: 1, back: 0.5, push: [0.4, 2.6], cut: [240, 6200], res: 1.2, drive: 3, fold: 0.15, talk: 1.5, vowel: [[290, 800], [2200, 1150]], shut: [260, 8000], ring: 1.2, octave: 1, apart: 10, open: 1 },
  // A brass section of one.
  horn: { fm: 0.15, ratio: 1, back: 0.2, push: [0.2, 1.6], cut: [260, 5200], res: 1.1, drive: 2.4, fold: 0.1, talk: 0.8, vowel: [[430, 620], [900, 1250]], shut: [420, 6500], ring: 1, octave: 1, apart: 16, open: 1.6 },
  // A pipe somebody hums into.
  hollow: { fm: 0.6, ratio: 2, back: 0, push: [0.3, 1.8], cut: [160, 2600], res: 4, drive: 2, fold: 0, talk: 0.7, vowel: [[260, 480], [620, 900]], shut: [180, 3800], ring: 2.6, octave: 1, apart: 6, open: 0.7 },
  // Sheet metal: a ratio that is none.
  metal: { fm: 0.95, ratio: 3.53, back: 0.7, push: [0.6, 5.5], cut: [500, 11000], res: 0.8, drive: 3.6, fold: 0.6, talk: 0.35, vowel: [[900, 1500], [2300, 3600]], shut: [420, 15000], ring: 1.4, octave: 0, apart: 13, open: 1.4 },
  // A station that is nearly in tune.
  radio: { fm: 0.5, ratio: 1.01, back: 1.2, push: [0.8, 3.5], cut: [700, 3600], res: 1.8, drive: 5, fold: 0.4, talk: 0.9, vowel: [[800, 1100], [1900, 2500]], shut: [900, 3400], ring: 1.8, octave: 1, apart: 5, open: 0.8 },
  // Heard from under a lake.
  water: { fm: 0.3, ratio: 2, back: 0.1, push: [0, 2.4], cut: [180, 1300], res: 5, drive: 1.6, fold: 0, talk: 0.5, vowel: [[240, 420], [500, 800]], shut: [260, 2000], ring: 3, octave: 1, apart: 12, open: 0.9 },
  // A grinder that has met something hard.
  grind: { fm: 0.75, ratio: 1, back: 1.5, push: [1.2, 5], cut: [300, 7800], res: 1, drive: 5.4, fold: 0.85, talk: 0.5, vowel: [[500, 760], [1300, 2000]], shut: [260, 10000], ring: 1.6, octave: 1, apart: 15, open: 1.2 },
  // Short and round: a bass that is plucked.
  pluck: { fm: 0.4, ratio: 1, back: 0.3, push: [0.1, 3], cut: [120, 3800], res: 1.6, drive: 2, fold: 0, talk: 0.2, vowel: [[380, 700], [900, 1400]], shut: [140, 6000], ring: 1.2, octave: 1, apart: 8, open: 1.2 },
  // Wide and slow: many colours of one chord.
  colour: { fm: 0.55, ratio: 2, back: 0.35, push: [0.3, 2.6], cut: [400, 8200], res: 1.4, drive: 2.2, fold: 0.12, talk: 0.9, vowel: [[420, 850], [1300, 2300]], shut: [380, 11000], ring: 1.6, octave: 2, apart: 22, open: 0.8 },
  // Everything at once.
  tear: { fm: 0.85, ratio: 2, back: 1.35, push: [1.6, 6.5], cut: [420, 9500], res: 0.8, drive: 5, fold: 0.75, talk: 0.6, vowel: [[600, 1000], [1500, 2700]], shut: [380, 14000], ring: 1.2, octave: 1, apart: 19, open: 1.2 },
};

/** Clipped, and more and more of it folded over instead. */
const torn = (x, fold) => { const s = soft(x); return fold ? s + (sine(x * 0.24 + 8) - s) * fold : s; };

/** One side of a wobble: two of these, a little out of tune, are what makes it wide. */
class Throat {
  constructor(rate, w, k) {
    this.w = w; this.k = k; this.over = 2 * rate;
    this.cut = [new Svf(this.over), new Svf(this.over)];
    this.half = new Half();
    this.vowel = [new Svf(rate), new Svf(rate)]; this.shut = [new Svf(rate), new Svf(rate)];
    this.chest = new Svf(rate, 600, 0.6); this.floor = new Svf(rate, 105);
    this.p = 0.13 * k; this.q = 0.37 + 0.2 * k; this.r = 0.71 - 0.3 * k; this.m = 0; this.back = 0;
    this.tune = 2 ** (((k ? 1 : -1) * w.apart) / 2400);
  }
  shape(mouth, hot, grit) {
    const { w } = this;
    this.drive = w.drive * 2 ** (1.3 * grit); this.fold = clamp(w.fold + 0.4 * grit, 0, 1);
    const at = ([a, b], x) => a * (b / a) ** x;
    const top = 0.55 + 0.45 * hot;
    const c = Math.min(at(w.cut, mouth) * (mouth > 0.3 ? top : 1), 15000);
    this.cut[0].set(c, 0.6); this.cut[1].set(c, w.res);
    this.vowel[0].set(at(w.vowel[0], mouth), 3); this.vowel[1].set(at(w.vowel[1], mouth), 5.5);
    const s = Math.min(at(w.shut, mouth) * top, 16000);
    this.shut[0].set(s, 0.6); this.shut[1].set(s, w.ring);
    this.push = (w.push[0] + (w.push[1] - w.push[0]) * mouth) / 6.283;
    this.talk = w.talk * (0.35 + 0.65 * mouth);
    this.loud = (1 + w.open * mouth) / (1 + 0.62 * w.open);
  }
  run(f) {
    const { w } = this;
    const step = (f * this.tune * (1 << w.octave)) / this.over;
    let [x, y, body] = [0, 0, 0];
    for (let k = 0; k < 2; k++) {
      this.m = on(this.m, step * w.ratio); this.p = on(this.p, step);
      this.q = on(this.q, step * 1.0064); this.r = on(this.r, step * 0.9937);
      this.back = sine(this.m + 4 + this.back * w.back * 0.16);
      const pushed = sine(this.p + 8 + this.back * this.push);
      const saws = (2 * (this.p + this.q + this.r) - 3 - blep(this.p, step) - blep(this.q, step * 1.0064) - blep(this.r, step * 0.9937)) * 0.42;
      const z = this.cut[1].run(this.cut[0].run(saws + (pushed - saws) * w.fm));
      body = z;
      const v = torn(z * this.drive, this.fold);
      k ? (y = v) : (x = v);
    }
    let v = this.half.run(x, y) * 0.72 + this.chest.run(body) * 0.35;
    // The throat comes after what tears it, or it says nothing.
    this.vowel[0].run(v); this.vowel[1].run(v);
    v = v * (1 - 0.35 * Math.min(1, this.talk)) + (this.vowel[0].band * 0.32 + this.vowel[1].band * 0.3) * this.talk;
    v = soft(this.shut[1].run(this.shut[0].run(v)) * 1.1 * this.loud);
    this.floor.run(v);
    return this.floor.high;
  }
}

/** How a mouth goes, 0 to 1, over one turn of it. */
const GOES = {
  round: (x) => 0.5 - 0.5 * sine(x + 0.25), fall: (x) => (1 - x) ** 1.6, rise: (x) => x ** 1.4,
  blink: (x) => (x < 0.5 ? 1 : 0.06), bite: (x) => Math.exp(-x * 6),
};

/** What a wobble can be asked for. */
const CAN = {
  open: "how far its mouth opens, over what its turns do",
  grit: "how hard it is torn",
  turn: "how fast its mouth goes: nearly three times as fast at 1, a third at -1",
  tone: Object.keys(GOES),
};

/**
 * The wobble. `*3` on a note is three turns of its mouth a beat; without one it
 * opens once and closes. `goes` is how: `round`, `fall`, `rise`, `blink`, `bite`
 * (a note's `tone` says it for that note). Its sub is a sine of its own.
 */
export const wobble = (kind = "yoi", { sub = 0.75, goes = "round", ...strip } = {}) => player((time) => {
  const { rate } = time, clock = new Clock(time);
  const w = chosen(WUBS, kind, "wobble"), usual = chosen(GOES, goes, "way for a mouth");
  const sides = [new Throat(rate, w, 0), new Throat(rate, w, 1)];
  const low = { turns: 0, amp: 0 };
  const wide = new Svf(rate, 170);
  let [f, to, left, long, amp, vel, t, wob, hot, bend, tied, way] = [50, 50, 0, 1, 0, 0, 0, 0, 0.7, 0, false, usual];
  let [mouth, eased, how, ahead] = [0, 0, {}, 0];
  let start = 0, first = 0;
  const slide = keep(0.022, rate);
  const seen = { pitch: 0, mouth: 0 };
  return {
    seen,
    note(e) {
      to = hz(e.midi);
      if (!tied || left < -HOLE * rate) { f = to; }
      t = 0;
      [left, long, vel, wob, hot, bend, tied] = [e.n, e.n, e.hard ? Math.min(1, e.vel * 1.1) : e.vel, e.wob ?? 0, e.heat, e.bend ?? 0, !!e.slide];
      way = GOES[e.tone] ?? usual; how = e.how ?? {}; ahead = 0;
      start = e.f ?? 0; first = clock.at(e.began ?? start).beat;
      seen.pitch = e.midi;
    },
    run(L, R, from, end) {
      if (left <= 0 && amp < 1e-4) { seen.mouth = 0; return; }
      for (let i = from; i < end; i++) {
        const s = t / rate;
        if (!(t & 15)) {
          const x = t / long, open = asks(how.open, x);
          const beat = clock.at(start + t).beat;
          if (how.turn) ahead += (clock.at(start + t + 16).beat - beat) * wob * (2 ** (1.4 * asks(how.turn, x)) - 1);
          const turn = (beat - first) * wob + ahead;
          mouth = wob ? way(turn - Math.floor(turn)) : Math.min(1, s / 0.03) * Math.exp(-Math.max(0, s - 0.05) / Math.max(0.08, (long / rate) * 0.5));
          eased += (mouth + open * (open > 0 ? 0.6 * (1 - mouth) : 0.8 * mouth) - eased) * 0.13;
          for (const side of sides) side.shape(eased, hot, asks(how.grit, x));
          seen.mouth = eased;
        }
        t++;
        const want = left-- > 0 ? vel : 0;
        amp += (want - amp) * (want > amp ? 0.012 : 0.007);
        f = to + (f - to) * slide;
        const g = f * bent(bend, t / long, 0.15, 0.75);
        const l = sides[0].run(g) * amp, r = sides[1].run(g) * amp;
        // (The two sides differ over 170 Hz only: under that a floor is in mono.)
        wide.run((l - r) * 0.5);
        const mid = (l + r) * 0.5, apart = wide.high * 0.72;
        low.turns += g / rate; if (low.turns > 1) low.turns -= 1;
        low.amp += (want - low.amp) * 0.004;
        const under = (sine(low.turns) + 0.12 * sine(low.turns * 2)) * low.amp * sub;
        L[i] += mid + apart + under; R[i] += mid - apart + under;
      }
    },
  };
}, { octave: 1, level: -7, trim: { deep: 1.7, pluck: 1.9, growl: 0.7, bark: -0.6, colour: -1.6 }[kind] ?? 0, room: -30, duck: 0.55, ...strip }, CAN);

/** Three saws that beat against each other under a slow filter. */
export const reese = ({ detune = 0.0075, open = 900, drive = 2.4, sub = 0.6, ...strip } = {}) => player(({ rate }) => {
  const filters = [0, 1].map(() => [new Svf(rate), new Svf(rate)]);
  const notch = [new Svf(rate), new Svf(rate)], floor = new Svf(rate, 150), centre = new Svf(rate, 150);
  let [f, to, left, amp, vel, t, s, tied, hot, long, how, loud] = [50, 50, 0, 0, 0, 0, 0, false, 0.7, 1, {}, 1];
  const ph = Float64Array.from([0, 0.33, 0.66, 0.2, 0.8]);
  const tune = [1, 1 + detune, 1 - detune, 1 + detune * 0.45, 1 - detune * 0.6], apart = Float64Array.from(tune);
  const slide = keep(0.035, rate);
  let until = 0;
  const seen = { pitch: 0 };
  return {
    seen,
    note(e) {
      to = hz(e.midi);
      if (!tied || e.f > until + HOLE * rate) f = to;
      until = e.f + e.n;
      // (Its filters move by the song's clock, wherever the song was begun.)
      t = e.f;
      [left, long, vel, tied, hot, how] = [e.n, e.n, e.vel, !!e.slide, e.heat, e.how ?? {}]; seen.pitch = e.midi;
    },
    run(L, R, from, end) {
      if (left <= 0 && amp < 1e-4) return;
      for (let i = from; i < end; i++, t++) {
        if (!(t & 31)) {
          const at = 1 - left / long, wide = 2 ** (1.5 * leans(how.rock, at)), x = open * (0.35 + hot) * (1 + 0.55 * sine((t / rate) * 0.31)) * 2 ** (1.5 * leans(how.bright, at));
          loud = 2 ** (0.8 * leans(how.force, at));
          // (Further apart they beat faster.)
          for (let k = 0; k < 5; k++) apart[k] = wide === 1 ? tune[k] : 1 + (tune[k] - 1) * wide;
          filters.forEach(([a, b], k) => { a.set(x * (1 + 0.1 * k), 0.6); b.set(x * (1 + 0.1 * k), 1.3); });
          notch.forEach((n, k) => n.set(420 * 3 ** (0.5 + 0.5 * sine((t / rate) * 0.17 + 0.3 * k)), 0.9));
        }
        f = to + (f - to) * slide;
        const want = left-- > 0 ? vel : 0;
        amp += (want - amp) * (want > amp ? 0.01 : 0.004);
        let [l, r] = [0, 0];
        for (let k = 0; k < 5; k++) {
          const step = (f * apart[k]) / rate, x = saw((ph[k] = on(ph[k], step)), step);
          if (k !== 2 && k !== 4) l += x; if (k !== 1 && k !== 3) r += x;
        }
        s = on(s, f / rate);
        const [a, b] = filters;
        l = soft(a[1].run(a[0].run(l * 0.55)) * drive); r = soft(b[1].run(b[0].run(r * 0.55)) * drive);
        notch[0].run(l); notch[1].run(r); l -= notch[0].band * 0.75; r -= notch[1].band * 0.75;
        floor.run((l - r) * 0.5);
        // Keep the detuned oscillators from beating against the sub. Without a sub they carry the whole note.
        const sum = (l + r) * 0.3, side = floor.high * 0.75, under = sine(s) * sub;
        centre.run(sum);
        const mid = sum + Math.min(1, sub / 0.6) * (centre.high - sum);
        L[i] += (mid + side + under) * amp * loud; R[i] += (mid - side + under) * amp * loud;
      }
    },
  };
}, { octave: 1, level: -9, trim: -0.6 * Math.min(1, sub / 0.6), duck: 0.4, ...strip }, KNOBS.held);
