// Live events: starting and ending one on the server, and what the real js/events.js does with the answer.
import {convexTest} from 'convex-test';
import {afterEach,beforeEach,describe,expect,test,vi} from 'vitest';
import code from '../../js/events.js?raw';
import {api,internal} from '../convex/_generated/api.js';
import schema from '../convex/schema.js';

const modules=import.meta.glob('../convex/**/*.*s'),MIN=60000,I=internal.admin;
beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(1800000000000)});afterEach(()=>{vi.useRealTimers()});
const later=ms=>vi.setSystemTime(Date.now()+ms);

describe('on the server',()=>{
 let t;beforeEach(()=>{t=convexTest({schema,modules})});
 const start=(kind='storm',minutes=30,why='Test')=>t.mutation(I.start,{kind,minutes,why}),now=()=>t.query(api.events.now,{n:Math.random()}),counts=()=>t.query(I.counts,{now:Date.now()}),record=async()=>(await t.query(I.watch,{now:Date.now()})).record;
 test('an event runs for everybody and ends by itself',async()=>{expect(await now()).toEqual([]);await start();const[e]=await now();expect(e).toEqual({id:expect.any(String),kind:'storm',left:30*MIN});later(29*MIN);expect((await now())[0].left).toBe(MIN);later(MIN);expect(await now()).toEqual([]);expect((await counts()).events).toEqual([])});
 test('one of each kind at a time, both may run together',async()=>{await start();await expect(start()).rejects.toThrow('already running');await start('gold',60);expect((await now()).map(e=>e.kind).sort()).toEqual(['gold','storm']);later(30*MIN);await start();expect(await now()).toHaveLength(2)});
 test('ending it early works once',async()=>{await start('gold');const{id}=(await counts()).events[0];later(MIN);await t.mutation(I.stop,{id,why:'Enough'});expect(await now()).toEqual([]);await expect(t.mutation(I.stop,{id,why:'Again'})).rejects.toThrow('already over')});
 test('only the three lengths, a known kind and a reason are taken',async()=>{for(const m of[0,-15,1,16,600,Infinity,NaN])await expect(start('storm',m)).rejects.toThrow('15, 30 or 60');await expect(start('storm',30,'  ')).rejects.toThrow('Say why');await expect(start('points')).rejects.toThrow();expect(await now()).toEqual([]);expect(await record()).toEqual([])});
 test('both go into the record, without a trainer',async()=>{await start('gold',15,'Party');later(1000);await t.mutation(I.stop,{id:(await now())[0].id,why:'Over'});expect(await record()).toMatchObject([{did:'stop',what:'gold',who:null,minutes:null,why:'Over'},{did:'start',what:'gold',who:null,minutes:15,why:'Party'}])});
 test('a player cannot start one, and the question takes no key',async()=>{expect(Object.keys(await import('../convex/events.js')).sort()).toEqual(['now','running']);await expect(t.query(api.events.now,{n:1,key:'x'.repeat(40)})).rejects.toThrow()})});

describe('in the game',()=>{
 let G,said,asked,answer,ticks,hidden,world,awake;
 const tick=async(ms=0)=>{later(ms);awake+=ms;for(const f of ticks)f();for(let i=0;i<9;i++)await Promise.resolve();world.update(1)};
 const boot=async(o={})=>{said=[];asked=[];ticks=[];hidden=false;awake=0;world={update(){},debug:()=>({lock:false}),refresh:vi.fn()};
  G={NET_URL:'https://x.test',scenes:{world},scene:world,S:{mission:1,rush:{id:null,n:0}},weatherAt:()=>({k:'clear',left:9}),goldOdds:()=>1/60,afterFight:()=>[],fresh:()=>({v:1}),cleanPlus(){},mapChips:()=>'<old>',toast:s=>said.push(s),sfx(){},...o};
  const doc={get hidden(){return hidden},addEventListener:(k,f)=>ticks.push(f)};
  new Function('G','fetch','document','setInterval','performance',code)(G,async(url,q)=>{asked.push({url,...q});if(answer instanceof Error)throw answer;return{json:async()=>({status:'success',value:answer})}},doc,()=>{},{now:()=>awake});await tick()};
 const ev=(kind,left=30*MIN,id='e1')=>({id,kind,left}),win=(o={})=>G.afterFight({kind:'wild',foe:{m:{gold:1}},...o},'catch');

 test('it sends nothing about the player',async()=>{answer=[];await boot();expect(asked).toHaveLength(1);expect(asked[0].url).toBe('https://x.test/api/query');expect(JSON.parse(asked[0].body)).toEqual({path:'events:now',args:{n:expect.any(Number)},format:'json'});expect(asked[0].credentials).toBe('omit')});
 test('it asks every three minutes, and not in a hidden tab or without a server',async()=>{answer=[];await boot();await tick(MIN);await tick(MIN);expect(asked).toHaveLength(1);await tick(MIN);expect(asked).toHaveLength(2);hidden=true;await tick(9*MIN);expect(asked).toHaveLength(2);hidden=false;await tick();expect(asked).toHaveLength(3);await boot({NET_URL:''});expect(asked).toHaveLength(0)});
 test('a storm covers every map and ends by itself, also when the server is gone',async()=>{answer=[ev('storm')];await boot();expect(G.weatherAt('town').k).toBe('storm');expect(said).toEqual(['Storm event! Thunder over every map for 30 minutes']);expect(G.mapChips('town')).toMatch(/Storm event, 30 min.*<old>/);expect(G.goldOdds('x')).toBe(1/60);answer=Error('offline');await tick(29*MIN);expect(G.weatherAt('town').k).toBe('storm');await tick(MIN);expect(G.weatherAt('town').k).toBe('clear');expect(said.at(-1)).toBe('The storm event is over')});
 test('ending it early reaches the game with the next question',async()=>{answer=[ev('storm')];await boot();answer=[];await tick(3*MIN);expect(G.weatherAt('meadow').k).toBe('clear');expect(said).toHaveLength(2)});
 test('golden rush: three times the odds, never above 1 in 10, never below what they were',async()=>{answer=[ev('gold')];await boot();expect(G.goldOdds('x')).toBeCloseTo(1/20);await boot({goldOdds:()=>1/12});expect(G.goldOdds('x')).toBe(1/10);await boot({goldOdds:()=>1/5});expect(G.goldOdds('x')).toBe(1/5)});
 test('three caught golden models end it for this player, the next event starts at none',async()=>{answer=[ev('gold')];await boot();win({foe:{m:{}}});win({kind:'boss'});G.afterFight({kind:'wild',foe:{m:{gold:1}}},'win');expect(G.S.rush.n).toBe(0);win();expect(win()).toEqual([['Golden rush: 2 of 3 caught','#ffd338']]);expect(G.goldOdds('x')).toBeCloseTo(1/20);win();expect(G.goldOdds('x')).toBe(1/60);win();expect(G.S.rush).toEqual({id:'e1',n:3});answer=[ev('gold',30*MIN,'e2')];await tick(3*MIN);expect(G.goldOdds('x')).toBeCloseTo(1/20)});
 test('without an event nothing changes',async()=>{answer=[];await boot();expect(win()).toEqual([]);expect(G.S.rush).toEqual({id:null,n:0});expect(G.goldOdds('x')).toBe(1/60);expect(G.mapChips('town')).toBe('<old>');expect(said).toEqual([])});
 test('nothing before the first mission is done',async()=>{answer=[ev('storm'),ev('gold')];await boot({S:{mission:0,rush:{id:null,n:0}}});expect(G.weatherAt('meadow').k).toBe('clear');expect(G.goldOdds('x')).toBe(1/60);expect(said).toEqual([])});
 test('strange answers are left out, and nothing runs longer than an hour',async()=>{for(const a of[null,{},[null],'x',Error('no')]){answer=a;await boot();expect(G.weatherAt('town').k).toBe('clear')}answer=[ev('constructor'),ev('points'),ev('storm',-5),ev('gold',1e12)];await boot();expect(G.mapChips('town')).toBe('<span class="chip" style="background:var(--sun)">Golden rush 0/3, 60 min</span><old>')});
 test('the save keeps the count, and a broken one starts at none',async()=>{answer=[];await boot();const h={obj:o=>o&&typeof o==='object'?o:{},num:(x,a,b)=>Math.min(b,Math.max(a,Number(x)||0))},load=rush=>{const f=G.fresh();G.cleanPlus(f,{rush},null,h);return f.rush};expect(load({id:'e1',n:2})).toEqual({id:'e1',n:2});expect(load({id:'e1',n:99}).n).toBe(3);for(const x of[undefined,null,7,{id:'<b>',n:1},{id:null,n:2}])expect(load(x)).toEqual({id:null,n:0})})});
