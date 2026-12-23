import {v} from 'convex/values';
import {query} from './_generated/server.js';
import {findPlayer} from './lib/common.js';
import {placeOf,rowOf,TOP} from './lib/ranking.js';

// The best trainers, and the place of the one who asks. The clothes are only sent for the three on the podium.
export const view=query({args:{key:v.string()},handler:async(ctx,a)=>{const p=await findPlayer(ctx,a.key),mine=p&&await rowOf(ctx,p._id),top=await ctx.db.query('standings').withIndex('by_pts').order('desc').take(TOP);
 const show=(r,place)=>({id:r._id,place,name:r.name,pts:r.pts,wins:r.wins,losses:r.losses});let place=0;
 return{top:top.map((r,i)=>{if(!i||r.pts<top[i-1].pts)place=i+1;return{...show(r,place),sp:r.sp,gold:r.gold,wear:i<3?r.wear:null}}),you:mine?show(mine,await placeOf(ctx,mine)):null}}});
