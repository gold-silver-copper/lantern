// Chorales by real players, each part alone and its notes marked: ChoraleBricks (S. Balke and
// others, zenodo.org/records/20849469, CC BY 4.0). Of its archive only the parts asked for are
// fetched, into refs/chorale/. They are measured, never played.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";

const URL = "https://zenodo.org/api/records/20849469/files/01_AudioAndAnnotations.zip/content", DIR = "refs/chorale", LIST = join(DIR, "list.json");
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
/** Bytes of the archive: from `a` to `b`, or its last `-a`. And how long it is. */
async function bytes(a, b = "") {
  for (let again = 0; ; again++) {
    await wait(600 + 15000 * again);
    const answer = await fetch(URL, { headers: { "user-agent": "lantern (measures instruments; few requests)", range: a < 0 ? `bytes=${a}` : `bytes=${a}-${b}` } }).catch((e) => ({ status: e.message }));
    if (answer.status === 206) return [Buffer.from(await answer.arrayBuffer()), Number(answer.headers.get("content-range").split("/")[1])];
    if (again === 5) throw new Error(`the chorales: ${answer.status}`);
  }
}
/** What is in the archive: `{ name, method, packed, at }`. */
async function list() {
  if (existsSync(LIST)) return JSON.parse(readFileSync(LIST, "utf8"));
  const [tail] = await bytes(-70000), end = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6])), many = tail.readUInt16LE(end + 10), from = tail.readUInt32LE(end + 16);
  const [index] = await bytes(from, from + tail.readUInt32LE(end + 12) - 1), files = [];
  for (let i = 0, p = 0; i < many; i++) {
    const long = index.readUInt16LE(p + 28);
    files.push({ name: index.subarray(p + 46, p + 46 + long).toString(), method: index.readUInt16LE(p + 10), packed: index.readUInt32LE(p + 20), at: index.readUInt32LE(p + 42) });
    p += 46 + long + index.readUInt16LE(p + 30) + index.readUInt16LE(p + 32);
  }
  mkdirSync(DIR, { recursive: true });
  writeFileSync(LIST, JSON.stringify(files));
  return files;
}
async function fetched(file) {
  const to = join(DIR, file.name.replaceAll("/", "__"));
  if (!existsSync(to)) {
    const [got] = await bytes(file.at, file.at + 30 + 2000 + file.packed), from = 30 + got.readUInt16LE(26) + got.readUInt16LE(28), data = got.subarray(from, from + file.packed);
    writeFileSync(to, file.method === 8 ? inflateRawSync(data) : data);
  }
  return to;
}
/** What is in a sound file, as one channel at 48 kHz. */
function decode(file) {
  const { stdout } = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 2 ** 30 });
  return new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3)));
}

/** Every chorale's part for each of `who` (as the archive calls them: `ob`, `tba`): `{ who, song, sound, notes }`, a note being `{ from, to, midi }` in seconds. `song` counts them. */
export async function* parts(...who) {
  const files = await list(), songs = [...new Set(files.map((f) => f.name.split("/")[1]))].filter((s) => files.some((f) => f.name.includes(`/${s}/tracks/`))).sort();
  for (const key of who) for (const [song, title] of songs.entries()) {
    const track = files.filter((f) => new RegExp(`/tracks/\\d+_${key}\\.wav$`).test(f.name) && f.name.includes(`/${title}/`)).sort((a, b) => (a.name < b.name ? -1 : 1))[0];
    const marks = track && files.find((f) => f.name === track.name.replace("/tracks/", "/annotations/").replace(".wav", "_notes.csv"));
    if (!marks) continue;
    const [head, ...rows] = readFileSync(await fetched(marks), "utf8").trim().split("\n").map((row) => row.trim().split(";"));
    const at = ["start_sec", "end_sec", "pitch"].map((name) => head.indexOf(name));
    yield { who: key, song, sound: decode(await fetched(track)), notes: rows.map((row) => { const [from, to, midi] = at.map((i) => Number(row[i])); return { from, to, midi }; }) };
  }
}
