// The record has two lives: the band reads its notes; the needle plays its sound.
import { Voice } from "../ghost/kit.js";
import { told } from "../ghost/song.js";
import { player } from "../players/dsp.js";

/** Make a part of the record into a player the others can hear. All times it gives out are in the band's beats. */
function page({ beats, chords, bass, tune, grid, key, form, meter }, start, length, speed) {
  if (!(Number.isFinite(start) && length > 0 && length <= 512 && speed > 0 && speed <= 8)) throw new RangeError("give record a starting beat, length and speed");
  const period = beats.length - 1, wrap = (b) => ((b % period) + period) % period;
  const frame = (b) => { const i = Math.floor(b); return beats[i] + (beats[i + 1] - beats[i]) * (b - i); };
  const degree = (midi) => {
    const n = (midi + 120 - key.tonic) % 12;
    let d = 0;
    for (let i = 1; i <= 7; i++) if (Math.abs((key.scale[i] ?? 12) - n) < Math.abs(key.scale[d] - n)) d = i;
    return d + 1;
  };
  const at = (t) => wrap(start + t / speed);
  function root(t) {
    const k = at(t), low = bass[Math.floor(k * 2)], chord = chords[Math.floor(k)];
    const d = degree(low?.sure > 0.54 && low.midi ? low.midi : chord?.root ?? key.tonic);
    return key.tonic + (key.scale[d - 1] ?? 12) >= 16 ? d - 7 : d;
  }
  const line = (beat, span) => {
    const out = []; let end = 0;
    for (const e of tune) {
      const t = (e.at / grid - beat) * speed, stop = Math.min(span, t + e.long * speed / grid);
      if (e.sure < 0.2 || t >= span || stop <= end) continue;
      if (t > end) out.push([null, t - end]);
      out.push([degree(e.midi), stop - Math.max(t, end)]); end = stop;
    }
    if (end < span) out.push([null, span - end]);
    return new Voice("recording", []).play(out);
  };
  const cut = (t, long = 1, pitch = 0, back = false) => {
    if (!Number.isFinite(t) || !(long > 0 && long <= 512) || !(Math.abs(pitch) <= 48)) throw new RangeError("a cut needs its beat, length, and pitch within four octaves");
    const b = at(t), last = Math.min(period - 1e-6, b + long / speed), from = frame(b), to = frame(last);
    // One continuous pass, not a new attack on every beat. The needle still follows a drummer who speeds up.
    const path = Array.from({ length: Math.ceil(long) }, (_, i) => frame(Math.min(last, b + i / speed)));
    return [1, long, { sample: { from, to, pitch, back, path: [...path, to] } }];
  };
  const whole = () => start >= 0 && start + length / speed <= period ? [cut(0, length)] : Array.from({ length }, (_, i) => cut(i));
  const bars = Array.from({ length: Math.ceil(length / meter) }, (_, i) => root(i * meter));
  return { voice: line(start, length), hook: line(form.hook.beat, meter * 2), root, chords: bars, cut, whole,
    beats: Array.from({ length }, (_, i) => i), tape: (mix = 0, drums = 0) => new Voice("recording", [mix, drums]) };
}

// Align the next grain with its predecessor. Search both sides of the beat, coarsely first, then sample by sample.
function seam(x, old, target) {
  let best = target, score = -Infinity;
  function tryAt(i) {
    let xy = 0, xx = 1;
    for (let j = 0; j < 480; j += 6) { const a = x[i + j] ?? 0; xy += a * (x[old + j] ?? 0); xx += a * a; }
    const y = xy / Math.sqrt(xx) - Math.abs(i - target) * 0.4;
    if (y > score) { best = i; score = y; }
  }
  tryAt(target);
  for (let i = target - 450; i <= target + 450; i += 10) tryAt(i);
  const near = best;
  for (let i = near - 9; i <= near + 9; i++) tryAt(i);
  return best;
}

/** A stereo needle. A cut played straight keeps its pitch even where a drummer ran ahead of the beat. */
function needle({ tracks: [left, right, voice, drums], level, voiceLevel }, mix, remove) {
  const gain = 0.184 / Math.max(0.0001, level) / 16384, lift = Math.min(4, level / Math.max(0.0001, voiceLevel));
  const sample = (side, i) => ((side[i] ?? 0) - remove * (drums[i] ?? 0)) * (1 - mix) + lift * mix * (voice[i] ?? 0);
  return player(() => {
    let at = 0, n = 0, origin, step, path, offset, previous, age, plain;
    const target = () => {
      const t = at / n * (path.length - 1), i = Math.floor(t);
      return Math.round(path[i] + (path[i + 1] - path[i]) * (t - i));
    };
    return {
      note(e) {
        const { from, to, pitch, back } = e.sample;
        n = e.whole?.n ?? e.n; at = n - e.n;
        plain = !back && !pitch;
        origin = back ? to - 1 : from;
        step = (back ? -1 : 1) * 2 ** (pitch / 12);
        path = e.sample.path;
        offset = target(); previous = offset; age = 0;
      },
      run(l, r, from, to) {
        for (let i = from; i < to && at < n; i++, at++, age++) {
          if (plain && age === 2160) {
            previous = offset + age;
            const next = target();
            offset = Math.abs(previous - next) < 60 ? previous : seam(mix > 0.5 ? voice : left, previous, next); age = 0;
          }
          const k = plain ? offset + age : origin + step * at, a = Math.floor(k), f = k - a;
          const g = gain * Math.min(1, at / 96, (n - at) / 180);
          let x = sample(left, a), y = sample(right, a);
          if (plain && age < 480 && offset !== previous) {
            const w = 1 - age / 480;
            x += w * (sample(left, previous + age) - x); y += w * (sample(right, previous + age) - y);
          } else if (f) {
            x += f * (sample(left, a + 1) - x); y += f * (sample(right, a + 1) - y);
          }
          l[i] += g * x; r[i] += g * y;
        }
      },
    };
  }, { duck: 0.18, cut: 44 });
}

/** The score runs in the same sandbox as any other song. No sample data is in the text. */
export function band(record, program) {
  const inputs = { record: (...args) => page(record, ...args) };
  const makers = { recording: (mix, drums) => needle(record, mix, drums) };
  return told(program.genre, program, { inputs, makers, master: { loud: 1.5, top: 0 }, house: {} });
}
