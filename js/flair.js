// Looks for models: outfits that fit every head, and the awakened form. Also loaded by the art worker, so it only needs the art files.
{
const INK='#1f1147',{sin,cos,abs,max,min,PI}=Math,TAU=PI*2;
const el=(c,x,y,rx,ry,r=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,r,0,TAU)},poly=(c,p)=>{c.beginPath();p.forEach(q=>c.lineTo(q[0],q[1]));c.closePath()},pt=(c,f,l=4)=>{c.fillStyle=f;c.fill();if(l){c.strokeStyle=INK;c.lineWidth=l;c.lineJoin='round';c.stroke()}};
// ================= outfits for models =================
// the pieces come from the wardrobe and are fitted to every head below. cost = [chips, cables, shards]. raid = only from a raid boss
G.FITS={};const O=(id,name,slot,dye,cost,raid)=>G.FITS[id]={id,name,slot,dye,cost,raid};
O('cap','Baseball cap','hat','Red',[2,4,2]);O('beanie','Beanie','hat','Teal',[2,4,2]);O('party','Party cone','hat','Pink',[0,2,5]);O('topper','Top hat','hat','Black',[4,2,6]);
O('chef','Chef hat','hat','White',[2,2,5]);O('beret','Beret','hat','Plum',[0,4,5]);O('cowboy','Cowboy hat','hat','Brown',[4,4,4]);O('straw','Farmer hat','hat','Amber',[2,5,2]);
O('grad','Graduation cap','hat','Navy',[8,2,2]);O('fez','Fez','hat','Red',[2,2,4]);O('hard','Hard hat','hat','Yellow',[6,4,0]);O('flowers','Flower crown','hat','Rose',[0,3,8]);
O('round','Round glasses','face','Black',[4,2,2]);O('shades','Sunglasses','face','Black',[4,4,2]);O('hearts','Heart glasses','face','Pink',[2,2,6]);
O('scarf','Scarf','neck','Red',[0,7,2]);O('bow','Bow tie','neck','Violet',[2,4,3]);
O('crown','Crown','hat','Yellow',0,1);O('viking','Viking helm','hat','Steel',0,1);O('wizard','Wizard hat','hat','Violet',0,1);O('pirate','Pirate hat','hat','Black',0,1);
O('halo','Halo','hat','Yellow',0,1);O('laurel','Laurel wreath','hat','Green',0,1);O('stars','Star glasses','face','Yellow',0,1);O('medal','Champion medal','neck','Yellow',0,1);
G.FITSLOT={hat:'Hats',face:'Glasses',neck:'Neck'};
// ---- where is the head? The drawing itself tells: eyes are recorded while a model is painted, the outline above and beside them is measured once ----
// AGI leaves its drawing frame at the middle of the eye, so its numbers start there
const geo={agi0:{idx:[],ex:-3,ey:4,d:0,r:18,ang:0,top:-33,cx:0,w:50,ny:34,nx:0,nw:40}};for(const i of[1,2,3])geo['agi'+i]=geo.agi0;
G.headOf=(sp,st=0)=>{const key=sp+st;if(geo[key])return geo[key];const W=220,H=230,X=110,Y=200,v=document.createElement('canvas');v.width=W;v.height=H;const c=v.getContext('2d',{willReadFrequently:true}),p={t:.5,stage:st,pose:'idle',k:G.SPECIES[sp].colors,sp,B:0,blink:false,eyes:[]},g=G.noGlow;c.translate(X,Y);c.lineJoin=c.lineCap='round';G.noGlow=true;try{G.ART[sp]?.(c,p)}finally{G.noGlow=g}
 const a=c.getImageData(0,0,W,H).data,on=(x,y)=>{x=Math.round(x+X);y=Math.round(y+Y);return x>=0&&y>=0&&x<W&&y<H&&a[(y*W+x)*4+3]>120};
 let idx=p.eyes.map((e,i)=>[e[2],i]).sort((q,w)=>w[0]-q[0]).slice(0,2).map(q=>q[1]).sort((q,w)=>q-w),E=idx.map(i=>p.eyes[i]);
 // one big eye with a small one beside it counts as one
 if(E.length>1&&min(E[0][2],E[1][2])<max(E[0][2],E[1][2])*.55){idx=[E[0][2]>E[1][2]?idx[0]:idx[1]];E=idx.map(i=>p.eyes[i])}
 let ex,ey,d=0,r=8;if(E.length){ex=E.reduce((s,e)=>s+e[0],0)/E.length-X;ey=E.reduce((s,e)=>s+e[1],0)/E.length-Y;r=E.reduce((s,e)=>s+e[2],0)/E.length;if(E[1])d=Math.hypot(E[1][0]-E[0][0],E[1][1]-E[0][1])}
 else{let y=-Y;while(y<0&&!on(0,y))y++;ex=0;ey=min(-20,y+26)}
 const run=(x,y,dx,dy,gap,lim)=>{let n=0,q=0;while(q<lim&&n<gap){q++;on(x+dx*q,y+dy*q)?n=0:n++}return q-n};
 const ups=[-6,0,6].map(o=>run(ex+o,ey-r,0,-1,5,90)).sort((q,w)=>q-w),up=r+max(4,min(ups[1],60)),yy=ey-up*.5,l=run(ex,yy,-1,0,4,60),rt=run(ex,yy,1,0,4,60),w=G.clamp(l+rt,20,84),cx=ex+(rt-l)/2;
 let dn=run(ex,ey+r,0,1,5,90)+r;const ny=min(-8,ey+max(r+9,min(dn*.62,up*.95+8))),nl=run(ex,ny,-1,0,4,60),nr=run(ex,ny,1,0,4,60),nw=G.clamp(nl+nr,20,80);
 return geo[key]={idx,ex,ey,d,r,ang:E[1]?Math.atan2(E[1][1]-E[0][1],E[1][0]-E[0][0]):0,top:ey-up,cx,w,ny,nx:ex+G.clamp((nr-nl)/2,-w*.14,w*.14),nw:min(nw,w*1.05)}};
// a few heads the ruler gets wrong: [right, up, size] added to the hat
const FIX={};G.hatFix=FIX;
const head=(c,p)=>{const g=G.headOf(p.sp,p.stage),m=c.getTransform(),q=m.a*m.d-m.b*m.c||1,at=e=>[(m.d*(e[0]-m.e)-m.c*(e[1]-m.f))/q,(m.a*(e[1]-m.f)-m.b*(e[0]-m.e))/q],E=g.idx.map(i=>p.eyes[i]).filter(Boolean).map(at);let x=g.ex,y=g.ey,a=0;if(E.length===g.idx.length&&E.length){x=E.reduce((s,e)=>s+e[0],0)/E.length;y=E.reduce((s,e)=>s+e[1],0)/E.length;if(E[1])a=Math.atan2(E[1][1]-E[0][1],E[1][0]-E[0][0])-g.ang}return{g,x,y,a}};
const wear=(c,id,fn)=>{const f=G.FITS[id],it=G.WEAR[id];if(!it)return;const dye=f?G.DYE.findIndex(q=>q[0]===f.dye):it.dye;fn(it,G.dye(dye<0?it.dye:dye))};
G.dress=(c,p,fit)=>{const[hat,face,neck]=fit.split(','),{g,x,y,a}=head(c,p),o={t:p.t,w:0,a:{}};c.save();c.translate(x,y);c.rotate(a);
 // wardrobe pieces are drawn for a person: brim at -79 and 43 wide, eyes at -64 and 17 apart, neck at -48 and 36 wide
 if(neck)wear(c,neck,(it,k)=>{const s=G.clamp(g.nw*.92/36,.6,1.9);c.save();c.translate(g.nx-g.ex,g.ny-g.ey);c.scale(s,min(s,1.35));c.translate(0,48);it.draw(c,'down',k,o);c.restore()});
 if(face)wear(c,face,(it,k)=>{c.save();if(g.d){const s=G.clamp(g.d/17,.5,2.4);c.rotate(g.ang);c.scale(s,G.clamp(g.r*1.12/7.6,s*.7,s*1.3));c.translate(0,64);it.draw(c,'down',k,o)}else{const s=G.clamp(g.r/8,.6,2.4);c.scale(s,s);c.translate(0,64);it.draw(c,'down',k,o)}c.restore()});
 if(hat)wear(c,hat,(it,k)=>{const f=FIX[p.sp]||[0,0,1],s=G.clamp(g.w*.98/43,.55,1.75)*f[2];c.save();c.translate((g.cx-g.ex)*.8+f[0],g.top-g.ey+4-f[1]);c.rotate(sin(p.t*3.2)*.02);c.scale(s,s);c.translate(0,79);it.draw(c,'down',k,o);c.restore()});
 c.restore()};
// what a stored model wears, for drawMon
G.look=m=>m&&(m.fit||m.awake)?{fit:m.fit?[m.fit.hat,m.fit.face,m.fit.neck].map(v=>v||'').join(','):'',awake:m.awake?1:0}:null;

// ================= awakened =================
// a dark-to-light ramp turned away from the model's own colour. Ten models have one mixed by hand, with a crest to match
const hsl=(h,s,l)=>{h=((h%360)+360)%360;s/=100;l/=100;const a=s*min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*max(-1,min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
const hue=x=>{const v=parseInt(x.slice(1),16),r=(v>>16)/255,g=(v>>8&255)/255,b=(v&255)/255,M=max(r,g,b),d=M-min(r,g,b);return d<.12?null:(M===r?(g-b)/d%6:M===g?(b-r)/d+2:(r-g)/d+4)*60};
const HAND={haiku:['#1f1147','#4a0f4f','#9c1a78','#ff4b7d','#ffb700','#fff3a8'],gemma:['#1f1147','#24388a','#2f6bff','#18c7b8','#8ff0ff','#ffffff'],sonnet:['#1f1147','#2f2a6b','#4a22c4','#8a5bff','#ff9bd6','#fff6df'],opus:['#1f1147','#4a0f4f','#9c1a78','#ff62b0','#ffd338','#fff6df'],fable:['#1f1147','#24155c','#3a1f8f','#7a4dff','#ffe27a','#ffffff'],gpt:['#0d0626','#04624a','#0a6b50','#14c08a','#c8ff5a','#ffffff'],deepseek:['#0d0626','#24155c','#2a22b8','#25a9f5','#5df0ae','#eafcff'],grok:['#0d0626','#7a1030','#d3263e','#ff8a1f','#ffd338','#ffffff'],suno:['#1f1147','#5a1f86','#9c1a78','#ff62b0','#8ff0ff','#fff8c9'],mythos:['#0d0626','#2a22b8','#7a4dff','#ff62b0','#ffd338','#ffffff']};
const ramps={};G.awakeRamp=sp=>ramps[sp]??=HAND[sp]||(()=>{const k=G.SPECIES[sp].colors,h=hue(k[0])??hue(k[1])??hue(k[2])??265,b=h+150;return['#1f1147',hsl(b,62,20),hsl(b-14,72,40),hsl(b-40,86,60),hsl(b-75,92,78),'#ffffff']})();
G.awakeHand=Object.keys(HAND);
// wings and crests are painted in greys: the ramp above turns the lightest ones into light
const L5='#ffffff',L4='#c2c2c2',L3='#8c8c8c';
const wing=(c,s,t,f)=>{c.save();c.translate(s*16,-52);c.scale(s,1);c.rotate(sin(t*3.2)*.07);f(c);c.restore()};
const FEATHER=c=>{for(let i=3;i>=0;i--){c.save();c.rotate(-1.02+i*.43);c.beginPath();c.moveTo(0,5);c.quadraticCurveTo(26,-15,62-i*7,-4);c.quadraticCurveTo(30,11,0,8);c.closePath();pt(c,[L5,L4,L5,L4][i],4);c.restore()}};
const WINGS={gemma:c=>{for(let i=0;i<3;i++){c.save();c.rotate(-.9+i*.6);poly(c,[[8,-6],[34,-15],[58-i*8,0],[34,11],[8,6]]);pt(c,i%2?L4:L5);c.beginPath();c.moveTo(12,0);c.lineTo(50-i*8,-1);c.strokeStyle=L3;c.lineWidth=2.5;c.stroke();c.restore()}},
 gpt:c=>{for(let i=0;i<4;i++){c.save();c.rotate(-1+i*.45);for(let j=0;j<3;j++){c.beginPath();c.rect(12+j*15,-5,11,10);pt(c,(i+j)%2?L4:L5,3.5)}c.restore()}},
 deepseek:c=>{for(let i=0;i<3;i++){c.save();c.rotate(-.8+i*.55);c.beginPath();c.moveTo(4,-4);c.bezierCurveTo(26,-30,50,-20,62-i*8,-2);c.bezierCurveTo(48,-6,40,12,4,8);c.closePath();pt(c,i%2?L4:L5);c.restore()}},
 grok:c=>{for(let i=0;i<4;i++){c.save();c.rotate(-1.1+i*.42);poly(c,[[4,-7],[34,-10],[26,-2],[64-i*8,-6],[30,9],[36,2],[4,7]]);pt(c,i%2?L4:L5);c.restore()}},
 suno:c=>{for(let i=0;i<5;i++){const h=16+18*abs(sin(i*1.9+1));c.beginPath();c.rect(10+i*11,-h/2-i*3,8,h);pt(c,i%2?L4:L5,3.5)}},
 fable:c=>{for(let i=2;i>=0;i--){c.save();c.rotate(-.75+i*.5);c.beginPath();c.rect(6,-13,46-i*4,24);pt(c,i%2?L4:L5);c.fillStyle=L3;for(let j=0;j<3;j++)c.fillRect(13,-8+j*6,(30-i*4)*(j===2?.6:1),2.4);c.restore()}},
 mythos:(c)=>{for(let i=0;i<3;i++){c.save();c.rotate(-.8+i*.6);el(c,34-i*3,0,24-i*3,11);c.lineWidth=12;c.strokeStyle=INK;c.stroke();c.lineWidth=5.5;c.strokeStyle=i%2?L4:L5;c.stroke();c.restore()}},
 haiku:c=>{for(let i=0;i<5;i++){c.save();c.rotate(-1.15+i*.42);c.beginPath();c.moveTo(4,0);c.quadraticCurveTo(28,-16,56-abs(i-2)*7,0);c.quadraticCurveTo(28,12,4,0);pt(c,i%2?L4:L5,3.6);c.restore()}},
 sonnet:c=>{for(let i=2;i>=0;i--){c.save();c.rotate(-.9+i*.52);c.beginPath();c.moveTo(4,4);c.bezierCurveTo(24,-26,46,6,64-i*8,-12);c.bezierCurveTo(52,16,28,2,6,12);c.closePath();pt(c,i%2?L4:L5);c.restore()}},
 opus:c=>{for(let i=0;i<6;i++){c.save();c.rotate(-1.2+i*.34);c.beginPath();c.rect(10,-4,48-abs(i-2)*6,8);pt(c,L5,3.6);c.fillStyle=L3;c.fillRect(44-abs(i-2)*6,-4,6,8);c.restore()}}};
G.wings=(c,sp,t)=>{const f=WINGS[sp]||FEATHER;for(const s of[-1,1])wing(c,s,t,f)};
// a light over the head. The ten get their own mark
const MARK={haiku:c=>{for(let i=0;i<3;i++){c.save();c.translate((i-1)*13,-abs(i-1)*-4);c.rotate((i-1)*.5);el(c,0,0,4.5,9);pt(c,i===1?L5:L4,3);c.restore()}},gemma:c=>{poly(c,[[-13,-3],[-7,-10],[7,-10],[13,-3],[0,12]]);pt(c,L5,3.5)},sonnet:c=>{c.beginPath();c.arc(0,-4,10,.5,PI-.5,false);c.strokeStyle=INK;c.lineWidth=9;c.stroke();c.strokeStyle=L5;c.lineWidth=4;c.stroke()},opus:c=>{poly(c,[[-15,5],[-17,-9],[-7,-2],[0,-13],[7,-2],[17,-9],[15,5]]);pt(c,L5,3.5)},fable:c=>{for(const[x,y,r]of[[0,-4,9],[-15,3,5],[15,3,5]]){c.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.45:r;c.lineTo(x+cos(i*PI/5-PI/2)*q,y+sin(i*PI/5-PI/2)*q)}c.closePath();pt(c,L5,3)}},gpt:c=>{for(let i=0;i<3;i++){c.beginPath();c.rect(-17+i*12,-5,9,9);pt(c,i%2?L4:L5,3)}},deepseek:c=>{for(let i=0;i<3;i++){el(c,(i-1)*12,-i*5+4,5-i,5-i);pt(c,L5,3)}},grok:c=>{poly(c,[[2,-16],[-9,2],[-1,2],[-4,13],[9,-5],[1,-5]]);pt(c,L5,3.5)},suno:c=>{c.beginPath();c.rect(-9,-12,20,5);pt(c,L5,3);for(const x of[-10,8]){c.beginPath();c.rect(x,-10,3.5,17);pt(c,L5,2.5);el(c,x-2,7,6,4.5);pt(c,L4,3)}},mythos:c=>{c.beginPath();for(let i=0;i<=40;i++){const v=i/40*TAU,s=1/(1+sin(v)**2);c.lineTo(cos(v)*19*s,sin(v)*cos(v)*19*s)}c.strokeStyle=INK;c.lineWidth=10;c.stroke();c.strokeStyle=L5;c.lineWidth=4.5;c.stroke()}};
G.crest=(c,p)=>{const{g,x,y}=head(c,p),f=MARK[p.sp];c.save();c.translate(x+(g.cx-g.ex)*.8,y+g.top-g.ey-15+sin(p.t*3.2)*2);if(f)f(c);else{el(c,0,0,17,5);c.strokeStyle=INK;c.lineWidth=9;c.stroke();c.strokeStyle=L5;c.lineWidth=4;c.stroke()}c.restore()};
}
