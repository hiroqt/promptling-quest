// The game's own rules, run from the real files. Only core.js touches the page while it loads, so a few stubs are enough.
import data from '../../js/data.js?raw';
import models from '../../js/models.js?raw';
import core from '../../js/core.js?raw';
import battle from '../../js/battle.js?raw';

export function loadGame(math,store={getItem:()=>null,setItem(){},removeItem(){}},listen=()=>{}){const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?undefined:any(),apply:()=>any(),construct:()=>any(),set:()=>true});
 const win={},names=['window','document','matchMedia','addEventListener','requestAnimationFrame','localStorage','performance','innerWidth','innerHeight','location','navigator','Image','Path2D'],M=Object.create(Math,{random:{value:()=>math()}});for(const k of Object.getOwnPropertyNames(Math))if(k!=='random')Object.defineProperty(M,k,{value:Math[k]});
 const vals=[win,any(),()=>({matches:false,addEventListener(){}}),listen,()=>0,store,{now:()=>0},960,540,any(),any(),any(),any()];
 // window.G has to be visible as a plain G, the way a browser does it
 const src=[data,models].join('\n;')+'\n;'+core;const G=new Function(...names,'Math','console',`var G;Object.defineProperty(window,'G',{set(v){G=v},get(){return G}});\n${src}\n;return G`)(...vals,M,{error(){},log(){},warn(){}});
 G.badge=()=>false;return G}

// Pulls one top-level declaration out of battle.js by name. Strings and comments with single braces would confuse this, those functions have none.
function cut(head){const i=battle.indexOf('\n'+head);if(i<0)throw Error('battle.js has no '+head);let d=0,j=i+1;for(;j<battle.length;j++){const c=battle[j];if('({['.includes(c))d++;else if(')}]'.includes(c))d--;if(d===0&&(c==='\n'||c===';'))break}return battle.slice(i+1,j+1)}
// The real hurt, useSkill, useUlt and end-of-turn code of js/battle.js with the drawing and the waiting replaced by nothing.
// Cosmetic randomness is separated from the random numbers that decide something, so these can be recorded and replayed.
export function loadBattle(math){let deciding=false;const G=loadGame(()=>math()),calc=G.calcDmg,rnd=G.rand;G.rand=(...a)=>deciding?rnd(...a):0;G.calcDmg=(...a)=>{deciding=true;try{return calc(...a)}finally{deciding=false}};
 const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='then'||k===Symbol.iterator?undefined:k==='length'?0:any(),apply:()=>any(),set:()=>true});
 for(const k of['fx','sfx','muffle','heart','palSwap','rumble','cry','glow','tension','musicMode'])G[k]=any();G.wait=async()=>{};G.tween=async()=>{};G.ELEM=new Proxy({},{get:()=>['#000','#000','#000']});
 const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))if(k!=='random')Object.defineProperty(M,k,{value:Math[k]});Object.defineProperty(M,'random',{value:math});
 const B={kind:'pvp-test',size:1,vis:[],dec:[],cam:{},ft:0,AH:1},body=['function hurt(','const heat=','const mul=','const healF=','async function useSkill(','async function useUlt(','async function frozen(','async function bitten('].map(cut).join('\n');
 const tick=battle.match(/\n( *for\(const F of\[B\.me,B\.foe\]\)\{if\(F\.dot>0[^\n]*)/)?.[1];if(!tick)throw Error('battle.js has no end-of-turn line');
 const stubs={INK:'#000',$:any(),L:null,DM:['dmg','multi','drain','dot','stun'],P:()=>({x:0,y:0,g:0}),X:()=>0,Y:()=>0,other:F=>F===B.me?B.foe:B.me,say(){},hud(){},wait:async()=>{},focus(){},windup:async()=>1,back:async()=>{},impact(){},light(){},rays(){},debris(){},bg(){},ok:async p=>p,V:async()=>{},nm:()=>'',pan:()=>0,S(){},EL:()=>['','',''],actions(){},foeMul:()=>1,perk:()=>false,pixBoom(){},star(){},fit:()=>1,title(){},seg:()=>0,stroke(){},ULT:{flash:{dur:1,draw(){}}},FX:new Proxy({},{get:()=>async(s,t,col,n,hit)=>{for(let i=0;i<n;i++)hit()}}),performance:{now:()=>0},TAU:6.28,lin:x=>x,finale(){},boltPts(){},pick(){}};stubs.L={firstChild:{style:{}},querySelector:()=>null};
 const names=Object.keys(stubs),f=new Function('G','B','Math',...names,`${body}\nconst turnEnd=async()=>{${tick}};return{useSkill,turnEnd}`)(G,B,M,...names.map(k=>stubs[k]));
 const F0=(sp,gene=0,hpx=1)=>{const m={uid:0,sp,gene,hpx,lvl:50,ver:3,train:{hp:0,atk:0,def:0,spd:0,ctx:0},ranks:{},hp:0};m.hp=G.stats(m).hp;return{m,ctx:G.stats(m).ctx,ult:0,shield:0,buff:0,buffT:0,deb:0,debT:0,dot:0,stun:false,vx:0,vy:0,vsq:0,vr:0}};
 return{G,B,F0,...f}}
