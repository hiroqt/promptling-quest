import {describe,expect,test} from 'vitest';
import {SPECIES} from '../convex/lib/gamedata.js';
import {field,of,play,POOL,ranks,seeded} from '../scripts/sim.mjs';
// Small seeded samples, so the limits are a little wider than the goals in scripts/balance.mjs.
// If this fails after a change to skills or stats, run: npm run balance
describe('rarity is an edge, not a verdict',()=>{const rnd=seeded(42);
 test('genes stay inside the limits',()=>{for(const s of POOL){const g=SPECIES[s].gene;expect(g,s).toBeGreaterThanOrEqual(-.45);expect(g,s).toBeLessThanOrEqual(.9);expect(Math.round(g*100)/100,s).toBe(g)}});
 test('a 4v4 team one rank higher wins 45 to 64%',()=>{for(const r of[1,2,3,4,5]){const{win}=ranks(r+1,r,4,500,rnd);expect(win,`rank ${r+1} against ${r}`).toBeGreaterThan(.45);expect(win,`rank ${r+1} against ${r}`).toBeLessThan(.64)}},60000);
 test('three or more ranks higher wins at most 78%',()=>{for(const[a,b]of[[4,1],[5,2],[6,3],[6,2],[6,1]])expect(ranks(a,b,4,500,rnd).win,`rank ${a} against ${b}`).toBeLessThan(.78)},60000);
 test('length: a mixed 4v4 takes 20 to 30 turns, a mixed 1v1 at least 4.5',()=>{const mean=n=>{let t=0;for(let i=0;i<600;i++){const T=()=>Array.from({length:n},()=>of(POOL,rnd));t+=play(T(),T(),rnd).rounds}return t/600},four=mean(4);expect(four).toBeGreaterThan(20);expect(four).toBeLessThan(30);expect(mean(1)).toBeGreaterThan(4.5)},60000);
 test('every species wins 30 to 70% of its single fights',()=>{const bad=POOL.map(s=>[s,field(s,250,rnd)]).filter(([,p])=>p<.3||p>.7);expect(bad).toEqual([])},60000)});
