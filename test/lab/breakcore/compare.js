// node test/lab/breakcore/compare.js ROOT [MANY]: breakcore songs in numbers, from their scores alone, so that any version can be asked.
import { resolve } from "node:path";
const [where, many = "100"] = process.argv.slice(2), root = resolve(where);
const { perform, write } = await import(`${root}/music/song.js`), { default: exported } = await import(`${root}/songs/breakcore.js`);
const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), round = (x) => x.toFixed(2);
const songs = [], spent = [];
for (let n = 1; n <= +many; n++) {
  const t = performance.now(), s = perform(write(exported, `breakcore/${n}`));
  spent.push(performance.now() - t);
  const drums = s.players.indexOf("drums"), tune = s.players.indexOf("tune"), hist = new Float64Array(32);
  // Each scene as what is struck and what is sung on each sixteenth.
  const scenes = s.sections.map((x) => {
    const long = (x.n / x.bars / s.meter / 4), beat = new Map(), song = new Map(), put = (m, k, v) => m.set(k, new Set([...(m.get(k) ?? []), v]));
    for (const e of s.events) if (e.f >= x.f - 9 && e.f < x.f + x.n - 9) {
      const at = Math.round((e.f - x.f) / long);
      if (e.p === tune) put(song, at, e.midi % 12);
      if (e.p !== drums) continue;
      if (e.hit) { put(beat, at, e.hit); continue; }
      const speed = e.rate / (e.slow ?? 1), span = (e.n / s.perBeat) * speed;
      for (const h of e.tape.beat.events) { const d = Number(h.at) - e.from; if (d < 0 || d >= span || h.vel < 0.5) continue; const k = at + Math.floor(((e.rev ? span - d : d) / speed) * 4 + 0.01), hit = h.hit === "bass" ? "kick" : h.hit; put(beat, k, hit); if (/kick|snare/.test(hit)) hist[(hit === "kick" ? 0 : 16) + (k % (4 * s.meter)) % 16]++; }
    }
    return { name: x.name, bars: x.bars, heat: x.heat, meter: s.meter, beat, song };
  });
  songs.push({ n, scenes, hist, s, first: s.events.filter((e) => e.p === tune).slice(0, 18) });
}
// Feet and hands alone, four bars of each: a hat on every eighth says nothing, and a scene of four bars is not half
// unlike one of eight. ("caught" is no beginning: it is the end, heard too soon.)
const heard = (x, key) => new Map([...x[key]].filter(([k]) => k < 16 * x.meter).map(([k, v]) => [k, key === "beat" ? new Set([...v].filter((h) => /kick|snare/.test(h))) : v]).filter(([, v]) => v.size));
const apart = (a, b) => { const keys = new Set([...a.keys(), ...b.keys()]); let sum = 0; for (const k of keys) { const [x, y] = [a.get(k) ?? new Set(), b.get(k) ?? new Set()]; sum += 1 - [...x].filter((v) => y.has(v)).length / Math.max(x.size, y.size); } return keys.size ? sum / keys.size : 0; };
const loud = ({ scenes }, key) => scenes.filter((x) => x.bars * x.meter >= 16 && x[key].size > 8 && x.heat >= 0.55 && !/caught|half of it|click/.test(x.name));
const next = (key) => songs.flatMap((song) => { const own = loud(song, key).filter((x) => x.heat >= 0.85); return own.slice(1).map((x, i) => apart(heard(x, key), heard(own[i], key))); });
const worst = (key) => songs.flatMap((song) => { const [first] = loud(song, key), worse = song.scenes.find((x) => x.name === "worse"); return first && first !== worse && worse[key].size ? [apart(heard(first, key), heard(worse, key))] : []; });
const cos = (a, b) => { let [x, y, z] = [0, 0, 0]; a.forEach((v, i) => { x += v * b[i]; y += v * v; z += b[i] ** 2; }); return x / Math.sqrt(y * z || 1); };
const lcs = (a, b) => { const d = Array.from({ length: a.length + 1 }, () => new Int16Array(b.length + 1)); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]); return d[a.length][b.length] / Math.max(a.length, b.length, 1); };
const pairs = (f) => mean(songs.flatMap((a, i) => songs.slice(i + 1).map((b) => f(a, b))));
const rhythm = (x) => x.first.slice(1).map((e, i) => Math.round(((e.f - x.first[i].f) / x.s.perBeat) * 4));
console.log(`${where}: ${songs.length} songs, ${Math.min(...songs.map((x) => x.s.sounding / 48000)).toFixed(0)} to ${Math.max(...songs.map((x) => x.s.sounding / 48000)).toFixed(0)} s`);
console.log(`one hot scene to the next: drums ${round(mean(next("beat")))}, tune ${round(mean(next("song")))} unlike; the first to the worst: drums ${round(mean(worst("beat")))}, tune ${round(mean(worst("song")))}`);
console.log(`song to song: kick and snare ${round(pairs((a, b) => cos(a.hist, b.hist)))}, tune's rhythm ${round(pairs((a, b) => lcs(rhythm(a), rhythm(b))))}, order of scenes ${round(pairs((a, b) => lcs(a.scenes.map((x) => x.name), b.scenes.map((x) => x.name))))}, heat ${round(pairs((a, b) => lcs(a.scenes.map((x) => `${x.bars}${Math.round(5 * x.heat)}`), b.scenes.map((x) => `${x.bars}${Math.round(5 * x.heat)}`))))} alike`);
console.log(`orders ${new Set(songs.map((x) => x.scenes.map((s) => s.name).join())).size}; written in ${mean(spent.slice(5)).toFixed(0)} ms, ${Math.max(...spent.slice(5)).toFixed(0)} at most`);
