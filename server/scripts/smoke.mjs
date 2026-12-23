// Two real clients find each other on a running server and fight to the end:  npm run smoke [url]
// They answer at once instead of waiting for the animations, so a battle takes a few seconds.
import {ConvexClient} from 'convex/browser';
import {anyApi as api} from 'convex/server';
import {randomUUID} from 'node:crypto';

const url=process.argv[2]||'http://127.0.0.1:3210',t0=Date.now(),log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(2).padStart(6)+'s',...a);
const until=async(what,f,ms=15000)=>{const end=Date.now()+ms;for(;;){const x=f();if(x)return x;if(Date.now()>end)throw Error('Timed out: '+what);await new Promise(r=>setTimeout(r,5))}};
const keys=[0,1].map(()=>randomUUID()+randomUUID().slice(0,8)),teams=[['opus','deepseek','haiku'],['grok','gpt','mini','kimi']];
const P=keys.map((key,i)=>{const c=new ConvexClient(url),p={key,c,i,me:undefined,view:null,seen:[],run:(f,a={})=>c.mutation(f,{key,...a})};c.onUpdate(api.players.me,{key},m=>p.me=m);c.onUpdate(api.lobby.status,{},l=>p.lobby=l);return p});
try{
 for(const p of P){const h=await p.run(api.players.hello);log(`player ${p.i} is ${h.name}`)}
 const lob=await until('lobby count',()=>P[0].lobby?.online>=2&&P[0].lobby);log('lobby',JSON.stringify(lob));
 for(const p of P)await p.run(api.queue.join,{team:teams[p.i].map(sp=>({sp,gold:false})),wear:null});
 const ids=await Promise.all(P.map(p=>until('match',()=>p.me?.matchId)));if(ids[0]!==ids[1])throw Error('Two different matches');log('match found',ids[0]);
 for(const p of P)p.c.onUpdate(api.matches.view,{key:p.key,matchId:ids[0]},v=>{p.view=v;p.seen.push(JSON.stringify(v))});
 const pings=setInterval(()=>P.forEach(p=>p.run(api.players.ping).catch(()=>{})),5000);
 const play=async p=>{let done=0;for(;;){const v=await until('my turn',()=>p.view&&(p.view.phase==='over'||p.view.need&&p.view.turn>done)&&p.view);if(v.phase==='over')return v;
  const s=v.sides[v.you],pick=v.phase==='replace'?{t:'swap',i:s.team.findIndex(m=>m.hp>0)}:s.ult>=100?{t:'ult'}:{t:'skill',i:s.ctx>=32?1:0};done=v.turn;await p.run(api.matches.move,{matchId:v.id,turn:v.turn,move:pick})}};
 const[a,b]=await Promise.all(P.map(play));clearInterval(pings);
 const plain=v=>JSON.stringify({...v,you:0});if(plain(a)!==plain(b))throw Error('The two players see different results');
 const n=a.log.at(-1).n;log(`over after ${n} resolved steps: winner ${a.winner}, ${a.why}`);log('last events',a.log.at(-1).ev.map(e=>e.t).join(' '));
 for(const p of P){const v=p.i===0?a:b,won=v.winner===v.you,m=await until('score',()=>p.me.matchId===null&&p.me.wins+p.me.losses===1&&p.me);if(m.wins!==+won)throw Error('Wrong score');log(`player ${p.i} (side ${v.you}): ${m.wins} won, ${m.losses} lost`)}
 for(const p of P)for(const k of keys)if(p.seen.some(s=>s.includes(k)))throw Error('A key was sent to a client');
 log('ok');
}catch(e){console.error(e);process.exitCode=1}finally{for(const p of P)await p.c.close()}
