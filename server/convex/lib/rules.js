// The battle engine. Pure: no clock, no database, no globals. Same maths as js/core.js and js/battle.js, minus
// overclock, badges, items and difficulty. test/parity.test.js compares it with the game's own code.
import {BEATS,RARE,SKILLS,SPECIES,VER_MUL} from './gamedata.js';

export const LEVEL=50,VER=3,TEAM_MAX=4;
// Everybody has this share of the usual HP online (hpx in G.stats). A 4v4 then takes about 27 turns instead of 55.
// After changing it, run npm run balance.
export const HPX=.45;
// Two players who only heal and swap could go on forever, so a match ends as a draw after this many turns.
export const MAX_ROUNDS=300;
const HITS=['dmg','multi','drain','dot','stun'];
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export const known=sp=>typeof sp==='string'&&has(SPECIES,sp);
export const allowed=sp=>known(sp)&&!RARE.includes(sp);
export const rankOf=sp=>SPECIES[sp].rank;
export const avgRank=(team,n)=>team.slice(0,n).reduce((a,m)=>a+rankOf(m.sp),0)/n;

// ---- numbers ----
// gene is the online handicap: it makes a rare model weaker and a common one stronger, so rank is an edge and not a verdict
export const geneOf=sp=>SPECIES[sp].gene;
const memo={}; // last result per species, frozen. The gene almost never changes
export function statsOf(sp,gene=geneOf(sp)){const c=memo[sp];if(c?.gene===gene)return c.o;const b=SPECIES[sp].base,v=VER_MUL[VER]*(1+gene),L=LEVEL,o={hp:Math.floor((b.hp*2*L/50+L+22)*v*HPX)};
 for(const k of['atk','def','spd'])o[k]=Math.floor((b[k]*1.3*L/50+8)*v);o.ctx=b.ctx;memo[sp]={gene,o:Object.freeze(o)};return o}
const kits={};
export const skillsOf=sp=>kits[sp]??=SPECIES[sp].skills.map(id=>({id,...SKILLS[id]}));
export const ultOf=sp=>({id:'ult',kind:'dmg',acc:1,cost:0,ult:true,...SPECIES[sp].ult});
export const eff=(a,b)=>BEATS[a]===b?1.4:BEATS[b]===a?.72:1;
// Two random numbers per hit, in the game's order: critical first, then the spread. att and def are {sp, gene}.
export function damage(att,def,sk,rnd,{atkMul=1,crit:cc=.08}={}){const A=statsOf(att.sp,att.gene),D=statsOf(def.sp,def.gene),e=eff(sk.type,SPECIES[def.sp].type),crit=rnd()<cc,stab=sk.type===SPECIES[att.sp].type?1.2:1;
 const d=((LEVEL*.4+2)*sk.pow*(A.atk*atkMul)/D.def/66+2.4)*e*stab*(crit?1.5:1)*(.9+rnd()*(1.05-.9));return{dmg:Math.max(1,Math.round(d)),crit,eff:e}}

// ---- state ----
// team[s][i] keeps what survives a swap: hp, context and ultimate charge. f[s] is the fighter in front and resets on a swap.
const front=i=>({i,shield:0,buff:0,buffT:0,deb:0,debT:0,dot:0,stun:false});
export function create(a,b){const n=Math.min(a.length,b.length,TEAM_MAX),mk=m=>{const s=statsOf(m.sp);return{sp:m.sp,gold:!!m.gold,gene:geneOf(m.sp),hp:s.hp,max:s.hp,ctx:s.ctx,ult:0}};
 return{team:[a.slice(0,n).map(mk),b.slice(0,n).map(mk)],f:[front(0),front(0)],pair:[-1,-1],ft:0,rounds:0,phase:'choose',need:[true,true],tail:false,winner:null,why:null}}
const mon=(S,s)=>S.team[s][S.f[s].i];
export const snap=(S,s)=>{const{i,...f}=S.f[s],m=mon(S,s);return{i,hp:m.hp,ctx:m.ctx,ult:m.ult,...f}};
export const snaps=S=>[snap(S,0),snap(S,1)];

// null when the move is fine, otherwise a sentence for the player
export function illegal(S,s,mv){if(!mv||!S.need[s])return'It is not your turn.';
 if(mv.t==='swap'){const m=Number.isInteger(mv.i)?S.team[s][mv.i]:null;if(!m)return'That model is not in your team.';if(m.hp<=0)return'That model has no HP left.';return mv.i===S.f[s].i?'That model is already in front.':null}
 if(S.phase!=='choose')return'Pick the next model first.';
 const m=mon(S,s);if(mv.t==='ult')return m.ult>=100?null:'The ultimate is not ready yet.';
 if(mv.t!=='skill')return'Unknown move.';const sk=Number.isInteger(mv.i)?skillsOf(m.sp)[mv.i]:null;if(!sk)return'That skill does not exist.';return sk.cost>m.ctx?'Not enough context for that skill.':null}
// what the server plays when a player runs out of time
export function auto(S,s){if(S.phase==='replace')return{t:'swap',i:S.team[s].findIndex(m=>m.hp>0)};const m=mon(S,s);return{t:'skill',i:Math.max(0,skillsOf(m.sp).findIndex(k=>k.cost<=m.ctx))}}

// ---- turns ----
// Returns {state, ev}. The state that goes in is never changed. moves[s] is null for a side that is not needed.
export function resolve(state,moves,rnd=Math.random){const S=structuredCloneLite(state),ev=[];if(S.phase!=='over')step(S,moves,rnd,e=>ev.push({...e,st:snaps(S)}));return{state:S,ev}}
// The same, but it changes S itself and only tells put() what happened. The balance simulation plays millions of turns with it.
export function step(S,moves,rnd,put){
 const swap=(s,i,forced)=>{S.f[s]=front(i);put({t:'swap',s,i,forced})};
 if(S.phase==='replace'){for(const s of[0,1])if(S.need[s])swap(s,moves[s].i,true);next(S);if(S.tail)endOfTurn(S,put);return}
 const v=[0,1].map(s=>speed(mon(S,s))),first=v[0]===v[1]?(rnd()<.5?0:1):v[0]>v[1]?0:1,order=[first,1-first];
 for(const s of order)if(moves[s].t==='swap')swap(s,moves[s].i,false);
 // overtime counts the turns of this pair, so a new fighter on either side starts it again
 if(S.f.some((f,s)=>f.i!==S.pair[s])){S.pair=S.f.map(f=>f.i);S.ft=0}if(++S.ft===15)put({t:'over14'});
 for(const s of order){if(moves[s].t==='swap')continue;use(S,s,moves[s],rnd,put);if(mon(S,0).hp<=0||mon(S,1).hp<=0)break}
 S.tail=true;if(!fallen(S,put))endOfTurn(S,put)}
const speed=m=>statsOf(m.sp,m.gene).spd;
const next=S=>{S.phase='choose';S.need=[true,true]};
export const heat=ft=>1+Math.max(0,ft-14)*.12;

function use(S,s,mv,rnd,put){const o=1-s,F=S.f[s],T=S.f[o],a=mon(S,s),d=mon(S,o),max=a.max;
 if(F.stun){F.stun=false;put({t:'skip',s});return}
 const ult=mv.t==='ult',sk=ult?ultOf(a.sp):skillsOf(a.sp)[mv.i],isHit=HITS.includes(sk.kind),e={t:'use',s,k:ult?'ult':mv.i,miss:false,hits:[],heal:0,shield:0,froze:false};
 const atkMul=(1+(F.buffT?F.buff/100:0))*(1-(F.debT?F.deb/100:0))*heat(S.ft);let took=0;
 // the shield takes the hit first. What gets through charges both ultimates
 const hit=(pow,crit)=>{const r=damage(a,d,{...sk,pow},rnd,{atkMul,crit}),b=Math.min(T.shield,r.dmg),x=r.dmg-b;T.shield-=b;d.hp=Math.max(0,d.hp-x);d.ult=Math.min(100,d.ult+x/d.max*60);a.ult=Math.min(100,a.ult+(x/d.max*48+3));took+=x;e.hits.push(r)};
 const heal=n=>{e.heal=Math.min(max-a.hp,Math.round(n));a.hp+=e.heal};
 if(ult){hit(sk.pow,.15);a.ult=0;put(e);return}
 a.ctx-=sk.cost;const self=['heal','shield','buff'].includes(sk.kind);e.miss=rnd()>sk.acc&&!self;if(e.miss){put(e);return}
 if(isHit)for(let i=0,n=sk.kind==='multi'?3:1;i<n&&d.hp>0;i++)hit(n>1?sk.pow/2.4:sk.pow);
 if(sk.kind==='drain'&&took)heal(took*.5);
 if(sk.kind==='dot'&&d.hp>0)T.dot=3;
 if(sk.kind==='stun'&&d.hp>0&&rnd()<.3)T.stun=e.froze=true;
 if(sk.kind==='heal')heal(max*sk.pow/100);
 if(sk.kind==='shield')F.shield=e.shield=Math.round(max*sk.pow/100);
 if(sk.kind==='buff'){F.buff=sk.pow;F.buffT=4}
 if(sk.kind==='debuff'){T.deb=Math.min(80,sk.pow);T.debT=4}
 put(e)}

// Like the game: when a model falls during the turn, its replacement comes in first and then the turn ends for both.
function endOfTurn(S,put){S.tail=false;
 for(const s of[0,1]){const F=S.f[s],m=mon(S,s);if(F.dot>0&&m.hp>0){F.dot--;const dmg=Math.max(1,Math.round(m.max*.06));m.hp=Math.max(0,m.hp-dmg);put({t:'dot',s,dmg})}}
 for(const s of[0,1]){const F=S.f[s],m=mon(S,s);m.ctx=Math.min(SPECIES[m.sp].base.ctx,m.ctx+8);if(F.buffT)F.buffT--;if(F.debT)F.debT--}
 put({t:'tick'});S.rounds++;
 if(!fallen(S,put)&&S.rounds>=MAX_ROUNDS)end(S,null,'draw',put)}
function fallen(S,put){const down=[0,1].filter(s=>mon(S,s).hp<=0);if(!down.length){next(S);return false}
 for(const s of down)put({t:'faint',s});const lost=down.filter(s=>!S.team[s].some(m=>m.hp>0));
 if(lost.length)end(S,lost.length>1?null:1-lost[0],lost.length>1?'draw':'ko',put);
 else{S.phase='replace';S.need=[0,1].map(s=>down.includes(s))}return true}
function end(S,w,why,put){S.phase='over';S.need=[false,false];S.tail=false;S.winner=w;S.why=why;put({t:'end',w,why})}
// ends a match from outside a turn: forfeit, timeout, left, or a draw when both are gone
export function stop(state,w,why){const S=structuredCloneLite(state),ev=[];if(S.phase!=='over')end(S,w,why,e=>ev.push({...e,st:snaps(S)}));return{state:S,ev}}

function structuredCloneLite(o){return JSON.parse(JSON.stringify(o))} // the state is plain JSON

// ---- pace ----
// How long the client needs to play these events, in ms. The next deadline starts after that.
const MS={skip:1300,swap:2200,dot:700,faint:1700,over14:1400,tick:200,end:0};
export const playMs=ev=>ev.reduce((a,e)=>a+(e.t==='use'?(e.k==='ult'?7000:3400):MS[e.t]||0),0);
