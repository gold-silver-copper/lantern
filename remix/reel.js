// The recording and the three lines the band can hear. A reel is an instrument like any other: the desk, seek and the ghost all see the same notes.
import { Voice } from "../ghost/kit.js";
import { told } from "../ghost/song.js";
import { player } from "../players/dsp.js";
import { readKey } from "../music/song.js";
import { Cut } from "./cut.js";

function degree(pc, key, low) {
  if (pc === null) return null;
  const note = (pc - key.tonic + 12) % 12;
  const distance = (x) => Math.min(Math.abs(x - note), 12 - Math.abs(x - note));
  const at = key.scale.reduce((a, x, i) => distance(x) < distance(key.scale[a]) ? i : a, 0);
  const step = at + 1, midi = key.tonic + key.scale[at];
  return low ? step + (midi < 4 ? 7 : midi >= 16 ? -7 : 0) : step;
}

function listen(memories, from, home, meter, key) {
  const heard = memories[from], hook = memories[home];
  if (!heard || !hook) throw new Error("That phrase isn't on this record.");
  const scale = readKey(key), length = 4 * meter;
  const line = (notes, low = false) => {
    const tune = [];
    for (const pc of notes) {
      const n = degree(pc, scale, low), last = tune.at(-1), b = length / notes.length;
      if (last && last[0] === n) last[1] += b; else tune.push([n, b]);
    }
    return new Voice("voice", []).play(tune);
  };
  const cut = (at, beats, speed = 1) => [1, beats, { tone: { from, at, length, speed, beats } }];
  const bass = line(heard.roots, true), chords = bass.tune.map(([n, beats]) => [[n, n+2, n+4], beats]);
  return { voice: line(heard.tune), hook: line(hook.tune), bass, chords, cut };
}

function reel({ track, parts, memories }, layer, late) {
  return player(() => {
    let head, cue = 0;
    const cues = [];
    function ready(events, begin) {
      if (!(track.l instanceof Blob)) return [];
      const reader = new FileReaderSync();
      for (const e of events) {
        if (e.f + e.n <= begin) continue;
        const { from } = e.tone;
        if (cues.at(-1)?.from === from) continue;
        const marks = memories[from].marks, start = Math.max(0, Math.floor(marks[0])-4096), end = Math.ceil(marks.at(-1))+4096;
        const read = (side, Type) => new Type(reader.readAsArrayBuffer(side.slice(start*Type.BYTES_PER_ELEMENT, end*Type.BYTES_PER_ELEMENT)));
        const both = (x, Type) => ({ l: read(x.l, Type), r: read(x.r, Type) });
        const job = { from, f: e.f, start, first: true, at: e.f - 96000, after: e.f - 144000, make() {
          if (layer === "band") job.track = both(track, Float32Array);
          if (from < parts?.known) {
            if (layer === "band") job.drums = both(parts.drums, Int16Array);
            if (memories[from].sung) job.voice = both(parts.voice, Int16Array);
          }
          job.ready = true;
        } };
        cues.push(job);
      }
      return cues;
    }
    function strike(e, elapsed = 0) {
      if (e.whole) return strike(e.whole, e.f - e.began);
      const { from, at, length, speed, beats } = e.tone, { marks, gain, sung } = memories[from], n = e.n - elapsed;
      while (cues[cue+1]?.f <= e.f) cues[cue++] = null;
      const job = cues[cue];
      if (job && !job.ready) { late(); job.make(); }
      const source = job ? job.track : track, stems = job ? job : parts;
      const tapes = [], add = (x, g) => tapes.push({ l: x.l, r: x.r, g: g * gain * (x === source ? 1 : parts.grain ?? 1) });
      if (layer === "voice") { if (!sung || !stems?.voice) return; add(stems.voice, 1.25); }
      else { add(source, 1); if (stems?.drums) { add(stems.drums, -0.73); if (sung) add(stems.voice, -1); } }
      const sample = (x) => { const t = x * (marks.length - 1) / length, i = Math.max(0, Math.min(marks.length - 2, Math.floor(t))); return marks[i] + (t - i) * (marks[i+1] - marks[i]) - (job?.start ?? 0); };
      const first = at + elapsed / e.n * beats;
      const way = Array.from({ length: Math.max(2, Math.ceil(beats * 2) + 1) }, (_, i) => sample(first + (at + beats - first) * i / Math.max(1, Math.ceil(beats * 2))));
      const plain = speed === 1 && beats >= 0.75;
      head = new Cut(tapes, { n, from: speed < 0 ? way.at(-1) : way[0], rate: speed, way: plain ? way : null, gain: 0.65 + 0.35 * e.heat, into: 160, out: 240 });
      return head;
    }
    return { ready, note: strike, resume: strike, run(L, R, a, b) { if (head && !head.run(L, R, a, b-a)) head = null; } };
  }, { cut: layer === "voice" ? 80 : 65, duck: layer === "voice" ? 0.08 : 0.32 });
}

export function concert(input, program, late) {
  const kit = ({ bar }) => {
    const heard = input.memories.slice(0, Math.floor(bar / 4) + 1);
    return { listen: (...args) => listen(heard, ...args), reel: (layer) => new Voice("reel", [layer]) };
  };
  const instruments = { reel: (layer) => reel(input, layer, late) };
  return () => told(program.genre, program, { kit, instruments, master: { loud: 1, top: -1.5 }, house: { drums: { level: -4, press: 0.24, room: -20 } } });
}
