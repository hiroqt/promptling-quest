// Online arena: a dark stage with two stands and two lamps. One lamp is on you. The other looks for a real opponent,
// and its beam gets wider as the server widens the search. When someone is found it locks on, the lights go out, and they are standing there.
{
const{INK,rr,paint}=G.ui,TAU=Math.PI*2,cos=Math.cos,sin=Math.sin,E=G.ease,cl=G.clamp,sec=()=>performance.now()/1000;
const ME='#1fb6dc',FOE='#ff4b7d'; // the two sides of the building in town
const HUD={search:1,room:1},LATE=60,ANY=9,ROOM=600;
// the match-found timeline, in seconds
const LOCK=.3,HIT=.5,HOLD=.95,SHOW=1.15,NAMES=1.5,VS=2.05,END=3.45,PATIENCE=8;
let L=null,gone=null; // gone = the match we last left for, so a late answer does not offer it again
const $=s=>L?.querySelector(s),has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),many=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const wide=()=>G.W>=700,clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const record=p=>p.wins||p.losses?`${many(p.wins||0,'win')}, ${p.losses||0} ${p.losses===1?'loss':'losses'}`:'No battles yet';
const btn=(a,s,c='')=>`<button class="btn ${c}" data-a="${a}">${s}</button>`;
const A=G.scenes.arena={
 // ================= coming and going =================
 enter(a={}){this.run=(this.run||0)+1;this.op=0;this.q=Promise.resolve();this.busy=0;this.st='';this.f=null;this.lost=false;this.again=!!a.again;this.result=has(RES,a.result)?a.result:null;this.old=a.result||a.again?gone:null;this.left=false;this.v=null;this.wake=0;this.code='';this.typed='';this.late=LATE;this.fixed=0;this.title=document.title;
  G.music('center');G.musicMode(null);
  L=G.layer('<div class="hub ar"><header class="htop"><button class="btn" data-a="back">Back</button><h2>Online arena</h2><button class="btn sun astand" data-a="standings">Standings</button></header><div class="aslot"></div><p class="asr" aria-live="polite"></p></div>');
  L.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&!G.busy)this.act(b.dataset.a,b)});
  // holding Enter must not press the button that takes this one's place
  L.addEventListener('keydown',e=>{if(e.repeat&&(e.key==='Enter'||e.key===' ')&&e.target.tagName==='BUTTON')e.preventDefault();if(e.target.id==='acode'){if(e.key==='Enter')this.join();if(e.key==='Escape')this.esc()}});
  L.addEventListener('input',e=>{if(e.target.id!=='acode')return;const v=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);if(v!==e.target.value)e.target.value=v;this.typed=v;this.err('')});
  this.off=G.net?.on(k=>{if(L)this.ear(k)});this.iv=setInterval(()=>this.pulse(),250);
  this.seen=()=>{if(document.hidden)return;document.title=this.title;if(this.f?.foe&&this.f.T>VS){this.f.t0=sec()-VS+.05;this.f.i=CUES.findIndex(q=>q[0]===VS)}};document.addEventListener('visibilitychange',this.seen);
  this.link()},
 exit(){clearInterval(this.iv);document.removeEventListener('visibilitychange',this.seen);this.off?.();this.off=null;document.title=this.title;const run=this.run,n=G.net,out=()=>{if(this.run===run&&G.sceneName!=='battle')n.close()};this.op=-1;L=null;this.f=null;
  if(this.left||!n?.ready)return;
  n.watch(null);if(this.busy)this.net(()=>n.cancel()).catch(()=>{}).then(out);else n.close()},
 // every wait asks this before it goes on: same visit, same screen
 mark(){const r=this.run,o=++this.op;return()=>!!L&&this.run===r&&this.op===o},
 // server calls run one after another, so a quick cancel cannot overtake the search it cancels
 net(f){this.busy++;const run=this.run,p=this.q.then(f);this.q=p.catch(()=>{});return p.finally(()=>{if(this.run===run)this.busy--})},
 async link(){const n=G.net;if(!n?.ready)return this.show('off');const my=this.show('connect');if(n.state!=='online'&&n.state!=='lost'){try{await n.connect()}catch(e){if(my())this.show('fail',{msg:e.message});return}if(!my()){if(!L&&G.sceneName!=='battle')n.close();return}}
  this.wake=sec();this.lost=n.state==='lost';const id=n.me?.matchId;if(id&&id!==this.old){n.watch(id);return this.show('rejoin')}
  if(this.again){this.again=false;return this.find()}this.show('lobby',{ding:1})},
 ear(k){const n=G.net;if(k==='state'){if(['connect','fail','off'].includes(this.st))return;if(n.state==='off')return this.f?0:this.show('fail',{msg:'The connection to the arena closed.'});const l=n.state==='lost';if(l!==this.lost){this.lost=l;this.seekAt=sec();this.words()}return}
  if(k==='me'){const id=n.me?.matchId;if(!id)this.old=null;if(id&&id!==this.old){if(this.st==='search'||this.st==='room'||this.joining)this.found(id);else if(this.st==='lobby'||this.st==='friend'){n.watch(id);this.show('rejoin',{msg:'Someone was found just before you stopped.'})}}else if(!id&&this.st==='rejoin')this.show('lobby',{msg:'That battle is over.'})}
  if(k==='match')this.beat();this.words()},
 // four times a second, also in a hidden tab
 pulse(){if(!L)return;this.beat();this.words();if(this.result&&this.st==='lobby'&&sec()-this.at>6)this.result=null;
  // the server and this screen must agree about waiting. A lost connection can drop the ticket, a failed cancel can leave one
  const n=G.net,t=sec();if(n?.state!=='online'||this.busy||this.lost||n.me?.matchId||!n.me)return;const want=!!HUD[this.st],held=!!n.me.ticket;if(want===held||this.joining){this.fixed=t;return}if(t-this.fixed<2.5)return;this.fixed=t;
  if(!want)return void this.net(()=>n.cancel()).catch(()=>{});if(this.st==='search')this.net(()=>n.find()).catch(()=>{});else this.open(true)},
 // ================= what the buttons do =================
 act(a,b){const t=sec();if(t-this.at<.35&&a!=='lead'&&a!=='rename'&&a!=='copy')return; // the second half of a double click
  if(a==='lead')return this.lead(+b.dataset.v);G.sfx('click');
  if(a==='back')this.esc();else if(a==='standings')G.go('standings',{from:'arena'});else if(a==='retry')this.link();else if(a==='find')this.find();else if(a==='friend')this.st==='search'?this.stop('friend'):this.show('friend');else if(a==='lobby')this.show('lobby');else if(a==='cancel')this.stop('lobby');else if(a==='keep'){this.late=this.age()+LATE;this.draws();$('[data-a=cancel]')?.focus()}
  else if(a==='open')this.open();else if(a==='join')this.join();else if(a==='copy')this.copy();else if(a==='rename')this.rename(b);else if(a==='rejoin')this.fight(G.net.me?.matchId);else if(a==='forfeit')this.show('forfeit');else if(a==='stay')this.show('rejoin');else if(a==='give')this.give()},
 esc(){if(G.busy)return;const s=this.st;if(s==='found')return;if(HUD[s])return this.stop('lobby');if(s==='friend'){if(this.joining)this.stop('lobby');else this.show('lobby');return}if(s==='forfeit')return this.show('rejoin');G.go('world',{from:'arena'})},
 lead(u){const p=G.S.party,k=p.indexOf(u);if(k>0){p.splice(k,1);p.unshift(u);G.save();this.hop=sec();G.cry?.(G.mon(u).sp,'short',-.3)}G.sfx('click');this.strip();$(`[data-v="${u}"]`)?.focus()},
 async rename(b){b.disabled=true;try{await this.net(()=>G.net.rename());G.sfx('blip')}catch(e){if(L)G.toast(e.message,'bad')}b.disabled=false;if(L)this.words()},
 async find(){if(!G.net.team().length)return this.show('lobby',{msg:'None of the models in your party may fight online. Change your party first.'});this.late=LATE;const my=this.show('search');G.sfx('open');try{await this.net(()=>G.net.find())}catch(e){if(my())this.show('lobby',{msg:e.message})}},
 stop(to,o){this.joining=false;this.show(to,o);this.net(()=>G.net.cancel()).catch(()=>{})},
 // again = the old code ran out while waiting
 async open(again){if(!G.net.team().length)return this.show('lobby',{msg:'None of the models in your party may fight online. Change your party first.'});const my=this.show('room',{again});this.code='';this.words();try{const c=await this.net(()=>G.net.room());if(!my())return;this.code=c;this.at2=sec();G.sfx('reveal');this.draws();$('[data-a=copy]')?.focus()}catch(e){if(my())this.show('friend',{msg:e.message})}},
 err(s){const e=$('.cerr'),i=$('#acode');if(e)e.textContent=s;i?.setAttribute('aria-invalid',!!s)},
 async join(){const i=$('#acode'),c=this.typed;if(!i||this.joining)return;const bad=s=>{this.joining=false;const b=$('[data-a=join]');if(b){b.disabled=false;b.textContent='Join'}G.sfx('wrong');this.err(s);$('#acode')?.focus()};
  if(c.length<5)return bad('A room code has 5 characters.');if(!G.net.team().length)return bad('None of the models in your party may fight online.');
  const my=this.mark();this.joining=true;const b=$('[data-a=join]');b.disabled=true;b.textContent='Joining';this.err('');try{await this.net(()=>G.net.joinRoom(c));await new Promise(r=>setTimeout(r,PATIENCE*1e3));if(my())bad('The room did not answer. Try the code again.')}catch(e){if(my())bad(e.message)}},
 async copy(){const c=this.code;let ok=false;try{await navigator.clipboard.writeText(c);ok=true}catch(e){}if(L)G.toast(ok?'Code copied. Send it to your friend':'Copying did not work. Read the code from the screen',ok?'good':'bad')},
 async give(){const my=this.mark();L.querySelectorAll('.ap .btn').forEach(b=>b.disabled=true);try{await this.net(()=>G.net.forfeit());if(my()){this.old=G.net.me?.matchId||null;this.show('lobby',{msg:'You gave up that battle. It counts as a loss.'})}}catch(e){if(my())this.show('rejoin',{msg:e.message})}},
 // ================= match found =================
 found(id){if(this.st==='found'||!L)return;const p=this.seek();this.joining=false;this.show('found');this.f={id,t0:sec(),T:0,i:0,wait:0,from:p};G.net.watch(id);if(document.hidden){document.title='Match found!';G.sfx('mission')}this.beat()},
 // names, clothes and models come from another player's browser: keep only what this game knows
 rival(){const m=G.net.match;if(!m||m.id!==this.f.id)return null;const p=m.sides?.[1-m.you];if(!p)return null;return{name:String(p.name||'Trainer').slice(0,24),wins:p.wins|0,losses:p.losses|0,wear:G.cleanWear(p.wear,()=>true),team:(Array.isArray(p.team)?p.team:[]).filter(q=>q&&has(G.SPECIES,q.sp)).slice(0,4).map(q=>({sp:q.sp,gold:!!q.gold}))}},
 beat(){const f=this.f;if(!f||!L)return;let T=sec()-f.t0;if(!f.foe){f.foe=this.rival();if(!f.foe&&T>HOLD){f.wait+=T-HOLD;f.t0+=T-HOLD;T=HOLD;if(f.wait>PATIENCE)return this.stuck();if(f.wait>1.2)this.say('Match found. Waiting for the other trainer')}}
  f.T=T;while(f.i<CUES.length&&T>=CUES[f.i][0]){const q=CUES[f.i++];if(T-q[0]<.5||q[2])q[1].call(this,f)}
  if(T>=END&&!document.hidden&&!G.busy){const m=G.net.match;if(m?.phase==='over'&&m.id===f.id){this.old=f.id;this.f=null;G.musicMode(null);G.music('center');this.show('lobby',{msg:m.winner===m.you?'The other trainer left, so the win is yours.':'That battle ended before it began.'})}else this.fight(f.id)}},
 stuck(){this.f=null;G.musicMode(null);this.show('rejoin',{msg:'The other trainer is taking long to arrive.'});if(!G.net.me?.matchId)this.show('lobby',{msg:'The battle did not start. Try again.'})},
 fight(id){if(!id||G.busy)return;this.left=true;gone=id;G.go('battle',{kind:'pvp',matchId:id})},
 // ================= panels =================
 say(s){const e=$('.asr');if(e&&e.textContent!==s)e.textContent=s},
 show(st,o={}){if(!L)return()=>false;const my=this.mark(),was=this.st;this.st=st;this.o=o;this.at=sec();if(st!=='friend'){this.typed='';this.joining=false}if(st!==was&&HUD[st])this.seekAt=sec();if(st!=='lobby')this.result=st==='connect'?this.result:null;L.firstChild.dataset.st=st;this.draws();if(o.ding)G.sfx('blip');if(st==='connect'&&was==='')return my;
  const f=st==='friend'?$('[data-a=open]'):$('.aslot>:last-child .btn.hot')||$('.aslot>:last-child .btn');f?.focus({preventScroll:true});return my},
 // builds the panel of the current state
 draws(){const st=this.st,o=this.o,slot=$('.aslot');if(!slot)return;const msg=`<p class="amsg" role="status">${o.msg?G.esc(o.msg):''}</p>`;let h='';
  const late=st==='search'&&this.age()>=this.late,panel=(b,go='')=>`<section class="panel hpanel ap"><div class="bscroll scrolly">${b}</div>${go?`<div class="bgo">${go}</div>`:''}</section>`,bar=(b,go)=>`<section class="panel ahud ${late?'late':''}"><div class="atx">${b}</div><div class="acts">${go}</div></section>`;
  if(st==='connect')h=panel('<h3>Connecting</h3><p>Looking for the arena server.</p>');
  if(st==='off')h=panel('<h3>The arena is closed</h3><p>Online battles are not switched on for this copy of the game.</p>',btn('back','Back','hot'));
  if(st==='fail')h=panel(`<h3>No connection</h3><p role="alert">${G.esc(o.msg||'')}</p>`,btn('retry','Try again','hot')+btn('back','Back'));
  if(st==='lobby')h=panel(`${msg}<div class="aid"><div><h3 class="anm"></h3><p class="arec"></p></div>${btn('rename','New name')}</div><div class="mstrip" role="group" aria-label="Your team. Tap a model to put it in front"></div><p class="arule">Tap a model to put it in front. Every model fights at level 50, and your save is not touched.</p><p class="aon"></p>`,btn('find','Find match','hot')+btn('friend','Play a friend'));
  if(st==='friend')h=panel(`${msg}<h3>Play a friend</h3><p>Open a room and send your friend the code.</p>${btn('open','Open a room','hot')}<div class="ajoin"><label for="acode">Or type the code you got</label><div class="arow"><input id="acode" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" aria-describedby="acerr" placeholder="5 characters">${btn('join','Join','sea')}</div><p class="cerr" id="acerr" role="alert"></p></div>`,btn('lobby','Back to the lobby'));
  if(st==='rejoin')h=panel(`${msg}<h3>Your battle is still running</h3><p class="avs">You can go in now, or give it up.</p>`,btn('rejoin','Rejoin your battle','hot')+btn('forfeit','Forfeit'));
  if(st==='forfeit')h=panel('<h3>Give up this battle?</h3><p>It counts as a loss.</p>',btn('stay','Keep my battle','hot')+btn('give','Forfeit'));
  if(st==='search'){h=bar('<h3 class="ast"></h3><p class="asub"></p>',late?btn('keep','Keep searching','hot wide')+btn('friend','Play a friend')+btn('cancel','Cancel'):btn('cancel','Cancel'));this.wasLate=late}
  if(st==='room')h=bar('<h3 class="ast"></h3><p class="asub"></p>',(this.code?btn('copy',`Copy ${G.esc(this.code)}`,'hot'):'')+btn('cancel','Cancel'));
  slot.innerHTML=h;this.strip();const i=$('#acode');if(i)i.value=this.typed;this.words()},
 // the party, in fighting order
 strip(){const e=$('.mstrip');if(!e)return;const P=G.party(),ok=P.filter(m=>!G.RARE.includes(m.sp));e.innerHTML=P.map(m=>{const no=G.RARE.includes(m.sp);return`<button class="mcard ${m===ok[0]?'on':''}" data-a="lead" data-v="${m.uid}" aria-pressed="${m===ok[0]}" ${no?'disabled':''}><span data-mc="${m.uid}" data-s="50"></span><b>${G.sp(m).name}</b>${no?'<small>Offline only</small>':''}</button>`}).join('');G.ui.fillMons(e,{stage:3})},
 // texts that change while a panel stays
 words(){if(!L)return;const n=G.net,st=this.st,put=(q,s)=>{const e=$(q);if(e&&e.textContent!==s)e.textContent=s},me=n?.me,lo=n?.lobby,lost=this.lost;
  if(st==='lobby'){if(me){put('.anm',me.name);put('.arec',record(me))}put('.aon',lost?'Connection lost. Trying to reconnect.':!lo?'Counting the trainers here.':lo.online<=1?'Nobody else is here right now. You can send a friend a room code.':`${many(lo.online,'trainer')} here, ${lo.searching||'none'} searching.`)}
  if(st==='lobby'||st==='friend'){L.querySelectorAll('[data-a=find],[data-a=friend],[data-a=open],[data-a=join],[data-a=rename]').forEach(b=>{if(b.dataset.lost!==String(lost)){b.dataset.lost=lost;b.disabled=lost}})}
  if(st==='search'){const a=this.age(),late=a>=this.late;if(late!==this.wasLate){const k=document.activeElement?.dataset?.a;this.draws();if(k)$(`[data-a=${k}]`)?.focus();return}
   put('.ast',lost?'Connection lost':late?'Nobody yet':a<ANY?'Looking for a similar team':'Looking for any team');put('.asub',lost?'Trying to reconnect. Your search goes on after that.':!lo?'Counting the trainers here.':lo.searching>1?`${lo.searching} trainers searching, you included.`:lo.online>1?`${many(lo.online,'trainer')} here, only you are searching.`:'Nobody else is here right now.')}
  if(st==='room'){const z=this.left_();put('.ast',lost?'Connection lost':!this.code?'Opening a room':this.o.again?'New code, the old one ran out':'Waiting for your friend');put('.asub',lost?'Trying to reconnect.':this.code?`They choose Play a friend and type the code. It works for ${clock(z)} more.`:'One moment.')}
  if(st==='rejoin'){const m=n.match,p=m?.sides?.[1-m.you];if(p)put('.avs',`${String(p.name).slice(0,24)} is waiting for you.`)}
  // read aloud: the state, not every second of it
  this.say(st==='found'?this.f?.foe&&this.f.T>SHOW?`Match found. You face ${this.f.foe.name}, ${record(this.f.foe)}`:'Match found':HUD[st]?($('.ast')?.textContent||'')+(st==='room'&&this.code?`. The code is ${[...this.code].join(' ')}`:''):lost?'Connection lost. Trying to reconnect':'')},
 age(){return this.st==='search'?sec()-this.at:0},
 // how long the server has known about this search. The beam and the text follow this
 left_(){const s=G.net.me?.ticket?.since;return cl(ROOM-(s?(G.net.now()-s)/1e3:0),0,ROOM)},
 // ================= stage positions =================
 // everything the picture needs, worked out from the space the panel leaves free, then eased
 aim(){const W=G.W,H=G.H,z=G.scale,w=wide(),st=this.st,p=$('.aslot>:last-child'),r=p?.getBoundingClientRect(),hud=!!HUD[st],duel=hud||st==='found',b=($('.htop')?.offsetHeight||0)/z+16,o={};
  if(w){const fw=duel||!r?W:r.left/z,ah=st==='found'?H-86:hud&&r?r.top/z-6:H-14;o.tw=Math.min(W*.4,400);o.mb=ah-46;o.s=cl((o.mb-(duel?26:b+92))/1.56,84,178);o.mx=duel?W*.25:fw/2;o.tw=Math.min(o.tw,fw*.84);o.fx=duel?W*.75:Math.max(W*.82,fw+W*.2);o.fb=o.mb;o.bx=duel?W/2:o.mx;o.by=duel?Math.min(74,o.mb*.24):b+36;o.bw=Math.min(236,W*.24);o.bh=84;if(st==='found'&&this.f?.T>=VS){o.by=o.mb*.36;o.bw=272;o.bh=104}}
  else{const ah=st==='found'?H-10:r?r.top/z:H;o.tw=W*.86;o.mx=o.fx=W/2;o.bx=W/2;o.bw=292;o.bh=H>760?96:80;if(duel){const m=ah/2+(st==='found'?0:4),tight=H<760,pl=st==='found'&&!tight?84:10;o.s=cl((m-o.bh/2-62-pl)/1.56,70,168);o.by=m;const spare=Math.max(0,m-o.bh/2-60-pl-o.s*1.56);o.fb=m-o.bh/2-56-spare*.4;o.mb=ah-50-(st==='found'&&!tight?74:0)-spare*.4}
   else{o.mb=ah-46;o.s=cl((o.mb-b-6)/1.56,76,168);o.by=Math.min(o.mb-o.s*1.56-58,b+46+Math.max(0,(o.mb-o.s*1.56-b-110)*.5));o.fb=o.by-120}}
  return o},
 update(dt){if(!L)return;if(G.input.hit('b'))this.esc();if(!L)return;const o=this.aim();if(!this.v||G.reduced)this.v=o;else{const k=1-Math.exp(-7.5*dt);for(const i in o)this.v[i]+=(o[i]-this.v[i])*k}this.beat()},
 resize(){this.v=null},
 // tap a model on the stage to put it in front
 tap(x,y){if(this.st!=='lobby'||!this.spots)return;const q=this.spots.find(q=>Math.abs(x-q.x)<q.s*.5&&y<q.y+6&&y>q.y-q.s);if(!q)return;const m=G.party().filter(m=>!G.RARE.includes(m.sp))[q.i];if(m)this.lead(m.uid)},
 // where the second lamp points, -1..1 across its side. One round takes nine seconds and ends where it began
 seek(t=sec()-(this.seekAt||0)){if(G.reduced||this.st==='room')return[0,0];const n=LOOK.length,u=(t/1.8)%n,i=Math.floor(u),k=E.inout(cl((u-i)/.68,0,1)),a=LOOK[i],b=LOOK[(i+1)%n];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]},
 // ================= drawing =================
 draw(c){if(!this.v)this.v=this.aim();const v=this.v,W=G.W,H=G.H,t=G.t,f=this.f,T=f?f.T:-1,st=this.st,now=sec(),up=wide(),duel=!!HUD[st]||!!f,vs=T>=VS,n=G.net,lost=this.lost;this.bare=!up&&!duel&&v.by-v.bh/2<($('.htop')?.offsetHeight||0)/G.scale+14;
  const bump=f&&T>=HIT&&T<HIT+.12?3:0,near=vs&&!G.reduced?E.out(cl((T-VS)/.5,0,1))*10+(T-VS)*5:0;
  if(vs)this.versus(c,v,T,t,up);else this.hall(c,v,up);
  const mx=v.mx+(up?near:0),fx=v.fx-(up?near:0),R=v.tw/2+14;
  const mine=n?.ready?n.team():G.party().map(m=>({sp:m.sp,gold:m.gold})),here=f?.foe&&T>=HOLD;this.stand(c,mx,v.mb,R,v.s,ME,-step(mine.length,v.s));this.stand(c,fx,v.fb,R,v.s,FOE,here?step(f.foe.team.length,v.s):0,!here);
  const res=st==='lobby'&&this.result,typing=(st==='search'||st==='room'||st==='connect')&&!lost,hop=now-(this.hop||0)<.35?sin((now-this.hop)/.35*Math.PI)*16:0;
  this.spots=this.cast(c,1,mx,v.mb,v,mine,{fit:null,pose:vs?'point':typing?'typing':res==='win'?'cheer':undefined,pointK:vs?cl((T-VS)*7,0,1):0,mood:vs?'fierce':res==='lose'||lost?'worried':undefined,dir:vs||(up&&duel)?'right':'down',hop});
  if(f?.foe&&T>=SHOW)this.cast(c,-1,fx,v.fb,v,f.foe.team,{fit:f.foe.wear,pose:vs?'point':undefined,pointK:vs?cl((T-VS)*7,0,1):0,mood:vs?'fierce':undefined,dir:vs||up?'left':'down',T});
  if(!vs)this.light(c,v,T,now,up,duel,R);
  this.board(c,v,T,now,t);
  if(T>=NAMES){const k=E.out(cl((T-NAMES)/.22,0,1)),off=(1-Math.round(k*6)/6)*W*.7,side=!up&&H<760,pw=up?Math.min(W*.42,430):side?W/2-v.s*.42-18:Math.min(W*.8,400),ex=n=>side?(W/2-pw/2-12)*(n===1?-1:1):0; // short portrait screens: the plate stands beside the trainer's head
   if(n.me)this.plate(c,up?W*.25-off:W*.5-ex(mine.length)-off,up?H-42:side?v.mb-v.s*(mine.length===1?1.32:1.16):v.mb+88,pw,n.me,ME,-1);this.plate(c,up?W*.75+off:W*.5+ex(f.foe.team.length)+off,up?H-42:side?v.fb-v.s*(f.foe.team.length===1?1.32:1.16):Math.max(40,v.fb-v.s*1.56-36),pw,f.foe,FOE,1)}},
 // the hall: wall, empty seats, floor. Portrait screens stack two floors, with the board on the wall between them
 hall(c,v,up){const W=G.W,H=G.H,wall=(y0,y1)=>{c.fillStyle='#5a44c4';c.fillRect(0,y0,W,y1-y0);c.fillStyle='#6650d2';const q=60;for(let x=(W/2)%(q*2)-q*2.5;x<W;x+=q*2)c.fillRect(x,y0,q,y1-y0)},floor=(y0,y1)=>{c.fillStyle='#a894f0';c.fillRect(0,y0,W,y1-y0);c.fillStyle='#9d86f0';for(let y=y0+22,i=0;y<y1;y+=24+i*5,i++)c.fillRect(0,y,W,3);c.fillStyle=INK;c.fillRect(0,y0-3,W,5)};
  const seats=y=>{for(let r=0;r<2;r++){const s=34,Y=y-38+r*20;for(let x=(W/2)%s-s+(r?s/2:0);x<W+s;x+=s){c.fillStyle=INK;c.fillRect(x-14,Y-3,28,44);c.fillStyle=r?'#7a4dff':'#6a3fe0';c.fillRect(x-11,Y,22,40);c.fillStyle=r?'#9d86f0':'#8a5bff';c.fillRect(x-11,Y,22,4)}}};
  const lie=v.s*.34;if(up){const y=v.mb-lie-14;wall(0,y);seats(y);floor(y,H);return}
  const e=v.by-v.bh/2-12,y=v.fb-lie-10,y2=v.mb-lie-14;wall(0,y);seats(y);floor(y,e);c.fillStyle=INK;c.fillRect(0,e,W,6);c.fillStyle='#d9ccff';c.fillRect(0,e+6,W,7);wall(e+13,y2);c.fillStyle=INK;c.fillRect(0,e+13,W,4);if(y2-v.by-v.bh/2>60)seats(y2);floor(y2,H)},
 // two steps: the team in front, the trainer behind them
 stand(c,x,y,R,s,col,off,mark){const drum=(X,Y,r,h,side,face)=>{const q=r*.2;c.beginPath();c.ellipse(X,Y+h,r,q,0,0,Math.PI);c.lineTo(X-r,Y);c.ellipse(X,Y,r,q,0,Math.PI,0,true);c.closePath();paint(c,side,5);c.beginPath();c.ellipse(X,Y,r,q,0,0,TAU);paint(c,face,4)};
  const r2=s*.46,h=s*.3;drum(x,y-6,R,18,col,'#f3efff');c.fillStyle=mixed(col);c.beginPath();c.ellipse(x,y-6,R-14,(R-14)*.19,0,0,TAU);c.fill();c.fillStyle='#f3efff';c.beginPath();c.ellipse(x,y-6,R-22,(R-22)*.185,0,0,TAU);c.fill();x+=off;drum(x,y-h-4,r2,h*.62,'#7a4dff','#d9ccff');
  // tape on the empty stand, where someone will be
  if(mark){c.strokeStyle='#8a5bff';c.lineWidth=5;c.lineCap='butt';const a=r2*.34,b=a*.24;c.beginPath();c.moveTo(x-a,y-h-4-b);c.lineTo(x+a,y-h-4+b);c.moveTo(x+a,y-h-4-b);c.lineTo(x-a,y-h-4+b);c.stroke()}},
 // side 1 = you, -1 = them. The first model stands nearest to the other team and is the largest
 cast(c,side,x,y,v,team,o){const n=team.length,s=v.s,T=o.T??9,u=Math.min(s*(n===1?.64:cl(.7-(s-100)*.0017,.6,.7)),v.tw*.88/(n+.3)),gap=n===2?s*.5:0,wd=(n+.3)*u+gap,out=[];
  G.drawHero(c,x-side*step(n,s),y-s*.3,s,{t:G.t,dir:o.dir,pose:o.pose,pointK:o.pointK,mood:o.mood,...(o.fit?{fit:o.fit}:{})});
  let p=x+side*wd/2;if(n===1)p=x+side*(s*.44+u*.65);
  team.forEach((m,i)=>{const w=i?u:u*1.3,X=p-side*w/2;p-=side*(w+gap);const at=SHOW+.05+i*.09;if(T<at)return;const k=cl((T-at)/.22,0,1),jump=k<1?sin(k*Math.PI)*22:i===0&&o.hop||0,z=w*(i?.98:.92);out.unshift({x:X,y:y+(i%2?0:7),s:z,i,m,jump})});
  for(const q of out){c.fillStyle='rgba(31,17,71,.25)';c.beginPath();c.ellipse(q.x,q.y+1,q.s*.36,q.s*.08,0,0,TAU);c.fill();G.drawMon(c,q.m.sp,q.x,q.y-q.jump,q.s,{t:G.t+q.i*.7,flip:side>0,gold:q.m.gold,stage:3,pose:o.pose==='point'&&!q.i?'cast':'idle'})}return out},
 // darkness with holes cut into it by the lamps
 light(c,v,T,now,up,duel,R){const W=G.W,H=G.H,on=this.wake?blink(now-this.wake):0,lost=this.lost,f=this.f,st=this.st;if(lk.width!==c.canvas.width||lk.height!==c.canvas.height){lk.width=c.canvas.width;lk.height=c.canvas.height}
  this.dim=G.lerp(this.dim??.8,!on?.76:duel?up?.72:.64:.2,G.reduced?1:.09);const black=T>=HOLD&&T<SHOW&&f.foe,lit=T>=SHOW,my=black?.94:lit?0:this.dim+(lost?.2:0),his=black?.94:lit?0:cl(this.dim+.12,0,.86),D='#0d0626';
  lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='source-over';lx.globalAlpha=1;lx.clearRect(0,0,lk.width,lk.height);lx.setTransform(c.getTransform());lx.fillStyle=D;
  const cut=up?0:v.by-v.bh/2-12;if(up){lx.globalAlpha=my;lx.fillRect(-20,-20,W+40,H+40)}else{lx.globalAlpha=his;lx.fillRect(-20,-20,W+40,cut+20);lx.globalAlpha=my;lx.fillRect(-20,cut,W+40,H-cut+40)}
  const cone=(X,Y,x,y,r,a)=>{for(const[k,al]of[[1.22,.5],[1,1]]){const q=r*k;lx.globalAlpha=al*a;lx.globalCompositeOperation='destination-out';beam(lx,X,Y,x,y,q);lx.fill()}};
  const lamps=[],ly=up?12:v.by+v.bh/2+4,lu=v.mx+(this.bare?36:0);if(on&&!black&&!lit)lamps.push([lu,ly,v.mx,v.mb+2,R*1.02,lost?.4:on,'#fff3d1']);
  // the second lamp
  if((HUD[st]||f)&&!black&&!lit&&!lost){const s0=now-(this.seekAt||0),b=f?1:blink(s0-.35),a=f?0:HUD[st]&&st==='search'?cl(Math.floor(this.age()/3),0,4):0,p=f?f.from:this.seek(s0),k=f?E.inout(cl((T-LOCK)/(HIT-LOCK),0,1)):0,sx=up?W*.17:W*.36;
   let r=st==='room'?R*.7+(G.reduced?0:sin(now*1.6)*4):f?G.lerp(this.r||70,R*.78,k)*(T>HIT?1+.12*sin(cl((T-HIT)/.25,0,1)*Math.PI):1):R*(.34+a*.1);this.r=f?this.r:r;if(f?.wait)r+=sin(f.wait*4)*5;
   if(b)lamps.push([v.fx,up?12:-24,v.fx+p[0]*sx*(1-k),v.fb+2+p[1]*34*(1-k),r,G.reduced&&!f&&st==='search'?.72+.28*(Math.floor(now/1.2)%2):b,f?'#ffd338':'#fff3d1'])}
  for(const q of lamps)cone(...q);lx.globalCompositeOperation='source-over';c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.drawImage(lk,0,0);c.restore();
  // the air inside a beam, with dust
  for(const[X,Y,x,y,r,a,col]of lamps){c.save();beam(c,X,Y,x,y,r);c.globalAlpha=.13*a;c.fillStyle=col;c.fill();if(!G.reduced){c.clip();c.globalAlpha=.75*a;for(let i=0;i<9;i++){const k=(i*.618+now*(.03+i%3*.012))%1,q=1-k;c.fillStyle=col;c.fillRect(X+(x-X)*q+sin(i*2.4+now*.5)*r*q*.7,Y+(y-Y)*q,3,3)}}c.restore()}
  if(up){this.lamp(c,v.mx,ly,v.mx,v.mb,!!on&&!black);if(duel)this.lamp(c,v.fx,12,lamps[1]?.[2]??v.fx,v.fb,!!lamps[1]||lit)}else this.lamp(c,lu,ly,v.mx,v.mb,!!on&&!black,this.bare)},
 lamp(c,x,y,tx,ty,on,pole){c.save();c.translate(x,y);c.rotate(-Math.atan2(tx-x,ty-y));c.fillStyle=INK;c.fillRect(-17,-16,34,30);if(pole)c.fillRect(-4,-400,8,400);c.fillStyle='#8f79f5';c.fillRect(-13,-12,26,17);c.fillStyle=on?'#fff6d8':'#3b2a8c';c.fillRect(-13,5,26,6);c.restore()},
 // the board tells the state in one word or number. Its bulbs run while it waits
 board(c,v,T,now,t){const f=this.f,vs=T>=VS,st=this.st,n=G.net,x=v.bx,w=v.bw,h=v.bh,y=v.by;if(this.bare)return;
  let a='',b='',col='#ffd338';const dots=G.reduced?'...':'.'.repeat(1+Math.floor(now*2.5)%3).padEnd(3,'\u2007');
  if(st==='connect'){b=dots}else if(st==='off')b='Closed';else if(st==='fail')b='No signal';
  else if(st==='lobby'){if(this.result){a='Last battle';[b,col]=RES[this.result]}else if(this.lost)b='No signal';else{a='Online now';b=String(n.lobby?.online??'')}}
  else if(st==='friend'){a='Room code';b=this.typed.padEnd(5,'-')}
  else if(st==='search'){a=this.lost?'No signal':'Searching';b=clock(this.age())}
  else if(st==='room'){a='Room code';b=this.code||dots}
  else if(st==='rejoin'||st==='forfeit'){a='Your battle';b='Live'}
  else if(f){if(T<HOLD||!f.foe){b=f.wait>1.2?dots:'Match found';if(f.wait>1.2)a='Match found';col='#fff'}else if(T>=SHOW&&!vs)b='Match found'}
  const run=HUD[st]&&!this.lost||st==='connect',all=f&&(T<HOLD||!f.foe?T<HIT?Math.floor(T*12)%2===0:true:T>=SHOW),k=vs?1+.5*(1-E.out(cl((T-VS)/.3,0,1))):1;c.save();c.translate(x,y);
  if(wide()&&!vs){c.fillStyle=INK;for(const s of[-1,1])c.fillRect(s*w*.36-3,-y-20,6,y+20)}
  c.fillStyle=INK;c.fillRect(-w/2-5,-h/2-5,w+10,h+10);c.fillStyle='#7a4dff';c.fillRect(-w/2,-h/2,w,h);c.fillStyle='#8f79f5';c.fillRect(-w/2,-h/2,w,4);c.fillStyle=INK;c.fillRect(-w/2+13,-h/2+13,w-26,h-26);
  // bulbs around the frame, one round every 2.4 seconds
  const nx=Math.round(w/22),ny=Math.max(2,Math.round(h/24)),B=[];for(let i=0;i<nx;i++)B.push([-w/2+7+(w-14)*i/nx,-h/2+7]);for(let i=0;i<ny;i++)B.push([w/2-7,-h/2+7+(h-14)*i/ny]);for(let i=0;i<nx;i++)B.push([w/2-7-(w-14)*i/nx,h/2-7]);for(let i=0;i<ny;i++)B.push([-w/2+7,h/2-7-(h-14)*i/ny]);
  const hd=(now/2.4%1)*B.length;B.forEach(([X,Y],i)=>{const d=(hd-i+B.length)%B.length,o=all?1:run?(G.reduced?i%2===Math.floor(now/1.2)%2:d<4||(d>=B.length/2&&d<B.length/2+4)):st==='lobby'||st==='friend'||st==='rejoin';c.fillStyle=o?'#ffe88a':'#4a30b8';c.fillRect(X-3,Y-3,6,6)});
  if(a)text(c,a,0,-h*.215,Math.min(15,h*.165),'#d9ccff');if(b){const z=fit(c,b,a?h*.38:h*.4,w-44);text(c,b,0,a?h*.15:0,z,col)}
  if(vs){const z=104*k,j=G.reduced?0:sin(t*5)*1.5;c.rotate(-.05);text(c,'VS',0,j+2,z,'#fff',INK,z*.24)}c.restore()},
 // both colours meet. Same turning rays as the title screen
 versus(c,v,T,t,up){const W=G.W,H=G.H,k=E.out(cl((T-VS)/.28,0,1)),tr=G.reduced?0:t*.05;this.hall(c,v,up);const D=Math.hypot(W,H);
  const side=(p,x,y,a,b)=>{c.save();c.beginPath();p.forEach(q=>c.lineTo(q[0],q[1]));c.closePath();c.clip();c.beginPath();c.arc(x,y,D*k,0,TAU);c.clip();c.fillStyle=a;c.fillRect(-20,-20,W+40,H+40);c.fillStyle=b;c.translate(x,y);c.rotate(tr);for(let i=0;i<12;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,D,i*TAU/12,(i+.5)*TAU/12);c.fill()}c.restore()};
  const q=up?[[W/2+46,-20],[W/2-46,H+20]]:[[-20,v.by+34],[W+20,v.by-34]];side(up?[[-20,-20],q[0],q[1],[-20,H+20]]:[q[0],q[1],[W+20,H+20],[-20,H+20]],v.mx,v.mb-v.s*.7,ME,'#25a9f5');side(up?[q[0],[W+20,-20],[W+20,H+20],q[1]]:[[-20,-20],[W+20,-20],q[1],q[0]],v.fx,v.fb-v.s*.7,FOE,'#ff6b7a');
  for(const[w,col]of[[18,INK],[8,'#fff']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...q[0]);c.lineTo(G.lerp(q[0][0],q[1][0],k),G.lerp(q[0][1],q[1][1],k));c.stroke()}},
 plate(c,x,y,w,p,col,side){const h=58,X=x-w/2,Y=y-h/2;c.fillStyle=INK;c.fillRect(X-4,Y,w+8,h);c.fillRect(X,Y-4,w,h+8);c.fillStyle='#fff';c.fillRect(X,Y,w,h);c.fillStyle='#d9ccff';c.fillRect(X,Y+h-6,w,6);c.fillStyle=col;c.fillRect(side<0?X:X+w-12,Y,12,h);const z=fit(c,p.name,25,w-38);text(c,p.name,x-side*4,y-9,z,INK);text(c,record(p),x-side*4,y+15,Math.min(14,z*.85,fit(c,record(p),14,w-38)),'#5a44c4')}};
// ================= small tools =================
const RES={win:['You won','#4fd37f'],lose:['You lost','#ff9bd6'],draw:['A draw','#8ff0ff']};
const LOOK=[[-.8,.1],[-.05,-.5],[.8,.05],[.3,.75],[-.35,.35]];
const lk=document.createElement('canvas'),lx=lk.getContext('2d');
// a trainer with one model steps aside for it
const step=(n,s)=>n===1?s*.42:0;
// a lamp that catches on the second try
const blink=t=>t<0?0:G.reduced||t>.2||t<.07?1:0;
const mixed=col=>col===ME?'#8ff0ff':'#ffb3c8';
const beam=(c,X,Y,x,y,r)=>{c.beginPath();c.moveTo(X-9,Y);c.lineTo(x-r,y);c.ellipse(x,y,r,r*.2,0,Math.PI,0,true);c.lineTo(X+9,Y);c.closePath()};
const font=(c,z)=>{c.font=`400 ${z*1.25}px 'Jersey 10',sans-serif`},fit=(c,s,z,w)=>{font(c,z);return Math.min(z,z*w/Math.max(1,c.measureText(s).width))};
const text=(c,s,x,y,z,col,line,lw)=>{font(c,z);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(line){c.strokeStyle=line;c.lineWidth=lw;c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y);c.textBaseline='alphabetic'};
// [time, what, also when late]
const CUES=[
 [0,()=>{G.musicMode('hush');G.duck?.(.05,1.6,.5);G.sfx('overclock')},1],
 [LOCK,()=>G.sfx('whoosh',{pan:.4})],
 [HIT,function(){const v=this.v;G.sfx('bump');G.sfx('charge');if(!v)return;G.fx.shake(5);G.fx.ring(v.fx,v.fb-v.s*.3,v.tw*.32,'#ffd338',10,.35)}],
 [HOLD+.02,()=>G.sfx('lid')],
 [SHOW,function(f){const v=this.v;G.sfx('reveal');G.fx.flash('#fff3d1',.6,.22);G.fx.shake(6);if(f.foe.team[0])G.cry?.(f.foe.team[0].sp,'roar',.5);if(v)G.fx.emit({x:v.fx,y:v.fb-v.s*.5,n:22,spd:300,life:.8,size:6,shape:'square',grav:420,colors:[FOE,'#fff','#ffd338']})}],
 [NAMES,()=>G.sfx('whoosh')],
 [VS,function(){const v=this.v;G.musicMode(null);G.music('battle');G.sfx('slap');G.fx.flash('#fff',.8,.2);G.fx.shake(13);if(v)G.fx.wave(G.W/2,v.by,G.W*.6,16,.6)},1]];
}
