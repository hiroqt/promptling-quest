# Promptling Quest

A 2D pixel-art game for the browser. It plays like a creature-collecting RPG, but the creatures are AI models. You start with a small model, battle wild ones, and catch them by typing prompts on a laptop.

## Run it

There is nothing to install or build. Serve the folder and open it in a browser:

```bash
python3 -m http.server 4173
```

Then go to <http://localhost:4173>.

## What's in the game

- **Six maps**, from Bootstrap Town to The Latent Void, each with its own wild models and hidden chests.
- **Catching by typing.** Weaken a wild model, then type the prompt. Accuracy counts most, then speed. A model's rarity is its reasoning effort, so low effort models are the easiest to catch.
- **A boss on every map.** Its level follows your team. Beat it and it joins you, with loot and a badge that gives a permanent perk.
- **Story missions and 16 side missions**, with different goals and rewards.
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
| Go back | Escape |

On a phone, use the on-screen stick and the Act button.

Progress is saved in the browser's local storage.

## Code

Plain JavaScript, CSS and canvas, with no dependencies. The scripts share one global, `G`, and load in the order listed in `index.html`. Fonts come from Google Fonts. Art is drawn in code and sound is synthesised with Web Audio, so there are no image or audio files.

| File | What it does |
| --- | --- |
| `js/boot.js`, `css/boot.css` | Startup screen; loads first and shows real progress |
| `js/data.js` | Models, skills, items, maps and story missions |
| `js/core.js` | Input, saving, stats, levels and shared UI |
| `js/extra.js` | Bosses, badges, side missions and breeding rules |
| `js/audio.js` | Music and sound effects |
| `js/pixel.js`, `js/sprites.js` | Pixel rendering and sprites |
| `js/art-small.js`, `js/art-big.js` | Drawings of each model |
| `js/travel.js` | Travel card shown between maps |
| `js/world.js` | Maps, characters and exploring |
| `js/battle.js` | Battles, effects and catching |
| `js/hub.js` | Data Center, store and laptop |
| `js/breed.js` | Breeding Center |
| `js/title.js` | Title screen |
