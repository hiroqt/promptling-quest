// Pixel-art pipeline. The whole game shares one art-pixel grid and one fixed palette (built from the game's own colours).
//  - the main canvas is low resolution and scaled up with hard edges
//  - sprites are painted 2-3x larger, then reduced by majority vote (ink wins ties), outlined and cached at 10 fps
//  - every finished frame is snapped to the palette, with ordered dithering only where a colour is off-palette
//  - lettering goes to a second, sharp canvas so pixel fonts stay readable
{
const HEX='1f1147ffffff0d0626ff4b7dffd3381fb6dc4fd37f7a4dffd9ccffcdbcff2fce8f25a9f58a5bffffb70046cb76ff8a5c8ff0ffff9bd6ffe27affb52bffe14a9a5b3c2f6bffff7ad1ff62b0fff3d1ff5f8f4a0f4f23224d8f79f5ff8a1fff9a3d1f6b46ff7fa39d86f05df0ae17935a6a6bff14c08aff7a4535d0a5e6fbff6a7bff17a37fdfe6ffffd9a88d1f45d99a5bff9b7a3a3faeff2f6dd3263e2a1830cfc7e69587b5cc3d79952d74957152228ec12563a446a47a3d7175673edbaf9fdb826eb55b35b5cc8f1acc6c60954d6477badb5d80b5cc79bc9555a1ccaf769579737f49476335542e55dbcc4e9fccbcb97760d4cc6c31253d5951ba9e33a2971c7f7a215975cca999573798572e341328862f1398572918353498572383463c6e594e866d609f9384cf6a9dcebda89e7da3a152987a3b9267bda188a68350adb0af66a6844690c6177eb2106c9dbd9b73ab7c42bd7c56bd6a50b14b3da1373374202c6a60cebd92be887bce685bc0b1a7cebdb0ce7d7bbe13083143156c2c125e6934ce2f0f719a808a667c8d306f5a8764464d74b48d869943766a537f741c5741396ead13609b0d52899a76658b5f3a9a5e4b9a5146903936832a2c5e19265649b49a6fa66f5eb45546a85528b443539a7758764f567934505b254d4d77556569453c6d5d83415763163c372c4c940f42850a397577515677414149112143339a774d8e4f418e2a0b51421b9a3232835835643a346626304d1b2e4110242f212d7e0b287107226358314950272a582233360a1c321e83582e793f2783523583311083160548ffc21a6a3cf0e5def72bb465bff0ff4c8dff8fb8ff5fd6ff8d9bff3b2fd1ffb3c8c98a008dffcfff2e4db9a8ff2f8f3a7c4a2a7a3c009df07affb35cc2355fc45bfff3c083a995ffc4d6fba8e6eeffd06bc8442ee8603affb394e0486a7fd4ffff5a2be06a105a63e6e79a2d00000018c7b87af0e00f8f9cb6f07a7ee04f8f7bf09d8cf225b7c941c0d0ff7fa8ff8fb3',N=HEX.length/6,R=[],P=new Uint32Array(N),DK=new Uint8Array(N),LN=new Uint8Array(N),LM=[];
for(let i=0;i<N;i++){const v=parseInt(HEX.slice(i*6,i*6+6),16),r=v>>16,g=v>>8&255,b=v&255;R.push([r,g,b]);P[i]=(255<<24|b<<16|g<<8|r)>>>0;LM.push(r*.3+g*.59+b*.11);DK[i]=LM[i]<44?1:0;LN[i]=LM[i]<80?1:0}
const near=(r,g,b)=>{let m=1e9,k=0;for(let i=0;i<N;i++){const c=R[i],a=(c[0]+r)/2,x=c[0]-r,y=c[1]-g,z=c[2]-b,d=(2+a/256)*x*x+4*y*y+(2+(255-a)/256)*z*z;if(d<m){m=d;k=i}}return k};
const LUT=new Uint8Array(1<<18);for(let r=0;r<64;r++)for(let g=0;g<64;g++)for(let b=0;b<64;b++)LUT[r<<12|g<<6|b]=near(r*4+2,g*4+2,b*4+2);
const at=(r,g,b)=>LUT[(r>>2)<<12|(g>>2)<<6|b>>2],BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v-7.5)*1.25),cl=v=>v<0?0:v>255?255:v;
let map=P,swapEnd=0;
// recolour the whole screen for a few frames: ramp = dark..light hex list
G.palSwap=(ramp,ms=70)=>{if(G.reduced)return;const c=ramp.map(h=>{const v=parseInt(h.slice(1),16);return(255<<24|(v&255)<<16|(v>>8&255)<<8|v>>16)>>>0});map=P.map((_,i)=>c[Math.min(c.length-1,LM[i]/256*c.length|0)]);swapEnd=performance.now()+ms};
// snap a canvas to the palette in place
const snap=(c,m,dither=true,alpha=false)=>{const w=c.canvas.width,h=c.canvas.height;if(!w||!h)return;const im=c.getImageData(0,0,w,h),d=new Uint32Array(im.data.buffer);let lp=-1,lk=0,lx=false;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){let p=d[i];if(alpha){if(p>>>24<120){d[i]=0;continue}}p=(p|0xff000000)>>>0;if(p!==lp){lp=p;lk=at(p&255,p>>8&255,p>>16&255);lx=P[lk]===p}
  if(lx||!dither)d[i]=m[lk];else{const o=BAY[(y&3)<<2|x&3];d[i]=m[at(cl((p&255)+o),cl((p>>8&255)+o),cl((p>>16&255)+o))]}}
 c.putImageData(im,0,0)};
G.quant=(c,dither=false)=>snap(c,P,dither,true);
G.pixFrame=c=>{if(map!==P&&performance.now()>swapEnd)map=P;snap(c,map)};
// ---- sharp lettering above the pixel canvas ----
const tx=document.createElement('canvas');tx.id='tx';tx.setAttribute('aria-hidden','true');G.cv.after(tx);const tc=tx.getContext('2d');let q=[],had=false,mark=1e9; // text queued after pixMark() sits on the lid and is not cut off by it
G.pixMark=()=>{mark=q.length};
for(const k of['fillText','strokeText'])G.ctx[k]=function(s,x,y){if(G.loText)return CanvasRenderingContext2D.prototype[k].call(this,s,x,y);if(this.globalAlpha<.03)return;const m=this.getTransform();q.push([k==='fillText',s,x,y,m,this.font,k==='fillText'?this.fillStyle:this.strokeStyle,this.globalAlpha,this.textAlign,this.textBaseline,this.lineWidth])};
G.pixText=(lid)=>{if(!q.length&&!had){mark=1e9;return}tc.setTransform(1,0,0,1,0,0);tc.clearRect(0,0,tx.width,tx.height);had=q.length>0;if(!had)return;const z=tx.width/G.cv.width,H=tx.height,o=H/2*Math.min(1,lid);tc.save();if(lid>.001){tc.beginPath();tc.rect(0,o,tx.width,H-o*2);tc.clip()}tc.lineJoin='miter';tc.miterLimit=2;
 q.forEach(([f,s,x,y,m,font,col,a,al,bl,lw],i)=>{if(i===mark){tc.restore();tc.save();tc.lineJoin='miter';tc.miterLimit=2}tc.setTransform(m.a*z,m.b*z,m.c*z,m.d*z,m.e*z,m.f*z);tc.globalAlpha=a;tc.font=font;tc.textAlign=al;tc.textBaseline=bl;if(f){tc.fillStyle=col;tc.fillText(s,x,y)}else{tc.strokeStyle=col;tc.lineWidth=lw;tc.strokeText(s,x,y)}});tc.restore();q=[];mark=1e9};
G.pixDrop=()=>{q=[]};
// art pixel size in CSS pixels, from the logical scale
G.pixSize=()=>{const vw=innerWidth||960,vh=innerHeight||540;G.ps=Math.max(2,Math.round(G.scale*2.3));const w=Math.ceil(vw/G.ps),h=Math.ceil(vh/G.ps),d=Math.min(2,devicePixelRatio||1);G.cv.width=w;G.cv.height=h;tx.width=w*G.ps*d;tx.height=h*G.ps*d;for(const e of[G.cv,tx]){e.style.width=w*G.ps+'px';e.style.height=h*G.ps+'px'}G.ctx.imageSmoothingEnabled=false;G.px=G.scale/G.ps};
// ---- reduce: src painted at n times the art resolution -> crisp canvas ----
const mk=()=>{const v=document.createElement('canvas');return[v,v.getContext('2d',{willReadFrequently:true})]};
const reduce=(sc,w,h,n,dst,line)=>{const s=new Uint32Array(sc.getImageData(0,0,w*n,h*n).data.buffer),im=dst.createImageData(w,h),d=new Uint32Array(im.data.buffer),W=w*n,need=n*n/2,ks=new Int16Array(n*n),K=new Int16Array(w*h).fill(-1);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let c=0,dk=0,ink=-1;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const p=s[(y*n+j)*W+x*n+i];if(p>>>24>127){const k=at(p&255,p>>8&255,p>>16&255);ks[c++]=k;if(DK[k]){dk++;ink=k}}}
  if(c<need)continue;let b=ink;if(dk<need*.9){let bc=0;for(let i=0;i<c;i++){if(DK[ks[i]])continue;let t=0;for(let j=0;j<c;j++)if(ks[j]===ks[i])t++;if(t>bc){bc=t;b=ks[i]}}}K[y*w+x]=b;d[y*w+x]=P[b]}
 if(line)for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(K[i]>=0)continue;for(const o of[-1,1,-w,w])if(K[i+o]>=0&&!LN[K[i+o]]){d[i]=P[0];break}}
 dst.putImageData(im,0,0)};
const[so,sc]=mk();
// one-off art (props, icons, ground). fn draws in w x h units; k = art pixels per unit
G.pixCanvas=(w,h,k,fn,o={})=>{const W=Math.max(1,Math.ceil(w*k)),H=Math.max(1,Math.ceil(h*k)),n=o.n||(W*H>9e4?2:3),v=document.createElement('canvas');v.width=W;v.height=H;const big=W*n>so.width||H*n>so.height;if(big){so.width=Math.max(so.width,W*n);so.height=Math.max(so.height,H*n)}
 sc.setTransform(1,0,0,1,0,0);sc.globalAlpha=1;sc.globalCompositeOperation='source-over';sc.clearRect(0,0,W*n,H*n);sc.save();sc.scale(k*n,k*n);sc.lineJoin=sc.lineCap='round';fn(sc,k*n);sc.restore();reduce(sc,W,H,n,v.getContext('2d',{willReadFrequently:true}),o.line);return v};
G.pixIcon=(size,fn,k=.5)=>{const v=G.pixCanvas(size,size,k,fn,{line:true});v.style.cssText=`width:${size}px;height:${size}px;display:block`;return v};
// ---- cached, lit sprites ----
const[off,oc]=mk(),[of2,o2]=mk(),cache=new Map();
G.tick=t=>Math.floor(t*10+1e-6)/10;
const tint=(ctx,src,W,H,col)=>{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);ctx.drawImage(src,0,0,W,H,0,0,W,H);ctx.globalCompositeOperation='source-in';ctx.fillStyle=col;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'};
const[t1,tc1]=mk();
// golden models: every pixel moves onto a dark-to-light gold ramp by its brightness
const GOLD=[[38,31,17,71],[70,150,78,10],[105,224,138,0],[140,255,183,0],[185,255,211,56],[230,255,226,122],[256,255,255,255]].map(([m,r,g,b])=>[m,(255<<24|b<<16|g<<8|r)>>>0]);
const gild=(c,W)=>{const im=c.getImageData(0,0,W,W),d=new Uint32Array(im.data.buffer);for(let i=0;i<d.length;i++){const p=d[i];if(p>>>24<128)continue;const l=(p&255)*.3+(p>>8&255)*.59+(p>>16&255)*.11;d[i]=GOLD.find(g=>l<g[0])[1]}c.putImageData(im,0,0)};
// key: everything that changes the picture. fn(ctx,artPixelsPer100Units) paints with feet at 0,0. o: rim,side,sticker,sil,white,gold
G.sprite=(c,key,x,y,s,fn,o={})=>{const m=c.getTransform(),z=Math.hypot(m.a,m.b),px=Math.max(7,Math.round(s*z)),f=px/s,W=Math.ceil(px*2.4)+4,ox=Math.round(px*1.2)+2,oy=Math.round(px*1.75)+2;key=`${key}|${px}|${o.rim||''}|${o.side||1}|${o.sticker?1:0}|${o.sil||''}|${o.white?1:0}|${o.gold?1:0}`;let v=cache.get(key);
 if(!v){if(cache.size>150){const k=cache.keys().next().value;v=cache.get(k);cache.delete(k)}else v=mk()[0];v.width=v.height=W;const n=px>240?1:px>64?2:3,D=W*n,vc=v.getContext('2d',{willReadFrequently:true});if(off.height<D||off.width<D){off.width=off.height=of2.width=of2.height=D}
  oc.setTransform(1,0,0,1,0,0);oc.globalCompositeOperation='source-over';oc.globalAlpha=1;oc.clearRect(0,0,D,D);oc.setTransform(f*n,0,0,f*n,ox*n,oy*n);G.noGlow=true;fn(oc,px*n/100);G.noGlow=false;oc.setTransform(1,0,0,1,0,0);oc.globalAlpha=1;
  if(px>40&&!o.sil){const g=o2.createRadialGradient(D*.33,D*.3,0,D*.45,D*.45,D*.52);g.addColorStop(0,'#fff6d8');g.addColorStop(.42,'#8f8a96');g.addColorStop(1,'#3a1a86');tint(o2,off,D,D,g);oc.globalCompositeOperation='overlay';oc.globalAlpha=.4;oc.drawImage(of2,0,0,D,D,0,0,D,D);oc.globalCompositeOperation='source-over';oc.globalAlpha=1}
  reduce(oc,W,W,n,vc,px<60);if(o.gold&&!o.sil)gild(vc,W);
  if(o.rim&&!o.sil&&!o.sticker){tint(o2,v,W,W,o.rim);o2.globalCompositeOperation='destination-out';const d=px>70?2:1;o2.drawImage(v,d*(o.side||1),d);vc.drawImage(of2,0,0,W,W,0,0,W,W)}
  if(o.sil||o.white){tint(o2,v,W,W,o.sil||'#ffffff');vc.clearRect(0,0,W,W);vc.drawImage(of2,0,0,W,W,0,0,W,W)}
  if(o.sticker){if(t1.height<W||t1.width<W)t1.width=t1.height=W;tc1.clearRect(0,0,t1.width,t1.width);const r=Math.max(1,Math.round(px*.03));tint(o2,v,W,W,'#1f1147');for(const[a,b]of[[0,r+1],[0,r+2]])for(let i=-r;i<=r;i++)tc1.drawImage(of2,0,0,W,W,a+i,b,W,W);tint(o2,v,W,W,'#ffffff');for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.abs(i)+Math.abs(j)<=r*1.5)tc1.drawImage(of2,0,0,W,W,i,j,W,W);tc1.drawImage(v,0,0);vc.clearRect(0,0,W,W);vc.drawImage(t1,0,0,W,W,0,0,W,W)}
  cache.set(key,v)}else{cache.delete(key);cache.set(key,v)}
 c.save();c.imageSmoothingEnabled=false;if(Math.abs(m.b)<1e-3&&Math.abs(m.a-m.d)<.002*z&&m.a>0){c.setTransform(1,0,0,1,0,0);c.drawImage(v,Math.round(m.e+x*m.a)-ox,Math.round(m.f+y*m.d)-oy)}else{c.translate(x,y);c.scale(1/f,1/f);c.drawImage(v,-ox,-oy)}c.restore()};
document.fonts?.load("20px 'VT323'");document.fonts?.load("700 20px 'Pixelify Sans'");document.fonts?.load("20px 'Jersey 15'");document.fonts?.load("20px 'Jersey 10'");
}
