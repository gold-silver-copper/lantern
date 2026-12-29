// the drops as sentences: who speaks on each beat
import { perform, write } from "../../../music/song.js";
const f=(await import("../../../songs/dubstep.js")).default;
for (const n of process.argv.slice(2)) { const m=write(f,`dubstep/${n}`), s=perform(m); console.log(`## ${n} ${m.kind} ${m.key} | ${s.sections.map(x=>x.name+x.bars).join(" ")}`);
 const W=s.players.map((p,i)=>m.players[p].duck===.55?i:-1).filter(i=>i>=0); console.log("  "+W.map((i,k)=>"ABC"[k]+"="+s.players[i]).join(" "));
 for(const x of s.sections.filter(x=>x.heat===1)){ let t=""; const N=x.bars*16; for(let i=0;i<N;i++){ const f0=x.f+i*s.perBeat/4+300; const e=s.events.find(e=>W.includes(e.p)&&e.f<=f0&&e.f+e.n>f0+200); const on=e&&e.f>f0-s.perBeat/4; t+=!e?".":on?"ABC"[W.indexOf(e.p)]:"-"; if(i%16===15)t+="|"; else if(i%8===7)t+=" ";} console.log("  "+x.name.slice(0,5).padEnd(6)+t);} }
