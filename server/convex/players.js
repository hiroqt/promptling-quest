import {v} from 'convex/values';
import {mutation,query} from './_generated/server.js';
import {activeMatch,DROP,findPlayer,getPlayer,recount,roomOpen,sweepSometimes,ticketOf,touch} from './lib/common.js';
import {tryMatch} from './lib/match.js';
import {makeName} from './lib/names.js';
import {rowOf} from './lib/ranking.js';
const key=v.string();

export const hello=mutation({args:{key},handler:async(ctx,a)=>{const now=Date.now(),p=await getPlayer(ctx,a.key),quiet=await touch(ctx,p._id,now),t=await ticketOf(ctx,p._id);
 // a search from an earlier visit must not pull the player into a battle now
 if(t&&(t.mode==='queue'?quiet>=DROP:!roomOpen(t,now)))await ctx.db.delete(t._id);
 await activeMatch(ctx,p);await recount(ctx,now,true);await sweepSometimes(ctx,now);return{name:p.name,now}}});

export const rename=mutation({args:{key},handler:async(ctx,a)=>{const p=await getPlayer(ctx,a.key),name=makeName(p.name);await ctx.db.patch(p._id,{name});const r=await rowOf(ctx,p._id);if(r)await ctx.db.patch(r._id,{name});return{name}}});

export const ping=mutation({args:{key},handler:async(ctx,a)=>{const now=Date.now(),p=await findPlayer(ctx,a.key);if(!p)return{now};const quiet=await touch(ctx,p._id,now),m=await activeMatch(ctx,p);
 if(m){const s=m.players.indexOf(p._id);if(m.away[s])await ctx.db.patch(m._id,{away:m.away.map((x,i)=>i===s?false:x)});return{now}}
 let t=await ticketOf(ctx,p._id);
 if(t?.mode==='room'){if(!roomOpen(t,now))await ctx.db.delete(t._id)}
 else if(t){if(quiet>=DROP){t={...t,since:now};await ctx.db.patch(t._id,{since:now})}await tryMatch(ctx,t,now)} // back after a long sleep: the wait starts again
 await recount(ctx,now);return{now}}});

export const me=query({args:{key},handler:async(ctx,a)=>{const p=await findPlayer(ctx,a.key);if(!p)return null;const t=await ticketOf(ctx,p._id);
 return{name:p.name,wins:p.wins,losses:p.losses,matchId:p.matchId,ticket:t?{mode:t.mode,code:t.code,since:t.since}:null}}});
