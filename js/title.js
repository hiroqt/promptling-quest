// Title, starter choice.
// The title plays the game by itself: models stroll in, the trainer types a prompt and the laptop catches them. Tap a model to catch that one.
{
let L,D=null,layAt=0,A=null;
const{sin,cos,min,max,abs,PI,ceil,floor}=Math,{P}=G.WORLD,INK=G.INK,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k;
const SAY=['Open your laptop.','Type the prompt.','Catch the model.'];
// ---- who comes along ----
const POOL={ground:[],air:[],water:[]},FIRST={ground:['flash','haiku','mini'],air:['fable','opus'],water:['deepseek','gpt']};
for(const s in G.SPECIES)if(G.SPECIES[s].effort!=='ultra'&&s!=='agi')POOL[G.mountOf(s)[0]].push(s);
let line={};
const next=way=>{const q=line[way]??=[...FIRST[way]];if(!q.length){const p=POOL[way].filter(s=>!A.crowd.some(m=>m.sp===s));for(let i=0;i<6;i++)q.push(p.splice(floor(Math.random()*p.length),1)[0])}return q.shift()};
const come=(way,wait=0)=>({way,sp:next(way),gold:A.n>0&&A.n%6===5,wait,t:0,k:0,st:'in',ph:Math.random()*9});
// ---- where things stand, in game units ----
// Upright screens: logo, scene, buttons from top to bottom. Wide ones: words on the left, scene on the right.
const lay=()=>{const now=performance.now();if(D&&now-layAt<400&&D.W===G.W&&D.H===G.H)return D;layAt=now;const W=G.W,H=G.H,z=G.scale,a=L.querySelector('.tthead').getBoundingClientRect(),b=L.querySelector('.tbtn').getBoundingClientRect(),tall=innerWidth<innerHeight*1.05;let s,gy,hx,vx,R=0,top;
 if(tall){top=a.bottom/z+6;gy=b.top/z-16;s=max(70,min(180,W*.35,(gy-top)*.46));hx=W*.27;vx=W*.73}
 else{R=max(a.right,b.right)/z+14;top=12;gy=H*.86;const say=L.querySelector('.tsay').getBoundingClientRect(),low=(gy-say.bottom/z-6)/1.36,beside=(W-say.right/z-14)*.4,q=(low>=beside?b.right:say.right)/z+14,free=W-q;s=max(70,min(H*.39,free*.4,low>=beside?low:1e9));hx=q+max(s*.5,free*.26);vx=min(W-s*.62,hx+max(s*1.2,free*.44))}
 const sea=gy-s*.72,hill=gy-s*.3;
 D={W,H,z,tall,s,gy,hx,vx,R,top,sea,hill,low:b.bottom/z};
 const t=L.querySelector('.tterm'),w=t.offsetWidth/z,h=t.offsetHeight/z,r=L.querySelector('.tsay').getBoundingClientRect(),u=t.offsetParent.getBoundingClientRect(),x1=u.right/z;let y=gy-s*1.34;
 if(!tall&&r.right/z+w+18>x1&&y>r.top/z&&y-h<r.bottom/z)y=r.top/z-8; // no room beside the tagline: go above it
 const y0=y-h;
 let edge=0;if(!tall)for(const e of L.querySelectorAll('.ttl h1,.tsay')){const r=e.getBoundingClientRect();if(r.bottom/z>y0-6&&r.top/z<y+6)edge=max(edge,r.right/z+10)} // the prompt window stays right of any words beside it. In the app the layer (u) is narrower than the screen: it stays clear of the camera
 t.style.left=min(x1-w/2-8,max(w/2+8,edge+w/2,(hx+vx)/2))*z-u.left+'px';t.style.top=y*z+'px';D.termY=y0;return D};
// the ones already caught: in a row behind the trainer, or in the gaps beside everyone on upright screens
const slot=(i,d)=>{if(d.tall){const s=min(62,d.s*.4);return{x:d.W*[.5,.92,.07][i],y:d.hill+s*[.42,.2,.2][i],s,n:3}}const y=min(d.H*.95,d.gy+22),s=min(84,(y-d.low-10)/1.3);return s<36?null:{x:d.hx-d.s*.62-s*.5-i*s*.98,y,s,n:max(0,floor((d.hx-d.s*.62-s*.5)/(s*.98)))}};
const spot=(m,d)=>{const e=G.ease.inout(min(1,m.k));
 if(m.way==='ground')return{x:mix(d.W+d.s*.7,d.vx,m.k),y:d.gy,s:d.s};
 const calm=G.reduced?0:1;
 if(m.way==='water')return{x:mix(d.W+d.s*.5,d.tall?d.W*.5:mix(d.hx,d.vx,.52),e)+calm*sin(m.t*.5)*d.s*.12,y:d.hill-d.s*.04+calm*sin(m.t*1.6)*3,s:d.s*.56};
 const s=d.tall?max(30,min(d.s*.6,(d.termY-d.top)/1.3)):d.s*.6,cx=d.tall?d.W*.5:mix(d.R,d.W,.6),rx=d.tall?d.W*.5-s*.62:max(0,min((d.W-d.R)*.3,d.W-cx-s*.85)),y0=d.tall?min(d.top+s*1.15,d.termY-4):s*1.12+6;
 return{x:mix(d.W+s,cx+calm*cos(m.t*.55)*rx,e),y:y0+calm*sin(m.t*1.1)*10,s,flip:calm&&m.k>=1&&sin(m.t*.55)<0}};
const lap=d=>[d.hx,d.gy-d.s*.3];
// ---- the little prompt window ----
let shown='';
const term=(a,b)=>{const h=a+'|'+b;if(h===shown||!L)return;shown=h;const t=L.querySelector('.tterm');t.children[0].firstElementChild.textContent=a;t.children[1].innerHTML=b;t.style.setProperty('--n',max(a.length,A.on?nm(A.on).length+7:0)+2);D=null};
const mark=i=>{if(A.mark===i)return;A.mark=i;L?.querySelectorAll('.tsay span').forEach((e,n)=>e.classList.toggle('on',n===i))};
const facts=m=>G.effChip(G.SPECIES[m.sp].effort)+G.typeChip(G.SPECIES[m.sp].type);
const nm=m=>(m.gold?'Golden ':'')+G.SPECIES[m.sp].name;
const hint=()=>term('',document.body.classList.contains('touch')||matchMedia('(pointer:coarse)').matches?'Tap a model to catch it':'Click a model to catch it');
const aim=(m,own)=>{A.on=m;A.own=own;A.st='type';A.t=0;A.c=0;mark(1);if(own){G.sfx('open');G.cry(m.sp,'happy')}};
const swap=m=>{const i=A.wild.indexOf(m);A.wild[i]=come(m.way,m.way==='ground'?.5:2.5+Math.random()*3);if(G.reduced)A.wild[i].k=1};
const caught=()=>{const d=lay(),m=A.on,[x,y]=lap(d),k=G.SPECIES[m.sp].colors;A.n++;A.st='done';A.t=0;A.crowd.push({sp:m.sp,gold:m.gold,t:G.t});swap(m);mark(2);term('Caught '+nm(m),A.n===1?'Yours will stay with you':`${A.n} caught so far`);
 G.fx.emit({x,y,n:26,shape:'star',spd:300,size:7,grav:420,life:.9,colors:['#ffd338','#ffffff',k[0],k[1]]});G.fx.ring(x,y,d.s*.6,'#fff',7,.4);if(A.own){G.sfx('caught');G.cry(m.sp,'happy')}};
G.scenes.title={
 enter(){G.music('title');const S=G.S,has=S.started,all=Object.keys(G.SPECIES).length;D=null;shown='';line={};
  A={wild:[],crowd:has?G.party().map(m=>({sp:m.sp,gold:m.gold,stage:m.ver,t:-9})):[],n:0,st:'idle',t:0,on:null,q:[],mark:-1};A.wild=[come('water',.2),come('air',.6),come('ground')];if(G.reduced)A.wild.forEach(m=>{m.k=1;m.wait=0});
  L=G.layer(`<div class="ttl"><div class="tthead"><h1><span>Promptling</span> <span>Quest</span></h1><p class="tsay">${SAY.map(s=>`<span>${s}</span>`).join(' ')}</p></div><div class="tbtn">${has?`<button class="btn hot tgo" data-a="go"><b>Continue</b><small>Level ${S.lvl}, ${G.ZONES[S.zone]?.name||'Bootstrap Town'}, ${Object.keys(S.caught).length} of ${all} models</small></button>`:`<button class="btn hot tgo" data-a="new"><b>Start game</b><small>${all} AI models are out there</small></button>`}<div>${has?'<button class="btn" data-a="new">New game</button>':''}<button class="btn" data-a="load">Load a code</button><button class="btn" data-a="mute">${S.muted?'Sound off':'Sound on'}</button></div></div><p class="tnote">Fan-made parody. Not affiliated with any AI company.</p></div><div class="tterm" aria-hidden="true"><p>&gt; <span></span><i></i></p><small></small></div>`);hint();mark(0);
  L.onclick=async e=>{const b=e.target.closest('[data-a]'),a=b?.dataset.a;if(!a)return;G.sfx('click');if(a==='go')G.go('world');if(a==='load')return G.loadSave();if(a==='mute'){G.setMute(!G.S.muted);b.textContent=G.S.muted?'Sound off':'Sound on'}if(a==='new'){if(G.S.started&&!await G.modal('<h2>Start over?</h2><p>This deletes your saved models and progress.</p>',[['Keep my save',0],['Delete and restart',1,'hot']]))return;const m=G.S.muted;G.wipe();G.S.muted=m;G.go('starter')}}},
 exit(){L=null},
 resize(){D=null},
 update(dt){if(!L)return;const d=lay();A.t+=dt;
  for(const m of A.wild){if(m.wait>0){m.wait-=dt;continue}if(m===A.on)continue;m.t+=dt;if(m.k<1)m.k=min(1,m.k+dt/(m.way==='ground'?2.1:2.8))}
  if(A.st==='idle'){const m=A.q.shift();if(m&&A.wild.includes(m))aim(m,true);else{const g=A.wild[2];if(!G.reduced&&g.k>=1&&A.t>2.2&&g.t>3.4)aim(A.n%4===3&&A.wild[1].k>=1?A.wild[1]:g,false)}}
  else if(A.st==='type'){const s='Catch '+nm(A.on),c=min(s.length,floor(A.t*(A.own?34:17)));if(c!==A.c){A.c=c;if(A.own)G.sfx('type')}term(s.slice(0,c),facts(A.on));if(c>=s.length&&A.t>s.length/(A.own?34:17)+.22){A.st='beam';A.t=0;if(A.own)G.sfx('suck')}}
  else if(A.st==='beam'){const q=spot(A.on,d),[x,y]=lap(d);if(Math.random()<dt*36)G.fx.emit({x:mix(q.x,x,A.t),y:mix(q.y-q.s*.45,y,A.t),n:1,shape:'glyph',spd:60,size:9,grav:-40,life:.6,colors:G.SPECIES[A.on.sp].colors});if(A.t>.75)caught()}
  else if(A.t>(A.own?.8:1.5)){A.st='idle';A.t=0;A.on=null;hint();mark(0)}},
 // tap a model, or the trainer
 tap(x,y){if(!L||G.paused)return;const d=lay(),hit=A.wild.filter(m=>m.wait<=0&&m!==A.on).map(m=>[m,spot(m,d)]).filter(([,q])=>abs(x-q.x)<q.s*.6&&y<q.y+q.s*.15&&y>q.y-q.s*1.25).sort((a,b)=>abs(a[1].x-x)-abs(b[1].x-x))[0];
  if(hit){const m=hit[0];if(A.st==='idle')return aim(m,true);if(!A.q.includes(m)){A.q=[m];G.sfx('click')}return}
  const n=A.crowd.findIndex(m=>m.at&&abs(x-m.at[0])<m.at[2]*.55&&y<m.at[1]+6&&y>m.at[1]-m.at[2]*1.2);if(n>=0){A.crowd[n].hop=G.t;G.sfx('pop');return G.cry(A.crowd[n].sp,'happy')}
  if(abs(x-d.hx)<d.s*.45&&y>d.gy-d.s*1.1&&y<d.gy+8){A.cheer=G.t;G.sfx('blip')}},
 draw(c){if(!L)return backdrop(c);const d=lay(),{W,H,s,gy,hx,sea,hill,tall}=d,t=G.t,calm=G.reduced;burst(c,tall?hx:(d.R+W)/2,sea);town(c,d);
  // the sea with whoever swims in it
  c.fillStyle='#1fb6dc';c.fillRect(0,sea,W,H-sea);c.fillStyle='#bdf3ff';for(let i=0;i<9;i++){const x=(i*173+(calm?0:t*14))%(W+60)-40;c.fillRect(x,sea+8+(i*7)%max(8,hill-sea-14),26+i%3*10,3)}
  wild(c,A.wild[0],d);
  c.fillStyle='#4fd37f';c.beginPath();c.moveTo(0,H);const up=x=>hill+sin(x*.011+1.2)*5;for(let x=0;x<=W+16;x+=16)c.lineTo(x,up(x));c.lineTo(W,H);c.fill();c.strokeStyle=INK;c.lineWidth=4;c.beginPath();for(let x=-8;x<=W+16;x+=16)c.lineTo(x,up(x));c.stroke();
  garden(c,d);
  // the path everyone walks on
  c.fillStyle='#ffe7ad';c.beginPath();c.ellipse(W/2,gy+2,W*.75,max(12,s*.1),0,0,TAU);c.fill();
  if(tall)crowd(c,d);wild(c,A.wild[1],d);if(!tall)crowd(c,d);
  if(A.st==='beam')beam(c,d);wild(c,A.wild[2],d);
  const cheer=A.st==='done'||t-A.cheer<.7,hop=cheer&&!calm?abs(sin(A.t*9))*s*.05:0;shade(c,hx,gy,s*.42);G.drawHero(c,hx,gy-hop,s,{t,pose:cheer&&A.st!=='type'?'cheer':'typing',dir:'down'});
  if(A.st==='beam')beamEnd(c,d)}};
const shade=(c,x,y,r)=>{c.fillStyle='rgba(31,17,71,.25)';c.beginPath();c.ellipse(x,y+2,r,r*.24,0,0,TAU);c.fill()};
// one model on its way in, waiting, or flying into the laptop
function wild(c,m,d){if(m.wait>0)return;const q=spot(m,d),calm=G.reduced,go=m.way==='ground'&&m.k<1;let{x,y,s}=q,rot=0;
 if(m===A.on&&A.st==='done')return;
 if(m===A.on&&A.st==='beam'){const k=min(1,A.t/.75),e=k*k,[lx,ly]=lap(d);x=mix(x,lx,e);y=mix(y,ly+s*.1,e)-sin(k*PI)*d.s*.35;s*=1-e*.86;rot=calm?0:e*-2.4}
 else if(m.way==='ground'){const hop=calm?0:go?abs(sin(m.t*9))*s*.09:m.t<2.7?abs(sin(m.t*7))*s*.05:0;shade(c,x,y,s*.4*(1-hop/s));y-=hop}
 c.save();if(m.way==='water'&&m!==A.on){c.beginPath();c.rect(0,0,d.W,d.hill+8);c.clip()}G.drawMon(c,m.sp,x,y,s,{t:G.t+m.ph,sticker:true,gold:m.gold,flip:q.flip,rot});c.restore()}
// the light from the laptop: chunky squares along the curve the model takes
function beam(c,d){const q=spot(A.on,d),[lx,ly]=lap(d),k=min(1,A.t/.3),y0=q.y-q.s*.5,cols=G.SPECIES[A.on.sp].colors;c.fillStyle='#fff6c4';c.globalAlpha=.55*k;c.beginPath();c.moveTo(lx-8,ly);c.lineTo(q.x-q.s*.1,y0-q.s*.5*k);c.lineTo(q.x+q.s*.1,y0+q.s*.5*k);c.lineTo(lx+8,ly+6);c.fill();c.globalAlpha=1;
 for(let i=0;i<14;i++){const e=(i/14+A.t*1.8)%1,x=mix(q.x,lx,e),y=mix(y0,ly,e)-sin(e*PI)*d.s*.28+sin(i*2.4)*d.s*.12*(1-e),z=max(4,9*(1-e*.5));c.fillStyle=INK;c.fillRect(x-z/2-2,y-z/2-2,z+4,z+4);c.fillStyle=i%3?cols[i%2]:'#ffffff';c.fillRect(x-z/2,y-z/2,z,z)}}
const beamEnd=(c,d)=>{const[x,y]=lap(d),r=8+abs(sin(A.t*20))*9;c.fillStyle='#fff';c.fillRect(x-r,y-3,r*2,6);c.fillRect(x-3,y-r,6,r*2)};
function crowd(c,d){const n=slot(0,d)?.n||0;while(A.crowd.length>max(1,n))A.crowd.shift();A.crowd.forEach((m,i)=>{const q=slot(i,d);if(!q||i>=n){m.at=null;return}const age=G.t-m.t,k=G.reduced?1:min(1,max(0,age/.3)),hop=G.reduced?0:age<1?abs(sin(age*9))*q.s*.16:G.t-m.hop<.7?abs(sin((G.t-m.hop)*9))*q.s*.3:0;m.at=[q.x,q.y,q.s];if(k<=0)return;shade(c,q.x,q.y,q.s*.36*k);G.drawMon(c,m.sp,q.x,q.y-hop,q.s,{t:G.t+i*1.3,sticker:true,gold:m.gold,stage:m.stage,flip:!d.tall||q.x<d.vx})})}
// ---- scenery ----
const put=(c,p,x,y,k)=>c.drawImage(p.cv,x-p.ax*k,y-p.ay*k,p.w*k,p.h*k);
// the town on the horizon. On wide screens it stays clear of the words
function town(c,d){const k=d.s/175,y=d.sea+5,l=d.tall?0:d.R,w=d.W-l;put(c,P.round(),l+w*.05,y,k*.55);put(c,P.center(),l+w*(d.tall?.2:.27),y,k*.42);put(c,P.tree(0),l+w*.45,y,k*.5);put(c,P.tower(),l+w*(d.tall?.8:.78),y,k*.4);put(c,P.tree(1),l+w*.96,y,k*.55)}
function garden(c,d){const k=d.s/175,y=d.gy;for(let i=0,x=18;x<d.W;i++,x+=62+i*37%44){const near=i%3===2,yy=near?min(d.H-6,y+30+i*13%26):d.hill+14+i*7%10;if(near&&d.tall)continue;put(c,i%4===1?P.flower(i%4):P[i%2?'flower':'grass'](i%3),x,yy,k*(near?1:.72))}}
function burst(c,x,y){const W=G.W,H=G.H;c.fillStyle='#ffd338';c.fillRect(0,0,W,H);c.save();c.translate(x,y);c.rotate(G.reduced?0:G.t*.04);c.fillStyle='#ffc21a';for(let i=0;i<14;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,W+H,i*.4488,i*.4488+.2244);c.fill()}c.restore()}
function backdrop(c){const W=G.W,H=G.H;burst(c,W*.62,H*.55);c.fillStyle='#1fb6dc';c.beginPath();c.moveTo(0,H*.8);for(let x=0;x<=W+20;x+=20)c.lineTo(x,H*.8+sin(x*.012+G.t*.8)*12);c.lineTo(W,H);c.lineTo(0,H);c.fill();c.fillStyle='#4fd37f';c.beginPath();c.moveTo(0,H*.9);for(let x=0;x<=W+20;x+=20)c.lineTo(x,H*.9+sin(x*.009+2)*14);c.lineTo(W,H);c.lineTo(0,H);c.fill()}
G.scenes.starter={
 enter(){this.i=1;L=G.layer(`<div class="stt"><h2>Choose your first model</h2><p>All three run on low effort. Stronger ones come later.</p></div><div class="panel stp"></div>`);this.show();L.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;G.sfx('click');const a=b.dataset.a;if(a==='pick'){if(G.S.started)return;const m=G.addMon(G.makeMon(G.STARTERS[this.i],5));G.S.started=true;G.sfx('caught');G.fx.emit({x:this.x(this.i),y:G.H*.5,n:60,shape:'star',spd:320,colors:G.sp(m).colors});await G.wait(.8);G.save();G.go('world',{intro:true})}else{this.i=+a;this.show()}}},
 x(i){return G.W/2+(i-1)*Math.min(250,G.W*.31)},
 show(){const s=G.SPECIES[G.STARTERS[this.i]];L.querySelector('.stp').innerHTML=`<div class="stn">${G.STARTERS.map((id,i)=>`<button class="btn ${i===this.i?'sun':''}" data-a="${i}">${G.SPECIES[id].name}</button>`).join('')}</div><div style="display:flex;gap:6px;flex-wrap:wrap">${G.typeChip(s.type)}${G.effChip(s.effort)}<span class="chip">${s.trait}</span></div><p><b>${s.name}</b> ${s.line}. Signature: ${G.SKILLS[s.skills[1]].name}. Ultimate: ${s.ult.name}.</p><button class="btn hot" data-a="pick">Take ${s.name}</button>`},
 tap(x){const i=G.clamp(Math.round((x-G.W/2)/Math.min(250,G.W*.31))+1,0,2);this.i=i;this.show();G.sfx('click')},
 update(){if(G.input.hit('left')){this.i=(this.i+2)%3;this.show();G.sfx('click')}if(G.input.hit('right')){this.i=(this.i+1)%3;this.show();G.sfx('click')}},
 draw(c){backdrop(c);G.STARTERS.forEach((id,i)=>{const on=i===this.i,x=this.x(i),y=G.H*.53,s=on?Math.min(170,G.W*.32):Math.min(110,G.W*.22);c.fillStyle='rgba(31,17,71,.25)';c.beginPath();c.ellipse(x,y+4,s*.45,s*.1,0,0,7);c.fill();G.drawMon(c,id,x,y-(on?Math.abs(Math.sin(G.t*4))*14:0),s,{t:G.t+i,sticker:true})})}};
const st=document.createElement('style');st.textContent=`.stt{position:absolute;top:5vh;left:16px;right:16px;text-align:center;font-weight:800}.stt h2{margin-bottom:14px;font-size:clamp(28px,5vw,46px)}.stp{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);width:min(560px,calc(100% - 24px));display:grid;gap:10px;pointer-events:auto}.stn{display:flex;gap:8px;flex-wrap:wrap}.stn .btn{flex:1;padding-inline:6px}`;document.head.append(st);
}
