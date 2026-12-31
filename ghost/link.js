// What somebody has written, as a piece of an address: only what is other than the ghost's own text, packed small.
// It comes from strangers: it is held to a size and a shape here, and it runs where every text runs, in the sandbox.

import { laid } from "./editor.js";

/** The most letters a text may have, and an address. */
const MOST = 20000, LONGEST = 12000;
/** A few letters that a text is known by: what was written for another text is not laid over this one. */
const known = (text) => { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193); return (h >>> 0).toString(36).slice(-4); };

/** What makes one text of another: `[from which row, how many go, those that come]` one after another. */
export function patch(before, after) {
  const out = [];
  let was = 0, open = null;
  for (const r of laid(before.split("\n"), after.split("\n"))) {
    if (r.was >= 0 && r.is >= 0) { was = r.was + 1; open = null; continue; }
    if (!open) out.push((open = [was, 0, []]));
    if (r.is < 0) { open[1]++; was = r.was + 1; } else open[2].push(r.text);
  }
  return out;
}
function patched(before, changes) {
  const rows = before.split("\n"), out = [];
  let at = 0;
  for (const [from, go, come] of changes) {
    if (!Number.isInteger(from) || !Number.isInteger(go) || from < at || go < 0 || from + go > rows.length || !Array.isArray(come) || !come.every((r) => typeof r === "string" && !r.includes("\n"))) throw new TypeError("no change of a text");
    out.push(...rows.slice(at, from), ...come); at = from + go;
  }
  return [...out, ...rows.slice(at)].join("\n");
}

const through = async (bytes, way, most = Infinity) => {
  const reader = new Blob([bytes]).stream().pipeThrough(way).getReader(), parts = [];
  for (let many = 0; ;) { const { done, value } = await reader.read(); if (done) break; many += value.length; if (many > most) { reader.cancel(); throw new RangeError("too long"); } parts.push(value); }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
};
/** `{ text, why }`, written over `base`, in letters that an address may have. */
export async function pack(base, { text, why }) {
  const bytes = await through(new TextEncoder().encode(JSON.stringify([known(base), why, patch(base, text)])), new CompressionStream("deflate-raw"));
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
/** That read again; nothing, if it is none or was written over another text. */
export async function unpack(base, said) {
  try {
    if (said.length > LONGEST) return null;
    const bytes = Uint8Array.from(atob(said.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
    const [of, why, changes] = JSON.parse(new TextDecoder().decode(await through(bytes, new DecompressionStream("deflate-raw"), 4 * MOST)));
    if (of !== known(base) || typeof why !== "string" || !Array.isArray(changes)) return null;
    const text = patched(base, changes);
    return text.length <= MOST && text !== base ? { text, why: why.slice(0, 80) } : null;
  } catch { return null; }
}
