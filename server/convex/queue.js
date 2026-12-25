import {v} from 'convex/values';
import {mutation} from './_generated/server.js';
import {cleanTeam,cleanWear,DROP,dropTicket,findPlayer,getPlayer,mustBeFree,recount,ticketOf,touch} from './lib/common.js';
import {tryMatch} from './lib/match.js';
import {mayRank} from './lib/watch.js';
export const teamArg=v.array(v.object({sp:v.string(),gold:v.optional(v.union(v.boolean(),v.number(),v.null()))}));

export const join=mutation({args:{key:v.string(),team:teamArg,wear:v.optional(v.any())},handler:async(ctx,a)=>{const now=Date.now(),team=cleanTeam(a.team),wear=cleanWear(a.wear),p=await getPlayer(ctx,a.key);
 await mustBeFree(ctx,p);await mayRank(ctx,p._id,now);const quiet=await touch(ctx,p._id,now);let t=await ticketOf(ctx,p._id);
 if(t?.mode==='queue'&&quiet<DROP){await ctx.db.patch(t._id,{team,wear});t={...t,team,wear}} // pressed twice: keep the place in the queue
 else{if(t)await ctx.db.delete(t._id);t=await ctx.db.get(await ctx.db.insert('tickets',{playerId:p._id,mode:'queue',code:null,team,wear,since:now}))}
 if(!await tryMatch(ctx,t,now))await recount(ctx,now,true);return null}});

export const leave=mutation({args:{key:v.string()},handler:async(ctx,a)=>{const p=await findPlayer(ctx,a.key);if(p&&await dropTicket(ctx,p._id))await recount(ctx,Date.now(),true);return null}});
