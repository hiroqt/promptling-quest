// Shared by tables, the board and presents: which things are fine, who holds which model, how many trades a day, and the cleaning.
import {GOODS,RARE} from './gamedata.js';
import {fail} from './common.js';
import {known} from './rules.js';

export const DAY=86400000,TRADES=5,OFFERS=3,OFFER_MS=3*DAY,GIFT_MS=3*DAY,GOT=5,PUT=6,KEEP=60*DAY,IDLE=1200000,CODE_MS=600000;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const bad=()=>fail('bad_thing','One of these things cannot be traded.');

// ---- things ----
function cleanMon(g,m){const sp=g.slice(4);if(!known(sp)||RARE.includes(sp)||!m)bad();
 if(!int(m.uid,1,1e9)||!int(m.lvl,1,100)||!int(m.ver,0,3)||!int(m.reb,0,5)||!(m.gene>=0&&m.gene<=.45))bad();if(m.uid===1)fail('starter','Your first model stays with you.');
 for(const k of Object.values(m.train))if(!int(k,0,10))bad();const r=Object.entries(m.ranks);if(r.length>12||r.some(([k,n])=>!/^[a-z0-9_]{1,24}$/i.test(k)||!int(n,0,5)))bad();return m}
export function cleanThing(t){if(t.g.startsWith('mon:'))return{g:t.g,n:1,m:cleanMon(t.g,t.m)};if(!own(GOODS,t.g)||t.m||!int(t.n,1,GOODS[t.g]))bad();return{g:t.g,n:t.n,m:null}}
export function cleanThings(l){if(l.length>PUT)fail('too_many',`At most ${PUT} things fit on one side.`);const seen=new Set;for(const t of l){const k=t.m?'m'+t.m.uid+'.'+t.m.no:t.g;if(seen.has(k))bad();seen.add(k)}return l.map(cleanThing)}
export function cleanWant(w){const mon=w.g.startsWith('mon:');if(mon?!known(w.g.slice(4))||RARE.includes(w.g.slice(4))||w.n!==1||!int(w.lvl,1,100):!own(GOODS,w.g)||!int(w.n,1,GOODS[w.g])||w.lvl!==0)bad();return{g:w.g,n:w.n,lvl:w.lvl}}
// what the other side may see: everything but the number the model has in its owner's save
export const shown=l=>l.map(t=>t.m?{...t,m:{...t.m,uid:0,no:null}}:t);

// ---- who holds which model ----
// sid = the secret number of a save
export function checkSid(sid){if(!/^[0-9a-f]{16}$/.test(sid))fail('bad_save','This save has no valid number. Reload the page.');return sid}
const LOST='This model was traded away before. The copy in your save cannot be traded again.';
const rowFor=async(ctx,sid,t)=>{const sp=t.g.slice(4);if(t.m.no){const r=await ctx.db.get(t.m.no);if(!r||r.sp!==sp)bad();return r}return ctx.db.query('serials').withIndex('by_origin',q=>q.eq('origin',`${sid}:${t.m.uid}:${sp}`)).unique()};
export async function mustHold(ctx,sid,list){for(const t of list)if(t.m){const r=await rowFor(ctx,sid,t);if(r&&r.holder!==sid)fail('traded',LOST)}}
// Takes the models of a list out of a save. Returns the list with the numbers filled in
export async function takeModels(ctx,sid,list){const out=[];for(const t of list){if(!t.m){out.push(t);continue}const r=await rowFor(ctx,sid,t);if(r&&r.holder!==sid)fail('traded',LOST);let no=r?._id;if(r)await ctx.db.patch(no,{holder:null});else no=await ctx.db.insert('serials',{origin:`${sid}:${t.m.uid}:${t.g.slice(4)}`,sp:t.g.slice(4),holder:null});out.push({...t,m:{...t.m,no}})}return out}
export const giveModel=(ctx,t,sid)=>t?.m?.no?ctx.db.patch(t.m.no,{holder:sid}):null;

// ---- five trades a day, one present a day ----
export const today=now=>Math.floor(now/DAY);
export async function quota(ctx,id,now){const d=today(now),q=await ctx.db.query('quotas').withIndex('by_player',q=>q.eq('playerId',id)).unique();if(!q)return ctx.db.get(await ctx.db.insert('quotas',{playerId:id,day:d,trades:0,gifts:0,got:0}));if(q.day!==d){const z={day:d,trades:0,gifts:0,got:0};await ctx.db.patch(q._id,z);return{...q,...z}}return q}
export async function quotaView(ctx,id,now){const q=await ctx.db.query('quotas').withIndex('by_player',q=>q.eq('playerId',id)).unique();return q&&q.day===today(now)?{trades:TRADES-q.trades,gifts:1-q.gifts}:{trades:TRADES,gifts:1}}
export async function countTrade(ctx,id,now,you=true){const q=await quota(ctx,id,now);if(q.trades>=TRADES)fail('enough',you?'You made five trades today. Come back tomorrow.':'The other trainer made five trades today. Try again tomorrow.');await ctx.db.patch(q._id,{trades:q.trades+1})}

// ---- people you met ----
export async function met(ctx,a,b,how,now){for(const[me,other]of[[a,b],[b,a]]){const c=await ctx.db.query('contacts').withIndex('by_pair',q=>q.eq('me',me).eq('other',other)).unique();if(c)await ctx.db.patch(c._id,{how,at:now});else await ctx.db.insert('contacts',{me,other,how,at:now})}}
export const send=(ctx,to,from,kind,things,words=null,until=null)=>ctx.db.insert('parcels',{to,from,kind,things,words,until});

// ---- cleaning ----
export async function endOffer(ctx,o,state){await giveModel(ctx,o.give,o.sid);await ctx.db.patch(o._id,{state})}
// true when there is more to do
export async function sweepDeals(ctx,now,N){let full=false;const run=async(q,f)=>{const l=await q.take(N);for(const r of l)await f(r);full||=l.length===N};const del=r=>ctx.db.delete(r._id);
 await run(ctx.db.query('tables').withIndex('by_state',q=>q.eq('state','open').lt('last',now-IDLE)),r=>ctx.db.patch(r._id,{state:'off'}));
 await run(ctx.db.query('tables').withIndex('by_state',q=>q.eq('state','off').lt('last',now-DAY)),del);
 await run(ctx.db.query('tables').withIndex('by_state',q=>q.eq('state','done').lt('last',now-KEEP)),del);
 await run(ctx.db.query('offers').withIndex('by_state',q=>q.eq('state','open').lt('until',now)),r=>endOffer(ctx,r,'old'));
 for(const s of['done','down','old'])await run(ctx.db.query('offers').withIndex('by_state',q=>q.eq('state',s).lt('until',now-KEEP)),del);
 await run(ctx.db.query('parcels').withIndex('by_until',q=>q.gt('until',0).lt('until',now)),del);
 await run(ctx.db.query('contacts').withIndex('by_at',q=>q.lt('at',now-KEEP)),del);
 await run(ctx.db.query('quotas').withIndex('by_day',q=>q.lt('day',today(now)-1)),del);return full}
