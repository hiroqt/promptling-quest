// The Sound tab in the laptop: three volume sliders, sound on or off, and the shake. Saved with the game
{
const lid=G.scenes.lid,ROW=[['mus','Music','Songs on the maps and in battle'],['sfx','Effects','Hits, steps, buttons and weather'],['voc','Voices','The cries of your models']];
lid.settings=function(){const S=G.S,q=S.snd,row=([k,n,d])=>`<div class="mixr"><label for="mx-${k}"><b>${n}</b><small>${d}</small></label><input type="range" id="mx-${k}" data-mix="${k}" min="0" max="100" step="5" value="${q[k]}" style="--v:${q[k]}%"><output>${q[k]}</output></div>`;
 return`<h2>Sound</h2><div class="mixs ${S.muted?'off':''}">${ROW.map(row).join('')}</div><div class="hch"><button class="btn ${S.muted?'hot':''}" data-set="mute" aria-pressed="${S.muted}">${S.muted?'Turn sound on':'Turn all sound off'}</button><button class="btn" data-set="reset">Reset sliders</button></div>
 <h2>Shake</h2>${G.canRumble()?`<p>Your phone shakes a little on big hits.</p><button class="btn ${q.rum?'sun':''}" data-set="rum" aria-pressed="${!!q.rum}">${q.rum?'Shake is on':'Shake is off'}</button>`:'<p>This device cannot shake. Android phones can, iPhones and computers cannot.</p>'}`};
const say=k=>k==='voc'?G.cry(G.party()[0].sp,'happy'):k==='sfx'?G.sfx('hit',{type:'code',big:1.2}):0;
document.addEventListener('input',e=>{const k=e.target.dataset?.mix;if(!k)return;const v=+e.target.value;G.S.snd[k]=v;e.target.style.setProperty('--v',v+'%');e.target.nextElementSibling.textContent=v;G.setMix()});
document.addEventListener('change',e=>{const k=e.target.dataset?.mix;if(k){G.save();say(k)}});
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-set]');if(!b||G.scene!==lid)return;const S=G.S,a=b.dataset.set;if(a==='mute')G.setMute(!S.muted);if(a==='reset'){S.snd={...S.snd,mus:80,sfx:80,voc:80};G.setMix()}if(a==='rum'){S.snd.rum=S.snd.rum?0:1;G.rumble([60,40,90])}G.sfx('click');G.save();lid.render()});
}
