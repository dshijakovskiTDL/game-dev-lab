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
- **What it changed**: Start title, hook, and prompt scale with the screen container in `clamp()` using `cqi` and `rem` bounds, with each max no more than 2.5 times its min ("keep the maximum no more than 2.5 times the minimum"). The start hook stays a wrapping paragraph with `text-wrap: pretty`. Small layout uses a slightly smaller start clamp so the larger lockup still fits a short landscape screen and does not collide with the prompt ("Ensure text and controls are never clipped, squished to zero dimensions, or overflowing"). Cutoff drops the 32rem / 80ch cap and uses 96cqi of the screen, because that line is a short heading, not a paragraph ("Cap paragraph blocks to a maximum of 80 characters width."). Cutoff uses `text-wrap: wrap` so the wider measure actually shows as a wider line; `balance` was evening the lines into a narrower-looking block ("`text-wrap: balance` does not change the container's width (`inline-size`). It only affects how text wraps *within* that width."). `<meta name="text-scale">` was not added: the cabinet is sized in container units, and that opt-in is still limited. `equal-width-text-lines` was not retrieved: the request is larger start type and a wider cutoff line, not poster-style equal line widths.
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


### 2026-12-17: Controls across devices (input model)

- **Context**: [Controls across devices](https://github.com/dshijakovskiTDL/game-dev-lab/issues/5)
- **Queries**: `keyboard event handling` → ime-safe-enter-submit, drag, menu, app-menus, agentic-forms, drag-and-drop, accessibility, spatial-navigation, tabs, dynamic-sort; `pointer events input` → drag, menu, drag-and-drop, interactive-content-reveal, form-factor-adaptation, card, rating, accessibility, select-menu-interaction, forms; `touch gesture events` → drag, 2d-panning, swipe-to-remove, accessibility, css, swipe-to-reveal, form-factor-adaptation, stack-drill-down, scroll-snap-realtime-feedback, interactive-content-reveal; `accessible custom controls` → switch, accessibility, forms, icons, form-associated-custom-elements, custom-button-actions, accessible-web-components, form-factor-adaptation, custom-select-picker-layouts, html; `haptic vibration feedback` → natural-interactions and unrelated UI (no Vibration API); rephrased `listen for keydown`, `use pointer events`, `detect swipe direction`, `device vibration haptic` → still no game-input, Pointer Events, or vibration guide. Swipe hits were list actions (`swipe-to-remove`, `swipe-to-reveal`), not a 4-way game gesture.
- **Retrieved**: `accessibility`, `form-factor-adaptation`, `html`, `natural-interactions`
- **What it changed**: The input-model recommendation treats on-screen controls as native `<button>` elements with accessible names ("DO use `<button>` for triggered actions"), sizes them to at least 44×44 CSS pixels on a coarse pointer and keeps the bottom-right cluster inside the safe area ("at least 44×44 on touch screens", "pad fixed and edge-anchored UI by the safe-area insets"), and reserves `touch-action: none` for the Circle Drawer screen ("Reserve `none` for elements where no native touch behavior makes sense, such as a drawing canvas."). Keyboard drawing stays an open follow-up because "Make every action reachable without a mouse." No guide covered key-repeat suppression, Pointer Events, or `navigator.vibrate`.
- **Would I have done this anyway?**: partially. Native buttons were the obvious choice. The 44px coarse-pointer target, safe-area padding, and the drawing-canvas limit on `touch-action: none` are the parts the guides added.
- **Verdict**: helped

### 2026-12-17: Cabinet depth on the neon cabinet

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html` variant D
- **Queries**: `extruded box shadow` → overflow-clipping-control, visual-effects, shadow-dom, precise-text-alignment, tabs, scrollability-affordance-hints, web-components, element-shape, single-line-overflow, styling-web-components; `three dimensional css` → interactive-content-in-3d-scenes, icons, interactive-content-reveal, motion, element-shape, stack-drill-down, individual-transform-properties, visual-effects, calculate-with-intrinsic-sizes, complex-shapes; `svg lighting depth` → complex-shapes, visual-effects, apply-webgl-shaders, shaped-cutouts, accessibility, icons, stack-drill-down, contrast-color, parallax-scroll-effects, html; `layered surface depth` → stack-drill-down, visual-effects, usage-aware-component-variations, 2d-panning, parallax-scroll-effects, css, styling-web-components, custom-text-decorations, skeleton, scoped-component-transitions. No guide for a literal 3D cabinet mesh.
- **Retrieved**: `visual-effects`, `element-shape`
- **What it changed**: Variant D's shell is an opaque `oklab` gradient with layered hard shadows instead of `#0a0618d9` ("Layer multiple shadows for realistic soft depth effects.", "Use `in oklab`"). The control deck keeps `clip-path` on `::before` and a hard `drop-shadow()` on the panel, because `border-shape` is Chrome/Edge only and "clip-path ... cuts off borders, shadows, and outlines." Snake, pipes, the potato and the drawn circle get a solid lip via a second shape, since `drop-shadow()` is the tool "for non-rectangular shapes." Title and HUD text sit on solid plates so the gradient fill is checked against a real background ("Text and icons placed over a gradient ... need enough contrast against every color in the gradient.").
- **Would I have done this anyway?**: partially. A solid offset shadow was already the button language. The opaque shell, oklab gradients, and keeping clip-path plus drop-shadow (instead of border-shape) came from the guides.
- **Verdict**: helped

### 2026-12-17: Game Boy plastic on variant D

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html` variant D, reference [Gaming App Icon](https://dribbble.com/shots/27881598-Gaming-App-Icon)
- **Queries**: `inset surface shadows` → tabs, scrollability-affordance-hints, usage-aware-component-variations, custom-text-decorations, navigation-drawer, overflow-clipping-control, shadow-dom, visual-effects, skeleton, form-factor-adaptation; `layered box shadows` → visual-effects, overflow-clipping-control, scrollability-affordance-hints, tabs, element-shape, shadow-dom, styling-web-components, custom-text-decorations, stack-drill-down, skeleton; `rounded button surfaces` → element-shape, usage-aware-component-variations, overflow-clipping-control, skeleton, complex-shapes, css, custom-text-decorations, breadcrumbs, tabs, scrollability-affordance-hints. No guide for skeuomorphic plastic.
- **Retrieved**: `visual-effects`, `element-shape` (already retrieved this session; rules reused)
- **What it changed**: The shell and wells use layered inset highlights plus one soft drop shadow, with `in oklab` on the body gradient ("Layer multiple shadows for realistic soft depth effects."). Round controls use `border-radius: 50%` and the pause pill uses `calc(infinity * 1px)`. The control deck dropped its `clip-path` so the inset shadow can follow the rounded well ("Unlike clip-path, which cuts off borders, shadows, and outlines").
- **Would I have done this anyway?**: partially. The molded wells were the point of the reference. Dropping clip-path so the shadow survives, and the oklab body gradient, came from the guides.
- **Verdict**: helped

### 2026-12-17: Softer Game Boy squircle

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html` variant D, reference [Gaming App Icon](https://dribbble.com/shots/27881598-Gaming-App-Icon)
- **Queries**: `soft layered shadows` → visual-effects, complex-shapes, scrollability-affordance-hints, overflow-clipping-control, tabs, element-shape, stack-drill-down, css, shaped-cutouts, contrast-color; `squircle corner shape` → element-shape, css, complex-shapes, custom-text-decorations, shaped-cutouts, breadcrumbs, overflow-clipping-control, skeleton, menu, custom-select-picker-layouts; `gradient text contrast` → visual-effects, contrast-color, color, custom-text-decorations, accessibility, highlight-text-ranges, shaped-cutouts, progress-ring, slider, reduce-style-repetition; `reduced motion animation` → motion, animate-element-entry-exit, anchor-positioning-tab-underline, animate-to-from-top-layer, parallax-scroll-effects, directional-navigation-transitions, physics-based-easing, dynamic-sibling-animations, spinner, animate-to-intrinsic-sizes; `forced colors borders` → color, skeleton, contrast-color, dark-mode, slider, browser-ui-theming, branded-select-styling, custom-text-decorations, checkbox, natural-interactions. No guide for skeuomorphic plastic.
- **Retrieved**: `visual-effects`, `element-shape`, `color`, `contrast-color`, `motion`
- **What it changed**: The shell, screen, and pause menu use `corner-shape: squircle` on the existing radius, with plain rounding left as the fallback ("Soft, iOS-style rounded corners: `corner-shape: squircle`.", "plain rounded corners are typically acceptable graceful degradation."). Depth is layered blurred shadows and an `in oklab` body gradient, and the scanlines are a `repeating-linear-gradient` behind the flat graphics ("Layer multiple shadows for realistic soft depth effects."). Title, subtitle, and A/B stay `#f7fbff` on fixed stops instead of `contrast-color()`, which is for variable backgrounds ("If the background color is known and fixed, use a hard-coded contrasting color."). Forced Colors gets a `CanvasText` border because the wells are only shadows ("Don't rely on `background-image`, `box-shadow`, or `border-image` to convey borders, separators, or state"). The stick's tilt and the button press move only inside `prefers-reduced-motion: no-preference`; the pressed shadow still appears ("Use `@media (prefers-reduced-motion: no-preference)` when the reduced-motion strategy is to not have the animation at all").
- **Would I have done this anyway?**: partially. Removing the separate control tray was the look. Squircle, the forced-colors border, hard-coded contrast instead of `contrast-color()`, and gating the tilt and press came from the guides.
- **Verdict**: helped

### 2026-12-17: Movable prototype bar and Game Boy play/pause

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`
- **Queries**: `drag element with pointer` → drag (exact), drag-and-drop, menu, accessibility, 2d-panning, navigation-drawer, interactive-content-reveal, swipe-to-remove, card, dialog; `dismiss restore panel` → platform-controls-dismiss-dialog, light-dismiss-a-dialog, navigation-drawer, viewport-aware-dropdowns, stack-drill-down, dialog, swipe-to-reveal, menu, persistent-top-layer-ui, move-dom-element-without-losing-state (no guide for hiding a toolbar and showing it again); `icon only button` → icons, menu, copy-button, form-factor-adaptation, context-menu, swipe-to-remove, navigation-drawer, custom-button-actions, skeleton, navbar; `toggle switch control` → switch, dark-mode-toggle, custom-button-actions, declarative-dialog-popover-control, dark-mode, forms, child-state-based-styling, menu, accordion, tooltip. Not retrieved: a native switch is one control, and the request was two buttons.
- **Retrieved**: `drag`, `icons`, `form-factor-adaptation`, `accessibility`
- **What it changed**: The prototype bar drags from a grip button, hidden until script startup, and arrow keys plus Move buttons share one clamped position helper ("Start dragging from a dedicated handle when the element contains selectable text, buttons, inputs, or links.", "hide it by default and reveal it when JavaScript initializes"). The live region says "moved left" or "docked left", never pixel coordinates ("Do not display raw coordinates for the position"). Play and pause are inline SVGs with `aria-hidden` and `aria-pressed`, not the CSS icon engine ("When the CSS icon system is not the right fit, use inline SVG", "Mark decorative SVGs with `aria-hidden=\"true\"`"). Each is at least 24px, and 44px on a coarse pointer, without overlapping hit areas ("at least 44×44 on touch screens", "Leave enough space around controls so extended hit areas do not overlap"). The hide control is named without a `title` tooltip ("Don't use `title` as a naming mechanism.").
- **Would I have done this anyway?**: partially. A drag handle and a Show button were the request. The grip-only drag, the keyboard and click-to-move fallback, the live region wording, and the 44px touch floor came from the guides.
- **Verdict**: helped

### 2026-12-17: Drop the other cabinet looks

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`
- **Queries**: `remove unused styles` → performance, prerendering-custom-elements, skeleton, css, reduce-style-repetition, sanitize-untrusted-html, icons, usage-aware-component-variations, progress-ring, swipe-to-remove. No guide for deleting a prototype variant.
- **Retrieved**: `css`
- **What it changed**: The Game Boy rules are no longer scoped with `[data-variant="D"]`, and the neon rules they used to override are gone, so one rule states the look ("use `:where()` to make selectors only compete based on meaningful signals, not incidental filters", "Be allergic to knowledge duplication."). I did not add cascade layers. This file is one look, and layers would only invent priority zones it does not have.
- **Would I have done this anyway?**: yes. Removing A, B, and C was the request. Dropping the variant selector instead of leaving a dead attribute was the part the guide confirmed.
- **Verdict**: neutral

### 2026-12-17: Wider shell, square glass, tighter controls

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`
- **Queries**: `inset shadow depth` → visual-effects, stack-drill-down, shadow-dom, overflow-clipping-control, tabs, custom-text-decorations, web-components, parallax-scroll-effects, form-factor-adaptation, accessible-web-components; `aspect ratio box` → css-layout, skeleton, visual-effects, html, responsive-design, form-factor-adaptation, same-document-transitions, visually-stable-mixed-fonts, visually-stable-font-fallbacks, precise-text-alignment; `align flex row` → css-layout, precise-text-alignment, form-factor-adaptation, size-aware-styling, drag-and-drop, natural-interactions, card, single-line-overflow, content-based-styling, menu
- **Retrieved**: `visual-effects`, `css-layout`, `responsive-design`
- **What it changed**: The screen well uses several soft shadows and an `in oklab` glass gradient ("Layer multiple shadows for realistic soft depth effects.", "Use `in oklab`"). The cabinet is wider and the screen stays square with `aspect-ratio: 1` ("Use `aspect-ratio` to reserve space"). The controls are one flex row with `gap` and `align-items: safe center`, with a plain `center` first so an older browser still lines them up ("Use `gap` ... instead of child margins.", "Prefix positional alignment with `safe`"). `responsive-design` repeats the aspect-ratio rule and did not add a separate change.
- **Would I have done this anyway?**: partially. More header space, a wider shell, and bigger closer controls were the request. The layered glass, the square `aspect-ratio`, and the safe flex alignment came from the guides.
- **Verdict**: helped

### 2026-12-17: Smaller Game Boy proportions

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`
- **Queries**: `aspect ratio box` → css-layout, skeleton, visual-effects, html, responsive-design, form-factor-adaptation, same-document-transitions, visually-stable-mixed-fonts, visually-stable-font-fallbacks, precise-text-alignment
- **Retrieved**: none new. `css-layout` and `responsive-design` were already retrieved this session.
- **What it changed**: The shell is `aspect-ratio: 1.18` with a definite block size, and the screen stays `aspect-ratio: 1` inside that ("Use `aspect-ratio` to reserve space", "Don't size both the container and its children to fill each other"). The shell uses `74dvh` and `86dvw` so it stays inside the window when the browser chrome changes ("Use dynamic viewport units (`dvh`, `dvw`) instead of `vh`/`vw`").
- **Would I have done this anyway?**: yes. The size correction was the request. The guides confirmed the aspect ratio and viewport units already in use.
- **Verdict**: neutral

### 2026-12-17: Controls the same width as the screen

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`, reference the Gaming App Icon
- **Queries**: none new. `css-layout` was already retrieved this session.
- **What it changed**: The screen and the control row share one width, `64cqb` of the cabinet, and the joystick and buttons are a fraction of that row via `cqi` on the row itself ("Include container query units in calculating fluid type and spacing: `cqi`/`cqb`").
- **Would I have done this anyway?**: yes. Matching the reference width was the request. The container units are how the two stay equal when the cabinet changes size.
- **Verdict**: helped

### 2026-12-17: Screen fills the shell face

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`, reference the Gaming App Icon
- **Queries**: `aspect ratio box` → css-layout (already retrieved)
- **Retrieved**: none new
- **What it changed**: The screen is 84% of the cabinet width and fills the grid row under the title, so the parent has the definite size and the glass fills it ("Don't size both the container and its children to fill each other"). The bezel is a size container, so its height comes from that row rather than from the screen inside it.
- **Would I have done this anyway?**: yes. The thin bezel was the request. The grid row is what keeps the glass inside the shell.
- **Verdict**: helped

### 2026-12-17: Rounder shell and two more looks

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`
- **Queries**: `rounded corner shape` → element-shape, css, custom-text-decorations, breadcrumbs, complex-shapes, overflow-clipping-control, shaped-cutouts, skeleton, progress-ring, visual-effects
- **Retrieved**: `element-shape`. `css-layout` was already retrieved this session.
- **What it changed**: The shell and the screen use a much larger `border-radius` with `corner-shape: squircle`, so the radius sets the size and squircle sets the curve ("`border-radius` defines the sizing, while `corner-shape` defines the shape of the corners", "Soft, iOS-style rounded corners: `corner-shape: squircle`."). The level name and the progress bar sit in one flex row, centered on the cross axis, with the pause button pushed to the end ("Use `align-items` to center all items on the cross axis", "Use `gap` ... instead of child margins.").
- **Would I have done this anyway?**: yes. The rounder corners, the gaps, and the grouped score line were the request. Squircle-plus-radius and the flex row are how they were built.
- **Verdict**: helped

### 2026-12-17: Color schemes on the soft blue shape

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`
- **Queries**: `text contrast on color` → contrast-color, color, highlight-text-ranges, visual-effects, browser-ui-theming, adapt-scrollbar-to-contrast-preferences, accessibility, brand-consistent-forms, dark-mode, customize-scrollbar-color-and-thickness
- **Retrieved**: `contrast-color`
- **What it changed**: Each scheme has a fixed shell and a fixed button face, so the ink is a chosen color that stays at least 4.5:1, not `contrast-color()`, which only returns black or white ("If the background color is known and fixed, use a hard-coded contrasting color.").
- **Would I have done this anyway?**: yes. The three schemes were the request. Checking the pairs and keeping the ink fixed came from the guide.
- **Verdict**: helped

### 2026-12-17: Theme switcher and soft drift

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`
- **Queries**: `reduced motion animation` → motion, animate-element-entry-exit, anchor-positioning-tab-underline, animate-to-from-top-layer, parallax-scroll-effects, directional-navigation-transitions, physics-based-easing, dynamic-sibling-animations, spinner, animate-to-intrinsic-sizes; `theme switch control` → switch, dark-mode-toggle, browser-ui-theming, component-specific-light-dark-theme, brand-consistent-forms, dark-mode, child-state-based-styling, usage-aware-component-variations, form-factor-adaptation, visually-stable-mixed-fonts. Not retrieved: a theme choice of three is a radio group, not a binary switch.
- **Retrieved**: `motion`
- **What it changed**: The background dots move with `translate` only, and only when motion is allowed and the drift box is checked ("Prefer to animate `opacity` and `transform`", "Use `@media (prefers-reduced-motion: no-preference)` when the reduced-motion strategy is to not have the animation at all", "`prefers-reduced-motion` doesn't replace the control").
- **Would I have done this anyway?**: partially. The drift, the theme radios, and the spacing were the request. The pause checkbox and keeping the motion off unless it is opted in came from the guide.
- **Verdict**: helped

### 2026-12-17: Visible drift and cabinet theme chips

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`
- **Queries**: none new. `motion` was already retrieved this session.
- **Retrieved**: none new
- **What it changed**: The backdrop lines and dots still move only with `translate`, and only when drift is on and motion is allowed ("Prefer to animate `opacity` and `transform`", "Use `@media (prefers-reduced-motion: no-preference)` when the reduced-motion strategy is to not have the animation at all").
- **Would I have done this anyway?**: yes. Making the backdrop visible and moving the theme chips onto the cabinet were the request.
- **Verdict**: neutral

### 2026-12-17: Three-column score bar and color switch

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`
- **Queries**: none new. `css-layout` was already retrieved this session.
- **Retrieved**: none new
- **What it changed**: The score line is a three-column grid, and each column stacks its two lines. The theme colors sit in a flex row beside the title ("Is it a complex page or component structure with rows AND columns? Use **grid**", "Use `align-items` to center all items on the cross axis").
- **Would I have done this anyway?**: yes. The three columns and the color switch were the request.
- **Verdict**: neutral

### 2026-12-17: Cherry scheme

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`
- **Queries**: none new. `contrast-color` was already retrieved this session.
- **Retrieved**: none new
- **What it changed**: `#FF3440` is the button face with dark letters, and the shell is a darker red so the title stays light. Both pairs are fixed colors above 4.5:1 ("If the background color is known and fixed, use a hard-coded contrasting color.").
- **Would I have done this anyway?**: yes. Replacing Lagoon with that red was the request. Checking the pairs came from the guide.
- **Verdict**: helped

### 2026-12-17: Theme color fade

- **Context**: [Cabinet look](https://github.com/dshijakovskiTDL/game-dev-lab/issues/4), `prototypes/cabinet-look/index.html`
- **Queries**: `transition custom property color` and `register css custom property` → no guide for `@property`. `motion` was already retrieved this session.
- **Retrieved**: none new
- **What it changed**: Theme colors are registered as `<color>` custom properties and transition for 0.45s, including through gradients. This is a color change, so it stays on when motion is reduced ("Keep non-motion transitions (such as `color` or `background-color` changes on links and buttons) enabled").
- **Would I have done this anyway?**: yes. A fade between themes was the request. Keeping it when reduced motion is on came from the guide.
- **Verdict**: helped
