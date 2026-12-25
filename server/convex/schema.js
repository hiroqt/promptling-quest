import {defineSchema,defineTable} from 'convex/server';
import {v} from 'convex/values';

export const mon=v.object({sp:v.string(),gold:v.boolean()});
const model=v.object({sp:v.string(),gold:v.boolean(),gene:v.number(),hp:v.number(),max:v.number(),ctx:v.number(),ult:v.number()});
const fighter=v.object({i:v.number(),shield:v.number(),buff:v.number(),buffT:v.number(),deb:v.number(),debT:v.number(),dot:v.number(),stun:v.boolean()});
const who=v.union(v.literal(0),v.literal(1),v.null());
const why=v.union(v.null(),...['ko','forfeit','timeout','left','draw'].map(s=>v.literal(s)));
const jobId=v.union(v.id('_scheduled_functions'),v.null());
export const move=v.union(v.object({t:v.literal('skill'),i:v.number()}),v.object({t:v.literal('ult')}),v.object({t:v.literal('swap'),i:v.number()}));

const five=v.object({hp:v.number(),atk:v.number(),def:v.number(),spd:v.number(),ctx:v.number()});
const traded=v.object({uid:v.number(),no:v.union(v.id('serials'),v.null()),lvl:v.number(),ver:v.number(),gold:v.boolean(),gene:v.number(),train:five,ranks:v.record(v.string(),v.number()),awake:v.boolean(),reb:v.number()});
// one thing on a table: g is 'part:chip', 'thing:clover' or 'mon:sonnet'. m is only there for a model
export const thing=v.object({g:v.string(),n:v.number(),m:v.union(traded,v.null())});
export const want=v.object({g:v.string(),n:v.number(),lvl:v.number()});

export default defineSchema({
 // key is the player's secret. No query may return it. matchId is the match that is being fought right now.
 players:defineTable({key:v.string(),name:v.string(),wins:v.number(),losses:v.number(),matchId:v.union(v.id('matches'),v.null())}).index('by_key',['key']).index('by_name',['name']).index('by_match',['matchId']),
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
  ranked:v.optional(v.boolean()), // from Find match, so it counts for the standings
  score:v.optional(v.object({d:v.array(v.number()),note:v.union(v.literal('early'),v.literal('often'),v.null())}))}), // points won and lost, and why there were none
 // One row per trainer who finished a ranked battle. Apart from players, so starting a match does not wake the standings.
 standings:defineTable({playerId:v.id('players'),name:v.string(),pts:v.number(),wins:v.number(),losses:v.number(),sp:v.string(),gold:v.boolean(),wear:v.any()}).index('by_player',['playerId']).index('by_pts',['pts']),
 // How often two trainers met in ranked battles today. pair = both ids, sorted
 bouts:defineTable({pair:v.string(),day:v.number(),n:v.number()}).index('by_pair',['pair']).index('by_day',['day']),
 // ---- trading ----
 // Which guest a save trades as. from = when it may give models the server has not seen before. last = when it was last used
 saves:defineTable({sid:v.string(),owner:v.id('players'),from:v.number(),last:v.number()}).index('by_sid',['sid']).index('by_owner',['owner']),
 // Two friends at a table. put = what each side gives, v goes up with every change, so nobody agrees to something older than what lies there.
 tables:defineTable({code:v.string(),who:v.array(v.id('players')),names:v.array(v.string()),sid:v.array(v.string()),put:v.array(v.array(thing)),v:v.number(),ready:v.array(v.boolean()),ok:v.array(v.boolean()),say:v.array(v.union(v.object({n:v.number(),at:v.number()}),v.null())),state:v.union(v.literal('open'),v.literal('done'),v.literal('off')),host:v.id('players'),guest:v.union(v.id('players'),v.null()),since:v.number(),last:v.number()})
  .index('by_code',['code']).index('by_host',['host','state']).index('by_guest',['guest','state']).index('by_state',['state','last']),
 // The board. ref is made by the browser before it asks, so it can find out later what became of an offer.
 offers:defineTable({ref:v.string(),owner:v.id('players'),sid:v.string(),name:v.string(),give:v.union(thing,v.null()),want:v.union(want,v.null()),state:v.union(v.literal('open'),v.literal('done'),v.literal('down'),v.literal('old')),by:v.union(v.id('players'),v.null()),bySid:v.optional(v.string()),since:v.number(),until:v.number()})
  .index('by_ref',['ref']).index('by_owner',['owner','state']).index('by_state',['state','until']),
 // Things on their way to a player. until is only set for presents.
 parcels:defineTable({to:v.id('players'),from:v.string(),kind:v.union(v.literal('trade'),v.literal('board'),v.literal('gift')),things:v.array(thing),words:v.union(v.number(),v.null()),until:v.union(v.number(),v.null())}).index('by_to',['to']).index('by_until',['until']),
 // gold and gene never change, so a model with a number cannot be made better on its way.
 // Every traded model has a number and one holder: the number of the save it is in, so a copied or restored save cannot trade it again. null = on the board or on its way.
 serials:defineTable({origin:v.string(),sp:v.string(),holder:v.union(v.string(),v.null()),gold:v.optional(v.boolean()),gene:v.optional(v.number())}).index('by_origin',['origin']),
 // whom a player has fought or traded with, so presents only go to people they met
 contacts:defineTable({me:v.id('players'),other:v.id('players'),how:v.union(v.literal('fight'),v.literal('trade')),at:v.number()}).index('by_me',['me','at']).index('by_pair',['me','other']).index('by_at',['at']),
 quotas:defineTable({playerId:v.id('players'),day:v.number(),trades:v.number(),gifts:v.number(),got:v.number(),fresh:v.optional(v.number())}).index('by_player',['playerId']).index('by_day',['day']),
 lobby:defineTable({online:v.number(),searching:v.number()}),
 // bookkeeping of the background work. Apart from lobby, so it does not wake the lobby subscriptions.
 chores:defineTable({counted:v.number(),pending:v.number(),swept:v.number(),census:v.optional(v.object({players:v.number(),week:v.number(),month:v.number(),at:v.number()}))}),
 // ---- admin ----
 // What happened, kept for 60 days. refused has no b, and n says how often it happened that day. at is the first time.
 log:defineTable({kind:v.union(v.literal('fight'),v.literal('trade'),v.literal('refused')),at:v.number(),a:v.id('players'),b:v.union(v.id('players'),v.null()),n:v.number(),info:v.any()}).index('by_at',['at']).index('by_a',['a','kind','at']).index('by_b',['b','at']),
 // day = days since 1970, UTC. active = trainers who came online, fresh = new guests, peak = most online at once.
 // A day has several rows, see watch.js. refused counts a trainer once for each reason
 days:defineTable({day:v.number(),part:v.optional(v.number()),active:v.number(),fresh:v.number(),battles:v.number(),trades:v.number(),refused:v.number(),peak:v.number()}).index('by_day',['day','part']),
 // on = the guest, the number of one of their saves, or another guest who came with one of these saves
 pauses:defineTable({playerId:v.id('players'),on:v.string(),what:v.union(v.literal('ranked'),v.literal('trade')),until:v.number(),why:v.string()}).index('by_on',['on','what','until']).index('by_player',['playerId']).index('by_until',['until']),
 // Live events. An event is on until end, and ending it early moves end to that moment
 events:defineTable({kind:v.union(v.literal('storm'),v.literal('gold')),start:v.number(),end:v.number()}).index('by_end',['end']),
 // What the admin did. Nothing changes or deletes these rows. start and stop are about an event, so they have no trainer
 record:defineTable({did:v.union(...['pause','resume','start','stop'].map(s=>v.literal(s))),playerId:v.union(v.id('players'),v.null()),what:v.string(),days:v.union(v.number(),v.null()),minutes:v.optional(v.number()),why:v.string()})});
