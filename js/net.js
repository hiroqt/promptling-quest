// Online play: one connection to the server, shared by the arena and the battle. Nothing loads until a player opens the arena. Live events ask on their own, see events.js.
// The server decides who meets whom and how every turn ends. This file only passes messages and keeps the newest answers.
{
const KEY='promptling-quest-online',SLOW=12e3,NONE='No answer from the server. Check your connection and try again.';
const N=G.net={ready:!!G.NET_URL,state:'off',me:null,lobby:null,match:null};
// the secret that makes this browser the same guest next time. It never goes to other players
let key=null;
const secret=()=>{if(key)return key;try{key=localStorage.getItem(KEY)}catch(e){}if(!/^[0-9a-f]{64}$/.test(key||'')){key=[...crypto.getRandomValues(new Uint8Array(32))].map(b=>b.toString(16).padStart(2,'0')).join('');try{localStorage.setItem(KEY,key)}catch(e){}}return key};
N.identity=()=>secret();
const ears=new Set(),tell=k=>{for(const f of[...ears])try{f(k)}catch(e){console.error('net',e)}},put=(k,v)=>{N[k]=v;tell(k)};
N.on=f=>{ears.add(f);return()=>ears.delete(f)};

// ---- library ----
let lib=null;
const load=()=>lib||=new Promise((ok,no)=>{if(window.convex)return ok();const s=document.createElement('script');s.src='js/vendor/convex.js';s.onload=()=>ok();s.onerror=()=>{lib=null;s.remove();no(Error(NONE))};document.head.append(s)});

// ---- server clock: trust the answer that came back fastest ----
let skew=0,best=1e9;
N.now=()=>Date.now()+skew;
const sync=(t0,now)=>{const rtt=Date.now()-t0;if(typeof now!=='number')return;best*=1.05;if(rtt<=best){best=rtt;skew=now+rtt/2-Date.now()}};

// ---- calls ----
let cl=null,opening=null,subs=[],seen=null,seenId=null;
const plain=e=>Error(typeof e?.data?.message==='string'?e.data.message:e?.slow?NONE:'The server had a problem. Try again in a moment.');
const slow=p=>{let t;return Promise.race([p,new Promise((_,no)=>t=setTimeout(()=>no({slow:1}),SLOW))]).finally(()=>clearTimeout(t))};
const call=async(fn,args={})=>{if(!cl)throw Error(NONE);const t0=Date.now();try{const r=await slow(cl.mutation(fn,{key:secret(),...args}));sync(t0,r?.now);return r}catch(e){if(!e?.data&&!e?.slow)console.warn('net '+fn,e);const q=plain(e);q.slow=!!e?.slow;throw q}};
// a call that got no answer may still arrive later, so take the ticket back
const ticket=async(fn,args)=>{try{return await call(fn,{...args,team:N.team(),wear:G.S.wear||G.WEAR0})}catch(e){if(e.slow)call('queue:leave').catch(()=>{});throw e}};
const listen=(fn,args,cb)=>cl.onUpdate(fn,args,cb,e=>console.warn('net '+fn,e));

// ---- presence: tells the server this player is really here ----
let beat=0;
const ping=async()=>{const c=cl;if(!c)return;if(N.state==='online')await call('players:ping').catch(()=>{});if(cl===c)beat=setTimeout(ping,N.me?.matchId?5e3:N.me?.ticket?3e3:1e4)};
const soon=ms=>{if(cl){clearTimeout(beat);beat=setTimeout(ping,ms)}};

const drop=()=>{const c=cl;cl=null;clearTimeout(beat);subs.forEach(f=>f());subs=[];seen?.();seen=seenId=null;N.me=N.lobby=N.match=null;c?.close().catch(()=>{});best=1e9};
N.connect=()=>opening||=(async()=>{if(!N.ready)throw Error('Online battles are not switched on for this copy of the game.');if(cl)return;put('state','connecting');try{await load();
  // logger off: refusals like a wrong room code are shown to the player, the rest is logged by call()
  const c=cl=new convex.ConvexClient(G.NET_URL,{unsavedChangesWarning:false,logger:false});await call('players:hello');if(cl!==c)throw Error(NONE);
  subs=[c.subscribeToConnectionState(s=>{const was=N.state;if(cl!==c||was==='connecting')return;const st=s.isWebSocketConnected?'online':'lost';if(st!==was){put('state',st);if(st==='online')soon(50)}}),
   listen('players:me',{key:secret()},v=>{const had=!!(N.me?.ticket||N.me?.matchId);put('me',v);if(!had&&(v?.ticket||v?.matchId))soon(1500)}),listen('lobby:status',{},v=>put('lobby',v))];
  // the first answers, so nobody has to draw an empty lobby
  const t=Date.now();while(!N.me&&Date.now()-t<SLOW&&cl===c)await new Promise(r=>setTimeout(r,40));if(!N.me||cl!==c)throw Error(NONE);
  put('state','online');soon(3e3)}catch(e){drop();put('state','off');throw e}})().finally(()=>opening=null);
N.close=()=>{if(!cl)return;const c=cl;if(N.me?.ticket){const k=secret();cl=null;clearTimeout(beat);Promise.race([c.mutation('queue:leave',{key:k}),new Promise(r=>setTimeout(r,2e3))]).catch(()=>{}).finally(()=>{c.close().catch(()=>{})});subs.forEach(f=>f());subs=[];seen?.();seen=seenId=null;N.me=N.lobby=N.match=null;best=1e9}else drop();put('state','off')};

// a save code from another device brings its guest along
N.adopt=k=>{if(!/^[0-9a-f]{64}$/.test(k)||k===secret())return;N.close();key=k;try{localStorage.setItem(KEY,k)}catch(e){}};

// ---- finding someone ----
N.find=()=>ticket('queue:join');
N.room=async()=>(await ticket('rooms:create')).code;
N.joinRoom=code=>ticket('rooms:join',{code:String(code).toUpperCase().replace(/[^A-Z0-9]/g,'')});
N.cancel=()=>call('queue:leave');
N.rename=async()=>(await call('players:rename')).name;

// ---- a match ----
N.watch=id=>{if(id===seenId)return;seen?.();seen=null;seenId=id;put('match',null);if(id&&cl)seen=listen('matches:view',{key:secret(),matchId:id},v=>{if(seenId===id)put('match',v)})};
N.move=(turn,move)=>call('matches:move',{matchId:seenId,turn,move});
N.forfeit=async()=>{const matchId=seenId||N.me?.matchId;if(matchId)await call('matches:forfeit',{matchId})};

// ---- standings: one plain request, so looking neither loads the library nor counts as being in the arena ----
// soft = a refusal comes back as an answer, so the server can keep a note of it
const SOFT=['trades:put','board:pin','board:take'];
// kind is 'query' or 'mutation'. An error says why in plain words. err.sure = the server refused, so nothing has happened there
const http=async(kind,path,args={})=>{const stop=new AbortController(),t=setTimeout(()=>stop.abort(),SLOW),no=(m,o)=>Object.assign(Error(m),o);try{const r=await fetch(`${G.NET_URL}/api/${kind}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path,args:{key:secret(),...args},format:'json'}),signal:stop.signal}),v=await r.json();if(v.status==='success'){const r=v.value?.refused;if(r)throw no(r.message,{sure:true,code:r.code});return v.value}
  if(typeof v.errorData?.message==='string')throw no(v.errorData.message,{sure:true,code:v.errorData.code});if(/could not find/i.test(v.errorMessage||''))throw no('Trading is not switched on yet. Come back soon.',{sure:true,code:'missing'});throw Error(v.errorMessage||'No answer')}
 catch(e){if(e.sure)throw e;console.warn('net '+path,e);throw Error(e.name==='AbortError'||e.name==='TypeError'?NONE:'The server had a problem. Try again in a moment.')}finally{clearTimeout(t)}};
N.ask=(path,args)=>http('query',path,args);N.tell=(path,args)=>http('mutation',path,SOFT.includes(path)?{...args,soft:true}:args);
N.standings=()=>N.ask('standings:view');

// ---- models fight online at one level, without training, so a long save is no head start ----
N.team=()=>G.party().filter(m=>!G.RARE.includes(m.sp)).map(m=>({sp:m.sp,gold:!!m.gold}));
// gene: the server's handicap, so a rare model has an edge online but not a sure win. hpx: less HP, for shorter matches
N.mon=({sp,gold,gene,hpx})=>{const m=G.makeMon(sp,50,3);if(gold)m.gold=1;if(gene)m.gene=gene;if(hpx)m.hpx=hpx;m.hp=G.stats(m).hp;return m};
}
