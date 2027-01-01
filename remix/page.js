// One private queue. The only versions that can run a visitor's edits are the usual workers inside the isolated frame.
import { kindOf, readMp3, readWav, RATE } from "./file.js";
import { arrange } from "./write.js";
import { wav } from "../engine/wav.js";

const $ = (id) => document.getElementById(id);
async function read(file, context) {
  if (await kindOf(file) === "wav") return readWav(file);
  const { data } = await readMp3(file), audio = await context.decodeAudioData(data);
  return { l: audio.getChannelData(0), r: audio.getChannelData(audio.numberOfChannels-1) };
}

// Consume a second performance as quickly as it can be played. Live sound never changes ports.
async function bounce(host, { name, code, seed, input }, signal, tell) {
  let worker, channel, timer;
  try {
    return await new Promise((resolve, reject) => {
      const chunks = [];
      let count = 0, frames = 0;
      const fail = (why) => reject(new Error(why));
      const alive = () => { clearTimeout(timer); timer = setTimeout(() => fail("The recording stopped responding."), 15000); };
      signal.onabort = () => fail("Recording cancelled."); alive();
      worker = host.run(name, code, seed, (m) => {
        if (m.fault !== undefined) fail(String(m.fault));
        if (!m.score || channel) return;
        frames = m.score.frames;
        if (!(frames > 0 && frames < 600 * RATE)) return fail("That performance is too long to save.");
        channel = new MessageChannel();
        channel.port1.onmessage = ({ data: { l, r, end } }) => {
          if (end && count === frames) return resolve(wav(chunks, RATE));
          if (!(l instanceof Float32Array && r instanceof Float32Array && l.length && l.length === r.length && count + l.length <= frames)) return fail("No sound to save.");
          alive(); chunks.push([l,r]); count += l.length; channel.port1.postMessage(l.length);
          if (chunks.length % 60 === 0) tell(`saving ${Math.floor(100 * count / frames)}%`);
        };
        worker.begin(0, channel.port2, false);
      }, input);
    });
  } finally { clearTimeout(timer); channel?.port1.close(); worker?.close(); }
}

export class Record {
  constructor(host, play, close) {
    this.host = host; this.play = play; this.close = close; this.jobs = new Set();
    $("record").onchange = () => this.choose($("record").selectedIndex);
    $("save").onclick = () => this.save(); $("eject").onclick = close;
  }
  tell(text) { $("progress").textContent = text; }
  clear() {
    this.turn = {}; this.saving?.abort(); clearTimeout(this.late);
    for (const w of this.jobs) w.terminate();
    this.listening = null; this.jobs.clear(); this.input = null; this.active = null; this.full = this.waiting = false;
  }
  stop() { this.clear(); this.files = null; $("record").replaceChildren(); $("deck").hidden = true; }
  load(files, genre) {
    this.files = files; this.genre = ["technical", "etude"].includes(genre) ? "breakcore" : genre;
    $("record").replaceChildren(...files.map((f) => new Option(f.name)));
    $("deck").hidden = false; this.choose(0);
  }
  worker(file, data, got, bad) {
    const worker = new Worker(new URL(file, import.meta.url), { type: "module" }); this.jobs.add(worker);
    const finish = () => { worker.terminate(); this.jobs.delete(worker); };
    worker.onerror = () => { if (this.jobs.has(worker)) { finish(); bad(); } };
    worker.onmessage = ({ data }) => { if (!this.jobs.has(worker)) return; if (got(data, worker)) finish(); };
    worker.postMessage(data); return finish;
  }
  async choose(i) {
    this.clear(); this.index = i; this.seed = 1;
    const turn = this.turn;
    $("record").selectedIndex = i; $("save").disabled = true; this.tell("finding the beat…");
    try {
      await this.host.resume();
      const track = await read(this.files[i], this.host.context);
      if (turn !== this.turn) return;
      const hear = (parts) => this.worker("hear.js", { track, parts }, ({ memories, complete, fault }, worker) => {
        if (fault) { this.tell(fault); return true; }
        if (!complete) this.listening = worker;
        const first = !this.input;
        this.input = { track, parts, memories }; this.full = complete;
        if (first || this.host.now && !this.host.coming) this.take(!first);
        else this.waiting = true;
        if (complete) {
          $("save").disabled = false;
          this.tell(parts ? "voice and band" : "learning the voice…");
          if (!parts) this.separate(track, hear);
        } else this.tell("listening for the hook…");
        return complete;
      }, () => this.tell("I couldn't read that song. Try a different MP3 or WAV."));
      hear(null);
    } catch (e) { if (turn === this.turn) this.tell(e.message); }
  }
  playing() {
    this.listening?.postMessage("go"); this.listening = null;
    if (this.waiting) this.take(true);
  }
  separate(track, hear) {
    const offline = () => this.tell("playing the full mix");
    const stop = this.worker("separate.js", track, ({ part, parts, offline: bad }) => {
      if (part !== undefined) { this.tell(`voice ${Math.floor(part * 100)}%`); return false; }
      clearTimeout(this.late);
      if (bad) offline(); else hear(parts);
      return true;
    }, offline);
    this.late = setTimeout(() => { stop(); offline(); }, 360000);
  }
  take(keep) {
    if (!this.input) return;
    this.waiting = false;
    const program = arrange(this.input.memories, this.genre, this.seed, this.full);
    this.play({ ...program, title: this.files[this.index].name }, this.seed, keep);
  }
  ended() { if (this.files.length > 1) this.choose((this.index+1) % this.files.length); else this.next(); }
  next() { this.seed++; this.take(false); }
  version(program, seed) {
    const code = `import { concert } from "./reel.js";\nexport default input => concert(input, ${JSON.stringify(program)});`;
    return (this.active = { input: this.input, name: "remix/yours.js", seed, code });
  }
  async save() {
    if (!this.active || this.saving) return;
    const task = this.saving = new AbortController(), label = `${this.genre}-${this.seed}.wav`;
    $("save").disabled = true; this.tell("saving…");
    try {
      const bytes = await bounce(this.host, this.active, task.signal, (t) => this.tell(t));
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
      a.download = label; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); this.tell("saved");
    } catch (e) { if (!task.signal.aborted) this.tell(e.message); }
    finally { this.saving = null; $("save").disabled = !this.full; }
  }
}
