// Shared by the public functions: players, input checks, presence, and the background chores.
import {ConvexError} from 'convex/values';
import {internal} from '../_generated/api.js';
import {TEAM_MAX,allowed,known} from './rules.js';
import {makeName} from './names.js';
import {bump,today} from './watch.js';

export const SEEN=30000,ALIVE=15000,DROP=60000,ROOM_MS=600000; // seen = counts as online, alive = may be matched, drop = the search is forgotten
export const fail=(code,message)=>{throw new ConvexError({code,message})};

// ---- players ----
export function checkKey(key){if(!/^[\x21-\x7e]{32,80}$/.test(key))fail('bad_key','This browser has no valid player key.');return key}
export const findPlayer=(ctx,key)=>ctx.db.query('players').withIndex('by_key',q=>q.eq('key',checkKey(key))).unique();
export async function getPlayer(ctx,key){const p=await findPlayer(ctx,key);if(p)return p;await bump(ctx,Date.now(),'fresh');return ctx.db.get(await ctx.db.insert('players',{key,name:makeName(),wins:0,losses:0,matchId:null}))}
// the match this player is fighting, or null. Clears a pointer to a match that no longer exists
export async function activeMatch(ctx,p){if(!p.matchId)return null;const m=await ctx.db.get(p.matchId);if(m&&m.state.phase!=='over')return m;await ctx.db.patch(p._id,{matchId:null});return null}
export async function mustBeFree(ctx,p){if(await activeMatch(ctx,p))fail('in_match','You are already in a battle.')}

// ---- input ----
export function cleanTeam(team){if(team.length<1||team.length>TEAM_MAX)fail('bad_team','Bring 1 to 4 models.');
 for(const m of team){if(!known(m.sp))fail('bad_team','The server does not know one of your models. Reload the page to update the game.');if(!allowed(m.sp))fail('bad_team','One of your models may not fight online.')}
 return team.map(m=>({sp:m.sp,gold:!!m.gold}))}
// An outfit is {skin:number, slot:[item, color] | null}. Only the shape and the size are checked here, the other client cleans it before drawing.
export function cleanWear(w){if(w===null||w===undefined)return null;const bad=()=>fail('bad_wear','This outfit cannot be used online.');if(typeof w!=='object'||Array.isArray(w))bad();const e=Object.entries(w);if(e.length>16)bad();
 for(const[k,q]of e){const ok=q===null||typeof q==='number'&&Number.isInteger(q)||Array.isArray(q)&&q.length===2&&typeof q[0]==='string'&&q[0].length<=32&&Number.isInteger(q[1]);if(!ok||!/^[a-z][a-zA-Z0-9]{0,15}$/.test(k))bad()}return w}

// ---- presence ----
export const seenAt=(ctx,id)=>ctx.db.query('presence').withIndex('by_player',q=>q.eq('playerId',id)).unique();
export const lastSeen=async(ctx,id)=>(await seenAt(ctx,id))?.last??0;
// returns how long the player had been silent
export async function touch(ctx,id,now){const s=await seenAt(ctx,id);if(s)await ctx.db.patch(s._id,{last:now});else await ctx.db.insert('presence',{playerId:id,last:now});if(!s||today(s.last)!==today(now))await bump(ctx,now,'active');return s?now-s.last:Infinity}

// ---- tickets ----
export const ticketOf=(ctx,id)=>ctx.db.query('tickets').withIndex('by_player',q=>q.eq('playerId',id)).unique();
export const roomOpen=(t,now)=>now-t.since<ROOM_MS;
export async function dropTicket(ctx,id){const t=await ticketOf(ctx,id);if(t)await ctx.db.delete(t._id);return!!t}

// ---- chores ----
// Nothing runs on a clock. Players' own calls start the counting and the cleaning, so an empty server is a silent server.
async function chores(ctx){return await ctx.db.query('chores').first()||ctx.db.get(await ctx.db.insert('chores',{counted:0,pending:0,swept:0}))}
export async function recount(ctx,now,urgent=false){const c=await chores(ctx);if(now-c.pending<10000||!urgent&&now-c.counted<5000)return;await ctx.db.patch(c._id,{pending:now});await ctx.scheduler.runAfter(0,internal.lobby.count,{})}
export async function sweepSometimes(ctx,now){const c=await chores(ctx);if(now-c.swept<3600000)return;await ctx.db.patch(c._id,{swept:now});await ctx.scheduler.runAfter(0,internal.lobby.sweep,{})}
export async function counted(ctx,now){const c=await chores(ctx);await ctx.db.patch(c._id,{counted:now,pending:0})}
