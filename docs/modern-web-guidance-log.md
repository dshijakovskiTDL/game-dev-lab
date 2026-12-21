# modern-web-guidance usage log

A running record of every time the `modern-web-guidance` skill was consulted while designing or building GameDevLab, and whether it changed the outcome. It feeds a separate evaluation of how useful the skill is.

Append one entry per consultation. Be honest about misses: "returned nothing relevant" and "told me what I already knew" are as useful to record as wins.

## Entry format

```md
### YYYY-MM-DD: <what was being built or decided>

- **Context**: <ticket or PR link>
- **Queries**: `<search query>` → <guide ids returned, or "nothing relevant">
- **Retrieved**: `<guide id>`, ...
- **What it changed**: <the concrete decision or code that differs because of the guide, with a short verbatim quote of the rule; or "nothing">
- **Would I have done this anyway?**: yes / no / partially, and why
- **Verdict**: helped / neutral / misleading
```

## Entries

### 2026-12-20: Arcade grid background (prototyped, then shipped "Grid horizon")

- **Context**: Folded the "Grid horizon" variant into `src/styles.css` as `.arcade-bg`, with 1px grid lines, a subtler glow, and a static starry sky made of layered `radial-gradient` dots with co-prime tile sizes so the pattern does not visibly repeat
- **Queries**: none new; reused the `visual-effects` and `color` guides retrieved for the prototype below
- **What it changed**: The stars are gradient-only dots, the stated pattern technique ("Many patterns can be created via CSS gradients + hard stops"). The forced-colors fallback carried over from the prototype.
- **Would I have done this anyway?**: yes
- **Verdict**: neutral

### 2026-12-20: Prototype solid arcade backgrounds matching the cabinet theme

- **Context**: Prototyping solid arcade background variants (`?variant=A|B|C|D`) to replace the drifting dot background
- **Queries**: `css background gradients` → `visual-effects`, `custom-text-decorations`, `reduce-style-repetition`, `progress-ring`, `shaped-cutouts`, `visually-texture-content`, `teaser`, `css`, `scrollability-affordance-hints`, `complex-shapes`; `color theme styling` → `browser-ui-theming`, `dark-mode`, `component-specific-light-dark-theme`, `dark-mode-toggle`, `styling-web-components`, `brand-consistent-forms`, `contrast-color`, `child-state-based-styling`, `adapt-scrollbar-to-contrast-preferences`, `checkbox`
- **Retrieved**: `visual-effects`, `color`
- **What it changed**: Third round, after two rejected sets: neon wireframe grids in perspective (corridor, horizon, room, two-tone corridor), based on the [Adobe Stock neon grid reference](https://stock.adobe.com/search?k=arcade+background&asset_id=1070426169). Grid lines are hard-stop `repeating-linear-gradient` patterns, and the dark fills use `color-mix(in oklab, ...)` / `var(--in-oklab)` instead of `oklch` neutral mixes ("Prefer `in oklab` by default for `color-mix()`, especially when mixing neutrals"), isolated the background layer (`isolation: isolate`), and added `@media (forced-colors: active)` fallback to `Canvas` ("Define system color fallbacks for color tokens using `@media (forced-colors: active)`").
- **Would I have done this anyway?**: partially. CSS gradient patterns and `color-mix()` were planned, while `in oklab` for dark/black mixes and `forced-colors` fallback came directly from the guides.
- **Verdict**: helped

### 2026-12-19: Widen cabinet horizontal padding

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), branches `prototype/games-shell` and `prototype/flappy-potato-rules`
- **Queries**: `horizontal spacing layout` → `equal-width-text-lines`, `respect-os-text-scale`, `css-layout`, `typography`, `fluid-scaling`, `precise-text-alignment`, `carousel`, `form-fields-automatically-fit-contents`, `2d-panning`, `swipe-to-reveal`; `css padding layout` → `forms`, `overflow-clipping-control`, `precise-text-alignment`, `respect-os-text-scale`, `fluid-scaling`, `form-factor-adaptation`, `css-layout`, `content-based-styling`, `state-aware-sticky-headers`, `custom-text-decorations`; `form factor adaptation` → `form-factor-adaptation`, `usage-aware-component-variations`, `forms`, `style-parent-with-has`, `sortable-table`, `card`, `rich-media-picker`, `agentic-forms`, `custom-select-picker-layouts`, `tabs`
- **Retrieved**: `css-layout`, `fluid-scaling`, `form-factor-adaptation`, `responsive-design`, `css`, `precise-text-alignment`
- **What it changed**: Side padding on the cabinet grew from about 49px to about 70px. Vertical padding, cabinet height, and the 753×445 screen stayed the same. The shell is now about 893×692. Inner sizes still use container query units ("Use container query units (`cqi`, `cqb`, etc.) to set sizes relative to the container's dimensions.").
- **Would I have done this anyway?**: yes. Wider horizontal padding was the request. The guides did not prescribe a padding amount.
- **Verdict**: neutral

### 2026-12-19: Shrink cabinet padding, keep the screen size

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), branches `prototype/games-shell` and `prototype/flappy-potato-rules`
- **Queries**: `reduce layout padding` → `forms`, `overflow-clipping-control`, `precise-text-alignment`, `respect-os-text-scale`, `calculate-with-intrinsic-sizes`, `form-factor-adaptation`, `content-first-noise-reduction`, `state-aware-sticky-headers`, `fluid-scaling`, `reduce-style-repetition`; `compact spacing layout` → `content-first-noise-reduction`, `fluid-scaling`, `css-layout`, `equal-width-text-lines`, `form-factor-adaptation`, `precise-text-alignment`, `respect-os-text-scale`, `typography`, `navbar`, `responsive-design`; `container size layout` → `size-aware-styling`, `css-layout`, `responsive-design`, `fluid-scaling`, `form-factor-adaptation`, `calculate-with-intrinsic-sizes`, `card`, `respect-os-text-scale`, `styling-web-components`, `interactions-in-complex-layouts`; `form factor adaptation` → `form-factor-adaptation`, `usage-aware-component-variations`, `forms`, `style-parent-with-has`, `sortable-table`, `card`, `rich-media-picker`, `agentic-forms`, `custom-select-picker-layouts`, `tabs`
- **Retrieved**: `content-first-noise-reduction`, `fluid-scaling`, `form-factor-adaptation`, `css-layout`, `calculate-with-intrinsic-sizes`, `size-aware-styling`, `responsive-design`, `css`
- **What it changed**: Cabinet padding shrank while the cabinet screen stayed about 753×445. The shell is now 851×692. Title, play/pause, themes, joystick, and A/B still fit, and cabinet controls stay at least 24×24 ("Make every control at least 24×24 CSS pixels"). Inner sizes still use container query units.
- **Would I have done this anyway?**: partially. Less blank shell around the same screen was the request. Keeping 24px targets and container-relative chrome came from the guides.
- **Verdict**: helped

### 2026-12-19: Larger cabinet, earlier small screen, tighter gap spread

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4) and [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branches `prototype/games-shell` and `prototype/flappy-potato-rules`
- **Queries**: `responsive viewport layout` → `responsive-design`, `css-layout`, `respect-os-text-scale`, `navbar`, `form-factor-adaptation`, `responsive-table`, `css`, `typography`, `size-aware-styling`, `fluid-scaling`; `container size layout` → `size-aware-styling`, `css-layout`, `responsive-design`, `fluid-scaling`, `form-factor-adaptation`, `calculate-with-intrinsic-sizes`, `card`, `respect-os-text-scale`, `styling-web-components`, `interactions-in-complex-layouts`; `form factor adaptation` → `form-factor-adaptation`, `usage-aware-component-variations`, `forms`, `style-parent-with-has`, `sortable-table`, `card`, `rich-media-picker`, `agentic-forms`, `custom-select-picker-layouts`, `tabs`
- **Retrieved**: `responsive-design`, `css-layout`, `form-factor-adaptation`, `size-aware-styling`, `fluid-scaling`, `css`
- **What it changed**: The cabinet max size is now 936×780. Auto layout still switches to the small screen when the viewport cannot hold that cabinet plus the 16px margin, so the small screen now starts below 968×812. The cabinet stays a fixed size and uses container query units inside the shell ("Use container query units (`cqi`, `cqb`, etc.) to set sizes relative to the container's dimensions."). Gap centres now spawn in a mid band of ±24% of play-area height, with a 10% step between neighbours.
- **Would I have done this anyway?**: partially. Larger cabinet, earlier small screen, and less gap swing were the request. Keeping the fixed cabinet and container-relative chrome came from the earlier shell work and the guides.
- **Verdict**: neutral

### 2026-12-19: Move the small-screen Flappy Potato jump prompt

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `responsive overlay text` → `contrast-color`, `respect-os-text-scale`, `css-layout`, `form-factor-adaptation`, `responsive-design`, `typography`, `responsive-table`, `animate-to-from-top-layer`, `custom-text-decorations`, `visual-effects`; `text color contrast` → `contrast-color`, `color`, `highlight-text-ranges`, `visual-effects`, `browser-ui-theming`, `adapt-scrollbar-to-contrast-preferences`, `accessibility`, `brand-consistent-forms`, `dark-mode`, `customize-scrollbar-color-and-thickness`; `form factor layout` → `form-factor-adaptation`, `forms`, `custom-select-picker-layouts`, `rich-media-picker`, `content-based-styling`, `agentic-forms`, `spatial-navigation`, `sortable-table`, `html`, `rating`
- **Retrieved**: `contrast-color`, `color`, `form-factor-adaptation`, `css-layout`, `typography`, `accessibility`, `responsive-design`
- **What it changed**: The small-screen jump prompt now uses the same mid-playfield placement as the cabinet prompt. Because it no longer sits on the grass, it uses `--scene-text` instead of `contrast-color(var(--flappy-grass))`. Forced colors still map the prompt to `CanvasText`. The prompt stays non-interactive (`pointer-events: none`) so a tap still jumps.
- **Would I have done this anyway?**: partially. Matching the cabinet placement was the request. The color switch follows the contrast rule that text on the playfield should meet 4.5:1 against that surface.
- **Verdict**: helped

### 2026-12-19: Widen Flappy Potato gap height variation

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `canvas game loop` → `interactive-content-in-3d-scenes`, `large-scene-rendering`, `expose-canvas-content-to-browser-features`, `apply-webgl-shaders`, `export-html-media-from-canvas`, `efficient-background-processing`, `cpp-on-the-web`, `data-parallel-computation`, `js`, `break-up-long-tasks`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`
- **Retrieved**: `js`, `motion`. `expose-canvas-content-to-browser-features` was not retrieved: the earlier canvas-html gate still applies.
- **What it changed**: Gap centres now spawn across the full legal play-area height, with a minimum step between neighbouring pipes so consecutive gaps are less alike. Reduced motion still keeps the potato upright. This was a playfield spawn change, not a new control.
- **Would I have done this anyway?**: yes. Wider gap height variation was the request. The guides did not prescribe pipe spawn.
- **Verdict**: neutral

### 2026-12-19: Shrink Flappy Potato and split the loss lines

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `readable UI typography` → `accessibility`, `typography`, `responsive-design`, `improve-text-layout-and-legibility`, `css`, `visually-stable-mixed-fonts`, `respect-os-text-scale`, `equal-width-text-lines`, `visually-stable-font-fallbacks`, `css-layout`; `canvas image rendering` → `export-html-media-from-canvas`, `expose-canvas-content-to-browser-features`, `large-scene-rendering`, `interactive-content-in-3d-scenes`, `apply-webgl-shaders`, `efficient-background-processing`, `consistent-cross-document-transitions`, `performance`, `html`, `skeleton`; `live region announce` → `accessibility`, `accessible-error-announcement`, `select-menu-interaction`, `style-parent-with-has`, `out-of-order-html-streaming`, `required-field-feedback`, `validate-input-after-interaction`, `persistent-toast-notifications`, `skeleton`, `dynamic-sort`
- **Retrieved**: `typography`, `accessibility`. `expose-canvas-content-to-browser-features` was not retrieved: the earlier canvas-html gate still applies.
- **What it changed**: The potato sprite is smaller again, and the hitbox scales with it. Loss screens now pick a line from the hit: pipe, ground, or ceiling. The loss heading still uses the existing story type. The live region announces the same line. Story headings keep `text-wrap: balance` from the earlier type work.
- **Would I have done this anyway?**: yes. Size and loss copy were the request. The live-region announcement was already in place.
- **Verdict**: neutral

### 2026-12-19: Stop the Flappy Potato jump brightness flash

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`; `avoid flashing content` → `motion`, `flicker-free-client-side-ab-testing`, `consistent-cross-document-transitions`, `performance`, `out-of-order-html-streaming`, `state-aware-sticky-headers`, `same-document-transitions`, `scroll-completion-effects`, `css`, `directional-navigation-transitions`
- **Retrieved**: `motion`
- **What it changed**: Space no longer brightens the play area. That flash came from a leftover `is-jump` filter on the playfield. Cabinet A/B buttons still press on flap. Reduced motion still leaves the level-complete brightness off. The jump flash was a sudden full-playfield brightness change, which the motion guide treats as something to handle case by case rather than a global animation kill ("only dampen or disable spatial movement, scaling, rotation, or persistent animations").
- **Would I have done this anyway?**: yes. The flash was the reported problem. The motion guide did not prescribe a jump flash.
- **Verdict**: neutral

### 2026-12-19: Lower the Flappy Potato hitbox top below the raised wing

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `accessible color contrast` → `accessibility`, `color`, `contrast-color`, `switch`, `visual-effects`, `adapt-scrollbar-to-contrast-preferences`, `browser-ui-theming`, `highlight-text-ranges`, `brand-consistent-forms`, `dark-mode`; `canvas accessibility` → `expose-canvas-content-to-browser-features`, `interactive-content-in-3d-scenes`, `apply-webgl-shaders`, `export-html-media-from-canvas`, `accessibility`, `large-scene-rendering`, `2d-panning`, `respect-os-text-scale`, `rating`, `spatial-navigation`
- **Retrieved**: `color`, `accessibility`. `expose-canvas-content-to-browser-features` was not retrieved: the earlier canvas-html gate still applies.
- **What it changed**: The potato hitbox top moved down so the raised wing sits outside the rectangle. Show hitbox still draws that box with the light stroke ("Maintain a minimum contrast ratio of 3:1 for user interface component boundaries and states").
- **Would I have done this anyway?**: yes for lowering the hitbox top. Overlay contrast was already in place from the color guide.
- **Verdict**: neutral

### 2026-12-19: Move the cabinet jump prompt off the grass

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `readable UI typography` → `accessibility`, `typography`, `responsive-design`, `improve-text-layout-and-legibility`, `css`, `visually-stable-mixed-fonts`, `respect-os-text-scale`, `equal-width-text-lines`, `visually-stable-font-fallbacks`, `css-layout`; `accessible color contrast` → `accessibility`, `color`, `contrast-color`, `switch`, `visual-effects`, `adapt-scrollbar-to-contrast-preferences`, `browser-ui-theming`, `highlight-text-ranges`, `brand-consistent-forms`, `dark-mode`; `precise text alignment` → `precise-text-alignment`, `visually-stable-font-fallbacks`, `form-factor-adaptation`, `equal-width-text-lines`, `css-layout`, `improve-text-layout-and-legibility`, `single-line-overflow`, `typography`, `visually-stable-mixed-fonts`, `respect-os-text-scale`; `adapt UI form factor` → `form-factor-adaptation`, `usage-aware-component-variations`, `responsive-design`, `card`, `forms`, `sortable-table`, `navbar`, `rich-media-picker`, `agentic-forms`, `persistent-top-layer-ui`
- **Retrieved**: `typography`, `color`, `contrast-color`, `precise-text-alignment`, `form-factor-adaptation`
- **What it changed**: On the cabinet, `Press SPACE to jump` sits in the play area below the potato, off the grass, in `--scene-text` so it stays readable on the dark glass ("Maintain 4.5:1 for normal text"). Small screens keep the grass prompt. Both layouts hide the prompt after the first flap. The prompt keeps the existing `clamp()` size and the weight already on the page ("combine viewport-relative and font-relative units in `clamp()`"). `text-box: trim-both cap alphabetic` stays on the label. Small-screen grass padding still uses the safe-area inset.
- **Would I have done this anyway?**: yes for the placement and hide-after-flap behaviour. Contrast of the cabinet prompt on the dark play area came from the color guide.
- **Verdict**: helped

### 2026-12-19: Match Flappy Potato prompt weight and shrink the hitbox

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `readable UI typography` → `accessibility`, `typography`, `responsive-design`, `improve-text-layout-and-legibility`, `css`, `visually-stable-mixed-fonts`, `respect-os-text-scale`, `equal-width-text-lines`, `visually-stable-font-fallbacks`, `css-layout`; `accessible color contrast` → `accessibility`, `color`, `contrast-color`, `switch`, `visual-effects`, `adapt-scrollbar-to-contrast-preferences`, `browser-ui-theming`, `highlight-text-ranges`, `brand-consistent-forms`, `dark-mode`; `mixed font weights` → `visually-stable-mixed-fonts`, `performance`, `equal-width-text-lines`, `visually-stable-font-fallbacks`, `typography`, `precise-text-alignment`, `respect-os-text-scale`, `optimize-preload-priority`, `responsive-design`, `fluid-scaling`
- **Retrieved**: `typography`, `color`, `visually-stable-mixed-fonts`
- **What it changed**: The grass prompt is back to VT323 at weight 400, matching the start / intro / win / fail copy. The extra bold stroke is gone. Type still uses `clamp()` with `rem` bounds ("combine viewport-relative and font-relative units in `clamp()`"). Body `font-size-adjust: from-font` stays in place ("MANDATORY: Use the `from-font` keyword"). The potato rectangle hitbox is inset further so it sits inside the sprite. Show hitbox still draws that box with the light stroke ("Maintain a minimum contrast ratio of 3:1 for user interface component boundaries and states").
- **Would I have done this anyway?**: yes for matching weight and shrinking the box. Clamp sizing and overlay contrast were already in place from the guides.
- **Verdict**: neutral

### 2026-12-19: Fit Flappy Potato hitbox, size, and jump prompt weight

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `bold text weight` → `performance`, `equal-width-text-lines`, `respect-os-text-scale`, `typography`, `visually-stable-mixed-fonts`, `color`, `improve-text-layout-and-legibility`, `visually-stable-font-fallbacks`, `form-factor-adaptation`, `accessibility`; `readable UI typography` → `accessibility`, `typography`, `responsive-design`, `improve-text-layout-and-legibility`, `css`, `visually-stable-mixed-fonts`, `respect-os-text-scale`, `equal-width-text-lines`, `visually-stable-font-fallbacks`, `css-layout`; `accessible color contrast` → `accessibility`, `color`, `contrast-color`, `switch`, `visual-effects`, `adapt-scrollbar-to-contrast-preferences`, `browser-ui-theming`, `highlight-text-ranges`, `brand-consistent-forms`, `dark-mode`; `canvas accessibility` → `expose-canvas-content-to-browser-features`, `interactive-content-in-3d-scenes`, `apply-webgl-shaders`, `export-html-media-from-canvas`, `accessibility`, `large-scene-rendering`, `2d-panning`, `respect-os-text-scale`, `rating`, `spatial-navigation`
- **Retrieved**: `typography`, `color`, `accessibility`, `visually-stable-mixed-fonts`. `expose-canvas-content-to-browser-features` was not retrieved: the earlier canvas-html gate still applies.
- **What it changed**: The grass prompt now uses `clamp()` with `rem` bounds and a heavier VT323 stroke so it reads closer to the other screen copy ("combine viewport-relative and font-relative units in `clamp()`", "keep the maximum no more than 2.5 times the minimum"). Body already had `font-size-adjust: from-font` ("MANDATORY: Use the `from-font` keyword"). The potato sprite is smaller against the pipe gap. The old circle sat on the front tip, so the hitbox is now a rectangle around the sprite, inset at the corners, and it rotates with the potato. Show hitbox draws that same rectangle with the existing light stroke ("Maintain a minimum contrast ratio of 3:1 for user interface component boundaries and states").
- **Would I have done this anyway?**: partially. Shrinking the potato, replacing the circle, and bolding the prompt were the request. Clamp sizing, from-font, and overlay contrast came from the guides.
- **Verdict**: helped

### 2026-12-19: Align Flappy Potato jump prompt with the grass

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `accessible color contrast` → `accessibility`, `color`, `contrast-color`, `switch`, `visual-effects`, `adapt-scrollbar-to-contrast-preferences`, `browser-ui-theming`, `highlight-text-ranges`, `brand-consistent-forms`, `dark-mode`; `precise text alignment` → `precise-text-alignment`, `visually-stable-font-fallbacks`, `form-factor-adaptation`, `equal-width-text-lines`, `css-layout`, `improve-text-layout-and-legibility`, `single-line-overflow`, `typography`, `visually-stable-mixed-fonts`, `respect-os-text-scale`; `adapt UI form factor` → `form-factor-adaptation`, `usage-aware-component-variations`, `responsive-design`, `card`, `forms`, `sortable-table`, `navbar`, `rich-media-picker`, `agentic-forms`, `persistent-top-layer-ui`; `readable text color` → `contrast-color`, `visually-stable-mixed-fonts`, `branded-select-styling`, `color`, `visual-effects`, `improve-text-layout-and-legibility`, `visually-stable-font-fallbacks`, `highlight-text-ranges`, `custom-text-decorations`, `accessibility`; `theme color schemes` → `component-specific-light-dark-theme`, `dark-mode`, `dark-mode-toggle`, `color`, `browser-ui-theming`, `brand-consistent-forms`, `selector-atrule-combinations`, `contrast-color`, `accessibility`, `skeleton`
- **Retrieved**: `color`, `contrast-color`, `precise-text-alignment`, `form-factor-adaptation`, `accessibility`, `typography`
- **What it changed**: The jump prompt now sits in the grass band and is centered with `text-box: trim-both cap alphabetic` ("MANDATORY: Apply `text-box-trim: trim-both`"). Small screens show only `Press ANYWHERE to jump`; the cabinet shows `Press SPACE to jump` until the first flap. Grass is now an opaque theme fill, and the prompt uses a hard-coded dark ink with `contrast-color(var(--flappy-grass))` where supported ("Set the `color` property using the `contrast-color()` function, passing the background color"). That pair meets 4.5:1 on Cherry, Bubble, and Lagoon ("Maintain 4.5:1 for normal text"). The grass lip uses the same ink because the old accent line fell below 3:1 on the brighter grass. Small-screen prompt padding includes `env(safe-area-inset-bottom)` ("pad fixed and edge-anchored UI by the safe-area insets"). Forced Colors sets the prompt to `CanvasText`. Type stays in `rem`.
- **Would I have done this anyway?**: partially. Moving the prompt onto the grass, dropping the duplicate small-screen line, and splitting ANYWHERE vs SPACE was the request. Contrast-color, text-box trim, safe-area padding, and the 4.5:1 check came from the guides.
- **Verdict**: helped

### 2026-12-19: Keep Flappy Potato CRT scanlines and potato wing art

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `canvas image rendering` → `export-html-media-from-canvas`, `expose-canvas-content-to-browser-features`, `large-scene-rendering`, `interactive-content-in-3d-scenes`, `apply-webgl-shaders`, `efficient-background-processing`, `consistent-cross-document-transitions`, `performance`, `html`, `skeleton`; `css overlay scanlines` → `animate-to-from-top-layer`, `motion`, `visual-effects`, `contrast-color`, `teaser`, `visually-texture-content`, `css-layout`, `accessibility`, `interactive-content-reveal`, `persistent-toast-notifications`; `pixelated image scaling` → `respect-os-text-scale`, `fluid-scaling`, `html`, `individual-transform-properties`, `complex-shapes`, `performance`, `resolution-optimized-pseudo-elements`, `accessibility`, `equal-width-text-lines`, `typography`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`; `canvas accessibility` → `expose-canvas-content-to-browser-features`, `interactive-content-in-3d-scenes`, `apply-webgl-shaders`, `export-html-media-from-canvas`, `accessibility`, `large-scene-rendering`, `2d-panning`, `respect-os-text-scale`, `rating`, `spatial-navigation`; `toolbar form controls` → `toolbar`, `form-factor-adaptation`, `forms`, `agentic-forms`, `browser-ui-theming`, `app-menus`, `switch`, `scroll-target-on-load`, `form-fields-automatically-fit-contents`, `brand-consistent-forms`; `transparent canvas background` → `shaped-cutouts`, `progress-ring`, `expose-canvas-content-to-browser-features`, `efficient-background-processing`, `visual-effects`, `apply-webgl-shaders`, `export-html-media-from-canvas`, `interactive-content-in-3d-scenes`, `navigation-drawer`, `spinner`; `crisp pixel image` → `icons`, `apply-webgl-shaders`, `accessibility`, `export-html-media-from-canvas`, `expose-canvas-content-to-browser-features`, `deliver-optimized-decorative-images`, `interactive-content-in-3d-scenes`, `complex-shapes`, `precise-text-alignment`, `resolution-optimized-pseudo-elements`; `pointer events overlay` → `drag`, `interactive-content-reveal`, `drag-and-drop`, `card`, `menu`, `accessibility`, `animate-to-from-top-layer`, `scoped-component-transitions`, `motion`, `persistent-toast-notifications`; `preload image assets` → `optimize-preload-priority`, `performance`, `deliver-optimized-decorative-images`, `html`, `lazy-load-video-and-audio`, `optimize-image-priority`, `consistent-cross-document-transitions`, `secure-external-subresources`, `resolution-optimized-pseudo-elements`, `icons`
- **Retrieved**: `visual-effects`, `motion`, `accessibility`, `toolbar`, `form-factor-adaptation`, `efficient-background-processing`, `color`, `deliver-optimized-decorative-images`. `expose-canvas-content-to-browser-features` was not retrieved: the earlier canvas-html gate still applies.
- **What it changed**: The play canvas no longer paints an opaque fill, so the glass well's existing `repeating-linear-gradient` scanlines stay visible during play, matching start / win / fail. Those stripes stay a CSS background pattern ("Many patterns can be created via CSS gradients + hard stops"). The potato is drawn from the two wing frames with smoothing off. Reduced motion keeps the potato upright and on the wings-down frame, and still drops hover bob. Pause remains the existing switch ("needs a visible control to pause, stop, or hide it"). Show hitbox stays a toolbar toggle with `aria-pressed` and a stable label. The hitbox overlay keeps the light stroke on the dark play area ("Maintain a minimum contrast ratio of 3:1 for user interface component boundaries and states"). `deliver-optimized-decorative-images` did not apply: the potato is a canvas sprite, not a CSS background.
- **Would I have done this anyway?**: partially. Transparent play canvas, the wing frames, and keeping Show hitbox were the request. Reduced-motion wing/tilt handling, toolbar toggle semantics, and overlay contrast came from the guides.
- **Verdict**: helped

### 2026-12-19: Include Flappy Potato pipe lips in the hitbox

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `toolbar form controls` → `toolbar`, `form-factor-adaptation`, `forms`, `agentic-forms`, `browser-ui-theming`, `app-menus`, `switch`, `scroll-target-on-load`, `form-fields-automatically-fit-contents`, `brand-consistent-forms`; `accessible color contrast` → `accessibility`, `color`, `contrast-color`, `switch`, `visual-effects`, `adapt-scrollbar-to-contrast-preferences`, `browser-ui-theming`, `highlight-text-ranges`, `brand-consistent-forms`, `dark-mode`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`
- **Retrieved**: `toolbar`, `form-factor-adaptation`, `color`, `motion`, `accessibility`
- **What it changed**: Pipe collision now includes the wider lip at each gap end, and a pipe counts as passed only after the potato clears that lip. Show hitbox is back on the toolbar as a toggle with `aria-pressed` and a stable label, so later pipe and potato assets can be checked against the same overlay. The overlay uses a light stroke on the dark play area ("Maintain a minimum contrast ratio of 3:1 for user interface component boundaries and states"). Pause is still the existing switch.
- **Would I have done this anyway?**: partially. Including the pipe lips and keeping the hitbox toggle was the request. The toggle semantics and overlay contrast came from the guides.
- **Verdict**: helped

### 2026-12-19: Lock Flappy Potato to a tight hitbox

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `toolbar form controls` → `toolbar`, `form-factor-adaptation`, `forms`, `agentic-forms`, `browser-ui-theming`, `app-menus`, `switch`, `scroll-target-on-load`, `form-fields-automatically-fit-contents`, `brand-consistent-forms`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`
- **Retrieved**: `toolbar`, `form-factor-adaptation`, `motion`
- **What it changed**: Tight/Soft and Show hitbox left the toolbar, so the leftover bar only has layout and screen. Settled hitbox controls were removed from the tree rather than left as dead buttons. Layout stays an exclusive `aria-pressed` set. Pause is still the existing switch. Reduced motion still keeps the potato upright.
- **Would I have done this anyway?**: partially. Locking Tight and dropping the debug knobs was the request. Removing settled controls from the toolbar and keeping pause/reduced-motion behaviour came from the guides.
- **Verdict**: helped

### 2026-12-19: Tighten Flappy Potato gap and vary its height

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `canvas game loop` → `interactive-content-in-3d-scenes`, `large-scene-rendering`, `expose-canvas-content-to-browser-features`, `apply-webgl-shaders`, `export-html-media-from-canvas`, `efficient-background-processing`, `cpp-on-the-web`, `data-parallel-computation`, `js`, `break-up-long-tasks`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`; `accessible color contrast` → `accessibility`, `color`, `contrast-color`, `switch`, `visual-effects`, `adapt-scrollbar-to-contrast-preferences`, `browser-ui-theming`, `highlight-text-ranges`, `brand-consistent-forms`, `dark-mode`
- **Retrieved**: `motion`, `color`, `accessibility`. `expose-canvas-content-to-browser-features` was not retrieved: the earlier canvas-html gate still applies.
- **What it changed**: The pipe opening is tighter, and each pipe set picks a new gap height so a restart does not repeat the last run. The hitbox overlay stays on by default while Tight vs Soft is still open, with the same light stroke against the dark play area. Pause is still the existing switch. Reduced motion still keeps the potato upright.
- **Would I have done this anyway?**: yes for the gap size and height change. Pause, reduced motion, and the hitbox overlay contrast were already in place from the guides.
- **Verdict**: neutral

### 2026-12-19: Show Flappy Potato hitbox while settling Tight vs Soft

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `toolbar form controls` → `toolbar`, `form-factor-adaptation`, `forms`, `agentic-forms`, `browser-ui-theming`, `app-menus`, `switch`, `scroll-target-on-load`, `form-fields-automatically-fit-contents`, `brand-consistent-forms`; `accessible color contrast` → `accessibility`, `color`, `contrast-color`, `switch`, `visual-effects`, `adapt-scrollbar-to-contrast-preferences`, `browser-ui-theming`, `highlight-text-ranges`, `brand-consistent-forms`, `dark-mode`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`; `canvas accessibility` → `expose-canvas-content-to-browser-features`, `interactive-content-in-3d-scenes`, `apply-webgl-shaders`, `export-html-media-from-canvas`, `accessibility`, `large-scene-rendering`, `2d-panning`, `respect-os-text-scale`, `rating`, `spatial-navigation`
- **Retrieved**: `toolbar`, `form-factor-adaptation`, `color`, `motion`, `accessibility`. `expose-canvas-content-to-browser-features` was not retrieved: the earlier canvas-html gate still applies.
- **What it changed**: Settled gap, ramp, hover, pass, and look left the toolbar. Tight/Soft stay an exclusive `aria-pressed` set. Show hitbox is a toggle with `aria-pressed`, default on, and does not change its label. The overlay uses a light stroke and fill against the dark play area so the collision circle and pipe boxes meet non-text contrast ("Maintain a minimum contrast ratio of 3:1 for user interface component boundaries and states"). The dashed outline marks the drawn potato, not the hitbox. Pixel potato still tilts with speed, and reduced motion keeps it upright. Pause remains the existing switch.
- **Would I have done this anyway?**: partially. Showing the hitbox so Tight vs Soft can be judged was the request. The toggle semantics, contrast of the overlay, and reduced-motion tilt came from the guides.
- **Verdict**: helped

### 2026-12-19: Settle Flappy Potato feel, speed, ceiling, and pipe count

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `toolbar form controls` → `toolbar`, `form-factor-adaptation`, `forms`, `agentic-forms`, `browser-ui-theming`, `app-menus`, `switch`, `scroll-target-on-load`, `form-fields-automatically-fit-contents`, `brand-consistent-forms`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`; `canvas game loop` → `interactive-content-in-3d-scenes`, `large-scene-rendering`, `expose-canvas-content-to-browser-features`, `apply-webgl-shaders`, `export-html-media-from-canvas`, `efficient-background-processing`, `cpp-on-the-web`, `data-parallel-computation`, `js`, `break-up-long-tasks`
- **Retrieved**: `toolbar`, `form-factor-adaptation`, `motion`, `accessibility`. `expose-canvas-content-to-browser-features` was not retrieved: the earlier canvas-html gate still applies, and this change did not need that API.
- **What it changed**: Settled Feel, Speed, and Ceiling left the toolbar, so the remaining exclusive and toggle buttons still use `aria-pressed` and stay grouped. Pause is still the existing play/pause switch ("needs a visible control to pause, stop, or hide it"). Reduced motion still drops potato rotation and hover bob. The fifth pipe set is the last one spawned; passing it ends the level. Wider pipes are a playfield size change, not a new control.
- **Would I have done this anyway?**: partially. Locking Float, Slow, ceiling loss, wider pipes, and a five-set cap was the request. Keeping the remaining toolbar semantics and the pause/reduced-motion behaviour came from the guides.
- **Verdict**: helped

### 2026-12-19: Slim the Flappy Potato prototype toolbar

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `toolbar form controls` → `toolbar`, `form-factor-adaptation`, `forms`, `agentic-forms`, `browser-ui-theming`, `app-menus`, `switch`, `scroll-target-on-load`, `form-fields-automatically-fit-contents`, `brand-consistent-forms`; `touch target size` → `accessibility`, `form-factor-adaptation`, `drag`, `swipe-to-remove`, `css`, `swipe-to-reveal`, `tabs`, `context-menu`, `interactive-content-reveal`, `2d-panning`; `custom select dropdown` → `animated-select-picker`, `rich-media-picker`, `branded-select-styling`, `custom-select-picker-layouts`, `select-menu-interaction`, `viewport-aware-dropdowns`, `browser-ui-theming`, `forms`, `menu`, `card`
- **Retrieved**: `toolbar`, `form-factor-adaptation`, `accessibility`, `branded-select-styling`
- **What it changed**: The leftover bar stays a `role="toolbar"` with grouped layout, screen, and Flappy rule controls. Snake, the minigame picker, and Circle Drawer tools are gone, so the bar only acts on this prototype. Screen stays a native `<select>` with `appearance: base-select` already on the bar ("the `<select>` element degrades gracefully to a standard operating system dropdown"). Toggle and exclusive Flappy buttons keep `aria-pressed`. Targets stay at least 24×24, and 44×44 on a coarse pointer. The bar still wraps rather than shrinking controls ("let nav bars and toolbars that are already rows wrap").
- **Would I have done this anyway?**: partially. Dropping Snake and the minigame picker was the request. Keeping toolbar groups, `aria-pressed`, native select, and wrap came from the guides.
- **Verdict**: helped

### 2026-12-19: Playable Flappy Potato rules prototype

- **Context**: [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10), branch `prototype/flappy-potato-rules`
- **Queries**: `canvas game loop` → `interactive-content-in-3d-scenes`, `large-scene-rendering`, `expose-canvas-content-to-browser-features`, `apply-webgl-shaders`, `export-html-media-from-canvas`, `efficient-background-processing`, `cpp-on-the-web`, `data-parallel-computation`, `js`, `break-up-long-tasks`; `tap pointer events` → `drag`, `menu`, `drag-and-drop`, `natural-interactions`, `navigation-drawer`, `interactive-content-reveal`, `accessibility`, `card`, `form-factor-adaptation`, `stack-drill-down`; `touch action scroll` → `2d-panning`, `natural-interactions`, `swipe-to-reveal`, `swipe-to-remove`, `accessibility`, `form-factor-adaptation`, `custom-button-actions`, `pull-to-reveal`, `drag`, `tabs`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`; `keyboard game controls` → `accessibility`, `2d-panning`, `form-factor-adaptation`, `drag-and-drop`, `switch`, `natural-interactions`, `drag`, `menu`, `forms`, `spatial-navigation`; `canvas accessibility` → `expose-canvas-content-to-browser-features`, `interactive-content-in-3d-scenes`, `apply-webgl-shaders`, `export-html-media-from-canvas`, `accessibility`, `large-scene-rendering`, `2d-panning`, `respect-os-text-scale`, `rating`, `spatial-navigation`; `prevent page scroll` → `prevent-page-scroll-under-modal-dialog`, `2d-panning`, `stack-drill-down`, `scrollspy`, `scroll-progress-indicator`, `css-layout`, `parallax-scroll-effects`, `scroll-position-aware-elements`, `swipe-to-reveal`, `shrinking-header-on-scroll`; `touch-action none` → `accessibility`, `2d-panning`, `drag`, `swipe-to-reveal`, `drag-and-drop`, `skeleton`, `animate-element-entry-exit`, `forms`, `interactive-content-reveal`, `html`. `prevent page scroll` first failed with a missing npx binary, then succeeded on retry.
- **Retrieved**: `efficient-background-processing`, `accessibility`, `form-factor-adaptation`, `natural-interactions`, `motion`. `expose-canvas-content-to-browser-features` was gated: it covers volatile `canvas-html`, and the command refused to retrieve it without `set-allow-volatile-features`.
- **What it changed**: The play canvas is `display: block` with `role="img"` and a live accessible name for pipes passed. Tap-to-jump uses `touch-action: manipulation`, not `none`, because "Reserve `none` for elements where no native touch behavior makes sense, such as a drawing canvas." Space still `preventDefault`s so the page does not scroll. The pause menu stays the existing control. Reduced motion drops potato rotation, hover bob, and the jump/clear brightness flash, and shortens the clear hold ("Use `@media (prefers-reduced-motion: reduce)` when the reduced-motion strategy is to change animation parameters"). Pipe scoring is announced in a polite live region, not every frame ("Debounce frequently-changing regions"). `content-visibility` pause was not applied: the play area stays on screen. `canvas-html` was not used.
- **Would I have done this anyway?**: partially. A canvas loop, Space/tap jump, and pause freeze were the request. `touch-action: manipulation`, reduced-motion cuts, and not announcing every frame came from the guides.
- **Verdict**: helped

### 2026-12-19: Match screen chrome column spacing

- **Context**: [Combined prototype shell](https://github.com/dshijakovskiTDL/game-dev-lab/issues/17), branch `prototype/games-shell`
- **Queries**: `align stacked text` → `precise-text-alignment`, `responsive-table`, `size-aware-styling`, `css-layout`, `card`, `overflow-clipping-control`, `improve-text-layout-and-legibility`, `menu`, `equal-width-text-lines`, `visually-stable-font-fallbacks`; `precise text alignment` → `precise-text-alignment`, `visually-stable-font-fallbacks`, `form-factor-adaptation`, `equal-width-text-lines`, `css-layout`, `improve-text-layout-and-legibility`, `single-line-overflow`, `typography`, `visually-stable-mixed-fonts`, `respect-os-text-scale`.
- **Retrieved**: `precise-text-alignment`, `css-layout`, `typography`
- **What it changed**: The progress row now uses the same `1lh` line box as the minigame name, and the bar is centered in that row. The middle column then matches the left column height, so the HUD's existing `align-items: center` lines Junior up with the level number and the bar with the minigame name. The gap was already the same `0.35cqi`. `text-box` trim was not applied: the left labels keep their normal line boxes, and trimming only the rank would change that shared spacing ("DO NOT apply to every element. Use it only where precision alignment is a requirement."). Line height stays unitless.
- **Would I have done this anyway?**: partially. Matching the two chrome columns was the request. Leaving the text untrimmed and matching the line box rather than inventing a new gap came from the guides.
- **Verdict**: helped

### 2026-12-19: 3D cabinet rim and lighter coin slots

- **Context**: [Combined prototype shell](https://github.com/dshijakovskiTDL/game-dev-lab/issues/17), branch `prototype/games-shell`
- **Queries**: `css visual effects` → `visual-effects`, `css`, `parallax-scroll-effects`, `scroll-entry-exit-effects`, `carousel-slide-effects`, `dynamic-sibling-styling`, `overflow-clipping-control`, `scroll-completion-effects`, `interactive-content-reveal`, `precise-text-alignment`; `accessible color contrast` → `accessibility`, `color`, `contrast-color`, `switch`, `visual-effects`, `adapt-scrollbar-to-contrast-preferences`, `browser-ui-theming`, `highlight-text-ranges`, `brand-consistent-forms`, `dark-mode`; `generated content accessibility` → `accessibility`, `accessible-generated-content`, `css`, `respect-os-text-scale`, `language-model`, `expose-canvas-content-to-browser-features`, `browser-ui-theming`, `scrollspy`, `carousel-snap-highlights`, `breadcrumbs`.
- **Retrieved**: `visual-effects`, `color`, `accessible-generated-content`, `css`
- **What it changed**: The cabinet shell now has a molded rim from layered inset highlights, a darker bottom lip, and a decorative `::after` bevel. That follows "Layer multiple shadows for realistic soft depth effects." The rim overlay uses empty `content` and `pointer-events: none`, so it stays presentational. Forced Colors hides the rim overlay and keeps the existing `CanvasText` border, because "Don't rely on `background-image`, `box-shadow`, or `border-image` to convey borders". Cherry and Bubble coin-slot plates now start at `--shell-top` instead of the darker well colors. Yellow coin and arrow contrast stays above 3:1 on those lighter stops ("at least ... 3:1 for icons"). The bottom lip uses `color-mix(in oklab, ...)`.
- **Would I have done this anyway?**: partially. A 3D shell border and lighter red/blue slots were the request. Layered shadows, oklab mixing, decorative empty generated content, Forced Colors fallback, and the 3:1 icon check came from the guides.
- **Verdict**: helped

### 2026-12-19: Center the themed coin slot

- **Context**: [Combined prototype shell](https://github.com/dshijakovskiTDL/game-dev-lab/issues/17), branch `prototype/games-shell`
- **Queries**: `center element horizontally` → `dynamic-sibling-styling`, `precise-text-alignment`, `swipe-to-reveal`, `carousel`, `carousel-slide-effects`, `natural-interactions`, `content-first-noise-reduction`, `form-factor-adaptation`, `carousel-snap-highlights`, `swipe-to-remove` (weak; rephrased); `css layout centering` → `dynamic-sibling-styling`, `precise-text-alignment`, `css-layout`, `content-based-styling`, `improve-text-layout-and-legibility`, `individual-transform-properties`, `form-factor-adaptation`, `css`, `calculate-with-intrinsic-sizes`, `size-aware-styling`; `accessible color contrast` → `accessibility`, `color`, `contrast-color`, `switch`, `visual-effects`, `adapt-scrollbar-to-contrast-preferences`, `browser-ui-theming`, `highlight-text-ranges`, `brand-consistent-forms`, `dark-mode`; `decorative icon contrast` → `icons`, `visual-effects`, `color`, `deliver-optimized-decorative-images`, `form-factor-adaptation`, `shaped-cutouts`, `resolution-optimized-pseudo-elements`, `accessibility`, `accessible-generated-content`, `copy-button`.
- **Retrieved**: `css-layout`, `color`, `visual-effects`, `icons`, `css`
- **What it changed**: The coin slot is centered in the right shell with logical insets and a 50% inline translate. The plate and slit now use the cabinet theme tokens (`--shell-mid`, `--well`, `--speaker`) instead of brass. Only the arrow and coin stay yellow. Those icons keep at least 3:1 against the themed plate ("Maintain 4.5:1 for normal text and 3:1 for large text ... or icons"). Plate gradients use `in oklab`. Forced Colors still falls back to `CanvasText` borders because gradients disappear there ("Don't rely on `background-image`, `box-shadow`, or `border-image` to convey borders").
- **Would I have done this anyway?**: partially. Centering the slot and theming the plate were the request. Token reuse, 3:1 icon contrast, oklab gradients, and Forced Colors fallbacks came from the guides.
- **Verdict**: helped

### 2026-12-19: Smaller cabinet start copy and a coin slot

- **Context**: [Combined prototype shell](https://github.com/dshijakovskiTDL/game-dev-lab/issues/17), branch `prototype/games-shell`
- **Queries**: `readable text size` → `visually-stable-mixed-fonts`, `visually-stable-font-fallbacks`, `respect-os-text-scale`, `contrast-color`, `improve-text-layout-and-legibility`, `typography`, `fluid-scaling`, `form-factor-adaptation`, `responsive-design`, `responsive-table`; `decorative svg icon` → `icons`, `accessibility`, `shaped-cutouts`, `accessible-generated-content`, `swipe-to-remove`, `deliver-optimized-decorative-images`, `html`, `checkbox`, `complex-shapes`, `resolution-optimized-pseudo-elements`; `responsive container layout` → `responsive-design`, `css-layout`, `form-factor-adaptation`, `respect-os-text-scale`, `responsive-table`, `size-aware-styling`, `css`, `content-based-styling`, `fluid-scaling`, `forms`; `css visual effects` → `visual-effects`, `css`, `parallax-scroll-effects`, `scroll-entry-exit-effects`, `carousel-slide-effects`, `dynamic-sibling-styling`, `overflow-clipping-control`, `scroll-completion-effects`, `interactive-content-reveal`, `precise-text-alignment`.
- **Retrieved**: `typography`, `respect-os-text-scale`, `fluid-scaling`, `icons`, `accessibility`, `html`, `accessible-generated-content`, `css-layout`, `responsive-design`, `form-factor-adaptation`, `visual-effects`
- **What it changed**: Cabinet start copy is a little smaller, still in `clamp()` with rem bounds whose max stays under 2.5× the min ("the maximum size must not be more than 2.5 times the minimum size"). Small-layout start sizes are unchanged. The coin slot is decorative cabinet chrome: the wrapper and inline SVG are `aria-hidden="true"` ("Mark decorative SVGs with `aria-hidden="true"`"). Inline SVG was used because the coin and arrow need custom drawing, not a CSS mask ("Do you need to reach inside the icon beyond color?"). The brass plate uses layered shadows and an `in oklab` gradient ("Layer multiple shadows for realistic soft depth effects."). Gold on the shell stays above 3:1. Forced Colors paints the slot `CanvasText`. The slot is not a control, so the 24px target rule does not apply.
- **Would I have done this anyway?**: partially. Smaller start type and a side coin slot were the request. The clamp ratio, decorative SVG hiding, layered shadows, and Forced Colors treatment came from the guides.
- **Verdict**: helped

### 2026-12-19: Font split and screen-only pause overlay

- **Context**: [Combined prototype shell](https://github.com/dshijakovskiTDL/game-dev-lab/issues/17), branch `prototype/games-shell`
- **Queries**: `modal dialog backdrop` → `light-dismiss-a-dialog`, `prevent-page-scroll-under-modal-dialog`, `navigation-drawer`, `dialog`, `platform-controls-dismiss-dialog`, `animate-to-from-top-layer`, `html`, `declarative-dialog-popover-control`, `persistent-top-layer-ui`, `accessibility`; `web font typography` → `typography`, `respect-os-text-scale`, `accessibility`, `visually-stable-mixed-fonts`, `forms`, `visually-stable-font-fallbacks`, `css`, `responsive-design`, `equal-width-text-lines`, `performance`; `clip modal backdrop` → `light-dismiss-a-dialog`, `navigation-drawer`, `prevent-page-scroll-under-modal-dialog`, `animate-to-from-top-layer`, `overflow-clipping-control`, `teaser`, `dialog`, `persistent-top-layer-ui`, `platform-controls-dismiss-dialog`, `complex-shapes`.
- **Retrieved**: `dialog`, `html`, `accessibility`, `prevent-page-scroll-under-modal-dialog`, `visually-stable-mixed-fonts`, `typography`, `visually-stable-font-fallbacks`, `overflow-clipping-control`, `css`
- **What it changed**: The pause menu stays a native modal opened with `showModal()` ("Use the native `<dialog>` element"). `::backdrop` stays in place for modal scroll containment, with `overflow: hidden` and `overscroll-behavior: contain` ("::backdrop is not a scroll container by default, so it would ignore overscroll-behavior"). The visible dim moved onto the screen-sized dialog, because a modal backdrop covers the viewport. `overflow: clip` was not used on the backdrop ("DO NOT use `overflow: clip` or `overflow: visible` on `dialog::backdrop` or `dialog`"). No extra `inert` toggling was added ("DON'T add `role="dialog"`, `aria-modal`, a focus trap, `inert` toggling or an `Esc` handler"). Body still uses `font-size-adjust: from-font` for the Rubik/VT323 split. Title size stays in `clamp()` with rem bounds. The prototype bar went back to its original px sans sizes because that was the settled outside chrome.
- **Would I have done this anyway?**: partially. Restoring Rubik on the marquee and keeping the dim on the screen were the request. Keeping the native modal, the backdrop scroll rules, and not adding a second inert layer came from the guides.
- **Verdict**: helped

### 2026-12-19: Pixel font for all game text

- **Context**: [Combined prototype shell](https://github.com/dshijakovskiTDL/game-dev-lab/issues/17), branch `prototype/games-shell`
- **Queries**: `pixel font typography` → `typography`, `respect-os-text-scale`, `forms`, `equal-width-text-lines`, `responsive-design`, `visually-stable-font-fallbacks`, `visually-stable-mixed-fonts`, `accessibility`, `css`, `precise-text-alignment`; `readable text size` → `visually-stable-mixed-fonts`, `visually-stable-font-fallbacks`, `respect-os-text-scale`, `contrast-color`, `improve-text-layout-and-legibility`, `typography`, `fluid-scaling`, `form-factor-adaptation`, `responsive-design`, `responsive-table`; `font fallback loading` → `visually-stable-font-fallbacks`, `performance`, `visually-stable-mixed-fonts`, `respect-os-text-scale`, `secure-external-subresources`, `fluid-scaling`, `skeleton`, `precise-text-alignment`, `consistent-cross-document-transitions`, `equal-width-text-lines`.
- **Retrieved**: `typography`, `visually-stable-font-fallbacks`, `visually-stable-mixed-fonts`, `respect-os-text-scale`
- **What it changed**: GameDevLab, the pause menu, and the prototype bar now use VT323, matching insert coin and the screen copy. A/B letters and d-pad arrows stay on Rubik. VT323 has no bold face, so those surfaces use weight 400 and slightly larger sizes. Body already uses `font-size-adjust: from-font` so a fallback swap stays stable ("Use the `from-font` keyword to let the browser extract the ratio from your primary web font."). Title size stays in `clamp()` with rem bounds.
- **Would I have done this anyway?**: partially. One pixel font everywhere except the cabinet buttons was the request. Keeping rem/`clamp()` sizes and `font-size-adjust` came from the guides.
- **Verdict**: helped

### 2026-12-19: Fixed cabinet size, larger controls, matching pills

- **Context**: [Combined prototype shell](https://github.com/dshijakovskiTDL/game-dev-lab/issues/17), branch `prototype/games-shell`
- **Queries**: `responsive viewport layout` → `responsive-design`, `css-layout`, `respect-os-text-scale`, `navbar`, `form-factor-adaptation`, `responsive-table`, `css`, `typography`, `size-aware-styling`, `fluid-scaling`; `fixed size container` → `fluid-scaling`, `form-factor-adaptation`, `card`, `animate-to-intrinsic-sizes`, `size-aware-styling`, `css-layout`, `responsive-design`, `respect-os-text-scale`, `usage-aware-component-variations`, `calculate-with-intrinsic-sizes`; `touch target size` → `accessibility`, `form-factor-adaptation`, `drag`, `swipe-to-remove`, `css`, `swipe-to-reveal`, `tabs`, `context-menu`, `interactive-content-reveal`, `2d-panning`.
- **Retrieved**: `responsive-design`, `form-factor-adaptation`, `css-layout`, `accessibility`
- **What it changed**: The cabinet now stays at its max size, 713×620, instead of shrinking with `74dvh` / `86dvw`. Auto layout switches to the small screen when the viewport cannot hold that cabinet plus the 16px margin. Portrait small screens still show the rotate prompt. Joystick and A/B grew a little. Play/pause pills and theme pills already shared `4.62cqi × 2.9cqi` and measured 32.94×24. Target-size floors stay at 24px ("Do size interactive elements to have a target of at least 24x24 CSS pixels").
- **Would I have done this anyway?**: partially. A fixed cabinet and a hard switch to the small screen were the request. Keeping 24px targets and checking landscape/portrait came from the guides. The guides prefer fluid scaling; this cabinet is intentionally fixed.
- **Verdict**: helped

### 2026-12-19: Space joystick and A/B away from the speaker

- **Context**: [Combined prototype shell](https://github.com/dshijakovskiTDL/game-dev-lab/issues/17), branch `prototype/games-shell`
- **Queries**: `css grid layout` → `css-layout`, `custom-select-picker-layouts`, `interactions-in-complex-layouts`, `reduce-style-repetition`, `drag-and-drop`, `content-based-styling`, `form-factor-adaptation`, `card`, `responsive-design`, `navigation-drawer`; `align items center` → `precise-text-alignment`, `css-layout`, `dynamic-sibling-styling`, `menu`, `drag-and-drop`, `scroll-snap-state-sync`, `card`, `context-menu`, `carousel-snap-highlights`, `custom-select-picker-layouts`.
- **Retrieved**: `css-layout`
- **What it changed**: The control panel now matches the screen width. The same `1fr auto 1fr` grid centers the joystick in the pocket between the screen's left edge and the speaker, and the A/B cluster in the pocket between the speaker and the screen's right edge. Control sizes stay on the previous panel scale so widening the row only changes spacing ("Don't confuse `justify-items`/`align-items` (aligns item content _within its track_) with `justify-content`/`align-content` (aligns the grid tracks _within the container_).").
- **Would I have done this anyway?**: partially. Spreading the controls into those pockets was the request. Keeping the grid tracks and centering each control in its pocket came from the layout guide.
- **Verdict**: helped

### 2026-12-19: Center the cabinet speaker in the control panel

- **Context**: [Combined prototype shell](https://github.com/dshijakovskiTDL/game-dev-lab/issues/17), branch `prototype/games-shell`
- **Queries**: `css grid layout` → `css-layout`, `custom-select-picker-layouts`, `interactions-in-complex-layouts`, `reduce-style-repetition`, `drag-and-drop`, `content-based-styling`, `form-factor-adaptation`, `card`, `responsive-design`, `navigation-drawer`; `align flex items` → `css-layout`, `precise-text-alignment`, `drag-and-drop`, `form-factor-adaptation`, `menu`, `single-line-overflow`, `natural-interactions`, `equal-width-text-lines`, `scroll-snap-state-sync`, `card`; `container query layout` → `size-aware-styling`, `form-factor-adaptation`, `css-layout`, `fluid-scaling`, `usage-aware-component-variations`, `responsive-design`, `content-based-styling`, `state-aware-sticky-headers`, `card`, `styling-web-components`.
- **Retrieved**: `css-layout`, `form-factor-adaptation`
- **What it changed**: The control panel is a three-column grid, `1fr auto 1fr`, with the joystick, speaker, and A/B cluster each centered in its track. That puts the speaker on the cabinet midline and spaces the three groups evenly, which flex `space-between` could not do because the joystick and A/B cluster have different widths ("Apply the content-first vs layout-first mental model: flexbox when items dictate flow, grid when you define the skeleton first.").
- **Would I have done this anyway?**: partially. Centering the speaker was the request. Choosing grid over another flex distribution came from the layout guide.
- **Verdict**: helped

### 2026-12-19: Combined prototype shell toolbar

- **Context**: [Combined prototype shell](https://github.com/dshijakovskiTDL/game-dev-lab/issues/17)
- **Queries**: `toolbar form controls` → `toolbar`, `form-factor-adaptation`, `forms`, `agentic-forms`, `browser-ui-theming`, `app-menus`, `switch`, `scroll-target-on-load`, `form-fields-automatically-fit-contents`, `brand-consistent-forms`; `custom select dropdown` → `animated-select-picker`, `rich-media-picker`, `branded-select-styling`, `custom-select-picker-layouts`, `select-menu-interaction`, `viewport-aware-dropdowns`, `browser-ui-theming`, `forms`, `menu`, `card`; `modal dialog` → `dialog`, `light-dismiss-a-dialog`, `platform-controls-dismiss-dialog`, `prevent-page-scroll-under-modal-dialog`, `declarative-dialog-popover-control`, `accessibility`, `html`, `persistent-top-layer-ui`, `navigation-drawer`, `css-layout`; `keyboard accessibility` → `accessibility`, `2d-panning`, `ime-safe-enter-submit`, `faster-spa-view-transitions`, `menu`, `position-aware-tooltips`, `app-menus`, `drag`, `scrollspy`, `forms`; `drag movable panel` → `drag`, `drag-and-drop`, `navigation-drawer`, `dialog`, `swipe-to-reveal`, `interactions-in-complex-layouts`, `move-dom-element-without-losing-state`, `stack-drill-down`, `viewport-aware-dropdowns`, `2d-panning`.
- **Retrieved**: `toolbar`, `branded-select-styling`, `browser-ui-theming`, `dialog`, `drag`, `accessibility`, `form-factor-adaptation`, `forms`, `css-layout`, `html`
- **What it changed**: The leftover bar is a real `role="toolbar"` with grouped layout, minigame, and screen controls, a dedicated drag handle, and 24px / 44px coarse targets ("Size each button at least 24×24 CSS px using `min-inline-size`/`min-block-size`"). Circle Drawer actions use `aria-disabled` so they stay reachable ("Disable with `aria-disabled="true"` rather than `disabled`"). Selects keep native pickers with `appearance: base-select` where supported ("the `<select>` element degrades gracefully to a standard operating system dropdown"). Pause stays a native modal `dialog` with `showModal()` ("DON'T add `role="dialog"`, `aria-modal`, a focus trap, `inert` toggling or an `Esc` handler.").
- **Would I have done this anyway?**: partially. A compact hideable bar was the request. Toolbar grouping, `aria-disabled`, branded selects, and leaving pause on the native dialog came from the guides.
- **Verdict**: helped

### 2026-12-19: Intro hint images and countdown margin, final

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `align icon with text` → `precise-text-alignment`, `icons`, `menu`, `accordion`, `copy-button`, `form-factor-adaptation`, `navigation-drawer`, `accessibility`, `swipe-to-remove`, `rich-media-picker`; `css grid spacing gap` → `css-layout`, `equal-width-text-lines`, `custom-select-picker-layouts`, `precise-text-alignment`, `fluid-scaling`, `card`, `typography`, `reduce-style-repetition`, `respect-os-text-scale`, `size-aware-styling`.
- **Retrieved**: `precise-text-alignment`, `css-layout`, `fluid-scaling`
- **What it changed**: Hint images sit between the first larger size and the later smaller size, still in `cqi`/`rem` ("Use container query units (`cqi`, `cqb`, etc.) to set sizes relative to the container's dimensions."). Countdown `margin-block` is a bit smaller than the previous extra space. Hint words keep `text-box: trim-both cap alphabetic` beside the images ("When using Flexbox to align text and icons, the \"ghost space\" often makes the text look slightly off-center."). The intro stack still uses `gap` for the other rows ("Use `gap` (or the `row-gap`/`column-gap` longhand) for spacing between items instead of child margins.").
- **Would I have done this anyway?**: yes. The size and margin nudge were the request. Keeping container units and the trimmed hint text came from the guides.
- **Verdict**: helped

### 2026-12-19: Intro hint size and countdown spacing

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `css grid spacing gap` → `css-layout`, `equal-width-text-lines`, `custom-select-picker-layouts`, `precise-text-alignment`, `fluid-scaling`, `card`, `typography`, `reduce-style-repetition`, `respect-os-text-scale`, `size-aware-styling`; `readable text size` → `visually-stable-mixed-fonts`, `visually-stable-font-fallbacks`, `respect-os-text-scale`, `contrast-color`, `improve-text-layout-and-legibility`, `typography`, `fluid-scaling`, `form-factor-adaptation`, `responsive-design`, `responsive-table`; `align icon with text` → `precise-text-alignment`, `icons`, `menu`, `accordion`, `copy-button`, `form-factor-adaptation`, `navigation-drawer`, `accessibility`, `swipe-to-remove`, `rich-media-picker`.
- **Retrieved**: `css-layout`, `typography`, `fluid-scaling`, `precise-text-alignment`
- **What it changed**: Hint text now uses the same `clamp()` as the goal line, with `rem` bounds ("Prefer `rem` to honor the user's browser font-size preferences"). The key images are smaller than before and sized in `cqi`/`rem`, not in `em` of the larger hint text, with a floor that keeps the pixel letters readable. The countdown gets the same extra `margin-block` above and below, so it sits further from the goal and the hint. The intro stack keeps its existing `gap` for the other rows ("Use `gap` (or the `row-gap`/`column-gap` longhand) for spacing between items instead of child margins."); the countdown margin is the extra block space the request asked for, on top of that gap. Hint words keep `text-box: trim-both cap alphabetic` beside the smaller images.
- **Would I have done this anyway?**: partially. Smaller images, goal-sized hint text, and more space around the countdown were the request. Matching the goal clamp, keeping rem bounds, and leaving the stack gap in place came from the guides.
- **Verdict**: helped

### 2026-12-19: Intro control hints with pixel key images

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `accessible image alt` first exited 137, retry → `accessibility`, `accessible-generated-content`, `html`, `optimize-image-priority`, `form-factor-adaptation`, `shaped-cutouts`, `icons`, `rich-media-picker`, `resolution-optimized-pseudo-elements`, `forms`; `inline icon images` → `icons`, `resolution-optimized-pseudo-elements`, `swipe-to-remove`, `precise-text-alignment`, `accessibility`, `deliver-optimized-decorative-images`, `shaped-cutouts`, `html`, `accordion`, `rating`; `svg image assets` → `icons`, `complex-shapes`, `shaped-cutouts`, `accessibility`, `performance`, `checkbox`, `html`, `lazy-load-video-and-audio`, `secure-external-subresources`, `accessible-generated-content`.
- **Retrieved**: `icons`, `accessibility`, `html`, `precise-text-alignment`
- **What it changed**: The intro hints sit under the countdown. Snake and d-pad art are informative `<img>`s with alt text that names the control ("Do provide informative visual descriptions"), plus `width` and `height` ("DO specify `width` and `height` on all `<img>` tags to preserve aspect ratio and prevent Layout Shifts (CLS)."). The CSS icon engine was not used: these are supplied pixel drawings in a sentence, not themeable UI glyphs ("When the CSS icon system is not the right fit, use inline SVG"). Hint words use `text-box: trim-both cap alphabetic` so they sit with the images ("When using Flexbox to align text and icons, the \"ghost space\" often makes the text look slightly off-center."). Pause now says `Start Over`. A 5th miss stays up for 2 seconds, then the prototype jumps to cutoff.
- **Would I have done this anyway?**: partially. The hint copy, images, placement, Start Over casing, and 2-second cutoff were the request. Named images, reserved size, and trimming the hint text beside the art came from the guides.
- **Verdict**: helped

### 2026-12-19: Larger start copy and wider cutoff line

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `fluid heading typography` first exited 137, retry → `respect-os-text-scale`, `typography`, `fluid-scaling`, `equal-width-text-lines`, `css-layout`, `responsive-design`, `improve-text-layout-and-legibility`, `accessibility`, `form-factor-adaptation`, `css`; `text line length` → `improve-text-layout-and-legibility`, `typography`, `equal-width-text-lines`, `custom-text-decorations`, `precise-text-alignment`, `single-line-overflow`, `teaser`, `respect-os-text-scale`, `skeleton`, `reduce-style-repetition`; `respect OS text scale` → `respect-os-text-scale`, `responsive-design`, `typography`, `fluid-scaling`, `equal-width-text-lines`, `individual-transform-properties`, `natural-interactions`, `visually-stable-font-fallbacks`, `form-factor-adaptation`, `physics-based-easing`.
- **Retrieved**: `typography`, `improve-text-layout-and-legibility`, `fluid-scaling`, `respect-os-text-scale`, `form-factor-adaptation`
- **What it changed**: Start title, hook, and prompt scale with the screen container in `clamp()` using `cqi` and `rem` bounds, with each max no more than 2.5 times its min ("keep the maximum no more than 2.5 times the minimum"). The start hook stays a wrapping paragraph with `text-wrap: pretty`. Small layout uses a slightly smaller start clamp so the larger lockup still fits a short landscape screen and does not collide with the prompt ("Ensure text and controls are never clipped, squished to zero dimensions, or overflowing"). Cutoff drops the 32rem / 80ch cap and uses 96cqi of the screen, because that line is a short heading, not a paragraph ("Cap paragraph blocks to a maximum of 80 characters width."). Cutoff uses `text-wrap: wrap` so the wider measure actually shows as a wider line; `balance` was evening the lines into a narrower-looking block ("`text-wrap: balance` does not change the container's width (`inline-size`). It only affects how text wraps _within_ that width."). `<meta name="text-scale">` was not added: the cabinet is sized in container units, and that opt-in is still limited. `equal-width-text-lines` was not retrieved: the request is larger start type and a wider cutoff line, not poster-style equal line widths.
- **Would I have done this anyway?**: partially. Bigger start type and a wider cutoff line were the request. The clamp bounds, container units, keeping the 80ch cap off the cutoff heading, and leaving text-scale off came from the guides.
- **Verdict**: helped

### 2026-12-19: Remove Give up, Oops fail card with Go back

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `modal dialog heading` → `dialog`, `accessibility`, `prevent-page-scroll-under-modal-dialog`, `declarative-dialog-popover-control`, `html`, `platform-controls-dismiss-dialog`, `light-dismiss-a-dialog`, `persistent-top-layer-ui`, `navigation-drawer`, `persistent-app-tours`; `accessible error announcement` first exited 137, retry → `accessible-error-announcement`, `style-parent-with-has`, `select-menu-interaction`, `accessibility`, `required-field-feedback`, `validate-input-after-interaction`, `persistent-toast-notifications`, `forms`, `html`, `accessible-generated-content`; `dialog action button` → `dialog`, `custom-button-actions`, `declarative-dialog-popover-control`, `platform-controls-dismiss-dialog`, `html`, `navigation-drawer`, `interest-triggered-action-previews`, `forms`, `context-menu`, `accessibility`.
- **Retrieved**: `dialog`, `accessibility`, `html`, `platform-controls-dismiss-dialog`
- **What it changed**: The Give up pill is gone from the miss prototype. Copy fail stays inside the pause modal, named by the heading **Oops** ("DO name every dialog with `aria-labelledby` pointing at its heading"). The fail sentence stays visible, and **Go back** is a native button whose accessible name includes that visible text. The fail sentence is also the button's `aria-describedby` target ("Identify instructions, error messages, and any other important information explicitly related to a control as a description"). Focus moves to **Go back**, then returns to Give Daniel an A ("Maintain focus—moving it to a logical adjacent element or returning it to the trigger control—when the currently focused element is hidden or removed."). Pause stays a native modal with a visible dismiss control ("Ensure that there is always a close button visible"). `accessible-error-announcement` was not retrieved: it is about form-field `aria-invalid`, and this fail card is not a form. Invoker Commands were not added: the existing click handlers already open and close the confirmation inside the pause dialog.
- **Would I have done this anyway?**: partially. Removing Give up and rewriting the fail card were the request. Naming the dialog from **Oops**, describing **Go back** with the fail sentence, and returning focus to Give Daniel an A came from the guides.
- **Verdict**: helped

### 2026-12-19: Give up pill, miss line until next attempt, Oops fail copy

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `pill button control` → `forms`, `custom-button-actions`, `element-shape`, `skeleton`, `form-factor-adaptation`, `toolbar`, `browser-ui-theming`, `declarative-dialog-popover-control`, `accessibility`, `copy-button`; `touch target size` → `accessibility`, `form-factor-adaptation`, `drag`, `swipe-to-remove`, `css`, `swipe-to-reveal`, `tabs`, `context-menu`, `interactive-content-reveal`, `2d-panning`; `status message dialog` → `dialog`, `accessibility`, `declarative-dialog-popover-control`, `persistent-toast-notifications`, `required-field-feedback`, `copy-button`, `light-dismiss-a-dialog`, `animate-to-from-top-layer`, `accessible-error-announcement`, `platform-controls-dismiss-dialog`. `element-shape` first failed with a missing npx binary, retry succeeded.
- **Retrieved**: `element-shape`, `form-factor-adaptation`, `accessibility`, `html`, `dialog`
- **What it changed**: Give up is a native `<button>` on the miss prototype ("DO use `<button>` for triggered actions"). The pill uses `border-radius: calc(infinity * 1px)` ("Pill: `border-radius: calc(infinity * 1px)`, never a large fixed pixel value."). Height sits between the A/B buttons and the play/pause switch, and stays at least 44px ("at least 44×44 on touch screens"). `:focus-visible` keeps a ring. Forced Colors gives the pill a `CanvasText` border. The miss line stays until the prototype's next-attempt control changes it. Copy fail now names the dialog **Oops** and hides the old fail sentence ("DO name every dialog with `aria-labelledby` pointing at its heading"). Pause stays a native modal.
- **Would I have done this anyway?**: partially. The pill, next-attempt timing, and Oops copy were the request. Native button, pill radius, 44px floor, focus ring, forced-colors border, and naming the fail dialog from its heading came from the guides.
- **Verdict**: helped

### 2026-12-19: Miss line at the bottom of the screen

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `align content bottom` → `precise-text-alignment`, `scroll-position-aware-elements`, `overflow-clipping-control`, `viewport-aware-dropdowns`, `card`, `css-layout`, `content-first-noise-reduction`, `form-factor-adaptation`, `natural-interactions`, `menu`; `safe area padding` first failed with a missing search index, retry → `form-factor-adaptation`, `forms`, `overflow-clipping-control`, `custom-text-decorations`, `fluid-scaling`, `precise-text-alignment`, `accessibility`, `respect-os-text-scale`, `shaped-cutouts`, `css-layout`; `css grid spacing gap` → `css-layout`, `equal-width-text-lines`, `custom-select-picker-layouts`, `precise-text-alignment`, `fluid-scaling`, `card`, `typography`, `reduce-style-repetition`, `respect-os-text-scale`, `size-aware-styling`.
- **Retrieved**: `css-layout`, `form-factor-adaptation`, `precise-text-alignment`
- **What it changed**: The miss line sits at the bottom of the screen, centered, with the same `2.2cqi` / `5.2cqi` padding as the screen chrome ("Use the `place-*` shorthands (`place-content`, `place-items`, `place-self`) to align across both axes in one declaration."). The small-layout left placement was removed. `text-box` trim was not applied: the line can wrap, and the guide says "DO NOT use it on long-form body text". Safe-area insets were not added on top of the chrome padding: the request is to match the existing toolbar padding.
- **Would I have done this anyway?**: yes. Bottom-centered placement with the toolbar padding was the request. `place-items: end center` and leaving trim off a wrapping line came from the guides.
- **Verdict**: helped

### 2026-12-19: Circle Drawer miss lines stay in play

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `status message overlay` → `persistent-toast-notifications`, `skeleton`, `accessibility`, `animate-to-from-top-layer`, `copy-button`, `html`, `dynamic-sort`, `required-field-feedback`, `toolbar`, `accessible-error-announcement`; `native select dropdown` → `animated-select-picker`, `rich-media-picker`, `branded-select-styling`, `select-menu-interaction`, `custom-select-picker-layouts`, `viewport-aware-dropdowns`, `card`, `menu`, `browser-ui-theming`, `forms`; `live region announce` → `accessibility`, `accessible-error-announcement`, `select-menu-interaction`, `style-parent-with-has`, `out-of-order-html-streaming`, `required-field-feedback`, `validate-input-after-interaction`, `persistent-toast-notifications`, `skeleton`, `dynamic-sort`; `readable overlay text` → `contrast-color`, `improve-text-layout-and-legibility`, `custom-text-decorations`, `visually-texture-content`, `animate-to-from-top-layer`, `shaped-cutouts`, `visually-stable-mixed-fonts`, `respect-os-text-scale`, `teaser`, `accessibility`. `forms` first exited 137, retry succeeded.
- **Retrieved**: `accessibility`, `html`, `forms`, `persistent-toast-notifications`, `improve-text-layout-and-legibility`
- **What it changed**: A miss stays on the Circle Drawer play screen. The line is visible story copy, not a toast ("Toasts should be used sparingly") and not a separate screen. Accuracy uses a native labelled `<select>` in the prototype bar, because the bar is space-constrained ("use `<select>` only when space is constrained"). Random line is a native `<button type="button">`. The miss line uses `text-wrap: pretty`. On the small layout the line sits under the screen chrome so it does not cover the drawn circle. A polite live region announces the line when the band or random toggle changes. The drawn circle stays in the accessibility tree with an accuracy label. 100% shows no miss line. Auto-hide timing was not added: the prototype needs the line to stay up so the copy can be judged.
- **Would I have done this anyway?**: partially. In-play miss copy and the two toggles were the request. Native select/button, live-region announcement, pretty wrap, and leaving toast/popover unused came from the guides.
- **Verdict**: helped

### 2026-12-19: Small-screen Press ANYWHERE prompts

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `tap anywhere screen` → `form-factor-adaptation`, `forms`, `drag`, `accessibility`, `navigation-drawer`, `natural-interactions`, `tabs`, `expose-canvas-content-to-browser-features`, `typography`, `css`; `keyboard shortcut handling` → `accessibility`, `ime-safe-enter-submit`, `menu`, `app-menus`, `tabs`, `spatial-navigation`, `2d-panning`, `natural-interactions`, `custom-elements`, `dialog`; `accessible click target` → `accessibility`, `custom-button-actions`, `copy-button`, `form-factor-adaptation`, `menu`, `context-menu`, `scrollspy`, `spatial-navigation`, `sortable-table`, `toolbar`; `adapt UI form factor` → `form-factor-adaptation`, `usage-aware-component-variations`, `responsive-design`, `card`, `forms`, `sortable-table`, `navbar`, `rich-media-picker`, `agentic-forms`, `persistent-top-layer-ui`; `pointer events touch` → `drag`, `interactive-content-reveal`, `drag-and-drop`, `menu`, `form-factor-adaptation`, `accessibility`, `2d-panning`, `swipe-to-remove`, `context-menu`, `card`. Combined retrieve of four guides failed once with a missing `guides.json`; `natural-interactions` first exited 137. Both retried successfully. No guide described a game "press anywhere" prompt.
- **Retrieved**: `form-factor-adaptation`, `accessibility`, `natural-interactions`, `html`
- **What it changed**: Small-layout start, complete, loss, and passed screens use a native full-screen `<button>` whose visible name is the blink line ("DO use `<button>` for triggered actions", "Prefer HTML elements and attributes to ARIA"). The hit area is the whole screen, well above the 44×44 touch floor ("at least 44×44 on touch screens"). The blink stays plain text inside that button, and `:focus-visible` keeps a ring on the control ("Use `:focus-visible` when styling focus indicators"). Cabinet layout keeps a non-interactive prompt and ENTER. Keyboard ENTER still advances those screens on both layouts so the action stays reachable without a pointer ("Make every action reachable without a mouse"). `ime-safe-enter-submit` did not apply: there is no text field. Hover scale and shadow from `natural-interactions` were not applied to the invisible full-screen button.
- **Would I have done this anyway?**: partially. Press ANYWHERE copy and screen taps were the request. The native button, full-screen hit area, focus ring, and keeping ENTER as a keyboard path came from the guides.
- **Verdict**: helped

### 2026-12-19: Confirmation card title and spacing

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `readable text line height` first exited 137, retry → `typography`, `improve-text-layout-and-legibility`, `equal-width-text-lines`, `respect-os-text-scale`, `precise-text-alignment`, `visually-stable-font-fallbacks`, `custom-text-decorations`, `visually-stable-mixed-fonts`, `single-line-overflow`, `responsive-table`; `css grid spacing gap` → `css-layout`, `equal-width-text-lines`, `custom-select-picker-layouts`, `precise-text-alignment`, `fluid-scaling`, `card`, `typography`, `reduce-style-repetition`, `respect-os-text-scale`, `size-aware-styling`; `modal dialog heading` → `dialog`, `accessibility`, `prevent-page-scroll-under-modal-dialog`, `declarative-dialog-popover-control`, `html`, `platform-controls-dismiss-dialog`, `light-dismiss-a-dialog`, `persistent-top-layer-ui`, `navigation-drawer`, `persistent-app-tours`.
- **Retrieved**: `typography`, `css-layout`, `dialog`, `accessibility`, `precise-text-alignment`, `improve-text-layout-and-legibility`
- **What it changed**: The confirmation card now sizes to its own content, so the hidden pause menu no longer leaves a tall empty well. Title, message, and button stack with `gap` ("Use `gap` ... instead of child margins."). The message uses unitless `line-height: 1.5` ("Use unitless numbers for `line-height`"). The title is an `<h1>` and names the dialog ("DO name every dialog with `aria-labelledby` pointing at its heading"). Title wrap uses `text-wrap: balance`; the message uses `pretty`. `text-box` trim was not applied to the multi-line message ("DO NOT use it on long-form body text").
- **Would I have done this anyway?**: partially. A title, more line height, and less empty card were the request. Gap spacing, unitless line-height, heading semantics, and leaving trim off the message came from the guides.
- **Verdict**: helped

### 2026-12-19: Pause confirmation fades in place

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `fade element opacity` first exited 137, retry after a cache miss → `teaser`, `animate-element-entry-exit`, `tabs`, `scrollability-affordance-hints`, `single-line-overflow`, `animate-to-from-top-layer`, `navigation-drawer`, `natural-interactions`, `complex-shapes`, `scroll-position-aware-elements`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`; `modal dialog focus` → `dialog`, `accessibility`, `declarative-dialog-popover-control`, `html`, `light-dismiss-a-dialog`, `platform-controls-dismiss-dialog`, `prevent-page-scroll-under-modal-dialog`, `persistent-top-layer-ui`, `navigation-drawer`, `persistent-app-tours`.
- **Retrieved**: `motion`, `animate-element-entry-exit`, `dialog`, `accessibility`
- **What it changed**: The pause card stays the same size. Menu and confirmation occupy the same grid cell and crossfade with `opacity` and `visibility` ("Prefer to animate `opacity` and `transform`"). The fade runs only when motion is allowed ("Use `@media (prefers-reduced-motion: no-preference)` when the reduced-motion strategy is to not have the animation at all"). Hidden content uses `visibility: hidden`, which keeps it out of the accessibility tree and tab order. View transitions and size animation were removed. Pause stays a native modal. Focus still moves to the confirmation button, now labelled `Okay, I will`, and returns to Give Daniel an A.
- **Would I have done this anyway?**: partially. A simple fade was the request. Opacity-only motion, the reduced-motion cut, and keeping hidden controls out of the tab order came from the guides.
- **Verdict**: helped

### 2026-12-19: Pause menu morphs into the Give Daniel an A confirmation

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `animate dialog size` → `animate-to-intrinsic-sizes`, `animate-to-from-top-layer`, `motion`, `animate-element-entry-exit`, `accordion`, `navigation-drawer`, `declarative-dialog-popover-control`, `dialog`, `same-document-transitions`, `calculate-with-intrinsic-sizes`; `crossfade content transition` first exited 137, retry → `cross-document-transitions`, `consistent-cross-document-transitions`, `same-document-transitions`, `directional-navigation-transitions`, `scoped-component-transitions`, `faster-spa-view-transitions`, `hovercard`, `motion`, `accordion`, `group-element-transitions`; `modal dialog focus` → `dialog`, `accessibility`, `declarative-dialog-popover-control`, `html`, `light-dismiss-a-dialog`, `platform-controls-dismiss-dialog`, `prevent-page-scroll-under-modal-dialog`, `persistent-top-layer-ui`, `navigation-drawer`, `persistent-app-tours`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`.
- **Retrieved**: `animate-to-intrinsic-sizes`, `same-document-transitions`, `scoped-component-transitions`, `motion`, `dialog`, `accessibility`, `animate-element-entry-exit`, `html`
- **What it changed**: The pause card keeps its own background and morphs into a wider, shorter confirmation. The morph is a view transition scoped to the pause card ("Call `startViewTransition()` on the component root element rather than `document`"), with a measured size fallback where that API is missing. Reduced motion skips the morph ("Respect user preferences for reduced motion"). Focus moves to Dismiss when the menu buttons hide, and returns to Give Daniel an A on dismiss ("Preserve keyboard focus when removing a focused element"). The dialog name switches to the confirmation text. Pause stays a native modal. `interpolate-size` was not used: it is Chrome/Edge only, and the card size change is a two-state morph. Document-scoped view transitions were not used: the pause dialog is already in the top layer.
- **Would I have done this anyway?**: partially. Morphing the pause card was the request. Scoped view transitions, the reduced-motion cut, and moving focus off the hidden menu came from the guides.
- **Verdict**: helped

### 2026-12-19: Give Daniel an A confirmation overlay on pause

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `toast notification overlay` first exited 137, retry after a cache miss → `persistent-toast-notifications`, `dialog`, `animate-to-from-top-layer`, `menu`, `contrast-color`, `persistent-app-tours`, `html`, `visual-effects`, `css-layout`, `accessibility`; `modal dialog focus` first exited 137, retry → `dialog`, `accessibility`, `declarative-dialog-popover-control`, `html`, `light-dismiss-a-dialog`, `platform-controls-dismiss-dialog`, `prevent-page-scroll-under-modal-dialog`, `persistent-top-layer-ui`, `navigation-drawer`, `persistent-app-tours`; `auto dismiss status message` → `platform-controls-dismiss-dialog`, `light-dismiss-a-dialog`, `persistent-toast-notifications`, `content-first-noise-reduction`, `html`, `copy-button`, `skeleton`, `animate-to-from-top-layer`, `dialog`, `navigation-drawer`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`; `clipboard copy confirmation` → `copy-button`, `toolbar`, `dialog`, `autofill-sign-up-form`, `expose-canvas-content-to-browser-features`, `improve-text-layout-and-legibility`, `autofill-sign-in-form`, `js`, `menu`, `ime-safe-enter-submit`.
- **Retrieved**: `persistent-toast-notifications`, `dialog`, `copy-button`, `html`, `accessibility`, `motion`, `animate-to-from-top-layer`
- **What it changed**: The confirmation stays inside the pause `<dialog>` and overlays the menu, because a toast outside a modal is inert ("DON'T use toasts in modal dialogs. Content outside of the dialog will be inert", "Don't add live-region updates to inert DOM"). Pause stays a native modal opened with `showModal()`, with no extra `role="dialog"` or Esc handler. The overlay does not steal focus, has a Close button, auto-closes after 4s, and waits if Close is focused ("If the user is focused on a control inside the toast, pause dismissal until focus has left the toast."). Sighted and screen-reader users get the same words; clipboard failure is shown, not only swallowed. Repeat copies append a no-break space so VoiceOver announces them again. `document.ariaNotify()` is used when present, with a polite live region inside the dialog as the fallback. Motion is opacity and `translate`, and only under `prefers-reduced-motion: no-preference`. A page-level `popover="manual"` toast was not used: Give Daniel an A now lives only on the pause menu, and that menu is modal.
- **Would I have done this anyway?**: partially. An auto-closing overlay on the pause menu was the request. Keeping it inside the dialog, the Close control, the focused-dismiss pause, the live-region fallback, and the reduced-motion cut came from the guides.
- **Verdict**: helped

### 2026-12-19: Story copy centered messages and plain prompts

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `center content vertically` → `dynamic-sibling-styling`, `content-based-styling`, `respect-os-text-scale`, `precise-text-alignment`, `css-layout`, `content-first-noise-reduction`, `form-factor-adaptation`, `swipe-to-reveal`, `stack-drill-down`, `toolbar`; `keyboard shortcut handling` failed once with a missing npx binary, retry → `accessibility`, `ime-safe-enter-submit`, `menu`, `app-menus`, `tabs`, `spatial-navigation`, `2d-panning`, `natural-interactions`, `custom-elements`, `dialog`; `noninteractive decorative text` → `deliver-optimized-decorative-images`, `shaped-cutouts`, `accessibility`, `custom-text-decorations`, `html`, `accessible-generated-content`, `resolution-optimized-pseudo-elements`, `css`, `copy-button`, `icons`.
- **Retrieved**: `css-layout`, `accessibility`, `precise-text-alignment`, `natural-interactions`
- **What it changed**: The story well fills the glass and centers the main copy with `place-items: center` ("Use the `place-*` shorthands (`place-content`, `place-items`, `place-self`) to align across both axes in one declaration."). The blink sits out of that centering flow, pinned to the bottom, so it no longer lifts the main message. `text-box` trim was not applied: the main copy is multi-line, and the guide says "DO NOT use it on long-form body text". Blink prompts are plain `<p>` text, not buttons, and stay out of the tab order ("Don't apply `tabindex="0"` to static, non-interactive, and hidden elements"). ENTER and ESC still drive the screens from the document key handler. `natural-interactions` still prefers a `<button>` for actions; the request is that the blink is not clickable, so the keyboard path stays and the pointer click path is gone. Logged as a prototype tradeoff.
- **Would I have done this anyway?**: partially. Centering, one loss line, and non-clickable blinks were the request. Full-glass `place-items` centering, keeping the blink non-focusable, and leaving `text-box` off the multi-line copy came from the guides.
- **Verdict**: helped

### 2026-12-19: Story copy prompt placement and heading focus

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `focus outline visible` → `accessibility`, `natural-interactions`, `forms`, `switch`, `toolbar`, `slider`, `card`, `autofill-highlight-inputs`, `custom-text-decorations`, `menu`; `keyboard shortcut handling` failed twice (missing npx binary, then missing model files); `align overlay bottom` failed with a missing npx binary; retry `css grid layout` → `css-layout`, `custom-select-picker-layouts`, `interactions-in-complex-layouts`, `reduce-style-repetition`, `drag-and-drop`, `content-based-styling`, `form-factor-adaptation`, `card`, `responsive-design`, `navigation-drawer`.
- **Retrieved**: `accessibility`, `natural-interactions`, `css-layout`
- **What it changed**: The story well is a two-row grid: copy in the flexible first row, prompts in a bottom row, because "Is it a complex page or component structure with rows AND columns? Use **grid**". Prompt spacing uses `gap` ("Use `gap` ... instead of child margins."). Blink prompts stay native buttons ("Use `<button>` for actions"). Programmatic heading focus stays so a screen change is announced, but the heading ring is removed because the heading is not a control ("Don't apply `tabindex="0"` to static, non-interactive, and hidden elements"). Blink buttons keep a `:focus-visible` ring ("Use `:focus-visible` when styling focus indicators"). The heading outline exception is logged against "Don't disable browser native focus indicators without providing a replacement": the heading is not in the tab order, and the request is that the ring looks ugly on a focused title.
- **Would I have done this anyway?**: partially. Removing intro Start, adding continue, and lining up the prompts were the request. The grid rows, gap, native prompt buttons, and keeping rings on the actual controls came from the guides.
- **Verdict**: helped

### 2026-12-19: Story copy keyboard prompts and in-screen pause

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `blinking text animation` failed once with exit 137, retry → `motion`, `single-line-overflow`, `scroll-progress-indicator`, `scroll-entry-exit-effects`, `scrollability-affordance-hints`, `animate-element-entry-exit`, `scrollytelling`, `tabs`, `custom-text-decorations`, `shrinking-header-on-scroll`; `keyboard shortcut handling` → `accessibility`, `ime-safe-enter-submit`, `menu`, `app-menus`, `tabs`, `spatial-navigation`, `2d-panning`, `natural-interactions`, `custom-elements`, `dialog`; `modal dialog focus` → `dialog`, `accessibility`, `declarative-dialog-popover-control`, `html`, `light-dismiss-a-dialog`, `platform-controls-dismiss-dialog`, `prevent-page-scroll-under-modal-dialog`, `persistent-top-layer-ui`, `navigation-drawer`, `persistent-app-tours`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`.
- **Retrieved**: `motion`, `dialog`, `platform-controls-dismiss-dialog`, `accessibility`, `natural-interactions`
- **What it changed**: Start, loss, and passed use blinking prompts instead of pill buttons. The blink animates `opacity` only, and only under `prefers-reduced-motion: no-preference`, so reduced motion keeps the prompt visible ("Default to the static state and enable the animation inside `@media (prefers-reduced-motion: no-preference)`", "Keep the final state"). The cycle is 1.2s, under the flash limit ("Don't exceed flash limits (three per second)"). Each prompt is a native `<button>` with the visible words as its name, because "Use `<button>` for actions" and "Make every action reachable without a mouse." Pause stays a native modal `<dialog>` opened with `showModal()`, Continue autofocused, no `role="dialog"`, and no extra Esc handler ("DON'T add `role="dialog"`, `aria-modal`, a focus trap, `inert` toggling or an `Esc` handler."). The dialog is sized to the screen well so the menu sits in the glass. A dedicated pause-blink control was not added: the request is an arcade prompt, and reduced motion already stops the blink. `ime-safe-enter-submit` did not apply: there is no text field.
- **Would I have done this anyway?**: partially. Removing the pills and blinking the prompts were the request. Native prompt buttons, the reduced-motion cut, the flash-rate limit, and keeping pause as a native modal came from the guides.
- **Verdict**: helped

### 2026-12-19: Restyle Story copy screens to unboxed VT323

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `pixel font typography` → `typography`, `respect-os-text-scale`, `forms`, `equal-width-text-lines`, `responsive-design`, `visually-stable-font-fallbacks`, `visually-stable-mixed-fonts`, `accessibility`, `css`, `precise-text-alignment`; `readable text contrast` → `contrast-color`, `color`, `highlight-text-ranges`, `visually-stable-mixed-fonts`, `visual-effects`, `visually-stable-font-fallbacks`, `improve-text-layout-and-legibility`, `respect-os-text-scale`, `accessibility`, `equal-width-text-lines`; `hide decorative graphics` → `resolution-optimized-pseudo-elements`, `deliver-optimized-decorative-images`, `html`, `accessibility`, `visually-texture-content`, `shaped-cutouts`, `complex-shapes`, `accessible-generated-content`, `icons`, `form-factor-adaptation`; `web font loading` failed with a missing npx binary, retry `font display swap` → `visually-stable-font-fallbacks`, `visually-stable-mixed-fonts`, `respect-os-text-scale`, `performance`, `fluid-scaling`, `typography`, `icons`, `selector-atrule-combinations`, `single-line-overflow`, `precise-text-alignment`; `heading text wrap` → `improve-text-layout-and-legibility`, `form-factor-adaptation`, `equal-width-text-lines`, `card`, `typography`, `accessibility`, `precise-text-alignment`, `html`, `respect-os-text-scale`, `custom-text-decorations`; `aria hidden decorative` → `accessibility`, `search-hidden-content`, `tabs`, `icons`, `accessible-generated-content`, `custom-elements`, `validate-input-after-interaction`, `html`, `custom-button-actions`, `copy-button`.
- **Retrieved**: `typography`, `visually-stable-font-fallbacks`, `visually-stable-mixed-fonts`, `improve-text-layout-and-legibility`, `respect-os-text-scale`, `contrast-color`, `color`, `accessibility`, `form-factor-adaptation`
- **What it changed**: Story copy sits on the glass with no card. Headings use `text-wrap: balance` and paragraphs `text-wrap: pretty`, because "Avoid elements that have visible boxes such as borders or backgrounds" for balance, and pretty is for "long runs of text". Type stays in `rem` inside `clamp()`, with a max no more than 2.5 times the min, and line length is capped ("Cap paragraph blocks to a maximum of 80 characters width.", "keep the maximum no more than 2.5 times the minimum"). Body already uses `font-size-adjust: from-font` so VT323 and the monospace fallback stay close in size. Story text uses the existing `--scene-text` on the dark glass, a hard-coded pair, because "If the background color is known and fixed, use a hard-coded contrasting color." Forced Colors sets `CanvasText`. Hidden placeholder art uses `visibility: hidden`, which keeps it out of the accessibility tree ("Hidden for all" / `display: none` or equivalent). Action buttons keep a 44px minimum ("at least 44×44 on touch screens"). `<meta name="text-scale">` was not added: the cabinet is sized in container units, and that opt-in is still limited. `card` was returned for heading wrap and was not used, because the request is unboxed text.
- **Would I have done this anyway?**: partially. Dropping the card, hiding the art, and switching to VT323 were the request. The wrap rules, rem clamp bounds, line-length cap, hard-coded contrast, forced-colors ink, and keeping the hidden art out of the accessibility tree came from the guides.
- **Verdict**: helped

### 2026-12-19: Story copy screens on the cabinet look

- **Context**: [Story copy](https://github.com/dshijakovskiTDL/game-dev-lab/issues/8)
- **Queries**: `modal dialog focus` → `dialog`, `accessibility`, `declarative-dialog-popover-control`, `html`, `light-dismiss-a-dialog`, `platform-controls-dismiss-dialog`, `prevent-page-scroll-under-modal-dialog`, `persistent-top-layer-ui`, `navigation-drawer`, `persistent-app-tours`; `reduced motion animation` → `motion`, `animate-element-entry-exit`, `anchor-positioning-tab-underline`, `animate-to-from-top-layer`, `parallax-scroll-effects`, `directional-navigation-transitions`, `physics-based-easing`, `dynamic-sibling-animations`, `spinner`, `animate-to-intrinsic-sizes`; `status message popover` failed with a missing npx binary.
- **Retrieved**: `dialog`, `accessibility`, `html`, `motion`, `animate-to-from-top-layer`, `prevent-page-scroll-under-modal-dialog`
- **What it changed**: The story screens sit on the cabinet-look prototype. Pause is a native modal `<dialog>` opened with `showModal()`, Continue autofocused, no `role="dialog"`, and `overscroll-behavior: contain` on the dialog and backdrop. Confirmation from pause stays inside that dialog. The behind-the-cabinet note is a status region with Close and does not steal focus. Theme switching and reduced-motion drift stay as in Cabinet look.
- **Would I have done this anyway?**: partially. Reusing the cabinet was the ask. The guides replaced the old fake pause overlay with a native modal and kept confirmation out of a toast behind that modal.
- **Verdict**: helped

### 2026-12-17: Run flow and screens (pause overlay and screen transitions)

- **Context**: [Run flow and screens](https://github.com/dshijakovskiTDL/game-dev-lab/issues/6)
- **Queries**: `modal dialog focus` → `dialog`, `accessibility`, `declarative-dialog-popover-control`, `html`, `light-dismiss-a-dialog`, `platform-controls-dismiss-dialog`, `prevent-page-scroll-under-modal-dialog`, `persistent-top-layer-ui`, `navigation-drawer`, `persistent-app-tours`; `same document view transitions` → `same-document-transitions`, `cross-document-transitions`, `consistent-cross-document-transitions`, `directional-navigation-transitions`, `scoped-component-transitions`, `group-element-transitions`, `dynamic-sort`, `hovercard`, `faster-spa-view-transitions`, `stack-drill-down`; `escape dismiss dialog` → `light-dismiss-a-dialog`, `platform-controls-dismiss-dialog`, `dialog`, `navigation-drawer`, `html`, `declarative-dialog-popover-control`, `animate-to-from-top-layer`, `accessibility`, `menu`, `prevent-page-scroll-under-modal-dialog`
- **Retrieved**: `dialog`, `platform-controls-dismiss-dialog`, `same-document-transitions`, `directional-navigation-transitions`, `animate-to-from-top-layer`
- **What it changed**: Pause is recommended as a native modal `<dialog>` via `showModal()`, with Continue autofocused, no light dismiss, and no hand-rolled focus trap or Esc listener. "DON'T add `role="dialog"`, `aria-modal`, a focus trap, `inert` toggling or an `Esc` handler." Esc and the mobile back gesture already close a modal, so while pause is open they mean Continue, and a visible Continue button stays. Entry and exit use `@starting-style` plus a short fade under `prefers-reduced-motion: reduce`, not a scale. Screen changes are now recommended as same-document view transitions: `startViewTransition` with `forward` / `backward` types, animation removed under reduced motion, and focus moved to the new heading because "View transitions morph page layouts dynamically but do not manage programmatic focus." `cross-document-transitions` did not apply to a single-page run. `navigation-drawer` and `stack-drill-down` were the wrong overlay shape.
- **Would I have done this anyway?**: partially. A dialog and a frozen game were already the plan. The guides ruled out a custom focus trap, a second Esc handler, and click-outside to resume.
- **Verdict**: helped

### 2026-12-18: TDL mark in the screen corner

- **Context**: [Run flow and screens](https://github.com/dshijakovskiTDL/game-dev-lab/issues/6), amending [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4)
- **Queries**: `optimize content images` → `optimize-image-priority`, `optimize-preload-priority`, `performance`, `optimize-script-priority`, `resolution-optimized-pseudo-elements`, `deliver-optimized-decorative-images`, `html`, `defer-rendering-heavy-content`, `consistent-cross-document-transitions`, `accessibility`
- **Retrieved**: `deliver-optimized-decorative-images`, `optimize-image-priority`
- **What it changed**: The mark is an `<img>` with `width` and `height`, `alt="TDL"`, and the existing WebP. It is on screen immediately and is not the LCP image, so `fetchpriority` and `loading` are omitted. "If an image should have normal loading priority, omit the `fetchpriority` attribute entirely." `image-set()` did not apply: there is one file, and a CSS background would drop the accessible name. "For LCP candidates, consider using a standard HTML `<img>`" was the reason to keep a content image rather than a background, even though this mark is not the LCP.
- **Would I have done this anyway?**: partially. An `<img>` was already the plan. The guide ruled out lazy-loading it and ruled out boosting its priority.
- **Verdict**: helped

### 2026-12-18: Pixel wipe between screens

- **Context**: [Run flow and screens](https://github.com/dshijakovskiTDL/game-dev-lab/issues/6)
- **Queries**: `canvas pixel transition` → `apply-webgl-shaders`, `expose-canvas-content-to-browser-features`, `interactive-content-in-3d-scenes`, `export-html-media-from-canvas`, `large-scene-rendering`, `interactive-content-reveal`, `accessibility`, `performance`, `same-document-transitions`, `consistent-cross-document-transitions`; `tile wipe animation` → `complex-shapes`, `motion`, `scroll-entry-exit-effects`, `animate-element-entry-exit`, `large-scene-rendering`, `stack-drill-down`, `single-line-overflow`, `tabs`, `carousel-slide-effects`, `parallax-scroll-effects`
- **Retrieved**: `motion`
- **What it changed**: The Pokémon-style fill is a grid of blocks drawn over the screen, prototype later. View-transition slides are dropped. Under reduced motion the wipe is omitted entirely, using the guide's opt-in pattern ("Default to the static state and enable the animation inside `@media (prefers-reduced-motion: no-preference)`"). The automatic countdown stays skippable because motion that starts by itself and lasts more than five seconds needs a way to stop it ("needs a visible control to pause, stop, or hide it"). `apply-webgl-shaders` and `interactive-content-reveal` were the wrong effects.
- **Would I have done this anyway?**: partially. A tile wipe was already the ask. The guide added the reduced-motion cut and the skip control.
- **Verdict**: helped

### 2026-12-18: Theme-colored rotate prompt

- **Context**: local cabinet prototype, amending [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4)
- **Queries**: `theme color scheme` → `component-specific-light-dark-theme`, `dark-mode-toggle`, `dark-mode`, `color`, `browser-ui-theming`, `brand-consistent-forms`, `selector-atrule-combinations`, `contrast-color`, `accessibility`, `skeleton`
- **Retrieved**: `color`, `contrast-color`
- **What it changed**: The sideways-phone prompt uses the theme's `--shell-bottom`, `--ink`, `--hud-accent`, and `--shell-top` instead of the fixed purple and cyan. Text falls back to `--ink`, then `contrast-color(var(--shell-bottom))` where that function exists ("Set the `color` property using the `contrast-color()` function, passing the background color"). Forced Colors uses `Canvas` and `CanvasText`, because "Define system color fallbacks for color tokens using `@media (forced-colors: active)`."
- **Would I have done this anyway?**: partially. Binding the prompt to the theme tokens was the request. The guide added the contrast fallback and the forced-colors pair.
- **Verdict**: helped

### 2026-12-19: Controls across devices (remaining input questions)

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5)
- **Queries**: `keyboard event handling` → ime-safe-enter-submit, drag, menu, app-menus, agentic-forms, drag-and-drop, accessibility, spatial-navigation, tabs, dynamic-sort; `pointer events input` → drag, menu, drag-and-drop, interactive-content-reveal, form-factor-adaptation, card, rating, accessibility, select-menu-interaction, forms; `touch gesture events` → drag, 2d-panning, swipe-to-remove, accessibility, css, swipe-to-reveal, form-factor-adaptation, stack-drill-down, scroll-snap-realtime-feedback, interactive-content-reveal; `accessible custom controls` → switch, accessibility, forms, icons, form-associated-custom-elements, custom-button-actions, accessible-web-components, form-factor-adaptation, custom-select-picker-layouts, html; `drawing canvas input` → expose-canvas-content-to-browser-features, export-html-media-from-canvas, apply-webgl-shaders, interactive-content-in-3d-scenes, large-scene-rendering, language-model, privacy, forms, rating, form-factor-adaptation; `accessible toggle switch` → switch, dark-mode-toggle, custom-button-actions, accessibility, search-hidden-content, accessible-web-components, menu, accordion, navbar, forms. Rephrased `listen for keydown` → accessibility and unrelated UI; `use pointer events` → drag and unrelated UI, still no Pointer Events guide; `detect swipe direction` → swipe-to-remove, swipe-to-reveal, natural-interactions, spatial-navigation (list swipes, not a 4-way game swipe); `canvas touch drawing` → canvas export/WebGL guides plus accessibility and form-factor-adaptation.
- **Retrieved**: `accessibility`, `form-factor-adaptation`, `html`, `switch`, `natural-interactions`, `spatial-navigation`
- **What it changed**: Recommendations keep A, B, and the play/pause halves as native `<button>`s with accessible names ("DO use `<button>` for triggered actions"). A pointer-driven joystick has to become a real control, because a `role="img"` stick cannot take a press. Touch targets stay at least 44×44 CSS pixels on a coarse pointer, and the bottom-right cluster stays clear of the home indicator ("at least 44×44 on touch screens", "pad fixed and edge-anchored UI by the safe-area insets"). Circle Drawer keeps `touch-action: none` on the drawing surface; a 4-way Snake swipe cannot use `pan-y` or `pan-x` alone ("Reserve `none` for elements where no native touch behavior makes sense, such as a drawing canvas."). Keyboard drawing stays required ("Make every action reachable without a mouse."). Play/pause stays the cabinet's two-button switch from Cabinet look; the native `switch` attribute is a settings checkbox and does not match that molded control. `spatial-navigation` does not apply: arrow keys drive the minigame, they do not move focus around a widget. No guide covered key-repeat suppression, Pointer Events, or a game swipe.
- **Would I have done this anyway?**: partially. Native buttons and a keyboard path for Circle Drawer were already the plan. The 44px coarse-pointer target, safe-area padding, the drawing-canvas limit on `touch-action: none`, and refusing a decorative joystick if the stick is clickable are the parts the guides added.
- **Verdict**: helped

### 2026-12-19: Controls prototype on the cabinet

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5), worktree `prototype/controls-across-devices`
- **Queries**: `header action buttons` → custom-button-actions, navbar, toolbar, html, card, interest-triggered-action-previews, swipe-to-reveal, context-menu, natural-interactions, forms; `directional button cluster` → directional-navigation-transitions, spatial-navigation, custom-button-actions, viewport-aware-dropdowns, cross-document-transitions, position-aware-tooltips, menu, context-menu, drag, swipe-to-reveal; `decorative noninteractive controls` → icons, form-factor-adaptation, html, deliver-optimized-decorative-images, copy-button, accessibility, switch, accessible-generated-content, overflow-clipping-control, forms; `reduced motion animation` → motion, animate-element-entry-exit, anchor-positioning-tab-underline, animate-to-from-top-layer, parallax-scroll-effects, directional-navigation-transitions, physics-based-easing, dynamic-sibling-animations, spinner, animate-to-intrinsic-sizes; `full screen tap target` → tabs, pull-to-reveal, accessibility, navigation-drawer, form-factor-adaptation, forms, drag, swipe-to-remove, natural-interactions, responsive-table; `keyboard shortcut handling` → accessibility, ime-safe-enter-submit, menu, app-menus, tabs, spatial-navigation, 2d-panning, natural-interactions, custom-elements, dialog. Rephrased `touch target buttons` → form-factor-adaptation, accessibility, natural-interactions; `aria hidden decorative` → accessibility, icons, html.
- **Retrieved**: `html`, `accessibility`, `form-factor-adaptation`, `natural-interactions`, `motion`, `icons`
- **What it changed**: The joystick and A/B are decorative, `aria-hidden`, and out of the tab order, because "Don't apply `tabindex="0"` to static, non-interactive, and hidden elements." Play/pause and the Snake d-pad stay native buttons with accessible names ("DO use `<button>` for triggered actions"). D-pad keys are at least 44×44 CSS pixels and the cluster sits in the safe area ("at least 44×44 on touch screens", "pad fixed and edge-anchored UI by the safe-area insets"). Stick tilt and button depress animate `rotate` and `translate` only under `prefers-reduced-motion: no-preference` ("Default to the static state and enable the animation inside `@media (prefers-reduced-motion: no-preference)`"). `toolbar` did not apply: the top of the cabinet is the title, theme switcher, and play/pause, not a toolbar of actions on other content. `spatial-navigation` did not apply to the d-pad: those buttons write Snake direction, they do not move focus.
- **Would I have done this anyway?**: partially. Decorative bottom controls and a d-pad were the request. Taking the fake buttons out of the tab order, naming the d-pad keys, the 44px targets, and the reduced-motion cut came from the guides.
- **Verdict**: helped

### 2026-12-19: Canvas below the screen chrome

- **Context**: [How minigames render](https://github.com/dshijakovskiTDL/game-dev-lab/issues/7)
- **Queries**: `stack header above canvas` → `stack-drill-down`, `responsive-table`, `content-first-noise-reduction`, `expose-canvas-content-to-browser-features`, `interactive-content-in-3d-scenes`, `breadcrumbs`, `apply-webgl-shaders`, `export-html-media-from-canvas`, `state-aware-sticky-headers`, `toolbar`; `resize canvas to container` → `export-html-media-from-canvas`, `expose-canvas-content-to-browser-features`, `fluid-scaling`, `large-scene-rendering`, `responsive-design`, `interactive-content-in-3d-scenes`, `apply-webgl-shaders`, `css-layout`, `2d-panning`, `single-line-overflow`; rephrase `header and remaining content` → `card`, `state-aware-sticky-headers`, `shrinking-header-on-scroll`, `content-first-noise-reduction`, `responsive-table`, `css-layout`, `calculate-event-differentials`, `privacy`, `sortable-table`, `prerendering-custom-elements`
- **Retrieved**: `css-layout`, `responsive-design`, `toolbar`, `fluid-scaling`. `expose-canvas-content-to-browser-features` was gated: it covers volatile `canvas-html`, and the command refused to retrieve it without `set-allow-volatile-features`.
- **What it changed**: The screen is a column, chrome then play area, so the canvas fills only the region under the chrome. The canvas is `display: block`, because "replaced elements like `<canvas>` … use `display: inline` by default, which can add a gap". The chrome is not a toolbar: a toolbar is "only for controls that act on something else", and this strip is the level name, progress bar, and TDL mark. `canvas-html` was not used. `fluid-scaling` did not change the picture: game positions stay the play area's CSS pixels.
- **Would I have done this anyway?**: partially. Putting the canvas under the chrome was the request. The guides ruled out `role="toolbar"` for that strip and the inline-canvas gap.
- **Verdict**: helped

### 2026-12-19: Controls prototype notes (switch size, idle clicks, circular d-pad)

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5), worktree `prototype/controls-across-devices`
- **Queries**: `button press animation` → natural-interactions, custom-button-actions, motion, copy-button, stack-drill-down, tabs, navigation-drawer, swipe-to-reveal, accordion, rating; `on-screen directional pad` → spatial-navigation, form-factor-adaptation, directional-navigation-transitions, position-aware-tooltips, viewport-aware-dropdowns, accessibility, drag, cross-document-transitions, navigation-drawer, forms; `accessible toggle switch` → switch, dark-mode-toggle, custom-button-actions, accessibility, search-hidden-content, accessible-web-components, menu, accordion, navbar, forms; `touch target buttons` → form-factor-adaptation, accessibility, context-menu, custom-button-actions, copy-button, swipe-to-remove, interest-triggered-action-previews, drag, natural-interactions, swipe-to-reveal; `reduced motion animation` → motion, animate-element-entry-exit, anchor-positioning-tab-underline, animate-to-from-top-layer, parallax-scroll-effects, directional-navigation-transitions, physics-based-easing, dynamic-sibling-animations, spinner, animate-to-intrinsic-sizes; `clickable decorative controls` → card, forms, form-factor-adaptation, icons, copy-button, rating, navbar, accessibility, toolbar, html; `circular directional buttons` → progress-ring, spatial-navigation, directional-navigation-transitions, custom-button-actions, dynamic-sibling-styling, cross-document-transitions, position-aware-tooltips, progress, accessibility, viewport-aware-dropdowns; `safe area insets` → form-factor-adaptation, viewport-aware-dropdowns, custom-text-decorations, persistent-app-tours, navbar, menu, shaped-cutouts, css-layout, stack-drill-down, respect-os-text-scale
- **Retrieved**: `natural-interactions`, `motion`, `form-factor-adaptation`, `accessibility`, `html`, `icons`, `spatial-navigation`
- **What it changed**: Idle joystick, A, and B became native `<button>`s with accessible names, because "DO use `<button>` for triggered actions". During play they stay disabled and the panel is `aria-hidden`, since "Don't apply `tabindex="0"` to static, non-interactive, and hidden elements" and "Don't hide interactive elements from screen readers" if they can still take focus. The circular Snake pad keeps four named direction buttons, each at least 44×44 CSS pixels, and the cluster stays in the safe area ("at least 44×44 on touch screens", "pad fixed and edge-anchored UI by the safe-area insets"). Stick tilt, button depress, and the pad knob animate `rotate` and `translate` only under `prefers-reduced-motion: no-preference`. Arrow glyphs sit on those buttons with the accessible name on the button ("Give every icon-only button an accessible name"). Play/pause stayed two buttons, not the native `switch` attribute. `spatial-navigation` still does not apply: the pad writes Snake direction, it does not move focus. No guide covered matching one molded pill to another, or a circular arcade pad with a center knob.
- **Would I have done this anyway?**: partially. Matching the switch size, local idle clicks, and a circular pad were the request. Making idle controls real buttons, keeping them out of the tree during play, the 44px pad targets, and the reduced-motion cut came from the guides.
- **Verdict**: helped

### 2026-12-19: Controls prototype notes (idle press, Flappy floor, d-pad knob)

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5), worktree `prototype/controls-across-devices`
- **Queries**: `button press feedback` → natural-interactions, copy-button, scroll-snap-realtime-feedback, custom-button-actions, required-field-feedback, accordion, toolbar, rating, context-menu, swipe-to-reveal; `reduced motion animation` → motion, animate-element-entry-exit, anchor-positioning-tab-underline, animate-to-from-top-layer, parallax-scroll-effects, directional-navigation-transitions, physics-based-easing, dynamic-sibling-animations, spinner, animate-to-intrinsic-sizes; `safe area insets` → form-factor-adaptation, viewport-aware-dropdowns, custom-text-decorations, persistent-app-tours, navbar, menu, shaped-cutouts, css-layout, stack-drill-down, respect-os-text-scale; `svg viewbox scaling` → accessibility, icons, complex-shapes, shaped-cutouts, respect-os-text-scale, fluid-scaling, checkbox, individual-transform-properties, swipe-to-remove, typography
- **Retrieved**: `natural-interactions`, `motion`, `form-factor-adaptation`, `fluid-scaling`, `css-layout`
- **What it changed**: Idle A/B now use the native `:active` press and do nothing else, because "Make each interaction state look different, including combinations: hover, press, pressing while hovering, and keyboard focus." The delayed click animation is gone. The d-pad knob still travels with `translate`, and that motion stays inside `prefers-reduced-motion: no-preference`. The Flappy hint sits at the bottom with the same `2.2cqi` padding as the screen chrome, and `max(..., env(safe-area-inset-bottom))` keeps it clear of the home indicator ("pad fixed and edge-anchored UI by the safe-area insets"). Hint type stays rem-based so container scaling does not shrink it past the clamp rule. `css-layout` kept the SVG `display: block`. No guide covered a random idle joystick tilt or a bird's-eye knob throw.
- **Would I have done this anyway?**: partially. Immediate A/B press, lower pipes, and a knob that follows the arrow were the request. The native press states, reduced-motion cut, and safe-area padding came from the guides.
- **Verdict**: helped

### 2026-12-19: Flappy play area under the screen chrome

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5), worktree `prototype/controls-across-devices`
- **Queries**: `stack header above content` → stack-drill-down, content-first-noise-reduction, responsive-table, state-aware-sticky-headers, breadcrumbs, shrinking-header-on-scroll, card, navbar, scrollability-affordance-hints, toolbar; rephrase `header and remaining content` → card, state-aware-sticky-headers, shrinking-header-on-scroll, content-first-noise-reduction, responsive-table, css-layout, calculate-event-differentials, privacy, sortable-table, prerendering-custom-elements; `readable text size` → visually-stable-mixed-fonts, visually-stable-font-fallbacks, respect-os-text-scale, contrast-color, improve-text-layout-and-legibility, typography, fluid-scaling, form-factor-adaptation, responsive-design, responsive-table; `safe area insets` → form-factor-adaptation, viewport-aware-dropdowns, custom-text-decorations, persistent-app-tours, navbar, menu, shaped-cutouts, css-layout, stack-drill-down, respect-os-text-scale; `full screen tap target` → tabs, pull-to-reveal, accessibility, navigation-drawer, form-factor-adaptation, forms, drag, swipe-to-remove, natural-interactions, responsive-table
- **Retrieved**: `css-layout`, `typography`, `form-factor-adaptation`, `respect-os-text-scale`, `toolbar`
- **What it changed**: Flappy’s screen is a two-row grid, chrome then playfield, so the pipes no longer sit under the level labels. The screen is a column of items, which `css-layout` treats as grid when the skeleton is defined first (`grid-template-rows: auto 1fr`). The SVG stays `display: block`. The jump hint is `1.5rem` with unitless line-height, because "DON'T use `px` for font-size. Prefer `rem`". The hint stays at the bottom with safe-area padding. The chrome is still not a toolbar: a toolbar is "only for controls that act on something else". `respect-os-text-scale` kept the larger rem size; the prototype still has no `text-scale` meta.
- **Would I have done this anyway?**: partially. Putting Flappy under the chrome and enlarging the hint were the request. The two-row grid, rem type, and refusing `role="toolbar"` came from the guides.
- **Verdict**: helped

### 2026-12-19: Cabinet Flappy fill, smaller d-pad, small-screen pause variants

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5), worktree `prototype/controls-across-devices`
- **Queries**: `icon button pause` → icons, custom-button-actions, copy-button, navigation-drawer, menu, form-factor-adaptation, navbar, motion, context-menu, html; `touch target buttons` → form-factor-adaptation, accessibility, context-menu, custom-button-actions, copy-button, swipe-to-remove, interest-triggered-action-previews, drag, natural-interactions, swipe-to-reveal; `svg viewbox scaling` → accessibility, icons, complex-shapes, shaped-cutouts, respect-os-text-scale, fluid-scaling, checkbox, individual-transform-properties, swipe-to-remove, typography; `modal dialog focus` → dialog, accessibility, declarative-dialog-popover-control, html, light-dismiss-a-dialog, platform-controls-dismiss-dialog, prevent-page-scroll-under-modal-dialog, persistent-top-layer-ui, navigation-drawer, persistent-app-tours; `safe area insets` → form-factor-adaptation, viewport-aware-dropdowns, custom-text-decorations, persistent-app-tours, navbar, menu, shaped-cutouts, css-layout, stack-drill-down, respect-os-text-scale
- **Retrieved**: `html`, `accessibility`, `form-factor-adaptation`, `icons`, `dialog`, `natural-interactions`, `css-layout`, `fluid-scaling`
- **What it changed**: Each small-screen pause control is a native `<button>` with the accessible name Pause, because "DO use `<button>` for triggered actions" and "Give every icon-only button an accessible name". The pause glyph is inline SVG with `aria-hidden="true"`. Targets stay at least 44×44 CSS pixels, and the thumb-zone pause sits in the safe area ("at least 44×44 on touch screens", "pad fixed and edge-anchored UI by the safe-area insets"). Cabinet Flappy uses a wider viewBox so the placeholder fills the playfield; the SVG stays `display: block`. The existing pause overlay is still the prototype’s stand-in; `dialog` still wants a native modal with `showModal()` and no `role="dialog"`. The d-pad stays four named buttons, a bit smaller, with 44px minima. No guide covered spreading placeholder pipes across a wide playfield.
- **Would I have done this anyway?**: partially. Filling the cabinet playfield, shrinking the d-pad, and trying three pause placements were the request. Native named pause buttons, 44px targets, and safe-area placement came from the guides.
- **Verdict**: helped

### 2026-12-19: Small-screen logo pause badge styles

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5), worktree `prototype/controls-across-devices`
- **Queries**: `badge icon overlay` → icons, skeleton, swipe-to-remove, contrast-color, menu, navigation-drawer, copy-button, rating, usage-aware-component-variations, precise-text-alignment; `icon button contrast` → icons, color, copy-button, visual-effects, contrast-color, accessibility, form-factor-adaptation, checkbox, menu, navbar; `touch target buttons` → form-factor-adaptation, accessibility, context-menu, custom-button-actions, copy-button, swipe-to-remove, interest-triggered-action-previews, drag, natural-interactions, swipe-to-reveal; `accessible name button` → accessibility, forms, icons, form-factor-adaptation, context-menu, copy-button, html, custom-button-actions, accordion, accessible-generated-content
- **Retrieved**: `icons`, `color`, `contrast-color`, `accessibility`, `form-factor-adaptation`, `html`, `natural-interactions`
- **What it changed**: The small-screen pause control stays a native button named Pause. The yellow badge and pause bars are decorative (`aria-hidden="true"`), because "Mark decorative SVGs with `aria-hidden="true"` and give the containing control its own accessible name." Badge glyphs use a dark fallback, then `contrast-color()` on the yellow fill ("Set the `color` property using the `contrast-color()` function, passing the background color"). Icon contrast stays at least 3:1. The logo button keeps a 44×44 target. Forced Colors uses `Canvas`, `CanvasText`, and a `CanvasText` border, because "Define system color fallbacks for color tokens using `@media (forced-colors: active)`." No guide prescribed a corner badge on a logo.
- **Would I have done this anyway?**: partially. A yellow pause badge on the TDL mark was the request. The named button, decorative glyph, contrast-color fallback, 44px target, and forced-colors pair came from the guides.
- **Verdict**: helped

### 2026-12-19: Small-screen logo and pause fade or morph

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5), worktree `prototype/controls-across-devices`
- **Queries**: `reduced motion animation` → motion, animate-element-entry-exit, anchor-positioning-tab-underline, animate-to-from-top-layer, parallax-scroll-effects, directional-navigation-transitions, physics-based-easing, dynamic-sibling-animations, spinner, animate-to-intrinsic-sizes; `crossfade element swap` → stack-drill-down, breadcrumbs, tabs, group-element-transitions, move-dom-element-without-losing-state, animate-element-entry-exit, scoped-component-transitions, same-document-transitions, visually-stable-font-fallbacks, copy-button; `icon morph animation` → same-document-transitions, hovercard, consistent-cross-document-transitions, icons, tabs, swipe-to-remove, rating, navigation-drawer, motion, accordion; `accessible name button` → accessibility, forms, icons, form-factor-adaptation, context-menu, copy-button, html, custom-button-actions, accordion, accessible-generated-content; `autoplay looping animation` → carousel, lazy-load-video-and-audio, motion, carousel-slide-effects, scroll-entry-exit-effects, scrollytelling, animate-element-entry-exit, parallax-scroll-effects, scrollability-affordance-hints, dynamic-sibling-animations
- **Retrieved**: `motion`, `animate-element-entry-exit`, `accessibility`, `icons`, `form-factor-adaptation`, `html`, `natural-interactions`, `same-document-transitions`
- **What it changed**: Fade and morph animate `opacity`, `scale`, and `rotate` only, because "Prefer to animate `opacity` and `transform`". The loop is opt-in under `@media (prefers-reduced-motion: no-preference)` ("Default to the static state and enable the animation inside `@media (prefers-reduced-motion: no-preference)`"). Reduced motion and **hold swap** keep the logo and the corner badge, so the control is not left at `opacity: 0` ("When you turn off an animation, make sure the element still ends in its final state"). The swap is slower than three flashes a second. The prototype bar's hold checkbox is the visible stop for motion that starts by itself and lasts more than five seconds ("needs a visible control to pause, stop, or hide it"). The logo stays a named Pause button; the swapping faces are decorative. `same-document-transitions` did not apply: a looping HUD swap is not a page-state morph, and "DO NOT transition elements with active animations." `animate-element-entry-exit` did not apply: neither face is inserted or removed. No guide prescribed a logo-to-pause morph.
- **Would I have done this anyway?**: partially. Trying a periodic fade or morph was the request. The compositor properties, reduced-motion static fallback, hold control, and keeping the final visible state came from the guides.
- **Verdict**: helped

### 2026-12-19: Fade pause glyph, idle logo, and scale

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5), worktree `prototype/controls-across-devices`
- **Queries**: `icon button contrast` → icons, color, copy-button, visual-effects, contrast-color, accessibility, form-factor-adaptation, checkbox, menu, navbar; `reduced motion animation` → motion, animate-element-entry-exit, anchor-positioning-tab-underline, animate-to-from-top-layer, parallax-scroll-effects, directional-navigation-transitions, physics-based-easing, dynamic-sibling-animations, spinner, animate-to-intrinsic-sizes; `decorative image alt` → accessibility, accessible-generated-content, html, deliver-optimized-decorative-images, optimize-image-priority, resolution-optimized-pseudo-elements, shaped-cutouts, icons, form-factor-adaptation, performance; `scale fade animation` → tabs, individual-transform-properties, scrollability-affordance-hints, scroll-entry-exit-effects, single-line-overflow, carousel-slide-effects, physics-based-easing, scroll-progress-indicator, teaser, animate-element-entry-exit
- **Retrieved**: `icons`, `color`, `motion`, `html`, `accessibility`, `form-factor-adaptation`, `individual-transform-properties`
- **What it changed**: The fade pause glyph is an inline SVG in `currentColor`, sized to the logo, with no yellow disc. Icon contrast stays at least 3:1 against the screen ("all icons have a contrast of at least 3:1 against their backgrounds"). Forced Colors paints the glyph `CanvasText`. The fade animates `opacity` and `scale`, and both faces start at `scale: 1` so a transform does not create a stacking context only mid-animation ("apply an identity transformation to the base element"). Resting frames and the end of the loop return to scale 1. Reduced motion and hold swap keep the logo visible. On idle small screens the mark is the decorative `<img alt="TDL">` and the Pause button is hidden, so a static image is not left in the tab order ("Don't apply `tabindex="0"` to static, non-interactive, and hidden elements"). The play control stays a named button. `contrast-color` no longer applies to the fade glyph, because there is no yellow fill.
- **Would I have done this anyway?**: partially. A white pause glyph the size of the logo, a little scale, and a decorative idle mark were the request. The 3:1 icon contrast, identity scale, reduced-motion static logo, and taking the idle button out of the tree came from the guides.
- **Verdict**: helped

### 2026-12-19: Pixel hexagon pause glyph

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5), worktree `prototype/controls-across-devices`
- **Queries**: `pixelated svg icon` → icons, swipe-to-remove, accessibility, shaped-cutouts, accordion, checkbox, complex-shapes, accessible-generated-content, rating, html; `icon button contrast` → icons, color, copy-button, visual-effects, contrast-color, accessibility, form-factor-adaptation, checkbox, menu, navbar; `crisp scaled image` → icons, respect-os-text-scale, html, complex-shapes, resolution-optimized-pseudo-elements, deliver-optimized-decorative-images, performance, accessibility, precise-text-alignment, interactive-content-reveal
- **Retrieved**: `icons`, `color`, `html`, `accessibility`, `complex-shapes`
- **What it changed**: The fade pause face is an inline SVG of 1×1 rects, `fill="currentColor"`, `shape-rendering="crispEdges"`, so the hexagon and bars stay blocky at the logo size. Inline SVG was the right technique because the glyph is custom pixel art that CSS must recolor ("Do you need to reach inside the icon beyond color?"). The SVG stays decorative (`aria-hidden="true"`) and the button keeps the name Pause ("Mark decorative SVGs with `aria-hidden="true"` and give the containing control its own accessible name"). Contrast stays at least 3:1. Forced Colors still paints `CanvasText`. `complex-shapes` did not apply: the hexagon is drawn, not used as a mask. No guide prescribed matching a pixel logo outline.
- **Would I have done this anyway?**: partially. A pixel hexagon pause mark was the request. Inline decorative SVG, `currentColor`, and the 3:1 contrast check came from the guides.
- **Verdict**: helped

### 2026-12-19: Pause logo image fade

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5), worktree `prototype/controls-across-devices`
- **Queries**: `optimize content images` → optimize-image-priority, optimize-preload-priority, performance, optimize-script-priority, resolution-optimized-pseudo-elements, deliver-optimized-decorative-images, html, defer-rendering-heavy-content, consistent-cross-document-transitions, accessibility; `reduced motion animation` → motion, animate-element-entry-exit, anchor-positioning-tab-underline, animate-to-from-top-layer, parallax-scroll-effects, directional-navigation-transitions, physics-based-easing, dynamic-sibling-animations, spinner, animate-to-intrinsic-sizes; `crossfade stacked images` → html, deliver-optimized-decorative-images, resolution-optimized-pseudo-elements, dark-mode, consistent-cross-document-transitions, responsive-table, optimize-image-priority, performance, complex-shapes, same-document-transitions; `decorative image alt` → accessibility, accessible-generated-content, html, deliver-optimized-decorative-images, optimize-image-priority, resolution-optimized-pseudo-elements, shaped-cutouts, icons, form-factor-adaptation, performance
- **Retrieved**: `deliver-optimized-decorative-images`, `optimize-image-priority`, `motion`, `html`, `accessibility`, `icons`
- **What it changed**: The fade pause face is `tdl-logo-pause.png`, an `<img>` with `width` and `height` and `alt=""`, stacked on the TDL logo. It is on screen at the start of play and is not the LCP image, so `fetchpriority` and `loading` are omitted ("If an image should have normal loading priority, omit the `fetchpriority` attribute entirely."). `image-set()` did not apply: the mark is a content image so it can stay decorative with empty alt ("Do apply `alt=""` to decorative visuals"). The fade still animates `opacity` and `scale`. Reduced motion keeps the fade and only changes the timing ("Use `@media (prefers-reduced-motion: reduce)` when the reduced-motion strategy is to change animation parameters"): a quicker fade and a longer hold, so the pause image stays up long enough to read. The loop stays slower than three flashes a second. Hold swap freezes on the pause image. The prototype bar still has hold swap for motion that starts by itself ("needs a visible control to pause, stop, or hide it").
- **Would I have done this anyway?**: partially. Using the supplied pause image, starting on pause, and a slower reduced-motion loop were the request. Empty alt, width and height, omitted fetchpriority, and changing animation parameters under reduced motion came from the guides.
- **Verdict**: helped

### 2026-12-19: Static pause logo on small screens

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5), worktree `prototype/controls-across-devices`
- **Queries**: `decorative image alt` → accessibility, accessible-generated-content, html, deliver-optimized-decorative-images, optimize-image-priority, resolution-optimized-pseudo-elements, shaped-cutouts, icons, form-factor-adaptation, performance; `icon button contrast` → icons, color, copy-button, visual-effects, contrast-color, accessibility, form-factor-adaptation, checkbox, menu, navbar; `optimize content images` → optimize-image-priority, optimize-preload-priority, performance, optimize-script-priority, resolution-optimized-pseudo-elements, deliver-optimized-decorative-images, html, defer-rendering-heavy-content, consistent-cross-document-transitions, accessibility
- **Retrieved**: `html`, `accessibility`, `icons`, `form-factor-adaptation`, `optimize-image-priority`, `color`
- **What it changed**: Small-screen play now shows only `tdl-logo-pause.png` inside a named Pause button. The image keeps `alt=""`, `width`, and `height`, because "Do apply `alt=""` to decorative visuals" and "specify `width` and `height` on all `<img>` tags". `fetchpriority` stays omitted ("If an image should have normal loading priority, omit the `fetchpriority` attribute entirely."). The button keeps a 44×44 target ("at least 44×44 on touch screens"). Idle small screens and the cabinet keep the decorative TDL `<img alt="TDL">`, and the Pause button is hidden so it is not left in the tab order. Forced Colors keeps the existing mark treatment and a Highlight focus ring. `deliver-optimized-decorative-images` was not retrieved: the pause face is a supplied PNG content image, not a CSS background. Motion guides were not needed after the fade was dropped.
- **Would I have done this anyway?**: partially. A static pause logo on small screens and the TDL mark on the cabinet were the request. Empty alt, width and height, omitted fetchpriority, the 44px target, and taking the idle button out of the tree came from the guides.
- **Verdict**: helped

### 2026-12-19: D-pad only during play, faded and inert while paused

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5), worktree `prototype/controls-across-devices`
- **Queries**: `inert background modal` → html, accessibility, prevent-page-scroll-under-modal-dialog, navigation-drawer, persistent-app-tours, platform-controls-dismiss-dialog, dialog, light-dismiss-a-dialog, declarative-dialog-popover-control, persistent-top-layer-ui; `disable controls overlay` → html, interactive-content-reveal, overflow-clipping-control, accessibility, scoped-component-transitions, animate-to-from-top-layer, motion, forms, 2d-panning, toolbar; `stacking overlay dim` → individual-transform-properties, stack-drill-down, animate-to-from-top-layer, navigation-drawer, css-layout, scoped-component-transitions, highlight-text-ranges, contrast-color, breadcrumbs, visual-effects; `modal dialog focus` → dialog, accessibility, declarative-dialog-popover-control, html, light-dismiss-a-dialog, platform-controls-dismiss-dialog, prevent-page-scroll-under-modal-dialog, persistent-top-layer-ui, navigation-drawer, persistent-app-tours
- **Retrieved**: `dialog`, `html`, `accessibility`, `css-layout`
- **What it changed**: The d-pad now shows only during Snake play. While the pause menu is open it stays visible behind the overlay and is `inert`, because a custom overlay should "apply `inert` to outside content" and the overlay must not sit inside that inert subtree. The d-pad moved inside the screen so the overlay can cover it; raising the screen above a sibling d-pad hid it completely. Native `<dialog>` remains the settled pause menu for the real game ("Use the native `<dialog>` element"); this prototype still uses its existing overlay. Idle small screens keep the decorative TDL mark. While paused, that mark returns in the chrome.
- **Would I have done this anyway?**: partially. Play-only d-pad, fade behind the overlay, and restoring the TDL mark were the request. `inert` on the d-pad, keeping the overlay outside that inert subtree, and not treating the prototype overlay as a native dialog came from the guides.
- **Verdict**: helped

### 2026-12-20: Pixel wipe prototype

- **Context**: [Pixel wipe](https://github.com/dshijakovskiTDL/game-dev-lab/issues/15), worktree `prototype/pixel-wipe`
- **Queries**: `reduced motion animation` → motion, animate-element-entry-exit, anchor-positioning-tab-underline, animate-to-from-top-layer, parallax-scroll-effects, directional-navigation-transitions, physics-based-easing, dynamic-sibling-animations, spinner, animate-to-intrinsic-sizes; `avoid flashing content` → motion, flicker-free-client-side-ab-testing, consistent-cross-document-transitions, performance, out-of-order-html-streaming, state-aware-sticky-headers, same-document-transitions, scroll-completion-effects, css, directional-navigation-transitions; `same document transitions` → same-document-transitions, cross-document-transitions, consistent-cross-document-transitions, scoped-component-transitions, directional-navigation-transitions, group-element-transitions, dynamic-sort, motion, hovercard, animate-element-entry-exit; `canvas animation loop` → large-scene-rendering, interactive-content-in-3d-scenes, expose-canvas-content-to-browser-features, apply-webgl-shaders, export-html-media-from-canvas, efficient-background-processing, cpp-on-the-web, data-parallel-computation, carousel, stack-drill-down; `photosensitive flash limit` → motion, performance, improve-text-layout-and-legibility, single-line-overflow, interactive-content-reveal, dark-mode-toggle, prerendering-custom-elements, typography, dark-mode, form-fields-automatically-fit-contents; `accessibility reduced motion` → motion, directional-navigation-transitions, accessibility, interactive-content-reveal, spinner, same-document-transitions, animate-element-entry-exit, anchor-positioning-tab-underline, natural-interactions, animate-to-from-top-layer
- **Retrieved**: `motion`, `same-document-transitions`, `directional-navigation-transitions`, `dynamic-sibling-animations`, `accessibility`
- **What it changed**: The wipe is a short canvas cover, skipped entirely under reduced motion so the screen cuts while the level-complete message and level intro still appear ("Use `@media (prefers-reduced-motion: no-preference)` when the reduced-motion strategy is to **not have the animation at all**"). Each cell changes once, so the fill stays under three flashes a second ("Never include rapid light-to-dark flashing... nothing flashes more than three times in any one-second period"). The canvas is `aria-hidden="true"`. View Transitions were not used: they crossfade snapshots, and the settled run flow already ruled them out for this wipe. `dynamic-sibling-animations` did not apply: the stagger is a canvas grid, not sibling DOM nodes. Focus moves to the new heading after the wipe ends.
- **Would I have done this anyway?**: partially. A pixel grid wipe and a reduced-motion cut were already in the ticket. Skipping the animation entirely under reduced motion, the flash-limit check, and hiding the decorative canvas came from the guides.
- **Verdict**: helped

### 2026-12-20: Drop screen transitions

- **Context**: [Pixel wipe](https://github.com/dshijakovskiTDL/game-dev-lab/issues/15)
- **Queries**: `same document transitions` → same-document-transitions, cross-document-transitions, consistent-cross-document-transitions, scoped-component-transitions, directional-navigation-transitions, group-element-transitions, dynamic-sort, motion, hovercard, animate-element-entry-exit
- **Retrieved**: `motion`, `same-document-transitions`
- **What it changed**: Screen changes stay instant cuts, with no wipe and no View Transition. That matches the default static view ("Consider defaulting to static states and allowing users to opt in to motion.") and avoids a morph the run does not need. Focus still moves to the new heading after the cut ("Shift focus programmatically to an updated page heading or view container"). Pause still fades, as already settled.
- **Would I have done this anyway?**: yes. Dropping transitions was Daniel's decision. The guides did not argue for adding a wipe back.
- **Verdict**: neutral

### 2026-12-20: Build the milestone 1 cabinet shell

- **Context**: milestone 1, Shell + tooling, branch `feat/shell-tooling`
- **Queries**: `confirmation modal dialog` → dialog, declarative-dialog-popover-control, platform-controls-dismiss-dialog, html, prevent-page-scroll-under-modal-dialog, light-dismiss-a-dialog, accessibility, persistent-top-layer-ui, navigation-drawer, persistent-toast-notifications; `reduced motion animation` → motion, animate-element-entry-exit, animate-to-from-top-layer, directional-navigation-transitions, spinner; `form factor adaptation` → form-factor-adaptation, usage-aware-component-variations, card; `keyboard accessibility controls` → accessibility, html, natural-interactions, form-factor-adaptation; `copy to clipboard` → copy-button, html, js; `container query layout` → size-aware-styling, form-factor-adaptation, css-layout, fluid-scaling, responsive-design; `canvas game rendering` → expose-canvas-content-to-browser-features, large-scene-rendering, performance; `decorative image alt` → accessibility, html, icons, optimize-image-priority; `prevent page scroll modal` → prevent-page-scroll-under-modal-dialog, dialog; `focus heading view change` → accessibility, html, same-document-transitions; `theme switcher colors` → color, contrast-color, dark-mode-toggle; `progress indicator bar` → progress, progress-ring
- **Retrieved**: `dialog`, `platform-controls-dismiss-dialog`, `prevent-page-scroll-under-modal-dialog`, `html`, `accessibility`, `motion`, `form-factor-adaptation`, `copy-button`, `css-layout`, `progress`, `color`, `natural-interactions`, `contrast-color`, `icons`, `fluid-scaling`, `responsive-design`
- **What it changed**: The pause menu is a native modal `<dialog>` opened with `showModal()`, named by its heading, dismissed with Esc, and not light-dismissed ("DON'T add `role="dialog"`, `aria-modal`, a focus trap, `inert` toggling or an `Esc` handler."). Scroll chaining is contained with `overscroll-behavior` on the dialog and backdrop. Screen chrome uses a native `<progress>` bar. Images keep `alt`, width, and height. Decorative play/pause SVGs are `aria-hidden`. Cabinet sizes stay in container query units ("Use container query units (`cqi`, `cqb`, etc.) to set sizes relative to the container's dimensions."). Touch targets stay at least 24×24, and 44×44 on a coarse pointer. Reduced motion leaves stick tilt, blink, and drift still unless opted in. A Pause background control was added because auto-running drift lasts more than five seconds ("Any moving, blinking, or scrolling content that starts automatically, lasts more than five seconds, and is shown alongside other content needs a visible control to pause, stop, or hide it"). Focus moves to the new screen heading, Restart on a loss, and Continue on the pause menu. Modern Web Guidance gated `expose-canvas-content-to-browser-features` as a volatile canvas-html guide, so the play canvas stays a 2D bitmap with HTML chrome. `copy-button` invoker commands were not used: Give Daniel an A writes a settled clipboard string, then a confirmation card.
- **Would I have done this anyway?**: partially. Native dialog, progress, and cabinet look were already settled. The drift pause control, dialog scroll containment, and canvas-html gate came from the guides.
- **Verdict**: helped

### 2026-12-20: Theme favicons

- **Context**: milestone 1 follow-up, branch `feat/shell-tooling`
- **Queries**: `page favicon icon` → icons, install-web-app, swipe-to-remove, accordion, resolution-optimized-pseudo-elements, rating, precise-text-alignment, checkbox, navigation-drawer, dark-mode-toggle; `theme color favicon` → dark-mode, dark-mode-toggle, component-specific-light-dark-theme, brand-consistent-forms, color, skeleton, browser-ui-theming, icons, contrast-color, visual-effects; `optimize content images` → optimize-image-priority, optimize-preload-priority, performance, optimize-script-priority, resolution-optimized-pseudo-elements, deliver-optimized-decorative-images, html, defer-rendering-heavy-content, consistent-cross-document-transitions, accessibility; `link rel icon` → install-web-app, consistent-cross-document-transitions, icons, secure-external-subresources, optimize-preload-priority, breadcrumbs, accordion, forms, card, navbar
- **Retrieved**: `html`, `icons`, `optimize-image-priority`
- **What it changed**: The page favicon is a WebP `<link rel="icon">` that starts as Cherry and swaps with the cabinet theme. Favicon is not an LCP image, so `fetchpriority` stays omitted ("If an image should have normal loading priority, omit the `fetchpriority` attribute entirely."). The CSS icon engine did not apply: a favicon is a document icon, not an in-page glyph. No retrieved guide prescribed theme-swapped favicons.
- **Would I have done this anyway?**: yes. Theme-colored TDL favicons were the request. Omitting fetchpriority came from the image-priority guide.
- **Verdict**: neutral

### 2026-12-20: Switch theme favicons to ICO

- **Context**: milestone 1 follow-up, branch `feat/shell-tooling`
- **Queries**: `link rel icon` → install-web-app, consistent-cross-document-transitions, icons, secure-external-subresources, optimize-preload-priority, breadcrumbs, accordion, forms, card, navbar
- **Retrieved**: none. The results did not cover document favicons, so I did not retrieve unrelated guides.
- **What it changed**: nothing. The theme favicons moved from WebP to the supplied ICO files; the `<link rel="icon">` swap stayed the same.
- **Would I have done this anyway?**: yes. Using the new ICO files was the request.
- **Verdict**: neutral

### 2026-12-20: Screen-only pause overlay, confirm card, and heading focus

- **Context**: milestone 1 follow-up, branch `feat/shell-tooling`
- **Queries**: `modal dialog backdrop` → light-dismiss-a-dialog, prevent-page-scroll-under-modal-dialog, navigation-drawer, dialog, platform-controls-dismiss-dialog, animate-to-from-top-layer, html, declarative-dialog-popover-control, persistent-top-layer-ui, accessibility; `focus visible outline` → accessibility, natural-interactions, forms, switch, toolbar, slider, card, autofill-highlight-inputs, custom-text-decorations, menu; `confirmation modal dialog` → dialog, declarative-dialog-popover-control, platform-controls-dismiss-dialog, html, prevent-page-scroll-under-modal-dialog, light-dismiss-a-dialog, accessibility, persistent-top-layer-ui, navigation-drawer, persistent-toast-notifications; `container query layout` → size-aware-styling, form-factor-adaptation, css-layout, fluid-scaling, usage-aware-component-variations, responsive-design, content-based-styling, state-aware-sticky-headers, card, styling-web-components; `programmatic heading focus` → accessibility, html, persistent-app-tours, scroll-completion-effects, stack-drill-down, form-factor-adaptation, menu, spatial-navigation, dialog, tabs
- **Retrieved**: `dialog`, `prevent-page-scroll-under-modal-dialog`, `html`, `accessibility`, `platform-controls-dismiss-dialog`, `natural-interactions`, `css-layout`, `fluid-scaling`, `responsive-design`
- **What it changed**: The pause menu stays a native modal opened with `showModal()`, with no extra inert layer or Esc handler ("DON'T add `role="dialog"`, `aria-modal`, a focus trap, `inert` toggling or an `Esc` handler."). The visible dim stays on the screen-sized dialog because `::backdrop` covers the viewport. Scroll containment stays on the dialog and backdrop ("::backdrop is not a scroll container by default, so it would ignore overscroll-behavior"). Pause-menu `cqi` still falls back to the small viewport while the dialog sits outside the screen container ("Don't rely on container query units inside descendants of a non-qualifying ancestor; they fall back to the small viewport."). Screen headings stay `h1` with `tabindex="-1"` and still receive focus on a screen change ("Shift focus programmatically to an updated page heading or view container"). Their outline is hidden to match the prototype; the accessibility guide's replacement-ring rule is for keyboard-operable controls, and these headings are not in the tab order.
- **Would I have done this anyway?**: partially. Pinning the overlay to the screen, shrinking the confirm card, and hiding the heading outline were the request. Keeping the native modal, backdrop scroll rules, and `h1` screen headings came from the guides.
- **Verdict**: helped

### 2026-12-20: Start-screen prompt size and blink

- **Context**: milestone 1 follow-up, [PR #18](https://github.com/dshijakovskiTDL/game-dev-lab/pull/18), branch `feat/shell-tooling`
- **Queries**: `reduced motion blink animation` → motion, directional-navigation-transitions, animate-element-entry-exit, animate-to-from-top-layer, anchor-positioning-tab-underline, dynamic-sibling-animations, physics-based-easing, spinner, parallax-scroll-effects, same-document-transitions
- **Retrieved**: `motion`
- **What it changed**: Nested `<p class="blink">` inside `<div class="story-prompts">` so the existing `.story-prompts .blink` size and blink rules match. The blink stays inside `@media (prefers-reduced-motion: no-preference)` so reduced motion keeps a static prompt ("Use `@media (prefers-reduced-motion: no-preference)` when the reduced-motion strategy is to not have the animation at all") and stays below the 3-flashes-per-second limit at 1.2s.
- **Would I have done this anyway?**: yes. The CSS was already written for `.story-prompts .blink`; only the HTML nesting was missing.
- **Verdict**: neutral

### 2026-12-20: Larger A/B button labels and joystick knob

- **Context**: milestone 1 follow-up, [PR #18](https://github.com/dshijakovskiTDL/game-dev-lab/pull/18), branch `feat/shell-tooling`
- **Queries**: `fluid button text sizing` → respect-os-text-scale, fluid-scaling, typography, form-factor-adaptation, css-layout, size-aware-styling, navbar, accessibility, form-fields-automatically-fit-contents, card
- **Retrieved**: `fluid-scaling` (already retrieved in this session)
- **What it changed**: Bumped `.d-btn` font size to `clamp(1.1rem, calc(6.2 * var(--ctrl)), 1.55rem)` and `.d-stick .knob` inline-size from `58%` to `72%`. Kept `clamp()` with `rem` bounds and a max/min ratio well under 2.5 ("the maximum size must not be more than 2.5 times the minimum size").
- **Would I have done this anyway?**: yes. Larger A/B letters and a bigger joystick knob were the request.
- **Verdict**: neutral

### 2026-12-20: Landscape phone sizing, fullscreen on Start, and installable manifest

- **Context**: milestone 1 follow-up, [PR #18](https://github.com/dshijakovskiTDL/game-dev-lab/pull/18), branch `feat/shell-tooling`, Xiaomi 14T Pro reference (about 905×407 CSS px landscape, about 905×351 with Chrome's toolbar)
- **Queries**: `fullscreen web app` → persistent-top-layer-ui, install-web-app, html, …; `hide browser address bar` → content-first-noise-reduction, form-factor-adaptation, …; `dynamic viewport units mobile` → css-layout, responsive-design, form-factor-adaptation, fluid-scaling, …
- **Retrieved**: `form-factor-adaptation`. `install-web-app` was gated as a volatile feature (`navigator.install`) and not unlocked.
- **What it changed**: Small-layout sizes now use a `--su` unit of `min(1cqi, 1.45cqb)`, so text and HUD follow the screen height on a wide landscape phone ("Use container queries instead of viewport-width media queries for component layout"). Touch targets keep their 44px minimum on the d-pad buttons and pause button ("at least 44×44 on touch screens"). `viewport-fit=cover` and the safe-area insets on the d-pad stayed as they were. Fullscreen and the web app manifest came from the platform docs, not the guide; no `navigator.install` code was written.
- **Would I have done this anyway?**: partially. Fullscreen and the manifest were the user's choice. Keeping the 44px touch minimum while shrinking the d-pad came from the guide.
- **Verdict**: helped

### 2026-12-20: Initial boot loading screen to prevent cabinet flash on phones

- **Context**: milestone 1 follow-up, [PR #18](https://github.com/dshijakovskiTDL/game-dev-lab/pull/18), branch `feat/shell-tooling`
- **Queries**: `loading screen initial load flash` → performance, out-of-order-html-streaming, lazy-load-video-and-audio, dark-mode, scroll-target-on-load, custom-elements, prerendering-custom-elements, stack-drill-down, consistent-cross-document-transitions, detect-initial-visibility-state; `splash screen perceived performance` → performance, consistent-cross-document-transitions, interaction-paint-timing, …
- **Retrieved**: none (no guide specifically covered an HTML/CSS initial boot cover for SSR-to-client layout detection).
- **What it changed**: nothing from the guides. Added `data-boot="loading"` on `<html>` and a `.boot-screen` (`role="status"`, `aria-live="polite"`) in `src/index.html` with a pixelated `VT323` "GameDevLab is starting..." label on `#24102a` (blinking only under `prefers-reduced-motion: no-preference`), hidden once `afterNextRender` resolves `data-layout`.
- **Would I have done this anyway?**: yes.
- **Verdict**: miss

### 2026-12-20: Snake d-pad arrows stacked in a corner

- **Context**: milestone 1 follow-up, [PR #18](https://github.com/dshijakovskiTDL/game-dev-lab/pull/18), branch `feat/shell-tooling`
- **Queries**: none. This was a markup bug: the d-pad buttons lacked the `data-dir` attributes their positioning CSS selects on, so all four arrows stacked at the top-left.
- **Retrieved**: none
- **What it changed**: nothing from the guides. Added `data-dir` and the `is-down` pressed class to each d-pad button, matching the prototype. The buttons keep their 44px minimum and `aria-label`s.
- **Would I have done this anyway?**: yes.
- **Verdict**: miss

### 2026-12-20: Wider and taller level progress bar

- **Context**: milestone 1 follow-up, [PR #18](https://github.com/dshijakovskiTDL/game-dev-lab/pull/18), branch `feat/shell-tooling`
- **Queries**: `progress bar sizing touch` → progress, progress-ring, spinner; `form-factor-adaptation` retrieved for size targets.
- **Retrieved**: `form-factor-adaptation`, `progress` search result only.
- **What it changed**: `.d-progress .bar` inline size 22 → 28.6 units of `--su` (30% wider), block size `0.45rem` → `0.6rem` (about 2.4px taller). The bar is decorative status, not a touch target, so no 44px minimum applies. It stays a native `<progress>` with its existing track and fill pseudo-elements.
- **Would I have done this anyway?**: yes. The size was the request.
- **Verdict**: neutral

### 2026-12-20: Portrait prompt copy for fullscreen tap

- **Context**: milestone 1 follow-up, [PR #18](https://github.com/dshijakovskiTDL/game-dev-lab/pull/18), branch `feat/shell-tooling`
- **Queries**: `tap to enter fullscreen orientation lock prompt` → persistent-top-layer-ui, natural-interactions, web-components (no guide covered fullscreen copy or orientation-lock prompts).
- **Retrieved**: none
- **What it changed**: copy only. The portrait prompt in `src/app/app.html` now reads "Tap to rotate the screen and play". The tap runs `requestFullscreen` and then `screen.orientation.lock('landscape')`, which works on Android Chrome. iOS Safari supports neither, so the wording is wrong there.
- **Would I have done this anyway?**: yes, the copy was the request.
- **Verdict**: neutral

### 2026-12-20: Body overflow clip on phones

- **Context**: milestone 1 follow-up, [PR #18](https://github.com/dshijakovskiTDL/game-dev-lab/pull/18), branch `feat/shell-tooling`
- **Queries**: none new. `form-factor-adaptation` (retrieved earlier this session) says "DO NOT set `overflow-x: hidden` or `clip` on `html` or `body` to stop the page scrolling sideways: content past the edge is cut off and users can't scroll to it."
- **Retrieved**: `form-factor-adaptation` (already in session)
- **What it changed**: added `overflow: clip` to `body` in `src/styles.css`, as the user requested. I could not reproduce the overflow: at 394×875, 320×568 and 1280×560 nothing extends past the viewport. The desktop cabinet only appears at 724px tall or more, so the clip cannot cut off the cabinet. In a probe at 394 wide, a 600px element no longer scrolls the page sideways (`scrollX` stayed at 0).
- **Would I have done this anyway?**: no. The guide advises against it; I applied it because the user asked and the game is a fixed full-viewport app. The real overflow source is still unknown.
- **Verdict**: miss

### 2026-12-20: Smaller phone d-pad without tap highlight & preloaded screen icons

- **Context**: milestone 1 follow-up, [PR #18](https://github.com/dshijakovskiTDL/game-dev-lab/pull/18), branch `feat/shell-tooling`
- **Queries**: `tap highlight touch button press feedback` → natural-interactions, copy-button, form-factor-adaptation; `preload images link rel preload` → optimize-preload-priority, performance, html, optimize-image-priority, …
- **Retrieved**: `natural-interactions`; `form-factor-adaptation` (already in session)
- **What it changed**: Shrunk the small-layout d-pad to `clamp(6.5rem, 32cqb, 8rem)` with 44px buttons, removed `-webkit-tap-highlight-color` while keeping press feedback and `:focus-visible`, and added `touch-action: none` / `user-select: none`. Added `<link rel="preload" as="image">` in `src/index.html` for all five screen icons (`tdl-logo-pixelated.webp`, `tdl-logo-pause.png`, `arrow-keys-pixelated.svg`, `wasd-keys-pixelated.svg`, `circular-dpad-pixelated.svg`).
- **Would I have done this anyway?**: partially. Keeping press feedback and the 44px touch target minimum came from `natural-interactions` and `form-factor-adaptation`.
- **Verdict**: helped

### 2026-12-20: Snake 2D canvas and win celebration

- **Context**: milestone 2 (Junior level: Snake), [PR #19](https://github.com/dshijakovskiTDL/game-dev-lab/pull/19), branch `feat/snake`
- **Queries**: `2d canvas high dpi` → expose-canvas-content-to-browser-features, export-html-media-from-canvas, large-scene-rendering, efficient-background-processing, accessibility; `reduced motion animation` → motion, animate-element-entry-exit, …
- **Retrieved**: none (search results reviewed; `motion` and `accessibility` already applied in session; canvas rendering follows settled #7/#9 specs with `devicePixelRatio` backing store, `ResizeObserver`, `role="img"` with live `aria-label`, and `prefers-reduced-motion: reduce` shortening the win celebration from 700ms to 200ms and disabling the brightness filter).
- **What it changed**: nothing beyond the settled #7 and #9 specs.
- **Would I have done this anyway?**: yes.
- **Verdict**: neutral

### 2026-12-20: Snake d-pad swipe gesture

- **Context**: milestone 2 follow-up (Junior level: Snake), [PR #19](https://github.com/dshijakovskiTDL/game-dev-lab/pull/19), branch `feat/snake`
- **Queries**: `pointer swipe gesture touch` → swipe-to-remove, accessibility, swipe-to-reveal, 2d-panning, drag, natural-interactions, …
- **Retrieved**: none (no guide specifically covers a cardinal d-pad swipe; `.d-pad` already has `touch-action: none` and `user-select: none`, and uses Pointer Events with `setPointerCapture` so swiping works alongside the 44×44 button taps).
- **What it changed**: added `swipeDirection` in `src/app/input/input.ts` and pointer-capture swipe tracking on `.d-pad` in `src/app/app.ts`/`src/app/app.html`.
- **Would I have done this anyway?**: yes.
- **Verdict**: neutral

### 2026-12-20: Snake grid lines on the scanlines

- **Context**: milestone 2 follow-up (Junior level: Snake), [PR #19](https://github.com/dshijakovskiTDL/game-dev-lab/pull/19), branch `feat/snake`
- **Queries**: `registered custom property typed length` → interactive-content-reveal, single-line-overflow, reduce-style-repetition, styling-web-components, … (none about reading `@property` lengths from script or aligning canvas to a CSS gradient).
- **Retrieved**: none
- **What it changed**: nothing from the guides. Registered `--scan-line` and `--scan-base-period` as `<length>` with `@property` so `getComputedStyle` on the canvas returns resolved px instead of the raw `cqi` text. The screen's scanline gradient now reads `--scan-period` and `--scan-offset`, which the shell sets during Snake so every cell spans a whole number of scanlines and a scanline is centred on each horizontal grid line. Checked at 844×390 (phone) and 1440×900 (cabinet).
- **Would I have done this anyway?**: yes.
- **Verdict**: neutral

### 2026-12-20: Snake grid line thickness back to 1px

- **Context**: milestone 2 follow-up (Junior level: Snake), [PR #19](https://github.com/dshijakovskiTDL/game-dev-lab/pull/19), branch `feat/snake`
- **Queries**: `thin grid line canvas crisp` → css-layout, apply-webgl-shaders, expose-canvas-content-to-browser-features, icons, precise-text-alignment, … (no guide on canvas hairline grid widths).
- **Retrieved**: none
- **What it changed**: the Snake grid draws at 1 CSS px again (`GRID_LINE_WIDTH` in `snake-minigame.ts`). The scanline period and offset alignment from the previous change stay, and the scanline thickness is still read only to centre each scanline on its grid line.
- **Would I have done this anyway?**: yes.
- **Verdict**: neutral

### 2026-12-20: Snake board fits the visible play area

- **Context**: milestone 2 follow-up (Junior level: Snake), [PR #19](https://github.com/dshijakovskiTDL/game-dev-lab/pull/19), branch `feat/snake`
- **Queries**: none new. `form-factor-adaptation` (retrieved earlier this session) covers keeping content clear of system UI with `env(safe-area-inset-*)`.
- **Retrieved**: `form-factor-adaptation` (already in session)
- **What it changed**: the Snake canvas host is now `position: absolute; inset: 0` inside a `position: relative` play area, so the canvas backing store can no longer size its own grid row (it was 422px tall in a 317px area and hid about 3 rows). On small screens the host is inset by `env(safe-area-inset-left/right/bottom)` so edge cells are not under the notch or home indicator. During Snake play the chrome gets its own grid row with equal padding above and below the labels, as in the Snake rules prototype. The board is also clipped to `visualViewport` and can re-fit until the snake takes its first step.
- **Would I have done this anyway?**: partially. The safe-area insets came from `form-factor-adaptation`; the canvas sizing loop was found by measuring in the browser.
- **Verdict**: helped

### 2026-12-20: Snake grid back behind the screen chrome

- **Context**: milestone 2 follow-up (Junior level: Snake), [PR #19](https://github.com/dshijakovskiTDL/game-dev-lab/pull/19), branch `feat/snake`
- **Queries**: none new. `form-factor-adaptation` (already in session) for the safe-area insets.
- **Retrieved**: `form-factor-adaptation` (already in session)
- **What it changed**: dropped the separate chrome row, so the Snake grid fills the whole screen behind the chrome on both layouts, as the user asked. Kept the absolutely positioned canvas host, so the canvas cannot size its own row, and on small screens the host is inset by all four `env(safe-area-inset-*)` values. Checked at 844×390 (canvas 844×390) and 1440×900 (canvas matches the screen's 733×425 inner box).
- **Would I have done this anyway?**: yes.
- **Verdict**: neutral

### 2026-12-20: Remove asymmetric safe-area inset on landscape phones

- **Context**: milestone 2 follow-up (Junior level: Snake), [PR #19](https://github.com/dshijakovskiTDL/game-dev-lab/pull/19), branch `feat/snake`
- **Queries**: none new. `form-factor-adaptation` (already in session) covers `env(safe-area-inset-*)`.
- **Retrieved**: `form-factor-adaptation` (already in session)
- **What it changed**: removed the one-sided safe-area inset on the small-screen Snake canvas host so the grid stays centred edge to edge on landscape phones.
- **Would I have done this anyway?**: yes.
- **Verdict**: neutral

### 2026-12-20: Remove redundant Restart button on loss screen

- **Context**: milestone 2 follow-up (Junior level: Snake), [PR #19](https://github.com/dshijakovskiTDL/game-dev-lab/pull/19), branch `feat/snake`
- **Queries**: none new. `accessibility` (already in session) covers focus management on screen transitions.
- **Retrieved**: `accessibility` (already in session)
- **What it changed**: removed the separate Restart button from the loss screen so the "Press ENTER / ANYWHERE to Restart" prompt is the single restart action, and moved focus landing to the loss screen heading (matching the other idle screens).
- **Would I have done this anyway?**: yes.
- **Verdict**: neutral

### 2026-12-20: Flappy Potato canvas touch input and reduced motion

- **Context**: milestone 3 (Intermediate level: Flappy Potato), branch `feat/flappy-potato`
- **Queries**: `canvas touch input`, `reduced motion animation`
- **Retrieved**: none (matches were `expose-canvas-content-to-browser-features`, `motion`, etc., which cover DOM-in-canvas export and CSS transitions rather than 2D game-loop physics, `touch-action: manipulation`, and `image-rendering: pixelated`)
- **What it changed**: nothing beyond what was already settled in [Flappy Potato rules](https://github.com/dshijakovskiTDL/game-dev-lab/issues/10#issuecomment-7874611699).
- **Would I have done this anyway?**: yes.
- **Verdict**: neutral

### 2026-12-20: Circle Drawer canvas pointer drawing and live announcements

- **Context**: milestone 4 (Senior level: Circle Drawer), branch `feat/circle-drawer`
- **Queries**: `canvas pointer drawing touch`, `live region screen reader`
- **Retrieved**: none (matches were `drag`, `accessibility`, `expose-canvas-content-to-browser-features`, `accessible-error-announcement`, etc., which cover floating-element dragging, form validation, and DOM-in-canvas export rather than freehand 2D canvas pointer capture with `touch-action: none` or dynamic game-score live-region announcements)
- **What it changed**: nothing beyond what was already settled in [Circle Drawer scoring](https://github.com/dshijakovskiTDL/game-dev-lab/issues/11#issuecomment-7876912563).
- **Would I have done this anyway?**: yes.
- **Verdict**: neutral

### 2026-12-20: Dev start toolbar touch targets on phones

- **Context**: milestone 4 follow-up (Senior level: Circle Drawer), branch `feat/circle-drawer`
- **Queries**: `touch target size` → accessibility, form-factor-adaptation, drag, swipe-to-remove, …
- **Retrieved**: `form-factor-adaptation`
- **What it changed**: the dev start toolbar buttons get a 44×44 minimum under `@media (pointer: coarse)` ("at least 44×44 on touch screens, where a fingertip is less precise than a mouse pointer"). Separately, taps on the toolbar no longer trigger the small-screen fullscreen request, which could swallow the tap before its click fired.
- **Would I have done this anyway?**: partially. The fullscreen conflict came from reading the tap handler; the coarse-pointer target size came from the guide.
- **Verdict**: helped

### 2026-12-20: Screen focus, standby, and a decorative control panel

- **Context**: 1.0.0 polish, cabinet focus management, branch `feat/screen-focus-standby`
- **Queries**: `focusable game canvas keyboard` → 2d-panning, drag, accessibility, expose-canvas-content-to-browser-features, …; `focus management accessibility` → accessibility, html, spatial-navigation, …; `focus visible outline` → accessibility, natural-interactions, …
- **Retrieved**: `accessibility`, `expose-canvas-content-to-browser-features`
- **What it changed**: the joystick and A/B buttons became plain elements under an always-on `aria-hidden` rather than `tabindex="-1"` buttons ("If an element can receive keyboard focus, it must not be hidden via `aria-hidden="true"`"; a `tabindex="-1"` button still takes focus on click). The screen gets `tabindex="0"` only because it really receives game input ("Static, non-interactive, and hidden elements … must not be focusable"). It also raised that a hidden outline needs a replacement ("Don't disable browser native focus indicators without providing a replacement"). The player chose no outline, so the standby line and frozen playfield are the only cue, which is a known gap against WCAG 2.4.7. The canvas guide was a miss: it covers exposing drawn DOM to assistive tech, not keyboard focus on a game surface.
- **Would I have done this anyway?**: partially. Scoping keys to the focused screen came from reading the code. Dropping the buttons rather than adding `tabindex="-1"` came from the guide.
- **Verdict**: helped

### 2026-12-20: Darker scrim for the pause menu and standby

- **Context**: 1.0.0 polish, standby on every screen, branch `feat/screen-focus-standby`
- **Queries**: `modal dialog backdrop scrim` → light-dismiss-a-dialog, dialog, animate-to-from-top-layer, …; `text contrast over overlay` → contrast-color, color, accessibility, …
- **Retrieved**: `dialog`, `color`
- **What it changed**: the shared `--menu-scrim` went from 0.55 to 0.8 alpha, and the standby overlay uses it too, so its text sits well above "4.5:1 for normal text" over the intro, loss and level-complete copy beneath. The standby line keeps its `CanvasText` forced-colors fallback, per "Define system color fallbacks for color tokens using `@media (forced-colors: active)`". `dialog` confirmed the existing `::backdrop` and `overscroll-behavior` setup needed no change.
- **Would I have done this anyway?**: yes. The darker value was the player's ask; the guide confirmed the contrast target.
- **Verdict**: neutral

### 2026-12-20: Skeuomorphic inset GAMEDEVLAB wordmark on the cabinet

- **Context**: 1.0.0 polish, cabinet marquee wordmark
- **Queries**: `inset engraved text shadow` → custom-text-decorations, shadow-dom, form-factor-adaptation, scrollability-affordance-hints, visual-effects, …
- **Retrieved**: `visual-effects`
- **What it changed**: `.b-marquee .title` uses `color-mix(in oklab, var(--shell-top), black 54%)` for the recessed glyph fill ("Prefer `in oklab` by default for `color-mix()`, especially when mixing neutrals") and layered `text-shadow` values ("Layer multiple shadows for realistic soft depth effects") for the top inner bevel and light-catching lower rim, with a `forced-colors: active` fallback to `CanvasText` and `text-shadow: none`.
- **Would I have done this anyway?**: mostly yes. `visual-effects` confirmed `in oklab` for `color-mix()` and layering shadows; the other search hits were misses for engraved text.
- **Verdict**: neutral

### 2026-12-20: Wider tracking and lighter recess on the GAMEDEVLAB wordmark

- **Context**: 1.0.0 polish, follow-up tweak to the inset wordmark, branch `feat/improvements`
- **Queries**: `letter spacing text tracking` → typography, improve-text-layout-and-legibility, precise-text-alignment, visually-stable-mixed-fonts, …
- **Retrieved**: none
- **What it changed**: `letter-spacing` went from `-0.03em` to `0.07em` and the recessed fill from `black 54%` to `black 34%`, so the letters read as lighter holes with air between them. Nothing in the search results covered tracking for a decorative display wordmark, so no guide was retrieved; the `typography` guide was the nearest match and was not checked against this choice.
- **Would I have done this anyway?**: yes. The player asked for both changes directly.
- **Verdict**: neutral

### 2026-12-20: Pause menu stays non-modal so the play/pause switch works

- **Context**: 1.0.0 polish, play/pause switch behaviour, branch `feat/improvements`
- **Queries**: none new. `dialog` (already in session) covers modal vs non-modal.
- **Retrieved**: `dialog` (already in session)
- **What it changed**: the pause menu now opens with `dialog.show()` rather than `showModal()`. A modal makes the whole page inert, so the play/pause switch couldn't be clicked while paused. The guide's Rule 2 covers this case ("The user keeps working in the page while the panel is open … Use `dialog.show()` only when the panel must not be in the top layer"). Escape still continues through the app's key handler, Continue is the visible close button, and the menu gets an explicit `z-index` because it is no longer in the top layer. I dropped the `:modal` and `::backdrop` rules, which no longer apply.
- **Would I have done this anyway?**: partially. The inert switch came from reading the code; the guide confirmed `show()` over `popover` for a panel pinned over the screen.
- **Verdict**: helped

### 2026-12-20: Missing perspective floor grid line under the B button

- **Context**: 1.0.0 polish, `.arcade-bg-grid` vertical perspective lines
- **Queries**: `css background gradient grid` → visual-effects, custom-text-decorations, reduce-style-repetition, progress-ring, shaped-cutouts, css-layout, …
- **Retrieved**: `visual-effects`
- **What it changed**: replaced `repeating-linear-gradient(to right, var(--grid) 0 2.4px, transparent 0 var(--cell))` on the `1600%`-wide `.arcade-bg-grid` with a tiled `linear-gradient(to right, var(--grid) 0 2.4px, transparent 0) center 0 / var(--cell) 100%`, matching the guide's vertical-stripe pattern (`background: linear-gradient(to right, var(--color-1) 50%, var(--color-2) 0) 0 / 2em;`). Tiling a `120px` tile avoids the single-gradient precision/rasterization dropout that made the line under the B button vanish.
- **Would I have done this anyway?**: mostly yes. The guide's tiled `linear-gradient` stripe pattern confirmed the clean fix.
- **Verdict**: helped

### 2026-12-20: Fullscreen only on touch screens

- **Context**: 1.0.0 polish, small-screen fullscreen request, branch `feat/improvements`
- **Queries**: `detect touch input device` → form-factor-adaptation, drag, forms, …; `fullscreen api request` → persistent-top-layer-ui, full-session-analytics, … (no fullscreen guide)
- **Retrieved**: `form-factor-adaptation`
- **What it changed**: the fullscreen request now also requires `matchMedia('(pointer: coarse)')`, so a narrow desktop window that resolves to the small layout no longer goes fullscreen on click. The guide says to "Keep media queries for what a container can't know: the input device (such as `pointer: coarse` for touch screens)", which pointed me at the input device rather than a user-agent sniff. The `fullscreen api request` search was a miss.
- **Would I have done this anyway?**: partially. Gating on the input device instead of size came from the guide's framing.
- **Verdict**: helped

### 2026-12-20: Theme swatches in the small-screen pause menu

- **Context**: 1.0.0 polish, the winning swatch-row variant from the throwaway branch `prototype/pause-theme-picker`, folded into `feat/improvements`
- **Queries**: `theme switcher toggle button` → dark-mode-toggle, custom-button-actions, child-state-based-styling, …
- **Retrieved**: `dark-mode-toggle`, `form-factor-adaptation`
- **What it changed**: the picker lives in the pause menu rather than on the screen, per "put the control in a separate settings surface: a settings page, panel, or overlay". It is a `<fieldset>` of native radios wrapped in their labels, with each label sized to 44×44 ("For checkboxes and radios, wrap the input in its `<label>` and size the label"; "at least 44×44 on touch screens"). `dark-mode-toggle` itself is about light/dark, so its storage and `color-scheme` advice did not apply. Every swatch also gets a faint ring so Lagoon stays visible on the Lagoon menu, plus a `forced-colors` border and outline. Those two came from checking the result in the browser, not from a guide.
- **Would I have done this anyway?**: partially. The placement was the player's choice; the label sizing came from the guide.
- **Verdict**: helped

### 2026-12-20: Arrow-key navigation in the pause menu

- **Context**: 1.0.0 polish, keyboard navigation for the four pause menu options, branch `feat/improvements`
- **Queries**: `keyboard arrow navigation menu` → app-menus, menu, spatial-navigation, accessibility, …
- **Retrieved**: `menu`
- **What it changed**: the four pause menu options act as a single Tab stop (roving `tabindex`), so `ArrowUp`/`ArrowDown` move through Continue, Restart, Start Over, and Give Daniel an A without wrapping, `Space`/`Enter` activate natively on `<button>`, and `Tab` leaves the list for the theme picker ("Use the menu pattern only for a composite widget with one tab stop and arrow-key navigation"). Native `focusgroup="menu nomemory"` was not used because it is Limited availability (Chrome/Edge only) and the pause menu is a `<dialog>` rather than a `popover` popup menu.
- **Would I have done this anyway?**: yes. The roving-tabindex single-Tab-stop design matched the player's request ("Tab moves to the theme picker") directly; `menu` confirmed the single-Tab-stop model.
- **Verdict**: neutral

### 2026-12-20: Theme switchers move focus on arrow keys instead of selecting

- **Context**: 1.0.0 polish, cabinet theme switcher and pause-menu swatches, branch `feat/improvements`
- **Queries**: `radio group keyboard focus` → tabs, accessibility, forms, app-menus, menu, toolbar, …
- **Retrieved**: `toolbar` (`menu` already in session)
- **What it changed**: nothing guide-backed. Neither guide covers native radios that move focus without checking; `toolbar` only points radio groups at `menu`, whose `menuitemradio` model doesn't fit a `<fieldset>` of radios. I kept the native radios and cancelled the arrow-key default on `keydown` (which is what auto-checks a radio), moved focus to the neighbouring radio without wrapping, applied the theme on `Enter`, and left `Space` to check the radio natively.
- **Would I have done this anyway?**: yes.
- **Verdict**: miss

### 2026-12-20: Smooth theme crossfade and GPU-safe floor grid

- **Context**: 1.0.0 polish, theme-change flicker and missing vertical grid lines on wide displays, branch `feat/improvements`
- **Queries**: `crossfade theme change view transition` → same-document-transitions, motion, …; `animate custom property performance` → motion, …
- **Retrieved**: `motion`
- **What it changed**: replaced the 0.45s custom-property `transition` on `body` (which repainted the blurred floor grid on every frame) with `document.startViewTransition` gated on `prefers-reduced-motion: no-preference`, per "Use **View Transitions** to animate between complex layout states seamlessly" and "Prefer to animate `opacity` and `transform` … to ensure animations stay on the compositor thread". Separately, removed `scale(0.25)` and shrank `.arcade-bg-grid` from `1600%`×`960px` to `400%`×`240px` so its `drop-shadow` layer stays under Chrome's GPU texture limit on wide screens.
- **Would I have done this anyway?**: partially. View Transitions for a compositor-only crossfade came from `motion`; the GPU texture-limit fix came from inspecting the element's dimensions.
- **Verdict**: helped

### 2026-12-20: Uniform text size on the level intro countdown screen

- **Context**: 1.0.0 polish, matching the goal and hint font sizes to the minigame name on the level intro screen, branch `feat/improvements`
- **Queries**: `responsive typography font size` → typography, responsive-design, respect-os-text-scale, fluid-scaling, …
- **Retrieved**: none
- **What it changed**: nothing guide-backed. The screen already uses `clamp(1.25rem, calc(5.2 * var(--su)), 2rem)` on `.story-copy h1`; I applied the same `font-size` to `html[data-screen='intro'] .story-copy p:not(.count)` so the game name, goal, and hint match while `.count` stays larger.
- **Would I have done this anyway?**: yes.
- **Verdict**: miss

### 2026-12-20: Three-step type scale inside the screen

- **Context**: 1.0.0 polish, the screen used about 14 different text sizes; collapsing them to three, branch `feat/improvements`
- **Queries**: `responsive typography font size` → typography, responsive-design, fluid-scaling, …
- **Retrieved**: `typography`
- **What it changed**: added `--text-sm`, `--text-md`, and `--text-lg` on `html` and pointed every in-screen text rule at one of them. I kept all three as `clamp()` with `rem` bounds and checked each against "keep the maximum no more than 2.5 times the minimum" (1.5/1.05, 2/1.25, 3.4/2) so browser zoom can still reach 200%. The hint key icons switched from their own `clamp()` to `1.2em` so they track the text. Removed the unused `.story-actions`, `.story-restart`, and `.tap-hint` rules.
- **Would I have done this anyway?**: partially. The token split was the plan; the 2.5× check on the clamp bounds came from the guide.
- **Verdict**: helped

### 2026-12-20: Loss blink and bottom-aligned level intro hint

- **Context**: 1.0.0 polish, a 1-second blinking hold before the Snake and Flappy Potato loss screens, and moving the level intro hint to the bottom of the screen, branch `feat/improvements`
- **Queries**: `flashing animation reduced motion` → motion, spinner, animate-element-entry-exit, …
- **Retrieved**: `motion`
- **What it changed**: I first drafted a 125ms toggle (four blinks a second) and slowed it to 250ms so the snake or potato blinks twice in the 1-second hold, per "Don't exceed flash limits (three per second)… This applies whatever the user's motion preference". With `prefers-reduced-motion: reduce` the piece holds still for the same second rather than blinking. The hint just reuses the blinking prompts' absolute insets (`inset-inline: 5%; inset-block-end: 6%`), which isn't guide-backed.
- **Would I have done this anyway?**: no for the blink rate; the flash limit came from the guide.
- **Verdict**: helped

### 2026-12-20: Hide cursor over the game screen on non-mobile devices

- **Context**: 1.0.0 polish, hiding the pointer when hovering inside `.screen` on desktop/mouse devices, branch `feat/improvements`
- **Queries**: `hide mouse cursor hover pointer` → natural-interactions, drag, menu, accessibility, …
- **Retrieved**: none
- **What it changed**: nothing guide-backed. Added `@media (hover: hover) and (pointer: fine) { .screen { cursor: none; } }`; Circle Drawer's canvas keeps its explicit `cursor: crosshair`, and the pause `<dialog>` sits outside `.screen` so its buttons keep their pointer cursor.
- **Would I have done this anyway?**: yes.
- **Verdict**: miss

### 2026-12-20: No standby flash when pausing or continuing from the play/pause switch

- **Context**: 1.0.0 polish, commit `86e664b` (backfilled on review), branch `feat/improvements`
- **Queries**: none (retroactive log for `mousedown` `preventDefault()` on the play/pause switch to avoid blurring `.screen` before `click` opens or closes the pause menu)
- **Retrieved**: none
- **What it changed**: prevented mouse-down focus transfer on the play/pause switch so clicking Pause or Continue does not flash standby before the click handler runs.
- **Would I have done this anyway?**: yes.
- **Verdict**: miss

### 2026-12-20: Stop prompt blink and center standby message

- **Context**: 1.0.0 polish, commit `0ae4ba8` (backfilled on review), branch `feat/improvements`
- **Queries**: none (retroactive log for pausing prompt blink animation and centering `.standby-line`)
- **Retrieved**: none
- **What it changed**: paused the prompt blink animation while on standby and centered the standby line.
- **Would I have done this anyway?**: yes.
- **Verdict**: miss

### 2026-12-20: Pause menu as its own component, placed by CSS anchor positioning

- **Context**: Architecture review candidate 1 (pause menu module) on PR #22, branch `feat/improvements`; keeps the non-modal pause menu from ticket #4's 1.0.0 amendment
- **Queries**: `anchor position element over another` → `viewport-aware-dropdowns`, `position-aware-tooltips`, `anchor-positioning-tab-underline`, …; `non-modal dialog` → `dialog`, `light-dismiss-a-dialog`, `platform-controls-dismiss-dialog`, `persistent-app-tours`, …
- **Retrieved**: `dialog`, `viewport-aware-dropdowns`, `persistent-app-tours`
- **What it changed**: Placement moved from `placePauseDialog()` (JavaScript copying the screen's rect, radius and corner shape) to CSS: `inset: anchor(top) auto auto anchor(left)` with `position-anchor: --screen`, gated by `@supports (anchor-name: --a)`, plus a whole-viewport `@supports not` fallback as "Option 2" describes. No polyfill. The dialog stays a `show()` dialog, not `showModal()`, per "Use `<dialog popover>`… and `dialog.show()` when you do not want the top layer", because the menu must not block the screen.
- **Misses**:
  - The retrieved guide said anchor positioning is "Unsupported in: Firefox". That was stale: the skill copy was `2026_11_10`, and an update was available. MDN and Can I use show Firefox 147+ (January 2026) with it on by default. I took the guide's Firefox fallback at face value until the user corrected it.
  - Not in the guide: `anchor-size()` is accepted in `width`/`height` but not in `border-radius` in Chrome, so the first scrim rounding attempt rendered square corners. Fixed with a child scrim that is its own size container (`100cqi` resolves to the screen width). Verified: scrim radius 105.47px matches the screen.
- **Would I have done this anyway?**: partially. The `@supports` gating and the no-polyfill choice came from the guide; the Firefox fallback and the scrim fix did not.
- **Verdict**: misleading. The Firefox claim was wrong, and the guide gave no way to tell it was stale.

### 2026-12-20: Theme module, shared theme picker, and remembering the last theme

- **Context**: Architecture review candidate 5 (theme module) on PR #22, plus the player-facing ask to remember the last theme, branch `feat/improvements`
- **Queries**: `persist theme preference` → `dark-mode-toggle`, `dark-mode`, `browser-ui-theming`, …; `view transition theme switch` → `same-document-transitions`, `motion`, …; `radio group keyboard` → `tabs`, `forms`, `accessibility`, `brand-consistent-forms`, …
- **Retrieved**: `dark-mode-toggle`, `same-document-transitions`
- **What it changed**: GameDevLab's themes are not light/dark color schemes, so the `<meta name="color-scheme">` half of `dark-mode-toggle` did not apply, but its persistence rules did. `ThemeStore` saves the choice in `localStorage`, and a small inline (not module, not deferred) script in `index.html` sets `data-theme` and the favicon before first paint, per "To avoid a flash of the wrong scheme, apply the stored value in an inline script (NOT `type=module`, NOT `defer`)". Storage reads and writes sit in `try`/`catch` so blocked site data still switches the theme ("Ensure the theme is still applied to the page, even if it cannot be persisted"), and a `storage` listener follows a theme picked in another tab ("handle `window`'s `storage` event to stay in sync"). `same-document-transitions` confirmed the existing crossfade: feature-detect `startViewTransition` and fall back to an instant update, and respect reduced motion.
- **Misses**: the radio-group search returned nothing about arrow-key behavior inside a native radio group, so the existing "arrows move focus, Enter selects" handler carried over unchanged. Verified in the dev server: Lagoon picked, page reloaded, cabinet, chip and favicon came back as Lagoon, and the served `index.html` carries the boot script before `<body>`.
- **Would I have done this anyway?**: partially. `localStorage` was the plan; the inline pre-paint script, the `try`/`catch` and the cross-tab `storage` sync came from `dark-mode-toggle`.
- **Verdict**: helped

### 2026-12-20: Regroup global styles into area files

- **Context**: Architecture review candidate 8 (global stylesheet) on PR #22, branch `feat/improvements`. `src/styles.css` (2,036 lines) split into ten `@import`ed area files under `src/styles/`, with duplicate blocks merged and no computed style changed
- **Queries**: `organize css files` → `css`, `css-layout`, `performance`, …
- **Retrieved**: `css`
- **What it changed**: The guide's main advice for organizing a cascade is "use cascade layers (`@layer`) to define explicit priority zones". I deliberately did not take it. Angular's component styles are unlayered, and unlayered styles beat every layer, so layering the globals would quietly hand every tie to component CSS. Instead the area files are imported in a fixed order, and each file ends with its own small-layout overrides. Its "be allergic to knowledge duplication" backed merging the split `.cab`, `.d-panel`, `.pause-menu`, `.d-mark-btn`, `.d-mark` and overlay `.touch` blocks. The combined `prefers-contrast` and `forced-colors` blocks were split into per-area blocks. Verified with a Playwright computed-style diff covering 18 configurations (three themes and the cabinet, small landscape and portrait viewports, plus reduced motion, forced colors and more contrast) and 19 run states each. The only difference was a canvas `aspect-ratio` that also varies between two runs of the old stylesheet.
- **Misses**: the guide also warns against global resets on `*`. `base.css` still sets `box-sizing` on `*`; that's out of scope for a move-only change.
- **Would I have done this anyway?**: yes, for the split; the guide's `@layer` advice did not fit Angular's unlayered component styles.
- **Verdict**: miss

### 2026-12-21: Meta description, dynamic tab title, `<main>` landmark, and `document.fonts.ready` boot hold

- **Context**: Pre-demo polish — adding `<meta name="description">`, dynamic `<title>` per minigame, `<main>` landmark wrapper around `.cab`, and holding `data-boot="loading"` until `document.fonts.ready` resolves. The fonts hold was reverted the same day: in the browser the boot screen never cleared, so the app never loaded.
- **Queries**: `semantic main landmark` → `accessibility`, `html`, `navbar`, …; `web font loading flash` → `performance`, `visually-stable-font-fallbacks`, `visually-stable-mixed-fonts`, …
- **Retrieved**: `accessibility`, `html`
- **What it changed**: Replaced `<div class="cab b-cab">` with `<main class="cab b-cab">` (single `<main>` landmark per page wrapping the cabinet on large screens and the screen on small screens), added `<meta name="description">` in `index.html`, and updated `document.title` in `App`'s effect to `<Minigame> | GameDevLab` during a level and `GameDevLab` on start/passed/cutoff screens (front-loading the unique topic per `accessibility`). Briefly held `data-boot` until `document.fonts?.ready` settled; reverted because the boot screen never cleared.
- **Misses**: `web font loading flash` returned font-metric fallback guides (`visually-stable-font-fallbacks`), not `document.fonts.ready` boot-screen gating.
- **Would I have done this anyway?**: yes; `accessibility` confirmed front-loading the minigame name in `<title>` (`<Minigame> | GameDevLab`) and using a single `<main>` landmark.
- **Verdict**: helped

### 2026-12-21: Non-blocking theme view transition

- **Context**: Rapidly clicking theme swatches on the cabinet was blocked until the `0.3s` `document.startViewTransition()` crossfade finished, branch `fix/theme-picker-rgb-order`
- **Queries**: `same document view transitions` → `same-document-transitions`, `cross-document-transitions`, `scoped-component-transitions`, …; `interaction during view transition` → `same-document-transitions`, `scoped-component-transitions`, `group-element-transitions`, …
- **Retrieved**: `same-document-transitions`, `scoped-component-transitions`
- **What it changed**: `scoped-component-transitions` confirmed that `document.startViewTransition()` attaches `::view-transition` to `:root`, which blocks pointer events on the rest of the page, and recommended attaching `transition.ready.catch(() => {})` when rapid interactions can re-trigger `startViewTransition()` so skipped transitions don't cause unhandled promise rejections. Set `pointer-events: none` on `::view-transition` and `::view-transition-group(root)` in `src/styles/tokens.css` and added `transition?.ready?.catch(() => {})` in `ThemeStore.show()`.
- **Misses**: `scoped-component-transitions` recommends `element.startViewTransition()`, which doesn't fit a full-page theme switch and is limited to Chrome/Edge 147+.
- **Would I have done this anyway?**: partially; `pointer-events: none` was the plan, while `transition.ready.catch(() => {})` came from `scoped-component-transitions`.
- **Verdict**: helped

### 2026-12-21: Snake apple safe-area notch blockers

- **Context**: On mobile phones with front camera notches / Dynamic Island, Snake apples could spawn under the notch area when `viewport-fit=cover` is active.
- **Queries**: `safe area inset notch` → `form-factor-adaptation`, `shaped-cutouts`, `element-shape`, …
- **Retrieved**: `form-factor-adaptation`
- **What it changed**: `form-factor-adaptation` specifies keeping edge-to-edge UI clear of notches and system bars using `env(safe-area-inset-top, 0px)` (and `left`/`right`/`bottom`) with `viewport-fit=cover`. Exposed `--safe-top`/`--safe-right`/`--safe-bottom`/`--safe-left` via `env(safe-area-inset-*, 0px)` on `SnakeMinigame`'s `:host` and added `safeAreaRects()` in `snake.ts` so `blockedAppleCells()` appends the active safe-area strips as apple obstacles on `small` layout.
- **Misses**: none — `form-factor-adaptation` directly covered `env(safe-area-inset-*)` with `0px` fallbacks.
- **Would I have done this anyway?**: yes; confirmed using `env(safe-area-inset-*, 0px)` across all four edges so both top notches and landscape side notches are covered.
- **Verdict**: helped
