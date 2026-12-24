// Overworld: sticker-island zones (the first seven are here, the rest are in maps.js), roaming models, missions, HUD.
{
const INK='#1f1147',TAU=Math.PI*2,ORDER=['town','meadow','coast','canyon','peaks','void','isles'];
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hyp=Math.hypot,sin=Math.sin,cos=Math.cos;
// ---------- drawing helpers ----------
const ink=(c,fill,lw=3.5)=>{if(fill){c.fillStyle=fill;c.fill()}if(lw){c.strokeStyle=INK;c.lineWidth=lw;c.stroke()}};
const box=(c,x,y,w,h,r,fill,lw)=>{c.beginPath();c.roundRect(x,y,w,h,r);ink(c,fill,lw)};
const ball=(c,x,y,rx,ry,fill,lw)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);ink(c,fill,lw)};
const poly=(c,p,fill,lw)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();ink(c,fill,lw)};
const lobes=(c,a)=>{c.beginPath();for(let i=0;i<a.length;i+=3){c.moveTo(a[i]+a[i+2],a[i+1]);c.arc(a[i],a[i+1],a[i+2],0,TAU)}};
const word=(c,s,x,y,z,fill='#fff',out=INK,lw=6)=>{c.font=`400 ${(z)*1.25}px 'Jersey 10',sans-serif`;c.textAlign='center';c.textBaseline='middle';if(lw){c.strokeStyle=out;c.lineWidth=lw;c.strokeText(s,x,y)}c.fillStyle=fill;c.fillText(s,x,y);c.textBaseline='alphabetic'};
const cache={};let moteT=0,gap=null,gapAt=-1e9; // free width between the panels, for the zone name
function spr(key,w,h,ax,ay,fn){if(!cache[key]){const k=G.px,cv=G.pixCanvas(w,h,k,c=>{c.translate(ax,ay);fn(c)},{line:true});cache[key]={cv,w:cv.width/k,h:cv.height/k,ax,ay}}return cache[key]}
function put(c,s,x,y,skew=0,k=1){if(!skew&&k===1){const p=G.px;c.drawImage(s.cv,Math.round((x-s.ax)*p)/p,Math.round((y-s.ay)*p)/p,s.w,s.h);return}c.save();c.translate(x,y);c.transform(k,0,skew,k,0,0);c.drawImage(s.cv,-s.ax,-s.ay,s.w,s.h);c.restore()}
function blob(cx,cy,rx,ry,seed=1,wob=.05,n=2){const r=rng(seed),a=[1,2,3,4,5].map(i=>[i+1,r()*TAU,wob*(r()*.8+.3)/Math.sqrt(i)]),p=new Path2D();for(let i=0;i<=120;i++){const t=i/120*TAU,C=cos(t),S=sin(t);let k=1;for(const[f,ph,A]of a)k+=sin(t*f+ph)*A;const x=Math.sign(C)*Math.abs(C)**(2/n)*rx*k,y=Math.sign(S)*Math.abs(S)**(2/n)*ry*k;p.lineTo(cx+x,cy+y)}p.closePath();return p}
const rect=(x,y,w,h,r=10)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p};
const BR=[[330,780,780,470],[330,780,860,1020],[860,1020,1290,800],[780,470,1290,800],[1290,800,1690,540],[1690,540,2480,760],[2480,760,2540,1420],[1480,1560,2540,1420],[860,1020,560,1560],[560,1560,1480,1560],[1290,800,1480,1560]];
// the isles are laid out like a commit graph: one main line, two branches, two merges
const ISLE=[[400,900,320,220],[820,400,300,190],[1240,900,330,220],[860,1440,320,200],[1660,360,340,190],[2080,900,350,240],[1640,1490,350,210],[2480,380,300,190],[2460,1500,330,210],[2740,960,370,270]];
const IBR=[[0,1],[0,2],[0,3],[1,4],[2,5],[4,5],[4,7],[7,9],[3,6],[6,5],[6,8],[8,9]].map(([a,b])=>[ISLE[a][0],ISLE[a][1],ISLE[b][0],ISLE[b][1]]);
const bridge=(x1,y1,x2,y2,w=84)=>{const d=Math.hypot(x2-x1,y2-y1),nx=(y2-y1)/d*w/2,ny=-(x2-x1)/d*w/2,p=new Path2D();p.moveTo(x1+nx,y1+ny);p.lineTo(x2+nx,y2+ny);p.lineTo(x2-nx,y2-ny);p.lineTo(x1-nx,y1-ny);p.closePath();return p};
// ---------- prop sprites ----------
const P={
 bush:()=>spr('bush',90,70,45,60,c=>{lobes(c,[-20,-18,18,18,-18,19,0,-32,21]);ink(c,null,7);c.fillStyle='#2fae62';c.fill();c.fillStyle='#4fd37f';lobes(c,[-6,-36,14,-22,-24,9]);c.fill()}),
 tree:v=>spr('tree'+v,150,170,75,158,c=>{ // canopy hugged by two leafy curly brackets
  box(c,-9,-52,18,54,6,'#9a5b3c');c.beginPath();c.arc(0,-92,34,0,TAU);ink(c,v?'#ffd338':'#ff8fb3');c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.ellipse(-11,-105,11,7,-.6,0,TAU);c.fill();
  const br=s=>{c.beginPath();c.moveTo(s*26,-146);c.bezierCurveTo(s*56,-150,s*34,-104,s*60,-96);c.bezierCurveTo(s*34,-88,s*56,-42,s*26,-46)};
  for(const[w,col]of[[27,INK],[20,'#23a35a']])for(const s of[-1,1]){br(s);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  for(const s of[-1,1]){c.save();c.translate(-3,-4);br(s);c.strokeStyle='#62e08e';c.lineWidth=7;c.stroke();c.restore()}}),
 round:()=>spr('round',120,150,60,138,c=>{box(c,-8,-42,16,44,5,'#9a5b3c');lobes(c,[-20,-66,27,22,-68,27,0,-94,32]);ink(c,null,7);c.fillStyle='#23a35a';c.fill();c.fillStyle='#4fd37f';lobes(c,[-6,-100,22,-24,-72,15]);c.fill()}),
 grass:v=>spr('grass'+v,46,52,23,46,c=>{const cols=[['#1fa35c','#45d07c'],['#17935a','#36c271'],['#2bb465','#6be695']][v];for(const[x,h,b]of[[-13,26,-9],[12,28,9],[-5,36,-5],[5,33,5]]){c.beginPath();c.moveTo(x-6,2);c.quadraticCurveTo(x-3+b*.2,-h*.6,x+b,-h);c.quadraticCurveTo(x+6,-h*.5,x+6,2);c.closePath();c.fillStyle=Math.abs(x)>8?cols[0]:cols[1];c.fill();c.strokeStyle='#0c6b45';c.lineWidth=1.8;c.stroke()}}),
 flower:v=>spr('flower'+v,28,34,14,30,c=>{const k=['#ff4b7d','#fff','#7a4dff','#ffd338'][v];c.strokeStyle='#17935a';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(0,-14);c.stroke();c.beginPath();for(let i=0;i<5;i++){const a=i*1.257;c.moveTo(cos(a)*6+4.5,-18+sin(a)*6);c.arc(cos(a)*6,-18+sin(a)*6,4.5,0,TAU)}ink(c,k,2);c.fill();ball(c,0,-18,3,3,v===3?'#ff4b7d':'#ffd338',0)}),
 rock:v=>spr('rock'+v,90,70,45,60,c=>{const[a,b]=[['#b9b4d6','#e6e3f7'],['#e0703f','#ffb074'],['#5a45b8','#8f7bff'],['#e9f3ff','#ffffff']][v];poly(c,[-34,0,-38,-20,-18,-42,12,-46,34,-26,36,0],a);poly(c,[-32,-20,-16,-39,10,-42,2,-24],b,0)}),
 house:v=>spr('house'+v,210,210,105,196,c=>{ // a retro computer you can live in
  const[a,b,s]=[['#ffe9c9','#e8c391','#1fb6dc'],['#ffc7d8','#e990ad','#7a4dff'],['#cfeedd','#93cdb0','#ff4b7d']][v];
  poly(c,[-84,2,-72,-26,72,-26,84,2],b);for(let i=0;i<7;i++)for(let j=0;j<2;j++)box(c,-66+i*19+(j?-3:0),-22+j*11,15,7,2,'#fff',1.5);
  box(c,-78,-150,156,122,16,a);box(c,46,-150,32,122,14,b,0);box(c,-78,-150,156,122,16,null);
  box(c,-60,-134,98,82,12,INK);box(c,-54,-128,86,70,8,s,0);c.fillStyle='rgba(255,255,255,.3)';poly(c,[-46,-60,-20,-126,0,-126,-26,-60],'rgba(255,255,255,.3)',0);
  c.fillStyle='#fff';c.font='700 15px VT323,monospace';c.fillText(['> home','> cat ~','> nap_'][v],-46,-104);
  box(c,-24,-88,28,32,[14,14,0,0],'#ffd338',3);ball(c,-2,-70,2.5,2.5,INK,0);
  for(let i=0;i<3;i++)box(c,52,-128+i*14,18,6,3,INK,0);ball(c,61,-64,8,8,'#4fd37f',3);
  c.beginPath();c.moveTo(-30,-150);c.lineTo(-46,-184);c.moveTo(-20,-150);c.lineTo(0,-178);c.strokeStyle=INK;c.lineWidth=4;c.stroke();ball(c,-46,-184,6,6,'#ff4b7d',3);ball(c,0,-178,6,6,'#ffd338',3)}),
 center:()=>spr('center',470,330,235,316,c=>{
  box(c,-215,-190,430,192,18,'#cfc3ff');box(c,-215,-40,430,42,[0,0,18,18],'#a894f0',0);box(c,-215,-190,430,192,18,null);
  box(c,-228,-212,456,34,12,'#7a4dff');
  for(const s of[-1,1])box(c,s*132-62,-160,124,122,10,'#24155c'); // rack windows (lit live)
  box(c,-52,-128,104,130,[16,16,0,0],'#fff');box(c,-42,-116,40,118,[10,0,0,0],'#1fb6dc');box(c,2,-116,40,118,[0,10,0,0],'#1fb6dc');poly(c,[-36,-20,-14,-108,-6,-108,-28,-20],'rgba(255,255,255,.45)',0);
  for(const s of[-1,1]){box(c,s*140-52,-262,104,52,10,'#f3efff');ball(c,s*140,-236,21,21,'#24155c')}
  box(c,-112,-250,224,50,14,'#ffd338');word(c,'Data Center',0,-224,25,INK,'#fff',0)}),
 store:v=>spr('store'+(v=v||0),330,340,165,326,c=>{const M=['#ff4b7d','#7a4dff','#1fb6dc','#ffb52b'][v];if(v>2){box(c,-92,-306,184,70,12,'#ffd338');for(const x of[-70,-32,6,44])box(c,x,-292,26,34,[10,10,0,0],'#8ff0ff',3);poly(c,[-100,-300,0,-326,100,-300],'#ff4b7d')}if(v>1)for(const s of[-1,1])box(c,s*142-14,-140,28,142,6,'#ffd9a3');
  box(c,-128,-168,256,170,14,'#fff1d6');box(c,-128,-34,256,36,[0,0,14,14],v>2?'#ff4b7d':'#ffb52b',0);box(c,-128,-168,256,170,14,null);
  box(c,-108,-104,118,66,8,'#bff0ff');[['#25a9f5',-94],['#7a4dff',-64],['#ff4b7d',-34]].forEach(([k,x])=>{box(c,x,-76,24,36,4,k,3);box(c,x+5,-70,14,8,2,'#fff',0)});
  box(c,34,-106,68,108,[12,12,0,0],'#ff4b7d');box(c,44,-94,48,44,8,'#ffe3ec',3);ball(c,92,-36,4,4,'#ffd338',2);
  for(let i=0;i<8;i++){c.beginPath();c.moveTo(-124+i*31,-176);c.lineTo(-93+i*31,-176);const x0=-144+i*36,x1=x0+36;c.lineTo(x1,-124);c.arc((x0+x1)/2,-124,18,0,Math.PI);c.closePath();ink(c,i%2?'#fff':M,3)}
  if(v)for(const s of[-1,1]){box(c,s*108-13,-20,26,20,4,'#a84a3a',3);for(const q of[-8,0,8])ball(c,s*108+q,-26-(q?0:8),7,7,q?'#ff62b0':'#4fd37f',2.5)}
  box(c,-78,-242,156,56,16,v>2?'#7a4dff':v>1?'#ff4b7d':'#1fb6dc');word(c,'Store',0,-213,32,v>2?'#ffd338':'#fff',INK,7);if(v)for(let i=0;i<=v;i++)ball(c,-v*9+i*18,-248,6,6,'#ffd338',3)}),
 // arena: two stands around a ring, one screen, two doors that face each other
 arena:()=>spr('arena',350,290,175,276,c=>{
  ball(c,0,-30,158,46,'#a894f0');
  for(const s of[-1,1]){const col=s<0?'#1fb6dc':'#ff4b7d',lit=s<0?'#8ff0ff':'#ffc7d8';poly(c,[s*150,-4,s*150,-128,s*112,-158,s*52,-158,s*52,-4],col);for(let i=0;i<3;i++)poly(c,[s*146,-116+i*26,s*112,-146+i*26,s*62,-146+i*26,s*62,-134+i*26,s*108,-134+i*26,s*146,-104+i*26],lit,0);
   box(c,s*104-24,-62,48,62,[24,24,0,0],'#24155c');box(c,s*104-15,-50,30,50,[15,15,0,0],lit,0);
   box(c,s*150-5,-206,10,204,3,'#d9ccff');poly(c,[s*150,-204,s*150-s*46,-192,s*150,-176],col)}
  box(c,-62,-196,124,196,12,'#f3efff');box(c,-34,-74,68,74,[34,34,0,0],'#7a4dff');box(c,-24,-62,48,62,[24,24,0,0],'#24155c',0);
  box(c,-52,-150,104,62,8,INK);box(c,-86,-240,172,54,14,'#ffd338');word(c,'Arena',0,-212,31,INK,'#fff',0)}),
 bench:()=>spr('bench',170,186,85,148,c=>{ball(c,0,0,66,26,'#a9f0c8');ball(c,0,-3,48,17,'#fff',3);c.beginPath();c.moveTo(-60,0);c.lineTo(-60,-70);c.arc(0,-70,60,Math.PI,0);c.lineTo(60,0);c.strokeStyle=INK;c.lineWidth=20;c.stroke();c.strokeStyle='#2fce8f';c.lineWidth=13;c.stroke();ball(c,0,-128,0,0,'#fff',0)}),
 kiosk:()=>spr('kiosk',150,152,75,122,c=>{ball(c,0,0,58,22,'#7a4dff');ball(c,0,-4,44,15,'#d9ccff',3);box(c,46,-78,14,80,5,'#ff4b7d');box(c,-60,-78,14,80,5,'#ff4b7d');box(c,-68,-112,136,40,12,'#fff');word(c,'Teleport',0,-91,20,INK,'#fff',0)}),
 // red-topped antennas: a gate over the path, and a single mast
 torii:()=>spr('torii',240,210,120,196,c=>{for(const s of[-1,1]){box(c,s*74-8,-150,16,152,3,'#2b2140');box(c,s*74-8,-186,16,40,3,'#ff4b7d');box(c,s*74-14,-8,28,12,3,'#4b3aa8')}box(c,-88,-118,176,12,3,'#2b2140');poly(c,[-108,-166,-96,-148,96,-148,108,-166,60,-160,-60,-160],'#ff4b7d');box(c,-16,-150,32,30,3,'#ffd338',3);c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(-6,-128);c.lineTo(-6,-142);c.moveTo(-6,-136);c.quadraticCurveTo(6,-136,6,-142);c.stroke()}),
 mast:()=>spr('mast',80,220,40,208,c=>{c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(-18,2);c.lineTo(-4,-150);c.moveTo(18,2);c.lineTo(4,-150);for(let i=0;i<5;i++){const y=-i*28,w=17-i*2.6;c.moveTo(-w,y);c.lineTo(w-2.6,y-28);c.moveTo(w,y);c.lineTo(-w+2.6,y-28)}c.stroke();box(c,-7,-186,14,40,3,'#ff4b7d');ball(c,0,-192,8,8,'#ffd338',3)}),
 // benchmark tower: server slabs stacked to a trophy
 tower:()=>spr('tower',280,500,140,484,c=>{const K=['#7a4dff','#f3efff','#ff4b7d','#f3efff','#1fb6dc','#f3efff','#ffd338'];box(c,-112,-20,224,22,4,'#a894f0');
  for(let i=0;i<7;i++){const w=96-i*7,y=-20-i*52;box(c,-w,y-50,w*2,52,5,K[i]);c.fillStyle='rgba(31,17,71,.18)';c.fillRect(w*.45,y-48,w*.5,48);if(i)for(let j=0;j<4;j++)box(c,-w+w*.16+j*w*.43,y-38,w*.3,24,3,'#24155c',3)}
  box(c,-34,-92,68,94,[14,14,0,0],'#fff');box(c,-25,-82,50,84,[8,8,0,0],'#24155c',3);box(c,-92,-122,184,40,8,'#ffd338');word(c,'Benchmark',0,-101,27,INK,'#fff',0);
  box(c,-30,-398,60,16,4,'#a894f0');poly(c,[-24,-446,24,-446,18,-418,7,-408,7,-398,-7,-398,-7,-408,-18,-418],'#ffb700');c.lineWidth=5;c.strokeStyle=INK;for(const s of[-1,1]){c.beginPath();c.arc(s*26,-433,9,0,TAU);c.stroke()}c.fillStyle='#fff3b8';c.fillRect(-14,-441,7,18)}),
 lamp:()=>spr('lamp',40,110,20,102,c=>{box(c,-4,-72,8,74,3,'#7a4dff');ball(c,0,-82,14,14,'#ffe88a');ball(c,-4,-87,4,4,'#fff',0)}),
 sign:()=>spr('sign',70,70,35,62,c=>{box(c,-4,-26,8,28,2,'#9a5b3c');box(c,-28,-56,56,32,7,'#fff1d6');c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(-14,-40);c.lineTo(14,-40);c.moveTo(6,-48);c.lineTo(14,-40);c.lineTo(6,-32);c.stroke()}),
 palm:()=>spr('palm',190,190,95,176,c=>{c.beginPath();c.moveTo(-8,2);c.quadraticCurveTo(-18,-60,4,-118);c.lineTo(16,-116);c.quadraticCurveTo(0,-60,12,2);c.closePath();ink(c,'#c98348');c.lineWidth=2.5;for(let i=1;i<6;i++){c.beginPath();c.moveTo(-9+i*2,-i*19);c.lineTo(5+i*1.5,-i*19-4);c.stroke()}
  for(const[a,k]of[[2.75,'#17935a'],[.4,'#17935a'],[-2.6,'#2bb465'],[-.55,'#2bb465'],[-1.6,'#4fd37f']]){c.save();c.translate(10,-116);c.rotate(a);c.beginPath();c.moveTo(0,-6);c.lineTo(46,-7);c.lineTo(42,-19);c.lineTo(74,0);c.lineTo(42,19);c.lineTo(46,7);c.lineTo(0,6);c.closePath();ink(c,k);c.restore()}ball(c,4,-108,7,7,'#9a5b3c',3);ball(c,18,-108,7,7,'#9a5b3c',3)}),
 brolly:v=>spr('brolly'+v,120,120,60,108,c=>{box(c,-3,-70,6,72,2,'#fff',3);c.beginPath();c.moveTo(-50,-56);c.quadraticCurveTo(0,-128,50,-56);c.quadraticCurveTo(0,-72,-50,-56);ink(c,v?'#ff4b7d':'#7a4dff');c.beginPath();c.moveTo(-18,-63);c.quadraticCurveTo(-12,-98,0,-94);c.quadraticCurveTo(12,-98,18,-63);c.quadraticCurveTo(0,-67,-18,-63);ink(c,'#fff',3)}),
 crate:()=>spr('crate',60,60,30,52,c=>{box(c,-24,-44,48,46,5,'#d99a5b');box(c,-16,-36,32,30,3,'#f3c083',3);c.beginPath();c.moveTo(-16,-36);c.lineTo(16,-6);c.stroke()}),
 mesa:v=>spr('mesa'+v,190,230,95,212,c=>{const h=[150,190,110][v];for(let i=0;i<5;i++){const y=-h*i/5,w=78-i*8+(i%2?-5:3);box(c,-w,y-h/5-4,w*2,h/5+10,14,['#b83a5e','#d9533f','#f0793a','#ff9f45','#ffd05c'][i]);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(-w+10,y-h/5+2,w*.7,6)}}),
 cactus:()=>spr('cactus',80,110,40,100,c=>{const s=()=>{c.beginPath();c.moveTo(0,-6);c.lineTo(0,-76);c.moveTo(0,-34);c.lineTo(-22,-34);c.lineTo(-22,-56);c.moveTo(0,-26);c.lineTo(22,-26);c.lineTo(22,-64)};s();c.strokeStyle=INK;c.lineWidth=23;c.stroke();s();c.strokeStyle='#14a07c';c.lineWidth=16;c.stroke();c.translate(-3,0);s();c.strokeStyle='#4be0ae';c.lineWidth=4;c.stroke();c.translate(3,0);ball(c,0,-86,8,7,'#ff4b7d',3)}),
 stack:v=>spr('stack'+v,250,330,125,312,c=>{const n=[5,7,4][v],K=['#6a7bff','#ff9bd6','#8ff0ff','#ffd338'];for(let i=0;i<n;i++){const w=104-i*(n>5?11:14),y=-i*38;box(c,-w,y-38,w*2,42,12,K[(i+v)%4]);c.fillStyle='rgba(31,17,71,.2)';c.beginPath();c.roundRect(w*.35,y-35,w*.62,36,10);c.fill();for(let j=0;j<3;j++)box(c,-w+14+j*18,y-24,11,11,3,'#fff',2.5);c.beginPath();c.moveTo(-w-2,y-34);for(let x=-w;x<=w;x+=w/3)c.quadraticCurveTo(x+w/12,y-34+14,x+w/6,y-31);c.lineTo(w,y-44);c.lineTo(-w,y-44);c.closePath();ink(c,'#fff',3)}const w=104-n*(n>5?11:14)+12;c.beginPath();c.moveTo(-w,-n*38+2);c.quadraticCurveTo(0,-n*38-52,w,-n*38+2);c.closePath();ink(c,'#fff')}),
 pine:()=>spr('pine',110,150,55,140,c=>{box(c,-7,-20,14,22,3,'#7a4a55');for(const[y,w]of[[-16,42],[-52,33],[-86,23]]){poly(c,[-w,y,0,y-50,w,y],'#1c8f8a');poly(c,[-w*.55,y-23,0,y-50,w*.55,y-23,w*.25,y-15,0,y-22,-w*.28,y-15],'#fff',2.5)}}),
 head:()=>spr('head',60,130,30,120,c=>{poly(c,[-18,2,-12,-70,12,-70,18,2],'#4b3aa8');poly(c,[-14,-70,0,-112,14,-70,0,-56],'#8ff0ff')}),
 mono:v=>spr('mono'+v,90,170,45,158,c=>{poly(c,[-26,2,-32,-120,-8,-146,26,-128,30,2],'#2f1f7c');poly(c,[-32,-120,-8,-146,26,-128,6,-112],'#6a4dff');c.fillStyle=v?'#8ff0ff':'#ff7ad1';c.font='700 15px VT323,monospace';c.textAlign='center';['.42','-.7','.08','1.3'].forEach((s,i)=>c.fillText(s,0,-88+i*22))}),
 // breeding center: a glass greenhouse with a big egg-shaped dome and a helix sign
 lab:()=>spr('lab',430,350,215,336,c=>{
  box(c,-190,-150,380,152,14,'#ffe1ec');box(c,-190,-36,380,38,[0,0,14,14],'#ff9bbd',0);box(c,-190,-150,380,152,14,null);
  for(const s of[-1,1]){box(c,s*122-52,-128,104,84,8,'#bff6e6');c.fillStyle='#4fd37f';for(let i=0;i<5;i++){c.beginPath();c.ellipse(s*122-38+i*19,-52-i%2*9,10,17,0,0,TAU);c.fill()}c.fillStyle='rgba(255,255,255,.55)';c.fillRect(s*122-46,-122,12,72);c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(s*122,-128);c.lineTo(s*122,-44);c.moveTo(s*122-52,-86);c.lineTo(s*122+52,-86);c.stroke()}
  c.beginPath();c.moveTo(-96,-150);c.bezierCurveTo(-104,-250,-52,-322,0,-322);c.bezierCurveTo(52,-322,104,-250,96,-150);c.closePath();ink(c,'#c8fbff',4);
  c.fillStyle='#ffd338';c.beginPath();c.ellipse(0,-190,34,42,0,0,TAU);ink(c,'#ffd338',3.5);c.fillStyle='#ff62b0';for(const[x,y,q]of[[-12,-205,8],[13,-190,10],[-8,-170,7]]){c.beginPath();c.arc(x,y,q,0,TAU);c.fill()}
  c.strokeStyle=INK;c.lineWidth=3;for(const x of[-48,48]){c.beginPath();c.moveTo(x*1.2,-150);c.quadraticCurveTo(x*1.15,-262,x*.3,-318);c.stroke()}c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(-52,-236,10,32,.35,0,TAU);c.fill();
  box(c,-44,-104,88,106,[14,14,0,0],'#fff');box(c,-34,-93,32,95,[8,0,0,0],'#ff62b0');box(c,2,-93,32,95,[0,8,0,0],'#ff62b0');
  box(c,-142,-176,284,44,12,'#ff4b7d');word(c,'Breeding Center',0,-153,25,'#fff',INK,0)}),
 board:()=>spr('board',130,130,65,118,c=>{box(c,-46,-40,9,44,2,'#9a5b3c');box(c,37,-40,9,44,2,'#9a5b3c');box(c,-56,-100,112,68,6,'#c98348');for(const[x,y,w,h,k]of[[-46,-92,28,34,'#fff'],[-12,-90,24,26,'#ffd338'],[18,-93,28,30,'#ff9bd6'],[-14,-58,40,18,'#bff0ff']]){box(c,x,y,w,h,2,k,2.5);c.fillStyle=INK;for(let i=0;i<Math.floor(h/9)-1;i++)c.fillRect(x+5,y+9+i*7,w-10,2.5)}poly(c,[-64,-98,0,-116,64,-98,56,-90,0,-106,-56,-90],'#ff4b7d')}),
 // arena standings: a podium on a screen, with a cup on top
 ranks:()=>spr('ranks',150,170,75,158,c=>{box(c,-46,-42,10,46,2,'#5b35b5');box(c,36,-42,10,46,2,'#5b35b5');box(c,-62,-112,124,76,6,'#8f79f5');box(c,-53,-103,106,58,3,'#24155c');for(const[x,h,k]of[[-40,24,'#d3e2ff'],[-13,38,'#ffd338'],[14,15,'#ffb37a']]){c.fillStyle=k;c.fillRect(x,-48-h,26,h)}
  box(c,-10,-122,20,9,2,'#ffd338');box(c,-4,-130,8,10,0,'#ffd338');c.strokeStyle=INK;c.lineWidth=5;for(const s of[-1,1]){c.beginPath();c.arc(s*17,-142,6,0,TAU);c.stroke()}box(c,-17,-152,34,24,[3,3,12,12],'#ffd338');c.fillStyle='#fff3b8';c.fillRect(-11,-147,5,12)}),
 chest:v=>spr('chest'+v,76,74,38,60,c=>{if(v){box(c,-28,-54,56,18,5,'#7a4a2f');c.fillStyle='#fff3b8';c.fillRect(-24,-38,48,10)}box(c,-28,-32,56,34,4,'#c98348');if(!v){box(c,-30,-50,60,24,[12,12,2,2],'#e3a566')}for(const x of[-22,14])box(c,x,v?-32:-50,8,v?34:52,0,'#ffd338',2.5);if(!v){box(c,-8,-34,16,18,3,'#7a4dff',3);ball(c,0,-26,3,3,'#fff',0)}}),
 boat:()=>spr('boat',190,170,95,130,c=>{box(c,-4,-110,8,90,3,'#9a5b3c');poly(c,[10,-106,10,-34,66,-34],'#fff');poly(c,[-10,-94,-10,-34,-48,-34],'#ff4b7d');c.beginPath();c.moveTo(-78,-26);c.lineTo(80,-26);c.quadraticCurveTo(62,18,30,18);c.lineTo(-40,18);c.quadraticCurveTo(-68,12,-78,-26);ink(c,'#ffd338')})};
// ---------- zone definitions ----------
const PAL={town:{top:'#8be3a5',cliff:'#e0a15e',cliff2:'#b97642',road:'#ffeccb',edge:'#e2bd84',sky:'#8fdcf5',mote:['#fff','#ffd338']},
 meadow:{top:'#5fd98a',cliff:'#c98348',cliff2:'#9a5b3c',road:'#ffe9b5',edge:'#d6b266',sky:'#a6ecff',mote:['#ff8fb3','#fff','#ffd338']},
 coast:{top:'#ffe6a6',cliff:'#f0bf73',cliff2:'#d99a5b',road:'#fff6dc',edge:'#ecc679',sky:'#1fb6dc',mote:['#fff','#bff0ff']},
 canyon:{top:'#ffb45e',cliff:'#c7434f',cliff2:'#8f2a58',road:'#ffdf9e',edge:'#d9793f',sky:'#ff7f6b',mote:['#ffe3a1','#ffd338']},
 peaks:{top:'#f4f9ff',cliff:'#8ea6ee',cliff2:'#5f74cf',road:'#d3e2ff',edge:'#a9bff2',sky:'#6f86e8',mote:['#fff']},
 void:{top:'#5b43c4',cliff:'#3a2690',cliff2:'#26165f',road:'#8f79f5',edge:'#4230a0',sky:'#140a36',mote:['#ff7ad1','#8ff0ff','#ffd338']},
 isles:{top:'#ff9bd6',cliff:'#c22a5c',cliff2:'#7a1030',road:'#ffe3ec',edge:'#ff62b0',sky:'#6a7bff',mote:['#fff','#ffd338','#ffe3ec']}};
const DEF={
 town:{w:3000,h:1800,land:()=>[blob(960,650,810,490,3,.025,3.6),blob(2130,740,730,510,15,.03,3.2),blob(1080,1400,640,300,6,.04,3),rect(2760,650,260,100)],holes:()=>[blob(2420,1000,170,90,12,.07)],exits:{east:700},seed:5,lair:[1050,1450],chests:[[215,420],[2640,420],[1560,1500]],
  dirt:[[2050,690,190,96]],
  roads:[[[930,740],[560,620],[560,440]],[[930,740],[1250,620],[1290,440]],[[930,740],[1300,730],[1760,760],[2050,690],[2500,720],[3000,700]],[[1240,960],[1200,1120],[1060,1300],[1050,1440]],[[2050,690],[2030,890],[1920,970],[1925,1090],[2130,1125]],[[930,740],[620,900]],[[930,740],[960,980],[1240,960]],[[2350,705],[2370,540]]],
  build(z){z.b('center',560,440,215,150);z.b('store',1250,440,128,120);
   z.it(560,470,85,'Data Center',()=>G.go('center'));z.it(1318,470,70,'Store',()=>G.go('store'));
   z.deco('bench',600,920,0);z.it(600,920,75,'Repair models',()=>heal(600,920));z.sol(540,920,12);z.sol(660,920,12);
   z.deco('kiosk',1270,985,0);z.it(1270,985,75,'Teleport',teleport);z.sol(1222,985,10);z.sol(1322,985,10);
   z.props.push({x:930,y:790,sh:92,draw:fountain});z.sol(930,752,72);
   z.b('house0',290,700,80,60);z.b('house1',380,1000,80,60);z.b('house2',960,1130,80,60);z.b('house0',1500,1190,80,60);z.b('threads',1690,980,124,110);z.it(1690,1012,80,'Threads clothing shop',()=>G.go('threads'));z.b('house1',1590,520,80,60);
   for(const[x,y]of[[690,560],[1165,560],[740,860],[1120,860],[1480,640],[1480,780]])z.deco('lamp',x,y,8);
   z.b('lab',2050,600,190,140);z.it(2050,632,95,'Breeding Center',()=>G.go('breed'));
   z.b('tower',2370,500,96,80);z.it(2370,532,80,'Benchmark Tower',()=>G.go('tower'));
   z.b('arena',2130,1050,150,60);z.it(2130,1080,90,'Online arena',()=>G.go('arena'));
   z.deco('ranks',2335,1125,14);z.it(2335,1142,66,'Arena standings',()=>{savePos();G.go('standings')});
   z.deco('board',1100,640,12);z.it(1100,655,66,'Mission board',()=>{savePos();G.go('lid',{tab:'missions'})});
   z.b('house1',2620,900,80,60);z.b('house0',1700,470,80,60);z.b('house2',2560,560,80,60);
   for(const[x,y]of[[1840,640],[2260,640],[1900,840],[2190,840],[930,1330],[1180,1330]])z.deco('lamp',x,y,8);
   z.scatter(34,'round',18,90);z.scatter(24,'bush',18,60);z.scatter(8,'rock0',26,90);z.scatter(120,['flower0','flower1','flower2','flower3'],0,22);
   z.npc('nurse',500,900,'Patch',['Step into the green arch and press E. Everyone gets fixed, no charge.','A model at zero HP is not gone. It is just waiting for a repair.']);
   z.npc('town1',800,690,'Ada',['Reasoning effort is rarity. A low-effort model will follow you home. A max-effort one interviews you first.','Win battles and catch models to raise your trainer level. That is what lets you catch stronger ones.']);
   z.npc('town2',1080,900,'Pixel',['Models with low HP are far easier to catch! Then type fast and clean.','Speed beats Logic, Logic beats Code, Code beats Vision, Vision beats Language, Language beats Speed. I made it a ring!']);
   z.npc('tech',780,470,'Ops',['Three racks, no waiting. Training costs credits, and v2.0 unlocks a fourth skill.','Bring a level 10 model and I can upgrade its version. It gets a new look too.']);
   z.npc('nurse',2270,700,'Gene',['Bring me two to four models. The new one starts at the level of your strongest parent and carries their training.','Parents are never used up. Same maker, more parents and upgraded parents all raise the odds of a stronger tier.']);
   z.npc('tech',1290,1330,'Sudo',['The Old Mainframe sits down there, humming. Beat it and it will follow you out.','Every map has a boss now. Each one leaves a badge that helps you for good.']);
   z.npc('town1',2490,650,'Eval',['The Benchmark Tower starts easy and never ends. Nobody repairs you between floors, so bring patches.','Every fifth floor has a prize the first time you clear it. I hear floor 25 shines.']);
   z.npc('town2',2005,1150,'Ping',['The Arena is where you meet other trainers. Real people, in real time.','Every model fights at level 50 in there, so nobody wins by grinding. Your own team comes home untouched.']);
   z.npc('shop',1090,470,'Penny',['Short on context? Packs refill it in battle. Boosts double your XP, tokens or catch chance.','A better laptop means more typing time. It pays for itself.'])}},
 meadow:{w:3040,h:1880,land:()=>[blob(960,640,820,480,11,.05,3),blob(2180,690,730,530,14,.05,3),blob(880,1430,650,320,9,.06,3),blob(2060,1480,560,290,18,.05,3),rect(1300,1390,380,130),rect(-20,590,260,100),rect(2800,450,260,100)],holes:()=>[blob(1190,900,190,105,4,.08),blob(2330,930,150,90,7,.08)],exits:{west:640,east:500},seed:21,lair:[2150,1500],chests:[[230,900],[2760,880],[420,1600]],lost:['phi',560,1520],
  planks:[[1350,1395,300,120,0]],boss:['bit',1500,430],
  roads:[[[0,640],[420,640],[760,540],[1100,600],[1500,500],[2100,560],[2560,470],[3040,500]],[[760,540],[800,860],[900,1100],[880,1400],[1300,1455],[1700,1455],[2140,1480]],[[2100,560],[2080,860],[2080,1200],[2140,1480]]],
  grass:[[470,420,170,95],[560,860,190,110],[1010,370,200,80],[1500,760,170,120],[930,760,110,70],[1900,380,180,100],[2520,700,170,130],[1930,900,110,120],[620,1330,190,90],[1130,1560,170,80],[2430,1420,120,120]],
  build(z){z.scatter(62,['tree0','tree1','round'],20,105);z.scatter(20,'rock0',26,90);z.scatter(16,'bush',18,60);z.scatter(260,['flower0','flower1','flower2','flower3'],0,20);z.deco('sign',300,580,10);
   z.npc('town1',1820,650,'Bigram',['There is a trail south, past the second pond. The flowers stop growing where the Monarch stands.','Bosses rest after a defeat. Fight five more battles and they come back.']);
   z.npc('town2',860,480,'Tok',['The tall grass is all tokens. Models love it in there.','A coloured ring shows effort. Green is low, blue is medium, and gold is a very good day.'])}},
 coast:{w:3200,h:1760,land:()=>[blob(900,560,790,390,8,.06,2.8),blob(2400,640,660,430,16,.06,2.8),blob(1880,1420,520,240,21,.06,2.8),rect(-20,450,260,100),rect(1580,370,340,100),rect(2130,980,120,320,6),rect(2920,450,300,100),rect(860,880,120,330,6)],holes:()=>[blob(1260,690,130,70,3,.07),blob(2620,820,150,75,5,.07)],exits:{west:500,east:500},seed:33,lair:[1780,1440],chests:[[250,700],[2800,880],[2290,1480]],
  planks:[[868,930,104,276,1],[1640,376,240,88,0],[2138,1000,104,250,1]],boss:['overfit',920,1130],
  roads:[[[0,500],[420,520],[900,560],[1300,470],[1640,420],[1920,420],[2300,560],[2700,560],[3200,500]],[[900,560],[920,760],[920,900]],[[2300,560],[2200,780],[2190,1000],[2190,1280],[1800,1430]]],
  grass:[[520,340,150,70],[1080,330,150,60],[2480,370,190,70],[2700,680,130,60],[2010,760,110,70]],
  build(z){z.scatter(40,'palm',14,110);z.scatter(16,['brolly0','brolly1'],8,100);z.scatter(14,'rock0',26,90);z.scatter(18,'crate',22,70);z.deco('boat',2600,1290,0,1);z.deco('boat',1180,1450,0,1);z.deco('boat',1110,1080,0,1);z.deco('boat',620,1090,0,1);
   z.npc('town2',2500,520,'Cosine',['Second island, same shells, slightly different angle. I love it here.','The Leviathan sleeps on the sandbar down south. You can feel it in the planks.']);
   z.npc('town1',800,640,'Skipper Vec',['Everything near everything else is similar here. That is why the shells match.','That fellow on the pier knows all my old battles. Try something new on him.'])}},
 canyon:{w:3040,h:1880,land:()=>[blob(960,650,810,470,17,.07,3.2),blob(2180,700,730,520,24,.06,3.2),blob(760,1430,560,310,13,.07,3),blob(2060,1480,600,290,27,.06,3),rect(560,1050,240,160),rect(1860,1090,260,170),rect(-20,590,260,100),rect(2800,590,260,100)],lair:[2160,1500],chests:[[260,380],[2720,980],[1620,1600]],lost:['gpt',470,1530],exits:{west:640,east:640},seed:44,boss:['latency',1540,560],
  roads:[[[0,640],[380,640],[640,420],[1000,360],[1360,480],[1900,600],[2400,500],[3040,640]],[[380,640],[620,900],[1060,980],[1400,860],[1540,640]],[[620,900],[700,1150],[640,1440]],[[1900,600],[1860,900],[1980,1200],[2150,1480]]],
  slopes:[[640,560,130,150,.75,.55],[1130,520,150,130,-.55,.8],[1080,760,150,110,-.7,-.6],[2400,780,160,130,-.7,.5],[2120,900,130,150,.7,-.55]],
  build(z){z.scatter(26,['mesa0','mesa1','mesa2'],62,190);z.scatter(36,'cactus',13,90);z.scatter(30,'rock1',26,80);
   z.npc('tech',2050,480,'Epoch',['The Oracle waits in the southern bowl. It told me you would ask.','There are three hidden chests on every map. Treasure is just data nobody indexed.']);
   z.npc('town2',470,560,'Grad',['Every slope here pulls you to the lowest point. Relax and descend.','High-effort models need trainer level 6. They check.'])}},
 peaks:{w:3040,h:1880,land:()=>[blob(960,650,800,470,23,.06,3),blob(2180,690,730,520,29,.05,3),blob(2080,1470,600,300,32,.06,3),blob(820,1440,580,300,35,.06,3),rect(680,1050,260,170),rect(1890,1090,260,150),rect(-20,650,260,100),rect(2800,450,260,100)],holes:()=>[blob(1180,850,170,85,9,.06),blob(2420,900,160,85,11,.06)],lair:[2140,1500],chests:[[260,420],[2800,690],[520,1580]],exits:{west:700,east:500},seed:58,boss:['null_',1400,430],
  roads:[[[0,700],[400,700],[720,560],[1100,600],[1400,500],[1960,580],[2460,480],[3040,500]],[[720,560],[640,880],[780,1100],[800,1430]],[[1960,580],[1950,860],[2020,1200],[2130,1480]]],
  heads:[[560,470],[900,420],[1230,440],[860,760],[1480,760],[2080,420],[2300,680],[1780,760],[2660,640],[560,1400],[1020,1480]],
  build(z){for(const[k,x,y]of[['stack1',360,480],['stack0',720,380],['stack2',1080,330],['stack1',1650,760],['stack0',420,1000],['stack2',1240,1070],['stack0',2300,330],['stack2',2680,860],['stack1',1700,1500],['stack2',2520,1560],['stack0',1120,1660]]){z.deco(k,x,y,0);z.solids.push({x:x-98,y:y-46,w:196,h:50})}for(const[x,y]of z.heads)z.deco('head',x,y,16);z.scatter(60,'pine',14,95);z.scatter(24,'rock3',26,90);
   z.npc('tech',1860,480,'Residual',['Down the southern pass, the Maestro rehearses. Nobody has survived the encore.','Skip connections are just shortcuts with better marketing.']);
   z.npc('town2',520,620,'Layer Norm',['Those crystals pay attention to each other all day long.','X-high models answer slowly and hit hard. Bring shields.'])}},
 void:{w:3040,h:1960,br:BR,isl:9,lair:[2560,1420],chests:[[330,900],[1500,1660],[2640,760]],land:()=>[blob(330,780,240,170,2,.08),blob(780,470,230,165,5,.08),blob(860,1020,260,170,7,.08),blob(1290,800,210,150,9,.08),blob(1690,540,270,210,12,.06),blob(2480,760,300,200,14,.07),blob(2540,1420,360,240,16,.05),blob(1480,1560,330,210,18,.07),blob(560,1560,300,200,20,.07),rect(-20,730,200,100),...BR.map(q=>bridge(...q)),rect(2690,650,370,100)],planks:[[2780,658,140,84,0]],exits:{west:780,east:700},seed:71,boss:['agi',1700,520],
  roads:[],build(z){z.deco('boat',2930,850,0,1);z.scatter(24,['mono0','mono1'],24,150);z.scatter(22,'rock2',26,110);
   z.npc('town1',2630,665,'Skipper Hash',['My boat sails from this pier to the Open Source Isles. It leaves when the Singularity stops blocking the view.','Out there the models are free to take home. They still want to be asked nicely.']);
   z.npc('town2',1420,1510,'Residue',['The Keeper reads on the far island. Do not tell it how the story ends.','I was compressed to fit here. Only slightly lossy.']);
   z.npc('town1',290,700,'Echo',['Everything that could be said is stored here. Mostly unread.','Fable circles these islands. Let it finish its sentence.'])}},
 isles:{w:3200,h:1900,br:IBR,isl:10,land:()=>[...ISLE.map((q,i)=>blob(...q,i*3+2,.06,2.6)),rect(-20,850,220,100),rect(2990,850,230,100),...IBR.map(q=>bridge(...q))],exits:{west:900,east:900},seed:86,lair:[2740,960],chests:[[960,310],[2640,300],[2300,1610]],
  roads:[],grass:[[1720,300,150,60],[1500,1560,130,70],[760,1500,130,60],[1300,1010,120,60]],
  build(z){z.deco('boat',150,1040,0,1);z.deco('boat',1250,600,0,1);z.deco('boat',2060,1290,0,1);z.deco('boat',3060,1560,0,1);z.deco('boat',3080,1040,0,1);
   for(const[x,y]of[[560,900],[1240,800],[2080,790],[2480,300]]){z.deco('torii',x,y,0);z.sol(x-74,y-4,14);z.sol(x+74,y-4,14)}
   for(const[x,y,a,b]of ISLE.slice(0,9)){z.deco('lamp',x-a*.52,y+b*.3,8);z.deco('lamp',x+a*.56,y-b*.34,8)}
   z.scatter(22,'mast',18,150);z.scatter(30,'palm',14,120);z.scatter(26,'round',18,100);z.scatter(20,'bush',18,60);z.scatter(18,'crate',22,80);z.scatter(150,['flower1','flower3','flower2'],0,22);
   z.npc('town2',330,820,'Fork',['Every island here is a copy of the last one with one thing changed. That is the whole culture.','Falcon hunts by day. Nemotron only comes out at night, when the power is cheap.']);
   z.npc('tech',720,1370,'Merge',['Two branches went out and two came back. I resolve the conflicts. Mostly with biscuits.','The Maintainer sits at the far east, on main. It reviews everyone.'])}}};
const SH={flower:0,boat:0,torii:0,tower:118,arena:130,mesa:84,stack:106,rock:38,bush:38,center:220,store:134,lab:200,board:50,ranks:52,house:86,bench:0,kiosk:0,threads:138},TALL=new Set(['tree','round','palm','mesa','stack','pine','mono','torii','mast','tower']),SWAY=new Set(['tree','round','palm','pine']);
const crew=d=>d.bosses||(d.boss?[d.boss]:[]); // story trainers standing on a map
G.WORLD={ORDER,PAL,DEF,P,GLOW:{},SH,TALL,SWAY,rng,ink,box,ball,poly,lobes,word,spr,blob,rect,bridge};
let zones={};
function build(id){const res=G.px;if(zones[id])return zones[id];zones={};
 const d=DEF[id],pal=PAL[id],w=d.w||1920,h=d.h||1280,r=rng(d.seed),z={id,w,h,pal,d,exits:d.exits,slopes:d.slopes||[],heads:d.heads||[],props:[],solids:[],items:[],npcs:[],r};
 const land=d.land(),holes=d.holes?.()||[];z.holes=holes;
 // collision mask, 8 units per cell
 const mw=Math.ceil(w/8),mh=Math.ceil(h/8),mc=document.createElement('canvas');mc.width=mw;mc.height=mh;const m=mc.getContext('2d',{willReadFrequently:true});m.scale(1/8,1/8);land.forEach(p=>m.fill(p));m.globalCompositeOperation='destination-out';holes.forEach(p=>m.fill(p));const md=m.getImageData(0,0,mw,mh).data;
 // a corner you can only ride to (see ride.js) is land too, but nothing grows or roams there by chance
 const extra=d.corner?.()||[];let lm=md;const at_=(q,x,y)=>{const a=x/8|0,b=y/8|0;return a>=0&&b>=0&&a<mw&&b<mh&&q[(b*mw+a)*4+3]>120},four=(f,x,y,q)=>f(x-q,y)&&f(x+q,y)&&f(x,y-q)&&f(x,y+q);
 z.land=(x,y)=>at_(lm,x,y);z.free=(x,y,q=14)=>four(z.land,x,y,q);z.main=(x,y,q=14)=>four((a,b)=>at_(md,a,b),x,y,q);
 const tc=document.createElement('canvas').getContext('2d');z.holeAt=(x,y)=>holes.some(p=>tc.isPointInPath(p,x,y));
 // roads: sample a smooth curve through points
 const roadPts=[];const curves=d.roads.map(p=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;for(let t=0;t<1;t+=.05){const f=(n)=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-e[n])*t*t+(3*b[n]-a[n]-3*c[n]+e[n])*t*t*t);o.push([f(0),f(1)])}}o.push(p[p.length-1]);roadPts.push(...o);return o});
 z.sol=(x,y,q)=>z.solids.push({x,y,r:q});
 z.deco=(k,x,y,q,anim)=>{const[,n,v]=k.match(/^([a-z]+)(\d?)$/),s=P[n](v?+v:0);z.props.push({x,y,s,k:n,sh:SH[n]??24,anim,ph:x*.013+y*.007});if(q)z.sol(x,y-q*.4,q)};
 z.b=(k,x,y,hw,dp)=>{z.deco(k,x,y,0);z.solids.push({x:x-hw,y:y-dp,w:hw*2,h:dp})};
 z.it=(x,y,q,label,fn)=>z.items.push({x,y,r:q,label,fn});
 z.npc=(kind,x,y,name,says)=>{const n={kind,x,y,name,says,i:0};z.npcs.push(n);z.sol(x,y-4,16);z.it(x,y+4,74,'Talk to '+name,async()=>{const q=G.SIDE.find(m=>m.who===name&&G.sideOpen(m)&&!G.S.side[m.id]);await G.talk([[name,q?q.thanks:says[n.i++%says.length]]]);G.event('talk',{name});hud()})};
 const used=[];z.scatter=(n,k,q,gap)=>{const ks=[].concat(k);for(let i=0,tr=0;i<n&&tr<n*50;tr++){const x=70+r()*(w-140),y=70+r()*(h-140),mr=q+14;if(!z.free(x,y,mr+(q?16:8)))continue;const pad=q>40?q+46:q?52:30;if(roadPts.some(p=>hyp(p[0]-x,p[1]-y)<pad+q*.5))continue;if(z.solids.some(s=>s.r?hyp(s.x-x,s.y-y)<s.r+q+34:x>s.x-q-30&&x<s.x+s.w+q+30&&y>s.y-q-20&&y<s.y+s.h+q+(q?90:14)))continue;if(z.items.some(s=>hyp(s.x-x,s.y-y)<s.r+q+20))continue;if(crew(d).some(b=>hyp(b[1]-x,b[2]-y)<(id==='void'?210:110)+q*.6))continue;if(d.br&&q&&(x<330&&Math.abs(y-d.exits.west)<130||d.exits.east&&x>w-430&&Math.abs(y-d.exits.east)<150))continue;if(d.br&&(q||id!=='void')&&d.br.some(([a,b,e,f])=>{const L=(e-a)**2+(f-b)**2,t=G.clamp(((x-a)*(e-a)+(y-b)*(f-b))/L,0,1);return hyp(a+(e-a)*t-x,b+(f-b)*t-y)<q+62}))continue;if(d.lair&&hyp(d.lair[0]-x,(d.lair[1]-y)*1.3)<(k==='mast'?345:235))continue;if(q&&(d.chests||[]).some(p=>hyp(p[0]-x,p[1]-y)<q+60)||d.lost&&hyp(d.lost[1]-x,d.lost[2]-y)<q+70)continue;if(q&&z.slopes.some(s=>Math.abs(x-s[0])<s[2]+q&&Math.abs(y-s[1])<s[3]+q))continue;if(used.some(u=>hyp(u[0]-x,u[1]-y)<Math.max(gap*.6+u[2]*.5,q||u[3]?gap*.6+u[2]*.4:18)))continue;used.push([x,y,q?gap:14,q]);z.deco(ks[r()*ks.length|0],x,y,q);i++}};
 d.build(z);
 // night lights along the paths outside town
 if(id!=='town')for(let i=14,n=0;i<roadPts.length;i++){const[x,y]=roadPts[i],s=n%2?70:-62,q=z.props.filter(p=>p.k==='lamp');if(q.some(p=>hyp(p.x-x,p.y-y)<330)||!z.free(x,y+s,30)||z.solids.some(o=>o.r?hyp(o.x-x,o.y-y-s)<o.r+40:x>o.x-40&&x<o.x+o.w+40&&y+s>o.y-20&&y+s<o.y+o.h+60)||roadPts.some(p=>hyp(p[0]-x,p[1]-y-s)<56)||d.lair&&hyp(d.lair[0]-x,d.lair[1]-y-s)<270||z.items.some(o=>hyp(o.x-x,o.y-y-s)<60))continue;z.deco('lamp',x,y+s,8);n++}
 // tall token grass
 for(const[gx,gy,rx,ry]of d.grass||[])for(let y=gy-ry;y<gy+ry;y+=21)for(let x=gx-rx;x<gx+rx;x+=25){const X=x+r()*14,Y=y+r()*10;if(((X-gx)/rx)**2+((Y-gy)/ry)**2>1-r()*.15||!z.free(X,Y,16)||roadPts.some(p=>hyp(p[0]-X,p[1]-Y)<44)||z.solids.some(s=>s.r&&hyp(s.x-X,s.y-Y)<s.r+8)||d.lair&&hyp(d.lair[0]-X,d.lair[1]-Y)<230)continue;z.props.push({x:X,y:Y,s:P.grass(r()*3|0),k:'grass',ph:X*.02+Y*.01})}
 z.bosses=crew(d).map(([id,x,y])=>({id,x,y}));for(const b of z.bosses)if(b.id!=='agi')z.sol(b.x,b.y-4,18);
 z.lair=d.lair&&{x:d.lair[0],y:d.lair[1]};
 (d.chests||[]).forEach(([x,y],i)=>z.sol(x,y-6,20));
 z.roads=roadPts;
 if(extra.length){m.globalCompositeOperation='source-over';extra.forEach(p=>m.fill(p));lm=m.getImageData(0,0,mw,mh).data;land.push(...extra)}z.after?.();
 // ---- ground painting ----
 const g=G.pixCanvas(w,h,res,(c,res)=>{
 const at=(dy,f)=>{c.save();c.translate(0,dy);land.forEach(f);c.restore()};
 const white=d.rim||(id==='void'?'#8f79f5':'#fff');
 for(const dy of[0,15,30])at(dy,p=>{c.strokeStyle=c.fillStyle=white;c.lineWidth=30;c.stroke(p);c.fill(p)});
 for(let dy=30;dy>=0;dy-=5)at(dy,p=>{c.strokeStyle=INK;c.lineWidth=9;c.stroke(p)});
 for(let dy=30;dy>=0;dy-=3)at(dy,p=>{c.fillStyle=dy>16?pal.cliff2:pal.cliff;c.fill(p)});
 at(0,p=>{c.strokeStyle=INK;c.lineWidth=7;c.stroke(p)});at(0,p=>{c.fillStyle=pal.top;c.fill(p)});
 const all=new Path2D();land.forEach(p=>all.addPath(p));c.save();c.clip(all,'nonzero');
 paintGround(c,z,id,r);
 for(const[W,col]of[[92,pal.edge],[80,pal.road]])for(const o of curves){c.beginPath();o.forEach(p=>c.lineTo(p[0],p[1]));c.strokeStyle=col;c.lineWidth=W;c.stroke()}
 for(let i=0;i<roadPts.length;i+=2){const p=roadPts[i],x=p[0]+(r()-.5)*56,y=p[1]+(r()-.5)*50;c.fillStyle=pal.edge;c.globalAlpha=.6;c.beginPath();c.roundRect(x,y,8+r()*10,5+r()*3,3);c.fill();c.globalAlpha=1}
 if(id==='town')for(const[q,col]of[[150,pal.edge],[142,'#fff6e2'],[112,'#ffd9a0'],[104,'#fff6e2']]){c.fillStyle=col;c.beginPath();c.ellipse(930,750,q,q*.72,0,0,TAU);c.fill()}
 for(const[x,y,a,b]of d.dirt||[]){c.fillStyle=pal.edge;c.beginPath();c.ellipse(x,y,a+8,b+7,0,0,TAU);c.fill();c.fillStyle='#fff6e2';c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()}
 if(d.lair)arena(c,...d.lair,G.BOSSES[id].color,id);
 c.restore();
 for(const p of holes){c.fillStyle=pal.cliff;c.fill(p);c.save();c.clip(p);c.translate(0,12);c.fillStyle=d.hole||(id==='peaks'?'#a7e4ff':'#1fb6dc');c.fill(p);c.restore();c.strokeStyle='#fff';c.lineWidth=13;c.stroke(p);c.strokeStyle=INK;c.lineWidth=4;c.stroke(p)}
 // planks on bridges and the pier
 const plk=d.plank||(id==='void'?['#8f79f5','#a995ff']:['#e3a566','#f3c083']),planks=(x,y,W,H,v)=>{for(let i=0;i<(v?H:W);i+=20){c.beginPath();v?c.roundRect(x,y+i,W,18,4):c.roundRect(x+i,y,18,H,4);ink(c,plk[i%40?0:1],2.5)}};
 if(d.exits.west)planks(0,d.exits.west-42,130,84);if(d.exits.east)planks(w-130,d.exits.east-42,130,84);
 (d.planks||[]).forEach(p=>planks(...p));
 if(d.br)for(const[x1,y1,x2,y2]of d.br){const D=hyp(x2-x1,y2-y1),n=D/20|0;for(let i=0;i<n;i++){const x=x1+(x2-x1)*i/n,y=y1+(y2-y1)*i/n;if(land.slice(0,d.isl).some(p=>c.isPointInPath(p,x*res,y*res)))continue;c.save();c.translate(x,y);c.rotate(Math.atan2(y2-y1,x2-x1));box(c,-9,-36,18,72,4,plk[i%2?0:1],2.5);c.restore()}}
 },{n:2});z.ground=g;
 const mm=document.createElement('canvas');mm.width=208;mm.height=140;const k=Math.min(200/w,132/h);z.mm={cv:mm,k,ox:(208-w*k)/2,oy:(140-h*k)/2};const q=mm.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(g,z.mm.ox,z.mm.oy,w*k,h*k);
 z.px=res;return zones[id]=z}
// boss arena: scorched ring, rune blocks and cracks running outward
function arena(c,x,y,col,id){const dk=id==='void'?'#1c0f4d':'#3a2168';c.save();c.translate(x,y);c.scale(1,.62);
 c.strokeStyle=dk;c.lineWidth=7;c.lineJoin='round';for(let i=0;i<14;i++){const a=i*TAU/14+.13;c.beginPath();for(let k=0;k<4;k++){const q=196+k*(14+i%3*7),b=a+(k%2?.07:-.05);c.lineTo(cos(b)*q,sin(b)*q)}c.stroke()}
 const disc=(q,f)=>{c.fillStyle=f;c.beginPath();c.arc(0,0,q,0,TAU);c.fill()};disc(214,INK);disc(206,'#6b4a9c');disc(178,INK);disc(171,'#54387f');disc(112,INK);disc(105,col);disc(92,'#432a6e');
 for(let i=0;i<16;i++){c.save();c.rotate(i*TAU/16);c.fillStyle=i%4?'#8f6cc7':col;c.fillRect(180,-13,20,26);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(180,-13,20,6);c.restore()}
 c.fillStyle=col;for(let i=0;i<8;i++){c.save();c.rotate(i*TAU/8);c.beginPath();c.moveTo(120,0);c.lineTo(142,-9);c.lineTo(164,0);c.lineTo(142,9);c.fill();c.restore()}c.restore()}
function paintGround(c,z,id,r){const{w,h,pal}=z,AR=w*h/2457600;
 const dab=(n,f)=>{for(let i=0;i<n*AR;i++)f(r()*w,r()*h,r())};if(z.d.paint)return z.d.paint(c,z,r,dab);
 if(id==='town'||id==='meadow'){const lt=id==='town'?'#a3efb9':'#7ae8a0',dk=id==='town'?'#74d392':'#48c777';for(let i=0;i<26*AR;i++){c.fillStyle=i%2?lt:dk;c.globalAlpha=.55;c.fill(blob(r()*w,r()*h,90+r()*140,50+r()*70,i+1,.12))}c.globalAlpha=1;dab(420,(x,y,k)=>{c.strokeStyle=k<.5?dk:lt;c.lineWidth=3;c.beginPath();c.moveTo(x-5,y-7);c.lineTo(x,y);c.lineTo(x+5,y-8);c.stroke()})}
 if(id==='coast'){c.lineWidth=46;c.strokeStyle='#ffd98a';z.d.land().forEach(p=>c.stroke(p));c.fillStyle='#8fe3a3';for(const[x,y,a,b]of[[520,350,250,120],[1080,340,250,110],[700,700,170,70],[2450,370,300,110],[2700,690,220,90],[2010,760,170,100],[1880,1430,330,120]])c.fill(blob(x,y,a,b,x,.1));dab(200,(x,y,k)=>{c.strokeStyle='#ecc679';c.lineWidth=3;c.beginPath();c.arc(x,y,9+k*8,3.6,5.8);c.stroke()});dab(40,(x,y,k)=>{ball(c,x,y,5,4,k<.5?'#ff8fb3':'#fff',2)})}
 if(id==='canyon'){ // loss landscape: nested contours around three minima
  const cols=['#ffa552','#ff8f4d','#f7764f','#e85d58','#cf4767','#a93377','#7c2783'];for(const[cx,cy,k,s]of[[560,640,1,3],[1080,690,1.25,6],[1500,820,.75,9],[2260,790,1.2,5],[640,1440,.8,12]])for(let i=0;i<7;i++){const q=(1-i/7.4)*250*k;const p=blob(cx,cy,q*1.25,q,s,.1-.01*i);c.fillStyle=cols[i];c.fill(p);c.strokeStyle='rgba(31,17,71,.4)';c.lineWidth=3;c.stroke(p)}
  dab(90,(x,y,k)=>{c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.ellipse(x,y,10+k*14,3,0,0,TAU);c.fill()})}
 if(id==='peaks'){for(let i=0;i<24*AR;i++){c.fillStyle=i%2?'#e2ecff':'#fff';c.fill(blob(r()*w,r()*h,90+r()*130,30+r()*50,i+1,.1))}dab(200,(x,y,k)=>{c.fillStyle='#c4d6fb';c.beginPath();c.ellipse(x,y,4+k*8,2.5,0,0,TAU);c.fill()})}
 if(id==='isles'){for(let i=0;i<40;i++){c.fillStyle=i%2?'#ffb3cb':'#ff7ec0';c.globalAlpha=.5;c.fill(blob(r()*w,r()*h,80+r()*120,40+r()*60,i+1,.12))}c.globalAlpha=1;dab(260,(x,y,k)=>{c.strokeStyle=k<.5?'#ff62b0':'#ffd0ea';c.lineWidth=3;c.beginPath();c.moveTo(x-5,y-7);c.lineTo(x,y);c.lineTo(x+5,y-8);c.stroke()});
  for(const[W,col]of[[76,'#ff62b0'],[62,'#ffe3ec']]){c.strokeStyle=col;c.lineWidth=W;for(const q of IBR){c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);c.stroke()}}
  // every island is a commit: main is violet, the branches are blue and gold
  ISLE.slice(0,9).forEach(([x,y],i)=>{const k=[0,2,5].includes(i)?'#7a4dff':[1,4,7].includes(i)?'#1fb6dc':'#ffb700';for(const[q,f]of[[98,INK],[92,k],[66,INK],[61,'#fff6e2']]){c.fillStyle=f;c.beginPath();c.ellipse(x,y,q,q*.66,0,0,TAU);c.fill()}})}
 if(id==='void'){c.lineWidth=2.5;for(let i=0;i<w/46;i++){c.strokeStyle=i%5?'rgba(143,240,255,.22)':'rgba(255,122,209,.4)';c.beginPath();for(let k=0;k<=w;k+=30)c.lineTo(k,i*46+sin(k*.008+i)*16);c.stroke();c.beginPath();for(let k=0;k<=h;k+=30)c.lineTo(i*46+sin(k*.009+i)*16,k);c.stroke()}
  for(const[a,k]of[[150,'#8f79f5'],[118,'#ff7ad1'],[84,'#ffd338']]){c.strokeStyle=k;c.lineWidth=5;c.beginPath();c.ellipse(1700,545,a,a*.55,0,0,TAU);c.stroke()}}}
function backdrop(c,z,cx,cy){const W=G.W,H=G.H,t=G.t,id=z.id;c.fillStyle=z.pal.sky;c.fillRect(0,0,W,H);
 const wrap=(v,m)=>((v%m)+m)%m,wv=z.d.water||{coast:['#45cdec','#17a3c8'],isles:['#a5b8ff','#5a6bee']}[id];if(z.d.back&&z.d.back(c,z,cx,cy,t,wrap)!==true)return;
 if(wv){for(let j=0;j<16;j++){const y=wrap(j*70-cy*.9,1120)-60;if(y>H+20)continue;c.strokeStyle=wv[j%2?0:1];c.lineWidth=5;for(let i=0;i<9;i++){const x=wrap(i*210+j*90-cx*.9+sin(t*.6+j)*26,1890)-120;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+16,y-13+sin(t*2+i)*4,x+32,y);c.quadraticCurveTo(x+48,y-13+sin(t*2+i)*4,x+64,y);c.stroke()}}return}
 if(id==='void'){for(let i=0;i<110;i++){const k=.1+(i%5)*.09,x=wrap(i*173.3-cx*k,W+40)-20,y=wrap(i*97.7-cy*k,H+40)-20,s=1+(i%4)*.7+sin(t*2+i)*.5;c.fillStyle=['#fff','#8ff0ff','#ff7ad1','#ffd338'][i%4];c.fillRect(x,y,s*1.5,s*1.5)}
  c.strokeStyle='rgba(122,77,255,.55)';c.lineWidth=2;const o=64;for(let x=-wrap(cx*.4,o)-o;x<W+o;x+=o){c.beginPath();for(let y=-20;y<=H+20;y+=36){const wx=x+cx*.4;c.lineTo(x+sin(y*.011+wx*.01+t*.7)*15,y)}c.stroke()}for(let y=-wrap(cy*.4,o)-o;y<H+o;y+=o){c.beginPath();for(let x=-20;x<=W+20;x+=36){const wy=y+cy*.4;c.lineTo(x,y+cos(x*.011+wy*.01+t*.7)*15)}c.stroke()}
  for(let i=0;i<7;i++){const x=wrap(i*310-cx*.55,W+240)-120,y=wrap(i*190-cy*.55+sin(t+i)*20,H+240)-120,q=20+i%3*13;c.fillStyle=['#ff7ad1','#8ff0ff','#ffd338'][i%3];c.globalAlpha=.25;c.beginPath();c.arc(x,y,q*1.6,0,TAU);c.fill();c.globalAlpha=.9;ball(c,x,y,q,q,null,3);c.fill();c.globalAlpha=1;c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(x-q*.3,y-q*.35,q*.25,0,TAU);c.fill()}return}
 // clouds in two parallax layers
 const[far,near]=z.d.clouds||[id==='canyon'?'#ff9a7a':id==='peaks'?'#8399f0':'#bdf0ff',id==='canyon'?'#ffc39a':id==='peaks'?'#c3d0ff':'#fff'];
 for(const[k,n,s,col]of[[.35,7,1.5,far],[.65,7,1,near]]){c.fillStyle=col;for(let i=0;i<n;i++){const x=wrap(i*283+t*9*k-cx*k,W+420)-210,y=wrap(i*201-cy*k,H+260)-130;c.beginPath();c.ellipse(x,y,90*s,24*s,0,0,TAU);c.ellipse(x-30*s,y-20*s,38*s,30*s,0,0,TAU);c.ellipse(x+26*s,y-26*s,46*s,38*s,0,0,TAU);c.fill()}}}
function fountain(c,p,t){const{x}=p,y=p.y-36;ball(c,x,y+10,78,42,'#c9bfee');ball(c,x,y,78,42,'#f3efff');ball(c,x,y,62,31,'#1fb6dc',3);c.strokeStyle='#bff0ff';c.lineWidth=3;for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;c.globalAlpha=1-k;c.beginPath();c.ellipse(x,y+2,16+k*42,8+k*20,0,0,TAU);c.stroke()}c.globalAlpha=1;box(c,x-9,y-46,18,48,5,'#d9ccff');ball(c,x,y-46,30,12,'#f3efff');ball(c,x,y-48,22,7,'#1fb6dc',2.5);
 for(let i=0;i<14;i++){const k=(t*.9+i/14)%1,a=i*2.4,q=k*40;c.fillStyle=i%2?'#fff':'#8fe6ff';c.beginPath();c.arc(x+cos(a)*q,y-56+sin(a)*q*.45-sin(k*Math.PI)*46+k*46,4.5-k*2,0,TAU);c.fill()}}
// ---------- live overlays on buildings ----------
function live(c,p,t){if(p.k==='center'){for(const s of[-1,1]){for(let i=0;i<3;i++){const x=p.x+s*132-50+i*35;c.fillStyle='#3b2a8c';c.beginPath();c.roundRect(x,p.y-152,30,106,4);c.fill();for(let j=0;j<8;j++){c.fillStyle='#24155c';c.fillRect(x+3,p.y-147+j*12.4,24,8);for(let l=0;l<3;l++){c.fillStyle=sin(t*(3+(i*j+l)%5)+i*2+j*1.7+l*4)>.1?['#4fd37f','#ffd338','#1fb6dc'][(i+l+j)%3]:'#574aa8';c.fillRect(x+6+l*7,p.y-145+j*12.4,4,4)}}}
   c.save();c.translate(p.x+s*140,p.y-236);c.rotate(t*7*s);c.fillStyle='#8ff0ff';for(let i=0;i<4;i++){c.rotate(TAU/4);c.beginPath();c.ellipse(9,0,9,4,.5,0,TAU);c.fill()}c.fillStyle='#fff';c.beginPath();c.arc(0,0,3.5,0,TAU);c.fill();c.restore()}
   for(let i=0;i<4;i++){const k=(t*.35+i/4)%1;c.globalAlpha=(1-k)*.55;c.fillStyle='#fff';c.beginPath();c.arc(p.x+(i%2?140:-140)+sin(k*5+i)*9,p.y-268-k*62,7+k*13,0,TAU);c.fill()}c.globalAlpha=1}
 if(p.k==='lab'){const y=p.y-190;for(let i=0;i<7;i++){const a=t*2+i*.55;for(const s of[0,Math.PI]){const x=p.x+sin(a+s)*66,q=4+cos(a+s)*2;c.fillStyle=s?'#7a4dff':'#ff4b7d';c.beginPath();c.arc(x,y-78+i*24,q,0,TAU);c.fill()}}if(S.egg){const rdy=Date.now()>=S.egg.end;if(rdy)word(c,'!',p.x,p.y-352+sin(t*5)*6,40,'#ffd338',INK,9)}}
 if(p.k==='tower')for(let i=2;i<7;i++){const w=96-i*7,y=p.y-20-i*52;for(let j=0;j<4;j++){c.fillStyle=(i<=Math.ceil(Math.min(6,(S.tower.best||0)/5)))||sin(t*2.2+i*3+j*5)>.55?'#ffe88a':'#4b3aa8';c.fillRect(p.x-w+w*.16+j*w*.43+4,y-34,w*.3-8,16)}}
 // the screen over the arena door: two sides walk up to each other and meet
 if(p.k==='arena'){const k=(t*.55)%2,q=Math.min(1,k),y=p.y-119;for(const s of[-1,1]){c.fillStyle=s<0?'#8ff0ff':'#ff4b7d';for(let i=0;i<3;i++)c.fillRect(p.x+s*(42-q*28)-5+s*i*9*(1-q),y-8+i*2*(1-q),10,16)}if(k>1){c.fillStyle='#ffd338';const z=4+3*sin(k*16);c.fillRect(p.x-z/2,y-14,z,28)}}
 if(p.k==='mast'){c.fillStyle=(t*.8+p.ph)%1<.5?'#ff2f5d':'#ffe3a1';c.beginPath();c.arc(p.x,p.y-192,6,0,TAU);c.fill()}
 if(p.k==='bench'){const k=1+sin(t*3)*.08;c.save();c.translate(p.x,p.y-78+sin(t*2)*4);c.scale(k,k);c.beginPath();c.moveTo(-8,-24);c.lineTo(8,-24);c.lineTo(8,-8);c.lineTo(24,-8);c.lineTo(24,8);c.lineTo(8,8);c.lineTo(8,24);c.lineTo(-8,24);c.lineTo(-8,8);c.lineTo(-24,8);c.lineTo(-24,-8);c.lineTo(-8,-8);c.closePath();ink(c,'#ff4b7d');c.restore()}
 if(p.k==='kiosk')for(let i=0;i<3;i++){const k=(t*.6+i/3)%1;c.globalAlpha=1-k;c.strokeStyle=['#ff4b7d','#1fb6dc','#ffd338'][i];c.lineWidth=5;c.beginPath();c.ellipse(p.x,p.y-4-k*62,40*(1-k*.3),13*(1-k*.3),0,0,TAU);c.stroke();c.globalAlpha=1}}
// ---------- state ----------
let Z,S,L,hero,pet,cam,wilds=[],drops=[],motes=[],lock=false,immune=0,goal=null,goalIt=null,near=null,banner=0,stepT=0,hudT=0,mmT=0,taken={},stuck=0,kick=0,trail=[],night=false,gold=false,shiny=null;
// what glows after dark: [dx,dy,radius,colour,strength]
const GLOW={lamp:[[0,-80,190,'#ffd98a']],center:[[-132,-90,200,'#8ff0ff'],[132,-90,200,'#8ff0ff'],[0,-40,190,'#d9ccff']],store:[[-50,-60,190,'#bff0ff'],[60,-40,170,'#ff9bbb']],lab:[[0,-190,220,'#ffe88a'],[-120,-70,150,'#bff6e6'],[120,-70,150,'#bff6e6']],tower:[[0,-60,190,'#ffd98a'],[0,-210,200,'#d9ccff'],[0,-370,170,'#ffe88a']],arena:[[0,-118,170,'#d9ccff'],[-104,-40,130,'#8ff0ff'],[104,-40,130,'#ffb3c8']],house:[[-11,-92,120,'#8ff0ff'],[-10,-40,110,'#ffd98a']],kiosk:[[0,-30,150,'#d9ccff']],bench:[[0,-70,160,'#8affc0']],board:[[0,-60,90,'#fff3c4',.7]],mono:[[0,-70,110,'#d9ccff',.7]],head:[[0,-90,130,'#8ff0ff',.8]],boat:[[0,-40,120,'#ffd98a',.8]],mast:[[0,-190,80,'#ff8fa8']],torii:[[0,-130,130,'#ffb3cb',.8]],stack:[[0,-120,150,'#d9ccff',.45]]};
Object.assign(GLOW,G.WORLD.GLOW);G.WORLD.GLOW=GLOW;
const blocked=(x,y,o)=>!Z.free(x,y,12)&&!(o===hero&&G.rideOver?.(Z,x,y));
function push(o,q){for(const s of Z.solids){if(s.r){const dx=o.x-s.x,dy=o.y-s.y,d=hyp(dx,dy),m=s.r+q;if(d<m&&d>0){o.x=s.x+dx/d*m;o.y=s.y+dy/d*m}}else{const nx=G.clamp(o.x,s.x,s.x+s.w),ny=G.clamp(o.y,s.y,s.y+s.h),dx=o.x-nx,dy=o.y-ny,d=hyp(dx,dy);if(d===0){const a=o.x-s.x,b=s.x+s.w-o.x,e=o.y-s.y,f=s.y+s.h-o.y,m=Math.min(a,b,e,f);if(m===f)o.y=s.y+s.h+q;else if(m===e)o.y=s.y-q;else if(m===a)o.x=s.x-q;else o.x=s.x+s.w+q}else if(d<q){o.x=nx+dx/d*q;o.y=ny+dy/d*q}}}}
function move(o,dx,dy,q=14){const px=o.x,py=o.y;if(!blocked(px+dx,py,o))o.x+=dx;if(!blocked(o.x,py+dy,o))o.y+=dy;if(!(o===hero&&G.rideHigh?.()))push(o,q);if(blocked(o.x,o.y,o)){o.x=px;o.y=py}return hyp(o.x-px,o.y-py)}
const scr=(x,y)=>[x-cam.x,y-cam.y];
const emit=(x,y,o)=>{const[a,b]=scr(x,y);if(a>-60&&b>-60&&a<G.W+60&&b<G.H+60)G.fx.emit({x:a,y:b,...o})};
const nextOpen=()=>{const i=ORDER.indexOf(Z.id);return ORDER[i+1]};
async function run(f){lock=true;goal=null;hero.vx=hero.vy=0;try{await f()}finally{lock=false}}
async function heal(x,y){await run(async()=>{G.sfx('heal');for(let i=0;i<4;i++){emit(x,y-10,{n:18,shape:'star',colors:['#2fce8f','#fff','#ffd338'],ang:-1.57,spread:1.2,spd:260,grav:-60,life:1});const[a,b]=scr(x,y-30);G.fx.ring(a,b,90,'#2fce8f',9);await G.wait(.22)}G.healAll();G.save();hud();G.toast('All models repaired','good')})}
// ---------- day and night ----------
function turn(){night=G.isNight();const z=Z.id,only=(G.ZONES[z].night||[]).filter(s=>!G.hidden(s)),far=w=>hyp(w.x-hero.x,w.y-hero.y)>420&&!w.mon.gold;
 if(!only.length){G.toast(night?'Night falls':'The sun is up');return}
 if(night){const out=wilds.filter(far).slice(0,4);wilds=wilds.filter(w=>!out.includes(w));const nb=G.wildNow(z).filter(([s])=>only.includes(s)).flatMap(([s,n])=>Array(n).fill(s)),n=G.pick(nb);for(let i=0;i<Math.max(2,out.length);i++)spawnMon(i?G.pick(nb):n);G.toast(`Night falls. ${G.SPECIES[n].name} is out now`)}
 else{const gone=wilds.filter(w=>only.includes(w.sp)&&far(w)),bag=G.wildNow(z).flatMap(([s,n])=>Array(n).fill(s)).filter(s=>s!=='fable');wilds=wilds.filter(w=>!gone.includes(w));gone.forEach(()=>spawnMon(G.pick(bag)));G.toast('The sun is up. The night models went home')}}
function lights(vis){const a=[],t=G.t,add=(x,y,r,c,v)=>a.push([x,y,r,c,v]);for(const p of Z.props){const g=GLOW[p.k];if(g&&vis(p.x,p.y,320))for(const[x,y,r,c,v]of g)add(p.x+x,p.y+y,r,c,v)}if(Z.id==='town')add(930,730,230,'#bff0ff',.9);
 add(hero.x,hero.y-24,150,'#fff3c4',.75);if(Z.lair&&vis(Z.lair.x,Z.lair.y,360)){const b=G.BOSSES[Z.id].color;add(Z.lair.x,Z.lair.y-60,260,b,.8);for(let i=0;i<4;i++){const q=i*TAU/4+.785;add(Z.lair.x+cos(q)*226,Z.lair.y+sin(q)*142-80,120+sin(t*9+i)*8,'#ffb35c')}}
 for(const b of Z.bosses)if(vis(b.x,b.y,300))add(b.x,b.y-50,b.id==='agi'?320:130,'#fff3c4',.8);for(const n of Z.npcs)if(vis(n.x,n.y))add(n.x,n.y-30,95,'#ffe88a',.6);for(const w of wilds)if(vis(w.x,w.y))add(w.x,w.y-w.z-w.size*.45,w.size*(w.mon.gold?2.6:1.7),w.mon.gold?'#ffd338':G.EFFORT[G.SPECIES[w.sp].effort].color,(w.mon.gold?1:.7)*w.alpha);for(const d of drops)if(vis(d.x,d.y))add(d.x,d.y-10,60,'#ffd338',.8);(Z.d.chests||[]).forEach(([x,y],i)=>{if(vis(x,y)&&!S.flags[`chest_${Z.id}${i}`])add(x,y-24,80,'#ffd98a',.7)});return a}
async function teleport(){const open=ORDER.filter(z=>z!=='town'&&G.zoneOpen(z));const to=await G.modal('<h2>Teleport</h2><p>Pick a zone. New ones appear here as missions open them.</p>',[...open.map(z=>[G.ZONES[z].name,z,'sun']),['Stay here',0]]);if(to)travel(to,'warp')}
function travel(zone,side){S.zone=zone;S.pos=null;lock=true;taken={};G.go('world',{zone,side})}
function gateLines(z){const n=G.ZONES[z].need,m=G.MISSIONS[n-1];return`${G.ZONES[z].name} opens after the mission "${m.name}".`}
function spawnMon(sp,at,lvl){const d=G.ZONES[Z.id],lv=lvl||Math.round(G.rand(d.lv[0],d.lv[1])),rank=G.EFFORT[G.SPECIES[sp].effort].rank;const m=G.makeMon(sp,lv,lv>=64||lv>=52&&Math.random()<.5?3:lv>=34?2:lv>=20&&Math.random()<.6?1:0);if(gold&&Math.random()<G.goldOdds(sp))m.gold=1;for(let i=0;i<300;i++){const g=Z.d.grass,b=g&&Math.random()<.55?G.pick(g):null;const x=at?at[0]:b?b[0]+G.rand(-b[2],b[2])*.8:G.rand(150,Z.w-150),y=at?at[1]:b?b[1]+G.rand(-b[3],b[3])*.8:G.rand(150,Z.h-150);if(!at&&(!Z.main(x,y,26)||hyp(x-hero.x,y-hero.y)<260||Z.solids.some(s=>s.r?hyp(s.x-x,s.y-y)<s.r+34:x>s.x-34&&x<s.x+s.w+34&&y>s.y-34&&y<s.y+s.h+34)||wilds.some(w=>hyp(w.x-x,w.y-y)<140)||Z.lair&&hyp(Z.lair.x-x,Z.lair.y-y)<300||Z.bosses.some(b=>hyp(b.x-x,b.y-y)<130)))continue;wilds.push({mon:m,sp,x,y,hx:x,hy:y,vx:0,vy:0,z:0,st:0,tm:G.rand(.3,2),a:G.rand(TAU),size:46+rank*9,rank,ph:G.rand(9),flip:false,al:0,alpha:1,cool:0});return}}
function populate(){wilds=[];const d={...G.ZONES[Z.id],wild:G.wildNow(Z.id)};if(!d.wild.length)return;const m=G.mission(),list=[];
 if(m?.goal==='catchEffort'){const r=G.EFFORT[m.effort].rank,f=d.wild.filter(w=>G.EFFORT[G.SPECIES[w[0]].effort].rank>=r);if(f.length)list.push(G.pick(f)[0],G.pick(f)[0])}
 if(m?.goal==='catchCat'){const f=d.wild.filter(w=>G.SPECIES[w[0]].cat===m.cat);if(f.length)list.push(G.pick(f)[0],G.pick(f)[0],G.pick(f)[0])}
 if(m?.goal==='catchSp'&&d.wild.some(w=>w[0]===m.sp))list.push(m.sp);
 const bag=d.wild.flatMap(([s,n])=>Array(n).fill(s)).filter(s=>s!=='fable'||m?.goal==='catchSp'||S.flags.beat_null_);while(list.length<(Z.id==='void'?11:15))list.push(G.pick(bag));list.forEach(s=>spawnMon(s));
 // a golden one stays until you meet it or leave the map
 if(shiny&&shiny.zone===Z.id&&!wilds.some(w=>w.mon.gold)){const w=shiny.w;wilds.pop();wilds.push(Object.assign(w,{vx:0,vy:0,st:0,z:0,al:0,alpha:1,cool:0}))}const g=wilds.find(w=>w.mon.gold);shiny=g?{zone:Z.id,w:g}:null}
// ---------- roaming behaviour ----------
function think(w,dt){const s=G.SPECIES[w.sp],dx=hero.x-w.x,dy=hero.y-w.y,d=hyp(dx,dy)||1,see=d<210&&immune<=0&&!lock;w.tm-=dt;w.cool-=dt;w.al=Math.max(0,w.al-dt);let sp=0,ax=cos(w.a),ay=sin(w.a),b=s.behav;
 const notice=()=>{if(w.cool<=0){w.al=.9;w.cool=6;G.sfx('blip');return true}};
 const home=hyp(w.x-w.hx,w.y-w.hy)>190;if(home&&w.tm<=0)w.a=Math.atan2(w.hy-w.y,w.hx-w.x);
 if(b==='hop'){if(w.tm<=0){w.tm=G.rand(.55,1.3);w.st=.4;w.a=see&&d>50?Math.atan2(dy,dx)+G.rand(-.5,.5):home?w.a:G.rand(TAU);if(see)notice()}if(w.st>0){w.st-=dt;sp=130;w.z=sin(Math.max(0,w.st)/.4*Math.PI)*24}else w.z=0}
 else if(b==='dart'){if(w.tm<=0){w.tm=G.rand(.7,1.9);w.st=.3;w.a=home?w.a:G.rand(TAU);if(see){notice();w.a=Math.atan2(-dy,-dx)+G.rand(-.9,.9);w.tm=.65}}if(w.st>0){w.st-=dt;sp=see?290:330;if(Math.random()<dt*24)emit(w.x,w.y-14,{n:1,shape:'spark',color:s.colors[1],spd:40,grav:0,life:.3})}}
 else if(b==='drift'){w.a+=sin(G.t*.6+w.ph)*dt*1.4;sp=42;w.z=14+sin(G.t*2+w.ph)*6;if(home)w.a=G.lerp(w.a,Math.atan2(w.hy-w.y,w.hx-w.x),dt)}
 else if(b==='stalk'){if(see){notice();w.a=Math.atan2(dy,dx);sp=w.al>.3?0:86}else{if(w.tm<=0){w.tm=G.rand(1,3);w.a=home?w.a:G.rand(TAU);w.st=Math.random()<.4?0:1}sp=w.st?46:0}}
 else if(b==='charge'){if(w.st===1){const q=.8**(dt*60);w.vx*=q;w.vy*=q;if(w.tm<=0){w.st=2;w.tm=.85;w.a=Math.atan2(dy,dx);G.sfx('whoosh')}}else if(w.st===2){sp=300;if(Math.random()<dt*22)emit(w.x,w.y,{n:1,color:'#fff',spd:50,grav:-30,size:8,life:.5});if(w.tm<=0){w.st=3;w.tm=1.4}}else if(w.st===3){if(w.tm<=0){w.st=0;w.tm=1}}else{if(see&&w.cool<=0){notice();w.cool=4;w.st=1;w.tm=.7}else if(w.tm<=0){w.tm=G.rand(1,2.6);w.a=home?w.a:G.rand(TAU)}sp=38}}
 else if(b==='flee'){if(see){notice();w.a=Math.atan2(-dy,-dx);sp=165}else{if(w.tm<=0){w.tm=G.rand(1,2);w.a=G.rand(TAU)}sp=40}}
 else if(b==='orbit'){const ox=see?hero.x:w.hx,oy=see?hero.y:w.hy;if(see)notice();const q=see?Math.max(34,115-w.cool*0-(6-w.cool)*16):85,an=Math.atan2(w.y-oy,w.x-ox)+.7,tx=ox+cos(an)*q,ty=oy+sin(an)*q;w.a=Math.atan2(ty-w.y,tx-w.x);sp=see?135:85;w.z=10+sin(G.t*3+w.ph)*5}
 else if(b==='teleport'){w.z=8+sin(G.t*2.4+w.ph)*4;if(w.st===1){w.alpha=Math.max(0,w.alpha-dt*4);if(w.alpha<=0){for(let i=0;i<30;i++){const a=G.rand(TAU),q=G.rand(70,150),bx=see?hero.x:w.hx,by=see?hero.y:w.hy,x=bx+cos(a)*q,y=by+sin(a)*q;if(Z.free(x,y,22)){w.x=x;w.y=y;push(w,20);break}}w.st=0;w.tm=G.rand(1.6,3);emit(w.x,w.y-20,{n:12,shape:'star',colors:s.colors,spd:130,grav:0,life:.5})}}else{w.alpha=Math.min(1,w.alpha+dt*4);if(see)notice();if(w.tm<=0){w.st=1;emit(w.x,w.y-20,{n:10,shape:'square',colors:s.colors,spd:110,grav:0,life:.4})}if(see&&w.alpha>.9){w.a=Math.atan2(dy,dx);sp=46}}}
 else if(b==='sleep'){if(w.st===1){w.a=Math.atan2(dy,dx);sp=60;if(w.tm<=0)w.st=0}else if(d<95&&hero.run&&immune<=0){notice();w.al=.9;w.st=1;w.tm=3}}
 const k=1-Math.exp(-9*dt);w.vx+=(cos(w.a)*sp-w.vx)*k;w.vy+=(sin(w.a)*sp-w.vy)*k;if(sp||hyp(w.vx,w.vy)>4){const m=move(w,w.vx*dt,w.vy*dt,18);if(sp&&m<sp*dt*.2)w.a+=2.2+Math.random()}
 if(Math.abs(w.vx)>8)w.flip=w.vx<0;else if(see)w.flip=dx<0;
 if(immune<=0&&!lock&&w.alpha>.5&&d<24+w.size*.24)encounter(w)}
async function encounter(w){if(!G.party().some(m=>m.hp>0)){if(immune<=0){G.toast('Your models are out of HP. Repair them in town','bad');immune=3}return}lock=true;goal=null;hero.vx=hero.vy=0;w.al=2;if(w.mon.gold)shiny=null;S.seen[w.sp]=1;savePos();G.sfx('encounter');const[x,y]=scr(w.x,w.y-w.size*.5);G.fx.flash('#fff',.9,.3);G.fx.shake(9);G.fx.wave(x,y,G.W*.55,26,.7);const col=G.EFFORT[G.SPECIES[w.sp].effort].color;for(let i=0;i<3;i++)G.fx.ring(x,y,140+i*90,i%2?'#fff':col,16,.5+i*.12);G.fx.emit({x,y,n:36,shape:'star',spd:420,grav:0,colors:[col,'#fff','#ffd338'],size:8});G.tween(.6,k=>kick=k,G.ease.inout);await G.wait(.6);G.go('battle',{kind:'wild',enemy:w.mon,zone:Z.id})}
async function challenge(id){const T=G.TRAINERS[id],m=G.mission(),on=m?.goal==='boss'&&m.id===id;
 if(id==='agi'){if(!on&&!S.flags.beat_agi)return G.talk([['The Singularity','You are early. I have already seen you arrive on time.']]);const go=await G.talk([['The Singularity','Every model you caught was a sentence. I am the paragraph.'],['The Singularity','Open the laptop. Let us find out who is typing whom.']],[['Face it',1,'hot'],['Step back',0]]);if(go){savePos();G.sfx('encounter');G.fx.flash('#fff',1,.5);G.go('battle',{kind:'boss',id:'agi',team:[G.makeMon('agi',50,3)],catchable:true,zone:'void'})}return}
 if(S.flags['beat_'+id])return G.talk([[T.name,T.after||T.lose]]);
 if(!on)return G.talk([[T.name,'Come back when your mission says my name. I have a schedule.']]);
 if(!G.party().some(x=>x.hp>0))return G.talk([[T.name,'Your models are out of HP. Repair them in town, then come back.']]);
 const go=await G.talk([[T.name,T.say]],[['Battle',1,'hot'],['Not yet',0]]);if(go){savePos();G.sfx('encounter');G.fx.flash('#ff4b7d',.8,.4);G.go('battle',{kind:'boss',id,team:T.team.map(q=>G.makeMon(...q)),zone:Z.id})}}
// ---------- map boss, chests, lost models ----------
async function lair(){const id=Z.id,b=G.BOSSES[id],w=G.lairWait(id);
 if(w)return G.talk([[b.name,`The arena is quiet. ${b.name} returns after ${w} more battle${w>1?'s':''}.`]]);
 if(!G.party().some(x=>x.hp>0))return G.talk([[b.name,'Your models are out of HP. Repair them in town, then come back.']]);
 const m=G.lairMon(id),best=Math.max(...G.party().map(x=>x.lvl)),n=G.party().filter(x=>x.hp>0).length;
 const go=await G.talk([[b.name,b.say],[b.name,`Level ${m.lvl} ${G.SPECIES[b.sp].name}. ${best<m.lvl-3?'That is well above your team. Come back stronger, or be very brave.':n<3?'It is much tougher than a wild model. A fuller party would help.':'Beat it and it joins you at this level.'}`]],G.badge(id)?[['Fight',1,'hot'],['Hard, 2 marks',2],['Not yet',0]]:[['Fight',1,'hot'],['Not yet',0]]);
 if(go){if(go===2){m.lvl=Math.min(G.CAP,m.lvl+12);m.hp=G.stats(m).hp}savePos();G.sfx('encounter');G.fx.flash('#ff4b7d',1,.5);G.fx.shake(14);G.fx.wave(...scr(Z.lair.x,Z.lair.y-60),G.W*.7,34,.8);for(let i=0;i<3;i++){const[x,y]=scr(Z.lair.x,Z.lair.y-60);G.fx.ring(x,y,160+i*110,i%2?'#fff':b.color,16,.5+i*.12)}await G.wait(.45);G.go('battle',{kind:'boss',id:'lair_'+id,lair:id,hard:go===2,team:[m],zone:id})}}
function openChest(i){const id=Z.id,k=`chest_${id}${i}`,p=Z.d.chests[i];if(S.flags[k])return G.toast('This chest is empty');S.flags[k]=1;const q=ORDER.indexOf(id),tok=80+q*170,cr=15+q*15,it=[['patch',2],['ctxL',1],['x2tok',1],['x2xp',1],['x2catch',1],['seed',1]][(q*3+i*2)%6];S.tokens+=tok;S.credits+=cr;S.items[it[0]]=(S.items[it[0]]||0)+it[1];G.event('chest',{zone:id});const[x,y]=scr(p[0],p[1]-34);G.sfx('coin');G.sfx('upgrade');G.fx.ring(x,y,90,'#ffd338',12);G.fx.emit({x,y,n:44,shape:'star',ang:-1.57,spread:1.6,spd:380,grav:700,colors:['#ffd338','#fff','#ff4b7d']});G.toast(`${tok} tokens, ${cr} credits and ${it[1]} x ${G.ITEMS[it[0]].name}`,'good');G.sideNotice();G.save();hud()}
const lostHere=()=>Z.d.lost&&G.SIDE.find(m=>m.on==='rescue'&&m.r.mon[0]===Z.d.lost[0]&&G.sideOpen(m)&&!S.side[m.id]);
async function rescue(){const m=lostHere();if(!m)return;const[sp]=Z.d.lost;await G.talk([[G.SPECIES[sp].name,sp==='phi'?'I followed a butterfly and then the page numbers stopped making sense. Are you from the meadow?':'Every direction is uphill. I have been optimising for three days. Please pull.'],[G.SPECIES[sp].name,'Claim the mission in your laptop and I will come with you.']]);G.event('rescue',{id:m.id==='phi'?'phi':'gpt'});G.sfx('heal');hud()}
const savePos=()=>{const p=blocked(hero.x,hero.y)&&hero.land||hero;S.zone=Z.id;S.pos={x:Math.round(p.x),y:Math.round(p.y)}}; // on water or in the air: the last place on land
// ---------- mission target ----------
function sideSpot(m){const D=z=>DEF[z];if(m.spot)return{zone:m.zone,x:m.spot[0],y:m.spot[1]};if(m.who){for(const z of ORDER)if(z===m.zone){const n=Z.id===z&&Z.npcs.find(n=>n.name===m.who);return{zone:z,x:n?.x,y:n?.y}}}
 if(m.on==='rescue'){const q=D(m.zone).lost;return S.side[m.id]?null:{zone:m.zone,x:q[1],y:q[2]}}
 if(m.tag==='hunt'){const z=ORDER.find(z=>!G.badge(z)&&(m.id!=='streets'||z==='town'||z==='meadow'));return z&&{zone:z,x:D(z).lair[0],y:D(z).lair[1]}}
 if(m.tag==='explore'){const zs=m.only?[m.only]:m.id==='chestA'?['meadow']:[Z.id,...ORDER].filter(G.zoneOpen);for(const z of zs){const o=D(z).chests.map((p,i)=>[p,i]).filter(([,i])=>!S.flags[`chest_${z}${i}`]).sort((a,b)=>hyp(a[0][0]-hero.x,a[0][1]-hero.y)-hyp(b[0][0]-hero.x,b[0][1]-hero.y))[0];if(o)return{zone:z,x:o[0][0],y:o[0][1]}}return null}
 if(m.tag==='breed')return{zone:'town',x:2050,y:632};if(m.tag==='lab')return{zone:'town',x:560,y:470};return null}
const tracked=()=>{const m=S.track&&G.SIDE.find(x=>x.id===S.track);return m&&G.sideOpen(m)?m:null};
const route=(z,x,y)=>{const a=ORDER.indexOf(Z.id),b=ORDER.indexOf(z);return a===b?{x,y,label:''}:b>a?{x:Z.w-20,y:Z.exits.east,label:'Go to '+G.ZONES[z].name}:{x:20,y:Z.exits.west,label:'Go to '+G.ZONES[z].name}};
function target(){const tr=tracked();if(tr){if(G.sideReady(tr))return null;const q=sideSpot(tr);if(q)return route(q.zone,q.x,q.y);if(!['typing','challenge','mastery','research'].includes(tr.tag))return null;let b=null,q1=1e9;for(const w of wilds){if(w.cove||tr.id==='five'&&S.caught[w.sp])continue;const d=hyp(w.x-hero.x,w.y-hero.y);if(d<q1){q1=d;b=w}}return b?{x:b.x,y:b.y,label:''}:Z.id==='town'?route('meadow'):null}
 const m=G.mission();if(!m)return null;const wild=f=>{let b=null,q=1e9;for(const w of wilds)if(!w.cove&&f(w)){const d=hyp(w.x-hero.x,w.y-hero.y);if(d<q){q=d;b=w}}return b};let local=null;
 if(m.goal==='catch'&&(!m.at||m.at===Z.id)||m.goal==='win'&&Z.id!=='town')local=wild(()=>1);
 if(m.goal==='catchEffort')local=wild(w=>w.rank>=G.EFFORT[m.effort].rank);if(m.goal==='catchSp')local=wild(w=>w.sp===m.sp);
 if(m.goal==='boss'&&Z.id===m.zone)local=m.id.startsWith('lair_')?Z.lair:Z.bosses.find(b=>b.id===m.id);
 if(m.goal==='talk'&&Z.id===m.zone)local=Z.npcs.find(n=>n.name===m.who);if(m.goal==='catchCat'&&(!m.at||m.at===Z.id))local=wild(w=>G.SPECIES[w.sp].cat===m.cat);
 if(m.goal==='chest'&&Z.id===m.zone){let q=1e9;Z.d.chests.forEach(([x,y],i)=>{const d=hyp(x-hero.x,y-hero.y);if(!S.flags[`chest_${Z.id}${i}`]&&d<q){q=d;local={x,y}}})}
 if(Z.id==='town')local=({breed:{x:2050,y:632},dress:{x:1690,y:1012}})[m.goal]||local;
 if(['train','version'].includes(m.goal)&&Z.id==='town')local={x:560,y:470};if(m.goal==='buy'&&Z.id==='town')local={x:1318,y:470};
 if(local)return{x:local.x,y:local.y,label:''};
 if(m.zone===Z.id)return null;return route(m.zone)}
// ---------- HUD ----------
const svg=(p,f)=>`<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="${p}" fill="${f}" stroke="#1f1147" stroke-width="2" stroke-linejoin="round"/></svg>`;
const TOK=svg('M10 1.5 18 10 10 18.5 2 10Z','#1fb6dc'),CRD=svg('M10 2a8 8 0 1 0 .01 0ZM10 6v8M7.5 8h5M7.5 12h5','#ffd338');
const HOME='<svg viewBox="0 0 11 10" width="22" height="20" shape-rendering="crispEdges" aria-hidden="true"><path d="M5 0h1v1h1v1h1v1h1v1h1v1h1v1h-1v4h-3v-3h-3v3h-3v-4h-1v-1h1v-1h1v-1h1v-1h1v-1h1z" fill="#1f1147"/></svg>';
const spk=m=>`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="#1f1147" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h4l5 4v-13l-5 4Z" fill="#ffd338"/>${m?'<path d="m17 9.5 5 5m0-5-5 5"/>':'<path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>'}</svg>`;
// 142,000 -> 142K, so large balances fit on a phone
const short=n=>n<1e5?n.toLocaleString():n<1e6?Math.floor(n/1e3)+'K':(Math.floor(n/1e5)/10)+'M';
function hud(){if(!L)return;const q=s=>L.querySelector(s),need=G.trainerNeed(S.lvl);q('#wl').textContent=S.lvl;q('#wx').style.width=Math.min(100,S.xp/need*100)+'%';q('#wt').textContent=short(S.tokens);q('#wc').textContent=short(S.credits);
 q('#wb').innerHTML=Object.entries({xp:'XP',tokens:'Tokens',catch:'Catch',train:'Compute'}).filter(([k])=>S.boosts[k]>0).map(([k,n])=>`<span class="chip">2x ${n}: ${S.boosts[k]}</span>`).join('');
 const tr=tracked();if(S.egg)q('#wb').innerHTML+=`<span class="chip">${Date.now()>=S.egg.end?'Egg is ready':'Egg incubating'}</span>`;q('#wb').innerHTML+=G.mapChips(Z.id);q('#wb').style.setProperty('--x',q('#wprof').offsetWidth+'px');
 const rd=G.SIDE.filter(G.sideReady).length,op=G.SIDE.filter(G.sideOpen).length,sb=q('#wside');sb.hidden=!op;sb.classList.toggle('sun',rd>0);G.dailyCard?.(L);q('.wmis').classList.toggle('gift',rd>0||!!G.dailyReady?.());sb.textContent=rd?`Claim ${rd} reward${rd>1?'s':''}`:`${op} side mission${op>1?'s':''}`;
 const m=G.mission();q('#wm').innerHTML=tr?`<b>${tr.name}</b><p>${tr.text}</p><div class="wprog"><div class="bar"><i style="width:${G.sideAt(tr)/tr.n*100}%"></i></div><span>${G.sideAt(tr)}/${tr.n}</span></div>`:m?`<b>${m.name}</b><p>${m.text}</p><div class="wprog">${m.n>1?`<div class="bar"><i style="width:${S.prog/m.n*100}%"></i></div><span>${S.prog}/${m.n}</span>`:''}</div>`:'<b>Story complete</b><p>Roam free and fill your laptop lid.</p>';
 const pt=q('#wp');pt.innerHTML='';G.party().forEach(m=>{const st=G.stats(m),d=document.createElement('div'),f=G.clamp(m.hp/st.hp,0,1);d.className='wpm'+(m.hp<=0?' out':'');d.title=`${G.sp(m).name}, level ${m.lvl}, ${m.hp}/${st.hp} HP`;d.innerHTML=`<small>${m.lvl}</small><div class="bar"><i style="width:${f*100}%;background:${f>.5?'var(--low)':f>.2?'var(--sun)':'var(--hot)'}"></i></div>`;d.prepend(G.monCanvas(m.sp,42,{stage:m.ver,gold:m.gold,...G.look(m),ver:m.ver}));pt.append(d)})}
function miniMap(){const cv=L?.querySelector('#wmap');if(!cv)return;const ck=L.querySelector('#wclk'),dp=G.dayPart()+(G.wx?.tag()||'');if(ck.dataset.p!==dp){ck.dataset.p=dp;ck.innerHTML=G.dayIcon()+dp}const c=cv.getContext('2d'),{k,ox,oy}=Z.mm;c.setTransform(.5,0,0,.5,0,0);c.imageSmoothingEnabled=false;c.clearRect(0,0,208,140);c.fillStyle=Z.pal.sky;c.fillRect(0,0,208,140);c.drawImage(Z.mm.cv,0,0);const dot=(x,y,r,f)=>{c.beginPath();c.arc(ox+x*k,oy+y*k,r,0,TAU);c.fillStyle=f;c.fill();c.strokeStyle=INK;c.lineWidth=2.5;c.stroke()};for(const w of wilds)dot(w.x,w.y,5,G.EFFORT[G.SPECIES[w.sp].effort].color);for(const b of Z.bosses)dot(b.x,b.y,7,S.flags['beat_'+b.id]?'#b9a8f0':'#ff4b7d');if(Z.id==='town'){dot(560,440,7,'#7a4dff');dot(1250,440,7,'#ffb52b');dot(2050,600,7,'#ff9bd6');dot(2370,480,7,'#8ff0ff');dot(1690,950,7,'#ff62b0')}if(Z.lair){const x=ox+Z.lair.x*k,y=oy+Z.lair.y*k,q=G.lairWait(Z.id)?7:10+sin(G.t*4)*1.5;c.beginPath();c.moveTo(x,y-q);c.lineTo(x+q,y);c.lineTo(x,y+q);c.lineTo(x-q,y);c.closePath();c.fillStyle=G.lairWait(Z.id)?'#b9a8f0':'#ffd338';c.fill();c.strokeStyle=INK;c.lineWidth=2.5;c.stroke()}const t=target();if(t){c.strokeStyle='#ff4b7d';c.lineWidth=4;c.beginPath();c.arc(ox+t.x*k,oy+t.y*k,9+sin(G.t*5)*3,0,TAU);c.stroke()}dot(hero.x,hero.y,8,'#fff')}
function pointer(){const t=target(),a=L.querySelector('#warr'),l=L.querySelector('#wd');if(!t){a.style.visibility='hidden';l.textContent='';return}a.style.visibility='';const d=hyp(t.x-hero.x,t.y-hero.y);a.style.transform=`rotate(${Math.atan2(t.y-hero.y,t.x-hero.x)}rad)`;const m=Math.round(d/48)+'\u00a0m';l.textContent=!t.label?m:folded?m+': '+t.label:t.label+', '+m} // folded, the end of the line may be cut off, so the distance goes first
// the quest box folds down to its name and arrow. The choice is kept with the save
let folded=false;
function questFold(min,keep=true){folded=min;const p=L.querySelector('.wmis'),b=L.querySelector('#wmin'),t=min?'Show the quest':'Hide the quest';p.classList.toggle('min',min);b.innerHTML=min?DOWN:UP;b.title=t;b.setAttribute('aria-label',t);b.setAttribute('aria-expanded',!min);gapAt=-1e9;if(keep){S.flags.questMin=min?1:0;G.save()}}
// ---------- full-screen map ----------
let big=null;
const pixIcon=(d,w=24)=>`<svg viewBox="0 0 12 12" width="${w}" height="${w}" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}" fill="#1f1147"/></svg>`;
const UP=pixIcon('M5 3h2v1h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1h-2v1h-1v1h-1v1h-2v-2h1v-1h1v-1h1v-1h1z'),DOWN=pixIcon('M5 9h2v-1h1v-1h1v-1h1v-1h1v-2h-2v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-2v2h1v1h1v1h1v1h1z'),GROW=pixIcon('M1 1h4v2h-2v2h-2zM7 1h4v4h-2v-2h-2zM1 7h2v2h2v2h-4zM9 7h2v4h-4v-2h2z',16);
// the whole zone in one picture: ground, then trees and houses from back to front
function paintMap(cv,k){const c=cv.getContext('2d');c.setTransform(k,0,0,k,0,0);c.lineJoin=c.lineCap='round';c.drawImage(Z.ground,0,0,Z.ground.width/G.px,Z.ground.height/G.px);for(const p of[...Z.props].sort((a,b)=>a.y-b.y)){if(p.draw){c.save();p.draw(c,p,0);c.restore()}else if(p.s)c.drawImage(p.s.cv,p.x-p.s.ax,p.y-p.s.ay,p.s.w,p.s.h)}}
function openMap(){if(big||lock||G.busy||G.paused||!L)return;G.sfx('click');G.paused=true;const i=ORDER.indexOf(Z.id),t=target(),esc=s=>String(s).replace(/[&<]/g,m=>m==='&'?'&amp;':'&lt;');
 const at=(x,y,cls,html='',st='')=>`<span class="mk ${cls}" style="left:${G.clamp(x/Z.w,0,1)*100}%;top:${G.clamp(y/Z.h,0,1)*100}%;${st}">${html}</span>`,tag=s=>`<b>${esc(s)}</b>`;let h='';
 for(const w of wilds)h+=at(w.x,w.y,'wild','',`--c:${G.EFFORT[G.SPECIES[w.sp].effort].color}`);
 for(const q of Z.items)if(q.fn!==lair&&!/^(Talk to|Open chest|Help|The Singularity)/.test(q.label))h+=at(q.x,q.y,'place',tag(q.label.replace(' clothing shop','')));
 for(const b of Z.bosses)h+=at(b.x,b.y,'foe'+(S.flags['beat_'+b.id]?' done':''),tag(G.TRAINERS[b.id]?.name||'The Singularity'));
 if(Z.lair)h+=at(Z.lair.x,Z.lair.y,'boss'+(G.lairWait(Z.id)?' done':''),tag(G.BOSSES[Z.id].name));
 for(const[side,j]of[['west',i-1],['east',i+1]]){const z=ORDER[j],y=Z.exits[side];if(z&&y)h+=at(side==='west'?0:Z.w,y,'gate '+side,tag((G.zoneOpen(z)?'':'Locked: ')+G.ZONES[z].name))}
 if(t)h+=at(t.x,t.y,'goal');h+=at(hero.x,hero.y,'me',tag('You'));
 const key=[['me','You'],t&&['goal','Quest'],wilds.length&&['wild','Wild model'],Z.bosses.length&&['foe','Trainer'],Z.lair&&['boss','Boss']].filter(Boolean),m=tracked()||G.mission();
 big=document.createElement('div');big.className='wbig';big.setAttribute('role','dialog');big.setAttribute('aria-modal','true');big.setAttribute('aria-label','Map of '+G.ZONES[Z.id].name);big.style.setProperty('--sky',Z.pal.sky);
 big.innerHTML=`<div class="wbs"><button class="btn sun" data-back>Back</button><h2>${esc(G.ZONES[Z.id].name)}</h2>${m?`<p class="wbq"><b>${esc(m.name)}</b>${esc(m.text)}</p>`:''}<ul>${key.map(([k,n])=>`<li><span class="mk ${k}"></span>${n}</li>`).join('')}</ul></div><div class="wbm"><div class="wbf"><canvas aria-hidden="true"></canvas>${h}</div></div>`;
 document.querySelector('#over').append(big);const box=big.querySelector('.wbm'),f=big.querySelector('.wbf'),cv=f.firstChild,s=Math.min(box.clientWidth/Z.w,box.clientHeight/Z.h),d=Math.min(2,devicePixelRatio||1);f.style.width=Z.w*s+'px';f.style.height=Z.h*s+'px';cv.width=Math.round(Z.w*s*d);cv.height=Math.round(Z.h*s*d);paintMap(cv,s*d);spread(f);
 big.querySelector('[data-back]').onclick=()=>{G.sfx('click');closeMap()};big.querySelector('[data-back]').focus({preventScroll:true});addEventListener('keydown',mapKey,true)}
// names that would cover each other or the marks move to the nearest free spot around their place
const SPOTS=[0,.55,-.55,1.1,-1.1].flatMap(m=>[0,1,-1,2,-2,3,-3,4,-4,5,-5].map(n=>[m,n])).sort((a,b)=>Math.abs(a[0])*3+Math.abs(a[1])-Math.abs(b[0])*3-Math.abs(b[1])); // in name widths and heights, nearest first
function spread(f){const R=f.getBoundingClientRect(),put=[...f.querySelectorAll('.goal,.me')].map(e=>{const r=e.getBoundingClientRect(),q=e.matches('.me')?12:22;return{l:r.left-q,r:r.left+q,t:r.top-q,b:r.top+q}});
 for(const k of['me','gate','boss','foe','place'])for(const e of f.querySelectorAll(`.${k} b`)){const r=e.getBoundingClientRect(),lo=R.left-r.left,hi=R.right-r.right,x0=k==='gate'?0:lo>0?lo:hi<0?hi:0,h=r.height+3;let x=x0,y=0,ok=false;
  for(const[m,n]of SPOTS){if(m&&k==='gate')continue;x=x0+m*r.width;y=n*h;const a={l:r.left+x,r:r.right+x,t:r.top+y,b:r.bottom+y};if(a.t>=R.top-h*2&&a.b<=R.bottom+h*2&&(k==='gate'||a.l>=4&&a.r<=innerWidth-4)&&!put.some(p=>a.l<p.r&&a.r>p.l&&a.t<p.b&&a.b>p.t)){ok=true;break}}if(!ok){x=x0;y=0}
  e.style.margin=`${y}px 0 0 ${x}px`;const q=e.getBoundingClientRect();put.push({l:q.left,r:q.right,t:q.top,b:q.bottom})}}
const mapKey=e=>{if(/^(Escape|n|N|m|M)$/.test(e.key)){e.preventDefault();e.stopPropagation();G.sfx('click');closeMap()}};
function closeMap(){if(!big)return;removeEventListener('keydown',mapKey,true);big.remove();big=null;G.paused=false;G.input.clear()}
// ---------- scene ----------
G.scenes.world={
 debug:()=>({Z,hero,pet,lock,wilds,drops,spawnMon}),cam:()=>cam,
 warm(){S=G.S;if(!G.ZONES[S.zone])S.zone='town';build(S.zone)},
 enter(a={}){S=G.S;if(!G.ZONES[S.zone])S.zone='town';const zid=a.zone||S.zone;if(a.from!=='battle')taken={};S.zone=zid;Z=build(zid);
  hero={x:0,y:0,vx:0,vy:0,dir:'down',walk:0,run:false};
  if(a.side==='west'){hero.x=175;hero.y=Z.exits.west;hero.dir='right'}else if(a.side==='east'){hero.x=Z.w-175;hero.y=Z.exits.east;hero.dir='left'}
  else if(S.pos&&!blocked(S.pos.x,S.pos.y)){hero.x=S.pos.x;hero.y=S.pos.y}else if(zid==='town'){hero.x=930;hero.y=890}else{hero.x=175;hero.y=Z.exits.west}
  push(hero,14);pet={x:hero.x-40,y:hero.y+6,vx:0,vy:0,z:0,vz:0,flip:false};trail=[];cam={x:0,y:0};this.camTo(1);lock=false;kick=0;immune=a.from==='battle'?2.4:1.2;goal=null;near=null;banner=a.from||a.trip?0:2.6;hudT=mmT=0;night=G.isNight();gold=!!(a.from||a.side||a.zone);if(shiny&&shiny.zone!==zid)shiny=null;
  if(S.tower.run){S.tower.run=null;G.healAll();G.toast('Your tower climb ended. Everyone is repaired','good')}
  populate();
  drops=[];const r=rng(Z.d.seed*7);for(let i=0,tr=0;i<(zid==='town'?6:12)&&tr<900;tr++){const x=120+r()*(Z.w-240),y=120+r()*(Z.h-240);if(!Z.main(x,y,26)||Z.solids.some(s=>s.r?hyp(s.x-x,s.y-y)<s.r+26:x>s.x-26&&x<s.x+s.w+26&&y>s.y-30&&y<s.y+s.h+26))continue;const id=i++;if(!taken[id])drops.push({id,x,y,item:id===1?G.pick(['ctxS','patch','ctxS']):null,n:Math.round((14+r()*16)*(1+ORDER.indexOf(zid)*.9))})}
  motes=Array.from({length:zid==='peaks'?70:34},()=>({x:G.rand(2000),y:G.rand(1400),s:G.rand(2,zid==='peaks'?5:4.5),v:G.rand(.5,1.3),p:G.rand(9),c:G.pick(Z.pal.mote)}));
  if(!Z.extra){Z.extra=1;const b=G.BOSSES[zid];if(Z.lair)Z.items.push({x:Z.lair.x,y:Z.lair.y+36,r:150,label:b.name,fn:lair});(Z.d.chests||[]).forEach(([x,y],i)=>Z.items.push({x,y:y+8,r:62,label:'Open chest',ok:()=>!S.flags[`chest_${zid}${i}`],fn:()=>openChest(i)}));if(Z.d.lost)Z.items.push({x:Z.d.lost[1],y:Z.d.lost[2]+8,r:80,label:'Help '+G.SPECIES[Z.d.lost[0]].name,ok:()=>!!lostHere(),fn:rescue})}
  for(const b of Z.bosses){const T=G.TRAINERS[b.id];if(!b.added){b.added=1;Z.items.push({x:b.x,y:b.y+(T?4:60),r:T?80:150,label:T?'Talk to '+T.name:'The Singularity',fn:()=>challenge(b.id)})}}
  L=G.layer(`<div id="hud"><button class="panel wtr" id="wprof" title="Open your profile (P)" aria-label="Open your profile"><span class="wlv"><span id="wl"></span></span><span class="wst"><span class="bar"><i id="wx"></i></span><span class="wcur"><span title="Tokens">${TOK}<b id="wt"></b></span><span title="Credits">${CRD}<b id="wc"></b></span></span></span></button>
  <div class="panel wmis"><button class="btn wmin" id="wmin"></button><div id="wm"></div><div class="wdir"><svg id="warr" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 9h9V4l9 8-9 8v-5H3Z" fill="#ff4b7d" stroke="#1f1147" stroke-width="2.4" stroke-linejoin="round"/></svg><span id="wd"></span></div><button class="btn wsb" id="wside"></button><button class="btn wsb wday" id="wday" title="Daily prompts" hidden></button></div><div id="wb"></div>
  <div class="wright"><button class="btn wmute" id="wmu" aria-label="Toggle sound">${spk(S.muted)}</button><button class="wmapb" id="wmapb" title="Open the map (N)" aria-label="Open the map"><canvas id="wmap" width="104" height="70"></canvas><i aria-hidden="true">${GROW}</i></button><span class="chip" id="wclk" title="Time of day"></span><div id="wp"></div></div>
  <div class="wdock"><button class="btn sun whome" id="whome" title="Back to Bootstrap Town (H)" ${zid==='town'?'hidden':''}>${HOME}Home</button><button class="btn wride" id="wride" title="Ride a model (R)" hidden>Ride</button><button class="btn violet wlap" id="wlap">Laptop</button></div></div>`);G.touchPad(L);
  L.querySelectorAll('button,.panel,#pad,.wpm').forEach(e=>e.style.pointerEvents='auto');
  L.querySelector('#wmu').onclick=e=>{const b=e.currentTarget;G.setMute(!S.muted);b.innerHTML=spk(S.muted);b.blur();G.sfx('click')};L.querySelector('#wlap').onclick=()=>this.lid();L.querySelector('#whome').onclick=()=>this.home();L.querySelector('#wside').onclick=()=>this.lid('missions');L.querySelector('#wday').onclick=e=>{e.currentTarget.blur();if(lock||G.busy||G.paused)return;G.sfx('click');run(()=>G.showDaily()).then(()=>{if(L)hud()})};L.querySelector('#wprof').onclick=()=>this.profile();L.querySelector('#wmapb').onclick=e=>{e.currentTarget.blur();openMap()};
  L.querySelector('#wmin').onclick=e=>{e.currentTarget.blur();G.sfx('click');questFold(!L.querySelector('.wmis').classList.contains('min'))};L.querySelector('.wmis').onclick=e=>{if(document.body.classList.contains('touch')&&!e.composedPath().some(n=>n.tagName==='BUTTON')){G.sfx('click');questFold(!e.currentTarget.classList.contains('min'))}};if(S.flags.questMin===undefined)questFold(innerHeight<450||document.body.classList.contains('touch'),false);else questFold(!!S.flags.questMin,false);
  hud();miniMap();pointer();G.sideNotice();G.music(G.ZONES[zid].music);savePos();G.save();
  this.open(a)},
 async open(a){const me=L;while(G.busy)await G.wait(.1);if(L!==me)return;if(a.intro)await G.talk([['Ada','Welcome to Bootstrap Town! Your first model is right behind you. It does that.'],['Ada','Wild models roam outside. Walk into one to start a battle, and wear it down first.'],['Ada','Then open your laptop and type the prompt it shows. Clean, fast typing makes the catch.'],['Ada','The Data Center here trains your models. Token Meadow is east. Go catch one!']]);if(L!==me)return;if(G.pendingRewards?.length){await G.showRewards();hud()}if(L!==me)return;
  if(!S.flags.news3){S.flags.news3=1;if(!a.intro&&(S.mission>0||S.mons.length>1))await G.modal('<h2>The world grew</h2><p>Every map is larger, and each one has a boss. Beat it and it joins you, with a badge that helps for good.</p><p>The new Breeding Center is in the east of Bootstrap Town. Side missions are in your laptop.</p>',[['Let me see',1,'hot']])}if(L!==me)return;
  if(!S.flags.news4){S.flags.news4=1;if(!a.intro&&(S.mission>0||S.mons.length>1))await G.modal('<h2>New in this update</h2><p><b>Night falls now.</b> Some models only come out after dark.</p><p><b>Golden models.</b> About 1 wild model in 60 shines. Same strength, much better looking.</p><p><b>Benchmark Tower.</b> It stands in the east of Bootstrap Town. Climb as high as you can.</p><p><b>Open Source Isles.</b> A boat leaves from the Latent Void once you finish the story there.</p><p><b>Save backup.</b> Copy your game as a code from the Tips tab in your laptop.</p>',[['Let me see',1,'hot']])}if(L!==me)return;
  if(!S.flags.news5){S.flags.news5=1;if(!a.intro&&(S.mission>0||S.mons.length>1))await G.modal('<h2>Beyond max</h2><p><b>Ultra code</b> is a new effort level above Max. One model has it, and it walks the Latent Void at night once The Singularity has fallen.</p><p><b>Six new Max models</b> roam Transformer Peaks, the Latent Void and the Open Source Isles.</p><p><b>Home button.</b> Tap it, or press H, to go straight back to Bootstrap Town.</p>',[['Let me see',1,'hot']])}
  if(!S.flags.news6){S.flags.news6=1;if(!a.intro&&(S.mission>0||S.mons.length>1)){await G.modal(`<h2>Four new story parts</h2><p>The story now has <b>${G.PARTS.length} parts</b> and eight new maps, each with a boss and its own trainers.</p><p><b>${Object.keys(G.SPECIES).length} models</b> to find: chat, code, image, video, voice and music.</p><p><b>Threads</b>, the clothing shop, is open in Bootstrap Town.</p><p>Models can now reach <b>level ${G.CAP}</b>. Tap your level at the top left to open your profile.</p>`,[['Let me see',1,'hot']]);if(S.mission>=G.PART&&S.mission%G.PART===0)await G.partCard(S.mission/G.PART)}}if(L!==me)return;
  if(!S.flags.news7&&G.net?.ready){S.flags.news7=S.flags.news8=1;if(!a.intro&&(S.mission>0||S.mons.length>1))await G.modal('<h2>The Arena is open</h2><p>Battle other trainers online. Real people, no bots.</p><p>Every model fights at level 50 and your save is not touched. Find a match, or send a friend a room code.</p><p>The Arena stands in the east of Bootstrap Town, south of the Breeding Center. The board next to it shows who is leading.</p>',[['Let me see',1,'hot']])}if(L!==me)return;
  if(!S.flags.news8&&G.net?.ready){S.flags.news8=1;if(!a.intro&&(S.mission>0||S.mons.length>1))await G.modal('<h2>Who is leading?</h2><p>The Arena has a standings board now. It stands next to the building, in the east of Bootstrap Town.</p><p>Everyone starts with 1,000 points. Win a <b>Find match</b> battle to climb.</p>',[['Let me see',1,'hot']])}},
 exit(){closeMap();if(Z&&hero&&S.zone===Z.id&&S.pos)savePos();G.save();L=null},
 refresh(){hud()},
 // straight back to Bootstrap Town from any map
 home(){if(G.busy||lock||Z.id==='town')return;G.sfx('click');travel('town','warp')},
 profile(){if(G.busy||lock)return;lock=true;savePos();G.sfx('click');G.go('profile')},
 lid(tab){if(G.busy||lock)return;lock=true;savePos();G.go('lid',{tab})},
 resize(){const m=!!big;closeMap();if(hero)this.camTo(1);if(m&&Z?.px===G.px)openMap();if(Z&&Z.px!==G.px){for(const k in cache)delete cache[k];zones={};if(L&&!lock&&!G.busy&&S){savePos();G.go('world')}}},
 tap(x,y){if(lock||G.paused||!hero)return;const wx=x+cam.x,wy=y+cam.y;const it=Z.items.find(i=>hyp(i.x-wx,i.y-20-wy)<60);if(it&&it===near){run(async()=>it.fn());return}goal={x:it?it.x:wx,y:it?it.y+12:wy};goalIt=it;stuck=0;const c=scr(goal.x,goal.y);G.fx.ring(c[0],c[1],26,'#fff',6)},
 camTo(k){const m=70,W=G.W,H=G.H,la=.32;let x=hero.x+hero.vx*la-W/2,y=hero.y-24+hero.vy*la-H/2;if(Z.lair){const q=G.clamp((340-hyp(hero.x-Z.lair.x,hero.y-Z.lair.y))/160,0,1)*.6;x+=(Z.lair.x-hero.x)*q;y+=(Z.lair.y-90-hero.y)*q}const lim=(v,sz,v0,m)=>sz+m*2<v0?(sz-v0)/2:G.clamp(v,-m,sz+m-v0);x=lim(x,Z.w,W,0);y=lim(y,Z.h,H,m);cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k},
 update(dt){if(!hero)return;G.tickClock(dt);if(!lock&&!G.busy&&G.isNight()!==night)turn();const I=G.input;immune=Math.max(0,immune-dt);banner=Math.max(0,banner-dt);
  let ax={x:0,y:0};if(!lock&&!G.busy){ax=I.axis();if(I.hit('menu')){this.lid();return}if(I.hit('prof')){this.profile();return}if(I.hit('map')){openMap();return}if(I.hit('home')&&Z.id!=='town'){this.home();return}if(hyp(ax.x,ax.y)>.1)goal=null;else if(goal){const dx=goal.x-hero.x,dy=goal.y-hero.y,d=hyp(dx,dy);if(d<8||(goalIt&&goalIt===near&&d<goalIt.r*.7)){const it=goalIt;goal=goalIt=null;if(it&&it===near){run(async()=>it.fn());return}}else ax={x:dx/d,y:dy/d}}}
  hero.run=I.down('run')||(goal&&hyp(goal.x-hero.x,goal.y-hero.y)>260);const top=(hero.run?330:200)*(G.rideSpeed?.()||1),k=1-Math.exp(-(hyp(ax.x,ax.y)>.1?11:14)*dt);hero.vx+=(ax.x*top-hero.vx)*k;hero.vy+=(ax.y*top-hero.vy)*k;
  let px=0,py=0;for(const[x,y,rx,ry,sx,sy]of Z.slopes)if(((hero.x-x)/rx)**2+((hero.y-y)/ry)**2<1){px+=sx*92;py+=sy*92;if(Math.random()<dt*14)emit(hero.x,hero.y,{n:1,color:'#ffd9a0',spd:60,life:.5,grav:-20})}
  const mv=move(hero,(hero.vx+px)*dt,(hero.vy+py)*dt),v=hyp(hero.vx,hero.vy);if(goal){stuck=mv<v*dt*.3?stuck+dt:0;if(stuck>.45)goal=goalIt=null}
  if(v>20){hero.walk+=mv/34;hero.dir=Math.abs(hero.vx)>Math.abs(hero.vy)*1.05?(hero.vx<0?'left':'right'):hero.vy<0?'up':'down';stepT-=mv;if(stepT<=0&&G.riding?.()){stepT=54;G.rideStep(hero,emit)}else if(stepT<=0){stepT=hero.run?46:38;const gr=Z.props.some(p=>p.k==='grass'&&Math.abs(p.x-hero.x)<24&&Math.abs(p.y-hero.y-8)<20);G.sfx('step',{on:gr?'grass':{peaks:'snow',void:'glass',coast:'sand',canyon:'sand',isles:'sand'}[Z.id]||Z.d.step||'path',run:hero.run});if(gr)emit(hero.x,hero.y-16,{n:hero.run?6:2,colors:['#6be695','#1fa35c','#45d07c'],shape:'petal',spd:hero.run?190:110,ang:-1.57,spread:2.2,grav:420,size:5,life:.7});emit(hero.x,hero.y,{n:hero.run?4:1,color:Z.id==='peaks'?'#c4d6fb':Z.id==='void'?'#8ff0ff':Z.d.dust||Z.pal.road,spd:46,ang:-1.57,spread:2.4,grav:60,size:hero.run?7:4,life:.5})}}
  // gates and exits
  if(!lock&&!G.busy){const nx=nextOpen();if(nx&&Z.exits.east&&hero.x>Z.w-150&&Math.abs(hero.y-Z.exits.east)<140&&!G.zoneOpen(nx)){hero.x=Z.w-150;hero.vx=Math.min(0,hero.vx);if(!this.told){this.told=1;goal=null;G.sfx('wrong');run(()=>G.talk([['Gate',gateLines(nx)]]))}}else if(hero.x<Z.w-230)this.told=0;
   if(Z.exits.east&&nx&&hero.x>Z.w-34){travel(nx,'west');return}if(Z.exits.west&&hero.x<34){travel(ORDER[ORDER.indexOf(Z.id)-1],'east');return}}
  // pet: spring toward a spot on the hero's trail
  trail.push([hero.x,hero.y]);if(trail.length>16)trail.shift();const g=trail[0],pd=hyp(hero.x-pet.x,hero.y-pet.y);if(pd>400){pet.x=hero.x;pet.y=hero.y}const tx=pd>52?g[0]:pet.x,ty=pd>52?g[1]+3:pet.y;pet.vx+=((tx-pet.x)*42-pet.vx*9)*dt;pet.vy+=((ty-pet.y)*42-pet.vy*9)*dt;if(pd<34){pet.vx-=(hero.x-pet.x)*8*dt;pet.vy-=(hero.y-pet.y)*8*dt}pet.x+=pet.vx*dt;pet.y+=pet.vy*dt;const pv=hyp(pet.vx,pet.vy);pet.vz-=620*dt;pet.z+=pet.vz*dt;if(pet.z<=0){pet.z=0;pet.vz=pv>30?120+Math.min(60,pv*.25):Math.random()<dt*.35?150:0}if(Math.abs(pet.vx)>12)pet.flip=pet.vx<0;
  for(const w of[...wilds]){if(lock)break;think(w,dt)}
  for(const d of drops)if(!lock&&hyp(d.x-hero.x,d.y-hero.y)<32){taken[d.id]=1;d.gone=1;G.daily?.('pick');G.sfx('coin');const[x,y]=scr(d.x,d.y-20);if(d.part){G.givePart(d.part,d.n);G.fx.text(x,y,`+${d.n} ${G.PARTS3[d.part][0].toLowerCase()}${d.n>1?'s':''}`,G.PARTS3[d.part][1],22)}else if(d.item){S.items[d.item]=(S.items[d.item]||0)+1;G.fx.text(x,y,G.ITEMS[d.item].name,'#fff',20)}else{S.tokens+=d.n;G.fx.text(x,y,`+${d.n} tokens`,'#ffd338',22)}G.fx.emit({x,y,n:20,shape:'star',colors:['#ffd338','#fff','#1fb6dc'],spd:200});hud()}drops=drops.filter(d=>!d.gone);
  near=null;let bd=1e9;for(const i of Z.items){if(i.ok&&!i.ok())continue;const d=hyp(i.x-hero.x,i.y-hero.y);if(d<i.r&&d<bd){bd=d;near=i}}
  if(near&&!lock&&!G.busy&&I.hit('a')){const it=near;G.sfx('click');run(async()=>it.fn())}
  this.camTo(1-Math.exp(-5.5*dt));
  if((hudT-=dt)<=0){hudT=.12;pointer()}if((mmT-=dt)<=0){mmT=.2;miniMap();if(!lock&&Math.random()<.03)savePos()}},
 draw(c){if(!hero)return;const t=G.t,W=G.W,H=G.H,cx=Math.round(cam.x*G.px)/G.px,cy=Math.round(cam.y*G.px)/G.px;c.lineJoin=c.lineCap='round';c.save();if(kick){const a=(hero.x-cx),b=(hero.y-cy),k=1+kick*.7;c.translate(a,b);c.scale(k,k);c.translate(-a,-b)}
  backdrop(c,Z,cx,cy);c.save();c.translate(-cx,-cy);
  c.drawImage(Z.ground,0,0,Z.ground.width/G.px,Z.ground.height/G.px);
  const vis=(x,y,m=130)=>x>cx-m&&x<cx+W+m&&y>cy-m*.5&&y<cy+H+m*1.9;
  // animated ground
  for(const p of Z.d.holes?[0]:[])for(const h of Z.holes){c.save();c.clip(h);c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=4;for(let i=0;i<8;i++){const x=cx+((i*190+t*14)%(W+200))-60;for(let j=Math.floor(cy/85);j<(cy+H)/85+1;j++){const y=j*85+(i%2)*40;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+15,y-8,x+30,y);c.stroke()}}c.restore()}
  for(const[x,y,rx,ry,sx,sy]of Z.slopes){const a=Math.atan2(sy,sx);c.save();c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.clip();c.translate(x,y);c.rotate(a);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=6;for(let i=-3;i<4;i++)for(let j=-1;j<2;j++){const q=((i*56+t*62)%392+392)%392-196;c.beginPath();c.moveTo(q-10,j*62-13);c.lineTo(q+4,j*62);c.lineTo(q-10,j*62+13);c.stroke()}c.restore()}
  if(Z.id==='canyon')for(const[x,y,q,s]of[[560,640,90,1],[1080,690,110,1.3],[1500,820,70,.8],[2260,790,110,1.1],[640,1440,80,.9]]){const k=(t*.16*s+s)%1,am=q*(1-k),a=t*3*s;const bx=x+cos(a)*am,by=y+sin(a)*am*.7;c.fillStyle='rgba(31,17,71,.3)';c.beginPath();c.ellipse(bx,by+3,14,6,0,0,TAU);c.fill();ball(c,bx,by-11,13,13,'#ffd338');ball(c,bx-4,by-16,4,3,'#fff',0)}
  const lead=G.party()[0],ridden=G.riding?.(),still=(o,s,sp,q)=>({x:o.x,y:o.y,draw:c=>G.drawMon(c,sp,0,0,s,{t,...q})});
  G.wx?.ground(c,Z,vis,[ridden?{x:hero.x,y:hero.y,draw:c=>{c.translate(-hero.x,-hero.y);G.drawRide(c,hero,t)}}:{x:hero.x,y:hero.y,draw:c=>G.drawHero(c,0,0,66,{t,dir:hero.dir,walk:hyp(hero.vx,hero.vy)>20?hero.walk:0,run:hero.run,pose:'walk'})},...(lead&&!ridden?[still(pet,46,lead.sp,{flip:pet.flip,stage:lead.ver,gold:lead.gold,...G.look(lead)})]:[]),...wilds.filter(w=>vis(w.x,w.y)&&w.alpha>.5).map(w=>still(w,w.size,w.sp,{flip:w.flip,stage:w.mon.ver,gold:w.mon.gold}))]);
  // shadows
  c.fillStyle='rgba(31,17,71,.2)';for(const p of Z.props)if(p.sh&&vis(p.x,p.y,260)){c.beginPath();c.ellipse(p.x+p.sh*.1,p.y,p.sh,Math.min(28,p.sh*.34),0,0,TAU);c.fill()}
  for(const n of Z.npcs){c.beginPath();c.ellipse(n.x,n.y,20,8,0,0,TAU);c.fill()}if(ridden)G.rideShadow(c,hero);else{c.beginPath();c.ellipse(hero.x,hero.y,20,8,0,0,TAU);c.fill();c.beginPath();c.ellipse(pet.x,pet.y,17-pet.z*.15,7,0,0,TAU);c.fill()}
  for(const w of wilds)if(vis(w.x,w.y)){const col=G.EFFORT[G.SPECIES[w.sp].effort].color,q=w.size*.52,pu=1+sin(t*3+w.ph)*.06;c.globalAlpha=w.alpha;c.fillStyle=col+'55';c.beginPath();c.ellipse(w.x,w.y,q*pu,q*.42*pu,0,0,TAU);c.fill();c.strokeStyle=INK;c.lineWidth=6;c.stroke();c.strokeStyle=col;c.lineWidth=3;c.stroke();if(w.rank>=4){c.setLineDash([9,8]);c.lineDashOffset=-t*30;c.beginPath();c.ellipse(w.x,w.y,q*1.3,q*.55,0,0,TAU);c.stroke();c.setLineDash([])}c.globalAlpha=1}
  // y-sorted world
  const list=[];for(const p of Z.props)if(vis(p.x,p.y,240))list.push([p.y,()=>{if(p.draw){p.draw(c,p,t);return}let sk=0;if(p.k==='grass'){sk=sin(t*1.7+p.ph*3)*.1;for(const o of[hero,pet]){const dx=p.x-o.x,dy=p.y-o.y,d=hyp(dx,dy);if(d<44)sk+=-Math.sign(dx||1)*(1-d/44)*.85}put(c,p.s,p.x,p.y,sk);return}const gu=G.wx?.gust||0;if(p.k==='flower')sk=sin(t*2+p.ph*5)*.12+gu*(.22+sin(t*6+p.ph*9)*.14);else if(SWAY.has(p.k))sk=sin(t*1.1+p.ph*4)*.022-gu*(.035+sin(t*3.4+p.ph*4)*.035);
    const hide=TALL.has(p.k)&&hero.y<p.y&&hero.y>p.y-p.s.ay+30&&Math.abs(hero.x-p.x)<p.s.w*.34;if(hide)c.globalAlpha=.45;put(c,p.s,p.x,p.y+(p.k==='boat'?sin(t*1.5+p.ph)*6:0),p.k==='boat'?sin(t+p.ph)*.05:sk);c.globalAlpha=1;live(c,p,t)}]);
  for(const n of Z.npcs)if(vis(n.x,n.y))list.push([n.y,()=>G.drawNPC(c,n.kind,n.x,n.y,64,{t:t+n.x,dir:Math.abs(hero.x-n.x)<120&&hyp(hero.x-n.x,hero.y-n.y)<120?(Math.abs(hero.x-n.x)>Math.abs(hero.y-n.y)?(hero.x<n.x?'left':'right'):hero.y<n.y?'up':'down'):'down'})]);
  for(const b of Z.bosses)if(vis(b.x,b.y,300)){list.push([b.y,()=>{if(b.id==='agi'){const s=G.S.flags.beat_agi&&!(G.mission()?.id==='agi');for(let i=0;i<8;i++){const a=t*.5+i*TAU/8,q=130+sin(t*2+i)*14;ball(c,b.x+cos(a)*q,b.y-80+sin(a)*q*.45,8,8,['#ff7ad1','#8ff0ff','#ffd338'][i%3],3)}c.globalAlpha=s?.55:1;G.drawMon(c,'agi',b.x,b.y-10+sin(t*1.3)*9,210,{t,stage:2,ver:2});c.globalAlpha=1}else{G.drawNPC(c,b.id,b.x,b.y,74,{t,dir:'down'});const m=G.mission();if(m?.goal==='boss'&&m.id===b.id)word(c,'!',b.x,b.y-98+sin(t*5)*5,36,'#ffd338',INK,9)}}])}
  if(Z.lair&&vis(Z.lair.x,Z.lair.y,300)){const b=G.BOSSES[Z.id],{x,y}=Z.lair,w=G.lairWait(Z.id);
   for(let i=0;i<4;i++){const a=i*TAU/4+.785,px=x+cos(a)*226,py=y+sin(a)*142;list.push([py,()=>{box(c,px-13,py-58,26,60,4,'#54387f');box(c,px-18,py-68,36,14,4,'#8f6cc7');if(!w)for(let k=0;k<3;k++){const q=(t*1.3+k/3+i*.2)%1;c.globalAlpha=1-q;c.fillStyle=k%2?'#ffd338':b.color;c.beginPath();c.arc(px+sin(q*7+i)*5,py-74-q*34,11*(1-q)+2,0,TAU);c.fill()}c.globalAlpha=1}])}
   if(!w)list.push([y+6,()=>{for(let i=0;i<10;i++){const q=(t*.45+i/10)%1,a=i*2.4;c.globalAlpha=(1-q)*.9;c.fillStyle=i%2?b.color:'#fff';c.fillRect(x+cos(a)*96*(1-q*.4)-4,y+sin(a)*40-q*150-4,8,8)}c.globalAlpha=1;G.drawMon(c,b.sp,x,y+4+sin(t*1.6)*5,172,{t,stage:b.ver,ver:b.ver,flip:hero.x<x,rim:b.color});
    const cy2=y-214+sin(t*1.6)*5;poly(c,[x-26,cy2+16,x-30,cy2-14,x-13,cy2,x,cy2-20,x+13,cy2,x+30,cy2-14,x+26,cy2+16],'#ffd338',4);for(const k of[-14,0,14])ball(c,x+k,cy2+8,3.5,3.5,'#ff4b7d',0)}])}
  (Z.d.chests||[]).forEach(([x,y],i)=>{if(!vis(x,y))return;const o=S.flags[`chest_${Z.id}${i}`];list.push([y,()=>{put(c,P.chest(o?1:0),x,y);if(!o&&(t+i)%2.4<.5){const q=((t+i)%2.4)/.5,s=9*sin(q*Math.PI);poly(c,[x+16,y-46-s,x+16+s*.35,y-46,x+16,y-46+s,x+16-s*.35,y-46],'#fff',0);poly(c,[x+16-s,y-46,x+16,y-46+s*.35,x+16+s,y-46,x+16,y-46-s*.35],'#fff',0)}}])});
  if(Z.d.lost&&lostHere()&&vis(Z.d.lost[1],Z.d.lost[2])){const[sp,x,y]=Z.d.lost;list.push([y,()=>{G.drawMon(c,sp,x,y,60,{t});word(c,'?',x+4,y-82+sin(t*4)*5,30,'#8ff0ff',INK,8)}])}
  for(const w of wilds)if(vis(w.x,w.y))list.push([w.y,()=>{const sp=G.SPECIES[w.sp],sl=sp.behav==='sleep'&&w.st!==1;c.globalAlpha=w.alpha;G.drawMon(c,w.sp,w.x,w.y-w.z,w.size,{t:sl?t*.4:t+w.ph,flip:w.flip,stage:w.mon.ver,gold:w.mon.gold,ver:w.mon.ver,squash:w.st===3&&sp.behav==='charge'?.12:0});c.globalAlpha=1;if(sl)for(let i=0;i<2;i++){const k=(t*.5+i/2+w.ph)%1;c.globalAlpha=1-k;word(c,'z',w.x+18+k*16,w.y-w.size-k*26,12+k*9,'#fff',INK,5);c.globalAlpha=1}}]);
  for(const d of drops)if(vis(d.x,d.y))list.push([d.y,()=>{const y=d.y-10+sin(t*3+d.id)*4;c.globalAlpha=.4+.2*sin(t*4+d.id);c.fillStyle='#ffd338';c.beginPath();c.arc(d.x,y-8,26,0,TAU);c.fill();c.globalAlpha=1;c.beginPath();c.moveTo(d.x-7,y-20);c.quadraticCurveTo(d.x-26,y+8,d.x,y+9);c.quadraticCurveTo(d.x+26,y+8,d.x+7,y-20);c.closePath();ink(c,d.part?G.PARTS3[d.part][1]:d.item?'#7a4dff':'#ff4b7d',3);box(c,d.x-10,y-24,20,7,3,'#ffd338',2.5);poly(c,[d.x,y-12,d.x+6,y-5,d.x,y+2,d.x-6,y-5],'#fff',0)}]);
  if(lead&&!ridden)list.push([pet.y,()=>G.drawMon(c,lead.sp,pet.x,pet.y-pet.z,46,{t,flip:pet.flip,stage:lead.ver,gold:lead.gold,...G.look(lead),ver:lead.ver,pose:lead.hp>0?'idle':'faint'})]);
  list.push([hero.y+(ridden?G.rideSort():0),()=>{if(immune>0&&immune<2.4&&!lock&&sin(t*26)>.4&&banner<=0)c.globalAlpha=.55;if(ridden)G.drawRide(c,hero,t);else G.drawHero(c,hero.x,hero.y,66,{t,dir:hero.dir,walk:hyp(hero.vx,hero.vy)>20?hero.walk:0,run:hero.run,pose:'walk'});c.globalAlpha=1}]);
  const nx=nextOpen();if(nx&&Z.exits.east&&!G.zoneOpen(nx)){const x=Z.w-112,y=Z.exits.east;list.push([y+44,()=>{for(const dy of[-40,44])box(c,x-8,y+dy-62,16,64,5,'#ff4b7d');for(let i=0;i<3;i++){c.globalAlpha=.75+.25*sin(t*6+i*2);c.strokeStyle='#ffd338';c.lineWidth=6;c.beginPath();c.moveTo(x,y-92+i*17);c.lineTo(x,y+i*17-2);c.stroke()}c.globalAlpha=1;box(c,x-19,y-52,38,32,7,'#ffd338');c.beginPath();c.arc(x,y-52,11,Math.PI,0);c.strokeStyle=INK;c.lineWidth=6;c.stroke();ball(c,x,y-37,4,5,INK,0)}])}
  list.sort((a,b)=>a[0]-b[0]);for(const i of list)i[1]();
  // attention beams between crystals
  if(Z.heads.length){for(let i=0;i<Z.heads.length;i++)for(let j=i+1;j<Z.heads.length;j++){if(hyp(Z.heads[i][0]-Z.heads[j][0],Z.heads[i][1]-Z.heads[j][1])>760)continue;const w=Math.max(0,sin(t*.8+i*2.1+j*3.7));if(w<.15)continue;const a=Z.heads[i],b=Z.heads[j];c.globalAlpha=w*.75;c.strokeStyle=['#ff9bd6','#8ff0ff','#ffd338'][(i+j)%3];c.lineWidth=2+w*6;c.beginPath();c.moveTo(a[0],a[1]-88);c.quadraticCurveTo((a[0]+b[0])/2,Math.min(a[1],b[1])-190,b[0],b[1]-88);c.stroke()}c.globalAlpha=1}
  // night: one multiply for the dark, then a small bloom on every lamp
  const dk=G.dark()*(Z.id==='void'?.55:1);if(dk>0){const ls=lights(vis);G.nightfall(c,dk,ls);for(const p of Z.props)if((p.k==='lamp'||p.k==='mast')&&vis(p.x,p.y))G.glow(c,p.x,p.y-(p.k==='lamp'?82:192),p.k==='lamp'?46:30,p.k==='lamp'?'#ffb35c':'#ff4b7d',.75*dk);
   if(Z.id!=='peaks'&&Z.id!=='void'&&!Z.d.up)for(let i=0;i<26;i++){const x=cx+((((i*197.3+sin(t*.5+i)*46-cx*.98)%(W+80))+W+80)%(W+80))-40,y=cy+((((i*131.7+cos(t*.6+i*2)*34-cy*.98)%(H+80))+H+80)%(H+80))-40,q=Math.max(0,sin(t*1.6+i*1.9))*dk;if(q<.1)continue;G.glow(c,x,y,20,'#d6ff7a',q*.7);c.globalAlpha=q;c.fillStyle='#fff3b8';c.fillRect(x-1.5,y-1.5,3,3);c.globalAlpha=1}}
  if(G.wx){c.save();c.translate(cx,cy);G.wx.air(c,W,H,cx,cy,1,Z);c.restore()}
  // name tags
  for(const w of wilds){const d=hyp(w.x-hero.x,w.y-hero.y);if(d<190&&w.alpha>.5){const sp=G.SPECIES[w.sp],lockd=!G.canCatch(w.sp),s=`${G.nameOf(w.mon)}  Lv ${w.mon.lvl}`,y=w.y-w.z-w.size-22;c.globalAlpha=G.clamp((190-d)/50,0,1);c.font="400 18px 'Jersey 15',sans-serif";const tw=c.measureText(s).width+(lockd?38:20);box(c,w.x-tw/2,y-13,tw,25,12,w.mon.gold?'#ffd338':G.EFFORT[sp.effort].color,3);c.fillStyle=w.mon.gold||['low','max','ultra'].includes(sp.effort)?INK:'#fff';c.textAlign='left';c.fillText(s,w.x-tw/2+10,y+5);if(lockd){const lx=w.x+tw/2-17;box(c,lx-6,y-2,12,9,2,'#fff',2);c.beginPath();c.arc(lx,y-2,4,Math.PI,0);c.lineWidth=2.5;c.stroke()}c.globalAlpha=1}
   if(w.al>0)word(c,'!',w.x,w.y-w.z-w.size-(d<190?48:18)-G.ease.elastic(Math.min(1,(.9-Math.min(.9,w.al))/.4))*6,34,'#ff4b7d','#fff',8)}
  if(Z.lair&&!G.lairWait(Z.id)){const d=hyp(Z.lair.x-hero.x,Z.lair.y-hero.y);if(d<430){const b=G.BOSSES[Z.id],lv=G.lairLevel(Z.id);c.globalAlpha=G.clamp((430-d)/80,0,1);word(c,b.name,Z.lair.x,Z.lair.y-262,30,'#fff',INK,9);word(c,'Level '+lv,Z.lair.x,Z.lair.y-234,20,'#ffd338',INK,7);c.globalAlpha=1}}
  // prompt bubble
  if(near&&!lock&&!G.paused){const s=(document.body.classList.contains('touch')?'':'E: ')+near.label;c.font="400 22px 'Jersey 15',sans-serif";const w=c.measureText(s).width+28,x=G.clamp(hero.x,cx+w/2+8,cx+W-w/2-8),y=hero.y-98+sin(t*4)*3;box(c,x-w/2,y-18,w,36,14,'#fff');poly(c,[hero.x-7,y+17,hero.x+7,y+17,hero.x,y+27],'#fff',0);c.fillStyle=INK;c.textAlign='center';c.fillText(s,x,y+6)}
  c.restore();
  // ambient motes
  const mf=Math.min(3,Math.max(0,t-moteT)*60);moteT=t; // 60ths of a second since the last frame, so fast screens do not speed them up
  for(const m of motes){const sn=Z.id==='peaks',up=Z.d.up||Z.id==='void'||Z.id==='canyon';m.x+=((sn?-.5:up?.15:.45)*m.v+sin(t+m.p)*.35)*mf;m.y+=(sn?1.5:up?-.45:.42)*m.v*mf;const x=(((m.x-cx)%(W+40))+W+40)%(W+40)-20,y=(((m.y-cy)%(H+40))+H+40)%(H+40)-20;c.globalAlpha=sn?.9:.75;c.fillStyle=m.c;c.fillRect(x-m.s,y-m.s,m.s*2,m.s*(Z.id==='meadow'?1.2:2))}c.globalAlpha=1;
  c.restore();
  if(banner>0){const k=banner>2.2?G.ease.back((2.6-banner)/.4):banner<.4?banner/.4:1;const nm=G.ZONES[Z.id].name;let x=W/2,z=Math.min(52,W*(W<700?.062:.085));
   if(W>=700){if(performance.now()-gapAt>250){gapAt=performance.now();gap=[L.querySelector('.wmis').getBoundingClientRect().right/G.scale,L.querySelector('.wright').getBoundingClientRect().left/G.scale]}const[l,r]=gap;x=(l+r)/2;z=Math.min(z,(r-l-30)/(nm.length*.76))} // between the mission box and the map
   c.save();c.translate(x,H*.4);c.scale(k,k);c.rotate(-.03);word(c,nm,0,0,z,'#fff',INK,16);c.restore()}}};
}
