# The Keeper of Gull Rock

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/eriseta/makefun-gull-rock/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/eriseta/makefun-gull-rock/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A small, complete point-and-click adventure for the [make.fun bounty
"Make the best point and click game"](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
(`best-point-and-click-game-20261206-2000`).

## The game

Dusk at the Gull Rock lighthouse. The great lamp has gone out, the mail boat is
already feeling her way along the coast, and the rocks are waiting. You are
**Mina**, the keeper. Relight the lamp before the boat arrives:

1. Search your storm coat — the brass key is in the pocket, as always.
2. Use the key on the oil cabinet and take the oil can.
3. Take the matchbox from the table (and read the light log, if you like).
4. Use the oil can on the great lamp to fill her.
5. Use a match on the filled lamp — and Gull Rock shines again.

**Pesto**, the lighthouse cat, comments on every step and remembers how far
you have got. Wrong combinations get their own lines; the logbook and the
storm window are worth re-reading after the lamp is lit.

## How to run

The game is plain static files under `game/` — no build step, no network.
Serve the folder with any static server, e.g.:

```
node serve.ts            # then open http://localhost:8080
```

or open `game/index.html` through any local file server. Play with the mouse:
hover to see what answers back, click to walk Mina to a hotspot and use it,
click an inventory object to hold it, then click where it belongs. Click (or
Space) advances dialogue; right-click or Esc puts an object back.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` — the page; everything it loads is under `game/`.
- `game/src/main.js` — boot, input, walking, the frame loop.
- `game/src/paint.js` — the painted lamp room, sea, lamp, cabinet and props.
- `game/src/actors.js` — Mina and Pesto, drawn and animated.
- `game/src/puzzles.js` — the hotspots and the puzzle chain.
- `game/src/story.js` — every spoken line and logbook entry.
- `game/src/dialogue.js` — the dialogue box and its typewriter reveal.
- `game/src/inventory.js` — the inventory strip and its painted icons.
- `game/src/state.js` — one playthrough's state.
- `game/src/sound.js` — small synthesized sounds (no audio files).
- `game/src/shots.js` — the staged scenes behind `shots.json`.
- `screenshots/` — 4 real renders of the game (start, play, puzzle, end).
- `serve.ts` — a tiny local server for `game/`.
- `shots.json` — the screenshot list and the query that stages each one.

## Checking the hand-in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

writes `out/game`, `out/screenshots` and `out/dossier.json`.

Licensed under the MIT License (see `LICENSE`).
