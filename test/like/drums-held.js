// Strokes nothing here was ever fitted to: `node test/like.js drums-held`. Where
// there was one, another instrument than any in drums.js; else the same ones
// struck by another blow, at another force (marked "same"). Never fit to these:
// what they are for is telling whether a change is better or only closer.

import { drums } from "../../players/drums.js";
import { kit, row } from "./drums.js";

const P = "Percussion/", V = "VSCO 1 Percussion/drums/", C = "vcsl/drums/", I = "iowa/drums/", M = "VSCO 1 Percussion/varMetal/", G = V + "other/ethnic/giant/", S = C + "Snare Drum, ";
const timpani = [[P + "Timpani/Timpani2_Hit_v3_rr1_Sum.wav", 0.7, 43.2], [P + "Timpani/Timpani2_Hit_v4_rr1_Sum.wav", 0.95, 43.2], [C + "Timpani 2/Hit/Timpani1C_hit_v5_rr1_main.wav", 0.9, 39.8], [C + "Timpani 2/Hit/Timpani5A_hit_v5_rr1_main.wav", 0.9, 55], [C + "Timpani 2/Hit/Timpani6J_hit_v5_rr1_main.wav", 0.9, 44.8]];

export default [
  row("snare", "studio", "snare", 0.82, [kit("snare_pos", "2-snare-5.wav"), V + "snare/drum3_marching/snare3_f_2.wav", S + "Modern 2/Snare3M_HitSN_v5_rr2_Mid.wav", V + "snare/drum1/snare1_ff_2.wav"]),
  row("snare soft", "studio", "snare", 0.24, [V + "snare/drum3_marching/snare3_ppp_1.wav", V + "snare/drum1/snare1_ppp_1.wav", V + "snare/drum2/snare2_ppp_1.wav", V + "snare/OldSnare/snare_pp2.wav"]),
  row("snare metal", "metal", "snare", 1, [kit("snare_pos", "3-snare-5.wav"), S + "Modern 3/Snare4_rimshot_v4_rr1_Mid.wav", V + "snare/drum1/snare1_rimshot_fff_1.wav", V + "snare/drum2/snare2_rimshot_ff_1.wav", kit("crocell", "92-Snare.wav"), kit("muldjord", "52-Snare.wav")]),
  row("snare break", "break", "snare", 0.82, [kit("shitty", "Sn-L-005.wav"), S + "Modern 2/Snare3M_HitSN_v5_rr1_Mid.wav", V + "snare/drum1/snare1_ff_1.wav", V + "snare/OldSnare/snare_f3.wav"]),
  row("kick same", "metal", "kick", 1, [kit("crocell", "48-KDrumL.wav"), kit("muldjord", "24-KdrumL.wav")]),
  row("tom", "studio", "tom", 0.82, [V + "tenor/tenor_higher/tenorH_f_1.wav", kit("shitty", "Tom-L-005.wav"), kit("crocell", "21-Tom1.wav")]),
  row("floor", "studio", "floor", 0.82, [V + "tenor/tenor_lower/tenor_f_1.wav", kit("shitty", "Floor-L-005.wav"), kit("crocell", "25-FTom1.wav")]),
  row("hat", "studio", "hat", 0.82, [I + "hihat.shoulder.ff.stereo.aif", kit("shitty", "HH-CL-005.wav"), kit("crocell", "39-HihatClosed.wav"), kit("muldjord", "26-HihatClosed.wav"), C + "Hi-Hat Cymbal/HiHat_HitC_v3_rr2_Mid.wav"]),
  row("open same", "studio", "open", 0.82, [kit("shitty", "HH-OL-005.wav"), kit("crocell", "41-HihatOpen.wav"), kit("muldjord", "26-HihatOpen.wav")]),
  row("ride same", "studio", "ride", 0.82, [kit("crocell", "33-RideR.wav"), kit("muldjord", "9-RideR.wav"), kit("shitty", "Ride_L-005.wav")]),
  row("crash", "metal", "crash", 1, [I + "13crash.stick.shoulder.ff.aif", I + "20crash.stick.shoulder.ff.aif", P + "susCymb1-hitstick_fff_rr1.wav", kit("shitty", "CR18-001.wav"), kit("crocell", "23-CrashL.wav")]),
  row("china", "metal", "china", 1, [I + "20chinese.stick.shoulder.ff.aif", kit("crocell", "15-ChinaL.wav"), kit("muldjord", "10-China.wav")]),
  row("field snare", "march", "snare", 0.82, [S + "Rope Tension/Low/RopeSnare_low_tsn_Main_vl4_rr1.wav", S + "Rope Tension/Hi/RopeSnare_hi_sn_Main_vl3_rr1.wav", V + "snare/drum3_marching/snare3_rimshot_f_1.wav"]),
  row("bass", "march", "bass", 0.9, [V + "bass/bdrum3_fff_1.wav", C + "Bass Drum 2/bassdrum_hit_ff.wav", P + "BDrumNewhit_v6_rr1_Sum.wav"]),
  row("bass soft", "march", "bass", 0.24, [V + "bass/bdrum3_p_1.wav", P + "BDrumNewhit_v1_rr2_Sum.wav", C + "Bass Drum 2/bassdrum_hit_pp1.wav"]),
  { name: "timpani", player: drums("march"), kit: "march", struck: true, refs: timpani.map(([path, vel, midi]) => ({ path, vel, midi, hit: undefined })) },
  row("hand cymbals", "march", "cymbal", 0.9, [I + "15orchcrash.bandaturka.ff.stereo.aif", I + "18orchcrash.viennese.ff.stereo.aif", I + "18orchcrash.germanic.ff.stereo.aif", M + "Cymbals/clash/crash_hit_ff_loose.wav"]),
  row("suspended", "march", "suspended", 0.82, [M + "Cymbals/susp/susp_hit_hardmall_f.wav", C + "Suspended Cymbal 2/susCymb2_hit_fff1.wav", M + "Cymbals/susp/susp_hit_softmall_ff.wav"]),
  row("tambourine", "march", "tambourine", 0.82, ["VSCO 1 Percussion/varWood/tambourine_Down.wav", I + "tambourine1.normal.mf.aif", I + "tambourine3.normal.mf.aif", P + "Tamb1-Hit_v2_rr2_Sum.wav"]),
  row("triangle", "march", "triangle", 0.66, [M + "triangle/1/triangle1_hit_mp.wav", M + "triangle/2/triangle2_hit_mp.wav", M + "triangle/3/triangle3_hit_mp.wav", M + "triangle/4/triangle4_hit_mp.wav"]),
  row("conga", "hand", "conga", 0.82, [P + "Tumba-HitN_v3_rr1_Sum.wav", V + "other/ethnic/congo/open/ethnicLowOpen_hit_f_3.wav", P + "Quinto-HitN_v3_rr2_Sum.wav"]),
  row("davul", "hand", "davul", 0.75, [G + "mallet/EthnicLargeMallet_hit_f_1.wav", C + "Tom 1/Mallet/TomH_HitM_v4_rr1_Mid.wav", V + "bass/bdrum_muted_ff_1.wav"]),
  row("frame", "hand", "frame", 0.7, [G + "hand/EthnicLargeHand_hit_f_1.wav", C + "Frame Drum/HDrumL_Hit_v2_rr1_Sum.wav", C + "Frame Drum/HDrumS_Hit_v2_rr1_Sum.wav"]),
];
