# Changelog

All notable player-facing changes to GameDevLab are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.1.1] - 2026-12-21

### Fixed

- On phones with a camera notch or other system insets, Snake apples no longer spawn under the notch or the edges of the screen they can't reach.

## [1.1.0] - 2026-12-21

### Changed

- The theme picker lists colors in RGB order (Cherry, Lagoon, Bubble) instead of RBG.

### Fixed

- Clicking another theme swatch during a theme crossfade switches immediately instead of waiting for the transition to finish.

## [1.0.2] - 2026-12-21

### Changed

- Modeled the run, minigame lifecycle, Circle Drawer stroke, and pause menu as explicit state machines and reducers, unified the three minigames behind a shared `Minigame` seam, and split the cabinet and screen template into focused components.

## [1.0.1] - 2026-12-21

### Added

- The browser tab shows the minigame being played ("Snake | GameDevLab", "Flappy Potato | GameDevLab", "Circle Drawer | GameDevLab") and just "GameDevLab" on the start, passed, and cutoff screens.
- The cabinet (or the full screen on small viewports) is the page's main landmark, so screen reader users can jump straight to it.
- The page has a meta description for search results and link previews.

## [1.0.0] - 2026-12-20

### Added

- Senior level: playable Circle Drawer minigame with pointer-captured mouse/pen/touch drawing, even path resampling, coefficient-of-variation accuracy scoring (100% only at tiny radius error), full-lap and minimum-radius checks with broken-rule feedback on invalid strokes, accuracy and best-accuracy readout in the play area, progress bar tracking best accuracy, miss lines across 5 attempts leading to the cutoff screen or a 100% win celebration leading to the passed screen, and level Restart on layout change.
- Intermediate level: playable Flappy Potato minigame with float physics, hover-until-first-flap start and jump prompt, pixel angel-wing potato that tilts with vertical speed, 5 mid-band pipe sets with lip hitboxes, pipe/ground/ceiling losses, Space and tap-anywhere controls, and level Restart on layout change.
- Junior level: playable Snake minigame on a square-cell grid that fills the screen behind the screen chrome, with wrapping walls, a 2-step turn queue, apples kept off the screen chrome and d-pad, 5-apple level goal with a brief win celebration, swipe-and-tap d-pad controls on small screens, grid lines that sit on the screen's scanlines, and level Restart on layout change.
- The cabinet, screen, and control panel open a run on the start screen.
- A run moves through the level intro, play, pause menu, level-complete screen, loss, passed screen, and cutoff screen.
- Cherry, Bubble, and Lagoon themes restyle the cabinet.
- The page favicon follows the cabinet theme, starting with Cherry.
- GameDevLab remembers the last theme picked on this device and opens on it next time, favicon included, without flashing Cherry first.
- On small screens, the pause menu has a row of Cherry, Bubble, and Lagoon swatches for switching the theme.
- Arrow keys move up and down through the four pause menu options without wrapping, Space or Enter selects the focused option, and Tab moves to the theme picker.
- Arrow keys on the theme switcher (on the cabinet and in the pause menu) only move focus between colors; Space or Enter applies the focused theme.
- Small screens fill the viewport with the screen, and Snake shows a d-pad during play.
- On phones, the first tap goes fullscreen and hides the browser toolbar before the run starts, and GameDevLab can be added to the home screen to open fullscreen in landscape.
- The cabinet carries an inset GAMEDEVLAB wordmark above the screen.
- In the cabinet, the screen takes keyboard focus on load and goes on standby during play whenever focus leaves it: play freezes under a darkened "Paused. Click the screen or Tab back in to play." line, so players can Tab out to the theme switcher or play/pause switch mid-run.

### Changed

- The level-complete screen now waits for the player to press Enter or tap to continue instead of auto-advancing after 2 seconds.
- The level intro countdown can no longer be skipped; play starts when it reaches zero.
- The level intro countdown is 3 seconds instead of 5.
- On devices with a mouse or trackpad, the cursor hides while hovering over the screen (except on Circle Drawer's canvas, which keeps its crosshair, and the pause menu).
- The loss screen restarts on ENTER only, so Space presses in Flappy Potato no longer skip past it.
- Flappy Potato pipes have arcade-style shading and outlines instead of a flat fill.
- The page background behind the cabinet is a still neon grid floor under a starry sky in the cabinet theme's colors, replacing the drifting dots and the "Pause background" button.

- The loss screen restarts via the "Press ENTER / ANYWHERE to Restart" prompt without a separate Restart button.
- The portrait prompt reads "Tap to rotate the screen and play".
- The pause menu backdrop is darker so it reads clearly over the screen behind it.
- The level intro hint sits at the bottom of the screen, where the blinking prompts go, and the Snake hints start with "Use".
- When Snake hits its own body or Flappy Potato hits a pipe, the ground, or the ceiling, the screen freezes for a second and the snake or potato blinks twice before the loss screen. With reduced motion it holds still without blinking, and the hold waits while the run is paused or on standby.
- Text on the screen uses three sizes only: a large size for the start title and the level intro countdown, a medium size for headings and the level intro goal, and a small size for hints, prompts, the screen chrome, and menu options.
- The joystick and A/B buttons are decoration only: they are no longer Tab stops and are hidden from screen readers.

### Fixed

- The Snake d-pad on phones is smaller and semi-transparent so the grid shows through, and tapping it no longer flashes a highlight behind the buttons.
- Screen icons (TDL logo, pause mark, arrow/WASD keys, and d-pad) preload on initial load so they do not jump in during screen changes.
- Phones no longer scroll sideways from stray overflow, including on the portrait rotate prompt.
- Removed the stray cabinet plastic bezel shadow from the edges of the mobile screen.
- The pause menu covers the screen only, so the cabinet stays visible around it.
- Give Daniel an A shows the smaller confirmation card from the pause menu.
- Focused screen headings no longer draw an outline.
- The play/pause switch works while the pause menu is open: Play continues and returns focus to the screen, Pause opens the pause menu and focuses Continue, and pressing the side that is already lit puts the screen on standby.
- Play keys only act while the screen has focus, so arrow keys on the theme switcher no longer steer Snake, and Space or Enter on a focused button no longer starts the run.
- Pausing or continuing from the play/pause switch no longer flashes the standby line.
- The standby line centers cleanly and prompts no longer blink on standby.
- A pulsating scanline loading screen covers initial load until the layout is known, preventing a flash of the cabinet on phones.
- The Snake d-pad shows its four arrows around the pad instead of stacked in a corner.
- The level progress bar is 30% wider and a little taller so it reads at a glance.
- Text, screen chrome, and d-pad on landscape phones scale with the screen height instead of overflowing the screen.
- Clicking in a small browser window on a computer no longer forces fullscreen; only touch screens go fullscreen on the first tap.
- Switching themes crossfades cleanly instead of flickering, and the vertical lines of the neon floor grid no longer disappear on wide displays.
- Picking a theme from the pause menu recolors the paused Snake or Flappy Potato play area right away instead of on Continue.
