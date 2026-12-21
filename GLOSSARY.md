# GameDevLab

A browser-only arcade game made of three minigames played back to back. Daniel couldn't decide on a game, so he chose not to decide at all: games are fun, so why not play as many as possible.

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

**Loss hold**:
The moment after a loss when the minigame stays on screen with the player's piece blinking, before the loss screen.
_Avoid_: Death animation, game over pause

**Restart**:
Replaying the current level from zero progress. Labelled "Restart" in the pause menu and on the loss screen.
_Avoid_: Retry, reset, Try again

**Start over**:
Abandoning the run and beginning a new one from the start screen.
_Avoid_: Restart, new game

**Start screen**:
The screen a run opens on. It holds the story hook and Start. A refresh returns here.
_Avoid_: Title screen, splash, menu

**Level intro**:
The screen before each level, Junior included. It shows the rank, the minigame name, the level goal, and the control hints, counts down from 3, and then play starts. It cannot be skipped.
_Avoid_: Loading screen, get ready, level select

**Level-complete screen**:
The screen after a level goal is reached. It leads to the next level intro, or to the passed screen after a 100% attempt.
_Avoid_: Victory, stage clear

## Circle Drawer

**Attempt**:
One drawn circle in Circle Drawer, scored by its accuracy. The level ends on a 100% attempt, or automatically after the 5th.
_Avoid_: Try, round

**Accuracy**:
How evenly distant every point of an attempt is from the center point, as a percentage.
_Avoid_: Score

**Passed screen**:
The end-of-run screen after a 100% attempt. It offers Start Over.
_Avoid_: Win screen, victory

**Cutoff hold**:
The moment after a 5th attempt short of 100% accuracy when the attempt and its miss line stay on screen, before the cutoff screen.
_Avoid_: Final attempt pause

**Cutoff screen**:
The end-of-run screen after a 5th attempt short of 100% accuracy. It has no way out.
_Avoid_: Game over, fail screen

## The machine

**Cabinet**:
The arcade machine frame surrounding the screen and control panel, shown only on large viewports.
_Avoid_: Machine, frame, shell

**Screen**:
The glass well that holds the screen chrome and the play area.
_Avoid_: Canvas, viewport

**Screen chrome**:
The strip at the top of the screen with the level, the minigame name, progress toward the level goal, and the TDL mark, or the pause logo during play on a small viewport.
_Avoid_: Toolbar, HUD, header

**Play area**:
The region of the screen below the screen chrome, where the current minigame is played.
_Avoid_: Canvas, stage, game area

**Control panel**:
The joystick and A/B buttons on the cabinet. They show keyboard play. They are not pressed to play.
_Avoid_: Controls, gamepad

**Play/pause switch**:
The cabinet control on the top left, opposite the theme switcher. Play starts the run or continues from the pause menu; Pause opens the pause menu. Pressing the side that is already lit puts the screen on standby.
_Avoid_: Pause button, control panel

**Theme**:
Cherry, Bubble or Lagoon: the colors of the cabinet, screen, background and favicon. The last theme picked is remembered on that device.
_Avoid_: Skin, color scheme, dark mode

**Theme switcher**:
The three color chips on the cabinet's top right that pick the theme. On a small viewport the pause menu shows a row of swatches instead.
_Avoid_: Theme toggle, palette

**D-pad**:
The four direction buttons shown for Snake during play on a small viewport.
_Avoid_: Joystick, control panel

**Pause logo**:
The small-screen control in the screen chrome during play. It opens the pause menu.
_Avoid_: Pause button, TDL mark, play/pause switch

**Standby**:
The cabinet screen held during play because keyboard focus is outside it. Play freezes and a line asks the player to click the screen or Tab back in. It applies only during play, has no pause menu of its own, and lifts when focus returns.
_Avoid_: Suspend, blur pause

**Pause menu**:
The overlay shown when the run is paused, offering Continue, Restart, Start Over and Give Daniel an A.
_Avoid_: Pause screen

**Give Daniel an A**:
The pause menu action that copies a congratulatory message for Daniel to the clipboard and confirms it.
