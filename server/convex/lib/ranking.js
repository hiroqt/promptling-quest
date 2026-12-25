import {today} from './deals.js';
// Points for the standings. Only battles from Find match count: two friends could trade wins in a room of their own.
export const START=1000,STEP=32,TOP=50,FAR=500;
// what the winner takes from the loser: 16 between equals, more for beating somebody higher, at least 1
export const gain=(winner,loser)=>Math.max(1,Math.round(STEP/(1+10**((winner-loser)/400))));
export const rowOf=(ctx,id)=>ctx.db.query('standings').withIndex('by_player',q=>q.eq('playerId',id)).unique();
// equal points share a place. null = further down than anybody wants to count
export async function placeOf(ctx,r){const n=(await ctx.db.query('standings').withIndex('by_pts',q=>q.gt('pts',r.pts)).take(FAR)).length;return n<FAR?n+1:null}
// What keeps points from being farmed:
// PAIR = battles a day between the same two trainers that count. EARLY = turns before a win by giving up is worth something.
// NEW = ranked battles after which a loser is worth all of their points, so a pile of fresh guests is no ladder.
export const PAIR=3,EARLY=3,NEW=5;
export const worth=(d,games)=>Math.max(1,Math.round(d*Math.min(1,(games+1)/NEW)));
// true when this battle of these two still counts today
async function countPair(ctx,ids,now){const pair=[...ids].sort().join(':'),day=today(now),b=await ctx.db.query('bouts').withIndex('by_pair',q=>q.eq('pair',pair)).unique(),n=b?.day===day?b.n:0;
 if(n>=PAIR)return false;if(b)await ctx.db.patch(b._id,{day,n:n+1});else await ctx.db.insert('bouts',{pair,day,n:1});return true}
// m is a finished match, state how it ended, w the side that won. The row keeps the look of the last battle, for the podium.
// Returns what each side won or lost, and why it was nothing. Who runs in the first turns still pays, but nobody gets it.
export async function rank(ctx,m,state,w,now){if(!await countPair(ctx,m.players,now))return{d:[0,0],note:'often'};
 const old=await Promise.all(m.players.map(id=>rowOf(ctx,id))),pts=old.map(r=>r?.pts??START),l=old[1-w],early=state.why!=='ko'&&state.rounds<EARLY,x=worth(gain(pts[w],pts[1-w]),(l?.wins??0)+(l?.losses??0)),d=[0,0];
 for(const s of[0,1]){const won=s===w,p=await ctx.db.get(m.players[s]);if(!p||won&&early)continue;const{sp,gold}=m.state.team[s][0],r=old[s],to=Math.max(0,pts[s]+(won?x:-x)),row={playerId:p._id,name:p.name,pts:to,wins:(r?.wins??0)+(won?1:0),losses:(r?.losses??0)+(won?0:1),sp,gold,wear:m.who[s].wear};
  d[s]=to-pts[s];if(r)await ctx.db.patch(r._id,row);else await ctx.db.insert('standings',row)}
 return{d,note:early?'early':null}}
