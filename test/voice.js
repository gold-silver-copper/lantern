// How much the net leaves in the voice, including on songs with no singer.
import { prepared } from "../ear/guest.js";
import { melody } from "../ear/tune.js";
import { net, partsOf } from "./net.js";
import { songOf, RATE } from "./by-ear.js";

const run = await net();
for (const name of process.argv.slice(2)) {
  const { song, voice } = await songOf("../scores", name), { vl, vr, dl, dr, grain } = await partsOf(song, run);
  const energy = (l, r, gain) => {
    const out = [];
    for (let a = 0; a < l.length; a += RATE / 4) {
      let power = 0;
      for (let i = a; i < Math.min(a + RATE / 4, l.length); i += 7) power += l[i] ** 2 + r[i] ** 2;
      out.push(power * gain ** 2);
    }
    return out.sort((x, y) => x - y);
  };
  const sum = (a) => a.reduce((x, y) => x + y, 0), v = energy(vl, vr, grain), a = energy(song.l, song.r, 1);
  const { heard: h, tape, who } = prepared(song, { voice: { l: vl, r: vr }, drums: { l: dl, r: dr }, grain });
  const db = (x) => (10 * Math.log10(x)).toFixed(1);
  const line = melody(tape.v, h), duration = line.reduce((n, [, b]) => n + b, 0), stable = line.reduce((n, [, b]) => n + (b >= 0.5 ? b : 0), 0);
  console.log(`${name} pitched ${line.length} notes, ${(duration / (4 * h.bars)).toFixed(3)} of song, ${(stable / (4 * h.bars)).toFixed(3)} sustained`);
  console.log(`NET ${name} tuned ${who.tuned} bpm ${h.bpm.toFixed(1)} singer ${h.somebody.toFixed(2)}/${Number(!!voice)} dB ${db(sum(v) / sum(a))}, 50/80/90/95/99th vs song's 95th ${[0.5, 0.8, 0.9, 0.95, 0.99].map((p) => db(v[Math.floor(p * v.length)] / a[Math.floor(0.95 * a.length)])).join(" ")}`);
}
