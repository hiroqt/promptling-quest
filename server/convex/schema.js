import {defineSchema,defineTable} from 'convex/server';
import {v} from 'convex/values';

export const mon=v.object({sp:v.string(),gold:v.boolean()});
const model=v.object({sp:v.string(),gold:v.boolean(),gene:v.number(),hp:v.number(),max:v.number(),ctx:v.number(),ult:v.number()});
const fighter=v.object({i:v.number(),shield:v.number(),buff:v.number(),buffT:v.number(),deb:v.number(),debT:v.number(),dot:v.number(),stun:v.boolean()});
const who=v.union(v.literal(0),v.literal(1),v.null());
const why=v.union(v.null(),...['ko','forfeit','timeout','left','draw'].map(s=>v.literal(s)));
const jobId=v.union(v.id('_scheduled_functions'),v.null());
export const move=v.union(v.object({t:v.literal('skill'),i:v.number()}),v.object({t:v.literal('ult')}),v.object({t:v.literal('swap'),i:v.number()}));

export default defineSchema({
 // key is the player's secret. No query may return it. matchId is the match that is being fought right now.
 players:defineTable({key:v.string(),name:v.string(),wins:v.number(),losses:v.number(),matchId:v.union(v.id('matches'),v.null())}).index('by_key',['key']),
 // Pings land here and nowhere else, so they do not re-run anybody's player, ticket or match subscription.
 presence:defineTable({playerId:v.id('players'),last:v.number()}).index('by_player',['playerId']).index('by_last',['last']),
 // One per player: waiting in the queue, or holding a friend room open.
 tickets:defineTable({playerId:v.id('players'),mode:v.union(v.literal('queue'),v.literal('room')),code:v.union(v.string(),v.null()),team:v.array(mon),wear:v.any(),since:v.number()})
  .index('by_player',['playerId']).index('by_mode',['mode','since']).index('by_code',['code']).index('by_since',['since']),
 matches:defineTable({
  players:v.array(v.id('players')),
  who:v.array(v.object({name:v.string(),wear:v.any(),wins:v.number(),losses:v.number()})),
  state:v.object({team:v.array(v.array(model)),f:v.array(fighter),pair:v.array(v.number()),ft:v.number(),rounds:v.number(),phase:v.union(v.literal('choose'),v.literal('replace'),v.literal('over')),need:v.array(v.boolean()),tail:v.boolean(),winner:who,why}),
  pend:v.array(v.union(move,v.null())), // secret until both sides have locked in
  turn:v.number(),deadline:v.number(),
  log:v.array(v.object({n:v.number(),ev:v.array(v.any())})),
  slow:v.array(v.number()), // timeouts in a row
  away:v.array(v.boolean()),
  timer:jobId,
  ranked:v.optional(v.boolean())}), // from Find match, so it counts for the standings
 // One row per trainer who finished a ranked battle. Apart from players, so starting a match does not wake the standings.
 standings:defineTable({playerId:v.id('players'),name:v.string(),pts:v.number(),wins:v.number(),losses:v.number(),sp:v.string(),gold:v.boolean(),wear:v.any()}).index('by_player',['playerId']).index('by_pts',['pts']),
 lobby:defineTable({online:v.number(),searching:v.number()}),
 // bookkeeping of the background work. Apart from lobby, so it does not wake the lobby subscriptions.
 chores:defineTable({counted:v.number(),pending:v.number(),swept:v.number()})});
