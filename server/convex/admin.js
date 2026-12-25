// The admin side. Everything here is internal: a browser cannot call it, only somebody who may deploy this project can,
// from the Convex dashboard, with `npx convex run`, or on the page that `npm run admin` opens.
import {v} from 'convex/values';
import {internalMutation,internalQuery} from './_generated/server.js';
import {running} from './events.js';
import {dropTicket,SEEN} from './lib/common.js';
import {endOffer} from './lib/deals.js';
import {rowOf} from './lib/ranking.js';
import {DAY,daysSince,MANY,today} from './lib/watch.js';

const what=v.union(v.literal('ranked'),v.literal('trade')),clean=s=>s.trim().slice(0,200);
const nameOf=async(ctx,id)=>id?(await ctx.db.get(id))?.name??'?':null;
// a row of the log with names. Never a key, never the number of a save
const line=async(ctx,r)=>({id:r._id,kind:r.kind,at:r.at,n:r.n,a:{id:r.a,name:await nameOf(ctx,r.a)},b:r.b?{id:r.b,name:await nameOf(ctx,r.b)}:null,info:r.info});

// The numbers at the top of the page. Cheap, so it may be asked often.
// now comes from the caller: Convex may answer a question it has seen before from memory, and "online" would then stand still
export const counts=internalQuery({args:{now:v.number()},handler:async(ctx,{now})=>{const len=async(q,n=5000)=>(await q.take(n)).length,c=await ctx.db.query('chores').first(),days=await daysSince(ctx,today(now)-14);
 return{now,many:MANY,online:await len(ctx.db.query('presence').withIndex('by_last',q=>q.gt('last',now-SEEN))),searching:await len(ctx.db.query('tickets').withIndex('by_mode',q=>q.eq('mode','queue'))),fighting:await len(ctx.db.query('players').withIndex('by_match',q=>q.gt('matchId',null))),
  offers:await len(ctx.db.query('offers').withIndex('by_state',q=>q.eq('state','open').gt('until',now)),500),census:c?.census??null,events:(await running(ctx,now)).map(e=>({id:e._id,kind:e.kind,end:e.end})),today:today(now),days}}});

// ---- worth a look ----
// Hints, not proof: two friends can look like one player with two browsers. Nothing happens to anybody by itself.
export const LOOK={same:9,gold:4,oneway:5,forged:5};
export function hints(l){const pair={},gold={},way={},bad={},get=(o,k,z)=>o[k]||=z;
 for(const r of l){const i=r.info;
  if(r.kind==='fight'&&i.ranked&&i.winner!==null){const w=i.winner?r.b:r.a,x=i.winner?r.a:r.b;get(pair,w+x,{who:w,other:x,n:0}).n++}
  if(r.kind==='trade'){[r.a,r.b].forEach((id,s)=>{for(const t of i.give[s])if(t.gold&&t.no)get(gold,id,{who:id,set:new Set}).set.add(t.no)});const e=i.give.findIndex(g=>!g.length);if(e>=0){const from=e?r.a:r.b,to=e?r.b:r.a;get(way,from+to,{who:to,other:from,n:0}).n++}}
  if(r.kind==='refused'&&['bad_thing','traded'].includes(i.code))get(bad,r.a,{who:r.a,n:0}).n+=r.n}
 const pick=(o,kind,min,n=x=>x.n)=>Object.values(o).filter(x=>n(x)>=min).map(x=>({kind,who:x.who,other:x.other??null,n:n(x)}));
 return[...pick(bad,'forged',LOOK.forged),...pick(gold,'gold',LOOK.gold,x=>x.set.size),...pick(pair,'same',LOOK.same),...pick(way,'oneway',LOOK.oneway)].sort((a,b)=>b.n-a.n).slice(0,30)}

// The last seven days: hints, the newest lines, who is paused, and what the admin did.
export const watch=internalQuery({args:{now:v.number()},handler:async(ctx,{now})=>{const l=await ctx.db.query('log').withIndex('by_at',q=>q.gt('at',now-7*DAY)).order('desc').take(1500),named=async id=>({id,name:await nameOf(ctx,id)});
 const ps=(await ctx.db.query('pauses').withIndex('by_until',q=>q.gt('until',now)).take(200)).filter(p=>p.on===p.playerId);
 return{full:l.length===1500,hints:await Promise.all(hints(l).map(async h=>({...h,who:await named(h.who),other:h.other&&await named(h.other)}))),log:await Promise.all(l.slice(0,40).map(r=>line(ctx,r))),
  pauses:await Promise.all(ps.map(async p=>({...await named(p.playerId),what:p.what,until:p.until,why:p.why}))),record:await Promise.all((await ctx.db.query('record').order('desc').take(30)).map(async r=>({at:r._creationTime,did:r.did,who:await nameOf(ctx,r.playerId),what:r.what,days:r.days,minutes:r.minutes??null,why:r.why})))}}});

// One trainer, by ID or by public name. Names are not unique, so there may be several.
export const look=internalQuery({args:{who:v.string(),now:v.number()},handler:async(ctx,{who,now})=>{const q0=who.trim(),id=ctx.db.normalizeId('players',q0),one=id&&await ctx.db.get(id),l=one?[one]:await ctx.db.query('players').withIndex('by_name',q=>q.eq('name',q0)).take(10);
 return Promise.all(l.map(async p=>{const r=await rowOf(ctx,p._id),seen=await ctx.db.query('presence').withIndex('by_player',q=>q.eq('playerId',p._id)).unique(),side=k=>ctx.db.query('log').withIndex('by_'+k,q=>q.eq(k,p._id)).order('desc').take(30);
  // by_a is sorted by kind first, so take some of each
  const kinds=await Promise.all(['fight','trade','refused'].map(k=>ctx.db.query('log').withIndex('by_a',q=>q.eq('a',p._id).eq('kind',k)).order('desc').take(20))),log=[...kinds.flat(),...await side('b')].sort((a,b)=>b.at-a.at).slice(0,30);
  return{id:p._id,name:p.name,since:p._creationTime,seen:seen?.last??null,wins:p.wins,losses:p.losses,pts:r?.pts??null,ranked:r?{wins:r.wins,losses:r.losses}:null,saves:(await ctx.db.query('saves').withIndex('by_owner',q=>q.eq('owner',p._id)).take(50)).length,
   // via = paused because they came with a save of this trainer
   pauses:await Promise.all((await Promise.all(['ranked','trade'].map(w=>ctx.db.query('pauses').withIndex('by_on',q=>q.eq('on',p._id).eq('what',w).gt('until',now)).collect()))).flat().map(async x=>({what:x.what,until:x.until,why:x.why,via:x.playerId===p._id?null:{id:x.playerId,name:await nameOf(ctx,x.playerId)}}))),log:await Promise.all(log.map(x=>line(ctx,x)))}}))}});

// ---- pause and resume ----
const clear=async(ctx,id,w)=>{const l=(await ctx.db.query('pauses').withIndex('by_player',q=>q.eq('playerId',id)).collect()).filter(p=>p.what===w);for(const p of l)await ctx.db.delete(p._id);return l.map(p=>p.on)};
// trade also counts for the saves of this guest. Their offers come down and their tables close, and they keep what lay there.
export const pause=internalMutation({args:{playerId:v.id('players'),what,days:v.number(),why:v.string()},handler:async(ctx,a)=>{const now=Date.now(),why=clean(a.why),id=a.playerId;if(!await ctx.db.get(id))throw Error('No such trainer.');if(!why)throw Error('Say why. It goes into the record.');if(!Number.isInteger(a.days)||a.days<1||a.days>30)throw Error('A pause takes 1 to 30 days.');
 // on = who and what it stops. A second pause also keeps the other guests of the first one
 const on=new Set([id,...await clear(ctx,id,a.what)]),until=now+a.days*DAY;
 if(a.what==='ranked'){const t=await ctx.db.query('tickets').withIndex('by_player',q=>q.eq('playerId',id)).unique();if(t?.mode==='queue')await dropTicket(ctx,id)}
 else{for(const s of await ctx.db.query('saves').withIndex('by_owner',q=>q.eq('owner',id)).take(50))on.add(s.sid);
  for(const o of await ctx.db.query('offers').withIndex('by_owner',q=>q.eq('owner',id).eq('state','open')).collect())await endOffer(ctx,o,'down');
  for(const k of['host','guest'])for(const t of await ctx.db.query('tables').withIndex('by_'+k,q=>q.eq(k,id).eq('state','open')).collect())await ctx.db.patch(t._id,{state:'off'})}
 for(const x of on)await ctx.db.insert('pauses',{playerId:id,on:x,what:a.what,until,why});
 await ctx.db.insert('record',{did:'pause',playerId:id,what:a.what,days:a.days,why});return{until}}});
export const resume=internalMutation({args:{playerId:v.id('players'),what,why:v.string()},handler:async(ctx,a)=>{const why=clean(a.why);if(!why)throw Error('Say why. It goes into the record.');if(!(await clear(ctx,a.playerId,a.what)).length)throw Error('This trainer is not paused.');await ctx.db.insert('record',{did:'resume',playerId:a.playerId,what:a.what,days:null,why});return null}});

// ---- live events ----
// Two kinds may run together, but only one of each. A game notices within three minutes, see js/events.js
export const MINUTES=[15,30,60];
export const start=internalMutation({args:{kind:v.union(v.literal('storm'),v.literal('gold')),minutes:v.number(),why:v.string()},handler:async(ctx,a)=>{const now=Date.now(),why=clean(a.why),end=now+a.minutes*60000;if(!why)throw Error('Say why. It goes into the record.');if(!MINUTES.includes(a.minutes))throw Error('An event takes 15, 30 or 60 minutes.');if((await running(ctx,now)).some(e=>e.kind===a.kind))throw Error('This event is already running.');
 await ctx.db.insert('events',{kind:a.kind,start:now,end});await ctx.db.insert('record',{did:'start',playerId:null,what:a.kind,days:null,minutes:a.minutes,why});return{end}}});
export const stop=internalMutation({args:{id:v.id('events'),why:v.string()},handler:async(ctx,a)=>{const now=Date.now(),why=clean(a.why),e=await ctx.db.get(a.id);if(!why)throw Error('Say why. It goes into the record.');if(!e||e.end<=now)throw Error('This event is already over.');await ctx.db.patch(e._id,{end:now});await ctx.db.insert('record',{did:'stop',playerId:null,what:e.kind,days:null,why});return null}});
