# Promptling Quest

A 2D pixel-art game for the browser. It plays like a creature-collecting RPG, but the creatures are AI models. You start with a small model, battle wild ones, and catch them by typing prompts on a laptop.

## Run it

There is nothing to install or build. Serve the folder and open it in a browser:

```bash
python3 -m http.server 4173
```

Then go to <http://localhost:4173>.

## What's in the game

- **Seven maps**, from Bootstrap Town to The Latent Void and a boat ride to the Open Source Isles, each with its own wild models and hidden chests.
- **Catching by typing.** Weaken a wild model, then type the prompt. Accuracy counts most, then speed. A model's rarity is its reasoning effort, so low effort models are the easiest to catch. There are six levels, from Low up to Max and Ultra code.
- **28 models to collect**, each with its own skills, ultimate and way of moving around the map.
- **A boss on every map.** Its level follows your team. Beat it and it joins you, with loot and a badge that gives a permanent perk.
- **18 story missions and 24 side missions**, with different goals and rewards.
- **Day and night.** A full day lasts ten minutes. Lamps light up after dark, and some models only come out at night.
- **Golden models.** About 1 wild model in 60 is golden. It has the same strength, with new colors and a star in your collection.
- **Benchmark Tower**, an endless climb with no repairs between floors and a prize every fifth floor.
- **Data Center** for training stats and skills and upgrading a model's version.
- **Breeding Center** where 2 to 4 models produce a new one that can be a tier stronger.
- **Store** for context, credits, 2x boosts and laptops. It only uses currency earned in the game.

## Controls

| Action | Keys |
| --- | --- |
| Move | Arrow keys or WASD |
| Run | Hold Shift |
| Talk, open doors | Enter, Space or E |
| Open the laptop | M |
| Go home to Bootstrap Town | H, or the Home button |
| Go back | Escape |

On a phone, use the on-screen stick and the Act button.

Progress is saved in the browser's local storage. To move a game to another device or keep a backup, open the laptop, go to Tips and choose **Copy save code**. **Load a code** is there too, and on the title screen.

## Code

Plain JavaScript, CSS and canvas, with no dependencies. The scripts share one global, `G`, and load in the order listed in `index.html`. Fonts come from Google Fonts. Art is drawn in code and sound is synthesised with Web Audio, so there are no image or audio files.

| File | What it does |
| --- | --- |
| `js/boot.js`, `css/boot.css` | Startup screen; loads first and shows real progress |
| `js/data.js` | Models, skills, items, maps and story missions |
| `js/core.js` | Input, saving, stats, levels and shared UI |
| `js/extra.js` | Bosses, badges, side missions and breeding rules |
| `js/clock.js` | Day and night: the clock, night lists and lighting |
| `js/save.js` | Save backup codes |
| `js/audio.js` | Music and sound effects |
| `js/pixel.js`, `js/sprites.js` | Pixel rendering and sprites |
| `js/art-small.js`, `js/art-big.js` | Drawings of each model |
| `js/travel.js` | Travel card shown between maps |
| `js/world.js` | Maps, characters and exploring |
| `js/battle.js` | Battles, effects and catching |
| `js/hub.js` | Data Center, store and laptop |
| `js/breed.js` | Breeding Center |
| `js/tower.js` | Benchmark Tower |
| `js/title.js` | Title screen |
