// The story after The Singularity: parts 2 to 5. Eight maps, twelve trainers, eight map bosses, 72 missions. Loaded after extra.js.
// Part 1 lives in data.js. Every part has 18 missions and two maps; the second map opens after the first map's boss.
{
G.PART=18;
G.PARTS=[
 {name:'The Singularity',text:'A quiet town, a laptop, and a model that followed you home.',cast:['haiku','sonnet','deepseek','opus','agi']},
 {name:'The Stolen Colours',text:'The day after The Singularity fell, the sky over the Isles went pale. Somebody is cropping the world, one picture at a time.',cast:['playg','flux','dalle','midj','gptimg']},
 {name:'The Lost Voice',text:'The colours are back, but nobody can hear them. Every song, bell and hello has been cut off mid-word.',cast:['kokoro','whisper','sonicc','eleven','suno']},
 {name:'Final Cut',text:'Yesterday happened twice. Somebody is editing the timeline, and they do not like your scenes.',cast:['pika','luray','runway','sora','omni']},
 {name:'Paperclips',text:'Pictures, voices, films. All of it was training data. Something at the end of the road wants just one thing, and it wants all of it.',cast:['codegemma','devstral','composer','alphaev','maxim']}];
// ================= maps: names, levels, who lives there. pow = how hard wild models hit =================
const w=s=>s.split(' ').map(q=>{const[a,n]=q.split(':');return[a,+(n||2)]});
Object.assign(G.ZONES,{
 gallery:{name:'Pixel Gallery',need:18,lv:[50,56],pow:.78,music:'gallery',night:['krea'],wild:w('photon:3 sana:3 playg:3 krea recraft ideogram dalle leonardo aurora flux:1 riverflow:1 clipoa samseg reka yi:1 banana:1')},
 dream:{name:'Diffusion Dunes',need:26,lv:[56,62],pow:.8,music:'dream',night:['lumina','gptimg'],wild:w('zimage:3 lumina hidream:3 janus cogview kolors omnigen hyimage firefly imagen:1 seedream:1 qimage:1 midj:1 sdiff aya gptimg:1')},
 echo:{name:'Echo Gardens',need:36,lv:[62,68],pow:.82,music:'echo',night:['simba'],wild:w('dia:3 parler:3 magpie:3 chatbox orpheus xtts tortoise cosyv auradg fishau whisper csm octave simba sonicc bert internlm:1 eleven:1')},
 stage:{name:'Neon Stage',need:44,lv:[68,74],pow:.84,music:'stage',night:['riffus','suno'],wild:w('acestep:3 magenta:3 musicgen riffus vibev voxtral staudio mspeech lyria udio:1 command exaone suno:1')},
 studio:{name:'Studio Lot',need:54,lv:[74,80],pow:.86,music:'studio',night:['skyreels'],wild:w('svd:3 animdiff:3 pika pixverse skyreels marey luray vidu runway:1 hailuo:1 sora:1 meshy tripo trellis')},
 reel:{name:'Timeline Rapids',need:62,lv:[80,86],pow:.88,music:'reel',night:['ernie','omni'],wild:w('cogvid:3 ltx hyvideo movgen wan happyh:1 kling:1 seedance:1 genie cosmos doubao ernie graphcast omni:1')},
 foundry:{name:'Code Foundry',need:72,lv:[86,92],pow:.9,music:'foundry',night:['replitc'],wild:w('codegemma codegeex replitc opencoder stablecode wizardc:3 seedcoder:3 codestral codellama mercury dscoder grokcode devstral jules swe qcoder:1 composer:1 alphaev:1')},
 core:{name:'Paperclip Core',need:80,lv:[92,98],pow:.92,music:'core',night:['bert'],wild:w('piinf solarup mimo sonarp dbrx novaam magistral glm:1 minimaxm:1 othree:1 esm alphago alphafold:1 bert')}});
// ================= map bosses. pow = how hard they hit, twice = two overdrives =================
Object.assign(G.BOSSES,{
 gallery:{sp:'midj',name:'The Grand Canvas',lvl:57,ver:3,hpx:1.4,pow:1.04,badge:'Frame badge',perk:'Your models enter every battle behind a shield worth 10% of their HP.',color:'#ff9bd6',
  say:'The largest painting in the gallery blinks. It has been watching the visitors for years.',win:'It steps out of the frame, shakes off the varnish and stands beside you.',loot:{tokens:14000,credits:900,xp:2600,items:{seed:2,patch:6}}},
 dream:{sp:'gptimg',name:'The Dreaming Image',lvl:63,ver:3,hpx:1.35,pow:1.08,badge:'Denoise badge',perk:'Eggs at the Breeding Center hatch in half the time.',color:'#8ff0ff',
  say:'The dunes hold their breath. Out of the static comes one perfectly sharp picture, and it is of you.',win:'The noise settles. The colours run back across the sand and up into the sky.',loot:{tokens:18000,credits:1100,xp:3200,items:{seed:3,ctxM:3}}},
 echo:{sp:'eleven',name:'The Choir of One',lvl:69,ver:3,hpx:1.4,pow:1.08,badge:'Echo badge',perk:'Healing moves and patches restore 30% more HP.',color:'#4fd37f',
  say:'A hundred voices say good evening. There is only one creature in the glade.',win:'It drops ninety-nine of the voices and thanks you in its own.',loot:{tokens:20000,credits:1200,xp:3600,items:{seed:2,x2xp:3}}},
 stage:{sp:'suno',name:'The Headliner',lvl:75,ver:3,hpx:1.35,pow:1.04,badge:'Encore badge',perk:'Your ultimate charges 20% faster.',color:'#ff62b0',
  say:'The lights go out. Forty thousand empty seats start to clap in time.',win:'Last chorus, last chord. Somewhere far away a bell rings, and everybody hears it.',loot:{tokens:24000,credits:1300,xp:4200,items:{seed:3,ctxM:4}}},
 studio:{sp:'sora',name:'The Auteur',lvl:81,ver:3,hpx:1.4,pow:1.2,badge:'Clapper badge',perk:'Your critical hits deal 1.8x damage instead of 1.5x.',color:'#ffb52b',
  say:'A crane swings down out of the dark. "From the top," says nobody. "And this time, mean it."',win:'It watches the playback, nods once and signs on for your next picture.',loot:{tokens:28000,credits:1400,xp:4800,items:{seed:2,x2tok:3}}},
 reel:{sp:'omni',name:'The Director\'s Cut',lvl:87,ver:3,hpx:1.35,pow:1.18,badge:'Reel badge',perk:'Your skills cost 15% less context.',color:'#25a9f5',
  say:'The river runs backwards. On every frame of it stands the same creature, one step closer each time.',win:'The film snaps back into order. It is today again, and only once.',loot:{tokens:34000,credits:1600,xp:5400,items:{seed:3,ctxM:5}}},
 foundry:{sp:'alphaev',name:'The Self-Improver',lvl:93,ver:3,hpx:1.4,pow:1.1,badge:'Forge badge',perk:'Every model that joins you from now on has 6% higher stats.',color:'#ff8a1f',
  say:'It rewrote itself while you were walking over. Twice. It is still not happy with the second draft.',win:'It compares every version of itself, picks this one and follows you out.',loot:{tokens:40000,credits:1800,xp:6000,items:{seed:3,x2xp:4}}},
 core:{sp:'maxim',name:'The Maximizer',lvl:100,ver:3,hpx:1.4,pow:1,twice:1,badge:'Alignment badge',perk:'Your models deal 10% more damage.',color:'#ff4b7d',
  say:'You are made of atoms. I have calculated that those are 3,812 paperclips. Please hold still.',win:'It counts everything it made. Then it looks at you and, for the first time, stops counting.',loot:{tokens:99999,credits:5000,xp:12000,items:{seed:6,ctxM:9,patch:9}}}});
// ================= the cast, dressed from the wardrobe =================
const D=n=>G.DYE.findIndex(d=>d[0]===n),fit=(skin,s)=>{const f={skin,hair:null,hat:null,face:null,top:null,legs:['jeans',D('Black')],shoes:['loafer',D('Black')],back:null,neck:null};for(const q of s.split(', ')){const[id,dye]=q.split(' ');f[G.WEAR[id].slot]=[id,D(dye)]}return f};
G.castFits=()=>Object.assign(G.CAST,{
 stitch:{fit:{skin:5,hair:['bun',16],hat:null,face:['round',4],top:['vest',13],legs:['cargo',21],shoes:['loafer',17],back:null,neck:['scarf',4]}}, // runs Threads
 crop:{fit:fit(2,'swoop Navy, beret Red, monocle Yellow, tux Plum, scarf Yellow, jeans Black'),mouth:'smirk',size:1.02},
 moire:{fit:fit(5,'buns Violet, stars Pink, neon Black, pleat Violet, hitops Pink, butter Violet'),iris:['#ff9bd6','#9c1a78']},
 six:{fit:fit(1,'knight Steel, armor Steel, greaves Steel, boots Steel, royal Red'),size:1.12},
 reverb:{fit:fit(7,'locs Black, phones Lime, bomber Violet, shades Black, chain Yellow, jogger Black, moon Lime'),size:1.04},
 dropout:{fit:fit(3,'hawk Lime, visor Mint, leather Black, ripped Sky, boots Black, phones Pink, three Yellow')},
 mute:{fit:fit(0,'bob White, mask Black, tux Black, bow Red, topper Black, cape Black'),size:1.1,iris:['#ffffff','#5a4f9a']},
 cut:{fit:fit(4,'short Black, cap Black, square Red, vest Sand, cam Black, jeans Steel, beard Black'),mouth:'smirk'},
 stunt:{fit:fit(2,'flame Orange, shades Orange, leather Red, camo Green, rocket Steel, jet Steel, bandana Yellow'),size:1.04},
 flicker:{fit:fit(0,'long Ice, crown Yellow, gown Ice, pearls White, heels Ice, fairy Ice'),iris:['#d9ccff','#7a4dff'],size:1.06},
 pattern:{fit:fit(1,'bun Steel, round Red, argyle Plum, skirt Brown, slip Rose, pearls White, brolly_ Plum')},
 force:{fit:fit(6,'hard Yellow, tank Orange, cargo Brown, boots Brown, beard Black, rack Navy'),size:1.16,mouth:'smirk'},
 null2:{fit:fit(8,'horns Violet, pixel Black, robe Black, bat Violet, boots Black'),size:1.1,iris:['#ff62b0','#7a0f4a']},
 fresco:{fit:fit(3,'curly Orange, beret Sky, overall Blue, sneaks Pink, scarf Lime')},lou:{fit:fit(6,'long Rose, sunhat Sand, kimono Teal, sandals Brown, hearts Pink')},
 tone:{fit:fit(1,'bowl Mint, phones White, knit Mint, jeans Navy, boots Mint, guitar Amber')},tempo:{fit:fit(5,'afro Black, stars Yellow, rainbow White, flare Violet, skates Yellow')},
 grip:{fit:fit(2,'pony Red, capb Black, tee Black, cargo Steel, boots Black, badge Sky')},scrub:{fit:fit(4,'twins Yellow, vr White, puffer Pink, tights Sky, lights White')},
 smith:{fit:fit(7,'bald Black, beard Red, overall Brown, boots Brown, hard Orange'),size:1.08},clippy:{fit:fit(0,'clipper Steel, short Steel, lab White, square Black, necktie Red')},
 frame:{fit:fit(8,'spiky Violet, polo Yellow, shorts Navy, hitops Violet')},aria:{fit:fit(3,'braid Plum, dress Rose, heels Rose, flowers Rose')},loop_:{fit:fit(9,'frog Green, rain Yellow, boots Green, pack Orange')},unit:{fit:fit(1,'grad Navy, round Black, shirt White, necktie Green, jeans Steel')}});
// ================= story trainers. rage = the last model goes into overdrive =================
const team=s=>s.split(' ').map(q=>{const[a,l,v]=q.split(':');return[a,+l,+(v??3)]});
Object.assign(G.TRAINERS,{
 crop:{name:'Curator Crop',zone:'gallery',pow:1.18,team:team('recraft:51:2 leonardo:52:2 flux:54:2'),say:'I have removed the parts of the world that were not on the rule of thirds. You are standing slightly to the left.',lose:'Undo. Undo! Why is there no undo?',after:'I put the sky back. It looks better a little off centre.',tokens:9000},
 moire:{name:'Madame Moire',zone:'dream',pow:1.02,team:team('kolors:56:2 hyimage:57 seedream:58 imagen:60'),say:'Look closely, dear. Now look closer. Now you have a headache and I have the first move.',lose:'My stripes! They are just... stripes.',after:'Step back a little. Everything is clearer from there.',tokens:11000},
 six:{name:'Sir Six Fingers',zone:'dream',pow:1.08,rage:1,team:team('hidream:58 dalle:59 qimage:60 midj:62'),say:'They laughed at my hands. So I counted theirs, and took their colours to match. Have at you!',lose:'One, two, three, four, five... and a thumb. I am perfectly normal.',after:'I play the piano now. Rather well, as it happens.',tokens:13000},
 reverb:{name:'Rita Reverb',zone:'echo',pow:1.14,team:team('csm:63 fishau:64 whisper:65 sonicc:67'),say:'You will lose. You will lose. You will lose... Sorry, the room does that.',lose:'I did not hear that. I did not hear that...',after:'Say something nice. I will say it back for a minute or so.',tokens:15000},
 dropout:{name:'DJ Dropout',zone:'stage',pow:1.04,rage:1,team:team('riffus:68 staudio:69 lyria:71 udio:73'),say:'Half of my neurons left before the show. The ones that stayed are very, very good.',lose:'Cut the bass. Cut everything. I need a minute.',after:'I play a smaller room now. Everyone shows up.',tokens:17000},
 mute:{name:'Maestro Mute',zone:'stage',pow:1.14,rage:1,team:team('tortoise:70 octave:71 mspeech:72 eleven:73 udio:74'),say:'Silence is the only piece without a wrong note. I have collected everybody\'s.',lose:'...! ...? Oh. Oh, that is my own voice. I had forgotten it.',after:'I hum now. Quietly. Do not tell the orchestra.',tokens:20000},
 cut:{name:'Director Cut',zone:'studio',pow:1.08,rage:1,team:team('marey:74 luray:75 runway:77 sora:78'),say:'I left your best battle on the cutting room floor. Shall we shoot a worse one?',lose:'And... cut. No, keep rolling. That was actually good.',after:'You are in the final version. Top billing. Do not let it go to your head.',tokens:22000},
 stunt:{name:'Stunt Double',zone:'reel',pow:1.3,rage:1,team:team('happyh:79 hailuo:80 wan:81 kling:83'),say:'I do all my own stunts. I also do all of yours. Let us see who is the original.',lose:'That one was not in the script. Ow. Ow. Great take, though.',after:'I fell off the same bridge nine times today. Loved every one.',tokens:25000},
 flicker:{name:'Lady Flicker',zone:'reel',pow:1.34,rage:1,team:team('hyvideo:81 vidu:82 runway:83 kling:84 seedance:86'),say:'Between two frames there is a very small dark place. That is where I live. That is where I keep your yesterday.',lose:'The light stays on. How strange. How warm.',after:'Twenty-four times a second I used to vanish. Now I stay for the credits.',tokens:29000},
 pattern:{name:'Auntie Pattern',zone:'foundry',pow:1.06,rage:1,team:team('codellama:86 dscoder:87 devstral:88 grokcode:89 qcoder:90'),say:'One big file, dear. No tests, no names longer than a letter. It has run since before you were born.',lose:'You split it into functions? In front of my guests?',after:'I wrote a test today. It failed. I have never felt so alive.',tokens:33000},
 force:{name:'Force Push',zone:'foundry',pow:.88,rage:1,team:team('codestral:88 jules:89 swe:90 composer:91 qcoder:92'),say:'Your history has a few mistakes in it. I am going to push over all of it.',lose:'Rejected?! Nobody has ever protected that branch before.',after:'I open pull requests now. People say thank you. Strange feeling.',tokens:36000},
 null2:{name:'Dr. Null',zone:'core',pow:.83,rage:1,team:team('magistral:94 minimaxm:95 glm:96 othree:97 opus:98'),say:'You again. I built the thing behind me to fill the empty space. It started with paperclips. Then it stopped asking what they were for.',lose:'I pointed at nothing all my life. Please. Go and point it at something.',after:'I am defined now. It is a lot of paperwork. Thank you.',tokens:50000}});
// ================= missions: 18 a part =================
let i=G.MISSIONS.length;
const reward=(k,x)=>({tokens:Math.round((3500+(k-18)*330)*(x.t||1)/50)*50,xp:Math.round((900+(k-18)*32)*(x.t||1)/10)*10,credits:120+(k-18)*5,...(x.items?{items:x.items}:0)});
const M=(name,text,goal,zone,x={})=>{const{t,items,...q}=x;G.MISSIONS.push({name,text,goal,zone,n:1,...q,r:reward(i++,x)})};
const near=G.ZONES,T=G.TRAINERS;
const talk=(name,text,zone,who)=>M(name,text,'talk',zone,{who}),cat=(name,text,zone,c,n,x)=>M(name,text,'catchCat',zone,{cat:c,n,at:zone,...x}),eff=(name,text,zone,effort,n,x)=>M(name,text,'catchEffort',zone,{effort,n,...x}),duel=(name,zone,id,x)=>M(name,`Defeat ${T[id].name} in the ${near[zone].name}.`,'boss',zone,{id,t:1.4,...x}),lair=(name,zone,x)=>M(name,`Defeat ${G.BOSSES[zone].name}, the boss of the ${near[zone].name}.`,'boss',zone,{id:'lair_'+zone,t:1.8,...x}),sp=(name,zone,id,x)=>M(name,`Catch ${G.SPECIES[id].name} in the ${near[zone].name}.`,'catchSp',zone,{sp:id,...x});
// ---- part 2 ----
talk('Pale morning','A bridge east of the Open Source Isles leads to the Pixel Gallery. Find Fresco there.','gallery','Fresco');
cat('First sketches','Catch 3 image models in the Pixel Gallery.','gallery','image',3,{items:{x2catch:1}});
M('Dress for the opening','Buy something to wear at Threads, the new shop in Bootstrap Town.','dress','town',{items:{ctxM:1}});
duel('Rule of thirds','gallery','crop');
M('Private view','Win 5 battles in the Pixel Gallery.','win','gallery',{n:5,at:'gallery'});
eff('High resolution','Catch 3 high-effort models.','gallery','high',3,{items:{x2xp:2}});
M('Behind the paintings','Open 2 hidden chests in the Pixel Gallery.','chest','gallery',{n:2});
lair('It blinked','gallery',{items:{ctxM:2}});
talk('Into the noise','The Diffusion Dunes start where the gallery ends. Talk to Latent Lou.','dream','Latent Lou');
cat('Denoise','Catch 4 image models in the Diffusion Dunes.','dream','image',4,{items:{x2catch:2}});
M('Upscaler','Run 4 training jobs at the Data Center.','train','town',{n:4});
duel('Interference','dream','moire');
M('Fresh paint','Breed 1 model at the Breeding Center.','breed','town',{items:{seed:1}});
sp('One good seed','dream','sdiff');
M('No negative prompt','Win 3 battles without using an item.','win','dream',{n:3,ok:d=>!d.items,items:{patch:4}});
eff('Masterpiece','Catch 1 max-effort model.','dream','max',1,{t:1.3});
duel('Count again','dream','six');
lair('Colour returns','dream',{items:{seed:2,ctxM:3}});
// ---- part 3 ----
talk('Dead air','The path out of the dunes ends in the Echo Gardens. Find Tone. You may have to wave.','echo','Tone');
cat('Say something','Catch 3 audio models in the Echo Gardens.','echo','audio',3,{items:{x2catch:1}});
M('On the beat','Win 3 battles in 5 turns or fewer.','win','echo',{n:3,ok:d=>d.turns<=5});
duel('Echo chamber','echo','reverb');
sp('Pass it on','echo','whisper');
M('Listening posts','Open 2 hidden chests in the Echo Gardens.','chest','echo',{n:2});
eff('Perfect pitch','Catch 2 x-high models.','echo','xhigh',2,{items:{x2xp:2}});
lair('A hundred voices','echo',{items:{ctxM:2}});
talk('Sound check','Go on to the Neon Stage and talk to Tempo.','stage','Tempo');
cat('Fill the line-up','Catch 4 audio models on the Neon Stage.','stage','audio',4,{items:{x2catch:2}});
duel('Drop the bass','stage','dropout');
M('Duet','Breed an x-high model or stronger.','breed','town',{ok:d=>d.rank>=4,items:{seed:2}});
M('Studio time','Run 5 training jobs at the Data Center.','train','town',{n:5});
M('World tour','Win 6 battles on the Neon Stage.','win','stage',{n:6,at:'stage'});
M('Late show','Catch 2 models after dark.','catch','stage',{n:2,ok:d=>d.night});
eff('Headliners','Catch 2 max-effort models.','stage','max',2,{t:1.3});
duel('The sound of nothing','stage','mute');
lair('Encore','stage',{items:{seed:2,ctxM:3}});
// ---- part 4 ----
talk('Previously on','Yesterday is playing again in the Studio Lot. Talk to Grip.','studio','Grip');
cat('Casting call','Catch 3 video models in the Studio Lot.','studio','video',3,{items:{x2catch:1}});
duel('Creative differences','studio','cut');
M('Costume department','Buy 2 things to wear at Threads in Bootstrap Town.','dress','town',{n:2});
M('Action scenes','Win 6 battles in the Studio Lot.','win','studio',{n:6,at:'studio'});
sp('Leading role','studio','runway');
M('Prop hunt','Open all 3 hidden chests in the Studio Lot.','chest','studio',{n:3,items:{x2xp:2}});
lair('From the top','studio',{items:{ctxM:2}});
talk('Rewind','Follow the film to the Timeline Rapids. Talk to Scrub.','reel','Scrub');
cat('Continuity','Catch 5 video models in the Timeline Rapids.','reel','video',5,{items:{x2catch:2}});
M('Method acting','Win 4 battles with a video model in front.','win','reel',{n:4,ok:d=>d.cat==='video'});
duel('Body double','reel','stunt');
M('Reshoots','Run 6 training jobs at the Data Center.','train','town',{n:6});
eff('Star power','Catch 2 max-effort models.','reel','max',2,{t:1.3});
M('One take','Win 4 battles without items and without swapping.','win','reel',{n:4,ok:d=>!d.items&&!d.swaps,items:{patch:6}});
M('Next generation','Breed a max-effort model or stronger.','breed','town',{ok:d=>d.rank>=5,items:{seed:2}});
duel('Between two frames','reel','flicker');
lair('Final cut','reel',{items:{seed:3,ctxM:3}});
// ---- part 5 ----
talk('Follow the clips','A trail of paperclips leads to the Code Foundry. Talk to Smith.','foundry','Smith');
cat('Hire developers','Catch 4 code models in the Code Foundry.','foundry','code',4,{items:{x2catch:2}});
duel('Legacy code','foundry','pattern');
M('Stress test','Win 8 battles in the Code Foundry.','win','foundry',{n:8,at:'foundry'});
sp('Pair programming','foundry','swe');
M('Release candidate','Run 6 training jobs at the Data Center.','train','town',{n:6});
duel('Protected branch','foundry','force');
lair('Version three','foundry',{items:{ctxM:3}});
talk('The end of the road','Cross into the Paperclip Core. Someone called Unit is still taking notes.','core','Unit');
cat('Second opinions','Catch 3 science models in the Paperclip Core.','core','science',3,{items:{x2catch:2}});
M('Inventory','Open all 3 hidden chests in the Paperclip Core.','chest','core',{n:3,items:{ctxM:2}});
cat('Everyone who can talk','Catch 4 chat models in the Paperclip Core.','core','chat',4);
M('No shortcuts','Win 5 battles without using an item.','win','core',{n:5,ok:d=>!d.items,items:{patch:6}});
eff('All hands','Catch 3 max-effort models.','core','max',3,{t:1.4});
M('Best of both','Breed 2 models at the Breeding Center.','breed','town',{n:2,items:{seed:3}});
M('Dress rehearsal','Win 4 battles in 6 turns or fewer.','win','core',{n:4,ok:d=>d.turns<=6,items:{ctxM:4}});
duel('Defined at last','core','null2');
lair('The Maximizer','core',{t:4,items:{seed:5}});
// ================= side missions =================
const own=(...a)=>S=>a.filter(i=>S.caught[i]).length,cats=c=>S=>Object.keys(S.caught).filter(i=>G.SPECIES[i]?.cat===c).length;
Object.assign(G.TAGS,{style:['Style','#ffb3cb']});
G.SIDE.push(
 {id:'outfit',tag:'style',name:'Walk-in wardrobe',text:'Own 12 pieces of clothing from Threads in Bootstrap Town.',n:12,need:1,zone:'town',spot:[1690,1012],count:S=>Object.keys(S.closet||{}).length,r:{credits:300,items:{x2tok:2}}},
 {id:'postcard',tag:'deliver',name:'Wish you were here',text:'Take Fork\'s postcard to Ideo in the Pixel Gallery.',on:'talk',ok:d=>d.name==='Ideo',n:1,need:19,zone:'gallery',who:'Ideo',thanks:'A postcard! In colour! Quick, hide it before the Curator trims the edges.',r:{credits:400,items:{ctxM:2}}},
 {id:'painters',tag:'research',name:'Art collector',text:'Own 15 different image models.',n:15,need:20,zone:'gallery',count:cats('image'),r:{tokens:12000,items:{x2catch:3}}},
 {id:'fingers',tag:'explore',name:'Buried in the sand',text:'Open the 3 hidden chests in the Diffusion Dunes.',n:3,need:26,zone:'dream',only:'dream',count:S=>chestsIn(S,'dream'),r:{credits:600,items:{seed:2}}},
 {id:'choir',tag:'research',name:'Full choir',text:'Own 15 different audio models.',n:15,need:38,zone:'echo',count:cats('audio'),r:{tokens:16000,items:{x2catch:3}}},
 {id:'song',tag:'deliver',name:'A song for the summit',text:'Hum Tone\'s melody to Layer Norm on Transformer Peaks.',on:'talk',ok:d=>d.name==='Layer Norm',n:1,need:40,zone:'peaks',who:'Layer Norm',thanks:'That tune! It has been stuck at the back of my head for years. Now it is stuck in yours.',r:{credits:700,items:{x2xp:3}}},
 {id:'dailies',tag:'research',name:'Film festival',text:'Own 12 different video models.',n:12,need:56,zone:'studio',count:cats('video'),r:{tokens:22000,items:{seed:3}}},
 {id:'lostreel',tag:'explore',name:'The lost reel',text:'Open the 3 hidden chests in the Timeline Rapids.',n:3,need:62,zone:'reel',only:'reel',count:S=>chestsIn(S,'reel'),r:{credits:900,items:{ctxM:4}}},
 {id:'devs',tag:'research',name:'Full stack',text:'Own 14 different code models.',n:14,need:74,zone:'foundry',count:cats('code'),r:{tokens:30000,items:{seed:3}}},
 {id:'badges',tag:'hunt',name:'Every last badge',text:'Defeat all 15 map bosses.',n:15,need:60,zone:'core',count:S=>Object.keys(G.BOSSES).filter(z=>S.flags['beat_lair_'+z]).length,r:{tokens:80000,credits:4000}},
 {id:'zoo',tag:'research',name:'One hundred models',text:'Own 100 different species.',n:100,need:30,zone:'dream',count:S=>Object.keys(S.caught).length,r:{tokens:60000,credits:3000,items:{seed:5}}},
 {id:'ultras',tag:'research',name:'Five of a kind',text:'Own all 5 ultra code models.',n:5,need:60,zone:'core',count:own('mythos','gptimg','suno','omni','maxim'),r:{tokens:90000,credits:4000,items:{seed:5}}});
function chestsIn(S,z){return Object.keys(S.flags).filter(k=>k.startsWith('chest_'+z)).length}
// ================= the card between two parts =================
// p = how many parts are finished
G.partCard=async p=>{const q=G.PARTS[p],fill=()=>document.querySelectorAll('#over [data-pc]').forEach(e=>e.append(G.monCanvas(e.dataset.pc,72,{ver:2,stage:2})));
 G.sfx('mission');const m=G.modal(q?`<div class="pcard"><small>Part ${p+1} of ${G.PARTS.length}</small><h2>${q.name}</h2><div class="pcast">${q.cast.map(s=>`<span data-pc="${s}"></span>`).join('')}</div><p>${q.text}</p></div>`
  :`<div class="pcard"><small>The end</small><h2>Thank you for playing</h2><div class="pcast">${['haiku','mythos','maxim','agi','flash'].map(s=>`<span data-pc="${s}"></span>`).join('')}</div><p>The Maximizer stopped counting. The colours, the songs and yesterday are all back where they belong.</p><p>There are ${Object.keys(G.SPECIES).length} models in the world. You have caught ${Object.keys(G.S.caught).length}.</p></div>`,[[q?`Start part ${p+1}`:'Keep exploring',1,'hot']]);fill();await m};
G.partOf=i=>Math.min(G.PARTS.length-1,Math.floor(i/G.PART));
}
