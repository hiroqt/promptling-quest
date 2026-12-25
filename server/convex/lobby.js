import {v} from 'convex/values';
import {internalAction,internalMutation,internalQuery,query} from './_generated/server.js';
import {internal} from './_generated/api.js';
import {ALIVE,counted,DROP,lastSeen,roomOpen,SEEN} from './lib/common.js';
import {sweepDeals} from './lib/deals.js';
import {census,peak,SEEN_KEEP,sweepWatch} from './lib/watch.js';

export const status=query({args:{},handler:async ctx=>{const l=await ctx.db.query('lobby').first();return{online:l?.online??0,searching:l?.searching??0}}});

// Counts for everybody once, instead of every subscription counting again at every ping. Written only when a number changed.
export const count=internalMutation({args:{},handler:async ctx=>{const now=Date.now(),on=await ctx.db.query('presence').withIndex('by_last',q=>q.gt('last',now-SEEN)).take(5000),live=new Set(on.filter(p=>now-p.last<ALIVE).map(p=>p.playerId));
 const searching=(await ctx.db.query('tickets').withIndex('by_mode',q=>q.eq('mode','queue')).take(5000)).filter(t=>live.has(t.playerId)).length,l=await ctx.db.query('lobby').first(),n={online:on.length,searching};
 if(!l)await ctx.db.insert('lobby',n);else if(l.online!==n.online||l.searching!==n.searching)await ctx.db.patch(l._id,n);await peak(ctx,now,on.length);await counted(ctx,now)}});

// Leftovers, a hundred at a time. Started by hello at most once an hour.
export const sweep=internalMutation({args:{},handler:async ctx=>{const now=Date.now(),N=100;let full=false;
 const old=await ctx.db.query('presence').withIndex('by_last',q=>q.lt('last',now-SEEN_KEEP)).take(N);for(const p of old)await ctx.db.delete(p._id);full||=old.length===N;
 const tk=await ctx.db.query('tickets').withIndex('by_since',q=>q.lt('since',now-DROP)).take(N);let gone=0;for(const t of tk)if(t.mode==='room'?!roomOpen(t,now):now-await lastSeen(ctx,t.playerId)>=DROP){await ctx.db.delete(t._id);gone++}full||=gone===N;
 // Matches delete themselves. This one is for a match that broke, so its players are not locked in it for ever.
 const ms=await ctx.db.query('matches').withIndex('by_creation_time',q=>q.lt('_creationTime',now-6*3600000)).take(20);for(const m of ms){for(const id of m.players){const p=await ctx.db.get(id);if(p?.matchId===m._id)await ctx.db.patch(id,{matchId:null})}await ctx.db.delete(m._id)}full||=ms.length===20;
 full=await sweepDeals(ctx,now,N)||full;full=await sweepWatch(ctx,now,N)||full;
 if(full)await ctx.scheduler.runAfter(1000,internal.lobby.sweep,{});
 else await ctx.scheduler.runAfter(0,internal.lobby.tally,{})}});

// The big count after the cleaning. A query does the reading: a mutation that reads what every ping changes would fail while people play.
export const tally=internalAction({args:{},handler:async ctx=>{await ctx.runMutation(internal.lobby.tallied,{census:await ctx.runQuery(internal.lobby.crowd,{now:Date.now()})})}});
export const crowd=internalQuery({args:{now:v.number()},handler:(ctx,{now})=>census(ctx,now)});
export const tallied=internalMutation({args:{census:v.any()},handler:async(ctx,a)=>{const c=await ctx.db.query('chores').first();if(c)await ctx.db.patch(c._id,{census:a.census})}});
