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

### 2026-12-19: Canvas below the screen chrome

- **Context**: [How minigames render](https://github.com/dshijakovskiTDL/game-dev-lab/issues/7)
- **Queries**: `stack header above canvas` → `stack-drill-down`, `responsive-table`, `content-first-noise-reduction`, `expose-canvas-content-to-browser-features`, `interactive-content-in-3d-scenes`, `breadcrumbs`, `apply-webgl-shaders`, `export-html-media-from-canvas`, `state-aware-sticky-headers`, `toolbar`; `resize canvas to container` → `export-html-media-from-canvas`, `expose-canvas-content-to-browser-features`, `fluid-scaling`, `large-scene-rendering`, `responsive-design`, `interactive-content-in-3d-scenes`, `apply-webgl-shaders`, `css-layout`, `2d-panning`, `single-line-overflow`; rephrase `header and remaining content` → `card`, `state-aware-sticky-headers`, `shrinking-header-on-scroll`, `content-first-noise-reduction`, `responsive-table`, `css-layout`, `calculate-event-differentials`, `privacy`, `sortable-table`, `prerendering-custom-elements`
- **Retrieved**: `css-layout`, `responsive-design`, `toolbar`, `fluid-scaling`. `expose-canvas-content-to-browser-features` was gated: it covers volatile `canvas-html`, and the command refused to retrieve it without `set-allow-volatile-features`.
- **What it changed**: The screen is a column, chrome then play area, so the canvas fills only the region under the chrome. The canvas is `display: block`, because "replaced elements like `<canvas>` … use `display: inline` by default, which can add a gap". The chrome is not a toolbar: a toolbar is "only for controls that act on something else", and this strip is the level name, progress bar, and TDL mark. `canvas-html` was not used. `fluid-scaling` did not change the picture: game positions stay the play area's CSS pixels.
- **Would I have done this anyway?**: partially. Putting the canvas under the chrome was the request. The guides ruled out `role="toolbar"` for that strip and the inline-canvas gap.
- **Verdict**: helped
