// Map bosses, badges, side missions and the breeding rules. Loaded after core.js.
{
// ================= map bosses =================
// One per map. They scale with your party, join you when they fall, and leave a badge with a permanent perk.
G.BOSSES={
 town:{sp:'qwen',name:'Old Mainframe',lvl:9,ver:0,hpx:1.3,badge:'Root badge',perk:'Training and breeding cost 15% fewer credits.',color:'#7a4dff',
  say:'It was running before the town had a name. It has declined every update since.',win:'The fans slow down. It has decided you are the new admin.',loot:{tokens:350,credits:90,xp:150,items:{patch:3,ctxL:1}}},
 meadow:{sp:'sonnet',name:'Meadow Monarch',lvl:11,ver:0,hpx:1.4,badge:'Bloom badge',perk:'Battles pay 20% more tokens.',color:'#ff62b0',
  say:'The tall grass bows in fourteen neat rows. Something with antlers steps out.',win:'It finishes the couplet and walks over to your side.',loot:{tokens:500,credits:110,xp:220,items:{x2xp:1,ctxL:2}}},
 coast:{sp:'deepseek',name:'Tidal Leviathan',lvl:18,ver:1,hpx:1.45,badge:'Tide badge',perk:'Your models gain 25% more XP from battles.',color:'#1fb6dc',
  say:'The water pulls back a long way. That is never good news.',win:'The tide returns, and it brings a very large new friend.',loot:{tokens:1100,credits:170,xp:420,items:{seed:1,x2tok:1}}},
 canyon:{sp:'think',name:'Canyon Oracle',lvl:28,ver:1,hpx:1.45,badge:'Descent badge',perk:'You start every battle with the ultimate 30% charged.',color:'#ff7a45',
  say:'Three eyes open. It already knows how this ends and is curious how you get there.',win:'It saw this coming. It packed its things yesterday.',loot:{tokens:2200,credits:260,xp:800,items:{seed:1,x2catch:2}}},
 peaks:{sp:'opus',name:'Summit Maestro',lvl:38,ver:2,hpx:1.45,badge:'Attention badge',perk:'Catch chance is 15% higher.',color:'#c8442e',
  say:'The wind stops between two bars. A baton lifts.',win:'It bows to you, the only audience that made it this far.',loot:{tokens:4000,credits:380,xp:1300,items:{seed:2,ctxM:2}}},
 void:{sp:'fable',name:'Keeper of Endings',lvl:46,ver:3,hpx:1.25,badge:'Latent badge',perk:'Your models land critical hits twice as often.',color:'#ffb700',
  say:'A book the size of an island opens to a page with your name on it.',win:'The last line now reads: and it went along with them.',loot:{tokens:8000,credits:700,xp:2600,items:{seed:3,ctxM:4}}},
 isles:{sp:'nemo',name:'The Maintainer',lvl:49,ver:3,hpx:1.35,badge:'Open badge',perk:'Golden models appear twice as often.',color:'#4fd37f',
  say:'A green light blinks on a shell the size of a harbour. It has read every line you ever pushed.',win:'It approves the change, closes the review and walks home with you.',loot:{tokens:12000,credits:900,xp:3200,items:{seed:3,ctxM:4,x2catch:3}}}};
G.badge=z=>!!G.S.flags['beat_lair_'+z];
G.LAIR_REST=5; // battles until a beaten boss returns
G.lairLevel=z=>Math.min(G.CAP,Math.max(G.BOSSES[z].lvl,...G.party().map(m=>m.lvl+1)));
G.lairWait=z=>{const s=G.S,at=s.lair[z];return at===undefined?0:Math.max(0,at+G.LAIR_REST-s.stats.battles)};
G.lairMon=z=>{const b=G.BOSSES[z],m=G.makeMon(b.sp,G.lairLevel(z),b.ver);while(m.ver<3&&m.lvl>=G.VERS[m.ver+1].lvl+6)m.ver++;m.hpx=b.hpx;m.hp=G.stats(m).hp;return m};
G.cut=n=>Math.max(1,Math.round(n*(G.badge('town')?.85:1)));
G.rewardList=r=>[r.tokens&&`${r.tokens} tokens`,r.credits&&`${r.credits} credits`,r.xp&&`${r.xp} trainer XP`,r.laptop&&G.ITEMS['lap'+r.laptop].name,r.mon&&`${G.SPECIES[r.mon[0]].name}, level ${r.mon[1]}`,...Object.entries(r.items||{}).map(([i,n])=>`${n} x ${G.ITEMS[i].name}`)].filter(Boolean);
G.give=(r,k=1)=>{const S=G.S;S.tokens+=Math.round((r.tokens||0)*k);S.credits+=Math.round((r.credits||0)*k);for(const i in r.items||{})S.items[i]=(S.items[i]||0)+r.items[i];if(r.laptop)S.laptop=Math.max(S.laptop,r.laptop);if(r.mon)G.addMon(G.makeMon(...r.mon))};

// ================= side missions =================
// tag = purpose. on = event name; ok(d) decides if it counts. count(S) = progress read from the save instead.
const chests=(S,z)=>Object.keys(S.flags).filter(k=>k.startsWith('chest_'+(z||''))).length,lairs=S=>Object.keys(G.BOSSES).filter(z=>S.flags['beat_lair_'+z]).length;
G.TAGS={explore:['Explore','#8be3a5'],rescue:['Rescue','#ff9bd6'],deliver:['Delivery','#ffd9a3'],research:['Research','#bff0ff'],typing:['Typing','#d9ccff'],challenge:['Challenge','#ffb07a'],hunt:['Boss hunt','#ff8fa8'],breed:['Breeding','#ffd338'],mastery:['Mastery','#a5b8ff'],lab:['Training','#a8f0c6']};
G.SIDE=[
 {id:'chestA',tag:'explore',name:'Buried data',text:'Open the 3 hidden chests in Token Meadow.',n:3,need:0,zone:'meadow',count:S=>chests(S,'meadow'),r:{credits:70,items:{x2tok:1}}},
 {id:'phi',tag:'rescue',name:'Lost checkpoint',text:'A young Phi wandered off in the south of Token Meadow. Find it.',on:'rescue',ok:d=>d.id==='phi',n:1,need:0,zone:'meadow',r:{mon:['phi',12,1],tokens:150}},
 {id:'five',tag:'research',name:'Small but complete',text:'Own all 5 low-effort species.',n:5,need:0,zone:'meadow',count:S=>['haiku','mini','flash','phi','gemma'].filter(i=>S.caught[i]).length,r:{credits:80,items:{x2catch:2}}},
 {id:'typist',tag:'typing',name:'Clean prompt',text:'Catch 3 models with at least 95% typing accuracy.',on:'catch',ok:d=>d.acc>=.95,n:3,need:1,zone:'meadow',r:{laptop:2}},
 {id:'streets',tag:'hunt',name:'Clear the streets',text:'Defeat the map bosses of Bootstrap Town and Token Meadow.',n:2,need:1,zone:'town',count:S=>['town','meadow'].filter(z=>S.flags['beat_lair_'+z]).length,r:{credits:150,items:{seed:1}}},
 {id:'merge',tag:'breed',name:'Merge request',text:'Breed 1 model at the Breeding Center.',on:'breed',n:1,need:1,zone:'town',r:{tokens:300,items:{seed:1}}},
 {id:'fast',tag:'challenge',name:'Low latency',text:'Win 3 battles in 4 turns or fewer.',on:'win',ok:d=>d.turns<=4,n:3,need:2,zone:'meadow',r:{xp:250,items:{x2xp:2}}},
 {id:'parcel',tag:'deliver',name:'Parcel for the coast',text:'Carry Penny\'s parcel to Skipper Vec on Vector Coast.',on:'talk',ok:d=>d.name==='Skipper Vec',n:1,need:3,zone:'coast',who:'Skipper Vec',thanks:'Penny\'s parcel! Dry, too. Take these packs, sailors never run short.',r:{items:{ctxL:4,patch:4}}},
 {id:'jobs',tag:'lab',name:'Fine-tuned',text:'Finish 8 training jobs at the Data Center.',on:'train',n:8,need:3,zone:'town',r:{credits:120,items:{x2train:2}}},
 {id:'purist',tag:'challenge',name:'No extra context',text:'Win 4 battles without using an item or swapping.',on:'win',ok:d=>!d.items&&!d.swaps,n:4,need:4,zone:'coast',r:{items:{ctxM:3}}},
 {id:'coder',tag:'mastery',name:'Code review',text:'Win 5 battles with a Code model in front.',on:'win',ok:d=>d.lead==='code',n:5,need:4,zone:'coast',r:{tokens:900,xp:400}},
 {id:'gptfree',tag:'rescue',name:'Stuck in a local minimum',text:'Something is trapped in the south-west of Gradient Canyon. Pull it out.',on:'rescue',ok:d=>d.id==='gpt',n:1,need:7,zone:'canyon',r:{mon:['gpt',24,1],credits:100}},
 {id:'line',tag:'breed',name:'Strong lineage',text:'Breed a high-effort model or better.',on:'breed',ok:d=>d.rank>=3,n:1,need:5,zone:'town',r:{credits:250,items:{x2train:2}}},
 {id:'letter',tag:'deliver',name:'Letter to the summit',text:'Bring Grad\'s letter to Layer Norm on Transformer Peaks.',on:'talk',ok:d=>d.name==='Layer Norm',n:1,need:10,zone:'peaks',who:'Layer Norm',thanks:'A letter from Grad? They still write by hand. Here, for the climb.',r:{credits:200,items:{seed:2}}},
 {id:'chestAll',tag:'explore',name:'Cartographer',text:'Open 15 hidden chests across all maps.',n:15,need:3,zone:'coast',count:S=>chests(S),r:{mon:['kimi',30,2],tokens:1500}},
 {id:'crowns',tag:'hunt',name:'Six badges',text:'Defeat 6 different map bosses.',n:6,need:7,zone:'void',count:S=>lairs(S),r:{laptop:3,credits:600,xp:2000}},
 {id:'night',tag:'research',name:'Night shift',text:'Catch 2 models after dark. Night comes every ten minutes.',on:'catch',ok:d=>d.night,n:2,need:1,zone:'meadow',r:{tokens:400,items:{x2catch:1}}},
 {id:'shine',tag:'research',name:'Struck gold',text:'Catch a golden model. About 1 wild model in 60 is golden.',n:1,need:1,zone:'meadow',count:S=>Object.keys(S.gold).length,r:{credits:400,items:{seed:2}}},
 {id:'climb',tag:'challenge',name:'Ten floors up',text:'Clear floor 10 of the Benchmark Tower in Bootstrap Town.',n:10,need:2,zone:'town',spot:[2370,532],count:S=>S.tower.best,r:{credits:200,items:{ctxM:2}}},
 {id:'bottle',tag:'deliver',name:'Message in a bottle',text:'Take Skipper Hash\'s bottle to Merge on the Open Source Isles.',on:'talk',ok:d=>d.name==='Merge',n:1,need:15,zone:'isles',who:'Merge',thanks:'A bottle from Hash! It says: please review. It always says that. Here, for the crossing.',r:{credits:350,items:{ctxM:3}}},
 {id:'forks',tag:'research',name:'Fork the trio',text:'Own OLMo, Falcon and Nemotron. Nemotron only comes out at night.',n:3,need:15,zone:'isles',count:S=>['olmo','falcon','nemo'].filter(i=>S.caught[i]).length,r:{credits:600,items:{seed:3}}},
 {id:'cove',tag:'explore',name:'Unlisted assets',text:'Open the 3 hidden chests on the Open Source Isles.',n:3,need:15,zone:'isles',only:'isles',count:S=>chests(S,'isles'),r:{tokens:6000,items:{x2xp:3}}},
 {id:'maxed',tag:'research',name:'Maximum effort',text:'Own the 6 giants: Codex, Grok Heavy, Veo, Behemoth, R1 and Qwen Max.',n:6,need:13,zone:'void',count:S=>['codex','heavy','veo','behemoth','rone','qmax'].filter(i=>S.caught[i]).length,r:{credits:900,items:{seed:3,x2catch:3}}},
 {id:'ultra',tag:'research',name:'Ultra code',text:'Own an ultra code model. Mythos walks the Latent Void at night, once The Singularity has fallen.',n:1,need:15,zone:'void',count:S=>S.caught.mythos?1:0,r:{tokens:15000,credits:1000}}];
G.sideAt=m=>Math.min(m.n,m.count?m.count(G.S):G.S.side[m.id]||0);
G.sideOpen=m=>G.S.mission>=m.need&&!G.S.sideDone[m.id];
G.sideReady=m=>G.sideOpen(m)&&G.sideAt(m)>=m.n;
G.sideEvent=(type,d)=>{for(const m of G.SIDE){if(!G.sideOpen(m)||m.on!==type||(m.ok&&!m.ok(d))||G.sideAt(m)>=m.n)continue;G.S.side[m.id]=(G.S.side[m.id]||0)+1}G.sideNotice()};
G.sideNotice=()=>{const S=G.S;for(const m of G.SIDE)if(G.sideReady(m)&&!S.flags['told_'+m.id]){S.flags['told_'+m.id]=1;G.toast(`"${m.name}" is done. Claim it in your laptop`,'good')}};
G.claimSide=async id=>{const S=G.S,m=G.SIDE.find(x=>x.id===id);if(!m||!G.sideReady(m))return;S.sideDone[id]=1;if(S.track===id)S.track=null;const r={...m.r};if(r.laptop&&S.laptop>=r.laptop){delete r.laptop;r.credits=(r.credits||0)+200}G.give(r);G.save();G.sfx('mission');
 G.fx.emit({x:G.W/2,y:G.H*.3,n:80,spd:420,life:1.6,size:7,shape:'square',grav:420,colors:['#ff4b7d','#ffd338','#1fb6dc','#4fd37f','#7a4dff']});
 await G.modal(`<h2>${m.name}</h2><p>Side mission complete. You received:</p><div class="hch">${G.rewardList(r).map(x=>`<span class="chip" style="background:var(--sun)">${x}</span>`).join('')}</div>${r.mon?`<p>${G.S.party.includes(G.S.mons.at(-1).uid)?'It is in your party now.':'Your party is full, so it waits in storage.'}</p>`:''}`,[['Continue',1,'hot']]);if(r.xp)G.gainTrainerXP(r.xp);G.save()};

// ================= breeding =================
G.ITEMS.seed={name:'Golden seed',cat:'boost',cur:'credits',price:80,color:'#ffd338',desc:'Use at the Breeding Center: +35% chance of a stronger tier.'};
const rankOf=s=>G.EFFORT[G.SPECIES[s].effort].rank;
const COST=[0,40,80,170,320,500,900];
// Everything the center shows comes from here, so the odds on screen are the odds that are rolled.
G.breedPlan=(uids,seed)=>{const P=uids.map(G.mon).filter(Boolean),n=P.length;if(n<2)return null;
 const rk=P.map(m=>rankOf(m.sp)),hi=Math.max(...rk),avg=rk.reduce((a,b)=>a+b)/n,by=new Set(P.map(m=>G.sp(m).by)),types=new Set(P.map(m=>G.sp(m).type)),why=[];
 let up=.3;const add=(v,t)=>{if(!v)return;up+=v;why.push([t,v])};
 add(.12*(n-2),`${n} parents`);if(by.size===1)add(.2,'Same maker');add(-.12*(hi-avg),'Mixed effort');add(.04*Math.max(...P.map(m=>m.ver)),'Upgraded parents');if(seed)add(.35,'Golden seed');
 up=hi>=6?0:hi===5?G.clamp(up*.35,.04,.35):G.clamp(up,.1,.95); // ultra code is the top, and hard to reach
 const dist={},put=(rank,p)=>{if(p<=0)return;const c=Object.keys(G.SPECIES).filter(s=>rankOf(s)===rank&&(!G.RARE.includes(s)||P.some(m=>m.sp===s))),w=c.map(s=>{const q=G.SPECIES[s];return 1+(types.has(q.type)?5:0)+(by.has(q.by)?4:0)}),t=w.reduce((a,b)=>a+b,0);c.forEach((s,i)=>dist[s]=(dist[s]||0)+p*w[i]/t)};
 put(hi,1-up);put(hi+1,up);
 const lvl=Math.max(5,...P.map(m=>m.lvl)),maxV=Math.max(...P.map(m=>m.ver)),train={};for(const k of['hp','atk','def','spd','ctx'])train[k]=Math.floor(Math.max(...P.map(m=>m.train[k]))*.6);
 let ver=Math.max(0,maxV-1);while(ver&&lvl<G.VERS[ver].lvl)ver--;
 const gene=Math.min(.35,Math.round((.04+.04*n+Math.max(...P.map(m=>m.gene||0))*.5)*100)/100),k=Math.max(...P.flatMap(m=>[...G.sp(m).skills,'ult'].map(s=>m.ranks[s]||1)));
 return{P,n,hi,up,why,list:Object.entries(dist).map(([sp,p])=>({sp,p,rank:rankOf(sp)})).sort((a,b)=>b.p-a.p),lvl,ver,train,gene,ultRank:Math.max(1,k-1),cost:G.cut(COST[hi]*(1+.25*(n-2))),time:Math.round((12+hi*6)*(G.badge('dream')?.5:1))}};
G.breedStart=(uids,seed)=>{const S=G.S,p=G.breedPlan(uids,seed&&S.items.seed>0);if(!p||S.egg||S.credits<p.cost)return null;S.credits-=p.cost;if(seed&&S.items.seed>0)S.items.seed--;let r=Math.random(),sp=p.list[0].sp;for(const o of p.list){if((r-=o.p)<=0){sp=o.sp;break}}
 S.egg={sp,lvl:p.lvl,ver:p.ver,gene:p.gene,train:p.train,ult:p.ultRank,hi:p.hi,par:p.P.map(m=>m.sp),start:Date.now(),end:Date.now()+p.time*1000};G.save();return S.egg};
G.breedHatch=()=>{const S=G.S,e=S.egg;if(!e||Date.now()<e.end)return null;const m=G.makeMon(e.sp,e.lvl,e.ver);m.gene=e.gene;m.tag='bred';m.train=e.train;if(e.ult>1)m.ranks.ult=e.ult;m.hp=G.stats(m).hp;S.egg=null;G.addMon(m);G.event('breed',{sp:m.sp,rank:rankOf(m.sp)});G.save();return m};
}
