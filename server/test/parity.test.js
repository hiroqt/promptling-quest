import {describe,expect,test} from 'vitest';
import {loadBattle,loadGame} from './game.js';
import {seeded} from './util.js';
import * as R from '../convex/lib/rules.js';
import {RARE,SKILLS,SPECIES} from '../convex/lib/gamedata.js';
import genes from '../scripts/genes.json';

const all=Object.keys(SPECIES),mk=(G,sp,gene=SPECIES[sp].gene)=>({uid:0,sp,gene,hpx:R.HPX,lvl:50,ver:3,train:{hp:0,atk:0,def:0,spd:0,ctx:0},ranks:{},hp:1});
describe('same numbers as the game',()=>{
 const G=loadGame(Math.random);
 test('gamedata.js is up to date',()=>{expect(all.sort()).toEqual(Object.keys(G.SPECIES).sort());expect(RARE).toEqual(G.RARE);
  for(const sp of all){const g=G.SPECIES[sp],s=SPECIES[sp];expect(s).toEqual({type:g.type,rank:G.EFFORT[g.effort].rank,base:g.base,skills:g.skills,ult:{type:g.ult.type,pow:g.ult.pow},gene:genes[sp]??0});expect([g.ult.kind,g.ult.acc]).toEqual(['dmg',1]);for(const k of g.skills){const{type,kind,pow,acc,cost}=G.SKILLS[k];expect(SKILLS[k]).toEqual({type,kind,pow,acc,cost})}}});
 test('stats and skills of every species at level 50, version 4',()=>{expect(all.length).toBe(176);for(const sp of all){const m=mk(G,sp);expect(R.statsOf(sp),sp).toEqual(G.stats(m));for(const g of[-.45,-.07,0,.13,.9])expect(R.statsOf(sp,g),sp).toEqual(G.stats(mk(G,sp,g)));expect(R.create([{sp}],[{sp}]).team[0][0]).toMatchObject({gene:m.gene,max:G.stats(m).hp});expect(R.skillsOf(sp).map(s=>s.id)).toEqual(G.skillsOf(m).map(s=>s.id));expect(R.skillsOf(sp)).toHaveLength(4)}});
 test('every species has a free skill, so a turn can always be played',()=>{for(const sp of all)expect(R.skillsOf(sp).some(s=>s.cost===0),sp).toBe(true)});
 test('type ring',()=>{for(const a in G.TYPES)for(const b in G.TYPES)expect(R.eff(a,b)).toBe(G.eff(a,b))});
 test('damage of 60,000 skill and target pairs with the same random numbers',()=>{const pick=seeded(1);let seed=0,r;const g=loadGame(()=>r());let n=0;
  for(let i=0;i<60000;i++){const a=all[pick()*all.length|0],d=all[pick()*all.length|0],k=pick()*5|0,sk=k===4?R.ultOf(a):R.skillsOf(a)[k],o={atkMul:.2+pick()*3,crit:k===4?.15:.08};r=seeded(++seed);const q=()=>Math.round((pick()*1.35-.45)*100)/100,ga=q(),gd=q(),x=g.calcDmg(mk(g,a,ga),mk(g,d,gd),k===4?g.ultOf(mk(g,a)):g.skillsOf(mk(g,a))[k],o);if(JSON.stringify(R.damage({sp:a,gene:ga},{sp:d,gene:gd},sk,seeded(seed),o))!==JSON.stringify({dmg:x.dmg,crit:x.crit,eff:x.eff}))n++}
  expect(n).toBe(0)});
});
// Whole duels: the real useSkill, useUlt, hurt and end-of-turn code against resolve(), with the game's random numbers replayed.
test('1,500 duels run through js/battle.js give the same state after every turn',async()=>{let tape=[],src;const g=loadBattle(()=>{const x=src();tape.push(x);return x}),pick=seeded(7),kinds=new Set();let turns=0,ults=0,skips=0,over=0;
 for(let d=0;d<1500;d++){src=seeded(d+1000);const A=all[pick()*all.length|0],C=all[pick()*all.length|0],B=g.B;B.me=g.F0(A,SPECIES[A].gene,R.HPX);B.foe=g.F0(C,SPECIES[C].gene,R.HPX);let S=R.create([{sp:A}],[{sp:C}]);const fast=R.statsOf(A).spd>=R.statsOf(C).spd,tie=R.statsOf(A).spd===R.statsOf(C).spd;B.ft=0;if(d%5===0){B.ft=S.ft=12;S.pair=[0,0]}
  for(let t=0;t<200&&S.phase==='choose';t++){turns++;const mv=[0,1].map(s=>{const m=S.team[s][0];if(m.ult>=100&&pick()<.8){ults++;return{t:'ult'}}const ok=R.skillsOf(m.sp).map((k,i)=>[k,i]).filter(([k])=>k.cost<=m.ctx);const[k,i]=ok[pick()*ok.length|0];kinds.add(k.kind);return{t:'skill',i}});
   B.ft++;tape=[];const sk=(F,m)=>m.t==='ult'?g.G.ultOf(F.m):g.G.skillsOf(F.m)[m.i];
   for(const s of fast?[0,1]:[1,0]){if(B.me.m.hp<=0||B.foe.m.hp<=0)break;const F=s?B.foe:B.me;if(F.stun)skips++;await g.useSkill(F,sk(F,mv[s]))}
   if(B.me.m.hp>0&&B.foe.m.hp>0)await g.turnEnd();if(B.ft>14)over++;
   const q=tie?[0,...tape]:[...tape],r=R.resolve(S,mv,()=>{if(!q.length)throw Error('asked for more random numbers than the game');return q.shift()});S=r.state;expect(q).toHaveLength(0);
   for(const s of[0,1]){const F=s?B.foe:B.me,{ctx,ult,shield,buff,buffT,deb,debT,dot,stun}=F;expect(R.snap(S,s),`duel ${d} turn ${t} side ${s}`).toEqual({i:0,hp:F.m.hp,ctx,ult,shield,buff,buffT,deb,debT,dot,stun})}}}
 expect([...kinds].sort()).toEqual(['buff','debuff','dmg','dot','drain','heal','multi','shield','stun']);expect(Math.min(turns/1000,ults/100,skips/100,over/100)).toBeGreaterThan(1)},60000);
