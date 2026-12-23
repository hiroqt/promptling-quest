// Small creatures. Unit space: feet at 0,0, up is negative, about 100 tall, facing left.
{
const A=G.A,INK='#1f1147',sin=Math.sin,cos=Math.cos;
// A.form for fill + shade, then a fresh path for the outline (A.form strokes its leftover shading path)
const form=(c,fn,fill,o={})=>{A.form(c,fn,fill,{...o,line:false});if(o.line===false)return;c.save();c.beginPath();fn(c);c.lineWidth=o.lw||A.lw;c.strokeStyle=o.ink||INK;c.lineJoin=c.lineCap='round';c.stroke();c.restore()};
// closed smooth blob through midpoints of a flat [x,y,...] list
const blob=(...n)=>c=>{const N=n.length/2,X=i=>n[(i%N)*2],Y=i=>n[(i%N)*2+1];c.moveTo((X(0)+X(N-1))/2,(Y(0)+Y(N-1))/2);for(let i=0;i<N;i++)c.quadraticCurveTo(X(i),Y(i),(X(i)+X(i+1))/2,(Y(i)+Y(i+1))/2);c.closePath()};
const poly=(...n)=>c=>{c.moveTo(n[0],n[1]);for(let i=2;i<n.length;i+=2)c.lineTo(n[i],n[i+1]);c.closePath()};
const el=(x,y,a,b=a,r=0)=>c=>{c.moveTo(x+a*cos(r),y+a*sin(r));c.ellipse(x,y,a,b,r,0,6.2832)};
const star=(x,y,R,k=.36,rot=0,n=4)=>c=>{for(let i=0;i<n*2;i++){const q=i%2?R*k:R,a=rot-Math.PI/2+i*Math.PI/n;c[i?'lineTo':'moveTo'](x+cos(a)*q,y+sin(a)*q)}c.closePath()};
const curve=(c,n)=>{c.beginPath();c.moveTo(n[0],n[1]);for(let i=2;i<n.length-2;i+=2)c.quadraticCurveTo(n[i],n[i+1],i+4>=n.length?n[i+2]:(n[i]+n[i+2])/2,i+4>=n.length?n[i+3]:(n[i+1]+n[i+3])/2)};
const line=(c,n,w=3,col=INK)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';curve(c,n);c.stroke()};
const limb=(c,n,w,col)=>{line(c,n,w+9);line(c,n,w,col)};
const flat=(c,fn,col)=>{c.fillStyle=col;c.beginPath();fn(c);c.fill()};
const at=(c,x,y,r,fn)=>{c.save();c.translate(x,y);c.rotate(r);fn();c.restore()};
const mouth=(c,x,y,w,p)=>{const o=p.pose;c.lineWidth=3;c.strokeStyle=INK;c.lineCap='round';c.beginPath();
 if(o==='attack'){c.fillStyle='#8d1f45';c.moveTo(x-w,y-1);c.quadraticCurveTo(x,y+w*2.4,x+w,y-1);c.closePath();c.fill();c.stroke()}
 else if(o==='cast'){c.fillStyle='#8d1f45';c.ellipse(x,y+2,w*.55,w*.7,0,0,7);c.fill();c.stroke()}
 else if(o==='hurt'){c.moveTo(x-w,y+2);c.quadraticCurveTo(x-w*.5,y-4,x,y+1);c.quadraticCurveTo(x+w*.5,y+6,x+w,y);c.stroke()}
 else if(o==='faint'){c.moveTo(x-w*.7,y+2);c.lineTo(x+w*.7,y+2);c.stroke()}
 else{c.arc(x,y-w*.6,w,.5,2.64);c.stroke()}};
const blush=(c,x,y,col='#ff4b7d')=>{c.save();c.globalAlpha*=.4;flat(c,el(x,y,6,3.6),col);c.restore()};
// orbiting bits: back half first pass, front half second pass
const orbit=(c,p,n,rx,ry,y,front,fn,sp=1.6)=>{for(let i=0;i<n;i++){const a=p.t*sp+i*6.2832/n;if((sin(a)>0)===front)fn(cos(a)*rx,y+sin(a)*ry,a,i)}};
// secondary motion, stilled when fainted
const sw=(p,f,o=0)=>p.pose==='faint'?0:sin(p.t*f+o);
const hot=p=>p.pose==='attack'||p.pose==='cast';

// fluffy union of circles: ink rim, fill, soft shade low right
const fluff=(c,ls,col)=>{for(const[x,y,q]of ls)flat(c,el(x,y,q+2.3),INK);for(const[x,y,q]of ls)flat(c,el(x,y,q-2.3),'#d8cfe6');for(const[x,y,q]of ls)flat(c,el(x-2,y-3,q-5),col)};
G.ART.haiku=(c,p)=>{const[m,l,d]=p.k,s=p.stage,f=sw(p,hot(p)?22:3.2),leaf='#4fbf6b';
 const petal=(x,y,a)=>at(c,x,y,a,()=>form(c,blob(-8,0,0,-6,9,0,0,6),'#ffb3c8',{lw:3}));
 if(s>2)orbit(c,p,5,62,17,-44,false,(x,y,a)=>petal(x,y,a*2));
 // brush tail
 at(c,24,-30,sw(p,3)*.12-(hot(p)?.35:0),()=>{const g=s>1?1.3:1;limb(c,[0,0,12,2,20*g,-9],8,'#d99a5b');form(c,blob(16*g,-2,14*g,-18,30*g,-24,50*g,-38,42*g,-12,28*g,2),'#fff7ef');flat(c,blob(33*g,-15,33*g,-24,50*g,-37,43*g,-13),d)});
 for(const x of[-11,9])limb(c,[x,-10,x-1,-4,x-8,-2],2,d);
 form(c,blob(-36,-20,-38,-62,-14,-82,18,-80,38,-56,34,-18,12,-4,-16,-4),m);
 flat(c,blob(-29,-18,-29,-38,-8,-42,10,-32,8,-10,-10,-7),l);
 // leaf crest, one more leaf per growth step
 const crest=[[0,1],[-.95,.72],[.8,.75],[-1.6,.5]].slice(0,s>1?4:s+1);
 for(let i=crest.length-1;i>=0;i--){const[r,k]=crest[i];at(c,2,-74,r+.25+sw(p,2.6,i)*.1,()=>{c.scale(k,k);form(c,blob(0,2,-15,-12,-9,-32,6,-46,13,-26,12,-8),leaf);line(c,[0,-4,0,-18,3,-32],2.5,'#1f6b46')})}
 A.eye(c,-21,-54,7.5,p);A.eye(c,4,-55,8.5,p);blush(c,14,-43);
 const bo=hot(p)?7:0;form(c,poly(-12,-52,-31-bo/2,-44-bo/2,-10,-43),'#ffc93d',{lw:3.5});if(bo)form(c,poly(-12,-42,-26,-36,-9,-38),'#ffab2e',{lw:3});
 // paper scarf
 at(c,18,-29,sw(p,4)*.16,()=>{form(c,poly(-2,-4,12,-3,18,20,11,17,5,23),'#fff',{lw:3.5});if(s)for(const y of[4,10])line(c,[6,y,8,y,12,y],2,d)});
 form(c,blob(-34,-36,-6,-28,33,-38,36,-29,0,-17,-36,-26),s>1?'#ff4b7d':'#fff',{lw:3.5});
 // wing
 at(c,24,-46,(hot(p)?-1.1:-.1)+f*(hot(p)?.5:.13),()=>{form(c,s>1?blob(-6,-8,16,-12,40,4,26,10,28,20,12,16,-6,12):blob(-6,-8,14,-10,28,8,14,16,-6,12),d==='#7a2b2b'?'#e8603a':m);if(s)line(c,[6,2,12,5,18,5],3,l)});
 if(s>2)orbit(c,p,5,62,17,-44,true,(x,y,a)=>petal(x,y,a*2))};

G.ART.mini=(c,p)=>{const[m,l,d]=p.k,s=p.stage,g=1+s*.05,w=sw(p,2.4)*.03;
 const gem=(x,y)=>form(c,poly(x,y-7,x+6,y,x,y+7,x-6,y),'#ffe14a',{lw:3});
 if(s>2)orbit(c,p,4,60,15,-52,false,gem);
 for(let i=0;i<3;i++)limb(c,[-2+i*13,-14,8+i*15,-16,12+i*14+sw(p,8,i)*1.5,-2],5,'#ff9b7a');
 at(c,12,-42,w-(p.pose==='attack'?.18:0),()=>{c.scale(g,g);
  if(s>1)for(let i=0;i<5;i++){const a=-2.5+i*.6;form(c,poly(cos(a-.17)*32,sin(a-.17)*32,cos(a)*(s>2?55:48),sin(a)*(s>2?55:48),cos(a+.17)*32,sin(a+.17)*32),i%2?'#ffe14a':'#ff9b7a',{lw:3.5})}
  form(c,blob(-34,20,-40,-14,-22,-38,10,-42,38,-22,40,12,24,32,-14,34),m);
  // woven bands follow the spiral
  c.save();c.beginPath();el(0,-2,33)(c);c.clip();for(let i=0;i<10;i++){const a=i*.6283;line(c,[cos(a)*10,sin(a)*10,cos(a+.35)*24,sin(a+.35)*24,cos(a+.5)*40,sin(a+.5)*40],3,'#1fa986')}c.restore();
  c.beginPath();for(let i=0;i<=60;i++){const a=i*.21+.5,r=3+i*.49;c[i?'lineTo':'moveTo'](2+cos(a)*r,-3+sin(a)*r)}c.lineWidth=8.5;c.strokeStyle=INK;c.stroke();c.lineWidth=3.5;c.strokeStyle=l;c.stroke();
  if(s)gem(3,-4)});
 // face tucked under the shell lip
 const by=p.pose==='hurt'?4:0;
 for(const[x,h]of[[-32,-52],[-11,-55]]){limb(c,[x+4,-24+by,x+sw(p,2,x)*2,-38,x,h+by],4,'#ff9b7a')}
 form(c,blob(-46,-8,-46,-32,-24,-38,2,-32,6,-8,-20,0),'#ffb394');
 A.eye(c,-32,-55+by,9.5,p);A.eye(c,-10,-58+by,10.5,p);
 mouth(c,-24,-19,6,p);blush(c,-38,-16);blush(c,-8,-16);
 const claw=(x,y,r,k)=>at(c,x,y,r,()=>{c.scale(k,k);form(c,blob(6,8,-10,10,-22,-2,-18,-14,-10,-6,-4,-20,10,-14,14,0),'#ff7f5c')});
 const up=hot(p)?-20:0;claw(-44,-10+up+sw(p,3)*2,hot(p)?.5:0,(s>1?1.1:.85));claw(4,-8+up/2+sw(p,3,2)*2,hot(p)?.9:.3,.72);
 if(s>2)orbit(c,p,4,60,15,-52,true,gem)};

G.ART.flash=(c,p)=>{const[m,l,d]=p.k,s=p.stage,pu=1+sw(p,7)*.06;
 const sp=(x,y,a)=>flat(c,star(x,y,7,.3,a),l);
 if(s>2)orbit(c,p,5,64,20,-48,false,sp,3.2);
 // star tail
 at(c,24,-24,sw(p,5)*.14-(hot(p)?.25:0),()=>{limb(c,[0,0,18,6,22,-20],9,m);const R=(s>1?33:26)*pu*(hot(p)?1.15:1);G.glow(c,25,-38,R*1.7,l,.8);
  if(s>1)form(c,star(25,-38,R*.8,.5,.785),'#fff');form(c,star(25,-38,R,.38,sw(p,2)*.12),l);flat(c,star(25,-38,R*.45,.4),'#fff')});
 // firefly wings
 for(let i=0;i<(s?2:1);i++)at(c,12,-38,-.5-i*.5+sw(p,34,i)*.18,()=>{c.save();c.globalAlpha*=.85;form(c,blob(0,0,12,-22,36,-24,30,-6,10,4),'#dff3ff',{lw:3.5});c.restore()});
 const run=p.pose==='attack'?9:0;
 for(const[x,o]of[[20,0],[8,2],[-14,1],[-24,3]])limb(c,[x,-16,x+1,-8,x-3-(x<0?run:-run)+(run?sw(p,24,o)*3:0),-3],7,o%2?d:m);
 form(c,blob(-28,-10,-30,-34,0,-42,30,-34,34,-14,10,-7),m);flat(c,blob(-26,-14,-26,-30,-10,-32,-6,-14),'#fff');
 // zigzag ears
 const ear=(x,k,r)=>at(c,x,-70,r+sw(p,4,x)*.06+(p.pose==='hurt'?.4*k:0),()=>{c.scale(k*(s>1?1.18:1),s>1?1.25:1);form(c,poly(-10,6,-13,-12,-5,-12,-13,-34,12,-10,4,-10,12,5),m);flat(c,poly(-4,-2,-5,-9,2,-9,-3,-19,6,-7,1,-7,4,0),l)});
 ear(-31,1,-.28);ear(6,-1,.28);
 form(c,blob(-52,-44,-44,-70,-16,-80,14,-70,22,-46,4,-32,-20,-28,-38,-32),m);
 flat(c,blob(-50,-43,-34,-50,-20,-44,-8,-50,10,-38,-6,-32,-22,-30,-38,-33),'#fff');
 A.eye(c,-32,-54,8,p);A.eye(c,-6,-55,9,p);flat(c,el(-26,-43,4,3),INK);mouth(c,-23,-38,5,p);
 if(s)flat(c,star(-18,-70,8,.38),l);
 if(s>1){flat(c,poly(8,-50,20,-54,14,-48,22,-46,8,-43),l)}
 if(s>2){form(c,poly(-34,-76,-32,-90,-24,-82,-17,-98,-10,-83,-2,-91,-3,-76),l,{lw:3.5});orbit(c,p,5,64,20,-48,true,sp,3.2)}};

G.ART.phi=(c,p)=>{const[m,l,d]=p.k,s=p.stage,fl=hot(p)?-1.1+sw(p,18)*.3:sw(p,2)*.06;
 const pg=(x,y,a)=>at(c,x,y,sin(a)*.4,()=>{form(c,poly(-6,-8,6,-8,6,8,-6,8),'#fff',{lw:3});line(c,[-3,-3,0,-3,3,-3],1.8,m);line(c,[-3,1,0,1,3,1],1.8,m)});
 if(s>2)orbit(c,p,4,64,16,-54,false,pg);
 // stack of books
 const book=(y,h,w,col,o)=>{form(c,c=>{c.moveTo(-w+o,y);c.roundRect(-w+o,y-h,w*2,h,4)},col);flat(c,c=>c.rect(-w+o+7,y-h+4.5,w*2-9,h-9),l);line(c,[-w+o+10,y-h/2,0,y-h/2,w+o-4,y-h/2],1.6,'#c9b98f')};
 let top=0;if(s>1){book(0,13,46,'#ffb52b',2);top=-13}book(top,18,44,'#e0486a',-2);top-=18;
 c.save();c.translate(0,top+2);const hop=p.pose==='cast'?-4:0;c.translate(0,hop);
 at(c,28,-32,-fl,()=>form(c,blob(-6,-8,14,-8,20,18,8,30,-6,14),d));
 // body with ear tufts
 form(c,blob(-34,-4,-38,-40,-38,-66,-22,-60,0,-64,22,-60,38,-66,38,-40,34,-4,0,2),m);
 form(c,blob(-22,-3,-24,-28,0,-32,24,-28,22,-3,0,1),l,{lw:0.01,line:false});
 for(let r=0;r<2;r++)for(let i=0;i<3-r;i++){const x=-12+i*12+r*6,y=-20+r*8;line(c,[x-4,y,x,y+5,x+4,y],2.5,m)}
 at(c,-29,-32,fl,()=>form(c,blob(6,-8,-12,-8,-18,18,-8,30,6,14),d));
 // spectacle eye rings
 for(const x of[-15,13]){form(c,el(x,-42,14.5),l,{lw:s>1?5.5:4.5,ink:s>1?'#c98a00':INK,shade:false})}line(c,[-3,-45,-1,-48,1,-45],4,s>1?'#c98a00':INK);
 A.eye(c,-16,-42,8.5,p);A.eye(c,12,-42,8.5,p);
 form(c,poly(-7,-35,5,-35,-1,hot(p)?-21:-26),'#ffb52b',{lw:3.5});
 for(const x of[-12,11])for(const q of[-4,3])form(c,el(x+q,1,4.5,3.6),'#ffb52b',{lw:3});
 if(s){ // mortarboard
  form(c,blob(-18,-54,-16,-66,16,-66,18,-54,0,-51),d);form(c,poly(-34,-68,0,-79,34,-68,0,-58),s>2?'#7a4dff':d);const q=sw(p,3)*4;line(c,[0,-68,16,-66,26,-64,27+q,-48],3,'#ffd338');form(c,el(27+q,-46,4,6),'#ffd338',{lw:3})}
 c.restore();if(s>2)orbit(c,p,4,64,16,-54,true,pg)};

G.ART.gemma=(c,p)=>{const[m,l,d]=p.k,s=p.stage,fy=sw(p,2)*4-12;
 const gem=(x,y,k,col='#a9f0ff')=>{form(c,poly(x-7*k,y-3*k,x-3*k,y-9*k,x+4*k,y-9*k,x+8*k,y-3*k,x,y+10*k),col,{lw:3.2});flat(c,poly(x-4*k,y-3*k,x-1*k,y-7*k,x+1*k,y-3*k),'#fff')};
 flat(c,el(0,0,24,4),'rgba(31,17,71,.18)');c.save();c.translate(0,fy);
 if(s>2)orbit(c,p,6,60,16,-40,false,(x,y,a,i)=>gem(x,y,.75,['#ff9bd6','#ffe14a','#8dffcf'][i%3]));
 // finned tail
 at(c,18,-22,sw(p,3.5)*.16,()=>{form(c,blob(-4,-12,18,-22,46,-34,54,-10,36,6,16,14,-6,12),l);form(c,blob(-6,-9,16,-12,42,-16,18,4,-6,10),m)});
 form(c,blob(-24,-6,-26,-34,6,-38,28,-24,22,-2,0,4),m);flat(c,blob(-20,-6,-20,-20,0,-18,4,-3,-8,1),l);
 for(const[x,o]of[[-20,0],[10,2]])limb(c,[x,-8,x-6,0,x-9-(hot(p)?8:0),2+sw(p,3,o)*3-(hot(p)?10:0)],6,m);
 // crystal gills
 const cols=['#ff9bd6','#8b7bff','#a9f0ff'];
 for(const k of[-1,1])for(let i=2;i>=0;i--){const g=(s>1?1.3:1)*(1-i*.1);at(c,-10+k*30,-52,k*(.62+i*.48)+sw(p,2.6,i+k)*.09+(p.pose==='hurt'?k*.35:0),()=>{c.scale(g,g);form(c,poly(-6,4,-8,-16,0,-32,8,-16,6,4),cols[i]);flat(c,poly(-3,-2,-4,-15,0,-26,0,-2),'#ffffffaa')})}
 form(c,blob(-50,-34,-48,-66,-12,-76,26,-66,30,-36,12,-22,-32,-20),m);
 A.eye(c,-32,-46,8,p);A.eye(c,8,-46,9,p);mouth(c,-14,-38,9,p);blush(c,-40,-35);blush(c,17,-35);
 gem(-11,-65,s>1?1.7:s?1.35:1.05,s>2?'#ffe14a':'#e6fbff');if(s){gem(-27,-64,.65);gem(5,-65,.65)}
 if(s>2)orbit(c,p,6,60,16,-40,true,(x,y,a,i)=>gem(x,y,.75,['#ff9bd6','#ffe14a','#8dffcf'][i%3]));
 c.restore()};

G.ART.sonnet=(c,p)=>{const[m,l,d]=p.k,s=p.stage,hy=hot(p)?-3:p.pose==='hurt'?5:0;
 const note=(x,y,a)=>{line(c,[x+4,y,x+4,y-7,x+4,y-14],3);line(c,[x+4,y-14,x+9,y-12,x+10,y-7],3);form(c,el(x,y,5,4,-.4),'#ffd338',{lw:2.8})};
 if(s>2)orbit(c,p,4,62,16,-52,false,note);
 // ribbon tails
 for(let i=(s>1?2:s?1:0);i>=0;i--){const a=sw(p,2.3,i*.8)*7,q=i*13;const n=[22,-26,46,-14+q*.3,48+a*.4,-38-q*.5,30+q*.4,-52-q*.6,52+a,-70-q*.35];line(c,n,18);line(c,n,9,i%2?'#ffd338':'#ff4b7d')}
 const st=p.pose==='attack'?10:0;
 for(const[x,o,b]of[[22,1,1],[-8,2,1],[15,0,0],[-16,3,0]])limb(c,[x,-26,x+(x>0?5:-1),-15,x-(x>0?-st:st),-3],b?5:6.5,b?d:m);
 form(c,blob(-26,-20,-28,-50,-10,-54,8,-42,30,-42,34,-22,12,-15),m);
 form(c,blob(-29,-28,-32,-54,-14,-56,-8,-36,-18,-17),l,{lw:3.5});
 c.save();c.translate(-14,hy);
 // lyre antlers with strings
 const g=s>1?1.22:1;at(c,-1,-76,sw(p,1.8)*.025,()=>{c.scale(g,g);for(const k of[-1,1]){const n=[k*5,2,k*24,-8,k*17,-22,k*8,-30,k*20,-38];line(c,n,11);line(c,n,4.5,'#ffc93d')}line(c,[-13,-24,0,-22,13,-24],6);line(c,[-13,-24,0,-22,13,-24],2.4,'#ffc93d');for(let i=-1;i<2;i++)line(c,[i*4,-23,i*4+sw(p,hot(p)?40:3,i)*1.2,-12,i*3,0],1.8,s?'#ff4b7d':INK)});
 for(const[x,r]of[[-14,-.45],[14,.5]])at(c,x,-70,r+sw(p,2.4,x)*.05+(p.pose==='hurt'?r:0),()=>{form(c,blob(-9,6,-7,-14,0,-30,8,-13,8,6),m);flat(c,blob(-4,2,-3,-10,0,-18,4,-9,3,2),d)});
 // quill behind the ear
 at(c,17,-64,.95+sw(p,2)*.05,()=>{form(c,blob(-3,2,-9,-18,2,-42,9,-20,3,2),'#fff',{lw:3.5});line(c,[0,4,0,-14,2,-28],2,d)});
 form(c,blob(-40,-46,-26,-62,-18,-80,14,-80,25,-60,12,-46,-10,-41,-32,-40),m);
 flat(c,blob(-39,-46,-24,-54,-8,-50,8,-58,22,-56,8,-46,-10,-42,-31,-41),l);
 A.eye(c,-17,-61,7,p);A.eye(c,7,-62,8,p);flat(c,el(-35,-49,4.5,3.6),INK);mouth(c,-19,-45,5,p);
 c.restore();
 if(s){form(c,poly(-34,-40,-22,-35,-10,-40,-12,-30,-22,-33,-32,-29),'#ff4b7d',{lw:3});form(c,el(-22,-35,4),'#ffd338',{lw:3})}
 if(s>2){form(c,poly(0,-42,32,-42,36,-22,24,-26,14,-20,2,-26),'#7a4dff',{lw:3.5});orbit(c,p,4,62,16,-52,true,note)}};

G.ART.llama=(c,p)=>{const[m,l,d]=p.k,s=p.stage,wool='#fffaf0',b=sw(p,3)*1.5;
 const tuft=(x,y)=>{form(c,el(x,y,6.5),wool,{lw:3});};
 if(s>2)orbit(c,p,5,64,16,-46,false,tuft,1.2);
 at(c,36,-42,sw(p,6)*.25,()=>form(c,blob(-6,4,2,-14,18,-16,16,2,4,10),wool));
 const st=p.pose==='attack'?8:0;
 for(const[x,k]of[[26,1],[-8,1],[16,0],[-18,0]]){limb(c,[x,-24,x,-14,x-(x>0?-st:st),-4],k?7:8.5,k?'#cdbca6':m);flat(c,el(x-(x>0?-st:st)-1,-2,6.5,3.6),d)}
 // cloud-wool body
 fluff(c,[[-20,-27,13],[-4,-24,13],[13,-24,13],[29,-27,13],[35,-39,12],[24,-46,12],[8,-46,13],[-8,-44,13],[-22,-40,13],[8,-34,16]],wool);
 // blanket
 const bl=s>1?-12:-18;form(c,c=>{c.moveTo(-4,-52);c.quadraticCurveTo(12,-60,28,-52);c.lineTo(31,bl);c.quadraticCurveTo(13,bl+6,-6,bl);c.closePath()},l);
 line(c,[-4,-42,13,-47,29,-42],4,'#ffd338');for(let i=0;i<3;i++)flat(c,poly(1+i*11,-36,6+i*11,-29,1+i*11,-22,-4+i*11,-29),i%2?'#ff4b7d':'#fff');
 if(s)for(let i=0;i<5;i++)line(c,[-4+i*8.5,bl+2,-4+i*8.5+b*.4,bl+5,-4+i*8.5+b,bl+9],3.5,'#ff4b7d');
 // neck and head
 at(c,-22,-44,(hot(p)?-.2:0)+sw(p,1.8)*.03+(p.pose==='hurt'?.18:0),()=>{
  fluff(c,[[-7,5,11],[8,6,11],[-6,-9,11],[8,-8,11],[-4,-22,11],[7,-21,11],[1,-4,13]],wool);
  for(const x of[-6,11])at(c,x,-54,(x>0?.45:-.15)+sw(p,3.4,x)*.1,()=>{form(c,blob(-5,4,-7,-12,0,-26,6,-10,5,4),m);flat(c,blob(-2,1,-3,-9,0,-16,3,-8,2,1),'#ffb3c8')});
  form(c,blob(-32,-32,-20,-46,-10,-60,14,-58,18,-38,4,-26,-18,-22,-32,-24),m);
  form(c,blob(-34,-28,-28,-38,-14,-36,-12,-24,-24,-20),'#fff',{lw:3.2,shade:false});flat(c,el(-29,-32,2,1.6),INK);mouth(c,-23,-26,4.5,p);
  fluff(c,s>1?[[-10,-61,9],[14,-61,9],[-5,-71,10],[9,-71,10],[2,-63,10]]:[[-8,-59,8],[12,-59,8],[2,-63,9]],wool);
  A.eye(c,-10,-44,6,p);A.eye(c,7,-44,7,p);
  // sunglasses pushed up; dropped over the eyes when attacking
  const gy=p.pose==='attack'?-44:-58;for(const x of[-11,7])form(c,c=>{c.moveTo(x-8,gy-5);c.lineTo(x+8,gy-5);c.quadraticCurveTo(x+8,gy+7,x,gy+7);c.quadraticCurveTo(x-8,gy+7,x-8,gy-5);c.closePath()},s>1?'#ff4b7d':d,{lw:3.2,shade:false});for(const x of[-14,4])line(c,[x,gy+1,x+2,gy-1,x+3,gy-2],2.2,'#fff');
  if(p.pose==='attack')for(let i=0;i<3;i++){const q=(p.t*3+i*.33)%1;flat(c,el(-38-q*22,-26+q*q*10,4-q*2),'#7fd4ff')}
  if(s>2)for(let i=0;i<4;i++)form(c,el(-13+i*9,3+sin(i*1.05)*4,4.6),i%2?'#ff4b7d':'#ffd338',{lw:3})});
 if(s>2)orbit(c,p,5,64,16,-46,true,tuft,1.2)};

G.ART.mistral=(c,p)=>{const[m,l,d]=p.k,s=p.stage,hv=sw(p,2.6)*3;
 flat(c,el(-8,0,28,4),'rgba(31,17,71,.18)');c.save();c.translate(0,hv-5);
 const puff=(x,y,a)=>{line(c,[x-8,y,x,y-7,x+7,y,x+2,y+4,x,y],7);line(c,[x-8,y,x,y-7,x+7,y,x+2,y+4,x,y],3,'#fff')};
 if(s>2)orbit(c,p,4,64,20,-46,false,puff,2.4);
 // gust stripes replace the hindquarters
 const cs=[l,m,'#ff5a2b',l,m],n=3+Math.min(2,s);for(let i=n-1;i>=0;i--){const y=-52+i*(38/(n-1)),a=sw(p,5,i*1.1)*4,L=34+((i*7)%3)*9+(s>1?8:0)+(hot(p)?10:0),q=[-6,y,16,y-5+a,28,y+2-a,L,y-8+a,L+13,y-18+a,L+15,y-6+a,L+7,y-6+a];line(c,q,18-i*.5);line(c,q,9-i*.5,cs[i])}
 const r=p.pose==='attack'?14:0;
 limb(c,[-10,-18,-20,-12,-27-r,-6-r*.8+sw(p,4)*2],8,m);limb(c,[4,-16,0,-8,-7+r*.5,-2+sw(p,4,2)*2],8,'#e06a10');
 form(c,blob(-30,-20,-28,-48,0,-56,20,-46,14,-34,24,-26,8,-20,12,-10,-14,-10),m);
 for(const[x,y]of[[-2,-46],[4,-35]])line(c,[x,y,x+6,y+2,x+13,y-1],4,l);
 // swept head
 c.save();c.translate(-4,p.pose==='hurt'?4:0);const e=s>1?1.35:1;
 for(const[x,o]of[[-34,0],[-4,1]])at(c,x,-68,.12+o*.35+sw(p,3,o)*.06+(p.pose==='hurt'?.5:0),()=>{c.scale(1,e);form(c,blob(-11,8,-10,-12,2,-36,12,-8,11,8),m);flat(c,blob(-5,3,-4,-9,1,-22,6,-7,5,3),l)});
 form(c,blob(-54,-44,-46,-70,-16,-76,8,-68,24,-60,12,-54,20,-44,2,-34,-22,-28,-46,-32),m);
 for(let i=-1;i<2;i++)line(c,[-22+i*8,-71+Math.abs(i)*2,-21+i*7,-67,-21+i*6,-63],4,d);
 flat(c,blob(-40,-38,-30,-46,-22,-42,-12,-46,-6,-37,-22,-30),'#fff3d1');
 A.eye(c,-37,-51,7.5,p,{c:'#1f6b46'});A.eye(c,-10,-52,8.5,p,{c:'#1f6b46'});flat(c,poly(-28,-44,-20,-44,-24,-39),d);mouth(c,-24,-37,4.5,p);
 for(const k of[-1,1])for(const y of[0,5])line(c,[-24+k*17,-41+y,-24+k*26,-43+y+k*0,-24+k*34,-41+y*1.6+sw(p,4,y)*1.5],2);
 if(s>1)form(c,blob(8,-60,24,-76,42,-72,30,-62,40,-52,20,-50),l,{lw:3.5});
 c.restore();
 at(c,-9,-28,sw(p,6)*.15,()=>form(c,poly(0,0,20,-6,16,3,24,8,2,7),'#ff2e4d',{lw:3}));form(c,poly(-40,-32,-6,-30,-24,-13),'#ff2e4d',{lw:3.5});
 if(s)form(c,el(-23,-24,5),'#ffd23f',{lw:3});
 if(s>2)orbit(c,p,4,64,20,-46,true,puff,2.4);c.restore()};

G.ART.qwen=(c,p)=>{const[m,l,d]=p.k,s=p.stage;
 const hex=(x,y,r,col)=>{form(c,star(x,y,r,.87,0,3),col,{lw:3.4});};
 const crystal=(x,y,r,col='#8ff0ff')=>{form(c,c=>{for(let i=0;i<6;i++)c[i?'lineTo':'moveTo'](x+cos(i*1.0472+.5236)*r,y+sin(i*1.0472+.5236)*r);c.closePath()},col,{lw:3.6});flat(c,poly(x-r*.5,y-r*.25,x,y-r*.62,x,y),'#ffffffcc')};
 const bub=(x,y,a,i)=>crystal(x,y,7.5,['#ff9bd6','#ffd338','#8ff0ff'][i%3]);
 if(s>2)orbit(c,p,6,66,15,-46,false,bub,1);
 const cloud=(x,y,k)=>at(c,x,y,0,()=>{c.scale(k,k);form(c,blob(-18,2,-21,-10,-10,-12,-4,-20,8,-14,18,-14,20,0,8,3,-6,3),'#fff')});
 cloud(34,-1,1);
 // broad body
 form(c,blob(-44,-8,-46,-38,-24,-58,14,-62,44,-50,48,-18,36,-3,-10,-3),m);
 flat(c,blob(-34,-8,-34,-26,-10,-30,8,-20,8,-6,-12,-4),l);
 if(s)for(let i=0;i<3;i++)crystal(18+i*11,-46+i*7,s>1?8:6,i%2?'#ffd338':'#b7a4ff');
 for(const[x,r]of[[-30,-.3],[20,.3]])at(c,x,-76,r+sw(p,1.6,x)*.06,()=>{form(c,el(0,0,9.5,8.5),m);flat(c,el(0,1,4.5,4),'#ff9bd6')});
 // long flat capybara muzzle
 form(c,blob(-50,-34,-48,-60,-34,-80,10,-84,32,-66,28,-38,8,-28,-34,-27),m);
 form(c,blob(-54,-34,-50,-54,-24,-58,0,-50,0,-32,-24,-25),l,{lw:3.6});
 form(c,blob(-42,-50,-26,-56,-10,-50,-26,-42),d,{lw:.01,line:false,shade:false});mouth(c,-26,-38,7,p);
 // calm half lidded eyes, wide open only when it acts
 for(const[x,r]of[[-36,6.5],[8,7.5]]){A.eye(c,x,-64,r,p);if(p.pose==='idle'&&!p.blink){flat(c,c=>c.rect(x-r-1,-64-r*1.4,r*2+2,r*1.25),m);line(c,[x-r,-65,x,-66,x+r,-65],3.4)}}
 blush(c,16,-52);
 const up=hot(p)?-22:0;cloud(-32,-1+up+sw(p,3)*(up?3:0),1);cloud(6,-1+(p.pose==='cast'?-18:0),1);
 const cy=-91+sw(p,2)*2-(s>1?4:0);crystal(-11,cy,s>1?15:11,s>2?'#ffd338':'#8ff0ff');if(s>1){crystal(-29,cy+8,7.5);crystal(8,cy+8,7.5)}
 if(s>2){for(const x of[-34,-22,-10,2,14])form(c,el(x,-28+Math.abs(x+10)*-.12,4.6),x%4?'#ffd338':'#ff4b7d',{lw:3});orbit(c,p,6,66,15,-46,true,bub,1)}};

// ---- the open source isles ----
// OLMo: an elm sapling in blossom, reading its own source
G.ART.olmo=(c,p)=>{const[m,l,d]=p.k,s=p.stage,w=sw(p,2.2),up=hot(p)?1:0,bark='#d99a5b';
 const puff=(x,y,r,col=m)=>form(c,el(x,y,r,r*.92),col,{lw:4});
 const bloom=(x,y,r)=>{for(let i=0;i<5;i++){const a=i*1.2566+.3;flat(c,el(x+cos(a)*r*.72,y+sin(a)*r*.72,r*.62),INK)}for(let i=0;i<5;i++){const a=i*1.2566+.3;flat(c,el(x+cos(a)*r*.72,y+sin(a)*r*.72,r*.46),l)}flat(c,el(x,y,r*.36),'#ffd338')};
 if(s>2)orbit(c,p,5,66,15,-88,false,(x,y,a)=>at(c,x,y,a*2,()=>form(c,blob(-7,0,0,-6,8,0,0,5),l,{lw:3})),1.2);
 // root feet
 for(const x of[-15,13])form(c,blob(x-13,0,x-11,-13,x+3,-15,x+9,-4,x+8,0),d);
 // twig arms, raised to cast
 limb(c,[-22,-32,-34,-34-up*8,-40,-26-up*30],6,bark);limb(c,[22,-32,33,-36-up*6,38,-28-up*30],6,bark);
 form(c,blob(-26,-6,-29,-40,-20,-56,18,-56,28,-40,25,-6,0,-1),bark);flat(c,blob(-19,-10,-20,-32,0,-36,14,-30,14,-10,-2,-6),'#ffe9c9');
 // open book scarf
 form(c,poly(-27,-20,-1,-13,25,-20,25,-6,-1,1,-27,-6),'#1fb6dc',{lw:3.6});form(c,poly(-22,-21,-1,-15,20,-21,20,-9,-1,-3,-22,-9),'#fff',{lw:3});line(c,[-1,-15,-1,-3],2.6);
 A.eye(c,-15,-44,7.5,p);A.eye(c,8,-44,7.5,p);mouth(c,-4,-33,5,p);blush(c,-23,-36);blush(c,17,-36);
 // crown: grows wider and higher with each version
 const g=1+s*.07;c.save();c.translate(w*1.6,-58);c.rotate(w*.03);c.scale(g,g);puff(-27,-7,17);puff(28,-8,17);puff(-14,-24,20);puff(16,-25,20);puff(0,-10,19);flat(c,el(-17,-31,7,5,-.5),'#ffb3cb');flat(c,el(11,-34,6,4,-.4),'#ffb3cb');
 bloom(-30,-10,7);bloom(20,-14,8);if(s)bloom(-6,-32,8);if(s>1){bloom(30,-24,7);bloom(-24,-28,7);puff(1,-42,12,'#ff9bd6')}c.restore();
 if(s>2)orbit(c,p,5,66,15,-88,true,(x,y,a)=>at(c,x,y,a*2,()=>form(c,blob(-7,0,0,-6,8,0,0,5),l,{lw:3})),1.2)};
// Falcon: hooded hunter. Wings stay folded until it acts
G.ART.falcon=(c,p)=>{const[m,l,d]=p.k,s=p.stage,act=hot(p),f=sw(p,act?16:2.4),gold='#ffb700';
 // tail
 for(const[x,r]of[[0,.28],[5,.1],[10,-.08]])at(c,20+x*.4,-20,r,()=>form(c,poly(-6,0,7,0,14,30,4,34,-4,30),d,{lw:3.6}));
 const wing=(q,back)=>{const n=s>1?5:4;if(act)at(c,q*14,-52,q*(-.35+f*.22),()=>{for(let i=n-1;i>=0;i--)at(c,q*(10+i*8),-2-i*2,q*(-.9+i*.34),()=>form(c,blob(-6,4,-5,-30-i*3,q*3,-42-i*3,7,-28-i*3,6,4),i%2?d:m,{lw:3.6}));form(c,blob(-9*q,8,-6*q,-12,14*q,-16,30*q,-6,16*q,9),m)});
  else if(back)form(c,blob(12,-60,32,-50,36,-22,25,2,18,-8,13,-34),m);
  else{form(c,blob(6,-60,27,-54,33,-26,22,6,11,-4,3,-32),m);for(let i=0;i<3;i++)line(c,[12+i*1.5,-36+i*13,20,-31+i*13,28-i*2,-36+i*13],3,d)}};
 if(act)wing(-1);
 for(const x of[-9,8]){line(c,[x,-12,x,-3],10);line(c,[x,-12,x,-3],4,gold);line(c,[x-8,0,x,-4,x+6,0],8);line(c,[x-8,0,x,-4,x+6,0],3.4,gold)}
 form(c,blob(-24,-16,-27,-46,-16,-64,12,-66,24,-46,21,-16,2,-7,-14,-8),l);
 for(let i=0;i<4;i++)for(let j=0;j<3-i%2;j++)flat(c,poly(-19+j*11+i%2*5,-42+i*8,-15+j*11+i%2*5,-37+i*8,-11+j*11+i%2*5,-42+i*8),d);
 form(c,blob(-14,-12,-15,-22,-2,-20,4,-12,-4,-7),m,{lw:3.6});wing(1);
 // hood, cheek and beak
 form(c,blob(-30,-66,-27,-88,-8,-99,13,-93,21,-74,14,-59,-8,-55,-24,-58),l);
 form(c,c=>{c.moveTo(-28,-78);c.quadraticCurveTo(-22,-99,-4,-100);c.quadraticCurveTo(22,-98,22,-70);c.quadraticCurveTo(18,-58,9,-58);c.quadraticCurveTo(12,-70,4,-76);c.lineTo(-2,-61);c.lineTo(-9,-76);c.quadraticCurveTo(-18,-82,-28,-78);c.closePath()},m,{lw:4});
 A.eye(c,-15,-73,7,p);A.eye(c,2,-73,7.5,p);
 const o=p.pose==='attack'?5:0;if(o)form(c,poly(-34,-62,-20,-60,-24,-54),'#8d1f45',{lw:3});form(c,blob(-24,-69,-36,-70,-43,-60,-40,-50,-35,-58,-23,-59),gold,{lw:4});flat(c,el(-31,-65,1.7),INK);
 // crest feathers and jesses with age
 for(let i=0;i<=s;i++)at(c,8+i*4,-94+i*3,.6+i*.22+f*.05,()=>form(c,blob(-4,3,-3,-14-s*2,1,-20-s*2,5,-12,4,3),i%2?gold:d,{lw:3.2}));
 if(s>1){form(c,blob(-13,-56,10,-56,12,-50,-14,-50),'#ff4b7d',{lw:3});form(c,star(-3,-49,7,.45,0,4),gold,{lw:3})}
 if(s>2)for(let i=0;i<3;i++){const k=(p.t*.8+i/3)%1;c.save();c.globalAlpha*=1-k;line(c,[34+k*30,-70+i*20,48+k*36,-72+i*20],4,'#fff');c.restore()}};
// Nemotron: a turtle that grew a graphics card
G.ART.nemo=(c,p)=>{const[m,l,d]=p.k,s=p.stage,act=hot(p),spin=p.pose==='faint'?0:p.t*(act?16:3.5),lit=act||(p.t*1.4%1)<.6;
 for(const x of[34,-12])form(c,blob(x-13,0,x-14,-20,x+12,-22,x+15,-2),m);
 form(c,blob(46,-20,60,-22,66,-12,50,-10),m,{lw:4});
 // shell: slab, edge connector, fans
 const h=s*3;form(c,poly(-34,-26,58,-26,54,-14,-28,-14),d);for(let i=0;i<8;i++)flat(c,c=>c.rect(-22+i*9,-20,5,6),'#ffd338');
 form(c,c=>{c.moveTo(-38,-26);c.lineTo(-34,-58-h);c.lineTo(-20,-72-h);c.lineTo(42,-72-h);c.lineTo(58,-56-h);c.lineTo(60,-26);c.closePath()},'#2f5a3a');
 form(c,c=>{c.moveTo(-28,-32);c.lineTo(-25,-55-h);c.lineTo(-16,-64-h);c.lineTo(38,-64-h);c.lineTo(49,-53-h);c.lineTo(50,-32);c.closePath()},d,{lw:3.6});
 for(const x of[-6,30])at(c,x,-48-h*.5,0,()=>{form(c,el(0,0,16),'#0d2416',{lw:3.6,shade:false});c.rotate(spin*(x<0?1:-1));for(let i=0;i<8;i++){c.rotate(.7854);flat(c,blob(0,-1,5,-9,12,-10,8,-3,2,1),i%2?'#3d9952':m)}flat(c,el(0,0,4.5),INK);flat(c,el(0,0,3),lit?'#ffd338':'#fff')});
 for(const[a,b]of[[-36,-34],[60,-34]])line(c,[a,b,a*.98,b-18-h],3.4,lit?m:'#3d9952');
 for(let i=0;i<(s>1?3:s);i++){form(c,poly(-14+i*22,-72-h,-4+i*22,-72-h,-6+i*22,-88-h-(i===1?6:0),-12+i*22,-88-h-(i===1?6:0)),i===1?'#ffd338':m,{lw:3.6})}
 // front leg and head on a short thick neck
 form(c,blob(-34,0,-36,-20,-12,-22,-8,-2),m);form(c,blob(24,0,23,-14,46,-15,48,-1),m);for(const x of[-28,-20,30,38])flat(c,el(x,-3,2.6,2),l);
 const hy=act?-6:sw(p,1.8)*1.5;c.save();c.translate(0,hy);form(c,blob(-30,-28,-38,-44,-28,-58,-14,-46,-16,-28),m,{lw:4});
 form(c,blob(-66,-44,-66,-62,-52,-74,-32,-72,-22,-56,-28,-40,-46,-34,-60,-36),m);flat(c,blob(-61,-42,-58,-50,-44,-48,-34,-42,-46,-37),l);
 A.eye(c,-53,-58,6.5,p);A.eye(c,-36,-58,7,p);mouth(c,-49,-44,6,p);
 form(c,blob(-58,-68,-50,-79,-34,-78,-27,-66,-42,-71),d,{lw:3.6});if(lit)flat(c,el(-43,-74,3),'#ffd338');c.restore();
 if(s>2)for(let i=0;i<3;i++){const k=(p.t*.7+i/3)%1;c.save();c.globalAlpha*=(1-k)*.8;flat(c,el(0+i*20,-84-h-k*24,5+k*7),'#e6ffd6');c.restore()}};
}
