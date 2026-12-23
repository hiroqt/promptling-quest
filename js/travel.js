// Travel card: shown on the closed laptop lid while the next map is built. Any key or tap skips it.
{
const LOOK={town:['#ffd338','#ff8a5c','#ff4b7d'],meadow:['#1fb6dc','#4fd37f','#2fce8f'],coast:['#8ff0ff','#1fb6dc','#ffe27a'],canyon:['#ffb52b','#ff8a5c','#ff4b7d'],peaks:['#7a4dff','#8ff0ff','#ffffff'],void:['#1f1147','#7a4dff','#4a30b8'],isles:['#8fb4ff','#ff9bd6','#6a7bff']};
const TIPS=['When you type a prompt, accuracy counts more than speed.','The gold diamond on the mini map marks the boss.','A boss comes back after five more battles.','Damage you deal and damage you take both charge the ultimate.','Free moves cost no context. Use one when you run low.','A golden seed raises the chance of a stronger hatch.','Every map hides three chests.','Some models only come out at night.','Golden models are just as strong. They only look better.','A save code moves your game to another device. Find it in the Tips tab.','Nobody repairs you between floors of the Benchmark Tower.','Low effort models are the easiest to catch.','Speed beats Logic, and Logic beats Code.','Code beats Vision, and Vision beats Language.','Track a side mission in your laptop and the arrow will follow it.','Parents with the same maker breed stronger models more often.'];
let at=Math.random()*TIPS.length|0;
G.tripFor=z=>({z,k:0,tip:TIPS[at++%TIPS.length]});
const put=(c,s,x,y,px,fill,o={})=>{c.font=o.big?`700 ${px}px 'Pixelify Sans',sans-serif`:`400 ${px}px 'Jersey 15',monospace`;c.textAlign='center';c.textBaseline='alphabetic';if(o.lw){c.lineWidth=o.lw;c.strokeStyle=G.INK;c.strokeText(s,x,y)}c.fillStyle=fill;c.fillText(s,x,y)};
const lines=(c,s,px,w0)=>{c.font=`400 ${px}px 'Jersey 15',monospace`;const out=[''];for(const w of s.split(' ')){const l=out.length-1;if(c.measureText((out[l]+' '+w).trim()).width>w0)out.push(w);else out[l]=(out[l]+' '+w).trim()}return out};
// the ferry to the isles, drawn over the passengers' feet
const ship=(c,x,y)=>{for(const[g,f]of[[4,G.INK],[0,'#ffd338']]){c.fillStyle=f;c.beginPath();c.moveTo(x-78-g,y-16-g);c.lineTo(x+78+g,y-16-g);c.lineTo(x+54+g,y+18+g);c.lineTo(x-54-g,y+18+g);c.fill()}c.fillStyle='#ff4b7d';c.fillRect(x-68,y-4,136,7)};
// top half of the laptop. y = 0 is the top of the screen, half = the hinge
G.drawTripTop=(c,q,half)=>{const W=G.W,Z=G.ZONES[q.z],[sky,hill,road]=LOOK[q.z],S=G.S,b=half-20,g=b-34,x0=18,wild=Z.wild.map(w=>w[0]),show=wild.length?wild:G.party().map(m=>m.sp),extra=half-270;
 c.fillStyle='#d9ccff';c.fillRect(0,-30,W,half+30);c.fillStyle='#fff';c.fillRect(0,0,W,4);c.fillStyle=G.INK;c.fillRect(x0-5,13,W-x0*2+10,b-8);
 c.save();c.beginPath();c.rect(x0,18,W-x0*2,b-18);c.clip();c.fillStyle=sky;c.fillRect(0,0,W,half);
 c.fillStyle='#ffffff';for(let i=0;i<9;i++){const x=((i*173+q.k*-60*(1+i%3))%(W+80)+W+80)%(W+80)-40,y=36+(i*67)%(Math.max(60,half*.4));if(q.z==='void'||q.z==='peaks')c.fillRect(x,y,i%2?4:6,i%2?4:6);else{c.fillRect(x,y,34,8);c.fillRect(x+8,y-7,16,8)}}
 const hy=x=>g+64-(98+extra*.45)*Math.sqrt(Math.max(0,1-((x-W/2)/(W*.62))**2));
 c.fillStyle=G.INK;c.beginPath();c.moveTo(0,half);for(let x=0;x<=W+8;x+=8)c.lineTo(x,hy(x)-4);c.lineTo(W,half);c.fill();c.fillStyle=hill;c.beginPath();c.moveTo(0,half);for(let x=0;x<=W+8;x+=8)c.lineTo(x,hy(x));c.lineTo(W,half);c.fill();
 const n=show.length,s=Math.min(66+extra*.25,(W-70)/Math.max(n,1)-6),gap=Math.min(s*1.45,(W-60)/Math.max(n,1));
 show.forEach((sp,i)=>{const x=W/2+(i-(n-1)/2)*gap,mine=!wild.length||S.caught[sp],hop=G.reduced?0:Math.abs(Math.sin(G.t*3+i))*5;G.drawMon(c,sp,x,hy(x)+8-hop,s,mine?{t:G.t+i}:{t:0,sil:q.z==='void'?'#4a30b8':G.INK})});
 c.fillStyle=G.INK;c.fillRect(0,g+8,W,4);c.fillStyle=road;c.fillRect(0,g+12,W,60);
 const run=G.reduced?.5:G.lerp(-.06,1.02,q.k),hx=W*run,lead=G.party()[0];sea=q.z==='isles',bob=sea&&!G.reduced?Math.sin(G.t*3)*3:0;if(lead)G.drawMon(c,lead.sp,hx-(sea?40:58),b-6-(sea?22-bob:0),48,{t:G.t*1.6,stage:lead.ver,gold:lead.gold});G.drawHero(c,hx,b-4-(sea?22-bob:0),66,{t:G.t,dir:'right',walk:G.reduced||sea?0:G.t*13,run:!G.reduced&&!sea,pose:'walk'});if(sea)ship(c,hx-16,b-14+bob);c.restore();
 c.font="700 44px 'Pixelify Sans',sans-serif";const ty=64+extra*.45,px=Math.min(44+extra*.03,44*(W-76)/c.measureText(Z.name).width);put(c,Z.name,W/2,ty,px,'#fff',{big:1,lw:12});
 const got=wild.filter(w=>S.caught[w]).length,sub=wild.length?`Level ${Z.lv[0]} to ${Z.lv[1]}. You have caught ${got} of ${wild.length} here.`:'Train, breed, shop and repair';(c.font="400 18px 'Jersey 15',monospace",c.measureText(sub).width>W-80?sub.split(/(?<=\.) /):[sub]).forEach((l,i)=>put(c,l,W/2,ty+25+i*22,18,'#fff',{lw:6}))};
// bottom half: the keys light up as the map loads, with a tip on top. y = 0 is the hinge
G.drawTripBottom=(c,q,half)=>{const W=G.W;keys(c,half,q.k);const w=Math.min(600,W-48),L=lines(c,q.tip,22,w-36),h=30+L.length*26,y=(half-h)/2;
 c.fillStyle=G.INK;c.fillRect(W/2-w/2-4,y,w+8,h);c.fillRect(W/2-w/2,y-4,w,h+8);c.fillStyle='#fff';c.fillRect(W/2-w/2,y,w,h);c.fillStyle='#d9ccff';c.fillRect(W/2-w/2,y+h-6,w,6);L.forEach((s,i)=>put(c,s,W/2,y+30+i*26,22,G.INK))};
const keys=G.drawKeys=(c,half,k=0)=>{const W=G.W,n=Math.ceil(W/58)+1,rows=Math.ceil((half-20)/54);c.fillStyle='#ff4b7d';c.fillRect(0,0,W,half+30);for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const x=i*58-20+j%4*14-14,y=20+j*54,on=k>0&&(i+j*.5)/(n+rows*.5)<k*1.05;c.fillStyle='#c22a5c';c.fillRect(x,y+5,48,42);c.fillStyle=on?'#ffd338':'#ff7fa3';c.fillRect(x,y+(on?4:0),48,42);c.fillStyle=on?'#fff3d1':'#ff9bd6';c.fillRect(x,y+(on?4:0),48,5)}};
}
