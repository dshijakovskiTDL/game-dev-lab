# GameDevLab

A browser-only arcade game made of three minigames played back to back. Daniel couldn't decide on a game, so he chose not to decide at all: games are fun, so why not play them all.

## Progression

**Run**:
One playthrough, from the start screen to the end of the Senior level.
_Avoid_: Session, game (for the whole thing)

**Level**:
A ranked stage of the run: Junior (easy), Intermediate (medium) or Senior (hard). Each level hosts exactly one minigame.
_Avoid_: Stage, mode, game

**Minigame**:
The arcade game played inside a level: Snake (Junior), Flappy Potato (Intermediate) or Circle Drawer (Senior).
_Avoid_: Game, level

**Level goal**:
The condition that completes a level: 5 apples in Snake, 5 pipes in Flappy Potato, 100% accuracy in Circle Drawer.
_Avoid_: Win condition, target

**Progress bar**:
The on-screen indicator of how close the player is to the level goal.

**Loss**:
Crashing out of Snake or Flappy Potato before reaching the level goal. Circle Drawer has no losses, only attempts.
_Avoid_: Game over, death

**Restart**:
Replaying the current level from zero progress. Labelled "Restart" in the pause menu and "Try again" on the loss screen.
_Avoid_: Retry, reset

**Start over**:
Abandoning the run and beginning a new one from the Junior level.
_Avoid_: Restart, new game

## Circle Drawer

**Attempt**:
One drawn circle in Circle Drawer, scored by its accuracy. The level ends on a 100% attempt, or automatically after the 10th.
_Avoid_: Try, round

**Accuracy**:
How evenly distant every point of an attempt is from the center point, as a percentage.
_Avoid_: Score

**Give up**:
The player-initiated end of Circle Drawer, available from the 3rd–4th attempt until the 10th.

## The machine

**Cabinet**:
The arcade machine frame surrounding the screen and control panel, shown only on large viewports.
_Avoid_: Machine, frame, shell

**Screen**:
The area where the current minigame and its overlays render.
_Avoid_: Canvas, viewport

**Control panel**:
The joystick and action buttons on the cabinet that drive the minigame. The pause button sits beside the panel.
_Avoid_: Controls, gamepad, pause button

**Pause button**:
The cabinet control, beside the control panel, that opens the pause menu.
_Avoid_: Control panel

**Pause menu**:
The overlay shown when the run is paused, offering Continue, Restart, Start over and Give Daniel an A.
_Avoid_: Pause screen

**Give Daniel an A**:
The pause menu action that copies a congratulatory message for Daniel to the clipboard and confirms it with a toast.
