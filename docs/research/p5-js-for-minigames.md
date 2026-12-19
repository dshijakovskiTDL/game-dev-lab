# Research: p5.js for GameDevLab minigames

Researched 2026-12-18 against primary sources only: the p5.js reference on p5js.org (generated from the library's JSDoc [S16]), the v2.4.0 source and release on processing/p5.js, the npm package `p5`, and the libraries and download pages on p5js.org. Citations look like `[S3]`.

Product constraints used only as the question, not re-researched: browser-only Angular 22, zoneless, statically prerendered; browser-only code must run in `afterNextRender` / `afterEveryRender`; the cabinet and screen chrome stay HTML/CSS; "screen" stays the glass well.

## TL;DR

1. **Current stable release is p5.js 2.4.0** (published 2026-11-12), license **LGPL-2.1** [S1][S2][S3][S4]. npm `latest` is `2.4.0`. The 1.x line is still tagged `r1` at `1.11.13` and is not `latest` [S1].
2. **p5 has no themed widget kit.** Its "UI" is a DOM API that creates ordinary HTML elements (`button`, `input`, `div`, `select`, and so on) plus a drawing canvas [S6][S7][S17]. Those elements can take a class and inline CSS [S8]. That is how far p5 goes toward matching a design system. Cherry, Bubble, and Lagoon are not in p5.
3. **The canvas can be placed inside an existing element** by passing that element (or its id) to `new p5(sketch, node)` [S9][S10]. With no node, the 2D renderer appends the canvas to the first `<main>`, and creates a `<main>` on `document.body` if none exists [S11]. The canvas gets id `defaultCanvasN`, class `p5Canvas`, and inline pixel width and height [S11].
4. **p5 does not make Snake or Flappy Potato a smaller problem than a hand-rolled canvas 2D picture.** It supplies immediate-mode `rect` / `ellipse` / `circle` / `image`, `p5.Vector`, and a `draw` loop with `deltaTime` [S12][S13][S14][S15][S18]. It does not supply collision, a physics engine, tilemaps, a scene graph, or an arcade UI kit [S19][S20][S21]. `p5.collide2D` and `p5play` are separate community libraries [S21].
5. **The default package entry reads `document` at import time.** `src/app.js` always calls `waitForDocumentReady().then(_globalInit)`. That function returns a Promise only when `typeof document !== 'undefined'`; otherwise it returns no value [S5][S22]. Owning `setup` / `draw` is the documented instance-mode constructor, not global mode [S9][S10]. Pausing the loop is `noLoop()` / `loop()`; the target rate is `frameRate()`, default 60 [S9][S14].

---

## 1. Version and license

| Fact | Source |
| --- | --- |
| GitHub latest release tag `v2.4.0`, published 2026-11-12. Release assets: `p5.js`, `p5.min.js`, `p5.esm.js`, `p5.zip`. | [S2] |
| npm dist-tags: `latest` = `2.4.0`, `beta` = `2.4.0-rc.6`, `r1` = `1.11.13`. Package `license` field `LGPL-2.1`. `homepage` `https://p5js.org`. | [S1] |
| `license.txt` at tag v2.4.0 is the GNU Lesser General Public License, version 2.1, February 1999. | [S3] |
| The download README in the same tag: "The p5.js library is free software; you can redistribute it and/or modify it under the terms of the GNU Lesser General Public License as published by the Free Software Foundation, version 2.1." | [S4] |
| Download page, "Current Version of p5.js (recommended)": `https://cdn.jsdelivr.net/npm/p5@2.4.0/lib/p5.min.js`. "Latest Version of p5.js" for the 2.x line: `https://cdn.jsdelivr.net/npm/p5@2/lib/p5.min.js`. | [S23] |

The 2.4.0 release notes describe SVG import/export, 3D material and transform work, and a loading animation. They do not describe a UI kit, a game engine, or a canvas-only build [S2].

## 2. What "UI" p5 ships

The reference is built from JSDoc in the source [S16]. The DOM module's own header says it exists to interact with HTML5 objects "including text, hyperlink, image, input, video, audio, and webcam", and calls itself an addon while linking the wiki "Beyond the canvas" [S6]. In v2.4.0 that module is not a separate download. `src/app.js` imports it and calls `dom(p5)` as part of the library [S5]. The published package entry `dist/app.js` does the same [S24].

Reference methods on `p5` from `src/dom/dom.js` [S6][S17]:

`select`, `selectAll`, `createElement`, `removeElements`, `createDiv`, `createP`, `createSpan`, `createImg`, `createA`, `createSlider`, `createButton`, `createCheckbox`, `createSelect`, `createRadio`, `createColorPicker`, `createInput`, `createFileInput`.

`createButton` "Creates a `<button></button>` element" and returns a `p5.Element` [S6][S17]. The implementation is `document.createElement('button')` [S6]. `createSlider` creates `<input type="range">` [S6]. `addElement` appends the node to `pInst._userNode` if set, otherwise `document.body` [S6].

There is no widget theme, skin, or arcade control set in that method list. The libraries page is a directory of "community-created libraries" and says "p5.js welcomes libraries contributed by others" [S21]. Its User Interface category includes `canvasGUI` ("Create GUI controls directly on your canvas") and `p5.5` ("Add UI to p5.js and other goodies") as other people's libraries [S21].

### p5.dom versus what is built in

- v2.4.0 ships the DOM API inside the main library (`src/dom`, registered from `src/app.js` and from `dist/app.js`) [S5][S6][S24].
- The npm registry has no package named `p5.dom` (HTTP 404 on `https://registry.npmjs.org/p5.dom`, checked 2026-12-18) [S25].
- A commit on the p5.js repo, 2019-07-30, is titled "cleanup for p5.dom merge" [S26]. The v2.4.0 DOM module header still says "how this addon works" [S6]. The v2.4.0 download page does not mention a p5.dom file [S23]. `lib/README.txt` says the complete library is `p5.js` / `p5.min.js`, and that sound is a separate library [S4].

p5 does not publish a sentence of the form "p5.dom was removed in 2.0". What it publishes is: the DOM functions are part of the 2.4.0 library and reference, and the download is one p5.js file plus an optional separate sound library [S4][S6][S17][S23].

## 3. Customization

### Page CSS

`p5.Element` wraps a DOM node in `.elt` [S8].

- `class(c)` sets `this.elt.className`. `addClass` / `removeClass` / `hasClass` / `toggleClass` change that class list [S8].
- The `removeClass` example says a class "could link up with a CSS style rule to toggle style properties" [S8].
- `style(property, value)` "Applies a style to the element by adding a CSS declaration." The value may be a string or a `p5.Color` [S8].
- `id`, `parent`, `position`, `size`, `show`, `hide` are on the same object [S8]. `position` sets inline `left` and `top` [S8].

p5 does not publish a design-system theme, CSS variables, or a cabinet skin. Restyling is: these are real DOM nodes, you set classes and CSS declarations on them [S8].

### Does p5 inject styles?

A search of `src/` at tag v2.4.0 found one `document.createElement('style')`, inside the `createRadio` reference example, as sketch code that the example itself appends to `document.head` [S6]. That is not library startup.

Library code that does set presentation:

- The 2D renderer sets inline `style.width` and `style.height` in pixels, and `classList.add('p5Canvas')` [S11].
- Offscreen graphics buffers set `canvas.style.display = 'none'` [S11].
- After `setup`, every `<canvas>` in the document gets `style.touchAction = 'none'` [S10].
- While `setup` is running, a loading overlay canvas (class `loading-indicator`) is inserted as the sketch canvas's next sibling, with inline `position: absolute`, `z-index: 9999`, and a semi-transparent white fill plus a `#ED225D` logo [S27]. `loadingAnimation()` with no callback "disables the loading animation" [S27]. The static `p5.loadingAnimation = false` also skips creating the overlay [S27]. The v2.4.0 release notes say the same: `loadingAnimation(...)` "allows turning the default animation off, or replacing it with your own sketch" [S2].
- `src/type/p5.Font.js` constructs a `CSSStyleSheet` to parse a font; `src/shape/svg/svg_import.js` reads stylesheets inside an imported SVG [S28]. Those are not a page-wide UI stylesheet.

p5 does not state that a host stylesheet can override the inline canvas width and height. It does state that you can set classes and CSS declarations on the elements it creates [S8][S11].

### Default sketch chrome

`noCanvas()` "Removes the default canvas." The reference says a 100×100 canvas "is created without needing to call `createCanvas()`" and that `noCanvas()` removes it "for sketches that don't need it" [S12]. The constructor, when `window` is defined, calls `createCanvas(100, 100, P2D)` before the user's `setup` [S10]. `remove()` "stops the draw loop and removes any HTML elements created by the sketch, including the canvas" [S10].

There is no documented switch that hides every default DOM node while keeping a canvas, other than not calling the DOM create methods and calling `createCanvas` (which replaces the default canvas) [S10][S12]. Passing a node to the constructor chooses where the canvas is attached [S9][S11].

### Color, pixel density, images

- `fill()` with one number is grayscale. With one string, "it's interpreted as a CSS color string." With three numbers, the default mode is RGB, 0 to 255 [S29].
- `pixelDensity()` "sets the pixel scaling for high pixel density displays. By default, the pixel density is set to match the display's density. Calling `pixelDensity(1)` turn this off." [S14]. The renderer sets that default to `Math.ceil(window.devicePixelRatio)` when `window` exists, otherwise `1` [S30]. The backing store is `canvas.width = w * pixelDensity`, with CSS `style.width` set to `w` pixels, then the 2D context is scaled by the density [S11].
- In 2D mode, `smooth()` is the default. `noSmooth()` "is helpful for scaling up images without blurring. The functions don't affect shapes or fonts." In 2D it sets `drawingContext.imageSmoothingEnabled = false` [S31].
- `image()` draws a `p5.Image`, `p5.Element`, texture, framebuffer, renderer, or graphics buffer onto the canvas. Optional destination width and height scale it; `CONTAIN` and `COVER` are optional fit modes [S15].

p5 does not state that `pixelDensity(1)` plus `noSmooth()` produces a flat, unsmoothed shape look. The `noSmooth` reference says 2D `noSmooth` does not affect shapes or fonts [S31]. The `pixelDensity(1)` example's description is "A fuzzy white circle" [S14].

## 4. Embedding and the draw loop

### Global mode and instance mode

The reference for the `p5` constructor lives in `src/core/structure.js` [S9]:

- "All p5.js sketches are instances of the `p5` class."
- In global mode, "a default instance of the `p5` class is created automatically" and "searches the web page's source code for declarations of system functions such as `setup()`, `draw()`, and `mousePressed()`, then attaches those functions to itself as methods."
- Instance mode: pass a function that receives the instance as `p`. "The function containing the sketch is then passed to the `p5()` constructor." Example: `new p5(sketch)`.
- Second argument `node`: a string id, or an `HTMLElement`. `new p5(mySketch, 'sketch-one')` makes the sketch a child of that element. `new p5(mySketch, myElement)` does the same for an element reference.

The constructor implementation calls `sketch(this)` when a sketch function is passed, so `p.setup` and `p.draw` are assigned by that function before the sketch starts [S10]. Global mode (`new p5()` with no sketch) copies prototype methods onto `window` [S10].

`setup` "is called once when the sketch begins running." `draw` "is called repeatedly." "By default, `draw()` tries to run 60 times per second." [S10].

### Import-time use of `window` and `document`

Default entry `src/app.js`, which is what npm `p5` and `p5/global` resolve to (`./dist/app.js`) [S1][S5][S24]:

```js
import { waitForDocumentReady, _globalInit } from './core/init';
waitForDocumentReady().then(_globalInit);
export default p5;
```

`waitForDocumentReady` [S22]:

- If `typeof document !== 'undefined'`, returns a Promise that resolves immediately when `document.readyState === 'complete'`, otherwise on `window`'s `load` event.
- If `document` is undefined, the function has no other return.

`_globalInit` returns immediately when `typeof window === 'undefined'` [S22]. When `window` exists, it reads `window._setupDone`, skips auto-start when `window.mocha` is set, dispatches a `p5Ready` event, and if `window.setup` or `window.draw` is a function and `p5.instance` is not set, it runs `new p5()` (global mode) [S22].

`src/core/main.js` (the `p5/core` export) does not call `waitForDocumentReady`. At module evaluation it registers core addons, and registers the loading addon only when `typeof window !== 'undefined'` [S10]. The environment addon, registered at that same evaluation, sets `focused`, `displayWidth`, and `displayHeight` from `document` / `window` only when both exist; otherwise it uses `true` and `0` [S14]. It also calls `globalThis.performance.now()` while installing frame-rate defaults [S14].

The constructor always calls `_updateWindowSize()`, which reads `document.documentElement.clientWidth` / `clientHeight` only when both `window` and `document` exist [S14]. Global mode then reads `window` with no `typeof` check (`window.hitCriticalError`) [S10]. Instance mode does not take that branch [S10]. If `window` exists, the constructor adds `focus` and `blur` listeners and reads `document.readyState`; otherwise it calls the start path directly [S10]. The start path creates the default canvas only when `typeof window !== 'undefined'` [S10]. Creating the canvas calls `document.createElement('canvas')` and `document.body` or the user node [S11].

`src/app.node.js` (npm export `p5/node`) registers the same drawing modules and does not call `waitForDocumentReady` or import `./events` [S32]. It is still the full library minus that init and the events module, not a canvas-only build [S32].

### Pause and frame rate

| API | What the reference and source say |
| --- | --- |
| `noLoop()` | Stops `draw` from running repeatedly. Sets `this._loop = false`. [S9] |
| `loop()` | Resumes after `noLoop()`. Sets `this._loop = true` and, if setup has finished, calls `this._draw()`. [S9] |
| `isLooping()` | Returns `this._loop`. [S9] |
| `redraw(n)` | Runs `draw` `n` times (default 1). Returns a Promise. [S9] |
| `frameRate(fps)` | "Specifies the number of frames to be displayed every second." "The default rate is 60 frames per second." With no argument, returns the current rate. The implementation stores the argument as `_targetFrameRate` when it is a number `>= 0`. [S14] |
| `deltaTime` | "A `Number` variable that tracks the number of milliseconds it took to draw the last frame." "useful for simulating physics." Updated in `_draw` as `now - this._lastRealFrameTime`. [S10][S14] |

`_draw` schedules the next frame with `window.requestAnimationFrame` when `window` exists and `_loop` is true, otherwise `setImmediate` [S10]. The host does not pass the loop function; the host assigns `draw` and calls `noLoop` / `loop` / `frameRate` [S9][S10][S14].

## 5. What p5 adds over a raw canvas 2D picture

These are in the v2.4.0 library, not in a separate package [S5][S12][S13][S15][S18][S29][S31]:

| Piece | What p5 documents |
| --- | --- |
| `rect`, `square`, `quad`, `triangle`, `line`, `point`, `arc` | 2D primitives. `rect(x, y, w, h)` is a rectangle whose `x`, `y` are the top-left by default; extra arguments round the corners. [S13] |
| `ellipse`, `circle` | Same file. [S13] |
| `image`, `loadImage`, `tint`, `imageMode` | Draw and load images onto the canvas. [S15] |
| `fill`, `stroke` | Color state for later shapes. CSS color strings are accepted. [S29] |
| `createVector` / `p5.Vector` | "Vectors have both magnitude (length) and direction. This view is helpful for programming motion." Components support `add`, `sub`, `mult`, `div`. [S18][S33] |
| `deltaTime`, `frameRate`, `frameCount` | Timing for that motion. `deltaTime` is described as useful for simulating physics. [S14] |
| `drawingContext` | The renderer stores `this.canvas.getContext('2d', attributes)` on the 2D renderer. [S11] The instance getter returns `this._renderer?.drawingContext`. [S10] |

Not in that list, and not in `src/` as an API: collision tests, a physics world, sprites, tilemaps, or a scene graph. A search of `src/` at v2.4.0 for those features found `deltaTime`'s "useful for simulating physics" sentence and unrelated uses of the word "collide" in WebGPU comments [S14][S19]. The p5.js 2 RFC says p5.js 1.0 shipped 2D and WebGL renderers, that people had requested "a renderer with scene graph capabilities", and that 2.0 lets an addon register a renderer [S20]. The v2.4.0 release ships 2D, WebGL, and a separate WebGPU addon file (`lib/p5.webgpu.js`) [S2][S34]. It does not ship a scene-graph renderer [S2][S20].

### Separate libraries (not part of p5)

The libraries page [S21]:

- **p5.collide2D** — "p5.collide2D provides tools for calculating collision detection for 2D geometry with p5.js. By Ben Moren."
- **p5play** — under Physics: "JS game engine that uses p5.js for graphics and Box2D for physics. By Quinton Ashley and Paolo Pedercini."
- **p5.sound** — the download page: "p5.sound.js is maintained as a separate library from p5.js." [S23]. `lib/README.txt` says the same [S4].

## 6. What p5 does not do

Stated by omission from the v2.4.0 reference modules above, and by the libraries page putting these capabilities in other people's libraries [S6][S12][S13][S19][S21]:

- No scene graph in the shipped 2D API. Shapes are drawn by calling `rect` / `ellipse` / `image` inside `draw` [S10][S13][S15]. The RFC records scene-graph renderers as a request and as an addon-shaped extension, not as a 2.0 feature that shipped [S20].
- No tilemap API in `src/` [S19].
- No physics engine. `deltaTime` is a millisecond measurement the sketch can multiply by a speed [S14]. Box2D is named on the libraries page as part of p5play, a separate library [S21].
- No arcade UI kit and no themed controls. DOM helpers create unstyled HTML elements [S6][S8]. GUI libraries on p5js.org are community libraries [S21].

## 7. Bundle shape

npm `p5@2.4.0` `exports` [S1]:

| Import | Resolves to | What that file is |
| --- | --- | --- |
| `p5` and `p5/global` | `./dist/app.js` | ESM build of `src/app.js`. Registers every shipped module, then calls `waitForDocumentReady().then(_globalInit)`. [S5][S24] |
| `p5/node` | `./dist/app.node.js` | `src/app.node.js`. No `waitForDocumentReady`, no events module. Still registers shape, color, DOM, image, math, webgl, typography, data, io, utilities. [S32] |
| `p5/core` | `./dist/core/main.js` | Re-exports the core constructor chunk. Core registers transform, structure, environment, rendering, `p5.Renderer`, `p5.Renderer2D`, graphics, and (in a browser) loading. It does not register `rect`, `image`, `fill`, or `createVector`. Those are `p5/shape`, `p5/image`, `p5/color`, `p5/math`. [S10][S35] |
| `p5/dom`, `p5/shape`, `p5/image`, `p5/math`, `p5/color`, `p5/events`, `p5/webgl`, and the other keys in [S1] | `./dist/<name>/index.js` | Each default-exports a function that calls `p5.registerAddon` for that module. [S35] |
| `browser` field | `./lib/p5.min.js` | Full minified IIFE, not a subpath. [S1] |

Rolldown builds from `src/app.js` [S34]:

- `lib/p5.js` — IIFE, name `p5`
- `lib/p5.esm.js` — ESM
- `lib/p5.esm.min.js` — minified ESM
- `lib/p5.min.js` — minified IIFE
- `lib/p5.webgpu.js` — separate addon, input `src/webgpu/index.js`, external `../core/main`
- `dist/` — one ESM file per `src/**/*.js` file

Release assets on the GitHub release are `p5.js`, `p5.min.js`, `p5.esm.js`, and `p5.zip` [S2]. There is no canvas-only file in that asset list.

Published file sizes on the jsDelivr URLs the download page uses, measured 2026-12-18 [S23][S36]:

| File | Bytes |
| --- | --- |
| `lib/p5.min.js` | 1,066,050 |
| `lib/p5.esm.min.js` | 1,188,184 |
| `lib/p5.js` | 3,931,048 |
| `lib/p5.esm.js` | 3,809,533 |

`src/README.md` says a custom build can include only chosen modules and that `src/core` is the only hard requirement [S16]. The English `contributor_docs/custom_p5_build.md` that `src/README.md` links to is not in the v2.4.0 tree (only archived translations of that filename are) [S16][S37]. The npm package does not publish a prebuilt canvas-only entry [S1][S2].

## Could not confirm from a primary source

- A p5 statement that host CSS will reproduce a molded-plastic cabinet, scanlines, or the three themes. p5 documents class and style hooks on DOM nodes [S8], not a visual result.
- A p5 statement that `noSmooth()` or `pixelDensity(1)` makes 2D `rect` / `ellipse` look aliased. The reference says 2D `noSmooth` does not affect shapes [S31].
- A maintained English custom-build guide at the path `src/README.md` links to, in the v2.4.0 tag [S16][S37].
- Any p5 collision, tilemap, scene-graph, or physics API that this pass missed outside `src/` and the reference method list. The libraries page is where p5 points for those capabilities, and it attributes them to other authors [S21].

## Sources

- **[S1]** npm registry `p5@2.4.0` (`license`, `exports`, `browser`, dist-tags): https://registry.npmjs.org/p5/2.4.0 and https://registry.npmjs.org/p5
- **[S2]** GitHub release v2.4.0 (2026-11-12), notes and assets: https://github.com/processing/p5.js/releases/tag/v2.4.0
- **[S3]** `license.txt` at tag v2.4.0 (LGPL-2.1): https://github.com/processing/p5.js/blob/v2.4.0/license.txt
- **[S4]** `lib/README.txt` at tag v2.4.0 (full library files, sound is separate, LGPL-2.1): https://github.com/processing/p5.js/blob/v2.4.0/lib/README.txt
- **[S5]** `src/app.js` at tag v2.4.0 (imports DOM, image, shape, math; calls `waitForDocumentReady().then(_globalInit)`): https://github.com/processing/p5.js/blob/v2.4.0/src/app.js
- **[S6]** `src/dom/dom.js` at tag v2.4.0 (DOM create methods, `addElement`, `createButton`, `createSlider`, `createRadio` style example): https://github.com/processing/p5.js/blob/v2.4.0/src/dom/dom.js
- **[S7]** Reference `createButton()`: https://p5js.org/reference/p5/createButton/
- **[S8]** `src/dom/p5.Element.js` at tag v2.4.0 (`class`, `addClass`, `removeClass`, `style`, `parent`, `position`): https://github.com/processing/p5.js/blob/v2.4.0/src/dom/p5.Element.js
- **[S9]** `src/core/structure.js` at tag v2.4.0 (`noLoop`, `loop`, `isLooping`, `redraw`, instance-mode `p5` constructor): https://github.com/processing/p5.js/blob/v2.4.0/src/core/structure.js
- **[S10]** `src/core/main.js` at tag v2.4.0 (constructor, global vs instance, `_draw`, `setup` / `draw` / `remove` / `drawingContext`, default canvas, `requestAnimationFrame`, addon registration): https://github.com/processing/p5.js/blob/v2.4.0/src/core/main.js
- **[S11]** `src/core/p5.Renderer2D.js` at tag v2.4.0 (canvas element, class `p5Canvas`, inline size, `<main>` parent, 2D context, pixel-density scale): https://github.com/processing/p5.js/blob/v2.4.0/src/core/p5.Renderer2D.js
- **[S12]** `src/core/rendering.js` at tag v2.4.0 (`createCanvas`, `noCanvas`, `resizeCanvas`): https://github.com/processing/p5.js/blob/v2.4.0/src/core/rendering.js
- **[S13]** `src/shape/2d_primitives.js` at tag v2.4.0 (`rect`, `ellipse`, `circle`, and the other 2D primitives): https://github.com/processing/p5.js/blob/v2.4.0/src/shape/2d_primitives.js
- **[S14]** `src/core/environment.js` at tag v2.4.0 (`deltaTime`, `frameRate`, `pixelDensity`, `displayDensity`, window-size guards): https://github.com/processing/p5.js/blob/v2.4.0/src/core/environment.js
- **[S15]** `src/image/loading_displaying.js` at tag v2.4.0 (`image`, `loadImage`, `tint`, `imageMode`): https://github.com/processing/p5.js/blob/v2.4.0/src/image/loading_displaying.js
- **[S16]** `src/README.md` at tag v2.4.0 (reference is generated from JSDoc; core is the only required piece of a custom build): https://github.com/processing/p5.js/blob/v2.4.0/src/README.md
- **[S17]** Same DOM methods as published on the reference, e.g. https://p5js.org/reference/p5/createButton/ — the reference page says to edit `src/dom/dom.js`
- **[S18]** `src/math/math.js` at tag v2.4.0 (`createVector`): https://github.com/processing/p5.js/blob/v2.4.0/src/math/math.js
- **[S19]** Search of `src/` at tag v2.4.0 for collision, tilemap, and scene-graph APIs. The only physics sentence in application-facing code is `deltaTime` in `src/core/environment.js`. "collide" hits are comments in `src/webgpu/p5.RendererWebGPU.js`. Tree: https://github.com/processing/p5.js/tree/v2.4.0/src
- **[S20]** `rfc_p5js_2.md` at tag v2.4.0, "Renderers" (1.0 shipped 2D and WebGL; scene-graph renderer was a request; 2.0 renderer registration): https://github.com/processing/p5.js/blob/v2.4.0/rfc_p5js_2.md
- **[S21]** p5.js libraries directory (community libraries, p5.collide2D, p5play, User Interface category): https://p5js.org/libraries/
- **[S22]** `src/core/init.js` at tag v2.4.0 (`waitForDocumentReady`, `_globalInit`): https://github.com/processing/p5.js/blob/v2.4.0/src/core/init.js
- **[S23]** p5.js download page (2.4.0 CDN URLs, p5.sound is separate): https://p5js.org/download/
- **[S24]** Published `dist/app.js` for 2.4.0 (same init call as `src/app.js`): https://cdn.jsdelivr.net/npm/p5@2.4.0/dist/app.js
- **[S25]** npm registry `p5.dom` HTTP 404, checked 2026-12-18: https://registry.npmjs.org/p5.dom
- **[S26]** Commit `da11817a` (2019-07-30), message "cleanup for p5.dom merge": https://github.com/processing/p5.js/commit/da11817a0c67bfe2fc7ddd4872cd289f314ebcb1
- **[S27]** `src/core/loading.js` at tag v2.4.0 (`loadingAnimation`, overlay canvas, inline overlay styles): https://github.com/processing/p5.js/blob/v2.4.0/src/core/loading.js
- **[S28]** Stylesheet uses that are not a UI theme: `src/type/p5.Font.js`, `src/shape/svg/svg_import.js` at tag v2.4.0. https://github.com/processing/p5.js/blob/v2.4.0/src/type/p5.Font.js https://github.com/processing/p5.js/blob/v2.4.0/src/shape/svg/svg_import.js
- **[S29]** `src/color/setting.js` at tag v2.4.0 (`fill`, CSS color strings, default RGB 0–255): https://github.com/processing/p5.js/blob/v2.4.0/src/color/setting.js
- **[S30]** `src/core/p5.Renderer.js` at tag v2.4.0 (default pixel density from `window.devicePixelRatio`): https://github.com/processing/p5.js/blob/v2.4.0/src/core/p5.Renderer.js
- **[S31]** `src/shape/attributes.js` at tag v2.4.0 (`noSmooth`, `smooth`): https://github.com/processing/p5.js/blob/v2.4.0/src/shape/attributes.js
- **[S32]** `src/app.node.js` at tag v2.4.0: https://github.com/processing/p5.js/blob/v2.4.0/src/app.node.js
- **[S33]** `src/math/p5.Vector.js` at tag v2.4.0 (`add`, `sub`, `mult`, `div` on components): https://github.com/processing/p5.js/blob/v2.4.0/src/math/p5.Vector.js
- **[S34]** `rolldown.config.js` at tag v2.4.0 (IIFE, ESM, minified, WebGPU addon, per-file `dist/`): https://github.com/processing/p5.js/blob/v2.4.0/rolldown.config.js
- **[S35]** Module index files at tag v2.4.0, e.g. `src/shape/index.js`, `src/dom/index.js`, `src/math/index.js`: https://github.com/processing/p5.js/blob/v2.4.0/src/shape/index.js
- **[S36]** Byte sizes of the published 2.4.0 builds, fetched 2026-12-18 from `https://cdn.jsdelivr.net/npm/p5@2.4.0/lib/p5.min.js`, `lib/p5.js`, `lib/p5.esm.js`, and `lib/p5.esm.min.js`
- **[S37]** v2.4.0 `contributor_docs/` has `custom_p5_build.md` only under `zh-Hans/archive/` and `ko/archive/`, not as the English file `src/README.md` links: https://github.com/processing/p5.js/tree/v2.4.0/contributor_docs
