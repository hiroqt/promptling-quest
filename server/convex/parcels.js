// Things on their way to a player. The browser puts them in its save first and then claims them here, so nothing gets lost in between.
import {v} from 'convex/values';
import {mutation,query} from './_generated/server.js';
import {findPlayer} from './lib/common.js';
import {checkSid,giveModel} from './lib/deals.js';
const key=v.string();

export const list=query({args:{key},handler:async(ctx,a)=>{const now=Date.now(),p=await findPlayer(ctx,a.key);if(!p)return[];return(await ctx.db.query('parcels').withIndex('by_to',q=>q.eq('to',p._id)).take(60)).filter(q=>!q.until||q.until>now).map(q=>({id:q._id,from:q.from,kind:q.kind,things:q.things,words:q.words,until:q.until}))}});

export const claim=mutation({args:{key,sid:v.string(),ids:v.array(v.string())},handler:async(ctx,a)=>{const sid=checkSid(a.sid),p=await findPlayer(ctx,a.key);let n=0;if(p)for(const id of a.ids.slice(0,60)){const k=ctx.db.normalizeId('parcels',id),q=k&&await ctx.db.get(k);if(q?.to===p._id){for(const t of q.things)await giveModel(ctx,t,sid);await ctx.db.delete(k);n++}}return n}});
