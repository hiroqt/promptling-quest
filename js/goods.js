// Everything you can own that is not a model: what it is called, how it looks, what it is worth and where it comes from.
// Also Penny's daily stock, the levels of the store, selling, rare finds, boss marks, relics and legendary plug-ins. The screens are in shop.js, hunt.js and traders.js.
// A good is written as kind:id, for example item:patch, part:chip, plug:web, thing:core, home:sofa, wear:cap, egg:gilt, pack:chips
{
const INK=G.INK,{floor,round,ceil,min,max}=Math,has=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k),S_=()=>G.S;
// ================= pictures: small bitmaps. i = ink, a and b = the two tints, w = white, y = yellow =================
const ART={
chip:['..i.i.i..','.iiiiiii.','iiaaaaaii','.iawwbai.','iiawbbaii','.iabbbai.','iiaaaaaii','.iiiiiii.','..i.i.i..'],
cable:['..i...i..','..w...w..','.iiiiiii.','.iaaaaai.','.iabbbai.','..iaaai..','...iii...','...ibi...','..iibii..'],
shard:['....ii...','...iawi..','..iaawi..','..iabwi..','.iaabbwi.','.iaabbbi.','..iabbi..','..iabi...','...ii....'],
core:['..iiiii..','.iaaaaai.','iaaawaaai','iaawwaaai','iaawwwbai','iaaawwbai','iaaawbbai','.iaabbai.','..iiiii..'],
shell:['...iii...','.iiawaii.','iawabawai','iabwbwbai','iabwbwbai','.iabwbai.','..iabai..','.iiaaaii.','.iiiiiii.'],
feather:['......iii','....iiawi','...iawabi','..iawabai','.iawabai.','.iaabai..','.iaaii...','.iii.....','ii.......'],
ink:['...iii...','...iwi...','..iiiii..','.iwaaaai.','iwaaabaai','iaabbbbai','iaabbbbai','.iaaaaai.','..iiiii..'],
lens:['..iiiii..','.iwwaaai.','iwwaaaaai','iwaaaabai','iaaaaabai','iaaaabbai','.iaabbai.','..iiiiiii','......iii'],
crown:['i...i...i','ii.iai.ii','iaiiaiiai','iaaawaaai','iaawbwaai','iaaawaaai','ibbbbbbbi','iaaaaaaai','iiiiiiiii'],
stamp:['...iii...','..iaaai..','..iawai..','...iai...','...iai...','.iiiaiii.','iaaaaaaai','iiiiiiiii','.bbbbbbb.'],
clover:['..ii.ii..','.iaaiaai.','.iawaaai.','..iaaai..','.iaaaaai.','.iaaiaai.','..iibii..','....ib...','...iib...'],
knot:['..iiiii..','.iaabaabi','iai...iai','ibi...ibi','.iabiaai.','..iaabi..','.iabiabi.','iai...iai','iii...iii'],
glass:['iiiiiiiii','.iwaaabi.','..ibbbi..','...ibi...','...iwi...','..iwabi..','.iwbbbbi.','.ibbbbbi.','iiiiiiiii'],
bell:['....i....','...iai...','..iwaai..','..iwaai..','..iwaai..','.iiwaaii.','.iaaaabi.','iiiiiiiii','....ib...'],
pick:['..iiiii..','.iwwaaai.','iwaaaaabi','iwaaaaabi','.iaaaabi.','.iaaaabi.','..iaabi..','...ibi...','....i....'],
slate:['iiiiiiiii','iwwiiwwii','iiiiiiiii','iaaaaaaai','iawwwaaai','iaaaaaaai','iawwwwbai','iaaaaaaai','iiiiiiiii'],
frame:['iiiiiiiii','iwiwiwiwi','iiiiiiiii','iaaaawaai','iaabaaaai','iabbbabai','iiiiiiiii','iwiwiwiwi','iiiiiiiii'],
gear:['...iii...','.iiiaiii.','.iaaaaai.','iiaiiiaii','iaai.iaai','iiaiiiaii','.ibbbbbi.','.iiibiii.','...iii...'],
clip:['...iiii..','..iaaaai.','.iaiiiai.','.iaiaiai.','.iaiaiai.','.iaiaiai.','.iaibiai.','..iiaai..','...iiii..'],
seal:['.i.iii.i.','iiaaaaaii','.iawwaai.','iaawaaaai','iaaaabaai','iaaaabaai','.iaabbai.','iiaaaaaii','.i.iii.i.'],
pearl:['.........','..iiiii..','.iwwaaai.','.iwaaaai.','.iaaaabi.','.iaaabbi.','..iiiii..','.ibbbbbi.','..iiiii..'],
geode:['..iiiii..','.ibbbbbi.','ibbiiibbi','ibiwaaibi','ibiawaibi','ibiaaaibi','ibbiiibbi','.ibbbbbi.','..iiiii..'],
star:['....i....','...iwi...','iiiiaiiii','iaawaaaai','.iiaaaii.','..iaaai..','.iaaiaai.','.iaiiiai.','.ii...ii.'],
pixel:['.........','.iiiiiii.','.iwwwaai.','.iwwaaai.','.iwaaaai.','.iaaaabi.','.iaaabbi.','.iiiiiii.','.........'],
scroll:['.iiiiiii.','iaiwwwwai','iiiwwwwii','..iwiiwi.','..iwwwwi.','..iwiiwi.','iiiwwwwii','iaiwwwwai','.iiiiiii.'],
yolk:['...iii...','..iwaai..','.iwaaaai.','.iaaaaai.','iaaaaaaai','iaiaiaiai','ii.i.i.ii','.bbbbbbb.','.........'],
heart:['.iii.iii.','iawaiaaai','iwaaaaaai','iaaawaaai','iaawwwaai','.iaawaai.','..iaaai..','...iai...','....i....'],
can:['..iiiii..','.iwwwwwi.','.iiiiiii.','.iwaaabi.','.iwwwwwi.','.iwaaabi.','.iwaaabi.','.iiiiiii.','..iiiii..'],
batt:['...iii...','..iiiii..','.iwaaabi.','.iaawaai.','.iawwaai.','.iawwwai.','.iaawaai.','.iaabbbi.','..iiiii..'],
horse:['.iii.iii.','iaai.iaai','iwai.iaai','iaai.iabi','iwai.iaai','iaaiiiabi','iawaaaabi','.iaabbbi.','..iiiii..'],
coil:['..iiiii..','.iaaaaai.','iaibbbiai','iabiiibai','iabi.ibai','iabiiibai','iaibbbiai','.iaaaaaii','..iiiiiwi'],
sun:['i...i...i','.i.iii.i.','..iaaai..','.iawwaai.','iiawaaaii','.iaaaabi.','..iaabi..','.i.iii.i.','i...i...i'],
cookie:['..iiiii..','.iaaaaai.','iaabaaaai','iaaaaabai','iabaaaaai','iaaabaaai','iaaaaabai','.iaaaaai.','..iiiii..'],
book:['iiiiiiii.','iaaaaaawi','iawwwaawi','iaaaaaawi','iawwaaawi','iaaaaaawi','iaaaaaawi','iwwwwwwwi','iiiiiiiii'],
kit:['...iii...','..i...i..','iiiiiiiii','iaaawaaai','iaawwwaai','iaaawaaai','ibbbbbbbi','iiiiiiiii','.........'],
crate:['iiiiiiiii','iaaaaaaai','iiiiiiiii','iaibabiai','iaabibaai','iaibabiai','iiiiiiiii','iaaaaaaai','iiiiiiiii'],
gift:['..ii.ii..','.ibbibbi.','iiiiiiiii','iaaabaaai','iiiiiiiii','iaaabaaai','iaaabaaai','iaaabaaai','iiiiiiiii'],
coin:['..iiiii..','.iaaaaai.','iaawwbaai','iaawabaai','iaawabaai','iaawabaai','iaawbbaai','.iaaaaai.','..iiiii..'],
fish:['....iiii...ii','..iiaaaaiiiai','.iaaaaaaaabai','iawiaabaaabai','iaaaaabaaabai','.iibbbbbiiiai','...iiiii...ii'],
eel:['.iiii.....ii.','iaaaai...iaai','iawaaaiiiaabi','.iiiaaaaaabi.','....iiiiiii..'],
puff:['...i.i.i...','..iiiiiii..','.iaaaaaaaii','iiawiaaaabi','.iaaaaaaabi','iiiwwwwwbii','.iwwwwwwwi.','..iiiiiii..','...i.i.i...'],
whale:['..y.y.y........','..yyyyy......ii','.iiiiiiiii..iai','iaaaaaaaaaiiaai','iawiaaaaaaaaai.','iaaaaaaaaaaabi.','.iwwwwwwwwbbi..','..iiiiiiiiii...']};
// draws a bitmap with its middle on x,y, s wide. off = the grey shape of something not found yet
G.drawArt=(c,rows,x,y,s,a='#fff',b='#cfc7e6',off)=>{rows=typeof rows==='string'?ART[rows]:rows;const w=rows[0].length,h=rows.length,k=s/max(w,h),col=off?{i:'#8f82bd',a:'#a99cd6',b:'#a99cd6',w:'#a99cd6',y:'#a99cd6'}:{i:INK,a,b,w:'#fff',y:'#ffd338'};x-=w*k/2;y-=h*k/2;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=col[rows[j][i]];if(q){c.fillStyle=q;c.fillRect(x+i*k,y+j*k,k+.4,k+.4)}}};
G.ICONS=ART;
// ================= rare finds: each one comes from one place, with open odds =================
// on: what has to happen. p = 1 in p, sure = certain on this try. worth in tokens
G.THINGS={};const T=(id,cat,name,art,a,b,worth,o)=>G.THINGS[id]={id,cat,name,art,a,b,worth,...o},F=(id,name,a,b,worth,p,sure,unit,where,o)=>T(id,'find',name,id==='deep'?'shard':id,a,b,worth,{p,sure,unit,where,...o});
F('core','Storm core','#7a4dff','#ffd338',5200,20,40,'wins','Gradient Canyon, in a storm',{zone:'canyon',sky:'storm'});
F('shell','Echo shell','#ff9bd6','#ff4b7d',4200,20,40,'wins','Vector Coast, in the rain',{zone:'coast',sky:'rain'});
F('feather','Wind feather','#8ff0ff','#25a9f5',5600,20,40,'wins','Transformer Peaks, in the wind',{zone:'peaks',sky:'wind'});
F('lens','Fog lens','#d9f6ff','#8ab8d8',6400,20,40,'wins','The Latent Void, in fog',{zone:'void',sky:'fog'});
F('ink','Night ink','#5a4a8f','#2f2a6b',6800,30,60,'wins','Pixel Gallery, at night',{zone:'gallery',night:1});
F('clover','Four-leaf token','#4fd37f','#14905a',3600,20,40,'wins','Token Meadow, in the rain',{zone:'meadow',sky:'rain'});
F('knot','Old sail knot','#e8c391','#c98348',6400,20,40,'wins','Open Source Isles, in the wind',{zone:'isles',sky:'wind'});
F('glass','Dream glass','#d9ccff','#8ff0ff',6800,20,40,'wins','Diffusion Dunes, in fog',{zone:'dream',sky:'fog'});
F('bell','Silent bell','#ffb52b','#c98348',7000,20,40,'wins','Echo Gardens, in the wind',{zone:'echo',sky:'wind'});
F('pick','Neon pick','#ff62b0','#7a4dff',7200,20,40,'wins','Neon Stage, in a storm',{zone:'stage',sky:'storm'});
F('slate','Golden slate','#ffd338','#ff8a1f',7400,20,40,'wins','Studio Lot, in the rain',{zone:'studio',sky:'rain'});
F('frame','Lost frame','#8fd2ff','#4fd37f',7600,20,40,'wins','Timeline Rapids, in the rain',{zone:'reel',sky:'rain'});
F('gear','Hot gear','#ff8a1f','#d3263e',7800,20,40,'wins','Code Foundry, in a storm',{zone:'foundry',sky:'storm'});
F('clip','First paperclip','#cfc7e6','#8f79f5',8000,20,40,'wins','Paperclip Core, in a storm',{zone:'core',sky:'storm'});
F('crown','Crown piece','#ffd338','#ff4b7d',4800,10,20,'wins','Any map boss you beat again',{on:'boss'});
F('stamp','Perfect stamp','#14c08a','#d3263e',4400,8,16,'floors','Benchmark Tower, every fifth floor',{on:'tower'});
F('deep','Deep shard','#b99fff','#6a3fe0',5400,25,50,'wins','Context Dungeon',{on:'deep'});
F('seal','Raid seal','#d3263e','#7a1030',6000,3,5,'wins','Weekly raid boss',{on:'raid'});
F('pearl','Spam pearl','#fff3d1','#ff9bd6',4600,25,50,'catches','Phishing, on any water',{on:'phish'});
F('geode','Data geode','#8ff0ff','#6c5aa8',4600,20,40,'crystals','Data crystals, on any map',{on:'crystal'});
F('star','Fallen star','#ffe27a','#ffb52b',5000,30,60,'wins','Token Meadow, at night',{zone:'meadow',night:1});
F('pixel','Golden pixel','#ffd338','#f0a51c',9000,3,4,'models','A golden model you beat or catch',{on:'gold'});
F('scroll','Clean scroll','#ffd9a3','#c98348',4000,25,50,'catches','A catch without a typo',{on:'clean'});
F('yolk','Warm eggshell','#ffe9c9','#ffb52b',4000,10,20,'eggs','An egg you hatch',{on:'egg'});
G.FINDS=Object.keys(G.THINGS);
// ================= phishing: fish made of bad mail. zones, rare = weight, night = only then =================
const W=(id,name,line,art,a,b,worth,rare,zones,o)=>T(id,'fish',name,art,a,b,worth,{line,rare,zones,...o}),ALL=['town','meadow','coast','peaks','isles','reel'];
W('f_coupon','Coupon Cod','90% off, one hour left!','fish','#4fd37f','#14905a',60,20,ALL);
W('f_survey','Survey Sardine','Five questions, huge prize','fish','#cfc7e6','#8f79f5',60,20,ALL);
W('f_update','Update Eel','Your player is out of date','eel','#25a9f5','#1a6fb0',90,14,ALL);
W('f_typo','Tpyo Trout','Dear Costumer, we are sory','fish','#ff9bd6','#ff4b7d',90,14,ALL);
W('f_gpu','Free GPU Fish','You have won a free GPU','fish','#ffb52b','#ff8a1f',160,9,['town','meadow']);
W('f_parcel','Parcel Pike','Your parcel is stuck','eel','#c98348','#8a4a2a',140,10,['town','meadow']);
W('f_pw','Password Perch','Your password ends today','fish','#7a4dff','#4a2fb5',180,9,['meadow','coast']);
W('f_invoice','Invoice Herring','Invoice attached. Open at once','fish','#8ff0ff','#25a9f5',200,8,['coast','isles']);
W('f_bank','Bank Carp','Your account is locked','fish','#14c08a','#0a7a54',240,8,['coast']);
W('f_lotto','Lottery Puffer','Ticket 7 is a winner','puff','#ffd338','#f0a51c',280,7,['coast','isles']);
W('f_boss','Boss Bass','Are you at your desk? Quick favor','fish','#6c5aa8','#24155c',300,7,['peaks']);
W('f_cloud','Storage Sturgeon','Your storage is full','eel','#d9ccff','#8f79f5',320,7,['peaks']);
W('f_refund','Refund Ray','A tax refund is waiting','puff','#4fd37f','#14905a',360,6,['peaks','isles']);
W('f_heart','Lonely Flounder','Hello dear, I saw your profile','fish','#ff4b7d','#a01244',420,6,['isles']);
W('f_coins','Doubling Eel','Send one coin, get two back','eel','#ffd338','#e08a12',480,5,['isles','reel']);
W('f_card','Gift Card Grouper','Buy ten gift cards. Tell nobody','puff','#ff8a1f','#d3263e',560,5,['reel']);
W('f_robot','Robot Fish','Prove that you are human','fish','#b9b0d8','#5cc8f1',620,5,['reel','town'],{night:1});
W('f_heir','Heir Eel','A distant uncle left you a castle','eel','#ff9bd6','#7a4dff',700,4,['reel','peaks'],{night:1});
W('f_final','Final Notice Puffer','FINAL notice. Really final this time','puff','#d3263e','#7a1030',900,3,['coast','reel','isles']);
W('f_prince','The Lost Prince','I am a prince and I lost my wallet','whale','#8f79f5','#5a45b8',4000,1,ALL,{big:1});
G.FISH=Object.keys(G.THINGS).filter(k=>G.THINGS[k].cat==='fish');G.WATERS=ALL;
// ================= new items =================
// tool = what happens when you press Use in the bag. It returns false when there is nothing to do
const N=(id,name,art,a,b,cur,price,desc,o)=>G.ITEMS[id]={name,cat:'gear',art,a,b,color:a,cur,price,desc,...o},lead=()=>G.party()[0];
N('patchL','Full repair','heart','#ff4b7d','#d3263e','tokens',130,'Restores all HP in battle.',{use:{hp:1}});
N('cola','Energy drink','can','#25a9f5','#ff4b7d','tokens',95,'Restores 35% HP and 60 context in battle.',{use:{hp:.35,ctx:60}});
N('volt','Ultimate battery','batt','#ffb52b','#ff4b7d','credits',34,'Charges the ultimate all the way in battle.',{use:{ult:100}});
N('charm','Lucky charm','horse','#4fd37f','#14905a','credits',45,'Rare finds turn up twice as often in the next 5 battles.',{boost:'luck',n:5});
N('line','Strong cable','coil','#ff8a1f','#d3263e','credits',22,'Fish hold on twice as long for the next 10 bites.',{boost:'line',n:10});
N('warm','Egg warmer','sun','#ffd338','#ff8a1f','credits',30,'The egg in your incubator is ready at once.',{tool(){const e=S_().egg;if(!e||Date.now()>=e.end)return G.toast(e?'Your egg is ready already':'There is no egg in the incubator','bad'),false;e.end=Date.now();G.toast('The egg is ready to hatch','good')}});
N('tea','Bond cookies','cookie','#e8c391','#8a4a2a','tokens',420,'Your lead model likes you a good bit more.',{tool(){const m=lead();if((m.bond||0)>=300)return G.toast(`${G.sp(m).name} has all five hearts`,'bad'),false;const n=G.addBond(m,12);G.cry?.(m.sp,'happy');G.toast(n?`${G.sp(m).name} has ${G.hearts(m)} hearts now`:`${G.sp(m).name} loved the cookies`,'good')}});
N('guide','Study guide','book','#7a4dff','#4a2fb5','tokens',1500,'Your lead model learns half a level.',{tool(){const m=lead();if(m.lvl>=G.CAP)return G.toast(`${G.sp(m).name} knows it all`,'bad'),false;const u=G.gainXP(m,G.xpNeed(m.lvl)*.5);G.toast(u?`${G.sp(m).name} is level ${m.lvl} now`:`${G.sp(m).name} read half of it`,'good')}});
N('kit','Field kit','kit','#ff4b7d','#fff','tokens',170,'Repairs all your models, anywhere on the map.',{tool(){if(G.S.mons.every(m=>m.hp>=G.stats(m).hp))return G.toast('Everyone is at full HP','bad'),false;G.healAll();G.sfx('heal');G.toast('All models repaired','good')}});
G.useTool=id=>{const S=S_(),i=G.ITEMS[id];if(!i?.tool||!S.items[id]||i.tool()===false)return false;S.items[id]--;G.sfx('buff');G.save();return true};
const raw=G.drawItem,ic=G.itemCanvas;G.drawItem=(c,id,x,y,s)=>{const i=G.ITEMS[id];i?.art?G.drawArt(c,i.art,x,y,s*.86,i.a,i.b):raw(c,id,x,y,s)};G.itemCanvas=(id,z=64)=>G.ITEMS[id]?.art?G.artCanvas(z,c=>G.drawArt(c,G.ITEMS[id].art,z/2,z/2,z*.84,G.ITEMS[id].a,G.ITEMS[id].b)):ic(id,z);
// a sharp little canvas at the size of the screen, for bitmaps in the page
G.artCanvas=(z,f)=>{const v=document.createElement('canvas'),k=2;v.width=v.height=z*k;v.style.cssText=`width:${z}px;height:${z}px;display:block`;const c=v.getContext('2d');c.scale(k,k);f(c);return v};
// ================= packs: several things in one box =================
G.PACKS={};const B=(id,name,art,a,b,cur,price,desc,list)=>G.PACKS[id]={id,name,art,a,b,cur,price,desc,list};
B('chips','Ten chips','chip','#2fce8f','#1f6f52','tokens',380,'Ten chips for the Parts Workshop.',{'part:chip':10});
B('cables','Ten cables','cable','#ffb52b','#d3263e','tokens',380,'Ten cables for the Parts Workshop.',{'part:cable':10});
B('shards','Ten shards','shard','#ff9bd6','#d3268a','tokens',380,'Ten shards for the Parts Workshop.',{'part:shard':10});
B('crate','Parts crate','crate','#e0954f','#8a4a2a','tokens',2400,'25 chips, 25 cables and 25 shards.',{'part:chip':25,'part:cable':25,'part:shard':25});
B('fight','Fight bag','gift','#25a9f5','#ffd338','tokens',420,'Three hotfix patches, three 8K packs and two energy drinks.',{'item:patch':3,'item:ctxS':3,'item:cola':2});
B('doubles','Box of doubles','gift','#7a4dff','#ffd338','credits',78,'One of each 2x boost.',{'item:x2xp':1,'item:x2tok':1,'item:x2catch':1,'item:x2train':1});
B('angler','Phishing bag','gift','#1fb6dc','#ff8a1f','credits',40,'Two strong cables and a pack of cookies.',{'item:line':2,'item:tea':1});
B('seeds','Three golden seeds','seed','#ffd338','#fff','credits',170,'For your next three eggs.',{'item:seed':3});
const EGGCUR={clean:150,heavy:280,gilt:320,giant:560};
// ================= one way to ask about any good =================
const it=id=>G.ITEMS[id],homeOwn=id=>S_().home.own[id]||0;
const K=G.KINDS={
 item:{ok:id=>has(G.ITEMS,id)&&!it(id).laptop,name:id=>it(id).name,desc:id=>it(id).desc,have:id=>S_().items[id]||0,add:(id,n)=>{S_().items[id]=max(0,(S_().items[id]||0)+n)},worth:id=>it(id).cur==='credits'?it(id).price*3.2:it(id).price},
 part:{ok:id=>has(G.PARTS3,id),name:(id,n)=>G.PARTS3[id][0]+(n>1?'s':''),desc:()=>'For plug-ins, outfits and eggs in the Parts Workshop.',have:id=>S_().parts[id]||0,add:(id,n)=>{S_().parts[id]=G.clamp((S_().parts[id]||0)+n,0,99999)},worth:()=>36},
 plug:{ok:id=>has(G.PLUGS,id),name:id=>G.PLUGS[id].name,desc:id=>G.PLUGS[id].desc,have:id=>S_().plugs[id]||0,add:(id,n)=>{const v=(S_().plugs[id]||0)+n;if(v>0)S_().plugs[id]=v;else delete S_().plugs[id]},worth:id=>G.PLUGS[id].leg?30000:2200},
 thing:{ok:id=>has(G.THINGS,id),name:id=>G.THINGS[id].name,desc:id=>G.THINGS[id].line?`"${G.THINGS[id].line}"`:G.THINGS[id].where+'.',have:id=>S_().trove[id]||0,add:(id,n)=>{const S=S_(),v=(S.trove[id]||0)+n;if(v>0)S.trove[id]=min(999,v);else delete S.trove[id];if(n>0)S.found[id]=min(9999,(S.found[id]||0)+n)},worth:id=>G.THINGS[id].worth},
 home:{ok:id=>has(G.HOME,id),name:id=>G.HOME[id].name,desc:id=>`${{f:'Furniture for your house',r:'A rug for your house',w:'Something for a wall in your house'}[G.HOME[id].kind]}.`,have:homeOwn,add:(id,n)=>{S_().home.own[id]=G.clamp(homeOwn(id)+n,0,9)},worth:id=>G.HOME[id].cost.t||(G.HOME[id].cost.c||0)*3.2},
 wear:{ok:id=>has(G.WEAR,id),name:id=>G.WEAR[id].name,desc:()=>'Something to wear. It comes in every color.',have:id=>S_().closet[id]?1:0,add:(id,n)=>{if(n>0)S_().closet[id]=1},worth:id=>G.WEAR[id].cur==='credits'?G.WEAR[id].price*3.2:G.WEAR[id].price},
 egg:{ok:id=>has(G.EGGS,id),name:id=>G.EGGS[id].name,desc:id=>G.EGGS[id].desc,have:()=>0,add:id=>G.layEgg(id),worth:id=>EGGCUR[id]*3.2},
 pack:{ok:id=>has(G.PACKS,id),name:id=>G.PACKS[id].name,desc:id=>G.PACKS[id].desc,have:()=>0,add:(id,n)=>{for(const k in G.PACKS[id].list)G.goodAdd(k,G.PACKS[id].list[k]*n)},worth:id=>G.PACKS[id].price*(G.PACKS[id].cur==='credits'?3.2:1)},
 tok:{ok:()=>true,name:()=>'tokens',desc:()=>'',have:()=>S_().tokens,add:(id,n)=>{S_().tokens=max(0,S_().tokens+n)},worth:()=>1},
 cred:{ok:()=>true,name:()=>'credits',desc:()=>'',have:()=>S_().credits,add:(id,n)=>{S_().credits=max(0,S_().credits+n)},worth:()=>3.2}};
const cut=g=>{const i=g.indexOf(':');return i<0?[g,'']:[g.slice(0,i),g.slice(i+1)]};
G.goodOk=g=>{if(typeof g!=='string')return false;const[k,id]=cut(g);return has(K,k)&&!!K[k].ok(id)};
G.goodName=(g,n=1)=>{const[k,id]=cut(g);return K[k].name(id,n)};G.goodDesc=g=>{const[k,id]=cut(g);return K[k].desc(id)};G.goodHave=g=>{const[k,id]=cut(g);return K[k].have(id)};G.goodAdd=(g,n=1)=>{const[k,id]=cut(g);K[k].add(id,n)};G.goodWorth=g=>{const[k,id]=cut(g);return round(K[k].worth(id))};
// "3 Chips", "Storm core", "250 tokens"
G.goodText=(g,n=1)=>/^(tok|cred)/.test(g)?`${n.toLocaleString()} ${G.goodName(g)}`:n>1?`${n} x ${G.goodName(g,n)}`:G.goodName(g);
const part=(c,id,x,y,s)=>{c.imageSmoothingEnabled=false;c.drawImage(G.partIcon(id,1),x-s/2,y-s/2,s,s)};
const crops={},crop=(v,id)=>crops[id]??=(()=>{const W=v.width,H=v.height,d=v.getContext('2d').getImageData(0,0,W,H).data;let a=W,b=H,r=0,q=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>60){a=min(a,x);r=max(r,x);b=min(b,y);q=max(q,y)}return r<a?[0,0,W,H]:[a,b,r-a+1,q-b+1]})(); // the sprite without the empty rim
G.drawGood=(c,g,x,y,s,off)=>{const[k,id]=cut(g);
 if(k==='thing'){const q=G.THINGS[id];return G.drawArt(c,q.art,x,y,s*.86,q.a,q.b,off)}if(k==='item')return G.drawItem(c,id,x,y,s);
 if(k==='part')return part(c,id,x,y,s*.8);
 if(k==='tok')return G.drawArt(c,'coin',x,y,s*.8,'#1fb6dc','#0f7fa0');if(k==='cred')return G.drawArt(c,'coin',x,y,s*.8,'#ffd338','#f0a51c');
 if(k==='pack'){const q=G.PACKS[id];if(has(G.PARTS3,q.art)){for(const[a,b]of[[-.2,-.14],[.2,-.14],[0,.17]])part(c,q.art,x+a*s,y+b*s,s*.5);return}return q.art==='seed'?G.drawItem(c,'seed',x,y,s):G.drawArt(c,q.art,x,y,s*.86,q.a,q.b)}
 if(k==='egg'){c.fillStyle=G.EGGS[id].col;c.strokeStyle=INK;c.lineWidth=s*.06;c.beginPath();c.ellipse(x,y+s*.03,s*.3,s*.38,0,0,7);c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.6)';c.fillRect(x-s*.17,y-s*.16,s*.08,s*.22);return}
 if(k==='home'){const p=G.homeSprite(G.HOME[id]),[l,t,w,h]=crop(p.cv,id),z=min(s*.9/w,s*.9/h);c.imageSmoothingEnabled=false;c.drawImage(p.cv,l,t,w,h,x-w*z/2,y-h*z/2,w*z,h*z);G.HOME[id].id==='vac'&&G.drawArt(c,'pearl',x,y,s*.7,'#d9ccff','#6c5aa8');return}
 if(k==='wear'){const v=G.wearThumb(G.WEAR[id],G.WEAR[id].dye,{skin:1,hair:['short',19]},round(s));c.imageSmoothingEnabled=false;c.drawImage(v,x-s/2,y-s/2,s,s);return}
 if(k==='plug'){const v=G.plugIcon(id,3);c.imageSmoothingEnabled=false;c.drawImage(v,x-s*.42,y-s*.42,s*.84,s*.84)}};
G.goodCanvas=(g,z=64,off)=>G.artCanvas(z,c=>G.drawGood(c,g,z/2,z/2,z*.94,off));
G.fillGoods=root=>root.querySelectorAll('[data-gd]').forEach(e=>e.replaceChildren(G.goodCanvas(e.dataset.gd,+e.dataset.s||56,'off'in e.dataset)));
// ================= Penny's stock =================
G.day=()=>{const d=new Date();return floor((d-d.getTimezoneOffset()*6e4)/864e5)};
G.dayLeft=()=>{const d=new Date();return 864e5-((d-d.getTimezoneOffset()*6e4)%864e5+864e5)%864e5};
G.hoursLeft=ms=>ms>=36e5?`${floor(ms/36e5)} h`:`${max(1,ceil(ms/6e4))} min`;
const homeP=Object.values(G.HOME).filter(i=>i.src==='penny').map(i=>'home:'+i.id),wearP=Object.values(G.WEAR).filter(i=>i.from==='penny').map(i=>'wear:'+i.id),plugP=Object.keys(G.PLUGS).map(i=>'plug:'+i);
G.BASICS=Object.keys(G.ITEMS).filter(i=>it(i).cat!=='gear').map(i=>'item:'+i);
// one spot holds something you can buy on that day only. The list goes round once in 28 days
G.ONEDAY=['home:fount','thing:clover','wear:tvhat','pack:seeds','egg:gilt','thing:shell','home:vend','thing:stamp','wear:gpuhat','thing:core','home:tele','pack:seeds','thing:yolk','wear:cloudhat','egg:gilt','thing:feather','home:totem','thing:scroll','wear:cursor','thing:pearl','home:drums','pack:seeds','thing:geode','wear:umbrella','egg:gilt','thing:crown','home:camp','thing:lens'];
G.DAYPOOL=['patchL','cola','volt','charm','line','warm','tea','guide','kit'].map(i=>'item:'+i).concat(['chips','cables','shards','crate','fight','doubles','angler'].map(i=>'pack:'+i),['clean','heavy','giant'].map(i=>'egg:'+i),homeP,wearP,plugP).filter(g=>!G.ONEDAY.includes(g)||g.startsWith('pack:'));
const seq=(n,l)=>{const r=G.seeded(G.hash('penny'+n)),a=[...l];for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},PER=8,LAP=ceil(G.DAYPOOL.length/PER);
// eight shelves a day. Every good comes round once per lap, so nothing stays away for more than two laps (11 days)
G.stockOf=d=>{const lap=floor(d/LAP),i=d%LAP,a=seq(lap,G.DAYPOOL),l=a.slice(i*PER,i*PER+PER);for(const g of seq(lap+1,G.DAYPOOL)){if(l.length>=PER)break;if(!l.includes(g))l.push(g)}return l};
G.oneOf=d=>G.ONEDAY[d%28];
G.backIn=g=>{const d=G.day();for(let i=0;i<40;i++)if(G.stockOf(d+i).includes(g)||G.oneOf(d+i)===g)return i;return null};
// ================= the store grows =================
G.SHOPCOST=[0,0,2000,5000,10000,16000,23000,32000,42000,52000,68000]; // to reach that level. 250,000 in all
G.SHELF=[null,null,['Parts shelf',['pack:chips','pack:cables','pack:shards']],['Repair shelf',['item:patchL','item:cola','item:kit']],['Study shelf',['item:guide','item:tea']],['Egg shelf',['egg:clean','egg:heavy','item:warm']],['Lucky shelf',['item:charm','item:line']],['Plug-in shelf',['plug:web','plug:mem','plug:battery','plug:gpu']],['Power shelf',['item:volt','pack:doubles']],['Crate shelf',['pack:crate','egg:giant','egg:gilt']],['Rare shelf',null]];
G.shopLv=()=>S_().shop.lv;G.shopLook=()=>[1,1,1,1,2,2,2,3,3,3,4][S_()?.shop?.lv||1]-1;
G.shopOff=(l=G.shopLv())=>(l-1)*.02;
// the rare shelf: one find a day, never the one from the one-day spot
G.rareToday=()=>{const l=G.FINDS.filter(f=>'thing:'+f!==G.oneOf(G.day())),d=G.day();return'thing:'+l[(d*7)%l.length]};
G.shelves=()=>{const l=G.shopLv(),out=[];for(let i=2;i<=l;i++)out.push([G.SHELF[i][0],G.SHELF[i][1]||[G.rareToday()]]);return out};
// what the good costs today: [amount, 'tokens' or 'credits']
G.goodPrice=g=>{const[k,id]=cut(g),o=1-G.shopOff();let p,c='tokens';if(k==='item'){p=it(id).price;c=it(id).cur}else if(k==='pack'){p=G.PACKS[id].price;c=G.PACKS[id].cur}else if(k==='egg'){p=EGGCUR[id];c='credits'}else if(k==='home'){const q=G.HOME[id].cost;p=q.t||q.c;c=q.t?'tokens':'credits'}else if(k==='wear'){p=G.WEAR[id].price;c=G.WEAR[id].cur}else if(k==='plug')p=2600;else p=G.goodWorth(g)*1.6;return[max(1,round(p*o)),c]};
// everything on the shelves now, once each. tag: basic, today, one, shelf
G.onSale=()=>{const out=new Map(),put=(g,tag,s)=>{if(!out.has(g))out.set(g,{g,tag,shelf:s})};put(G.oneOf(G.day()),'one');for(const g of G.stockOf(G.day()))put(g,'today');for(const g of G.BASICS)put(g,'basic');for(const[n,l]of G.shelves())for(const g of l)put(g,'shelf',n);return[...out.values()]};
// can there be more of it? one egg in the incubator, one of each hat and laptop, nine of a chair
G.goodRoom=g=>{const[k,id]=cut(g);if(k==='item'&&it(id).laptop)return S_().laptop>=it(id).laptop?0:1;if(k==='egg')return S_().egg?0:1;if(k==='wear')return G.owns(id)?0:1;if(k==='home')return 9-homeOwn(id);if(k==='thing')return 999-G.goodHave(g);return 9999};
// buys a whole basket {good:n}. Returns what was bought, or null when something does not add up
G.buyAll=b=>{const S=S_(),sum={tokens:0,credits:0},l=Object.entries(b).filter(([g,n])=>n>0),sale=new Set(G.onSale().map(q=>q.g));let eggs=0;if(!l.length)return null;for(const[g,n]of l){const[p,c]=G.goodPrice(g);if(!sale.has(g)||n>G.goodRoom(g))return null;if(g.startsWith('egg:')&&++eggs>1)return null;sum[c]+=p*n}
 if(sum.tokens>S.tokens||sum.credits>S.credits)return null;S.tokens-=sum.tokens;S.credits-=sum.credits;
 for(const[g,n]of l){const[k,id]=cut(g),q=k==='item'&&it(id);if(q&&q.give)for(const x in q.give)S[x]+=q.give[x]*n;else if(q&&q.laptop)S.laptop=max(S.laptop,q.laptop);else G.goodAdd(g,n)}G.save();return{list:l,...sum}};
G.shopUp=()=>{const S=S_(),l=S.shop.lv+1,c=G.SHOPCOST[l];if(!c||S.tokens<c)return false;S.tokens-=c;S.shop.lv=l;G.save();return true};
// ---- things to save for ----
G.TRAILS={sun:['Sunny','#ffd338','#fff3b8','star'],rose:['Rose','#ff62b0','#ffd0ea','petal'],sea:['Sea spray','#8ff0ff','#25a9f5','dot'],fire:['Embers','#ff8a1f','#ff4b1f','square'],lime:['Clover','#4fd37f','#d6ff7a','petal'],void:['Void dust','#7a4dff','#ff7ad1','star'],snow:['Snow','#fff','#bfe6ff','dot'],code:['Ones and zeros','#4fd37f','#8affc0','glyph'],gold:['Gold coins','#ffb700','#ffd338','square'],heart:['Pink sparks','#ff4b7d','#ff9bd6','spark'],night:['Night sky','#4b3aa8','#d9ccff','star'],rain:['Rainbow','#ff4b7d','#1fb6dc','square']};
G.BIG={lap:300000,statue:120000,up:60000,garden:45000,trail:15000,trim:6000};
G.buyBig=(k,id)=>{const S=S_(),b=S.big,c=G.BIG[k];if(!c||S.tokens<c)return false;if(k==='trail'){if(!has(G.TRAILS,id)||b.trail[id])return false;b.trail[id]=1;b.on=id}else if(k==='trim'){if(!has(G.BOSSES,id)||!G.badge(id)||b.trim[id])return false;b.trim[id]=1}else if(b[k])return false;else if(k==='statue')b.statue=G.statueNow();else{b[k]=1;if(k==='lap')b.lapOn=1}S.tokens-=c;G.save();return true};
G.statueNow=()=>{const m=G.party()[0];return{sp:m.sp,ver:m.ver,gold:m.gold?1:0}};
// ================= selling =================
G.unplug=m=>{for(const p of m.plug||[])if(p)G.goodAdd('plug:'+p);delete m.plug}; // plug-ins go back in the drawer when a model leaves
G.locked=m=>!!m.lock||m.uid===1; // your first model is always safe
G.canSell=m=>{const S=S_();return!G.locked(m)&&!m.gold&&m.tag!=='boss'&&!G.RARE.includes(m.sp)&&!S.party.includes(m.uid)&&!G.gigOf(m.uid)&&!S.racks.some(r=>r?.uid===m.uid)&&!S.deep.run?.crew.includes(m.uid)&&S.mons.filter(x=>x.sp===m.sp).length>1};
G.sellPay=(g,n=1)=>{if(typeof g==='object'){const r=G.EFFORT[G.sp(g).effort].rank;return{credits:3+r*r*2+round(g.lvl*.25),part:{chip:'chip',code:'chip',video:'cable',audio:'cable'}[G.sp(g).cat]||'shard',n:1+r}}const[k]=cut(g);return{credits:k==='part'?floor(n*1.5):k==='plug'?45*n:0}};
G.SELLABLE=()=>[...Object.keys(G.PARTS3).map(k=>'part:'+k),...G.plugIds().filter(k=>!G.PLUGS[k].leg).map(k=>'plug:'+k)].filter(g=>G.goodHave(g)>0);
const sold=()=>{const q=S_().shop.sold;if(q.day!==G.day()){q.day=G.day();q.list=[]}return q.list};G.soldToday=()=>sold();
G.sell=(g,n=1)=>{const S=S_(),l=sold();if(typeof g==='object'){if(!G.canSell(g))return null;const p=G.sellPay(g);G.unplug(g);S.mons=S.mons.filter(m=>m!==g);S.credits+=p.credits;G.givePart(p.part,p.n);l.unshift({m:g,p});l.length=min(l.length,30);G.save();return p}if(!/^(part|plug):/.test(g)||G.goodHave(g)<n||n<1)return null;const p=G.sellPay(g,n);if(!p.credits)return null;G.goodAdd(g,-n);S.credits+=p.credits;l.unshift({g,n,p});l.length=min(l.length,30);G.save();return p};
// the same price, until midnight
G.buyBack=i=>{const S=S_(),l=sold(),q=l[i];if(!q||S.credits<q.p.credits||q.p.part&&(S.parts[q.p.part]||0)<q.p.n)return false;S.credits-=q.p.credits;if(q.m){S.parts[q.p.part]-=q.p.n;if(S.mons.some(m=>m.uid===q.m.uid))q.m.uid=S.uid++;S.mons.push(q.m)}else G.goodAdd(q.g,q.n);l.splice(i,1);G.save();return true};
// ================= rare finds: the draw =================
G.luck=()=>(S_().boosts.luck>0?2:1)*(G.party()[0]?.plug?.some(p=>G.PLUGS[p]?.x.luck)?2:1);
// one try. Returns true when it was found. Certain once the counter is full
G.tryFind=id=>{const S=S_(),f=G.THINGS[id],n=(S.tries[id]||0)+1;if(n<f.sure&&Math.random()>=G.luck()/f.p){S.tries[id]=n;return false}delete S.tries[id];G.goodAdd('thing:'+id);S.last=id;return true};
// the finds that can turn up on a map right now
G.findsHere=z=>G.FINDS.filter(f=>{const q=G.THINGS[f];return q.zone===z&&(q.night?G.isNight():G.weatherAt(z).k===q.sky)});
G.foundN=()=>G.FINDS.filter(f=>S_().found[f]).length;
const say=id=>{const f=G.THINGS[id];G.sfx('reveal');G.toast(`Rare find: ${f.name}`,'good')},chip=(id,ok)=>ok?[`Rare find: ${G.THINGS[id].name}`,G.THINGS[id].a]:[`${G.THINGS[id].name}: ${S_().tries[id]||0} of ${G.THINGS[id].sure} ${G.THINGS[id].unit}`,'#d9ccff'];
G.findNow=(id,quiet)=>{const ok=G.tryFind(id);if(ok&&!quiet)say(id);return ok};
const ev0=G.event;G.event=(t,d={})=>{ev0(t,d);if(t==='catch'&&d.acc>=.999)G.findNow('scroll');if(t==='breed')G.findNow('yolk')};
// ================= boss marks and relics =================
// lead = helps the model in front in every battle offline, while you wear it. home = works as long as you own it. x: the same names plug-ins use
const R=(zone,name,art,kind,desc,x)=>G.RELICS[zone]={zone,name,art,kind,desc,x};G.RELICS={};G.MARKS=10;
R('town','Vacuum tube','batt','home','Training finishes 15% sooner.',{train:.15});
R('meadow','Petal crown','crown','lead','Repairs 2% HP after every turn.',{heal:.02});
R('coast','Tide bell','bell','lead','Starts every battle with a shield of 12% HP.',{shield:.12});
R('canyon','Third lens','lens','lead','Shows the next enemy move. Critical hits land 6% more often.',{see:1,crit:.06});
R('peaks','Broken baton','stamp','lead','Attack +8%.',{atk:.08});
R('void','Loose page','scroll','lead','Survives one knockout in every battle.',{save:1});
R('isles','Merge key','knot','home','You find 25% more parts.',{parts:.25});
R('gallery','Wet brush','feather','home','Catch chance +8%.',{catch:.08});
R('dream','Dream dust','star','home','Hearts fill 40% faster.',{bond:.4});
R('echo','Tuning fork','clip','lead','Gets 6 context back after every turn.',{regen:6});
R('stage','Backstage pass','slate','home','Win 12% more tokens.',{tokens:.12});
R('studio','Golden ticket','pixel','home','Win 20% more credits.',{credits:.2});
R('reel','Spare reel','gear','home','Jobs finish 15% sooner.',{gig:.15});
R('foundry','Warm rivet','seal','lead','Defence +10%.',{def:.1});
R('core','Bent paperclip','clip','lead','Ultimates charge 25% faster.',{ult:.25});
G.drawRelic=(c,z,x,y,s,off)=>{const r=G.RELICS[z],k=G.BOSSES[z].color;G.drawArt(c,r.art,x,y,s*.86,k,'#ffd338',off)};
G.buyRelic=z=>{const S=S_();if(S.relics[z]||(S.marks[z]||0)<G.MARKS)return false;S.marks[z]-=G.MARKS;S.relics[z]=1;if(G.RELICS[z].kind==='lead'&&!S.relic)S.relic=z;G.save();return true};
const bon0=G.bonus,mod0=G.mod;G.bonus=k=>{let v=bon0(k);const o=S_().relics;if(o)for(const z in o)if(G.RELICS[z].kind==='home')v+=G.RELICS[z].x[k]||0;return v};
G.mod=(m,k)=>{const z=S_().relic;return mod0(m,k)+(z&&m===G.party()[0]?G.RELICS[z].x[k]||0:0)};
// ================= legendary plug-ins, made from finds. Hidden from the lists that hand out plug-ins at random =================
const Q=(id,name,desc,col,finds,x)=>Object.defineProperty(G.PLUGS,id,{enumerable:false,value:{id,name,desc,col,cost:[30,30,30],finds,x,leg:1}});G.LEGEND=[];
for(const a of[['after','Aftershock','Each third hit lands twice.','#7a4dff',{core:1,deep:1,slate:1},{after:1}],['second','Second Wind','Brings this model back once per battle, with 40% HP.','#8ff0ff',{feather:1,yolk:1,bell:1},{second:1}],
 ['stormy','Storm Engine','Hits 20% harder when the weather is not clear.','#25a9f5',{core:1,gear:1,seal:1},{sky:.2}],['mirrorw','Mirror Wall','A quarter of the damage goes back to the attacker.','#d9f6ff',{glass:1,lens:1,shell:1},{mirror:.25}],
 ['cold','Cold Start','Starts every battle with a full ultimate.','#1fb6dc',{clover:1,ink:1,stamp:1},{start:100}],['aim','True Aim','Skills never miss, and critical hits land 20% more often.','#ff62b0',{pick:1,pixel:1,scroll:1},{acc:1,crit:.2}],
 ['titan','Titan Frame','HP +25% and defence +10%.','#4fd37f',{crown:1,clip:1,frame:1},{hp:.25,def:.1}],['lucky','Lucky Loop','In front of your party, rare finds turn up twice as often.','#ffd338',{clover:1,star:1,pearl:1},{luck:1}],
 ['siphon','Siphon','Repairs itself for 20% of the damage it deals.','#b9a8f0',{pearl:1,geode:1,knot:1},{leech:.2}],['kingc','Crown Core','Attack +20%.','#ff4b7d',{crown:1,seal:1,stamp:1},{atk:.2}]]){Q(...a);G.LEGEND.push(a[0])}
G.plugIds=()=>Object.keys(S_().plugs).filter(k=>has(G.PLUGS,k));
G.canLegend=id=>{const p=G.PLUGS[id];return G.canPay(p.cost)&&Object.entries(p.finds).every(([f,n])=>G.goodHave('thing:'+f)>=n)};
G.makeLegend=id=>{if(!G.canLegend(id))return false;const p=G.PLUGS[id];G.payParts(p.cost);for(const f in p.finds)G.goodAdd('thing:'+f,-p.finds[f]);G.givePlug(id);G.save();return true};
const pi0=G.plugIcon;G.plugIcon=(id,s=3)=>{const p=G.PLUGS[id];if(!p?.leg)return pi0(id,s);const v=document.createElement('canvas');v.width=v.height=17*4;v.style.cssText=`width:${17*s}px;height:${17*s}px;display:block`;const c=v.getContext('2d');c.scale(4,4);c.fillStyle=INK;c.fillRect(0,0,17,17);c.fillStyle='#ffd338';c.fillRect(1,1,15,15);c.fillStyle=p.col;c.fillRect(2,2,13,13);c.fillStyle='#fff';c.fillRect(1,1,3,1);c.fillRect(1,1,1,3);const f=G.THINGS[Object.keys(p.finds)[0]];G.drawArt(c,f.art,8.5,8.5,9,f.a,f.b);return v};
// ---- in a fight, offline only ----
const ed0=G.edge,hit0=G.edgeHit;G.edge=m=>{const x=ed0(m);for(const k of['after','second','sky','mirror'])x[k]=G.mod(m,k);return x};
G.edgeHit=(B,F,A,d)=>{const a=A.x,x=F.x;if(a&&!B.eot&&d>0){if(a.sky&&G.weatherAt(G.S.zone).k!=='clear')d*=1+a.sky;if(a.after){A.hits=(A.hits||0)+1;if(A.hits%3===0){d*=2;B.held??={F,t:'Aftershock!'}}}}
 d=hit0(B,F,A,d);const u=F.m.uid;if(x?.second&&u&&F.m.hp>0&&d-F.shield>=F.m.hp&&!(B.winds??={})[u]){B.winds[u]=1;B.held={F,t:'Second Wind!'};d=F.shield+F.m.hp-1;const m=F.m;queueMicrotask(()=>{if(m.hp>0)m.hp=max(m.hp,round(G.stats(m).hp*.4))})}
 if(x?.mirror&&!B.eot&&d>0&&A.m.hp>1)A.m.hp=max(1,A.m.hp-round(d*x.mirror));return d};
// ---- what a won battle adds ----
const af0=G.afterFight;G.afterFight=(B,res)=>{const out=af0(B,res),S=G.S,won=res==='win'||res==='catch',luck=S.boosts.luck>0;if(!won){if(luck)S.boosts.luck--;return out}
 const own=B.own?.id,l=[];if(!B.own&&!B.floor)l.push(...G.findsHere(B.zone));if(B.lair?.again)l.push('crown');if(B.floor&&!B.own&&B.floor%5===0)l.push('stamp');if(own==='deep')l.push('deep');if(own==='raid')l.push('seal');if(B.foe.m.gold)l.push('pixel');
 for(const id of l){const ok=G.tryFind(id);out.push(chip(id,ok));if(ok)G.wait(.4).then(()=>G.sfx('reveal'))}
 if(B.lair?.again){const z=B.lair.zone,n=B.lair.hard?2:1;S.marks[z]=min(999,(S.marks[z]||0)+n);out.push([`${n} boss mark${n>1?'s':''}, you have ${S.marks[z]}`,'#ffd338'])}
 if(luck)S.boosts.luck--;return out};
// ================= the finder's book: prizes on the way =================
G.BOOKPRIZE=[[6,'20,000 tokens and 3 golden seeds',()=>{G.S.tokens+=20000;G.goodAdd('item:seed',3)}],[12,"the finder's hat and 400 credits",()=>{G.S.closet.finder=1;G.S.credits+=400}],[18,"the finder's glass case and a giant egg",()=>{G.goodAdd('home:case');G.S.eggs=(G.S.eggs||0)+1}],[24,'a golden Penny for your garden',()=>{G.goodAdd('home:goldpenny')}]];
G.bookReady=()=>G.BOOKPRIZE.findIndex(([n],i)=>G.foundN()>=n&&!G.S.flags['bookp'+i]);
G.takeBook=i=>{const p=G.BOOKPRIZE[i];if(!p||G.S.flags['bookp'+i]||G.foundN()<p[0])return false;G.S.flags['bookp'+i]=1;p[2]();G.save();return p[1]};
G.takeGiant=()=>{if(!(G.S.eggs>0)||G.S.egg||!G.layEgg('giant'))return false;G.S.eggs--;G.save();return true};
// ================= save =================
const fr0=G.fresh;G.fresh=()=>{const f=Object.assign(fr0(),{trove:{},found:{},tries:{},last:null,marks:{},relics:{},relic:null,eggs:0,shop:{lv:1,sold:{day:0,list:[]},wish:[],seen:0},big:{lap:0,lapOn:0,trail:{},on:null,statue:null,trim:{},up:0,garden:0}});Object.assign(f.boosts,{luck:0,line:0});return f};
const cm0=G.cleanMon;G.cleanMon=(m,o,h)=>{cm0(m,o,h);if(o.lock)m.lock=1};
const cp0=G.cleanPlus;G.cleanPlus=(f,s,ids,h)=>{cp0(f,s,ids,h);const{num,tally,obj,isSp,isZone}=h,th=k=>has(G.THINGS,k),q=obj(s.shop),b=obj(s.big);
 f.trove=tally(s.trove,th,999);f.found=tally(s.found,th,9999);f.tries=tally(s.tries,k=>th(k)&&!!G.THINGS[k].sure,99);f.marks=tally(s.marks,isZone,999);f.relics=tally(s.relics,k=>has(G.RELICS,k),1);f.relic=f.relics[s.relic]&&G.RELICS[s.relic].kind==='lead'?s.relic:null;f.eggs=num(s.eggs,0,9);
 f.shop.lv=num(q.lv,1,10);f.shop.seen=num(q.seen,0,1e6);f.shop.wish=(Array.isArray(q.wish)?q.wish:[]).filter(G.goodOk).slice(0,60);
 f.big={lap:b.lap?1:0,lapOn:b.lap&&b.lapOn?1:0,trail:tally(b.trail,k=>has(G.TRAILS,k),1),on:null,statue:isSp(obj(b.statue).sp)?{sp:b.statue.sp,ver:num(b.statue.ver,0,3),gold:b.statue.gold?1:0}:null,trim:tally(b.trim,isZone,1),up:b.up?1:0,garden:b.garden?1:0};if(f.big.trail[b.on])f.big.on=b.on};
// a save from before the store grew lacks some of these fields
const ld0=G.load;G.load=()=>{const s=ld0();if(s){const f=G.fresh();for(const k of['boosts','home','shop','big'])s[k]={...f[k],...s[k]}}return s};
}
