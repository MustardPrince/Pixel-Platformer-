# Pixel Platformer Web Game Design

## Overview

Build a lightweight PC web game inspired by classic side-scrolling platformers. The game uses a single HTML Canvas with vanilla JavaScript. It should feel casual and friendly: short random levels, forgiving movement, bright retro visuals, and no harsh failure loop.

The player moves from the left side of a level to a finish flag on the right. Each level contains terrain obstacles, floating platforms, and exactly three optional coins. Reaching the finish ends the level and shows a result screen with the number of collected coins. The player can then start another randomly generated level or end the game.

## Target Experience

- Platform: PC browser only.
- Input: keyboard only.
- Session style: short replayable levels, roughly 30-60 seconds each.
- Difficulty: light and relaxed, with generous jumps and recovery.
- Visual style: bright pixel-cartoon. The shapes should read as retro pixel art, while the palette stays cheerful, clean, and modern.

## Core Gameplay Loop

1. The page opens to a simple start screen.
2. The player clicks "Start Game".
3. The game generates a short random level.
4. The player moves right, jumps across terrain and platforms, and optionally collects up to three coins.
5. The player reaches the finish flag.
6. A result overlay shows the current level's coin count, such as `Coins: 2/3`.
7. The player chooses "Play Another Level" or "End Game".

Coins are optional. The player can finish a level with zero, one, two, or three coins collected.

## Controls

- `A` or `Left Arrow`: move left.
- `D` or `Right Arrow`: move right.
- `W`, `Up Arrow`, or `Space`: jump.

Movement should be forgiving. The player gets a short coyote-time window after leaving a platform, and a short jump-buffer window before landing. These two mechanics prevent missed jumps from feeling unfair.

## Failure And Recovery

The game does not use lives, damage, or hard restarts. If the player falls below the map, the character returns to the nearest known safe platform or to the level start. Collected coins remain collected.

Recovery must avoid placing the player inside terrain or directly over another pit. A safe position is any solid platform top that was recently touched or the level's starting platform.

## Level Generation

Each level is generated from left to right using controlled randomness. The generator must always create a reachable main path and a safe finish area.

Required level contents:

- One starting platform.
- A sequence of ground segments, gaps, low platforms, higher platforms, and simple terrain obstacles.
- Exactly three coins.
- One finish flag placed on safe ground at the far right.

The generator must constrain jump distances and heights for a casual feel. It should avoid extreme jumps, tiny landing areas, blocked spawn positions, and finish flags placed in unsafe locations.

Coin placement:

- Coin 1 appears on or near the main path and is easy to collect.
- Coin 2 appears on a low platform or small optional route.
- Coin 3 appears on a slightly higher platform that requires a clear jump but no precision trick.

No enemies are included in the initial design. Obstacles are terrain-based: pits, low blocks, steps, and floating platforms.

## Visual Design

The game uses a bright pixel-cartoon look:

- Background: pale blue sky, soft clouds, simple distant hills or tree silhouettes.
- Terrain: grass-topped blocks with warm brown dirt.
- Player: a small pixel character with a vivid red/blue outfit and simple running/jumping poses.
- Coins: bright gold coins with a subtle shimmer or small collection pop.
- Finish: a clear flag or small goal gate on the right side of the level.
- HUD: coin counter on the top left and level number on the top right.

The UI should stay simple. The start screen needs only a title and a start button. The result overlay needs the coin result plus "Play Another Level" and "End Game" buttons.

## Technical Approach

Use a lightweight static web project with no backend.

Suggested structure:

- `index.html`: document shell, canvas, and UI containers.
- `styles.css`: layout, buttons, overlays, and pixel-inspired UI styling.
- `src/main.js`: game startup, loop, input listeners, and state transitions.
- `src/player.js`: player state, movement, jump handling, and fall recovery.
- `src/level.js`: controlled random level generation.
- `src/renderer.js`: Canvas drawing for background, terrain, player, coins, flag, and HUD.
- `src/collision.js`: rectangle collision, grounded checks, and edge tolerance.

Game states:

- `start`: waiting for the player to begin.
- `playing`: active gameplay.
- `finished`: result overlay is visible and player input is paused.

The canvas camera follows the player horizontally. The camera should keep enough space ahead of the player so upcoming platforms and obstacles are visible. The player cannot move past the left boundary of the level.

## Edge Cases

- Coins can be collected only once.
- The finish flag can trigger completion only once per level.
- Falling below the map always restores the player to a safe point without clearing collected coins.
- The generator always creates three coins and one finish flag.
- The generator never places the player spawn inside terrain.
- Resizing the browser keeps the canvas playable and preserves the game state.
- When the browser loses focus, held key states are cleared so movement does not stick.

## Testing Plan

Manual browser verification:

- Start screen appears and starts a level.
- Left/right/jump controls work with all supported keys.
- The character can land on ground and floating platforms.
- Falling below the level restores the character safely.
- Coins update the HUD and cannot be collected twice.
- Reaching the finish opens the result overlay.
- "Play Another Level" generates a fresh random level.
- "End Game" exits the active game flow.
- Several generated levels are playable without impossible jumps.

Logic checks:

- Each generated level has a start platform, finish flag, and exactly three coins.
- Coin positions are within reachable or intentionally optional platform areas.
- The finish position is on safe ground.
- The player recovery point is always valid.
