# Promptling Quest server

Matchmaking and battles for the online arena, on [Convex](https://convex.dev). The server decides everything: it picks the opponent, rolls the dice and ends the match. The browser only sends moves and plays the events back.

## Run it on your computer

```bash
cd server
npm install
npm run dev
```

This starts a local backend on <http://127.0.0.1:3210> without an account. The game uses that address by itself when it is opened from `localhost`. Open the game in two different browsers, or one normal and one private window, to play against yourself. `npm run dev` stops with Ctrl+C.

With the backend running, `npm run smoke` lets two scripted players find each other and fight to the end.

## Tests

```bash
npm test
```

- `test/parity.test.js` runs the real code of `js/core.js` and `js/battle.js` next to the server's rules and compares every number. If it fails after a change to the game, change `convex/lib/rules.js` too.
- `test/rules.test.js` covers the battle engine and plays 5,000 random battles.
- `test/backend.test.js` covers the queue, rooms, moves, clocks and cleaning up.
- `test/balance.test.js` fails when rarity decides fights again.

After changing models or skills in `js/data.js` or `js/models.js`, run `npm run balance` (a few minutes) and deploy again. `npm run data` alone copies the numbers without a new balance.

## Fair fights

Offline, a model one effort rank higher nearly always wins. Online every species has a `gene`, a factor on HP, attack, defense and speed that holds rare models back and lifts common ones. `scripts/balance.mjs` finds the values by simulation and stores them in `scripts/genes.json`. Everybody also has less HP than offline (`HPX` in `convex/lib/rules.js`), so a 4v4 takes about 27 turns. The match view sends both numbers along, so the browser shows the same stats.

## Put it online

The server runs on the Convex project `promptling-quest`. Its public address is in `PROD` in `js/net-config.js`.

After changing anything in `convex/`, run `npm test` and then `npx convex deploy`. Deploy the server before you publish a game that needs the change.

For a copy on your own account:

1. `npx convex login`
2. `npx convex dev --configure new --dev-deployment local --once` creates the project and keeps the development side on your computer.
3. `npx convex deploy` puts the functions on the production deployment and prints its address.
4. Put that address in `PROD` in `js/net-config.js` and publish the game.

## Files

| File | What it does |
| --- | --- |
| `convex/players.js` | Guests, public names, pings, the `me` subscription |
| `convex/queue.js`, `convex/rooms.js` | Searching, and friend rooms with a code |
| `convex/matches.js` | What a player sees, moves, forfeit, the turn clock, disconnects |
| `convex/lobby.js` | Player counts and cleaning up |
| `convex/lib/match.js` | Pairing, starting and ending a match. All waiting times are at the top |
| `convex/lib/rules.js` | The battle engine, without any database |
| `convex/lib/gamedata.js` | Generated from the game by `npm run data` |

A player is a random key in the browser. It is a secret like a password: queries never return it, and they never tell a player which move the other one has locked in.
