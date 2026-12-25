// What the admin can look back at: a log of battles, trades and refused tries, a few counts per day, and who is paused.
// The game never reads any of it. The functions that show it are in admin.js and cannot be called from a browser.
import {ConvexError} from 'convex/values';

export const DAY=86400000,today=now=>Math.floor(now/DAY);
export const LOG_KEEP=60*DAY,SEEN_KEEP=30*DAY;

// ---- counts per day (UTC) ----
// A day is spread over PARTS rows. In one row, every new guest, battle and trade would wait for all the others, and in a rush some would fail.
const ZERO={active:0,fresh:0,battles:0,trades:0,refused:0,peak:0},PARTS=16;
async function dayRow(ctx,now,part){const day=today(now);return await ctx.db.query('days').withIndex('by_day',q=>q.eq('day',day).eq('part',part)).unique()||ctx.db.get(await ctx.db.insert('days',{day,part,...ZERO}))}
export async function bump(ctx,now,k){const r=await dayRow(ctx,now,Math.floor(Math.random()*PARTS));await ctx.db.patch(r._id,{[k]:r[k]+1})}
// the rows since a day, put together again: one for each day, oldest first
export async function daysSince(ctx,from){const out=new Map;for(const r of await ctx.db.query('days').withIndex('by_day',q=>q.gt('day',from)).collect()){const d=out.get(r.day)||{day:r.day,...ZERO};for(const k in ZERO)d[k]=k==='peak'?Math.max(d[k],r[k]):d[k]+r[k];out.set(r.day,d)}return[...out.values()]}
export async function peak(ctx,now,online){if(!online)return;const r=await dayRow(ctx,now,0);if(online>r.peak)await ctx.db.patch(r._id,{peak:online})}

// ---- log ----
// a and b are the two trainers. info never holds a key or the number of a save
export async function noteFight(ctx,m,state,score,now){await bump(ctx,now,'battles');
 await ctx.db.insert('log',{kind:'fight',at:now,a:m.players[0],b:m.players[1],n:1,info:{ranked:!!m.ranked,winner:state.winner,why:state.why,rounds:state.rounds,d:score?.d??null,note:score?.note??null}})}
const brief=l=>l.map(({g,n,m})=>m?{g,n,no:m.no,gold:m.gold,lvl:m.lvl}:{g,n});
// give[0] is what a gave, give[1] what b gave
export async function noteTrade(ctx,a,b,how,give,now){await bump(ctx,now,'trades');await ctx.db.insert('log',{kind:'trade',at:now,a,b,n:1,info:{how,give:give.map(brief)}})}

// Refusals that say something about a save. A wrong table code or a full board does not.
const TELLS=['bad_thing','traded','other_save','young','fresh','paused'];
async function noteRefusal(ctx,key,fn,code,now){const p=await ctx.db.query('players').withIndex('by_key',q=>q.eq('key',key)).unique();if(!p)return;
 // the same refusal on the same day is one row with a count, so nobody can fill the log. The day counts it once, so nobody can keep that busy either
 const l=await ctx.db.query('log').withIndex('by_a',q=>q.eq('a',p._id).eq('kind','refused').gte('at',today(now)*DAY)).take(50),old=l.find(r=>r.info.fn===fn&&r.info.code===code);
 if(old)return ctx.db.patch(old._id,{n:old.n+1});await bump(ctx,now,'refused');await ctx.db.insert('log',{kind:'refused',at:now,a:p._id,b:null,n:1,info:{fn,code}})}
// An error undoes everything a mutation wrote, so a refusal could not be logged. A game that sends soft:true gets the refusal as an answer instead:
// the work runs as a step of its own, only that step is undone, and the note stays. Older games do not send it and get the error as before.
// Only for calls where the caller is the one refused: trades.agree can fail because of the other side.
export const soft=(ref,fn,run)=>async(ctx,{soft:on,...a})=>{if(!on)return run(ctx,a);
 try{return await ctx.runMutation(ref,a)}catch(e){const d=typeof e?.data==='string'?JSON.parse(e.data):e?.data;if(!d?.code)throw e;if(TELLS.includes(d.code))await noteRefusal(ctx,a.key,fn,d.code,Date.now());return{refused:{code:d.code,message:d.message}}}};

// ---- pauses ----
// on is a guest or the number of a save, so a save cannot trade on under a new guest
export const paused=async(ctx,on,what,now)=>{for(const x of on)if(x){const r=(await ctx.db.query('pauses').withIndex('by_on',q=>q.eq('on',x).eq('what',what).gt('until',now)).first());if(r)return r}return null};
// A paused save that comes back as another guest pauses that guest too. Without this it could still be given things, because who gives nothing names no save.
// The row belongs to the trainer who was paused, so it ends together with that pause.
export async function tie(ctx,p,sid,now){const r=await paused(ctx,[sid],'trade',now);if(!r||r.playerId===p._id)return;
 if(!await ctx.db.query('pauses').withIndex('by_on',q=>q.eq('on',p._id).eq('what','trade').gte('until',r.until)).first())await ctx.db.insert('pauses',{playerId:r.playerId,on:p._id,what:'trade',until:r.until,why:r.why})}
const wait=ms=>{const h=Math.ceil(ms/3600000);return h>48?Math.ceil(h/24)+' days':h===1?'an hour':h+' hours'};
export async function mayRank(ctx,id,now){const r=await paused(ctx,[id],'ranked',now);if(r)throw new ConvexError({code:'paused',message:`Find match is paused for you. It opens again in ${wait(r.until-now)}. Friend rooms still work.`})}
export async function mayDeal(ctx,on,now,you=true){const r=await paused(ctx,on,'trade',now);if(r)throw new ConvexError({code:you?'paused':'other_paused',message:you?`Trading is paused for you. It opens again in ${wait(r.until-now)}.`:'The other trainer cannot trade right now.'})}

// ---- cleaning. true when there is more to do ----
export async function sweepWatch(ctx,now,N){let full=false;for(const l of[await ctx.db.query('log').withIndex('by_at',q=>q.lt('at',now-LOG_KEEP)).take(N),await ctx.db.query('pauses').withIndex('by_until',q=>q.lt('until',now)).take(N)]){for(const r of l)await ctx.db.delete(r._id);full||=l.length===N}return full}
// Bigger counts, once an hour. MANY = where counting stops, so a big crowd does not make this slow
export const MANY=8000;
export async function census(ctx,now){const seen=await ctx.db.query('presence').withIndex('by_last',q=>q.gt('last',now-SEEN_KEEP)).take(MANY);return{players:(await ctx.db.query('players').take(MANY)).length,week:seen.filter(p=>p.last>now-7*DAY).length,month:seen.length,at:now}}
