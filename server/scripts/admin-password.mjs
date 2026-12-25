// The password of the admin page. Set or change it:  npm run admin:password
// Only a salted scrypt hash is kept, in a file of your own user account and outside this folder: the repository is public.
// The password itself is never stored, logged or sent back.
import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {chmod,mkdir,readFile,rename,writeFile} from 'node:fs/promises';
import {homedir} from 'node:os';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';

export const FILE=process.env.ADMIN_PASSWORD_FILE||join(homedir(),'.config','promptling-quest','admin-password.json'),MIN=12,MAX=200;
// N = the work for one guess. 2^17 takes about 0.3 s and 128 MB, for us and for somebody who stole the file
const COST={N:2**17,r:8,p:1},derive=(password,salt,{N,r,p})=>new Promise((ok,no)=>scrypt(password.normalize('NFC'),salt,32,{N,r,p,maxmem:256*N*r},(e,k)=>e?no(e):ok(k)));

export async function save(password,cost=COST){if(password.length<MIN||password.length>MAX)throw Error(`Use ${MIN} to ${MAX} characters.`);
 const salt=randomBytes(16),hash=await derive(password,salt,cost),tmp=FILE+'.new';await mkdir(dirname(FILE),{recursive:true,mode:0o700});
 await writeFile(tmp,JSON.stringify({...cost,salt:salt.toString('hex'),hash:hash.toString('hex')}),{mode:0o600});await chmod(tmp,0o600);await rename(tmp,FILE)}
// null when no password was set yet
export async function load(){let s;try{s=await readFile(FILE,'utf8')}catch(e){if(e.code==='ENOENT')return null;throw e}const o=JSON.parse(s),salt=Buffer.from(o.salt,'hex'),hash=Buffer.from(o.hash,'hex');if(hash.length!==32||salt.length<16)throw Error('The password file is damaged. Run "npm run admin:password".');return{N:o.N,r:o.r,p:o.p,salt,hash}}
export const matches=async(password,k)=>typeof password==='string'&&password.length<=MAX&&timingSafeEqual(await derive(password,k.salt,k),k.hash);

// asks without showing what is typed. Never an argument of the command: those end up in the history and the process list
function ask(text){return new Promise((ok,no)=>{const i=process.stdin;let s='';i.setRawMode(true);i.resume();i.setEncoding('utf8');
 const end=()=>{i.setRawMode(false);i.pause();i.off('data',on);process.stdout.write('\n')},on=d=>{for(const c of d){if(c==='\r'||c==='\n'){end();return ok(s)}if(c==='\x03'){end();return no(Error('Nothing changed.'))}if(c==='\x7f'||c==='\b')s=s.slice(0,-1);else if(c>=' ')s+=c}};i.on('data',on);
 // only now: what is typed before the terminal stops showing it would be seen
 process.stdout.write(text)})}
if(process.argv[1]===fileURLToPath(import.meta.url))try{let a;
 if(process.stdin.isTTY){a=await ask('New admin password: ');if(await ask('Once more: ')!==a)throw Error('The two are not the same. Nothing changed.')}
 else{a='';for await(const c of process.stdin)a+=c;a=a.replace(/\r?\n$/,'')}
 await save(a);console.log(`Password set. Its hash is in ${FILE}. Restart the admin page if it is running.`)}catch(e){console.error(e.message);process.exitCode=1}
