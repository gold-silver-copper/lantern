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
    return { name: x.name, bars: x.bars, heat: x.heat, beat, song };
  });
  songs.push({ n, scenes, hist, s, first: s.events.filter((e) => e.p === tune).slice(0, 18) });
}
const apart = (a, b) => { const keys = new Set([...a.keys(), ...b.keys()]); let sum = 0; for (const k of keys) { const [x, y] = [a.get(k) ?? new Set(), b.get(k) ?? new Set()]; const same = [...x].filter((v) => y.has(v)).length; sum += 1 - same / Math.max(x.size, y.size); } return keys.size ? sum / keys.size : null; };
const next = (key) => songs.flatMap(({ scenes }) => { const own = scenes.filter((x) => x.bars >= 4 && x[key].size > 8 && x.heat >= 0.85); return own.slice(1).map((x, i) => apart(x[key], own[i][key])); });
/** What has become of it where it goes furthest: both versions have a scene called so. (After it all of it comes home.) */
const worst = (key) => songs.flatMap(({ scenes }) => { const own = scenes.filter((x) => x.bars >= 4 && x[key].size > 8 && x.heat >= 0.5), worse = scenes.find((x) => x.name === "worse"); return own.length > 1 && worse[key].size ? [apart((own[0] === worse ? own[1] : own[0])[key], worse[key])] : []; });
const ends = (key) => songs.flatMap(({ scenes }) => { const own = scenes.filter((x) => x.bars >= 4 && x[key].size > 8 && x.heat >= 0.5); return own.length > 1 ? [apart(own[0][key], own.at(-1)[key])] : []; });
const cos = (a, b) => { let [x, y, z] = [0, 0, 0]; a.forEach((v, i) => { x += v * b[i]; y += v * v; z += b[i] ** 2; }); return x / Math.sqrt(y * z || 1); };
const lcs = (a, b) => { const d = Array.from({ length: a.length + 1 }, () => new Int16Array(b.length + 1)); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]); return d[a.length][b.length] / Math.max(a.length, b.length, 1); };
const pairs = (f) => mean(songs.flatMap((a, i) => songs.slice(i + 1).map((b) => f(a, b))));
const rhythm = (x) => x.first.slice(1).map((e, i) => Math.round(((e.f - x.first[i].f) / x.s.perBeat) * 4));
console.log(`${where}: ${songs.length} songs, ${Math.min(...songs.map((x) => x.s.sounding / 48000)).toFixed(0)} to ${Math.max(...songs.map((x) => x.s.sounding / 48000)).toFixed(0)} s`);
console.log(`one hot scene to the next: drums ${round(mean(next("beat")))}, tune ${round(mean(next("song")))} unlike; the first to the last: drums ${round(mean(ends("beat")))}, tune ${round(mean(ends("song")))}; the first to the worst: drums ${round(mean(worst("beat")))}, tune ${round(mean(worst("song")))}`);
console.log(`song to song: kick and snare ${round(pairs((a, b) => cos(a.hist, b.hist)))}, tune's rhythm ${round(pairs((a, b) => lcs(rhythm(a), rhythm(b))))}, order of scenes ${round(pairs((a, b) => lcs(a.scenes.map((x) => x.name), b.scenes.map((x) => x.name))))}, heat ${round(pairs((a, b) => lcs(a.scenes.map((x) => `${x.bars}${Math.round(5 * x.heat)}`), b.scenes.map((x) => `${x.bars}${Math.round(5 * x.heat)}`))))} alike`);
console.log(`orders ${new Set(songs.map((x) => x.scenes.map((s) => s.name).join())).size}; written in ${mean(spent.slice(5)).toFixed(0)} ms, ${Math.max(...spent.slice(5)).toFixed(0)} at most`);
