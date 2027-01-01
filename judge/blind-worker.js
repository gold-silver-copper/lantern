// One app at work on one song, for the blind hearing: in a worker of its own, so that what one does to the page or to the memory is nobody else's.
onmessage = async ({ data: { name, song, parts, genre, seed } }) => {
  try {
    const { remix } = await import(name === "amenable" ? "/in/amenable/bakeoff.js" : `/in/${name}/remix.js`), { loudness } = await import("./ear.js"), t = performance.now(), { l, r } = await remix(song, { parts, genre, seed }), took = (performance.now() - t) / 1000;
    // (All are as loud: else the loudest is the best.)
    const { lufs, each } = loudness({ l, r }); let peak = 0; for (const x of [l, r]) for (const y of x) peak = Math.max(peak, Math.abs(y));
    const gain = Math.min(10 ** ((-14 - lufs) / 20), 0.98 / peak); for (const x of [l, r]) for (let i = 0; i < x.length; i++) x[i] *= gain;
    let at = 0, best = -Infinity; for (let i = 20; i < each.length - 40; i++) { const mean = (a, b) => each.slice(a, b).reduce((s, x) => s + 10 ** (x / 10), 0) / (b - a), rise = 10 * Math.log10(mean(i, i + 40) / mean(i - 20, i)) + 0.5 * 10 * Math.log10(mean(i, i + 40)); if (rise > best) { best = rise; at = i / 10; } }
    postMessage({ l, r, took, blow: at }, [l.buffer, r.buffer]);
  } catch (error) { postMessage({ wrong: String(error?.message ?? error) }); }
};
