// @vitest-environment node
// The password in front of the admin page. Starts the real scripts/admin.mjs with a password of its own. It never gets as far as asking Convex.
import {execFile,spawn} from 'node:child_process';
import {mkdtemp,readFile,rm,stat} from 'node:fs/promises';
import http from 'node:http';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {afterAll,afterEach,beforeAll,expect,test} from 'vitest';

const GOOD='a test passphrase é',ROOT=new URL('..',import.meta.url).pathname;let dir,file,env,PORT=4300+process.pid%1000,child,out='';
const node=(args,input,e=env)=>new Promise(ok=>{const p=execFile(process.execPath,args,{cwd:ROOT,env:e},(x,a,b)=>ok({code:x?.code??0,text:a+b}));p.stdin.end(input)}),set=(s,e)=>node(['scripts/admin-password.mjs'],s,e);
const ask=(method,path,headers={},body)=>new Promise((ok,no)=>{const q=http.request({host:'127.0.0.1',port:PORT,method,path,headers},r=>{let s='';r.on('data',c=>s+=c);r.on('end',()=>ok({n:r.statusCode,s,h:r.headers}))});q.on('error',no);q.end(body)});
const post=(fn,t,a={},h={})=>ask('POST','/api/'+fn,{...(t===undefined?{}:{'x-admin':t}),...h},JSON.stringify(a)),enter=password=>post('enter','',{password}),token=async()=>JSON.parse((await enter(GOOD)).s).value;
async function start(){PORT++;out='';child=spawn(process.execPath,['scripts/admin.mjs','--local'],{cwd:ROOT,env:{...env,PORT}});child.stderr.on('data',c=>out+=c);await new Promise((ok,no)=>{child.stdout.on('data',c=>{out+=c;if(/Stop it/.test(out))ok()});child.on('exit',()=>no(Error(out)))})}
beforeAll(async()=>{dir=await mkdtemp(join(tmpdir(),'pq-admin-'));file=join(dir,'sub','password.json');env={...process.env,ADMIN_PASSWORD_FILE:file};await set(GOOD+'\n')});
afterEach(()=>{child?.kill();child=null});afterAll(()=>rm(dir,{recursive:true}));

test('only a salted hash is kept, for this user only, and it is another one every time',async()=>{const a=await readFile(file,'utf8');expect((await stat(file)).mode&0o777).toBe(0o600);expect(a).not.toContain(GOOD);const r=await set(GOOD);expect(r.text).not.toContain(GOOD);expect(JSON.parse(a).N).toBe(2**17);expect(JSON.parse(await readFile(file,'utf8')).hash).not.toBe(JSON.parse(a).hash);expect((await set('too short')).code).toBe(1)});
test('without a password there is no page',async()=>{const r=await node(['scripts/admin.mjs','--local'],'',{...env,ADMIN_PASSWORD_FILE:join(dir,'none.json'),PORT:'4299'});expect(r.code).toBe(1);expect(r.text).toMatch(/Set a password first/)});
test('the page tells nothing before the password, and no call gets through',async()=>{await start();const p=await ask('GET','/');expect(p.n).toBe(200);const{hash,salt}=JSON.parse(await readFile(file,'utf8'));for(const x of[GOOD,hash,salt])expect(p.s).not.toContain(x);expect(p.s).toContain('<main hidden>');expect(p.h['set-cookie']).toBeUndefined();expect(p.h['content-security-policy']).toMatch(/default-src 'none'; script-src 'nonce-[\w+/=]{24}'/);
 for(const fn of['counts','watch','look','pause','resume','start','stop','lock','nothing'])for(const t of['','x','undefined','__proto__','0'.repeat(64)])expect((await post(fn,t)).n).toBe(401);expect((await post('counts')).n).toBe(404);for(const path of['/admin.html','/../package.json','/scripts/admin-password.mjs','/api/enter','/?x'])expect((await ask('GET',path)).n).toBe(404)});
test('the right password opens it, and Lock closes it at once',async()=>{await start();for(const x of['',null,GOOD+' ',GOOD.slice(1)])expect((await enter(x)).n).toBe(401);const t=await token(),u=await token();expect(u).not.toBe(t);expect((await post('nothing',t)).n).toBe(404);expect((await post('lock',t)).n).toBe(200);expect((await post('nothing',t)).n).toBe(401);expect((await post('nothing',u)).n).toBe(404)});
test('another website cannot use it',async()=>{await start();const t=await token();expect(t).toMatch(/^[0-9a-f]{64}$/);for(const h of[{host:'evil.test'},{origin:'https://evil.test'},{origin:'null'},{origin:'http://127.0.0.1:1'}])expect((await post('nothing',t,{},h)).n).toBe(403);expect((await ask('OPTIONS','/api/enter',{'access-control-request-headers':'x-admin'})).h['access-control-allow-origin']).toBeUndefined()});
test('guessing is stopped, also many at once, and nothing of it is logged',async()=>{await start();const l=await Promise.all(Array.from({length:20},()=>enter('wrong guess 123')));expect(l.filter(r=>r.n===401)).toHaveLength(1);for(let i=0;i<4;i++)expect((await enter('wrong guess 123')).n).toBe(401);const r=await enter(GOOD);expect(r.n).toBe(429);expect(r.s).toMatch(/Wait \d+ seconds/);expect(out).toMatch(/5 wrong passwords/);expect(out).not.toMatch(/guess|passphrase/)});
