// One small present a day, to somebody you fought or traded with. The presents come from the game, so a present costs nothing.
import {v} from 'convex/values';
import {mutation,query} from './_generated/server.js';
import {fail,findPlayer,getPlayer,sweepSometimes} from './lib/common.js';
import {GIFT_MS,GOT,quota,quotaView,send} from './lib/deals.js';
import {GIFTS,WORDS} from './lib/gamedata.js';
const key=v.string(),pick=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;

export const people=query({args:{key},handler:async(ctx,a)=>{const p=await findPlayer(ctx,a.key);if(!p)return{left:1,people:[]};const l=await ctx.db.query('contacts').withIndex('by_me',q=>q.eq('me',p._id)).order('desc').take(20),out=[];
 for(const c of l){const o=await ctx.db.get(c.other);if(o)out.push({id:c._id,name:o.name,how:c.how,at:c.at})}return{left:(await quotaView(ctx,p._id,Date.now())).gifts,people:out}}});

export const give=mutation({args:{key,to:v.id('contacts'),gift:v.number(),words:v.number()},handler:async(ctx,a)=>{const now=Date.now(),p=await getPlayer(ctx,a.key),c=await ctx.db.get(a.to);if(!c||c.me!==p._id)fail('stranger','You can only send presents to trainers you met.');if(!pick(a.gift,GIFTS.length)||!pick(a.words,WORDS))fail('bad_gift','This present does not exist.');
 const q=await quota(ctx,p._id,now);if(q.gifts>=1)fail('enough','You sent your present for today. Come back tomorrow.');const o=await quota(ctx,c.other,now);if(o.got>=GOT)fail('spoiled','This trainer got enough presents for today. Pick somebody else.');
 await ctx.db.patch(q._id,{gifts:1});await ctx.db.patch(o._id,{got:o.got+1});const[g,n]=GIFTS[a.gift];await send(ctx,c.other,p.name,'gift',[{g,n,m:null}],a.words,now+GIFT_MS);await sweepSometimes(ctx,now);return null}});
