// Day and night. One full day lasts ten minutes and runs while you walk or fight. S.clock = seconds since sunrise.
{
G.DAY=600;
const SUN=[[300,'Day'],[330,'Dusk'],[570,'Night'],[600,'Dawn']];
// 0 in daylight, 1 at night, sliding for half a minute at dusk and dawn
G.dark=()=>{const t=G.S.clock;return t<300?0:t<330?(t-300)/30:t<570?1:Math.max(0,1-(t-570)/30)};
G.isNight=()=>G.dark()>.5;
G.dayPart=()=>SUN.find(s=>G.S.clock<s[0])?.[1]||'Day';
G.tickClock=dt=>{G.S.clock=(G.S.clock+dt)%G.DAY};
G.nightOnly=(z,sp)=>!!G.ZONES[z].night?.includes(sp);
// ultra models walk the maps at night only after their boss has fallen
const AFTER={mythos:'beat_agi',gptimg:'beat_lair_dream',suno:'beat_lair_stage',omni:'beat_lair_reel'};
G.hidden=sp=>!!AFTER[sp]&&!G.S.flags[AFTER[sp]];
// species that can appear on a map right now
G.wildNow=z=>G.ZONES[z].wild.filter(([sp])=>!G.hidden(sp)&&(G.isNight()||!G.nightOnly(z,sp))).map(([sp,n])=>[sp,G.nightOnly(z,sp)?n*2:n]);
// ---- lighting: a dark sheet with light pools punched into it, multiplied over the finished map ----
const lm=document.createElement('canvas'),x=lm.getContext('2d'),NIGHT=[70,74,190];
const sheet=k=>`rgb(${NIGHT.map(v=>Math.round(255+(v-255)*k)).join()})`;
// lights: [x,y,radius,colour,strength] in the units c is using now
G.nightfall=(c,k,lights)=>{if(k<=.01)return;const w=c.canvas.width,h=c.canvas.height;if(lm.width!==w||lm.height!==h){lm.width=w;lm.height=h}
 x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle=sheet(k);x.fillRect(0,0,w,h);x.setTransform(c.getTransform());for(const[a,b,r,col,v]of lights)G.glow(x,a,b,r,col,(v??1)*k);
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='multiply';c.drawImage(lm,0,0);c.restore()};
G.nightTint=(c,k,x0,y0,w,h)=>{if(k<=.01)return;c.save();c.globalCompositeOperation='multiply';c.fillStyle=sheet(k);c.fillRect(x0,y0,w,h);c.restore()};
// small pixel sun or moon for the map screen
G.dayIcon=()=>{const n=G.isNight();return`<svg viewBox="0 0 9 9" width="18" height="18" shape-rendering="crispEdges" aria-hidden="true">${n?'<path d="M3 0h3v1h-1v1h-1v3h1v1h3v1h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1z" fill="#7a4dff"/>':'<path d="M4 0h1v1h-1zM4 8h1v1h-1zM0 4h1v1h-1zM8 4h1v1h-1zM1 1h1v1h-1zM7 1h1v1h-1zM1 7h1v1h-1zM7 7h1v1h-1zM3 2h3v1h1v3h-1v1h-3v-1h-1v-3h1z" fill="#e06a00"/>'}</svg>`};
}
