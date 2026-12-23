// Draws every model from models.js out of parts: a body plan, a head, a tail, wings, a pattern and a prop.
// Same unit space as art-small.js: feet at 0,0, up is negative, about 100 tall, facing left.
{
const A=G.A,INK='#1f1147',sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=PI*2;
const form=(c,fn,fill,o={})=>{A.form(c,fn,fill,{...o,line:false});if(o.line===false)return;c.save();c.beginPath();fn(c);c.lineWidth=o.lw||A.lw;c.strokeStyle=INK;c.lineJoin=c.lineCap='round';c.stroke();c.restore()};
const blob=(...n)=>c=>{const N=n.length/2,X=i=>n[(i%N)*2],Y=i=>n[(i%N)*2+1];c.moveTo((X(0)+X(N-1))/2,(Y(0)+Y(N-1))/2);for(let i=0;i<N;i++)c.quadraticCurveTo(X(i),Y(i),(X(i)+X(i+1))/2,(Y(i)+Y(i+1))/2);c.closePath()};
const poly=(...n)=>c=>{c.moveTo(n[0],n[1]);for(let i=2;i<n.length;i+=2)c.lineTo(n[i],n[i+1]);c.closePath()};
const el=(x,y,a,b=a,r=0)=>c=>{c.moveTo(x+a*cos(r),y+a*sin(r));c.ellipse(x,y,a,b,r,0,TAU)};
const rr=(x,y,w,h,r=4)=>c=>c.roundRect(x,y,w,h,r);
const star=(x,y,R,k=.4,n=5,rot=0)=>c=>{for(let i=0;i<n*2;i++){const q=i%2?R*k:R,a=rot-PI/2+i*PI/n;c[i?'lineTo':'moveTo'](x+cos(a)*q,y+sin(a)*q)}c.closePath()};
const line=(c,n,w=3,col=INK)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(n[0],n[1]);for(let i=2;i<n.length-2;i+=2)c.quadraticCurveTo(n[i],n[i+1],i+4>=n.length?n[i+2]:(n[i]+n[i+2])/2,i+4>=n.length?n[i+3]:(n[i+1]+n[i+3])/2);if(n.length===4)c.lineTo(n[2],n[3]);c.stroke()};
const limb=(c,n,w,col)=>{line(c,n,w+8);line(c,n,w,col)};
const flat=(c,fn,col)=>{c.fillStyle=col;c.beginPath();fn(c);c.fill()};
const at=(c,x,y,r,fn,k=1)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);fn();c.restore()};
const hash=s=>{let h=7;for(const q of s)h=Math.imul(h^q.charCodeAt(0),16777619)>>>0;return h};
const sw=(p,f,o=0)=>p.pose==='faint'?0:sin(p.t*f+o),hot=p=>p.pose==='attack'||p.pose==='cast';
const lum=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255};
const RAIN=['#ff4b7d','#ffb52b','#ffd338','#4fd37f','#25a9f5','#8a5bff'];
const mouth=(c,x,y,w,p)=>{const o=p.pose;c.lineWidth=3;c.strokeStyle=INK;c.lineCap='round';c.beginPath();
 if(o==='attack'||o==='cast'){c.fillStyle='#8d1f45';if(o==='attack'){c.moveTo(x-w,y-1);c.quadraticCurveTo(x,y+w*2.4,x+w,y-1);c.closePath()}else c.ellipse(x,y+2,w*.55,w*.7,0,0,7);c.fill()}
 else if(o==='hurt'){c.moveTo(x-w,y+2);c.quadraticCurveTo(x-w*.5,y-4,x,y+1);c.quadraticCurveTo(x+w*.5,y+6,x+w,y)}
 else if(o==='faint'){c.moveTo(x-w*.7,y+2);c.lineTo(x+w*.7,y+2)}else c.arc(x,y-w*.6,w,.5,2.64);c.stroke()};
// ---------- headgear. (c,p,r,k,D) at the head centre. BACK goes behind the skull, FRONT over it ----------
const tri=(c,x,y,a,w,h,m,l)=>at(c,x,y,a,()=>{form(c,poly(-w,6,0,-h,w,6),m);flat(c,poly(-w*.45,2,0,-h*.6,w*.45,2),l)});
const two=(r,f)=>{f(-1,-r*.62,-r*.62);f(1,r*.52,-r*.66)};
const BACK={
 cat:(c,p,r,[m,l])=>two(r,(s,x,y)=>tri(c,x,y,s*.3+sw(p,3,s)*.05,r*.42,r*.72,m,l)),
 wolf:(c,p,r,[m,l])=>two(r,(s,x,y)=>tri(c,x,y,s*.18,r*.38,r*.95,m,l)),
 fox:(c,p,r,[m,l,d])=>two(r,(s,x,y)=>{tri(c,x,y,s*.34,r*.5,r*1.1,m,l);at(c,x,y,s*.34,()=>flat(c,poly(-r*.16,-r*.72,0,-r*1.02,r*.16,-r*.72),d))}),
 bunny:(c,p,r,[m,l])=>two(r,(s,x,y)=>at(c,x*.75,y,s*.2+sw(p,3,s)*.08+(p.pose==='hurt'?s*.7:0),()=>{form(c,el(0,-r*.75,r*.27,r*.95),m);flat(c,el(0,-r*.7,r*.11,r*.65),l)})),
 mouse:(c,p,r,[m,l])=>two(r,(s,x,y)=>{form(c,el(x*1.25,y*1.1,r*.52),m);flat(c,el(x*1.25,y*1.08,r*.3),l)}),
 bear:(c,p,r,[m,l])=>two(r,(s,x,y)=>{form(c,el(x*1.05,y*1.15,r*.36),m);flat(c,el(x*1.05,y*1.12,r*.17),l)}),
 dog:null,goat:(c,p,r,[m,l,d])=>two(r,(s,x,y)=>{limb(c,[x*.6,y,x*1.1,-r*1.7,x*1.9,-r*1.25],7,l);at(c,x*1.5,-r*.25,s*.5,()=>form(c,el(0,0,r*.4,r*.18),m,{lw:3.5}))}),
 horse:(c,p,r,[m,l,d])=>{for(let i=0;i<4;i++)form(c,el(r*(.1+i*.24),-r*(1.02-i*.36),r*.36,r*.34),d,{lw:3.5});two(r,(s,x,y)=>tri(c,x*.8,y*1.1,s*.1,r*.2,r*.6,m,l))},
 sheep:(c,p,r,[m,l,d])=>{for(let i=0;i<8;i++){const a=PI*.85+i*.42;form(c,el(cos(a)*r*.86,sin(a)*r*.86,r*.4),m==='#ffffff'?l:'#ffffff',{lw:4})}},
 llama:(c,p,r,[m,l])=>two(r,(s,x,y)=>at(c,x*.8,y*1.05,s*.12+sw(p,3,s)*.06,()=>{form(c,blob(-r*.24,4,-r*.2,-r*.7,r*.05*s,-r,r*.24,-r*.4,r*.2,4),m);flat(c,el(0,-r*.35,r*.09,r*.3),l)})),
 mane:(c,p,r,[m,l,d])=>{form(c,star(0,2,r*1.55,.76,11,sw(p,2)*.06),d);two(r,(s,x,y)=>form(c,el(x*1.05,y*1.1,r*.28),m,{lw:3.5}))},
 sail:(c,p,r,[m,l,d])=>form(c,blob(r*.1,-r*.3,-r*.1,-r*1.9,r*1.1,-r*1.55,r*1.2,-r*.2),l),
 flower:(c,p,r,[m,l,d])=>{for(let i=0;i<8;i++){const a=i*TAU/8+sw(p,1.5)*.08;form(c,el(cos(a)*r*1.12,sin(a)*r*1.12,r*.48,r*.36,a),i%2&&p.stage>1?'#ffd338':m)}},
 sun:(c,p,r,[m,l,d])=>{for(let i=0;i<10;i++){const a=i*TAU/10+p.t*.35;at(c,cos(a)*r*1.2,sin(a)*r*1.2,a+PI/2,()=>form(c,poly(-r*.22,r*.3,0,-r*.42,r*.22,r*.3),i%2?m:'#ff8a5c',{lw:3.5}))}},
 fin:(c,p,r,[m,l,d])=>form(c,blob(-r*.5,-r*.6,-r*.1,-r*1.6,r*.9,-r*1.25,r*.6,-r*.3),d==='#1f1147'?l:d),
 spikes:(c,p,r,[m,l,d])=>{for(let i=0;i<4;i++)at(c,r*(-.3+i*.4),-r*(.98-i*i*.09),.15+i*.38,()=>form(c,poly(-r*.24,4,0,-r*.62,r*.24,4),i%2?'#ffd338':'#ff8a5c',{lw:3.5}))},
 mohawk:(c,p,r,[m,l,d])=>{for(let i=0;i<5;i++)at(c,r*(-.5+i*.3),-r*(.8+.18*sin(i*.8)),-.4+i*.25,()=>form(c,poly(-r*.2,6,0,-r*.85,r*.2,6),i%2?l:'#ff4b7d',{lw:3.5}))},
 halo:(c,p,r,[m,l,d])=>{c.lineWidth=11;c.strokeStyle=INK;c.beginPath();c.ellipse(0,-r*1.4+sw(p,2)*2,r*.8,r*.24,0,0,TAU);c.stroke();c.lineWidth=5;c.strokeStyle='#ffd338';c.stroke()},
 twin:(c,p,r,[m,l,d])=>{for(const s of[-1,1])form(c,rr(s*r*.42-r*.17,-r*1.7,r*.34,r*1.1,r*.12),d)},
 ribbon:(c,p,r,[m,l,d])=>two(r,(s,x,y)=>at(c,x*.7,y,s*.5+sw(p,3,s)*.12,()=>form(c,blob(0,4,-r*.35,-r*.9,s*r*.3,-r*1.2,r*.35,-r*.5),s<0?m:l))),
 cloud:(c,p,r)=>{for(const[x,y,q]of[[-.7,-.65,.42],[-.1,-.98,.55],[.6,-.75,.48],[.95,-.2,.36]])form(c,el(x*r,y*r,q*r),'#ffffff')},
 vine:(c,p,r,[m,l,d])=>{limb(c,[0,-r*.7,r*.5,-r*1.5,r*1.1,-r*1.2,r*.9,-r*.8],4,'#2fae62');for(const[x,y,a]of[[.45,-1.4,-.8],[1.1,-1.25,.5]])at(c,x*r,y*r,a,()=>form(c,el(0,-6,6,10),'#7ee04f',{lw:3}))}};
const FRONT={
 dog:(c,p,r,[m,l,d])=>two(r,(s,x,y)=>at(c,x*1.35,y*.85,-s*.25+sw(p,4,s)*.08+(p.pose==='attack'?-s*.7:0),()=>form(c,el(0,r*.42,r*.28,r*.6),d))),
 crown:(c,p,r)=>form(c,poly(-r*.62,-r*.7,-r*.8,-r*1.5,-r*.34,-r*1.12,0,-r*1.66,r*.34,-r*1.12,r*.8,-r*1.5,r*.6,-r*.72),'#ffd338'),
 leaf:(c,p,r)=>{limb(c,[0,-r*.95,2,-r*1.2],4,'#7a4a2a');at(c,3,-r*1.12,.5+sw(p,2.4)*.1,()=>{form(c,blob(0,0,r*.1,-r*.45,r*.75,-r*.5,r*.6,r*.1),'#4fd37f',{lw:3.5})})},
 banana:(c,p,r,[m,l,d])=>{for(const[a,s]of[[-.9,1],[.85,1.05],[0,.9]])at(c,0,-r*.7,a+sw(p,2,a)*.06,()=>form(c,blob(-r*.32,r*.3,-r*.36,-r*.5*s,0,-r*1.05*s,r*.36,-r*.4*s,r*.3,r*.3),m));flat(c,rr(-4,-r*1.72,8,9,2),d)},
 crest:(c,p,r,[m,l,d])=>{for(let i=2;i>=0;i--)at(c,r*.1,-r*.8,-.35+i*.5+sw(p,3,i)*.06,()=>form(c,el(0,-r*.45,r*.2,r*.55),[l,m,d][i]===INK?'#ff4b7d':[l,m,d][i],{lw:3.5}))},
 antenna:(c,p,r,[m,l,d])=>two(r,(s,x,y)=>{const X=x*1.05+sw(p,4,s)*2;line(c,[x*.5,-r*.8,x*.6,-r*1.2,X,-r*1.5],4);form(c,el(X,-r*1.55,r*.17),l,{lw:3.5})}),
 flame:(c,p,r)=>{const f=sw(p,9)*2;form(c,blob(-r*.5,-r*.65,-r*.55,-r*1.25,-r*.1+f,-r*1.95,r*.2,-r*1.3,r*.65,-r*1.45,r*.5,-r*.6),'#ff4b2f');flat(c,blob(-r*.22,-r*.75,-r*.2,-r*1.1,r*.04+f*.5,-r*1.45,r*.25,-r*1,r*.2,-r*.7),'#ffd338')},
 bow:(c,p,r,[m,l,d])=>at(c,r*.45,-r*.88,.35+sw(p,3)*.06,()=>{for(const s of[-1,1])form(c,poly(0,0,s*r*.55,-r*.34,s*r*.55,r*.34),lum(d)<.3?'#ff4b7d':d,{lw:3.5});form(c,el(0,0,r*.15),'#ffd338',{lw:3.5})}),
 beret:(c,p,r,[m,l,d])=>{form(c,blob(-r*1,-r*.62,-r*.9,-r*1.25,r*.3,-r*1.45,r*.95,-r*.95,r*.7,-r*.55),d);line(c,[0,-r*1.25,2,-r*1.5],5)},
 nightcap:(c,p,r,[m,l,d])=>{form(c,blob(-r*.85,-r*.5,-r*.5,-r*1.4,r*.5,-r*1.65,r*1.35,-r*.8,r*.7,-r*.5),d);form(c,rr(-r*.85,-r*.75,r*1.6,r*.32,6),'#ffffff',{lw:3.5});form(c,el(r*1.15,-r*.72+sw(p,3)*2,r*.2),'#ffffff',{lw:3.5})},
 tuft:(c,p,r,[m,l,d])=>{for(const[a,k]of[[-.5,.7],[.55,.75],[0,1]])at(c,0,-r*.85,a+sw(p,3,a)*.08,()=>form(c,blob(-r*.17,3,-r*.13,-r*.4*k,r*.08,-r*.8*k,r*.2,-r*.25*k,r*.15,3),k===1?m:l,{lw:3.5}))},
 lens:null,gear:(c,p,r,[m,l,d])=>at(c,r*.2,-r*1.05,p.t*(hot(p)?3:.8),()=>{form(c,star(0,0,r*.55,.72,8),'#ffb52b',{lw:3.5});flat(c,el(0,0,r*.17),INK)}),
 antler:(c,p,r,[m,l])=>two(r,(s,x,y)=>{const q=l==='#ffffff'?'#ffe9b0':l;limb(c,[x*.5,-r*.8,x*.9,-r*1.3,x*1.1,-r*1.85],4.5,q);limb(c,[x*.85,-r*1.25,x*1.4,-r*1.35,x*1.7,-r*1.7],4,q)}),
 spark:(c,p,r,[m,l])=>form(c,star(0,-r*1.25,r*.5*(1+sw(p,8)*.08),.35,4),'#ffffff',{lw:3.5}),
 crayon:(c,p,r,[m,l,d])=>{form(c,poly(-r*.62,-r*.68,-r*.18,-r*1.75,r*.18,-r*1.75,r*.62,-r*.68),l);flat(c,poly(-r*.2,-r*1.7,-r*.32,-r*1.42,r*.32,-r*1.42,r*.2,-r*1.7),d)},
 tophat:(c,p,r,[m,l,d])=>{const q=lum(m)<.2?'#6a4dff':d;form(c,rr(-r*.55,-r*1.85,r*1.1,r*1.15,4),q);flat(c,rr(-r*.52,-r*1.12,r*1.04,r*.24,0),'#ff4b7d');form(c,rr(-r*.98,-r*.92,r*1.9,r*.27,5),q)},
 conch:(c,p,r,[m,l,d])=>{for(let i=0;i<3;i++)form(c,el(r*(.1+i*.16),-r*(.95+i*.32),r*(.55-i*.15),r*(.3-i*.05),.35),i%2?l:m,{lw:3.5})},
 cap:(c,p,r,[m,l,d])=>{const q=lum(d)<.18?'#ff4b7d':d;form(c,blob(-r*.78,-r*.5,-r*.72,-r*1.35,r*.6,-r*1.4,r*.8,-r*.5),q);form(c,blob(-r*1.45,-r*.52,-r*1.2,-r*.82,-r*.1,-r*.78,-r*.1,-r*.5),q,{lw:3.5});flat(c,el(0,-r*1.28,3),l)},
 key:(c,p,r)=>at(c,r*.15,-r*1.2,0,()=>{c.scale(cos(p.t*2.2),1);for(const s of[-1,1])form(c,el(s*r*.32,-r*.2,r*.3),'#ffd338',{lw:3.5});form(c,rr(-r*.1,-r*.2,r*.2,r*.55,2),'#ffd338',{lw:3.5})}),
 horns:(c,p,r,[m,l])=>two(r,(s,x,y)=>form(c,blob(x*.45,-r*.72,x*.7,-r*1.35,x*1.55,-r*1.65,x*1.5,-r*1.05,x*1.2,-r*.5),l==='#ffffff'||lum(l)>.5?l:'#fff3d1',{lw:4})),
 laurel:(c,p,r)=>{for(let i=0;i<4;i++)for(const s of[-1,1])at(c,s*r*(.95-i*.2),-r*(.38+i*.22),s*(.9-i*.35),()=>form(c,el(0,-r*.13,r*.12,r*.28),i%2?'#ffd338':'#ffb52b',{lw:3}))},
 sprout:(c,p,r)=>{limb(c,[0,-r*.85,1,-r*1.4],4,'#4fd37f');for(const s of[-1,1])at(c,0,-r*1.35,s*(1+sw(p,3)*.1),()=>form(c,el(0,-r*.35,r*.2,r*.42),'#7ee04f',{lw:3.5}))},
 headphones:(c,p,r,[m,l,d])=>{c.lineWidth=13;c.strokeStyle=INK;c.beginPath();c.arc(0,-r*.05,r*1.06,PI*1.08,PI*1.92);c.stroke();c.lineWidth=6;c.strokeStyle='#ffd338';c.stroke();for(const s of[-1,1])form(c,rr(s*r*1.08-r*.2,-r*.4,r*.4,r*.75,6),'#ffd338')},
 star:(c,p,r)=>form(c,star(0,-r*1.18,r*.55,.48,5,sw(p,2)*.15),'#ff8a5c',{lw:4}),
 gem:(c,p,r,[m,l])=>{form(c,poly(0,-r*1.85,r*.5,-r*1.35,r*.28,-r*.8,-r*.28,-r*.8,-r*.5,-r*1.35),l);flat(c,poly(0,-r*1.7,r*.36,-r*1.33,0,-r*.9),m)},
 santa:(c,p,r)=>{form(c,blob(-r*.8,-r*.55,-r*.4,-r*1.6,r*.6,-r*1.75,r*1.35,-r*.95,r*.8,-r*.55),'#d3263e');form(c,rr(-r*.9,-r*.82,r*1.75,r*.36,7),'#ffffff',{lw:3.5});form(c,el(r*1.15,-r*.85+sw(p,3)*2,r*.23),'#ffffff',{lw:3.5})},
 wizard:(c,p,r,[m,l,d])=>{form(c,poly(-r*.72,-r*.62,r*.1,-r*2.15+sw(p,2),r*.72,-r*.62),d);form(c,el(0,-r*.66,r*1.15,r*.22),d,{lw:4});flat(c,star(r*.02,-r*1.12,r*.24,.45),'#ffd338')},
 wingcap:(c,p,r,[m,l])=>{form(c,c=>{c.arc(0,-r*.35,r*.86,PI,TAU);c.closePath()},'#ffd338');for(const s of[-1,1])at(c,s*r*.75,-r*.75,s*(.5+sw(p,6)*.2),()=>form(c,blob(0,6,-s*r*.2,-r*.5,s*r*.35,-r*.9,s*r*.5,-r*.2),'#ffffff',{lw:3.5}))},
 glasses:null,bun:(c,p,r,[m,l,d])=>{for(let i=0;i<5;i++)line(c,[(i-2)*r*.28,-r*.72,(i-2)*r*.1,-r*.9],3,'#ffb35c');form(c,el(0,-r*.98,r*.2,r*.13),'#ff8a5c',{lw:3.5})},
 turban:(c,p,r,[m,l,d])=>{form(c,blob(-r*.95,-r*.45,-r*.9,-r*1.35,r*.1,-r*1.7,r*.95,-r*1.3,r*.9,-r*.45),'#ffffff');line(c,[-r*.7,-r*.7,0,-r*1.2,r*.75,-r*1],3,'#b9a8f0');form(c,el(-r*.12,-r*.85,r*.18,r*.22),'#ff4b7d',{lw:3.5});at(c,-r*.1,-r*1.2,.2+sw(p,2)*.08,()=>form(c,blob(0,2,-r*.2,-r*.6,r*.35,-r*.8,r*.25,-r*.2),'#ffd338',{lw:3.5}))},
 curl:(c,p,r,[m])=>{c.beginPath();for(let i=0;i<24;i++){const a=i*.42,q=r*(.42-i*.014);c.lineTo(r*.1+cos(a+1.5)*q,-r*1.2+sin(a+1.5)*q)}c.lineWidth=12;c.strokeStyle=INK;c.stroke();c.lineWidth=5;c.strokeStyle=m;c.stroke()}};
const MUZ={cat:.34,wolf:.62,fox:.58,mouse:.3,bear:.46,dog:.54,goat:.5,horse:.7,sheep:.44,llama:.5,mane:.46,bunny:.3};
const DARKNOSE={wolf:1,fox:1,bear:1,dog:1,mane:1,cat:1,mouse:1,bunny:1};
// the whole head with its face. body 'bird' gets a beak
function head(c,p,x,y,r,K){const k=p.k,[m,l,d]=k,h=K.head;c.save();c.translate(x,y);BACK[h]?.(c,p,r,k);if(K.body==='golem')form(c,rr(-r*1.02,-r*.86,r*2.04,r*1.78,r*.36),m);else form(c,blob(-r*1.04,r*.35,-r*1.12,-r*.5,-r*.5,-r*1.06,r*.5,-r*1.06,r*1.1,-r*.5,r*1.04,r*.4,r*.4,r*1.02,-r*.45,r*1.02),K.body==='plant'&&h==='flower'?l:m);
 if(K.body!=='golem'&&!['plant','ghost'].includes(K.body)&&K.face)flat(c,blob(-r*.88,r*.45,-r*.8,-r*.1,-r*.1,r*.02,r*.62,-r*.05,r*.7,r*.45,r*.2,r*.84,-r*.45,r*.86),l);
 face(c,p,r,K);FRONT[h]?.(c,p,r,k);c.restore()}
function face(c,p,r,K){const[m,l,d]=p.k,h=K.head,e=K.e,q=MUZ[h],bird=K.body==='bird',ey=-r*.12;
 if(q){const w=r*q;form(c,blob(-r*.3-w,r*.5,-r*.34-w*.95,r*.16,-r*.3,r*.05,-r*.2+w*.7,r*.2,-r*.2+w*.6,r*.66,-r*.4,r*.8),l,{lw:3.5});if(DARKNOSE[h])flat(c,el(-r*.36-w*.55,r*.2,r*.15,r*.11),INK);else for(const s of[0,1])flat(c,el(-r*.4-w*.6+s*r*.2,r*.32,2),INK)}
 if(e==='one'){const R=r*.5;form(c,el(-r*.14,-r*.05,R*1.32),h==='lens'?'#ffd338':l,{lw:4});A.eye(c,-r*.14,-r*.05,R*.95,p)}
 else{const z=e==='wide'?.4:h==='lens'?.36:.3;if(h==='lens'||h==='glasses'||e==='wide')for(const X of[-.52,.3])form(c,el(X*r,ey,r*(z+.11)),e==='wide'?l:'#ffffff',{lw:4});A.eye(c,-r*.52,ey,r*z,p);A.eye(c,r*.3,ey-r*.02,r*(z+.03),p);if(e==='three')A.eye(c,-r*.1,-r*.66,r*.2,p)}
 if(bird){const o=hot(p)?r*.16:0;form(c,poly(-r*.35,r*.12,-r*1.35,r*.36-o,-r*.3,r*.5),'#ffb52b',{lw:3.5});if(o)form(c,poly(-r*.4,r*.52,-r*1.05,r*.66,-r*.3,r*.76),'#ff8a5c',{lw:3})}
 else mouth(c,q?-r*.42:-r*.14,r*(q?.52:e==='one'?.72:.42),r*.2,p);
 c.save();c.globalAlpha*=.45;flat(c,el(r*.62,r*.28,r*.17,r*.1),lum(m)<.25?'#b9a8f0':'#ff4b7d');c.restore()}
// ---------- tails at 0,0, growing right and up ----------
const TAIL={
 bushy:(c,p,[m,l,d])=>{form(c,blob(-6,-4,8,-20,18,-40,36,-46,38,-20,24,4,2,8),m);flat(c,blob(18,-30,24,-44,36,-44,34,-28),l)},
 curl:(c,p,[m])=>limb(c,[0,0,20,2,24,-18,12,-24,8,-14],7,m),
 fish:(c,p,[m,l,d])=>form(c,blob(-6,-4,14,-12,32,-34,28,-4,34,20,14,10,-6,6),l),
 fan:(c,p,k)=>{for(let i=0;i<5;i++)at(c,0,0,-.2+i*.4+sw(p,2,i)*.03,()=>{form(c,el(4,-26,8,24),i%2?k[1]:k[0],{lw:3.5});flat(c,el(4,-38,4),k[2])})},
 pen:(c,p,[m,l,d])=>{limb(c,[0,0,14,-2,24,-18],5,m);at(c,26,-22,.5,()=>{form(c,poly(-7,4,-7,-8,0,-24,7,-8,7,4),'#ffd338',{lw:3.5});line(c,[0,-20,0,-6],2)})},
 brush:(c,p,[m,l,d])=>{limb(c,[0,0,16,-2,26,-16],6,m);at(c,28,-20,.4+sw(p,4)*.1,()=>form(c,blob(-9,4,-10,-10,2,-28,10,-10,9,4),INK));at(c,28,-20,.4+sw(p,4)*.1,()=>flat(c,blob(-3,-8,-2,-14,3,-22,4,-10),'#ff4b7d'))},
 flame:(c,p)=>{const f=sw(p,9)*3;form(c,blob(-6,4,4,-14,8,-34,24+f,-50,30,-24,40,-16,22,6),'#ff5a1f');flat(c,blob(4,-4,14,-18,20+f*.5,-34,24,-14,16,0),'#ffd338')},
 film:(c,p)=>{c.lineWidth=20;c.lineCap='butt';c.strokeStyle=INK;const q=()=>{c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(26,8,26,-16);c.quadraticCurveTo(26,-36,40,-38);c.stroke()};q();c.lineWidth=12;c.strokeStyle='#4a3fa0';q();c.setLineDash([4,5]);c.lineWidth=3;c.strokeStyle='#ffffff';q();c.setLineDash([])},
 ribbon:(c,p,[m,l])=>{for(const s of[1,-1])limb(c,[0,0,14,-8*s+sw(p,4,s)*4,28,8*s-10,42,-10*s-12],5,s>0?'#ff4b7d':'#ffd338')},
 cable:(c,p,[m,l])=>{limb(c,[0,0,16,8,22,-12,34,-18],4,INK==='#1f1147'&&lum(m)<.3?l:m);at(c,35,-20,.8,()=>{form(c,rr(-7,-10,14,13,3),'#ffd338',{lw:3.5});line(c,[-3,-10,-3,-16],3);line(c,[3,-10,3,-16],3)})},
 bolt:(c,p)=>form(c,poly(-4,-2,14,-10,10,-20,30,-30,24,-40,44,-50,36,-26,24,-22,28,-10,4,6),'#ffd338',{lw:4}),
 glow:(c,p)=>{form(c,el(10,-2,15,12,-.3),'#ffe27a');flat(c,el(12,-3,8+sw(p,5)*2),'#ffffff')},
 lyre:(c,p,k)=>{for(const s of[-1,1])limb(c,[4,2,4+s*22,-18,4+s*10,-40,4+s*20,-52],5,k[0]);for(let i=0;i<4;i++)line(c,[-3+i*5,-4,-3+i*5,-38],2,'#ffd338');line(c,[-8,-38,16,-38],5,'#ffd338')},
 spike:(c,p,[m,l,d])=>{limb(c,[-4,0,20,8,40,-10],13,m);for(const[x,y]of[[8,-6],[22,-5],[34,-16]])at(c,x,y,.4,()=>form(c,poly(-6,4,0,-14,6,4),'#ff8a5c',{lw:3}))}};
const swirl=(c,x,y,r,col,w=3)=>{c.beginPath();for(let i=0;i<22;i++){const a=i*.45,q=r*i/22;c.lineTo(x+cos(a)*q,y+sin(a)*q)}c.lineWidth=w;c.strokeStyle=col;c.stroke()};
// ---------- wings, drawn behind. s side ----------
const WING={
 feather:(c,p,[m,l,d],g)=>{for(const s of[1,-1])at(c,s*12,0,s*(.1+sw(p,hot(p)?16:4)*(hot(p)?.4:.12)),()=>{c.scale(s,1);form(c,blob(0,8,10,-26*g,48*g,-38*g,44*g,-14*g,46*g,2,30*g,12,26,18,8,16),lum(l)>.45?l:'#ffffff');line(c,[14,0,26,-4,38*g,-14*g],3,m);line(c,[14,8,24,5,34*g,-2],3,m)})},
 bug:(c,p,k,g)=>{for(const[a,z]of[[-.75,1],[-.15,.75]])for(const s of[1,-1])at(c,4,0,s*a+s*sw(p,34)*.14,()=>form(c,el(s*26*g*z,-10*z,26*g*z,11*z),'#d6f4ff',{lw:3.5}))},
 moth:(c,p,[m,l,d],g)=>{for(const s of[1,-1])at(c,0,0,s*sw(p,hot(p)?14:5)*.14,()=>{c.scale(s,1);form(c,blob(4,18,12,40,38*g,36,40*g,12,10,2),d);form(c,blob(2,10,16,-34*g,54*g,-42*g,58*g,-8,34,14,6,16),m);form(c,el(34*g,-14*g,10*g),l,{lw:3.5});flat(c,el(34*g,-14*g,4.5*g),INK)})},
 bat:(c,p,[m,l,d],g)=>{for(const s of[1,-1])at(c,s*18,0,s*sw(p,6)*.15,()=>{c.scale(s,1);form(c,poly(0,8,10,-30*g,30*g,-20*g,52*g,-34*g,48*g,0,36*g,-4,28*g,10,16,2),d)})}};
// ---------- patterns, clipped to the body. b box centre x,y and half sizes w,h ----------
const PAT={
 belly:(c,p,[m,l],x,y,w,h)=>flat(c,el(x-w*.25,y+h*.3,w*.66,h*.72),l),
 stripes:(c,p,[m,l,d],x,y,w,h)=>{for(let i=-2;i<3;i++)flat(c,poly(x+i*w*.42-5,y-h*1.1,x+i*w*.42+7,y-h*1.1,x+i*w*.42-1,y+h*.1),d)},
 bands:(c,p,[m,l,d],x,y,w,h)=>{for(let i=0;i<3;i++)line(c,[x-w*1.2,y-h*.55+i*h*.62,x,y-h*.35+i*h*.62,x+w*1.2,y-h*.55+i*h*.62],h*.2,i%2?d:l)},
 spots:(c,p,[m,l,d],x,y,w,h)=>{for(const[a,b,q]of[[-.6,-.5,.2],[.1,-.7,.16],[.6,-.3,.24],[-.2,0,.14],[.35,.35,.18],[-.65,.4,.15]])flat(c,el(x+a*w,y+b*h,q*w),l)},
 stars:(c,p,k,x,y,w,h)=>{for(const[a,b,q]of[[-.55,-.35,5],[.05,-.65,4],[.6,-.2,6],[-.1,.15,4],[.4,.5,5],[-.6,.5,4]])flat(c,star(x+a*w,y+b*h,q,.35,4),lum(k[1])>.5?k[1]:'#ffffff')},
 pixels:(c,p,k,x,y,w,h)=>{const n=Math.floor(p.t*4);for(let i=0;i<26;i++){const a=(i*.618+n*.0)%1*2-1,b=(i*.383)%1*2-1;c.fillStyle=(i+n)%3?k[1]:i%2?RAIN[i%6]:k[2];c.fillRect(x+a*w-3,y+b*h-3,7,7)}},
 circuit:(c,p,[m,l,d],x,y,w,h)=>{const q=lum(m)<.3?'#4fd3c4':l;for(const n of[[-1,-.4,-.3,-.4,0,-.1],[1,-.1,.5,-.1,.3,.3],[-.8,.5,-.2,.5,0,.8],[.2,-1,.2,-.6,.5,-.45]]){c.beginPath();for(let i=0;i<6;i+=2)c.lineTo(x+n[i]*w,y+n[i+1]*h);c.lineWidth=3;c.strokeStyle=q;c.stroke();flat(c,el(x+n[4]*w,y+n[5]*h,4),q)}},
 grid:(c,p,[m,l,d],x,y,w,h)=>{for(let i=-2;i<3;i++){line(c,[x+i*w*.4,y-h,x+i*w*.4,y+h],2.5,l);line(c,[x-w,y+i*h*.4,x+w,y+i*h*.4],2.5,l)}},
 eq:(c,p,k,x,y,w,h)=>{for(let i=0;i<6;i++){const b=h*(.35+.55*Math.abs(sin(p.t*5+i*1.7)));flat(c,rr(x-w*.72+i*w*.25,y+h*.6-b,w*.15,b,2),RAIN[(i+1)%6])}},
 waves:(c,p,[m,l],x,y,w,h)=>{for(let j=0;j<3;j++){c.beginPath();for(let i=0;i<=12;i++)c.lineTo(x-w+i*w/6,y-h*.3+j*h*.42+sin(i*1.1+p.t*4+j)*4);c.lineWidth=4;c.strokeStyle=l;c.stroke()}},
 keys:(c,p,k,x,y,w,h)=>{flat(c,rr(x-w,y-h*.05,w*2,h*.62,0),'#ffffff');for(let i=0;i<8;i++){line(c,[x-w+i*w*.28,y,x-w+i*w*.28,y+h*.5],2);if(i%3)flat(c,rr(x-w+i*w*.28-3,y-h*.05,6,h*.34,0),INK)}},
 bricks:(c,p,[m,l,d],x,y,w,h)=>{for(let j=0;j<5;j++){const Y=y-h+j*h*.42;line(c,[x-w*1.2,Y,x+w*1.2,Y],2.5,d);for(let i=0;i<4;i++)line(c,[x-w+i*w*.6+(j%2)*w*.3,Y,x-w+i*w*.6+(j%2)*w*.3,Y+h*.42],2.5,d)}},
 mesh:(c,p,[m,l,d],x,y,w,h)=>{const P=[[-1,-.8],[-.2,-1],[.7,-.8],[-.6,0],[.2,-.2],[1,.1],[-.9,.8],[0,.7],[.8,.9]].map(q=>[x+q[0]*w,y+q[1]*h]);[[0,1,3],[1,4,3],[1,2,4],[2,5,4],[3,4,7],[3,7,6],[4,5,8],[4,8,7]].forEach((t,i)=>{const f=[].concat(...t.map(j=>P[j]));if(i%2)flat(c,poly(...f),l);c.beginPath();poly(...f)(c);c.lineWidth=2.5;c.strokeStyle=d;c.stroke()})},
 split:(c,p,[m,l,d],x,y,w,h)=>flat(c,c=>c.rect(x,y-h*1.4,w*2,h*3),l),pit:(c,p,[m,l,d],x,y,w,h)=>{flat(c,el(x-w*.1,y+h*.28,w*.68,h*.6),l);form(c,el(x-w*.1,y+h*.42,w*.3,h*.28),d,{lw:3})},
 shapes:(c,p,k,x,y,w,h)=>{flat(c,el(x-w*.5,y-h*.3,w*.26),'#ffd338');flat(c,poly(x+w*.1,y-h*.7,x+w*.6,y,x-w*.1,y),'#d3263e');flat(c,rr(x+w*.35,y+h*.15,w*.36,h*.4,0),INK);line(c,[x-w*.7,y+h*.6,x+w*.2,y+h*.2],3)},
 heart:(c,p,[m,l],x,y,w,h)=>at(c,x-w*.15,y+h*.35,0,()=>flat(c,heart(w*.5),l),1+sw(p,5)*.08),
 teeth:(c,p,k,x,y,w,h)=>{const o=(Math.abs(sin(p.t*(hot(p)?16:6)))*4);flat(c,rr(x-w*.62,y-h*.1,w*1.24,h*.7,4),'#8d1f45');for(let i=0;i<4;i++){flat(c,rr(x-w*.56+i*w*.29,y-h*.1,w*.25,h*.2,1),'#fff');flat(c,rr(x-w*.56+i*w*.29,y+h*.36+o,w*.25,h*.2,1),'#fff')}},
 vinyl:(c,p,k,x,y,w,h)=>{flat(c,el(x,y,h*.88),INK);for(const q of[.7,.52])at(c,x,y,p.t*2,()=>{c.beginPath();c.arc(0,0,h*q,0,4);c.lineWidth=2.5;c.strokeStyle='#8a5bff';c.stroke()});flat(c,el(x,y,h*.32),'#ffd338');flat(c,el(x,y,3),INK)},
 cards:(c,p,k,x,y,w,h)=>{flat(c,poly(x-w*.2,y-h*.6,x+w*.25,y,x-w*.2,y+h*.6,x-w*.65,y),'#ff4b7d')},
 ghost:(c,p,[m,l,d],x,y,w,h)=>{for(let i=0;i<3;i++){c.beginPath();c.ellipse(x+i*w*.35,y,w*.5,h*.9,0,-1.3,1.3);c.lineWidth=3;c.strokeStyle=i%2?l:d;c.stroke()}},
 go:(c,p,k,x,y,w,h)=>{PAT.grid(c,p,[k[0],'#7a4a2a'],x,y,w,h);for(const[a,b,s]of[[-.4,-.4,0],[0,0,1],[.4,-.4,1],[.4,.4,0],[-.4,.4,1]])form(c,el(x+a*w,y+b*h,w*.17),s?'#ffffff':INK,{lw:2.5})},
 checks:(c,p,[m,l],x,y,w,h)=>{for(let j=0;j<6;j++)for(let i=0;i<8;i++)if((i+j)%2)flat(c,c=>c.rect(x-w+i*w*.27,y-h+j*h*.36,w*.27,h*.36),l)},
 stairs:(c,p,[m,l],x,y,w,h)=>{for(let i=0;i<5;i++)flat(c,c=>c.rect(x-w+i*w*.42,y+h*.8-i*h*.36,w*2,h*.18),l)}};
const heart=r=>c=>{c.moveTo(0,r*.9);c.bezierCurveTo(-r*1.5,-r*.1,-r*.7,-r*1.2,0,-r*.4);c.bezierCurveTo(r*.7,-r*1.2,r*1.5,-r*.1,0,r*.9)};
// ---------- props. [how many orbit (1 = one floats beside), draw at 0,0 about 24 wide] ----------
const o3={lw:3.5},text=(c,s,col,z=22)=>{G.loText=true;c.font=`700 ${z}px VT323,monospace`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=7;c.strokeStyle=INK;c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);G.loText=false};
const note=(c,col)=>{line(c,[4,3,4,-13],5);line(c,[4,-13,11,-9],6);form(c,el(0,4,5.5,4.5),col,{lw:3});line(c,[4,1,4,-13],2,col)};
const cube=(c,a,b,d)=>{form(c,poly(0,-13,12,-6,12,7,0,14,-12,7,-12,-6),b,o3);flat(c,poly(0,-11,10,-6,0,0,-10,-6),a);flat(c,poly(0,1,10,-5,10,6,0,12),d);line(c,[0,1,0,12],2)};
const PROP={
 moon:[1,(c,p)=>form(c,c=>{c.arc(0,0,13,.7,5.2);c.quadraticCurveTo(-3,0,10,8);c.closePath()},'#ffe27a',o3)],star:[3,(c,p,k,i)=>form(c,star(0,0,8,.42,5,p.t+i),i%2?'#ffffff':'#ffd338',{lw:3})],swirl:[2,(c,p,k)=>{swirl(c,0,0,11,INK,8);swirl(c,0,0,11,k[1],3.5)}],
 noise:[4,(c,p,k,i)=>{for(let j=0;j<4;j++){c.fillStyle=(Math.floor(p.t*8)+i+j)%2?INK:'#ffffff';c.fillRect((j%2)*7-7,(j>>1)*7-7,7,7)}}],palette:[1,(c)=>{form(c,blob(-13,0,-10,-11,4,-12,14,-3,10,9,2,4,-6,11),'#e8c391',o3);[[-6,-4],[1,-7],[7,-3],[-6,4]].forEach(([x,y],i)=>flat(c,el(x,y,2.8),RAIN[i]))}],
 banana:[2,c=>form(c,blob(-11,-6,-4,3,7,2,13,-7,11,6,0,12,-11,6),'#ffd338',o3)],frame:[1,(c,p,k)=>{form(c,rr(-14,-12,28,24,2),'#ffb52b',o3);flat(c,rr(-9,-7,18,14,0),'#8fd0ff');flat(c,poly(-9,7,-2,-2,3,3,6,0,9,7),'#2fae62')}],letters:[3,(c,p,k,i)=>text(c,'AGQ'[i],['#ffd338','#fff','#8ff0ff'][i],26)],
 bezier:[1,c=>{line(c,[-13,8,-6,-14,6,14,13,-8],3.5,'#ff4b7d');for(const[x,y]of[[-13,8],[13,-8]])form(c,rr(x-3.5,y-3.5,7,7,0),'#ffffff',{lw:2.5})}],seed:[3,c=>form(c,blob(-4,4,-5,-3,1,-9,6,-2,4,6),'#b5713a',{lw:3})],seal:[1,c=>{form(c,rr(-11,-11,22,22,3),'#d3263e',o3);line(c,[-5,-5,5,-5],2.5,'#fff');line(c,[0,-5,0,6],2.5,'#fff');line(c,[-5,6,5,6],2.5,'#fff')}],
 fan:[1,(c,p,k)=>{form(c,c=>{c.moveTo(0,12);c.arc(0,12,24,PI*1.18,PI*1.82);c.closePath()},'#ff4b7d',o3);for(let i=0;i<4;i++)line(c,[0,11,cos(PI*(1.28+i*.15))*21,12+sin(PI*(1.28+i*.15))*21],2,'#ffe9b0')}],brush:[1,c=>{at(c,0,0,.6,()=>{form(c,rr(-3,-6,6,22,2),'#b5713a',{lw:3});form(c,blob(-5,-5,-5,-12,0,-20,5,-12,5,-5),'#ff4b7d',{lw:3})})}],
 ball:[1,(c,p)=>{const y=-Math.abs(sin(p.t*4))*14+12;form(c,el(0,y,9),'#ff4b7d',o3);line(c,[-7,y-2,0,y+2,7,y-2],2.5,'#fff')}],shapes:[3,(c,p,k,i)=>form(c,[el(0,0,8),poly(0,-9,9,7,-9,7),rr(-7,-7,14,14,0)][i],['#ffd338','#d3263e','#25a9f5'][i],{lw:3})],cloud:[2,c=>{for(const[x,y,r]of[[-7,2,6],[0,-2,8],[8,2,6]])form(c,el(x,y,r),'#ffffff',{lw:3});flat(c,rr(-8,-2,16,8,3),'#ffffff')}],
 key:[1,c=>at(c,0,0,.5,()=>{form(c,c=>{el(0,-7,7)(c)},'#ffd338',o3);flat(c,el(0,-7,2.5),INK);form(c,poly(-2.5,0,2.5,0,2.5,14,9,14,9,10,2.5,10),'#ffd338',{lw:3})})],bubbles:[4,(c,p,k,i)=>{form(c,el(0,0,5+i%3*1.6),'#c8f7ff',{lw:3});flat(c,el(-2,-2,1.8),'#ffffff')}],gear:[1,(c,p)=>at(c,0,0,p.t,()=>{form(c,star(0,0,14,.74,8),'#b9a8f0',o3);flat(c,el(0,0,4.5),INK)})],
 aurora:[1,(c,p)=>{for(let i=0;i<3;i++)line(c,[-16,i*7-6,-5,i*7-14+sw(p,3,i)*4,6,i*7,17,i*7-9],5,['#4fe0b0','#8ff0ff','#c9b0ff'][i])}],rings:[1,(c,p,k)=>{const q=(p.t*.9)%1;for(const o of[0,.5]){const r=4+((q+o)%1)*14;c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.lineWidth=3;c.strokeStyle=o?'#ffffff':'#ffd338';c.stroke()}}],bolt:[2,c=>form(c,poly(2,-12,-8,2,-1,2,-3,12,8,-3,1,-3),'#ffe14a',{lw:3})],
 film:[1,(c,p,k)=>{form(c,rr(-15,-11,30,22,3),'#4a3fa0',o3);for(let i=0;i<4;i++)for(const y of[-8.5,5.5])flat(c,rr(-11+i*7,y,3.5,3,0),'#fff');flat(c,rr(-9,-3.5,18,7,0),'#ffd338')}],clap:[1,(c,p)=>{form(c,rr(-14,-3,28,16,2),'#ffffff',o3);at(c,-13,-4,-.15-Math.abs(sin(p.t*(hot(p)?9:2)))*.45,()=>{form(c,rr(0,-7,28,7,1),INK,{lw:3});for(let i=0;i<3;i++)flat(c,poly(4+i*8,-6,8+i*8,-6,6+i*8,-1,2+i*8,-1),'#fff')})}],
 spotlight:[1,(c,p)=>{c.save();c.globalAlpha*=.45;flat(c,poly(-2,0,-34,56,2,62,8,0),'#ffe27a');c.restore();form(c,rr(-8,-10,16,14,3),'#b9a8f0',o3);flat(c,rr(-6,2,12,4,1),'#ffe27a')}],ribbon:[2,(c,p,k,i)=>{line(c,[-10,-8,-3,6,4,-8,11,6],8);line(c,[-10,-8,-3,6,4,-8,11,6],4,i?'#ffd338':'#ff4b7d')}],reel:[1,(c,p)=>at(c,0,0,p.t*2,()=>{form(c,el(0,0,14),'#c3cbe0',o3);for(let i=0;i<5;i++)flat(c,el(cos(i*1.257)*8,sin(i*1.257)*8,3),INK);flat(c,el(0,0,2),INK)})],
 portal:[1,(c,p)=>at(c,0,0,.2,()=>{form(c,el(0,0,10,15),'#8a5bff',o3);flat(c,el(0,0,6,10),INK);flat(c,star(0,0,5,.35,4,p.t*2),'#8ff0ff')})],orbit:[1,(c,p,k)=>{form(c,el(0,0,8),'#8ff0ff',o3);for(const a of[.5,-.6])at(c,0,0,a,()=>{c.beginPath();c.ellipse(0,0,17,5.5,0,0,TAU);c.lineWidth=2.5;c.strokeStyle='#ffd338';c.stroke();flat(c,el(cos(p.t*3)*17,sin(p.t*3)*5.5,3),'#fff')})}],
 mic:[1,c=>at(c,0,0,.35,()=>{form(c,rr(-3,0,6,17,2),INK,{lw:3});form(c,rr(-8,-14,16,17,8),'#c3cbe0',o3);line(c,[-6,-7,6,-7],2);line(c,[-6,-2,6,-2],2)})],heart:[2,(c,p,k,i)=>at(c,0,0,0,()=>form(c,heart(8),'#ff4b7d',{lw:3}),1+sw(p,6,i)*.12)],waves:[1,(c,p)=>{for(let i=0;i<3;i++){const q=1+((p.t*1.4+i/3)%1)*2;c.beginPath();c.arc(-14,0,q*8,-.75,.75);c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.lineWidth=3.5;c.strokeStyle=i%2?'#ffffff':'#8ff0ff';c.stroke()}}],
 lyre:[1,c=>{for(const s of[-1,1])limb(c,[0,12,s*14,6,s*7,-8,s*12,-14],3.5,'#ffd338');line(c,[-8,-9,8,-9],5,'#ffd338');for(const x of[-3,0,3])line(c,[x,-8,x,9],1.6,'#fff')}],notes:[3,(c,p,k,i)=>note(c,RAIN[(i*2+1)%6])],flute:[1,(c,p)=>at(c,0,0,-.5,()=>{form(c,rr(-17,-3.5,34,7,3),'#ffb52b',o3);for(let i=0;i<4;i++)flat(c,el(-6+i*6,0,1.7),INK)})],keys:[2,(c,p,k,i)=>{form(c,rr(-6,-9,12,18,2),i?INK:'#ffffff',{lw:3})}],
 brackets:[2,(c,p,k,i)=>{const s=i?-1:1,P=[s*5,-13,s*-1,-11,s*-1,-4,s*-6,0,s*-1,4,s*-1,11,s*5,13];line(c,P,8.5);line(c,P,4,i?'#ffd338':'#ffffff')}],terminal:[1,(c,p)=>{form(c,rr(-15,-12,30,24,3),INK,{lw:3});flat(c,rr(-13,-10,26,4,0),'#b9a8f0');line(c,[-9,-2,-4,2],2.5,'#4fd37f');line(c,[-4,2,-9,6],2.5,'#4fd37f');if(p.t%1<.6)flat(c,rr(1,4,8,3,0),'#4fd37f')}],baton:[1,(c,p)=>at(c,0,0,-.7+sw(p,hot(p)?10:4)*.5,()=>{line(c,[0,10,0,-20],6);line(c,[0,10,0,-20],2.5,'#ffffff');form(c,el(0,11,4),'#ff4b7d',{lw:3})})],
 cursor:[2,(c,p,k,i)=>form(c,poly(-6,-10,8,2,1,3,5,11,1,12,-2,4,-6,8),i?'#ffd338':'#ffffff',{lw:3})],gift:[1,c=>{form(c,rr(-11,-6,22,18,2),'#2fae62',o3);flat(c,rr(-2.5,-5,5,16,0),'#ffd338');for(const s of[-1,1])form(c,el(s*5,-10,5,3.5,s*.5),'#ffd338',{lw:3})}],dna:[1,(c,p)=>{for(let i=0;i<7;i++){const y=-16+i*5.4,a=sin(p.t*2.5+i*.8)*9;line(c,[-a,y,a,y],2.5,'#fff');flat(c,el(-a,y,4.6),INK);flat(c,el(-a,y,3),'#ff4b7d');flat(c,el(a,y,4.6),INK);flat(c,el(a,y,3),'#1fb6dc')}}],
 cube:[1,(c,p,k)=>cube(c,'#ffffff','#8fd0ff','#3f7bff')],flag:[1,(c,p)=>{line(c,[-8,16,-8,-16],5,'#7a4a2a');form(c,blob(-7,-15,6,-19+sw(p,5)*3,16,-12,14,0,2,-3+sw(p,5)*2,-7,-1),'#ff4b7d',{lw:3})}],nova:[1,(c,p)=>{form(c,star(0,0,16+sw(p,6)*2,.35,8,p.t*.6),'#ffd338',o3);flat(c,el(0,0,4),'#ffffff')}],lantern:[2,(c,p)=>{line(c,[0,-15,0,-9],3);form(c,el(0,0,9,8),'#ff4b4b',o3);line(c,[-3,-7,-3,7],1.6,'#ffd338');line(c,[3,-7,3,7],1.6,'#ffd338');line(c,[0,8,0,14],3,'#ffd338')}],
 steam:[1,(c,p)=>{for(let i=0;i<3;i++){const y=-((p.t*14+i*8)%22);line(c,[-8+i*8,y+12,-5+i*8,y+6,-10+i*8,y+2,-7+i*8,y-5],5,'#ffffff')}}],snow:[4,(c,p,k,i)=>{for(let j=0;j<3;j++)at(c,0,0,j*1.047+p.t*.5,()=>line(c,[-7,0,7,0],6));for(let j=0;j<3;j++)at(c,0,0,j*1.047+p.t*.5,()=>line(c,[-6,0,6,0],2.5,'#ffffff'))}],one:[1,c=>text(c,'1','#ffd338',40)],
 book:[1,c=>{form(c,poly(0,-7,-15,-11,-15,8,0,12,15,8,15,-11),'#ffffff',o3);line(c,[0,-6,0,11],2.5);for(const y of[-4,1]){line(c,[-11,y,-4,y+2],2,'#8a5bff');line(c,[4,y+2,11,y],2,'#8a5bff')}}],scroll:[1,c=>{form(c,rr(-10,-13,20,26,2),'#fff3d1',o3);for(const y of[-13,11])form(c,rr(-13,y-2,26,6,3),'#ffb52b',{lw:3});for(const y of[-5,0,5])line(c,[-6,y,6,y],2,'#b5713a')}],globe:[1,(c,p)=>{form(c,el(0,0,13),'#25a9f5',o3);flat(c,blob(-9,-5,-2,-9,2,-2,-5,4),'#4fd37f');flat(c,blob(2,2,8,0,8,7,3,9),'#4fd37f')}],
 box:[1,(c,p)=>{c.lineWidth=7;c.strokeStyle=INK;const q=()=>{for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){c.beginPath();c.moveTo(x*14,y*6);c.lineTo(x*14,y*14);c.lineTo(x*6,y*14);c.stroke()}};q();c.lineWidth=3.5;c.strokeStyle='#c8ff5a';q();flat(c,el(0,0,2.5),'#ff4b7d')}],stones:[4,(c,p,k,i)=>form(c,el(0,0,7,5.5),i%2?'#ffffff':'#3a3560',{lw:3})],planet:[1,(c,p,k)=>{form(c,el(0,0,10),'#ff8a5c',o3);at(c,0,0,-.35,()=>{c.beginPath();c.ellipse(0,0,18,5,0,-.2,PI+.2);c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.lineWidth=3.5;c.strokeStyle='#ffe27a';c.stroke()})}]};
// ---------- bodies. Each draws itself around the shared parts ----------
const pat=(c,p,K,fn,x,y,w,h)=>{if(!K.m.length)return;c.save();c.beginPath();fn(c);c.clip();for(const m of K.m)PAT[m]?.(c,p,p.k,x,y,w,h);c.restore();c.beginPath();fn(c);c.lineWidth=A.lw;c.strokeStyle=INK;c.stroke()};
const tail=(c,p,K,x,y,a=0,k=1)=>{for(const t of K.t)at(c,x,y,a+sw(p,3)*.09-(hot(p)?.2:0),()=>TAIL[t]?.(c,p,p.k),k*(p.stage>1?1.15:1))};
const wing=(c,p,K,x,y,k=1)=>{const g=p.stage>1?1.14:1;for(const w of K.w)at(c,x,y,0,()=>WING[w]?.(c,p,p.k,g),k)};
const cape=(c,p,K,x,y,w,h)=>{if(K.x.includes('cape'))form(c,blob(x-w*.5,y,x+w*.6,y,x+w*1.1+sw(p,3)*4,y+h,x,y+h+4,x-w*.8,y+h),'#d3263e')};
const scarf=(c,p,K,x,y,w)=>{if(!K.x.includes('scarf'))return;const q=lum(p.k[0])<.3?'#ff4b7d':'#ffd338';at(c,x+w*.55,y+4,sw(p,4)*.14-.35,()=>form(c,poly(-4,0,9,0,12,24,5,20,0,25),q,o3));form(c,rr(x-w,y-6,w*2,13,6),q,o3)};
const legs=(c,p,xs,y,w,col,h=0)=>{const run=p.pose==='attack'?sw(p,20)*5:0;xs.forEach((x,i)=>limb(c,[x,y,x,y*.5,x-3+(i%2?run:-run),-w*.55-h],w,col))};
const paw=(c,p,x,y,r,col,s=1)=>{const u=hot(p)?-16:sw(p,2.5,x)*2;form(c,el(x-(hot(p)?6*s:0),y+u,r),col,o3)};
const float=p=>p.pose==='faint'?0:-8+sin(p.t*2.4)*3;
const BODY={
 round(c,p,K){const[m,l,d]=p.k,r=34*K.v;tail(c,p,K,r*.75,-22);wing(c,p,K,2,-42,.9);if(K.x.includes('leaf'))form(c,poly(-46,2,-30,-10,34,-10,48,2,0,7),'#2fae62');for(const x of[-14,14])form(c,el(x,-4,11,6),lum(d)<.12?l:d);head(c,p,0,-r-4,r,{...K,patFn:1});scarf(c,p,K,2,-13,r*.72);
  if(K.x.includes('hands'))for(const s of[-1,1])at(c,s*(r+5),-26+(hot(p)?-14:sw(p,4,s)*3),s*.5,()=>{form(c,el(0,0,11,9),'#ffd338',o3);for(const i of[-1,0,1])form(c,el(s*8,i*5-3,5.5,3),'#ffd338',{lw:2.5})});else for(const s of[-1,1])paw(c,p,s*(r+1),-24,6.5,m,s)},
 drop(c,p,K){const[m,l,d]=p.k,w=sw(p,4)*2,fn=blob(-36,-8,-38,-40,-8,-62,4+w,-104,16,-62,40,-38,36,-6,0,2);form(c,fn,m);pat(c,p,K,fn,0,-18,34,20);at(c,-2,-38,0,()=>face(c,p,31,K));for(const s of[-1,1])paw(c,p,s*36,-20,6,l,s)},
 quad(c,p,K){const[m,l,d]=p.k,v=K.v,h=K.head==='horse'||K.head==='goat'||K.head==='llama'||K.head==='antler'?1:0,by=-32-h*6,fn=blob(-26,by-12,-8,by-18,18,by-18,38*v,by-10,40*v,by+10,20,by+17,-10,by+17,-28,by+10);
  cape(c,p,K,8,by-14,26,34);tail(c,p,K,34*v,by-6);wing(c,p,K,10,by-10,.9);legs(c,p,[-10,30],by+8,8,lum(d)<.12?l:d);if(h)limb(c,[-16,by-6,-22,by-24],18,m);form(c,fn,K.head==='sheep'?'#ffffff':m);pat(c,p,K,fn,6,by,34,18);
  if(K.head==='sheep')for(const[x,y]of[[-12,by-14],[4,by-19],[20,by-15],[34,by-4]])form(c,el(x,y,9),'#ffffff',{lw:3.5});legs(c,p,[-19,21],by+12,9,m);scarf(c,p,K,-15,by-12,17);head(c,p,-22,by-30-h*10,23+(K.v>1?1.5:0),K)},
 biped(c,p,K){const[m,l,d]=p.k,fn=blob(-20,-14,-24,-44,-10,-54,12,-54,25,-42,24,-14,0,-8);cape(c,p,K,2,-50,24,44);wing(c,p,K,2,-46);tail(c,p,K,20,-22);legs(c,p,[-10,12],-14,10,lum(d)<.12?l:d);limb(c,[20,-42,30,-34,hot(p)?36:31,hot(p)?-52:-22],8,m);form(c,fn,m);pat(c,p,K,fn,0,-30,24,22);scarf(c,p,K,-1,-50,19);limb(c,[-17,-42,-29,-36,hot(p)?-40:-31,hot(p)?-50:-22],8,m);head(c,p,-2,-73,23*Math.min(1.04,K.v),K)},
 bird(c,p,K){const[m,l,d]=p.k,fn=blob(-26,-24,-24,-48,-2,-58,20,-50,38,-30,28,-12,4,-8,-16,-10);tail(c,p,K,28,-28,.2);if(!K.t.length)form(c,blob(24,-34,48,-44,52,-32,46,-20,24,-18),d);wing(c,p,K,6,-40,.9);for(const x of[-6,10])limb(c,[x,-12,x,-4,x-8,-2],3,'#ffb52b');form(c,fn,m);pat(c,p,K,fn,0,-30,28,22);scarf(c,p,K,-8,-48,19);head(c,p,-12,-68,22*K.v,K);
  if(!K.w.length)at(c,12,-42,(hot(p)?-1:.05)+sw(p,hot(p)?20:3)*(hot(p)?.4:.08),()=>form(c,blob(-9,-6,10,-10,32,4,24,16,8,16,-8,8),lum(d)<.12?l:d))},
 golem(c,p,K){const[m,l,d]=p.k,fn=rr(-29,-56,58,46,9);legs(c,p,[-15,15],-12,14,lum(d)<.12?l:d);form(c,fn,m);pat(c,p,K,fn,0,-33,29,22);for(const s of[1,-1]){const y=hot(p)&&s<0?-58:-22+sw(p,2.4,s)*2;limb(c,[s*32,-46,s*42,-40,s*42,y],9,m);form(c,rr(s*42-11,y-8,22,19,6),l)}head(c,p,-3,-74,22*K.v,K);tail(c,p,K,30,-20)},
 serpent(c,p,K){const[m,l,d]=p.k,q=sw(p,2)*3;wing(c,p,K,8,-56,.85);tail(c,p,K,40,-14);const n=[44,-12,34,-2,-6,-2,-34,-6,-30,-24,6,-24,30,-28,26,-48,-2,-50,-12+q,-66];line(c,n,29);line(c,n,20,m);c.save();for(let i=0;i<9;i++){const X=[36,14,-8,-26,-24,-4,16,24,8][i],Y=[-9,-5,-4,-9,-20,-24,-27,-40,-49][i];flat(c,el(X,Y,K.m.includes('belly')?5:4,3),K.m.includes('bands')||K.m.includes('stripes')?d:l)}c.restore();head(c,p,-14+q,-72,21*K.v,K)},
 fish(c,p,K){const[m,l,d]=p.k,y=float(p)-40,fn=blob(-46,y-2,-36,y-26,-4,y-34,28,y-22,40,y,26,y+20,-6,y+28,-38,y+20);tail(c,p,K,34,y);if(K.head==='sail'||K.head==='fin')form(c,blob(-10,y-24,0,y-60,34,y-52,26,y-14),l);form(c,fn,m);pat(c,p,K,fn,6,y,38,28);at(c,-16,y,0,()=>face(c,p,25,K));at(c,10,y+6,.4+sw(p,6)*.25,()=>form(c,blob(0,-6,22,-4,26,10,8,10),l,o3))},
 manta(c,p,K){const[m,l,d]=p.k,y=float(p)-40,f=sw(p,3)*7;tail(c,p,K,26,y+8);form(c,blob(-30,y-10,-58,y+6-f,-66,y+20-f,-28,y+16,4,y+20,30,y+14,66,y+18-f,56,y-2-f,20,y-20,-6,y-26),m);pat(c,p,K,blob(-24,y+14,-26,y-14,-4,y-22,18,y-14,18,y+14),-4,y,24,18);for(const s of[-1,1])limb(c,[-8+s*14,y-16,-10+s*18,y-28],5,l);at(c,-8,y-1,0,()=>face(c,p,23,K))},
 jelly(c,p,K){const[m,l,d]=p.k,y=float(p)-52;for(let i=0;i<5;i++){const x=-24+i*12;limb(c,[x,y+10,x+sw(p,3,i)*5,y+26,x-sw(p,3,i+1)*6,y+36+(i%2)*8],5,i%2?l:m)}const fn=c=>{c.moveTo(-38,y+14);c.bezierCurveTo(-46,y-48,46,y-48,38,y+14);for(let i=0;i<4;i++)c.quadraticCurveTo(28.5-i*19,y+24,19-i*19,y+14);c.closePath()};BACK[K.head]&&at(c,0,y-8,0,()=>BACK[K.head](c,p,29,p.k));form(c,fn,m);pat(c,p,K,fn,0,y-12,36,20);at(c,-3,y-4,0,()=>face(c,p,27,K));at(c,0,y-6,0,()=>FRONT[K.head]?.(c,p,27,p.k))},
 ghost(c,p,K){const[m,l,d]=p.k,y=float(p),fn=c=>{c.moveTo(-31,y-46);c.bezierCurveTo(-33,y-96,33,y-96,31,y-46);c.quadraticCurveTo(34,y-24,46+sw(p,3)*3,y-4);c.quadraticCurveTo(28,y-2,20,y-10);c.quadraticCurveTo(8,y+4,-4,y-8);c.quadraticCurveTo(-18,y+2,-30,y-10);c.closePath()};wing(c,p,K,2,y-46,.8);BACK[K.head]&&at(c,-1,y-54,0,()=>BACK[K.head](c,p,27,p.k));form(c,fn,m);pat(c,p,K,fn,0,y-28,30,22);for(const s of[-1,1])at(c,s*32,y-34,s*(hot(p)?-.9:.4)+sw(p,3,s)*.1,()=>form(c,el(0,6,6,11),m,o3));at(c,-4,y-54,0,()=>face(c,p,26,K));at(c,-1,y-54,0,()=>FRONT[K.head]?.(c,p,27,p.k))},
 shell(c,p,K){const[m,l,d]=p.k,fn=c=>{c.moveTo(-24,-12);c.bezierCurveTo(-26,-74,52,-74,50,-12);c.closePath()};legs(c,p,[-10,34],-10,10,l);form(c,fn,m);K.m.length?pat(c,p,K,fn,13,-34,36,22):[0,1,2].forEach(i=>form(c,el(-2+i*16,-36+Math.abs(i-1)*7,8,9),i%2?l:d,{lw:3}));form(c,rr(-27,-17,80,10,5),l,o3);tail(c,p,K,48,-14);const o=p.pose==='hurt'?8:0;head(c,p,-31+o,-34,19*K.v,K)},
 plant(c,p,K){const[m,l,d]=p.k;for(const s of[1,-1])at(c,s*10,-12,s*(1.05+sw(p,2.4,s)*.08)-(hot(p)?s*.5:0),()=>{form(c,blob(-11,0,-13,-26,0,-46,13,-26,11,0),'#4fd37f');line(c,[0,-4,0,-32],2.5,'#2fae62')});tail(c,p,K,14,-12);form(c,blob(-24,-2,-27,-22,-10,-34,10,-34,27,-22,24,-2,0,3),lum(d)<.15?'#2fae62':d);pat(c,p,K,blob(-24,-2,-27,-22,-10,-34,10,-34,27,-22,24,-2,0,3),0,-16,24,16);limb(c,[0,-30,sw(p,2)*2,-44],8,'#4fd37f');head(c,p,sw(p,2)*2-2,-62,25*Math.min(1,K.v),K)},
 bug(c,p,K){const[m,l,d]=p.k,fn=el(12,-32,33,23,.06);wing(c,p,K,10,-48);tail(c,p,K,42,-30);for(const x of[-6,10,26])for(const s of[0,1])limb(c,[x+s*4,-18,x-6+s*6,-12,x-8+s*4+(hot(p)?sw(p,20,x)*4:0),-2],3.5,lum(d)<.12?'#6a4dff':d);form(c,fn,m);pat(c,p,K,fn,12,-32,31,21);if(!K.m.length)line(c,[12,-55,16,-32,14,-10],3);head(c,p,-24,-42,21*K.v,K)},
 moth(c,p,K){const[m,l,d]=p.k,y=float(p);wing(c,p,K,4,y-42);form(c,blob(-13,y-4,-17,y-36,4,y-46,18,y-34,14,y-4,2,y+4),l);for(let i=0;i<2;i++)line(c,[-11,y-20+i*9,1,y-16+i*9,12,y-20+i*9],3,d);head(c,p,-3,y-62,21,K)},
 frog(c,p,K){const[m,l,d]=p.k,fn=blob(-40,-8,-40,-36,-18,-52,18,-52,40,-36,40,-8,0,0);for(const s of[1,-1])form(c,blob(s*20,-20,s*48,-26,s*50,-4,s*24,0),m);for(const s of[-1,1])form(c,el(s*19-2,-56,14),m);form(c,fn,m);pat(c,p,K,fn,0,-22,36,20);flat(c,el(-3,-12,24,10),l);A.eye(c,-21,-57,9.5,p);A.eye(c,17,-57,10,p);mouth(c,-3,-32,p.pose==='attack'?16:14,p);for(const s of[-1,1])form(c,el(s*22,-4,12,5.5),l,o3)},
 crab(c,p,K){const[m,l,d]=p.k,fn=blob(-34,-12,-36,-36,-14,-48,14,-48,36,-36,34,-12,0,-6);for(const s of[-1,1])for(let i=0;i<3;i++)limb(c,[s*22,-14,s*(36+i*5),-20+i*5,s*(38+i*6)+(hot(p)?sw(p,18,i)*3:0),-2],4,d);form(c,fn,m);pat(c,p,K,fn,0,-26,32,20);for(const s of[-1,1]){const u=hot(p)?-24:sw(p,2.6,s)*3;limb(c,[s*32,-34,s*46,-38,s*46,-52+u],6,m);at(c,s*46,-62+u,s*.25,()=>{form(c,blob(-14,8,-15,-12,-3,-20,0,-4,5,-20,15,-12,14,8),l);})}if(K.e==='one')at(c,0,-54,0,()=>face(c,p,23,{...K,e:'one'}));else{for(const s of[-1,1]){limb(c,[s*11-2,-44,s*12-2,-58],4,m);A.eye(c,s*13-2,-64,9.5,p)}mouth(c,-2,-30,8,p)}},
 clip(c,p,K){const[m,l,d]=p.k,s=p.stage,y=float(p)-2,q=sw(p,1.6)*2,W=n=>{for(const[w,cc]of[[21,INK],[12,m],[4,l]]){c.beginPath();n();c.lineWidth=w;c.strokeStyle=cc;c.lineCap=c.lineJoin='round';c.stroke()}};
  for(let i=0;i<9;i++){const a=p.t*.8+i*TAU/9,x=cos(a)*58,Y=y-46+sin(a)*20;if(sin(a)<0)at(c,x,Y,a+p.t,()=>{line(c,[-5,5,-5,-6,3,-6,3,4],5);line(c,[-5,5,-5,-6,3,-6,3,4],2.4,'#c3cbe0')})}
  W(()=>{c.moveTo(-30,y-62);c.lineTo(-30,y-18);c.arc(-3,y-18,27,PI,0,true);c.lineTo(24+q,y-78);c.arc(2+q,y-78,22,0,PI,true);c.lineTo(-20,y-26);c.arc(-5,y-26,15,PI,0,true);c.lineTo(10,y-66)});
  form(c,el(-6,y-62,27,21),'#ffffff');A.eye(c,-17,y-62,9.5,p);A.eye(c,6,y-63,10.5,p);if(s>1)FRONT.crown(c,p,17,p.k);mouth(c,-6,y-36,6,p);
  for(let i=0;i<9;i++){const a=p.t*.8+i*TAU/9,x=cos(a)*58,Y=y-46+sin(a)*20;if(sin(a)>=0&&Math.abs(x)>30)at(c,x,Y,a+p.t,()=>{line(c,[-5,5,-5,-6,3,-6,3,4],5);line(c,[-5,5,-5,-6,3,-6,3,4],2.4,'#c3cbe0')})}}};
// where props circle, per body: y of the ring, and the spot for a single floating prop
const RING={round:[-14,46,-74],drop:[-14,44,-78],quad:[-26,30,-80],biped:[-28,-46,-36],bird:[-24,36,-80],golem:[-26,38,-88],serpent:[-20,38,-74],fish:[-36,32,-92],manta:[-30,34,-86],jelly:[-26,42,-92],ghost:[-22,42,-82],shell:[-18,18,-84],plant:[-20,40,-74],bug:[-20,34,-78],moth:[-14,-44,-22],frog:[-14,0,-88],crab:[-16,0,-94]};
const IR=[['#ffd338','#a85a00'],['#8ff0ff','#1a4fd0'],['#9dffd8','#0a6b50'],['#ff9bd6','#a0206f'],['#ffb35c','#8a2f10'],['#c9b0ff','#4a22c4'],['#d6ff7a','#2f8f3a']];
for(const s of Object.values(G.SPECIES)){if(!s.kit||G.ART[s.id])continue;const w=s.kit.split(' '),h=hash(s.id),of=x=>w.filter(q=>q.startsWith(x+'-')).map(q=>q.slice(2)),body=w[0],hd=w[1]&&w[1][1]!=='-'?w[1]:'none',K={body,head:hd,t:of('t'),w:of('w'),m:of('m'),p:of('p'),x:of('x'),e:of('e')[0],v:.95+(h>>>4)%6*.02,face:h%3===0};
 // a body as dark as the outline would lose its shape
 const col=s.colors.slice();if(lum(col[0])<.17)col[0]=['#4a3fa0','#3b2a8c','#5b4bd0'][h%3];
 G.IRIS[s.id]=IR[(h>>>7)%7];const[ry,px,py]=RING[body]||[-20,40,-80];
 G.ART[s.id]=(c,p)=>{p={...p,k:col};const st=p.stage,ring=f=>{for(const q of K.p){const P=PROP[q];if(!P||P[0]===1)continue;const n=P[0]+(st>1?1:0);for(let i=0;i<n;i++){const a=p.t*1.3+i*TAU/n;if(sin(a)>0===f)at(c,cos(a)*(st>1?56:50),ry+sin(a)*11,0,()=>P[1](c,p,p.k,i%P[0]))}}if(st>2)for(let i=0;i<5;i++){const a=-p.t*1.7+i*TAU/5;if(sin(a)>0===f)flat(c,star(cos(a)*60,-46+sin(a)*16,7,.32,4),i%2?'#ffffff':'#ffd338')}};
  ring(false);if(body!=='clip')for(const q of K.p){const P=PROP[q];if(P?.[0]===1)at(c,px,py+sw(p,2.2)*3-(hot(p)?6:0),sw(p,1.7)*.08,()=>P[1](c,p,p.k,0),st>1?1.12:1)}
  BODY[body](c,p,K);
  if(st>0&&body!=='clip'){const y={round:-6,drop:-6,fish:-14,manta:-16,jelly:-30,frog:-4}[body]??-14;at(c,-14,y-2,0,()=>form(c,poly(0,-6,6,0,0,7,-6,0),st>1?'#ffd338':'#ffffff',{lw:3}))}ring(true)}}
G.KIT={BODY,BACK,FRONT,TAIL,WING,PAT,PROP}; // checked by the tests
}
