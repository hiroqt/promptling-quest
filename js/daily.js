// Daily prompts: three small goals a day, a gift box for all three, and a golden egg for every seventh box.
// Days do not have to follow each other, and a box you did not open waits for you. S.daily = {day, ids, at, paid, wait, boxes}
{
const S_=()=>G.S,open=z=>G.zoneOpen(z),lv=n=>()=>G.S.lvl>=n,today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
const around=f=>()=>Object.keys(G.ZONES).some(z=>open(z)&&G.ZONES[z].wild?.some(([s])=>!G.hidden(s)&&!G.nightOnly(z,s)&&G.canCatch(s)&&!G.weatherOnly?.(s)&&f(G.SPECIES[s])));
// group, id, text, how often, what counts, test, when it can come up
const D=(g,id,text,n,on,ok,need)=>G.DAILY[id]={g,id,text,n,on,ok,need};
G.DAILY={};
// ---- a: finding and catching ----
D('a','c2','Catch 2 models',2,'catch');D('a','c3','Catch 3 models',3,'catch',0,lv(4));D('a','c4','Catch 4 models',4,'catch',0,lv(10));
D('a','cnight','Catch a model at night',1,'catch',d=>d.night);D('a','cday','Catch 2 models by day',2,'catch',d=>!d.night);D('a','cclean','Catch a model without a typo',1,'catch',d=>d.acc>=.999);D('a','cwx','Catch a model in rain, fog, wind or a storm',1,'catch',()=>G.weatherAt?.(S_().zone).k!=='clear',()=>!!G.weatherAt);
for(const[k,t]of[['chat','a chat model'],['code','a code model'],['image','an image model'],['video','a video model'],['audio','a voice or music model'],['science','a science model']])D('a','k_'+k,`Catch ${t}`,1,'catch',d=>G.SPECIES[d.sp].cat===k,around(s=>s.cat===k));
for(const k of['speed','logic','code','vision','language'])D('a','t_'+k,`Catch a ${G.TYPES[k].name} type`,1,'catch',d=>G.SPECIES[d.sp].type===k,around(s=>s.type===k));
D('a','cmed','Catch a medium effort model or better',1,'catch',d=>G.EFFORT[G.SPECIES[d.sp].effort].rank>=2,()=>G.S.lvl>=G.EFFORT.medium.need&&open('coast'));
// ---- b: battles ----
D('b','w3','Win 3 battles',3,'fight');D('b','w5','Win 5 battles',5,'fight',0,lv(6));D('b','wult','Land 2 ultimates in battles you win',2,'fight',f=>f.ults);D('b','wclean','Win 3 battles without items',3,'fight',f=>!f.items);D('b','wsolo','Win 3 battles without a swap',3,'fight',f=>!f.swaps);
D('b','wfast','Win 2 battles in 4 turns or fewer',2,'fight',f=>f.turns<=4);D('b','wfull','Win a battle with full HP',1,'fight',f=>f.hp>=1);D('b','whalf','Win with half HP or less',1,'fight',f=>f.hp<=.5);D('b','wtype','Win 2 battles with the stronger type',2,'fight',f=>f.eff>1);D('b','wweak','Win against the type that beats yours',1,'fight',f=>f.eff<1,lv(8));
D('b','wnight','Win 2 battles at night',2,'fight',f=>f.night);D('b','wover','Beat a model 2 levels above yours',1,'fight',f=>f.foe>=f.lvl+2,lv(5));D('b','wboss','Beat any map boss',1,'fight',f=>f.boss,lv(10));D('b','wtower','Clear 2 tower floors',2,'fight',f=>f.kind==='tower'&&!f.own,lv(6));
// ---- c: everything else ----
D('c','walk','Walk 300 meters',300,'walk');D('c','maps','Visit 3 different maps',3,'map',0,()=>open('coast'));D('c','talk','Talk to 3 people',3,'talk');D('c','pick','Pick up 6 things from the ground',6,'pick');D('c','train','Start a training job',1,'train');D('c','buy','Buy something in the Store',1,'buy');
D('c','gig','Finish a job from the Job Board',1,'gig',0,()=>G.S.mons.length>4&&G.S.lvl>=3);D('c','gigs','Send a model to a job',1,'send',0,()=>G.S.mons.length>4&&G.S.lvl>=3);D('c','egg','Hatch an egg',1,'breed',0,()=>G.S.mons.length>3&&G.S.lvl>=6);D('c','build','Build something in the Parts Workshop',1,'build',0,()=>Object.values(G.PLUGS).some(p=>G.canPay(p.cost)));
D('c','ride','Ride a model for 150 meters',150,'ride',0,()=>!!G.mounts?.().length);D('c','home','Move something in your home',1,'home',0,()=>!!G.scenes.home&&G.S.home?.put.length>0);
// ---- a new day ----
const fresh0=G.fresh;G.fresh=()=>Object.assign(fresh0(),{daily:{day:0,ids:[],at:[0,0,0],wait:0,boxes:0,maps:{}}});
const roll=()=>{const q=S_().daily,d=today();if(d<=q.day)return q;const old=q.ids,ok=g=>{const l=Object.values(G.DAILY).filter(m=>m.g===g&&(!m.need||m.need())),f=l.filter(m=>!old.includes(m.id));return G.pick(f.length?f:l).id};q.day=d;q.ids=['a','b','c'].map(ok);q.at=[0,0,0];q.maps={};return q};
const on=()=>S_()?.started&&S_().mission>=1,done=(q,i)=>q.at[i]>=G.DAILY[q.ids[i]].n;
G.dailyPay=()=>({tokens:60+S_().lvl*14,credits:8+Math.round(S_().lvl*.6)});
G.daily=(type,v,by=1)=>{if(!on())return;const S=S_(),q=roll();let hit=0;q.ids.forEach((id,i)=>{const m=G.DAILY[id];if(m.on!==type||done(q,i)||m.ok&&!+m.ok(v||{}))return;q.at[i]=Math.min(m.n,q.at[i]+(m.id==='wult'?+v.ults:by));if(!done(q,i))return;hit=1;const p=G.dailyPay();S.tokens+=p.tokens;S.credits+=p.credits;const all=q.ids.every((_,j)=>done(q,j));if(all)q.wait++;G.toast(all?'All daily prompts done. Your gift box is here':`Daily prompt done: ${p.tokens} tokens, ${p.credits} credits`,'good');G.sfx('level')});if(hit){G.save();if(G.sceneName==='world')G.scene.refresh?.()}};
// ---- what counts ----
const ev0=G.event;G.event=(t,d={})=>{ev0(t,d);if(['catch','train','buy','talk','breed'].includes(t))G.daily(t,d)};
const ts0=G.taleStep;G.taleStep=(m,f)=>{if(f.win)G.daily('fight',f);return ts0(m,f)};
const gt0=G.gigTake;G.gigTake=i=>{const r=gt0(i);if(r)G.daily('gig');return r};const gs0=G.gigStart;G.gigStart=(...a)=>{const r=gs0(...a);if(r)G.daily('send');return r};
const wk=G.scenes.works,dn0=wk.done;wk.done=function(t){G.daily('build');return dn0.call(this,t)};
const world=G.scenes.world,en0=world.enter,up0=world.update;let far=0;
world.enter=function(a){const r=en0.call(this,a);if(on()){const q=roll(),z=S_().zone;if(!q.maps[z]){q.maps[z]=1;G.daily('map')}}return r};
world.update=function(dt){const h=this.debug().hero,x=h?.x,y=h?.y;up0.call(this,dt);if(!h||G.scene!==world)return;const d=Math.hypot(h.x-x,h.y-y);if(d<40)far+=d/48;if(far>=5){const n=Math.floor(far);far-=n;G.daily('walk',0,n);if(G.riding?.())G.daily('ride',0,n)}};
// ---- the gift box ----
G.DAYS7=7;
G.openBox=()=>{const S=S_(),q=S.daily;if(!q.wait)return null;q.wait--;q.boxes++;const out=[],cr=30+S.lvl*3,add=(t,c)=>out.push([t,c]);S.credits+=cr;add(`${cr} credits`,'#ffb52b');for(const k in G.PARTS3){const n=3+(Math.random()*4|0);G.givePart(k,n);add(`${n} ${G.PARTS3[k][0].toLowerCase()}s`,G.PARTS3[k][1])}
 const it=G.pick(['ctxL','patch','x2tok','x2xp','x2catch','seed'].filter(i=>G.ITEMS[i]));S.items[it]=(S.items[it]||0)+1;add(G.ITEMS[it].name,'#fff');if(Math.random()<.15){const id=G.pick(Object.keys(G.PLUGS));G.givePlug(id);add('Plug-in: '+G.PLUGS[id].name,G.PLUGS[id].col)}
 const f=Math.random()<.5&&G.homeFind?.();if(f)add('For your home: '+f,'#ffe27a');G.save();return out};
// a free golden egg. It needs an empty incubator, so it waits until there is one
G.takeDayEgg=()=>{const q=S_().daily;if(q.boxes<G.DAYS7||S_().egg||!G.layEgg('gilt'))return false;q.boxes-=G.DAYS7;G.save();return true};
// ---- the card on the map and its window ----
G.dailyReady=()=>on()&&(S_().daily.wait>0||S_().daily.boxes>=G.DAYS7&&!S_().egg);
G.dailyCard=L=>{const b=L.querySelector('#wday');if(!b)return;b.hidden=!on();if(b.hidden)return;const q=roll(),n=q.ids.filter((_,i)=>done(q,i)).length,r=G.dailyReady();b.classList.toggle('sun',r);b.innerHTML=r?(q.wait?'Open your gift box':'Take your golden egg'):`<span>Daily</span><i class="dpips" aria-hidden="true">${q.ids.map((_,i)=>`<i class="${done(q,i)?'on':''}"></i>`).join('')}</i><span>${n}/3</span>`};
const BOX='<svg viewBox="0 0 16 16" width="72" height="72" shape-rendering="crispEdges" aria-hidden="true"><path d="M1 5h14v3h-1v7h-12v-7h-1zM4 1h3v1h2v-1h3v3h-8z" fill="#1f1147"/><path d="M2 6h12v1h-12zM3 8h10v6h-10z" fill="#ff4b7d"/><path d="M7 5h2v9h-2zM5 2h1v1h1v1h-2zM10 2h1v2h-2v-1h1z" fill="#ffd338"/></svg>',EGG='<svg viewBox="0 0 10 12" width="30" height="36" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 0h4v1h1v2h1v2h1v4h-1v2h-2v1h-4v-1h-2v-2h-1v-4h1v-2h1v-2h1z" fill="#1f1147"/><path d="M3 1h4v2h1v2h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-2h1z" fill="#ffd338"/><path d="M3 3h1v3h-1zM6 6h2v2h-2z" fill="#fff3b8"/></svg>';
G.showDaily=async()=>{for(;;){const S=S_(),q=roll(),p=G.dailyPay(),egg=q.boxes>=G.DAYS7,n=Math.min(G.DAYS7,q.boxes);
 const v=await G.modal(`<h2>Daily prompts</h2><ul class="dlist">${q.ids.map((id,i)=>{const m=G.DAILY[id],d=done(q,i);return`<li class="${d?'done':''}"><b>${m.text}</b><span class="chip" style="${d?'background:var(--low)':''}">${d?'Done':`${q.at[i]} of ${m.n}`}</span><div class="bar"><i style="width:${q.at[i]/m.n*100}%"></i></div></li>`}).join('')}</ul><p>Each one pays ${p.tokens} tokens and ${p.credits} credits. All three bring a gift box. New ones come at midnight.</p>
 <div class="dbox"><div><b>${egg?'Seven boxes opened':`${n} of 7 boxes opened`}</b><small>${egg?S.egg?'Hatch the egg at the Breeding Center first. The golden one waits here.':'Your golden egg is ready.':'The seventh box brings a golden egg. Take any seven days, a missed day costs nothing.'}</small></div><div class="d7">${Array.from({length:7},(_,i)=>`<i class="${i<n?'on':''}">${i===6?EGG:''}</i>`).join('')}</div></div>`,
 [...(q.wait?[['Open the gift box','box','hot']]:[]),...(egg&&!S.egg?[['Take the egg','egg','hot']]:[]),['Close',0]]);
 if(!v)break;if(v==='box'){const l=G.openBox();G.sfx('caught');G.rumble([40,60,40]);G.fx.emit({x:G.W/2,y:G.H*.4,n:70,spd:460,life:1.5,size:7,shape:'square',grav:420,colors:['#ff4b7d','#ffd338','#fff','#8ff0ff']});await G.modal(`<div class="dgift">${BOX}<h2>Your gift box</h2><div class="hch">${l.map(([t,c])=>`<span class="chip" style="background:${c}">${t}</span>`).join('')}</div></div>`,[['Thanks',1,'hot']])}
 if(v==='egg'&&G.takeDayEgg()){G.sfx('upgrade');G.toast('A golden egg is warming at the Breeding Center','good')}G.scene?.refresh?.()}};
// saves from other devices
const cp0=G.cleanPlus;G.cleanPlus=(f,s,ids,h)=>{cp0(f,s,ids,h);const{num,obj,tally,isZone}=h,q=obj(s.daily),l=Array.isArray(q.ids)?q.ids:[],d=num(q.day,0,today()),good=l.length===3&&l.every((k,i)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(G.DAILY,k)&&G.DAILY[k].g==='abc'[i]);f.daily={day:good?d:0,ids:good?[...l]:[],at:good?l.map((k,i)=>num(obj(q.at)[i],0,G.DAILY[k].n)):[0,0,0],wait:num(q.wait,0,99),boxes:num(q.boxes,0,99),maps:tally(q.maps,isZone,1)}};
}
