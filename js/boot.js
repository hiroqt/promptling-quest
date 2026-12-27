// Startup screen. Loads before everything else and has its own tiny pixel canvas and font, so it can paint at once.
// The bar follows real work: each script, the fonts, the first sprites, then the map you saved on.
// Bits of code fly into the laptop while it works, and a tap throws in some more.
window.Boot=(()=>{
const el=document.getElementById('boot'),cv=el.querySelector('canvas'),c=cv.getContext('2d'),INK='#1f1147',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// label and share of the bar for each script, in load order
const STEPS={data:['Reading the models',4],models:['Meeting new models',6],core:['Starting the engine',4],extra:['Placing the bosses',3],story:['Writing the story',4],clock:['Winding the clock',1],plus:['Counting the parts',5],tales:['Opening the storybooks',3],save:['Checking the backups',2],audio:['Tuning the sound',6],pixel:['Mixing the colors',4],sprites:['Cutting the sprites',3],'art-small':['Drawing the models',6],'art-big':['Drawing the models',9],'art-kit':['Building the bodies',7],wardrobe:['Ironing the shirts',4],flair:['Fitting the hats',3],travel:['Printing the tickets',2],world:['Laying out the maps',12],battle:['Charging ultimates',10],ults:['Charging ultimates',4],duos:['Rehearsing the duets',4],maps:['Painting new maps',8],hub:['Opening the store',7],trainer:['Dressing the trainer',4],hatch:['Painting the eggs',3],breed:['Warming the eggs',4],tower:['Stacking the tower',2],grow:['Watering the models',5],works:['Heating the soldering iron',4],deep:['Digging the dungeon',5],plaza:['Building the plaza',3],goods:['Counting the stock',4],shop:['Opening the store',3],hunt:['Hiding the rare finds',3],traders:['Loading the carts',3],'net-config':['Finding the server',1],net:['Finding the server',1],arena:['Sweeping the arena',3],standings:['Polishing the cup',1],swaplist:['Pricing the goods',1],swap:['Setting the trade table',4],events:['Reading the event board',1],title:['Plugging it all in',2]};
const TOTAL=Object.values(STEPS).reduce((a,s)=>a+s[1],0),names=Object.keys(STEPS);
let goal=.03,p=0,label=STEPS.data[0],typed=0,cast=[],phase='load',t0=0,fast=false,live=true,done=0,last=performance.now(),W=0,H=0,ps=3,ang=null,bg=null,bc,failed=false;
// 5x7 pixel font, one byte per column
const F={},font=(s,hex)=>[...s].forEach((ch,i)=>F[ch]=hex.slice(i*10,i*10+10).match(/../g).map(h=>parseInt(h,16)));
font('ABCDEFGHIJKLM','7e1111117e7f494949363e414141227f4141221c7f494949417f090909013e4149497a7f0808087f00417f41002040413f017f081422417f404040407f020c027f');
font('NOPQRSTUVWXYZ','7f0408107f3e4141413e7f090909063e4151215e7f09192946464949493101017f01013f4040403f1f2040201f3f4038403f631408146307087008076151494543');
font('abcdefghijklm','20545454787f484444383844444420384444487f3854545418087e0901020c5252523e7f0804047800447d40002040443d007f1028440000417f40007c04180478');
font('nopqrstuvwxyz','7c0804047838444444387c14141408081414187c7c080404084854545420043f4440203c4040207c1c2040201c3c4030403c44281028440c5050503c4464544c44');
font('0123456789%>','3e5149453e00427f400042615149462141454b311814127f1027454545393c4a49493001710905033649494936064949291e23130864620041221408');
F['.']=[0,0x60,0x60,0,0];F[',']=[0,0x50,0x30,0,0];F.p=[0xfc,0x24,0x24,0x24,0x18];F.g=[0x18,0xa4,0xa4,0xa4,0x7c];F.y=[0x1c,0xa0,0xa0,0xa0,0x7c]; // real descenders
// one tip per start, a new one if it takes longer
const TIPS=['Low effort models are the easiest to catch.','Clean typing counts more than fast typing.','Some models only come out at night.','Golden models have new colors and a star.','The Home button takes you back to town.','Your first model can carry you. Try Ride.','Beat a boss and it joins your team.','Weaken a wild model before you type.','Stored models earn rewards on the Job Board.','Some models only come out in a storm.'];
let tipN=Date.now()%TIPS.length,tipAt=performance.now()/1000;
const wrap=(s,n)=>s.split(' ').reduce((l,w)=>{const q=l.at(-1);if(q&&q.length+w.length<n)l[l.length-1]=q+' '+w;else l.push(w);return l},[]);
const text=(s,x,y,k,col,bold=0)=>{c.fillStyle=col;for(const ch of s){const g=F[ch];if(g)for(let i=0;i<5;i++)for(let j=0;j<8;j++)if(g[i]>>j&1)c.fillRect(x+i*k,y+j*k,k+bold,k);x+=6*k}};
const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
// box with cut corners
const box=(x,y,w,h,r,col)=>{rect(x+r,y,w-2*r,h,col);rect(x,y+r,w,h-2*r,col)};
const size=()=>{const vw=innerWidth||960,vh=innerHeight||540;ps=Math.max(2,Math.round(Math.min(vw/480,vh/540)*2.3));W=cv.width=Math.ceil(vw/ps);H=cv.height=Math.ceil(vh/ps);cv.style.width=W*ps+'px';cv.style.height=H*ps+'px';
 bg=document.createElement('canvas');bg.width=W;bg.height=H;bc=bg.getContext('2d');ang=new Float32Array(W*H);const L=place();for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++)ang[i]=Math.atan2(y-L.y-L.h/2,x-W/2)/6.2832+1;burst.t=-1};
// the laptop, and the tip card below it when there is room. On upright screens the last two models stand on the card
let rows=[0,0]; // width it was counted for, most lines any tip needs: the card keeps its height when the tip changes
const place=()=>{const w=Math.min(W-28,Math.max(136,Math.round(H*.62)),190)&~1,h=Math.max(76,Math.round(w*.58)),up=Math.min(58,Math.max(30,H*.2)),tall=H>W*1.25,tw=Math.min(W-20,tall?186:300),wide=Math.floor((tw-16)/6);if(rows[0]!==wide)rows=[wide,Math.max(...TIPS.map(q=>wrap(q,wide).length))];const lines=wrap(TIPS[tipN],wide),th=rows[1]*10+(tall?18:13),free=H-h-33-up-th,tip=free>=8?{w:Math.max(...lines.map(l=>l.length))*6+17,h:th,lines}:null,on=!!tip&&tall&&free>=70,
  y=tip?Math.round(up+(on?(free-62)*.42:Math.max(-6,(free-14)*.5))):Math.max(up-6,Math.round((H-h-30-up)/2+up));
  if(tip){const b=y+h+33;tip.x=Math.round((W-tip.w)/2);tip.y=Math.round(on?Math.min(H-th-12,b+58+(H-b-58-th)*.35):b+(H-b-th)*.5)}return{x:Math.round((W-w)/2),y,w,h,tip,on}};
// slowly turning rays, the same yellow as the title
const burst=t=>{const k=still?0:Math.floor(t*12);if(burst.t!==k){burst.t=k;const im=bc.createImageData(W,H),d=new Uint32Array(im.data.buffer),r=k*.0011;for(let i=0;i<d.length;i++)d[i]=((ang[i]+r)*16)%1<.5?0xff38d3ff:0xff1ac2ff;bc.putImageData(im,0,0)}c.drawImage(bg,0,0)};
const SPOT=[[0,1],[-.33,.86],[.33,.86],[-.78,0],[.78,0]];
const back=k=>1+2.7*(k-1)**3+1.7*(k-1)**2;
function models(t,L,front){if(!window.G?.drawMon)return;const s=Math.min(78,L.w*.42),order=[3,4,1,2,0];
 for(const i of order){const m=cast[i];if(!m||!!front!==(L.on&&i>2))continue;let[sx,up]=SPOT[i],lift=0;if(front){const k=still?1:Math.min(1,(t-m.t)/.34),x=W/2+(i===3?-1:1)*Math.min(L.tip.w*.34,W*.32),hop=still||k<1?0:Math.abs(Math.sin(t*3.2+i))*4;G.drawMon(c,m.sp,x,L.tip.y+4-hop,s*.86*Math.max(.05,back(k)),{t:still?0:t+i,sticker:true,flip:i===3});continue}if(!up&&W<L.w*1.9){sx=sx<0?-.17:.17;up=.86;lift=s*.5} // narrow screens: a second row, not the sides
  let x=W/2+sx*L.w,y=up?L.y+s*(.62-.18*up)-lift:L.y+L.h+20;
  const k=still?1:Math.min(1,(t-m.t)/.34),hop=still||k<1?0:Math.abs(Math.sin(t*3.2+i*1.3))*3;y+=(1-back(Math.max(0,k)))*(up?s*.8:26);
  if(!up){c.fillStyle='#4a30b8';c.beginPath();c.ellipse(Math.round(x),Math.round(y+2),s*.36*k,s*.09*k,0,0,7);c.fill()}
  c.save();if(up){c.beginPath();c.rect(0,0,W,L.y+4);c.clip()}else if(k<1){c.beginPath();c.rect(0,0,W,L.y+L.h+24);c.clip()}G.drawMon(c,m.sp,x,y-hop,s,{t:still?0:t+i,sticker:true});c.restore()}}
function laptop(t,L){const{x,y,w,h}=L;
 box(x-3,y-3,w+6,h+8,3,INK);box(x,y,w,h+4,2,'#d9ccff');rect(x+2,y,w-4,2,'#ffffff');rect(x+5,y+5,w-10,h-9,INK);
 screen(t,L);
 // keyboard deck, three widening strips
 const by=y+h+2,cols=15,busy=failed?-1:Math.floor(t*11);
 for(let r=0;r<4;r++){const g=4+r*3,yy=by+r*7;rect(x-g-3,yy,w+g*2+6,7,INK);rect(x-g,yy,w+g*2,7,r===3?'#9d86f0':'#d9ccff')}
 rect(x-3,by-1,w+6,2,INK);
 for(let r=0;r<3;r++){const g=2+r*3,kw=(w+g*2-6)/cols;for(let i=0;i<cols;i++){const on=!still&&p<.995&&((busy*7+3)%45===r*cols+i||(busy*13+8)%45===r*cols+i);rect(x-g+3+i*kw,by+2+r*7+(on?1:0),kw-2,4,on?'#ffd338':'#ff4b7d')}}
 rect(x-16,by+28,w+32,3,INK);rect(W/2-10,by+21,20,3,INK)}
function screen(t,L){const{x,y,w,h}=L,cx=Math.round(W/2),big=w>=150?2:1,lh=big*10;
 let yy=y+Math.round((h-9-(lh*2+24))/2)+5;
 const word=(s,yy,col,dx)=>text(s,cx-Math.round((s.length*6-1)*big/2)+dx,yy,big,col,big>1?1:0);
 word('Promptling',yy,'#ffffff',0);word('Quest',yy+lh,'#ff4b7d',big*8);yy+=lh*2+4;
 const full='> '+label,s=full.slice(0,2+Math.floor(typed)),lx=x+13,bw=w-26;
 text(s,lx,yy,1,failed?'#ff9bd6':'#7ef0b0');if(Math.floor(t*2.5)%2||typed<label.length)rect(lx+s.length*6,yy,4,7,'#ffd338');
 yy+=12;const n=Math.floor((bw+1)/6);
 for(let i=0;i<n;i++){const k=(i+1)/n<=p+.001,edge=!k&&i/n<p;rect(lx+i*6,yy,5,8,k?'#ffd338':edge?(Math.floor(t*8)%2?'#ff4b7d':'#7a4dff'):'#4a30b8');if(k){rect(lx+i*6,yy,5,2,'#ffffff');rect(lx+i*6,yy+6,5,2,'#ffb700')}}
}
// bits on their way into the laptop: from the edges, or from where you tapped. They end behind the lid
let bits=[],nextBit=0;
const toss=(x,y,t)=>bits.push({x,y,t,d:.7+Math.random()*.5,c:['#ff4b7d','#1fb6dc','#7a4dff','#4fd37f','#ffffff'][bits.length*7%5|0],g:'01>%'[Math.random()*6|0],b:(Math.random()-.5)*60});
function flow(t,L){if(still||failed)return;if(phase==='load'&&p<.99&&t>nextBit){nextBit=t+.13-.07*p;const e=Math.random()*3|0;toss(e?(e>1?W+6:-6):Math.random()*W,e?Math.random()*L.y:-8,t)}
 bits=bits.filter(b=>t-b.t<b.d);const cx=W/2,cy=L.y+16;for(const b of bits){const k=(t-b.t)/b.d,e=k*k,x=Math.round(b.x+(cx-b.x)*e+Math.sin(k*3.14)*b.b*.4),y=Math.round(b.y+(cy-b.y)*e-Math.sin(k*3.14)*18);if(b.g){for(const[i,j]of[[-1,0],[1,0],[0,-1],[0,1]])text(b.g,x+i,y+j,1,INK);text(b.g,x,y,1,b.c)}else{const z=k<.6?5:4;rect(x-1,y-1,z+2,z+2,INK);rect(x,y,z,z,b.c)}}}
function card(t,L){const q=L.tip;if(!q)return;box(q.x-3,q.y-1,q.w+6,q.h+6,2,INK);box(q.x-1,q.y+1,q.w+2,q.h,2,'#ffb700');box(q.x-1,q.y+1,q.w+2,q.h-2,2,'#fff6c4');q.lines.forEach((l,i)=>text(l,Math.round(W/2-(l.length*6-1)/2),q.y+(L.on?12:7)+i*10+(rows[1]-q.lines.length)*5,1,INK))}
function draw(t){if(t-tipAt>4.2&&p<.9){tipAt=t;tipN=(tipN+1)%TIPS.length}const L=place();
 if(phase==='fade'){const f=Math.min(1,(t-t0)/.34),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],z=5;for(let y=0;y*z<H;y++)for(let x=0;x*z<W;x++)if((B[(y&3)<<2|x&3]+.5)/16<f)c.clearRect(x*z,y*z,z,z);return}
 c.setTransform(1,0,0,1,0,0);burst(t);const desk=L.y+L.h+4;
 let z=1;if(phase==='zoom'){const k=Math.min(1,(t-t0)/.42);z=1+k**3*(Math.max(W/L.w,H/L.h)*2.2-1);const cx=W/2,cy=L.y+L.h-14;c.setTransform(z,0,0,z,cx-cx*z,cy-cy*z+(H/2-cy)*k**3)}
 rect(-W,desk,W*3,H*2,'#7a4dff');rect(-W,desk,W*3,3,INK);for(let i=0;desk+12+i*i*3+i*9<H;i++)rect(-W,desk+12+i*i*3+i*9,W*3,2,'#6f5df5');
 flow(t,L);models(t,L);laptop(t,L);card(t,L);if(L.on)models(t,L,true);
 if(z>1){c.setTransform(1,0,0,1,0,0);const k=Math.min(1,(t-t0)/.42);c.globalAlpha=k>.72?1:0;rect(0,0,W,H,INK);c.globalAlpha=1}}
function loop(){if(!live)return;const n=performance.now(),dt=Math.min(.1,(n-last)/1000);last=n;p+=Math.min(goal-p,Math.max((goal-p)*dt*(fast?20:9),dt*.12));typed+=dt*46;
 el.setAttribute('aria-valuenow',Math.round(p*100));try{draw(n/1000)}catch(e){console.error(e);if(phase!=='load')stop()}requestAnimationFrame(loop)}
const wait=ms=>new Promise(r=>setTimeout(r,fast?ms*.25:ms)),say=s=>{if(s&&s!==label){label=s;typed=0}},stop=()=>{live=false;el.remove();removeEventListener('resize',size);document.removeEventListener('load',onload,true);document.removeEventListener('error',onerr,true)};
const id=e=>e.target.tagName==='SCRIPT'&&(e.target.src.match(/([\w-]+)\.js(?:$|[?#])/)||[])[1];
const onload=e=>{const s=STEPS[id(e)];if(!s)return;done+=s[1];const nx=STEPS[names[names.indexOf(id(e))+1]];api.set(done/TOTAL*.66,nx?.[0])},onerr=e=>{if(STEPS[id(e)])api.fail()};
document.addEventListener('load',onload,true);document.addEventListener('error',onerr,true);addEventListener('resize',size);
const hurry=e=>{if(failed)return;fast=true;window.G?.audioUnlock?.();if(e.clientX!==undefined)for(let i=0;i<9;i++)toss(e.clientX/ps+(Math.random()-.5)*26,e.clientY/ps+(Math.random()-.5)*26,performance.now()/1000)};el.addEventListener('pointerdown',hurry);addEventListener('keydown',hurry,{once:true});
const never=new Promise(()=>{}); // a failed load stays on this screen
const api={
 set(v,s){if(failed)return;goal=Math.max(goal,Math.min(1,v));say(s)},
 // bring models in one at a time; drawing each one here also warms up its art
 async cast(list){if(failed)await never;for(let i=0;i<Math.min(5,list.length);i++){api.set(.72+i*.045,'Waking up '+list[i][1]);cast[i]={sp:list[i][0],t:performance.now()/1000};await wait(150)}},
 frame:()=>wait(40),
 // reveal() starts the title behind the finished screen
 async finish(reveal){if(failed)await never;api.set(1,'Ready');for(let i=0;i<30&&p<.995;i++)await wait(40);await wait(260);if(still){reveal();return stop()}
  phase='zoom';t0=performance.now()/1000;await new Promise(r=>setTimeout(r,430));phase='fade';el.style.background='none';c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;rect(0,0,W,H,INK);reveal();t0=performance.now()/1000;await new Promise(r=>setTimeout(r,360));stop()},
 fail(){if(failed)return;failed=true;say('Loading stopped');const d=document.createElement('div');d.className='bfail';d.setAttribute('role','alert');d.innerHTML='<p>Part of the game did not download. Check your connection, then reload.</p><button>Reload the game</button>';d.lastChild.onclick=()=>location.reload();el.append(d);d.lastChild.focus()}};
size();loop();return api})();
