# Promptling Quest

A 2D pixel-art game for the browser. It plays like a creature-collecting RPG, but the creatures are AI models. You start with a small model, battle wild ones, and catch them by typing prompts on a laptop.

## Run it

There is nothing to install or build. Serve the folder and open it in a browser:

```bash
python3 -m http.server 4173
```

Then go to <http://localhost:4173>.

## What's in the game

- **Fifteen maps**, from Bootstrap Town through The Latent Void and the Open Source Isles to the Paperclip Core, each with its own wild models and hidden chests.
- **A story in five parts**, 18 missions each. Every part after the first has two maps, two bosses and three new trainers. The last model of a late trainer goes into overdrive at half HP.
- **Catching by typing.** Weaken a wild model, then type the prompt. Accuracy counts most, then speed. A model's rarity is its reasoning effort, so low effort models are the easiest to catch. There are six levels, from Low up to Max and Ultra code.
- **176 models to collect**: chat, code, image, video, voice and music, vision and science. Each has its own skills, ultimate and way of moving around the map.
- **A boss on every map.** Its level follows your team. Beat it and it joins you, with loot and a badge that gives a permanent perk.
- **90 story missions and 36 side missions**, with different goals and rewards. Models can reach level 100.
- **Threads**, a clothing shop with 166 pieces and 22 colors. A three-way mirror shows the outfit before you buy it.
- **Trainer profile** with your title, stats, party, collection and badges. Click your level at the top left to open it.
- **Day and night.** A full day lasts ten minutes. Lamps light up after dark, and some models only come out at night.
- **Golden models.** About 1 wild model in 60 is golden. It has the same strength, with new colors and a star in your collection.
- **Benchmark Tower**, an endless climb with no repairs between floors and a prize every fifth floor.
- **Online Arena.** Battle a real person: find a match, or send a friend a room code. There are no bots. Every model fights at level 50 and your save is not touched. The standings board next to the Arena shows who is leading.
- **Data Center** for training stats and skills and upgrading a model's version.
- **Breeding Center** where 2 to 4 models produce a new one that can be a tier stronger. The egg and the hatching scene change with the model inside.
- **Store** for context, credits, 2x boosts and laptops. It only uses currency earned in the game.
- **A page for every model.** Two plug-in slots (20 plug-ins), a taught skill, outfits, bond hearts, and five mastery stars that unlock a title and a gold frame. At level 100 a model can awaken, or retrain from level 1 and come back 5% stronger, up to five times.
- **Personal stories** for 12 models, three chapters each. The last chapter teaches a skill no other model has.
- **Team-up ultimates.** Ten pairs share a special attack when both are in your party.
- **Parts Workshop.** Beaten models drop chips, cables and shards. Build plug-ins, outfits and rare eggs from them.
- **Job Board.** Stored models earn rewards on 20 jobs, also while the game is closed.
- **Context Dungeon.** Nine rooms, three models, a power-up after every fight and a boss at the end.
- **Weekly raid.** One of eight bosses with three health bars. Your damage adds up until Monday.
- **Trainer classes.** Engineer, Researcher or Artist, with 12 upgrades each.
- **The last hit.** The hit that beats a boss, a trainer or an online rival gets a close-up in slow motion, a K.O. and a bow from the winner. Tap to skip it.
- **Weather.** Rain, fog, wind and storms change every five minutes. Twelve models only come out in one kind of weather, and puddles mirror whoever walks past.
- **Ride your lead model.** The first model in your party carries you, the way its body would. Ground models run, hop, stomp or slither and break boulders. Models with wings flap and glide over everything. Sea models swim. Six maps have a hidden corner with a guardian and a treasure chest.
- **Your house.** Walk around, pet your models and decorate with 67 pieces. Badges stand on the shelf as trophies, and every boss leaves a piece of furniture.
- **Daily prompts.** Three small goals a day from a list of 45, and a gift box for all three. Every seventh box brings a golden egg. Missed days cost nothing.
- **Sound mixer.** Separate sliders for music, effects and voices. Android phones shake a little on big hits.
- **Family sets, outbreaks and chains.** Catch a whole family for a lasting perk, or catch the same model in a row for better golden odds.

## Controls

| Action | Keys |
| --- | --- |
| Move | Arrow keys or WASD |
| Run | Hold Shift |
| Talk, open doors | Enter, Space or E |
| Open the laptop | M |
| Open your profile | P, or click your level |
| Go home to Bootstrap Town | H, or the Home button |
| Open the full-screen map | N, or tap the mini map |
| Ride your first model, get off | R, or the Ride button |
| Go back | Escape |

On a phone, use the on-screen stick and the Act button.

Progress is saved in the browser's local storage. To move a game to another device or keep a backup, open the laptop, go to Tips and choose **Copy save code**. **Load a code** is there too, and on the title screen.

## Online battles

The game itself is static files. Online battles also need a small server, which lives in `server/` and runs on [Convex](https://convex.dev). It pairs players, keeps the turn timer and works out every hit, so both screens always agree. Players are guests with a made-up name: no sign-up, no chat, no personal data.

To try it on your computer, start the server as described in [server/README.md](server/README.md), then the game as above, and open it in two different browsers.

To switch it on for a public copy, deploy the server and put its address in `js/net-config.js`. While that address is empty, the arena says online battles are off and everything else works as usual.

## Code

Plain JavaScript, CSS and canvas. The one library is the Convex client in `js/vendor`, which only loads when a player opens the arena. The scripts share one global, `G`, and load in the order listed in `index.html`. Fonts come from Google Fonts. Art is drawn in code and sound is synthesised with Web Audio, so there are no image or audio files.

| File | What it does |
| --- | --- |
| `js/boot.js`, `css/boot.css` | Startup screen; loads first and shows real progress |
| `js/data.js` | The first 28 models, skills, items, the first maps and story part 1 |
| `js/models.js` | The other 148 models and their skills |
| `js/core.js` | Input, saving, stats, levels and shared UI |
| `js/extra.js` | Bosses, badges, side missions and breeding rules |
| `js/story.js` | Story parts 2 to 5: maps, trainers, bosses and missions |
| `js/clock.js` | Day and night: the clock, night lists and lighting |
| `js/save.js` | Save backup codes |
| `js/plus.js` | Rules and data for plug-ins, bonds, classes, jobs, sets, raids and the dungeon |
| `js/tales.js` | Personal stories |
| `js/flair.js` | Model outfits and awakened looks |
| `js/audio.js` | Music and sound effects |
| `js/pixel.js`, `js/sprites.js`, `js/art-worker.js` | Pixel rendering and sprites. The worker paints characters on another core |
| `js/art-small.js`, `js/art-big.js` | Drawings of the first models |
| `js/art-kit.js` | Body parts that the other models are built from |
| `js/wardrobe.js` | Clothes, colors and how they are drawn |
| `js/travel.js` | Travel card shown between maps |
| `js/world.js` | Maps, characters and exploring |
| `js/maps.js` | Layouts, props and arenas of the eight newer maps |
| `js/battle.js` | Battles, effects and catching |
| `js/ults.js` | Ultimate scenes of the newer models |
| `js/duos.js` | Team-up ultimates |
| `js/hub.js` | Data Center, store and laptop |
| `js/trainer.js`, `css/trainer.css` | Threads shop, wardrobe and trainer profile |
| `js/breed.js` | Breeding Center |
| `js/hatch.js` | Eggs and hatching scenes |
| `js/tower.js` | Benchmark Tower |
| `js/grow.js`, `css/plus.css` | Model page, class tree and family sets. The styles cover all of these screens |
| `js/works.js` | Parts Workshop and Job Board |
| `js/deep.js` | Context Dungeon and weekly raid |
| `js/plaza.js` | Puts the new places on the map and links them to older screens |
| `js/settings.js` | Sound tab in the laptop |
| `js/daily.js` | Daily prompts and gift boxes |
| `js/weather.js` | Weather: who comes out and how it looks |
| `js/ride.js` | Riding and the hidden corners |
| `js/home.js`, `css/more.css` | Your house and its furniture. The styles cover these five files |
| `js/net.js`, `js/net-config.js` | Connection to the online server |
| `js/arena.js`, `css/arena.css` | Online arena: lobby, search, match found, friend rooms |
| `js/standings.js` | Arena standings: podium and list |
| `server/` | Online server: matchmaking, battle rules and standings |
| `android/` | Android app; see [android/README.md](android/README.md) |
| `js/title.js` | Title screen |
