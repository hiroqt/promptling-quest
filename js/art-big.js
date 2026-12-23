// Big creatures, people and the laptop. Uses G.A helpers from sprites.js.
{
const A=G.A,INK=A.ink,S=Math.sin,C=Math.cos,PI=Math.PI;
// ---- shape helpers (return path functions for A.form) ----
const el=(x,y,a,b,r=0)=>c=>c.ellipse(x,y,a,b,r,0,7);
const rr=(x,y,w,h,r)=>c=>c.roundRect(x,y,w,h,r);
const poly=(...p)=>c=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()};
const blob=(...p)=>c=>{const n=p.length/2,q=i=>[p[((i+n)%n)*2],p[((i+n)%n)*2+1]];c.moveTo(p[0],p[1]);for(let i=0;i<n;i++){const a=q(i-1),b=q(i),d=q(i+1),e=q(i+2);c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}c.closePath()};
// tapered tube through centreline f(k)->[x,y], width w(k)
const tube=(f,w,n=16)=>c=>{const L=[],R=[];for(let i=0;i<=n;i++){const k=i/n,a=f(Math.max(0,k-.02)),b=f(Math.min(1,k+.02)),p=f(k),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*w(k)/2,ny=(b[0]-a[0])/l*w(k)/2;L.push([p[0]+nx,p[1]+ny]);R.unshift([p[0]-nx,p[1]-ny])}[...L,...R].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()};
const star=(x,y,r,rot=0,n=4,inr=.38)=>c=>{for(let i=0;i<n*2;i++){const q=i%2?r*inr:r,a=rot-PI/2+i*PI/n;i?c.lineTo(x+C(a)*q,y+S(a)*q):c.moveTo(x+C(a)*q,y+S(a)*q)}c.closePath()};
const flat=(c,f,col,a=1)=>{c.save();c.globalAlpha*=a;c.beginPath();f(c);c.fillStyle=col;c.fill();c.restore()};
const line=(c,w,col,f)=>{c.save();c.beginPath();f(c);c.lineWidth=w;c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.stroke();c.restore()};
const limb=(c,w,col,...p)=>{const f=c=>{c.moveTo(p[0],p[1]);if(p.length===6)c.quadraticCurveTo(p[2],p[3],p[4],p[5]);else c.lineTo(p[2],p[3])};line(c,w+8,INK,f);line(c,w,col,f)};
const inside=(c,f,g)=>{c.save();c.beginPath();f(c);c.clip();g(c);c.restore()};
const spark=(c,x,y,r,col,rot=0)=>A.form(c,star(x,y,r,rot),col,{shade:false,lw:3});
const mouth=(c,x,y,w,p,o={})=>{if(p.pose==='attack'||p.pose==='cast'||o.open){A.form(c,c=>{c.moveTo(x-w,y-1);c.quadraticCurveTo(x,y-3,x+w,y-1);c.quadraticCurveTo(x+w*.7,y+w*1.5,x,y+w*1.5);c.quadraticCurveTo(x-w*.7,y+w*1.5,x-w,y-1);c.closePath()},'#8e1440',{shade:false,lw:3});flat(c,el(x,y+w*1.05,w*.5,w*.3),'#ff7fa3')}
 else line(c,3.4,INK,c=>p.pose==='hurt'||p.pose==='faint'?c.arc(x,y+w*.8,w*.8,PI*1.15,PI*1.85):c.arc(x,y-w*.55,w,.35,PI-.35))};
const blush=(c,x,y,r,col='#ff4b7d')=>flat(c,el(x,y,r,r*.6),col,.45);

// ---- creatures ----
Object.assign(G.ART,{
deepseek(c,p){const[m,l,d]=p.k,t=p.t,s=p.stage;c.save();c.translate(0,-10+S(t*1.7)*3.5);const w=S(t*2.6);
 // tail
 A.form(c,tube(k=>[28+k*22,-34-k*24-w*k*6],k=>34-k*22),m);
 c.save();c.translate(50,-58-w*6);c.rotate(.35+w*.18);A.form(c,blob(0,6,-9,-10,-24,-22,-6,-22,4,-13,16,-24,30,-18,14,-6),m);c.restore();
 // back crest, grows with stage
 for(let i=0;i<=s;i++)A.form(c,blob(-2+i*12,-70+i*4,6+i*12,-84-s*3+i*5,14+i*12,-66+i*5),d,{lw:4});
 const body=blob(-47,-38,-40,-60,-14,-74,18,-68,38,-48,37,-26,16,-9,-14,-5,-38,-15);
 A.form(c,body,m);
 inside(c,body,c=>{flat(c,blob(-54,-24,-20,-28,14,-26,42,-32,40,10,-50,10),l);
  for(let i=0;i<5;i++)line(c,1.8,m,c=>{c.moveTo(-34+i*13,-24);c.quadraticCurveTo(-32+i*13,-12,-24+i*12,-4)});
  // constellation
  const P=[[-26,-17],[-13,-11],[1,-19],[13,-12],[25,-22]];line(c,2.2,'#2743d6',c=>P.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q)));P.forEach((q,i)=>{flat(c,star(q[0],q[1],5.5+S(t*4+i*1.4)*1.6),'#fff');flat(c,el(q[0],q[1],2,2),'#ffe27a')});
  flat(c,el(-16,-64,16,4,-.35),'#fff',.45)});
 line(c,A.lw,INK,body);
 A.eye(c,-26,-41,7.5,p);blush(c,-20,-29,5);
 if(p.pose==='attack'||p.pose==='cast')mouth(c,-39,-30,6,p);else line(c,3.4,INK,c=>{c.moveTo(-45,-31);c.quadraticCurveTo(-39,-24,-31,-29)});
 // fin
 c.save();c.translate(4,-27);c.rotate(.25+w*.3);A.form(c,blob(-9,0,8,-5,17,9,24,25,8,20,-4,12),m);c.restore();
 // lantern on a stalk
 const lx=-49+S(t*2.1)*3,ly=-68+C(t*2.1)*2;line(c,7,INK,c=>{c.moveTo(-18,-71);c.quadraticCurveTo(-32,-97,lx,ly-9)});line(c,2.6,l,c=>{c.moveTo(-18,-71);c.quadraticCurveTo(-32,-97,lx,ly-9)});
 G.glow(c,lx,ly,30+S(t*5)*3,'#ffe27a',1);A.form(c,rr(lx-6,ly-8,12,15,4),'#ffe27a',{lw:3.5});flat(c,el(lx,ly,2.6,4),'#fff');line(c,3.5,INK,c=>{c.moveTo(lx-7,ly-9);c.lineTo(lx+7,ly-9)});
 // spout
 for(let i=0;i<3;i++){const k=(t*.6+i/3)%1;flat(c,el(8+S(i*2+t)*6,-76-k*24,3.5*(1-k)+1,3.5*(1-k)+1),l,1-k)}
 if(s>1)for(let i=0;i<s+2;i++){const a=t*.8+i*6.283/(s+2);spark(c,C(a)*56,-38+S(a)*16,5.5,'#ffe27a',t)}
 c.restore()},

grok(c,p){const[m,w,d]=p.k,t=p.t,s=p.stage,fl=S(t*4)*.12+(p.pose==='attack'?.5:p.pose==='cast'?.7:0);
 const ring=(a,b)=>{c.save();c.translate(-1,-101);c.rotate(-.16+S(t)*.06);line(c,11,INK,c=>c.ellipse(0,0,41,11,0,a,b));line(c,5,'#ffb52b',c=>c.ellipse(0,0,41,11,0,a,b));if(s>1){line(c,9,INK,c=>c.ellipse(0,0,52,16,0,a,b));line(c,3.5,'#ff4b7d',c=>c.ellipse(0,0,52,16,0,a,b))}c.restore()};
 ring(PI,PI*2);
 // tail feathers
 for(const i of[-1,0,1])A.form(c,tube(k=>[16+k*24,-20-k*(4+i*10)+S(t*3+i)*2*k],k=>11*(1-k*.75)),m,{lw:4});
 // far wing
 c.save();c.translate(17,-44);c.rotate(-.3-fl);A.form(c,poly(-4,-7,24,-28,20,-15,36,-15,26,-4,36,4,18,6,2,12),d,{sa:.4});c.restore();
 // legs
 for(const x of[-10,9]){limb(c,3.5,'#ffb52b',x,-16,x,-3);limb(c,3,'#ffb52b',x-7,-2,x+5,-2)}
 A.form(c,blob(-20,-42,0,-52,20,-42,24,-24,10,-11,-11,-11,-23,-24),m,{sa:.5});
 flat(c,blob(-13,-33,-2,-37,6,-26,-1,-16,-13,-18),'#454559');
 // scarf tails, torn
 for(const i of[0,1]){const f=k=>[12+k*(34-i*8),-46+i*7+S(t*5+k*4+i)*5*k];A.form(c,tube(f,k=>9+k*3),w,{lw:4,shade:false})}
 // head
 const hd=blob(-29,-68,-24,-85,-4,-92,18,-86,26,-69,19,-52,-3,-47,-24,-52);A.form(c,hd,m,{sa:.5});
 for(const i of[-1,0,1])A.form(c,blob(2+i*8,-86,8+i*11+S(t*3+i)*2,-107-s*3+Math.abs(i)*7,10+i*8,-85),m,{lw:4,shade:false});
 // big ears make the gremlin
 A.form(c,blob(17,-78,40,-94+S(t*3)*2,37,-76,22,-64),m,{sa:.5});flat(c,blob(23,-77,35,-87,32,-76,24,-70),'#ff4b7d');
 // grin
 const g=c=>{c.moveTo(-27,-66);c.quadraticCurveTo(-6,-57,18,-68);c.quadraticCurveTo(13,-49,-6,-49);c.quadraticCurveTo(-23,-50,-27,-66);c.closePath()};A.form(c,g,'#fff',{shade:false,lw:3.5});inside(c,g,c=>{for(let i=0;i<7;i++)line(c,2,INK,c=>{c.moveTo(-22+i*7,-68);c.lineTo(-19+i*6,-46)});line(c,2,INK,c=>{c.moveTo(-26,-60);c.quadraticCurveTo(-6,-51,18,-60)})});
 A.eye(c,-15,-74,7.5,p,{c:'#ff4b7d'});A.eye(c,5,-75,8.5,p,{c:'#ff4b7d'});
 A.form(c,blob(-34,-70,-21,-73,-13,-67,-22,-63),'#ffb52b',{lw:3.5});
 A.form(c,rr(-20,-51,38,10,5),w,{lw:4});
 // near wing
 c.save();c.translate(-15,-40);c.rotate(.3+fl);A.form(c,poly(4,-7,-22,-26,-19,-13,-34,-12,-25,-3,-33,6,-16,8,0,12),m,{sa:.5});c.restore();
 ring(0,PI);
 const a=t*1.6;A.form(c,el(-1+C(a)*41,-101-C(a)*6.5+S(a)*11,6,6),s>2?'#ff4b7d':'#1fb6dc',{lw:3.5});
 if(s>2)for(let i=0;i<4;i++)spark(c,S(i*2.3+t)*48,-20-i*24,5,'#fff',t+i)},

pro(c,p){const[b,pk,d]=p.k,t=p.t,s=p.stage,n=3,top=-58,base=-8;
 const pt=(k,o)=>{const a=k*PI*n+PI/2+o;return[S(a)*(10+k*13)+S(t*1.8+k*3)*3*k,base+(top-base)*k]};
 // coiled tail tips
 for(const[o,col,q]of[[0,b,1],[PI,pk,-1]]){const f=k=>[q*(10+k*30),-8-S(k*PI)*2-(k>.6?(k-.6)*30*(1+S(t*3+q)*.3):0)];A.form(c,tube(f,k=>17-k*12),col);spark(c,...f(1),5+s,'#ffe27a',t*q)}
 const chunk=(o,k0,k1,col)=>{const P=[];for(let i=0;i<=8;i++)P.push(pt(k0+(k1-k0)*i/8,o));const go=c=>P.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.save();c.lineCap='butt';c.lineJoin='round';for(const[w,cl,cap]of[[27,INK,'butt'],[18.5,col,'round']]){c.beginPath();go(c);c.lineWidth=w;c.strokeStyle=cl;c.lineCap=cap;c.stroke()}c.translate(-3,-1);c.beginPath();go(c);c.lineWidth=4;c.strokeStyle='#fff';c.globalAlpha*=.4;c.setLineDash([7,6]);c.stroke();c.restore()};
 for(let i=0;i<n;i++){const a=i/n,z=(i+1)/n;if(i%2){chunk(0,a,z,b);chunk(PI,a,z,pk)}else{chunk(PI,a,z,pk);chunk(0,a,z,b)}}
 // heads
 const head=(o,col,x,rot,bob)=>{const e=pt(1,o);c.save();const hx=x,hy=-80+bob;limb(c,18.5,col,e[0],e[1],(e[0]+hx)/2+x*.25,top-8,hx,hy+8);c.translate(hx,hy);c.rotate(rot);
  for(const q of[-1,1])A.form(c,blob(q*9,-9,q*(20+s*2),-24-s*2,q*18,-4),col,{lw:4});
  if(s>1)A.form(c,blob(-6,-13,0,-30-s*2,6,-13),'#ffe27a',{lw:3.5});
  A.form(c,blob(-24,4,-18,-10,0,-17,17,-9,20,5,8,15,-12,15),col);blush(c,12,7,4);
  A.eye(c,-10,-1,6.3,p);A.eye(c,7,-1,6.3,p);mouth(c,-4,9,4.5,p);spark(c,-2,-12,7+S(t*4+x)*1,'#ffe27a');c.restore()};
 const L=p.pose==='attack'?-9:0;
 head(PI,pk,25+L,.12+S(t*1.5)*.06,S(t*2.2)*3);head(0,b,-24+L,-.12+S(t*1.7+1)*.06,S(t*2.2+2)*3);
 if(s>0)for(let i=0;i<s*2;i++){const a=t+i*PI/s;spark(c,C(a)*50,-44+S(a)*22,4+s*.6,i%2?'#fff':'#ffe27a',t)}},

gpt(c,p){const[m,l,d]=p.k,t=p.t,s=p.stage,up=p.pose==='cast'||p.pose==='attack'?1:0;
 // raised back arms holding tools
 for(const q of[-1,1]){const f=k=>[q*(20+k*28+S(k*3)*5),-34-k*(30+up*14)+S(t*2.2+k*3+q)*4*k];A.form(c,tube(f,k=>15-k*7),d,{sa:.35});const e=f(1);c.save();c.translate(...e);c.rotate(S(t*2+q)*.2);
  if(q<0){limb(c,4,'#ffd338',0,6,0,-9);A.form(c,poly(-9,-18,9,-18,9,-9,-9,-9),'#e8e4ff',{lw:3.5})}else{limb(c,4,'#ffd338',0,6,0,-6);A.form(c,c=>{c.arc(0,-12,8.5,-.9,PI+.9);c.lineTo(-3,-12);c.lineTo(3,-12);c.closePath()},'#e8e4ff',{lw:3.5})}c.restore()}
 // walking arms
 [[-34,1],[34,2],[-22,3],[22,4],[-8,5],[9,6]].forEach(([x,i])=>{const f=k=>[x*.45+x*.75*k+S(k*5+t*2+i)*2,-28+k*22+S(k*PI)*4];const e=f(1);A.form(c,tube(f,k=>17-k*5),i%2?m:'#129170');A.form(c,el(e[0],e[1]+1,8,5.5),l,{lw:4})});
 // crown of curled tentacles
 const N=5+s;for(let i=0;i<N;i++){const a=-PI/2+(i-(N-1)/2)*(.95-s*.07)*.62,bx=C(a)*24,by=-62+S(a)*20,L=15+s*2.5;const f=k=>{const q=a+k*k*3.6*(i<N/2-.5?-1:1)+S(t*2+i)*.08,r=L*S(Math.min(1,k*1.15)*PI*.62);return[bx+C(a)*L*k*.7+C(q)*r*.35,by+S(a)*L*k*.9+S(q)*r*.35]};A.form(c,tube(f,k=>12-k*5),i%2?'#4fe0b2':m,{lw:4,shade:false});const e=f(1);flat(c,el(e[0],e[1],2.4,2.4),l)}
 // body
 const bd=blob(-30,-46,-22,-70,0,-77,22,-70,30,-46,26,-24,0,-15,-26,-24);A.form(c,bd,m);
 inside(c,bd,c=>{line(c,2.5,d,c=>{c.moveTo(-32,-60);c.lineTo(-20,-66);c.lineTo(-14,-80);c.moveTo(32,-60);c.lineTo(20,-66);c.lineTo(14,-80);c.moveTo(-32,-30);c.lineTo(-18,-27);c.lineTo(-12,-12);c.moveTo(32,-30);c.lineTo(18,-27);c.lineTo(12,-12)});flat(c,el(-14,-68,7,3,-.5),'#fff',.6)});
 A.eye(c,-13,-49,8.5,p);A.eye(c,9,-49,8.5,p);
 line(c,4,INK,c=>{c.moveTo(-21,-62);c.lineTo(-8,-60);c.moveTo(4,-60);c.lineTo(17,-62)});
 mouth(c,-3,-35,6,p);
 // chest gem
 A.form(c,c=>{for(let i=0;i<6;i++){const a=i*PI/3;c.lineTo(C(a)*8,-23+S(a)*7)}c.closePath()},s>1?'#ffd338':l,{lw:3.5});flat(c,el(0,-23,2.5+S(t*5),2.5+S(t*5)),m);
 if(s>2)for(const q of[-1,1])A.form(c,blob(q*27,-60,q*46,-67,q*44,-51,q*30,-45),'#ffd338',{lw:4})},

kimi(c,p){const[m,l,d]=p.k,t=p.t,s=p.stage,hop=Math.abs(S(t*2.4))*2;
 // moon
 G.glow(c,4,-58,62+S(t*2)*3,'#ffe27a',.8);A.form(c,el(4,-58,37,37),'#ffe27a',{sa:.14});for(const[x,y,r]of[[27,-78,5],[30,-50,7],[-22,-82,4]])flat(c,el(x,y,r,r*.9),'#f2bd4a',.7);
 if(s>1){line(c,9,INK,c=>c.ellipse(4,-58,48,48,0,t*.4,t*.4+4.4));line(c,3.5,'#fff',c=>c.ellipse(4,-58,48,48,0,t*.4,t*.4+4.4))}
 c.translate(0,-hop);
 A.form(c,el(24,-18,10,9),'#fff');flat(c,star(25,-18,5),l);
 // crescent ears
 for(const q of[-1,1]){c.save();c.translate(q*11-3,-66);c.rotate(q*.2+S(t*2.3+q)*.07+(p.pose==='hurt'?q*.8:0));const h=40+s*2;A.form(c,c=>{c.moveTo(-q*8,2);c.bezierCurveTo(-q*4,-h*.3,q*7,-h*.75,-q*9,-h*1.05);c.bezierCurveTo(q*28,-h*1.0,q*32,-h*.3,q*9,3);c.closePath()},m);flat(c,c=>{c.moveTo(q*2,-5);c.bezierCurveTo(q*6,-h*.35,q*10,-h*.65,q*3,-h*.9);c.bezierCurveTo(q*20,-h*.75,q*21,-h*.35,q*8,-5)},l);c.restore()}
 for(const x of[-14,13])A.form(c,el(x,-5,12,6.5),m);
 const bd=blob(-22,-24,-14,-42,8,-43,24,-26,20,-8,0,-3,-19,-8);A.form(c,bd,m);flat(c,blob(-13,-20,-4,-33,8,-24,6,-9,-10,-9),'#fff');
 A.form(c,blob(-34,-55,-22,-73,0,-78,22,-71,29,-53,17,-37,-6,-34,-27,-40),m);
 A.eye(c,-17,-54,8.5,p,{c:'#3a3fae'});A.eye(c,8,-54,8.5,p,{c:'#3a3fae'});blush(c,-26,-43,5);blush(c,17,-43,5);A.form(c,el(-6,-47,3,2),'#ff7fa3',{lw:2.5,shade:false});mouth(c,-6,-41,4.5,p);
 // crescent brow mark
 flat(c,c=>{c.arc(-4,-67,6,.4,PI*1.6);c.arc(-1,-69,4.6,PI*1.55,.3,true)},'#5a63e6');
 // paws holding a scroll
 A.form(c,rr(-20,-32,31,15,3),'#fff3d1',{lw:3.2,sa:.1});for(const y of[-27,-23])line(c,1.8,'#c9a56b',c=>{c.moveTo(-14,y);c.lineTo(5,y)});for(const x of[-21,11])A.form(c,el(x,-22+S(t*3+x)*.8,5,5.5),m,{lw:3.4});
 for(let i=0;i<3+s*2;i++){const a=i*2.4+t*.35;flat(c,star(4+C(a)*46,-52+S(a)*40,4+S(t*4+i)*2),'#fff')}
 if(s>2)A.form(c,poly(-15,-74,-19,-90,-9,-83,-4,-95,1,-83,11,-90,7,-74),'#ffd338',{lw:3.5})},

opus(c,p){const[m,l,d]=p.k,t=p.t,s=p.stage,w=S(t*2.4),fl=p.pose==='cast'||p.pose==='attack'?.35:0,gold='#ffc93d';
 // sheet-music wings
 for(const q of[1,-1]){c.save();c.translate(q*18+(q<0?-4:4),-46);c.scale(q,1);c.rotate(-.02-w*.09-fl);const W=(q<0?40:46)+s*3,wing=c=>{c.moveTo(0,4);c.bezierCurveTo(10,-30,W*.6,-40,W,-36);for(let i=0;i<4;i++){const x=W-i*W*.23;c.quadraticCurveTo(x-3,-24+i*9,x-W*.23,-15+i*9)}c.closePath()};A.form(c,wing,q>0?'#fff3dc':'#fff8ea');inside(c,wing,c=>{for(let i=0;i<5;i++)line(c,1.4,d,c=>{c.moveTo(2,-2+i*4);c.bezierCurveTo(14,-28+i*4,W*.6,-37+i*4.6,W+4,-34+i*5)});for(let i=0;i<4;i++){const x=12+i*9,y=-17-i*3.5+S(t*3+i)*2;flat(c,el(x,y,3.4,2.6,-.4),d);line(c,1.8,d,c=>{c.moveTo(x+3,y);c.lineTo(x+3,y-10)})}});c.restore()}
 // tail
 const tl=k=>[20+k*30,-16-S(k*2.6)*15-w*5*k];A.form(c,tube(tl,k=>12-k*6),m);const te=tl(1);A.form(c,blob(te[0]-5,te[1]+5,te[0]+1,te[1]-12,te[0]+14,te[1]-10,te[0]+9,te[1]+5),gold,{lw:4});
 // legs and body
 for(const x of[17,-15])A.form(c,rr(x-9,-22,18,21,8),x>0?'#a8331f':m);
 A.form(c,blob(-25,-36,-12,-51,16,-48,28,-29,20,-10,-14,-10,-25,-21),m);A.form(c,blob(-20,-30,-8,-40,5,-30,3,-13,-10,-9,-19,-15),l,{lw:3.5});
 for(let i=0;i<3;i++)line(c,2,'#d99a63',c=>{c.moveTo(-17,-28+i*6);c.quadraticCurveTo(-8,-25+i*6,2,-28+i*6)});
 for(const x of[17,-15])for(const i of[-4,2])line(c,2.6,INK,c=>{c.moveTo(x+i,-6);c.lineTo(x+i,-2)});
 // mane of organ pipes, fanned
 const N=9+s;for(let i=0;i<N;i++){const k=(i-(N-1)/2)/((N-1)/2),a=k*1.75,L=25+(1-Math.abs(k))*(13+s*3)+S(t*5+i*1.3)*1.8;c.save();c.translate(-4,-62);c.rotate(a);A.form(c,rr(-5,-14-L,10,L+6,3),i%2?gold:'#ffe08a',{lw:3.8,sx:-4,sy:0});flat(c,rr(-2.4,-L-2,4.8,5,2),d);A.form(c,el(0,-14-L,5,2.2),d,{shade:false,lw:3});c.restore()}
 A.form(c,el(-4,-60,25,24),d,{shade:false});
 // horns + face
 A.form(c,blob(-26,-60,-22,-77,-2,-82,16,-75,20,-58,10,-44,-8,-39,-23,-45),m);
 for(const q of[-1,1])A.form(c,blob(q*9-4,-76,q*17-4,-92-s*2,q*21-4,-73),l,{lw:3.8});
 A.form(c,blob(-28,-49,-18,-56,-2,-55,5,-48,-3,-39,-20,-38),l,{lw:3.8});A.form(c,blob(-23,-55,-13,-57,-11,-51,-18,-48),d,{lw:2.5,shade:false});
 A.eye(c,-17,-64,6.8,p);A.eye(c,5,-64,6.8,p);line(c,4.5,INK,c=>{c.moveTo(-25,-74);c.lineTo(-12,-71);c.moveTo(0,-71);c.lineTo(13,-74)});mouth(c,-14,-44,6,p);
 // conductor baton
 const ba=-.7+S(t*3)*.35-fl;c.save();c.translate(-25,-26);c.rotate(ba);limb(c,2.6,'#fff',0,0,-24,-6);A.form(c,el(1,0,7,6),m,{lw:4});c.restore();
 if(s>1)A.form(c,poly(-18,-79,-21,-92,-12,-86,-4,-98,4,-86,13,-92,10,-79),'#ff4b7d',{lw:3.5});
 if(s>2)for(let i=0;i<5;i++){const a=t*.9+i*1.257;spark(c,C(a)*56,-52+S(a)*36,5,gold,t)}},

think(c,p){const[m,l,d]=p.k,t=p.t,s=p.stage;c.translate(0,-6+S(t*1.5)*4);
 const bub=front=>{for(let i=0;i<4+s;i++){const a=t*.9+i*6.283/(4+s),y=S(a);if((y>0)!==front)continue;const x=C(a)*51,r=7+y*2;A.form(c,c=>{for(let j=0;j<6;j++)c.ellipse(x+C(j*1.047)*r*.6,-58+y*23+S(j*1.047)*r*.45,r*.55,r*.5,0,0,7)},'#fff',{lw:3.4,shade:false});flat(c,el(x,-58+y*23,r*.95,r*.75),'#fff');flat(c,i%2?star(x,-58+y*23,r*.65):el(x,-58+y*23,r*.35,r*.35),i%3?'#7a4dff':'#ff4b7d')}};
 bub(false);
 // tentacles
 for(let i=0;i<7;i++){const x=-24+i*8,f=k=>[x*(1+k*.25)+S(t*3+k*4+i)*6*k,-42+k*(i%2?38:30)];A.form(c,tube(f,k=>8-k*4),i%2?l:'#6a5bff',{lw:3.6,shade:false})}
 for(const q of[-1,1])A.form(c,tube(k=>[q*(12+k*10)+S(t*2.4+k*5+q)*5*k,-40+k*30],k=>13-S(k*18)*3-k*6),'#b9a8ff',{lw:4});
 // bell with galaxy
 const bell=c=>{c.moveTo(-36,-42);c.bezierCurveTo(-42,-84,-22,-104,0,-104);c.bezierCurveTo(22,-104,42,-84,36,-42);for(let i=0;i<6;i++)c.quadraticCurveTo(30-i*12,-32+S(t*3+i)*2,24-i*12,-42);c.closePath()};
 A.form(c,bell,m);inside(c,bell,c=>{for(let a=0;a<2;a++)for(let i=0;i<26;i++){const k=i/26,q=a*PI+k*4.6+t*.35;flat(c,el(4+C(q)*k*32,-82+S(q)*k*16,1.4+k*3.6,1.2+k*3),i%3?'#8ff0ff':'#ff7fc4',.75-k*.35)}flat(c,el(4,-82,7,4.5),'#fff');for(let i=0;i<9;i++)flat(c,star(S(i*37)*32,-72+C(i*53)*28,2.4+S(t*4+i)),'#fff');flat(c,el(-20,-88,10,4,-.8),'#fff',.55)});line(c,A.lw,INK,bell);
 // face: two eyes, one vertical third
 A.eye(c,-17,-54,7.5,p);A.eye(c,9,-54,7.5,p);
 c.save();c.translate(-4,-72);if(p.blink||p.pose==='faint')line(c,3.5,INK,c=>{c.moveTo(0,-9);c.lineTo(0,9)});else{if(p.pose==='cast'||p.pose==='attack')G.glow(c,0,0,26,'#8ff0ff',1);A.form(c,c=>{c.moveTo(0,-13);c.quadraticCurveTo(12,0,0,13);c.quadraticCurveTo(-12,0,0,-13);c.closePath()},'#ffe27a',{shade:false,lw:3.5});flat(c,el(-.5,0,3,6),INK);flat(c,el(-1.6,-2.5,1.3,1.8),'#fff')}c.restore();
 mouth(c,-4,-45,4.5,p);
 if(s>0)for(let i=0;i<1+s*2;i++){const k=i-s;spark(c,k*11,-107+k*k*1.4,6.5-Math.abs(k)*.6,'#ffe27a')}
 if(s>2){line(c,8,INK,c=>c.ellipse(0,-116,17,5,0,0,7));line(c,3,l,c=>c.ellipse(0,-116,17,5,0,0,7))}
 bub(true)},

fable(c,p){const[m,g,d]=p.k,t=p.t,s=p.stage,w=S(t*2.6),up=p.pose==='cast'||p.pose==='attack'?.35:0;
 // ribbon bookmark tail
 for(const i of s>1?[1,0]:[0]){const f=k=>[14+k*(38-i*8),-20+S(k*5+t*2.4+i*2)*8*k-k*(2+i*24)];A.form(c,tube(f,k=>12-k*2,20),i?'#7a4dff':'#ff2f6d',{lw:4});const e=f(1);A.form(c,poly(e[0]-4,e[1]-7,e[0]+13,e[1]-8,e[0]+6,e[1],e[0]+13,e[1]+8,e[0]-4,e[1]+6),i?'#7a4dff':'#ff2f6d',{lw:3.8,shade:false})}
 // open-book wings: stacked pages under a cover
 for(const q of[1,-1]){c.save();c.translate(q*9,-46);c.scale(q,1);c.rotate(-w*.12-up);const n=3+(s>0),W=46+s*3;
  A.form(c,c=>{c.moveTo(-2,10);c.quadraticCurveTo(24,16,W+3,-6);c.lineTo(W+5,-50);c.quadraticCurveTo(22,-34,0,-24);c.closePath()},d);
  for(let i=0;i<n;i++){const a=i*.09*(1+w*.35),pg=c=>{c.moveTo(0,6-i);c.quadraticCurveTo(22,8-i*3,W-2,-10-i*2);c.lineTo(W-1-i*2,-49-i*3);c.quadraticCurveTo(20,-36-i*2,0,-26);c.closePath()};c.save();c.rotate(-a);A.form(c,pg,i===n-1?'#fff9e8':'#f6e3bd',{lw:3.4,sa:.1});
   if(i===n-1)inside(c,pg,c=>{for(let j=0;j<4;j++)line(c,1.8,'#c9a56b',c=>{c.moveTo(6,-17+j*5-i);c.quadraticCurveTo(22,-22+j*6-i,(j===3?W*.6:W-9),-38+j*7-i*2)});flat(c,star(W-13,-37-i*2,6,t),'#ffb700')});c.restore()}c.restore()}
 // talons + body
 for(const x of[-9,9]){limb(c,5,g,x,-14,x,-4);for(const i of[-6,0,6])limb(c,2.6,g,x,-4,x+i,-1)}
 A.form(c,blob(-19,-34,-10,-52,10,-51,21,-33,14,-14,-2,-9,-15,-15),m);
 A.form(c,blob(-13,-32,-4,-42,7,-32,4,-17,-5,-13,-12,-19),g,{lw:3.4});for(let i=0;i<3;i++)line(c,2,'#e79a2d',c=>{c.moveTo(-9,-31+i*6);c.quadraticCurveTo(-3,-27+i*6,3,-31+i*6)});
 // flame crown of golden ink
 const N=5+s;for(let i=0;i<N;i++){const k=(i-(N-1)/2),h=18+s*3-Math.abs(k)*3.5+S(t*7+i*1.9)*3,x=-3+k*7;A.form(c,c=>{c.moveTo(x-6,-80);c.quadraticCurveTo(x-6+k*2,-80-h*.6,x+k*3+S(t*5+i)*2,-82-h);c.quadraticCurveTo(x+7+k*2,-80-h*.45,x+6,-80);c.closePath()},i%2?'#ff9a3d':g,{shade:false,lw:3.6})}
 // neck + head
 A.form(c,tube(k=>[k*-3,-46-k*18],()=>17),m);
 A.form(c,blob(-32,-59,-20,-76,-2,-84,16,-77,20,-62,9,-50,-10,-48,-27,-50),m);
 for(const q of[0,1])A.form(c,blob(14,-72+q*10,33+w*2,-82+q*14,18,-59+q*6),g,{lw:3.6});
 A.form(c,blob(-37,-55,-27,-63,-17,-58,-20,-49,-30,-48),g,{lw:3.6});
 A.eye(c,-15,-66,7,p,{c:'#4a0f4f'});A.eye(c,5,-66,7,p,{c:'#4a0f4f'});blush(c,9,-55,4,'#ffe27a');mouth(c,-20,-52,4,p);
 // ink drops drift up as letters
 for(let i=0;i<4+s*2;i++){const k=(t*.28+i*.37)%1,x=S(i*5.1)*50+S(t*2+i)*4;c.save();c.globalAlpha*=S(k*PI);c.fillStyle='#ffb700';c.strokeStyle=INK;c.lineWidth=2.5;c.font="700 11px Georgia,serif";c.strokeText('once'[i%4],x,-10-k*96);c.fillText('once'[i%4],x,-10-k*96);c.restore()}},

agi(c,p){const g=p.k[1],t=p.t,s=p.stage,R=['#ff4b7d','#ffd338','#4fd37f','#1fb6dc','#7a4dff'],ex=p.pose==='attack'||p.pose==='cast'?10:0;c.translate(0,-56+S(t*1.2)*4);
 const rings=(a,b)=>{for(let i=0;i<2+(s>1);i++){c.save();c.rotate(t*.25*(i%2?-1:1)+i*1.15);const y=13+i*4+S(t+i)*4;line(c,11,INK,c=>c.ellipse(0,0,47+i*3+ex*.4,y,0,a,b));for(let j=0;j<5;j++)line(c,5,R[(j+i)%5],c=>c.ellipse(0,0,47+i*3+ex*.4,y,0,a+(b-a)*j/5,a+(b-a)*(j+1)/5));c.restore()}};
 // geometric petals
 const N=8+s*2;for(let i=0;i<N;i++){c.save();c.rotate(i*6.283/N-t*.3);const y=-25-ex-S(t*2+i*PI)*2.5;A.form(c,poly(-10,y-3,0,y-29-s*1.5,10,y-3,0,y+8),i%2?'#fff':R[i%5],{lw:3.8,sa:.12});c.restore()}
 rings(PI,PI*2);
 A.form(c,el(0,0,32,32),'#fff',{sa:.14});flat(c,el(-14,-19,8,4,-.7),R[3],.35);flat(c,c=>{c.arc(0,0,29,.4,1.5);c.arc(-3,-3,29,1.5,.4,true)},R[0],.4);
 // black-hole eye
 const q=p.pose==='hurt'?.55:p.pose==='faint'||p.blink?.12:1;c.save();c.translate(-4,0);c.scale(1,q);
 for(let i=0;i<5;i++)line(c,3.2,R[i],c=>c.arc(0,0,19-i*.8,t*2+i*1.257,t*2+i*1.257+1.1));flat(c,el(0,0,15,15),INK);flat(c,el(0,0,11+S(t*3)*1.2,11+S(t*3)*1.2),'#000');line(c,2,g,c=>c.arc(0,0,15,-t*3,-t*3+2.2));flat(c,el(-5,-6,3.4,3.4),'#fff');c.restore();
 rings(0,PI);
 for(let i=0;i<5+s;i++){const a=-t*1.1+i*6.283/(5+s);A.form(c,poly(C(a)*56,S(a)*44-5,C(a)*56+4.5,S(a)*44,C(a)*56,S(a)*44+5,C(a)*56-4.5,S(a)*44),i%2?g:'#fff',{lw:3,shade:false})}}
});

// ---- max effort and ultra code ----
Object.assign(G.ART,{
// Codex: a mantis whose blades are curly brackets and whose chest is a terminal
codex(c,p){const[m,l,d]=p.k,t=p.t,s=p.stage,act=p.pose==='attack'||p.pose==='cast',w=S(t*2.2),f=act?-.55:w*.06;
 // abdomen plates
 for(let i=4;i>=0;i--)A.form(c,el(20+i*7.5,-30+i*4+w*i*.4,15-i*1.6,12-i*1.5,.4),i%2?d:m,{lw:4});
 // wing cases open with age
 if(s>0)for(const i of s>1?[1,0]:[0])A.form(c,blob(8,-48,26,-62-i*13,52+i*3,-52-i*17,58,-38-i*13,34,-34-i*4,14,-36),i?l:'#8ff0ff',{lw:3.8,sa:.12});
 for(const[x,k]of[[26,1],[12,1],[-6,-1]]){limb(c,4.5,d,x,-26,x+k*13,-22,x+k*9,-1)}
 // thorax and terminal
 A.form(c,blob(-16,-20,-19,-46,-10,-63,8,-62,18,-44,15,-20,0,-13),m);
 A.form(c,rr(-15,-49,27,24,4),'#0d1230',{lw:3.6,shade:false});flat(c,rr(-11,-45,12,3,1),l);flat(c,rr(-11,-39,17,3,1),'#8ff0ff');flat(c,rr(-11,-33,7,3,1),l);if(t*2%1<.6)flat(c,rr(-2,-34,5,5,0),'#fff');
 // bracket blades
 const br=(x,y,q,r)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(q,1);const g=c=>{c.moveTo(11,-23);c.quadraticCurveTo(0,-24,0,-12);c.quadraticCurveTo(0,-1,-9,0);c.quadraticCurveTo(0,1,0,12);c.quadraticCurveTo(0,24,11,23)};line(c,15,INK,g);line(c,7.5,l,g);line(c,2.2,'#fff',g);c.restore()};
 limb(c,6,m,12,-52,28,-58,32,-46);br(37,-44,-1,-f*.8);
 // head: a wide triangle
 A.form(c,blob(-34,-82,-18,-90,8,-90,26,-83,14,-66,-4,-57,-20,-65),m);
 for(const q of[-1,1]){const x=-4+q*13,X=x+q*15+w*2,Y=-112-s*2;line(c,7,INK,c=>{c.moveTo(x,-88);c.quadraticCurveTo(x+q*2,-104,X,Y)});line(c,2.6,l,c=>{c.moveTo(x,-88);c.quadraticCurveTo(x+q*2,-104,X,Y)});A.form(c,rr(X-4,Y-6,8,10,1),t*2%1<.6?l:'#fff',{lw:3.2,shade:false})}
 A.eye(c,-19,-77,8,p);A.eye(c,8,-77,8,p);mouth(c,-6,-64,4,p);
 limb(c,6,m,-12,-50,-30,-56,-34,-42);br(-40,-40,1,f);
 if(s>2)for(let i=0;i<3;i++)spark(c,-14+i*10,-97-(i===1?5:0),6.5,i===1?'#ffd338':l)},

// Grok Heavy: a raven the size of a silo, leaning on its fists, with rockets for shoulders
heavy(c,p){const[m,r,d]=p.k,t=p.t,s=p.stage,act=p.pose==='attack'||p.pose==='cast',w=S(t*1.8),L='#f5f5ff';
 const ring=(a,b)=>{line(c,10,INK,c=>c.ellipse(-8,-82,37,10,-.28,a,b));line(c,4.5,'#ffd338',c=>c.ellipse(-8,-82,37,10,-.28,a,b))};
 // boosters
 for(const x of s>1?[36,24,12]:s?[34,18]:[28]){const h=22+s*2,fl=(act?22:9)+S(t*18+x)*4;c.save();c.translate(x,-60);c.rotate(.3);A.form(c,poly(-6,14,6,14,3,16+fl*.6,0,18+fl,-3,16+fl*.6),'#ffb52b',{lw:3.4,shade:false});A.form(c,rr(-8,-h,16,h+14,5),L,{lw:4});A.form(c,poly(-8,-h+2,0,-h-14,8,-h+2),r,{lw:3.8});flat(c,rr(-8,2,16,4,0),r);c.restore()}
 // legs, back arm
 for(const x of[-2,28])A.form(c,blob(x-12,0,x-13,-20,x+10,-22,x+13,-3),d);
 limb(c,17,d,26,-50,46,-38,40,-12);A.form(c,el(41,-9,12,10),m);
 A.form(c,blob(-34,-40,-28,-68,-4,-78,24,-72,38,-50,30,-20,4,-10,-22,-18),m);
 // chest plate and warning stripes
 A.form(c,blob(-28,-42,-22,-56,2,-58,12,-42,4,-24,-16,-24),L,{lw:4});inside(c,blob(-28,-42,-22,-56,2,-58,12,-42,4,-24,-16,-24),c=>{for(let i=0;i<4;i++)line(c,4.5,i%2?INK:r,c=>{c.moveTo(-34+i*12,-22);c.lineTo(-18+i*12,-36)})});flat(c,star(-8,-47,8,t*.6),r);
 ring(PI,PI*2);
 // head and beak
 A.form(c,blob(-34,-72,-30,-96,-8,-104,14,-98,18,-78,4,-64,-18,-63),m);
 for(let i=0;i<3+s;i++)A.form(c,poly(-10+i*8,-98+i*2,1+i*10,-117-s*2+i*7,2+i*8,-92+i*3),i%2?r:d,{lw:3.6});
 const o=act?6:0;if(o)A.form(c,poly(-28,-70,-48,-64,-24,-62),'#8e1440',{lw:3,shade:false});A.form(c,blob(-24,-80,-40,-80,-56,-70-o*.3,-42,-68,-24,-68),'#ffb700',{lw:4});flat(c,el(-38,-75,2,1.6),INK);
 A.eye(c,-24,-85,7,p);A.eye(c,-2,-85,7.5,p);ring(0,PI);
 // front fist, raised to strike
 const fy=act?-44:-11+w;limb(c,18,m,-24,-54,-48,-46,-42,fy-2);A.form(c,el(-43,fy,14,12),m);for(let i=0;i<3;i++)line(c,3,INK,c=>{c.moveTo(-51+i*7,fy-6);c.lineTo(-51+i*7,fy+2)});A.form(c,rr(-55,fy-19,24,7,3),r,{lw:3.6})},

// Veo: a chameleon director. Its tail is a film reel and its crest is a clapperboard
veo(c,p){const[m,l,d]=p.k,t=p.t,s=p.stage,act=p.pose==='attack'||p.pose==='cast',w=S(t*2);
 // reel tail
 const X=40,Y=-34,R=20+s*1.5;A.form(c,tube(k=>[16+k*26,-26+S(k*3)*13],k=>19-k*6),m);A.form(c,el(X,Y,R,R),'#2b2140');line(c,3,l,el(X,Y,R-4,R-4));for(let i=0;i<5;i++){const a=t*(act?6:1.2)+i*1.257;flat(c,el(X+C(a)*R*.52,Y+S(a)*R*.52,R*.2,R*.2),l)}flat(c,el(X,Y,4,4),'#ff4b7d');
 for(let i=0;i<=s;i++)A.form(c,rr(X+R-6+i*9,Y+R-11+S(t*3+i)*3,10,9,1),i%2?'#ff62b0':'#ffd338',{lw:3,shade:false});
 for(const x of[22,-8]){limb(c,8,d,x,-20,x+7,-12,x+2,-4);A.form(c,blob(x-9,0,x-8,-7,x+6,-8,x+9,0),d,{lw:4})}
 // body with ridge
 for(let i=0;i<4;i++)A.form(c,poly(-10+i*10,-54+i*4,-2+i*10,-67-s+i*5,3+i*10,-50+i*5),i%2?'#ff62b0':'#ffd338',{lw:3.4});
 const b=blob(-26,-26,-22,-50,0,-58,22,-46,28,-28,14,-14,-12,-12);A.form(c,b,m);inside(c,b,c=>{['#ff62b0','#ffd338','#8ff0ff'].forEach((q,i)=>line(c,5,q,c=>{const x=2+i*9;c.moveTo(x,-62);c.quadraticCurveTo(x-6+w*2,-38,x+3,-20)}));flat(c,blob(-30,-22,-10,-26,10,-20,10,-6,-28,-6),l)});line(c,A.lw,INK,b);
 limb(c,7,m,-14,-26,-24,-18,-22,-5);A.form(c,blob(-32,0,-31,-7,-18,-8,-14,0),m,{lw:4});
 // head
 A.form(c,blob(-48,-60,-44,-76,-22,-88,4,-84,12,-66,0,-50,-24,-47,-42,-51),m);A.form(c,blob(-48,-58,-34,-60,-18,-54,-24,-47,-42,-50),l,{lw:3.4});
 // clapperboard crest, snaps when it acts
 c.save();c.translate(2,-86);c.rotate(.1);A.form(c,rr(-32,-15,40,15,2),'#2b2140',{lw:4});flat(c,rr(-27,-10,16,2.6,0),'#fff');flat(c,rr(-27,-5.5,24,2.6,0),'#8ff0ff');c.translate(8,-15);c.rotate(act?.06:.34+w*.05);A.form(c,rr(-41,-9,42,9,2),'#fff',{lw:4,shade:false});inside(c,rr(-41,-9,42,9,2),c=>{for(let i=0;i<4;i++)flat(c,poly(-40+i*12,0,-34+i*12,0,-28+i*12,-9,-34+i*12,-9),INK)});line(c,4,INK,rr(-41,-9,42,9,2));c.restore();
 // lens eyes
 for(const[x,r]of[[-36,10],[-9,13]]){A.form(c,el(x,-69,r,r),d,{lw:4});line(c,2,'#ffd338',el(x,-69,r-2.6,r-2.6));A.eye(c,x,-69,r*.6,p)}
 if(act)line(c,6,'#ff4b7d',c=>{c.moveTo(-40,-53);c.quadraticCurveTo(-54,-46,-62,-56)});else line(c,3.4,INK,c=>{c.moveTo(-44,-54);c.quadraticCurveTo(-34,-48,-22,-53)})},

// Behemoth: a mammoth so large that a small forest lives on it
behemoth(c,p){const[m,l,d]=p.k,t=p.t,s=p.stage,act=p.pose==='attack'||p.pose==='cast',w=S(t*1.4),wool=(x,y,W,n,h,col)=>{for(let i=0;i<n;i++){const q=x+W*i/(n-1);A.form(c,c=>{c.moveTo(q-W/n*.8,y);c.quadraticCurveTo(q-3+w,y+h*.7,q+w*1.6,y+h+(i%2)*4);c.quadraticCurveTo(q+W/n*.5,y+h*.5,q+W/n*.8,y);c.closePath()},col,{lw:3.4})}};
 for(const x of[48,14]){A.form(c,blob(x-12,0,x-13,-26,x+9,-28,x+11,-2),d);for(const i of[-7,0,6])flat(c,el(x+i,-3,3,2.4),l)}
 // trees on its back
 for(let i=0;i<=s;i++){const x=10+i*13,h=[13,20,16,11][i];line(c,7,INK,c=>{c.moveTo(x,-70);c.lineTo(x,-80-h)});A.form(c,poly(x-10,-76,x,-94-h,x+10,-76),i%2?'#2fce8f':'#4fd37f',{lw:3.8})}
 A.form(c,blob(-30,-30,-24,-66,4,-80,40,-72,62,-48,56,-22,20,-14,-14,-16),m);wool(-14,-26,66,8,15,m);
 // tail
 limb(c,3,m,60,-48,68,-40,66,-28+w*2);
 for(const x of[32,-6]){A.form(c,blob(x-13,0,x-13,-22,x+10,-24,x+12,-2),m);for(const i of[-7,0,6])flat(c,el(x+i,-3,3,2.4),l)}
 // head with dome and fringe
 A.form(c,blob(-54,-46,-52,-74,-34,-94,-12,-90,0,-68,-4,-40,-26,-30,-46,-32),m);
 // ear
 c.save();c.translate(-4,-66);c.rotate(.1+w*.07);A.form(c,blob(-6,-10,10,-14,20,2,12,22,-2,16),m);flat(c,blob(0,-4,9,-6,13,4,8,14,1,10),'#ff9bd6',.7);c.restore();
 // crown tuft, eyes
 for(let i=0;i<4;i++)A.form(c,blob(-34+i*8,-88,-31+i*9+w,-101-(i%2)*5,-23+i*8,-86),i%2?m:d,{lw:3.4});
 A.eye(c,-46,-62,6.5,p);A.eye(c,-17,-62,7.5,p);blush(c,-8,-50,5);
 // tusks grow, and earn gold bands
 const g=s*4;for(const x of[-14,-45]){const f=k=>[x-k*k*(17+g)-k*4,-44+k*30-k*k*(12+g*1.3)];A.form(c,tube(f,k=>13-k*9.5,12),l,{lw:3.8});if(s>1)A.form(c,tube(k=>f(.3+k*.16),k=>11,3),'#ffb700',{lw:2.6,shade:false})}
 // trunk
 const T=act?k=>[-32-k*31,-54+k*38-k*k*30]:k=>[-32-S(k*2.2)*5-k*k*11+w*k,-58+k*52-k*k*8];A.form(c,tube(T,k=>19-k*8,18),m);for(let i=2;i<6;i++){const a=T(i*.15);line(c,2.4,d,c=>{c.moveTo(a[0]-5,a[1]);c.quadraticCurveTo(a[0],a[1]+2.5,a[0]+5,a[1])})}
 // infinity mark
 line(c,7.5,INK,c=>{c.ellipse(-37,-79,5.5,4.4,0,0,7);c.moveTo(-20.5,-79);c.ellipse(-26,-79,5.5,4.4,0,0,7)});line(c,3,'#8ff0ff',c=>{c.ellipse(-37,-79,5.5,4.4,0,0,7);c.moveTo(-20.5,-79);c.ellipse(-26,-79,5.5,4.4,0,0,7)})},

// R1: a nautilus whose shell is one long chain of thought
rone(c,p){const[m,l,d]=p.k,t=p.t,s=p.stage,act=p.pose==='attack'||p.pose==='cast',w=S(t*2);c.save();c.translate(0,-9+S(t*1.6)*3.5);
 const X=18,Y=-55,R=33+s*1.5;
 A.form(c,el(X,Y,R,R),m);inside(c,el(X,Y,R,R),c=>{for(let i=0;i<12;i++){const a=i*.5236+.2;c.save();c.translate(X,Y);c.rotate(a);flat(c,blob(R*.35,-3,R*.7,-7,R*1.1,-3,R*1.1,5,R*.7,3),i%2?l:'#ffffff',.55);c.restore()}});line(c,A.lw,INK,el(X,Y,R,R));
 // the spiral, lit one thought at a time
 const sp=k=>{const a=k*12.2+2.6,r=R*(1-k*.93);return[X+C(a)*r,Y+S(a)*r]},path=c=>{for(let i=0;i<=60;i++){const q=sp(.06+i/60*.94);i?c.lineTo(...q):c.moveTo(...q)}};line(c,7,INK,path);line(c,2.6,'#8ff0ff',path);
 const N=6+s*2;for(let i=0;i<N;i++){const q=sp(.08+i/N*.8),on=(t*(act?9:3)|0)%N===i;A.form(c,el(q[0],q[1],on?5.4:3.8,on?5.4:3.8),on?'#ffd338':'#fff',{lw:2.8,shade:false})}
 for(let i=0;i<s;i++)A.form(c,poly(X-6+i*17,Y-R+3+i*4,X+3+i*17,Y-R-13+i*3,X+9+i*15,Y-R+5+i*5),'#ffd338',{lw:3.6});
 // tentacles
 for(let i=5;i>=0;i--){const x=-34+i*8.5,f=k=>[x+S(t*2.4+i+k*3)*4*k-(act?k*22:k*3),-28+k*(23+(i%3)*5)*(act?.6:1)];A.form(c,tube(f,k=>9-k*5,10),i%2?d:m,{lw:3.6});const e=f(1);flat(c,el(e[0],e[1],2.6,2.6),l)}
 // hood and face
 A.form(c,blob(-50,-46,-46,-68,-24,-80,0,-70,8,-46,-4,-28,-28,-24,-46,-32),m);A.form(c,blob(-47,-62,-34,-80,-10,-82,8,-64,-10,-68,-30,-68),d,{lw:4});for(let i=0;i<3;i++)flat(c,el(-34+i*13,-74+Math.abs(i-1)*1.5,2.6,2),'#8ff0ff');
 A.eye(c,-36,-50,8,p);A.eye(c,-12,-50,8.5,p);blush(c,-3,-39,4);mouth(c,-26,-37,4.5,p);
 // the idea it is following
 const bx=-47+w*3,by=-98;line(c,7,INK,c=>{c.moveTo(-26,-79);c.quadraticCurveTo(-32,-100,bx+7,by+2)});line(c,2.6,l,c=>{c.moveTo(-26,-79);c.quadraticCurveTo(-32,-100,bx+7,by+2)});G.glow(c,bx,by,26,'#ffe27a',1);A.form(c,star(bx,by,10+S(t*5),t*.5,5,.5),'#ffd338',{lw:3.5,shade:false});c.restore()},

// Qwen Max: a guardian lion with a mane of cut crystal and an orb under one paw
qmax(c,p){const[m,g,d]=p.k,t=p.t,s=p.stage,act=p.pose==='attack'||p.pose==='cast',w=S(t*1.8),hex=(x,y,r,a=0)=>star(x,y,r,a,3,1);
 // cloud tail
 for(const[x,y,r]of[[48,-46,10],[56,-60,9+s],[46,-70,8+s]])A.form(c,el(x+w*1.5,y,r,r),g,{lw:4});flat(c,el(50+w*1.5,-55,7,8),g);
 A.form(c,blob(6,0,4,-24,20,-40,42,-34,48,-14,42,0),m);A.form(c,blob(14,0,15,-9,34,-10,38,0),m,{lw:4});for(let i=0;i<2;i++)line(c,2.8,INK,c=>{c.moveTo(22+i*7,-7);c.lineTo(22+i*7,-2)});
 A.form(c,blob(-22,-10,-24,-46,-4,-58,22,-48,30,-22,12,-6),m);
 // gold breastplate
 A.form(c,blob(-24,-26,-22,-44,-6,-50,8,-42,6,-24,-8,-15),g,{lw:4});A.form(c,hex(-9,-33,8,t*.2),'#8ff0ff',{lw:3.4});
 limb(c,12,m,6,-30,9,-16,6,-8);A.form(c,blob(-6,0,-5,-10,12,-11,16,0),m,{lw:4});
 // crystal mane, more facets with age
 const N=9+s*2;for(const[r,z]of[[37+s*2,12],[29+s,11]])for(let i=0;i<N;i++){const a=i*6.283/N+(r>32?0:.3)+w*.03,x=-14+C(a)*r,y=-72+S(a)*r*.86;c.save();c.translate(x,y);c.rotate(a+PI/2);A.form(c,poly(-7,5,-5,-8,0,-z-4,5,-8,7,5),(i+(r>32?1:0))%3?(i%2?'#b9a8f0':m):'#8ff0ff',{lw:3.4});c.restore()}
 A.form(c,blob(-42,-66,-36,-88,-14,-95,8,-88,14,-68,2,-52,-16,-47,-34,-52),m);for(const q of[-1,1])A.form(c,blob(-14+q*20,-86,-14+q*31,-99,-14+q*28,-80),m,{lw:4});
 // muzzle, brows, teeth
 A.form(c,blob(-39,-58,-29,-67,-17,-67,-7,-58,-14,-50,-32,-50),g,{lw:3.6});A.form(c,blob(-29,-68,-23,-71,-17,-68,-23,-62),d,{lw:3,shade:false});mouth(c,-23,-56,6,p);
 A.eye(c,-31,-74,6.5,p);A.eye(c,-9,-74,7,p);for(const[x,q]of[[-31,-1],[-9,1]])line(c,5,'#ffb700',c=>{c.moveTo(x-7*q,-84);c.quadraticCurveTo(x+q,-89,x+8*q,-85)});
 A.form(c,hex(-19,-88,8+s*.7),'#8ff0ff',{lw:3.6});flat(c,el(-21,-91,2,2),'#fff');
 // orb
 const oy=act?-34:-11;limb(c,11,m,-16,-34,-31,-30,-33,oy-8);A.form(c,el(-37,oy,12,12),'#ffb700');line(c,2.6,'#fff3b8',c=>{c.ellipse(-37,oy,7,11,t,0,7)});A.form(c,blob(-46,oy-8,-42,oy-17,-28,oy-17,-24,oy-7),m,{lw:4})},

// Mythos: a qilin of light. Branches for antlers, six wings, and a loop that never closes
mythos(c,p){const[m,l,d]=p.k,t=p.t,s=p.stage,act=p.pose==='attack'||p.pose==='cast',w=S(t*2),K=['#8ff0ff','#b9a8f0','#ff9bd6','#ffd338'];
 const loop=(a,b)=>{const q=t*(act?3:.8);for(let i=0;i<4;i++){const A0=a+(b-a)*i/4,A1=a+(b-a)*(i+1)/4;line(c,10,INK,c=>c.ellipse(4,-60,54,17,-.16,A0,A1));line(c,4.6,K[(i+(q|0))%4],c=>c.ellipse(4,-60,54,17,-.16,A0,A1))}};
 loop(PI,PI*2);
 // three pairs of wings
 for(const[q,x]of[[-1,8],[1,16]])for(let j=0;j<3;j++){const L=(q>0?44:50)+j*4+s*3,a=(q>0?-.35:-.62)-j*.42+w*.07*(q>0?1:.6)+(act?-.22:0);c.save();c.translate(x,-50);c.rotate(a);for(let i=2;i>=0;i--)A.form(c,blob(4,-4+i*4,L*.5,-9+i*6,L-i*7,-3+i*7,L*.55,5+i*6,4,4+i*3),i===0&&q>0?'#fff':K[(j+i+(q>0?0:1))%3],{lw:3.4,sa:.12});c.restore()}
 // tail of flame
 for(let i=0;i<3;i++)A.form(c,tube(k=>[28+k*(26-i*4),-32-k*(8+i*13)+S(k*4+t*3+i)*5*k],k=>12*(1-k)+2,12),K[i],{lw:3.6});
 for(const[x,k]of[[27,5],[-8,-6]]){limb(c,6,'#d9ccff',x,-24,x+k*.6,-14,x+k*.3,-6);A.form(c,poly(x-7,0,x-4,-8,x+6,-8,x+7,0),'#ffb700',{lw:3.6})}
 A.form(c,blob(-22,-30,-16,-48,8,-50,30,-42,34,-24,16,-16,-12,-17),m);inside(c,blob(-22,-30,-16,-48,8,-50,30,-42,34,-24,16,-16,-12,-17),c=>{for(let i=0;i<7;i++)flat(c,star(-10+i*7,-26-(i%2)*8,5,0,3,1),K[i%4],.75)});
 for(const[x,k]of[[17,4],[-17,-5]]){const lift=act&&x<0?-9:0;limb(c,6.5,m,x,-24,x+k,-14+lift*.5,x+k*.4,-6+lift);A.form(c,poly(x-8+k*.4,lift,x-5+k*.4,-8+lift,x+5+k*.4,-8+lift,x+7+k*.4,lift),'#ffb700',{lw:3.8})}
 // neck, mane, head
 A.form(c,tube(k=>[-10-k*9,-40-k*30],k=>21-k*4),m);for(let i=0;i<5;i++)A.form(c,blob(-6-i*1.5,-44-i*9,9+w*2,-52-i*10,14-i+w*3,-64-i*9,-2-i,-56-i*9),K[i%4],{lw:3.4});
 A.form(c,blob(-46,-68,-40,-80,-24,-92,-4,-90,4,-76,-6,-62,-26,-58,-42,-60),m);A.form(c,blob(-47,-66,-40,-72,-30,-68,-31,-60,-42,-59),'#ffe3ec',{lw:3.4});
 // branching antlers
 for(const q of[-1,1]){const x=-17+q*8,h=20+s*4,n=1+(s>1),b=c=>{c.moveTo(x,-88);c.quadraticCurveTo(x+q*2,-100,x+q*11,-91-h);for(let i=0;i<n;i++){c.moveTo(x+q*(3+i*3),-98-i*10);c.lineTo(x+q*(15+i*2),-101-i*10)}};line(c,9,INK,b);line(c,3.8,'#ffd338',b);A.form(c,el(x+q*11,-91-h,4.5,4.5),K[q>0?0:2],{lw:3,shade:false});for(let i=0;i<n;i++)A.form(c,el(x+q*(16+i*2),-101-i*10,3.4,3.4),K[(i+1)%4],{lw:2.6,shade:false})}
 A.eye(c,-32,-75,6.5,p);A.eye(c,-12,-76,7.5,p);blush(c,-5,-67,4,'#ff62b0');mouth(c,-37,-64,3.6,p);spark(c,-22,-88,8+S(t*4),'#8ff0ff',t*.4);
 loop(0,PI);
 for(let i=0;i<3+s;i++){const k=(t*.3+i*.29)%1;if(S(k*PI)<.55)continue;A.form(c,star(S(i*4.1)*52,-6-k*104,6*S(k*PI)),K[i%4],{lw:2.6,shade:false})}}
});

// ---- people: 100 units tall, feet at y=0 ----
const eyes=(c,side,y,o={})=>{const b=(G.t*.31+(o.seed||0))%1<.03,m=o.mood,ir=o.iris||['#8fd8ff','#2a4fb0'];for(const x of side?[-11]:[-8.5,8.5]){const q=side?1:x<0?1:-1,rx=side?3.9:4.7,ry=m==='worried'?6.4:m==='fierce'?4.6:5.7;
  if(b)line(c,3,INK,c=>{c.moveTo(x-4,y);c.lineTo(x+4,y)});else{flat(c,el(x,y,rx,ry),'#fff');inside(c,el(x,y,rx,ry),c=>{flat(c,el(x-(side?1.2:.5),y+.6,rx*.72,ry*.8),ir[1]);flat(c,el(x-(side?1.2:.5),y+ry*.45,rx*.55,ry*.42),ir[0]);flat(c,el(x-(side?1.2:.5),y+.4,rx*.36,ry*.46),INK);flat(c,el(x-1.9,y-2,1.5,1.9),'#fff');flat(c,el(x+1.2,y+2.4,.7,.7),'#fff')});line(c,1.8,INK,el(x,y,rx,ry));line(c,3.2,INK,c=>c.ellipse(x,y,rx+.4,ry+.4,0,3.45,5.98))}
  const by=y-(m==='worried'?10.5:9.6);line(c,3,o.brow||INK,c=>{if(m==='fierce'){c.moveTo(x-5*q,by-2.4);c.lineTo(x+4.6*q,by+2.6)}else if(m==='worried'){c.moveTo(x-4.6*q,by+2);c.lineTo(x+4*q,by-2)}else{c.moveTo(x-4,by+.8);c.quadraticCurveTo(x,by-1.6,x+4,by+.8)}})}
 if(m==='worried'){const k=(G.t*.7)%1;c.save();c.globalAlpha*=1-k;A.form(c,c=>{const X=side?12:21,Y=y-12+k*13;c.moveTo(X,Y-6);c.quadraticCurveTo(X+5,Y+2,X,Y+3.5);c.quadraticCurveTo(X-5,Y+2,X,Y-6);c.closePath()},'#8fe6ff',{lw:2.4,shade:false});c.restore()}};
const lips=(c,side,o)=>{const x=side?-12:0,y=-57,m=o.mood;if(m==='fierce'){const f=c=>{c.moveTo(x-5,y-1);c.quadraticCurveTo(x,y-2.5,x+5,y-1);c.quadraticCurveTo(x+4,y+5.5,x,y+5.5);c.quadraticCurveTo(x-4,y+5.5,x-5,y-1);c.closePath()};flat(c,f,'#8d1f45');inside(c,f,c=>{flat(c,rr(x-6,y-3,12,3.2,0),'#fff');flat(c,el(x,y+5,3.4,2.2),'#ff7f9d')});line(c,2.4,INK,f)}else if(m==='worried')line(c,2.8,INK,c=>{c.moveTo(x-4.5,y+1.5);c.quadraticCurveTo(x-2,y-2,x,y+.8);c.quadraticCurveTo(x+2,y+3,x+4.5,y)});else line(c,2.8,INK,c=>c.arc(x,y-2,3.8,.3,PI-.3))};
// rig handles legs, arms, torso, head. o: colours + hook functions (back, body, face, hat) called with (c, view, walkPhase)
function person(c,x,y,s,a,o){o={...o,mood:a.mood};const dir=a.dir||'down',side=dir==='left'||dir==='right',v=side?'side':dir,t=a.t??G.t,wk=a.walk?S(t*(a.run?17:11)):0,hw=o.w||17,bob=a.walk?Math.abs(C(t*(a.run?17:11)))*3:S(t*2.6+(o.seed||0))*.8,leg=o.leg||0;
 c.save();c.translate(x,y);c.scale(s/100*(dir==='right'?-1:1),s/100);c.lineJoin=c.lineCap='round';if(a.walk&&side)c.rotate(a.run?-.09:-.03);
 // legs
 for(const q of[1,-1]){const st=wk*q,lx=side?st*10:q*hw*.5,ly=side?-Math.max(0,q*C(t*(a.run?17:11)))*5*(a.walk?1:0):-Math.max(0,st)*6;limb(c,8,o.pants||'#3b2f7a',side?q*2:lx,-21-leg-bob,lx,-8+ly);A.form(c,blob(lx-(side?11:8),ly-1,lx-(side?10:7),ly-8,lx+3,ly-11,lx+8,ly-6,lx+8,ly),o.shoes||'#fff',{lw:4});line(c,2,o.sole||'#ff4b7d',c=>{c.moveTo(lx-8,ly-2.6);c.lineTo(lx+5,ly-2.6)})}
 c.translate(0,-bob-leg);
 if(v!=='up')o.back?.(c,v,wk,t);
 const arm=q=>{if(a.pose||o.noArms)return;const sw=side?wk*q*11:wk*q*4,ax=side?q*1:q*(hw-1);limb(c,9,o.sleeve||o.top,ax,-43,side?sw*.6:q*(hw+6),-33,side?sw-2:q*(hw+5),-24-Math.abs(sw)*.3);A.form(c,el(side?sw-3:q*(hw+5),-21-Math.abs(sw)*.3,4.6,4.6),o.glove||o.skin,{lw:3.6,shade:false})};
 if(side)arm(1);else{arm(1);arm(-1)}
 A.form(c,o.torso||blob(-hw,-26,-hw+2,-42,-8,-51,8,-51,hw-2,-42,hw,-26,hw-3,-15,-hw+3,-15),o.top);
 o.body?.(c,v,wk,t);
 if(v==='up')o.back?.(c,v,wk,t);
 if(side)arm(-1);
 if(a.pose==='point'){const k=G.ease.back(Math.min(1,a.pointK??1)),sl=o.sleeve||o.top,gl=o.glove||o.skin;if(side){limb(c,9,sl,6,-43,17,-36,10,-27);A.form(c,el(9,-26,4.8,4.8),gl,{lw:3.6,shade:false});limb(c,9.5,sl,-3,-43,-12*k,-47,-26*k-4,-47);A.form(c,el(-29*k-5,-48,5.4,5),gl,{lw:3.6,shade:false});limb(c,3.4,gl,-32*k-5,-49.5,-40*k-5,-50)}else for(const q of[-1,1]){limb(c,9,sl,q*(hw-1),-43,q*(hw+12),-46,q*(hw+7),-60*k);A.form(c,el(q*(hw+7),-62*k,5.2,5.2),gl,{lw:3.6,shade:false})}}
 if(!o.noHead){o.behind?.(c,v,wk,t);A.form(c,el(side?-2:0,-67,20,19),o.skin,{sa:.13});if(v!=='up'){eyes(c,side,-64,o);blush(c,side?-13:-13,-57,3.6);if(!side)blush(c,13,-57,3.6);if(o.mouth!==false)lips(c,side,o)}}
 o.hat?.(c,v,wk,t);o.front?.(c,v,wk,t);c.restore()}

const lidBack=(c,x,y,w,h)=>{A.form(c,rr(x-w/2,y-h,w,h,4),'#cdbcff',{lw:4,sa:.13});c.save();c.translate(x,y-h/2);c.rotate(-.12);flat(c,star(0,0,h*.46,0,5,.5),'#fff');flat(c,star(0,0,h*.32,0,5,.5),'#ff4b7d');c.restore();flat(c,el(x+w*.3,y-h*.72,3,3),'#4fd37f')};
G.drawHero=(c,x,y,s,a={})=>{const pink='#ff4b7d',teal='#18c7b8',yel='#ffd338',skin='#ffcfa3',typ=a.pose==='typing',cheer=a.pose==='cheer';
 const phones=(c,v)=>{if(v==='side'){line(c,10,INK,c=>c.arc(1,-68,21,-2,-.95));line(c,4.5,yel,c=>c.arc(1,-68,21,-2,-.95));A.form(c,el(7,-65,8.5,10),yel,{lw:4});flat(c,el(7,-65,4,5.5),'#ff9a3d')}else{line(c,11,INK,c=>c.arc(0,-68,22,PI*1.06,PI*1.94));line(c,5,yel,c=>c.arc(0,-68,22,PI*1.06,PI*1.94));for(const q of[-1,1])A.form(c,rr(q*21-5.5,-76,11,20,5),yel,{lw:4})}};
 person(c,x,y,s,a,{skin,top:pink,pants:'#2f2a6b',shoes:'#fff',seed:.2,w:19,iris:['#7af0e0','#0f8f9c'],brow:'#0d8f86',
  back(c,v,w,t){ // backpack
   if(v==='down'){for(const q of[-1,1])A.form(c,rr(q*18-5,-44,10,22,4),'#2f6bff',{lw:4});return}
   const px=v==='side'?17:0;A.form(c,rr(px-(v==='side'?8:15),-49,v==='side'?17:30,33,7),'#2f6bff');if(v==='up'){if(!a.pose){A.form(c,rr(-11,-55,22,9,3),'#cdbcff',{lw:3.6})}A.form(c,rr(-10,-33,20,13,4),'#5f8dff',{lw:3.5});flat(c,star(0,-26.5,4.5,0,5,.5),yel)}else A.form(c,rr(px-3,-33,11,12,4),'#5f8dff',{lw:3.5})},
  body(c,v){if(v==='down'){line(c,3,'#c9285a',c=>{c.moveTo(-11,-25);c.quadraticCurveTo(0,-32,11,-25)});for(const q of[-1,1]){line(c,2.4,'#fff',c=>{c.moveTo(q*4,-47);c.lineTo(q*4.5,-37)})}for(const q of[-1,1])line(c,4,'#2f6bff',c=>{c.moveTo(q*13,-46);c.lineTo(q*14,-28)})}else if(v==='side')line(c,4,'#2f6bff',c=>{c.moveTo(4,-49);c.quadraticCurveTo(-7,-38,7,-25)})
   if(v!=='up')A.form(c,c=>c.ellipse(v==='side'?2:0,-48,17,6.5,0,0,7),'#ff7fa3',{lw:4,shade:false})},
  hat(c,v,w,t){const q=S(t*3)*1.5+w*2;
   if(v==='up')A.form(c,blob(-20,-62,-19,-80,0,-89,19,-80,20,-62,9,-52,-9,-52),teal);
   else if(v==='side')A.form(c,blob(-21,-72,-17,-84,0,-89,17,-81,19,-62,11,-55,7,-68,-4,-76,-13,-71),teal);
   else A.form(c,blob(-21,-68,-18,-83,0,-89,18,-83,21,-68,14,-73,7,-77,-1,-71,-9,-77,-15,-71),teal);
   A.form(c,blob(-5,-85,-10+q,-99,1+q,-94,8+q,-104,9,-85),teal,{lw:4,shade:false});if(v!=='up'){line(c,2.6,'#8ff7ea',c=>{c.moveTo(v==='side'?-10:-13,-81);c.quadraticCurveTo(0,-87,v==='side'?11:12,-81)});for(const f of v==='side'?[-16,-13]:[-15,-12,12,15])flat(c,el(f,-55,.9,.9),'#d9895a')}phones(c,v)},
  front(c,v,w,t){const tap=i=>Math.max(0,S(t*26+i*2.4))*3.2,hand=(x,y)=>A.form(c,el(x,y,4.8,4.4),skin,{lw:3.6,shade:false});
   if(cheer){const by=-108-Math.abs(S(t*8))*4;for(const q of[-1,1]){limb(c,9,pink,q*16,-43,q*28,-66,q*18,by+14)}lidBack(c,0,by+16,44,28);for(const q of[-1,1])hand(q*20,by+13);return}
   if(!typ)return;
   if(v==='down'){flat(c,el(0,-60,25,13),'#9ff3ff',.3+S(t*13)*.07);for(const q of[-1,1])limb(c,9,pink,q*17,-43,q*28,-32,q*22,-24);A.form(c,rr(-24,-25,48,6,3),'#9d86f0',{lw:4,shade:false});lidBack(c,0,-23,42,25);hand(-24,-25-tap(0));hand(24,-25-tap(1))}
   else if(v==='side'){flat(c,poly(-34,-50,-12,-76,-6,-52,-14,-32),'#9ff3ff',.45+S(t*13)*.08);limb(c,5,'#cdbcff',-33,-31,-42,-54);line(c,2.5,'#9ff3ff',c=>{c.moveTo(-31.5,-34);c.lineTo(-39,-52)});A.form(c,rr(-35,-32,26,5.5,2.5),'#9d86f0',{lw:4,shade:false});limb(c,9,pink,1,-43,2,-32,-13,-35);hand(-17,-36-tap(0));hand(-25,-36-tap(1))}
   else{flat(c,el(24,-62,24,20),'#9ff3ff',.35);A.form(c,rr(6,-76,36,27,4),'#cdbcff',{lw:4});flat(c,rr(10,-72,28,19,2),'#2a1460');for(let i=0;i<3;i++)line(c,2.4,['#4fd37f','#ffd338','#9ff3ff'][i],c=>{c.moveTo(13,-67+i*5);c.lineTo(17+((t*14+i*7)%17),-67+i*5)});A.form(c,rr(3,-49,42,6,3),'#9d86f0',{lw:4,shade:false});limb(c,9,pink,16,-42,22,-36,20,-44);hand(20,-48-tap(0));hand(33,-48-tap(1))}}})};

const cap=(col,brim)=>(c,v)=>{A.form(c,c=>{c.arc(0,-73,21,PI,0);c.closePath()},col);if(v!=='up')A.form(c,rr(v==='side'?-32:-19,-79,v==='side'?30:38,6.5,3),brim||col,{lw:4,shade:false})};
const hair=(col,o={})=>(c,v)=>{A.form(c,v==='up'?blob(-21,-62,-19,-82,0,-89,19,-82,21,-62,12,-51,-12,-51):v==='side'?blob(-21,-71,-16,-85,2,-89,18,-80,20,-60,12,-54,7,-69,-6,-75):blob(-22,-62,-19,-83,0,-89,19,-83,22,-62,16,-72,2,-77,-10,-72),col);o.x?.(c,v)};
const glasses=(c,v)=>{for(const x of v==='side'?[-11]:[-8.5,8.5]){flat(c,el(x,-64,7,7),'#dff8ff',.22);line(c,3,INK,el(x,-64,7,7))}if(v==='down')line(c,3,INK,c=>{c.moveTo(-1.5,-64);c.lineTo(1.5,-64)})};
const N={
 bit:{iris:['#b6f07a','#2f8f3a'],brow:'#5b2f12',skin:'#ffd9b0',top:'#7ee04f',pants:'#2f6bff',shoes:'#ff4b7d',w:16,seed:.4,size:.78,hat(c,v,w,t){hair('#8a4b20')(c,v);cap('#ffd338','#ff4b7d')(c,v);limb(c,3,'#fff',0,-92,0,-99);const k=C(t*14);for(const q of[-1,1])A.form(c,el(q*9*Math.abs(k)+q*1.5,-101,10*Math.abs(k)+2.5,4),q>0?'#ff4b7d':'#1fb6dc',{lw:3.4,shade:false})},
  body(c,v){if(v!=='up'){flat(c,rr(-9,-39,v==='side'?12:18,13,2),'#fff');line(c,2,INK,rr(-9,-39,v==='side'?12:18,13,2));line(c,2,'#2f6bff',c=>{c.moveTo(-6,-35);c.lineTo(1,-35);c.moveTo(-6,-31);c.lineTo(-1,-31)})}}},
 overfit:{iris:['#ffb52b','#a02a10'],brow:'#2a1430',skin:'#f2b48a',top:'#d3263e',pants:'#fff',shoes:'#2b2140',w:25,seed:.7,size:1.12,sleeve:'#d3263e',glove:'#fff',torso:blob(-27,-36,-25,-50,-10,-55,10,-55,25,-50,27,-36,16,-16,-16,-16),mouth:false,
  back(c,v,w,t){if(v!=='down')return;A.form(c,blob(-22,-50,22,-50,32+w*3,-10,14,-5,-14,-5,-32+w*3,-10),'#7a1030')},
  body(c,v,w,t){if(v==='up'){A.form(c,blob(-22,-52,22,-52,30,-12,12,-6,-12,-6,-30,-12),'#7a1030');return}A.form(c,rr(-18,-22,36,6,2),'#ffd338',{lw:3.5,shade:false});const cs=['#ffd338','#1fb6dc','#4fd37f','#fff','#ff9bd6'];for(let r=0;r<3;r++)for(let i=0;i<(v==='side'?3:6-r);i++){const x=(v==='side'?-16:-19.5+r*3.6)+i*7.7,y=-45+r*8,k=S(t*4+i+r)*.6;flat(c,rr(x-2.4,y-4,4.8,4,1),cs[(i+r)%5]);A.form(c,el(x+k,y+1.5,3.1,3.1),cs[(i*2+r+1)%5],{lw:2.2,shade:false})}for(const q of v==='side'?[1]:[-1,1])A.form(c,rr(q*24-8,-54,16,7,3),'#ffd338',{lw:3.8})},
  hat(c,v){hair('#3b2140')(c,v);A.form(c,blob(-24,-76,-20,-92,0,-97,20,-92,24,-76),'#d3263e');if(v!=='up'){A.form(c,rr(-23,-79,v==='side'?30:46,7,3),'#2b2140',{lw:4,shade:false});flat(c,star(v==='side'?-10:0,-86,6.5,0,5,.45),'#ffd338');line(c,8.5,INK,c=>{const x=v==='side'?-10:0;c.moveTo(x-13,-59);c.quadraticCurveTo(x-6,-53,x,-57);c.quadraticCurveTo(x+6,-53,x+13,-59)});line(c,4,'#7c4a2a',c=>{const x=v==='side'?-10:0;c.moveTo(x-13,-59);c.quadraticCurveTo(x-6,-53,x,-57);c.quadraticCurveTo(x+6,-53,x+13,-59)})}}},
 latency:{iris:['#d0b8ff','#5a3fd0'],brow:'#3c3b78',skin:'#cfd9f2',top:'#3c3b78',pants:'#23224d',shoes:'#15132e',w:13,seed:.1,leg:17,size:1.08,slow:.4,glove:'#fff',mouth:false,
  back(c,v,w,t){if(v==='down')A.form(c,blob(-13,-50,13,-50,21+S(t)*2,2,8,8,-8,8,-21+S(t)*2,2),'#23224d')},
  body(c,v){if(v==='up')A.form(c,blob(-14,-51,14,-51,20,2,6,8,-6,8,-20,2),'#23224d');else{A.form(c,poly(-6,-50,6,-50,0,-26),'#fff',{lw:3,shade:false});A.form(c,poly(-7,-51,0,-46,7,-51,6,-41,0,-45,-6,-41),'#1fb6dc',{lw:3,shade:false})}},
  hat(c,v,w,t){hair('#a9b4dc')(c,v);A.form(c,rr(-15,-114,30,30,3),'#23224d');A.form(c,rr(-25,-87,50,7,3.5),'#23224d',{lw:4});flat(c,rr(-13,-94,26,6,1),'#1fb6dc');if(v!=='up'){const x=v==='side'?-11:8.5;line(c,7.5,INK,el(x,-64,9,9));for(let i=0;i<8;i++){const q=i*.785,o=((i/8-t*.35)%1+1)%1;line(c,3.4,o<.4?'#1fb6dc':'#fff',c=>{c.moveTo(x+C(q)*7,-64+S(q)*7);c.lineTo(x+C(q)*11,-64+S(q)*11)})}line(c,2.8,INK,c=>{c.moveTo(-5,-55);c.lineTo(3,-55)});line(c,2,INK,c=>{c.moveTo(x+8,-56);c.quadraticCurveTo(x+12,-48,x+3,-42)})}},
  front(c,v){if(v==='down'){limb(c,3.5,'#7c4a2a',19,-24,19,16);A.form(c,el(19,-26,5,5),'#1fb6dc',{lw:3.5})}}},
 null_:{skin:'#fff',top:'#f1edff',pants:'#1f1147',shoes:'#7a4dff',w:19,seed:.9,size:1.06,noHead:true,glove:'#7a4dff',torso:blob(-15,-50,0,-55,15,-50,22,-28,26,-6,12,-9,0,-5,-12,-9,-26,-6,-22,-28),
  body(c,v){if(v!=='up'){line(c,3,INK,c=>{c.moveTo(0,-48);c.lineTo(0,-8)});for(const y of[-36,-24])flat(c,el(6,y,2.4,2.4),'#7a4dff');A.form(c,rr(-16,-36,11,9,2),'#ff4b7d',{lw:3,shade:false})}},
  hat(c,v,w,t){A.form(c,blob(-25,-62,-22,-84,-3,-98,20,-86,26,-64,16,-48,-16,-48),'#f1edff');if(v==='up'){line(c,2.6,'#b9a8ff',c=>{c.moveTo(-3,-95);c.quadraticCurveTo(3,-72,0,-50)});return}const x=v==='side'?-9:0;A.form(c,el(x,-68,v==='side'?12:17,18),'#0d0626',{shade:false});inside(c,el(x,-68,v==='side'?12:17,18),c=>{for(let i=0;i<7;i++){const k=(t*.35+i/7)%1;flat(c,rr(x-15+((i*47)%30),-52-k*36,3.5,3.5,0),i%2?'#ff4b7d':'#7a4dff',S(k*PI))}});c.save();c.setLineDash([4,5]);c.lineDashOffset=-t*8;c.beginPath();c.ellipse(x,-66,7.5,8.5,0,0,7);c.lineWidth=2.4;c.strokeStyle='#cdbcff';c.stroke();c.restore()}},
 tech:{iris:['#ffc86a','#7a3c00'],skin:'#a8693f',top:'#25a9f5',pants:'#1f3f7a',shoes:'#ffd338',w:18,seed:.3,hat(c,v){hair('#241226')(c,v);cap('#fff','#25a9f5')(c,v);if(v!=='up'){const x=v==='side'?-20:-19;line(c,3,INK,c=>{c.moveTo(x,-62);c.quadraticCurveTo(x,-54,x+9,-54)});flat(c,el(x+9,-54,3,2.4),'#ff4b7d')}},body(c,v){for(const q of[-1,1])line(c,4.5,'#ffd338',c=>{c.moveTo(q*10,-48);c.lineTo(q*12,-17)});line(c,4.5,'#ffd338',c=>{c.moveTo(-16,-28);c.lineTo(16,-28)});if(v==='down')A.form(c,rr(-5,-42,10,8,2),'#fff',{lw:2.6,shade:false})}},
 shop:{iris:['#9df07a','#2f8f3a'],brow:'#b3560a',skin:'#ffd2a6',top:'#fff',pants:'#7a4dff',shoes:'#ff4b7d',w:17,seed:.55,hat(c,v){hair('#ff8a1f',{x(c){for(const q of[-1,1])A.form(c,el(q*17,-87,9,9),'#ff8a1f')}})(c,v);if(v!=='up')A.form(c,rr(-13,-85,26,7,3),'#4fd37f',{lw:3.5,shade:false})},body(c,v){if(v==='up')line(c,4,'#4fd37f',c=>{c.moveTo(-13,-28);c.lineTo(13,-28)});else{A.form(c,rr(-12,-42,24,27,5),'#4fd37f',{lw:3.5});flat(c,star(0,-31,6,0,5,.5),'#ffd338')}}},
 town1:{iris:['#e0b0ff','#6a2fb0'],skin:'#e0a070',top:'#ffd338',pants:'#1fb6dc',shoes:'#fff',seed:.15,hat(c,v){hair('#5b2a86')(c,v);A.form(c,rr(-22,-84,44,8,4),'#ff4b7d',{lw:3.8});if(v!=='up')glasses(c,v)},body(c,v){line(c,4,'#fff',c=>{c.moveTo(-17,-31);c.lineTo(17,-31)})}},
 town2:{iris:['#ffb35c','#7a3a10'],skin:'#8a5232',top:'#7a4dff',pants:'#ffb52b',shoes:'#fff',seed:.65,behind(c,v,w,t){if(v!=='up')A.form(c,el(0,-73,27,24),'#2a1830')},hat(c,v){if(v==='up')A.form(c,el(0,-71,27,25),'#2a1830');else A.form(c,blob(-22,-72,-14,-90,14,-90,22,-72,8,-79,-8,-79),'#2a1830',{line:false,shade:false});A.form(c,blob(14,-88,25,-98,24,-84),'#ff4b7d',{lw:3.5});A.form(c,blob(14,-88,3,-97,8,-82),'#ff4b7d',{lw:3.5})},body(c,v){if(v==='down')flat(c,star(0,-32,8,0,5,.5),'#ffd338')}},
 nurse:{iris:['#ff9bd6','#a01f5f'],brow:'#8f2040',skin:'#ffd9b8',top:'#ff9bd6',pants:'#fff',shoes:'#ff4b7d',seed:.85,hat(c,v){hair('#c2355f',{x(c,v){A.form(c,blob(12,-60,30,-66,27,-42,15,-46),'#c2355f')}})(c,v);A.form(c,rr(-14,-96,28,14,4),'#fff',{lw:4});flat(c,rr(-1.8,-94,3.6,10,1),'#ff4b7d');flat(c,rr(-5,-90.8,10,3.6,1),'#ff4b7d')},body(c,v){if(v!=='up')A.form(c,rr(-11,-43,22,28,4),'#fff',{lw:3.5});limb(c,3.5,'#b9c2e6',14,-20,22,-36);A.form(c,c=>{c.arc(23,-40,6,-.7,PI+.4);c.lineTo(21,-40);c.closePath()},'#b9c2e6',{lw:3.2,shade:false})}}};
G.drawNPC=(c,kind,x,y,s,a={})=>{const o=N[kind]||N.town1;person(c,x,y,s*(o.size||1),{...a,t:(a.t??G.t)*(o.slow||1)},o)};

// ---- laptop, screen facing the viewer. y = bottom of base, s = width ----
G.drawLaptop=(c,x,y,s,o={})=>{const op=o.open??1,tier=o.tier||1,t=o.t??G.t,lines=o.lines||[],K=[0,{body:'#cdbcff',dk:'#9d86f0',key:'#fff',r:8,sh:62},{body:'#fff',dk:'#ff9bbb',key:'#ff4b7d',r:5,sh:64},{body:'#4a3f8f',dk:'#2d2466',key:'#8ff0ff',r:3,sh:64}][tier];
 c.save();c.translate(x,y);c.scale(s/100,s/100);c.lineJoin=c.lineCap='round';const lw=tier===2?2.2:2.8,H=K.sh*op,bt=-22;
 if(op>.3&&(o.glow??1)){const g=c.createRadialGradient(0,bt-H/2,10,0,bt-H/2,78);g.addColorStop(0,tier===3?'rgba(255,75,125,.55)':'rgba(143,240,255,.5)');g.addColorStop(1,'rgba(143,240,255,0)');c.save();c.globalAlpha*=(o.glow??1)*op*(.85+S(t*9)*.08);c.fillStyle=g;c.fillRect(-80,bt-H/2-80,160,160);c.restore()}
 if(tier===3)for(const q of[-1,1]){ // twin GPUs
  A.form(c,rr(q*58-13,-44,26,44,3),'#2d2466',{lw});for(const fy of[-32,-12]){flat(c,el(q*58,fy,9,9),'#120a33');for(let i=0;i<5;i++){const a=t*11*q+i*1.257;line(c,3,i%2?'#ff4b7d':'#8ff0ff',c=>{c.moveTo(q*58,fy);c.quadraticCurveTo(q*58+C(a+.6)*5,fy+S(a+.6)*5,q*58+C(a)*7.5,fy+S(a)*7.5)})}line(c,1.8,INK,el(q*58,fy,9,9))}line(c,2.4,'#ffd338',c=>{c.moveTo(q*58-9,-41);c.lineTo(q*58+9,-41)})}
 if(op>.03){const w=tier===2?45:43;A.form(c,rr(-w,bt-H,w*2,H+3,K.r*Math.min(1,op*2)),K.body,{lw,sa:.1});
  if(H>14){const m=tier===2?4:6,sw=w*2-m*2,sh=H-m*2-2;flat(c,rr(-w+m,bt-H+m,sw,sh,3),'#221052');inside(c,rr(-w+m,bt-H+m,sw,sh,3),c=>{c.save();c.translate(0,bt-H+m);c.scale(1,op);const n=Math.min(6,lines.length),fs=Math.min(8.5,(sw-10)/(.61*Math.max(8,...lines.map(q=>String(q).length))));c.font=`700 ${fs}px 'VT323',monospace`;c.textAlign='left';lines.slice(-6).forEach((q,i)=>{const yy=fs+4+i*(fs*1.35);c.fillStyle=['#8ff0ff','#ffd338','#ff9bd6','#7ef0b0'][i%4];c.fillText(q,-w+m+5,yy);if(i===n-1&&t*2%1<.55)c.fillRect(-w+m+6+c.measureText(q).width,yy-fs*.8,fs*.55,fs)});if(!n){A.form(c,star(0,24+S(t*2)*2,12,t*.4),'#ff4b7d',{shade:false,lw:2})}c.restore();c.save();c.globalAlpha*=.09;flat(c,poly(-10,bt-H,14,bt-H,-10,bt,-34,bt),'#fff');c.restore()});line(c,1.8,INK,rr(-w+m,bt-H+m,sw,sh,3));flat(c,el(0,bt-H+m/2+.4,1.1,1.1),INK)}}
 // keyboard deck, slight perspective
 A.form(c,poly(-44,bt,44,bt,50,-5,-50,-5),K.body,{lw,sa:.08});const rows=3;for(let r=0;r<rows;r++){const yy=bt+3+r*4.1,hw=39+r*1.6,n=11;for(let i=0;i<n;i++){const hit=lines.length&&((t*13|0)*7+3)%(n*rows)===r*n+i;flat(c,rr(-hw+i*hw*2/n,yy+(hit?1:0),hw*2/n-1.3,3,.8),hit?'#ffd338':tier===3&&(i+r+(t*4|0))%5===0?'#ff4b7d':K.key)}}
 A.form(c,rr(-50,-6,100,6,2.5),K.dk,{lw,shade:false});flat(c,rr(-8,-6,16,2,1),INK,.5);
 if(tier===1){flat(c,star(-37,bt-H+3,0),'#fff')}c.restore()};
{const H=G.drawHero,N0=G.drawNPC,by={};
G.drawHero=G.person('hero',(k,s,a)=>H(k,0,0,s,a));
G.drawNPC=(c,kind,x,y,s,a)=>(by[kind]??=G.person(kind,(k,z,b)=>N0(k,kind,0,0,z,b)))(c,x,y,s,a)}
}
