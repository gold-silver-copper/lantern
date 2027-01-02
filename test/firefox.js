// A Firefox to drive, by WebDriver BiDi: no window, no sound, a profile of its own.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

/** How long it may take over one thing, in ms. */
const PATIENCE = 180000;

export async function firefox({ prefix = [], prefs = {} } = {}) {
  const profile = mkdtempSync(join(tmpdir(), "muzyka-"));
  const all = {
    "media.volume_scale": "0.0", "media.autoplay.default": 0, "browser.shell.checkDefaultBrowser": false,
    "datareporting.policy.dataSubmissionEnabled": false, "toolkit.telemetry.reportingpolicy.firstRun": false,
    "browser.aboutwelcome.enabled": false, "app.update.enabled": false, "remote.active-protocols": 1, ...prefs,
  };
  writeFileSync(join(profile, "user.js"), Object.entries(all).map(([k, v]) => `user_pref(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join("\n"));
  const [program, ...first] = [...prefix, "firefox"];
  const child = spawn(program, [...first, "--headless", "--no-remote", "--profile", profile, "--remote-debugging-port", "0", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const url = await new Promise((done, no) => {
    let said = "";
    child.stderr.on("data", (d) => { said += d; const m = /WebDriver BiDi listening on (ws:\S+)/.exec(said); if (m) done(m[1]); });
    child.on("exit", () => no(new Error(`firefox ended: ${said.slice(-500)}`)));
    setTimeout(() => no(new Error(`firefox did not answer: ${said.slice(-500)}`)), 60000).unref();
  });
  const socket = new WebSocket(`${url}/session`);
  await new Promise((done, no) => { socket.onopen = done; socket.onerror = no; });
  const waiting = new Map();
  const log = [];
  let id = 0;
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.type === "event") { if (m.method === "log.entryAdded") log.push(`${m.params.level}: ${m.params.text}`); return; }
    const [done, no] = waiting.get(m.id) ?? [];
    waiting.delete(m.id);
    m.type === "error" ? no?.(new Error(`${m.error}: ${m.message}`)) : done?.(m.result);
  };
  /** (A browser that hangs says nothing: then it is said here what it was asked.) */
  const send = (method, params = {}) => new Promise((done, no) => {
    const own = ++id, late = setTimeout(() => { waiting.delete(own); no(new Error(`firefox has not answered for ${PATIENCE / 1000} s: ${method} ${JSON.stringify(params).slice(0, 300)}`)); }, PATIENCE), over = (f) => (x) => { clearTimeout(late); f(x); };
    waiting.set(own, [over(done), over(no)]); socket.send(JSON.stringify({ id: own, method, params }));
  });
  await send("session.new", { capabilities: {} });
  await send("session.subscribe", { events: ["log.entryAdded"] });
  const { contexts: [{ context }] } = await send("browsingContext.getTree");
  return {
    log,
    go: (to) => send("browsingContext.navigate", { context, url: to, wait: "complete" }),
    /** Runs a function in the page, as after a click, and gives what it gives. */
    async run(f, ...args) {
      const r = await send("script.callFunction", {
        functionDeclaration: `async () => JSON.stringify(await (${f})(...${JSON.stringify(args)}))`,
        target: { context }, awaitPromise: true, userActivation: true,
      });
      if (r.type === "exception") throw new Error(r.exceptionDetails.text);
      return r.result.type === "string" ? JSON.parse(r.result.value) : undefined;
    },
    /** The mouse goes there and is pressed, as by a hand. */
    click: (x, y) => send("input.performActions", { context, actions: [{ type: "pointer", id: "mouse", parameters: { pointerType: "mouse" }, actions: [{ type: "pointerMove", x: Math.round(x), y: Math.round(y) }, { type: "pointerDown", button: 0 }, { type: "pause", duration: 40 }, { type: "pointerUp", button: 0 }] }] }),
    /** A key is pressed and let go (`" "`, `"n"`). */
    key: (value) => send("input.performActions", { context, actions: [{ type: "key", id: "keys", actions: [{ type: "keyDown", value }, { type: "pause", duration: 40 }, { type: "keyUp", value }] }] }),
    /** Has a function run in each page before anything of its own, until what this gives is called. */
    async first(f) {
      const { script } = await send("script.addPreloadScript", { functionDeclaration: String(f) });
      return () => send("script.removePreloadScript", { script });
    },
    /** The page as large as this, and so many dots to each of its pixels. */
    viewport: (width, height, dots = 1) => send("browsingContext.setViewport", { context, viewport: { width, height }, devicePixelRatio: dots }),
    /** What is seen of the page, as a PNG in letters. */
    shot: async () => (await send("browsingContext.captureScreenshot", { context })).data,
    async picture(file, width = 1280, height = 800) {
      await send("browsingContext.setViewport", { context, viewport: { width, height } });
      await new Promise((r) => setTimeout(r, 300));
      const { data } = await send("browsingContext.captureScreenshot", { context });
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, Buffer.from(data, "base64"));
    },
    async close() {
      const gone = new Promise((done) => child.once("exit", done));
      const kill = setTimeout(() => child.kill("SIGKILL"), 20000);
      await send("browser.close").catch(() => child.kill("SIGKILL"));
      await gone; clearTimeout(kill);
      rmSync(profile, { recursive: true, force: true });
    },
  };
}
