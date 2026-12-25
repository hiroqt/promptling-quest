import {v} from 'convex/values';
import {internalMutation,mutation,query} from './_generated/server.js';
import {internal} from './_generated/api.js';
import {fail,findPlayer,lastSeen,touch} from './lib/common.js';
import {advance,AWAY,finish,LEFT} from './lib/match.js';
import {auto,HPX,illegal,snap} from './lib/rules.js';
import {move as moveArg} from './schema.js';
const ref={key:v.string(),matchId:v.id('matches')};
const other=s=>1-s;

// Only what this player may know. The other side's move never leaves the server, only the fact that there is one.
export const view=query({args:ref,handler:async(ctx,a)=>{const p=await findPlayer(ctx,a.key),m=p&&await ctx.db.get(a.matchId),you=m?m.players.indexOf(p._id):-1;if(you<0)return null;
 const S=m.state,o=other(you);return{id:m._id,you,phase:S.phase,turn:m.turn,need:S.need[you]&&!m.pend[you],foeReady:S.need[o]&&!!m.pend[o],deadline:m.deadline,
  sides:[0,1].map(s=>({...m.who[s],away:m.away[s],team:S.team[s].map(({sp,gold,gene,hp,max})=>({sp,gold,gene,hpx:HPX,hp,max})),...snap(S,s)})),log:m.log,n:m.log.at(-1)?.n??0,winner:S.winner,why:S.why,score:m.score??null}}});

async function mine(ctx,a){const p=await findPlayer(ctx,a.key),m=p&&await ctx.db.get(a.matchId),s=m?m.players.indexOf(p._id):-1;if(s<0)fail('not_yours','This is not your battle.');return{p,m,s}}

export const move=mutation({args:{...ref,turn:v.number(),move:moveArg},handler:async(ctx,a)=>{const{p,m,s}=await mine(ctx,a),S=m.state,now=Date.now();
 if(a.turn!==m.turn||S.phase==='over'||!S.need[s]||m.pend[s])return null; // late, doubled or not needed
 const no=illegal(S,s,a.move);if(no)fail('bad_move',no);
 await touch(ctx,p._id,now);const pend=m.pend.map((x,i)=>i===s?a.move:x),slow=m.slow.map((x,i)=>i===s?0:x);
 if([0,1].every(i=>!S.need[i]||pend[i]))await advance(ctx,m,pend,now,slow);else await ctx.db.patch(m._id,{pend,slow});return null}});

export const forfeit=mutation({args:ref,handler:async(ctx,a)=>{const{m,s}=await mine(ctx,a);if(m.state.phase!=='over')await finish(ctx,m,other(s),'forfeit',Date.now());return null}});

// The clock ran out. A call for a turn that is over does nothing.
export const timeUp=internalMutation({args:{matchId:v.id('matches'),turn:v.number()},handler:async(ctx,a)=>{const x=await ctx.db.get(a.matchId);if(!x||x.turn!==a.turn||x.state.phase==='over')return;
 const m={...x,timer:null}; // that timer is this call. Cancelling it would also cancel the timer set below
 const S=m.state,late=[0,1].filter(s=>S.need[s]&&!m.pend[s]),slow=m.slow.map((x,s)=>late.includes(s)?x+1:x),out=late.filter(s=>slow[s]>=2);
 if(out.length)await finish(ctx,m,out.length>1?null:other(out[0]),out.length>1?'draw':'timeout',Date.now(),slow);
 else await advance(ctx,m,m.pend.map((x,s)=>late.includes(s)?auto(S,s):x),Date.now(),slow)}});

// Follows the pings of both players while the match runs, and sleeps until the next moment something can change.
export const watch=internalMutation({args:{matchId:v.id('matches')},handler:async(ctx,a)=>{const m=await ctx.db.get(a.matchId);if(!m||m.state.phase==='over')return;
 const now=Date.now(),last=await Promise.all(m.players.map(id=>lastSeen(ctx,id))),gone=[0,1].filter(s=>now-last[s]>=LEFT);
 if(gone.length)return finish(ctx,m,gone.length>1?null:other(gone[0]),gone.length>1?'draw':'left',now);
 const away=last.map(t=>now-t>=AWAY),at=Math.max(now+1000,Math.min(...last.map((t,s)=>t+(away[s]?LEFT:AWAY))));
 await ctx.scheduler.runAt(at,internal.matches.watch,{matchId:m._id});if(away.some((x,s)=>x!==m.away[s]))await ctx.db.patch(m._id,{away})}});

export const remove=internalMutation({args:{matchId:v.id('matches')},handler:async(ctx,a)=>{const m=await ctx.db.get(a.matchId);if(m&&m.state.phase==='over')await ctx.db.delete(m._id)}});
