// WebAudio engine, no files. Instruments -> buses (reverb, compressor) -> adaptive tracks, layered sfx, species voices.
// G.music(name) picks a track, G.tension(0..1) adds layers, G.musicMode('catch'|'hush'|null) overrides it for suspense beats.
{
let ac,out,musB,sfxB,ambB,vocB,revV,crB,nh,PW={},duck,mlp,revM,revS,nb,track=null,nx=0,st=0,tm,mode=null,ten=.2,tenT=.2,heart=0,nextHeart=0,amb=[],last={};
const hz=n=>440*2**((n-69)/12),R=Math.random,now=()=>ac.currentTime,cl=(v,a,b)=>v<a?a:v>b?b:v;
function build(){ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();const cp=ac.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.2;const lim=ac.createWaveShaper(),cu=new Float32Array(2049);for(let i=0;i<2049;i++){const x=(i-1024)/1024*3,q=Math.abs(x);cu[i]=Math.sign(x)*(q<.6?q:.6+.36*Math.tanh((q-.6)/.36))}lim.curve=cu;const pre=ac.createGain();pre.gain.value=1/3;out.connect(cp).connect(pre).connect(lim).connect(ac.destination); // soft limiter: linear to .6, never above .96

 const g=(v,to)=>{const n=ac.createGain();n.gain.value=v;n.connect(to);return n};
 mlp=ac.createBiquadFilter();mlp.type='lowpass';mlp.frequency.value=18000;mlp.connect(out);duck=g(1,mlp);musB=g(.5,duck);sfxB=g(.8,out);ambB=g(1,duck);vocB=g(.8,out);
 const n=ac.sampleRate*2.4|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const a=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const k=i/n;lp+=((R()*2-1)-lp)*(1-k*.75);a[i]=lp*(1-k)**2.6}}
 const cv=ac.createConvolver();cv.buffer=ir;cv.connect(g(.55,out));revM=g(1,cv);const d2=g(1,cv);revS=d2;revV=g(1,cv);
 // 8-bit colour: a 5-bit staircase bus, narrow pulse waves and sample-held noise
 crB=ac.createGain();{const ws=ac.createWaveShaper(),q=new Float32Array(1025);for(let i=0;i<1025;i++)q[i]=Math.round((i-512)/512*14)/14;ws.curve=q;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=9500;crB.connect(ws).connect(f).connect(sfxB)}
 for(const[k,du]of[['p12',.125],['p25',.25]]){const re=new Float32Array(33),im=new Float32Array(33);for(let i=1;i<33;i++){re[i]=Math.sin(2*Math.PI*i*du)/(i*Math.PI)*1.6;im[i]=(1-Math.cos(2*Math.PI*i*du))/(i*Math.PI)*1.6}PW[k]=ac.createPeriodicWave(re,im,{disableNormalization:true})}
 nh=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);{const h=nh.getChannelData(0);let v=0;for(let i=0;i<h.length;i++){if(i%7===0)v=Math.round((R()*2-1)*7)/7;h[i]=v}}
 nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1}
G.audioUnlock=()=>{if(ac){if(ac.state==='suspended')ac.resume();return}try{build();G.setMix();G.setMute(G.S?.muted);if(G.wantTrack)G.music(G.wantTrack)}catch(e){ac=null}};
G.setMute=m=>{if(G.S)G.S.muted=!!m;if(ac)out.gain.setTargetAtTime(m?0:.85,now(),.02)};
// the mixer: 0 to 100 for music, effects and voices. 80 is the sound the game was made with. Echo follows its own slider
G.setMix=()=>{if(!ac)return;const q=G.S?.snd||{},k=n=>((q[n]??80)/80)**1.5,set=(b,v)=>b.gain.setTargetAtTime(v,now(),.03),m=k('mus'),f=k('sfx'),v=k('voc');set(musB,.5*m);set(revM,m);set(sfxB,.8*f);set(revS,f);set(ambB,f);set(vocB,.8*v);set(revV,v)};
// weather sound under everything else: kind and strength 0..1
let bedN=null,bedK=null;G.bed=(kind,v=0)=>{if(!ac)return;const O={rain:['bandpass',2600,.5,.11],storm:['bandpass',1700,.4,.2],wind:['bandpass',480,1.1,.16],fog:['lowpass',240,.6,.09]}[kind];if(bedN&&(bedK!==kind||!O)){const b=bedN;b.g.gain.setTargetAtTime(0,now(),.4);b.s.stop(now()+2);b.l.stop(now()+2);bedN=bedK=null}if(!O)return;
 if(!bedN){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();s.buffer=nb;s.loop=true;f.type=O[0];f.frequency.value=O[1];f.Q.value=O[2];g.gain.value=0;l.frequency.value=kind==='wind'?.17:.07;lg.gain.value=O[1]*(kind==='wind'?.45:.12);l.connect(lg).connect(f.frequency);s.connect(f).connect(g).connect(ambB);s.start();l.start();bedN={s,g,l};bedK=kind}bedN.g.gain.setTargetAtTime(O[3]*v,now(),.25)};
// phones that can shake do so on big hits. p = milliseconds, or [shake, rest, shake]
G.canRumble=()=>!!navigator.vibrate&&matchMedia('(pointer:coarse)').matches;
G.rumble=p=>{if(G.S?.snd?.rum&&G.canRumble())try{navigator.vibrate(p)}catch(e){}};
// one voice: o={f,f2,t,d,type,v,a,det:[cents],lp,lp2,q,ft,pan,rev,bus,vib,hold}
function tone(o){const t=o.t??now(),d=o.d||.2,bus=o.bus||sfxB,g=ac.createGain(),a=o.a??.004,v=o.v??.2;let head=g;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);if(o.hold)g.gain.setValueAtTime(v,t+Math.max(a,d*o.hold));g.gain.exponentialRampToValueAtTime(.0008,t+d);
 if(o.lp){const f=ac.createBiquadFilter();f.type=o.ft||'lowpass';f.Q.value=o.q??1;f.frequency.setValueAtTime(o.lp,t);if(o.lp2)f.frequency.exponentialRampToValueAtTime(Math.max(30,o.lp2),t+d);f.connect(g);head=f}
 let tail=g;if(o.pan){const p=ac.createStereoPanner();p.pan.value=cl(o.pan,-1,1);g.connect(p);tail=p}tail.connect(bus);if(o.rev){const s=ac.createGain();s.gain.value=o.rev;tail.connect(s).connect(bus===musB?revM:bus===vocB?revV:revS)}
 for(const c of o.det||[0]){const s=ac.createOscillator();if(PW[o.type])s.setPeriodicWave(PW[o.type]);else s.type=o.type||'triangle';s.detune.value=c;s.frequency.setValueAtTime(Math.max(18,o.f),t);if(o.f2)s.frequency.exponentialRampToValueAtTime(Math.max(18,o.f2),t+d);
  if(o.pts)for(const[k,f]of o.pts)s.frequency.exponentialRampToValueAtTime(Math.max(18,f),t+d*k);
  if(o.vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=o.vib[0];lg.gain.value=o.vib[1];l.connect(lg).connect(s.frequency);l.start(t);l.stop(t+d+.05)}
  if(o.fm){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=o.f*o.fm[0];lg.gain.setValueAtTime(o.f*o.fm[1],t);lg.gain.exponentialRampToValueAtTime(1,t+d);l.connect(lg).connect(s.frequency);l.start(t);l.stop(t+d+.05)}
  s.connect(head);s.start(t);s.stop(t+d+.05)}}
function noise(o){const t=o.t??now(),d=o.d||.2,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),bus=o.bus||sfxB;s.buffer=nb;s.loop=true;f.type=o.ft||'bandpass';f.Q.value=o.q??.8;f.frequency.setValueAtTime(o.f||1000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v??.2,t+(o.a??.003));g.gain.exponentialRampToValueAtTime(.0008,t+d);let tail=g;s.connect(f).connect(g);if(o.pan){const p=ac.createStereoPanner();p.pan.value=cl(o.pan,-1,1);g.connect(p);tail=p}tail.connect(bus);if(o.rev){const q=ac.createGain();q.gain.value=o.rev;tail.connect(q).connect(bus===musB?revM:bus===vocB?revV:revS)}s.start(t,R()*1.5);s.stop(t+d+.05)}
// stepped console noise: pitch and volume fall in hard steps, like a classic explosion channel
function crunch(o){const t=o.t??now(),d=o.d||.25,n=o.n||8,s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner();s.buffer=nh;s.loop=true;p.pan.value=cl(o.pan||0,-1,1);for(let i=0;i<n;i++){const k=i/n;s.playbackRate.setValueAtTime(o.r0*(o.r1/o.r0)**k,t+d*k);g.gain.setValueAtTime(Math.max(.0001,(o.v??.4)*Math.round((1-k)**1.3*15)/15),t+d*k)}g.gain.setValueAtTime(0,t+d);s.connect(g).connect(p).connect(o.bus||sfxB);if(o.rev){const q=ac.createGain();q.gain.value=o.rev;p.connect(q).connect(revS)}s.start(t,R()*.9);s.stop(t+d+.02)}
// quick run of notes on the crushed bus
const run=(t,ns,g,o)=>ns.forEach((n,i)=>tone({f:hz(n),t:t+i*g,d:g*1.4,bus:crB,type:'p25',v:.2,...o}));
// ---- instruments (midi note, time, length, volume) ----
const M=o=>tone({...o,bus:musB}),MN=o=>noise({...o,bus:musB});
const I={
 marimba:(n,t,d,v=.3)=>{M({f:hz(n),t,d:.42,v,rev:.25});M({f:hz(n)*4,t,d:.09,v:v*.35,type:'sine'})},
 pluck:(n,t,d,v=.22)=>M({f:hz(n),t,d:.36,v,type:'sawtooth',det:[-6,6],lp:3200,lp2:500,rev:.25}),
 flute:(n,t,d,v=.22)=>{M({f:hz(n),t,d:Math.max(.3,d*1.5),v,a:.04,hold:.6,type:'triangle',vib:[5.2,hz(n)*.006],rev:.4});MN({t,d:.09,f:hz(n)*2,v:v*.18})},
 bell:(n,t,d,v=.2)=>M({f:hz(n),t,d:1.5,v,type:'sine',fm:[3.51,1.6],rev:.6}),
 lead:(n,t,d,v=.16)=>M({f:hz(n),t,d:Math.max(.16,d*1.3),v,type:'square',det:[-7,7],lp:2600,lp2:900,hold:.4,rev:.25}),
 pad:(ns,t,d,v=.06,lp=900)=>ns.forEach((n,i)=>M({f:hz(n),t,d,v,a:d*.25,hold:.7,type:'sawtooth',det:[-9,8],lp,pan:(i%2?1:-1)*.4,rev:.5})),
 bass:(n,t,d,v=.3)=>{M({f:hz(n),t,d,v,type:'triangle',hold:.5});M({f:hz(n),t,d:d*.7,v:v*.35,type:'sawtooth',lp:700,lp2:150})},
 stac:(n,t,v=.14,lp=1200,pan=0)=>M({f:hz(n),t,d:.13,v,a:.006,type:'sawtooth',det:[-11,0,10],lp,lp2:lp*.45,q:1.6,pan,rev:.18}),
 brass:(n,t,d,v=.13)=>M({f:hz(n),t,d,v,a:.05,hold:.65,type:'sawtooth',det:[-8,0,8],lp:500,lp2:2300,q:1.2,rev:.45}),
 choir:(ns,t,d,v=.07)=>ns.forEach((n,i)=>{for(const[f,k]of[[640,1],[1080,.7]])M({f:hz(n),t,d,v:v*k,a:d*.2,hold:.75,type:'sawtooth',det:[-12,10],lp:f,ft:'bandpass',q:4,pan:(i-1)*.45,vib:[4.6,hz(n)*.008],rev:.9})}),
 trem:(n,t,d,v=.05)=>{const k=Math.round(d/.07);for(let i=0;i<k;i++)M({f:hz(n),t:t+i*d/k,d:.09,v:v*(.4+.6*i/k),type:'sawtooth',det:[-8,9],lp:3800,pan:i%2?.5:-.5,rev:.3})},
 taiko:(t,v=.7,f=95)=>{M({f:f*1.7,f2:f*.5,t,d:.42,v:v*.85,type:'sine',rev:.3});M({f:f*3.4,f2:f*1.6,t,d:.16,v:v*.4,rev:.25});MN({t,d:.07,f:900,v:v*.4,ft:'lowpass'})},
 kick:(t,v=.8)=>M({f:150,f2:42,t,d:.2,v,type:'sine'}),snare:(t,v=.22)=>{MN({t,d:.15,f:1900,v,ft:'highpass',rev:.2});M({f:210,f2:130,t,d:.09,v:v*.8})},
 hat:(t,v=.06)=>MN({t,d:.035,f:8000,v,ft:'highpass'}),shake:(t,v=.05)=>MN({t,d:.07,a:.02,f:5200,v}),
 tick:(t,hi,v=.2)=>{M({f:hi?2300:1650,t,d:.035,v,type:'square',lp:3000,ft:'bandpass',q:5,rev:.35});MN({t,d:.02,f:4200,v:v*.6})},
 beat:(t,v=.9)=>{for(const[o,k]of[[0,1],[.2,.72]]){M({f:74,f2:36,t:t+o,d:.2,v:v*k*.8,type:'sine'});M({f:205,f2:88,t:t+o,d:.13,v:v*k*.42});MN({t:t+o,d:.05,f:380,v:v*k*.4,ft:'lowpass'})}},
 riser:(t,d,v=.12)=>{MN({t,d,a:d*.92,f:300,f2:6500,v});M({f:110,f2:880,t,d,a:d*.92,v:v*.5,type:'sawtooth',lp:1800})}};
// ---- exploring tracks: melody 64 steps (0 = rest), one bass root a bar ----
const L=s=>s.split(' ').map(x=>x==='.'?0:+x);
const W=G.TUNES={
title:{b:112,i:'pluck',r:[48,45,41,43],l:L('72 . 76 . 79 . 76 . 84 . 83 . 79 . 76 . 72 . 76 . 81 . 76 . 79 . 76 . 72 . . . 69 . 72 . 77 . 72 . 81 . 79 . 77 . 72 . 71 . 74 . 79 . 74 . 83 . 81 . 79 . . .')},
town:{b:98,i:'marimba',r:[48,53,45,43],l:L('76 . . 79 . . 84 . . 83 . . 79 . . . 77 . . 81 . . 84 . . 81 . . 77 . . . 76 . . 72 . . 76 . . 81 . . 79 . . . 74 . . 79 . . 83 . . 79 . . 74 . . .')},
meadow:{b:122,i:'flute',r:[50,55,47,45],l:L('74 . 78 81 . 78 74 . 81 . 86 . 81 . 78 . 79 . 83 86 . 83 79 . 86 . 83 . 79 . 83 . 78 . 74 71 . 74 78 . 83 . 81 . 78 . 74 . 76 . 81 85 . 81 76 . 73 . 76 . 81 . . .')},
coast:{b:108,i:'marimba',r:[53,50,46,48],l:L('77 . 81 . 84 . . 81 . 77 . . 81 . 84 . 74 . 77 . 81 . . 77 . 74 . . 77 . 81 . 74 . 77 . 82 . . 81 . 77 . . 74 . 70 . 76 . 79 . 84 . . 82 . 79 . . 76 . . .')},
canyon:{b:116,i:'pluck',r:[45,45,41,40],l:L('69 . . 72 . 71 . 69 . . 76 . . . 74 72 69 . . 72 . 71 . 69 . . 64 . . . . . 65 . . 69 . 72 . 76 . . 77 . . 76 . 72 68 . . 71 . 76 . 80 . . 76 . 71 . 68 .')},
peaks:{b:92,i:'bell',r:[40,47,48,45],l:L('76 . . . 83 . . . 79 . . 78 . 76 . . 71 . . . 78 . . . 74 . . 71 . . . . 72 . . . 79 . . . 76 . . 79 . 84 . . 81 . . . 76 . . . 72 . . 69 . . . .')},
void:{b:80,i:'bell',dark:1,r:[38,39,38,34],l:L('62 . . . . 65 . . 69 . . . . 68 . . 63 . . . . 67 . . 70 . . . . . . . 74 . . . . 69 . . 65 . . . . 62 . . 58 . . 62 . . 65 . . 70 . . 68 . . .')},
isles:{b:114,i:'flute',r:[50,57,47,55],l:L('74 . 78 . 81 . 86 . . 85 81 . 78 . 81 . 76 . 81 . 85 . 88 . . 86 85 . 81 . . . 74 . 78 . 83 . 86 . . 85 83 . 78 . 83 . 79 . 83 . 86 . 91 . . 90 86 . 83 . 81 .')},
center:{b:118,i:'lead',r:[41,41,44,39],l:L('. . 65 . 68 . 72 . . . 75 . 72 . 68 . . . 65 . 68 . 72 . . . 77 . 75 . 72 . . . 68 . 72 . 75 . . . 80 . 75 . 72 . . . 63 . 67 . 70 . . . 75 . 70 . 67 .')},
store:{b:126,i:'marimba',r:[48,50,43,48],l:L('79 . 76 79 . 76 72 . 76 . 79 . 84 . . . 81 . 77 81 . 77 74 . 77 . 81 . 86 . . . 83 . 79 83 . 79 74 . 71 . 74 . 79 . . . 84 . 79 76 . 79 84 . 88 . 84 . 79 . . .')},
victory:{b:126,i:'brass',r:[48,53,55,48],l:L('72 . 72 72 76 . 79 . 84 . . . 79 . . . 77 . 77 77 81 . 84 . 86 . . . 84 . . . 83 . 79 . 83 . 86 . 91 . . . 86 . . . 84 . . . 79 . . . 84 . . . . . . .')}};
function walk(k,s,bar,t,d){const r=k.r[bar%4],m=k.l[st%64];if(m)I[k.i](m,t,d*2.2,k.i==='brass'?.1:undefined);
 if(s===0)I.pad([r+12,r+19,r+24],t,d*16,k.dark?.05:.028,k.dark?500:850);
 if(k.dark){if(s===0)I.bass(r,t,d*14,.25);if(bar%4===3&&s===8)I.trem(r+37,t,d*8,.02);return}
 if(s%8===0||s===6||s===14)I.bass(s===14?r+7:r,t,d*2.4,.24);if(s%4===2)I.pluck(r+24+[0,7,12,7][s>>2],t,d,.05);
 if(s%8===0)I.kick(t,.42);if(s%8===4)I.snare(t,.09);if(s%2===0)I.shake(t,s%4?.05:.025)}
// ---- fight tracks. x = tension: layers join as the fight gets closer ----
const OST=[0,0,1,0,0,12,0,1,0,0,3,0,6,5,3,1];
const F={
 battle:{b:134,p(s,bar,t,d,x){const r=[38,38,34,33,38,43,34,33][bar%8],b8=bar%8,ac=[0,3,6,10,12].includes(s);
  if(s===0){M({f:hz(r-12),t,d:d*16,v:.12,a:.1,hold:.8,type:'sawtooth',det:[-6,6],lp:150+x*180});M({f:hz(r+12),t,d:d*16,v:.1,a:.3,hold:.8,type:'sawtooth',det:[-9,9],lp:520+x*500,q:2,rev:.4});if(b8%4===1){I.bell(b8===1?81:80,t+d*4,d,.075);I.bell(b8===1?82:81,t+d*7,d,.05)}if(x>.4)I.pad([r+12,r+19,r+20],t,d*16,.02+x*.02,600+x*900)}
  if(x>.3||s%2===0){I.stac(r+12+OST[s],t,(ac?.17:.09)*(.75+x*.4),900+2200*x,s%2?.25:-.25);if(ac)I.stac(r+24+OST[s],t,.07+x*.05,1500+2200*x,.2)}
  if(s%4===0)I.tick(t,s%8===0,.24-.12*x);if(x>.35&&s%2)I.hat(t,.03+x*.03);
  if(s===0||s===10||(x>.35&&(s===3||s===6))||(x>.65&&(s===12||s===14)))I.taiko(t,.42+x*.3,s===0?80:105);
  if(x>.5&&s%8===4)I.snare(t,.1+x*.1);if(b8===7&&s>=12&&x>.3)I.snare(t,.05+(s-11)*.035);
  if(x>.42&&s===0&&bar%2)I.trem(r+37,t,d*16,.012+x*.02);
  if(x>.55){const m={0:[[0,62],[8,65]],1:[[0,69],[12,68]],2:[[0,70],[8,65]],3:[[0,64],[8,61]],4:[[0,62],[6,65],[12,69]],5:[[0,74],[8,70]],6:[[0,72],[8,70]],7:[[0,69],[8,73]]}[b8].find(q=>q[0]===s);if(m){I.brass(m[1],t,d*8,.09+x*.05);if(x>.8)I.brass(m[1]-12,t,d*8,.08)}}
  if(b8===7&&s===0)I.riser(t,d*16,.05+x*.06)}},
 boss:{b:148,p(s,bar,t,d,x){const r=[40,40,41,40,36,38,41,39][bar%8],b8=bar%8,q=[0,0,12,0,1,0,0,12,0,0,7,0,6,0,5,1][s];
  if(s===0){I.choir([r+12,r+19,r+24],t,d*16,.05+x*.06);if(b8%4===0)M({f:hz(r+12),t,d:3.6,v:.22,type:'sine',fm:[2.76,2.4],rev:1})}
  I.stac(r+12+q,t,(s%4===0?.17:.09)*(.8+x*.4),700+2600*x,s%2?.3:-.3);if(s%4===0||x>.6&&s%4===2)I.bass(r,t,d*1.8,.3);
  if(s%4===0||(x>.45&&s%4===3))I.kick(t,.5+x*.2);if(s===4||s===12)I.snare(t,.16+x*.08);if([0,3,6,11,14].includes(s))I.taiko(t,.4+x*.25,s?100:72);if(s%2||x>.6)I.hat(t,.035+x*.03);
  const m={0:[[0,64],[6,65],[12,64]],1:[[0,70],[10,69]],2:[[0,72],[8,69]],3:[[0,67],[8,68]],4:[[0,72],[6,71],[12,67]],5:[[0,74],[8,69]],6:[[0,77],[8,72]],7:[[0,75],[6,72],[12,66]]}[b8].find(q=>q[0]===s);if(m&&(x>.3||b8>3)){I.brass(m[1],t,d*7,.11+x*.05);if(x>.6)I.brass(m[1]-12,t,d*7,.1)}
  if(x>.5&&s===0&&b8%2)I.trem(r+37,t,d*16,.03);if(b8===7&&s===0)I.riser(t,d*16,.12)}},
 final:{b:160,p(s,bar,t,d,x){const r=[37,37,40,43,36,36,39,42][bar%8],b8=bar%8,dim=[0,3,6,9,12,9,6,3];
  if(s===0){I.choir([r+12,r+18,r+24],t,d*16,.09+x*.05);M({f:hz(r-12),t,d:d*16,v:.26,a:.05,hold:.9,type:'sawtooth',det:[-14,0,13],lp:240+x*300})}
  I.stac(r+24+dim[(s+bar*3)%8]+(s>7?12:0),t,.1+x*.04,1400+2600*x,Math.sin(st*.4)*.7);if(s%2===0)I.stac(r+12,t,.14,900);
  if(s%4===0||s%8===6)I.kick(t,.65);if(s%8===4)I.snare(t,.24);if(s%3===0)I.taiko(t,.42,s?92:66);I.hat(t,s%2?.06:.03);
  if(s%8===0)I.brass([61,64,67,70,72,69,66,75][b8]+(s?1:0),t,d*8,.16);if(b8%4===0&&s===0)M({f:hz(r+24),t,d:4,v:.26,type:'sine',fm:[1.41,3],rev:1});if(b8%4===3&&s===0)I.riser(t,d*16,.14)}}};
// typing a catch: clock, pulse and a slowly climbing cluster. x = how much time has gone
const catchP=(s,bar,t,d,x)=>{const fast=x>.6;if(s%4===0||(fast&&s%2===0))I.tick(t,s%8===0,.3);if(s%8===0)I.beat(t,.55+x*.35);if(s===0){M({f:hz(33),t,d:d*16,v:.22,a:.2,hold:.8,type:'sawtooth',det:[-8,8],lp:220});I.pad([57+Math.round(x*7),58+Math.round(x*7)],t,d*16,.03+x*.04,900+x*1800)}if(x>.45&&s%8===4)I.trem(81+Math.round(x*6),t,d*4,.02+x*.03)};
G.music=(n,force)=>{G.wantTrack=n;if(!ac||(track===n&&!force))return;const fight=!!F[n];track=n;mode=null;st=0;nx=now()+(fight?.02:.12);tenT=ten=fight?.22:.2;heart=0;mlp.frequency.cancelScheduledValues(now());mlp.frequency.setTargetAtTime(18000,now(),.05);duck.gain.cancelScheduledValues(now());duck.gain.setValueAtTime(fight?.9:.001,now());duck.gain.linearRampToValueAtTime(1,now()+(fight?.05:.8));ambient(n);
 clearInterval(tm);tm=setInterval(()=>{if(document.hidden){nx=Math.max(nx,now()+.05);return}ten+=(tenT-ten)*.09;const k=W[track]||F[track];if(!k)return;
  if(heart>0&&mode!=='hush'){if(nextHeart<now()+.1){nextHeart=Math.max(nextHeart,now()+.02);I.beat(nextHeart,.5+heart*.4);nextHeart+=1.05-heart*.45}}
  while(nx<now()+.16){const b=mode==='catch'?112:k.b,d=15/b,s=st%16,bar=(st/16|0);if(mode==='catch')catchP(s,bar,nx,d,ten);else if(mode==='hush'){if(s===0)M({f:hz(33),t:nx,d:d*16,v:.12,a:.3,hold:.8,type:'triangle'})}else if(k.p)k.p(s,bar,nx,d,ten);else walk(k,s,bar,nx,d);nx+=d;st++}},40)};
G.tension=x=>{tenT=cl(x,0,1)};G.heart=x=>{if(x>0&&heart<=0&&ac)nextHeart=now()+.05;heart=x};
G.musicMode=m=>{if(mode===m)return;mode=m;if(!ac)return;st=0;nx=now()+.04;if(m==='hush'){duck.gain.cancelScheduledValues(now());duck.gain.setValueAtTime(1,now())}};
// dip or muffle the music so one big sound owns the moment
G.duck=(to=.15,hold=.5,back=.5)=>{if(!ac)return;const g=duck.gain,t=now();g.cancelScheduledValues(t);g.setTargetAtTime(to,t,.03);g.setTargetAtTime(1,t+hold,back/3)};
G.muffle=(hold=.6)=>{if(!ac)return;const f=mlp.frequency,t=now();f.cancelScheduledValues(t);f.setValueAtTime(420,t);f.setTargetAtTime(18000,t+hold,.18)};
// ---- ambience beds ----
// now and then a bird answers another in the grassy maps
let bird;function birds(n){const go=()=>{if(track!==n)return;if(!document.hidden&&!G.S?.muted&&ac.state==='running'){const t=now()+.02,p=G.rand(-.8,.8),f=G.rand(2300,3400),k=2+(R()*3|0);for(let i=0;i<k;i++)tone({f:f*(1+i*.06),f2:f*(i%2?.82:1.24),t:t+i*G.rand(.09,.13),d:.08,v:.022,type:'sine',pan:p,rev:.8,bus:ambB})}bird=setTimeout(go,G.rand(1800,5200))};clearTimeout(bird);bird=setTimeout(go,1200)}
function ambient(n){amb.forEach(a=>{try{a.g.gain.setTargetAtTime(0,now(),.3);a.s.stop(now()+1.5);a.l?.stop(now()+1.5)}catch(e){}});amb=[];if(n==='meadow'||n==='town')birds(n);const A={town:['bandpass',1400,.018,.08],meadow:['bandpass',1100,.03,.1],coast:['lowpass',650,.09,.13],isles:['lowpass',720,.08,.11],peaks:['bandpass',900,.05,.09],canyon:['bandpass',420,.05,.07],void:['lowpass',180,.16,.05],center:['lowpass',240,.12,1.6],battle:['lowpass',210,.07,.12],boss:['lowpass',260,.12,.2],final:['lowpass',200,.16,.3]}[n];if(!A)return;
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();s.buffer=nb;s.loop=true;f.type=A[0];f.frequency.value=A[1];g.gain.setValueAtTime(0,now());g.gain.linearRampToValueAtTime(A[2],now()+1.5);l.frequency.value=A[3];lg.gain.value=A[2]*.6;l.connect(lg).connect(g.gain);s.connect(f).connect(g).connect(ambB);s.start();l.start();amb.push({s,g,l})}
// ---- species voices: size sets pitch, type sets timbre, the id sets the contour ----
const tone0=tone,noise0=noise,hash=s=>[...s].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
G.cry=(sp,mood='roar',pan=0)=>{if(!ac||G.S?.muted)return;const tone=o=>tone0({...o,bus:vocB}),noise=o=>noise0({...o,bus:vocB}),s=G.SPECIES[sp],h=hash(sp),b=s.base.hp,f=hz(cl(86-(b-42)*.42,38,86)+(h%5)),t=now()+.01,q=i=>((h>>(i*4))&15)/15,D={roar:.62+b/260,short:.24,faint:.95,happy:.42}[mood]||.5,v={roar:.32,short:.2,faint:.26,happy:.24}[mood]||.25,
 up=mood==='happy'?1.5:mood==='faint'?.45:1,pts=[[.18,f*(1.1+q(0)*.6)],[.5,f*(.75+q(1)*.6)*(mood==='faint'?.8:1)],[1,f*up*(mood==='faint'?.6:.55+q(2)*.5)]],o={f:f*(.8+q(3)*.3),t,d:D,v,a:.02,hold:.55,pts,pan,rev:.45};
 if(s.type==='language')for(const[k,m]of[[700,1],[1200+q(4)*900,.8]])tone({...o,type:'sawtooth',det:[-9,9],lp:k*.7,lp2:k*(mood==='faint'?.5:1.4),ft:'bandpass',q:3.5,v:v*1.5*m,vib:[7+q(5)*7,f*.04]});
 else if(s.type==='speed'){tone({...o,type:'sawtooth',lp:4200,lp2:900,fm:[.5+q(4),1.2],d:D*.8});for(let i=0;i<3;i++)tone({f:f*3,f2:f*1.2,t:t+i*.07,d:.09,v:v*.35,type:'square',lp:5000,pan,rev:.3})}
 else if(s.type==='code'){const n=mood==='short'?3:6;for(let i=0;i<n;i++)tone({f:f*[1,1.5,1.25,2,1.5,.75][(i+h)%6]*(mood==='faint'?1-i*.1:1),t:t+i*D/n,d:D/n*1.2,v:v*.7,type:'square',det:[-10,10],lp:2400,rev:.35,pan})}
 else if(s.type==='logic'){tone({...o,type:'triangle',fm:[1.5+q(4)*2,2.2]});tone({...o,f:o.f*.5,pts:pts.map(p=>[p[0],p[1]*.5]),type:'square',lp:900,v:v*.6})}
 else{tone({...o,type:'sine',det:[-16,0,15],vib:[9,f*.05],v:v*.9});tone({...o,f:o.f*2.01,pts:pts.map(p=>[p[0],p[1]*2.01]),type:'triangle',v:v*.4})}
 if(b>75&&mood!=='happy'){noise({t,d:D,f:320,f2:140,v:.28,a:.05,q:.6,pan,rev:.4});tone({f:f*.5,f2:f*.3,t,d:D,v:v*.9,type:'sawtooth',lp:420,pan,det:[-20,17]})}};
// ---- sound effects. p = {type, big, pan} ----
const arp=(ns,g,o={})=>{const t=now();ns.forEach((n,i)=>tone({f:hz(n),t:t+i*g,d:.2,v:.16,rev:.25,...o}))};
const TY={ // the colour each type adds to casts and hits
 speed:(t,b,p)=>{for(let i=0;i<4;i++)noise({t:t+i*.028+R()*.01,d:.05,f:3000+R()*3500,v:.26*b,q:2,pan:p});tone({f:2400,f2:160,t,d:.2,v:.13*b,type:'sawtooth',lp:5000,pan:p,rev:.3})},
 logic:(t,b,p)=>[0,3,7].forEach((n,i)=>tone({f:hz(72+n),t:t+i*.025,d:.5,v:.1*b,type:'sine',fm:[2.76,2],pan:p,rev:.5})),
 code:(t,b,p)=>{for(let i=0;i<6;i++)tone({f:[880,220,1320,440,1760,330][i]*(1+R()*.1),t:t+i*.024,d:.035,v:.13*b,type:'square',lp:5200,pan:p,rev:.2})},
 vision:(t,b,p)=>[0,4,7,11,14].forEach((n,i)=>tone({f:hz(84+n),t:t+i*.02,d:.6,v:.055*b,type:'sine',det:[-14,14],pan:p+(i-2)*.12,rev:.8})),
 language:(t,b,p)=>{for(const f of[620,1150])tone({f:190,f2:105,t,d:.26,v:.3*b,type:'sawtooth',lp:f,ft:'bandpass',q:5,pan:p,rev:.4})}};
// each element: root note, scale and pulse width for its launches, and the material you hear when it lands
const VO={speed:{r:67,s:[0,7,12,19],w:'p12'},logic:{r:60,s:[0,4,7,11,14],w:'p25'},code:{r:57,s:[0,12,3,15,7,10],w:'square'},vision:{r:64,s:[0,2,6,9,11],w:'triangle'},language:{r:55,s:[0,3,5,7,10],w:'sawtooth'}};
const MAT={
 speed:(t,b,p,m)=>{for(let i=0;i<4;i++)tone({f:(3400-i*500)*m,f2:260,t:t+i*.026,d:.034,v:.24*b,type:'p12',bus:crB,pan:p+(i%2?.3:-.3)});crunch({t:t+.03,d:.16*b,r0:4,r1:1.5,v:.3*b,n:10,pan:p,rev:.3})},
 logic:(t,b,p,m)=>{for(const[f,v]of[[523,.2],[1318,.13],[2217,.09]])tone({f:f*m,t,d:.42,v:v*b,type:'sine',fm:[2.76,1.8],pan:p,rev:.5});for(let i=0;i<8;i++)tone({f:(2400+R()*3600)*m,t:t+.03+i*.022+R()*.02,d:.09,v:.07*b,type:'triangle',pan:p+(R()-.5),rev:.5})},
 code:(t,b,p,m)=>{for(let r=0;r<3;r++)run(t+r*.055,[69,57,76],.017,{v:.2*b*(1-r*.25),type:'square',pan:p+(r-1)*.35});tone({f:415*m,f2:400*m,t,d:.3,v:.16*b,type:'square',fm:[1.41,2.6],lp:3800,pan:p,rev:.3});crunch({t:t+.11,d:.07,r0:.5,r1:.5,v:.35*b,n:2,pan:p})},
 vision:(t,b,p,m)=>{for(const o of[0,.012,.027])tone({f:2700*m,f2:380,t:t+o,d:.24,v:.13*b,type:'sine',det:[-20,20],pan:p+o*18-.2,rev:.4});[0,6,11,18,23].forEach((n,i)=>tone({f:hz(76+n)*m,t:t+.05+i*.024,d:.4,v:.06*b,type:'triangle',pan:p+(i-2)*.22,rev:.8}))},
 language:(t,b,p,m)=>{for(const[f,v]of[[760,.6],[1250,.42],[2650,.18]])tone({f:205*m,f2:112,t,d:.23,a:.006,hold:.3,v:v*b,type:'sawtooth',det:[-9,9],lp:f,lp2:f*.72,ft:'bandpass',q:7,pan:p,rev:.3});noise({t,d:.05,f:1500,v:.5*b,q:1.2,pan:p})}};
const boom=(t,b,p=0)=>{tone({f:130*Math.max(.6,1.2-b*.15),f2:30,t,d:.24+b*.16,v:.62*Math.min(1.4,.65+b*.25),type:'sine',pan:p*.4});tone({f:420*Math.max(.6,1.2-b*.15),f2:95,t,d:.13+b*.07,v:.5*Math.min(1.3,.6+b*.25),type:'triangle',pan:p*.6,rev:.15});noise({t,d:.05+b*.04,f:900,v:.7*Math.min(1.4,.6+b*.3),q:.9,pan:p});noise({t,d:.09+b*.07,f:2600,f2:420,v:.6*Math.min(1.5,.6+b*.3),ft:'lowpass',pan:p,rev:.25*b})};
// weight under the big moments: a clean sub drop, and an airy tail that opens out to both sides
const sub=(t,v=.6,d=.9,f=78)=>{tone({f,f2:26,t,d,v,a:.006,hold:.18,type:'sine'});tone({f:f*2.02,f2:52,t,d:d*.45,v:v*.32,type:'triangle'})};
const air=(t,d=1.4,v=.16,f=5200)=>{for(const p of[-.85,.85])noise({t:t+(p>0?.014:0),d,a:.02,f,f2:f*.12,v,q:.6,pan:p,rev:.7})};
const glint=(t,n,g=.05,v=.05)=>n.forEach((k,i)=>tone({f:hz(k),t:t+i*g,d:.7,v,type:'sine',fm:[3.01,.8],pan:Math.sin(i*2.2)*.7,rev:.9}));
const X={
 click:()=>{tone({f:720,f2:1080,d:.05,v:.14,type:'triangle'});noise({d:.02,f:3500,v:.08})},blip:()=>tone({f:430+R()*110,d:.04,v:.06,type:'triangle'}),
 type:()=>{noise({d:.022,f:3400+R()*900,v:.32,q:1.6});tone({f:170+R()*40,d:.03,v:.2});tone({f:1300+R()*500,d:.05,v:.05,type:'sine',rev:.3})},wrong:()=>{tone({f:155,f2:92,d:.2,v:.24,type:'sawtooth',lp:900,det:[0,60]})},
 lid:()=>{noise({d:.22,f:700,f2:180,v:.22,a:.05});tone({f:160,f2:62,t:now()+.16,d:.14,v:.5,type:'sine'})},open:()=>{noise({d:.24,f:260,f2:1400,v:.14,a:.08});arp([72,79],.07,{v:.08})},
 // footsteps follow the ground: path, sand, snow, glass, or tall grass that swishes
 step:p=>{const t=now(),v=p.run?1.25:1,q=(R()-.5)*.3;if(p.on==='grass'){noise({t,d:.11,a:.02,f:3200+R()*1600,f2:1500,v:.13*v,q:.9,pan:q});noise({t:t+.05,d:.09,a:.02,f:5200+R()*1500,v:.06*v,q:1.4,pan:-q});return}
  if(p.on==='water'){noise({t,d:.16,a:.03,f:900+R()*500,f2:380,v:.16*v,q:.8,pan:q});tone({f:300+R()*160,f2:620,t:t+.03,d:.07,v:.05,type:'sine',pan:q});return}
  if(p.on==='snow'){for(let i=0;i<3;i++)noise({t:t+i*.016,d:.03,f:1900+R()*1400,v:.1*v,q:1.8,pan:q});return}if(p.on==='sand'){noise({t,d:.08,a:.01,f:1100+R()*500,f2:500,v:.1*v,q:.7,pan:q});return}
  if(p.on==='glass'){tone({f:hz([74,77,81,86][R()*4|0]),t,d:.3,v:.03*v,type:'sine',fm:[2.76,.8],pan:q,rev:.8});noise({t,d:.03,f:800,v:.06,ft:'lowpass'});return}
  noise({t,d:.045,f:500+R()*500,v:.1*v,ft:'lowpass',pan:q});tone({f:150+R()*40,f2:70,t,d:.05,v:.06*v,type:'sine'})},
 splash:()=>{const t=now();noise({t,d:.42,a:.01,f:1900,f2:420,v:.5,q:.6,rev:.3});for(let i=0;i<5;i++)tone({f:420+R()*500,f2:900+R()*500,t:t+.08+i*.05,d:.06,v:.06,type:'sine',pan:R()-.5,rev:.4})},slap:()=>{const t=now();boom(t,1.5);noise({t,d:.03,f:4200,v:.9,q:.5});noise({t:t+.012,d:.16,f:1700,f2:500,v:.4,q:.8,rev:.4});sub(t,.45,.5,90);glint(t+.06,[79,84,88,91],.045,.05)},bump:()=>boom(now(),.35),coin:()=>arp([88,93],.055,{type:'square',lp:6000,v:.09,d:.28}),
 encounter:()=>{const t=now();G.duck(.02,1.1,.4);tone({f:hz(38),t,d:1.4,v:.4,type:'sawtooth',det:[-10,0,12],lp:300,lp2:2600,a:.5,hold:.8,rev:.5});[0,.13,.26].forEach((o,i)=>{boom(t+o,1+i*.3);[62,63,68,69].forEach((n,j)=>tone({f:hz(n+i),t:t+o,d:i===2?.75:.11,v:.09,type:'sawtooth',det:[-9,9],lp:3200,pan:(j-1.5)*.4,rev:.5}))});sub(t+.26,.55,.9);air(t+.26,1.1,.12);noise({t:t+.3,d:.6,a:.5,f:500,f2:6000,v:.2})},
 // a hit = click, body, crunch, the element's own material, then a reply for strong or weak. n raises the pitch through a combo
 hit:p=>{const t=now(),b=p.big||1,q=p.pan||0,m=2**((p.n||0)*3/12),weak=p.eff<1;noise({t,d:.012,f:6500,v:.7,q:.5,pan:q});boom(t,weak?b*.6:b,q);
  if(weak){crunch({t,d:.1,r0:.5,r1:.16,v:.4,n:4,pan:q});tone({f:240,f2:170,t,d:.07,v:.3,type:'p25',bus:crB,pan:q});return}
  crunch({t,d:.12+.08*b,r0:1.7*m,r1:.2,v:.62*Math.min(1.3,.7+b*.2),n:6+(b*2|0),pan:q,rev:.12*b});MAT[p.type]?.(t+.004,Math.min(1.5,b),q,m);
  if(p.eff>1){run(t+.05,[62,69,74,81].map(n=>n+(p.n||0)*2),.028,{v:.17,pan:q,rev:.4});tone({f:70,f2:32,t:t+.05,d:.34,v:.5,type:'sine'})}},
 crit:p=>{const t=now(),q=p.pan||0;X.hit({...p,eff:1.4,big:(p.big||1)+.7});sub(t+.02,.5,.6,86);air(t+.05,.7,.1,7000);crunch({t:t+.075,d:.34,r0:2.6,r1:.12,v:.6,n:13,pan:q,rev:.4});tone({f:3100,f2:3000,t:t+.02,d:.6,v:.1,type:'sine',fm:[1.51,2.2],pan:q,rev:.8});for(const n of[50,57,62])tone({f:hz(n),t:t+.075,d:.3,v:.13,type:'sawtooth',det:[-12,12],lp:4200,lp2:300,pan:q,rev:.3})},
 // muzzle kick for ranged skills
 launch:p=>{const t=now(),b=p.big||1,q=p.pan;crunch({t,d:.13,r0:.9,r1:.3,v:.4*Math.min(1.4,b),n:5,pan:q});tone({f:300,f2:58,t,d:.16,v:.5,type:'triangle',pan:q});tone({f:hz(VO[p.type].r+12),f2:hz(VO[p.type].r-10),t,d:.12,v:.16,type:'p12',bus:crB,pan:q})},
 fire:p=>{const t=now(),v=VO[p.type],q=p.pan;tone({f:hz(v.r+24),f2:hz(v.r-7),t,d:.3,v:.24,type:v.w,bus:crB,pan:q,rev:.25});tone({f:hz(v.r+24)*1.01,f2:hz(v.r-6),t:t+.02,d:.3,v:.12,type:'sawtooth',lp:3500,pan:-q});noise({t,d:.42,a:.3,f:500,f2:3600,v:.3,q:1.6,pan:-q*.4})},
 slash:p=>{const t=now(),n=p.n||0,q=p.pan;noise({t,d:.12,a:.012,f:6800-n*600,f2:1100,v:1.7,q:.9,pan:q-(n%2?.4:-.4),rev:.25});crunch({t:t+.012,d:.09,r0:3.4+n*.4,r1:1.1,v:.6,n:5,pan:q});tone({f:2300+n*320,f2:3900+n*320,t:t+.02,d:.34,v:.17,type:'sine',fm:[2.76,1.6],pan:q,rev:.7});tone({f:hz(VO[p.type].r+12),f2:hz(VO[p.type].r),t,d:.08,v:.13,type:'p12',bus:crB,pan:q})},
 gather:p=>{const t=now(),v=VO[p.type];for(let i=0;i<10;i++)tone({f:hz(v.r+v.s[i%v.s.length]+(i/v.s.length|0)*12),t:t+.4*(1-(1-i/10)**1.6),d:.06,v:.1+i*.009,type:v.w,bus:crB,pan:Math.sin(i*2)*.5});tone({f:80,f2:340,t,d:.42,a:.36,v:.2,type:'sawtooth',lp:900,pan:p.pan})},
 pop:p=>{const t=now(),v=VO[p.type],n=p.n||0;tone({f:hz(v.r+12+v.s[n%v.s.length]+(n/v.s.length|0)*12),f2:hz(v.r),t,d:.09,v:.2,type:v.w,bus:crB,pan:p.pan,rev:.2});crunch({t,d:.07,r0:1.8+n*.12,r1:.5,v:.26,n:4,pan:p.pan});tone({f:210,f2:75,t,d:.08,v:.26,pan:p.pan})},
 rainfall:p=>{const t=now(),v=VO[p.type];tone({f:110,f2:440,t,d:.3,a:.26,v:.2,type:'sawtooth',lp:1800,rev:.4});for(let i=0;i<9;i++)tone({f:hz(v.r+31-i%3*3),f2:hz(v.r+7),t:t+.14+i*.075,d:.17,v:.075,type:v.w,bus:crB,pan:(p.pan||0)+Math.sin(i*3)*.4})},
 wave:p=>{const t=now(),v=VO[p.type],n=p.n||0,q=p.pan;noise({t,d:.5,a:.16,f:260,f2:2600,v:.55,q:1.1,pan:-q*.5,rev:.3});for(const o of[0,7])tone({f:hz(v.r-12+o+n*2),f2:hz(v.r+o+n*2),t,d:.42,a:.05,v:.15,type:'sawtooth',det:[-14,14],lp:500,lp2:3200,q:5,vib:[17,9],pan:q,rev:.3});crunch({t:t+.05,d:.3,r0:.25,r1:.8,v:.22,n:9,pan:-q*.5})},
 vortex:p=>{const t=now(),v=VO[p.type];for(let i=0;i<20;i++)tone({f:hz(v.r+v.s[i%v.s.length]+12+Math.round(i*.6)),t:t+i*.04*(1-i*.012),d:.06,v:.12,type:v.w,bus:crB,pan:Math.sin(i*.9)*.85});noise({t,d:.85,a:.6,f:300,f2:4200,v:.42,q:3,rev:.4});tone({f:52,f2:190,t,d:.8,a:.6,v:.35,type:'sawtooth',vib:[13,16],lp:900})},
 leap:p=>{const t=now();tone({f:140,f2:880,t,d:.24,v:.38,type:'p25',bus:crB,pan:p.pan});noise({t,d:.28,f:500,f2:2600,v:.7,pan:p.pan});tone({f:1300,f2:120,t:t+.4,d:.15,v:.16,type:'p12',bus:crB,pan:p.pan})},
 typeburst:p=>{const t=now(),v=VO[p.type];for(let i=0;i<16;i++){crunch({t:t+i*.026,d:.018,r0:2.6+R(),r1:2,v:.3,n:2,pan:(p.pan||0)*(1-i/8)});tone({f:hz(v.r+12+v.s[i*3%v.s.length]),t:t+i*.026,d:.024,v:.11,type:'p25',bus:crB,pan:(p.pan||0)*(1-i/8)})}tone({f:90,f2:520,t:t+.42,d:.24,a:.2,v:.2,type:'sawtooth',lp:2400});crunch({t:t+.64,d:.05,r0:.9,r1:.6,v:.5,n:2});tone({f:1700,f2:1650,t:t+.64,d:.16,v:.13,type:'p12',fm:[1.41,1.5],bus:crB,rev:.4})},
 cast:p=>{const t=now();tone({f:140,f2:620,t,d:.32,a:.24,v:.13,type:'sawtooth',lp:500,lp2:3200,pan:p.pan,rev:.3});TY[p.type]?.(t+.12,.45,p.pan||0)},
 zap:p=>{const t=now(),v=VO[p.type||'speed'],q=p.pan||0,n=p.n||0;for(let i=0;i<8;i++){const o=i*.021*(1+R()*.6);crunch({t:t+o,d:.022,r0:3.6-i*.25,r1:1.6,v:.5,n:2,pan:q+(R()-.5)*.5});tone({f:hz(v.r+36)*(1-i*.08),f2:hz(v.r+12),t:t+o,d:.026,v:.14,type:'p12',bus:crB,pan:q})}tone({f:3600+n*300,f2:85,t,d:.27,v:.2,type:'sawtooth',lp:7000,det:[0,31],pan:q,rev:.35});tone({f:62,t:t+.05,d:.4,v:.3,type:'sawtooth',lp:420,vib:[31,14],rev:.3});boom(t,.8,q)},
 beam:p=>{const t=now(),v=VO[p.type||'vision'],q=p.pan||0;tone({f:hz(v.r+31),f2:hz(v.r+7),t,d:.12,v:.24,type:'p12',bus:crB,pan:q});for(const o of[0,7,12])tone({f:hz(v.r-24+o),f2:hz(v.r-23+o),t,d:.75,a:.02,hold:.75,v:.16,type:'sawtooth',det:[-18,0,17],lp:800,lp2:4200,q:5,pan:q*(1-o/8),rev:.35});for(let i=0;i<16;i++)tone({f:hz(v.r+12+v.s[i%v.s.length]),t:t+.05+i*.04,d:.035,v:.1,type:v.w,bus:crB,pan:q*(1-i/8)});crunch({t,d:.7,r0:1.3,r1:2.4,v:.16,n:22})},
 whoosh:p=>noise({d:.32,a:.12,f:480,f2:2400,v:.32,q:1.5,pan:p.pan}),
 heal:()=>arp([72,76,79,83,86,91],.065,{v:.11,d:.7,type:'sine',rev:.8}),shield:()=>{const t=now();[48,60,67,74].forEach((n,i)=>tone({f:hz(n),t:t+i*.025,d:.8,v:.14,type:'sine',fm:[2,1.4],rev:.7}));noise({t,d:.4,f:2400,f2:7000,v:.09,a:.1})},
 buff:()=>{arp([57,64,69,73,76],.05,{type:'sawtooth',lp:2400,v:.12,d:.4,rev:.4});tone({f:90,f2:360,d:.45,a:.3,v:.2,type:'sawtooth',lp:900})},debuff:()=>{arp([69,65,62,56],.075,{type:'sawtooth',lp:1300,v:.13,d:.4,det:[-20,20],rev:.4})},
 charge:()=>{const t=now();tone({f:70,f2:560,t,d:.85,a:.75,v:.2,type:'sawtooth',det:[-9,9],lp:260,lp2:4200,rev:.3});for(let i=0;i<9;i++)tone({f:hz(60+i*2),t:t+.75*(1-(1-i/9)**1.7),d:.06,v:.05,type:'square',lp:3500})},
 overclock:()=>{const t=now();boom(t,.6);arp([81,88,93],.04,{type:'square',lp:6000,v:.11,d:.35,rev:.5})},
 ultcharge:()=>{const t=now();G.duck(.06,1.5,.6);tone({f:41,f2:330,t,d:1.65,a:1.5,v:.34,type:'sawtooth',det:[-14,0,14],lp:180,lp2:5200,rev:.4});noise({t,d:1.65,a:1.55,f:240,f2:8200,v:.26,rev:.3});for(let i=0;i<16;i++)tone({f:hz(45+i*1.5),t:t+1.5*(1-(1-i/16)**1.8),d:.08,v:.05+i*.006,type:'sawtooth',lp:2600,pan:i%2?.5:-.5})},
 ult:p=>{const t=now();boom(t,3);sub(t,.75,1.9,70);air(t+.02,2.4,.2);glint(t+.35,[62,69,74,81,86,93],.09,.035);for(let i=0;i<4;i++)crunch({t:t+i*.13,d:.5-i*.06,r0:2.4-i*.4,r1:.09,v:.6-i*.1,n:18,pan:[0,-.6,.6,0][i],rev:.5});MAT[p.type]?.(t+.02,1.4,0,1);tone({f:98,f2:23,t,d:1.7,v:.6,type:'sine'});tone({f:55,f2:31,t,d:1.3,v:.4,type:'sawtooth',det:[-20,0,22],lp:1800,lp2:90,rev:.6});noise({t,d:1.6,f:3600,f2:110,v:.6,ft:'lowpass',rev:.8});[38,50,57,62].forEach((n,i)=>tone({f:hz(n),t:t+.02,d:1.6,v:.12,type:'sawtooth',det:[-10,10],lp:3200,lp2:300,pan:(i-1.5)*.4,rev:.8}))},
 ko:()=>{const t=now();G.duck(0,.75,.5);boom(t,3);sub(t+.04,.7,1.3,74);air(t+.04,1.5,.16);crunch({t:t+.02,d:.95,r0:2.2,r1:.07,v:.7,n:26,rev:.5});run(t+.02,[74,69,62,57,50,45,38],.05,{v:.17,type:'p25',rev:.4});tone({f:hz(93),t,d:1.2,v:.07,type:'sine',rev:.6});noise({t:t+.03,d:1.2,f:6000,f2:180,v:.3,rev:.8})},
 faint:()=>{const t=now();for(let i=0;i<9;i++)tone({f:hz(76-i*3),t:t+i*.065,d:.12,v:.1*(1-i*.07),type:'square',lp:2600-i*220,rev:.4});tone({f:200,f2:38,t,d:.8,v:.24,type:'triangle'})},
 reveal:()=>{const t=now();boom(t,1.8);sub(t,.6,1.1);air(t,1.2,.13);[50,57,62,63].forEach((n,i)=>tone({f:hz(n),t,d:1,v:.12,type:'sawtooth',det:[-9,9],lp:3800,lp2:500,pan:(i-1.5)*.4,rev:.6}))},
 thunder:()=>{const t=now();crunch({t,d:1.2,r0:1.4,r1:.06,v:.4,n:24,rev:.5});noise({t,d:.12,f:5000,v:.4,ft:'highpass'});noise({t:t+.05,d:2.1,f:420,f2:60,v:.9,ft:'lowpass',rev:.7})},
 heart:()=>{for(const[o,v]of[[0,1],[.21,.7]]){tone({f:78,f2:34,t:now()+o,d:.24,v:v*.8,type:'sine'});tone({f:210,f2:90,t:now()+o,d:.15,v:v*.5,rev:.3});noise({t:now()+o,d:.05,f:400,v:v*.45,ft:'lowpass'})}},clock:()=>{tone({f:1900,d:.04,v:.2,type:'square',lp:3000,ft:'bandpass',q:5,rev:.5})},
 wobble:p=>{const t=now();boom(t,.7);tone({f:hz(50+(p.n||0)*3),t,d:.4,v:.2,type:'triangle',vib:[9,14],rev:.6});noise({t:t+.05,d:.12,f:900,v:.12})},
 suck:()=>{const t=now();noise({t,d:.95,a:.8,f:220,f2:5200,v:.4,q:2.4,rev:.3});tone({f:900,f2:70,t,d:.95,v:.2,type:'sawtooth',vib:[22,60],lp:2400});for(let i=0;i<14;i++)tone({f:hz(88-i*2),t:t+.9*(i/14)**.7,d:.07,v:.05+i*.004,type:'p12',bus:crB,pan:Math.sin(i*1.4)*.8});sub(t+.86,.4,.4,95)},
 caught:()=>{const t=now();boom(t,1.4);sub(t,.55,1.1);air(t,1.6,.12,7600);glint(t+1.3,[84,88,91,96,100,103],.07,.045);[[0,67],[.1,67],[.2,67],[.32,72],[.5,76],[.62,79],[.78,84]].forEach(([o,n],i)=>{for(const k of[0,-12,i>2?-5:-12])tone({f:hz(n+k),t:t+o,d:i===6?1.3:.24,v:.11,type:'sawtooth',det:[-7,7],lp:1200,lp2:3600,hold:.5,rev:.5})});for(let i=0;i<10;i++)tone({f:hz(84+[0,4,7,12][i%4]+(i>5?12:0)),t:t+.8+i*.05,d:.5,v:.05,type:'sine',rev:.8})},
 escape:()=>{const t=now();noise({t,d:.35,f:900,f2:4200,v:.4});boom(t,1.2);arp([74,68,62,56],.07,{type:'sawtooth',lp:1800,v:.13,d:.3})},
 level:()=>arp([60,64,67,72,76,79,84],.055,{type:'square',lp:4200,v:.1,d:.4,rev:.5}),mission:()=>{arp([67,71,74,79,83,86,91],.075,{v:.16,d:.6,type:'sawtooth',lp:3200,rev:.6});arp([55,62,67],.15,{v:.14,d:.8,type:'sawtooth',lp:1400})},
 win:()=>{},lose:()=>{arp([62,60,57,56,50],.2,{type:'sawtooth',lp:1200,v:.16,d:.8,rev:.8});tone({f:70,f2:30,d:1.6,v:.4,type:'sine'})},
 upgrade:()=>{arp([48,55,60,64,67,72,76,79,84,88,91],.05,{type:'sawtooth',lp:3800,v:.1,d:.6,rev:.6});X.reveal()}};
const GAP={type:.02,step:.1,blip:.03,hit:.03,whoosh:.04};
G.sfx=(n,p={})=>{if(!ac||G.S?.muted||!X[n])return;const t=now();if(t-(last[n]||0)<(GAP[n]??.01))return;last[n]=t;try{X[n](VO[p.type]?p:{...p,type:n==='hit'||n==='crit'?p.type:'logic'})}catch(e){console.warn('sound '+n,e)}};
G.audioState=()=>ac&&{track,mode,ten,heart,state:ac.state};
}
