// Points for the standings. Only battles from Find match count: two friends could trade wins in a room of their own.
export const START=1000,STEP=32,TOP=50,FAR=500;
// what the winner takes from the loser: 16 between equals, more for beating somebody higher, at least 1
export const gain=(winner,loser)=>Math.max(1,Math.round(STEP/(1+10**((winner-loser)/400))));
export const rowOf=(ctx,id)=>ctx.db.query('standings').withIndex('by_player',q=>q.eq('playerId',id)).unique();
// equal points share a place. null = further down than anybody wants to count
export async function placeOf(ctx,r){const n=(await ctx.db.query('standings').withIndex('by_pts',q=>q.gt('pts',r.pts)).take(FAR)).length;return n<FAR?n+1:null}
// m is a finished match, w the side that won. The row keeps the look of the last battle, for the podium
export async function rank(ctx,m,w){const old=await Promise.all(m.players.map(id=>rowOf(ctx,id))),pts=old.map(r=>r?.pts??START),d=gain(pts[w],pts[1-w]);
 for(const s of[0,1]){const p=await ctx.db.get(m.players[s]);if(!p)continue;const{sp,gold}=m.state.team[s][0],won=s===w,r=old[s],row={playerId:p._id,name:p.name,pts:Math.max(0,pts[s]+(won?d:-d)),wins:(r?.wins??0)+(won?1:0),losses:(r?.losses??0)+(won?0:1),sp,gold,wear:m.who[s].wear};
  if(r)await ctx.db.patch(r._id,row);else await ctx.db.insert('standings',row)}}
