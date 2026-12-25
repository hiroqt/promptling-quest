// Save backup codes: the whole game as one line of text. Loading a code rebuilds the save field by field, so a broken or edited code cannot break the game.
{
const enc=new TextEncoder(),dec=new TextDecoder(),MAX=2e6;
const sum=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
const toText=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const toBytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pipe=async(bytes,T)=>{const r=new Blob([bytes]).stream().pipeThrough(new T('deflate-raw')).getReader(),out=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;if((n+=value.length)>MAX)throw Error('too big');out.push(value)}return new Uint8Array(await new Blob(out).arrayBuffer())};
// PQ1 is compressed, PQ0 is plain (older browsers). online = who this player is on the server, so points, offers and parcels move along
G.saveCode=async()=>{const raw=enc.encode(JSON.stringify({...G.S,online:G.net?.identity()}));let v='PQ0',b=raw;if(window.CompressionStream)try{b=await pipe(raw,CompressionStream);v='PQ1'}catch(e){}const t=toText(b);return`${v}.${t}.${sum(t)}`};
G.readCode=async code=>{const m=String(code).replace(/\s+/g,'').match(/^PQ([01])\.([\w-]+)\.(\w+)$/);if(!m)throw Error('This is not a save code. A code starts with PQ1 and is one long line.');if(m[2].length>MAX||sum(m[2])!==m[3])throw Error('Part of the code is missing. Copy all of it and try again.');
 if(m[1]==='1'&&!window.DecompressionStream)throw Error('This browser is too old to read the code. Update it and try again.');
 let s;try{const b=toBytes(m[2]);s=JSON.parse(dec.decode(m[1]==='1'?await pipe(b,DecompressionStream):b))}catch(e){throw Error('This code is damaged. Copy it again from the other device.')}
 const q=clean(s);if(!q)throw Error('This code has no game in it. Start a game first, then copy the code.');if(/^[0-9a-f]{64}$/.test(s.online))q.online=s.online;return q};
// ---- rebuild a save from untrusted data ----
const num=(v,a,b,d=a)=>{v=Number(v);return Number.isFinite(v)?Math.min(b,Math.max(a,Math.round(v))):d},obj=o=>o&&typeof o==='object'?o:{},has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const tally=(o,ok,hi=1e6)=>{const r={};for(const k of Object.keys(obj(o)))if(ok(k)){const v=num(o[k],0,hi);if(v)r[k]=v}return r};
const isSp=k=>has(G.SPECIES,k),isZone=k=>has(G.ZONES,k),isSkill=k=>k==='ult'||has(G.SKILLS,k),train=t=>{const r={};for(const k of['hp','atk','def','spd','ctx'])r[k]=num(obj(t)[k],0,10);return r},gene=g=>Math.min(.45,Math.max(0,Number(g)||0));
const mon=o=>{if(!o||!isSp(o.sp))return null;const m=G.makeMon(o.sp,num(o.lvl,1,G.CAP),num(o.ver,0,3));m.uid=num(o.uid,1,1e9);m.xp=num(o.xp,0,G.xpNeed(m.lvl));m.train=train(o.train);m.ranks=tally(o.ranks,isSkill,5);if(o.gene)m.gene=gene(o.gene);if(o.tag==='boss'||o.tag==='bred')m.tag=o.tag;if(o.gold)m.gold=1;G.cleanMon(m,o,{num,obj});m.hp=num(o.hp,0,G.stats(m).hp);return m};G.cleanOne=mon;
const clean=s=>{s=obj(s);if(s.v!==1||!s.started)return null;const f=G.fresh(),ids=new Set,big=1e9;
 f.started=true;f.mons=(Array.isArray(s.mons)?s.mons:[]).slice(0,5000).map(mon).filter(m=>m&&!ids.has(m.uid)&&ids.add(m.uid));if(!f.mons.length)return null;
 f.party=[...new Set(Array.isArray(s.party)?s.party.map(Number):[])].filter(u=>ids.has(u)).slice(0,4);if(!f.party.length)f.party=[f.mons[0].uid];f.uid=Math.max(num(s.uid,1,big),...f.mons.map(m=>m.uid+1));
 f.lvl=num(s.lvl,1,G.TCAP);f.xp=num(s.xp,0,G.trainerNeed(f.lvl));f.tokens=num(s.tokens,0,big);f.credits=num(s.credits,0,big);f.laptop=num(s.laptop,1,3);f.mission=num(s.mission,0,G.MISSIONS.length);f.prog=num(s.prog,0,99);f.clock=num(s.clock,0,G.DAY);
 for(const k of['seen','caught','gold'])f[k]=tally(s[k],isSp);f.items=tally(s.items,k=>has(G.ITEMS,k),9999);for(const k in f.boosts)f.boosts[k]=num(obj(s.boosts)[k],0,9999);for(const k in f.stats)f.stats[k]=num(obj(s.stats)[k],0,big);
 const side=k=>G.SIDE.some(m=>m.id===k);f.side=tally(s.side,side,9999);f.sideDone=tally(s.sideDone,side,1);f.track=side(s.track)?s.track:null;f.lair=tally(s.lair,isZone,big);f.flags=tally(s.flags,k=>/^\w{1,40}$/.test(k),1);
 f.zone=isZone(s.zone)&&f.mission>=G.ZONES[s.zone].need?s.zone:'town';if(s.pos&&f.zone===s.zone)f.pos={x:num(s.pos.x,0,1e4),y:num(s.pos.y,0,1e4)};
 f.racks=[0,1,2].map(i=>{const r=obj(obj(s.racks)[i]);return ids.has(r.uid)&&has(G.JOBS,r.job)?{uid:r.uid,job:r.job,skill:isSkill(r.skill)?r.skill:null,start:num(r.start,0,1e14),end:num(r.end,0,1e14)}:null});
 const e=obj(s.egg);if(isSp(e.sp))f.egg={sp:e.sp,lvl:num(e.lvl,1,G.CAP),ver:num(e.ver,0,3),gene:gene(e.gene),train:train(e.train),ult:num(e.ult,1,5),hi:num(e.hi,1,6),par:(Array.isArray(e.par)?e.par:[]).filter(isSp).slice(0,4),start:num(e.start,0,1e14),end:num(e.end,0,1e14)};
 if(f.egg&&f.egg.par.length<2)f.egg.par=[f.egg.sp,f.egg.sp];f.tower.best=num(obj(s.tower).best,0,9999);for(const k of['mus','sfx','voc'])f.snd[k]=num(obj(s.snd)[k],0,100,80);f.snd.rum=obj(s.snd).rum===0?0:1;f.closet=tally(s.closet,k=>has(G.WEAR,k),1);f.wear=s.wear?G.cleanWear(s.wear,id=>G.wearFree(id)||!!f.closet[id]):null;if(f.egg&&obj(s.egg).gold)f.egg.gold=1;G.cleanPlus(f,s,ids,{num,tally,obj,isSp,isZone});return f};
// ---- the two buttons ----
G.copySave=async()=>{const code=await G.saveCode();let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch(e){}
 if(ok)return G.toast('Save code copied. Keep it to yourself, it is also your Arena name','good');
 // no clipboard access: show the code, already selected
 const p=G.modal('<h2>Your save code</h2><p>Copy all of it and keep it somewhere safe. Do not share it: whoever has it can play as you online.</p><textarea class="code" readonly aria-label="Save code"></textarea>',[['Done',1,'hot']]),t=document.querySelector('.modal .code');t.value=code;t.focus();t.select();await p};
G.loadSave=async()=>{let keep='',err='';for(;;){
 const p=G.modal(`<h2>Load a save code</h2><p>Paste a code from another device or from your notes.</p><textarea class="code" aria-label="Save code" placeholder="PQ1..." autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><p class="cerr" role="alert"></p>`,[['Check code',1,'hot'],['Cancel',0]]),t=document.querySelector('.modal .code');t.value=keep;document.querySelector('.modal .cerr').textContent=err;t.focus();
 if(!await p)return false;keep=t.value;let s;try{s=await G.readCode(keep)}catch(e){err=e.message;G.sfx('wrong');continue}
 const n=Object.keys(s.caught).length,lead=G.sp(s.mons.find(m=>m.uid===s.party[0])).name,who=s.online,moves=who&&who!==G.net?.identity();delete s.online;
 const yes=await G.modal(`<h2>Load this game?</h2><p>Trainer level ${s.lvl}, ${s.mons.length} model${s.mons.length>1?'s':''}, ${n} of ${Object.keys(G.SPECIES).length} species. ${lead} leads the party in ${G.ZONES[s.zone].name}.</p>${G.S.started?'<p>It replaces the game on this device. Copy your current save code first if you want to keep it.</p>':''}${moves?'<p>The Arena name, points and parcels of that game come along and replace the ones on this device.</p>':''}`,[[G.S.started?'Replace my game':'Load game',1,'hot'],['Cancel',0]]);if(!yes)return false;
 s.muted=G.S.muted;s.snd=G.S.snd;G.S=s;G.pendingRewards=[];if(moves)G.net.adopt(who);G.post?.reset();G.save();G.sfx('mission');G.toast('Save loaded','good');G.go('world',{zone:s.zone});return true}};
}
