// The record stays off the page's thread: each version gets a read-only handle to its own samples.
import { hear } from "./hear.js";

export function learn(song, parts, tell) {
  const { song: { l, r }, drums, voice, ...heard } = hear(song, parts, tell);
  const side = (a, b = a) => Int16Array.from(a, (x, i) => Math.max(-32768, Math.min(32767, Math.round(8192 * (x + b[i])))));
  heard.tracks = [side(l), side(r), side(voice.l, voice.r), side(drums.l, drums.r)];
  return heard;
}
