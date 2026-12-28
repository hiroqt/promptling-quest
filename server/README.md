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
- `test/trade.test.js` covers the trading table, the board, presents, parcels and cleaning up.
- `test/events.test.js` covers live events, on the server and in the real `js/events.js`.
- `test/admin-page.test.js` covers the password of the admin page.
- `test/admin.test.js` covers the log, the counts, pauses and what the admin may see.
- `test/save.test.js` covers the save in the browser: the backup, a full storage and two tabs.
- `test/balance.test.js` fails when rarity decides fights again.

After changing models or skills in `js/data.js` or `js/models.js`, run `npm run balance` (a few minutes) and deploy again. `npm run data` alone copies the numbers without a new balance.

## Fair fights

Offline, a model one effort rank higher nearly always wins. Online every species has a `gene`, a factor on HP, attack, defense and speed that holds rare models back and lifts common ones. `scripts/balance.mjs` finds the values by simulation and stores them in `scripts/genes.json`. Everybody also has less HP than offline (`HPX` in `convex/lib/rules.js`), so a 4v4 takes about 27 turns. The match view sends both numbers along, so the browser shows the same stats.

## Standings

Everyone starts with 1,000 points. The winner of a battle takes points from the loser: 16 between equals, more for beating somebody higher. Only battles from Find match count. Friend rooms and draws do not. The rules are in `convex/lib/ranking.js`.

Three rules keep points from being farmed. Only three battles a day between the same two trainers count. Giving up in the first three turns costs the loser points but brings the winner none. A loser with fewer than four ranked battles is worth only a part of their points.

`npm run smoke` plays a Find match battle, so run it only against a local server. On the live one it would put two test trainers on the board.

## Trading

A trade never lives in a browser. Both sides describe what they give, and the server moves everything in one step. What a player gets waits as a parcel until their game has put it in the save.

- **One number, one holder.** Every model that is traded gets a number, and the server knows which save holds it. A copied or restored save cannot trade the same model again. Parts, finds and items are only counted, so a changed save can still invent those. The limits below keep that small.
- **New models are slow to give away.** The server cannot see how a model was caught, so a changed save can still invent one. To keep that small, a save trades as one guest, a new guest waits a day before giving models away, their next saves wait a week, and three models a day may be new to the server. A model with a number keeps its gold and its gene.
- **Limits.** Five trades a day per player, three offers on the board for three days, one present a day. They are at the top of `convex/lib/deals.js`.
- **What may be traded** is in `js/swaplist.js`. Run `npm run data` after a change and deploy again.
- **Lost connections.** The game sets things aside before it asks the server. If no answer comes, it asks `trades:settle` later what happened, and only then gives them back or lets them go. It also says which save it plays (`sid`), so when a save comes back as another guest, its open offers and waiting parcels move along. Presents stay with the guest.

## Admin

```bash
npm run admin
```

This opens a page on <http://127.0.0.1:4180> for the live server. `npm run admin -- --local` shows the one from `npm run dev`. The page runs on your computer only and uses the login of `npx convex login`, so there is no admin address on the internet. The functions behind it are internal: a browser cannot call them.

The page asks for a password. Set or change it with `npm run admin:password`, which does not show what you type. Only a salted scrypt hash is kept, in `~/.config/promptling-quest/admin-password.json`, which only your user can read. It is not in this folder, because the repository is public: never copy it here. After five wrong tries the page makes everybody wait, longer each time. A right one lasts two hours in that tab, or until **Lock**.

The password guards the page. The login of `npx convex login` is a key of its own: whoever can use your user account on this computer can run the admin functions without the page. So lock the computer, and turn on two-factor login for the account you use at Convex.

The header is yellow for the live server and striped for the local one, and every dialog says which server it changes. Click a name anywhere, or search in the header, to open that trainer at the side. After an update of `scripts/admin.mjs`, stop the page and start it again.

- **Counts.** Who is online, searching and fighting now, active trainers today and in 7 and 30 days, all trainers, and battles and trades for each day. Only the Arena and trading tables count. The server cannot see who plays the story offline.
- **Log.** Battles, trades and refused trades, for 60 days. The same refusal of a trainer is one line a day with a count, and counts once in the numbers for that day. It never holds a key or the number of a save.
- **Worth a look.** Many wins over the same trainer, many golden models given away, trades with nothing back, forged models. The limits are `LOOK` in `convex/admin.js`. They are hints, and nobody gets paused automatically.
- **Pause.** Find match or trading, for 1 to 30 days, with a reason. A pause of trading takes the trainer's offers down, closes their table, and also counts for their saves. A new guest who comes with one of these saves is paused too, until that pause ends. Friend rooms always work.
- **Live events.** Start a storm or a golden rush for 15, 30 or 60 minutes, or end it early, with a reason. One of each kind can run at a time.
- **Record.** Every pause and event, and its end, with the reason. No function changes or deletes it.

An error undoes everything a Convex mutation wrote, so a refusal could not be logged. The game therefore sends `soft: true` with `trades:put`, `board:pin` and `board:take` and gets a refusal back as an answer. Older games do not send it: they get the error as before, and their refusals are not in the log.

## Live events

An event is one row with a kind, a start and an end. Every open game asks `events:now` every three minutes, without a key, so a start or an early end arrives within three minutes. Afterwards the game counts down by itself, also when the server cannot be reached.

- **Storm.** Every map has a storm, with the models that go with it.
- **Golden rush.** Golden models are three times as common, at most 1 in 10. After three caught in one event, that player has the usual odds again. The game counts this in the save, so a changed save can get around it. The odds in the wild always worked that way.

What an event does is in `js/events.js`. Points and battles in the Arena, and trades, do not know about events. A golden model caught in a rush is a normal golden model, with the usual limits on giving it away.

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
| `convex/standings.js`, `convex/lib/ranking.js` | The standings, and how points are won |
| `convex/trades.js`, `convex/board.js` | Trading with a friend, and the trade board |
| `convex/gifts.js`, `convex/parcels.js` | A present a day, and things on their way to a player |
| `convex/lib/deals.js` | What may be traded, who holds which model, daily limits |
| `convex/lobby.js` | Player counts and cleaning up |
| `convex/events.js` | Tells every game which live event is on |
| `convex/admin.js`, `convex/lib/watch.js` | The admin side: counts, log, hints and pauses |
| `scripts/admin.mjs`, `scripts/admin.html`, `scripts/admin-password.mjs` | The admin page and its password |
| `convex/lib/match.js` | Pairing, starting and ending a match. All waiting times are at the top |
| `convex/lib/rules.js` | The battle engine, without any database |
| `convex/lib/gamedata.js` | Generated from the game by `npm run data` |

A player is a random key in the browser. It is a secret like a password: queries never return it, and they never tell a player which move the other one has locked in.
