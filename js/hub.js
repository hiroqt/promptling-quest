// Hub: data center (training), store, laptop lid (collection, party, bag, missions, tips).
{
const INK='#1f1147';
const wide=()=>G.W*G.scale>=820;
const STAT={hp:'HP',atk:'Attack',def:'Defence',spd:'Speed',ctx:'Context'};
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const paint=(c,f,l)=>{if(f){c.fillStyle=f;c.fill()}if(l){c.strokeStyle=INK;c.lineWidth=l;c.lineJoin='round';c.stroke()}};
const poly=(c,p)=>{c.beginPath();p.forEach(q=>c.lineTo(q[0],q[1]));c.closePath()};
const hpc=f=>f>.5?'var(--low)':f>.2?'var(--sun)':'var(--hot)';
const verTag=m=>G.VERS[m.ver].name;
const gene=m=>(m.gold?'<span class="chip" style="background:var(--sun)">Golden</span>':'')+(m.gene?`<span class="chip" style="background:${m.tag==='boss'?'#ff8fa8':'#ffd338'}">${m.tag==='boss'?'Boss':'Bred'}, stats +${Math.round(m.gene*100)}%</span>`:'');
const bar=(f,col)=>`<div class="bar"><i style="width:${G.clamp(f,0,1)*100}%;background:${col}"></i></div>`;
const top=(title,chips)=>`<header class="htop"><button class="btn" data-a="back">Back</button><h2>${title}</h2><div class="hch">${chips}</div></header>`;
const fillMons=(root,o)=>root.querySelectorAll('[data-mc]').forEach(e=>{const m=G.mon(+e.dataset.mc);if(m){const z=+e.dataset.s||56,v=document.createElement('canvas'),n=Math.round(z/2);v.width=v.height=n;v.style.cssText=`width:${z}px;height:${z}px;display:block`;const c=v.getContext('2d',{willReadFrequently:true});c.scale(n/z,n/z);G.drawMon(c,m.sp,z/2,z*.88,z*.66,{t:0,stage:m.ver,gold:m.gold,...G.look(m),...o});e.replaceChildren(v)}});
const fillItems=root=>root.querySelectorAll('[data-ic]').forEach(e=>e.replaceChildren(G.itemCanvas(e.dataset.ic,+e.dataset.s||64)));
const esc=()=>{if(G.input.hit('b')&&!G.busy)G.go('world')};

// ================= item art =================
G.drawItem=(c,id,x,y,s)=>{const it=G.ITEMS[id];c.save();c.translate(x,y);c.scale(s/100,s/100);c.lineJoin='round';c.lineCap='round';c.textAlign='center';c.textBaseline='middle';
 const txt=(t,X,Y,z,f=INK)=>{c.fillStyle=f;c.font=`400 ${(z)*1.25}px 'Jersey 10',sans-serif`;c.fillText(t,X,Y)};
 if(id==='patch'){c.rotate(-.5);rr(c,-44,-17,88,34,17);paint(c,'#ffd9c2',5);rr(c,-16,-17,32,34,3);paint(c,it.color,4);c.fillStyle='#fff';c.fillRect(-3,-10,6,20);c.fillRect(-10,-3,20,6);c.fillStyle=INK;for(const q of[-34,-26,26,34])for(const w of[-6,6]){c.beginPath();c.arc(q,w,2,0,7);c.fill()}}
 else if(id==='seed'){c.beginPath();c.moveTo(0,-44);c.bezierCurveTo(40,-22,38,34,0,42);c.bezierCurveTo(-38,34,-40,-22,0,-44);c.closePath();paint(c,'#ffd338',5);c.fillStyle='#fff3b8';c.beginPath();c.ellipse(-12,-4,6,18,.25,0,7);c.fill();c.strokeStyle='#f0a51c';c.lineWidth=5;c.beginPath();c.moveTo(6,-22);c.quadraticCurveTo(20,4,6,30);c.stroke();c.save();c.translate(2,-42);c.rotate(.5);c.beginPath();c.ellipse(14,-4,16,8,0,0,7);paint(c,'#4fd37f',4);c.restore()}
 else if(it.cat==='context'){rr(c,-24,30,48,16,3);paint(c,'#ffd338',4);for(let i=-2;i<3;i++){c.fillStyle=INK;c.fillRect(i*9-1.5,34,3,10)}
  c.beginPath();c.moveTo(-36,-34);c.quadraticCurveTo(-36,-44,-26,-44);c.lineTo(20,-44);c.lineTo(36,-30);c.lineTo(36,26);c.quadraticCurveTo(36,34,28,34);c.lineTo(-28,34);c.quadraticCurveTo(-36,34,-36,26);c.closePath();paint(c,it.color,5);c.fillStyle='rgba(31,17,71,.2)';c.fillRect(22,-26,11,56);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(-29,-37,26,5);
  rr(c,-27,-20,48,36,6);paint(c,'#fff',4);txt({ctxS:'8K',ctxL:'200K',ctxM:'1M'}[id],-3,-1,id==='ctxL'?13:21)}
 else if(it.cat==='credits'){const st={cr50:[[0,3]],cr150:[[-20,3],[20,5]],cr500:[[-28,4],[28,5],[0,8]]}[id];for(const[X,n]of st)for(let i=0;i<n;i++){const Y=36-i*9;c.beginPath();c.ellipse(X,Y,24,10,0,0,Math.PI);c.lineTo(X-24,Y-8);c.ellipse(X,Y-8,24,10,0,Math.PI,0,true);c.closePath();paint(c,'#f0a51c',4);c.beginPath();c.ellipse(X,Y-8,24,10,0,0,7);paint(c,'#ffd338',4);if(i===n-1){c.beginPath();c.ellipse(X,Y-8,12,5,0,0,7);paint(c,'#fff3b8',2.5)}}}
 else if(it.cat==='boost'){c.rotate(-.12);for(const[R,f,l]of[[50,'#fff',0],[43,it.color,5]]){c.beginPath();for(let i=0;i<=48;i++){const a=i*Math.PI/24,q=R+Math.cos(i*Math.PI/2)*3;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();paint(c,f,l)}c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.ellipse(-14,-26,16,6,-.5,0,7);c.fill();c.lineWidth=9;c.strokeStyle=INK;c.font="400 48px 'Jersey 10',sans-serif";c.strokeText('2x',0,-5);txt('2x',0,-5,38,'#fff');rr(c,-30,15,60,18,9);paint(c,'#fff',3);txt({x2xp:'XP',x2tok:'Tokens',x2catch:'Catch',x2train:'Compute'}[id],0,24.5,10)}
 else{const big=id==='lap3';rr(c,-36,-40,72,50,6);paint(c,it.color,5);rr(c,-29,-33,58,36,3);paint(c,big?'#7a4dff':'#1fb6dc',3);c.fillStyle='#fff';c.fillRect(-23,-26,big?34:22,4);c.fillRect(-23,-18,16,4);c.fillStyle='#ffd338';c.fillRect(-23,-10,30,4);poly(c,[[-36,10],[36,10],[48,34],[-48,34]]);paint(c,'#fff',5);c.fillStyle='#b9a8f0';for(let r=0;r<2;r++)for(let i=0;i<7;i++)c.fillRect(-31+i*9-r*2,15+r*6,7+r*.6,4);if(big)for(const X of[-26,26]){c.save();c.translate(X,29);c.beginPath();c.arc(0,0,6,0,7);paint(c,'#ff4b7d',2.5);c.restore()}}
 c.restore()};
// on the game canvas items are stamped from a cached pixel version
const rawItem=G.drawItem,stamps={};G.drawItem=(c,id,x,y,s)=>{if(c!==G.ctx)return rawItem(c,id,x,y,s);const k=Math.hypot(c.getTransform().a,c.getTransform().b),n=Math.max(8,Math.round(s*k*1.1)),v=stamps[id+n]??=G.pixCanvas(n,n,1,q=>rawItem(q,id,n/2,n/2,n*.9),{line:true}),w=n/k;c.drawImage(v,Math.round((x-w/2)*k)/k,Math.round((y-w/2)*k)/k,w,w)};
G.itemCanvas=(id,size=64)=>G.pixIcon(size,c=>rawItem(c,id,size/2,size/2,size*.92));

G.ui={INK,wide,rr,paint,poly,bar,top,fillMons,fillItems,verTag,gene,hpc};
// ================= data center =================
let L,loss=[],lt=0,lv=1;
const left=r=>Math.max(0,(r.end-Date.now())/1000);
const state=r=>!r?'empty':left(r)>0?'busy':'ready';
const jobName=r=>r.job==='skill'?skName(G.mon(r.uid),r.skill)+' fine-tune':G.JOBS[r.job].name;
const skName=(m,id)=>id==='ult'?G.sp(m).ult.name:G.SKILLS[id].name;
const C=G.scenes.center={
 view(){return wide()?{w:G.W-452/G.scale,h:G.H}:{w:G.W,h:G.H*.45}},
 enter(){G.music('center');const S=G.S;this.evo=null;this.sig='';this.pick??=S.party[0];if(!G.mon(this.pick))this.pick=S.party[0]??S.mons[0]?.uid;this.sk=null;
  L=G.layer(`<div class="hub center">${top('Data Center','')}<div class="pods"></div><section class="panel hpanel"><div class="mstrip scrolly" aria-label="Your models"></div><div class="job scrolly"></div></section></div>`);
  L.onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||this.evo)return;const a=b.dataset.a,v=b.dataset.v;
   if(a==='back')return G.go('world');G.sfx('click');
   if(a==='mon'){this.pick=+v;this.sk=null;this.render()}
   if(a==='sk'){this.sk=v;this.jobs()}
   if(a==='job')this.start(v);if(a==='rush')this.rush(+v);if(a==='get')this.collect(+v)};
  this.render()},
 refresh(){this.render()},
 render(){if(!L?.querySelector('.center'))return;const S=G.S;
  L.querySelector('.hch').innerHTML=`<span class="chip" style="background:var(--sun)">${S.credits} credits</span>${S.boosts.train?`<span class="chip" style="background:var(--violet);color:#fff">2x compute: ${S.boosts.train} jobs</span>`:''}`;
  const st=L.querySelector('.mstrip'),sx=st.scrollLeft;
  st.innerHTML=S.mons.map(m=>{const s=G.stats(m),tr=S.racks.some(r=>r?.uid===m.uid);return`<button class="mcard ${m.uid===this.pick?'on':''}" data-a="mon" data-v="${m.uid}" aria-pressed="${m.uid===this.pick}"><span data-mc="${m.uid}" data-s="54"></span><b>${G.sp(m).name}</b><small>Lv ${m.lvl}, ${verTag(m)}</small>${tr?'<small class="tr">Training</small>':bar(m.hp/s.hp,hpc(m.hp/s.hp))}</button>`}).join('')||'<p>Catch a model first.</p>';
  fillMons(st);st.scrollLeft=sx;this.sig='';this.pods();this.jobs()},
 // cost/time/lock for a job on the picked model
 plan(m,j){const S=G.S;let o={};
  if(j==='ver'){const n=G.VERS[m.ver+1];if(!n)return{lock:'Newest version installed'};o={cost:G.cut(n.cost),time:n.time};if(m.lvl<n.lvl)o.lock=`Needs level ${n.lvl}`}
  else if(j==='skill'){if(!this.sk)return{lock:'Pick a skill above'};const r=m.ranks[this.sk]||1;if(r>=5)return{lock:'Max rank'};o={cost:G.cut(15*r),time:15*r}}
  else{const l=m.train[j];if(l>=10)return{lock:'Fully trained'};o={cost:G.cut(8+5*l),time:10+4*l}}
  if(S.boosts.train>0)o.time/=2;
  if(!o.lock){if(S.racks.some(r=>r?.uid===m.uid))o.lock='Already in a pod';else if(!S.racks.includes(null))o.lock='All pods are in use';else if(S.credits<o.cost)o.lock=`Need ${o.cost-S.credits} more credits`}return o},
 jobs(){const m=G.mon(this.pick),el=L.querySelector('.job');if(!m){el.innerHTML='';return}const y=el.scrollTop,s=G.stats(m),sp=G.sp(m),sks=[...G.skillsOf(m),G.ultOf(m)];if(!this.sk)this.sk=sks[1].id;
  const btn=(j,label)=>{const p=this.plan(m,j);return`<button class="btn jb" data-a="job" data-v="${j}" ${p.lock?'disabled':''}><span>${label}</span><small>${p.cost?`${p.cost} credits, ${Math.ceil(p.time)}s`:''}${p.lock?`${p.cost?'<br>':''}${p.lock}`:''}</small></button>`};
  const row=k=>{const t={...m,train:{...m.train,[k]:m.train[k]+1}},a=s[k],b=G.stats(t)[k],J=G.JOBS[k];return`<div class="jrow"><div><b>${J.name}</b><small>${STAT[k]} ${a}${m.train[k]<10?` to <b>${b}</b>`:''}</small><div class="pips" aria-label="${m.train[k]} of 10 trained">${Array.from({length:10},(_,i)=>`<i style="${i<m.train[k]?'background:'+J.color:''}"></i>`).join('')}</div></div>${btn(k,'Train')}</div>`};
  const n=G.VERS[m.ver+1];
  el.innerHTML=`<div class="jhead"><h3>${sp.name} ${verTag(m)}</h3><div class="hch">${G.typeChip(sp.type)}${G.effChip(sp.effort)}<span class="chip">Level ${m.lvl}</span></div></div>
  <div class="vup"><div><b>${G.JOBS.ver.name}</b><small>${n?`${verTag(m)} to ${n.name}: all stats x${(n.mul/G.VERS[m.ver].mul).toFixed(2)} and a new look.${m.ver===0?` Unlocks a 4th skill, ${G.SKILLS[sp.skills[3]].name}.`:''}`:'This model runs the final version.'}</small></div>${btn('ver',n?'Upgrade':'Done')}</div>
  ${Object.keys(STAT).map(row).join('')}
  <div class="jsk"><b>${G.JOBS.skill.name}</b><small>Each rank adds 12% power.</small><div class="skp">${sks.map(k=>`<button class="chip ${k.id===this.sk?'on':''}" data-a="sk" data-v="${k.id}" aria-pressed="${k.id===this.sk}">${k.name}, rank ${k.rank}</button>`).join('')}</div>${btn('skill','Fine-tune')}</div>`;el.scrollTop=y},
 start(j){const S=G.S,m=G.mon(this.pick),p=this.plan(m,j);if(p.lock)return;const i=S.racks.indexOf(null),now=Date.now();S.credits-=p.cost;if(S.boosts.train>0)S.boosts.train--;S.racks[i]={uid:m.uid,job:j,skill:j==='skill'?this.sk:null,start:now,end:now+p.time*1000};G.sfx('charge');const q=this.pod(i);G.fx.ring(q.x,q.y-q.h/2,q.h*.7,G.JOBS[j].color,12);G.fx.emit({x:q.x,y:q.y-q.h/2,n:26,colors:G.sp(m).colors,shape:'star',spd:200});G.save();this.render()},
 rushCost:r=>Math.max(1,Math.ceil(left(r)/4)),
 rush(i){const r=G.S.racks[i];if(state(r)!=='busy')return;const k=this.rushCost(r);if(G.S.credits<k)return G.toast(`Finishing now costs ${k} credits`,'bad');G.S.credits-=k;r.end=Date.now();G.sfx('buff');G.save();this.render()},
 pods(){const S=G.S,el=L?.querySelector('.pods');if(!el)return;const sig=S.racks.map(r=>state(r)+(r?.uid||'')).join();
  if(sig!==this.sig){if(this.sig&&S.racks.some((r,i)=>state(r)==='ready'&&!this.sig.split(',')[i].startsWith('ready')))G.sfx('caught');this.sig=sig;
   el.innerHTML=S.racks.map((r,i)=>{const q=state(r);return q==='empty'?`<div class="pod"><small>Pod ${i+1} is free</small></div>`:q==='busy'?`<div class="pod"><small class="tl"></small><button class="btn" data-a="rush" data-v="${i}"></button></div>`:`<div class="pod"><small>${jobName(r)}</small><button class="btn sun" data-a="get" data-v="${i}">Collect</button></div>`}).join('')}
  S.racks.forEach((r,i)=>{if(state(r)!=='busy')return;const b=el.children[i]?.querySelector('button'),s=`Finish: ${this.rushCost(r)} cr`,w=`${STAT[r.job]||(r.job==='ver'?'Version':'Skill')}, ${Math.ceil(left(r))}s left`,l=el.children[i]?.querySelector('.tl');if(b&&b.textContent!==s){b.textContent=s;b.setAttribute('aria-label',`Finish now for ${this.rushCost(r)} credits`)}if(l&&l.textContent!==w)l.textContent=w})},
 async collect(i){const S=G.S,r=S.racks[i],m=r&&G.mon(r.uid);if(state(r)!=='ready')return;S.racks[i]=null;if(!m)return this.render();
  const A=G.stats(m),ol=m.lvl,ov=m.ver,or=m.ranks[r.skill]||1;
  if(r.job==='ver')m.ver=Math.min(3,m.ver+1);else if(r.job==='skill')m.ranks[r.skill]=Math.min(5,or+1);else m.train[r.job]=Math.min(10,m.train[r.job]+1);
  const ups=G.gainXP(m,20+m.lvl*4);m.hp=G.stats(m).hp;const B=G.stats(m);G.save();
  const q=this.pod(i);
  if(r.job==='ver'){this.render();await this.evolve(m,ov)}else{G.sfx('upgrade');G.fx.emit({x:q.x,y:q.y-q.h/2,n:50,spd:300,shape:'star',colors:[...G.sp(m).colors,'#ffd338']});G.fx.ring(q.x,q.y-q.h/2,q.h,'#fff',14);G.fx.shake(6);this.render();await G.wait(.55)}
  if(G.scene!==this)return;G.event('train');if(r.job==='ver')G.event('version');G.save();
  await G.modal(`<h2>${r.job==='ver'?`${G.sp(m).name} ${verTag(m)}`:'Training complete'}</h2><div class="res"><span data-big></span><div>${r.job==='skill'?`<p><b>${skName(m,r.skill)}</b>: rank ${or} to rank ${m.ranks[r.skill]}</p>`:''}${ups?`<p><b>Level ${ol} to ${m.lvl}</b></p>`:''}${r.job==='ver'&&ov===0?`<p>New skill: <b>${G.SKILLS[G.sp(m).skills[3]].name}</b></p>`:''}${Object.keys(STAT).map(k=>`<div class="ba ${B[k]>A[k]?'up':''}"><span>${STAT[k]}</span><span>${A[k]}</span><b>${B[k]>A[k]?`${B[k]} (+${B[k]-A[k]})`:B[k]}</b></div>`).join('')}</div></div>`,[['Collect model',1,'hot']]);
  this.render()},
 async evolve(m,ov){const E=this.evo={m,from:ov,to:m.ver,p:0,ph:0};L.firstChild.classList.add('hide');G.music('title');G.sfx('charge');
  await G.tween(3.2,k=>{const o=Math.floor(E.p*8);E.p=k;if(Math.floor(k*8)>o){G.sfx('wobble');G.fx.ring(G.W/2,G.H*.52,G.H*.45,'#fff',10,.7);G.fx.emit({x:G.W/2,y:G.H*.52,n:8,spd:260,shape:'spark',grav:0,colors:['#fff','#ffd338']})}},t=>t);
  E.ph=1;G.sfx('ult');G.fx.flash('#fff',1,.6);G.fx.shake(18);for(let i=0;i<3;i++)G.fx.ring(G.W/2,G.H*.52,G.H*(.5+i*.25),['#ff4b7d','#ffd338','#1fb6dc'][i],22,.7+i*.2);
  for(const s of['star','square','petal'])G.fx.emit({x:G.W/2,y:G.H*.5,n:45,spd:520,life:1.7,size:9,grav:380,shape:s,colors:[...G.sp(m).colors,'#ffd338','#ff4b7d']});
  E.t=0;await G.tween(.5,k=>E.t=k,G.ease.back);await G.wait(.25);E.ph=2;await G.tween(.28,k=>E.s=k,t=>t*t);G.sfx('crit');G.fx.shake(14);G.fx.emit({x:G.W/2,y:G.H*.86,n:40,spd:380,shape:'spark',colors:['#fff','#ff4b7d']});await G.wait(1.5);
  G.sfx('upgrade');this.evo=null;if(G.scene===this){L.firstChild.classList.remove('hide');G.music('center')}},
 update(dt){if(!this.evo)esc();this.pods();lt+=dt;const busy=G.S.racks.filter(r=>state(r)==='busy').length;if(lt>.09){lt=0;lv=lv*(busy?.985:.996)+Math.random()*.012;if(lv<.09)lv=1;loss.push(G.clamp(lv+G.rand(-.03,.03),0,1));if(loss.length>90)loss.shift()}},
 tap(x,y){if(this.evo)return;G.S.racks.forEach((r,i)=>{const q=this.pod(i);if(Math.abs(x-q.x)<q.w/2&&y<q.y&&y>q.y-q.h){if(state(r)==='ready')this.collect(i);else if(r){this.pick=r.uid;this.render()}G.sfx('click')}})},
 pod(i){const v=this.view(),s=1/G.scale,h=Math.min(v.h*.56,v.w*.44),w=Math.min(h*.66,v.w*.27);return{x:v.w*(1+2*i)/6+(1-i)*v.w*.015,y:v.h-(wide()?104:84)*s,w,h}},
 draw(c){const v=this.view();c.save();c.beginPath();c.rect(0,0,G.W,G.H);c.clip();c.fillStyle='#d9ccff';c.fillRect(0,0,G.W,G.H);c.beginPath();c.rect(0,0,v.w+6,v.h+6);c.clip();this.room(c,v);G.S.racks.forEach((r,i)=>this.drawPod(c,r,i));this.mist(c,v);c.restore();if(this.evo){G.pixDrop();this.drawEvo(c)}},
 room(c,v){const t=G.t,vx=v.w/2,vy=v.h*.36,busy=G.S.racks.filter(r=>state(r)==='busy').length,spd=1+busy*1.6,N=6;
  const P=(x,y,z)=>{const p=1/(1+.42*z);return[vx+x*v.w/2*p,vy+(y*v.h-vy)*p,p]};
  // ceiling, floor, back wall
  c.fillStyle='#eae3ff';c.fillRect(0,0,v.w+6,vy);c.fillStyle='#f7fbff';c.fillRect(0,vy,v.w+6,v.h);
  c.strokeStyle='#a9d9ea';for(let i=0;i<=8;i++){const z=((i+0)%9);const a=P(-1,1,z*.85-.5),b=P(1,1,z*.85-.5);c.lineWidth=3*a[2]+.5;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
  for(let i=-5;i<=5;i++){const a=P(i/5,1,-.6),b=P(i/5,1,N);c.lineWidth=2;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
  for(const[tx,tz]of[[-.4,.5],[.2,.5],[-.2,1.35],[.4,2.2],[0,3.05]])for(let a=0;a<4;a++)for(let b=0;b<3;b++){const q=P(tx+.03+a*.045,1,tz+b*.22);c.fillStyle='#7fcbe2';c.beginPath();c.ellipse(q[0],q[1],4*q[2],1.8*q[2],0,0,7);c.fill()}
  // light panels
  for(let z=0;z<5;z++){poly(c,[P(-.3,0,z+.1),P(.3,0,z+.1),P(.3,0,z+.75),P(-.3,0,z+.75)]);paint(c,'#fff',2)}
  const b0=P(-1,0,N),b1=P(1,1,N);c.beginPath();c.rect(b0[0],b0[1],b1[0]-b0[0],b1[1]-b0[1]);paint(c,'#8fd8ec',3);const dr=P(0,1,N);rr(c,dr[0]-v.w*.05,dr[1]-v.h*.16,v.w*.1,v.h*.16,4);paint(c,'#ffd338',3);c.beginPath();c.moveTo(dr[0],dr[1]);c.lineTo(dr[0],dr[1]-v.h*.16);c.stroke();
  // racks, far to near
  for(let i=N-1;i>=-1;i--)for(const s of[-1,1]){const z=i,f=(u,w)=>P(s,.13+w*.84,z+u*.94);
   poly(c,[P(s,.97,z),P(s,.97,z+.94),P(s*.93,1,z+.94),P(s*.93,1,z)]);paint(c,'#b9a8f0',2);
   poly(c,[f(0,0),f(1,0),f(1,1),f(0,1)]);paint(c,(i+9)%3===0?'#c6b6fb':(i+9)%3===1?'#ffffff':'#a8e6ee',4*f(.5,0)[2]+1);
   poly(c,[f(.08,.03),f(.92,.03),f(.92,.97),f(.08,.97)]);paint(c,'#35246e',2);
   for(let k=0;k<11;k++){const a=.05+k*.083;if(k===3||k===8){ // fans
     for(const u of[.3,.7]){const o=f(u,a+.035),e=f(u+.16,a+.035),d=f(u,a+.075),rx=Math.abs(e[0]-o[0]),ry=Math.abs(d[1]-o[1]);c.save();c.translate(o[0],o[1]);c.scale(Math.max(rx,.5),Math.max(ry,.5));c.beginPath();c.arc(0,0,1,0,7);c.fillStyle='#1fb6dc';c.fill();c.rotate(t*6*spd*(k===3?1:-1)+i);c.fillStyle='#e9fbff';for(let q=0;q<4;q++){c.rotate(1.5708);c.beginPath();c.ellipse(.5,.12,.42,.2,.3,0,7);c.fill()}c.restore()}continue}
    poly(c,[f(.13,a),f(.87,a),f(.87,a+.062),f(.13,a+.062)]);c.fillStyle=k%2?'#5a44a3':'#6c54bb';c.fill();
    for(let q=0;q<5;q++){const g=f(.2+q*.1,a+.03),n=Math.sin(t*(3+((q*7+k*3+i)%5))*spd+q*2.1+k*1.7+i);const r=f(.24+q*.1,a+.045);c.fillStyle=n>.1?['#4fd37f','#ffd338','#4fd37f','#ff4b7d','#6fe6ff'][(q+k+i+9)%5]:'#35246e';c.fillRect(Math.min(g[0],r[0]),g[1],Math.max(1.4,Math.abs(r[0]-g[0])),Math.max(1.4,r[1]-g[1]))}
    const g=f(.76,a+.03);c.strokeStyle='#cfc2ff';c.lineWidth=2.5*g[2];const h=f(.84,a+.03);c.beginPath();c.moveTo(g[0],g[1]);c.lineTo(h[0],h[1]);c.stroke()}}
  // pipes and cable trays
  for(const s of[-1,1]){const line=(y,x,w,col)=>{const a=P(s*x,y,-1),b=P(s*x,y,N);for(const[W,f]of[[w+6,INK],[w,col]]){poly(c,[[a[0],a[1]-W/2*1.4],[a[0],a[1]+W/2*1.4],[b[0],b[1]+W/2*.28],[b[0],b[1]-W/2*.28]]);c.fillStyle=f;c.fill()}};
   line(.09,.93,10,s<0?'#1fb6dc':'#ff4b7d');for(let i=0;i<9;i++){const z=((i/9*N+t*.8*(s<0?1:-1)*spd*.6)%N+N)%N,q=P(s*.93,.09,z);c.fillStyle='#ffffffcc';c.beginPath();c.arc(q[0],q[1]+Math.sin(i*9+t*5)*2,3.6*q[2],0,7);c.fill()}
   line(.03,.74,12,'#ffb52b');for(let i=0;i<7;i++){const z=N-((i/7*N+t*2*spd)%N),q=P(s*.74,.03,z);c.fillStyle='#fff';c.beginPath();c.ellipse(q[0],q[1],9*q[2],4*q[2],0,0,7);c.fill()}}
  // overhead walkway
  const w0=P(-1,.2,2.6),w1=P(1,.2,2.6),wy=w0[1];c.fillStyle='#ff4b7d';c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.rect(w0[0],wy,w1[0]-w0[0],v.h*.022);c.fill();c.stroke();c.lineWidth=2;c.beginPath();c.moveTo(w0[0],wy-v.h*.055);c.lineTo(w1[0],wy-v.h*.055);for(let i=0;i<=10;i++){const x=w0[0]+(w1[0]-w0[0])*i/10;c.moveTo(x,wy);c.lineTo(x,wy-v.h*.055)}c.stroke();
  const wx=G.lerp(w0[0]+14,w1[0]-14,(Math.sin(t*.25)+1)/2);G.drawNPC(c,'tech',wx,wy,v.h*.085,{t,dir:Math.cos(t*.25)>0?'right':'left',walk:1});
  // hanging display
  const hw=Math.min(v.w*.52,400),hh=Math.min(v.h*.25,hw*.42),hx=vx-hw/2,hy=wide()?Math.max(74/G.scale,v.h*.115):62/G.scale;c.lineWidth=5;c.beginPath();for(const q of[.2,.8]){c.moveTo(hx+hw*q,0);c.lineTo(hx+hw*q,hy)}c.stroke();rr(c,hx,hy,hw,hh,12);paint(c,'#fff',4);rr(c,hx+7,hy+7,hw-14,hh-14,7);paint(c,'#103f6b',2);
  const gx=hx+16,gw=hw*.62-16,gy=hy+30,gh=hh-44;c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#fff';c.font="400 17px 'Jersey 15',sans-serif";c.fillText('Loss '+(loss.at(-1)||1).toFixed(3),gx,hy+23);c.strokeStyle='#2f6b9e';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(gx,gy+gh*i/3);c.lineTo(gx+gw,gy+gh*i/3);c.stroke()}
  c.strokeStyle='#ffd338';c.lineWidth=3;c.beginPath();loss.forEach((l,i)=>c.lineTo(gx+gw*i/90,gy+gh*(1-l)));c.stroke();
  const ut=.18+busy*.26,ux=hx+hw*.68,uw=hw*.26;c.fillStyle='#fff';c.fillText(`GPU ${Math.round((ut+Math.sin(t*2)*.02)*100)}%`,ux,hy+23);for(let i=0;i<8;i++){const h=gh*G.clamp(ut+Math.sin(t*3+i*1.9)*.13,.06,1);c.fillStyle=ut>.6?'#ff4b7d':'#4fd37f';c.fillRect(ux+i*uw/8,gy+gh-h,uw/8-2.5,h)}
  this.scr={x:vx,y:hy+hh}},
 mist(c,v){for(let i=0;i<9;i++){const x=((i*173+G.t*(14+i*3))%(v.w+260))-130,y=v.h*(.86+(i%4)*.045);c.fillStyle='rgba(255,255,255,.34)';c.beginPath();c.ellipse(x,y,90+i*6,12+i%3*5,0,0,7);c.fill()}},
 drawPod(c,r,i){const{x,y,w,h}=this.pod(i),t=G.t,st=state(r),m=r&&G.mon(r.uid),col=r?G.JOBS[r.job].color:'#a8e6ee',v=this.view();
  c.fillStyle='rgba(31,17,71,.25)';c.beginPath();c.ellipse(x,y+h*.05,w*.72,h*.07,0,0,7);c.fill();
  // cable up to the ceiling with surging energy
  const sx=x+(i-1)*w*.35,ty=i===1?Math.min(this.scr.y,y-h):0,cb=k=>[G.lerp(x,sx,k),G.lerp(y-h,ty,k)];c.lineCap='butt';for(const[W,f]of[[15,INK],[8,st==='empty'?'#cfc2ff':col]]){c.strokeStyle=f;c.lineWidth=W;c.beginPath();c.moveTo(x,y-h);c.lineTo(sx,ty);c.stroke()}if(st==='busy')for(let k=0;k<4;k++){const q=cb(1-((t*1.4+k/4)%1));c.fillStyle='#fff';c.beginPath();c.arc(q[0],q[1],5,0,7);c.fill()}
  const gy=y-h*.13,gt=y-h*.9;
  // glass back
  const g=new Path2D();g.moveTo(x-w/2,gy);g.lineTo(x-w/2,gt+w*.24);g.quadraticCurveTo(x-w/2,gt,x,gt);g.quadraticCurveTo(x+w/2,gt,x+w/2,gt+w*.24);g.lineTo(x+w/2,gy);g.closePath();c.fillStyle=st==='ready'?'#fff3b8':'#e4fbffdd';c.fill(g);
  c.save();c.clip(g);
  if(r){const ly=gt+h*.12;c.globalAlpha=.5;c.fillStyle=col;c.beginPath();c.moveTo(x-w/2,gy);for(let q=-w/2;q<=w/2+4;q+=6)c.lineTo(x+q,ly+Math.sin(q*.09+t*3)*3);c.lineTo(x+w/2,gy);c.fill();c.globalAlpha=1;
   if(st==='ready'){c.save();c.translate(x,(gy+gt)/2);c.rotate(t*.6);c.fillStyle='#ffffffaa';for(let k=0;k<8;k++){c.beginPath();c.moveTo(0,0);c.arc(0,0,h,k*.785,k*.785+.39);c.fill()}c.restore()}
   if(m){const s=Math.min(w*.68,h*.55);G.drawMon(c,m.sp,x,gy-h*.06+Math.sin(t*2+i)*h*.022,s,{t:t+i,stage:m.ver,gold:m.gold,...G.look(m),pose:st==='busy'?'cast':'idle'})}
   for(let k=0;k<12;k++){const q=((t*(.25+k%4*.09)+k*.137)%1);c.fillStyle='#ffffffbb';c.strokeStyle='#fff';c.beginPath();c.arc(x+Math.sin(k*4.7+t)*w*.4,gy-(gy-ly)*q,1.5+k%4*1.4,0,7);c.fill()}}
  else{c.globalAlpha=.55;c.strokeStyle=INK;c.lineWidth=3;c.setLineDash([8,8]);c.beginPath();c.arc(x,(gy+gt)/2,w*.24,0,7);c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(x-9,(gy+gt)/2);c.lineTo(x+9,(gy+gt)/2);c.moveTo(x,(gy+gt)/2-9);c.lineTo(x,(gy+gt)/2+9);c.stroke();c.globalAlpha=1}
  c.restore();c.strokeStyle=INK;c.lineWidth=4.5;c.stroke(g);
  c.strokeStyle='#fff';c.lineWidth=w*.05;c.lineCap='round';c.beginPath();c.moveTo(x-w*.38,gt+h*.2);c.lineTo(x-w*.38,gt+h*.46);c.stroke();
  // cap + base
  rr(c,x-w*.2,y-h,w*.4,h*.13,7);paint(c,'#d9ccff',4);
  poly(c,[[x-w*.54,gy],[x+w*.54,gy],[x+w*.62,y+h*.02],[x-w*.62,y+h*.02]]);paint(c,'#fff',4.5);c.fillStyle='#d9ccff';c.fillRect(x-w*.55,y-h*.03,w*1.1,h*.03);
  for(let k=0;k<3;k++){c.beginPath();c.arc(x+(k-1)*w*.16+w*.34,y-h*.065,w*.035,0,7);paint(c,st==='empty'?'#cfc2ff':Math.sin(t*(st==='busy'?12:3)+k*2)>0?col:'#fff',2)}
  // progress ring
  if(r){const k=st==='ready'?1:G.clamp((Date.now()-r.start)/(r.end-r.start),0,1),R=w*.15,X=x-w*.34,Y=y-h*.06;c.lineCap='butt';c.beginPath();c.arc(X,Y,R,0,7);paint(c,'#fff',4);c.strokeStyle=col;c.lineWidth=R*.5;c.beginPath();c.arc(X,Y,R*.62,-1.571,-1.571+k*6.283);c.stroke();if(k===1){c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(X-5,Y);c.lineTo(X-1,Y+5);c.lineTo(X+6,Y-5);c.stroke()}}},
 drawEvo(c){const E=this.evo,W=G.W,H=G.H,t=G.t,cy=H*.52,k=G.sp(E.m).colors,s=Math.min(W*.55,H*.55);c.fillStyle=E.ph?'#ffd338':'#7a4dff';c.fillRect(0,0,W,H);c.save();c.translate(W/2,cy);c.rotate(t*(E.ph?.3:.3+E.p*2));c.fillStyle=E.ph?'#ffc21a':'#6a3cf0';for(let i=0;i<14;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,W+H,i*.4488,i*.4488+.224);c.fill()}c.restore();
  if(!E.ph){for(let i=0;i<3;i++){c.strokeStyle='#ffffff88';c.lineWidth=6;c.beginPath();c.ellipse(W/2,cy,s*(.5+i*.14),s*(.18+i*.05),t*(1+i*.4)+i,0,7);c.stroke()}const f=Math.sin(E.p*E.p*60)>0,j=E.p*7;G.drawMon(c,E.m.sp,W/2+G.rand(-j,j),cy+s*.45,s*(f&&E.p>.25?1.08:.92),{t,stage:f&&E.p>.25?E.to:E.from,gold:E.m.gold,...G.look(E.m),sil:E.p>.12?'#ffffff':undefined})}
  else{c.fillStyle='rgba(31,17,71,.25)';c.beginPath();c.ellipse(W/2,cy+s*.47,s*.5,s*.09,0,0,7);c.fill();G.drawMon(c,E.m.sp,W/2,cy+s*.45,s*(.6+.5*E.t),{t,stage:E.to,gold:E.m.gold,...G.look(E.m),sticker:true})}
  if(E.ph===2){const q=G.lerp(5,1,E.s||0);c.save();c.translate(W/2,H*.9);c.scale(q,q);c.rotate(-.06);c.globalAlpha=E.s||0;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.font=`400 ${(Math.min(64,W*.1))*1.25}px 'Jersey 10',sans-serif`;const n=`${G.sp(E.m).name} ${G.VERS[E.to].name}`;c.lineWidth=16;c.strokeStyle=INK;c.strokeText(n,0,0);c.fillStyle='#fff';c.fillText(n,0,0);c.restore()}}
};

// ================= store =================
const TABS=[['context','Context'],['credits','Credits'],['boost','2x boosts'],['laptop','Laptops']];
const SAY={context:['Context is energy. Run dry mid-battle and you only get free moves.','The 1M pack also charges an ultimate.'],credits:['Tokens in, credits out. Bigger bundles are cheaper.','The Data Center only takes credits.'],boost:['Buy a boost, then press Use when you are ready.','2x Catch and a high-effort model go well together.'],laptop:['A better laptop gives you more time to type.','The workstation is worth saving for.']};
const boostLeft=()=>[['xp','2x XP','battles'],['tokens','2x Tokens','battles'],['catch','2x Catch','battles'],['train','2x Compute','jobs']].filter(b=>G.S.boosts[b[0]]>0);
const useBoost=id=>{const S=G.S,it=G.ITEMS[id];if(!S.items[id])return;S.items[id]--;S.boosts[it.boost]=(S.boosts[it.boost]||0)+it.n;G.sfx('buff');G.toast(`${it.name} is on for ${S.boosts[it.boost]} ${it.boost==='train'?'jobs':'battles'}`,'good');G.fx.emit({x:G.W/2,y:G.H*.4,n:40,shape:'star',spd:320,color:it.color});G.save()};
const X=G.scenes.store={
 view(){return wide()?{w:G.W*.44,h:G.H}:{w:G.W,h:G.H*.36}},
 enter(){G.music('store');this.tab='context';this.hop=0;this.say='Welcome in. What are you short on?';
  L=G.layer(`<div class="hub store">${top('Store','')}<p class="bub" aria-live="polite"></p><section class="panel hpanel"><nav class="tabs"></nav><div class="goods scrolly"></div><small class="fine">Everything here uses tokens and credits you earn by playing. No real money.</small></section></div>`);
  L.onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,v=b.dataset.v;if(a==='back')return G.go('world');if(a==='tab'){G.sfx('click');this.tab=v;this.say=G.pick(SAY[v]);L.querySelector('.goods').scrollTop=0;this.render()}if(a==='buy')this.buy(v,+b.dataset.n,b);if(a==='use'){useBoost(v);this.render()}};this.render()},
 refresh(){this.render()},
 render(){if(!L?.querySelector('.store'))return;const S=G.S;L.querySelector('.bub').textContent=this.say;
  L.querySelector('.hch').innerHTML=`<span class="chip" style="background:var(--lilac)">${S.tokens} tokens</span><span class="chip" style="background:var(--sun)">${S.credits} credits</span>`;
  L.querySelector('.tabs').innerHTML=TABS.map(([k,n])=>`<button class="btn ${k===this.tab?'sun':''}" data-a="tab" data-v="${k}" aria-pressed="${k===this.tab}">${n}</button>`).join('');
  const g=L.querySelector('.goods'),y=g.scrollTop,act=this.tab==='boost'?boostLeft():[];
  g.innerHTML=(act.length?`<div class="hch act">${act.map(b=>`<span class="chip" style="background:var(--low)">${b[1]}: ${S.boosts[b[0]]} ${b[2]} left</span>`).join('')}</div>`:'')+Object.entries(G.ITEMS).filter(([,i])=>i.cat===this.tab).map(([id,i])=>{const own=i.laptop?S.laptop>=i.laptop:0,b=n=>{const c=i.price*n,d=c-S[i.cur];return`<button class="btn ${d>0?'':'hot'}" data-a="buy" data-v="${id}" data-n="${n}" ${d>0?'disabled':''}>Buy ${n>1?n+' for ':'for '}${c}</button>`},sh=i.price-S[i.cur];
   return`<article class="good"><span data-ic="${id}" data-s="76"></span><div><h3>${i.name}</h3><p>${i.desc}</p><small>${i.price} ${i.cur}${i.use||i.boost||id==='seed'?`. You own ${S.items[id]||0}.`:'.'}${!own&&sh>0?` <em>Need ${sh} more ${i.cur}.</em>`:''}</small></div><div class="acts">${own?'<span class="chip" style="background:var(--low)">Owned</span>':b(1)}${i.cat==='context'&&!own?b(5):''}${i.boost&&S.items[id]?`<button class="btn sea" data-a="use" data-v="${id}">Use</button>`:''}</div></article>`}).join('');
  fillItems(g);g.scrollTop=y},
 buy(id,n,b){const S=G.S,i=G.ITEMS[id],cost=i.price*n;if(S[i.cur]<cost||(i.laptop&&S.laptop>=i.laptop))return;S[i.cur]-=cost;if(i.give)for(const k in i.give)S[k]+=i.give[k]*n;else if(i.laptop)S.laptop=i.laptop;else S.items[id]=(S.items[id]||0)+n;
  const r=b.getBoundingClientRect(),s=G.scale,v=this.view(),x=v.w*.5,y=v.h*.6;G.sfx('coin');G.fx.emit({x,y,n:34,spd:430,ang:-1.57,spread:1.5,grav:900,life:1.5,size:9,floor:v.h*.95,colors:['#ffd338','#ffb52b','#fff3b8']});G.fx.ring(x,y,120,'#fff');this.hop=1;this.got=id;G.tween(1.3,k=>this.hop=1-k,t=>t);
  this.say=i.laptop?'Fresh out of the box. Those models will not know what hit them.':i.boost?'Good pick. Press Use when you want it running.':i.give?'Pleasure doing business.':G.pick(['Nice choice. Keep a few spare.','Packed and ready.','Your models will thank you.']);G.event('buy');G.save();this.render()},
 update(){esc()},tap(){this.say=G.pick(SAY[this.tab]);this.hop=.5;G.tween(.5,k=>this.hop=.5-k*.5);G.sfx('blip');this.render()},
 draw(c){const v=this.view(),W=v.w,H=v.h,t=G.t;c.fillStyle='#ff9bbd';c.fillRect(0,0,G.W,G.H);
  c.fillStyle='#ffadc9';for(let x=0;x<G.W;x+=64)c.fillRect(x,0,32,G.H);
  c.fillStyle='#4fd3c4';c.fillRect(0,H*.84,G.W,G.H);c.fillStyle='#3cbfb0';for(let x=0,i=0;x<G.W;x+=48,i++)for(let j=0;j<Math.ceil((G.H-H*.84)/48);j++)if((i+j)%2)c.fillRect(x,H*.84+j*48,48,48);c.fillStyle=INK;c.fillRect(0,H*.84-2,G.W,5);
  // shelves
  const items=Object.keys(G.ITEMS),narrow=!wide(),rows=narrow?2:3,per=narrow?7:5,sh=narrow?H*.19:H*.145,y0=narrow?H*.47:H*.33,sx=narrow?W*.36:W*.06,sw=narrow?W*.61:W*.88;
  for(let r=0;r<rows;r++){const y=y0+r*sh;for(let k=0;k<per;k++){const id=items[(r*per+k)%items.length],hot=G.ITEMS[id].cat===this.tab,z=Math.min(sw/per,sh)*.8;G.drawItem(c,id,sx+sw*(k+.5)/per,y-z*.48-(hot?Math.abs(Math.sin(t*3+k))*5:0),z)}rr(c,sx,y,sw,narrow?8:12,4);paint(c,'#ffd9a3',3.5)}
  // clerk + counter
  const cx=narrow?W*.18:W*.5,cy=H*.88,cs=narrow?H*.44:H*.3;G.drawNPC(c,'shop',cx,cy-(narrow?H*.06:H*.04)-Math.abs(Math.sin(this.hop*9))*this.hop*20,cs,{t,dir:'down'});
  const cw=narrow?W*.33:W*.7;rr(c,cx-cw/2,cy-H*.09,cw,H*.2,8);paint(c,'#7a4dff',4.5);rr(c,cx-cw/2-8,cy-H*.115,cw+16,H*.045,6);paint(c,'#d9ccff',4.5);
  c.save();c.translate(cx,cy+H*.04);c.fillStyle='#ffd338';c.beginPath();for(let i=0;i<8;i++){const q=i%2?H*.013:H*.036;c.lineTo(Math.cos(i*.785)*q,Math.sin(i*.785)*q)}c.fill();c.restore();
  if(this.hop>0&&this.got)G.drawItem(c,this.got,cx,cy-H*.12-(1-this.hop)*H*.3,(narrow?60:90)*Math.min(1,this.hop*3));
  // awning
  const aw=(wide()?W+30:W),n=Math.round(aw/54),ay=(narrow?58:70)/G.scale,ah=narrow?H*.1:H*.09;for(let i=0;i<n;i++){const x=i*aw/n,w=aw/n;c.beginPath();c.moveTo(x,0);c.lineTo(x+w,0);c.lineTo(x+w,ay+ah*.5);c.arc(x+w/2,ay+ah*.5+Math.sin(t*2+i*.6)*1.5,w/2,0,Math.PI);c.closePath();paint(c,i%2?'#fff':'#ff4b7d',4)}
 }};

// ================= laptop lid =================
const IDS=Object.keys(G.SPECIES);
// gold star on a sticker: a golden one was caught
const mark=(c,x,y,r)=>{for(const[q,col]of[[r*1.5,INK],[r*1.18,'#fff'],[r*.82,'#ffb700']]){c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=i*.6283-1.5708,k=i%2?q*.5:q;c.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}c.fill()}};
const rot=i=>(((i*37)%13)-6)*.022;
const seen=id=>G.S.caught[id]?2:G.S.seen[id]?1:0;
const D=G.scenes.lid={
 enter(a={}){G.music(G.ZONES[G.S.zone]?.music||'town');this.tab=a.tab||'models';this.det=null;this.cat??='all';this.page??=0;this.st=IDS.map(()=>({x:0,y:0,vx:0,vy:0,r:0,vr:0,peel:0,slap:0}));
  L=G.layer(`<div class="hub lid">${top('My laptop','')}<nav class="tabs ltabs"></nav><div class="lbody"></div></div>`);
  L.onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const S=G.S,a=b.dataset.a,v=b.dataset.v,u=+v;if(a==='back'){if(this.det){this.det=null;return this.render()}return G.go('world')}G.sfx('click');
   if(a==='tab'){this.tab=v;this.det=null}if(a==='cat'){this.cat=v;this.page=0}if(a==='pg')this.flip(u);if(a==='spot'){if(this.drag)return;const q=seen(v),i=IDS.indexOf(v);this.st[i].vr=5;if(!q)return G.toast('Not found yet. Keep exploring.');this.det=v;const own=S.mons.filter(m=>m.sp===v);this.ind=own[0]?.uid}
   if(a==='close')this.det=null;if(a==='ind')this.ind=u;
   const p=S.party,k=p.indexOf(u);if(a==='up'&&k>0)[p[k-1],p[k]]=[p[k],p[k-1]];if(a==='down'&&k<p.length-1)[p[k+1],p[k]]=[p[k],p[k+1]];if(a==='lead'){p.splice(k,1);p.unshift(u)}if(a==='out'&&p.length>1)p.splice(k,1);if(a==='in'&&p.length<4&&k<0)p.push(u);
   if(a==='claim')return G.claimSide(v).then(()=>G.scene===this&&this.render());if(a==='track'){S.track=S.track===v?null:v;G.toast(S.track?'The arrow on the map now follows this mission':'The arrow follows the story again')}if(a==='boost')useBoost(v);if(a==='heal')this.heal(u);if(a==='sound'){G.setMute(!S.muted)}if(a==='copy')return G.copySave();if(a==='load')return G.loadSave();G.save();this.render()};
  this.render()},
 refresh(){this.render()},
 heal(u){const S=G.S,m=G.mon(u);if(!S.items.patch||!m)return;const x=G.stats(m).hp;S.items.patch--;m.hp=Math.min(x,Math.max(0,m.hp)+Math.ceil(x*.5));G.sfx('heal');G.toast(`${G.sp(m).name} is at ${m.hp} of ${x} HP`,'good')},
 resize(){this.render()},
 // which species the filter lets through: all, caught, or one category
 list(){return this.cat==='all'?IDS:this.cat==='own'?IDS.filter(i=>seen(i)===2):IDS.filter(i=>G.SPECIES[i].cat===this.cat)},
 fit(){const s=1/G.scale,w=G.W-52*s,h=G.H-256*s,z=G.clamp(Math.sqrt(w*h/28),92*s,150*s),n=Math.max(3,Math.floor(w/z)),r=Math.max(2,Math.floor(h/(z*1.08)));return{s,w,h,n,r,per:n*r}},
 pages(){return Math.max(1,Math.ceil(this.list().length/this.fit().per))},
 flip(d){const n=this.pages();this.page=(this.page+d+n)%n;for(const o of this.st)o.vr=G.rand(-2.5,2.5)},
 cells(){const{s,w,h,n,r,per}=this.fit(),l=this.list();this.page=Math.min(this.page,this.pages()-1);const q=l.slice(this.page*per,(this.page+1)*per),z=Math.min(w/n,h/r*.92),many=l.length>per,rows=many?r:Math.ceil(q.length/n),rh=many?h/r:Math.min(h/rows,z*1.2);return q.map((id,i)=>({id,i:IDS.indexOf(id),x:26*s+w*((i%n)+.5)/n,y:166*s+rh*(Math.floor(i/n)+.5),z,w:w/n}))},
 render(){if(!L?.querySelector('.lid'))return;const S=G.S,B=L.querySelector('.lbody'),sc=B.querySelector('.scrolly')?.scrollTop||0,sameTab=this.last===this.tab+this.det;this.last=this.tab+this.det;
  const cx=B.querySelector('.cats')?.scrollLeft||0,n=IDS.filter(i=>S.caught[i]).length;L.querySelector('.hch').innerHTML=`<span class="chip" style="background:var(--sun)">${n} of ${IDS.length} caught</span><span class="chip">Trainer level ${S.lvl}</span>`;
  L.querySelector('.tabs').innerHTML=[['models','Models'],['party','Party'],['bag','Bag'],['missions','Missions'],['tips','Tips'],['settings','Sound']].map(([k,t])=>`<button class="btn ${k===this.tab?'sun':''}" data-a="tab" data-v="${k}" aria-pressed="${k===this.tab}">${t}</button>`).join('');
  B.innerHTML=this.tab==='models'?(this.det?this.detail():this.spots()):`<section class="panel lp scrolly">${this[this.tab]()}</section>`;
  fillMons(B);fillItems(B);if(cx&&B.querySelector('.cats'))B.querySelector('.cats').scrollLeft=cx;if(sameTab&&B.querySelector('.scrolly'))B.querySelector('.scrolly').scrollTop=sc;
  this.big=B.querySelector('#big');if(this.tab==='tips')this.ring(B.querySelector('#ring'));if(this.tab==='models'&&!this.det)this.wire(B)},
 spots(){const l=this.list(),n=this.pages(),cells=this.cells(),num=k=>IDS.filter(i=>(k==='all'||G.SPECIES[i].cat===k)&&seen(i)===2).length+'/'+IDS.filter(i=>k==='all'||G.SPECIES[i].cat===k).length;
  return`<div class="cats" role="group" aria-label="Show">${[['all','All'],...Object.entries(G.CATS).map(([k,v])=>[k,v[0]]),['own','Caught']].map(([k,t])=>`<button class="chip ${k===this.cat?'on':''}" data-a="cat" data-v="${k}" aria-pressed="${k===this.cat}">${t}${k==='own'?'':` <small>${num(k)}</small>`}</button>`).join('')}</div>${l.length?'':'<p class="none">Nothing here yet. Models you catch appear as stickers.</p>'}${n>1?`<div class="pgr"><button class="btn" data-a="pg" data-v="-1" aria-label="Previous page">&lt;</button><span class="chip">Page ${this.page+1} of ${n}</span><button class="btn" data-a="pg" data-v="1" aria-label="Next page">&gt;</button></div>`:''}`+cells.map(q=>{const s=G.scale,z=q.z*s*.92,k=seen(q.id);return`<button class="spot" data-a="spot" data-i="${q.i}" data-v="${q.id}" aria-label="${k?G.SPECIES[q.id].name+(k===2?', caught':', seen'):'Unknown model'}" style="left:${q.x*s-z/2}px;top:${q.y*s-z/2}px;width:${z}px;height:${z}px"></button>`}).join('')},
 wire(B){B.querySelectorAll('.spot').forEach(b=>{const o=this.st[b.dataset.i];let p=null;b.onpointerenter=()=>{o.vr+=G.rand(2,4)*(Math.random()<.5?-1:1);o.hov=1};b.onpointerleave=()=>o.hov=0;b.onfocus=()=>o.hov=1;b.onblur=()=>o.hov=0;
   b.onpointerdown=e=>{if(seen(b.dataset.v)!==2)return;b.setPointerCapture(e.pointerId);p={x:e.clientX,y:e.clientY};this.drag=false;o.held=1};
   b.onpointermove=e=>{if(!p)return;const x=(e.clientX-p.x)/G.scale,y=(e.clientY-p.y)/G.scale;if(Math.hypot(x,y)>8)this.drag=true;o.vr+=(x-o.x)*.05;o.x=x;o.y=y};
   b.onpointerup=b.onpointercancel=()=>{if(p&&this.drag){G.sfx('bump');setTimeout(()=>this.drag=false,0)}p=null;o.held=0}})},
 detail(){const id=this.det,s=G.SPECIES[id],S=G.S,own=S.mons.filter(m=>m.sp===id),got=S.caught[id];const T=G.TYPES,weak=Object.keys(T).find(k=>T[k].beats===s.type);let m=own.find(x=>x.uid===this.ind)||own[0];
  const st=m&&G.stats(m),sk=m?[...G.skillsOf(m),G.ultOf(m)]:[];const E=G.EFFORT[s.effort];
  return`<section class="panel lp det scrolly"><div class="dl"><canvas id="big" width="110" height="110" aria-hidden="true"></canvas><h2>${s.name}</h2><div class="hch">${G.typeChip(s.type)}${G.effChip(s.effort)}<span class="chip" style="background:${G.CATS[s.cat][1]}">${G.CATS[s.cat][0]}</span><span class="chip">${s.trait}</span>${S.gold[id]?`<span class="chip" style="background:var(--sun)">Golden: ${S.gold[id]}</span>`:''}</div><p>${s.name} ${s.line}.</p><p><b>By</b> ${s.by}</p><p><b>Strong against</b> ${T[T[s.type].beats].name}. <b>Weak to</b> ${T[weak].name}.</p></div>
  <div class="dr">${own.length?`<h3>Yours</h3><div class="hch">${own.map(x=>`<button class="chip ${x===m?'on':''}" data-a="ind" data-v="${x.uid}" aria-pressed="${x===m}">Lv ${x.lvl}, ${verTag(x)}${x.gold?', golden':''}${S.party.includes(x.uid)?', party':''}</button>`).join('')}</div>`:''}
  ${m?`${m.gene||m.gold?`<div class="hch">${gene(m)}</div>`:''}<p>XP ${m.xp} of ${G.xpNeed(m.lvl)} to level ${m.lvl+1}</p>${bar(m.xp/G.xpNeed(m.lvl),'var(--violet)')}<div class="sbars">${Object.keys(STAT).map(k=>`<span>${STAT[k]}</span>${bar(st[k]/(k==='ctx'?400:(k==='hp'?420:260)*Math.max(1,m.lvl/50)),G.JOBS[k].color)}<b>${k==='hp'?m.hp+'/':''}${st[k]}</b>`).join('')}</div>
  <h3>Skills</h3>${sk.map(k=>`<div class="sk ${k.id==='ult'?'ult':''}"><div><b>${k.name}</b> <small>${k.id==='ult'?'Ultimate, ':''}rank ${k.rank}</small><p>${k.desc}</p></div><div class="hch">${G.typeChip(k.type)}<span class="chip">${k.id==='ult'?'Full gauge':k.cost?k.cost+' context':'Free'}</span></div></div>`).join('')}${m.ver===0?`<p><small>Upgrade to v2.0 to unlock ${G.SKILLS[s.skills[3]].name}.</small></p>`:''}`
  :`<h3>${got?'None in storage':'Seen, not caught'}</h3><p>${E.need>S.lvl?`Reach trainer level ${E.need} to catch ${E.name.toLowerCase()} models. You are level ${S.lvl}.`:'You can catch this one. Lower its HP, open the laptop and type the prompt.'}</p><p><b>Found in</b> ${[...Object.values(G.ZONES).filter(z=>z.wild.some(w=>w[0]===id)).map(z=>z.name+(z.night?.includes(id)?' at night':'')),...Object.entries(G.BOSSES).filter(([,b])=>b.sp===id).map(([z])=>`the boss lair in ${G.ZONES[z].name}`)].join(', ')||'the heart of the Latent Void'}</p><p><b>Ultimate</b> ${s.ult.name}. ${s.ult.desc}</p>`}
  <button class="btn" data-a="close">Back to stickers</button></div></section>`},
 mrow(m,acts){const s=G.stats(m);return`<div class="mrow"><span data-mc="${m.uid}" data-s="60"></span><div class="mi"><b>${G.sp(m).name}</b><small>Lv ${m.lvl}, ${verTag(m)}, ${G.TYPES[G.sp(m).type].name}. HP ${m.hp}/${s.hp}</small>${bar(m.hp/s.hp,hpc(m.hp/s.hp))}${m.gene||m.gold?`<div class="hch">${gene(m)}</div>`:''}</div><div class="acts">${acts}</div></div>`},
 party(){const S=G.S,p=G.party(),rest=S.mons.filter(m=>!S.party.includes(m.uid)),b=(a,t,u,d)=>`<button class="btn" data-a="${a}" data-v="${u}" ${d?'disabled':''}>${t}</button>`;return`<h2>Party</h2><p>The first model starts every battle.</p>${p.map((m,i)=>this.mrow(m,(i?b('lead','Make lead',m.uid):'<span class="chip" style="background:var(--sun)">Lead</span>')+b('up','Up',m.uid,!i)+b('down','Down',m.uid,i===p.length-1)+b('out','Store',m.uid,p.length<2))).join('')}<h2>Storage</h2>${rest.length?(p.length>3?'<p>Your party is full. Store a model to make room.</p>':'')+rest.map(m=>this.mrow(m,b('in','Add to party',m.uid,p.length>3))).join(''):'<p>Models you catch after your party is full wait here.</p>'}`},
 bag(){const S=G.S,has=Object.entries(S.items).filter(([i,n])=>n>0&&G.ITEMS[i]),act=boostLeft(),hurt=S.mons.filter(m=>m.hp<G.stats(m).hp).sort((a,b)=>S.party.includes(b.uid)-S.party.includes(a.uid)).slice(0,6);return`<h2>Bag</h2><div class="hch"><span class="chip" style="background:var(--lilac)">${S.tokens} tokens</span><span class="chip" style="background:var(--sun)">${S.credits} credits</span><span class="chip">Laptop: catch x${G.LAPTOP[S.laptop]}</span>${act.map(b=>`<span class="chip" style="background:var(--low)">${b[1]}: ${S.boosts[b[0]]} ${b[2]}</span>`).join('')}</div>${has.length?has.map(([id,n])=>{const i=G.ITEMS[id];return`<div class="mrow"><span data-ic="${id}" data-s="60"></span><div class="mi"><b>${i.name}, ${n}</b><small>${i.desc}</small></div><div class="acts">${i.boost?`<button class="btn sea" data-a="boost" data-v="${id}">Use</button>`:id==='patch'?(hurt.length?hurt.map(m=>`<button class="btn" data-a="heal" data-v="${m.uid}">${G.sp(m).name} ${m.hp}/${G.stats(m).hp}</button>`).join(''):'<small>Everyone is at full HP.</small>'):`<small>${id==='seed'?'Use at the Breeding Center':'Use in battle'}</small>`}</div></div>`}).join(''):'<p>Your bag is empty. The Store in Bootstrap Town sells context packs and boosts.</p>'}`},
 missions(){const S=G.S,row=(m,i)=>{const d=i<S.mission,c=i===S.mission;return`<li class="${d?'done':c?'cur':''}"><div><b>${d||c||i<S.mission+3?m.name:'Locked mission'}</b>${c||d?`<p>${m.text}</p>`:''}${c?`${bar(S.prog/m.n,'var(--hot)')}<small>${S.prog} of ${m.n}. Go to ${G.ZONES[m.zone].name}.</small>`:''}</div><span class="chip" style="${d?'background:var(--low)':c?'background:var(--sun)':''}">${d?'Done':c?'Now':'Later'}</span></li>`};
  const cur=G.mission(),rk=m=>S.sideDone[m.id]?3:G.sideReady(m)?0:G.sideOpen(m)?1:2,side=[...G.SIDE].sort((a,b)=>rk(a)-rk(b));
  const card=m=>{const k=rk(m),[tag,col]=G.TAGS[m.tag],at=G.sideAt(m);return`<li class="sm ${k===3?'done':k===0?'cur':''}"><div><div class="hch"><span class="chip" style="background:${col}">${tag}</span></div><b>${m.name}</b><p>${k===2?`Opens after the story mission "${G.MISSIONS[m.need-1].name}".`:m.text}</p>${k<2?`${bar(at/m.n,'var(--violet)')}<small>${at} of ${m.n}. Reward: ${G.rewardList(m.r).join(', ')}.</small>`:k===2?`<small>Reward: ${G.rewardList(m.r).join(', ')}.</small>`:''}</div>${k===0?`<button class="btn hot" data-a="claim" data-v="${m.id}">Claim</button>`:k===1?`<button class="btn ${S.track===m.id?'sun':''}" data-a="track" data-v="${m.id}" aria-pressed="${S.track===m.id}">${S.track===m.id?'Tracking':'Track'}</button>`:k===3?'<span class="chip" style="background:var(--low)">Done</span>':'<span class="chip">Later</span>'}</li>`};
  const now=G.partOf(S.mission);return`<h2>Story</h2>${cur?`<p>Part ${now+1} of ${G.PARTS.length}: <b>${G.PARTS[now].name}</b></p>`:''}${cur?`<ol class="ms">${row(cur,S.mission)}</ol>`:'<p>You finished the story. Bosses and side missions keep going.</p>'}
  <h2>Side missions</h2><p>Do these in any order. Each one pays something different.</p><ul class="ms">${side.map(card).join('')}</ul>
  <h2>Map bosses</h2><p>Beat a boss and it joins you at its own level. The badge is permanent.</p><div class="bdgs">${Object.entries(G.BOSSES).map(([z,b])=>{const g=G.badge(z),o=G.zoneOpen(z);return`<div class="bdg ${g?'':'no'}" style="${g?'--c:'+b.color:''}"><i></i><div><b>${o?b.name:'Unknown boss'}</b> <small>${G.ZONES[z].name}${o?`, level ${G.lairLevel(z)}`:''}</small><p>${b.badge}${g?'':' (not earned)'}: ${b.perk}</p></div></div>`}).join('')}</div>
  <h2>All story missions</h2>${G.PARTS.map((q,p)=>{const a=p*G.PART,n=G.clamp(S.mission-a,0,G.PART);return`<details class="part" ${p===now&&cur?'open':''}><summary><b>Part ${p+1}: ${q.name}</b><span class="chip" style="${n===G.PART?'background:var(--low)':n||p===now&&cur?'background:var(--sun)':''}">${n} of ${G.PART}</span></summary><ol class="ms">${G.MISSIONS.slice(a,a+G.PART).map((m,i)=>row(m,a+i)).join('')}</ol></details>`}).join('')}`},
 tips(){const S=G.S;return`<div class="bk"><h2>Save backup</h2><p>Your game is saved on this device only. Copy it as a code to move it to another device or to keep it safe.</p><div class="hch"><button class="btn sun" data-a="copy">Copy save code</button><button class="btn" data-a="load">Load a code</button></div></div><h2>How to play</h2><div class="tips"><div><h3>Controls</h3><p>Move with the arrow keys or WASD. Hold Shift to run. Enter, Space or E talks and opens doors. M opens this laptop. H or the Home button takes you straight back to Bootstrap Town. R or the Ride button gets you on your first model. Escape goes back. On a phone, use the stick and the Act button.</p><h3>Catching</h3><p>Weaken a wild model, open your laptop and type the prompt. Accuracy counts most, then speed.</p><h3>Bosses</h3><p>The gold diamond on the mini map is that map's boss. It scales with your team. Win and it joins you by itself.</p><h3>Breeding</h3><p>Pick 2 to 4 models at the Breeding Center in town. The new one starts at your strongest parent's level.</p><h3>Night and gold</h3><p>A day lasts ten minutes. Some models only come out at night. About 1 wild model in 60 is golden: same strength, new colors.</p><h3>Weather</h3><p>It changes every five minutes, and some models only come out in rain, fog, wind or a storm. The label on the map says who is around.</p><h3>Riding</h3><p>You ride the first model in your party. Ground models run and break boulders, sea models cross water, and models with wings fly over everything. Six maps hide a corner you can only ride to.</p><h3>Benchmark Tower</h3><p>Climb it in the east of town. Nobody repairs you between floors, and every fifth floor has a prize.</p><h3>Battle</h3><p>Skills spend context. Free moves cost nothing. Damage dealt and taken fills the ultimate.</p><button class="btn" data-a="sound">${S.muted?'Turn sound on':'Turn sound off'}</button></div><div><h3>Types</h3><canvas id="ring" width="600" height="560" role="img" aria-label="Speed beats Logic, Logic beats Code, Code beats Vision, Vision beats Language, Language beats Speed"></canvas></div><div><h3>Effort is rarity</h3><table>${Object.entries(G.EFFORT).map(([k,e])=>`<tr><td>${G.effChip(k)}</td><td>Trainer level ${e.need}</td><td>${S.lvl>=e.need?'Open':'Locked'}</td></tr>`).join('')}</table></div></div>`},
 ring(v){if(!v)return;const lo=document.createElement('canvas');lo.width=150;lo.height=140;const c=lo.getContext('2d',{willReadFrequently:true}),words=[];c.scale(.25,.25);c.fillText=(t,x,y)=>words.push([t,x,y,c.fillStyle,c.font]);const ks=['speed','logic','code','vision','language'],R=200,p=i=>[300+Math.cos(i*1.2566-1.5708)*R,285+Math.sin(i*1.2566-1.5708)*R];c.lineCap='round';ks.forEach((k,i)=>{const a=i*1.2566-1.5708,s=a+.36,e=a+1.2566-.42;c.strokeStyle=INK;c.lineWidth=9;c.beginPath();c.arc(300,285,R,s,e);c.stroke();c.save();c.translate(300+Math.cos(e)*R,285+Math.sin(e)*R);c.rotate(e+1.5708);c.fillStyle=INK;poly(c,[[16,0],[-14,-17],[-14,17]]);c.fill();c.restore()});ks.forEach((k,i)=>{const[x,y]=p(i);c.beginPath();c.arc(x,y,62,0,7);paint(c,G.TYPES[k].color,7);c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';c.font="400 32px 'Jersey 15',sans-serif";c.fillText(G.TYPES[k].name,x,y)});c.font="400 34px 'Jersey 15',sans-serif";c.fillText('Arrow = beats',300,285);G.quant(c);const o=v.getContext('2d');o.imageSmoothingEnabled=false;o.drawImage(lo,0,0,600,560);o.textAlign='center';o.textBaseline='middle';for(const[t,x,y,f,q]of words){o.fillStyle=f;o.font=q;o.fillText(t,x,y)}},
 update(dt){if(G.input.hit('b')&&!G.busy){if(this.det){this.det=null;this.render()}else return G.go('world')}
  for(const o of this.st){if(!o.held){o.vx+=(-o.x*170-o.vx*11)*dt;o.vy+=(-o.y*170-o.vy*11)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt}else o.vx=o.vy=0;o.vr+=(-o.r*190-o.vr*8)*dt;o.r=G.clamp(o.r+o.vr*dt,-.5,.5);o.peel=G.lerp(o.peel,o.held?1:o.hov?.6:0,Math.min(1,dt*12))}},
 draw(c){const W=G.W,H=G.H,s=1/G.scale;c.fillStyle=INK;c.fillRect(0,0,W,H);
  const col=['','#8f7bf0','#25b7c9','#ff7fa8'][G.S.laptop]||'#8f7bf0';rr(c,6*s,62*s,W-12*s,H-80*s,26*s);c.fillStyle=col;c.fill();c.save();c.clip();c.fillStyle='rgba(255,255,255,.13)';poly(c,[[W*.12,0],[W*.36,0],[W*.1,H],[-W*.14,H]]);c.fill();poly(c,[[W*.42,0],[W*.47,0],[W*.21,H],[W*.16,H]]);c.fill();c.fillStyle='rgba(31,17,71,.16)';c.fillRect(0,H-32*s,W,20*s);c.restore();c.lineWidth=3*s;c.strokeStyle='rgba(255,255,255,.5)';rr(c,11*s,67*s,W-22*s,H-90*s,22*s);c.stroke();
  for(const x of[.2,.8]){rr(c,W*x-46*s,H-26*s,92*s,16*s,6*s);paint(c,'#cfc2ff',3*s)}
  if(this.tab==='models'&&!this.det){const q=this.cells();const order=q.map((_,i)=>i).sort((a,b)=>this.st[q[a].i].peel-this.st[q[b].i].peel);for(const top of[0,1])for(const i of order){const{id,x,y,z,w,i:j}=q[i],o=this.st[j],k=seen(id),sz=z*.74;c.save();c.translate(x+o.x,y+o.y-o.peel*6);c.rotate(rot(j)+o.r);const sc=1+o.peel*.08;c.scale(sc,sc);const ms=sz*(G.EFFORT[G.SPECIES[id].effort].rank>4?.86:1);
   if(top);else if(k===2){c.save();c.translate(3+o.peel*6,4+o.peel*9);G.drawMon(c,id,0,sz*.5,ms,{t:0,sil:'rgba(31,17,71,.3)'});c.restore();const best=G.S.mons.filter(m=>m.sp===id).reduce((a,m)=>Math.max(a,m.ver),0);G.drawMon(c,id,0,sz*.5,ms,{t:o.hov?G.t:j,stage:best,gold:G.S.mons.some(m=>m.sp===id&&m.gold),sticker:true});if(G.S.gold[id])mark(c,sz*.4,-sz*.36,sz*.15)}
   else if(k===1){c.globalAlpha=.55;G.drawMon(c,id,0,sz*.5,ms,{t:0,sil:'#5a4a8c'})}
   else{c.setLineDash([9,8]);c.lineWidth=3;c.strokeStyle='rgba(255,255,255,.85)';rr(c,-sz*.42,-sz*.42,sz*.84,sz*.84,sz*.2);c.stroke();c.setLineDash([]);c.fillStyle='rgba(255,255,255,.85)';c.font=`400 ${(sz*.4)*1.25}px 'Jersey 10',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('?',0,sz*.02)}
   // names go on last, shrunk to fit their column
   if(k&&top){if(k===1)c.globalAlpha=.55;c.rotate(-o.r);const px=Math.max(13*s,z*.085)*1.3,F=v=>c.font=`400 ${v}px 'Jersey 15',sans-serif`;F(px);F(px*Math.min(1,w*.97/(c.measureText(G.SPECIES[id].name).width+5)));c.textAlign='center';c.textBaseline='middle';c.lineWidth=5;c.lineJoin='round';c.strokeStyle=INK;c.strokeText(G.SPECIES[id].name,0,sz*.62);c.fillStyle='#fff';c.fillText(G.SPECIES[id].name,0,sz*.62)}c.restore()}}
  if(this.big?.isConnected){const b=this.big.getContext('2d'),cg=G.S.caught[this.det],m=G.mon(this.ind)||G.S.mons.find(x=>x.sp===this.det);b.setTransform(.25,0,0,.25,0,0);b.imageSmoothingEnabled=false;b.clearRect(0,0,440,440);b.fillStyle='#ffd338';b.beginPath();b.arc(220,230,196,0,7);b.fill();b.save();b.clip();b.translate(220,230);b.rotate(G.t*.2);b.fillStyle='#ffc21a';for(let i=0;i<10;i++){b.beginPath();b.moveTo(0,0);b.arc(0,0,230,i*.628,i*.628+.314);b.fill()}b.restore();G.drawMon(b,this.det,220,392,310,{t:G.t,stage:m?.ver||0,gold:m?.gold,...G.look(m),...(cg?{sticker:true}:{sil:'#5a4a8c'})});G.quant(b)}}
};
}
