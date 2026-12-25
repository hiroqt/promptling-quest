// Keeping a save safe: the backup, a full storage, and two tabs. Runs the real js/core.js on a storage made of a Map.
import {expect,test} from 'vitest';
import {loadGame} from './game.js';

const KEY='promptling-quest-1',BAK=KEY+'-bak',TAB=KEY+'-tab';
function disk(){const m=new Map;let room=Infinity;return{m,limit:n=>room=n,getItem:k=>m.get(k)??null,setItem(k,v){let n=v.length;for(const[q,w]of m)if(q!==k)n+=w.length;if(n>room)throw Error('full');m.set(k,String(v))},removeItem:k=>m.delete(k)}}
function open(d){const on={},G=loadGame(Math.random,d,(k,f)=>(on[k]??=[]).push(f));G.S=G.load()||G.fresh();return{G,fire:(k,e)=>on[k]?.forEach(f=>f(e))}}
const play=(G,tokens)=>{G.S.started=true;G.S.mons=[{uid:1,sp:'haiku'}];G.S.tokens=tokens;return G.save()};

test('a save comes back, and starting the game copies it to the backup',()=>{const d=disk();expect(play(open(d).G,7)).toBe(true);expect(d.m.has(BAK)).toBe(false);const{G}=open(d);expect(G.S.tokens).toBe(7);expect(G.restored).toBeFalsy();expect(d.m.get(BAK)).toBe(d.m.get(KEY))});
test('a broken, empty or missing save falls back to the backup',()=>{for(const bad of['{"v":1,"star','{"v":1,"started":true,"mons":[]}','null',undefined]){const d=disk();play(open(d).G,7);open(d);bad===undefined?d.m.delete(KEY):d.m.set(KEY,bad);const{G}=open(d);expect(G.S.tokens).toBe(7);expect(G.restored).toBe(true)}});
test('starting over removes the backup too',()=>{const d=disk();play(open(d).G,7);const{G}=open(d);G.wipe();expect(open(d).G.S.started).toBe(false)});
test('a full storage gives up the backup first, and then says so',()=>{const d=disk();play(open(d).G,7);const{G}=open(d),n=d.m.get(KEY).length;d.limit(n+20);expect(play(G,8)).toBe(true);expect(d.m.has(BAK)).toBe(false);d.limit(10);expect(play(G,9)).toBe(false);expect(JSON.parse(d.m.get(KEY)).tokens).toBe(8)});
test('only the newest tab writes',()=>{const d=disk(),a=open(d);play(a.G,7);d.m.set(TAB,'another');expect(play(a.G,1)).toBe(false);expect(a.G.asleep).toBe(true);expect(JSON.parse(d.m.get(KEY)).tokens).toBe(7);const b=open(disk());play(b.G,5);b.fire('storage',{key:TAB,newValue:'another'});expect(b.G.asleep).toBe(true);expect(b.G.save()).toBe(false)});
test('leaving the page saves',()=>{const d=disk(),a=open(d);play(a.G,7);a.G.S.tokens=70;a.fire('pagehide',{});expect(JSON.parse(d.m.get(KEY)).tokens).toBe(70)});
