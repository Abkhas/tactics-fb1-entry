# Brightwater Rise

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Abkhas/tactics-fb1-entry/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Abkhas/tactics-fb1-entry/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Made for the [make.fun](https://make.fun) tactics bounty.

A turn-based tactics game on a rising sea. Every round the tide climbs a terrace, and
water does not just block movement: it shoves units off flooding tiles, chains pushes
into each other, and drowns whatever it traps. Spend AP on moves and priced orders,
build morale and combo by landing hits and kills, and read the boss telegraph before
it lands.

![The battlefield](screenshots/2-battle.png)

## Play

The game is static files under `game/` with no build step and no network requests.
Serve that folder with any static HTTP server and open it in desktop Chrome:

```bash
npx serve game
# or
python -m http.server 8080 --directory game
```

Then open `http://localhost:8080/`.

A run is a campaign of 8 chapters and 24 maps, the last of each chapter a boss fight.
Clearing a map unlocks the next, and medals, relics and gold carry across the run.

## Controls

| Input | Action |
| --- | --- |
| Left click | Begin, pick a unit or tile, cast the selected order |
| Space | Confirm / end the active unit's turn |
| 1 - 6 or click | Select an AP order from the footer |
| W | Wait: pass the turn and refund 1 AP |
| Tab | Cycle to the next party unit with AP |
| R | Restart |
| M | Toggle the menu |
| Esc | Deselect / close |
| Arrows, A/D | Pan the board |

## What is in it

- 14 classes with 4 skills each (56 skills), 28 foes and 10 bosses, across 18 terrains.
- A tide that rises each round, floods terraces, spills downhill, chain-pushes units
  and drowns them; `high` ground holds it back, `shelter` tiles protect a unit in it.
- AP-priced orders, morale, combo multipliers, and a boss telegraph a turn ahead.
- 36 relics, 28 runes, 24 edicts, 20 medals, and a seedable map and tide.

## Handing it in

`main.ts` at the root copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the kit's `buildDossier`:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT. See `LICENSE`.
