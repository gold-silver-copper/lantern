// What the drums are held against. In a row are different specimens of a kind
// (other makers, other rooms), one of each and struck as hard, so that `theirs`
// is how far real ones lie from each other, and not how far two takes of one do.
//
// Percussion/ and VSCO 1 Percussion/ are VSCO 2 CE (CC0), fetched on demand.
// vcsl/drums/ is the "Struck" part of Versilian's VCSL (CC0,
// github.com/sgossner/VCSL). iowa/drums/ is the University of Iowa's (free for
// any use; theremin.music.uiowa.edu, MIScymbals.html and MISCymbals2012.html).
// kits/ are three whole kits by DrumGizmo (CC BY 4.0: CrocellKit 1.1,
// MuldjordKit 3 by Lars Muldjord, ShittyKit 1.2), each
// stroke's own microphone, the pair overhead and the pair in the room mixed
// here as a record has them. Those that are not there are left out.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { wav } from "../../engine/wav.js";
import { drums } from "../../players/drums.js";

const refs = fileURLToPath(new URL("../../refs/", import.meta.url));
const KITS = process.env.DRUMGIZMO ?? join(homedir(), "data/refs/drums");
// Where in a file each microphone is: near, overhead (left, right), room.
const MICS = {
  crocell: { near: { KDrumL: [5, 6], Snare: [12, 11], FTom1: [2], Tom1: [13] }, over: [8, 9], room: [0, 1] },
  muldjord: { near: { KdrumL: [3], Snare: [10, 9], Tom1: [11], Tom3: [13] }, over: [5, 6], room: [0, 1] },
  shitty: { near: { Kick: [0], Sn: [1], Rim: [1], xstick: [1], Tom: [2], Floor: [3] }, over: [4, 5], room: [6, 7] },
  snare_pos: { near: { snare: [10, 9] }, over: [6, 7], room: [0, 2] },
};
/** One stroke of a kit as a record has it: near at 1, overhead at 0.35 of it, the room at 0.2 (of a cymbal: overhead, and the room at 0.35). */
export function mixed(kit, file) {
  const out = join(refs, "kits", `${kit}-${file}`), from = join(KITS, kit, file);
  if (existsSync(out) || !existsSync(from)) return out;
  const { near, over, room } = MICS[kit], many = { shitty: 8, crocell: 15, snare_pos: 15 }[kit] ?? 16;
  const own = Object.entries(near).find(([k]) => file.includes(k))?.[1] ?? [];
  const { stdout } = spawnSync("ffmpeg", ["-v", "error", "-i", from, "-f", "f32le", "-ar", "48000", "-"], { maxBuffer: 2 ** 30 });
  const all = new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3))), n = Math.floor(all.length / many);
  const mic = (c) => { let top = 1e-9; const x = Float32Array.from({ length: n }, (_, i) => all[i * many + c]); for (const v of x) top = Math.max(top, Math.abs(v)); return { x, top }; };
  const [L, R] = [new Float32Array(n), new Float32Array(n)];
  const lay = (m, g, l, r) => { for (let i = 0; i < n; i++) { L[i] += m.x[i] * g * l; R[i] += m.x[i] * g * r; } };
  own.forEach((c, i) => { const m = mic(c); lay(m, (i ? 0.5 : 1) / m.top, 1, 1); });
  for (const [pair, g] of [[over, own.length ? 0.35 : 1], [room, own.length ? 0.2 : 0.35]]) { const [a, b] = pair.map(mic), k = g / Math.max(a.top, b.top); lay(a, k, 1, 0); lay(b, k, 0, 1); }
  let top = 0;
  for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(L[i]), Math.abs(R[i]));
  mkdirSync(join(refs, "kits"), { recursive: true });
  writeFileSync(out, new Uint8Array(wav([[L.map((v) => (v * 0.9) / top), R.map((v) => (v * 0.9) / top)]], 48000)));
  return out;
}

const P = "Percussion/", V = "VSCO 1 Percussion/drums/", C = "vcsl/drums/", I = "iowa/drums/", M = "VSCO 1 Percussion/varMetal/Cymbals/";
export const kit = (name, file) => { mixed(name, file); return `kits/${name}-${file}`; };
/** A row: how hard they are struck, and a specimen each. */
export const row = (name, of, hit, vel, paths, more = {}) => ({
  name, player: drums(of), kit: of, struck: true,
  refs: paths.map((p) => (typeof p === "string" ? { path: p } : p)).filter(({ path }) => /^(VSCO|Percussion)/.test(path) || existsSync(join(refs, path))).map((r) => ({ hit, vel, ...more, ...r })),
});
const [studio, metal, broken, march, hand] = ["studio", "metal", "break", "march", "hand"];

export default [
  row("snare f", studio, "snare", 0.82, [C + "Snare Drum, Modern 1/Snare2_HitSN_v7_rr1_Mid.wav", C + "Snare Drum, Modern 2/Snare3M_HitSN_v4_rr1_Mid.wav", C + "Snare Drum, Modern 3/Snare4_HitSN_v4_rr1_Mid.wav", V + "snare/drum1/snare1_f_1.wav", V + "snare/drum2/snare2_f_1.wav", V + "snare/OldSnare/snare_f.wav"]),
  row("snare p", studio, "snare", 0.36, [C + "Snare Drum, Modern 1/Snare2_HitSN_v3_rr1_Mid.wav", C + "Snare Drum, Modern 2/Snare3M_HitSN_v2_rr1_Mid.wav", C + "Snare Drum, Modern 3/Snare4_HitSN_v2_rr1_Mid.wav", V + "snare/drum1/snare1_p_1.wav", V + "snare/drum2/snare2_p_1.wav", V + "snare/OldSnare/snare_p.wav"]),
  row("snare metal", metal, "snare", 1, [kit("crocell", "71-Snare.wav"), kit("muldjord", "46-Snare.wav"), kit("shitty", "Rim-005.wav")]),
  row("snare metal p", metal, "snare", 0.5, [kit("crocell", "35-Snare.wav"), kit("muldjord", "25-Snare.wav"), kit("shitty", "Sn-L-001.wav")]),
  row("snare break", broken, "snare", 0.82, [kit("shitty", "Sn-R-005.wav"), V + "snare/OldSnare/snare_ff.wav", V + "snare/drum2/snare2_ff_1.wav"]),
  row("rim", studio, "rim", 0.66, [C + "Snare Drum, Modern 2/Snare3M_Xstick_v2_rr1_Mid.wav", C + "Snare Drum, Modern 3/Snare4_Xstick_v2_rr1_Mid.wav", kit("shitty", "xstick-001.wav"), C + "Snare Drum, Rope Tension/RopeSnare_sidestick_Main_vl2_rr1.wav"]),
  row("kick metal", metal, "kick", 1, [kit("crocell", "36-KDrumL.wav"), kit("muldjord", "23-KdrumL.wav"), kit("shitty", "Kick-005.wav")]),
  row("kick metal p", metal, "kick", 0.5, [kit("crocell", "15-KDrumL.wav"), kit("muldjord", "15-KdrumL.wav"), kit("shitty", "Kick-001.wav")]),
  row("tom", studio, "tom", 0.82, [kit("crocell", "18-Tom1.wav"), kit("muldjord", "9-Tom1.wav"), kit("shitty", "Tom-R-005.wav"), C + "Tom 1/Stick/TomH_HitS_v4_rr1_Mid.wav"]),
  row("floor", studio, "floor", 0.82, [kit("crocell", "22-FTom1.wav"), kit("muldjord", "13-Tom3.wav"), kit("shitty", "Floor-R-005.wav"), C + "Tom 2/Stick/TomL_HitS_v4_rr1_Mid.wav"]),
  row("hat", studio, "hat", 0.82, [kit("crocell", "31-HihatClosed.wav"), kit("muldjord", "25-HihatClosed.wav"), kit("shitty", "HH-CR-005.wav"), C + "Hi-Hat Cymbal/HiHat_HitC_v4_rr1_Mid.wav", I + "hihat.normal.ff.stereo.aif"]),
  row("hat p", studio, "hat", 0.36, [kit("crocell", "18-HihatClosed.wav"), kit("muldjord", "15-HihatClosed.wav"), kit("shitty", "HH-CR-001.wav"), C + "Hi-Hat Cymbal/HiHat_HitC_v1_rr1_Mid.wav"]),
  row("open", studio, "open", 0.82, [kit("crocell", "38-HihatOpen.wav"), kit("muldjord", "25-HihatOpen.wav"), kit("shitty", "HH-OR-005.wav"), C + "Hi-Hat Cymbal/HiHat_HitO_rr1_Mid.wav"]),
  row("foot", studio, "foot", 0.66, [kit("shitty", "HH-PED-001.wav"), C + "Hi-Hat Cymbal/HiHat_Close_rr1_Mid.wav", I + "hihat.footclose.ff.stereo.aif"]),
  row("ride", studio, "ride", 0.66, [kit("crocell", "30-RideR.wav"), kit("muldjord", "6-RideR.wav"), kit("shitty", "Ride-005.wav"), I + "21ride.stick.normal.ff.aif"]),
  row("bell", studio, "bell", 0.82, [kit("shitty", "Bell-001.wav"), I + "21ride.stick.bell.ff.aif", I + "20crash.stick.bell.ff.aif", P + "susCymb1-hit-bell_fff.wav"]),
  row("crash", metal, "crash", 1, [kit("crocell", "22-CrashL.wav"), kit("muldjord", "8-CrashL.wav"), kit("shitty", "CR16-005.wav"), I + "17crash.stick.shoulder.ff.aif", I + "18crash.stick.shoulder.ff.aif"]),
  row("crash p", metal, "crash", 0.5, [kit("crocell", "12-CrashL.wav"), kit("muldjord", "2-CrashL.wav"), kit("shitty", "CR16-001.wav"), P + "susCymb1-hitstick_mp_rr1.wav"]),
  row("china", metal, "china", 0.82, [kit("crocell", "14-ChinaL.wav"), kit("muldjord", "6-China.wav"), I + "19chinese.stick.shoulder.ff.aif", I + "16chinese.stick.shoulder.ff.aif"]),
  row("field snare f", march, "snare", 0.9, [C + "Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_Main_vl4_rr1.wav", C + "Snare Drum, Rope Tension/Low/RopeSnare_low_sn_Main_vl3_rr1.wav", V + "snare/drum3_marching/snare3_f_1.wav"]),
  row("field snare p", march, "snare", 0.36, [C + "Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_Main_vl2_rr1.wav", C + "Snare Drum, Rope Tension/Low/RopeSnare_low_sn_Main_vl1_rr1.wav", V + "snare/drum3_marching/snare3_p_1.wav"]),
  row("bass f", march, "bass", 0.82, [P + "BDrumNewhit_v5_rr1_Sum.wav", C + "Bass Drum 2/bassdrum_hit_f.wav", V + "bass/bdrum_f_1.wav"]),
  row("bass p", march, "bass", 0.36, [P + "BDrumNewhit_v2_rr1_Sum.wav", C + "Bass Drum 2/bassdrum_hit_mp1.wav", V + "bass/bdrum_p_1.wav"]),
  { name: "timpani", player: drums(march), kit: march, struck: true, refs: [[P + "Timpani/Timpani1_Hit_v3_rr1_Sum.wav", 0.66, 41.6], [C + "Timpani 2/Hit/Timpani2A_hit_v5_rr1_main.wav", 0.9, 43.2], [C + "Timpani 2/Hit/Timpani3A_hit_v5_rr1_main.wav", 0.9, 46.0], [P + "Timpani/Timpani3_Hit_v4_rr1_Sum.wav", 0.9, 49.4], [P + "Timpani/Timpani4_Hit_v4_rr1_Sum.wav", 0.9, 52.4], [C + "Timpani 2/Hit/Timpani4A_hit_v5_rr1_main.wav", 0.9, 53.2], [P + "Timpani/Timpani5_Hit_v4_rr1_Sum.wav", 0.9, 54.4]].map(([path, vel, midi]) => ({ path, vel, midi, hit: undefined, tone: undefined })) },
  row("hand cymbals", march, "cymbal", 0.9, [P + "cymbal-crash1_ff_rr1.wav", C + "Clash Cymbals 2/cymbal_crash2_fff1.wav", I + "18orchcrash.french.ff.stereo.aif", I + "17orchcrash.medheavy.ff.stereo.aif", M + "clash/crash_hit_fff_loose.wav"]),
  row("suspended f", march, "suspended", 0.82, [P + "susCymb1-hit_f_rr1.wav", C + "Suspended Cymbal 2/susCymb2_hit_f1.wav", M + "susp/susp_hit_softmall_f.wav"]),
  row("suspended p", march, "suspended", 0.24, [P + "susCymb1-hit_pp_rr1.wav", C + "Suspended Cymbal 2/susCymb2_hit_pp1.wav", M + "susp/susp_hit_softmall_p.wav"]),
  row("tamtam", march, "tamtam", 0.82, [P + "gongHit_f.wav", "VSCO 1 Percussion/varMetal/Gong/gong_hit_f.wav", I + "28tamtam.ff.aif"]),
  row("tambourine", march, "tambourine", 0.82, [P + "Tamb1-Hit_v2_rr1_Sum.wav", C + "Tambourine 2/Tamb2_Hit_v2_rr2_Mid.wav", I + "tambourine1.normal.ff.aif", I + "tambourine2.normal.ff.aif", I + "tambourine3.normal.ff.aif"]),
  row("triangle", march, "triangle", 0.82, [P + "Triangle3-Hit_v2_rr1_Sum.wav", P + "Triangle6-Hit_v2_rr1_Sum.wav", C + "Triangles/Triangle1_Hit_v2_rr1_Mid.wav", I + "6triangle.ff.aif", I + "8triangle.ff.aif"]),
  row("conga", hand, "conga", 0.72, [P + "Conga-HitN_v3_rr1_Sum.wav", P + "Quinto-HitN_v3_rr1_Sum.wav", V + "other/ethnic/congo/open/ethnicHighOpen_hit_f_1.wav", V + "other/ethnic/congo/open/ethnicLowOpen_hit_f_1.wav"]),
  row("conga p", hand, "conga", 0.36, [P + "Conga-HitN_v1_rr1_Sum.wav", P + "Quinto-HitN_v1_rr1_Sum.wav", V + "other/ethnic/congo/open/ethnicLowOpen_hit_pp_1.wav"]),
  row("davul", hand, "davul", 0.9, [V + "other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav", C + "Tom 2/Mallet/TomL_HitM_v4_rr1_Mid.wav", V + "bass/bdrum_muted_mf_1.wav"]),
  row("frame", hand, "frame", 0.9, [C + "Frame Drum/HDrumL_Hit_v3_rr1_Sum.wav", C + "Frame Drum/HDrumS_Hit_v3_rr1_Sum.wav", V + "other/ethnic/giant/hand/EthnicLargeHand_hit_ff_1.wav"]),
  row("darbuka", hand, "darbuka", 1, [C + "Darbuka/Darbuka_1_hit_vl2_rr1.wav", C + "Darbuka/Darbuka_1_hit_vl1_rr1.wav"]),
  row("tek", hand, "darbuka", 0.72, [C + "Darbuka/Darbuka_2_hit_vl2_rr1.wav", C + "Darbuka/Darbuka_3_hit_vl2_rr1.wav", C + "Darbuka/Darbuka_4_hit_vl2_rr1.wav"]),
  row("claps", hand, "claps", 0.82, [C + "Claps/Clap_rr1.wav", C + "Claps/Clap_rr4.wav"]),
  row("shaker", hand, "shaker", 0.66, [C + "Shaker, Large/LShaker_Hit_rr2_Mid.wav", C + "Shaker, Large/LShaker_Shake1D_rr2_Mid.wav", C + "Shaker, Small/Mid_ShakerHighFaster_Down_rr1.wav"]),
];
