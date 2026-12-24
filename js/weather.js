// Weather on the maps: rain with puddles that mirror you, fog, wind and storms. It changes every five minutes, for everyone on that map alike.
// Some models only come out in one kind of weather, and others visit from maps nearby. G.WX holds the kinds and their models
{
const {blob}=G.WORLD,INK=G.INK,TAU=Math.PI*2,{sin,cos,max,min,floor,hypot}=Math,SLOT=3e5,has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
// only = seen in no other weather. guests = may show up where they do not live
G.WX={
 rain:{name:'Rain',start:'It starts to rain. Sea models are out',only:['lfm','fishau','hailuo'],guests:['lfm','mochi','deepseek','fishau','cosmos','hailuo'],tint:'#a9b9e6'},
 fog:{name:'Fog',start:'Fog rolls in. Quiet models are out',only:['dinov','orpheus','janus'],guests:['phi','granite','kimi','dinov','lumina','arctic','solarup'],tint:'#dfe4f2'},
 wind:{name:'Wind',start:'The wind picks up. Flying models are out',only:['piper','bloomai','magpie'],guests:['piper','mistral','photon','magpie','auradg','aurora'],tint:'#ffffff'},
 storm:{name:'Storm',start:'A storm breaks. Loud models are out',only:['muzero','luray','novaam'],guests:['flash','grok','stepf','sonicc','luray','novaam'],tint:'#7f86bf'}};
const SKY={town:['rain','fog','wind'],meadow:['rain','wind','fog','wind'],coast:['rain','storm','wind'],canyon:['wind','fog','storm'],peaks:['wind','fog'],void:['storm','fog'],isles:['wind','rain','storm'],gallery:['rain','fog'],dream:['fog','wind'],echo:['wind','rain','fog'],stage:['storm','wind'],studio:['rain','storm','wind'],reel:['rain','fog'],foundry:['storm','fog'],core:['storm','fog']};
const ONLY={};for(const k in G.WX)for(const s of G.WX[k].only)ONLY[s]=k;G.weatherOnly=s=>ONLY[s]||null;
// what the sky does on a map now
G.skyForce=null;
G.weatherAt=z=>{const n=Date.now(),s=floor(n/SLOT),left=((s+1)*SLOT-n)/1000;if(G.skyForce)return{k:G.skyForce,left};if(!has(SKY,z)||G.S.mission<1)return{k:'clear',left};const r=G.seeded(G.hash(z+s)),q=r();return{k:q<.45?'clear':SKY[z][r()*SKY[z].length|0],left}};
// ---- who is out ----
const rank=s=>G.EFFORT[G.SPECIES[s].effort].rank,wild0=G.wildNow;
G.wildNow=z=>{const l=wild0(z);if(!l.length)return l;const k=G.weatherAt(z).k,o=G.outbreak?.(),keep=s=>!ONLY[s]||ONLY[s]===k||o?.zone===z&&o.sp===s,out=l.filter(([s])=>keep(s)).map(([s,n])=>[s,ONLY[s]===k?n*3:n]);if(k==='clear')return out;
 const top=max(...G.ZONES[z].wild.map(q=>rank(q[0]))),sum=out.reduce((a,q)=>a+q[1],0),g=G.WX[k].guests.filter(s=>rank(s)<=top&&!G.hidden(s)&&!out.some(q=>q[0]===s));for(const s of g)out.push([s,max(1,Math.round(sum*.35/g.length))]);return out};
const names=(z,k)=>{const l=G.ZONES[z].wild||[],h=l.filter(q=>ONLY[q[0]]===k).map(q=>q[0]),top=l.length?max(...l.map(q=>rank(q[0]))):0;return[...h,...G.WX[k].guests.filter(s=>rank(s)<=top&&!h.includes(s))].slice(0,2).map(s=>G.SPECIES[s].name)};
const chips0=G.mapChips;G.mapChips=z=>{const k=G.weatherAt(z).k,n=k!=='clear'&&names(z,k);return chips0(z)+(n?.length?`<span class="chip" style="background:#bfe6ff">${G.WX[k].name}: ${n.join(', ')}</span>`:'')};
// the laptop says when to look for them
const lid=G.scenes.lid,det0=lid.detail;lid.detail=function(){const h=det0.call(this),k=ONLY[this.det];return k?h.replace('</p></div>\n  <div class="dr">',`</p><p><b>Weather</b> Only comes out in ${k==='storm'?'a storm':k}.</p></div>\n  <div class="dr">`):h};
// ================= the picture =================
let kind='clear',k=0,slow=.016,lite=false,bolt=null,next=5,puddles=null,pz=null,seen='';
let puff=null;const mist=()=>{if(!puff){puff=document.createElement('canvas');puff.width=puff.height=64;const q=puff.getContext('2d'),g=q.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(240,243,252,1)');g.addColorStop(.5,'rgba(240,243,252,.55)');g.addColorStop(1,'rgba(240,243,252,0)');q.fillStyle=g;q.fillRect(0,0,64,64)}return puff};
const wrap=(v,m)=>((v%m)+m)%m,wet=()=>kind==='rain'||kind==='storm';
function pools(Z){if(pz===Z)return puddles;pz=Z;puddles=[];const r=G.WORLD.rng(Z.d.seed*31+7);for(let i=0,n=0;i<900&&n<Math.round(Z.w*Z.h/210000);i++){const rx=30+r()*44,ry=rx*.46,x=100+r()*(Z.w-200),y=100+r()*(Z.h-200);if(!Z.free(x,y,rx+12)||Z.solids.some(s=>s.r?hypot(s.x-x,s.y-y)<s.r+rx+8:x>s.x-rx-6&&x<s.x+s.w+rx+6&&y>s.y-ry-6&&y<s.y+s.h+ry+22)||Z.lair&&hypot(Z.lair.x-x,(Z.lair.y-y)*1.4)<270||(Z.d.planks||[]).some(p=>x>p[0]-rx-12&&x<p[0]+p[2]+rx+12&&y>p[1]-ry-12&&y<p[1]+p[3]+ry+12)||puddles.some(p=>hypot(p.x-x,p.y-y)<150))continue;puddles.push({x,y,rx,ry,p:blob(x,y,rx,ry,i+1,.09,2.2),ph:r()*9});n++}return puddles}
G.wx={gust:0,get kind(){return kind},get k(){return k},lite:v=>{if(v!==undefined)lite=v;return lite},tag:()=>kind==='clear'||k<.3?'':', '+kind,
 // under everybody's feet: puddles and what they mirror
 ground(c,Z,vis,who){if(!wet()||k<.05)return;const t=G.t;for(const p of pools(Z)){if(!vis(p.x,p.y))continue;c.save();c.globalAlpha=k;c.fillStyle=kind==='storm'?'#6f7fc4':'#7fc3ee';c.fill(p.p);c.clip(p.p);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(p.x-p.rx,p.y-p.ry*.95,p.rx*2,p.ry*.42);
   if(!lite)for(const o of who){if(Math.abs(o.x-p.x)>p.rx+34||o.y<p.y-p.ry-72||o.y>p.y+p.ry)continue;c.save();c.globalAlpha=k*.62;c.translate(o.x+sin(t*3+p.ph)*1.5,o.y);c.scale(1,-1);o.draw(c);c.restore()}
   c.strokeStyle='#fff';c.lineWidth=2.5;for(let i=0;i<(lite?1:3);i++){const q=(t*(kind==='storm'?1.7:1.1)+p.ph+i*.37)%1,a=floor(t*1.1+p.ph+i*.37)*2.4+i*2;c.globalAlpha=k*(1-q)*.8;c.beginPath();c.ellipse(p.x+cos(a)*p.rx*.5,p.y+sin(a)*p.ry*.4,3+q*18,1.5+q*8,0,0,TAU);c.stroke()}c.restore();c.save();c.globalAlpha=k*.75;c.strokeStyle='rgba(31,17,71,.45)';c.lineWidth=2.5;c.stroke(p.p);c.restore()}},
 // over the whole picture. cx, cy = where the camera is, so drops belong to the map. m = strength
 air(c,W,H,cx,cy,m=1,Z){const v=k*m,t=G.reduced?0:G.t;if(v<.02||kind==='clear')return;c.save();
  if(wet()){c.globalCompositeOperation='multiply';c.globalAlpha=v*(kind==='storm'?.62:.42);c.fillStyle=G.WX[kind].tint;c.fillRect(-60,-60,W+120,H+120);c.globalCompositeOperation='source-over';
   const st=kind==='storm',n=(lite?.45:1)*W*H/(st?3000:4600),sl=st?.42:.16;for(const[f,a,l,w]of[[.75,.4,13,2],[1.15,.75,20,2.6]]){c.globalAlpha=v*a;c.strokeStyle=st?'#cfe0ff':'#e6f6ff';c.lineWidth=w;c.beginPath();for(let i=0;i<n/2;i++){const y=wrap(i*97.3+t*(st?1150:860)*f-cy*f,H+60)-30,x=wrap(i*173.9-t*(st?1150:860)*f*sl-cx*f,W+60)-30;c.moveTo(x,y);c.lineTo(x-l*sl,y+l)}c.stroke()}
   if(bolt&&!G.reduced){const q=bolt.l/.34;c.globalAlpha=(1-q)*(sin(q*40)>-.3?1:.3);for(const[w,col]of[[11,INK],[7,'#8ff0ff'],[3,'#fff']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(const[x,y]of bolt.p)c.lineTo(x*W,y*H);c.stroke()}}}
  if(kind==='fog'){c.globalAlpha=v*.26;c.fillStyle='#eef1fa';c.fillRect(-60,-60,W+120,H+120);c.globalAlpha=1;const n=lite?6:12;for(let i=0;i<n;i++){const f=.8+(i%3)*.18,x=wrap(i*311+t*(9+i%4*6)-cx*f,W+560)-280,y=wrap(i*187-cy*f+sin(t*.2+i)*30,H+360)-180;const r=170+i%3*40;c.globalAlpha=v*.5;c.drawImage(mist(),x-r*2.1,y-r*.72,r*4.2,r*1.44)}}
  if(kind==='wind'){const col=Z?.pal.mote||['#fff'],snow=Z?.id==='peaks';c.strokeStyle='#fff';c.lineCap='round';for(let i=0;i<(lite?7:15);i++){const q=(t*(.55+i%4*.12)+i*.271)%1,y=wrap(i*139-cy*.9+i*i*7,H+80)-40,x=wrap(i*431-cx*.9+q*W*1.3,W+400)-200,l=90+i%3*50;c.globalAlpha=v*.62*sin(q*Math.PI);c.lineWidth=2+i%2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.5,y-10+sin(t+i)*8,x+l,y);if(i%3===0)c.arc(x+l,y-11,11,1.57,-2.6,true);c.stroke()}
   for(let i=0;i<(lite?14:snow?90:34);i++){const x=wrap(i*211-cx+t*(230+i%5*46),W+60)-30,y=wrap(i*127-cy+sin(t*2.2+i)*34+t*24,H+60)-30;c.globalAlpha=v*.9;c.fillStyle=snow?'#fff':col[i%col.length];const s=snow?2+i%3:3+i%2*2;c.fillRect(x,y,s*(sin(t*7+i)>0?2:1.1),s)}}
  c.restore()}};
// a bolt of its own shape each time
const strike=()=>{let x=G.rand(.12,.88),y=-.03;const p=[];while(y<G.rand(.42,.6)){p.push([x,y]);x+=G.rand(-.06,.06);y+=G.rand(.05,.1)}bolt={p,l:0};if(!G.reduced)G.fx.flash('#dfe9ff',.42,.22);const me=G.scene;setTimeout(()=>{if(G.scene===me)G.sfx('thunder')},G.rand(150,600))};
const world=G.scenes.world,en0=world.enter,up0=world.update;
world.enter=function(a){pz=null;kind=G.weatherAt(a?.zone||G.S.zone).k;k=kind==='clear'?0:1;seen=(a?.zone||G.S.zone)+kind;next=G.rand(3,8);return en0.call(this,a)};
world.update=function(dt){up0.call(this,dt);if(G.scene!==world)return;const S=G.S,want=G.weatherAt(S.zone).k;slow+=(dt-slow)*.01;if(!lite&&slow>.029)lite=true; // a slow phone keeps the rain and drops the mirror
 if(kind!==want&&k>0)k=max(0,k-dt*.5);else{if(kind!==want){kind=want;if(kind!=='clear')next=G.rand(3,8)}if(kind!=='clear')k=min(1,k+dt*.4)}
 G.wx.gust=kind==='wind'||kind==='storm'?k:0;if(bolt&&(bolt.l+=dt)>.34)bolt=null;if(kind==='storm'&&k>.7&&(next-=dt)<0){next=G.rand(6,14);strike()}
 // it changed while you were standing here: some models go, others come
 const d=this.debug();if(seen!==S.zone+want&&!d.lock&&!G.busy&&!G.paused){seen=S.zone+want;const l=G.wildNow(S.zone);if(want==='clear')G.toast('The sky clears');else G.toast(G.WX[want].start);this.refresh();if(!l.length)return;
  const far=w=>hypot(w.x-d.hero.x,w.y-d.hero.y)>400&&!w.mon.gold&&!w.cove,out=d.wilds.filter(w=>far(w)&&ONLY[w.sp]&&ONLY[w.sp]!==want);if(want!=='clear')out.push(...d.wilds.filter(w=>far(w)&&!out.includes(w)).slice(0,max(0,5-out.length)));for(const w of out)d.wilds.splice(d.wilds.indexOf(w),1);
  const fresh=want==='clear'?l:l.filter(([s])=>ONLY[s]===want||G.WX[want].guests.includes(s)),bag=(fresh.length?fresh:l).flatMap(([s,n])=>Array(n).fill(s));for(let i=0;i<out.length;i++)d.spawnMon(G.pick(bag))}};
// the sound follows you into a battle and stops indoors
setInterval(()=>{const n=G.sceneName,out=G.S?.started&&!document.hidden&&(n==='world'||n==='battle'&&G.scenes.battle.outside?.());G.bed(out&&kind!=='clear'?kind:null,k*(n==='battle'?.5:1))},400);
}
