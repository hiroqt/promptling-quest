// Live events. The admin starts one (admin.js), and every open game takes part until it ends by itself.
// The server only says what is on. What an event does is in js/events.js, and it never touches ranked battles or trades.
import {v} from 'convex/values';
import {query} from './_generated/server.js';

export const running=(ctx,now)=>ctx.db.query('events').withIndex('by_end',q=>q.gt('end',now)).collect();
// Everybody gets the same answer, so no key is needed. It says how long is left and not when it ends, because the clock of a player may be wrong.
// n is any random number. Convex repeats its answer to the same question for up to half a minute, and left would stand still
export const now=query({args:{n:v.number()},handler:async ctx=>{const t=Date.now();return(await running(ctx,t)).map(e=>({id:e._id,kind:e.kind,left:e.end-t}))}});
