# Research: 2D libraries for GameDevLab minigames

Researched 2026-12-18 against primary sources only: each library's own site, the release tag's license and source, the npm package metadata, and the published entry that `import` evaluates. Citations look like `[S1]`.

p5.js is out of scope. It is already written up in [docs/research/p5-js-for-minigames.md](p5-js-for-minigames.md).

Product constraints used only as the question, not re-researched: browser-only Angular 22, zoneless, statically prerendered; browser-only code must run in `afterNextRender` / `afterEveryRender`; the cabinet and screen chrome stay HTML/CSS; "screen" stays the glass well. The three minigames are a grid with rectangle hits (Snake), gravity plus a flap impulse and moving rectangles (Flappy Potato), and pointer samples, arcs, and an accuracy score (Circle Drawer).

## TL;DR

1. **The set is Phaser 4.3.0 (MIT), PixiJS 8.23.0 (MIT), Excalibur 1.0.1 (BSD-2-Clause), and KAPLAY 3001.0.19** (npm `license` field `MIT`; the tag's license file adds machine-learning training restrictions) [S1][S2][S3][S16][S17][S18][S28][S29][S30][S40][S41][S42].
2. **Phaser and Excalibur shorten Snake and Flappy Potato** with rectangle or circle bodies, overlap or collision checks, and gravity. **KAPLAY does the same** with `area()`, `body()`, and `setGravity()`. **PixiJS does not**: its 8.x guides have drawing, a scene graph, a ticker, and pointer events, and no physics guide [S6][S7][S33][S34][S35][S44][S45][S21][S22].
3. **Circle Drawer stays mostly hand-rolled on all four.** Each can draw a circle or an arc, or both, and can read a pointer. None of the pages checked computes an accuracy score [S8][S22][S36][S37][S46].
4. **Import-time prerender:** Phaser's published entry calls device `init()` while the module evaluates, and that reads `window` and `document` [S11][S12]. PixiJS 8.23.0's entry reads `navigator` and, in a 2026-12-18 Node evaluation, did not read `window` or `document` [S26][S27]. Excalibur calls `polyfill()` at evaluation; that reads `window` only when `typeof window !== "undefined"` [S39]. KAPLAY's published `dist/kaplay.mjs` did not read `window`, `document`, or `navigator` during that same evaluation [S47].
5. **Each library that you actually start owns the frame loop.** Phaser's `Game` starts it and keeps `requestAnimationFrame` stepping while `pause()` skips the game step [S10]. PixiJS `Application.init` starts a ticker unless `autoStart` is false [S20][S21]. Excalibur's loop starts in `start()`, which waits for a play-button click unless `suppressPlayButton` is set [S32]. KAPLAY's loop starts in `kaplay()` [S43][S46].

## Why these four

Checked, and kept:

| Library | Why it is in the set | Source |
| --- | --- | --- |
| Phaser 4.3.0 | "Phaser is a 2D game framework." WebGL and Canvas. npm `latest` is `4.3.0`, published 2026-12-10. World3D, added in 4.3, "is not a full 3D engine." | [S1][S4] |
| PixiJS 8.23.0 | The site's 2D page labels package v8.23.0 "The 2D engine" and describes WebGL or WebGPU rendering plus a scene graph. npm `latest` is `8.23.0`, published 2026-11-11. A separate PixiJS 3D guide tree exists; this note is about the `pixi.js` package the 2D install command uses. | [S16][S17][S19] |
| Excalibur 1.0.1 | "Your friendly TypeScript 2D game engine for the web." npm describes "2D games in HTML5 Canvas." npm `latest` is `1.0.1`, published 2026-11-13. | [S28][S30][S31] |
| KAPLAY 3001.0.19 | "a JavaScript and TypeScript game library" for HTML5 games, "formerly known as Kaboom.js." The docs pages used below are the 3001.0.19 docs. npm `latest` is `3001.0.19` (2025-06-15). A `4000.0.0-alpha.28` release exists (2026-12-08) and is npm `next`, not `latest`. | [S40][S41][S43][S48] |

Checked, and left out:

- **Kaboom.** npm `latest` is `3000.1.17`, published 2023-11-13. KAPLAY's package description says KAPLAY was formerly Kaboom.js [S49][S40].
- **Konva 10.14.0** (npm `latest`, published 2026-12-09, MIT). Its homepage calls it "a 2D canvas scene graph" for drawing shapes and pointer input, and the docs title is "HTML5 Canvas 2D Framework" for interactive graphics. The npm description is "design editors, whiteboards, and diagrams." The docs opened. It is current, and it is not described there as a game framework or a WebGL renderer, so it lost the fourth seat to KAPLAY [S50][S51].

None of the four projects, on the pages read for this note, publish a bundle byte size. This note does not estimate one.

## Phaser 4.3.0

### Version and license

npm `latest` is `4.3.0`, published 2026-12-10. The package `license` field is `MIT`. The `import` export is `./dist/phaser.esm.js` [S1]. GitHub release `v4.3.0` is not a prerelease [S2]. `LICENSE.md` at that tag is the MIT license, copyright 2026 Richard Davey, Phaser Studio Inc. [S3]. The install guide's CDN snippets use `phaser@4.3.0` [S5].

### What it is

"Phaser is a fast, free, and fun open source HTML5 game framework" with WebGL and Canvas rendering. "Phaser is a 2D game framework." Since 4.3 it also has World3D, "a Game Object which draws a small, retro-styled 3D world inside your game." The same page says it has no model loader and no 3D physics, and "is not a full 3D engine." [S4]

### What would shorten these games

Arcade Physics: "A body is a rectangle or a circle." Velocity is pixels per second. Acceleration, gravity, and drag are pixels per second squared. A Scene reaches it as `this.physics`. `overlap` tests if objects overlap. `collide` checks and separates; the description says to use `overlap` when you do not want separation [S6][S7]. That is the part that replaces hand-written rectangle tests for Snake and wall or pipe hits in Flappy Potato. Gravity on an Arcade body is the part that replaces a hand-written flap integrator, if you want the body integration too.

`Graphics` can `fillRect` and `strokeRect`, and `arc(x, y, radius, startAngle, endAngle, ...)`, which "can be used to create circles, or parts of circles." There is also `fillCircle` [S8]. `Phaser.Math.Vector2` is "a vector in 2D space, defined by an x and y component." `Phaser.Input.Pointer` "encapsulates both mouse and touch input." [S13][S14]

These games do not need the rest of the framework the same docs list: Animations, Tilemaps, Matter Physics (bodies that rotate, stack, or hang from joints), particles, sprites, and World3D [S4][S6][S15].

### UI and the canvas parent

The game-object list on the concepts pages includes Text and Dom Element. It does not include a button, menu, or widget kit [S4][S15].

`parent` on `Phaser.Types.Core.GameConfig` is "the DOM element that will contain the game canvas, or its `id`. If undefined, or if the named element doesn't exist, the game canvas is inserted directly into the document body. If `null` no parent will be used and you are responsible for adding the canvas to your environment." `expandParent` defaults to `true`: "Is the Scale Manager allowed to adjust the CSS height property of the parent and/or document body to be 100%?" You can pass your own canvas, and `canvasStyle` is "CSS styles to apply to the game canvas instead of Phasers default styles." [S9]

### Loop

Constructing `Phaser.Game` boots, starts the Scene Manager, and begins the main loop. The Time Step sets up browser frame events [S10]. `pause()` "will pause the entire game and emit a `PAUSE` event. All of Phaser's internal systems will be paused and the game will not re-render." It does not pause in-flight Loader requests. The `isPaused` description says the Time Step and its `RequestAnimationFrame` or `setTimeout` keep stepping, and the core game step is skipped [S10]. `resume()` resumes. `destroy(removeCanvas, noReturn)` flags the game to be destroyed on the next frame. `removeCanvas` true removes the canvas from the DOM [S10].

### Prerender

`src/device/OS.js` at tag v4.3.0 ends with `module.exports = init()`. `init` reads `navigator.userAgent`, then `window.cordova`, and sets `OS.pixelRatio` from `window['devicePixelRatio']` [S11]. `src/device/Fullscreen.js` ends with `module.exports = init()`, and that `init` reads `document.documentElement` [S12]. The package `import` entry is that graph, `dist/phaser.esm.js`. Importing `https://cdn.jsdelivr.net/npm/phaser@4.3.0/dist/phaser.esm.js` in Node on 2026-12-18 threw `ReferenceError: window is not defined` from this init path [S1][S11].

### Angular

The "What is Phaser?" page says Phaser "supports over 40 different front-end frameworks including React and Vue." It does not name Angular. The v4.3.0 README has no Angular mention. The word Angular in the v4.3.0 API index is `Arcade.Components.Angular` [S4][S52]. The project does not document Angular on those pages.

## PixiJS 8.23.0

### Version and license

npm `latest` is `8.23.0`, published 2026-11-11. The package `license` field is `MIT`. The `import` export is `./lib/index.mjs` [S16]. GitHub release `v8.23.0` is not a prerelease [S17]. `LICENSE` at that tag is the MIT license, copyright 2013–2023 Mathew Groves, Chad Engler [S18].

### What it is

The 2D homepage calls v8.23.0 "The 2D engine behind games, ads, apps and interactive sites" and says to install it with `npm install pixi.js` [S19]. The 8.x intro says "PixiJS is an advanced, open-source 2D and 3D engine" and that "at its core, PixiJS simplifies the complexities of rendering" with "a robust scene graph." The same intro lists WebGL and WebGPU renderers, an asset loader, mouse and multi-touch, and primitive and SVG drawing [S53]. `Application` "sets up a renderer, creates a scene graph, and runs a frame loop" and "supports WebGL, WebGPU, and Canvas2D." [S20]

The scene-graph guide: "The scene graph is the tree of objects that PixiJS draws every frame," rooted at `app.stage` [S54].

### What would shorten these games

`Graphics` "renders shapes such as rectangles, circles, stars, and custom polygons." Basic primitives include rectangle, circle, ellipse, and arc. The example chains `.rect(...).fill(...)` and `.circle(...)` [S22]. Math utilities include `Point`, `ObservablePoint`, `Rectangle`, and `Circle`, used "when positioning objects, defining hit areas for interaction," or through `Container` `position`, `scale`, and `rotation` [S24]. Events are "a DOM-like federated event model for mouse, touch, and pointer input," with `pointerdown` and an `event.global` position [S23].

That replaces canvas draw calls and hit-testing setup for Circle Drawer shapes and for coloring rectangles. It does not replace Snake's self-hit rules or Flappy Potato's gravity. The 8.x guide sitemap has no physics or collision page. The ecosystem page says the core library has "asset loading, animation and input built in," and that other libraries "add sound, UI, layout and more." [S25][S55]

These games do not need the features the 2D page lists around that drawing API: `Sprite`, `AnimatedSprite`, `TilingSprite`, `NineSliceSprite`, meshes and shaders, filters, particle containers, text, masks, and the asset loader [S19].

### UI and the canvas parent

The 8.x quick path creates the canvas and the caller inserts it: `document.body.appendChild(app.canvas)`. `ApplicationOptions` includes `canvas` ("a custom canvas instance") and `resizeTo` ("element to auto-resize the renderer to match"), with an example of `resizeTo: document.querySelector('#game')` [S20].

PixiJS UI is a separate ecosystem library. The ecosystem page lists its components as buttons, sliders, progress bars, lists, scrollbox, radio groups, checkboxes, and switches [S25]. Those are not in the `pixi.js` 8.x component guide list used above [S55].

### Loop

`autoStart` defaults to `true`: "Start rendering after initialization." The ticker "uses `requestAnimationFrame` to schedule work." `app.stop()` stops automatic rendering and `app.start()` resumes it. `ticker.stop()` is documented as "Pause and cancel the animation frame." `app.ticker.stop()` / `app.ticker.start()` pause and resume rendering. With `autoStart: false`, the guide shows a caller-owned `requestAnimationFrame` loop that calls `app.ticker.update()` and `app.render()` [S20][S21][S56]. `app.destroy()` cleans up. `app.destroy({ removeView: true }, { children, texture, textureSource })` "removes the canvas element from the DOM" when `removeView` is true [S20].

### Prerender

`lib/utils/browser/isMobile.mjs` in 8.23.0 runs `isMobileCall(globalThis.navigator)` at module evaluation [S26]. `lib/rendering/renderers/gl/texture/uploaders/glUploadVideoResource.mjs` sets `const defaultForceAllocation = isSafari()` at evaluation, and `isSafari` reads `navigator` through `BrowserAdapter.getNavigator` [S27]. `BrowserAdapter.createCanvas` calls `document.createElement("canvas")` inside the function, and `getBaseUrl` reads `document.baseURI` and `window.location.href` inside the function [S57]. Importing `pixi.js@8.23.0` in Node on 2026-12-18 completed. A navigator getter fired from `isMobile.mjs` and from `isSafari`. A window and document trap on that import recorded no `window` or `document` reads [S16][S26][S27].

### Angular

The 8.x ecosystem page documents a React binding ("PixiJS React requires React 19 or higher") and does not mention Angular. The v8.23.0 README does not mention Angular [S25][S58]. The project does not document Angular on those pages.

## Excalibur 1.0.1

### Version and license

npm `latest` is `1.0.1`, published 2026-11-13. The package `license` field is `BSD-2-Clause`. The `import` export is `./build/esm/excalibur.js`. The published bundle banner says `excalibur - 1.0.1 - 2026-11-13` and `Licensed BSD-2-Clause` [S28]. GitHub release `v1.0.1` is not a prerelease [S29]. `LICENSE.md` at that tag is the BSD 2-Clause license, copyright 2013 Erik Onarheim [S30]. The homepage says "Excalibur public projects are BSD 2 Clause, and will never, ever change." [S31]

### What it is

The docs welcome page: "Excalibur is a free and open source 2D game engine written in TypeScript." It calls itself "batteries included." [S59] The engine keeps a scene graph: one active `Scene`, actors as a tree. It splits update and draw [S60].

### What would shorten these games

"Excalibur comes built in with two physics simulations." Arcade is "good for basic collision detection for non-rotated rectangular areas" and "is on by default." Realistic physics is for rigid bodies and is off by default. "The SolverStrategy.Arcade does not support body.friction." [S33]

Colliders: a `CircleCollider`, and actors "have a built in circle collider if radius is set." A box uses `PolygonCollider` through `Colliders.Box`, and actors "have a built in box collider if width/height are set." [S34]

Gravity: `ex.Physics.gravity = ex.vec(0, 800)` is "800 pixels down per second per second." An active body with `useGravity = true` receives that acceleration [S35].

`Vector` is the 2D type "for positioning, velocities, and physics on a plane," created with `vec(x, y)` [S36]. Pointers: `engine.input.pointers.primary` normalizes mouse and touch [S38]. Graphics "include circles, polygons, and sprites." For raw canvas drawing, the `Canvas` graphic "acts like a shim" to `CanvasRenderingContext2D` and "is re-rendered every time the graphic is drawn." [S37][S61]

These games do not need tile maps, the animation guide, or realistic physics. Those are separate sections of the same docs [S33][S62].

### UI and the canvas parent

`EngineOptions.canvasElementId` is "the target canvas DOM element to render the game in." `canvasElement` is "the target canvas DOM element directly." If you pass neither, "Excalibur can automatically generate a `<canvas>` element." [S32][S60]

`suppressPlayButton` : "Suppress play button." The same option says it is "not recommended" to switch this off, because some browsers require a user gesture for web audio. `start()` "only resolves AFTER the user has clicked the play button." [S32]

The UI docs say to prefer HTML: "Please consider html based first, but if the UI makes more sense in-canvas look to screen elements." `ScreenElement` is an in-canvas actor that "automatically capture[s] pointer events," skips collisions, and draws above normal actors. The HTML page's example is an overlay, with a `#game` element positioned in CSS [S63][S64].

### Loop

`start()` "starts the internal game loop for Excalibur after loading any provided assets." `stop()` "stops Excalibur's main loop, useful for pausing the game." `isRunning` reports whether the engine is running or paused. `dispose()` "attempts to completely clean up excalibur resources, including removing the canvas from the dom." Starting again means constructing a new `Engine` [S32].

### Prerender

`src/engine/engine.ts` at tag v1.0.1 imports `polyfill` and calls `polyfill()` at module scope (line 8) [S39]. `polyfill()` reads `window.requestIdleCallback` only inside `if (typeof window !== 'undefined' && !(window as any).requestIdleCallback)` [S39]. Importing `excalibur@1.0.1`'s `build/esm/excalibur.js` in Node on 2026-12-18, with `window` absent, completed. With a `window` object installed, that import read `window.requestIdleCallback` and `window.cancelIdleCallback` [S28][S39].

### Angular

The v1.0.1 README does not mention Angular. The installation doc page fetched the same day does not mention Angular [S65][S66]. The project does not document Angular on those pages.

## KAPLAY 3001.0.19

### Version and license

npm `latest` is `3001.0.19`, published 2025-06-15. npm `next` is `4000.0.0-alpha.28`. The package `license` field is `MIT`. The `import` export is `./dist/kaplay.mjs`. The description says KAPLAY was "formerly known as Kaboom.js." [S40] The install guide's module URL is `https://unpkg.com/kaplay@3001.0.19/dist/kaplay.mjs`, and the docs chrome for the guides below shows `3001.0.19` [S43]. GitHub's latest release tag on 2026-12-18 is `4000.0.0-alpha.28`, published 2026-12-08. This note uses the `latest` line, 3001.0.19, not that alpha [S48].

`LICENSE.md` at tag `3001.0.19` grants the MIT permissions and then adds three restrictions: the software may not be used to train or improve machine-learning algorithms, may not be included in such a dataset, and violation "will be subject to legal action." [S42] The npm field saying `MIT` and that file are both what the project publishes [S40][S42].

### What it is

The homepage: "KAPLAY is a JavaScript and TypeScript game library that makes it easy to create games for the web." Games start with `kaplay(opt?)`. Objects are `add([...components])`. `onUpdate` "runs every frame (normally 60 times per second)." [S41][S43]

### What would shorten these games

`rect(w, h)` "attach[es] and render[s] a rectangle." `circle(radius)` does the same for a circle. `drawRect` and `drawCircle` draw without a game object. `drawEllipse` is also on the context. A search of `dist/doc.d.ts` in 3001.0.19 found no `arc(` and no `drawArc` [S46].

`area()` is the collision shape. The physics guide: with `area()` and no `body()`, the object "is not solid, but still reports overlapping" when `isSensor` is set, through `onCollide`, `onCollideUpdate`, and `onCollideEnd`. "By default, an area component creates a shape similar to the shape which is drawn." `AreaCompOpt.shape` says "currently only Rect and Polygon is supported." [S44][S46]

`body()` adds velocity. `setGravity(g)` sets gravity. The guide's example is `setGravity(100)` and `applyImpulse(vec2(...))`. `BodyComp` has `vel`, `jumpForce`, and `gravityScale`. A static body uses `body({ isStatic: true })` [S44][S46]. `onMouseMove(action)` receives `pos` and `delta`. `onClick` on an area component "runs when clicked." [S46]

`vec2` is the 2D value the physics and draw examples use [S44][S46].

These games do not need the guides that sit beside those APIs: sprites, animation, particles, pathfinding, shaders, and `makeCanvas` framebuffers [S67].

### UI and the canvas parent

`KAPLAYOpt.canvas` is "the canvas DOM element to use. If empty will create one." `root` is "the container DOM element to insert the canvas if created. Defaults to `document.body`." [S46] The starting guide passes `canvas: document.getElementById("canvas")` into `kaplay({...})` [S43].

`loadingScreen` defaults to `true`: "render a default loading screen when assets are not fully ready." `debug` defaults to `true`: "register debug buttons." `debug.log` "log[s] some text to on screen debug log." `debug.paused` "pause[s] the whole game." [S46]

The page titled "Buttons API" says it is "a.k.a Input bindings" so one event can serve mouse, keyboard, and gamepad (`getButton`, `setButton`, `pressButton`). That is not a widget kit [S68].

### Loop

`kaplay()` is the start call. After it, with the default `global: true`, `onUpdate`, `onKeyPress`, and `vec2` are global. `kaplay({ global: false })` returns a context and does not import those names onto the global object [S46]. `onUpdate` is the frame callback [S43][S46]. `debug.paused` pauses the whole game. `obj.paused = true` stops that object's `onUpdate` and its event listeners; "it will only continue to be drawn." [S45][S46] `quit` is typed as "End everything." `onCleanup` "runs when quit() is called." [S46]

### Prerender

`KAPLAYOpt` reads `document` only as the documented default for `root` when `kaplay()` runs, not in the type's own text as an import side effect [S46]. Importing `kaplay@3001.0.19/dist/kaplay.mjs` in Node on 2026-12-18 completed. A trap for `window`, `document`, and `navigator` recorded no reads during that evaluation [S40][S47].

### Angular

The homepage HTML and the README at tag `3001.0.19` do not mention Angular [S41][S69]. The project does not document Angular on those pages.

## Comparison for these three minigames

| | Hand-rolled canvas 2D | Phaser 4.3.0 | PixiJS 8.23.0 | Excalibur 1.0.1 | KAPLAY 3001.0.19 |
| --- | --- | --- | --- | --- | --- |
| Snake hits | Your rectangle tests | Arcade `overlap` / `collide` on rectangle bodies [S6][S7] | Still yours. No collision API in the 8.x guides [S55] | Default arcade solver, box collider [S33][S34] | `area()` overlap. Custom area shapes documented as rect and polygon [S44][S46] |
| Flappy Potato motion | Your gravity and impulse | Arcade velocity, acceleration, gravity [S6] | Still yours | `Physics.gravity` and active bodies [S35] | `body()`, `setGravity`, `applyImpulse` [S44][S46] |
| Circle Drawer | `arc` plus pointer listeners | `Graphics.arc` / `fillCircle`, Pointer [S8][S14] | `Graphics` arc and circle, pointer events, `Point` [S22][S23][S24] | Circle graphics, or a `Canvas` graphic's 2D context; primary pointer [S37][S38][S61] | `circle()` and `drawCircle`. No `drawArc` in the 3001.0.19 types [S46] |
| Accuracy score | Yours | Yours | Yours | Yours | Yours |
| Who owns the loop | Your `requestAnimationFrame` | `new Game`. `pause()` skips the game step; the frame callback keeps stepping [S10] | `Application` ticker, `autoStart: true` unless you set false [S20] | `start()` / `stop()`. `start()` waits for the play button unless suppressed [S32] | `kaplay()`. `debug.paused`, `obj.paused`, `quit()` [S45][S46] |
| Canvas inside the screen well | You create it | `parent` element or id. Omitted parent appends to `document.body`. `expandParent` defaults to setting parent or body height to 100% [S9] | You append `app.canvas`, or pass `canvas`. `resizeTo` can follow an element [S20] | Pass `canvasElement` or `canvasElementId`, or it creates a canvas [S32][S60] | Pass `canvas`, or it creates one under `root`, default `document.body` [S46] |
| Chrome you would have to turn off | None | No widget kit in the game-object list. Scale manager can restyle the parent [S4][S9] | No widget kit in `pixi.js`. PixiJS UI is a separate package [S25] | Default play button before `start()` resolves [S32] | Default loading screen and default debug buttons, plus on-screen `debug.log` [S46] |
| Import and prerender | Your module | Published entry reads `window` and `document` while evaluating [S11][S12] | Published entry reads `navigator`. The 2026-12-18 evaluation did not read `window` or `document` [S26][S27] | `polyfill()` runs at evaluation and reads `window` only if `window` is defined [S39] | Published entry did not read `window` or `document` during evaluation. `kaplay()` defaults to inserting into `document.body` [S46][S47] |
| Weight that these games do not use | None | Matter, tilemaps, animations, particles, World3D [S4][S6] | Sprites, animation, filters, meshes, particles, asset loader [S19] | Realistic physics, tile maps, animation [S33][S62] | Sprites, animation, particles, pathfinding, shaders [S67] |
| Angular | — | Not documented on the What is Phaser page or the v4.3.0 README [S4][S52] | Not documented on the 8.x ecosystem page or the v8.23.0 README. React is [S25][S58] | Not documented on the v1.0.1 README or the installation page [S65][S66] | Not documented on the homepage or the 3001.0.19 README [S41][S69] |

Against a hand-rolled canvas picture, Phaser, Excalibur, and KAPLAY buy collision helpers and a gravity integration, and they take the frame loop, a dependency, and (for Phaser) an entry that touches `window` and `document` at import. PixiJS buys a scene graph, GPU drawing of the same rectangles and arcs, and pointer events, and it still leaves collision, gravity, and the score as game code. Excalibur's play button and KAPLAY's loading screen and debug buttons are on by default; the cabinet chrome stays in charge only if those are suppressed or avoided and the canvas is parented into the existing screen element [S9][S20][S32][S46].

## Could not confirm from a primary source

- A bundle byte size published by Phaser, PixiJS, Excalibur, or KAPLAY on the pages read here.
- A Phaser scene-level pause method. The pause and destroy APIs confirmed here are on `Phaser.Game` [S10].
- A KAPLAY arc draw. `dist/doc.d.ts` at 3001.0.19 has `drawCircle` and `drawEllipse` and no `drawArc` [S46].
- Whether a default `area()` on a `circle()` is a circle. The physics guide says the default area matches the drawn shape. `AreaCompOpt` says a custom `shape` supports only Rect and Polygon [S44][S46].
- An official Angular guide for any of the four, beyond the README, install, and ecosystem pages cited above.
- Behavior of the KAPLAY 4000 alpha. This note stays on npm `latest`, 3001.0.19 [S40][S48].

## Sources

- **[S1]** npm registry `phaser` dist-tags, 4.3.0 `license`, `exports`, publish time: https://registry.npmjs.org/phaser
- **[S2]** GitHub release v4.3.0 (2026-12-10): https://github.com/phaserjs/phaser/releases/tag/v4.3.0
- **[S3]** `LICENSE.md` at tag v4.3.0 (MIT): https://github.com/phaserjs/phaser/blob/v4.3.0/LICENSE.md
- **[S4]** What is Phaser? (2D framework, World3D is not a full 3D engine, React and Vue named): https://phaser.io/oss/docs/phaser/getting-started/what-is-phaser
- **[S5]** Installing (npm, CDN `phaser@4.3.0`): https://phaser.io/oss/docs/phaser/getting-started/installation
- **[S6]** Arcade Physics guide (rectangle or circle body, gravity, Matter is the other system): https://phaser.io/oss/docs/phaser/concepts/physics/arcade
- **[S7]** `Phaser.Physics.Arcade.ArcadePhysics` `overlap` and `collide`, v4.3.0 API: https://phaser.io/oss/docs/api-documentation/class/physics-arcade-arcadephysics
- **[S8]** `Phaser.GameObjects.Graphics` (`fillRect`, `arc`, `fillCircle`), v4.3.0 API: https://phaser.io/oss/docs/api-documentation/class/gameobjects-graphics
- **[S9]** `Phaser.Types.Core` game config (`parent`, `expandParent`, `canvas`, `canvasStyle`), v4.3.0 API: https://phaser.io/oss/docs/api-documentation/typedef/types-core
- **[S10]** `Phaser.Game` (boot, loop, `isPaused`, `pause`, `destroy`), v4.3.0 API: https://phaser.io/oss/docs/api-documentation/class/game
- **[S11]** `src/device/OS.js` at v4.3.0 (`module.exports = init()`, `navigator.userAgent`, `window.cordova`, `window['devicePixelRatio']`): https://github.com/phaserjs/phaser/blob/v4.3.0/src/device/OS.js
- **[S12]** `src/device/Fullscreen.js` at v4.3.0 (`module.exports = init()`, `document.documentElement`): https://github.com/phaserjs/phaser/blob/v4.3.0/src/device/Fullscreen.js
- **[S13]** `Phaser.Math.Vector2` v4.3.0 API description: https://phaser.io/oss/docs/api-documentation/class/math-vector2
- **[S14]** `Phaser.Input.Pointer` v4.3.0 API description: https://phaser.io/oss/docs/api-documentation/class/input-pointer
- **[S15]** Concepts index listing Animations, Tilemaps, Matter, particles, Text, Dom Element (same nav as the arcade guide): https://phaser.io/oss/docs/phaser/concepts/physics/arcade
- **[S16]** npm registry `pixi.js` dist-tags, 8.23.0 `license`, `exports`, publish time: https://registry.npmjs.org/pixi.js
- **[S17]** GitHub release v8.23.0 (2026-11-11): https://github.com/pixijs/pixijs/releases/tag/v8.23.0
- **[S18]** `LICENSE` at tag v8.23.0 (MIT): https://github.com/pixijs/pixijs/blob/v8.23.0/LICENSE
- **[S19]** PixiJS 2D page (v8.23.0 "The 2D engine", `npm install pixi.js`, sprites, filters, graphics, particles): https://pixijs.com/2d
- **[S20]** Application guide (`init`, `canvas`, `resizeTo`, `autoStart`, `start`/`stop`, `destroy`, `removeView`): https://pixijs.com/8.x/guides/components/application
- **[S21]** Ticker guide (`start`, `stop` cancels the animation frame, `destroy`): https://pixijs.com/8.x/guides/components/ticker
- **[S22]** Graphics guide (rect, circle, ellipse, arc): https://pixijs.com/8.x/guides/components/scene-objects/graphics
- **[S23]** Events guide (federated pointer events, `pointerdown`, `event.global`): https://pixijs.com/8.x/guides/components/events
- **[S24]** Math guide (`Point`, `Rectangle`, `Circle`): https://pixijs.com/8.x/guides/components/math
- **[S25]** Ecosystem guide (core has asset loading, animation, and input; PixiJS UI components; React): https://pixijs.com/8.x/guides/getting-started/ecosystem
- **[S26]** Published `lib/utils/browser/isMobile.mjs` at 8.23.0 (reads `globalThis.navigator` at evaluation): https://cdn.jsdelivr.net/npm/pixi.js@8.23.0/lib/utils/browser/isMobile.mjs
- **[S27]** Published `glUploadVideoResource.mjs` calls `isSafari()` at evaluation; `isSafari.mjs` reads `navigator` via `BrowserAdapter.getNavigator`: https://cdn.jsdelivr.net/npm/pixi.js@8.23.0/lib/rendering/renderers/gl/texture/uploaders/glUploadVideoResource.mjs and https://cdn.jsdelivr.net/npm/pixi.js@8.23.0/lib/utils/browser/isSafari.mjs
- **[S28]** npm registry `excalibur` dist-tags, 1.0.1 `license`, `exports`, publish time: https://registry.npmjs.org/excalibur
- **[S29]** GitHub release v1.0.1 (2026-11-13): https://github.com/excaliburjs/Excalibur/releases/tag/v1.0.1
- **[S30]** `LICENSE.md` at tag v1.0.1 (BSD-2-Clause): https://github.com/excaliburjs/Excalibur/blob/v1.0.1/LICENSE.md
- **[S31]** Excalibur homepage (TypeScript 2D game engine, BSD 2 Clause): https://excaliburjs.com/
- **[S32]** Published `Engine` and `EngineOptions` types in `excalibur@1.0.1` (`canvasElement`, `canvasElementId`, `suppressPlayButton`, `start`, `stop`, `dispose`): https://cdn.jsdelivr.net/npm/excalibur@1.0.1/build/esm/src/engine/engine.d.ts
- **[S33]** Physics guide (Arcade default, Realistic off by default): https://excaliburjs.com/docs/physics/
- **[S34]** Colliders guide (`CircleCollider`, `Colliders.Box`): https://excaliburjs.com/docs/colliders/
- **[S35]** Bodies guide (`Physics.gravity`, `useGravity`): https://excaliburjs.com/docs/bodies/
- **[S36]** Vectors guide (`vec`, `Vector`): https://excaliburjs.com/docs/vector/
- **[S37]** Graphics guide (circles, polygons, sprites): https://excaliburjs.com/docs/graphics/
- **[S38]** Pointers guide (`engine.input.pointers.primary`): https://excaliburjs.com/docs/pointers/
- **[S39]** `src/engine/engine.ts` calls `polyfill()` at module scope; `src/engine/polyfill.ts` guards on `typeof window !== "undefined"`, tag v1.0.1: https://github.com/excaliburjs/Excalibur/blob/v1.0.1/src/engine/engine.ts and https://github.com/excaliburjs/Excalibur/blob/v1.0.1/src/engine/polyfill.ts
- **[S40]** npm registry `kaplay` dist-tags, 3001.0.19 `license`, `exports`, description, publish time: https://registry.npmjs.org/kaplay
- **[S41]** KAPLAY homepage (TypeScript game library): https://kaplayjs.com/
- **[S42]** `LICENSE.md` at tag 3001.0.19 (MIT grant plus machine-learning restrictions): https://github.com/kaplayjs/kaplay/blob/3001.0.19/LICENSE.md
- **[S43]** Guides: installation (unpkg `kaplay@3001.0.19`) and basic concepts (`kaplay()`, `canvas`, `onUpdate`): https://kaplayjs.com/docs/guides/install and https://kaplayjs.com/docs/guides/starting
- **[S44]** Physics guide (`area`, `body`, `setGravity`, `applyImpulse`, default area matches the drawn shape): https://kaplayjs.com/docs/guides/physics
- **[S45]** Pausing guide (`obj.paused`, paused objects still draw): https://kaplayjs.com/docs/guides/pausing
- **[S46]** Published `dist/doc.d.ts` for 3001.0.19 (`canvas`, `root`, `loadingScreen`, `debug`, `rect`, `circle`, `drawCircle`, `drawEllipse`, `area`, `body`, `setGravity`, `onMouseMove`, `quit`, `debug.paused`, `kaplay`): https://cdn.jsdelivr.net/npm/kaplay@3001.0.19/dist/doc.d.ts
- **[S47]** Published entry whose evaluation was checked: https://cdn.jsdelivr.net/npm/kaplay@3001.0.19/dist/kaplay.mjs
- **[S48]** GitHub release 4000.0.0-alpha.28 (2026-12-08): https://github.com/kaplayjs/kaplay/releases/tag/4000.0.0-alpha.28
- **[S49]** npm registry `kaboom` dist-tag `latest` `3000.1.17`, publish time 2023-11-13: https://registry.npmjs.org/kaboom
- **[S50]** npm registry `konva` dist-tag `latest` `10.14.0`, publish time 2026-12-09, description, `license` MIT: https://registry.npmjs.org/konva
- **[S51]** Konva homepage and getting started (2D canvas scene graph; HTML5 Canvas 2D framework): https://konvajs.org/ and https://konvajs.org/docs/
- **[S52]** Phaser v4.3.0 README (no Angular mention): https://github.com/phaserjs/phaser/blob/v4.3.0/README.md
- **[S53]** PixiJS 8.x introduction (2D and 3D engine, scene graph, WebGL and WebGPU): https://pixijs.com/8.x/guides/getting-started/intro
- **[S54]** PixiJS scene graph guide: https://pixijs.com/8.x/guides/concepts/scene-graph
- **[S55]** PixiJS 8.x guide URL list (no physics or collision guide): https://pixijs.com/sitemap.xml
- **[S56]** PixiJS render loop (`requestAnimationFrame`, `ticker.stop` / `ticker.start`): https://pixijs.com/8.x/guides/concepts/render-loop
- **[S57]** Published `BrowserAdapter.mjs` (`document.createElement` inside `createCanvas`, not at module scope): https://cdn.jsdelivr.net/npm/pixi.js@8.23.0/lib/environment-browser/BrowserAdapter.mjs
- **[S58]** PixiJS v8.23.0 README: https://github.com/pixijs/pixijs/blob/v8.23.0/README.md
- **[S59]** Excalibur docs welcome (2D game engine, batteries included): https://excaliburjs.com/docs/
- **[S60]** Engine fundamentals (`canvasElementId`, generated canvas, update and draw loop): https://excaliburjs.com/docs/engine
- **[S61]** Canvas graphic (`CanvasRenderingContext2D` shim): https://excaliburjs.com/docs/canvas/
- **[S62]** Docs categories for animation and tile maps: https://excaliburjs.com/docs/animation and https://excaliburjs.com/docs/tilemap
- **[S63]** HTML UI guide (prefer HTML over in-canvas UI): https://excaliburjs.com/docs/html/
- **[S64]** Screen elements: https://excaliburjs.com/docs/screen-elements/
- **[S65]** Excalibur v1.0.1 README: https://github.com/excaliburjs/Excalibur/blob/v1.0.1/README.md
- **[S66]** Excalibur installation doc: https://excaliburjs.com/docs/installation
- **[S67]** KAPLAY guide index (animation, canvas framebuffers, particles, pathfinding, shaders beside physics): https://kaplayjs.com/docs/guides/
- **[S68]** Buttons API (input bindings, not a widget kit): https://kaplayjs.com/docs/guides/input/
- **[S69]** KAPLAY README at tag 3001.0.19: https://github.com/kaplayjs/kaplay/blob/3001.0.19/README.md
