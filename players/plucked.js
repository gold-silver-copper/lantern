// Plucked strings on a body: harp, lute, guitars of nylon and steel, oud, koto,
// kora, sitar, tanpura, kanun, tambura.
//
// A string swings two ways, or there are two or three of it: across the top,
// which the bridge takes quickly, and along it, which rings on. So a note falls
// fast and then slowly, and the two, a hair apart, never stand still. A finger
// is broad and soft and lets go late, a nail or a quill is neither. What moves
// the bridge knocks a box that has notes of its own.

import { Biquad, Noise, Svf, clamp, hz, keep, player, sine } from "./dsp.js";
import { String_, pass } from "./guitar.js";

const PIECE = 32, TURN = 2 * Math.PI;
const smooth = (x) => x * x * (3 - 2 * x);

/**
 * What a row says. `ring`: seconds at A3, `rings` how that goes with pitch, and
 * `long` how many times longer what lies along the top rings. `share`: how much
 * of a stroke goes that way; `cents`: how far apart the two are. `wear`: dB a
 * second lost at 1 kHz, and `wears` with pitch. `stiff`: inharmonicity at A3,
 * and `stiffs`. `at`: the place plucked, and `ats`, how far that goes up with
 * pitch. `slip`: seconds to leave the finger, soft and hard. `nail`, `knock`:
 * the click of it, the thump of the box. `body`: its notes, Hz, width (Q) and
 * weight; `under`, `over`, `direct`: the rest of the sound, from Hz, to Hz, how
 * much. `lifted`: seconds it rings once let go.
 */
const PLAIN = { ring: 3, rings: 0.5, long: 3, share: 0.35, cents: 0.8, wear: 8, wears: 0.3, stiff: 6e-5, stiffs: 0.5, at: 0.14, ats: 0, slip: [2.4e-4, 7e-5], nail: 0.05, knock: 0.2, knocks: 160, body: [[110, 8, 0.4], [220, 10, 0.5], [420, 8, 0.3], [800, 6, 0.2]], under: 120, over: 6000, tilt: 0, direct: 0.6, lifted: 0.12, gain: 1, courses: 1, strum: 0.012, wide: 0.2, lies: 0, sympathy: 0, neck: true, scrape: 0.05, bend: 0.003 };

/** One note: its strings, and the hand that plucked them. */
class Note {
  constructor(rate, seed) { this.a = new String_(rate, seed); this.b = new String_(rate, seed + 1); this.c = new String_(rate, seed + 2); this.on = false; this.age = 0; this.rate = rate; }
  get all() { return this.many === 3 ? [this.a, this.b, this.c] : [this.a, this.b]; }
}

/** An instrument by its row: what `harp` and the others are. */
export const strung = (row, strip = {}) => {
  const k = { ...PLAIN, ...row };
  return player(({ rate, bpm }) => {
    const seed = Math.round(k.ring * 100 + k.over) % 997 + (strip.pan > 0 ? 50 : 0);
    const hand = new Noise(seed), notes = Array.from({ length: k.most ?? 12 }, (_, i) => new Note(rate, seed + 7 * i));
    const modes = k.body.map(([f, q, g], i) => { const s = new Svf(rate); s.set(f, q); return { s, g: g / q, side: 0.35 * Math.sin(i * 2.4 + 1) }; });
    const rest = [new Biquad(rate, "high", k.under, 0.6), new Biquad(rate, "low", k.over, 0.6), new Biquad(rate, "peak", 2600, 0.6, k.tilt)];
    const [x, l, r, one, box] = Array.from({ length: 5 }, () => new Float64Array(PIECE));
    const skin = new Svf(rate), click = new Svf(rate); skin.set(k.knocks, 1.5); click.set(3800, 0.9);
    let [thump, tick, since, last, frame, together, quiet, clock] = [0, 0, 1e9, null, -1, 0, 1e9, 0];
    let others = [];
    const beat = (60 / bpm) * rate;
    const pluck = (v, e, vel, { up = false, first = false } = {}) => {
      const f = hz(e.midi), high = Math.log2(f / 220), { tone } = e;
      const mute = e.mute || tone === "mute" ? 0.35 : 0;
      const place = tone === "tasto" ? 0.33 : tone === "pont" ? 0.05 : k.at * 2 ** (k.ats * high);
      const hard = clamp(vel * (tone === "tasto" ? 0.6 : 1) + 0.05 * hand.next(), 0, 1);
      const how = {
        f, palm: mute, wear: k.wear * 2 ** (k.wears * high), stiff: k.stiff * 2 ** (k.stiffs * 2 * high), lies: k.lies * (0.5 + vel),
        pick: clamp(place * (1 + 0.14 * hand.next()), 0.02, 0.5), pickup: 0, slip: k.slip[0] * (k.slip[1] / k.slip[0]) ** hard, scrape: k.scrape * hard, keeps: first ? 1 : 0.3, up,
      };
      const ring = k.ring * 2 ** (-k.rings * high), loud = vel ** 1.25 * k.gain * (1 + 0.05 * hand.next()), all = v.all;
      all.forEach((s, i) => {
        const along = i / (all.length - 1), met = k.courses > 1 ? 1 + 0.12 * hand.next() : 1, part = k.courses > 1 ? met / Math.sqrt(all.length) : i ? k.share : 1 - k.share;
        s.pluck({ ...how, vel: loud * part, ring: ring * (i ? k.long : 1) });
        s.off = 2 ** (((along - 0.5) * k.cents + 0.25 * hand.next()) / 1200); s.f = s.to = f * s.off; s.tune();
        s.sharp = k.bend * vel; s.glide = 0.003;
      });
      thump = Math.max(thump, k.knock * loud); tick = Math.max(tick, k.nail * loud * hard); since = 0;
      v.on = true; v.age = ++clock; v.quiet = 0;
    };
    const free = (midi) => notes.find((v) => v.on && Math.abs(v.midi - midi) < 0.02) ?? notes.find((v) => !v.on) ?? notes.reduce((a, b) => (a.age < b.age ? a : b));
    return {
      ready(events) {
        // Strings nobody plays, tuned to what is played: they answer it.
        if (!k.sympathy) return;
        const kinds = [...new Set(events.filter((e) => e.midi !== undefined).map((e) => Math.round(e.midi) % 12))].slice(0, 7);
        others = kinds.map((c, i) => { const s = new String_(rate, 900 + i); s.pluck({ f: hz(k.others + ((c - k.others) % 12 + 12) % 12) * (1 + 0.0006 * hand.next()), vel: 0, ring: k.ring * 1.6, wear: k.wear, pickup: 0 }); s.stroke = 0; return s; });
      },
      note(e) {
        quiet = 0;
        together = e.f === frame ? together + 1 : 0; frame = e.f;
        const f = hz(e.midi);
        if (k.neck && last?.on && last.tied && together === 0) {
          // The finger slides on, or comes down on the string: it is not plucked.
          const far = Math.abs(12 * Math.log2(f / hz(last.midi)));
          for (const s of last.all) { s.to = f * s.off; s.glide = far > 2.5 ? 0.02 + 0.004 * far : 0.003; }
          last.midi = e.midi; last.left = e.n; last.n = 0; last.tied = !!e.slide; last.bend = e.bend ? { by: e.bend, n: e.n } : null; tick = Math.max(tick, 0.02 * e.vel);
          return;
        }
        const v = free(e.midi), first = !v.on;
        v.many = k.courses > 2 ? 3 : 2; v.midi = e.midi; v.left = e.n; v.n = 0; v.tied = !!e.slide; v.bend = e.bend ? { by: e.bend, n: e.n } : null; v.e = e; v.let = false;
        v.pan = clamp(((e.midi - 60) / 36) * k.wide, -0.6, 0.6);
        v.wait = Math.round(together * k.strum * (1.2 - 0.5 * e.vel) * (1 + 0.2 * hand.next()) * rate); v.first = first; v.on = true;
        v.every = e.tone === "tremolo" ? beat / (e.wob || 4) : 0; v.stroke = Math.round(e.f / (v.every || 1)); v.due = 0;
        last = v;
      },
      run(L, R, from, to) {
        if (quiet > rate && !others.length) return;
        for (let a = from; a < to;) {
          const m = Math.min(PIECE, to - a);
          l.fill(0); r.fill(0); box.fill(0);
          let any = false;
          for (const v of notes) {
            if (!v.on) continue;
            any = true;
            if (v.wait >= 0) {
              if (v.wait >= m) v.wait -= m;
              else if (!v.every) { pluck(v, v.e, v.e.vel, { first: v.first, up: v.e.tone === "up" }); v.wait = -1; }
              else {
                // Down and up by turns, the first of a beat leant on, none quite where or as hard as the last.
                const first = Math.abs((v.stroke * v.every) / beat - Math.round((v.stroke * v.every) / beat)) < 0.02;
                pluck(v, v.e, clamp(v.e.vel * (first ? 1.08 : 0.82) * (1 + 0.09 * hand.next()), 0.05, 1), { first: v.first, up: v.stroke % 2 === 1 });
                v.due += v.every; v.wait = Math.max(0, Math.round(v.due - v.n - m + 0.004 * rate * (1 + hand.next()))); v.stroke++; v.first = false;
              }
            }
            const pull = v.bend ? 2 ** ((v.bend.by / 12) * smooth(clamp((v.n / v.bend.n - 0.12) / 0.6, 0, 1))) : 1;
            one.fill(0);
            let sounds = false;
            for (const s of v.all) {
              if (!s.on) continue;
              sounds = true;
              s.f += (s.to * pull - s.f) * (1 - Math.exp(-m / rate / s.glide));
              const f = s.f, now = f * (1 + s.sharp * Math.exp(-s.t / rate / 0.05));
              if (Math.abs(now / s.tuned - 1) > 1e-6) { s.f = now; s.tune(); s.f = f; s.tuned = f; }
              s.add(one, 0, m);
            }
            v.left -= m; v.n += m;
            if (v.left <= 0 && !v.let) { v.let = true; if (v.every) v.wait = -1; v.every = 0; for (const s of v.all) { s.ring = Math.min(s.ring, k.lifted); s.tune(); } }
            if (!sounds && v.wait < 0) v.on = false;
            for (let i = 0; i < m; i++) { l[i] += one[i] * (1 - v.pan); r[i] += one[i] * (1 + v.pan); box[i] += one[i]; }
          }
          if (since < rate * 0.3) {
            // The finger's own noise, and the hand's weight on the box.
            const [fall, die] = [keep(0.0025, rate), keep(0.012, rate)];
            for (let i = 0; i < m; i++) { click.run(hand.next()); const t = click.band * tick; l[i] += t; r[i] += t; skin.run(hand.next()); box[i] += skin.low * thump * 3 + t; tick *= fall; thump *= die; }
            since += m;
          }
          if (others.length) {
            for (const s of others) { s.shake(box, m, k.sympathy); one.fill(0); s.add(one, 0, m); for (let i = 0; i < m; i++) { l[i] += one[i] * 0.7; r[i] += one[i] * 0.7; } }
          }
          // The box: its own notes, a little to each side, and all the rest straight through.
          for (let i = 0; i < m; i++) x[i] = (l[i] + r[i]) * 0.5 * k.direct;
          for (const q of rest) pass(q, x, 0, m);
          for (let i = 0; i < m; i++) { const side = (l[i] - r[i]) * 0.5 * k.direct; L[a + i] += x[i] + side; R[a + i] += x[i] - side; }
          for (const { s, g, side } of modes) for (let i = 0; i < m; i++) { s.run(box[i]); const y = s.band * g; L[a + i] += y * (1 - side); R[a + i] += y * (1 + side); }
          quiet = any ? 0 : quiet + m;
          a += m;
        }
      },
    };
  }, { level: -6, room: -14, loose: 0.004, rings: true, ...strip });
};

export const ROWS = {
  // Fitted to two: VSCO 2's concert harp and VCSL's folk harp (CC0).
  harp: { ring: 3.33, rings: 0.469, long: 2.41, share: 0.195, wear: 5.6, wears: 0.163, stiff: 0.000133, at: 0.247, ats: 0.15, slip: [0.000331, 7.99e-5], nail: 0.00832, knock: 0.18, knocks: 342, under: 104, over: 10200, tilt: -1.11, direct: 0.786, scrape: 0.0345, stiffs: 0.8, body: [[104, 5.37, 0.557], [215, 9.84, 0.578], [308, 4.75, 0.612], [627, 7.44, 0.368], [1130, 7.97, 0.183]], lifted: 6, neck: false, strum: 0.02, most: 20, wide: 0.5 },
  // Fitted to two: FreePats' Spanish guitar (CC0) and the University of Iowa's.
  nylon: { ring: 3.21, rings: 0.401, long: 3.95, share: 0.46, wear: 5.4, wears: 0.655, stiff: 5.57e-5, at: 0.206, ats: 0.246, slip: [0.000399, 0.000113], nail: 0.0522, knock: 0.228, knocks: 123, under: 128, over: 5590, tilt: 3.52, direct: 0.358, scrape: 0.0722, body: [[85.5, 12.1, 0.793], [218, 10.6, 1.21], [252, 18.7, 0.451], [436, 22, 0.271], [573, 7.5, 0.243], [1050, 4.69, 0.172]] },
  // Fitted to FSS (FreePats, GPL with an exception), a Seagull played with a pick.
  steel: { ring: 4.26, rings: 0.609, long: 1.83, share: 0.472, wear: 2.88, wears: 0.114, stiff: 0.000124, at: 0.129, ats: -0.236, slip: [9.62e-5, 1.97e-5], nail: 0.144, knock: 0.178, knocks: 130, under: 112, over: 14000, tilt: 1.62, direct: 0.427, scrape: 0.0533, body: [[100, 15.4, 1.34], [198, 10.7, 0.754], [258, 15.2, 0.385], [398, 7.15, 0.151], [766, 5.83, 0.255], [1390, 4.56, 0.138]] },
  // Fitted to its near relative the dan tranh (VCSL, CC0): no koto was to be had.
  koto: { ring: 1.69, rings: 0.3, long: 1.74, share: 0.7, wear: 4.67, wears: 0.368, stiff: 8.54e-5, at: 0.0425, ats: -0.285, slip: [7.86e-5, 1.80e-5], nail: 0.136, knock: 0.263, knocks: 159, under: 252, over: 10200, tilt: -6.37, direct: 0.843, scrape: 0.0447, body: [[136, 6.13, 0.197], [282, 9.66, 0.556], [614, 9.14, 0.751], [1110, 6.9, 0.284]], lifted: 5, neck: false, strum: 0.02 },

  // No recording of these was to be had. Their strings are what they are made of
  // (length, gut, nylon or steel), their boxes from what has been measured.
  // Lute: gut in pairs, plucked with flesh; the air of its bowl by 120 Hz, the first of its top by 180, 280 (Firth 1977).
  lute: { ring: 1.7, long: 2.6, courses: 2, cents: 2.5, wear: 13, stiff: 6e-5, at: 0.15, slip: [3.6e-4, 1.5e-4], nail: 0.03, knock: 0.2, knocks: 120, body: [[118, 9, 0.5], [182, 11, 0.6], [282, 11, 0.5], [425, 9, 0.4], [640, 8, 0.3], [1050, 6, 0.2]], under: 120, over: 4200 },
  // Oud: a finger on bare wood ends the string (it rings half as long), a long quill; its bowl by 112, 196 and 325 Hz.
  oud: { ring: 1.0, long: 3.2, courses: 2, cents: 3, wear: 17, stiff: 5e-5, at: 0.125, slip: [2.2e-4, 9e-5], nail: 0.1, knock: 0.35, knocks: 110, body: [[112, 10, 0.8], [196, 11, 0.8], [325, 10, 0.5], [540, 8, 0.3], [900, 6, 0.2]], under: 90, over: 2600, lifted: 0.09, bend: 0.004 },
  // Kora: nylon over a high bridge on a skin on half a gourd, thumbs and forefingers, nothing stops it.
  kora: { ring: 1.6, long: 2.2, wear: 14, stiff: 1.5e-4, at: 0.22, slip: [2.4e-4, 1e-4], nail: 0.06, knock: 0.4, knocks: 140, body: [[140, 6, 0.7], [330, 7, 0.5], [620, 6, 0.4], [1150, 5, 0.3], [2100, 4, 0.2]], under: 100, over: 4600, lifted: 3, neck: false, strum: 0.015, most: 21, wide: 0.4, sympathy: 0.0006, others: 53 },
  // Kanun: three strings of nylon a note, ring picks, skins under the bridge.
  kanun: { ring: 1.3, long: 3.6, courses: 3, cents: 3.5, wear: 9, stiff: 7e-5, at: 0.17, slip: [1.5e-4, 4.5e-5], nail: 0.25, knock: 0.3, knocks: 200, body: [[205, 7, 0.5], [370, 8, 0.5], [610, 7, 0.4], [980, 6, 0.3], [1900, 4, 0.2]], under: 150, over: 7000, lifted: 1.5, neck: false, strum: 0.02 },
  // Tambura: steel in pairs on a long neck and a small bowl.
  tambura: { ring: 1.8, long: 2.8, courses: 2, cents: 2.6, wear: 6, stiff: 1e-4, at: 0.1, slip: [1.5e-4, 4e-5], nail: 0.22, knock: 0.2, knocks: 190, body: [[190, 9, 0.4], [340, 10, 0.5], [560, 8, 0.4], [900, 7, 0.3], [2000, 4, 0.2]], under: 150, over: 8000 },
  // Sitar and tanpura: steel over a broad flat bridge, on which it lies down and lifts again. That shortens it once a
  // swing, so its low partials feed its high ones: the top comes up after the stroke (Raman 1921; Siddiq 2012).
  sitar: { ring: 3.2, long: 1.6, share: 0.25, cents: 1, wear: 5, stiff: 0, at: 0.1, slip: [9e-5, 4e-5], nail: 0.15, knock: 0.15, knocks: 160, body: [[160, 8, 0.4], [290, 8, 0.4], [510, 7, 0.4], [930, 6, 0.3], [1700, 4, 0.3]], under: 130, over: 7500, lifted: 0.4, lies: 9e-4, sympathy: 0.0012, others: 61, bend: 0.005 },
  tanpura: { ring: 6.5, long: 1.4, share: 0.3, cents: 1.4, wear: 3, stiff: 0, at: 0.25, slip: [3e-4, 1.6e-4], nail: 0.005, knock: 0.08, knocks: 95, body: [[95, 8, 0.5], [230, 8, 0.5], [420, 8, 0.4], [850, 6, 0.3], [1600, 4, 0.2]], under: 80, over: 6500, lifted: 5, neck: false, lies: 1.2e-3, most: 8 },
};
const OCTAVES = { oud: 3, tanpura: 3 }, TRIMS = { harp: 0, nylon: 7, steel: 8.5, lute: 7.5, oud: 4.5, koto: 17, kora: 6, kanun: 1, tambura: 6.5, sitar: 8.5, tanpura: 0.5 };
const make = (row) => (strip = {}) => strung(ROWS[row], { octave: OCTAVES[row] ?? 4, trim: TRIMS[row] ?? 0, ...strip });
export const harp = make("harp"), nylon = make("nylon"), steel = make("steel"), lute = make("lute"), oud = make("oud"), koto = make("koto");
export const kora = make("kora"), kanun = make("kanun"), tambura = make("tambura"), sitar = make("sitar"), tanpura = make("tanpura");
