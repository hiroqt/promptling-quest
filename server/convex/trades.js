// Two friends at one table. Both put things down, both press Ready, both look once more and agree. Any change starts that again.
import {v} from 'convex/values';
import {mutation,query} from './_generated/server.js';
import {api} from './_generated/api.js';
import {ALIVE,fail,findPlayer,getPlayer,lastSeen,sweepSometimes,touch} from './lib/common.js';
import {checkSid,cleanThings,CODE_MS,countTrade,IDLE,endOffer,follow,met,mustHold,quota,quotaView,saveOf,send,shown,takeModels,TRADES} from './lib/deals.js';
import {SAYS} from './lib/gamedata.js';
import {mayDeal,noteTrade,soft,tie} from './lib/watch.js';
import {thing} from './schema.js';
const key=v.string(),id=v.id('tables'),ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',NONE=[false,false];

const live=(t,now)=>t.state==='open'&&now-t.last<IDLE&&(t.guest||now-t.since<CODE_MS);
const openTables=async(ctx,p)=>[...await ctx.db.query('tables').withIndex('by_host',q=>q.eq('host',p).eq('state','open')).collect(),...await ctx.db.query('tables').withIndex('by_guest',q=>q.eq('guest',p).eq('state','open')).collect()];
const leaveAll=async(ctx,p,but)=>{for(const t of await openTables(ctx,p))if(t._id!==but)await ctx.db.patch(t._id,{state:'off'})};
const mayTrade=async(ctx,p,now)=>{await mayDeal(ctx,[p._id],now);if((await quota(ctx,p._id,now)).trades>=TRADES)fail('enough','You made five trades today. Come back tomorrow.')};
// the table, and on which side of it the player sits
async function seat(ctx,a,now){const p=await getPlayer(ctx,a.key),t=await ctx.db.get(a.id),s=t?t.who.indexOf(p._id):-1;if(s<0)fail('no_table','This table is closed.');if(!live(t,now))fail('closed',t.state==='done'?'This trade is already done.':'The other trainer left the table.');return{p,t,s}}
const set=(l,s,x)=>l.map((y,i)=>i===s?x:y);

export const open=mutation({args:{key},handler:async(ctx,a)=>{const now=Date.now(),p=await getPlayer(ctx,a.key);await touch(ctx,p._id,now);await sweepSometimes(ctx,now);await mayTrade(ctx,p,now);await leaveAll(ctx,p._id);
 let code;do code=Array.from({length:5},()=>ABC[Math.floor(Math.random()*ABC.length)]).join('');while(await ctx.db.query('tables').withIndex('by_code',q=>q.eq('code',code)).first());
 return{id:await ctx.db.insert('tables',{code,who:[p._id],names:[p.name],sid:['',''],put:[[],[]],v:0,ready:NONE,ok:NONE,say:[null,null],state:'open',host:p._id,guest:null,since:now,last:now}),code}}});

export const join=mutation({args:{key,code:v.string()},handler:async(ctx,a)=>{const now=Date.now(),code=a.code.trim().toUpperCase(),t=code.length===5?await ctx.db.query('tables').withIndex('by_code',q=>q.eq('code',code)).first():null,p=await getPlayer(ctx,a.key);
 if(!t||!live(t,now))fail('no_table','No table has this code. A code works for 10 minutes.');if(t.host===p._id)fail('own_table','This is your own code. Send it to a friend.');if(t.guest&&t.guest!==p._id)fail('taken','Somebody else already sits at this table.');
 await touch(ctx,p._id,now);await mayTrade(ctx,p,now);await leaveAll(ctx,p._id,t._id);if(!t.guest)await ctx.db.patch(t._id,{guest:p._id,who:[t.host,p._id],names:[t.names[0],p.name],last:now});return{id:t._id}}});

export const view=query({args:{key,id},handler:async(ctx,a)=>{const p=await findPlayer(ctx,a.key),t=p&&await ctx.db.get(a.id),you=t?t.who.indexOf(p._id):-1;if(you<0)return null;
 return{id:t._id,code:t.code,you,names:t.names,here:!!t.guest,put:t.put.map((l,s)=>s===you?l:shown(l)),v:t.v,ready:t.ready,ok:t.ok,say:t.say,state:t.state,since:t.since}}});

export const put=mutation({args:{key,id,sid:v.string(),things:v.array(thing),soft:v.optional(v.boolean())},handler:soft(api.trades.put,'put',async(ctx,a)=>{const now=Date.now(),{p,t,s}=await seat(ctx,a,now),l=cleanThings(a.things),sid=checkSid(a.sid);await mustHold(ctx,p,sid,l,now);await ctx.db.patch(t._id,{sid:set(t.sid,s,sid),put:set(t.put,s,l),v:t.v+1,ready:NONE,ok:NONE,last:now});return{v:t.v+1}})});

export const ready=mutation({args:{key,id,v:v.number(),on:v.boolean()},handler:async(ctx,a)=>{const now=Date.now(),{t,s}=await seat(ctx,a,now);if(!t.guest)fail('alone','Nobody sits across from you yet.');if(a.v!==t.v)fail('changed','Something on the table changed. Look again.');if(!t.put.some(l=>l.length))fail('empty','Put something on the table first.');await ctx.db.patch(t._id,{ready:set(t.ready,s,a.on),ok:NONE,last:now});return null}});

// The second yes. The one who says it last makes the trade happen, all of it in this one step.
export const agree=mutation({args:{key,id,v:v.number()},handler:async(ctx,a)=>{const now=Date.now(),{t,s}=await seat(ctx,a,now);if(a.v!==t.v||!t.ready.every(Boolean))fail('changed','Something on the table changed. Look again.');const ok=set(t.ok,s,true);
 if(!ok.every(Boolean)){await ctx.db.patch(t._id,{ok,last:now});return{done:false}}
 for(const i of[0,1])await countTrade(ctx,t.who[i],now,i===s);
 const gave=[];for(const i of[0,1]){const l=t.put[i].length?await takeModels(ctx,await ctx.db.get(t.who[i]),t.sid[i],t.put[i],now,i===s):[];gave.push(l);if(l.length)await send(ctx,t.who[1-i],t.names[i],'trade',l)}
 await met(ctx,t.who[0],t.who[1],'trade',now);await noteTrade(ctx,t.who[0],t.who[1],'table',gave,now);await ctx.db.patch(t._id,{ok,state:'done',last:now});return{done:true}}});

export const say=mutation({args:{key,id,n:v.number()},handler:async(ctx,a)=>{const now=Date.now(),{t,s}=await seat(ctx,a,now);if(!Number.isInteger(a.n)||a.n<0||a.n>=SAYS)fail('bad_say','You cannot say that here.');await ctx.db.patch(t._id,{say:set(t.say,s,{n:a.n,at:now}),last:now});return null}});

export const leave=mutation({args:{key},handler:async(ctx,a)=>{const p=await findPlayer(ctx,a.key);if(p)await leaveAll(ctx,p._id);return null}});

export const left=query({args:{key},handler:async(ctx,a)=>{const p=await findPlayer(ctx,a.key);return quotaView(ctx,p?._id??null,Date.now())}});

// The game tells which save it plays, as soon as trading opens in the story, so the wait is mostly over when somebody first trades.
export const begin=mutation({args:{key,sid:v.string()},handler:async(ctx,a)=>{const now=Date.now(),sid=checkSid(a.sid),p=await getPlayer(ctx,a.key);await saveOf(ctx,p,sid,now);await tie(ctx,p,sid,now);return null}});

// What became of things the browser set aside: 'done' = they are gone, 'open' = still on the board, 'back' = the player keeps them.
// Asking about a table closes it, and asking about an unknown offer blocks its number, so a late message cannot bring either back.
// sid = the save that asks. When it made the deal as another guest, on another device, the deal and what it brought move to this one.
export const settle=mutation({args:{key,sid:v.optional(v.string()),ids:v.array(v.object({t:v.union(v.literal('table'),v.literal('offer'),v.literal('take')),id:v.string()}))},handler:async(ctx,a)=>{const now=Date.now(),p=await getPlayer(ctx,a.key),sid=a.sid===undefined?null:checkSid(a.sid),out=[],mine=s=>!!sid&&s===sid;
 for(const q of a.ids.slice(0,20)){
  if(q.t==='table'){const n=ctx.db.normalizeId('tables',q.id),t=n&&await ctx.db.get(n),s=t&&!t.who.includes(p._id)?t.sid.findIndex(mine):-1;
   if(!t||!t.who.includes(p._id)&&s<0){out.push('back');continue}if(s>=0&&t.state==='done')await follow(ctx,t.who[s],p._id);if(t.state==='open')await ctx.db.patch(n,{state:'off'});out.push(t.state==='done'?'done':'back')}
  else if(q.t==='take'){const n=ctx.db.normalizeId('offers',q.id),o=n&&await ctx.db.get(n),moved=o?.by&&o.by!==p._id&&mine(o.bySid);if(moved)await follow(ctx,o.by,p._id);out.push(moved||o?.by===p._id?'done':'back')}
  else{if(!/^[0-9a-f]{16}$/.test(q.id)){out.push('back');continue}const o=await ctx.db.query('offers').withIndex('by_ref',z=>z.eq('ref',q.id)).unique();
   if(!o){await ctx.db.insert('offers',{ref:q.id,owner:p._id,name:p.name,sid:'',give:null,want:null,state:'down',by:null,since:now,until:now});out.push('back');continue}
   if(o.owner!==p._id&&mine(o.sid)){if(o.state==='done')await follow(ctx,o.owner,p._id);await ctx.db.patch(o._id,{owner:p._id,name:p.name})}
   // an offer that still hangs is never handed back, whoever asks: somebody could take it a moment later
   if(o.state==='open'&&o.until<=now){await endOffer(ctx,o,'old');out.push('back')}else out.push(o.state==='done'?'done':o.state==='open'?'open':'back')}}
 return out}});
