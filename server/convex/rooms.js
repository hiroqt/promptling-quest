import {v} from 'convex/values';
import {internalMutation,mutation} from './_generated/server.js';
import {internal} from './_generated/api.js';
import {ALIVE,cleanTeam,cleanWear,fail,getPlayer,lastSeen,mustBeFree,recount,roomOpen,ROOM_MS,ticketOf,touch} from './lib/common.js';
import {startMatch} from './lib/match.js';
import {teamArg} from './queue.js';
const args={key:v.string(),team:teamArg,wear:v.optional(v.any())},ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no I, L, O, 0 or 1
const byCode=(ctx,code)=>ctx.db.query('tickets').withIndex('by_code',q=>q.eq('code',code)).first();

export const create=mutation({args,handler:async(ctx,a)=>{const now=Date.now(),team=cleanTeam(a.team),wear=cleanWear(a.wear),p=await getPlayer(ctx,a.key);
 await mustBeFree(ctx,p);await touch(ctx,p._id,now);const t=await ticketOf(ctx,p._id);
 if(t?.mode==='room'&&roomOpen(t,now)){await ctx.db.patch(t._id,{team,wear});return{code:t.code}}
 if(t)await ctx.db.delete(t._id);
 let code;do code=Array.from({length:5},()=>ABC[Math.floor(Math.random()*ABC.length)]).join('');while(await byCode(ctx,code));
 const ticketId=await ctx.db.insert('tickets',{playerId:p._id,mode:'room',code,team,wear,since:now});await ctx.scheduler.runAfter(ROOM_MS,internal.rooms.expire,{ticketId});await recount(ctx,now,true);return{code}}});

export const join=mutation({args:{...args,code:v.string()},handler:async(ctx,a)=>{const now=Date.now(),team=cleanTeam(a.team),wear=cleanWear(a.wear),p=await getPlayer(ctx,a.key),code=a.code.trim().toUpperCase();
 await mustBeFree(ctx,p);await touch(ctx,p._id,now);const t=code.length===5?await byCode(ctx,code):null;
 if(!t||!roomOpen(t,now))fail('no_room','No room has this code. A code works for 10 minutes.');
 if(t.playerId===p._id)fail('own_room','This is your own code. Send it to a friend.');
 // starting now would cost the friend the match, because they are not there to play it
 if(now-await lastSeen(ctx,t.playerId)>=ALIVE)fail('host_away','Your friend is not connected. Ask them to open the game again.');
 await startMatch(ctx,t,{playerId:p._id,team,wear},now);return null}});

export const expire=internalMutation({args:{ticketId:v.id('tickets')},handler:async(ctx,a)=>{const t=await ctx.db.get(a.ticketId);if(t&&!roomOpen(t,Date.now()))await ctx.db.delete(t._id)}});
