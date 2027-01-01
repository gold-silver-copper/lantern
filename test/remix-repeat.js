// The judge supplies all stems up front. No device speed or worker scheduling enters the result.
import assert from "node:assert/strict";
import { song } from "./remix-tracks.js";
import { remix } from "../remix.js";

const track = song(), voice = song({ drums: false });
const drums = Object.fromEntries(["l", "r"].map((s) => [s, track[s].map((x,i) => x-voice[s][i])]));
const options = { genre: "dubstep", seed: 2, parts: { voice, drums } };
const a = await remix(track, options), b = await remix(track, options);
for (const side of ["l", "r"]) assert(Buffer.from(a[side].buffer).equals(Buffer.from(b[side].buffer)));
console.log(`Identical on both sides: ${a.l.length} frames`);
