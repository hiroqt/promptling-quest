// Engine: loop, scenes, input, save, stats, missions, particles, dialogs.
{
const $=s=>document.querySelector(s), cv=$('#cv');
// With a graphics chip the picture is drawn and finished there (see pixel.js). Without one, everything stays on the processor.
const gl=(()=>{try{return document.createElement('canvas').getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:true,powerPreference:'high-performance'})}catch(e){}})()||null;
const ctx=cv.getContext('2d',gl?{alpha:false}:{willReadFrequently:true});
Object.assign(G,{cv,ctx,gl,t:0,W:960,H:540,scale:1,scenes:{},scene:null,S:null,INK:'#1f1147',reduced:matchMedia('(prefers-reduced-motion:reduce)').matches});
G.clamp=(v,a,b)=>v<a?a:v>b?b:v; G.lerp=(a,b,t)=>a+(b-a)*t; G.rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a); G.pick=a=>a[Math.random()*a.length|0];
G.ease={out:t=>1-(1-t)**3,inout:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,elastic:t=>t===0||t===1?t:2**(-10*t)*Math.sin((t*10-.75)*2.094)+1,bounce:t=>{const n=7.56,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984}};
G.esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function size(){const vw=innerWidth||960,vh=innerHeight||540;G.scale=Math.min(vw/480,vh/540);G.W=vw/G.scale;G.H=vh/G.scale;G.pixSize();G.scene?.resize?.()}
addEventListener('resize',size);
// ---- tweens & timers (promise based) ----
let tw=[];
G.tween=(dur,fn,ease=G.ease.out)=>new Promise(r=>{tw.push({t:0,dur,fn,ease,r});fn(0)});
G.wait=s=>G.tween(s,()=>{});
G.clearTweens=()=>{tw=[]};
// ---- input ----
const keys={},hit={};const map={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',Enter:'a',' ':'a',e:'a',E:'a',Escape:'b',Shift:'run',m:'menu',M:'menu',h:'home',H:'home',p:'prof',P:'prof',n:'map',N:'map',r:'ride',R:'ride'};
const typing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
addEventListener('keydown',e=>{if(typing())return;const k=map[e.key];if(!k)return;if(k==='a'&&document.activeElement?.tagName==='BUTTON')return;if(!keys[k])hit[k]=1;keys[k]=1;if(/Arrow| /.test(e.key))e.preventDefault()});
addEventListener('keyup',e=>{const k=map[e.key];if(k)keys[k]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
G.input={stick:{x:0,y:0},down:k=>!!keys[k],hit:k=>!!hit[k],press:k=>{hit[k]=1},clear(){for(const k in hit)delete hit[k]},axis(){let x=(keys.right?1:0)-(keys.left?1:0)+G.input.stick.x,y=(keys.down?1:0)-(keys.up?1:0)+G.input.stick.y;const l=Math.hypot(x,y);return l>1?{x:x/l,y:y/l}:{x,y}}};
// pointer in logical coordinates; scenes may define tap(x,y)
cv.addEventListener('pointerdown',e=>{G.audioUnlock?.();if(!G.busy)G.scene?.tap?.(e.clientX/G.scale,e.clientY/G.scale)});
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('touch');G.audioUnlock?.()},true);
addEventListener('keydown',()=>G.audioUnlock?.(),true);
G.touchPad=layer=>{layer.insertAdjacentHTML('beforeend','<div id="pad"><i></i></div><button id="abtn" class="btn hot">Act</button>');const p=layer.querySelector('#pad'),k=p.firstChild,mv=e=>{const r=p.getBoundingClientRect();const R=r.width/2;let x=(e.clientX-r.left-R)/(R*.75),y=(e.clientY-r.top-R)/(R*.75);const l=Math.max(1,Math.hypot(x,y));G.input.stick={x:x/l,y:y/l};k.style.transform=`translate(${x/l*R*.6}px,${y/l*R*.6}px)`},up=()=>{G.input.stick={x:0,y:0};k.style.transform=''};p.onpointerdown=e=>{p.setPointerCapture(e.pointerId);mv(e)};p.onpointermove=e=>{if(p.hasPointerCapture(e.pointerId))mv(e)};p.onpointerup=p.onpointercancel=up;layer.querySelector('#abtn').onpointerdown=()=>G.input.press('a')};
// ---- particles / juice ----
let ps=[],pop=[],rings=[],waves=[],shake=0,flash=null,stop=0;
G.fx={
 // {x,y,n,color|colors,spd,ang,spread,life,size,grav,drag,shape:'dot|star|square|spark|petal|glyph|ring',floor,spin,text}
 emit(o){const n=Math.min(o.n||8,G.reduced?6:90);for(let i=0;i<n&&ps.length<700;i++){const a=(o.ang??0)+(Math.random()-.5)*(o.spread??6.283),v=(o.spd??120)*(.35+Math.random()*.85);ps.push({x:o.x+G.rand(-1,1)*(o.jx||0),y:o.y+G.rand(-1,1)*(o.jy||0),vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.grav??260,dr:o.drag??1.2,l:0,L:(o.life??.7)*(.6+Math.random()*.7),s:(o.size??6)*(.5+Math.random()*.8),c:o.colors?G.pick(o.colors):o.color||'#fff',sh:o.shape||'dot',f:o.floor,r:Math.random()*6,w:G.rand(-8,8)*(o.spin??1),ad:o.add,tx:o.text?G.pick([].concat(o.text)):'01{}<>/*'[Math.random()*8|0]})}},
 text(x,y,s,color='#fff',size=26){pop.push({x,y,s,c:color,z:size,l:0})},
 ring(x,y,r,color='#fff',w=8,life=.45){rings.push({x,y,r,c:color,w,l:0,L:life})},
 // a shockwave: bends the finished picture as it spreads. amp = push in logical px
 wave(x,y,r,amp=14,life=.5){if(!G.reduced&&waves.length<4)waves.push({x,y,r,amp,l:0,L:life})},
 shake(n){if(!G.reduced)shake=Math.max(shake,n)},flash(color='#fff',a=.8,d=.25){flash={c:color,a:G.reduced?a*.3:a,d,l:0}},stop(s){stop=Math.max(stop,s)},
 clear(){ps=[];pop=[];rings=[];waves=[];shake=0;flash=null},
 draw(c){for(const p of ps){const k=1-p.l/p.L,s=p.s*(k<.4?k/.4:1);c.fillStyle=p.c;c.save();c.translate(p.x,p.y);
   if(p.ad)c.globalCompositeOperation='lighter';
   if(p.sh==='glow'){G.glow(c,0,0,s*3.2,p.c,Math.min(1,k*1.4))}
   else if(p.sh==='smoke'){const z=p.s*(1+(1-k)*2.2);c.globalAlpha=k*.55;const u=2/G.px;c.globalAlpha=1;for(let i=0;i<7;i++){const a=p.r+i*2.4,r=z*(.25+.13*i),w=Math.max(u,z*(k>.25?1:.5)*(1-i*.08)*Math.min(1,k*1.6));c.fillRect(Math.cos(a)*r-w/2,Math.sin(a)*r*.7-w/2,w,w)}}
   else if(p.sh==='shard'){c.rotate(p.r);c.beginPath();c.moveTo(-s*1.4,s*.6);c.lineTo(s*.2,-s*1.5);c.lineTo(s*1.3,s*.8);c.closePath();c.strokeStyle=G.INK;c.lineWidth=s*.55;c.lineJoin='round';c.stroke();c.fill()}
   else if(p.sh==='streak'){c.rotate(Math.atan2(p.vy,p.vx));const l=Math.min(70,Math.hypot(p.vx,p.vy)*.09)+s;c.beginPath();c.moveTo(-l,0);c.lineTo(0,-s*.5);c.lineTo(l*.25,0);c.lineTo(0,s*.5);c.fill()}
   else if(p.sh==='dot')c.fillRect(-s,-s,s*2,s*2);
   else if(p.sh==='square'){c.fillRect(-s,-s,s*2,s*2)}
   else if(p.sh==='spark'){c.rotate(Math.atan2(p.vy,p.vx));c.fillRect(-s*2.2,-s*.3,s*4.4,s*.6)}
   else if(p.sh==='star'){const u=Math.max(1/G.px,s*.5),l=(p.l*9|0)%2?1:2;c.fillRect(-u/2,-u*(l+.5),u,u*(l*2+1));c.fillRect(-u*(l+.5),-u/2,u*(l*2+1),u)}
   else if(p.sh==='petal'){c.rotate(p.r);c.beginPath();c.ellipse(0,0,s*1.5,s*.7,0,0,7);c.fill()}
   else if(p.sh==='ring'){c.strokeStyle=p.c;c.lineWidth=s*.35;c.beginPath();c.arc(0,0,s,0,7);c.stroke()}
   else{c.rotate(p.r*.15);c.font=`700 ${s*3}px VT323,monospace`;c.textAlign='center';c.fillText(p.tx,0,s)}c.restore()}
  for(const r of rings){const k=G.ease.out(r.l/r.L);c.globalAlpha=1-r.l/r.L;c.strokeStyle=r.c;c.lineWidth=r.w*(1-k)+1;c.beginPath();c.arc(r.x,r.y,r.r*k,0,7);c.stroke();c.globalAlpha=1}
  if(waves.length){const m=c.getTransform();for(const w of waves){w.px=m.a*w.x+m.e;w.py=m.d*w.y+m.f;w.z=m.a}}
  for(const p of pop){const k=p.l,s=k<.15?G.ease.back(k/.15):1;c.save();c.translate(p.x,p.y-G.ease.out(Math.min(1,k/.9))*46);c.scale(s,s);c.globalAlpha=k>.7?1-(k-.7)/.4:1;c.font=`400 ${(p.z)*1.25}px 'Jersey 10',sans-serif`;c.textAlign='center';c.lineWidth=9;c.strokeStyle=G.INK;c.strokeText(p.s,0,0);c.fillStyle=p.c;c.fillText(p.s,0,0);c.restore()}},
 update(dt){ps=ps.filter(p=>{p.l+=dt;p.vy+=p.g*dt;const d=Math.exp(-p.dr*dt);p.vx*=d;p.vy*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.w*dt;if(p.f&&p.y>p.f&&p.vy>0){p.y=p.f;p.vy*=-.5;p.vx*=.7}return p.l<p.L});pop=pop.filter(p=>(p.l+=dt)<1.1);rings=rings.filter(r=>(r.l+=dt)<r.L);waves=waves.filter(w=>(w.l+=dt)<w.L);shake*=Math.exp(-7*dt);if(flash&&(flash.l+=dt)>flash.d)flash=null},
 count:()=>ps.length};
// Reads the canvas once and pushes pixels outward inside each wave's band, so sprites and scenery ripple on the pixel grid.
function bend(c){const W=c.canvas.width,H=c.canvas.height;for(const w of waves){if(!w.z)continue;const k=G.ease.out(w.l/w.L),R=w.r*w.z*k,b=Math.max(4,w.r*w.z*.24*(1-k*.4)),A=w.amp*w.z*(1-w.l/w.L),o=R+b,x0=Math.max(0,Math.floor(w.px-o)),y0=Math.max(0,Math.floor(w.py-o)),x1=Math.min(W,Math.ceil(w.px+o)),y1=Math.min(H,Math.ceil(w.py+o)),bw=x1-x0,bh=y1-y0;if(bw<2||bh<2||A<.5)continue;
 const im=c.getImageData(x0,y0,bw,bh),d=new Uint32Array(im.data.buffer),s=d.slice(),lo=Math.max(0,R-b)**2,hi=o*o;
 for(let y=0,i=0;y<bh;y++)for(let x=0;x<bw;x++,i++){const dx=x+x0-w.px,dy=y+y0-w.py,q=dx*dx+dy*dy;if(q<lo||q>hi||q<1)continue;const r=Math.sqrt(q),e=1-Math.abs(r-R)/b,p=A*e*e*(3-2*e)/r,u=Math.round(x-dx*p),v=Math.round(y-dy*p);if(u>=0&&v>=0&&u<bw&&v<bh)d[i]=s[v*bw+u]}
 c.putImageData(im,x0,y0)}}
// ---- scenes ----
const ui=$('#ui'),over=$('#over');
G.layer=html=>{ui.innerHTML='';const d=document.createElement('div');d.style.cssText='position:absolute;inset:0;pointer-events:none';d.innerHTML=html||'';ui.append(d);return d}; // children that need clicks: pointer-events:auto
let lid=0,trip=null,lastZone=null;G.busy=false;
for(const ev of['pointerdown','keydown'])addEventListener(ev,e=>{if(trip?.done&&!e.repeat)trip.k=1}); // skip the travel card
G.go=async(name,args={})=>{if(G.busy)return;G.busy=true;const z=name==='world'?args.zone||G.S.zone:null;trip=z&&lastZone&&z!==lastZone?G.tripFor(z):null;if(z)lastZone=z;G.sfx?.('lid');await G.tween(G.reduced?.01:.32,k=>lid=k,G.ease.inout);if(trip)await G.wait(.06);G.scene?.exit?.();ui.innerHTML='';over.innerHTML='';G.fx.clear();G.input.clear();G.sceneName=name;G.scene=G.scenes[name];if(trip){args.trip=true;ui.style.visibility=over.style.visibility='hidden'}try{G.scene.enter?.(args)}catch(e){console.error('enter',name,e)}if(trip)await new Promise(r=>trip.done=r);else await G.wait(.12);ui.style.visibility=over.style.visibility='';if(trip)trip.done=null;G.input.clear();G.busy=false;G.sfx?.('open');G.tween(G.reduced?.01:.38,k=>lid=1-k).then(()=>{if(!G.busy)trip=null})};
function drawLid(c){if(lid<=.001)return;G.pixMark();const half=G.H/2,h=half*lid+2;
 c.save();c.translate(0,h-half);if(trip)G.drawTripTop(c,trip,half);else{c.fillStyle='#d9ccff';c.fillRect(0,-30,G.W,half+30);c.fillStyle=G.INK;c.fillRect(13,13,G.W-26,half-33);c.fillStyle='#7a4dff';c.fillRect(18,18,G.W-36,half-43);c.translate(G.W/2,half*.48);c.fillStyle='#fff';c.beginPath();for(let i=0;i<8;i++){const q=i%2?16:44;c.lineTo(Math.cos(i*.7854+G.t)*q,Math.sin(i*.7854+G.t)*q)}c.closePath();c.fill()}c.restore();
 c.save();c.translate(0,G.H-h);if(trip)G.drawTripBottom(c,trip,half);else G.drawKeys(c,half);c.restore();
 c.fillStyle=G.INK;c.fillRect(0,h-6,G.W,6);c.fillRect(0,G.H-h,G.W,6)}
let last=0;
G.slow=1; // below 1 = slow motion, above 1 = a skipped scene running out fast
function step(dt){G.t+=dt*Math.min(1,G.slow);if(stop>0){stop-=dt;dt*=.05}else dt=Math.min(.05,dt*G.slow)
 for(const w of[...tw]){w.t+=dt;const k=Math.min(1,w.t/w.dur);w.fn(w.ease(k));if(k>=1){tw=tw.filter(x=>x!==w);w.r()}}
 if(trip?.done){const n=performance.now();trip.k+=Math.min(.3,(n-(trip.at||n))/1000)/1.7;trip.at=n;if(trip.k>=1)trip.done()}else if(G.scene&&!G.paused)G.scene.update?.(dt);G.fx.update(dt);for(const k in hit)delete hit[k]}
function render(){ctx.setTransform(G.px,0,0,G.px,0,0);ctx.save();if(shake>.3){const u=1/G.px,q=v=>Math.round(v/u)*u;ctx.translate(q(G.rand(-shake,shake)),q(G.rand(-shake,shake)))}if(lid<1)G.scene?.draw?.(ctx);if(!G.scene?.ownFx)G.fx.draw(ctx);ctx.restore();if(waves.length&&!G.pixWaves(waves))bend(ctx);if(flash){ctx.globalAlpha=flash.a*(1-flash.l/flash.d);ctx.fillStyle=flash.c;ctx.fillRect(0,0,G.W,G.H);ctx.globalAlpha=1}drawLid(ctx);G.pixFrame(ctx);G.pixText(lid)}
function loop(ts){if(G.asleep)return;const dt=Math.min(.05,(ts-last)/1000||0);last=ts;try{step(dt);render()}catch(e){if(G.lastErr!==e.message){G.lastErr=e.message;console.error(e)}}requestAnimationFrame(loop)}
G.debugStep=(sec=1)=>{for(let i=0;i<sec*30;i++)step(1/30);render()}; // tests: advance time when the tab is hidden
// ---- save ----
// BAK = the save as it was when the game last started. TAB = the browser tab that may write. Only one can, or two would overwrite each other
const KEY='promptling-quest-1',BAK=KEY+'-bak',TAB=KEY+'-tab',tab=crypto.getRandomValues(new Uint32Array(2)).join('-'),valid=s=>!!s&&s.v===1&&(!s.started||Array.isArray(s.mons)&&s.mons.length>0);
G.fresh=()=>({v:1,started:false,lvl:1,xp:0,tokens:150,credits:30,party:[],mons:[],seen:{},caught:{},items:{ctxS:2,patch:2},boosts:{xp:0,tokens:0,catch:0,train:0},laptop:1,mission:0,prog:0,zone:'town',pos:null,racks:[null,null,null],side:{},sideDone:{},track:null,lair:{},egg:null,flags:{},stats:{battles:0,wins:0,catches:0},muted:false,snd:{mus:80,sfx:80,voc:80,rum:1},gold:{},wear:null,closet:{},clock:0,tower:{best:0,run:null},uid:1});
const write=t=>{try{localStorage.setItem(KEY,t);return true}catch(e){return false}},drop=k=>{try{localStorage.removeItem(k)}catch(e){}};
// Returns false when nothing was stored. A full storage first gives up the backup, then the player is told
G.save=()=>{if(G.asleep)return false;try{const o=localStorage.getItem(TAB);if(o&&o!==tab){sleep();return false}}catch(e){}const t=JSON.stringify(G.S);let ok=write(t);if(!ok){drop(BAK);ok=write(t)}unsaved(!ok);return ok};
function unsaved(bad){const o=$('#nosave');if(!bad)return void o?.remove();if(o||!G.S.started)return;const d=document.createElement('div');d.id='nosave';d.className='panel';d.setAttribute('role','alert');d.innerHTML='<b>Your game is not being saved.</b><span>This browser has no room or does not allow it.</span><button class="btn hot">Copy save code</button>';d.querySelector('button').onclick=()=>G.copySave();document.body.append(d)}
// Another tab has taken over. This one stops for good, so it cannot write an older game over the newer one
function sleep(){if(G.asleep)return;G.asleep=true;G.setMute?.(true);G.net?.close?.();const d=document.createElement('div');d.className='modalwrap asleep';d.innerHTML='<div class="panel modal" role="alertdialog" aria-modal="true" aria-label="Open in another tab"><h2>Open in another tab</h2><p>You are playing Promptling Quest in another tab. Only one at a time can save.</p><div><button class="btn hot">Play here instead</button></div></div>';const b=d.querySelector('button');b.onclick=()=>location.reload();document.body.append(d);b.focus()}
addEventListener('storage',e=>{if(e.key===TAB&&e.newValue&&e.newValue!==tab)sleep()});
// leaving the page or the app must not cost the seconds since the last save
const leaving=()=>{if(G.S?.started)G.save()};addEventListener('pagehide',leaving);document.addEventListener('visibilitychange',()=>{if(document.hidden)leaving()});
const read=k=>{try{const t=localStorage.getItem(k),s=JSON.parse(t);return valid(s)?[s,t]:null}catch(e){return null}};
G.load=()=>{let r=read(KEY);if(r){if(r[0].started)try{localStorage.setItem(BAK,r[1])}catch(e){}}else{r=read(BAK);G.restored=!!r}return r?Object.assign(G.fresh(),r[0]):null};
G.wipe=()=>{drop(KEY);drop(BAK);G.S=G.fresh()};
// ---- creatures ----
G.makeMon=(sp,lvl=5,ver=0)=>{const m={uid:0,sp,lvl,xp:0,ver,train:{hp:0,atk:0,def:0,spd:0,ctx:0},ranks:{},hp:0};m.hp=G.stats(m).hp;return m};
G.sp=m=>G.SPECIES[m.sp||m];
G.stats=m=>{const b=G.sp(m).base,v=G.VERS[m.ver].mul*(1+(m.gene||0)),L=m.lvl,o={};o.hp=Math.floor((b.hp*2*L/50+L+22)*v*(m.hpx||1)*(1+.06*m.train.hp));for(const k of['atk','def','spd'])o[k]=Math.floor((b[k]*1.3*L/50+8)*v*(1+.06*m.train[k]));o.ctx=Math.floor(b.ctx*(1+.1*m.train.ctx));return o};
G.skillsOf=m=>{const s=G.sp(m).skills;return s.slice(0,m.ver>0?4:3).map(id=>({id,...G.SKILLS[id],...(m.uid&&G.badge('reel')?{cost:Math.ceil(G.SKILLS[id].cost*.85)}:0),rank:m.ranks[id]||1}))};
G.ultOf=m=>({id:'ult',...G.sp(m).ult,rank:m.ranks.ult||1});
G.eff=(a,b)=>G.TYPES[a].beats===b?1.4:G.TYPES[b].beats===a?.72:1;
G.calcDmg=(att,def,sk,o={})=>{const A=G.stats(att),D=G.stats(def),eff=G.eff(sk.type,G.sp(def).type),crit=Math.random()<(o.crit??.08)*(att.uid&&G.badge('void')?2:1),stab=sk.type===G.sp(att).type?1.2:1;const d=((att.lvl*.4+2)*sk.pow*(A.atk*(o.atkMul||1))/D.def/66+2.4)*eff*stab*(crit?att.uid&&G.badge('studio')?1.8:1.5:1)*(att.uid&&G.badge('core')?1.1:1)*(1+.12*((sk.rank||1)-1))*G.rand(.9,1.05);return{dmg:Math.max(1,Math.round(d)),eff,crit}};
G.CAP=100;G.TCAP=60; // top level for models and for the trainer
G.xpNeed=l=>Math.floor(l<=50?16+l*l*2.6:6516*l/50);
G.gainXP=(m,x)=>{let ups=0;m.xp+=Math.round(x);while(m.lvl<G.CAP&&m.xp>=G.xpNeed(m.lvl)){m.xp-=G.xpNeed(m.lvl);const a=G.stats(m).hp;m.lvl++;m.hp+=G.stats(m).hp-a;ups++}return ups};
G.trainerNeed=l=>60+l*45;
G.gainTrainerXP=x=>{const S=G.S;let ups=0;S.xp+=Math.round(x);while(S.xp>=G.trainerNeed(S.lvl)&&S.lvl<G.TCAP){S.xp-=G.trainerNeed(S.lvl);S.lvl++;ups++}if(ups){G.sfx?.('level');const e=Object.values(G.EFFORT).find(e=>e.need<=S.lvl&&e.need>S.lvl-ups&&e.need>1);G.toast(`Trainer level ${S.lvl}`+(e?`. You can now catch ${e.name.toLowerCase()} models`:''),'good');S.party.forEach(u=>G.gainXP(G.mon(u),0))}return ups};
G.mon=uid=>G.S.mons.find(m=>m.uid===uid);
G.party=()=>G.S.party.map(G.mon).filter(Boolean);
G.canCatch=sp=>G.S.lvl>=G.EFFORT[G.SPECIES[sp].effort].need;
G.healAll=()=>G.S.mons.forEach(m=>m.hp=G.stats(m).hp);
G.addMon=m=>{const S=G.S;m.uid=S.uid++;if(G.badge('foundry')){m.gene=Math.min(.45,Math.round(((m.gene||0)+.06)*100)/100);m.hp=G.stats(m).hp}S.mons.push(m);if(S.party.length<4)S.party.push(m.uid);S.seen[m.sp]=1;S.caught[m.sp]=(S.caught[m.sp]||0)+1;if(m.gold)S.gold[m.sp]=(S.gold[m.sp]||0)+1;return m};
G.GOLD=1/60; // chance that a wild model is golden
G.nameOf=m=>(m.gold?'Golden ':'')+G.sp(m).name;
G.LAPTOP=[0,1,1.25,1.6];
// perf: 0..1 from typing (accuracy*.65 + speed*.35)
G.catchChance=({sp,hpFrac,perf,boost})=>G.clamp(G.EFFORT[G.SPECIES[sp].effort].base*(1+(1-hpFrac)*.9)*(.35+.95*perf)*G.LAPTOP[G.S.laptop]*(boost?2:1)*(G.badge('peaks')?1.15:1),.02,.98);
// ---- missions ----
// call G.event('catch',{sp}) 'win' 'boss'{id} 'train' 'buy' 'version'
G.mission=()=>G.MISSIONS[G.S.mission];
G.zoneOpen=z=>G.S.mission>=G.ZONES[z].need;
G.event=(type,d={})=>{const S=G.S,m=G.mission();if(type==='boss')S.flags['beat_'+d.id]=1;G.sideEvent(type,d);if(!m){G.save();return}let ok=false;
 if(m.goal===type&&(!m.id||m.id===d.id)&&(!m.at||m.at===S.zone)&&(!m.who||m.who===d.name)&&(m.goal!=='chest'||m.zone===d.zone)&&(!m.ok||m.ok(d)))ok=true;
 if(type==='catch'&&m.goal==='catchCat'&&G.SPECIES[d.sp].cat===m.cat&&(!m.at||m.at===S.zone))ok=true;
 if(type==='catch'&&m.goal==='catchEffort'&&G.EFFORT[G.SPECIES[d.sp].effort].rank>=G.EFFORT[m.effort].rank)ok=true;
 if(type==='catch'&&m.goal==='catchSp'&&d.sp===m.sp)ok=true;
 if(ok){S.prog++;if(S.prog>=m.n)G.missionDone(m)}G.scene?.refresh?.();G.save()};
G.missionDone=m=>{const S=G.S;S.mission++;S.prog=0;const r=m.r;S.tokens+=r.tokens||0;S.credits+=r.credits||0;for(const i in r.items||{})S.items[i]=(S.items[i]||0)+r.items[i];(G.pendingRewards??=[]).push(m);
 // goals already satisfied by earlier play complete at once
 const n=G.mission();if(n?.goal==='boss'&&S.flags['beat_'+n.id])G.missionDone(n);if(n?.goal==='catchSp'&&S.caught[n.sp])G.missionDone(n);if(n?.goal==='version'&&S.mons.some(x=>x.ver>0))G.missionDone(n);
 if(n?.goal==='chest'){S.prog=Object.keys(S.flags).filter(k=>k.startsWith('chest_'+n.zone)).length;if(S.prog>=n.n)G.missionDone(n)}};
// the world scene calls this when it is safe to celebrate
G.showRewards=async()=>{while(G.pendingRewards?.length){const m=G.pendingRewards.shift(),r=m.r;G.sfx?.('mission');G.fx.emit({x:G.W/2,y:G.H*.3,n:80,spd:420,life:1.6,size:7,shape:'square',grav:420,colors:['#ff4b7d','#ffd338','#1fb6dc','#4fd37f','#7a4dff']});
 const list=G.rewardList(r);
 const nx=G.mission();await G.modal(`<h2>Mission complete</h2><p style="font-weight:800;font-size:19px">${m.name}</p><div style="display:flex;flex-wrap:wrap;gap:8px">${list.map(x=>`<span class="chip" style="background:var(--sun)">${x}</span>`).join('')}</div>${nx?`<p><b>Next: ${nx.name}.</b> ${nx.text}</p>`:'<p>You finished all five parts. The world is still full of models.</p>'}`,[['Continue',1,'hot']]);G.gainTrainerXP(r.xp||0);const i=G.MISSIONS.indexOf(m)+1;if(i%G.PART===0)await G.partCard(i/G.PART)}G.save()};
// ---- dom helpers ----
G.toast=(s,cls='')=>{if(G.held)return void G.held.push([s,cls]);const d=document.createElement('div');d.className='toast '+cls;d.textContent=s;$('#toasts').append(d);while($('#toasts').children.length>3)$('#toasts').firstChild.remove();setTimeout(()=>d.remove(),2600)};
G.modal=(html,btns=[['OK',1,'hot']])=>new Promise(r=>{G.paused=true;const w=document.createElement('div');w.className='modalwrap';w.innerHTML=`<div class="panel modal" role="dialog" aria-modal="true">${html}<div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap">${btns.map((b,i)=>`<button class="btn ${b[2]||''}" data-i="${i}">${b[0]}</button>`).join('')}</div></div>`;over.append(w);w.querySelector('[data-i="0"]')?.focus();w.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;G.sfx?.('click');w.remove();G.paused=false;G.input.clear();r(btns[b.dataset.i][1])}});
// lines: [[speaker,text],...]; choices optional on last line
G.talk=(lines,choices)=>new Promise(r=>{G.paused=true;let i=0,n=0,iv;const d=document.createElement('div');d.className='panel dlg';over.append(d);
 const end=v=>{clearInterval(iv);removeEventListener('keydown',kd,true);d.remove();G.paused=false;G.input.clear();r(v)};
 const show=()=>{const[w,s]=lines[i];n=0;d.innerHTML=`<b></b><p></p><div class="row"></div>`;d.children[0].textContent=w;clearInterval(iv);iv=setInterval(()=>{n+=2;d.children[1].textContent=s.slice(0,n);if(n%6===0)G.sfx?.('blip');if(n>=s.length){clearInterval(iv);done()}},28)};
 const done=()=>{n=1e9;d.children[1].textContent=lines[i][1];if(i===lines.length-1&&choices&&!d.children[2].children.length){d.children[2].innerHTML=choices.map((c,j)=>`<button class="btn ${c[2]||''}" data-j="${j}">${c[0]}</button>`).join('');d.querySelector('button').focus()}};
 const next=()=>{if(n<lines[i][1].length){clearInterval(iv);done();return}if(i<lines.length-1){i++;show()}else if(!choices)end()};
 const kd=e=>{if(['Enter',' ','e','E'].includes(e.key)&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();e.stopPropagation();next()}};
 addEventListener('keydown',kd,true);d.onclick=e=>{const b=e.target.closest('[data-j]');if(b){G.sfx?.('click');end(choices[b.dataset.j][1])}else next()};document.activeElement?.blur?.();show()});
G.effChip=e=>`<span class="chip eff-${e}">${G.EFFORT[e].name}</span>`;
G.typeChip=t=>`<span class="chip" style="background:${G.TYPES[t].color}">${G.TYPES[t].name}</span>`;
// ---- art fallbacks (sprites.js replaces these) ----
G.drawMon=(c,sp,x,y,s,o={})=>{const k=G.SPECIES[sp].colors;c.fillStyle=o.sil||k[0];c.strokeStyle=G.INK;c.lineWidth=s*.05;c.beginPath();c.arc(x,y-s*.45+Math.sin((o.t??G.t)*4)*s*.03,s*.42,0,7);c.fill();c.stroke()};
G.drawHero=(c,x,y,s,o={})=>{c.fillStyle='#ff4b7d';c.strokeStyle=G.INK;c.lineWidth=3;c.beginPath();c.roundRect(x-s*.2,y-s,s*.4,s,8);c.fill();c.stroke()};
G.drawNPC=(c,kind,x,y,s,o={})=>G.drawHero(c,x,y,s,o);
G.drawLaptop=(c,x,y,s,o={})=>{c.fillStyle='#d9ccff';c.strokeStyle=G.INK;c.lineWidth=3;c.beginPath();c.roundRect(x-s/2,y-s*.7,s,s*.7,6);c.fill();c.stroke()};
G.monCanvas=(sp,size=96,o={})=>{const c=document.createElement('canvas'),n=Math.round(size/2);c.width=c.height=n;c.style.width=c.style.height=size+'px';const x=c.getContext('2d',{willReadFrequently:true});x.scale(n/size,n/size);G.drawMon(x,sp,size/2,size*.93,size*.8,{t:0,...o});return c};
// ---- boot ----
// js/boot.js draws the startup screen; the steps here are the last third of its bar
G.boot=async()=>{const B=window.Boot;try{size();try{localStorage.setItem(TAB,tab)}catch(e){}G.S=G.load()||G.fresh();window.claude?.hot?.snapshot?.(()=>{G.save();return{}});
 B.set(.68,'Fitting the fonts');await Promise.race([document.fonts?.ready,new Promise(r=>setTimeout(r,3000))]);
 const own=G.S.started?G.party().map(m=>m.sp):[],ids=[...new Set([...own,...G.STARTERS,'fable','opus'])].slice(0,5);await B.cast(ids.map(i=>[i,G.SPECIES[i].name]));
 B.set(.95,'Building the map');await B.frame();if(G.S.started)G.scenes.world.warm();
 await B.finish(()=>{requestAnimationFrame(loop);G.sceneName='title';G.scene=G.scenes.title;G.scene.enter({});if(G.restored)G.modal('<h2>Your save was damaged</h2><p>This is the copy from the last time you started the game. A little progress may be missing.</p>')});setInterval(()=>{if(G.S.started)G.save()},8000)}catch(e){console.error(e);B.fail()}};
}
