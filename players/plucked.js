// Plucked strings on a body: harp, lute, guitars of nylon and steel, oud, koto,
// kora, sitar, tanpura, kanun, tambura.
//
// A string swings two ways, or there are two or three of it: across the top,
// which the bridge takes quickly, and along it, which rings on. So a note falls
// fast and then slowly, and the two, a hair apart, never stand still. A finger
// is broad and soft and lets go late, a nail or a quill is neither. What moves
// the bridge knocks a box that has notes of its own.

import { Noise, PIECE, Svf, TAU, asks, clamp, filters, hz, keep, pass, pieces, player } from "./dsp.js";
import { HANDS, String_, every, leant, muted, pulled, rings, slid } from "./guitar.js";
import { Bank, own } from "./struck.js";

/**
 * What a row says. `ring`: seconds at A3, `fades` how that goes with pitch, and
 * `long` how many times longer what lies along the top rings. `share`: how much
 * of a stroke goes that way; `cents`: how far apart the two are; `courses`:
 * strings a note, where they are strings and not two ways of one. `wear`: dB a
 * second lost at 1 kHz, and `wears` with pitch. `stiff`: inharmonicity at A3,
 * and `stiffs`; `lies`: how far it rolls onto a flat bridge. `at`: the place
 * plucked, and `ats`, how far that goes up with pitch. `slip`: seconds to leave
 * the finger, soft and hard. `nail`, `knock`: the click of it, the thump of the
 * box. `body`: its notes, Hz, width (Q) and weight; `under`, `over`, `tilt`,
 * `direct`: the rest of the sound, from Hz, to Hz, dB at 2600, how much.
 * `lifted`: seconds it rings once let go; `neck`: whether one string can go on
 * to another note. `even`: how much louder the hand is an octave up, dB (what
 * the recordings' notes have against each other). `sympathy`: how much of the
 * bridge gets into strings nobody plays, tuned from the note `others` up.
 * `most`: notes at once. `crowd`: what a top has over its first few notes, see there. And of who has a string
 * a note and no neck: `pulls`, how hard a string's stretching pulls the board, against its swing at 1; `glides`,
 * how much higher that makes it; `answers`, how loud the strings nobody plays come to be, from `lowest` to `highest`.
 * The rest is its strip.
 */
const PLAIN = {
  ring: 3, fades: 0.5, long: 3, share: 0.35, cents: 0.8, courses: 1, wear: 8, wears: 0.3, stiff: 6e-5, stiffs: 0.5, lies: 0, at: 0.14, ats: 0, slip: [2.4e-4, 7e-5], scrape: 0.05, bend: 0.003, even: 2,
  nail: 0.05, knock: 0.2, knocks: 160, body: [[110, 8, 0.4], [220, 10, 0.5], [420, 8, 0.3], [800, 6, 0.2]], under: 120, over: 6000, tilt: 0, direct: 0.6, lifted: 0.12, neck: true, sympathy: 0, crowd: null, pulls: 0, glides: 0, answers: 0, strum: 0.012, wide: 0.2, most: 12,
  octave: 4, level: -6, room: -14, loose: 0.004,
};
/** What can be asked where a string is stopped on a neck, and where each has its own and is left to ring anyway. */
const NECK = { ...HANDS, tone: ["tremolo"] }, FREE = { bright: HANDS.bright, tone: NECK.tone };

/** How much a row of filters leaves of a pitch. */
const leaves = (all, f, rate) => all.reduce((much, { b0, b1, b2, a1, a2 }) => {
  const [c, s, d, t] = [Math.cos((TAU * f) / rate), Math.sin((TAU * f) / rate), Math.cos((2 * TAU * f) / rate), Math.sin((2 * TAU * f) / rate)];
  return (much * Math.hypot(b0 + b1 * c + b2 * d, b1 * s + b2 * t)) / Math.hypot(1 + a1 * c + a2 * d, a1 * s + a2 * t);
}, 1);
/**
 * A wooden top has some 250 ways of swinging, 21 of them under 1378 Hz and 38 under 2200 (a guitar's, measured: Universitat Ramon Llull 2010, after
 * Woodhouse): the first few are a row's `body`, and this is the crowd over them, from `from` to `to` Hz, `many` a hertz. Where each lies is chance,
 * and always the same: that is what makes it this one. `holds` is about what Q they have (woods: 100 and less, Woodhouse). Struck all alike,
 * they give in the mean what a top without edges would (Skudrzyk): `much` of `colour(f)`, however long they ring.
 */
const crowd = (rate, { from, to, many, holds, much }, colour, id) => {
  const all = [];
  for (let k = 0, f = from; (f += (1 + 0.6 * own(k, id)) / many) < to; k++) all.push([f, (2.2 * holds * (1 + 0.4 * own(k, id + 1))) / f, 1, ((4 * much * colour(f)) / many / rate) * (1 + 0.4 * own(k, id + 2)) * (own(k, id + 3) < 0 ? -1 : 1), 0.4 * own(k, id + 4)]);
  return new Bank(rate, all);
};

/** An instrument by its row. */
export const strung = (row, strip = {}) => {
  const k = { ...PLAIN, ...row };
  return player(({ rate, bpm }) => {
    const seed = Math.round(k.ring * 100 + k.over) % 997 + (strip.pan > 0 ? 50 : 0), beat = (60 / bpm) * rate, hand = new Noise(seed);
    // Notes: which, how far each is in it, frames until it is next plucked (under 0: it is not) and how often it has been.
    const notes = Array.from({ length: k.most }, (_, i) => ({ strings: Array.from({ length: Math.max(2, k.courses) }, (_, j) => new String_(rate, seed + 7 * i + j)), e: {}, n: 0, wait: -1, strokes: 0, pan: 0, mean: 0, slow: 0, along: new Svf(rate) }));
    const modes = k.body.map(([f, q, g], i) => ({ mode: new Svf(rate, f, q), g: g / q, right: 0.35 * Math.sin(i * 2.4 + 1) }));
    const rest = filters(rate, ["high", k.under, 0.6], ["low", k.over, 0.6], ["peak", 2600, 0.6, k.tilt]);
    const [mid, side, box, one, ring, none] = Array.from({ length: 6 }, () => new Float64Array(PIECE));
    const top = k.crowd && crowd(rate, k.crowd, (f) => k.direct * leaves(rest, f, rate), Math.round(k.under)), direct = k.direct * (k.crowd?.straight ?? 1);
    const skin = new Svf(rate, k.knocks, 1.5), click = new Svf(rate, 3800, 0.9), fall = keep(0.0025, rate), die = keep(0.012, rate);
    // The hand on the box and the nail on the string, and frames since either; notes of this frame before; frames of silence.
    let thump = 0, tick = 0, since = Infinity, together = 0, quiet = Infinity;
    let last = notes[0], others = [], open = null;

    const sounds = ({ wait, strings }) => wait >= 0 || strings.some((s) => s.on);
    // (With all of them sounding, the one least heard is taken; never one just asked for.)
    const loudness = ({ wait, strings }) => (wait >= 0 ? Infinity : Math.max(...strings.map((s) => s.level)));
    const free = (midi) => notes.find((v) => sounds(v) && Math.abs(v.e.midi - midi) < 0.02) ?? notes.find((v) => !sounds(v)) ?? notes.reduce((a, b) => (loudness(a) < loudness(b) ? a : b));

    const pluck = (v, vel, up) => {
      const { strings, e, n } = v;
      const f = hz(e.midi), high = Math.log2(f / 220), many = strings.length, x = n / e.n, edge = asks(e.how?.bright, x);
      // (Nearer to the bridge it is more nail than flesh.)
      const hard = Math.max(0, clamp(vel + 0.05 * hand.next(), 0, 1) + 0.5 * edge), pick = clamp(k.at * 2 ** (k.ats * high - 1.2 * edge) * (1 + 0.14 * hand.next()), 0.02, 0.5);
      const loud = vel ** 1.25 * 10 ** ((k.even * clamp(high, -2.2, 2.2)) / 20) * (1 + 0.05 * hand.next());
      strings.forEach((s, i) => {
        const part = k.courses > 1 ? (1 + 0.12 * hand.next()) / Math.sqrt(many) : i ? k.share : 1 - k.share;
        s.pluck({
          f, vel: loud * part, up, pick, pickup: 0, palm: 0.35 * muted(e, x), ring: k.ring * 2 ** (-k.fades * high) * (i ? k.long : 1), wear: k.wear * 2 ** (k.wears * high),
          stiff: k.stiff * 2 ** (k.stiffs * 2 * high), lies: k.lies * (0.5 + vel), slip: k.slip[0] * (k.slip[1] / k.slip[0]) ** hard, scrape: k.scrape * hard, keeps: 0.3, sharp: k.bend * vel,
        });
        s.off = 2 ** (((i / (many - 1) - 0.5) * k.cents + 0.25 * hand.next()) / 1200); s.f = s.to = f * s.off; s.tune();
      });
      // (Along its length a string of nylon 39 cm long rings at 3.4 kHz: Woodhouse. Theirs are some two thirds as long an octave up.)
      if (k.pulls) { v.slow = 1 - keep(1 / Math.PI / f, rate); v.along.set(3400 * (f / 330) ** 0.6, 10); }
      thump = Math.max(thump, k.knock * loud); tick = Math.max(tick, k.nail * loud * hard); since = 0;
    };

    /** `m` frames of a note, to where it stands. */
    const play = (v, m) => {
      const { e, strings, pan } = v, often = every(e, beat);
      if (v.wait >= m) v.wait -= m;
      else if (v.wait >= 0 && often) {
        // Down and up by turns, none quite where the last was.
        const stroke = Math.round(e.f / often) + v.strokes++;
        pluck(v, leant(e, stroke, 1.08, 0.82, 0.09, hand), stroke % 2 === 1);
        v.wait = Math.max(0, Math.round(v.strokes * often - v.n - m + 0.004 * rate * (1 + hand.next())));
      } else if (v.wait >= 0) { pluck(v, e.vel, false); v.wait = -1; }
      // (A string that swings wide is longer, and higher: by the square of its swing.)
      const pull = pulled(e, v.n, 0.6) * slid(e, v.n) * (k.glides ? 1 + k.glides * strings.reduce((sum, s) => sum + (s.on ? s.level * s.level : 0), 0) : 1);
      one.fill(0);
      for (const s of strings) if (s.on) { s.move(m, 0.05, pull); s.add(one, 0, m); }
      if (k.pulls) {
        // Longer twice a swing, it pulls the board lengthwise: an octave, and the sums of its partials.
        for (let i = 0; i < m; i++) {
          const q = one[i] * one[i];
          v.mean += (q - v.mean) * v.slow;
          const by = (q - v.mean) * k.pulls;
          v.along.run(by); one[i] += by + 0.1 * v.along.band;
        }
      }
      for (let i = 0; i < m; i++) { mid[i] += one[i]; side[i] += one[i] * pan; box[i] += one[i]; }
      // Let go. (A string that is to go on to another note is held a moment past its own.)
      const end = e.n + (e.slide ? 0.03 * rate : 0);
      v.n += m;
      if (v.n < end || v.n - m >= end) return;
      if (often) v.wait = -1;
      for (const s of strings) { s.ring = Math.min(s.ring, k.lifted * rings(e)); s.tune(); }
    };

    return {
      ready(events) {
        // Strings nobody plays, tuned to what is played: they answer it.
        if (!k.sympathy && !k.answers) return;
        const kinds = [...new Set(events.filter((e) => e.midi !== undefined).map((e) => (Math.round(100 * e.midi) / 100) % 12))].slice(0, 7);
        if (k.answers) {
          // (Seven of an octave, whatever is played: the scale that has most of it, and each string of it as far off its key as what is played there. By its first two partials.)
          const keys = kinds.map((c) => Math.round(c) % 12), away = (key) => { const i = keys.indexOf(key % 12); return i < 0 ? 0 : kinds[i] - Math.round(kinds[i]); };
          const scales = Array.from({ length: 12 }, (_, i) => [0, 2, 4, 5, 7, 9, 11].map((x) => (x + i) % 12)), has = (scale) => keys.filter((c) => scale.includes(c)).length, tuned = scales.reduce((a, b) => (has(b) > has(a) ? b : a)), all = [];
          for (let midi = k.lowest; midi <= k.highest; midi++) if (tuned.includes(midi % 12)) for (const h of [1, 2]) {
            const f = hz(midi + away(midi) + 0.02 * own(midi, 3)) * h, t60 = Math.min(6, k.ring * 2 ** (-k.fades * Math.log2(f / 220)));
            all.push([f, t60, 1, (13.8 / t60 / rate) * (k.answers / h), 0]);
          }
          open = new Bank(rate, all);
          return;
        }
        others = kinds.map((c, i) => {
          const s = new String_(rate, 900 + i);
          s.pluck({ f: hz(k.others + ((c - k.others) % 12 + 12) % 12) * (1 + 0.0006 * hand.next()), vel: 0, ring: k.ring * 1.6, wear: k.wear, pickup: 0 });
          s.stroke = 0;
          return s;
        });
      },
      note(e) {
        const slid = k.neck && last.e.slide && last.e.f !== e.f && sounds(last);
        together = last.e.f === e.f ? together + 1 : 0; quiet = 0;
        if (slid) {
          // The finger slides on, or comes down on the string: it is not plucked.
          const f = hz(e.midi), far = Math.abs(12 * Math.log2(f / hz(last.e.midi)));
          for (const s of last.strings) { s.to = f * s.off; s.glide = far > 2.5 ? 0.02 + 0.004 * far : 0.003; }
          tick = Math.max(tick, 0.02 * e.vel);
          Object.assign(last, { e, n: 0 });
        } else {
          const wait = Math.round(together * k.strum * (1.2 - 0.5 * e.vel) * (1 + 0.2 * hand.next()) * rate);
          last = Object.assign(free(e.midi), { e, n: 0, wait, strokes: 0, pan: clamp(((e.midi - 60) / 36) * k.wide, -0.6, 0.6) });
        }
      },
      run(L, R, from, to) {
        if (quiet > rate && !others.some((s) => s.level > 1e-5)) return;
        pieces(from, to, (a, m) => {
          for (const x of [mid, side, box, ring]) x.fill(0);
          quiet += m;
          for (const v of notes) if (sounds(v)) { play(v, m); quiet = 0; }
          if (since < rate * 0.3) {
            // The finger's own noise, and the hand's weight on the box.
            for (let i = 0; i < m; i++) {
              click.run(hand.next()); skin.run(hand.next());
              const t = click.band * tick;
              mid[i] += t; box[i] += skin.low * thump * 3 + t;
              tick *= fall; thump *= die;
            }
            since += m;
          }
          for (const s of others) { s.shake(box, m, k.sympathy); one.fill(0); s.add(one, 0, m); for (let i = 0; i < m; i++) mid[i] += one[i] * 0.7; }
          if (open) { open.run(box, 0, ring, none, 0, m); for (let i = 0; i < m; i++) { mid[i] += ring[i]; box[i] += ring[i]; } }
          // The box: its own notes and its crowd, a little to each side, and all the rest straight through.
          for (let i = 0; i < m; i++) mid[i] *= direct;
          pass(rest, mid, m);
          for (let i = 0; i < m; i++) { const x = side[i] * direct; L[a + i] += mid[i] - x; R[a + i] += mid[i] + x; }
          for (const { mode, g, right } of modes) for (let i = 0; i < m; i++) { mode.run(box[i]); const y = mode.band * g; L[a + i] += y * (1 - right); R[a + i] += y * (1 + right); }
          top?.run(box, 0, L, R, a, a + m);
        });
      },
    };
  }, { ...k, rings: true, ...strip }, k.neck ? NECK : FREE);
};

export const ROWS = {
  // Fitted to two: VSCO 2's concert harp and VCSL's folk harp (CC0); how loud the strings nobody plays are is reckoned.
  harp: { ring: 2.59, fades: 0.576, long: 3.65, share: 0.377, wear: 2.97, wears: 0.152, stiff: 0.000193, at: 0.343, ats: 0.386, slip: [0.00065, 6.44e-5], nail: 0.00368, knock: 0.153, knocks: 577, under: 145, over: 9630, tilt: -0.69, direct: 0.569, scrape: 0.0309, even: 4.5, stiffs: 0.8, crowd: { from: 300, to: 5000, many: 0.0135, holds: 59.6, much: 0.562, straight: 0.443 }, pulls: 0.844, glides: 0.003, answers: 0.6, lowest: 24, highest: 103, body: [[116, 17.3, 0.18], [218, 30, 0.674], [274, 10.2, 1.14], [679, 4, 0.39], [1220, 11.5, 0.188]], lifted: 6, neck: false, strum: 0.02, most: 14, wide: 0.5, trim: -4.8 },
  // Fitted to two: FreePats' Spanish guitar (CC0) and the University of Iowa's. (All plucked hard: how slowly a soft finger slips is as it was; and its mode at 201 Hz
  // has the 2.5 that two fits of four gave it, not the 4 of this one, which left a G little but its lowest partial.)
  nylon: { ring: 3.92, fades: 0.401, long: 2.49, share: 0.312, wear: 3.84, wears: 0.655, stiff: 5.57e-5, at: 0.206, ats: 0.246, slip: [1e-3, 1e-5], nail: 0.0126, knock: 0.231, knocks: 123, under: 128, over: 7890, tilt: 3.52, direct: 0.298, scrape: 0.0722, crowd: { from: 300, to: 5000, many: 0.0164, holds: 72.8, much: 0.516, straight: 0.402 }, body: [[77.3, 6.35, 1.03], [201, 16.2, 2.5], [270, 11.5, 0.355], [472, 13.4, 0.631], [547, 28.5, 1.29], [945, 7.08, 0.106]], trim: 1.7 },
  // Fitted to FSS (FreePats, GPL with an exception), a Seagull played with a pick.
  steel: { ring: 2.69, fades: 0.555, long: 4.1, share: 0.261, wear: 0.994, wears: -0.053, stiff: 0.000169, at: 0.0953, ats: -0.31, slip: [0.0001, 1e-5], nail: 0.6, knock: 0.8, knocks: 144, under: 95.5, over: 14700, tilt: -1.33, direct: 0.265, scrape: 0.0555, crowd: { from: 300, to: 5000, many: 0.0204, holds: 90, much: 0.327, straight: 1.11 }, body: [[103, 52.8, 1.96], [190, 21.3, 2.06], [249, 4, 0.478], [472, 4.95, 0.0455], [767, 8.65, 0.0668], [1290, 10.1, 0.0638]], trim: 13.8 },
  // Fitted to its near relative the dan tranh (VCSL, CC0): no koto was to be had.
  koto: { ring: 1.81, fades: 0.341, long: 1.49, share: 0.7, wear: 4.37, wears: 0.289, stiff: 6.82e-5, at: 0.0418, ats: -0.112, slip: [5.29e-5, 2.04e-5], nail: 0.102, knock: 0.271, knocks: 176, under: 333, over: 10900, tilt: -7.04, direct: 0.822, scrape: 0.0335, even: 5, body: [[124, 7.83, 0.223], [312, 9, 0.709], [586, 5.51, 1.1], [1130, 9, 0.327]], lifted: 5, neck: false, strum: 0.02, trim: 11 },

  // No recording of these was to be had. Their strings are what they are made of
  // (length, gut, nylon or steel); their boxes are guesses (what is measured of them: docs/research/plucked.md).
  // Lute: gut in pairs, plucked with flesh.
  lute: { ring: 1.7, long: 2.6, courses: 2, cents: 2.5, wear: 13, stiff: 6e-5, at: 0.15, slip: [3.6e-4, 1.1e-4], nail: 0.03, knock: 0.2, knocks: 120, crowd: { from: 300, to: 5000, many: 0.016, holds: 55, much: 0.4, straight: 0.75 }, body: [[118, 9, 0.5], [182, 11, 0.6], [282, 11, 0.5], [425, 9, 0.4], [640, 8, 0.3], [1050, 6, 0.2]], under: 120, over: 4200, trim: 5.5 },
  // Oud: a finger on bare wood ends the string (it rings half as long), a long quill.
  oud: { ring: 1.0, long: 3.2, courses: 2, cents: 3, wear: 17, stiff: 5e-5, at: 0.125, slip: [2.2e-4, 9e-5], nail: 0.1, knock: 0.35, knocks: 110, crowd: { from: 300, to: 5000, many: 0.016, holds: 45, much: 0.4, straight: 0.75 }, body: [[112, 10, 0.8], [196, 11, 0.8], [325, 10, 0.5], [540, 8, 0.3], [900, 6, 0.2]], under: 90, over: 2600, lifted: 0.09, bend: 0.004, trim: 4.5, octave: 3 },
  // Kora: nylon over a high bridge on a skin on half a gourd, thumbs and forefingers, nothing stops it.
  kora: { ring: 1.6, long: 2.2, wear: 14, stiff: 1.5e-4, at: 0.22, slip: [2.4e-4, 1e-4], nail: 0.06, knock: 0.4, knocks: 140, body: [[140, 6, 0.7], [330, 7, 0.5], [620, 6, 0.4], [1150, 5, 0.3], [2100, 4, 0.2]], under: 100, over: 4600, lifted: 3, neck: false, strum: 0.015, most: 11, wide: 0.4, sympathy: 0.0006, others: 53, trim: 4 },
  // Kanun: three strings of nylon a note, ring picks, skins under the bridge.
  kanun: { ring: 1.3, long: 3.6, courses: 3, cents: 3.5, wear: 9, stiff: 7e-5, at: 0.17, slip: [1.5e-4, 4.5e-5], nail: 0.25, knock: 0.3, knocks: 200, body: [[205, 7, 0.5], [370, 8, 0.5], [610, 7, 0.4], [980, 6, 0.3], [1900, 4, 0.2]], under: 150, over: 7000, lifted: 1.5, neck: false, strum: 0.02, trim: -1 },
  // Tambura: steel in pairs on a long neck and a small bowl.
  tambura: { ring: 1.8, long: 2.8, courses: 2, cents: 2.6, wear: 6, stiff: 1e-4, at: 0.1, slip: [1.5e-4, 4e-5], nail: 0.22, knock: 0.2, knocks: 190, body: [[190, 9, 0.4], [340, 10, 0.5], [560, 8, 0.4], [900, 7, 0.3], [2000, 4, 0.2]], under: 150, over: 8000, trim: 4.5 },
  // Sitar and tanpura: steel over a broad flat bridge, on which it lies down and lifts again. That shortens it once a
  // swing, so its low partials feed its high ones: the top comes up after the stroke (Siddiq 2012).
  sitar: { ring: 9, long: 1.4, share: 0.25, cents: 1, wear: 1.8, stiff: 0, at: 0.1, slip: [9e-5, 4e-5], nail: 0.15, knock: 0.15, knocks: 160, body: [[160, 8, 0.4], [290, 8, 0.4], [510, 7, 0.4], [930, 6, 0.3], [1700, 4, 0.3]], under: 130, over: 7500, lifted: 0.4, lies: 8e-4, sympathy: 0.0012, others: 61, bend: 0.005, trim: 4 },
  tanpura: { ring: 16, long: 1.3, share: 0.3, cents: 1.4, wear: 1.2, stiff: 0, at: 0.25, slip: [3e-4, 1.6e-4], nail: 0.005, knock: 0.08, knocks: 95, body: [[95, 8, 0.5], [230, 8, 0.5], [420, 8, 0.4], [850, 6, 0.3], [1600, 4, 0.2]], under: 80, over: 6500, lifted: 5, neck: false, lies: 1.1e-3, most: 8, trim: -1, octave: 3 },
};
export const { harp, nylon, steel, koto, lute, oud, kora, kanun, tambura, sitar, tanpura } = Object.fromEntries(Object.entries(ROWS).map(([name, row]) => [name, (strip) => strung(row, strip)]));
