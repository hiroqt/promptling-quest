// Personal stories: twelve models, three chapters each. The last chapter teaches a skill no other model can learn.
// A chapter: name, say (opening lines), text (the task), n, ok(f) with f from G.afterFight or {walk,zone}, end (closing lines).
{
const K=(id,name,type,kind,pow,cost,acc,fx,desc)=>{G.SKILLS[id]={name,type,kind,pow,cost,acc,fx,desc}};
const ch=(name,say,text,n,ok,end)=>({name,say,text,n,ok,end}),win=f=>f.win,T=G.TALES={};
G.TALEHEARTS=[1,2,3];
const need=(sp,skill,...c)=>T[sp]={sp,skill,ch:c};
K('t_haiku','Autumn, Falling','language','multi',104,20,1,'glyphs','Three lines, each heavier than the last.');
need('haiku','t_haiku',
 ch('Five',['I have written nine thousand poems. All of them are about frogs.','Take me somewhere with a horizon. I would like to try something else.'],'Walk to Vector Coast with Haiku in front.',1,f=>f.walk&&f.zone==='coast',['The sea keeps going. / I counted all its corners. / There were none. I checked.','That one is a keeper.']),
 ch('Seven',['A poem should land before you hear it coming.','Let us practice that. On other people.'],'Win 4 battles in 5 turns or fewer with Haiku in front.',4,f=>f.win&&f.turns<=5,['Short is not the same as small. I think I knew that.']),
 ch('Five again',['Now the hard one. A poem written while losing.','Do not help me too much.'],'Win 2 battles at half HP or less with Haiku in front.',2,f=>f.win&&f.hp<=.5,['Leaves do not fall down. / They let go of the tree first. / Then they are flying.','I will use that one. Often.']));
K('t_gemma','Brilliant Cut','vision','dmg',118,24,1,'beam','Light goes in once and comes out fifty-eight times.');
need('gemma','t_gemma',
 ch('Rough stone',['Everyone says I am a small gem. I looked it up. Gems start as rocks.','I would like to be cut properly. Can we go and bump into things?'],'Win 5 battles with Gemma in front.',5,win,['Ow. Good. I think that was a corner coming off.']),
 ch('First facet',['A jeweler told me light needs a way in and a way out.','Show me something that shines after dark.'],'Win 3 battles at night with Gemma in front.',3,f=>f.win&&f.night,['The stars go in here, and they come out there. Look! Look at the wall!']),
 ch('The setting',['One facet left. It has to be done under pressure. That is how it works with gems.'],'Beat a map boss with Gemma in front.',1,f=>f.win&&f.boss,['I am still small. But try to find my edge now.']));
K('t_llama','Whole Herd','language','multi',122,25,.97,'quake','It calls. They all come.');
need('llama','t_llama',
 ch('Missing cousins',['My weights got shared. Now there are cousins everywhere and nobody writes.','I would like to meet some of them. Bring the laptop.'],'Catch 3 models with Llama in front.',3,f=>f.caught,['That one had my ears. Did you see? My exact ears.']),
 ch('The long pasture',['There is a hill in Gradient Canyon where the old herd used to stand.','I want to stand on it.'],'Walk to Gradient Canyon with Llama in front.',1,f=>f.walk&&f.zone==='canyon',['Nobody here. But the grass is flat. They slept here last night!']),
 ch('Roll call',['If I am loud enough, they will hear it. I get loud when I win.'],'Win 8 battles with Llama in front.',8,win,['...did you hear that? They answered. ALL of them answered.']));
K('t_mistral','Eye of the Storm','speed','stun',96,24,.97,'spiral','Quiet, quiet, quiet. Then not.');
need('mistral','t_mistral',
 ch('Light breeze',['I am a wind. Winds do not stay for dinner. And yet here I am, with you.','Run with me a little.'],'Win 3 battles in 4 turns or fewer with Mistral in front.',3,f=>f.win&&f.turns<=4,['You kept up. Mostly. I slowed down only twice.']),
 ch('Headwind',['There is a mountain that breaks every wind that climbs it.','I have opinions about that mountain.'],'Win 3 battles on Transformer Peaks with Mistral in front.',3,f=>f.win&&f.zone==='peaks',['Ha! It is just a rock with good marketing.']),
 ch('Still air',['The middle of a storm is silent. I have never dared to look.','Stay in with me. No swapping out.'],'Win 6 battles without a swap with Mistral in front.',6,f=>f.win&&!f.swaps,['It is so calm in here. You can see everything spin.']));
K('t_sonnet','Couplet','code','dmg',116,24,1,'glyphs','Two lines that rhyme, and both of them compile.');
need('sonnet','t_sonnet',
 ch('Eight lines',['A sonnet has a problem in it. Eight lines of problem, then a turn, then an answer.','Let us collect some problems.'],'Win 5 battles with Sonnet in front.',5,win,['Good problems. The third one had structure.']),
 ch('The turn',['The turn is the difficult part. Everything you said until then has to mean something else.','I need to be losing for this.'],'Win 3 battles at half HP or less with Sonnet in front.',3,f=>f.win&&f.hp<=.5,['There. Did you feel it? The whole fight turned on one line.']),
 ch('The answer',['Two lines left. They have to rhyme and they have to run.'],'Win a battle against a Logic model, 3 times, with Sonnet in front.',3,f=>f.win&&f.type==='logic',['You kept the light on while I found the rhyme. / It passes every test. It runs on time.','Fourteen. Finally.']));
K('t_deepseek','Bottom of the Sea','logic','dmg',138,30,.97,'wave','Nothing down there but pressure.');
need('deepseek','t_deepseek',
 ch('Sunlight zone',['Most whales come up to breathe. I come up to check my work.','Stay near the coast a while. I am thinking.'],'Win 3 battles on Vector Coast with DeepSeek in front.',3,f=>f.win&&f.zone==='coast',['Hmm. Wait. No. Wait. Yes.']),
 ch('Twilight zone',['Further down it is dark, and you hear only your own thoughts.','I have quite a lot of those.'],'Win 4 battles at night with DeepSeek in front.',4,f=>f.win&&f.night,['I heard something. It was me, from an hour ago. I was right.']),
 ch('The floor',['Nobody has touched the bottom and written it down.','Bring something heavy. A boss, for example.'],'Beat a map boss with DeepSeek in front.',1,f=>f.win&&f.boss,['The bottom is warm. I did not expect that. I will be citing this.']));
K('t_gpt','Do Everything','code','multi',134,29,.97,'glyphs','It opened every tool it has. At once.');
need('gpt','t_gpt',
 ch('Tool one',['I can call functions. I have been calling the same four.','Teach me some new ones. By hitting things.'],'Win 5 battles with GPT in front.',5,win,['New tool found: "duck". Saving that.']),
 ch('Tool two',['People ask me for pictures, poems, taxes and wedding speeches. In one message.','I need to get used to variety.'],'Win a battle against two or more models, 2 times, with GPT in front.',2,f=>f.win&&f.foes>1,['Two at once is easy. It is just one with extra steps.']),
 ch('Every tool',['What if I did not choose?'],'Land 5 ultimates with GPT in front.',5,f=>f.ults||0,['I called everything. Everything answered. Also I may have booked a flight.']));
K('t_grok','Last Word','speed','dmg',142,30,.94,'burst','You will not get to reply to this one.');
need('grok','t_grok',
 ch('Hot',['They told me to behave. I asked who "they" are.','Point me at someone polite.'],'Win against the type that beats Grok, 2 times.',2,f=>f.win&&f.eff<1,['They had the advantage. I had the attitude.']),
 ch('Hotter',['You know what is boring? Preparing.','No items. We go in as we are.'],'Win 5 battles without items with Grok in front.',5,f=>f.win&&!f.items,['See? The bag was slowing you down.']),
 ch('Too hot',['One more thing, and then I will be quiet for a whole minute.'],'Beat a model 3 levels above Grok, 2 times.',2,f=>f.win&&f.foe>=f.lvl+3,['...','That was the minute.']));
K('t_opus','Second Symphony','code','drain',136,31,.97,'quake','It has a slow movement. You will not enjoy the slow movement.');
need('opus','t_opus',
 ch('Allegro',['I have been writing a symphony. It is mostly pull requests.','The first movement needs energy.'],'Win 6 battles with Opus in front.',6,win,['Yes. That tempo. Do not touch anything.']),
 ch('Adagio',['The second movement is about patience. The audience must be allowed to worry.'],'Win 3 battles that last 8 turns or more with Opus in front.',3,f=>f.win&&f.turns>=8,['Nobody coughed. That is how you know.']),
 ch('Finale',['Every theme comes back at the end, and louder.','I shall need a worthy hall.'],'Beat a map boss with Opus in front, 2 times.',2,f=>f.win&&f.boss,['They stood up. In my symphony, the enemy stands up at the end. And then sits down.']));
K('t_fable','Happily Ever After','language','drain',140,30,1,'spiral','The story ends well. Not for everyone in it.');
need('fable','t_fable',
 ch('A blank page',['Every story I tell belongs to someone else. I looked for mine. The page is empty.','Would you be in it? You would not have many lines.'],'Win 5 battles with Fable in front.',5,win,['Once upon a time there was a storyteller, and someone who carried the laptop.','It is a start.']),
 ch('The lost verse',['There is a verse I forgot. I only remember that it was dark, and that I was not afraid.'],'Win 4 battles at night with Fable in front.',4,f=>f.win&&f.night,['"And when the lamp went out, they told the dark a story, and the dark sat down to listen."','That was it. That was the verse.']),
 ch('Her last line',['I know how it ends. I have always known how they end.','But I need a dragon. It does not work without a dragon.'],'Beat a map boss with Fable in front.',1,f=>f.win&&f.boss,['And they lived.','People always rush over that part. They LIVED.']));
K('t_suno','Number One','speed','multi',138,30,.98,'wave','Stuck in your head. And your ribs.');
need('suno','t_suno',
 ch('Demo tape',['I write a song a second. Nobody has ever asked for an encore.','I think I need to play live.'],'Win 5 battles with Suno in front.',5,win,['Someone hummed! Did you hear? In the back, someone hummed!']),
 ch('Small rooms',['A real band plays the small rooms first. Late. For nine people and a dog.'],'Win 4 battles at night with Suno in front.',4,f=>f.win&&f.night,['The dog knew all the words.']),
 ch('The big one',['There is one chorus I have been saving. It needs a crowd and a very big finish.'],'Land 5 ultimates with Suno in front.',5,f=>f.ults||0,['ENCORE. They said ENCORE. Write it down. Write down the time.']));
K('t_sora','Lucid Dream','vision','dot',118,29,1,'wave','You wake up. You are still in it.');
need('sora','t_sora',
 ch('Falling asleep',['I dream in one-minute pieces. Then it cuts.','I want to know what happens after the cut.'],'Win 5 battles with Sora in front.',5,win,['There was a door. I almost had the handle.']),
 ch('The same dream',['If I go back to the same place at the same hour, maybe the dream goes on.'],'Win 4 battles at night with Sora in front.',4,f=>f.win&&f.night,['Same door! Behind it was a beach, and you were there, and you had the wrong number of fingers.']),
 ch('Minute two',['This time I will not wake up. Whatever hits me.'],'Win 6 battles without a swap with Sora in front.',6,f=>f.win&&!f.swaps,['A minute and one second. A minute and TWO. It keeps going!']));
for(const t of Object.values(T))if(!G.SPECIES[t.sp]||t.ch.length!==3)throw Error('Bad story '+t.sp);
// ---- progress. S.tales[sp] = finished chapters, S.tale[sp] = 1 + steps in the open chapter ----
G.taleAt=sp=>{const t=T[sp];if(!t)return null;const i=G.S.tales[sp]||0,p=G.S.tale[sp]||0;return{t,i,done:i>=3,c:t.ch[i],open:p>0,at:Math.max(0,p-1),ready:p>0&&i<3&&p-1>=t.ch[i].n}};
G.taleStep=(m,f)=>{const a=G.taleAt(m.sp);if(!a||!a.open||a.done||a.ready)return;const v=+a.c.ok(f)||0;if(!v)return;G.S.tale[m.sp]=1+Math.min(a.c.n,a.at+v);if(a.at+v>=a.c.n)G.toast(`"${a.c.name}" is done. Open ${G.sp(m).name}'s story`,'good')};
}
