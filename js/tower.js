// Benchmark Tower: an endless climb. HP carries over from floor to floor, and every fifth floor pays a prize the first time.
{
const INK='#1f1147';
const clampLv=v=>Math.min(50,Math.max(1,Math.round(v)));
const POOL=[[6,[1]],[12,[1,2]],[20,[2]],[28,[2,3]],[38,[3,4]],[60,[3,4,5]],[1e9,[4,5,6]]];
const byRank=r=>Object.keys(G.SPECIES).filter(s=>!G.RARE.includes(s)&&r.includes(G.EFFORT[G.SPECIES[s].effort].rank));
// floor -> how hard it is. Level climbs to 50 on floor 40; after that every floor adds 4% to all stats, without end
G.towerFloor=f=>{const boss=f%10===0,over=Math.max(0,f-40);return{boss,lvl:clampLv(3+f*1.18),n:boss?1:1+(f>=5)+(f>=22),ver:f>=36?3:f>=24?2:f>=12?1:0,gene:over*.04,hpx:boss?1.7:.72+Math.min(.28,f*.007),pool:boss?[Math.min(f>60?6:5,2+Math.ceil(f/20))]:POOL.find(q=>f<=q[0])[1]}};
G.towerTeam=f=>{const d=G.towerFloor(f),bag=byRank(d.pool),team=[];while(team.length<d.n){const sp=G.pick(bag);if(bag.length>d.n&&team.some(m=>m.sp===sp))continue;const m=G.makeMon(sp,d.lvl,d.ver);m.hpx=d.hpx;if(d.gene)m.gene=d.gene;m.hp=G.stats(m).hp;team.push(m)}return team};
const PRIZE={5:{credits:80,items:{patch:3}},10:{credits:150,items:{seed:1,ctxL:2}},15:{tokens:1200,items:{x2catch:2}},20:{credits:350,items:{ctxM:2,patch:5}},25:{gold:['kimi',30,2]},30:{credits:600,items:{seed:3}},35:{tokens:6000,items:{ctxM:4}},40:{credits:1000,items:{x2xp:3,x2tok:3}},45:{tokens:12000,items:{seed:4}},50:{gold:['opus',50,3]}};
G.towerPrize=f=>f%5?null:PRIZE[f]||(f%25?{credits:500,tokens:5000,items:{patch:5}}:{gold:[G.STARTERS[(f/25)%3],50,3]});
const prizeText=p=>p.gold?`a golden ${G.SPECIES[p.gold[0]].name}, level ${p.gold[1]}`:G.rewardList(p).join(', ');
const nextPrize=f=>Math.ceil(f/5)*5;
const fullParty=()=>G.party().forEach(m=>m.hp=G.stats(m).hp);
let L;
G.scenes.tower={
 enter(a={}){const T=G.S.tower;G.music('center');this.msg='';this.won=null;this.y=T.run?T.run.f:1;this.pan=this.y;
  if(a.result==='win'){const f=T.run.f,p=f>T.best?G.towerPrize(f):null;T.best=Math.max(T.best,f);T.run.f=f+1;this.msg=`Floor ${f} cleared`;this.y=f+1;if(p){this.won={f,p};if(p.gold){const m=G.makeMon(...p.gold);m.gold=1;G.addMon(m)}else G.give(p)}G.sideNotice();G.save()}
  else if(a.result){const f=a.floor||1;T.run=null;G.healAll();this.msg=`The climb ended on floor ${f}. Everyone is repaired`;this.y=f;G.save()}
  L=G.layer('<div class="hub tower"><header class="htop"><button class="btn" data-a="back">Back</button><h2>Benchmark Tower</h2><div class="hch"></div></header><div class="panel hpanel"><div class="bscroll scrolly"></div><div class="bgo"></div></div></div>');
  L.onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||G.busy)return;const S=G.S,d=b.dataset.a,v=+b.dataset.v;G.sfx('click');
   if(d==='back')return this.quit();if(d==='start'){fullParty();T.run={f:v};this.msg='';this.y=v;G.save();return this.climb()}if(d==='climb')return this.climb();if(d==='stop')return this.quit();
   if(d==='lead'){const p=S.party,k=p.indexOf(v);if(k>0){p.splice(k,1);p.unshift(v);G.save()}this.render()}};
  this.render();if(this.won)this.party()},
 // back or leave: during a climb this ends it, so ask first
 async quit(){const T=G.S.tower;if(T.run){if(!await G.modal(`<h2>Leave the tower?</h2><p>Your climb ends here and everyone is repaired. You keep every prize. Best floor: ${T.best}.</p>`,[['Keep climbing',0,'hot'],['Leave',1]]))return;T.run=null;G.healAll();G.save()}G.go('world',{from:'tower'})},
 climb(){const f=G.S.tower.run.f,d=G.towerFloor(f);G.sfx('encounter');G.go('battle',{kind:'tower',floor:f,big:d.boss,team:G.towerTeam(f),zone:'tower'})},
 async party(){const{f,p}=this.won;while(G.busy)await G.wait(.1);if(G.scene!==this)return;G.sfx('mission');G.fx.emit({x:G.W/2,y:G.H*.3,n:80,spd:420,life:1.6,size:7,shape:'square',grav:420,colors:['#ffb700','#ffd338','#fff','#7a4dff']});
  await G.modal(`<h2>Floor ${f} prize</h2><p>You won ${prizeText(p)}.${p.gold?` ${G.S.party.includes(G.S.mons.at(-1).uid)?'It is in your party now.':'It waits in storage.'}`:''}</p>`,[['Nice',1,'hot']])},
 render(){if(!L?.querySelector('.tower'))return;const S=G.S,T=S.tower,run=T.run,f=run?.f||1,d=G.towerFloor(f),np=nextPrize(Math.max(f,T.best+1)),P=G.party(),alive=P.some(m=>m.hp>0),ck=Math.floor(T.best/10)*10+1;
  L.querySelector('.hch').innerHTML=`<span class="chip" style="background:var(--sun)">Best floor ${T.best}</span>`;
  const row=m=>{const h=G.stats(m).hp,k=Math.max(0,m.hp)/h;return`<button class="mcard ${m===P[0]?'on':''}" data-a="lead" data-v="${m.uid}" aria-pressed="${m===P[0]}"><span data-tm="${m.uid}"></span><b>${G.nameOf(m)}</b><small>Lv ${m.lvl}</small><div class="bar"><i style="width:${k*100}%;background:${k>.5?'var(--low)':k>.2?'var(--sun)':'var(--hot)'}"></i></div></button>`};
  L.querySelector('.bscroll').innerHTML=`${this.msg?`<h3>${this.msg}</h3>`:''}${run?`<div class="bsum"><h3>Floor ${f}${d.boss?', boss floor':''}</h3><p>${d.n} model${d.n>1?'s':''} at level ${d.lvl}${d.gene?`, stats +${Math.round(d.gene*100)}%`:''}.</p></div>`:`<p>Each floor brings a harder team, and nobody repairs you in between. Bag items still work. If you lose, you keep every prize.</p>`}
   <p><b>Next prize, floor ${np}:</b> ${prizeText(G.towerPrize(np))}.</p><h3>Tap a model to put it in front</h3><div class="mstrip">${P.map(row).join('')}</div>`;
  L.querySelector('.bgo').innerHTML=run?`<button class="btn hot" data-a="climb" ${alive?'':'disabled'}>Fight floor ${f}</button><button class="btn" data-a="stop">Leave the tower</button>`:`<button class="btn hot" data-a="start" data-v="1">Start at floor 1</button>${ck>1?`<button class="btn sun" data-a="start" data-v="${ck}">Start at floor ${ck}</button>`:''}`;
  L.querySelectorAll('[data-tm]').forEach(e=>{const m=G.mon(+e.dataset.tm);e.append(G.monCanvas(m.sp,54,{stage:m.ver,gold:m.gold,...G.look(m),pose:m.hp>0?'idle':'faint'}))})},
 refresh(){this.render()},
 exit(){L=null},
 update(dt){if(G.input.hit('b')&&!G.busy)this.quit();this.pan+=(this.y-this.pan)*(1-Math.exp(-2.6*dt))},
 // the tower seen from outside, scrolled to the floor you are on
 draw(c){const W=G.W,H=G.H,t=G.t,wide=W*G.scale>=820,w=wide?W-452/G.scale:W,vh=wide?H:H*.46,cx=w/2,FH=Math.min(86,vh*.24),tw=Math.min(250,w*.6),T=G.S.tower,k=G.clamp(this.pan/45,0,1),mix=(a,b)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),rgb=a=>`rgb(${a.join()})`;
  const g=c.createLinearGradient(0,0,0,vh);g.addColorStop(0,rgb(mix([95,208,245],[20,10,54])));g.addColorStop(1,rgb(mix([255,238,194],[122,77,255])));c.fillStyle=g;c.fillRect(0,0,W,H);
  if(k>.35)for(let i=0;i<40;i++){c.globalAlpha=(k-.35)*1.5*(.5+.5*Math.sin(t*2+i));c.fillStyle='#fff';c.fillRect((i*173)%W,(i*97)%vh,3,3)}c.globalAlpha=1;
  for(let i=0;i<8;i++){const y=((i*131+this.pan*FH*.5)%(vh+120))-60,x=((i*217+t*(8+i%3*5))%(W+240))-120;c.fillStyle=`rgba(255,255,255,${.75-.45*k})`;c.fillRect(x,y,110,16);c.fillRect(x+22,y-13,58,15)}
  const base=vh*.62,Y=f=>base-(f-this.pan)*FH; // Y(f) = sill of floor f
  if(Y(1)<vh+80){c.fillStyle='#4fd37f';c.fillRect(0,Y(1)+FH*.52,W,H);c.fillStyle=INK;c.fillRect(0,Y(1)+FH*.52,W,4)}
  const lo=Math.max(1,Math.floor(this.pan-3)),hi=Math.ceil(this.pan+vh/FH);
  for(let f=lo;f<=hi;f++){const y=Y(f)-FH*.48,boss=f%10===0,pz=f%5===0,col=boss?'#ff4b7d':pz?'#ffb700':f%2?'#7a4dff':'#8f79f5',done=f<=T.best,here=Math.round(this.y)===f;
   c.fillStyle=INK;c.fillRect(cx-tw/2-5,y-5,tw+10,FH+5);c.fillStyle=col;c.fillRect(cx-tw/2,y,tw,FH-5);c.fillStyle='rgba(31,17,71,.2)';c.fillRect(cx+tw*.28,y,tw*.22,FH-5);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(cx-tw/2,y,tw,4);
   const ww=tw*.46,wh=FH*.62,wx=cx-ww*.5,wy=y+FH*.16;c.fillStyle=INK;c.fillRect(wx-4,wy-4,ww+8,wh+8);c.fillStyle=here?'#fff3b8':done?'#ffe27a':'#24155c';c.fillRect(wx,wy,ww,wh);
   for(const s of[-1,1])for(let j=0;j<3;j++){c.fillStyle=done||Math.sin(t*3+f*2+j*2+s)>.4?['#4fd37f','#ffd338','#1fb6dc'][j]:'#3b2a8c';c.fillRect(cx+s*tw*.36-6,y+FH*.22+j*FH*.2,12,8)}
   if(here){const p=G.party()[0];if(p)G.drawMon(c,p.sp,cx-ww*.2,wy+wh,wh*.72,{t,flip:true,stage:p.ver,gold:p.gold,...G.look(p)});G.drawHero(c,cx+ww*.2,wy+wh,wh*.92,{t,dir:'down'})}
   c.font="400 24px 'Jersey 15',monospace";c.textAlign='right';c.textBaseline='middle';c.lineWidth=7;c.lineJoin='round';c.strokeStyle=INK;const s=(pz&&!done?'Prize ':'')+f;c.strokeText(s,cx-tw/2-14,y+FH*.45);c.fillStyle=pz&&!done?'#ffd338':'#fff';c.fillText(s,cx-tw/2-14,y+FH*.45);c.textBaseline='alphabetic'}
  if(T.best&&T.best>=lo&&T.best<=hi){const y=Y(T.best)-FH*.48,x=cx+tw/2+5;c.fillStyle=INK;c.fillRect(x,y+8,34,6);c.fillStyle='#ff4b7d';c.beginPath();c.moveTo(x+12,y+14);c.lineTo(x+66+Math.sin(t*4)*4,y+26);c.lineTo(x+12,y+40);c.closePath();c.strokeStyle=INK;c.lineWidth=5;c.stroke();c.fill()}}};
}
