// node test/lab/live.js URL GENRE:N...: songs on a published page in a real Chrome, begun as somebody would who opens their address and clicks. What is said here is counted by the sound card's own thread.
import { chromium } from "playwright-core";

const [url, ...songs] = process.argv.slice(2), browser = await chromium.launch({ channel: "chrome", args: ["--autoplay-policy=no-user-gesture-required"] });
let wrong = 0;
for (const song of songs) {
  const page = await browser.newPage(), faults = [];
  page.on("pageerror", (e) => faults.push(e.message)); page.on("response", (r) => { if (r.status() >= 400) faults.push(`${r.status()} ${r.url()}`); });
  try {
    await page.goto(`${url}#${song.replace(":", "/")}`);
    await page.waitForFunction(() => window.lantern?.score, undefined, { timeout: 30000 });
    const it = await page.evaluate(async () => {
      const { host, score } = window.lantern, wait = (ms) => new Promise((go) => setTimeout(go, ms)), t = performance.now();
      document.getElementById("play").click();
      while (!(host.status.frame > 0)) { if (performance.now() - t > 20000) return null; await wait(20); }
      const heard = (performance.now() - t) / 1000, first = host.status.frame, clock = host.context.currentTime;
      let peak = 0;
      while (host.context.currentTime - clock < 10) { await wait(20); peak = Math.max(peak, host.status.peak); }
      return { title: score.title ?? document.title, heard, played: (host.status.frame - first) / 48000, gaps: host.status.gaps, bad: host.status.bad, peak, say: document.getElementById("say").className };
    });
    const good = it && it.played > 8 && !it.gaps && !it.bad && it.peak > 0.05 && it.peak <= 1 && !faults.length;
    if (!good) wrong++;
    console.log(`${good ? "plays" : "FAILS"}  ${song.padEnd(18)} ${it ? `"${it.title}", heard after ${it.heard.toFixed(1)} s, ${it.played.toFixed(1)} s played, ${it.gaps} gaps, ${it.bad} bad, peak ${it.peak.toFixed(2)}` : "never heard"} ${faults.join("; ")}`);
  } catch (e) { wrong++; console.log(`FAILS  ${song}: ${e.message.split("\n")[0]} ${faults.join("; ")}`); }
  await page.close();
}
console.log(`== ${songs.length - wrong} of ${songs.length} play on ${url}`);
await browser.close(); process.exitCode = wrong ? 1 : 0;
