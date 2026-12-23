// The trainer: Threads (the clothing shop with its three-way mirror), the wardrobe, and the profile page.
{
const{INK,wide,rr,paint,poly,bar,top}=G.ui,TAU=Math.PI*2,sin=Math.sin,DIR=['down','left','up','right'],hub=()=>document.querySelector('#ui .hub');
const NONE={hat:'No hat',face:'Nothing',shoes:'Barefoot',back:'Nothing',neck:'Nothing'},clone=f=>JSON.parse(JSON.stringify(f)),worn=()=>clone(G.S.wear||G.WEAR0),money=()=>`<span class="chip" style="background:var(--lilac)">${G.S.tokens} tokens</span><span class="chip" style="background:var(--sun)">${G.S.credits} credits</span>`;
// where each slot sits on the body: centre height and how much of the body the thumbnail shows (people are 100 units tall)
const CROP={hair:[-72,56],hat:[-80,66],face:[-65,44],top:[-38,52],legs:[-20,46],shoes:[-9,34],back:[-46,96],neck:[-52,58]};
const thumbs=new Map(),plain={skin:1,hair:null,hat:null,face:null,top:['tee',19],legs:['jeans',20],shoes:['sneaks',19],back:null,neck:null};
const thumb=(it,dye,fit,z=72)=>{const f={...plain,skin:fit.skin,[it.slot]:[it.id,dye]};if(it.slot!=='hair')f.hair=fit.hair;const k=[it.id,dye,fit.skin,it.slot==='hair'?'':f.hair,z].join();let v=thumbs.get(k);if(!v){if(thumbs.size>700)thumbs.clear();const[cy,h]=CROP[it.slot],s=z/h*100,n=Math.round(z/2);v=document.createElement('canvas');v.width=v.height=n;v.style.cssText=`width:${z}px;height:${z}px`;const c=v.getContext('2d',{willReadFrequently:true});c.scale(n/z,n/z);G.drawHero(c,z/2,z/2-cy*s/100,s,{t:.2,dir:it.slot==='back'?'up':'down',fit:f});thumbs.set(k,v)}return v};
const face=(skin,fit,z=64)=>{const n=z/2,v=document.createElement('canvas');v.width=v.height=n;v.style.cssText=`width:${z}px;height:${z}px`;const c=v.getContext('2d',{willReadFrequently:true});c.scale(.5,.5);G.drawHero(c,z/2,z*1.86,z*1.75,{t:.2,dir:'down',fit:{...fit,skin,hat:null,face:null}});return v};
// ================= Threads =================
let L;
const T=G.scenes.threads={
 view(){return wide()?{w:G.W*.44,h:G.H}:{w:G.W,h:G.H*.4}},
 enter(a={}){this.home=!!a.home;this.from=a.from;G.music(this.home?'town':'store');this.fit=worn();this.dye={};for(const s in G.SLOTS)if(this.fit[s])this.dye[this.fit[s][0]]=this.fit[s][1];this.tab='top';this.mine=this.home;this.face=0;this.spin=0;this.pose='idle';this.hop=0;this.cheer=0;this.say=this.home?'':'Try anything on. The mirrors do not lie, but they are polite.';
  L=G.layer(`<div class="hub threads">${top(this.home?'Wardrobe':'Threads','')}${this.home?'':'<p class="bub" aria-live="polite"></p>'}<div class="tposes" role="group" aria-label="Preview"></div><section class="panel hpanel"><nav class="tabs ttabs"></nav><div class="twear scrolly"></div><div class="tdye"></div><div class="tfoot"></div></section></div>`);
  L.onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const v=b.dataset.v;if(b.dataset.a==='back')return this.leave();this.act(b.dataset.a,v)};this.grid=null;this.render()},
 // the pieces of this look that are not paid for yet
 basket(){return Object.keys(G.SLOTS).map(s=>this.fit[s]&&G.WEAR[this.fit[s][0]]).filter(i=>i&&!G.owns(i.id))},
 same(){return JSON.stringify(G.cleanWear(this.fit,()=>true))===JSON.stringify(G.cleanWear(worn(),()=>true))},
 act(a,v){const f=this.fit,sl=this.tab;
  if(a==='tab'){this.tab=v;G.sfx('click');hub().querySelector('.twear').scrollTop=0}
  if(a==='try'){if(!v){f[sl]=null;G.sfx('pop')}else{const it=G.WEAR[v];f[it.slot]=[v,this.dye[v]??it.dye];this.puff(f[it.slot][1]);if(!this.home&&!G.owns(v)&&Math.random()<.5)this.say=G.pick(['Oh, that is you.','Bold. I like bold.','It comes in every colour. Well, twenty-two of them.','Turn around. Yes. Good.','Every stitch by hand. Mostly.','You could catch an Opus in that.'])}}
  if(a==='dye'){const q=f[sl];if(q&&!G.WEAR[q[0]].fixed){q[1]=this.dye[q[0]]=+v;this.puff(+v)}}
  if(a==='skin'){f.skin=+v;this.hop=.4;G.sfx('pop')}
  if(a==='off'){f[G.WEAR[v].slot]=worn()[G.WEAR[v].slot];G.sfx('click')}
  if(a==='mine'){this.mine=!this.mine;G.sfx('click')}
  if(a==='reset'){this.fit=worn();G.sfx('whoosh')}
  if(a==='rand'){const own=this.mine||this.home;for(const s in G.SLOTS){const l=Object.values(G.WEAR).filter(i=>i.slot===s&&(!own||G.owns(i.id))),i=G.pick(l);f[s]=s in NONE&&s!=='shoes'&&Math.random()<.4||!i?null:[i.id,i.fixed?i.dye:Math.random()*G.DYE.length|0];if(f[s])this.dye[i.id]=f[s][1]}this.puff(f.top[1]);this.spin=4;G.sfx('whoosh')}
  if(a==='turn'){this.face=(this.face+ +v+4)%4;G.sfx('blip')}
  if(a==='pose'){this.pose=v;G.sfx('click')}
  if(a==='buy')this.buy();this.render()},
 puff(d){const v=this.view(),p=this.spot(),k=G.DYE[d][1];this.hop=.45;G.sfx('pop');G.fx.emit({x:p.x,y:p.y-p.s*.5,n:16,spd:260,size:7,life:.55,grav:300,colors:[k,'#fff',k]});},
 buy(){const S=G.S,l=this.basket(),c=this.sum(l);if(c.tokens>S.tokens||c.credits>S.credits)return;S.tokens-=c.tokens;S.credits-=c.credits;for(const i of l)S.closet[i.id]=1;S.wear=G.cleanWear(this.fit,G.owns);
  const p=this.spot();this.spin=8;G.sfx(l.length?'mission':'upgrade');if(l.length){G.sfx('coin');this.say=G.pick(['It was made for you. Not literally. Well, a little.','Wear it into battle. I do mending.','Sold! The mirror will miss it.'])}for(const s in G.SLOTS)if(this.fit[s])G.fx.emit({x:p.x,y:p.y-p.s*.6,n:7,spd:430,ang:-1.57,spread:2.2,grav:800,life:1.3,size:9,floor:p.y,colors:[G.DYE[this.fit[s][1]][1],'#fff']});G.fx.ring(p.x,p.y-p.s*.4,p.s*.8,'#fff',8);for(const i of l)G.event('dress',{id:i.id});G.save();if(G.pendingRewards?.length)G.wait(1.5).then(()=>{if(G.scene===this)return G.showRewards().then(()=>this.render())})},
 sum(l){return l.reduce((a,i)=>(a[i.cur]+=i.price,a),{tokens:0,credits:0})},
 async leave(){if(G.busy||G.paused)return;const l=this.basket();if(!l.length&&!this.same()){const k=await G.modal('<h2>Keep this look?</h2><p>You changed your outfit but did not put it on.</p>',[['Wear it',1,'hot'],['Leave it',0]]);if(k){G.S.wear=G.cleanWear(this.fit,G.owns);G.save()}}if(this.from==='profile')G.go('profile');else G.go('world')},
 refresh(){this.render()},resize(){this.render()},
 render(){const R=hub();if(!R?.classList.contains('threads'))return;const S=G.S,f=this.fit,sl=this.tab,Q=q=>R.querySelector(q);Q('.hch').innerHTML=this.home?`<span class="chip" style="background:var(--sun)">${Object.keys(G.WEAR).filter(G.owns).length} of ${Object.keys(G.WEAR).length} owned</span>`:money();if(Q('.bub'))Q('.bub').textContent=this.say;
  const act=document.activeElement?.dataset||{},key=act.a&&R.contains(document.activeElement)?`[data-a="${act.a}"]${act.v!==undefined?`[data-v="${act.v}"]`:''}`:null;
  Q('.tposes').innerHTML=`<button class="btn" data-a="turn" data-v="1" aria-label="Turn left">&lt;</button>${[['idle','Stand'],['walk','Walk'],['typing','Type'],['cheer','Cheer']].map(([k,n])=>`<button class="btn ${this.pose===k?'sun':''}" data-a="pose" data-v="${k}" aria-pressed="${this.pose===k}">${n}</button>`).join('')}<button class="btn" data-a="turn" data-v="-1" aria-label="Turn right">&gt;</button>`;
  const tb=Q('.tabs'),tx=tb.scrollLeft;tb.innerHTML=[...Object.entries(G.SLOTS),['skin','Skin']].map(([k,n])=>`<button class="btn ${k===sl?'sun':''}" data-a="tab" data-v="${k}" aria-pressed="${k===sl}">${n}</button>`).join('');tb.scrollLeft=tx;
  // the shelf
  const g=Q('.twear'),y=g.scrollTop,cur=f[sl];
  if(sl==='skin'){g.innerHTML=`<div class="tgrid">${G.SKINS.map((c,i)=>`<button class="tcard ${f.skin===i?'on':''}" data-a="skin" data-v="${i}" aria-pressed="${f.skin===i}" aria-label="Skin ${i+1}"></button>`).join('')}</div>`;g.querySelectorAll('.tcard').forEach((b,i)=>b.append(face(i,f)))}
  else{const l=Object.values(G.WEAR).filter(i=>i.slot===sl&&(!this.mine||G.owns(i.id)));
   g.innerHTML=`<div class="tgrid">${sl in NONE?`<button class="tcard ${cur?'':'on'}" data-a="try" data-v="" aria-pressed="${!cur}"><span class="tno"></span><b>${NONE[sl]}</b></button>`:''}${l.map(i=>{const o=G.owns(i.id),on=cur?.[0]===i.id;return`<button class="tcard ${on?'on':''}" data-a="try" data-v="${i.id}" aria-pressed="${on}"><span data-w="${i.id}"></span><b>${i.name}</b><small class="${o?'own':i.cur}">${o?i.price?'Owned':'Free':`${i.price} ${i.cur}`}</small></button>`}).join('')}</div>${this.home?'<p class="fine">Threads in Bootstrap Town sells more.</p>':''}`;
   g.querySelectorAll('[data-w]').forEach(e=>{const i=G.WEAR[e.dataset.w];e.append(thumb(i,cur?.[0]===i.id?cur[1]:this.dye[i.id]??i.dye,f))})}
  g.scrollTop=y;
  // colours
  const it=cur&&sl!=='skin'&&G.WEAR[cur[0]];Q('.tdye').innerHTML=sl==='skin'?'':!it?'<p class="fine">Pick a piece to choose its colour.</p>':it.fixed?`<p class="fine">${it.name} comes in one colour.</p>`:G.DYE.map(([n,c],i)=>`<button class="tsw ${cur[1]===i?'on':''}" data-a="dye" data-v="${i}" style="--c:${c}" aria-label="${n}" title="${n}" aria-pressed="${cur[1]===i}"></button>`).join('');
  // the till
  const b=this.basket(),c=this.sum(b),sh=[c.tokens>S.tokens&&`${c.tokens-S.tokens} more tokens`,c.credits>S.credits&&`${c.credits-S.credits} more credits`].filter(Boolean),same=this.same(),price=[c.tokens&&`${c.tokens} tokens`,c.credits&&`${c.credits} credits`].filter(Boolean).join(' and ');
  Q('.tfoot').innerHTML=`${b.length?`<div class="hch">${b.map(i=>`<button class="chip" data-a="off" data-v="${i.id}" aria-label="Take off ${i.name}">${i.name} <u>x</u></button>`).join('')}</div>`:''}<div class="acts"><button class="btn sea" data-a="rand">Surprise me</button>${this.home?'':`<button class="btn ${this.mine?'sun':''}" data-a="mine" aria-pressed="${this.mine}">Only mine</button>`}<button class="btn" data-a="reset" ${same?'disabled':''}>Undo</button><button class="btn hot tbuy" data-a="buy" ${sh.length||same?'disabled':''}>${sh.length?`Need ${sh.join(' and ')}`:b.length?`Buy for ${price}`:same?'Wearing it':'Wear this'}</button></div>`;
  if(key)R.querySelector(key)?.focus({preventScroll:true})},
 spot(){const v=this.view(),n=!wide();return{x:v.w*.5,y:v.h*(n?.82:.76),s:n?v.h*.5:Math.min(v.h*.36,v.w*.62)}},
 tap(x,y){const v=this.view();if(x<v.w&&y<v.h){this.drag={x,f:this.face};const mv=e=>{const d=Math.round((e.clientX/G.scale-x)/(46/G.scale));this.face=((this.drag.f-d)%4+4)%4},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}},
 update(dt){const I=G.input;if(!G.busy&&!G.paused){if(I.hit('b'))return this.leave();if(I.hit('left'))this.act('turn',1);if(I.hit('right'))this.act('turn',-1)}
  this.hop=Math.max(0,this.hop-dt);this.cheer=Math.max(0,this.cheer-dt);if(this.spin>0){const a=Math.ceil(this.spin);this.spin=Math.max(0,this.spin-dt*9);if(Math.ceil(this.spin)!==a)this.face=(this.face+1)%4}},
 draw(c){const v=this.view(),W=v.w,H=v.h,t=G.t,n=!wide(),p=this.spot(),fl=n?H*.74:H*.66,u=1/G.scale;
  // wallpaper with running stitches, a tape measure along the skirting, a plank floor
  c.fillStyle='#b9a8f0';c.fillRect(0,0,G.W,G.H);c.fillStyle='#c6b8f5';for(let x=0;x<G.W;x+=72)c.fillRect(x,0,36,G.H);c.strokeStyle='#fff';c.lineWidth=2.5;c.setLineDash([9,8]);for(let x=36;x<G.W;x+=72){c.beginPath();c.moveTo(x,0);c.lineTo(x,fl);c.stroke()}c.setLineDash([]);
  c.fillStyle='#e8a06a';c.fillRect(0,fl,G.W,G.H);c.fillStyle='#d98a58';for(let j=0,y=fl;y<G.H;y+=26,j++){c.fillRect(0,y+23,G.W,3);for(let x=(j%2)*70;x<G.W;x+=140)c.fillRect(x,y,3,24)}
  const th=n?12:18;c.fillStyle='#ffd338';c.fillRect(0,fl-th,G.W,th);c.fillStyle=INK;c.fillRect(0,fl-th-3,G.W,3);c.fillRect(0,fl,G.W,3);for(let x=6,i=0;x<G.W;x+=12,i++)c.fillRect(x,fl-th,2,i%5?th*.35:th*.7);
  if(this.home)this.closet(c,W,fl,n);else this.rails(c,W,H,fl,n,t);
  // the two side mirrors show the angles you cannot see
  const mw=n?W*.24:W*.27,mh=n?H*.56:H*.4,my=fl+(n?H*.06:H*.02),f=this.fit,o={t,walk:this.pose==='walk'?1:0,pose:this.cheer>0?'cheer':this.pose==='typing'||this.pose==='cheer'?this.pose:undefined,fit:f};
  for(const[q,d]of[[-1,1],[1,2]]){const x=p.x+q*(n?W*.33:W*.325);c.save();c.translate(x,my);const arch=(m)=>{c.beginPath();c.moveTo(-mw/2-m,m);c.lineTo(-mw/2-m,-mh+mw/2);c.arc(0,-mh+mw/2,mw/2+m,Math.PI,0);c.lineTo(mw/2+m,m);c.closePath()};arch(n?6:9);paint(c,'#ffb52b',4);arch(0);c.fillStyle='#d8f6ff';c.fill();c.save();c.clip();c.fillStyle='#bdeaff';poly(c,[[-mw*.5,0],[mw*.1,-mh],[mw*.4,-mh],[-mw*.2,0]]);c.fill();G.drawHero(c,0,-mh*.05,Math.min(mh*.74,p.s*.86),{...o,dir:DIR[(this.face+d)%4]});c.restore();arch(0);paint(c,null,4);
   if(!n)for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6,X=Math.cos(a)*(mw/2+5),Y=-mh+mw/2+sin(a)*(mw/2+5);c.fillStyle=INK;c.beginPath();c.arc(X,Y,7,0,TAU);c.fill();c.fillStyle=(i+Math.floor(t*2))%2?'#fff3b8':'#ffd338';c.beginPath();c.arc(X,Y,4.4,0,TAU);c.fill()}c.restore()}
  // podium
  const pr=p.s*.42;for(const[k,dy,col]of[[1.16,p.s*.1,'#7a4dff'],[1,p.s*.05,'#ff62b0']]){c.beginPath();c.ellipse(p.x,p.y+dy,pr*k,pr*k*.34,0,0,Math.PI);c.lineTo(p.x-pr*k,p.y+dy-p.s*.05);c.ellipse(p.x,p.y+dy-p.s*.05,pr*k,pr*k*.34,0,Math.PI,0,true);c.closePath();paint(c,col,4);c.beginPath();c.ellipse(p.x,p.y+dy-p.s*.05,pr*k,pr*k*.34,0,0,TAU);paint(c,k>1?'#9d86f0':'#ffe1f0',4)}
  const h=this.hop>0?Math.abs(sin(this.hop/.45*Math.PI))*p.s*.07:0;G.drawHero(c,p.x,p.y+p.s*.02-h,p.s,{...o,dir:DIR[this.face]});
  if(!this.home&&!n){const x=W*.13,y=H*.93;G.drawNPC(c,'stitch',x,y,H*.2,{t:t+3,dir:'right'})}},
 // the shop floor: two rails of clothes in this month's colours
 rails(c,W,H,fl,n,t){const y=n?H*.24:H*.17,k=n?.62:1;c.fillStyle=INK;c.fillRect(0,y-4,W,9);c.fillStyle='#ffd338';c.fillRect(0,y-1.5,W,4);const N=Math.floor(W/(46*k));for(let i=0;i<=N;i++){const x=(i+.5)*46*k,s=sin(t*1.2+i)*.03,col=G.DYE[(i*7+3)%20][1];c.save();c.translate(x,y);c.rotate(s);c.scale(k,k);c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(0,9);c.lineTo(-15,20);c.moveTo(0,9);c.lineTo(15,20);c.stroke();if(i%3===2)poly(c,[[-8,18],[8,18],[19,78],[-19,78]]);else poly(c,[[-17,18],[-6,16],[0,22],[6,16],[17,18],[26,40],[17,44],[16,66],[-16,66],[-17,44],[-26,40]]);paint(c,col,4);c.fillStyle='#ffffff66';c.fillRect(-10,28,5,30);c.restore()}},
 closet(c,W,fl,n){const y=fl*.3;rr(c,W*.08,y,W*.84,fl-y,8);paint(c,'#c98348',5);rr(c,W*.12,y+12,W*.76,fl-y-12,4);paint(c,'#5a2f2a',4)}};
G.CAST.stitch={fit:{skin:5,hair:['bun',16],hat:null,face:['round',4],top:['vest',13],legs:['cargo',21],shoes:['loafer',17],back:null,neck:['scarf',4]}};
// ================= profile =================
const RANK=[[1,'Autocomplete'],[4,'Prompt Rookie'],[8,'Prompt Writer'],[13,'Prompt Engineer'],[19,'Model Whisperer'],[26,'Context Keeper'],[34,'Fine Tuner'],[43,'Alignment Lead'],[52,'Frontier Scientist'],[60,'Head of Everything']],rank=l=>RANK.filter(r=>r[0]<=l).at(-1);
const P=G.scenes.profile={
 view(){return T.view()},
 enter(){G.music(G.ZONES[G.S.zone]?.music||'town');this.pick=null;this.wave=1.4;L=G.layer(`<div class="hub prof">${top('Trainer profile',money())}<div class="plook"><button class="btn sun" data-a="wear">Change clothes</button></div><section class="panel hpanel"><div class="pscroll scrolly"></div></section></div>`);
  L.onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,v=b.dataset.v;if(a==='back')return G.go('world');G.sfx('click');if(a==='wear')G.go('threads',{home:true,from:'profile'});if(a==='lid')G.go('lid',{tab:v});if(a==='cat'){G.scenes.lid.cat=v;G.scenes.lid.page=0;G.go('lid',{tab:'models'})}if(a==='bdg'){this.pick=this.pick===v?null:v;this.render();hub().querySelector(`[data-v="${v}"]`)?.focus()}};this.render()},
 refresh(){this.render()},resize(){this.render()},
 render(){const R=hub();if(!R?.classList.contains('prof'))return;const S=G.S,B=R.querySelector('.pscroll'),y=B.scrollTop,need=G.trainerNeed(S.lvl),max=S.lvl>=G.TCAP,nr=RANK.find(r=>r[0]>S.lvl),ids=Object.keys(G.SPECIES),got=ids.filter(i=>S.caught[i]).length,m=G.mission(),p=G.partOf(S.mission),bz=Object.keys(G.BOSSES),won=bz.filter(G.badge).length,best=[...S.mons].sort((a,b)=>b.lvl-a.lvl)[0];
  const num=(v,t)=>`<div><b>${v}</b><small>${t}</small></div>`,k=this.pick,b=k&&G.BOSSES[k];
  B.innerHTML=`<div class="pid"><div class="wlv">${S.lvl}</div><div><h2>${rank(S.lvl)[1]}</h2><small>${max?'Top trainer level':nr?`Next title at level ${nr[0]}: ${nr[1]}`:''}</small></div></div>
  <div>${bar(max?1:S.xp/need,'var(--violet)')}<small>${max?'You reached the highest trainer level.':`${S.xp} of ${need} XP to level ${S.lvl+1}`}</small></div>
  <div class="pbox"><div><h3>${m?`Part ${p+1}: ${G.PARTS[p].name}`:'All five parts finished'}</h3><p>${m?`Now: ${m.name}`:'The world is still full of models.'}</p><small>${S.mission} of ${G.MISSIONS.length} story missions, ${Object.keys(S.sideDone).length} of ${G.SIDE.length} side missions</small></div><button class="btn" data-a="lid" data-v="missions">Missions</button></div>
  <div class="pnum">${num(S.stats.wins||0,'battles won')}${num(S.stats.catches||0,'models caught')}${num(Object.values(S.gold).reduce((a,n)=>a+n,0),'golden models')}${num(S.tower.best,'best tower floor')}${num(best?best.lvl:0,'highest model level')}${num(Object.keys(G.WEAR).filter(G.owns).length,'pieces of clothing')}</div>
  <h3>Party</h3><div class="ppar">${G.party().map(q=>`<button class="mcard" data-a="lid" data-v="party"><span data-mc="${q.uid}" data-s="64"></span><b>${G.sp(q).name}</b><small>Lv ${q.lvl}</small></button>`).join('')}</div>
  <h3>Collection, ${got} of ${ids.length}</h3><div class="pcol">${Object.entries(G.CATS).map(([c,[n,col]])=>{const l=ids.filter(i=>G.SPECIES[i].cat===c),g=l.filter(i=>S.caught[i]).length;return`<button data-a="cat" data-v="${c}"><span>${n}</span>${bar(g/l.length,col)}<b>${g}/${l.length}</b></button>`}).join('')}</div>
  <h3>Badges, ${won} of ${bz.length}</h3><div class="pbad">${bz.map(z=>{const q=G.BOSSES[z],on=G.badge(z);return`<button class="${on?'':'no'} ${k===z?'on':''}" data-a="bdg" data-v="${z}" style="--c:${q.color}" aria-pressed="${k===z}" aria-label="${q.badge}${on?'':', not earned'}"><i></i></button>`}).join('')}</div><p class="pperk" aria-live="polite">${b?`<b>${b.badge}.</b> ${G.badge(k)?`${b.perk.replace(/\.$/,'')}. Won from ${b.name}.`:`Beat the boss of ${G.ZONES[k].name} to earn it. ${b.perk.replace(/\.$/,'')}.`}`:'Tap a badge to see what it does.'}</p>`;
  G.ui.fillMons(B);B.scrollTop=y},
 tap(){this.wave=1.4;G.sfx('blip')},
 update(dt){this.wave=Math.max(0,this.wave-dt);if(G.input.hit('b')&&!G.busy&&!G.paused)G.go('world')},
 // the trainer in front of the current map's sky, party at their feet, earned badges as bunting
 draw(c){const v=this.view(),W=v.w,H=v.h,t=G.t,n=!wide(),k=G.LOOK[G.S.zone]||G.LOOK.town,s=n?H*.5:Math.min(H*.42,W*.7),x=W*.5,y=H*(n?.76:.8);c.fillStyle=k[0];c.fillRect(0,0,G.W,G.H);c.save();c.translate(x,y-s*.5);c.rotate(t*.05);c.fillStyle='#ffffff40';for(let i=0;i<14;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,G.H*1.4,i*TAU/14,(i+.5)*TAU/14);c.fill()}c.restore();
  c.fillStyle=k[1];c.beginPath();c.ellipse(G.W/2,y+H*.3,G.W*.95,H*.44,0,0,TAU);c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.beginPath();c.ellipse(x,y,s*.52,s*.16,0,0,TAU);paint(c,k[2],4.5);
  const bz=Object.keys(G.BOSSES),by=n?H*.2:H*.13,sag=n?H*.08:H*.06,at=q=>[W*(.03+.94*q),by+Math.sin(q*Math.PI)*sag];c.strokeStyle=INK;c.lineWidth=4;c.beginPath();for(let i=0;i<=20;i++)c.lineTo(...at(i/20));c.stroke();bz.forEach((z,i)=>{const[X,Y]=at((i+.5)/bz.length),r=Math.min(W/bz.length*.42,17),on=G.badge(z);c.save();c.translate(X,Y);c.rotate(sin(t*1.6+i)*.12);poly(c,[[-r,0],[r,0],[0,r*2]]);paint(c,on?G.BOSSES[z].color:'#ffffff80',3.5);c.restore()});
  const M=G.party(),z=Math.min(s*.36,W*.26),pos=[[-.34,.0],[.34,.0],[-.22,.13],[.23,.14]];M.forEach((m,i)=>{if(i<2)G.drawMon(c,m.sp,x+pos[i][0]*W,y+pos[i][1]*s,z,{t:t+i,stage:m.ver,gold:m.gold,flip:i===0})});G.drawHero(c,x,y+s*.02,s,{t,dir:'down',pose:this.wave>0?'cheer':undefined});M.forEach((m,i)=>{if(i>1)G.drawMon(c,m.sp,x+pos[i][0]*W,y+pos[i][1]*s,z*.9,{t:t+i,stage:m.ver,gold:m.gold,flip:i===2})})}};
}
