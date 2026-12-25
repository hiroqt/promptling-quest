// Live events: whoever runs the server starts one, every open game takes part, and it ends by itself.
// The game asks every three minutes what is on. It sends nothing about the player, not even the online key, only a random number so the answer is fresh. Without an answer everything goes on as usual.
// An event changes what you meet on the maps. Arena battles and trades stay as they are.
{
const EVERY=18e4,CAP=3,TIMES=3,BEST=1/10,{max,min,ceil}=Math,world=G.scenes.world;
const EV={storm:{start:t=>`Storm event! Thunder over every map for ${t}`,over:'The storm event is over'},gold:{start:t=>`Golden rush! ${TIMES} times the golden models for ${t}`,over:'The golden rush is over'}};
let on=[],asked=-EVERY;
const mins=e=>ceil((e.end-Date.now())/6e4),mm=e=>`${mins(e)} minute${mins(e)===1?'':'s'}`;
// nothing before the first mission is done, so the start of the story is the same for everybody
const live=()=>G.S?.mission>=1?on.filter(e=>e.end>Date.now()):[],is=k=>live().find(e=>e.kind===k);
// ---- asking ----
const take=l=>{on=l.filter(e=>Object.keys(EV).includes(e.kind)&&e.left>0).map(e=>({id:String(e.id),kind:e.kind,end:Date.now()+min(e.left,36e5)}))};
const ask=async()=>{const n=performance.now();if(!G.NET_URL||document.hidden||G.asleep||n-asked<EVERY)return;asked=n;
 try{const r=await fetch(G.NET_URL+'/api/query',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path:'events:now',args:{n:Math.random()},format:'json'}),credentials:'omit',referrerPolicy:'no-referrer'}),a=await r.json();if(a.status==='success')take(a.value)}catch(e){}};
ask();setInterval(ask,15e3);document.addEventListener('visibilitychange',ask);
// ---- storm: every map, with the models that only come out in one ----
const sky0=G.weatherAt;G.weatherAt=z=>{const e=is('storm');return e?{k:'storm',left:(e.end-Date.now())/1000}:sky0(z)};
// ---- golden rush: better odds until you have caught CAP golden ones, then the usual odds again ----
const got=e=>G.S.rush.id===e.id?G.S.rush.n:0;
const odds0=G.goldOdds;G.goldOdds=sp=>{const p=odds0(sp),e=is('gold');return e&&got(e)<CAP?max(p,min(BEST,p*TIMES)):p};
const af0=G.afterFight;G.afterFight=(B,res)=>{const out=af0(B,res),e=is('gold');if(e&&res==='catch'&&B.kind==='wild'&&B.foe.m.gold){G.S.rush={id:e.id,n:min(CAP,got(e)+1)};out.push([`Golden rush: ${got(e)} of ${CAP} caught`,'#ffd338'])}return out};
const fr0=G.fresh;G.fresh=()=>Object.assign(fr0(),{rush:{id:null,n:0}});
const cp0=G.cleanPlus;G.cleanPlus=(f,s,ids,h)=>{cp0(f,s,ids,h);const q=h.obj(s.rush);if(typeof q.id==='string'&&/^\w{1,40}$/.test(q.id))f.rush={id:q.id,n:h.num(q.n,0,CAP)}};
// ---- on the map ----
const chip=(t,c)=>`<span class="chip" style="background:${c}">${t}</span>`,mc0=G.mapChips;
const chips=()=>live().map(e=>e.kind==='storm'?chip(`Storm event, ${mins(e)} min`,'#bfe6ff'):chip(`Golden rush ${got(e)}/${CAP}, ${mins(e)} min`,'var(--sun)')).join('');
G.mapChips=z=>chips()+mc0(z);
let ck=1,told=[],shown='';const up0=world.update;world.update=function(dt){up0.call(this,dt);if((ck-=dt)>0||G.scene!==world||G.busy||G.paused||this.debug().lock)return;ck=1;
 const l=live();for(const e of told)if(!l.some(q=>q.id===e.id))G.toast(EV[e.kind].over);for(const e of l)if(!told.some(q=>q.id===e.id)){G.sfx('reveal');G.toast(EV[e.kind].start(mm(e)),'good')}told=l;
 const c=chips();if(c!==shown){shown=c;this.refresh()}};
}
