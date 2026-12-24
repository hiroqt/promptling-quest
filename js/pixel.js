// Pixel-art pipeline. The whole game shares one art-pixel grid and one fixed palette (built from the game's own colours).
//  - the main canvas is low resolution and scaled up with hard edges
//  - sprites are painted 2-3x larger, then reduced by majority vote (ink wins ties), outlined and cached at 10 fps
//    (art-worker.js does the painting on another core; the page only draws finished frames)
//  - every finished frame is snapped to the palette, with ordered dithering only where a colour is off-palette
//    (a shader does this; snap() is the same thing for devices without WebGL)
//  - lettering goes to a second, sharp canvas so pixel fonts stay readable
{
const HEX='1f1147ffffff0d0626ff4b7dffd3381fb6dc4fd37f7a4dffd9ccffcdbcff2fce8f25a9f58a5bffffb70046cb76ff8a5c8ff0ffff9bd6ffe27affb52bffe14a9a5b3c2f6bffff7ad1ff62b0fff3d1ff5f8f4a0f4f23224d8f79f5ff8a1fff9a3d1f6b46ff7fa39d86f05df0ae17935a6a6bff14c08aff7a4535d0a5e6fbff6a7bff17a37fdfe6ffffd9a88d1f45d99a5bff9b7a3a3faeff2f6dd3263e2a1830cfc7e69587b5cc3d79952d74957152228ec12563a446a47a3d7175673edbaf9fdb826eb55b35b5cc8f1acc6c60954d6477badb5d80b5cc79bc9555a1ccaf769579737f49476335542e55dbcc4e9fccbcb97760d4cc6c31253d5951ba9e33a2971c7f7a215975cca999573798572e341328862f1398572918353498572383463c6e594e866d609f9384cf6a9dcebda89e7da3a152987a3b9267bda188a68350adb0af66a6844690c6177eb2106c9dbd9b73ab7c42bd7c56bd6a50b14b3da1373374202c6a60cebd92be887bce685bc0b1a7cebdb0ce7d7bbe13083143156c2c125e6934ce2f0f719a808a667c8d306f5a8764464d74b48d869943766a537f741c5741396ead13609b0d52899a76658b5f3a9a5e4b9a5146903936832a2c5e19265649b49a6fa66f5eb45546a85528b443539a7758764f567934505b254d4d77556569453c6d5d83415763163c372c4c940f42850a397577515677414149112143339a774d8e4f418e2a0b51421b9a3232835835643a346626304d1b2e4110242f212d7e0b287107226358314950272a582233360a1c321e83582e793f2783523583311083160548ffc21a6a3cf0e5def72bb465bff0ff4c8dff8fb8ff5fd6ff8d9bff3b2fd1ffb3c8c98a008dffcfff2e4db9a8ff2f8f3a7c4a2a7a3c009df07affb35cc2355fc45bfff3c083a995ffc4d6fba8e6eeffd06bc8442ee8603affb394e0486a7fd4ffff5a2be06a105a63e6e79a2d00000018c7b87af0e00f8f9cb6f07a7ee04f8f7bf09d8cf225b7c941c0d0ff7fa8ff8fb3',N=HEX.length/6,R=[],P=new Uint32Array(N),DK=new Uint8Array(N),LN=new Uint8Array(N),LM=[];
for(let i=0;i<N;i++){const v=parseInt(HEX.slice(i*6,i*6+6),16),r=v>>16,g=v>>8&255,b=v&255;R.push([r,g,b]);P[i]=(255<<24|b<<16|g<<8|r)>>>0;LM.push(r*.3+g*.59+b*.11);DK[i]=LM[i]<44?1:0;LN[i]=LM[i]<80?1:0}
// nearest palette entry for every 6-bit colour. The worker gets the finished table from the page
const LUT=G.lut||(()=>{const L=new Uint8Array(1<<18),A=R.map(c=>c[0]),B=R.map(c=>c[1]),C=R.map(c=>c[2]),ra=new Float64Array(N),rg=new Float64Array(N),kb=new Float64Array(N);
 for(let r=2,j=0;r<256;r+=4){for(let i=0;i<N;i++){const a=(A[i]+r)/2,x=A[i]-r;ra[i]=(2+a/256)*x*x;kb[i]=2+(255-a)/256}
  for(let g=2;g<256;g+=4){for(let i=0;i<N;i++){const y=B[i]-g;rg[i]=ra[i]+4*y*y}
   for(let b=2;b<256;b+=4){let m=1e9,k=0;for(let i=0;i<N;i++){if(rg[i]>=m)continue;const z=C[i]-b,d=rg[i]+kb[i]*z*z;if(d<m){m=d;k=i}}L[j++]=k}}}
 return L})();
const at=(r,g,b)=>LUT[(r>>2)<<12|(g>>2)<<6|b>>2],BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],BAY=BAYER.map(v=>(v-7.5)*1.25),cl=v=>v<0?0:v>255?255:v;
let map=P,swapEnd=0;
// recolour the whole screen for a few frames: ramp = dark..light hex list
G.palSwap=(ramp,ms=70)=>{if(G.reduced)return;const c=ramp.map(h=>{const v=parseInt(h.slice(1),16);return(255<<24|(v&255)<<16|(v>>8&255)<<8|v>>16)>>>0});map=P.map((_,i)=>c[Math.min(c.length-1,LM[i]/256*c.length|0)]);swapEnd=performance.now()+ms};
// snap a canvas to the palette in place
const snap=(c,m,dither=true,alpha=false)=>{const w=c.canvas.width,h=c.canvas.height;if(!w||!h)return;const im=c.getImageData(0,0,w,h),d=new Uint32Array(im.data.buffer);let lp=-1,lk=0,lx=false;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){let p=d[i];if(alpha){if(p>>>24<120){d[i]=0;continue}}p=(p|0xff000000)>>>0;if(p!==lp){lp=p;lk=at(p&255,p>>8&255,p>>16&255);lx=P[lk]===p}
  if(lx||!dither)d[i]=m[lk];else{const o=BAY[(y&3)<<2|x&3];d[i]=m[at(cl((p&255)+o),cl((p>>8&255)+o),cl((p>>16&255)+o))]}}
 c.putImageData(im,0,0)};
G.quant=(c,dither=false)=>snap(c,P,dither,true);
let frame=0;
G.pixFrame=c=>{frame++;if(map!==P&&performance.now()>swapEnd)map=P;if(!shade())snap(c,map)};
// ---- the same on the graphics chip: shockwaves, then palette and dithering. Nothing is copied back to the processor ----
const gl=G.gl;let prog=null,bent=[],mapUp=null,sw=0,sh=0;
const FS=`precision highp float;uniform sampler2D src,lut,pal,bay;uniform vec2 size;uniform vec4 wave[4];uniform float amp[4];
float look(vec3 p){vec3 q=floor(p/4.);return floor(texture2D(lut,(vec2(mod(q.g,8.)*64.+q.b,q.r*8.+floor(q.g/8.))+.5)/512.).r*255.+.5);}
vec3 ink(float k,float row){return floor(texture2D(pal,vec2((k+.5)/${N}.,row)).rgb*255.+.5);}
void main(){vec2 f=floor(gl_FragCoord.xy);f.y=size.y-1.-f.y;vec2 at=f;
 for(int i=0;i<4;i++){vec4 w=wave[i];if(amp[i]<.5)continue;vec2 d=at-w.xy;float r=length(d);if(r<1.||abs(r-w.z)>w.w)continue;float e=1.-abs(r-w.z)/w.w;vec2 t=floor(at-d*(amp[i]*e*e*(3.-2.*e)/r)+.5);if(t.x>=0.&&t.y>=0.&&t.x<size.x&&t.y<size.y)at=t;}
 vec3 p=floor(texture2D(src,(at+.5)/size).rgb*255.+.5);float k=look(p);
 if(any(greaterThan(abs(ink(k,.25)-p),vec3(.5))))k=look(clamp(p+(floor(texture2D(bay,(mod(f,4.)+.5)/4.).r*255.+.5)-7.5)*1.25,0.,255.));
 gl_FragColor=vec4(ink(k,.75)/255.,1.);}`;
const setup=()=>{const mk=(t,x)=>{const o=gl.createShader(t);gl.shaderSource(o,x);gl.compileShader(o);return o},p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'shader');
 gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'v');gl.vertexAttribPointer(gl.getAttribLocation(p,'v'),2,gl.FLOAT,false,0,0);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 ['src','lut','pal','bay'].forEach((n,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.uniform1i(gl.getUniformLocation(p,n),i)});
 const lum=(i,w,h,d)=>{gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,w,h,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,d)};lum(1,512,512,LUT);lum(3,4,4,new Uint8Array(BAYER));
 prog={size:gl.getUniformLocation(p,'size'),wave:gl.getUniformLocation(p,'wave[0]'),amp:gl.getUniformLocation(p,'amp[0]')};mapUp=null;sw=sh=0;gl.canvas.style.display='';G.cv.style.opacity=0};
const lost=()=>{prog=null;gl.canvas.style.display='none';G.cv.style.opacity=''};
if(gl){const v=gl.canvas;v.id='gl';v.setAttribute('aria-hidden','true');G.cv.after(v);const go=()=>{try{setup()}catch(e){console.warn('no shader',e);lost()}};v.addEventListener('webglcontextlost',e=>{e.preventDefault();lost()});v.addEventListener('webglcontextrestored',go);go()}
// false = the caller has to do it
G.pixWaves=ws=>{if(!prog)return false;bent=ws.slice(-4).reverse();return true}; // newest first: the shader looks backwards, from the finished pixel to where it came from
const uw=new Float32Array(16),ua=new Float32Array(4);
const shade=()=>{if(!prog)return false;const v=G.cv;if(sw!==v.width||sh!==v.height){sw=gl.canvas.width=v.width;sh=gl.canvas.height=v.height;gl.viewport(0,0,sw,sh);gl.uniform2f(prog.size,sw,sh)}
 if(mapUp!==map){mapUp=map;const d=new Uint32Array(N*2);d.set(P);d.set(map,N);gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,2,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(d.buffer))}
 ua.fill(0);bent.forEach((w,i)=>{if(!w.z)return;const q=w.l/w.L,k=G.ease.out(q),r=w.r*w.z;uw.set([w.px,w.py,r*k,Math.max(4,r*.24*(1-k*.4))],i*4);ua[i]=w.amp*w.z*(1-q)});bent=[];gl.uniform4fv(prog.wave,uw);gl.uniform1fv(prog.amp,ua);
 gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v);gl.drawArrays(gl.TRIANGLES,0,3);return true};
// ---- sharp lettering above the pixel canvas ----
const tx=document.createElement('canvas');tx.id='tx';tx.setAttribute('aria-hidden','true');(G.gl?.canvas||G.cv).after(tx);const tc=tx.getContext('2d');let q=[],had=false,mark=1e9; // text queued after pixMark() sits on the lid and is not cut off by it
G.pixMark=()=>{mark=q.length};
for(const k of['fillText','strokeText'])G.ctx[k]=function(s,x,y){if(G.loText)return CanvasRenderingContext2D.prototype[k].call(this,s,x,y);if(this.globalAlpha<.03)return;const m=this.getTransform();q.push([k==='fillText',s,x,y,m,this.font,k==='fillText'?this.fillStyle:this.strokeStyle,this.globalAlpha,this.textAlign,this.textBaseline,this.lineWidth])};
let was=[],wasLid=0,wasMark=0; // what is on the text layer now
const same=lid=>{if(q.length!==was.length||lid!==wasLid||mark!==wasMark)return false;for(let i=0;i<q.length;i++){const a=q[i],b=was[i];for(let j=0;j<11;j++)if(j===4){const m=a[4],n=b[4];if(m.a!==n.a||m.b!==n.b||m.c!==n.c||m.d!==n.d||m.e!==n.e||m.f!==n.f)return false}else if(a[j]!==b[j])return false}return true};
G.pixText=(lid)=>{if(!q.length&&!had){mark=1e9;return}if(had&&q.length&&same(lid)){q=[];mark=1e9;return}was=q;wasLid=lid;wasMark=mark;tc.setTransform(1,0,0,1,0,0);tc.clearRect(0,0,tx.width,tx.height);had=q.length>0;if(!had)return;const z=tx.width/G.cv.width,H=tx.height,o=H/2*Math.min(1,lid);tc.save();if(lid>.001){tc.beginPath();tc.rect(0,o,tx.width,H-o*2);tc.clip()}tc.lineJoin='miter';tc.miterLimit=2;
 q.forEach(([f,s,x,y,m,font,col,a,al,bl,lw],i)=>{if(i===mark){tc.restore();tc.save();tc.lineJoin='miter';tc.miterLimit=2}tc.setTransform(m.a*z,m.b*z,m.c*z,m.d*z,m.e*z,m.f*z);tc.globalAlpha=a;tc.font=font;tc.textAlign=al;tc.textBaseline=bl;if(f){tc.fillStyle=col;tc.fillText(s,x,y)}else{tc.strokeStyle=col;tc.lineWidth=lw;tc.strokeText(s,x,y)}});tc.restore();q=[];mark=1e9};
G.pixDrop=()=>{q=[]};
// art pixel size in CSS pixels, from the logical scale
G.pixSize=()=>{const vw=innerWidth||960,vh=innerHeight||540;G.ps=Math.max(2,Math.round(G.scale*2.3));const w=Math.ceil(vw/G.ps),h=Math.ceil(vh/G.ps),d=Math.min(2,devicePixelRatio||1);G.cv.width=w;G.cv.height=h;tx.width=w*G.ps*d;tx.height=h*G.ps*d;was=[];had=true;for(const e of[G.cv,tx,...G.gl?[G.gl.canvas]:[]]){e.style.width=w*G.ps+'px';e.style.height=h*G.ps+'px'}G.ctx.imageSmoothingEnabled=false;G.px=G.scale/G.ps};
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
const[off,oc]=mk(),[of2,o2]=mk();
G.tick=t=>Math.floor(t*10+1e-6)/10;
const tint=(ctx,src,W,H,col)=>{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);ctx.drawImage(src,0,0,W,H,0,0,W,H);ctx.globalCompositeOperation='source-in';ctx.fillStyle=col;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'};
const[t1,tc1]=mk();
// golden models: every pixel moves onto a dark-to-light gold ramp by its brightness
const GOLD=[[38,31,17,71],[70,150,78,10],[105,224,138,0],[140,255,183,0],[185,255,211,56],[230,255,226,122],[256,255,255,255]].map(([m,r,g,b])=>[m,(255<<24|b<<16|g<<8|r)>>>0]);
const gild=(c,W)=>{const im=c.getImageData(0,0,W,W),d=new Uint32Array(im.data.buffer);for(let i=0;i<d.length;i++){const p=d[i];if(p>>>24<128)continue;const l=(p&255)*.3+(p>>8&255)*.59+(p>>16&255)*.11;d[i]=GOLD.find(g=>l<g[0])[1]}c.putImageData(im,0,0)};
// awakened models: the same trick with a ramp of their own, moved onto the palette first
const tone=(c,W,ramp)=>{const r=ramp.map(h=>{const v=parseInt(h.slice(1),16);return P[at(v>>16,v>>8&255,v&255)]}),im=c.getImageData(0,0,W,W),d=new Uint32Array(im.data.buffer);for(let i=0;i<d.length;i++){const p=d[i];if(p>>>24<128)continue;const l=(p&255)*.3+(p>>8&255)*.59+(p>>16&255)*.11;d[i]=r[l<38?0:l<76?1:l<116?2:l<158?3:l<205?4:5]}c.putImageData(im,0,0)};
// paint one sprite: px art pixels tall on a square of side(px), feet at foot(px)
const side=px=>Math.ceil(px*2.4)+4,foot=px=>[Math.round(px*1.2)+2,Math.round(px*1.75)+2];
G.pixBuild=(px,s,fn,o={})=>{const f=px/s,W=side(px),[ox,oy]=foot(px),v=document.createElement('canvas');v.width=v.height=W;const n=px>240?1:px>64?2:3,D=W*n,vc=v.getContext('2d',{willReadFrequently:true});if(off.height<D||off.width<D){off.width=off.height=of2.width=of2.height=D}
  oc.setTransform(1,0,0,1,0,0);oc.globalCompositeOperation='source-over';oc.globalAlpha=1;oc.clearRect(0,0,D,D);oc.setTransform(f*n,0,0,f*n,ox*n,oy*n);G.noGlow=true;fn(oc,px*n/100);G.noGlow=false;oc.setTransform(1,0,0,1,0,0);oc.globalAlpha=1;
  if(px>40&&!o.sil){const g=o2.createRadialGradient(D*.33,D*.3,0,D*.45,D*.45,D*.52);g.addColorStop(0,'#fff6d8');g.addColorStop(.42,'#8f8a96');g.addColorStop(1,'#3a1a86');tint(o2,off,D,D,g);oc.globalCompositeOperation='overlay';oc.globalAlpha=.4;oc.drawImage(of2,0,0,D,D,0,0,D,D);oc.globalCompositeOperation='source-over';oc.globalAlpha=1}
  reduce(oc,W,W,n,vc,px<60);if(o.awake&&!o.sil)tone(vc,W,o.awake);if(o.gold&&!o.sil)gild(vc,W);
  if(o.top){oc.setTransform(f*n,0,0,f*n,ox*n,oy*n);G.noGlow=true;o.top(oc,px*n/100);G.noGlow=false;oc.setTransform(1,0,0,1,0,0);oc.globalAlpha=1;const[tv,tc]=mk();tv.width=tv.height=W;reduce(oc,W,W,n,tc,px<60);vc.drawImage(tv,0,0)}
  if(o.rim&&!o.sil&&!o.sticker){tint(o2,v,W,W,o.rim);o2.globalCompositeOperation='destination-out';const d=px>70?2:1;o2.drawImage(v,d*(o.side||1),d);vc.drawImage(of2,0,0,W,W,0,0,W,W)}
  if(o.sil||o.white){tint(o2,v,W,W,o.sil||'#ffffff');vc.clearRect(0,0,W,W);vc.drawImage(of2,0,0,W,W,0,0,W,W)}
  if(o.sticker){if(t1.height<W||t1.width<W)t1.width=t1.height=W;tc1.clearRect(0,0,t1.width,t1.width);const r=Math.max(1,Math.round(px*.03));tint(o2,v,W,W,'#1f1147');for(const[a,b]of[[0,r+1],[0,r+2]])for(let i=-r;i<=r;i++)tc1.drawImage(of2,0,0,W,W,a+i,b,W,W);tint(o2,v,W,W,'#ffffff');for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.abs(i)+Math.abs(j)<=r*1.5)tc1.drawImage(of2,0,0,W,W,i,j,W,W);tc1.drawImage(v,0,0);vc.clearRect(0,0,W,W);vc.drawImage(t1,0,0,W,W,0,0,W,W)}
  return v};
// Animations repeat every 5.9 s (3 breaths, 16 running steps), so each frame of a character is painted once and then reused
const LOOP=5.9;G.loopT=t=>G.tick(((t%LOOP)+LOOP)%LOOP);
// finished frames, least recently used first. An entry is {v,px,who,n:bytes}
const cache=new Map(),last=new Map(),ROOM=64e6;let held=0;
const drop=e=>{if(last.get(e.who)===e)e.old=true;else e.v.close?.()};
const keep=(key,e)=>{e.n=e.v.width**2*4;held+=e.n;cache.set(key,e);while(held>ROOM&&cache.size>1){const[k,x]=cache.entries().next().value;cache.delete(k);held-=x.n;drop(x)}return e};
const show=e=>{const p=last.get(e.who);if(p!==e){last.set(e.who,e);if(p?.old)p.v.close?.()}return e};
// ---- the worker ----
const name=job=>job[0]==='mon'?job[2].sp:job[0];
let worker=null,ready=false,seq=0;const asked=new Map(),want=new Map(),here=new Set(); // here: characters the worker cannot paint
const pump=()=>{while(asked.size<3&&want.size){let k,w;for(const[a,b]of want){if(frame-b.at>4){want.delete(a);continue}if(!w||(!last.has(b.who)&&last.has(w.who))){k=a;w=b}}if(!w)return;want.delete(k);const id=++seq;try{worker.postMessage({id,px:w.px,job:w.job});asked.set(id,{key:k,...w})}catch(e){here.add(name(w.job))}}};
const started=e=>{const d=e.data;if(d.ready){ready=true;return}const w=asked.get(d.id);asked.delete(d.id);if(d.bmp)keep(w.key,{v:d.bmp,px:w.px,who:w.who});else here.add(name(w.job));pump()};
if(typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&!G.lut)try{worker=new Worker('js/art-worker.js');worker.onmessage=started;worker.onerror=()=>{ready=false;worker=null};worker.postMessage({lut:LUT,reduced:G.reduced})}catch(e){worker=null}
const flat=(b,col)=>{const k=`flat|${col}|${b.id??=++seq}`;let e=cache.get(k);if(!e){const W=b.v.width,v=document.createElement('canvas');v.width=v.height=W;const c=v.getContext('2d');c.drawImage(b.v,0,0);c.globalCompositeOperation='source-in';c.fillStyle=col;c.fillRect(0,0,W,W);e=keep(k,{v,px:b.px,who:k})}return e};
// The frame to draw now. If it is not painted yet: ask for it, and use the character's latest one meanwhile (or nothing, for a moment)
const seen=new Map();
const find=(key,who,way,px,job,o)=>{const tone=(o.sil||'')+(o.white?1:0),w=who+way+'|'+tone;let e=cache.get(key);if(e){cache.delete(key);cache.set(key,e);any.set(who+tone,e.who);return show(e)}
 if(tone!=='0'&&!o.sticker){const b=last.get(who+way+'|0')||last.get(any.get(who+'0'));if(b)return flat(b,o.sil||'#ffffff')}
 const p=last.get(w)||last.get(any.get(who+tone)),z=w+px,steady=seen.get(z)>=frame-2;if(seen.size>999)seen.clear();seen.set(z,frame); // a zooming camera changes the size every frame: stretch, do not repaint
 if(!p||steady){const q=want.get(key);if(q)q.at=frame;else{let on=false;for(const a of asked.values())if(a.key===key)on=true;if(!on)want.set(key,{who:w,px,job,at:frame})}pump()}
 return p};
const any=new Map(); // character -> the way it was last seen, so a turn never leaves a gap
// key: everything that changes the picture. fn(ctx,artPixelsPer100Units) paints with feet at 0,0. o: rim,side,sticker,sil,white,gold
// job: [who, size, options] for the worker, only for characters on the live screen
G.sprite=(c,key,x,y,s,fn,o={},job)=>{const m=c.getTransform(),z=Math.hypot(m.a,m.b),px=Math.max(7,Math.round(s*z)),look=`${o.rim||''}|${o.side||1}|${o.sticker?1:0}|${o.gold?1:0}|${o.awake?1:0}`;key=`${key}|${px}|${look}|${o.sil||''}|${o.white?1:0}`;let e;
 if(ready&&job&&c===G.ctx&&!here.has(name(job))){e=find(key,`${name(job)}|${job[2].stage||0}|${o.rim||''}|${o.sticker?1:0}|${o.gold?1:0}|${job[2].fit||''}|${job[2].awake?1:0}|`,(job[2].dir||'')+(job[2].flip?1:0),px,job,o);if(!e)return}
 else{e=cache.get(key);if(e){cache.delete(key);cache.set(key,e)}else e=keep(key,{v:G.pixBuild(px,s,fn,o),px,who:key})}
 const f=e.px/s,[ox,oy]=foot(e.px);
 c.save();c.imageSmoothingEnabled=false;if(e.px===px&&Math.abs(m.b)<1e-3&&Math.abs(m.a-m.d)<.002*z&&m.a>0){c.setTransform(1,0,0,1,0,0);c.drawImage(e.v,Math.round(m.e+x*m.a)-ox,Math.round(m.f+y*m.d)-oy)}else{c.translate(x,y);c.scale(1/f,1/f);c.drawImage(e.v,-ox,-oy)}c.restore()};
document.fonts?.load("20px 'VT323'");document.fonts?.load("700 20px 'Pixelify Sans'");document.fonts?.load("20px 'Jersey 15'");document.fonts?.load("20px 'Jersey 10'");
}
