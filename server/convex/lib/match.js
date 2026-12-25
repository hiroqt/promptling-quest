// Starting, advancing and ending a match. All of it runs inside the mutation that called it, so two calls can never both do it.
import {internal} from '../_generated/api.js';
import {avgRank,create,playMs,resolve,stop,TEAM_MAX} from './rules.js';
import {ALIVE,DROP,dropTicket,lastSeen,recount} from './common.js';
import {rank} from './ranking.js';
import {met} from './deals.js';
import {noteFight} from './watch.js';

export const INTRO=12000,CHOOSE=20000,REPLACE=15000,GRACE=1000,AWAY=12000,LEFT=30000,KEEP=1800000;
// a move that was sent in time may arrive a little late, so the server waits a moment longer than the clock shows
const arm=(ctx,id,turn,deadline)=>ctx.scheduler.runAt(deadline+GRACE,internal.matches.timeUp,{matchId:id,turn});

// a and b are {playerId, team, wear}. ranked = it counts for the standings
export async function startMatch(ctx,a,b,now,ranked=false){const both=[a,b],pl=await Promise.all(both.map(t=>ctx.db.get(t.playerId))),state=create(a.team,b.team),deadline=now+INTRO+CHOOSE;
 const id=await ctx.db.insert('matches',{players:pl.map(p=>p._id),who:pl.map((p,s)=>({name:p.name,wear:both[s].wear,wins:p.wins,losses:p.losses})),state,pend:[null,null],turn:1,deadline,log:[],slow:[0,0],away:[false,false],timer:null,ranked});
 await ctx.db.patch(id,{timer:await arm(ctx,id,1,deadline)});await ctx.scheduler.runAfter(AWAY,internal.matches.watch,{matchId:id});
 for(const p of pl){await dropTicket(ctx,p._id);await ctx.db.patch(p._id,{matchId:id})}
 await met(ctx,pl[0]._id,pl[1]._id,'fight',now);
 await recount(ctx,now,true);return id}

// stores the result of a turn, or of an end that came from outside
async function commit(ctx,m,{state,ev},now,slow=m.slow){const over=state.phase==='over',n=m.turn,deadline=over?now:now+playMs(ev)+(state.phase==='replace'?REPLACE:CHOOSE);
 if(m.timer)await ctx.scheduler.cancel(m.timer);
 await ctx.db.patch(m._id,{state,pend:[null,null],turn:n+1,log:[...m.log,{n,ev}].slice(-4),slow,deadline,timer:over?null:await arm(ctx,m._id,n+1,deadline)});
 if(!over)return;
 for(const s of[0,1]){const p=await ctx.db.get(m.players[s]);if(p)await ctx.db.patch(p._id,{matchId:p.matchId===m._id?null:p.matchId,wins:p.wins+(state.winner===s?1:0),losses:p.losses+(state.winner===1-s?1:0)})}
 const score=m.ranked&&state.winner!==null?await rank(ctx,m,state,state.winner,now):null;if(score)await ctx.db.patch(m._id,{score});await noteFight(ctx,m,state,score,now);
 await ctx.scheduler.runAfter(KEEP,internal.matches.remove,{matchId:m._id})}
export const advance=(ctx,m,moves,now,slow)=>commit(ctx,m,resolve(m.state,moves),now,slow);
export const finish=(ctx,m,w,why,now,slow)=>commit(ctx,m,stop(m.state,w,why),now,slow);

// ---- matchmaking ----
// how far apart two average ranks may be after waiting this long
export const gapFor=ms=>ms>=9000?Infinity:1+Math.floor(ms/3000);
export function fits(a,b,now){const n=Math.min(a.team.length,b.team.length,TEAM_MAX);return Math.abs(avgRank(a.team,n)-avgRank(b.team,n))<=gapFor(now-Math.min(a.since,b.since))+1e-9}
// Oldest compatible ticket first. The caller has just been seen, so only the other side can be dead.
export async function tryMatch(ctx,mine,now){for(const t of await ctx.db.query('tickets').withIndex('by_mode',q=>q.eq('mode','queue')).take(200)){
  if(t.playerId===mine.playerId)continue;const quiet=now-await lastSeen(ctx,t.playerId);
  if(quiet>=DROP){await ctx.db.delete(t._id);continue}if(quiet>=ALIVE||!fits(mine,t,now))continue;
  const p=await ctx.db.get(t.playerId);if(!p||p.matchId){await ctx.db.delete(t._id);continue}
  return mine.since<t.since?startMatch(ctx,mine,t,now,true):startMatch(ctx,t,mine,now,true)}return null}
