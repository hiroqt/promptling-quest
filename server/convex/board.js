// The trade board: "I give this, I want that". Anybody may take an offer, also while its owner is away.
import {v} from 'convex/values';
import {mutation,query} from './_generated/server.js';
import {api} from './_generated/api.js';
import {fail,findPlayer,getPlayer,sweepSometimes} from './lib/common.js';
import {checkSid,cleanThing,cleanWant,countTrade,endOffer,met,OFFER_MS,OFFERS,send,shown,takeModels} from './lib/deals.js';
import {noteTrade,soft} from './lib/watch.js';
import {thing,want} from './schema.js';
const key=v.string(),mineOf=(ctx,p)=>ctx.db.query('offers').withIndex('by_owner',q=>q.eq('owner',p).eq('state','open')).collect();
const row=(o,you)=>({id:o._id,ref:you?o.ref:null,name:o.name,give:you?o.give:shown([o.give])[0],want:o.want,until:o.until});

export const list=query({args:{key},handler:async(ctx,a)=>{const now=Date.now(),p=await findPlayer(ctx,a.key),l=await ctx.db.query('offers').withIndex('by_state',q=>q.eq('state','open').gt('until',now)).order('desc').take(100);
 return{all:l.filter(o=>o.owner!==p?._id).map(o=>row(o,false)),mine:p?(await mineOf(ctx,p._id)).filter(o=>o.until>now).map(o=>row(o,true)):[]}}});

export const pin=mutation({args:{key,sid:v.string(),ref:v.string(),give:thing,want,soft:v.optional(v.boolean())},handler:soft(api.board.pin,'pin',async(ctx,a)=>{const now=Date.now(),give=cleanThing(a.give),w=cleanWant(a.want),sid=checkSid(a.sid),p=await getPlayer(ctx,a.key);if(!/^[0-9a-f]{16}$/.test(a.ref))fail('bad_ref','This offer has no valid number.');
 if(give.g===w.g&&!give.m)fail('same','You would get back what you give.');await sweepSometimes(ctx,now);if(await ctx.db.query('offers').withIndex('by_ref',q=>q.eq('ref',a.ref)).unique())fail('used','This offer was already answered. Pin it again.');
 let n=0;for(const o of await mineOf(ctx,p._id))if(o.until<=now)await endOffer(ctx,o,'old');else n++;if(n>=OFFERS)fail('full','You have three offers on the board. Take one down first.');
 const[g]=await takeModels(ctx,p,sid,[give],now);await ctx.db.insert('offers',{ref:a.ref,owner:p._id,sid,name:p.name,give:g,want:w,state:'open',by:null,since:now,until:now+OFFER_MS});return null})});

export const down=mutation({args:{key,id:v.id('offers')},handler:async(ctx,a)=>{const p=await getPlayer(ctx,a.key),o=await ctx.db.get(a.id);if(!o||o.owner!==p._id)fail('gone','This offer is not on the board any more.');if(o.state==='done')fail('done','Somebody has just taken this offer. Look at your parcels.');if(o.state==='open')await endOffer(ctx,o,'down');return null}});

export const take=mutation({args:{key,sid:v.string(),id:v.id('offers'),give:thing,soft:v.optional(v.boolean())},handler:soft(api.board.take,'take',async(ctx,a)=>{const now=Date.now(),g=cleanThing(a.give),sid=checkSid(a.sid),p=await getPlayer(ctx,a.key),o=await ctx.db.get(a.id);
 if(!o||o.state!=='open'||o.until<=now)fail('gone','This offer is not on the board any more.');if(o.owner===p._id)fail('own','This is your own offer.');
 if(g.g!==o.want.g||g.n!==o.want.n||g.m&&g.m.lvl<o.want.lvl)fail('wrong','That is not what this trainer wants.');
 await countTrade(ctx,p._id,now);await countTrade(ctx,o.owner,now,false);
 const[mine]=await takeModels(ctx,p,sid,[g],now);await send(ctx,o.owner,p.name,'board',[mine]);await send(ctx,p._id,o.name,'board',[o.give]);
 await met(ctx,p._id,o.owner,'trade',now);await noteTrade(ctx,p._id,o.owner,'board',[[mine],[o.give]],now);await ctx.db.patch(o._id,{state:'done',by:p._id,bySid:sid});return null})});
