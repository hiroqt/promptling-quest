// Breeding Center: pick 2 to 4 parents, see the real odds, incubate, hatch.
{
const {INK,wide,rr,paint,poly,bar,top,fillMons,verTag}=G.ui,TAU=Math.PI*2,pct=p=>p>=.995?'100%':p<.01?'<1%':Math.round(p*100)+'%';
let L;
const egg=()=>G.S.egg,left=()=>Math.max(0,(egg().end-Date.now())/1000),ready=()=>egg()&&left()<=0;
G.scenes.breed={
 view(){return wide()?{w:G.W-452/G.scale,h:G.H}:{w:G.W,h:G.H*.45}},
 enter(){G.music('center');this.pick=[];this.seed=false;this.hatch=null;this.flow=0;this.was=null;
  L=G.layer(`<div class="hub breed center">${top('Breeding Center','')}<section class="panel hpanel"><h3 class="bcnt"></h3><div class="mstrip scrolly" aria-label="Your models"></div><div class="bscroll scrolly"></div><div class="bgo"></div></section></div>`);
  L.onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||this.hatch)return;const a=b.dataset.a,v=+b.dataset.v;if(a==='back')return G.go('world');
   if(a==='mon'){const i=this.pick.indexOf(v);if(i>=0)this.pick.splice(i,1);else if(this.pick.length<4)this.pick.push(v);else return G.toast('Four parents is the limit');G.sfx('click');const q=this.pod(Math.max(0,i<0?this.pick.length-1:i));if(i<0){G.fx.ring(q.x,q.y-q.h/2,q.h*.6,'#ff62b0',10);G.cry?.(G.mon(v).sp,'short',0)}this.render()}
   if(a==='go')this.start();if(a==='rush')this.rush();if(a==='hatch')this.open()};
  L.onchange=e=>{if(e.target.id==='seed'){this.seed=e.target.checked;G.sfx('click');this.render()}};
  this.render()},
 refresh(){this.render()},resize(){this.render()},
 render(){if(!L?.querySelector('.breed'))return;const S=G.S,B=L.querySelector('.bscroll'),y=B.scrollTop,E=egg();
  L.querySelector('.hch').innerHTML=`<span class="chip" style="background:var(--sun)">${S.credits} credits</span>`;
  const go=L.querySelector('.bgo'),st=L.querySelector('.mstrip'),cn=L.querySelector('.bcnt');st.hidden=cn.hidden=!!E;this.was=E?(ready()?'ready':'busy'):'none';
  if(E){B.innerHTML=`<h3>${ready()?'The egg is ready':'Incubating'}</h3><p>${E.par.map(s=>G.SPECIES[s].name).join(' + ')}</p><div class="bsum"><p>It will hatch at <b>level ${E.lvl}</b>, ${G.VERS[E.ver].name}, with <b>${Math.round(E.gene*100)}% higher stats</b>.</p><p>You can leave. The egg keeps warm while you explore.</p></div>`;
   go.innerHTML=ready()?'<button class="btn hot" data-a="hatch">Hatch the egg</button>':'<div class="bar"><i id="binc"></i></div><button class="btn" data-a="rush"></button>';this.tickUI();return}
  this.pick=this.pick.filter(u=>G.mon(u));const p=G.breedPlan(this.pick,this.seed&&S.items.seed>0),mons=[...S.mons].sort((a,b)=>G.EFFORT[G.sp(b).effort].rank-G.EFFORT[G.sp(a).effort].rank||b.lvl-a.lvl);
  const need=2-this.pick.length;
  B.innerHTML=p?`<div class="odds"><h3>What can hatch</h3>${p.list.slice(0,6).map(o=>`<div class="brow"><span data-sp="${o.sp}"></span><div><b>${S.seen[o.sp]?G.SPECIES[o.sp].name:'Unknown model'}</b> ${G.effChip(G.SPECIES[o.sp].effort)}${bar(o.p,G.EFFORT[G.SPECIES[o.sp].effort].color)}</div><b>${pct(o.p)}</b></div>`).join('')}${p.list.length>6?`<small>${p.list.length-6} more species share the last ${pct(p.list.slice(6).reduce((a,o)=>a+o.p,0))}.</small>`:''}</div>
   <div class="bsum"><p><b>Level ${p.lvl}</b>, ${G.VERS[p.ver].name}, stats <b>+${Math.round(p.gene*100)}%</b>, keeps 60% of the best training.</p><p>${p.hi>=6?'Your best parent is already ultra code, the top level.':`Chance of a stronger tier than your best parent: <b>${pct(p.up)}</b>${p.why.length?` (${p.why.map(([t,v])=>`${t} ${v>0?'+':'-'}${Math.round(Math.abs(v)*100)}%`).join(', ')})`:''}.${p.hi===5?' Ultra code is rare: the odds are cut to about a third.':''}`}</p></div>`
   :`<p>${S.mons.length<2?'You need at least two models. Catch another one or beat a map boss.':`Pick ${need} more parent${need>1?'s':''}. Parents stay with you.`} More parents, one maker and upgraded parents raise the odds.</p>`;
  const sd=S.items.seed||0,lack=p?p.cost-S.credits:0;
  go.innerHTML=`${sd?`<label><input type="checkbox" id="seed" ${this.seed?'checked':''}> Use a golden seed, +35% (you have ${sd})</label>`:''}<button class="btn hot" data-a="go" ${!p||lack>0?'disabled':''}>${!p?'Breed':lack>0?`Need ${lack} more credits`:`Breed for ${p.cost} credits`}</button>`;
  const sx=st.scrollLeft;cn.textContent=`Parents, ${this.pick.length} of 4`;st.innerHTML=mons.map(m=>{const i=this.pick.indexOf(m.uid);return`<button class="mcard ${i>=0?'on':''}" data-a="mon" data-v="${m.uid}" aria-pressed="${i>=0}">${i>=0?`<u>${i+1}</u>`:''}<span data-mc="${m.uid}" data-s="54"></span><b>${G.sp(m).name}</b><small>Lv ${m.lvl}, ${verTag(m)}</small><small>${G.EFFORT[G.sp(m).effort].name.replace(' effort','')}</small></button>`}).join('');
  fillMons(st);st.scrollLeft=sx;B.querySelectorAll('[data-sp]').forEach(e=>{const s=e.dataset.sp,v=document.createElement('canvas');v.width=v.height=22;v.style.cssText='width:44px;height:44px;display:block;image-rendering:pixelated';const c=v.getContext('2d',{willReadFrequently:true});c.scale(.5,.5);G.drawMon(c,s,22,39,30,{t:0,...(G.S.seen[s]?{}:{sil:'#5a4a8c'})});e.replaceChildren(v)});B.scrollTop=y},
 start(){const q=this.pick.slice(),e=G.breedStart(q,this.seed);if(!e)return;this.par=e.par;this.flow=1;this.seed=false;G.sfx('charge');const g=this.egg();for(let i=0;i<3;i++)G.fx.ring(g.x,g.y-g.s*.5,g.s*(1.2+i*.5),['#ff4b7d','#ffd338','#7a4dff'][i],14,.5+i*.15);G.fx.emit({x:g.x,y:g.y-g.s*.5,n:60,shape:'star',spd:360,colors:['#ff62b0','#ffd338','#fff']});G.fx.flash('#fff',.5,.25);this.pick=[];this.render()},
 rushCost:()=>Math.max(1,Math.ceil(left()/3)),
 rush(){const S=G.S;if(!egg()||ready())return;const k=this.rushCost();if(S.credits<k)return G.toast(`Finishing now costs ${k} credits`,'bad');S.credits-=k;S.egg.end=Date.now();G.sfx('buff');G.save();this.render()},
 tickUI(){const E=egg();if(!E||ready())return;const b=L.querySelector('[data-a=rush]'),i=L.querySelector('#binc');if(b){const s=`Finish now for ${this.rushCost()} credits, ${Math.ceil(left())}s left`;if(b.textContent!==s)b.textContent=s}if(i){i.style.width=(1-left()*1000/(E.end-E.start))*100+'%';i.style.background='var(--hot)'}},
 async open(){const hi=egg()?.hi;G.held=[];const m=G.breedHatch(),free=()=>{const l=G.held||[];G.held=null;l.forEach(a=>G.toast(...a))};if(!m)return free();const E=this.hatch=G.hatchShow(m,()=>G.scene===this),up=G.EFFORT[G.sp(m).effort].rank>hi;L.firstChild.classList.add('hide');await E.run();
  if(G.scene!==this)return free();const s=G.stats(m);await G.modal(`<h2>${G.sp(m).name} hatched</h2>${up?'<p><b>A stronger tier than any of its parents.</b></p>':''}<div class="hch">${G.typeChip(G.sp(m).type)}${G.effChip(G.sp(m).effort)}<span class="chip">Level ${m.lvl}, ${verTag(m)}</span><span class="chip" style="background:var(--sun)">Stats +${Math.round(m.gene*100)}%</span></div><p>${G.sp(m).name} ${G.sp(m).line}.</p><p>HP ${s.hp}, attack ${s.atk}, defence ${s.def}, speed ${s.spd}, context ${s.ctx}.</p><p>${G.S.party.includes(m.uid)?'It is in your party now.':'Your party is full, so it waits in storage. Swap it in from the Party tab.'}</p>`,[['Welcome it',1,'hot']]);
  free();this.hatch=null;if(G.scene===this){L.firstChild.classList.remove('hide');G.music('center');this.render()}},
 update(dt){if(this.hatch&&(G.input.hit('a')||G.input.hit('b')))this.hatch.tap();if(!this.hatch&&G.input.hit('b')&&!G.busy)G.go('world');if(!L)return;const st=egg()?(ready()?'ready':'busy'):'none';if(!this.hatch&&st!==this.was){if(st==='ready')G.sfx('mission');this.render()}else if(st==='busy')this.tickUI();this.flow=Math.max(0,this.flow-dt*.4)},
 tap(x,y){if(this.hatch)return this.hatch.tap();const g=this.egg();if(ready()&&Math.hypot(x-g.x,y-g.y+g.s*.5)<g.s)this.open()},
 egg(){const v=this.view();return{x:v.w/2,y:v.h*.72,s:Math.min(v.h*.34,v.w*.3)}},
 pod(i){const v=this.view(),h=Math.min(v.h*.3,v.w*.26),nar=!wide();return[{x:v.w*.16,y:v.h*(nar?.58:.52),h},{x:v.w*.84,y:v.h*(nar?.58:.52),h},{x:v.w*.16,y:v.h*.95,h},{x:v.w*.84,y:v.h*.95,h}][i]},
 // ---------- drawing ----------
 draw(c){if(this.hatch)return this.hatch.draw(c);const v=this.view(),t=G.t;c.fillStyle='#ffd3e2';c.fillRect(0,0,G.W,G.H);c.save();c.beginPath();c.rect(0,0,v.w+6,v.h+6);c.clip();this.room(c,v,t);
  const E=egg(),g=this.egg(),src=E?E.par:this.pick.map(u=>G.mon(u)?.sp).filter(Boolean);
  for(let i=0;i<4;i++)if(src[i])this.strand(c,this.pod(i),g,t,i,E?1:.45);
  this.incubator(c,g,t,E,src.length);for(let i=0;i<4;i++)this.drawPod(c,i,src[i],E?null:G.mon(this.pick[i]),t);c.restore();},
 room(c,v,t){const W=v.w+6,H=v.h+6,f=H*.5;c.fillStyle='#bff6e6';c.fillRect(0,0,W,f);
  // greenhouse panes with the town outside
  c.fillStyle='#8fe3ff';c.fillRect(0,0,W,f*.86);c.fillStyle='#fff';for(let i=0;i<4;i++){const x=(i*W/3+t*7)%(W+200)-100,y=f*(.2+.13*(i%3));c.beginPath();c.ellipse(x,y,44,13,0,0,7);c.ellipse(x-18,y-10,19,14,0,0,7);c.ellipse(x+14,y-13,23,18,0,0,7);c.fill()}
  c.fillStyle='#6fdc97';c.beginPath();c.moveTo(0,f);for(let x=0;x<=W+16;x+=16)c.lineTo(x,f*.74+Math.sin(x*.013)*15);c.lineTo(W,f);c.fill();
  c.strokeStyle='#ff62b0';c.lineWidth=9;const n=Math.max(4,Math.round(W/150));for(let i=0;i<=n;i++){c.beginPath();c.moveTo(i*W/n,0);c.lineTo(i*W/n,f);c.stroke()}for(const y of[f*.38,f*.97]){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.fillStyle='rgba(255,255,255,.28)';for(let i=0;i<n;i+=2)poly(c,[[i*W/n+20,f],[i*W/n+60,0],[i*W/n+86,0],[i*W/n+46,f]]),c.fill();
  // floor
  c.fillStyle='#ffe9f1';c.fillRect(0,f,W,H-f);c.fillStyle='#ffc6da';for(let j=0;j<7;j++){const y0=f+(H-f)*(j/7)**1.35,y1=f+(H-f)*((j+1)/7)**1.35;for(let i=-9;i<9;i++)if((i+j)&1){const a=W/2+i*W*(.09+.012*j),b=W/2+(i+1)*W*(.09+.012*j),p=W/2+i*W*(.09+.012*(j+1)),q=W/2+(i+1)*W*(.09+.012*(j+1));poly(c,[[a,y0],[b,y0],[q,y1],[p,y1]]);c.fill()}}c.fillStyle=INK;c.fillRect(0,f-2,W,5);
  // planters
  for(const s of[0,1])for(let i=0;i<3;i++){const x=s?W-26-i*W*.075:26+i*W*.075,y=f+9,h=26+((i*7+s*4)%3)*13;c.strokeStyle='#17935a';c.lineWidth=5;c.beginPath();c.moveTo(x,y-16);c.quadraticCurveTo(x+Math.sin(t+i+s)*5,y-h,x+Math.sin(t*1.2+i)*7,y-h-20);c.stroke();for(let k=0;k<3;k++){c.beginPath();c.ellipse(x+(k%2?10:-10)+Math.sin(t+i)*3,y-24-k*13,11,6,k%2?-.5:.5,0,7);paint(c,k%2?'#4fd37f':'#2fae62',2.5)}c.beginPath();c.arc(x+Math.sin(t*1.2+i)*7,y-h-24,8,0,7);paint(c,['#ff4b7d','#ffd338','#7a4dff'][(i+s)%3],2.5);rr(c,x-15,y-18,30,24,4);paint(c,'#d98a5b',3)}},
 // two strands of light running from a parent to the egg
 strand(c,p,g,t,i,k){const x0=p.x,y0=p.y-p.h*.55,x1=g.x+(p.x<g.x?-1:1)*g.s*.42,y1=g.y-g.s*(i<2?.72:.3),n=20,dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy),nx=-dy/d,ny=dx/d,at=(q,s)=>{const w=Math.sin(q*9-t*5*(.4+k)+s)*13*Math.sin(q*Math.PI);return[x0+dx*q+nx*w,y0+dy*q+ny*w]};c.lineCap='round';
  for(let j=1;j<n;j+=2){const a=at(j/n,0),b=at(j/n,Math.PI);c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
  for(const[s,col]of[[0,'#ff4b7d'],[Math.PI,'#7a4dff']])for(const[w,f]of[[9,INK],[5,col]]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();for(let j=0;j<=n;j++)c.lineTo(...at(j/n,s));c.stroke()}
  if(k===1)for(let j=0;j<3;j++){const q=(t*.7+j/3)%1,a=at(q,j%2?0:Math.PI);c.fillStyle='#ffd338';c.beginPath();c.arc(a[0],a[1],6,0,7);c.fill()}},
 incubator(c,g,t,E,n){const{x,y,s}=g,rd=E&&ready(),busy=E&&!rd;c.fillStyle='rgba(31,17,71,.22)';c.beginPath();c.ellipse(x,y+s*.24,s*.95,s*.15,0,0,7);c.fill();
  poly(c,[[x-s*.62,y],[x+s*.62,y],[x+s*.76,y+s*.24],[x-s*.76,y+s*.24]]);paint(c,'#fff',5);c.fillStyle='#ff9bbd';c.fillRect(x-s*.68,y+s*.15,s*1.36,s*.07);for(let i=0;i<5;i++){c.beginPath();c.arc(x+(i-2)*s*.2,y+s*.09,s*.035,0,7);paint(c,E?(Math.sin(t*(busy?9:3)+i)>0?'#4fd37f':'#ffd338'):'#e5def7',2.5)}
  const gl=new Path2D();gl.moveTo(x-s*.56,y);gl.lineTo(x-s*.56,y-s*.7);gl.bezierCurveTo(x-s*.56,y-s*1.45,x+s*.56,y-s*1.45,x+s*.56,y-s*.7);gl.lineTo(x+s*.56,y);gl.closePath();c.fillStyle=rd?'#fff3b8':busy?'#ffe3ee':'#e8fbff';c.fill(gl);c.save();c.clip(gl);
  if(E){if(rd){c.save();c.translate(x,y-s*.5);c.rotate(t*.6);c.fillStyle='#ffffffcc';for(let k=0;k<8;k++){c.beginPath();c.moveTo(0,0);c.arc(0,0,s*1.5,k*.785,k*.785+.39);c.fill()}c.restore()}for(let k=0;k<10;k++){const q=(t*(.3+k%4*.08)+k*.13)%1;c.fillStyle=k%2?'#ff9bd6':'#ffd338';c.beginPath();c.arc(x+Math.sin(k*4.7+t)*s*.45,y-q*s*1.2,3+k%3,0,7);c.fill()}
   const h=rd?Math.abs(Math.sin(t*7))*s*.05:0;const pa=G.SPECIES[E.par[0]],pb=G.SPECIES[E.par[1]],kid=G.SPECIES[E.sp],warm=rd?1:G.clamp(1-left()*1000/(E.end-E.start),0,1),o={r:Math.sin(t*(rd?14:2.4))*(rd?.09:.04)};
   // it starts as a mix of its parents. The shell pattern of the new model shows from halfway, its colours once it is ready
   G.drawEgg(c,x,y-s*.04-h,s*.86,rd?{sp:E.sp,...o,crack:.12}:{cols:[pa.colors[0],pb.colors[0],pa.colors[0]],type:warm>.5?kid.type:pa.type,rank:1,...o})}
  else{c.setLineDash([9,8]);c.strokeStyle='#b99ad0';c.lineWidth=4;c.beginPath();c.ellipse(x,y-s*.42,s*.3,s*.38,0,0,7);c.stroke();c.setLineDash([]);if(n>=2){const a=this.pick.map(u=>G.mon(u)).filter(Boolean).map(q=>G.sp(q));c.globalAlpha=.4+.25*Math.sin(t*4);G.drawEgg(c,x,y-s*.04,s*.8,{cols:[a[0].colors[0],a[1].colors[0],a[0].colors[0]],type:a[0].type,rank:1});c.globalAlpha=1}}
  c.restore();c.strokeStyle=INK;c.lineWidth=5;c.stroke(gl);c.strokeStyle='#fff';c.lineWidth=s*.05;c.lineCap='round';c.beginPath();c.moveTo(x-s*.42,y-s*.3);c.lineTo(x-s*.42,y-s*.72);c.stroke();
  // heart lamp on top
  const hy=y-s*1.33,k=1+Math.sin(t*(E?6:2))*.08;c.save();c.translate(x,hy);c.scale(k*s/120,k*s/120);c.beginPath();c.moveTo(0,16);c.bezierCurveTo(-34,-8,-18,-32,0,-14);c.bezierCurveTo(18,-32,34,-8,0,16);c.closePath();paint(c,E?'#ff4b7d':'#ffb3cb',6);c.restore()},
 drawPod(c,i,sp,m,t){const{x,y,h}=this.pod(i),w=h*.46;c.fillStyle='rgba(31,17,71,.2)';c.beginPath();c.ellipse(x,y+3,w*1.1,h*.1,0,0,7);c.fill();c.beginPath();c.ellipse(x,y,w,h*.13,0,0,7);paint(c,sp?'#ff62b0':'#e5c6de',4.5);c.beginPath();c.ellipse(x,y-h*.045,w*.78,h*.085,0,0,7);paint(c,'#fff',3);
  if(sp)G.drawMon(c,sp,x,y-h*.05,h*.74,{t:t+i*.7,flip:x<this.view().w/2,stage:m?.ver||0,pose:egg()?'cast':'idle'});
  else{c.fillStyle='#b99ad0';c.fillRect(x-3,y-h*.36,6,24);c.fillRect(x-12,y-h*.36+9,24,6)}}};
}
