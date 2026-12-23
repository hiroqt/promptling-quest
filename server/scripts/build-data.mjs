// Writes convex/lib/gamedata.js from the game's own data files, so the server and the browser fight with the same numbers.
// Run it after changing models or skills in js/data.js or js/models.js:  npm run data
import {readFileSync,writeFileSync} from 'node:fs';
import genes from './genes.json' with {type:'json'};
import vm from 'node:vm';
const js=f=>new URL('../../js/'+f,import.meta.url),out=new URL('../convex/lib/gamedata.js',import.meta.url);
const box={};box.window=box;vm.createContext(box);
for(const f of['data.js','models.js'])vm.runInContext(readFileSync(js(f),'utf8'),box,{filename:f});
const G=box.G,rows=(o,f)=>Object.keys(o).map(k=>`  ${JSON.stringify(k)}:${JSON.stringify(f(o[k],k))}`).join(',\n');
const used=new Set(Object.values(G.SPECIES).flatMap(s=>s.skills)),skills={};
for(const id of used){if(!G.SKILLS[id])throw Error('Unknown skill '+id);skills[id]=G.SKILLS[id]}
const bare=Object.keys(G.SPECIES).filter(id=>!(id in genes)&&!G.RARE.includes(id));if(bare.length)console.warn(`Without a gene, so without a handicap: ${bare.join(', ')}. Run: npm run balance`);
const txt=`// GENERATED from js/data.js and js/models.js. Do not edit. Rebuild: cd server && npm run data
// rank = reasoning effort 1 to 6. The numbers in base and pow are the ones the game uses.
// gene = online handicap on hp, atk, def and spd, found by scripts/balance.mjs. G.stats reads it as m.gene.
export const VER_MUL=${JSON.stringify(G.VERS.map(v=>v.mul))};
export const BEATS=${JSON.stringify(Object.fromEntries(Object.entries(G.TYPES).map(([k,v])=>[k,v.beats])))};
export const RARE=${JSON.stringify(G.RARE)};
export const SKILLS={
${rows(skills,s=>({type:s.type,kind:s.kind,pow:s.pow,acc:s.acc,cost:s.cost}))}
};
export const SPECIES={
${rows(G.SPECIES,(s,id)=>({type:s.type,rank:G.EFFORT[s.effort].rank,base:s.base,skills:s.skills,ult:{type:s.ult.type,pow:s.ult.pow},gene:genes[id]??0}))}
};
`;
writeFileSync(out,txt);console.log(`${Object.keys(G.SPECIES).length} species, ${used.size} skills, ${(txt.length/1024).toFixed(1)} KB`);
