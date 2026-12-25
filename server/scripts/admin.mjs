// The admin page:  npm run admin            the live server
//                  npm run admin -- --local the one from `npm run dev`
// It runs on this computer only and asks Convex with the login of `npx convex login`, so there is no admin address on the internet.
// The page is empty until the password is right (admin-password.mjs). Then the tab gets a random token, and every call needs it.
import {execFile} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {load,matches} from './admin-password.mjs';

const local=process.argv.includes('--local'),PORT=+process.env.PORT||4180,HOSTS=[`127.0.0.1:${PORT}`,`localhost:${PORT}`];
const root=fileURLToPath(new URL('..',import.meta.url)),cli=root+'node_modules/convex/bin/main.js',CALLS=['counts','watch','look','pause','resume','start','stop'],DOES=CALLS.slice(3);
const run=(fn,args)=>new Promise((ok,no)=>execFile(process.execPath,[cli,'run',...(local?[]:['--prod']),'admin:'+fn,JSON.stringify(args)],{cwd:root,maxBuffer:2e7,timeout:30000,env:{...process.env,...(local?{CONVEX_AGENT_MODE:'anonymous'}:{})}},(e,out,err)=>{
 if(!e)try{return ok(JSON.parse(out.trim()||'null'))}catch{return no(Error('Convex sent an answer this page cannot read.'))}
 const s=(err||e.message).replace(/\x1b\[[0-9;]*m/g,'');no(Error(/could not find function/i.test(s)?'This server does not have the admin functions yet. Run "npx convex deploy" first.':/Uncaught Error: (.+)/.exec(s)?.[1]||s.trim().split('\n').slice(0,3).join(' ').slice(0,300)))}));

const secret=await load().catch(e=>{console.error(e.message);process.exit(1)});if(!secret){console.error('Set a password first:  npm run admin:password');process.exit(1)}

// ---- signing in ----
const STAY=2*3600000,FREE=5,sessions=new Map;let wrong=0,until=0,checking=false;
const inside=t=>{const end=sessions.get(t);if(end>Date.now())return true;sessions.delete(t);return false};
// One guess at a time, and after five wrong ones a wait that doubles from 30 seconds to 15 minutes. The wait refuses the right password too
async function enter(password){const left=until-Date.now();if(left>0)return[429,{error:`Too many wrong tries. Wait ${left>90000?Math.ceil(left/60000)+' minutes':Math.ceil(left/1000)+' seconds'}.`}];if(checking)return[429,{error:'One try at a time.'}];
 checking=true;try{if(await matches(password,secret)){wrong=0;const t=randomBytes(32).toString('hex');sessions.set(t,Date.now()+STAY);return[200,{value:t}]}
  if(++wrong>=FREE){until=Date.now()+Math.min(900000,30000*2**(wrong-FREE));console.log(`${new Date().toLocaleString()}: ${wrong} wrong passwords in a row`)}return[401,{error:'That is not the password.'}]}finally{checking=false}}

const HEAD={'Cache-Control':'no-store','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Cross-Origin-Opener-Policy':'same-origin'};
createServer(async(q,r)=>{const say=(n,type,body,more)=>{r.writeHead(n,{...HEAD,'Content-Type':type,...more});r.end(body)},json=(n,o)=>say(n,'application/json',JSON.stringify(o));
 try{
  // other websites in the same browser can reach this port too: the name must be ours, and x-admin makes the browser ask first, which is never allowed
  if(!HOSTS.includes(q.headers.host)||q.headers.origin&&!HOSTS.includes(q.headers.origin.replace('http://','')))return say(403,'text/plain','No');
  if(q.method==='GET'&&q.url==='/'){const n=randomBytes(16).toString('base64');return say(200,'text/html; charset=utf-8',(await readFile(new URL('admin.html',import.meta.url),'utf8')).replace('__NONCE__',n).replace('__WHERE__',local?'local':'live'),
   {'Content-Security-Policy':`default-src 'none'; script-src 'nonce-${n}'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`})}
  const fn=q.url.slice(5),t=q.headers['x-admin'];if(q.method!=='POST'||!q.url.startsWith('/api/')||t===undefined)return say(404,'text/plain','Not here');
  if(fn!=='enter'&&!inside(t))return json(401,{error:'Enter the password first.'});
  q.setEncoding('utf8');let s='';for await(const c of q){s+=c;if(s.length>5000)return json(413,{error:'Too long.'})}
  const a=JSON.parse(s||'{}');if(fn==='enter')return json(...await enter(a.password));if(fn==='lock'){sessions.delete(t);return json(200,{value:null})}
  if(!CALLS.includes(fn))return say(404,'text/plain','Not here');
  json(200,{value:await run(fn,DOES.includes(fn)?a:{...a,now:Date.now()})});
 }catch(e){json(500,{error:e instanceof SyntaxError?'This is not a request of the page.':e.message})}
}).listen(PORT,'127.0.0.1',()=>console.log(`Admin page of the ${local?'local':'LIVE'} server: http://127.0.0.1:${PORT}\nStop it with Ctrl+C.`));
