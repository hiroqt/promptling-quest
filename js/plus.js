// Everything that grows besides levels: plug-ins, parts, bonds, taught skills, awakening, classes, jobs, mastery stars, family sets,
// outbreaks, the Context Dungeon and the weekly raid. Data and rules only. Screens: grow.js, works.js, deep.js. Looks: flair.js.
// Nothing here counts online: the arena builds its own level 50 models, and those have no uid.
{
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),rank=sp=>G.EFFORT[G.SPECIES[sp].effort].rank,TYPES=['speed','logic','code','vision','language'];
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return(h^h>>>15)>>>0};
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
Object.assign(G,{hash,seeded});

// ================= parts and plug-ins =================
G.PARTS3={chip:['Chip','#14c08a'],cable:['Cable','#25a9f5'],shard:['Shard','#ff62b0']};
// x = what it adds. Fractions unless the text says otherwise. cost = [chips, cables, shards]
const P=(id,name,desc,col,cost,x)=>G.PLUGS[id]={id,name,desc,col,cost,x};
G.PLUGS={};
P('web','Web search','Shows the next enemy move.','#25a9f5',[8,10,0],{see:1});
P('calc','Calculator','Skills never miss.','#ffd338',[12,4,0],{acc:1});
P('mem','Memory','Keeps its ultimate charge from one battle to the next.','#ff62b0',[10,4,6],{mem:1});
P('code','Code runner','Code skills hit 12% harder.','#14c08a',[14,2,0],{t_code:.12});
P('voice','Voice mode','Language skills hit 12% harder.','#ff8a5c',[2,12,2],{t_language:.12});
P('camera','Camera','Vision skills hit 12% harder.','#ff62b0',[2,2,12],{t_vision:.12});
P('solver','Solver','Logic skills hit 12% harder.','#6a6bff',[12,0,4],{t_logic:.12});
P('turbo','Turbo mode','Speed skills hit 12% harder.','#ffb52b',[2,14,0],{t_speed:.12});
P('gpu','Extra GPU','Attack +10%.','#ff4b7d',[10,6,2],{atk:.1});
P('firewall','Firewall','Defence +10%.','#8a5bff',[8,8,0],{def:.1});
P('fan','Cooling fan','Speed +20%.','#8ff0ff',[2,12,2],{spd:.2});
P('battery','Battery pack','HP +10%.','#2fce8f',[4,10,2],{hp:.1});
P('buffer','Long buffer','Context +25%.','#d9ccff',[8,4,4],{ctx:.25});
P('cache','Prompt cache','Skills cost 18% less context.','#7a4dff',[12,2,2],{cost:.18});
P('autosave','Autosave','Repairs 1% HP after every turn.','#4fd37f',[6,4,6],{heal:.01});
P('antiv','Antivirus','Bugs and freezes do nothing.','#5cc8f1',[10,4,2],{immune:1});
P('spark','Spark plug','Ultimates charge 30% faster.','#ff9a3d',[4,10,4],{ult:.3});
P('dice','Temperature dial','Critical hits land 10% more often.','#ff4b5c',[4,4,8],{crit:.1});
P('leech','Data tap','Repairs itself for 8% of the damage it deals.','#b9a8f0',[4,6,8],{leech:.08});
P('tutor','Study notes','This model gains 30% more XP.','#ffe27a',[6,2,6],{learn:.3});

// ================= rare eggs from the workshop =================
G.EGGS={
 clean:{name:'Clean egg',desc:'A high effort model with 15% higher stats.',col:'#8ff0ff',cost:[25,25,25],hi:3,gene:.15},
 heavy:{name:'Heavy egg',desc:'An x-high effort model with 20% higher stats.',col:'#ff4b7d',cost:[45,45,45],hi:4,gene:.2},
 gilt:{name:'Golden egg',desc:'A golden model of medium or high effort.',col:'#ffd338',cost:[40,40,60],hi:0,gene:.1,gold:1},
 giant:{name:'Giant egg',desc:'A max effort model with 25% higher stats.',col:'#ffb700',cost:[80,80,80],hi:5,gene:.25}};
G.canPay=c=>{const p=G.S.parts;return p.chip>=c[0]&&p.cable>=c[1]&&p.shard>=c[2]};
G.payParts=c=>{const p=G.S.parts;p.chip-=c[0];p.cable-=c[1];p.shard-=c[2]};
G.givePart=(k,n)=>{G.S.parts[k]=Math.min(99999,(G.S.parts[k]||0)+n)};
G.givePlug=id=>{G.S.plugs[id]=(G.S.plugs[id]||0)+1};
G.craftEgg=id=>{const S=G.S,e=G.EGGS[id];if(S.egg||!G.canPay(e.cost))return null;G.payParts(e.cost);return G.layEgg(id)};
G.layEgg=id=>{const S=G.S,e=G.EGGS[id];if(S.egg)return null;
 const rk=e.gold?(Math.random()<.5?2:3):e.hi,l=Object.keys(G.SPECIES).filter(s=>rank(s)===rk&&!G.RARE.includes(s)),sp=G.pick(l),lvl=Math.max(10,Math.min(G.CAP,Math.round(S.lvl*1.2)+5));let ver=2;while(ver&&lvl<G.VERS[ver].lvl)ver--;
 S.egg={sp,lvl,ver,gene:e.gene,train:{hp:0,atk:0,def:0,spd:0,ctx:0},ult:1,hi:rk,par:[sp,sp],gold:e.gold?1:0,start:Date.now(),end:Date.now()+45e3};G.save();return S.egg};
const hatch0=G.breedHatch;G.breedHatch=()=>{const g=G.S.egg?.gold,m=hatch0();if(m&&g&&!m.gold){m.gold=1;G.S.gold[m.sp]=(G.S.gold[m.sp]||0)+1;G.save()}return m};

// ================= bond hearts =================
G.BOND=[15,45,100,180,300];
G.BONDTEXT=['Sniffs out an item on the map now and then','Critical hits land 3% more often','Sniffs out items twice as often, and parts too','Starts every battle with 15% ultimate charge','Survives one knockout in every battle'];
G.hearts=m=>{let n=0;while(n<5&&(m.bond||0)>=G.BOND[n])n++;return n};
G.addBond=(m,n)=>{const a=G.hearts(m);m.bond=Math.min(300,Math.round(((m.bond||0)+n*(1+G.bonus('bond')))*10)/10);return G.hearts(m)-a};

// ================= trainer classes =================
// [id, name, key, per rank, ranks, text]. {n} is the value at that rank
const pc=1;
G.CLASS={
 eng:{name:'Engineer',col:'#14c08a',text:'Battles. Your models charge faster and break less.',tree:[
  ['e1','Overdrive','ult',.03,5,'Ultimates charge {n}% faster'],['e2','Tight loops','cost',.02,5,'Skills cost {n}% less context'],['e3','Load balancer','hp',.01,5,'HP +{n}%'],
  ['e4','Hot path','atk',.01,5,'Attack +{n}%'],['e5','Unit tests','acc',.01,5,'Skills hit {n}% more often'],['e6','Fewer hops','spd',.02,5,'Speed +{n}%'],
  ['e7','Error handling','take',.008,5,'Take {n}% less damage'],['e8','Fast builds','train',.06,5,'Training finishes {n}% sooner'],['e9','Spare parts','parts',.08,5,'Find {n}% more parts'],
  ['e10','Warm start','start',20,1,'Start battles with {n}% ultimate charge'],['e11','Load shield','shield',.08,1,'Start battles with a shield of {n}% HP'],['e12','Release day','ultpow',.1,1,'Ultimates hit {n}% harder']]},
 res:{name:'Researcher',col:'#7a4dff',text:'Finding. Rare models, more XP and longer chains.',tree:[
  ['r1','Field notes','rare',.12,5,'Rare models appear {n}% more often'],['r2','Peer review','xp',.05,5,'Models gain {n}% more XP'],['r3','Grant money','tokens',.05,5,'Win {n}% more tokens'],
  ['r4','Spectrometer','gold',.1,5,'Golden models appear {n}% more often'],['r5','Long interviews','bond',.08,5,'Hearts fill {n}% faster'],['r6','Significance','crit',.01,5,'Critical hits land {n}% more often'],
  ['r7','Assistants','gig',.05,5,'Jobs finish {n}% sooner'],['r8','Incubation','egg',.08,5,'Eggs hatch {n}% sooner'],['r9','Long memory','ctx',.03,5,'Context +{n}%'],
  ['r10','Prediction','see',1,1,'All your models see the next enemy move'],['r11','Field camp','chain',1,1,'Every catch counts twice for a chain'],['r12','Endowment','credits',.25,1,'Win {n}% more credits']]},
 art:{name:'Artist',col:'#ff62b0',text:'Catching. Short prompts, more time and big finishes.',tree:[
  ['a1','Short brief','prompt',.06,5,'Prompts are {n}% shorter'],['a2','No deadline','time',.05,5,'{n}% more time to type'],['a3','Good taste','catch',.03,5,'Catch chance +{n}%'],
  ['a4','Big finish','ultpow',.015,5,'Ultimates hit {n}% harder'],['a5','Accent','crit',.01,5,'Critical hits land {n}% more often'],['a6','Thick paint','def',.01,5,'Defence +{n}%'],
  ['a7','Portraits','bond',.08,5,'Hearts fill {n}% faster'],['a8','Warm palette','heal',.0015,5,'Repair {n}% HP after every turn'],['a9','Color theory','t_vision',.03,5,'Vision skills hit {n}% harder'],
  ['a10','Encore','start',20,1,'Start battles with {n}% ultimate charge'],['a11','Masterpiece','ultpow',.1,1,'Ultimates hit {n}% harder'],['a12','Signature','catch',.1,1,'Catch chance +{n}%']]}};
const COUNT=['start','see','chain','immune','save','mem'];
G.perkText=(q,r)=>q[5].replace('{n}',COUNT.includes(q[2])?q[3]*r:Math.round(q[3]*r*1000)/10);
G.CLSNEED=5;G.ROWS=[0,5,15,25];
G.points=()=>Math.max(0,G.S.lvl-1);
G.spent=()=>Object.values(G.S.tree).reduce((a,n)=>a+n,0);
G.canLearn=i=>{const S=G.S,q=G.CLASS[S.cls]?.tree[i];return!!q&&(S.tree[q[0]]||0)<q[4]&&G.spent()>=G.ROWS[i/3|0]&&G.spent()<G.points()};
G.resetCost=()=>200+G.spent()*20;
const treeSum=k=>{const S=G.S,c=G.CLASS[S.cls];if(!c||!S.tree)return 0;let v=0;for(const q of c.tree)if(q[2]===k)v+=q[3]*(S.tree[q[0]]||0);return v};

// ================= family sets =================
const maker=b=>s=>s.by===b,cat=c=>s=>s.cat===c;
G.SETS=[['google','Google','#25a9f5',maker('Google'),'spd',.03,'Speed +3%'],['openai','OpenAI','#14c08a',maker('OpenAI'),'atk',.02,'Attack +2%'],['meta','Meta','#2f6bff',maker('Meta'),'hp',.03,'HP +3%'],
 ['alibaba','Alibaba','#ff8a1f',maker('Alibaba'),'ctx',.05,'Context +5%'],['deepmind','Google DeepMind','#8ff0ff',maker('Google DeepMind'),'crit',.02,'Critical hits land 2% more often'],['anthropic','Anthropic','#ff8a5c',maker('Anthropic'),'def',.03,'Defence +3%'],
 ['chat','Chat models','#ffd338',cat('chat'),'tokens',.08,'Win 8% more tokens'],['code','Code models','#4fd37f',cat('code'),'cost',.03,'Skills cost 3% less context'],['image','Image models','#ff62b0',cat('image'),'catch',.05,'Catch chance +5%'],
 ['video','Video models','#ff4b7d',cat('video'),'ult',.05,'Ultimates charge 5% faster'],['audio','Voice and music models','#8a5bff',cat('audio'),'heal',.005,'Repair 0.5% HP after every turn'],['science','Science models','#18c7b8',cat('science'),'xp',.05,'Models gain 5% more XP']]
 .map(([id,name,col,f,key,v,text])=>({id,name,col,key,v,text,list:Object.keys(G.SPECIES).filter(s=>!G.RARE.includes(s)&&f(G.SPECIES[s]))}));
let setSig='',setDone=[],setS=null;
G.setsDone=()=>{const c=G.S.caught,sig=G.S.mons.length+'|'+Object.keys(c).length;if(sig!==setSig||G.S!==setS){setSig=sig;setS=G.S;setDone=G.SETS.filter(s=>s.list.every(i=>c[i]))}return setDone};
const setSum=k=>{let v=0;for(const s of G.setsDone())if(s.key===k)v+=s.v;return v};

// ================= adding it all up =================
G.runOn=null; // power-ups while a dungeon battle is on
const boon=k=>{let v=0;if(G.runOn)for(const b of G.runOn)v+=G.BOONS[b]?.x?.[k]||0;return v};
G.bonus=k=>treeSum(k)+setSum(k);
G.mod=(m,k)=>{let v=G.bonus(k)+boon(k);if(m.plug)for(const p of m.plug)v+=G.PLUGS[p]?.x[k]||0;return v};
G.REB=.05;
const stats0=G.stats;G.stats=m=>{const o=stats0(m);if(!m.uid||!G.S?.parts)return o;const r=1+(m.reb||0)*G.REB;for(const k in o)o[k]=Math.floor(o[k]*(1+G.mod(m,k))*(k==='ctx'?1:r));return o};
// ---- skills: slot 1 stays, the others can hold a taught skill or the one from a story ----
G.storySkill=m=>G.TALES?.[m.sp]&&(G.S.tales?.[m.sp]||0)>=3?G.TALES[m.sp].skill:null;
G.skillPool=m=>[m.taught?.id,m.uid&&G.storySkill(m)].filter(Boolean);
const skills0=G.skillsOf;G.skillsOf=m=>{const l=skills0(m);if(!m.uid)return l;const cut=1-Math.min(.6,G.mod(m,'cost')),reel=G.badge('reel')?.85:1;
 if(m.alt)for(const i in m.alt)if(l[i]&&i>0){const id=m.alt[i],s=G.SKILLS[id];if(s&&G.skillPool(m).includes(id))l[i]={id,...s,cost:Math.ceil(s.cost*reel),rank:m.ranks[id]||1}}
 if(cut<1)for(const s of l)s.cost=Math.ceil(s.cost*cut);return l};
G.TEACH=150;G.TEACHLVL=20;
G.canTeach=(t,m)=>t.uid!==m.uid&&t.sp!==m.sp&&t.lvl>=m.lvl&&t.lvl>=G.TEACHLVL;
G.teachable=t=>skills0(t).slice(1).map(s=>s.id);
G.teach=(t,m,id,slot)=>{const S=G.S;if(!G.canTeach(t,m)||!G.teachable(t).includes(id)||S.credits<G.TEACH||slot<1||G.sp(m).skills.includes(id))return false;S.credits-=G.TEACH;const old=m.taught?.id;if(old&&m.alt)for(const i in m.alt)if(m.alt[i]===old)delete m.alt[i];m.taught={id,from:t.sp};(m.alt??={})[slot]=id;G.save();return true};
// ---- XP, catching, training, eggs ----
const xp0=G.gainXP;G.gainXP=(m,x)=>xp0(m,m.uid?x*(1+(m.reb||0)*.3+(G.S.parts?G.mod(m,'learn')+G.bonus('xp'):0)):x);
const chance0=G.catchChance;G.catchChance=o=>G.clamp(chance0(o)*(1+G.bonus('catch')),.02,.98);
const plan0=G.breedPlan;G.breedPlan=(...a)=>{const p=plan0(...a);if(p)p.time=Math.max(4,Math.round(p.time*(1-G.bonus('egg'))));return p};
G.promptFor=e=>{const t=G.pick(G.PROMPTS[e]),cut=G.bonus('prompt');if(!cut)return t;const w=t.split(' '),n=t.length*(1-cut);if(w.length<3)return t;let k=w.length,d=1e9;for(let i=2;i<=w.length;i++){const q=Math.abs(w.slice(0,i).join(' ').length-n);if(q<d){d=q;k=i}}if(k===w.length)return t;while(k>2&&/^(a|an|the|by|like|i|to|from|for|of|in|on|with|without|then|and|or|do|my|your|what|if|into|as|it|this|that|is|are|me|short|every)$/i.test(w[k-1].replace(/\W/g,'')))k--;return w.slice(0,k).join(' ').replace(/[\s,;:.-]+$/,'')};

// ================= awakening and retraining =================
G.AWAKE={lvl:100,ver:3,credits:800,parts:[20,20,20]};
G.canAwaken=m=>!m.awake&&m.lvl>=G.AWAKE.lvl&&m.ver>=G.AWAKE.ver&&G.S.credits>=G.AWAKE.credits&&G.canPay(G.AWAKE.parts);
G.awaken=m=>{if(!G.canAwaken(m))return false;G.S.credits-=G.AWAKE.credits;G.payParts(G.AWAKE.parts);m.awake=1;G.save();return true};
G.retrain=m=>{if(m.lvl<G.CAP||(m.reb||0)>=5)return false;m.reb=(m.reb||0)+1;m.lvl=1;m.xp=0;m.hp=G.stats(m).hp;G.save();return true};

// ================= mastery stars =================
// f = one won battle, seen from the model in front
G.STARS={win:['Win 10 battles',10,f=>1],ult:['Land 5 ultimates',5,f=>f.ults,1],boss:['Beat a map boss',1,f=>f.boss],half:['Win at half HP or less',1,f=>f.hp<=.5],clean:['Win 3 battles without items',3,f=>!f.items],
 fast:['Win 3 battles in 4 turns or fewer',3,f=>f.turns<=4],over:['Beat a model 3 levels above it',1,f=>f.foe>=f.lvl+3],night:['Win 3 battles at night',3,f=>f.night],weak:['Win against the type that beats it',1,f=>f.eff<1],
 solo:['Win 5 battles without a swap',5,f=>!f.swaps],full:['Win with full HP',1,f=>f.hp>=1],catch:['Catch 3 models with it in front',3,f=>f.caught],double:['Win a battle against two or more models',1,f=>f.foes>1]};
const POOL=['boss','half','clean','fast','over','night','weak','solo','full','catch','double'],starOf={};
G.starsOf=sp=>starOf[sp]??=sp==='gemma'?['win','ult','boss','half','clean']:['win','ult',...(()=>{const r=seeded(hash(sp)),p=[...POOL];return[0,1,2].map(()=>p.splice(r()*p.length|0,1)[0])})()];
G.starCount=sp=>{const c=G.S.star[sp];return c?G.starsOf(sp).filter((k,i)=>c[i]>=G.STARS[k][1]).length:0};
const TITLES={gemma:'Gem Cutter',haiku:'Syllable Counter',mini:'Pocket Expert',flash:'Fast Hands',phi:'Star Pupil',sonnet:'Fourteen Liner',llama:'Herd Leader',mistral:'Wind Reader',qwen:'Polyglot',deepseek:'Deep Diver',grok:'Hot Taker',pro:'Second Opinion',gpt:'Tool Caller',kimi:'Night Reader',opus:'Conductor',think:'Third Eye',fable:'Storyteller',suno:'Hit Maker',sora:'Dream Director',midj:'Art Director',codex:'Release Manager',mythos:'Loop Breaker',dalle:'Chair Person',eleven:'Voice Coach',whisper:'Good Listener',alphafold:'Origami Master',alphago:'Move 37',veo:'First Take',nemo:'Render Lord',claude:''};
G.titleOf=sp=>TITLES[sp]||G.SKILLS[G.SPECIES[sp].skills.find(s=>s.startsWith('s_'))||G.SPECIES[sp].skills[1]].name+' Master';

// ================= outbreaks and chains =================
const SLOT=9e5,LIVE=6e5; // every 15 minutes, for 10 of them
G.outbreak=()=>{const S=G.S,n=Date.now(),slot=Math.floor(n/SLOT),left=(slot*SLOT+LIVE-n)/1000;if(!S?.started||S.mission<2)return null;
 if(S.burst?.slot!==slot){const zs=Object.keys(G.ZONES).filter(z=>G.zoneOpen(z)&&G.ZONES[z].wild?.length),r=seeded(slot);if(!zs.length)return null;const z=zs[Math.max(0,zs.length-1-(r()*r()*zs.length|0))],l=wild0(z).filter(([s])=>!G.RARE.includes(s)&&G.canCatch(s)),any=l.length?l:wild0(z);if(!any.length)return null;S.burst={slot,zone:z,sp:any[r()*any.length|0][0]}}
 return left>0?{...S.burst,left}:null};
const wild0=G.wildNow;
G.wildNow=z=>{let l=wild0(z);if(!l.length||!G.S?.parts)return l;const r=G.bonus('rare');if(r)l=l.map(([s,n])=>[s,Math.round(n*4*(rank(s)>=3?1+r:1))]);const o=G.outbreak();if(o?.zone===z){const t=l.reduce((a,q)=>a+q[1],0);l=[...l.filter(q=>q[0]!==o.sp),[o.sp,Math.ceil(t*1.4)]]}return l};
G.chainGold=n=>1/Math.max(12,60-n*3);
G.goldOdds=sp=>{const S=G.S,b=G.GOLD*(G.badge('isles')?2:1)*(1+G.bonus('gold'));return Math.max(b,S.chain?.sp===sp?G.chainGold(S.chain.n):0)};

// ================= API jobs =================
// min = minutes, r = reward at level 1 (tokens and XP grow with the level of the model)
const J=(id,name,cat,lvl,min,r)=>G.GIGS[id]={id,name,cat,lvl,min,r};
G.GIGS={};
J('manual','Read the manual','chat',1,5,{credits:12});J('bugs','Fix 200 bugs','code',1,10,{tokens:120});J('subs','Write subtitles','audio',1,15,{cable:3});J('cars','Count parked cars','image',1,10,{xp:140});
J('cats','Sort cat photos','image',5,30,{shard:6});J('mail','Answer the angry mail','chat',5,30,{tokens:300});J('trail','Cut a trailer','video',8,45,{cable:7});J('notes','Take meeting notes','audio',8,30,{xp:380});
J('tests','Write the missing tests','code',12,60,{chip:9});J('news','Summarise the news','chat',12,60,{credits:55});J('logo','Draw forty logos','image',15,60,{shard:9});J('map','Predict the weather','science',15,90,{tokens:900});
J('jingle','Compose a jingle','audio',20,90,{credits:75});J('dub','Dub a cartoon','audio',20,120,{cable:14});J('legacy','Rewrite the old payroll','code',30,180,{chip:20});J('film','Render a short film','video',30,180,{shard:18});
J('fold','Fold some proteins','science',40,240,{credits:170});J('book','Write the sequel','chat',40,240,{xp:2600});J('audit','Audit the whole internet','code',55,480,{chip:22,cable:22,shard:22});J('moon','Plan a moon base','science',55,480,{tokens:5200,credits:240});
G.DESKS=[1,1,4,8,14,22]; // trainer level that opens each desk
G.gigOf=uid=>G.S.gigs.find(g=>g?.uid===uid);
G.gigTime=g=>g.min*(1-G.bonus('gig'))*60e3;
G.gigPay=(g,m)=>{const k=G.sp(m).cat===g.cat?1.5:1,o={};for(const i in g.r)o[i]=Math.round(g.r[i]*k*(i==='tokens'||i==='xp'?1+m.lvl/20:1));return o};
G.gigFree=m=>!G.S.party.includes(m.uid)&&!G.gigOf(m.uid)&&!G.S.racks.some(r=>r?.uid===m.uid)&&!G.S.deep.run?.crew.includes(m.uid);
G.gigStart=(id,uid)=>{const S=G.S,g=G.GIGS[id],m=G.mon(uid),i=S.gigs.findIndex((q,i)=>!q&&S.lvl>=G.DESKS[i]);if(!g||!m||i<0||m.lvl<g.lvl||!G.gigFree(m)||S.gigs.some(q=>q?.id===id))return false;const n=Date.now();S.gigs[i]={id,uid,start:n,end:n+G.gigTime(g)};G.save();return true};
G.gigTake=i=>{const S=G.S,q=S.gigs[i],m=q&&G.mon(q.uid);if(!q||Date.now()<q.end)return null;S.gigs[i]=null;if(!m)return{};const r=G.gigPay(G.GIGS[q.id],m);r.m=m;r.ups=G.payout(r,m);G.addBond(m,1);G.save();return r};
// tokens, credits, parts, xp for one model
G.payout=(r,m)=>{const S=G.S;S.tokens+=r.tokens||0;S.credits+=r.credits||0;for(const k in G.PARTS3)if(r[k])G.givePart(k,r[k]);return r.xp&&m?G.gainXP(m,r.xp):0};
G.payText=r=>[r.tokens&&`${r.tokens.toLocaleString()} tokens`,r.credits&&`${r.credits} credits`,r.xp&&`${r.xp.toLocaleString()} XP`,...Object.keys(G.PARTS3).map(k=>r[k]&&`${r[k]} ${G.PARTS3[k][0].toLowerCase()}${r[k]>1?'s':''}`)].filter(Boolean);
G.gigsReady=()=>G.S.gigs.filter(g=>g&&Date.now()>=g.end).length;

// ================= Context Dungeon =================
// c = 1 common, 2 rare. x adds up like a plug-in, now = happens at once
const B=(id,name,desc,c,x,now)=>G.BOONS[id]={id,name,desc,c,x,now};
G.BOONS={};
B('hot','Hot start','Start with half an ultimate.',1,{start:50});B('echo','Echo','The first hit of a battle lands twice as hard.',1,{echo:1});B('backup','Backup','One model gets back up, once per run.',2,{back:1});
B('p_atk','Bigger weights','Attack +15%.',1,{atk:.15});B('p_def','Guard rails','Defence +15%.',1,{def:.15});B('p_spd','Low latency','Speed +20%.',1,{spd:.2});B('p_hp','More layers','HP +15%.',1,{hp:.15});B('p_ctx','Long window','Context +30%.',1,{ctx:.3});
B('q_atk','Mixture of experts','Attack +28%.',2,{atk:.28});B('q_hp','Deep stack','HP +28%.',2,{hp:.28});B('q_all','Fresh checkpoint','Attack, defence and speed +12%.',2,{atk:.12,def:.12,spd:.12});
B('t_code','Linter','Code skills hit 30% harder.',1,{t_code:.3});B('t_logic','Scratchpad','Logic skills hit 30% harder.',1,{t_logic:.3});B('t_speed','Speculative decoding','Speed skills hit 30% harder.',1,{t_speed:.3});B('t_vision','High resolution','Vision skills hit 30% harder.',1,{t_vision:.3});B('t_language','Big vocabulary','Language skills hit 30% harder.',1,{t_language:.3});
B('cost','Token diet','Skills cost 25% less context.',1,{cost:.25});B('regen','Trickle charge','6 more context every turn.',1,{regen:6});B('ult','Fast fuse','Ultimates charge 30% faster.',1,{ult:.3});B('ultp','Grand finale','Ultimates hit 30% harder.',2,{ultpow:.3});
B('crit','High temperature','Critical hits land 12% more often.',1,{crit:.12});B('acc','Grounding','Skills never miss.',1,{acc:1});B('heal','Self repair','Repair 3% HP after every turn.',1,{heal:.03});B('heal2','Rolling update','Repair 5% HP after every turn.',2,{heal:.05});
B('leech','Distillation','Repair 15% of the damage you deal.',2,{leech:.15});B('take','Quantised armour','Take 12% less damage.',1,{take:.12});B('take2','Air gap','Take 20% less damage.',2,{take:.2});B('shield','Cold wallet','Start battles with a shield of 20% HP.',1,{shield:.2});
B('immune','Sandbox','Bugs and freezes do nothing.',1,{immune:1});B('see','Crystal log','Shows the next enemy move.',1,{see:1});B('save','Redundancy','Every model survives one knockout per battle.',2,{save:1});B('glass','Overfit','Attack +40%, but HP -15%.',2,{atk:.4,hp:-.15});
B('slow','Careful reader','Defence +30%, but speed -15%.',1,{def:.3,spd:-.15});B('greed','Affiliate link','60% more loot in this run.',1,{loot:.6});B('n_heal','Hotfix','Repairs everyone by 40% now.',1,{},{heal:.4});B('n_full','Rollback','Repairs everyone completely, fallen models too.',2,{},{heal:1,up:1});
B('n_up','Restart','Brings fallen models back at half HP.',1,{},{up:.5});B('n_tok','Refund','A pile of tokens now.',1,{},{tokens:1});B('n_part','Junk drawer','A handful of parts now.',1,{},{parts:1});B('n_cred','Free trial','Credits now.',1,{},{credits:1});
B('combo','Chain of tools','Attack +10%, ultimates charge 15% faster.',1,{atk:.1,ult:.15});B('zen','Clear cache','Context +15%, skills cost 12% less.',1,{ctx:.15,cost:.12});
G.DEEPCOLS=9;G.DEEPTOP=9;
// a path of 9 steps: rooms per step and which rooms connect
G.deepMap=seed=>{const r=seeded(seed),cols=[];for(let i=0;i<G.DEEPCOLS;i++){const n=i===G.DEEPCOLS-1?1:i===0?2:2+(r()*2|0);cols.push(Array.from({length:n},(_,j)=>{const q=r();return{c:i,r:j,n,k:i===G.DEEPCOLS-1?'boss':i===0?'fight':i===G.DEEPCOLS-2?'rest':i===4&&j===0?'chest':q<.5?'fight':q<.66&&i>1?'elite':q<.86?'event':q<.94?'chest':'rest',to:[]}}))}
 for(let i=0;i<cols.length-1;i++){const a=cols[i],b=cols[i+1];a.forEach((q,j)=>{const t=Math.round(a.length>1?j*(b.length-1)/(a.length-1):r()*(b.length-1));q.to.push(t);if(r()<.45){const u=t+(r()<.5?1:-1);if(u>=0&&u<b.length)q.to.push(u)}});if(a.length===1)b.forEach((_,j)=>a[0].to.includes(j)||a[0].to.push(j));b.forEach((_,j)=>{if(!a.some(q=>q.to.includes(j)))a[Math.min(a.length-1,Math.round(j*(a.length-1)/Math.max(1,b.length-1)))].to.push(j)})}
 return cols};
G.deepNext=run=>{const m=G.deepMap(run.seed);return run.at?m[run.at[0]][run.at[1]].to.map(j=>m[run.at[0]+1][j]):m[0]};
G.offer=run=>{const l=Object.values(G.BOONS).filter(b=>!run.boons.includes(b.id)&&!(b.id==='n_up'&&!run.crew.some(u=>run.hp[u]<=0))),o=[];while(o.length<3&&l.length){const w=l.map(b=>b.c===1?3:1),t=w.reduce((a,n)=>a+n,0);let q=Math.random()*t,i=0;while((q-=w[i])>0)i++;o.push(l.splice(i,1)[0].id)}return o};

// ================= weekly raid =================
// 12 turns a try. The damage stays until Monday
const RD=(sp,name,say,fit,trick,x)=>({sp,name,say,fit,trick,x});
G.RAIDS=[RD('behemoth','Behemoth','The ground shakes twice: once for each foot.','crown','Hits 15% harder',{hit:1.15}),RD('heavy','Grok Heavy','It brought the whole launch pad.','viking','Moves first',{spd:2}),
 RD('veo','Veo the Director','Quiet on set. You are the stunt.','stars','Repairs 1% HP every turn',{heal:.01}),RD('nemo','Nemotron Prime','Every light in the hall turns green.','laurel','Starts with a shield',{shield:.12}),
 RD('rone','R1 the Reasoner','It has thought about you for a very long time.','wizard','Ultimates charge twice as fast',{ult:2}),RD('qmax','Qwen Max','The bell rings. Nobody touched it.','medal','Takes 15% less damage',{take:.15}),
 RD('codex','Codex the Shipper','It already wrote your loss to the changelog.','pirate','Never misses',{acc:1}),RD('think','The Third Eye','It blinks. All three eyes are on you.','halo','Bugs and freezes do nothing',{immune:true})];
G.WEEK=6048e5;G.week=(n=Date.now())=>Math.floor((n-3456e5)/G.WEEK); // Mondays
G.RAIDTURNS=12;G.RAIDHP=5;
G.raid=()=>{const S=G.S,w=G.week();if(S.raid.week!==w){const l=S.mons.map(m=>m.lvl).sort((a,b)=>b-a).slice(0,4);S.raid={week:w,lvl:G.clamp(Math.round(l.reduce((a,n)=>a+n,0)/l.length)+4,8,G.CAP),bar:0,dmg:0,tries:0,wins:S.raid.wins||0}}const b=G.RAIDS[((w%8)+8)%8];return{...b,...S.raid,ends:(w+1)*G.WEEK+3456e5}};
G.raidMon=()=>{const r=G.raid(),L=r.lvl,m=G.makeMon(r.sp,L,L>=52?3:L>=34?2:L>=18?1:0);m.hpx=G.RAIDHP;m.big=G.RAIDHP;m.gene=.05*r.bar;m.hp=Math.max(1,G.stats(m).hp-r.dmg);return m};
G.raidPrize=(r,bar)=>bar===0?{tokens:300+r.lvl*40,chip:8,cable:8,shard:8}:bar===1?{credits:80+r.lvl*2,plug:1}:{tokens:800+r.lvl*80,credits:150+r.lvl*3,chip:15,cable:15,shard:15,fit:r.fit};

// ================= inside a battle =================
// what one of your models brings along. Never called online
G.edge=m=>{const q=k=>G.mod(m,k),h=G.hearts(m),pow={};for(const t of TYPES)pow[t]=q('t_'+t);return{acc:q('acc'),crit:q('crit')+(h>=2?.03:0),ult:1+q('ult'),start:q('start')+(h>=4?15:0),take:Math.min(.6,q('take')),ultpow:(1+q('ultpow'))*(m.awake?1.25:1),heal:q('heal'),leech:q('leech'),pow,shield:q('shield'),regen:q('regen'),immune:q('immune')>0,see:q('see')>0,mem:q('mem')>0,save:(h>=5?1:0)+q('save'),echo:q('echo')>0,back:q('back')>0}};
G.edgeOn=(F,B)=>{const x=F.x;if(!x)return;F.ult=Math.min(100,Math.max(F.ult+(x.start||0),x.mem?F.m.mem||0:0));if(x.shield)F.shield+=Math.round(G.stats(F.m).hp*x.shield)};
// d = damage about to land on F. Returns the damage after everything both sides bring
G.edgeHit=(B,F,A,d)=>{const a=A.x,x=F.x;if(!a&&!x)return d;if(a){if(!B.eot){let k=1+(a.pow?.[B.ty]||0);if(a.echo&&(!B.echoed||B.echoed===B.turn+1)){k*=2;B.echoed=B.turn+1}d*=k}}if(x?.take)d*=1-x.take;d=Math.max(1,Math.round(d));
 if(x&&d-F.shield>=F.m.hp&&F.m.hp>0&&F.m.uid){const s=B.saved??={},u=F.m.uid,run=x.back&&G.S.deep.run;if((s[u]||0)<x.save){s[u]=(s[u]||0)+1;B.held={F,t:x.save>1||G.hearts(F.m)<5?'Held on!':'For you!'};d=F.shield+F.m.hp-1}else if(run&&!run.back){run.back=1;B.held={F,t:'Backup!'};d=F.shield+F.m.hp-1;B.backup=F}}
 return d};

// ================= after a battle =================
// f = summary. Returns the lines for the result panel
G.afterFight=(B,res)=>{const S=G.S,lead=B.me.m,out=[],won=res==='win'||res==='catch',foe=B.foe.m;
 // memory plug-in
 const st=(m,F)=>{if(!m.uid)return;if(m.plug?.includes('mem'))m.mem=Math.floor(F.ult||0);else delete m.mem};st(lead,B.me);for(const u in B.bench||{}){const m=G.mon(+u);if(m&&m!==lead)st(m,B.bench[u])}
 if(!won){if(S.chain.n&&B.kind==='wild'){if(S.chain.n>1)G.toast('Your chain is broken','bad');S.chain={sp:null,n:0}}return out}
 // hearts
 for(const m of B.start){const up=G.addBond(m,m===lead?3:1);if(up)out.push([`${G.sp(m).name}: ${G.hearts(m)} heart${G.hearts(m)>1?'s':''}`,'#ff9bd6'])}
 // parts
 const r=rank(foe.sp),main={chat:'chip',code:'chip',video:'cable',audio:'cable',image:'shard',science:'shard'}[G.SPECIES[foe.sp].cat],keys=Object.keys(G.PARTS3),boss=!!B.lair,got={};let n=(boss?8+r*2:B.kind==='boss'?6+r:1+(r>>1)+(Math.random()<.5?1:0)+(B.team.length-1))*(1+G.bonus('parts'));n=Math.floor(n)+(Math.random()<n%1?1:0);
 if(!B.own)for(let i=0;i<n;i++){const k=Math.random()<.6?main:G.pick(keys);got[k]=(got[k]||0)+1}for(const k in got){G.givePart(k,got[k]);out.push([`${got[k]} ${G.PARTS3[k][0].toLowerCase()}${got[k]>1?'s':''}`,G.PARTS3[k][1]])}
 if(!B.own&&(boss&&!B.lair.again||Math.random()<(boss?.35:B.kind==='boss'?.5:.02))){const id=G.pick(Object.keys(G.PLUGS));G.givePlug(id);out.push(['Plug-in: '+G.PLUGS[id].name,G.PLUGS[id].col])}
 // chain
 if(res==='catch'&&!B.lair){const c=S.chain,k=G.bonus('chain')?2:1;S.chain=c.sp===foe.sp?{sp:c.sp,n:Math.min(99,c.n+k)}:{sp:foe.sp,n:k};if(S.chain.n>1)out.push([`Chain ${S.chain.n}, golden odds 1 in ${Math.round(1/G.goldOdds(foe.sp))}`,'#ffd338'])}
 // stars for the species in front
 const f={ults:B.ulted?.[lead.uid]||0,boss,hp:lead.hp/G.stats(lead).hp,items:B.items,turns:B.turn,foe:Math.max(...B.beaten.map(m=>m.lvl),foe.lvl),lvl:lead.lvl,night:G.isNight(),eff:G.eff(G.sp(lead).type,G.sp(foe).type),swaps:B.swaps,caught:res==='catch'&&!boss,foes:B.team.length,zone:B.zone,type:G.sp(foe).type,sp:foe.sp,kind:B.kind,own:B.own?.id};
 const c=S.star[lead.sp]??=[0,0,0,0,0],before=G.starCount(lead.sp);G.starsOf(lead.sp).forEach((k,i)=>{const q=G.STARS[k],v=+q[2](f)||0;c[i]=Math.min(q[1],c[i]+v)});const now=G.starCount(lead.sp);
 if(now>before){out.push([`${G.sp(lead).name}: ${now} star${now>1?'s':''}`,'#ffe27a']);if(now===5){S.credits+=120;for(const k of keys)G.givePart(k,4);out.push([`Title: ${G.titleOf(lead.sp)}`,'#ffb700'],['120 credits','#ffb52b'],['4 of every part','#d9ccff'])}}
 G.taleStep?.(lead,{...f,win:1});
 return out};
G.lootMul=()=>({xp:1,tokens:1+G.bonus('tokens'),credits:1+G.bonus('credits')});

// ================= save =================
const fresh0=G.fresh;
G.fresh=()=>Object.assign(fresh0(),{parts:{chip:0,cable:0,shard:0},plugs:{},fits:{},cls:null,tree:{},gigs:[null,null,null,null,null,null],star:{},title:null,sets:{},chain:{sp:null,n:0},burst:null,tales:{},tale:{},deep:{best:0,wins:0,tier:0,run:null},raid:{week:0,lvl:8,bar:0,dmg:0,tries:0,wins:0}});
// both are called by save.js with its own helpers
G.cleanMon=(m,o,{num,obj})=>{const pl=Array.isArray(o.plug)?o.plug.slice(0,2).map(p=>has(G.PLUGS,p)?p:null):[];if(pl[0]&&pl[0]===pl[1])pl[1]=null;if(pl.some(Boolean))m.plug=[pl[0]||null,pl[1]||null];
 const b=Number(o.bond);if(b>0)m.bond=Math.min(300,Math.round(b*10)/10);if(o.awake)m.awake=1;const r=num(o.reb,0,5);if(r)m.reb=r;if(o.mem)m.mem=num(o.mem,0,100);
 const t=obj(o.taught);if(has(G.SKILLS,t.id)&&!t.id.startsWith('t_')&&has(G.SPECIES,t.from))m.taught={id:t.id,from:t.from};const a=obj(o.alt),q={};for(const i of[1,2,3])if(has(G.SKILLS,a[i]))q[i]=a[i];if(Object.keys(q).length)m.alt=q;
 const f=obj(o.fit),w={};for(const s in G.FITSLOT)if(has(G.FITS,f[s])&&G.FITS[f[s]].slot===s)w[s]=f[s];if(Object.keys(w).length)m.fit=w};
G.cleanPlus=(f,s,ids,{num,tally,obj,isSp,isZone})=>{const T=1e14;for(const k in f.parts)f.parts[k]=num(obj(s.parts)[k],0,99999);f.plugs=tally(s.plugs,k=>has(G.PLUGS,k),999);f.fits=tally(s.fits,k=>has(G.FITS,k),1);
 f.cls=has(G.CLASS,s.cls)?s.cls:null;if(f.cls){let left=f.lvl-1;const t=obj(s.tree);for(const q of G.CLASS[f.cls].tree){const n=Math.min(left,num(t[q[0]],0,q[4]));if(n){f.tree[q[0]]=n;left-=n}}}
 const used=new Set;f.gigs=f.gigs.map((_,i)=>{const g=obj(obj(s.gigs)[i]);if(!ids.has(g.uid)||!has(G.GIGS,g.id)||used.has(g.uid)||f.party.includes(g.uid))return null;used.add(g.uid);return{id:g.id,uid:g.uid,start:num(g.start,0,T),end:num(g.end,0,T)}});
 for(const k of Object.keys(obj(s.star)))if(isSp(k)&&Array.isArray(s.star[k]))f.star[k]=G.starsOf(k).map((q,i)=>num(s.star[k][i],0,G.STARS[q][1]));f.title=isSp(s.title)?s.title:null;f.sets=tally(s.sets,k=>G.SETS.some(q=>q.id===k),1);
 const c=obj(s.chain);if(isSp(c.sp))f.chain={sp:c.sp,n:num(c.n,0,99)};const b=obj(s.burst);if(isSp(b.sp)&&isZone(b.zone))f.burst={slot:num(b.slot,0,T),zone:b.zone,sp:b.sp};
 const tl=k=>has(G.TALES||{},k);f.tales=tally(s.tales,tl,3);f.tale=tally(s.tale,tl,99);
 const d=obj(s.deep);f.deep.best=num(d.best,0,G.DEEPCOLS);f.deep.wins=num(d.wins,0,1e6);f.deep.tier=num(d.tier,0,G.DEEPTOP);const r=obj(d.run);
 if(Array.isArray(r.crew)){const crew=[...new Set(r.crew)].filter(u=>ids.has(u)).slice(0,3),seed=num(r.seed,1,2147483647);if(crew.length){const m=G.deepMap(seed),at=Array.isArray(r.at)&&m[r.at[0]]?.[r.at[1]]&&r.at[0]<G.DEEPCOLS-1?[r.at[0],r.at[1]]:null,hp={};for(const u of crew)hp[u]=num(obj(r.hp)[u],0,1e6);
  const bn=a=>(Array.isArray(a)?a:[]).filter(k=>has(G.BOONS,k));f.deep.run={seed,tier:num(r.tier,0,f.deep.tier),crew,hp,at,boons:[...new Set(bn(r.boons))].slice(0,20),offer:bn(r.offer).length?bn(r.offer).slice(0,3):null,back:r.back?1:0,loot:{}};const l=obj(r.loot);for(const k of['tokens','credits','chip','cable','shard'])if(l[k])f.deep.run.loot[k]=num(l[k],0,1e9)}}
 const w=obj(s.raid);f.raid={week:num(w.week,0,1e6),lvl:num(w.lvl,8,G.CAP),bar:num(w.bar,0,3),dmg:num(w.dmg,0,1e9),tries:num(w.tries,0,1e6),wins:num(w.wins,0,1e6)};
 for(const m of f.mons){if(m.alt)for(const i in m.alt){const k=m.alt[i],tale=G.TALES?.[m.sp];if(k!==m.taught?.id&&!(tale?.skill===k&&f.tales[m.sp]>=3))delete m.alt[i]}}};
}
