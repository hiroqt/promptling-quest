// Finds the online handicap (gene) of every species by letting them fight, and writes scripts/genes.json and gamedata.js.
// Run it after changing base stats, skills or the damage formula:  npm run balance   (a few minutes, same result every time)
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {SPECIES} from '../convex/lib/gamedata.js';
import {rankOf} from '../convex/lib/rules.js';
import {field,POOL,ranks,seeded} from './sim.mjs';

// Two loops at once. Every species moves toward its goal in single fights. The goal of each rank moves until a random team of four
// beats one from the rank below in GOAL of the games and no rank beats one three or more below in much more than FAR, because team fights (swaps, saved ultimates) favour ranks differently.
const GOAL=.535,FAR=.65,WIDE=[[4,1],[5,2],[6,3],[5,1],[6,2],[6,1]],LOW=-.45,HIGH=.9,ROUNDS=+process.env.ROUNDS||24,logit=p=>Math.log(p/(1-p)),cap=(v,a,b)=>Math.min(b,Math.max(a,v)),lo=Math.log(1+LOW),hi=Math.log(1+HIGH);
const rnd=seeded(20260101),x=Object.fromEntries(POOL.map(s=>[s,.55-.2*rankOf(s)])),step=[.1,.1,.1,.1,.1],mean={},LAST=8; // the result is the average of the last rounds, which takes out most of the noise
const goal=()=>{const g=[0];for(const d of step)g.push(g.at(-1)+d);const m=(g[0]+g[5])/2;return g.map(v=>cap(v-m,-.5,.5))};
// Only differences matter for who wins. The strongest species sits at the lower limit: less HP for the same damage, so matches are shorter.
const fit=()=>{const d=lo-Math.min(...Object.values(x));for(const s of POOL){x[s]=cap(x[s]+d,lo-.1,hi+.1);SPECIES[s].gene=Math.exp(cap(x[s],lo,hi))-1}};
for(let r=0;r<ROUNDS;r++){fit();const k=r/ROUNDS,games=150+Math.round(1000*k*k),T=goal(),p=POOL.map(s=>cap(field(s,games,rnd),.02,.98));POOL.forEach((s,i)=>x[s]+=(.12-.09*k)*cap(T[rankOf(s)-1]-logit(p[i]),-1.5,1.5));
 const w=step.map((_,i)=>ranks(i+2,i+1,4,300+Math.round(900*k),rnd).win),far=WIDE.map(([a,b])=>ranks(a,b,4,300+Math.round(500*k),rnd).win),pull=step.map(()=>0);WIDE.forEach(([a,b],j)=>{for(let i=b-1;i<a-1;i++)pull[i]=Math.max(pull[i],(logit(cap(far[j],.05,.95))-logit(FAR))/(a-b))});step.forEach((d,i)=>step[i]=cap(d+(.25-.18*k)*cap(logit(GOAL)-pull[i]-logit(cap(w[i],.05,.95)),-1,1),-.4,.4));
 if(r%4===3)console.log(`round ${r+1}: ${p.filter(v=>v<.35||v>.65).length} species outside 35 to 65%, one rank higher wins ${w.map(v=>(v*100).toFixed(0)).join(' ')}%, three or more ${far.map(v=>(v*100).toFixed(0)).join(' ')}%`);
 if(r>=ROUNDS-LAST)for(const s of POOL)mean[s]=(mean[s]||0)+x[s]/LAST}
Object.assign(x,mean);fit();for(const s of POOL)SPECIES[s].gene=Math.round(SPECIES[s].gene*100)/100+0;

const pc=v=>(v*100).toFixed(1)+'%',f=POOL.map(s=>[field(s,3000,rnd),s,SPECIES[s].gene]).sort((a,b)=>a[0]-b[0]);
console.log('1v1 against everyone, lowest ',f.slice(0,10).map(([p,s,g])=>`${s} ${pc(p)} (${g})`).join(', '));console.log('1v1 against everyone, highest',f.slice(-10).map(([p,s,g])=>`${s} ${pc(p)} (${g})`).join(', '));
for(const[a,b]of[[2,1],[3,2],[4,3],[5,4],[6,5],...WIDE,[3,3]]){const q=ranks(a,b,4,6000,rnd);console.log(`4v4 rank ${a} against ${b}: ${pc(q.win)}, ${q.turns.toFixed(0)} turns`)}
for(let r=1;r<7;r++){const g=POOL.filter(s=>rankOf(s)===r).map(s=>SPECIES[s].gene);console.log(`rank ${r}: gene ${Math.min(...g)} to ${Math.max(...g)}, mean ${(g.reduce((a,b)=>a+b)/g.length).toFixed(2)}`)}
if(process.env.DRY)process.exit();
writeFileSync(new URL('genes.json',import.meta.url),JSON.stringify(Object.fromEntries(POOL.map(s=>[s,SPECIES[s].gene])),null,1)+'\n');execFileSync(process.execPath,[new URL('build-data.mjs',import.meta.url).pathname],{stdio:'inherit'});
