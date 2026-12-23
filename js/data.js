// All game content. Pure data, no logic.
window.G = {};
G.EFFORT = { // rarity = reasoning effort. need = trainer level (clearance) required to catch
  low:   {name:'Low effort',   rank:1, need:1,  base:.75, color:'#2fce8f', time:9,  xp:1},
  medium:{name:'Medium effort',rank:2, need:3,  base:.52, color:'#25a9f5', time:11, xp:1.5},
  high:  {name:'High effort',  rank:3, need:6,  base:.34, color:'#8a5bff', time:14, xp:2.2},
  xhigh: {name:'X-high effort',rank:4, need:10, base:.22, color:'#ff4b7d', time:17, xp:3.2},
  max:   {name:'Max effort',   rank:5, need:14, base:.14, color:'#ffb700', time:21, xp:5},
  ultra: {name:'Ultra code',   rank:6, need:20, base:.09, color:'#8ff0ff', time:25, xp:7}};
// Each type is strong against the next one in the ring.
G.TYPES = {speed:{name:'Speed',color:'#ffb52b',beats:'logic'},logic:{name:'Logic',color:'#6a6bff',beats:'code'},code:{name:'Code',color:'#14c08a',beats:'vision'},vision:{name:'Vision',color:'#ff62b0',beats:'language'},language:{name:'Language',color:'#ff7a45',beats:'speed'}};
// kinds: dmg | multi(3 hits of pow/2.4) | drain(heal 50% of dmg) | dot(dmg + 3 turns 6% maxhp) | stun(dmg + 30% skip) | heal(pow% maxhp) | shield(absorb pow% maxhp) | buff(atk +pow% 3 turns) | debuff(foe atk -pow% 3 turns)
// fx: beam burst slash orbs rain wave spiral quake glyphs heal shield zap
const K=(name,type,kind,pow,acc,cost,fx,desc)=>({name,type,kind,pow,acc,cost,fx,desc});
G.SKILLS = {
  ping:K('Ping','speed','dmg',38,1,0,'zap','A quick free poke.'),
  hello:K('Hello World','code','dmg',38,1,0,'glyphs','The first program. Costs nothing.'),
  chat:K('Small Talk','language','dmg',38,1,0,'wave','Free friendly chatter that stings.'),
  glance:K('Glance','vision','dmg',38,1,0,'beam','A free look that hurts.'),
  ifelse:K('If / Else','logic','dmg',38,1,0,'slash','A clean free branch.'),
  stream:K('Token Stream','speed','multi',62,.95,14,'rain','Three fast bursts of tokens.'),
  cache:K('Cache Hit','speed','buff',35,1,12,'spiral','Attack up for 3 turns.'),
  latency:K('Latency Spike','speed','stun',55,.9,18,'zap','May freeze the foe for a turn.'),
  refactor:K('Refactor','code','heal',34,1,20,'heal','Clean up and restore HP.'),
  compile:K('Compile','code','dmg',72,.93,18,'glyphs','A solid build, straight to the face.'),
  bug:K('Inject Bug','code','dot',42,.95,16,'orbs','Leaves a bug that bites for 3 turns.'),
  cot:K('Chain of Thought','logic','dmg',84,.92,24,'orbs','Step by step, then impact.'),
  proof:K('Proof','logic','shield',32,1,18,'shield','A shield nobody can argue with.'),
  paradox:K('Paradox','logic','stun',62,.88,22,'spiral','This attack always misses. Or not.'),
  rhyme:K('Rhyme','language','drain',50,.95,16,'wave','Steals HP to the beat.'),
  persuade:K('Persuade','language','debuff',35,1,14,'wave','Talks the foe into hitting softer.'),
  essay:K('Long Essay','language','dmg',86,.9,25,'rain','Five paragraphs of pain.'),
  segment:K('Segment','vision','slash',0,1,0,'slash',''),
  crop:K('Hard Crop','vision','dmg',74,.93,18,'slash','Cuts the foe out of frame.'),
  diffuse:K('Diffuse','vision','dot',46,.95,17,'spiral','Noise that keeps on hurting.'),
  hallucinate:K('Hallucinate','vision','debuff',38,.95,14,'spiral','Foe attacks something imaginary.'),
  // signature skills
  s_haiku:K('Five Seven Five','language','multi',70,.97,16,'glyphs','Three lines, three hits.'),
  s_mini:K('Pocket Reply','logic','dmg',66,1,14,'burst','Small answer, never misses.'),
  s_flash:K('Blink','speed','dmg',70,1,15,'zap','Already happened.'),
  s_phi:K('Textbook Throw','logic','stun',60,.95,17,'quake','Quality data, hard cover.'),
  s_gemma:K('Facet Flare','vision','dmg',70,.95,15,'beam','Light through a cut gem.'),
  s_sonnet:K('Volta','language','buff',50,1,15,'spiral','The turn in the poem. Attack up.'),
  s_llama:K('Open Spit','language','dot',55,.95,17,'burst','Open source, open mouth.'),
  s_mistral:K('Cold Front','speed','multi',84,.93,21,'wave','Wind from the north, thrice.'),
  s_qwen:K('Thousand Tongues','language','drain',66,.95,20,'orbs','Speaks everything, sips HP.'),
  s_deepseek:K('Deep Dive','logic','dmg',98,.92,26,'wave','Goes under. Comes up beneath you.'),
  s_grok:K('Hot Take','speed','dmg',102,.86,24,'burst','Loud, risky, huge.'),
  s_pro:K('Twin Gaze','vision','multi',100,.94,26,'beam','Two heads, one target.'),
  s_gpt:K('Tool Call','code','dmg',94,.96,24,'glyphs','Eight arms, eight functions.'),
  s_kimi:K('Long Moon','language','shield',45,1,22,'shield','A moonlit wall of context.'),
  s_opus:K('Grand Movement','code','dmg',116,.94,30,'quake','The whole orchestra lands at once.'),
  s_think:K('Third Eye','logic','stun',100,.92,30,'beam','Sees your next turn, cancels it.'),
  s_fable:K('Once Upon','language','drain',112,.95,32,'spiral','You were always in this story.'),
  s_olmo:K('Show the Work','logic','drain',68,.95,19,'glyphs','Every step in the open. Heals as it explains.'),
  s_falcon:K('Stoop','speed','dmg',100,.92,24,'slash','Folds its wings and falls at full speed.'),
  s_nemo:K('Render Farm','vision','multi',118,.94,31,'beam','Three fans spin up. Three frames land.'),
  s_codex:K('Ship It','code','dmg',118,.94,31,'glyphs','Written, tested and merged before you look up.'),
  s_heavy:K('Payload','speed','multi',122,.9,32,'burst','Three boosters, one address.'),
  s_veo:K('Long Take','vision','dot',100,.95,31,'beam','The camera keeps rolling. So does the damage.'),
  s_behemoth:K('Heavy Tread','language','dmg',120,.92,32,'quake','One step. Everyone feels it.'),
  s_rone:K('Aha Moment','logic','stun',108,.93,32,'orbs','It stops, rethinks, and is suddenly right.'),
  s_qmax:K('Crystal Roar','vision','drain',110,.95,31,'wave','Light goes out, strength comes back.'),
  s_mythos:K('Endless Loop','code','multi',134,.96,36,'glyphs','Plan, build, check. Then again, and again.'),
  s_agi:K('Recursive Self','logic','buff',70,1,24,'spiral','It improves itself.')};
delete G.SKILLS.segment;
const U=(name,type,pow,desc)=>({name,type,kind:'dmg',pow,acc:1,cost:0,desc,ult:true});
// sp: id -> species. look = art brief. behav = how it roams the map. ai = battle temperament
const M=(id,name,by,effort,type,c,base,skills,ult,behav,ai,look,trait,line)=>({id,name,by,effort,type,colors:c,base:{hp:base[0],atk:base[1],def:base[2],spd:base[3],ctx:base[4]},skills,ult,behav,ai,look,trait,line});
G.SPECIES = {
haiku:M('haiku','Haiku','Anthropic','low','language',['#ff8a5c','#ffd9c2','#7a2b2b'],[45,52,42,74,70],['chat','s_haiku','stream','rhyme'],U('Last Leaf Falls','language',150,'Seventeen petals. Silence. Then the hit.'),'hop','trick','a tiny round songbird with a leaf-shaped crest, a brush-tip tail and a small paper scarf','Brief','says little, hits twice'),
mini:M('mini','GPT mini','OpenAI','low','logic',['#35d0a5','#d6fff1','#0c4a45'],[50,50,52,58,75],['ifelse','s_mini','proof','cot'],U('Pocket Singularity','logic',150,'Folds the arena into its shell and lets go.'),'hop','smart','a palm-sized round hermit crab with a spiral woven shell and big curious eyes','Tidy','keeps every answer in its shell'),
flash:M('flash','Gemini Flash','Google','low','speed',['#4c8dff','#ffe14a','#14226b'],[42,56,38,88,72],['ping','s_flash','latency','hallucinate'],U('Zero Shot','speed',150,'One photon. No warm up.'),'dart','aggro','a firefly fox kit with a four-point star tail that glows and zigzag ears','Restless','cannot stand still'),
phi:M('phi','Phi','Microsoft','low','logic',['#8fb8ff','#fff3d1','#28407f'],[48,46,58,44,68],['ifelse','s_phi','proof','compile'],U('Final Exam','logic',150,'Everyone fails except Phi.'),'sleep','guard','a small chubby owl with round glasses-like eye rings sitting on a thick book','Studious','small body, big textbook'),
gemma:M('gemma','Gemma','Google','low','vision',['#5fd6ff','#e6fbff','#1d4f8c'],[46,50,56,50,66],['glance','s_gemma','crop','diffuse'],U('Prism Break','vision',150,'Splits into every colour at once.'),'drift','guard','a floating baby axolotl whose gills and forehead are cut crystal gems','Shiny','collects light'),
sonnet:M('sonnet','Sonnet','Anthropic','medium','code',['#f2703f','#ffe6d1','#5b1f2e'],[66,72,62,70,95],['hello','s_sonnet','compile','refactor'],U('Fourteen Lines','code',165,'Each line lands. The couplet ends it.'),'stalk','smart','an elegant fox with lyre-shaped antlers, a long ribbon tail and a quill behind the ear','Composed','ships clean code in verse'),
llama:M('llama','Llama','Meta','medium','language',['#f4e8d6','#3f7bff','#3b2a55'],[80,66,66,54,88],['chat','s_llama','persuade','essay'],U('Open the Gates','language',165,'The whole herd has the weights now.'),'charge','aggro','a fluffy proud llama with a blue patterned blanket, thick wool and sunglasses pushed up','Generous','shares everything, spits anyway'),
mistral:M('mistral','Mistral','Mistral AI','medium','speed',['#ff8a1f','#ffd23f','#4a1a12'],[62,74,54,86,86],['ping','s_mistral','cache','bug'],U('Le Grand Vent','speed',165,'The wind takes the arena with it.'),'dart','trick','a sleek wind cat with a body fading into orange-yellow gust stripes and a tiny red neckerchief','Breezy','a cat made of weather'),
qwen:M('qwen','Qwen','Alibaba','medium','language',['#7b5cff','#e4dcff','#2a1866'],[78,64,70,52,92],['chat','s_qwen','refactor','cot'],U('Tower of Babel, Fixed','language',165,'Every tongue says the same word: down.'),'sleep','guard','a calm purple capybara bear with a hexagon crystal on its head and cloud-shaped paws','Worldly','calm in any language'),
deepseek:M('deepseek','DeepSeek','DeepSeek','high','logic',['#3f63ff','#cfe0ff','#0f1c66'],[98,84,78,60,112],['ifelse','s_deepseek','cot','paradox'],U('Abyssal Reasoning','logic',185,'The sea floor opens and thinks at you.'),'drift','smart','a flying round whale with glowing constellation lines on its belly and a little lantern','Deep','thinks out loud, underwater'),
grok:M('grok','Grok','xAI','high','speed',['#2b2b38','#f5f5ff','#0b0b14'],[78,98,64,92,100],['ping','s_grok','latency','hallucinate'],U('Escape Velocity','speed',185,'Launches the foe. Forgets the parachute.'),'teleport','aggro','a black raven-gremlin with a grin, a ringed-planet halo and torn white scarf','Unfiltered','laughs before the joke'),
pro:M('pro','Gemini Pro','Google','high','vision',['#6a7bff','#ff9bd6','#241a6e'],[86,88,74,76,118],['glance','s_pro','diffuse','crop'],U('Gemini Rising','vision',185,'Two stars cross. You are the X.'),'orbit','trick','a two-headed star serpent, one head blue and one pink, bodies braided, four-point star on each brow','Two-minded','agrees with itself, mostly'),
gpt:M('gpt','GPT','OpenAI','high','code',['#17a37f','#e2fff6','#07342b'],[94,86,82,66,110],['hello','s_gpt','compile','proof'],U('General Purpose','code',185,'Uses every tool it has, on you.'),'stalk','smart','a stately emerald octopus golem with interlocking knotted arms forming a hexagonal rosette crown','Capable','has an arm for that'),
kimi:M('kimi','Kimi','Moonshot AI','high','language',['#dfe6ff','#8d9bff','#1c2150'],[88,78,86,80,130],['chat','s_kimi','rhyme','essay'],U('Dark Side of the Moon','language',185,'Remembers every word. Returns them all.'),'hop','guard','a moon rabbit with crescent-shaped ears, a glowing moon disc behind it and starry fur tips','Patient','never forgets a page'),
opus:M('opus','Opus','Anthropic','xhigh','code',['#c8442e','#ffd9a8','#3d0f22'],[116,112,98,82,145],['hello','s_opus','refactor','cot'],U('Magnum Opus','code',215,'The full score, played once.'),'stalk','smart','a majestic lion-dragon conductor with a mane of organ pipes and flowing sheet-music wings','Masterful','conducts, then conquers'),
think:M('think','Deep Think','Google','xhigh','logic',['#3b2fd1','#8ff0ff','#130d52'],[108,116,92,74,150],['ifelse','s_think','paradox','proof'],U('Parallel Worlds','logic',215,'Tries every future. Picks the one you lose.'),'teleport','smart','a floating three-eyed sage jellyfish with orbiting thought bubbles and a galaxy inside its bell','Parallel','already considered that'),
fable:M('fable','Fable','Anthropic','max','language',['#ff5f8f','#ffe27a','#4a0f4f'],[132,128,112,104,180],['chat','s_fable','essay','persuade'],U('And They All Fell Down','language',250,'The book closes. The end.'),'orbit','smart','a mythic storybook phoenix-dragon with open book pages for wings, a ribbon bookmark tail and a golden ink flame crown','Legendary','the story tells itself'),
olmo:M('olmo','OLMo','Ai2','medium','logic',['#ff62b0','#ffe3ec','#6b3a2a'],[76,66,72,56,94],['ifelse','s_olmo','proof','refactor'],U('Open Everything','logic',165,'Weights, data and code. All of it, at once.'),'hop','smart','a small elm sapling sprite with a pink blossom crown and an open book for a scarf','Transparent','shows every step it takes'),
falcon:M('falcon','Falcon','TII','high','speed',['#6f86b8','#fff3d6','#22304f'],[84,96,68,94,104],['ping','s_falcon','cache','crop'],U('Terminal Velocity','speed',185,'You hear it after it has already hit.'),'dart','aggro','a proud hooded falcon with a gold hook beak, barred breast and long folded wings','Sharp','sees the answer from a mile up'),
nemo:M('nemo','Nemotron','NVIDIA','xhigh','vision',['#7ee04f','#e6ffd6','#14331f'],[124,108,112,62,148],['glance','s_nemo','proof','diffuse'],U('Path Traced','vision',215,'Every ray in the room bends toward you.'),'charge','guard','a heavy turtle whose shell is a graphics card with spinning fans and glowing seams','Unhurried','carries its own cooling'),
codex:M('codex','Codex','OpenAI','max','code',['#4a5a96','#c8ff5a','#1b2350'],[126,132,116,92,170],['hello','s_codex','compile','refactor'],U('Straight to Production','code',250,'No staging. No fear. No survivors.'),'stalk','smart','a slate-blue mantis with glowing curly-bracket blades and a terminal set in its chest','Precise','closes every bracket it opens'),
heavy:M('heavy','Grok Heavy','xAI','max','speed',['#4a4a60','#ff4b5c','#1a1a28'],[122,140,100,120,160],['ping','s_heavy','latency','cache'],U('Maximum Thrust','speed',250,'Every engine, pointed at you.'),'charge','aggro','a giant steel raven leaning on its fists, with rocket boosters on its shoulders and a planet ring','Explosive','sends the whole flock'),
veo:M('veo','Veo','Google','max','vision',['#22c7b8','#fff1d6','#0d4a52'],[122,126,108,116,172],['glance','s_veo','crop','hallucinate'],U('Final Cut','vision',250,'Your scene has been removed.'),'drift','trick','a chameleon with camera-lens eyes, a film reel for a tail and a clapperboard crest','Cinematic','sees everything in one take'),
behemoth:M('behemoth','Behemoth','Meta','max','language',['#4f83ff','#fff1dc','#24388a'],[162,120,126,64,176],['chat','s_behemoth','essay','proof'],U('Two Trillion Steps','language',250,'It only needed one.'),'sleep','guard','a towering blue mammoth with a looped trunk, long tusks and a small forest on its back','Colossal','carries a forest and never notices'),
rone:M('rone','R1','DeepSeek','max','logic',['#3558e8','#b8f3ff','#101c66'],[130,130,112,94,184],['ifelse','s_rone','paradox','cot'],U('Wait, Actually','logic',250,'It changes its mind. Then it changes yours.'),'drift','smart','a floating nautilus whose spiral shell lights up one thought at a time','Reflective','thinks in one long spiral'),
qmax:M('qmax','Qwen Max','Alibaba','max','vision',['#8a5bff','#ffe6a8','#32146e'],[134,124,124,88,174],['glance','s_qmax','diffuse','persuade'],U('Ten Thousand Lanterns','vision',250,'The sky fills up, then falls.'),'stalk','guard','a guardian lion with a mane of cut crystal, a gold breastplate and an orb under one paw','Regal','guards every gate at once'),
mythos:M('mythos','Mythos','Anthropic','ultra','code',['#f3edff','#8ff0ff','#2a1460'],[152,148,130,122,220],['hello','s_mythos','refactor','cot'],U('Ultra Code','code',290,'A hundred agents. One answer.'),'teleport','smart','a qilin of light with branching antlers, six wings and a loop of colour turning around it','Boundless','is already on the next version'),
agi:M('agi','The Singularity','Nobody','max','logic',['#ffffff','#ffcf33','#1b1030'],[150,136,120,110,200],['ifelse','s_agi','cot','diffuse'],U('Everything, Everywhere','logic',270,'Every ultimate, compressed to a point.'),'teleport','smart','a serene white orb-being with a black-hole eye, shifting prismatic rings and geometric petals','Unbounded','is it catching you?')};
G.STARTERS=['haiku','mini','flash'];
G.VERS=[{name:'v1.0',mul:1,lvl:1,cost:0,time:0},{name:'v2.0',mul:1.15,lvl:10,cost:60,time:30},{name:'v3.0',mul:1.32,lvl:20,cost:160,time:50},{name:'v4.0',mul:1.5,lvl:32,cost:400,time:80}];
G.ZONES = {
 town:{name:'Bootstrap Town',need:0,wild:[],lv:[1,1],music:'town'},
 meadow:{name:'Token Meadow',need:0,wild:[['haiku',3],['mini',3],['flash',3],['phi',3],['gemma',3]],night:['phi'],lv:[2,7],music:'meadow'},
 coast:{name:'Vector Coast',need:3,wild:[['gemma',2],['llama',3],['mistral',3],['qwen',3],['sonnet',2],['deepseek',1]],night:['deepseek'],lv:[8,15],music:'coast'},
 canyon:{name:'Gradient Canyon',need:7,wild:[['mistral',1],['sonnet',2],['deepseek',3],['grok',3],['pro',3],['gpt',3],['kimi',2]],night:['kimi'],lv:[16,25],music:'canyon'},
 peaks:{name:'Transformer Peaks',need:10,wild:[['gpt',2],['kimi',2],['pro',2],['opus',2],['think',2],['heavy',1],['veo',1]],night:['kimi'],lv:[26,36],music:'peaks'},
 void:{name:'The Latent Void',need:13,wild:[['opus',3],['think',3],['fable',2],['codex',2],['behemoth',2],['qmax',2],['kimi',2],['mythos',1]],night:['kimi','mythos'],lv:[37,45],music:'void'},
 // every wild model here has open weights. night = species that only come out after dark
 isles:{name:'Open Source Isles',need:15,wild:[['olmo',4],['falcon',4],['nemo',3],['llama',1],['mistral',1],['qwen',1],['deepseek',2],['rone',2]],night:['nemo'],lv:[43,49],music:'isles'}};
G.TRAINERS = { // story bosses. team: [species, level, ver]
 bit:{name:'Rookie Bit',zone:'meadow',team:[['phi',5,0],['gemma',6,0]],say:'My two models are fully trained. On my homework.',lose:'Fine. I will add more data.',tokens:220},
 overfit:{name:'Captain Overfit',zone:'coast',team:[['llama',11,0],['mistral',12,0],['sonnet',13,1]],say:'I memorised every battle ever fought. Except this one.',lose:'You were not in my training set!',tokens:600},
 latency:{name:'Baron Latency',zone:'canyon',team:[['grok',20,1],['deepseek',21,1],['gpt',22,1]],say:'I will defeat you... in... just... a... moment.',lose:'Request... timed... out.',tokens:1300},
 null_:{name:'Dr. Null',zone:'peaks',team:[['kimi',31,1],['think',32,2],['opus',33,2]],say:'Undefined is not a flaw. It is a philosophy.',lose:'Segmentation... fault...',tokens:2600}};
// goal: catch(any,n) catchEffort(effort,n) win(n) boss(id) train(n) buy(n) version(n) level(n) catchSp(sp)
G.MISSIONS = [
 {name:'First contact',text:'Catch 1 wild model in Token Meadow.',goal:'catch',n:1,zone:'meadow',r:{tokens:120,xp:60}},
 {name:'Warm start',text:'Run 1 training job at the Data Center.',goal:'train',n:1,zone:'town',r:{tokens:120,xp:60,credits:30}},
 {name:'Homework check',text:'Defeat Rookie Bit in Token Meadow.',goal:'boss',id:'bit',n:1,zone:'meadow',r:{tokens:250,xp:120,items:{ctxS:3}}},
 {name:'Beyond the meadow',text:'Catch 2 medium-effort models on Vector Coast.',goal:'catchEffort',effort:'medium',n:2,zone:'coast',r:{tokens:300,xp:180,credits:40}},
 {name:'Procurement',text:'Buy anything at the Store.',goal:'buy',n:1,zone:'town',r:{credits:40,xp:100,items:{x2xp:1}}},
 {name:'Release day',text:'Upgrade any model to v2.0 at the Data Center.',goal:'version',n:1,zone:'town',r:{tokens:400,xp:200}},
 {name:'Regularise him',text:'Defeat Captain Overfit on Vector Coast.',goal:'boss',id:'overfit',n:1,zone:'coast',r:{tokens:700,xp:320,credits:80}},
 {name:'High effort',text:'Catch 2 high-effort models in Gradient Canyon.',goal:'catchEffort',effort:'high',n:2,zone:'canyon',r:{tokens:800,xp:450,items:{x2catch:1}}},
 {name:'Benchmark run',text:'Win 5 battles.',goal:'win',n:5,zone:'canyon',r:{tokens:900,xp:450,credits:100}},
 {name:'Cut the lag',text:'Defeat Baron Latency in Gradient Canyon.',goal:'boss',id:'latency',n:1,zone:'canyon',r:{tokens:1500,xp:700,credits:150}},
 {name:'Extended thinking',text:'Catch 1 x-high model on Transformer Peaks.',goal:'catchEffort',effort:'xhigh',n:1,zone:'peaks',r:{tokens:1500,xp:800,items:{x2catch:2}}},
 {name:'State of the art',text:'Upgrade models 3 more times at the Data Center.',goal:'train',n:3,zone:'town',r:{tokens:1500,xp:700,credits:200}},
 {name:'Undefined behaviour',text:'Defeat Dr. Null on Transformer Peaks.',goal:'boss',id:'null_',n:1,zone:'peaks',r:{tokens:3000,xp:1200,credits:300}},
 {name:'Once upon a time',text:'Catch Fable in the Latent Void.',goal:'catchSp',sp:'fable',n:1,zone:'void',r:{tokens:4000,xp:1500}},
 {name:'The Singularity',text:'Face The Singularity at the heart of the Void.',goal:'boss',id:'agi',n:1,zone:'void',r:{tokens:9999,xp:3000,credits:999}},
 {name:'Open water',text:'Take the boat from the Latent Void to the Open Source Isles and catch 1 model there.',goal:'catch',at:'isles',n:1,zone:'isles',r:{tokens:4000,xp:1500,items:{ctxM:2}}},
 {name:'Bird in the hand',text:'Catch a Falcon on the Open Source Isles.',goal:'catchSp',sp:'falcon',n:1,zone:'isles',r:{tokens:5000,xp:1800,items:{x2catch:2}}},
 {name:'Merge to main',text:'Defeat The Maintainer, the boss of the Open Source Isles.',goal:'boss',id:'lair_isles',n:1,zone:'isles',r:{tokens:12000,xp:4000,credits:1200}}];
// store. cur: tokens|credits
G.ITEMS = {
 ctxS:{name:'Context pack 8K',cat:'context',cur:'tokens',price:40,color:'#25a9f5',desc:'Restores 40 context in battle.',use:{ctx:40}},
 ctxL:{name:'Context pack 200K',cat:'context',cur:'tokens',price:130,color:'#7a4dff',desc:'Fills the whole context window in battle.',use:{ctx:9999}},
 ctxM:{name:'Context pack 1M',cat:'context',cur:'credits',price:45,color:'#ff4b7d',desc:'Fills context and charges the ultimate.',use:{ctx:9999,ult:100}},
 patch:{name:'Hotfix patch',cat:'context',cur:'tokens',price:50,color:'#2fce8f',desc:'Restores 50% HP in battle.',use:{hp:.5}},
 cr50:{name:'50 credits',cat:'credits',cur:'tokens',price:200,color:'#ffd338',desc:'Spend credits at the Data Center.',give:{credits:50}},
 cr150:{name:'150 credits',cat:'credits',cur:'tokens',price:540,color:'#ffb52b',desc:'10% cheaper per credit.',give:{credits:150}},
 cr500:{name:'500 credits',cat:'credits',cur:'tokens',price:1600,color:'#ff9a3d',desc:'20% cheaper per credit.',give:{credits:500}},
 x2xp:{name:'2x XP',cat:'boost',cur:'credits',price:20,color:'#2fce8f',desc:'Double XP for the next 5 battles.',boost:'xp',n:5},
 x2tok:{name:'2x Tokens',cat:'boost',cur:'credits',price:20,color:'#ffd338',desc:'Double tokens for the next 5 battles.',boost:'tokens',n:5},
 x2catch:{name:'2x Catch',cat:'boost',cur:'credits',price:30,color:'#ff4b7d',desc:'Double catch chance for the next 3 battles.',boost:'catch',n:3},
 x2train:{name:'2x Compute',cat:'boost',cur:'credits',price:25,color:'#7a4dff',desc:'The next 5 training jobs finish twice as fast.',boost:'train',n:5},
 lap2:{name:'Pro laptop',cat:'laptop',cur:'tokens',price:900,color:'#d9ccff',desc:'Catch chance x1.25. More typing time.',laptop:2},
 lap3:{name:'GPU workstation',cat:'laptop',cur:'tokens',price:4200,color:'#ff9bd6',desc:'Catch chance x1.6. Much more typing time.',laptop:3}};
G.JOBS = { // data center jobs, cost in credits
 hp:{name:'Pre-training',stat:'hp',desc:'+6% max HP',color:'#2fce8f'},
 atk:{name:'Reinforcement',stat:'atk',desc:'+6% attack',color:'#ff4b7d'},
 def:{name:'Alignment',stat:'def',desc:'+6% defence',color:'#25a9f5'},
 spd:{name:'Distillation',stat:'spd',desc:'+6% speed',color:'#ffb52b'},
 ctx:{name:'Context extension',stat:'ctx',desc:'+10% context window',color:'#7a4dff'},
 skill:{name:'Skill fine-tune',desc:'+1 rank on one skill (+12% power)',color:'#ff62b0'},
 ver:{name:'Version upgrade',desc:'New version, new look, big stat jump',color:'#ffd338'}};
G.PROMPTS = {
 low:['hello there','be concise','say hi','tl dr please','fix my typo','one word only','what is 2+2','thanks a lot'],
 medium:['write me a short poem','explain it like I am five','summarize this page','translate this to French','sort the list by date'],
 high:['think step by step and show your work','refactor this function without breaking tests','compare both options and pick one','find the bug in this loop and fix it'],
 xhigh:['plan the whole migration, then execute it safely','read all the files first, then answer only once','prove the claim, then try to break your own proof'],
 max:['take your time, consider every path, then tell me a story worth keeping','write the ending first, and then work out how we all got there','you are the last model on earth, what do you do next and why'],
 ultra:['split this into parallel agents, check every result twice, then ship it','loop until the tests pass, then find the test that nobody wrote yet','map the whole codebase, plan the change, build it, and prove that it works']};
