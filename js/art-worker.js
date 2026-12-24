// Paints characters on a second processor core, so the game never waits for one. pixel.js starts it and asks for frames.
// It loads the same art files as the page, with a stand-in for the few page features they touch.
self.onmessage=e=>{const d=e.data;if(d.lut)return start(d);let bmp=null;
 try{caught=null;text=false;const[name,s,a]=d.job;
  if(name==='mon')G.drawMon(blank,a.sp,0,0,s,a);else{if(!G.people[name])G.drawNPC(blank,name.replace(/^cast_/,''),0,0,s,a);G.people[name](blank,0,0,s,a)}
  const v=G.pixBuild(d.px,...caught);if(!text)bmp=v.transferToImageBitmap()}catch(err){} // no picture: the page paints this one itself
 postMessage({id:d.id,bmp},bmp?[bmp]:[])};
let caught,text;
const blank=new Proxy({},{get:()=>()=>{},set:()=>true}); // a canvas that ignores everything
function start(d){self.window=self;
 self.document={createElement:()=>Object.assign(new OffscreenCanvas(1,1),{setAttribute(){}}),querySelectorAll:()=>[],querySelector:()=>null};
 importScripts('data.js');
 Object.assign(G,{lut:d.lut,cv:{after(){}},ctx:{},t:0,px:1,INK:'#1f1147',reduced:d.reduced,S:{},scenes:{},clamp:(v,a,b)=>v<a?a:v>b?b:v,lerp:(a,b,t)=>a+(b-a)*t});
 importScripts('models.js','extra.js','story.js','pixel.js','sprites.js','art-small.js','art-big.js','art-kit.js','wardrobe.js','flair.js');
 G.sprite=(c,key,x,y,s,fn,o)=>{caught=[s,fn,o]};
 // the game's fonts are not here, so sprites that use them go back to the page
 const P=OffscreenCanvasRenderingContext2D.prototype,f=P.fillText;P.fillText=function(...a){if(/VT323|Jersey|Pixelify/.test(this.font))text=true;f.apply(this,a)};
 postMessage({ready:true})}
