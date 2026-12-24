// Sprite framework. Art lives in art-small.js / art-big.js as G.ART[id]=(c,p)=>{...}
// Unit space: origin = feet centre, up is negative y, creature about 100 units tall and 90 wide, facing LEFT-ish 3/4.
// p = {t, stage 0..3, pose, k:[main,light,dark], sp, blink:bool, B: breathing -1..1}
// pixel.js turns these vector painters into lit, outlined, palette-locked pixel sprites.
{
G.ART={};const TAU=6.2832,INK='#1f1147';
const mk=()=>{const v=document.createElement('canvas');return[v,v.getContext('2d',{willReadFrequently:true})]};
let U=1,MAT=null;
// ---- soft light sprites, cached per colour ----
const gl={};// halos are skipped inside sprites (hard edges only)
G.glow=(c,x,y,r,col,a=1)=>{if(r<=0||a<=0||G.noGlow)return;let s=gl[col];if(!s){const[v,g]=mk();v.width=v.height=128;const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,col);q.addColorStop(.35,col);q.addColorStop(1,col);g.fillStyle=q;g.fillRect(0,0,128,128);g.globalCompositeOperation='destination-in';const m=g.createRadialGradient(64,64,0,64,64,64);m.addColorStop(0,'rgba(0,0,0,1)');m.addColorStop(.3,'rgba(0,0,0,.55)');m.addColorStop(.65,'rgba(0,0,0,.14)');m.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=m;g.fillRect(0,0,128,128);s=gl[col]=v}
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=Math.min(1,a);c.drawImage(s,x-r,y-r,r*2,r*2);c.restore()};
// ---- surface textures: one Path2D each, drawn faintly inside every large form ----
const grid=(dx,dy,f)=>{const p=new Path2D();for(let j=0,y=-140;y<20;y+=dy,j++)for(let x=-90+(j%2)*dx/2;x<90;x+=dx)f(p,x+Math.sin(x*3.1+y)*1.6,y+Math.cos(y*2.3+x)*1.6);return p};
const TEX={fur:grid(13,10,(p,x,y)=>{p.moveTo(x,y);p.quadraticCurveTo(x+1,y+4,x+4,y+6)}),feather:grid(12,9,(p,x,y)=>{p.moveTo(x-4,y);p.quadraticCurveTo(x,y+6,x+4,y)}),scale:grid(10,8,(p,x,y)=>{p.moveTo(x-5,y);p.quadraticCurveTo(x,y+7,x+5,y)}),speck:grid(12,11,(p,x,y)=>{p.moveTo(x+1.6,y);p.arc(x,y,1.6,0,TAU)}),plate:grid(26,22,(p,x,y)=>{p.moveTo(x-9,y);p.lineTo(x-4,y-5);p.lineTo(x+5,y-5);p.moveTo(x+9,y+3);p.lineTo(x+4,y+8)}),ring:grid(16,14,(p,x,y)=>{p.moveTo(x+4,y);p.arc(x,y,4,0,4.4)})};
const MATS={haiku:'feather',mini:'speck',flash:'fur',phi:'feather',gemma:'speck',sonnet:'fur',llama:'fur',mistral:'fur',qwen:'fur',deepseek:'speck',grok:'feather',pro:'scale',gpt:'plate',kimi:'fur',opus:'fur',think:'ring',fable:'feather',olmo:'speck',falcon:'feather',nemo:'plate',codex:'plate',heavy:'plate',veo:'scale',behemoth:'fur',rone:'ring',qmax:'fur',mythos:'feather'};
const IRIS=G.IRIS={haiku:['#ffb35c','#8a2f10'],mini:['#4fe8c0','#0b5a50'],flash:['#ffe14a','#c76a00'],phi:['#ffc35c','#7a3c00'],gemma:['#7df0ff','#1666b8'],sonnet:['#ffd06b','#a13a12'],llama:['#7ab0ff','#1c3fae'],mistral:['#9df07a','#1f6b46'],qwen:['#c9b0ff','#4a22c4'],deepseek:['#8fe0ff','#1a2fc0'],grok:['#ff8aa8','#d0104a'],pro:['#ffe27a','#8a3fd0'],gpt:['#9dffd8','#0a6b50'],kimi:['#c0ccff','#3a3fae'],opus:['#ffd06b','#a81f1f'],think:['#aef6ff','#2a5fe0'],fable:['#ffe27a','#a0206f'],olmo:['#ffd06b','#8a4a1a'],falcon:['#ffd338','#a85a00'],nemo:['#d6ff7a','#2f8f3a'],codex:['#c8ff5a','#3a7a1a'],heavy:['#ff8a7a','#c0102a'],veo:['#ffd338','#c2186a'],behemoth:['#ffc86a','#7a3c10'],rone:['#8ff0ff','#1a4fd0'],qmax:['#8ff0ff','#1f6fb0'],mythos:['#ff9bd6','#5a2fd0']};
const NOBROW={gpt:1,opus:1};
const A=G.A={ink:INK,lw:4.5,path(c,fn){c.beginPath();fn(c)},
 // base fill, two-step cel shadow lower right, texture, lit edge upper left, ink contour
 form(c,fn,fill,o={}){const lw=o.lw||A.lw,fine=U>.62;c.save();c.beginPath();fn(c);c.fillStyle=fill;c.fill();
  if(o.shade!==false){c.save();c.clip();const sx=o.sx??-7,sy=o.sy??-9,al=o.sa??.2,sh=(k,a)=>{c.save();c.globalAlpha*=a;c.fillStyle=o.sc||'#2b0f6b';c.translate(sx*k,sy*k);c.beginPath();c.rect(-300,-300,600,600);fn(c);c.fill('evenodd');c.restore()};
   sh(1,al*1.05);if(fine&&lw>=4)sh(.45,al*.9);
   if(fine&&lw>=4){if(MAT){c.save();c.globalAlpha*=.13;c.strokeStyle=INK;c.lineWidth=1.7;c.stroke(MAT);c.restore()}
    c.save();c.globalAlpha*=.5;c.translate(2.7,3.4);c.beginPath();fn(c);c.lineWidth=2.6;c.strokeStyle='#fff';c.stroke();c.restore()}c.restore()}
  if(o.line!==false){c.beginPath();fn(c);c.lineWidth=lw;c.strokeStyle=o.ink||INK;c.lineJoin=c.lineCap='round';c.stroke()}c.restore()},
 eye(c,x,y,r,p,o={}){if(p.eyes){const m=c.getTransform();p.eyes.push([m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f,r*Math.hypot(m.a,m.b)])}const n=p._e=(p._e||0)+1,dir=n%2?1:-1,ln=(w,f)=>{c.strokeStyle=INK;c.lineWidth=w;c.lineCap='round';c.beginPath();f();c.stroke()};c.save();c.translate(x,y);
  if(p.pose==='faint')ln(3.6,()=>{c.moveTo(-r*.7,-r*.7);c.lineTo(r*.7,r*.7);c.moveTo(r*.7,-r*.7);c.lineTo(-r*.7,r*.7)});
  else if(p.blink)ln(3.6,()=>c.arc(0,-r*.3,r*.9,.4,2.74));
  else{const hurt=p.pose==='hurt',act=p.pose==='attack',H=r*(hurt?.55:act?1:1.16),ir=IRIS[p.sp]||['#b9a6ff','#3a1f8f'];c.beginPath();c.ellipse(0,0,r*.95,H,0,0,TAU);c.fillStyle='#fff';c.fill();c.save();c.clip();
   c.fillStyle='#c9bdf0';c.beginPath();c.ellipse(0,-H*1.02,r*1.2,H*.62,0,0,TAU);c.fill();
   const ix=-r*.2,iy=r*.06,a=r*.66,b=r*(hurt?.5:.86);if(U>.45){const g=c.createLinearGradient(0,iy-b,0,iy+b);g.addColorStop(0,INK);g.addColorStop(.38,ir[1]);g.addColorStop(1,ir[0]);c.fillStyle=g}else c.fillStyle=ir[1];c.beginPath();c.ellipse(ix,iy,a,b,0,0,TAU);c.fill();
   c.fillStyle=INK;c.beginPath();c.ellipse(ix,iy-b*.05,a*(act?.36:.52),b*(act?.44:.56),0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(ix-a*.38,iy-b*.42,r*.25,r*.3,-.3,0,TAU);c.fill();c.globalAlpha*=.8;c.beginPath();c.arc(ix+a*.42,iy+b*.46,r*.13,0,TAU);c.fill();c.restore();
   ln(3,()=>c.ellipse(0,0,r*.95,H,0,0,TAU));ln(4.4,()=>c.ellipse(0,0,r*.98,H*1.02,0,3.5,5.95));
   if(!NOBROW[p.sp]){if(act||p.pose==='cast')ln(4.6,()=>{c.moveTo(-r*dir*1.15,-r*1.95);c.lineTo(r*dir*.95,-r*1.08)});else if(hurt)ln(3.8,()=>{c.moveTo(-r*dir*1.05,-r*1.05);c.lineTo(r*dir*.7,-r*1.6)})}}c.restore()}};
function paint(c,sp,s,o){const sc=G.SPECIES[sp],t=o.t??G.t,pose=o.pose||'idle',st=o.stage||0,B=Math.sin(t*3.2),u=s/100;U=u*(o.q||1);MAT=null; // surface texture turns to noise at this size
 c.save();c.scale((o.flip?-1:1)*u,u);let sx=1+B*.022,sy=1-B*.028;if(o.squash){sx*=1+o.squash;sy*=1-o.squash}
 if(pose==='attack'){c.rotate(-.14);c.translate(-10,0);sx*=1.05;sy*=.97}if(pose==='cast'){c.translate(0,-6-Math.abs(Math.sin(t*9))*5);sy*=1.04;sx*=.97}if(pose==='hurt'){c.rotate(.12);c.translate(Math.sin(t*60)*3,0);sx*=.96}if(pose==='faint'){c.rotate(.35);sy*=.8}
 c.scale(sx,sy);c.lineJoin=c.lineCap='round';
 if(o.awake)G.wings(c,sp,t);
 const f=G.ART[sp],p={t,stage:st,pose,k:sc.colors,sp,B,eyes:o.fit||o.awake?[]:null,blink:pose==='idle'&&(t*.37+sc.name.length*.13)%1<.035};
 if(f)f(c,p);else{A.form(c,c=>c.ellipse(0,-42,38,40,0,0,7),sc.colors[0]);A.eye(c,-14,-48,8,p);A.eye(c,8,-48,8,p)}
 // outfits sit on the recorded eyes. top = only the outfit, for models whose own colours change afterwards
 if(o.top){c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);c.restore()}if(o.awake&&!o.top&&!(o.fit&&o.fit[0]!==','))G.crest(c,p);if(o.fit&&!o.bare)G.dress(c,p,o.fit);
 c.restore();MAT=null;U=1}
// o: {t,flip,pose,stage,sil:'#color',sticker:bool,alpha,squash,rot,white:0..1,rim:'#color',gold:1}
G.drawMon=(c,sp,x,y,s,o={})=>{const s0=s,split=!!o.fit&&!o.sil&&!!(o.gold||o.awake);s*=1+(o.stage||0)*.06;const t=G.loopT(o.t??G.t),pose=o.pose||'idle';c.save();if(o.alpha!==undefined)c.globalAlpha*=o.alpha;if(o.rot){c.translate(x,y-s/2);c.rotate(o.rot);c.translate(-x,-y+s/2)}
 G.sprite(c,`${sp}|${t}|${pose}|${o.stage||0}|${o.flip?1:0}|${o.squash?o.squash.toFixed(1):0}|${o.fit||''}|${o.awake?1:0}`,x,y,s,(k,q)=>paint(k,sp,s,{...o,t,q:q*100/s,bare:split}),{rim:o.rim,side:o.flip?-1:1,sticker:o.sticker,sil:o.sil,white:o.white>.3,gold:o.gold,awake:o.awake?G.awakeRamp(sp):null,top:split?(k,q)=>paint(k,sp,s,{...o,t,q:q*100/s,top:1}):null},['mon',s0,{sp,t,pose,stage:o.stage,flip:o.flip,squash:o.squash,rim:o.rim,sticker:o.sticker,sil:o.sil,white:o.white,gold:o.gold,fit:o.fit,awake:o.awake}]);if((o.gold||o.awake)&&!o.sil)twinkle(c,x,y,s,G.reduced?.6:G.tick(o.t??G.t),o.gold?0:1);c.restore()};
// golden and awakened models carry their own sparkle: three pixel stars that take turns
const twinkle=(c,x,y,s,t,cool)=>{const u=Math.max(s*.03,1/(G.px||1));[[-.4,-.82],[.44,-.6],[-.34,-.16]].forEach(([a,b],i)=>{const q=(t*.9+i*.34)%1,l=q<.6?Math.sin(q/.6*3.1416)*3:0;if(l<.4)return;const X=x+a*s,Y=y+b*s,n=Math.round(l);for(const[k,col]of[[1,INK],[0,i%2?cool?'#8ff0ff':'#ffd338':'#ffffff']]){c.fillStyle=col;const e=k*u*.8;c.fillRect(X-u/2-e,Y-u*(n+.5)-e,u+e*2,u*(n*2+1)+e*2);c.fillRect(X-u*(n+.5)-e,Y-u/2-e,u*(n*2+1)+e*2,u+e*2)}})};
// people share the same treatment: fn draws at the origin
const rnd=a=>JSON.stringify(a,(k,v)=>typeof v==='number'?Math.round(v*8)/8:v);
G.people={}; // by name, for the worker
G.person=(name,fn)=>G.people[name]=(c,x,y,s,a={})=>{const t=G.loopT(a.t??G.t),b={...a,t,walk:a.walk?1:0};U=1;G.sprite(c,name+rnd(b),x,y,s,(k,q)=>{U=q;fn(k,s,b);U=1},{rim:a.rim,side:a.dir==='right'?-1:1},[name,s,b])};
// ---- elemental aura behind a creature. pow 0..1 ----
G.ELEM={speed:['#fff3a8','#ffb52b','#e06a00'],logic:['#cfd0ff','#6a6bff','#2a22b8'],code:['#b6ffe2','#14c08a','#04624a'],vision:['#ffd0ea','#ff62b0','#9c1a78'],language:['#ffd9b8','#ff7a45','#a62a12']};
// one outlined character, kept per size: outlining letters anew every frame is slow
const glyphs=new Map();
const glyph=(g,z,col)=>{z=Math.max(.5,Math.round(z*4)/4);const k=g+z+col;let v=glyphs.get(k);if(!v){v=document.createElement('canvas');const w=v.width=v.height=Math.ceil(z*5)+2,x=v.getContext('2d');x.font=`700 ${z*3.2}px VT323,monospace`;x.textAlign='center';x.lineWidth=z*.8;x.lineCap=x.lineJoin='round';x.strokeStyle=INK;x.strokeText(g,w/2,w*.7);x.fillStyle=col;x.fillText(g,w/2,w*.7);if(glyphs.size>500)glyphs.clear();if(!document.fonts||document.fonts.check('700 20px VT323'))glyphs.set(k,v)}return v};
G.drawAura=(c,sp,x,y,s,pow,t=G.t)=>{if(pow<=.02)return;const ty=G.SPECIES[sp].type,[a,b,d]=G.ELEM[ty],n=3+Math.round(pow*7),cy=y-s*.45;
 G.glow(c,x,cy,s*(.7+pow*.35+Math.sin(t*5)*.03),b,.22+pow*.5);
 c.save();c.lineCap=c.lineJoin='round';c.globalAlpha*=.4+pow*.6;
 // turning rune ring on the ground
 c.save();c.translate(x,y);c.scale(1,.26);c.rotate(t*.9);c.strokeStyle=b;c.lineWidth=s*.022;c.setLineDash([s*.16,s*.07]);c.beginPath();c.arc(0,0,s*.62,0,TAU);c.stroke();c.setLineDash([]);c.lineWidth=s*.012;c.strokeStyle=a;c.beginPath();for(let i=0;i<=(ty==='logic'?6:ty==='code'?4:ty==='speed'?3:8);i++){const m=ty==='logic'?6:ty==='code'?4:ty==='speed'?3:8,q=i*TAU/m*(m===8?3:1);c.lineTo(Math.cos(q)*s*.5,Math.sin(q)*s*.5)}c.stroke();c.restore();
 for(let i=0;i<n;i++){const k=(t*(.45+(i%3)*.12)+i*.618)%1,an=i*2.4+t*.7,px=x+Math.cos(an)*s*(.42+.16*Math.sin(i*5)),py=y-k*s*1.05,f=Math.sin(k*3.1416),z=s*.05*(.6+f);c.save();c.globalAlpha*=f;c.translate(px,py);
  if(ty==='speed'){c.strokeStyle=INK;c.lineWidth=z*1.1;const h=()=>{c.beginPath();c.moveTo(z*.7,-z*2.2);c.lineTo(-z*.6,-z*.2);c.lineTo(z*.6,z*.2);c.lineTo(-z*.7,z*2.2);c.stroke()};h();c.strokeStyle=i%2?a:b;c.lineWidth=z*.55;h()}
  else if(ty==='code'){const v=glyph('{}<>/;01'[i%8],z*(G.px||1),i%2?a:b),w=v.width/(G.px||1);c.drawImage(v,-w/2,-w*.7,w,w)}
  else if(ty==='logic'){c.rotate(t+i);c.strokeStyle=INK;c.fillStyle=i%2?a:b;c.lineWidth=z*.45;c.beginPath();for(let j=0;j<6;j++)c.lineTo(Math.cos(j*1.047)*z*1.2,Math.sin(j*1.047)*z*1.2);c.closePath();c.fill();c.stroke()}
  else if(ty==='vision'){c.fillStyle=`hsl(${(i*57+t*60)%360} 95% 68%)`;c.strokeStyle=INK;c.lineWidth=z*.4;c.beginPath();for(let j=0;j<8;j++){const q=j%2?z*.5:z*1.6;c.lineTo(Math.cos(j*.7854)*q,Math.sin(j*.7854)*q)}c.closePath();c.stroke();c.fill()}
  else{c.rotate(Math.sin(t*2+i)*.6);c.fillStyle=i%2?a:b;c.strokeStyle=INK;c.lineWidth=z*.4;c.beginPath();c.moveTo(0,-z*1.9);c.quadraticCurveTo(z*1.5,z*.3,0,z*1.1);c.quadraticCurveTo(-z*1.5,z*.3,0,-z*1.9);c.fill();c.stroke()}c.restore()}
 c.restore()};
}
