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
