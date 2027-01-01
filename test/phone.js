// node test/phone.js URL: the site on a phone-sized screen in Chrome, as it is staged. (It wants playwright-core: npm install --no-save playwright-core.)
import { chromium } from "playwright-core";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true });
  page.on("console", msg => console.log(msg.text()));
  page.on("pageerror", error => { throw error; });
  page.on("response", r => { if (r.status() >= 400) throw Error(r.url()); });
  await page.goto(process.argv[2]);
  const ready = async condition => {
    await page.waitForFunction(condition, undefined, { timeout: 30000 }).catch(async error => {
      throw Error(await page.locator("#why").innerText(), { cause: error });
    });
  };
  await ready(() => window.ghost?.host.sandbox);
  await page.locator("#run").tap();
  await ready(() => window.ghost.host.status.frame > 0);
  // (Every commit is there; and a finger in the code has the ghost wait.)
  await page.evaluate(() => { if (document.querySelectorAll("#log li").length !== window.ghost.at.score.sections.length) throw Error("a commit is missing"); });
  await page.locator("#code").tap({ position: { x: 120, y: 200 } });
  await ready(() => !window.ghost.typed.hidden && window.ghost.at.commits.length < window.ghost.at.story.length);
  // (And each genre has a next one, that plays and fits the screen.)
  await page.evaluate(() => window.ghost.release());
  for (const genre of await page.evaluate(() => [...document.querySelectorAll("#files a")].map((a) => a.dataset.genre))) {
    await page.evaluate((genre) => { location.hash = `#${genre}/1`; }, genre);
    await page.waitForFunction((genre) => { const { at, host } = window.ghost; return at.genre === genre && at.n === 1 && at.score && host.status.frame > 0; }, genre, { timeout: 30000 });
    await page.locator("#next").tap();
    await page.waitForFunction(() => { const { at, host } = window.ghost; return at.n !== 1 && at.score && host.status.frame > 0; }, undefined, { timeout: 30000 });
    const seen = await page.evaluate(() => ({ title: document.title, hash: location.hash, wide: document.documentElement.scrollWidth }));
    if (seen.wide > 375) throw Error(`${seen.hash} is ${seen.wide} wide`);
    console.log(`${seen.hash} ${seen.title}`);
  }
} finally {
  await browser.close();
}
