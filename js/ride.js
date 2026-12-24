// Riding: the first model of your party carries you, the way its body would. Ground models run and break boulders, winged ones fly, sea models swim. Six maps have a corner you can only ride to
{
const W0=G.WORLD,{DEF,P,SH,ink,box,ball,poly,spr,blob,rect}=W0,INK=G.INK,TAU=Math.PI*2,{sin,cos,max,min,hypot}=Math;
// way: ground, air or water. gait: how it moves. Then size, the seat (height, how far back; parts of the size), 1 = the rider sits in front of the body, not behind it, and how deep it sinks
const BODY={quad:['ground','run',100,.5,.14,1],biped:['ground','walk',102,.48,.34],round:['ground','hop',100,.52,.38],plant:['ground','hop',100,.48,.32],frog:['ground','hop',104,.52,.1,1],
 golem:['ground','stomp',108,.6,.34],shell:['ground','plod',104,.55,.16,1],serpent:['ground','slither',104,.27,.2,1],crab:['ground','scuttle',104,.56,.06],bug:['ground','scuttle',104,.52,.24,1],
 bird:['air','flap',100,.5,.14,1],moth:['air','flutter',104,.44,.2,1],ghost:['air','hover',102,.52,.4],clip:['air','hover',104,.5,.36],
 fish:['water','swim',102,.7,.03,1,.2],manta:['water','swim',112,.46,.12,1,.12],jelly:['water','swim',104,.78,0,1,.34],drop:['water','swim',96,.5,.24,1,.2]};
// the hand-drawn models, and kits whose picture says something else than their body
const OWN={haiku:['ground','hop',96,.5,.4],mini:['ground','scuttle',104,.66,.18,1],flash:['ground','run',98,.44,.16,1],phi:['air','flap',100,.52,.2,1],gemma:['water','swim',104,.46,.2,1,.14],sonnet:['ground','run',104,.44,.14,1],llama:['ground','run',98,.6,.24,1],mistral:['ground','run',104,.46,.16,1],
 qwen:['ground','plod',106,.56,.16,1],deepseek:['water','swim',112,.76,.02,0,.2],grok:['air','flap',104,.42,.22,1],pro:['ground','slither',104,.3,.12,1],gpt:['water','swim',106,.74,.02,1,.24],kimi:['ground','hop',100,.48,.38],opus:['air','flap',108,.42,.2,1],think:['water','swim',106,.76,.04,1,.3],
 fable:['air','flap',108,.4,.18,1],olmo:['ground','hop',100,.3,.36],falcon:['air','flap',104,.5,.2,1],nemo:['ground','plod',106,.5,.16,1],codex:['ground','scuttle',106,.4,.2,1],heavy:['ground','stomp',108,.56,.24,1],veo:['ground','walk',104,.42,.2,1],behemoth:['ground','stomp',116,.58,.14,1],
 rone:['water','swim',106,.62,.26,1,.24],qmax:['ground','run',108,.42,.28,1],mythos:['air','flap',108,.42,.12,1],agi:['air','hover',104,.74,.04,1],
 hailuo:['water','swim',104,.52,.16,1,.2],mspeech:['water','swim',104,.52,.16,1,.2],riverflow:['water','swim',104,.3,.2,1,.1],firefly:['air','flutter',104,.5,.24,1],musicgen:['air','flutter',104,.5,.24,1],grokcode:['air','flutter',104,.5,.24,1],gptimg:['air','flap',104,.42,.27,1],omni:['air','flap',104,.42,.27,1],sora:['air','hover',106,.27,.2,1],sonarp:['air','flap',100,.42,.32,1],alpaca:['ground','run',104,.52,.2,1]};
const kitOf=sp=>(G.SPECIES[sp].kit||'').split(' '),known={};
G.mountOf=sp=>known[sp]??=OWN[sp]||(()=>{const k=kitOf(sp),b=BODY[k[0]]||BODY.biped;if(k[0]!=='quad')return b;const q=b.slice();if(/^(horse|goat|llama|antler)$/.test(k[1]))q[3]=.56;if(/^(bear)$/.test(k[1]))q[1]='plod';if(/^(bunny|mouse)$/.test(k[1]))q[1]='hop';return q})();
G.WAYS={water:['Swims','crosses water'],air:['Flies','crosses water, gaps and boulders'],ground:['Runs','breaks boulders']};
const SPEED={run:1.55,hop:1.35,walk:1.3,stomp:1.2,plod:1.15,slither:1.4,scuttle:1.4,flap:1.5,flutter:1.4,hover:1.3,swim:1};
// birds drawn with folded wings open these while they fly
const spread=sp=>sp==='falcon'||sp==='phi'||kitOf(sp)[0]==='bird'&&!kitOf(sp).includes('w-feather');
// the corners: where they are, how you get there, and where the sign stands
const COVE=G.COVES={
 meadow:{way:'ground',at:[2850,1430,130,140],strip:[2540,1390,250,86],rocks:[[2680,1410],[2684,1462]],sign:[2520,1330],hi:'sonnet',tip:'Boulders. A model that runs could go right through them. A flying one would not even notice.'},
 coast:{way:'water',at:[600,1390,175,110],sign:[1010,870],hi:'deepseek',tip:'There is an island south-west of the pier. Too far to jump, but a model that swims or flies could carry you.'},
 canyon:{way:'air',at:[2870,1480,115,135],sign:[2590,1390],hi:'grok',tip:'The ledge in the east has not been walked on for years. A flying model could make it.'},
 peaks:{way:'ground',at:[2870,1440,118,140],strip:[2580,1400,240,86],rocks:[[2736,1420],[2740,1474]],sign:[2570,1340],hi:'opus',tip:'An avalanche closed the path. A running model would not even slow down.'},
 void:{way:'air',at:[2000,1040,150,115],sign:[1420,860],hi:'think',tip:'Something floats in the middle of nothing. It takes wings to go and look.'},
 isles:{way:'water',at:[3000,330,130,115],sign:[2700,440],hi:'rone',tip:'An island nobody forked. The boats do not go there, but a model that swims or flies could.'}};
Object.assign(P,{boulder:v=>spr('boulder'+v,90,84,45,72,c=>{poly(c,[-36,2,-40,-26,-26,-52,0,-62,28,-50,38,-24,34,2],v?'#c3cff5':'#b9a08a',4);poly(c,[-32,-26,-22,-48,0,-57,8,-40,-10,-28],v?'#eef3ff':'#dcc7b0',0);c.strokeStyle=INK;c.lineWidth=3.5;c.beginPath();c.moveTo(6,-58);c.lineTo(0,-38);c.lineTo(12,-26);c.lineTo(4,-8);c.moveTo(12,-26);c.lineTo(28,-22);c.stroke()}),
 vault:v=>spr('vault'+v,96,92,48,76,c=>{ball(c,0,2,42,14,'#d9ccff');if(v){box(c,-32,-68,64,20,5,'#7a4dff');c.fillStyle='#fff3b8';c.fillRect(-27,-50,54,12)}box(c,-32,-38,64,38,4,'#8f79f5');if(!v)box(c,-34,-60,68,28,[14,14,2,2],'#a995ff');for(const x of[-26,16])box(c,x,v?-38:-60,10,v?38:60,0,'#ffd338',2.5);if(!v){box(c,-10,-42,20,20,3,'#ffd338',3);poly(c,[0,-39,6,-32,0,-25,-6,-32],'#ff4b7d',0)}})});
Object.assign(SH,{boulder:36,vault:0});W0.GLOW.vault=[[0,-30,150,'#ffd98a']];
const WATER=z=>['coast','isles'].includes(z.id)||!!z.d.water;
for(const id in COVE){const q=COVE[id],d=DEF[id],b0=d.build,[x,y,a,b]=q.at;d.corner=()=>[blob(x,y,a,b,d.seed+77,.05,2.6),...(q.strip?[rect(...q.strip)]:[])];
 d.build=z=>{z.deco('sign',...q.sign,10);z.it(q.sign[0],q.sign[1]+6,64,'Read the sign',()=>{const can=m=>[q.way,'air'].includes(G.mountOf(m.sp)[0]),l=lead(),o=G.S.mons.find(m=>can(m)&&!G.gigOf(m.uid));return G.talk([['Sign',q.tip],['Sign',l&&can(l)?`${G.nameOf(l)} can do it. Press ${document.body.classList.contains('touch')?'the Ride button':'R'} to get on.`:o?`${G.nameOf(o)} could do it. Put it first in your party, then ride it.`:{water:'Catch a model that swims or flies, and put it first in your party.',air:'Catch a model with wings, and put it first in your party.',ground:'Put a model with strong legs first in your party, then ride it.'}[q.way]]])});b0(z);
  z.cove={x,y,a,b};z.after=()=>{if(q.strip){const[l,t,w,h]=q.strip,on=o=>o.x>l-70&&o.x<l+w&&o.y>t-6&&o.y<t+h+26&&o.k!=='sign';z.props=z.props.filter(p=>!on(p));z.solids=z.solids.filter(s=>!s.r||!on(s))}z.props.push({x,y:y-14,s:P.vault(0),k:'vault',sh:0,ph:0,cove:1});z.sol(x,y-20,26);z.it(x,y+14,74,'Open chest',()=>open_(z));const it=z.items.at(-1);it.ok=()=>!G.S.flags['cove_'+id];const f=id==='coast'||id==='isles'?'palm':id==='peaks'?'pine':id==='meadow'?'round':id==='canyon'?'cactus':'lamp';for(const[i,j]of[[-.66,-.3],[.68,-.12]]){z.deco(f,x+a*i,y+b*j,f==='lamp'?8:14)}}}}
// ---- the treasure: once per corner ----
function open_(z){const id=z.id,S=G.S;if(S.flags['cove_'+id])return;S.flags['cove_'+id]=1;const n=6+W0.ORDER.indexOf(id)*2,cr=60+W0.ORDER.indexOf(id)*20,pg=G.pick(Object.keys(G.PLUGS)),L=[[`${cr} credits`,'#ffb52b'],['Plug-in: '+G.PLUGS[pg].name,G.PLUGS[pg].col]];S.credits+=cr;G.givePlug(pg);for(const k in G.PARTS3){G.givePart(k,n);L.push([`${n} ${G.PARTS3[k][0].toLowerCase()}s`,G.PARTS3[k][1]])}const f=G.homeRelic?.(id);if(f)L.push(['For your home: '+f,'#ffe27a']);sync(z);G.save();G.sfx('caught');G.rumble([40,60,40]);G.fx.emit({x:G.W/2,y:G.H*.45,n:80,shape:'star',ang:-1.57,spread:2,spd:460,grav:600,life:1.4,colors:['#ffd338','#fff','#8f79f5']});return G.modal(`<h2>You found the hidden corner</h2><p>${Object.keys(COVE).filter(k=>S.flags['cove_'+k]).length} of ${Object.keys(COVE).length} corners found.</p><div class="hch">${L.map(([t,c])=>`<span class="chip" style="background:${c}">${t}</span>`).join('')}</div>`,[['Take it all',1,'hot']])}
// boulders and the open chest follow the save
function sync(z){const q=COVE[z.id];if(!q)return;const v=z.props.find(p=>p.cove);if(v)v.s=P.vault(G.S.flags['cove_'+z.id]?1:0);if(!q.rocks)return;z.props=z.props.filter(p=>p.k!=='boulder');z.solids=z.solids.filter(s=>!s.rock);if(!G.S.flags['way_'+z.id])for(const[x,y]of q.rocks){z.props.push({x,y,s:P.boulder(z.id==='peaks'?1:0),k:'boulder',sh:36,ph:0});z.solids.push({x,y:y-14,r:34,rock:1})}}
// ================= getting on =================
let ride=null,over=false; // ride = the model you sit on, over = not above land you could stand on
const R={lift:0,flap:0,beat:.3,t:0,near:0}; // how high it flies, the wing beat and its own clock
const lead=()=>{const l=G.party()[0];return l&&!G.gigOf(l.uid)?l:null};
G.mounts=()=>{const l=lead();return l?[l]:[]};
G.riding=()=>ride;const M=()=>G.mountOf(ride.sp),way=()=>M()[0],gait=()=>M()[1];
const can=(z,x,y)=>{const w=way();if(w==='ground')return false;if(w==='air')return true;return WATER(z)||!!z.holes?.length&&!z.land(x,y)&&z.holeAt(x,y)&&(!z.d.hole||z.d.hole==='#8ff0ff')};
G.rideOver=(z,x,y)=>!!ride&&x>70&&y>90&&x<z.w-70&&y<z.h-50&&can(z,x,y);
G.rideHigh=()=>!!ride&&way()==='air'; // wings go over trees and houses
G.rideSort=()=>ride?max(0,R.lift-34)*2.4:0;
G.rideSpeed=()=>!ride?1:over&&way()==='water'?1.45:SPEED[gait()];
const above=(z,x,y)=>z.solids.some(s=>s.r?hypot(x-s.x,y-s.y)<s.r+16:x>s.x-16&&x<s.x+s.w+16&&y>s.y-16&&y<s.y+s.h+16);
G.offRide=()=>{ride=null;over=false;R.lift=0};
const tell=()=>{const[a,b]=G.WAYS[way()];if(!G.S.flags['rode_'+way()]){G.S.flags['rode_'+way()]=1;G.toast(`${G.nameOf(ride)} ${a.toLowerCase()}: it ${b}`,'good')}};
G.toggleRide=()=>{const w=G.scenes.world,d=w.debug(),z=d.Z,h=d.hero;if(G.busy||d.lock||!h)return;const puff=()=>{G.fx.emit({x:h.x-w.cam().x,y:h.y-w.cam().y-20,n:22,shape:'smoke',color:'#fff',spd:170,life:.6,size:8,grav:-20})};
 if(ride){if(over||G.rideHigh()&&above(z,h.x,h.y)){G.sfx('wrong');return G.toast(over?'Reach land before you get off':'No room to land here','bad')}G.offRide();G.sfx('step',{on:'path'});puff();d.pet.x=h.x-30;d.pet.y=h.y+4;return w.refresh()}
 const l=lead();if(!l)return G.toast('You need a model to ride');if(l.hp<=0){G.sfx('wrong');return G.toast(`${G.nameOf(l)} is too weak to carry you. Repair it first`,'bad')}
 ride=l;R.lift=0;G.cry(ride.sp,'happy');puff();tell();w.refresh()};
// ---- feet, fins and wings ----
const STEP={run:{n:4,run:true},hop:{n:5,run:true},walk:{n:2},stomp:{n:7,run:true},plod:{n:2},slither:{n:2},scuttle:{n:2}};
G.rideStep=(h,emit)=>{const w=way(),g=gait(),b=Math.sign(h.vx);if(w==='air')return; // wings sound on the beat, in the update
 if(w==='water'){G.sfx('step',{on:'water',run:h.run});emit(h.x-b*30,h.y+(over?4:0),{n:over?6:3,colors:['#fff','#bff0ff'],shape:'dot',spd:over?120:60,ang:-1.57,spread:2.4,grav:420,size:4,life:.5});return}
 const s=STEP[g];G.sfx('step',{on:g==='slither'?'grass':'path',run:s.run});emit(h.x-b*(g==='run'?30:10),h.y,{n:s.n,color:'#fff6e2',shape:'dot',spd:g==='stomp'?120:80,ang:-1.57,spread:2.6,grav:60,size:g==='stomp'?8:6,life:.5});if(g==='stomp'&&h.run)G.fx.shake(2)};
const wingBeat=(h,dt)=>{const g=gait(),v=hypot(h.vx,h.vy),z=G.scenes.world.debug().Z,top=above(z,h.x,h.y),go=v>30;
 const want=way()!=='air'?0:top?92:over?54:g==='flap'?go?34:0:go?30:16;const was=R.lift;R.lift+=(want-R.lift)*(1-Math.exp(-(want>R.lift?5:3.4)*dt));if(R.lift<.5&&!want)R.lift=0;
 if(way()!=='air'){R.t+=dt*(1+min(1,v/200)*(over?1.2:.8));return}
 // hard beats to climb or hover, long glides at speed
 const up=want-R.lift>8,still=R.lift>4&&!go,cruise=go&&!up&&(R.near=(R.near+dt)%3.2)>1.7&&g==='flap';R.beat+=((cruise?.12:1)-R.beat)*(1-Math.exp(-5*dt));
 const rate=g==='hover'?3:up?15:still?11:9,k0=Math.floor(R.flap/TAU+.25);R.flap+=dt*(cruise?2:rate);R.t+=dt*(R.lift>4&&g!=='hover'?cruise?1:2.6:1);
 const cam=G.scenes.world.cam();if(g==='flap'&&R.lift>6&&!cruise&&Math.floor(R.flap/TAU+.25)!==k0){G.sfx('whoosh',{pan:0});if(R.lift<40&&!over)G.fx.emit({x:h.x-cam.x,y:h.y-cam.y,n:3,color:'#fff6e2',shape:'dot',spd:90,ang:-1.57,spread:2.9,grav:40,size:5,life:.4})}
 if(was>5&&R.lift<=5&&!want){G.sfx('step',{on:'path'});G.fx.emit({x:h.x-cam.x,y:h.y-cam.y,n:10,color:'#fff6e2',shape:'dot',spd:110,ang:-1.57,spread:2.9,grav:60,size:6,life:.5})}};
// one open wing seen from the side, root at 0,0, the bird facing right. f 1 up, -1 down
const FRAMES=10,feathers=(c,sp,f,far)=>{const[m,l,d]=G.SPECIES[sp].colors,ty=-58*f-4,tx=-16-16*(1-Math.abs(f)),x1=-30,y1=5+f*-3,n=4,P=[];for(let i=0;i<=n;i++){const k=i/n;P.push([tx+(x1-tx)*k-14*sin(k*2.6),ty+(y1-ty)*k+sin(k*3.14)*4])}
 const path=()=>{c.beginPath();c.moveTo(13,1);c.quadraticCurveTo(15,ty*.62,tx+3,ty-3);for(let i=0;i<n;i++){const[a,b]=P[i],[e,g]=P[i+1];c.quadraticCurveTo(a-9,(b+g)/2,e,g)}c.quadraticCurveTo(-8,9,13,1);c.closePath()};
 c.lineJoin=c.lineCap='round';path();c.fillStyle=far?d:m;c.fill();c.save();c.clip();if(!far){c.fillStyle=l;c.beginPath();c.moveTo(P[0][0]-12,P[0][1]);for(const[a,b]of P)c.lineTo(a-12,b);for(const[a,b]of P.slice().reverse())c.lineTo(a+11,b+1);c.fill()}c.strokeStyle=INK;c.lineWidth=2.5;for(let i=1;i<n;i++){c.beginPath();c.moveTo(P[i][0],P[i][1]);c.lineTo(P[i][0]+13,P[i][1]+(1-ty)*.14);c.stroke()}c.restore();path();c.strokeStyle=INK;c.lineWidth=4.5;c.stroke()};
const wing=(c,sp,x,y,s,far)=>{const i=Math.round((sin(R.flap)*R.beat+(1-R.beat)*.3+1)/2*FRAMES),f=i/FRAMES*2-1;G.sprite(c,`rwing|${sp}|${i}|${far}`,x,y,s,k=>{k.save();k.scale(s/100,s/100);feathers(k,sp,f*.96,far);k.restore()},{})};
G.rideShadow=(c,h)=>{const s=M()[2],z=G.scenes.world.debug().Z;if(over&&(way()==='water'||!WATER(z)))return;const k=1-min(.55,R.lift/170);c.save();c.globalAlpha*=.55+.45*k;c.beginPath();c.ellipse(h.x,h.y,s*.34*k,s*.13*k,0,0,TAU);c.fill();c.restore()};
G.drawRide=(c,h,t)=>{const[w,g,s,seat,back,front,sink=0]=M(),v=hypot(h.vx,h.vy);if(h.dir==='left')h.lastL=1;if(h.dir==='right')h.lastL=0;const left=!!h.lastL,go=min(1,v/200),sea=over&&w==='water',q=h.walk,a=Math.abs(sin(q*.9));
 // bob up and down, tip forward and back, stretch
 let bob=0,tip=0,sq=0,dx=0;
 if(w==='air'){bob=R.lift+(g==='hover'?sin(t*2.2)*5:R.lift>8?-sin(R.flap)*4*R.beat:0);tip=(spread(ride.sp)?.3:.13)*go*min(1,R.lift/24)}
 else if(sea){bob=sin(t*2.4)*3-6;tip=sin(t*2.4+1)*.04+.02*go}
 else if(g==='run'){bob=a*10*go;tip=sin(q*1.8)*.06*go}
 else if(g==='hop'){const j=(q*.42)%1,k=sin(j*Math.PI);bob=k*24*go;tip=(j-.5)*.22*go;sq=(k<.25?.1:0)*go}
 else if(g==='walk'){bob=a*4*go;tip=sin(q*.9)*.03*go}
 else if(g==='stomp'){bob=Math.abs(sin(q*.6))*7*go;tip=sin(q*.6)*.05*go}
 else if(g==='plod'){bob=Math.abs(sin(q*.7))*3*go;tip=sin(q*.7)*.035*go}
 else if(g==='slither'){dx=sin(q*1.1)*5*go;tip=sin(q*1.1+1)*.05*go}
 else if(g==='scuttle'){bob=Math.abs(sin(q*2))*3*go;tip=sin(q*2)*.02*go}
 else{bob=Math.abs(sin(q*.8))*6*go;tip=sin(q*1.6)*.07*go} // a sea model on land flops along
 const x=h.x+dx,y=h.y-bob;
 if(w==='water'&&!sea){c.save();c.globalAlpha*=.5;c.fillStyle='#8fdcff';c.beginPath();c.ellipse(h.x,h.y+1,s*.42,s*.13,0,0,TAU);c.fill();c.restore()}
 if(sea&&go>.3){const b=v||1,ux=-h.vx/b,uy=-h.vy/b;c.save();c.strokeStyle='#fff';c.lineCap='round';c.lineWidth=3;c.globalAlpha=.55*go;for(const k of[-1,1])for(const j of[0,1]){const n=j*s*.42;c.beginPath();c.moveTo(h.x+ux*(s*.42+n)-uy*k*s*(.2+j*.16),h.y+uy*(s*.2+n*.7)+ux*k*s*(.06+j*.07));c.lineTo(h.x+ux*(s*.66+n)-uy*k*s*(.28+j*.16),h.y+uy*(s*.36+n*.7)+ux*k*s*(.1+j*.07));c.stroke()}c.restore()} // the wake opens behind it
 if(sea){c.save();c.beginPath();c.rect(x-130,y-260,260,h.y+3-y+260);c.clip()}
 c.save();c.translate(x,y);c.rotate((left?-1:1)*tip);const low=sea?s*sink:0,sd=left?1:-1,sx=sd*back*s,sy=low-s*seat,man=()=>{c.save();if(front){c.beginPath();c.rect(sx-60,sy-90,120,92);c.clip()}G.drawHero(c,sx,sy+(front?13:0),60,{t,dir:left?'left':'right',walk:0,pose:'walk'});c.restore()};
 const open=w==='air'&&R.lift>4&&spread(ride.sp),W=far=>{c.save();c.translate(sd*s*(far?-.02:.05),-s*(far?.47:.41));c.scale(-sd,1);wing(c,ride.sp,0,0,s*(far?1.15:1.35),far);c.restore()};
 if(open)W(1);if(!front)man();G.drawMon(c,ride.sp,0,low,s,{t:R.t,flip:!left,stage:ride.ver,gold:ride.gold,squash:sq,...G.look(ride)});const up=sin(R.flap)*R.beat>-.1;if(open&&up)W(0);if(front)man();if(open&&!up)W(0);c.restore(); // a raised wing is behind the rider, a lowered one in front of the legs
 if(sea){c.restore();c.save();c.strokeStyle='#fff';c.lineCap='round';for(let i=0;i<2;i++){c.lineWidth=4-i;c.globalAlpha=.9-i*.35;c.beginPath();for(let j=-5;j<=5;j++)c.lineTo(x+j*(s*.09+i*3),h.y+i*7+sin(t*5+j*1.2+i)*3);c.stroke()}
  c.restore()}};
// ---- into the map ----
const world=G.scenes.world,en0=world.enter,up0=world.update;
world.enter=function(a){const l=lead();if(ride&&(!l||l.hp<=0||a?.side==='warp'||a?.zone&&!a.side))ride=null;else if(ride)ride=l;over=false;R.lift=0;const r=en0.call(this,a),d=this.debug();sync(d.Z);
 const q=COVE[d.Z.id];if(q&&!d.wilds.some(w=>w.cove)){const lv=G.ZONES[d.Z.id].lv[1]+3,n=d.wilds.length;d.spawnMon(q.hi,[q.at[0]+q.at[2]*.45,q.at[1]+q.at[3]*.42],lv);const w=d.wilds[n];if(w)w.cove=1}
 const b=document.querySelector('#wride');if(b){b.onclick=e=>{e.currentTarget.blur();G.sfx('click');G.toggleRide()}}btn();return r};
const btn=()=>{const b=document.querySelector('#wride');if(!b)return;b.hidden=!G.mounts().length||G.S.mission<1;b.textContent=ride?'Get off':'Ride';b.classList.toggle('sun',!!ride);b.closest('.wdock').parentNode.classList.toggle('canride',!b.hidden)};
const rf0=world.refresh;world.refresh=function(){rf0.call(this);btn()};
world.update=function(dt){const d=this.debug(),h=d.hero;if(h&&!d.lock&&!G.busy&&G.input.hit('ride'))G.toggleRide();const l=lead();if(ride&&h&&ride!==l){if(over&&h.land){h.x=h.land.x;h.y=h.land.y}ride=l&&l.hp>0?l:null;over=false;R.lift=0;if(ride)tell();this.refresh()} // always the first model of the party
 up0.call(this,dt);if(G.scene!==world||!h)return;if(ride)wingBeat(h,dt);const z=d.Z,on=z.free(h.x,h.y,12);if(on&&!(G.rideHigh()&&above(z,h.x,h.y)))h.land={x:h.x,y:h.y};const o=!!ride&&!on;if(o!==over){over=o;if(way()==='water'){G.sfx('splash');G.fx.emit({x:h.x-this.cam().x,y:h.y-this.cam().y,n:26,colors:['#fff','#bff0ff'],shape:'dot',spd:260,ang:-1.57,spread:1.8,grav:700,size:5,life:.7})}}
 // charge!
 const q=COVE[z.id];if(q?.rocks&&!G.S.flags['way_'+z.id])for(const[x,y]of q.rocks)if(hypot(h.x-x,h.y-y+14)<72){if(ride&&way()==='ground'&&hypot(h.vx,h.vy)>120){G.S.flags['way_'+z.id]=1;const cam=this.cam();G.sfx('crit',{type:'code',big:1.6});G.rumble([60,30,90]);G.fx.stop(.09);G.fx.shake(16);for(const[a,b]of q.rocks)G.fx.emit({x:a-cam.x,y:b-cam.y-26,n:30,shape:'shard',colors:z.id==='peaks'?['#c3cff5','#eef3ff']:['#b9a08a','#dcc7b0'],spd:420,grav:900,size:9,life:1.1});sync(z);G.toast('The way is open','good');G.save()}else if(!G.rideHigh()&&(!this.rockT||G.t-this.rockT>6)){this.rockT=G.t;G.toast(ride&&way()==='ground'?'Take a run at it':'Boulders block the way. A running model could break them')}break}};
// tips and the model's page in the laptop
const lid=G.scenes.lid,det0=lid.detail;lid.detail=function(){const h=det0.call(this),m=G.SPECIES[this.det]&&G.S.mons.some(m=>m.sp===this.det)&&G.mountOf(this.det);return m?h.replace('</p></div>\n  <div class="dr">',`</p><p><b>Ride</b> ${G.WAYS[m[0]][0]}, ${G.WAYS[m[0]][1]}.</p></div>\n  <div class="dr">`):h};
}
