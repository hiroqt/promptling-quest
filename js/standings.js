// Standings of the online arena: the three best trainers on a podium, and the list. Reads the server now and then,
// without joining the arena, so somebody who only looks is not counted as a player who is there.
{
const{INK}=G.ui,EVERY=20e3,COL=['#ffd338','#d3e2ff','#ffb37a'],SIDE=['#e0a800','#8ea6ee','#c9713a'],TALL=[.62,.42,.27],AT=[0,-1,1];
let L=null;
const $=s=>L?.querySelector(s),wide=()=>G.W>=700,num=n=>Number(n||0).toLocaleString('en-US'),many=(n,w,p)=>`${n} ${n===1?w:p}`;
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const font=(c,z)=>{c.font=`400 ${z*1.25}px 'Jersey 10',sans-serif`},text=(c,s,x,y,z,w,col)=>{font(c,z);z=Math.min(z,z*w/Math.max(1,c.measureText(s).width));font(c,z);c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y);c.textBaseline='alphabetic'};
// names, clothes and models come from other players' browsers: keep only what this game knows
const clean=(r,i)=>({id:String(r.id),place:r.place|0,name:String(r.name||'Trainer').slice(0,24),pts:r.pts|0,wins:r.wins|0,losses:r.losses|0,sp:has(G.SPECIES,r.sp)?r.sp:null,gold:!!r.gold,wear:i<3?G.cleanWear(r.wear,()=>true):null});
const row=(r,me)=>`<li class="${r.place<=3&&r.place?'p'+r.place:''} ${me?'me':''}"${me?' aria-current="true"':''}><b class="rp${r.place?'':' far'}">${r.place||'500+'}</b><span class="rn"><b>${G.esc(r.name)}${me?' <i>You</i>':''}</b><small>${many(r.wins,'win','wins')}, ${many(r.losses,'loss','losses')}</small></span><b class="rs">${num(r.pts)}<small>points</small></b></li>`;
G.scenes.standings={
 enter(a={}){this.run=(this.run||0)+1;this.from=a.from==='arena'?'arena':'world';this.top=null;this.you=null;this.last='';G.music('center');
  L=G.layer(`<div class="hub rk"><header class="htop"><button class="btn" data-a="back">Back</button><h2>Arena standings</h2></header><section class="panel hpanel"><div class="bscroll scrolly" tabindex="0" aria-label="Standings"></div><div class="bgo"></div></section></div>`);
  L.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||G.busy)return;G.sfx('click');const k=b.dataset.a;if(k==='back')this.esc();else if(k==='arena')G.go('arena');else if(k==='retry')this.load(true)});
  this.seen=()=>{if(!document.hidden&&this.top)this.load()};document.addEventListener('visibilitychange',this.seen);this.iv=setInterval(()=>{if(!document.hidden&&this.top)this.load()},EVERY);
  this.load(true);$('[data-a=back]').focus({preventScroll:true})},
 exit(){clearInterval(this.iv);document.removeEventListener('visibilitychange',this.seen);this.run++;L=null},
 esc(){if(!G.busy)G.go(this.from,this.from==='world'?{from:'standings'}:{})},
 // loud = nothing is on the screen yet, so waiting and failing are shown. Later a failed look keeps the old list
 async load(loud){const run=this.run;if(this.wait)return;if(loud){if(!G.net?.ready)return this.body('<h3>The arena is closed</h3><p>Online battles are not switched on for this copy of the game.</p>');this.body('<h3>Reading the standings</h3><p>One moment.</p>')}
  this.wait=true;let v,err;try{v=await G.net.standings()}catch(e){err=e}this.wait=false;if(this.run!==run){if(L&&!this.top)this.load(true);return}
  if(err){if(loud)this.body(`<h3>No connection</h3><p role="alert">${G.esc(err.message)}</p>`,'<button class="btn hot" data-a="retry">Try again</button>');return}
  this.top=(Array.isArray(v?.top)?v.top:[]).slice(0,50).map(clean);this.you=v?.you?clean(v.you,9):null;this.list()},
 body(h,go=''){const b=$('.bscroll');if(!b)return;b.innerHTML=h;$('.bgo').innerHTML=go;$('.bgo').hidden=!go;$('.hpanel').classList.toggle('short',!b.querySelector('.rl'))},
 list(){const T=this.top,y=this.you,s=JSON.stringify([T,y]);if(!L||s===this.last)return;this.last=s;const old=$('.bscroll').scrollTop,go='<button class="btn hot" data-a="arena">Go to the arena</button>';
  if(!T.length)this.body('<h3>First place is free</h3><p>Nobody has finished a Find match battle yet. Win one and you lead the board.</p>',go);
  else this.body(`<ol class="rl">${T.map(r=>row(r,r.id===y?.id)).join('')}</ol><p class="rule">Everyone starts with 1,000 points. A win takes points from the other trainer, and more if they stand higher. New trainers are worth less for their first battles. Only three battles a day against the same trainer count, and a win in the first turns by giving up brings nothing. Friend rooms do not count.</p>`,`${!y?'<p class="rme">You are not on the board yet. Finish one Find match battle to join it.</p>':T.some(r=>r.id===y.id)?'':`<ol class="rl own">${row(y,true)}</ol>`}${go}`);
  $('.bscroll').scrollTop=old},
 update(){if(L&&G.input.hit('b'))this.esc()},
 draw(c){const W=G.W,H=G.H,z=G.scale,up=wide(),r=$('.hpanel')?.getBoundingClientRect(),head=($('.htop')?.offsetHeight||40)/z+14,fw=up&&r?r.left/z:W,base=(up||!r?H-16:r.top/z)-26,T=this.top||[],avail=base-head,s=Math.min(avail/1.78,fw*.94/2.94,190),bw=s*.98,cx=fw/2;
  G.scenes.arena.hall(c,{mb:base,s},true);
  // one lamp on first place
  if(T.length){const y=base-s*TALL[0];c.globalAlpha=.2;c.fillStyle='#fff6d8';c.beginPath();c.moveTo(cx-12,-10);c.lineTo(cx+12,-10);c.lineTo(cx+bw*.62,y);c.lineTo(cx-bw*.62,y);c.fill();c.globalAlpha=1}
  for(const i of[2,1,0]){const x=cx+AT[i]*bw,h=s*TALL[i],y=base-h,q=T[i];c.fillStyle='rgba(31,17,71,.25)';c.fillRect(x-bw/2-4,base+4,bw+8,8);c.fillStyle=INK;c.fillRect(x-bw/2-3,y-5,bw+6,h+10);c.fillStyle=SIDE[i];c.fillRect(x-bw/2+2,y,bw-4,h);c.fillStyle=COL[i];c.fillRect(x-bw/2+2,y,bw-4,Math.min(12,h*.3));
   text(c,String(q?.place||i+1),x,y+h*.5+7,Math.min(s*.27,h*.62),bw*.6,'#fff');
   if(!q)continue;const Y=y+3;G.drawHero(c,x-(q.sp?bw*.17:0),Y-4,s*.86,{t:G.t+i*.9,dir:'down',pose:i?undefined:'cheer',fit:q.wear});if(q.sp)G.drawMon(c,q.sp,x+bw*.24,Y+3,s*.5,{t:G.t+i*.7,flip:false,gold:q.gold,stage:3,pose:'idle'})}},
};
}
