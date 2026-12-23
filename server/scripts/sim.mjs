// Plays battles without a server: a sensible player for both sides, used by balance.mjs and test/balance.test.js.
import {allowed,auto,create,eff,rankOf,skillsOf,statsOf,step,ultOf} from '../convex/lib/rules.js';
import {SPECIES} from '../convex/lib/gamedata.js';

export const seeded=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const POOL=Object.keys(SPECIES).filter(allowed).sort(),byRank=r=>POOL.filter(s=>rankOf(s)===r);
const SK=Object.fromEntries(Object.keys(SPECIES).map(s=>[s,skillsOf(s)])),type=m=>SPECIES[m.sp].type,none=()=>{};
// average damage of a skill, as a share of the target's full HP
const worth=(a,d,k,mul=1)=>{const A=statsOf(a.sp,a.gene),D=statsOf(d.sp,d.gene);return(22*k.pow*A.atk*mul/D.def/66+2.4)*eff(k.type,type(d))*(k.type===type(a)?1.2:1)*k.acc/d.max};
const HIT={dmg:1,multi:1,drain:1,dot:1,stun:1},best=(a,d)=>{let b=0;for(const k of SK[a.sp])if(HIT[k.kind]&&k.cost<=a.ctx)b=Math.max(b,worth(a,d,k));return b};
const edge=(a,d)=>best(a,d)*Math.max(.2,a.hp/a.max)-best(d,a);
// Uses the ultimate when it is ready, kills when it can, heals when hurt, sets up while there is time, and leaves a bad matchup now and then.
export function choose(S,s,rnd){if(!S.need[s])return null;const T=S.team[s],F=S.f[s],E=S.f[1-s],a=T[F.i],d=S.team[1-s][E.i],bench=T.map((m,i)=>[m,i]).filter(([m,i])=>m.hp>0&&i!==F.i).sort((x,y)=>edge(y[0],d)-edge(x[0],d));
 if(S.phase==='replace')return bench.length?{t:'swap',i:bench[0][1]}:auto(S,s);if(a.ult>=100)return{t:'ult'};
 const mul=(1+(F.buffT?F.buff/100:0))*(1-(F.debT?F.deb/100:0)),left=(d.hp+E.shield)/d.max,hp=a.hp/a.max,hurt=E.stun?0:best(d,a)*(d.ult>=100?2.2:1)*(1-(E.debT?E.deb/100:0)),mine=best(a,d)*mul,turns=Math.min(3,left/Math.max(.02,mine));
 if(bench.length&&hp>.3&&F.i!==bench[0][1]&&edge(bench[0][0],d)>edge(a,d)+.1&&rnd()<.3)return{t:'swap',i:bench[0][1]};
 let b=0,bv=-1;SK[a.sp].forEach((k,i)=>{if(k.cost>a.ctx)return;let v=0;const p=k.pow/100;
  if(HIT[k.kind]){const w=worth(a,d,k,mul);v=Math.min(w,left);if(w>=left)v+=.3*k.acc;else{if(k.kind==='dot'&&!E.dot)v+=.06*Math.min(3,turns);if(k.kind==='stun')v+=.3*hurt}if(k.kind==='drain')v+=Math.min(1-hp,w*.5*d.max/a.max)}
  else if(k.kind==='heal')v=Math.min(1-hp,p)*(hp<.6?1:.6);else if(k.kind==='shield')v=F.shield?0:Math.min(p,hurt*2);else if(k.kind==='buff')v=F.buffT?0:p*mine*Math.min(3,turns-1);else v=E.debT?0:p*hurt*Math.min(3,turns);
  v*=.9+rnd()*.2;if(v>bv){bv=v;b=i}});return{t:'skill',i:b}}
export function play(a,b,rnd){const S=create(a.map(sp=>({sp})),b.map(sp=>({sp})));while(S.phase!=='over')step(S,[choose(S,0,rnd),choose(S,1,rnd)],rnd,none);return S}
export const of=(a,rnd)=>a[Math.floor(rnd()*a.length)];
// share of wins of random teams of rank x against random teams of rank y
export function ranks(x,y,n,games,rnd){const X=byRank(x),Y=byRank(y);let w=0,t=0;for(let i=0;i<games;i++){const pick=p=>Array.from({length:n},()=>of(p,rnd)),S=i%2?play(pick(X),pick(Y),rnd):play(pick(Y),pick(X),rnd);w+=S.winner===null?.5:S.winner===i%2^1?1:0;t+=S.rounds}return{win:w/games,turns:t/games}}
// 1v1 win share of one species against random others
export function field(sp,games,rnd){let w=0;for(let i=0;i<games;i++){let o;do o=of(POOL,rnd);while(o===sp);const S=i%2?play([sp],[o],rnd):play([o],[sp],rnd);w+=S.winner===null?.5:S.winner===i%2^1?1:0}return w/games}
