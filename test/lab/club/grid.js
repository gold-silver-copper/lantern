// node test/lab/club/grid.js GENRE N...: a song as a grid: each bar, each player, sixteenths
import { perform, write } from "../../../music/song.js";
const [g,...ns]=process.argv.slice(2), f=(await import(`../../../songs/${g}.js`)).default;
const N="c c#d d#e f f#g g#a a#b ".match(/../g).map(x=>x.trim());
for (const n of ns) { const m=write(f,`${g}/${n}`), s=perform(m); console.log(`## ${n} ${m.title} ${m.kind} ${m.bpm} ${m.key}`);
 let bar=0; for(const x of s.sections){ console.log(`-- ${x.name} ${x.bars} h${x.heat}`); for(let b=0;b<x.bars;b++,bar++){ if(b>=(+process.env.B||4)&&b<x.bars-1) continue; const f0=s.at[bar],len=(s.at[bar+1]-f0)/16; const rows={};
  for(const e of s.events){ if(e.f<f0-len/3||e.f>=s.at[bar+1]-len/3) continue; const w=s.players[e.p]; if(w==="bed"||w==="air"||e.tape) continue; const k=e.hit?`d.${e.hit}`:w; rows[k]??=Array(16).fill(" . "); const i=Math.max(0,Math.min(15,Math.round((e.f-f0)/len))); rows[k][i]=e.hit?(e.vel>.85?" X ":" x "):(N[e.midi%12]+(Math.floor(e.midi/12)-1)).padEnd(3); }
  console.log(` bar ${b+1}`); for(const [k,v] of Object.entries(rows)) console.log("  "+k.padEnd(8)+v.join("").replace(/(.{12})/g,"$1|")); } } }
