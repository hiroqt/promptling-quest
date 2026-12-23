import {describe,expect,test} from 'vitest';
import {seeded} from './util.js';
import * as R from '../convex/lib/rules.js';
import {SPECIES} from '../convex/lib/gamedata.js';

const all=Object.keys(SPECIES),M=.5; // .5 = hits, no critical, no freeze
const seq=(...a)=>()=>a.length?a.shift():M;
// the first species that has a skill of this kind, and where it sits
const who=(kind,ok=()=>true)=>{for(const sp of all)for(const[i,k]of R.skillsOf(sp).entries())if(k.kind===kind&&ok(sp,i))return{sp,i}};
const duel=(a,b)=>R.create([{sp:a}],[{sp:b}]),sk=i=>({t:'skill',i}),sw=i=>({t:'swap',i}),ULT={t:'ult'};
const free=sp=>sk(R.skillsOf(sp).findIndex(k=>k.cost===0)),uses=(ev,s)=>ev.find(e=>e.t==='use'&&e.s===s),kinds=ev=>ev.map(e=>e.t);
const slow='bit' in SPECIES?'bit':all.toSorted((a,b)=>R.statsOf(a).spd-R.statsOf(b).spd)[0],fast=all.toSorted((a,b)=>R.statsOf(b).spd-R.statsOf(a).spd)[0];

describe('skills',()=>{
 test('dmg: cost, damage and the charge both sides get',()=>{const{sp,i}=who('dmg',(s,i)=>R.skillsOf(s)[i].cost>0),S=duel(sp,'behemoth'),k=R.skillsOf(sp)[i];S.f[1].stun=true;const{state,ev}=R.resolve(S,[sk(i),sk(0)],seq()),e=uses(ev,0),d=e.hits[0].dmg;expect(e.hits).toHaveLength(1);expect(e).toMatchObject({k:i,miss:false,heal:0,shield:0,froze:false});
  expect(state.team[1][0].hp).toBe(Math.max(0,state.team[1][0].max-d));expect(state.team[0][0].ctx).toBe(R.statsOf(sp).ctx-k.cost+8);const max=state.team[1][0].max;expect(e.st[1].ult).toBeCloseTo(d/max*60,9);expect(e.st[0].ult).toBeCloseTo(d/max*48+3,9)});
 test('a miss costs context and does nothing',()=>{const{sp,i}=who('dmg',(s,i)=>R.skillsOf(s)[i].acc<.95&&R.statsOf(s).spd>R.statsOf('behemoth').spd),{ev}=R.resolve(duel(sp,'behemoth'),[sk(i),sk(0)],seq(.999));expect(uses(ev,0)).toMatchObject({miss:true,hits:[]});expect(ev[0].st[1].hp).toBe(R.statsOf('behemoth').hp);expect(ev[0].st[0].ctx).toBe(R.statsOf(sp).ctx-R.skillsOf(sp)[i].cost);expect(ev[0].st[0].ult).toBe(0)});
 test('multi: three hits, and it stops when the target falls',()=>{const{sp,i}=who('multi',s=>R.statsOf(s).spd>R.statsOf('behemoth').spd),S=duel(sp,'behemoth'),a=R.resolve(S,[sk(i),sk(0)],seq());expect(uses(a.ev,0).hits).toHaveLength(3);
  S.team[1][0].hp=1;const b=R.resolve(S,[sk(i),sk(0)],seq());expect(uses(b.ev,0).hits).toHaveLength(1);expect(kinds(b.ev)).toEqual(['use','faint','end']);expect(b.state).toMatchObject({phase:'over',winner:0,why:'ko',need:[false,false]})});
 test('drain heals half of what got through, up to full HP',()=>{const{sp,i}=who('drain',s=>R.statsOf(s).spd>R.statsOf('behemoth').spd),S=duel(sp,'behemoth');S.team[0][0].hp=50;const e=uses(R.resolve(S,[sk(i),sk(0)],seq()).ev,0);expect(e.heal).toBe(Math.round(e.hits[0].dmg*.5));S.team[0][0].hp=S.team[0][0].max-3;expect(uses(R.resolve(S,[sk(i),sk(0)],seq()).ev,0).heal).toBe(3);
  S.f[1].shield=9999;S.team[0][0].hp=50;expect(uses(R.resolve(S,[sk(i),sk(0)],seq()).ev,0).heal).toBe(0)});
 test('dot bites three times for 6% and shields do not help',()=>{const{sp,i}=who('dot',s=>R.statsOf(s).spd>R.statsOf('behemoth').spd);let S=duel(sp,'behemoth');S.f[1].shield=9999;const n=[];let r=R.resolve(S,[sk(i),sk(0)],seq());for(let t=0;t<4;t++){n.push(r.ev.filter(e=>e.t==='dot'&&e.s===1).map(e=>e.dmg));r=R.resolve(r.state,[free(sp),sk(0)],seq())}const d=Math.round(R.statsOf('behemoth').hp*.06);expect(n).toEqual([[d],[d],[d],[]])});
 test('stun: frozen fighters lose exactly one move, and keep their context',()=>{const{sp,i}=who('stun',s=>R.statsOf(s).spd>R.statsOf('behemoth').spd),S=duel(sp,'behemoth'),a=R.resolve(S,[sk(i),sk(1)],seq(M,M,M,.1));expect(kinds(a.ev)).toEqual(['use','skip','tick']);expect(uses(a.ev,0).froze).toBe(true);expect(a.ev[0].st[1].stun).toBe(true);expect(a.ev[1]).toMatchObject({s:1});expect(a.ev[1].st[1].stun).toBe(false);expect(a.state.team[1][0].ctx).toBe(R.statsOf('behemoth').ctx);
  expect(uses(R.resolve(S,[sk(i),sk(1)],seq(M,M,M,.31)).ev,0).froze).toBe(false);expect(kinds(R.resolve(a.state,[free(sp),sk(0)],seq()).ev)).toEqual(['use','use','tick'])});
 test('heal, shield, buff and debuff amounts and timers',()=>{const h=who('heal'),s=who('shield'),b=who('buff'),d=who('debuff');let S=duel(h.sp,'behemoth');S.team[0][0].hp=1;S.f[1].stun=true;let e=uses(R.resolve(S,[sk(h.i),sk(0)],seq()).ev,0),max=R.statsOf(h.sp).hp;if(R.statsOf(h.sp).spd>R.statsOf('behemoth').spd)expect(e.heal).toBe(Math.round(max*R.skillsOf(h.sp)[h.i].pow/100));
  S=duel(s.sp,'behemoth');S.f[1].stun=true;e=uses(R.resolve(S,[sk(s.i),sk(0)],seq()).ev,0);expect(e.shield).toBe(Math.round(R.statsOf(s.sp).hp*R.skillsOf(s.sp)[s.i].pow/100));expect(e.st[0].shield).toBe(e.shield);
  S=duel(b.sp,'behemoth');S.f[1].stun=true;let r=R.resolve(S,[sk(b.i),sk(0)],seq());expect(uses(r.ev,0).st[0]).toMatchObject({buff:R.skillsOf(b.sp)[b.i].pow,buffT:4});expect(r.state.f[0].buffT).toBe(3);
  S=duel(d.sp,'behemoth');S.f[1].stun=true;r=R.resolve(S,[sk(d.i),sk(0)],seq());expect(uses(r.ev,0).st[1]).toMatchObject({deb:R.skillsOf(d.sp)[d.i].pow,debT:4});expect(r.state.f[1].debT).toBe(3)});
 test('buff raises and debuff lowers the damage while the timer runs',()=>{const go=f=>{const S=duel('opus','behemoth');Object.assign(S.f[0],f);return uses(R.resolve(S,[sk(1),sk(0)],seq()).ev,0).hits[0].dmg},x=go({});expect(go({buff:50,buffT:1})/x).toBeCloseTo(1.5,1);expect(go({deb:40,debT:1})/x).toBeCloseTo(.6,1);expect(go({buff:50,buffT:0,deb:40,debT:0})).toBe(x)});
 test('a shield absorbs first, breaks, and absorbed damage charges nobody',()=>{const S=duel('haiku','behemoth');S.f[1].shield=9999;let e=uses(R.resolve(S,[sk(0),sk(0)],seq()).ev,0);expect(e.st[1].shield).toBe(9999-e.hits[0].dmg);expect(e.st[1].hp).toBe(R.statsOf('behemoth').hp);expect(e.st[0].ult).toBe(3);expect(e.st[1].ult).toBe(0);
  S.f[1].shield=5;e=uses(R.resolve(S,[sk(0),sk(0)],seq()).ev,0);expect(e.st[1].shield).toBe(0);expect(e.st[1].hp).toBe(R.statsOf('behemoth').hp-e.hits[0].dmg+5)});
});

test('ultimate: needs a full charge, never misses, crits at 15%, costs no context and empties the charge',()=>{const S=duel('haiku','behemoth');expect(R.illegal(S,0,ULT)).toBeTruthy();S.team[0][0].ult=100;expect(R.illegal(S,0,ULT)).toBeNull();
 const r=R.resolve(S,[ULT,sk(0)],seq(.149)),e=uses(r.ev,0);expect(e).toMatchObject({k:'ult',miss:false,hits:[{crit:true}]});expect(e.st[0]).toMatchObject({ult:0,ctx:R.statsOf('haiku').ctx});expect(uses(R.resolve(S,[ULT,sk(0)],seq(.151)).ev,0).hits[0].crit).toBe(false);
 S.f[0].stun=true;const z=R.resolve(S,[ULT,sk(0)],seq());expect(z.ev[0].t).toBe('skip');expect(z.ev[0].st[0].ult).toBe(100)});

describe('swaps',()=>{const team=(a,b)=>R.create(a.map(sp=>({sp})),b.map(sp=>({sp})));
 test('a swap goes before a faster attack, which then hits the new model',()=>{const S=team([slow,'behemoth'],[fast,'haiku']),{ev,state}=R.resolve(S,[sw(1),free(fast)],seq());expect(kinds(ev)).toEqual(['swap','use','tick']);expect(ev[0]).toMatchObject({s:0,i:1,forced:false});expect(ev[1].st[0].i).toBe(1);expect(state.team[0][0].hp).toBe(state.team[0][0].max);expect(state.team[0][1].hp).toBeLessThan(state.team[0][1].max)});
 test('the faster side acts first, and a tie is decided by chance',()=>{const S=team([slow],[fast]);expect(R.resolve(S,[sk(0),sk(0)],seq()).ev[0].s).toBe(1);const T=team([fast],[fast]);expect(R.resolve(T,[sk(0),sk(0)],seq(.4)).ev[0].s).toBe(0);expect(R.resolve(T,[sk(0),sk(0)],seq(.6)).ev[0].s).toBe(1)});
 test('context and charge survive a swap, the rest is reset',()=>{let S=team(['opus','behemoth'],['nemo','haiku']);Object.assign(S.team[0][0],{ctx:40,ult:33});Object.assign(S.f[0],{shield:9,buff:5,buffT:3,deb:5,debT:3,dot:2,stun:true});S=R.resolve(S,[sw(1),sw(1)],seq()).state;expect(S.team[0][0]).toMatchObject({ctx:40,ult:33});expect(R.snap(S,0)).toMatchObject({i:1,shield:0,buffT:0,debT:0,dot:0,stun:false,ctx:R.statsOf('behemoth').ctx,ult:0});S=R.resolve(S,[sw(0),sw(0)],seq()).state;expect(R.snap(S,0)).toMatchObject({i:0,ctx:48,ult:33,shield:0,stun:false})});
 test('only a standing model that is not in front may come in',()=>{const S=team(['opus','nemo'],['opus','nemo']);for(const i of[0,2,-1,.5,NaN,'1'])expect(R.illegal(S,0,sw(i)),String(i)).toBeTruthy();expect(R.illegal(S,0,sw(1))).toBeNull();S.team[0][1].hp=0;expect(R.illegal(S,0,sw(1))).toBeTruthy()});
 test('skills: index and context are checked',()=>{const S=team(['opus'],['opus']);for(const i of[-1,4,1.5,NaN,'0'])expect(R.illegal(S,0,sk(i)),String(i)).toBeTruthy();S.team[0][0].ctx=0;expect(R.illegal(S,0,sk(1))).toBeTruthy();expect(R.illegal(S,0,sk(0))).toBeNull();expect(R.auto(S,0)).toEqual(sk(0));expect(R.illegal(S,0,{t:'run'})).toBeTruthy()});
 test('after a knockout the replacement comes in, and then the turn ends for both',()=>{const S=team([slow,'opus'],[fast,'haiku']);S.team[0][0].hp=1;S.f[1].dot=2;const a=R.resolve(S,[sk(0),free(fast)],seq());expect(kinds(a.ev)).toEqual(['use','faint']);expect(a.state).toMatchObject({phase:'replace',need:[true,false],tail:true});expect(R.illegal(a.state,0,sk(0))).toBeTruthy();expect(R.illegal(a.state,1,sw(1))).toBeTruthy();expect(R.auto(a.state,0)).toEqual(sw(1));
  const b=R.resolve(a.state,[sw(1),null],seq());expect(kinds(b.ev)).toEqual(['swap','dot','tick']);expect(b.ev[0]).toMatchObject({s:0,i:1,forced:true});expect(b.state).toMatchObject({phase:'choose',need:[true,true],tail:false})});
});

describe('both fall at once',()=>{const dying=n=>{const S=R.create(Array(n).fill({sp:'opus'}),Array(n).fill({sp:'opus'}));for(const s of[0,1]){S.team[s][0].hp=1;S.f[s].dot=1;S.f[s].stun=true}return S};
 test('last models: a draw',()=>{const{ev,state}=R.resolve(dying(1),[sk(0),sk(0)],seq());expect(kinds(ev)).toEqual(['skip','skip','dot','dot','tick','faint','faint','end']);expect(ev.at(-1)).toMatchObject({w:null,why:'draw'});expect(state.winner).toBeNull()});
 test('with models left: both pick, and the turn does not end twice',()=>{const a=R.resolve(dying(2),[sk(0),sk(0)],seq());expect(a.state).toMatchObject({phase:'replace',need:[true,true],tail:false});const b=R.resolve(a.state,[sw(1),sw(1)],seq());expect(kinds(b.ev)).toEqual(['swap','swap']);expect(b.state.phase).toBe('choose')})});

test('overtime starts on turn 15 of a pair, grows 12% a turn, and a new fighter resets it',()=>{expect([14,15,16].map(R.heat).map(x=>+x.toFixed(2))).toEqual([1,1.12,1.24]);let S=R.create([{sp:'opus'},{sp:'nemo'}],[{sp:'behemoth'},{sp:'nemo'}]);const at=[];let dmg;for(let t=1;t<=16;t++){for(const s of[0,1])Object.assign(S.team[s][0],{hp:S.team[s][0].max,ctx:100});const r=R.resolve(S,[sk(1),sk(0)],seq());S=r.state;if(r.ev.some(e=>e.t==='over14'))at.push(t);if(t===14)dmg=uses(r.ev,0).hits[0].dmg;if(t===16)expect(uses(r.ev,0).hits[0].dmg/dmg).toBeCloseTo(1.24,1)}expect(at).toEqual([15]);
 S=R.resolve(S,[sw(1),sk(0)],seq()).state;expect(S.ft).toBe(1)});

test('a match nobody wants to win ends as a draw',()=>{let S=R.create([{sp:'opus'},{sp:'nemo'}],[{sp:'opus'},{sp:'nemo'}]),n=0;while(S.phase!=='over'){S=R.resolve(S,[sw(1-S.f[0].i),sw(1-S.f[1].i)]).state;n++}expect(n).toBe(R.MAX_ROUNDS);expect(S).toMatchObject({winner:null,why:'draw'})});
test('stop ends a match once, and resolve never touches its input',()=>{const S=duel('opus','opus'),t=JSON.stringify(S),a=R.stop(S,1,'forfeit');expect(a.ev).toMatchObject([{t:'end',w:1,why:'forfeit'}]);expect(R.stop(a.state,0,'left')).toMatchObject({ev:[],state:{winner:1}});R.resolve(S,[sk(0),sk(0)]);expect(JSON.stringify(S)).toBe(t)});

test('5,000 random battles end, and every number stays in range',()=>{const pick=seeded(3),of=a=>a[pick()*a.length|0],pool=all.filter(R.allowed),why={},len=[],types=new Set();
 for(let g=0;g<5000;g++){const team=()=>Array.from({length:1+(pick()*4|0)},()=>({sp:of(pool),gold:pick()<.1}));let S=R.create(team(),team());const n=S.team[0].length;expect(S.team[1]).toHaveLength(n);let k=0,prev=R.snaps(S);
  while(S.phase!=='over'){if(++k>1500)throw Error('no end');const mv=[0,1].map(s=>{if(!S.need[s])return null;const o=[...S.team[s].map((_,i)=>sw(i)),...[0,1,2,3].map(sk),ULT,ULT].filter(m=>!R.illegal(S,s,m));if(!o.length)throw Error('no legal move');expect(R.illegal(S,s,R.auto(S,s))).toBeNull();return of(o)});
   const r=R.resolve(S,mv,pick);expect(r.ev.length).toBeGreaterThan(0);S=r.state;const hp=prev.map(p=>p.hp);
   for(const e of r.ev){types.add(e.t);e.st.forEach((x,s)=>{const m=S.team[s][x.i],c=R.statsOf(m.sp).ctx;if(!(x.hp>=0&&x.hp<=m.max&&Number.isInteger(x.hp)&&x.ctx>=0&&x.ctx<=c&&x.ult>=0&&x.ult<=100&&x.shield>=0&&x.dot>=0&&x.dot<=3&&x.buffT>=0&&x.buffT<=4&&x.debT>=0&&x.debT<=4))throw Error('out of range '+JSON.stringify(e))});
    // the events alone explain every change of HP
    if(e.t==='swap')hp[e.s]=e.st[e.s].hp;if(e.t==='dot')hp[e.s]=Math.max(0,hp[e.s]-e.dmg);if(e.t==='use'){const o=1-e.s;let sh=prev[o].shield;for(const h of e.hits){const b=Math.min(sh,h.dmg);sh-=b;hp[o]=Math.max(0,hp[o]-h.dmg+b)}hp[e.s]+=e.heal}if(e.st.some((x,s)=>x.hp!==hp[s]))throw Error('HP not explained '+JSON.stringify([e,hp]));prev=e.st}
   expect(prev).toEqual(R.snaps(S))}
  why[S.why]=(why[S.why]||0)+1;len.push(S.rounds);if(S.why==='ko'&&!S.team[1-S.winner].every(m=>m.hp===0))throw Error('wrong winner')}
 len.sort((a,b)=>a-b);console.log('ends',why,'turns: median',len[2500],'longest',len.at(-1));expect([...types].sort()).toEqual(['dot','end','faint','over14','skip','swap','tick','use']);expect(why.ko).toBeGreaterThan(4900)},60000);
