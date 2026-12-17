# Research: Angular 22 baseline (zoneless, SSG, lint, format, test, GitHub Pages)

Resolves ticket [#2 Angular 22 baseline](https://github.com/dshijakovskiTDL/game-dev-lab/issues/2). Researched 2026-12-17 against primary sources only (angular.dev, angular/angular and angular/angular-cli changelogs, angular-eslint repo, prettier.io, docs.github.com, github.com/actions/*), plus a real `ng new` scaffold that I built and ran to observe the defaults first-hand.

Citations look like `[S3]` (a source from the [Sources](#sources) list) or `[O2]` (an observation from a scaffold experiment listed in [Method](#method-observed-scaffold-experiments)).

## TL;DR: recommended setup for GameDevLab

1. **Toolchain**: Node **24 LTS (≥ 24.15.0)**. Angular CLI 22.3.x refuses to run on Node 22.17 [O10]; engines are `^22.22.3 || ^24.15.0 || >=26.0.0` [O1]. TypeScript **6.0.x** is required (`>=6.0 <6.1`) [S6][O1].
2. **Scaffold** into the existing repo: `npx @angular/cli@22 new game-dev-lab --directory . --ssr --ai-config=none` (add `--style=…` when *Cabinet look* decides). Existing files stay, and git init is skipped [O11].
3. **Zoneless is already the default**: no `zone.js` dependency, no `polyfills`, no provider needed [S2][S7][O1]. Don't add `provideZoneChangeDetection`.
4. **OnPush is now the default** change detection for components with no `changeDetection` set. The old `Default` strategy is now called `ChangeDetectionStrategy.Eager` [S6][O1]. Drive templates with signals.
5. **Standalone + strict are defaults** (`standalone: true`, `strict: true`) [O1]. In TS 6 `strict` is on by default, and Angular 22 turns `strictTemplates` on by default, so the generated tsconfig no longer *writes* these flags [S7][O8].
6. **Fully static SSG**: `--ssr` gives you `outputMode: "server"` + Express `server.ts`, so you must switch: set `"outputMode": "static"`, delete the `ssr`/`security` options, `src/server.ts`, `express`, `@types/express`. Keep `server: "src/main.server.ts"`, `app.config.server.ts` and `app.routes.server.ts` with `{ path: '**', renderMode: RenderMode.Prerender }` [S1][O3].
7. **Browser-only code** (canvas, `requestAnimationFrame`, `window`, keyboard listeners, clipboard) goes in `afterNextRender`/`afterEveryRender`, or behind DI tokens (`DOCUMENT`). A `window` access during prerender **fails the build** [S1][O4].
8. **Tests**: Vitest + jsdom by default via `@angular/build:unit-test`. Karma is still supported but `--test-runner` is deprecated [S3][S7][O1]. CI: `ng test` (auto single-run when `CI=true`) [S3][O9].
9. **Lint**: `ng add angular-eslint` (v22.8.0) generates flat `eslint.config.js` (ESLint 10, `defineConfig`) with `tsRecommended` + `templateRecommended` + **`templateAccessibility`** already on [S8][S9][O5].
10. **Format**: `ng new` already adds `prettier` and a `.prettierrc` whose `*.html → parser: "angular"` override is **required** for 2025-style `app.html` names [S7][S13][O1][O7]. Add `eslint-config-prettier` as a safety net (it found zero conflicts today) [S10][S12][O6]. Don't use `eslint-plugin-prettier`.
11. **Base href**: set `"baseHref": "/game-dev-lab/"` in the `production` build configuration (keep `<base href="/">` in `index.html` so `ng serve` works). The prerendered pages and `index.csr.html` all get it [S5][O3].
12. **Deploy**: a workflow `on: push: tags: ['v*']` with build job (`checkout@v7` → `setup-node@v7` → `npm ci` → `ng build` → copy `index.csr.html` to `404.html` → `upload-pages-artifact@v5`), then a deploy job (`deploy-pages@v5`, `pages: write` + `id-token: write`, `environment: github-pages`) [S14][S22][S23][S26].
13. **One-time repo setup**: enable Pages with source **GitHub Actions** (it isn't enabled yet: `GET /repos/…/pages` returns 404), and **allow tags** on the `github-pages` environment (deployment rule of type `tag`, e.g. `v*`). Otherwise tag-triggered deploys will be blocked by environment protection [S15][S18][S20][S21][S22].
14. **`.nojekyll` is unnecessary** with an Actions artifact deploy (Jekyll only runs for branch publishing), and `upload-pages-artifact` drops dot-files by default anyway [S15][S23].

---

## 1. What does `ng new` (Angular CLI 22) generate by default?

Observed with `npx @angular/cli@22 new ng22probe --defaults --skip-git --ai-config=none` and the same with `--ssr --style=css` (CLI 22.3.2, Node 24.24.0, npm 11.21.3) [O1][O2].

| Question | Answer in v22 | Evidence |
| --- | --- | --- |
| Zoneless? | **Yes, by default.** No `zone.js` in `package.json`, no `polyfills` in `angular.json`, no `provideZonelessChangeDetection()` in `app.config.ts` (it's implicit). Schematic option `zoneless` defaults to `true`. | [O1]; angular-cli 21.0.0 "Applications are zoneless by default" [S7]; "Zoneless is the default in Angular v21+" [S2] |
| Vitest or Karma? | **Vitest** (`vitest ^5`, `jsdom ^31`, builder `@angular/build:unit-test`, `tsconfig.spec.json` types `vitest/globals`). `--test-runner karma` still exists but is **deprecated**: "New projects will only be configured with Vitest in a future version." | [O1]; [S3]; angular-cli 21.0.0 "configure Vitest for new projects", 22.3.0 deprecation [S7] |
| `outputMode: 'static'`? | **No.** Without `--ssr` there's no SSR at all (plain CSR). With `--ssr` you get **`"outputMode": "server"`** plus `src/server.ts` (Express 5), `security.allowedHosts`, and `app.routes.server.ts` with `{ path: '**', renderMode: RenderMode.Prerender }`. You must change it to `static` yourself. | [O2]; [S1] "By default, Angular prerenders your entire application and generates a server file. To … create a fully static app, set `outputMode` to `static`." |
| SSR prompt | Interactive `ng new` asks "Do you want to enable Server-Side Rendering (SSR) and Static Site Generation (SSG/Prerendering)?" (default **false**). Pass `--ssr` to skip it. | `@schematics/angular/application/schema.json` (`ssr.default: false`, `x-prompt`) [O1] |
| Standalone-only? | `--standalone` defaults to `true`; generated `App` has no `standalone` flag (it's implicit) and no NgModule. | [O1] (`ng new --help`, `src/app/app.ts`) |
| Change detection | Generated components omit `changeDetection`. In v22 that means **OnPush**. The `Default` strategy is renamed `Eager`. | [S6] 22.0.0 breaking change: "Component with undefined `changeDetection` property are now `OnPush` by default. Specify `changeDetection: ChangeDetectionStrategy.Eager` to keep the previous behavior."; `@angular/core` typings "NOTE: OnPush is enabled by default." [O1]; CLI 22.0.0 "default components to OnPush" [S7] |
| Strictness | `--strict` defaults `true`. Generated `tsconfig.json` has `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `strictInjectionParameters`, `strictInputAccessModifiers` but **no `"strict": true` and no `strictTemplates`**. Both are on by default now: TS 6 strict (verified: implicit `any` and `null`-to-`number` both error) and Angular 22 strict templates (verified: unknown template property fails `ng build`). | [O1][O8]; CLI 22.0.0 "rely on strict template default in generated workspaces" [S7]; angular 22.0.0 "add strictTemplates to tsconfig during ng update" [S6] |
| File names | 2025 style guide: `app.ts`, `app.html`, `app.css`, `app.spec.ts`, `app.config.ts`, `app.routes.ts`, class `App` (not `AppComponent`). `--file-name-style-guide 2016` restores `*.component.ts`. | [O1] (`ng new --help`) |
| Prettier | `prettier ^3.8.1` devDependency + `.prettierrc` (`printWidth: 100`, `singleQuote: true`, `*.html → parser: "angular"`). | [O1]; CLI 21.2.0 "add a '.prettierrc' file to generated workspaces and add Prettier as dev dependency" [S7] |
| Other files | `.editorconfig`, `.vscode/{extensions,launch,tasks}.json` (recommends `angular.ng-template`), `public/favicon.ico` (assets come from `public/`), `packageManager: "npm@…"` in package.json. No `.eslintrc`/ESLint (lint is added separately). | [O1] |
| Hydration | With `--ssr`, `app.config.ts` gets `provideClientHydration()`. Incremental hydration is now default behaviour in v22. | [O2]; [S6] 22.0.0 platform-browser "make incremental hydration default behavior" |
| AI config | `--ai-config` (`claude-code`, `cursor`, `gemini-cli`, `open-ai-codex`, `vscode`, `none`) generates best-practice files for AI tools. Prompted interactively if omitted. | [O1] |

Installed versions from the scaffold (2026-12-17): `@angular/core 22.3.3`, `@angular/cli`/`@angular/build`/`@angular/ssr 22.3.2`, `typescript 6.0.3`, `vitest 5.1.2`, `prettier 3.10.3` [O1].

**Flags that matter for GameDevLab:** `--ssr` (yes), `--style` (decided by *Cabinet look*), `--ai-config=none` (or `cursor`, your call), `--directory .` (scaffold into the existing repo [O11]). Leave `--zoneless`, `--standalone`, `--strict`, `--test-runner` at their defaults.

**Other v22 habit changes worth knowing** (from the 22.0.0 changelog [S6]): `@Service()` decorator introduced (and used by `ng generate` [S7]); `FetchBackend` is the default `HttpClient` backend (`withFetch` deprecated); router `paramsInheritanceStrategy` defaults to `'always'`; `ComponentFactoryResolver` removed; Hammer.js integration removed; HTML templates may contain `//` and `/* */` comments inside an element's opening tag.

## 2. Prerendering every route to static HTML

### Configuration

Starting from `ng new --ssr` [O2], make these changes (validated end-to-end in [O3]):

`angular.json` → `projects.<app>.architect.build`:

```jsonc
"options": {
  "browser": "src/main.ts",
  "server": "src/main.server.ts",     // keep: prerendering runs this entry at build time
  "outputMode": "static",             // was "server"
  // delete "ssr": { "entry": "src/server.ts" } and "security": { "allowedHosts": [] }
  "tsConfig": "tsconfig.app.json",
  "assets": [{ "glob": "**/*", "input": "public" }],
  "styles": ["src/styles.css"]
},
"configurations": {
  "production": {
    "baseHref": "/game-dev-lab/",     // see Gotchas › base href
    "budgets": [ /* unchanged */ ],
    "outputHashing": "all"
  }
}
```

Then: `rm src/server.ts && npm uninstall express @types/express`, and drop the `serve:ssr:*` script. The build succeeded with Express removed [O4]. Keep `@angular/platform-server` and `@angular/ssr`, which the prerenderer needs.

`src/app/app.routes.server.ts` (as generated, which prerenders every route):

```ts
import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Prerender }];
```

`src/app/app.config.server.ts` (as generated): `provideServerRendering(withRoutes(serverRoutes))` merged into `appConfig` [S1][O2].

Rules from the docs [S1]:
- With `outputMode: "static"` Angular "generates pre-rendered HTML files for each route at build time, but it does not generate a server file or require a Node.js server".
- Parameterised routes need `getPrerenderParams` (runs at build time; `inject` only synchronously). GameDevLab's routes are expected to be static, so this shouldn't come up.
- Redirects in prerendered output are "soft redirects" via `<meta http-equiv="refresh">`.
- `prerender.format`: `"directory"` (default → `about/index.html`) or `"file"` (→ `about.html`). Only applies when no server is produced.

### Observed output

`ng build --base-href /game-dev-lab/` with routes `''`, `'about'`, `'**' → ''` [O3]:

```
Prerendered 2 static routes.
dist/<app>/browser/index.html          ← prerendered "/" (has ng-server-context="ssg", ngh hydration attrs)
dist/<app>/browser/about/index.html    ← prerendered "/about"
dist/<app>/browser/index.csr.html      ← empty client-side shell (use as SPA fallback)
dist/<app>/browser/*.js, *.css, favicon.ico
dist/<app>/prerendered-routes.json     ← {"/game-dev-lab": {}, "/game-dev-lab/about": {}}
dist/<app>/3rdpartylicenses.txt
```

No `server/` directory. **Deploy `dist/<app>/browser/`** [S4]. The `**` wildcard redirect is not prerendered. Note the output folder is named after the *project* name in `angular.json`, not the directory.

### What it requires of the code

- **No browser globals during render.** "Applications cannot make use of browser-specific global objects like `window`, `document`, `navigator`, or `location` as well as certain properties of `HTMLElement`" [S1]. Confirmed: a component with `w = window.innerWidth` makes `ng build` **exit 1** with `ReferenceError: window is not defined` / "An error occurred while prerendering route '/game-dev-lab/about'" [O4].
- **Use `afterNextRender` / `afterEveryRender`** for browser-only work. They "are only executed on the browser and skipped on the server" [S1]. Confirmed fix [O4]:
  ```ts
  protected readonly w = signal(0);
  constructor() { afterNextRender(() => this.w.set(window.innerWidth)); }
  ```
  This is the natural home for canvas setup, `requestAnimationFrame` loops, `ResizeObserver`, and global `keydown` listeners in the minigames.
- **`isPlatformBrowser` is discouraged**: "Prefer platform-specific providers over runtime checks with `isPlatformBrowser`"; and never use it in templates with `@if` (hydration mismatches) [S1]. Use separate browser/server service implementations registered in `app.config.ts` / `app.config.server.ts` if needed [S1].
- **Use `inject(DOCUMENT)`** (now exported from `@angular/core`) instead of the global `document` [S1]. angular-eslint 22.8.0 added a `no-global-document` rule [S11].
- **Zoneless + SSR stability**: async work that must finish before serialisation must be wrapped in `PendingTasks.run(...)` (or `pendingUntilEvent()` for observables). `NgZone.onStable`/`onMicrotaskEmpty` never emit when zoneless [S2].
- `REQUEST`/`RESPONSE_INIT`/`REQUEST_CONTEXT` tokens are `null` during SSG [S1]. This is irrelevant for us, but don't rely on them.

## 3. angular-eslint for Angular 22

**Setup command** [S8]: `ng add angular-eslint` (installs the major matching your Angular version; add `--tseslint-preset=strictTypeChecked` to opt into typed rules; slower). Observed [O5] with `--skip-confirmation`: installed `angular-eslint 22.8.0`, `eslint ^10.14.0`, `@eslint/js ^10`, `typescript-eslint 8.72.2`; added `"lint": "ng lint"`, a `lint` target (`@angular-eslint/builder:lint`, `lintFilePatterns: ["src/**/*.ts", "src/**/*.html"]`) and `cli.schematicCollections: ["angular-eslint"]`.

**Flat config only.** angular-eslint v22 supports only ESLint v9 and v10, flat config only. eslintrc is gone [S9].

Generated `eslint.config.js` (verbatim, [O5]):

```js
// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

module.exports = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'app', style: 'camelCase' }],
      '@angular-eslint/component-selector': ['error', { type: 'element', prefix: 'app', style: 'kebab-case' }],
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {},
  },
]);
```

**Recommended rule sets** [S9][O5]:
- TS files: `@eslint/js` `recommended`, `typescript-eslint` `recommended` + `stylistic`, `angular.configs.tsRecommended`.
- HTML (external *and* inline templates via the processor): `angular.configs.templateRecommended` + **`angular.configs.templateAccessibility`** (the accessibility set is included by default).
- Optional: `--tseslint-preset=strictTypeChecked` for stricter typed rules [S8]; `angular.createProcessor({ inlineStyles: { inlineStyleLanguage: 'css' } })` to lint inline styles with `@eslint/css` (added in 22.7.0) [S9][S11].

Notes:
- The docs example uses `tseslint.config(...)` + `processor: angular.createProcessor()`, while the v22.8.0 schematic emits ESLint's own `defineConfig` + `angular.processInlineTemplates` [S9][O5]. Both are valid; keep what the schematic generates.
- Lint result on the fresh scaffold: "All files pass linting." [O5]
- angular-eslint deliberately ships **no formatting rules** [S10].
- Template comments: in v22 you can use `// eslint-disable-next-line …` inside an element's opening tag [S8].

## 4. Prettier + angular-eslint

- **Division of labour**: angular-eslint: "We will … not be providing or supporting any code formatting related rules… We strongly recommend … prettier.io" and personally recommends **`eslint-config-prettier`** "as it keeps linting and formatting as separate responsibilities" [S10]. Prettier's own docs say the same: use `eslint-config-prettier`; plugins like `eslint-plugin-prettier` "are generally not recommended" (slower, noisy, extra indirection) [S12].
- **Is `eslint-config-prettier` even needed?** Running its CLI checker (`npx eslint-config-prettier src/app/app.ts src/app/app.html`, v10.2.0) against the stock angular-eslint config found **no conflicting rules**, apart from the "special" `no-unexpected-multiline`, which it can't auto-check [O6]. So today it's a no-op safety net. Adding it as the **last** entry guards against future stylistic rules:
  ```js
  const eslintConfigPrettier = require('eslint-config-prettier/flat');
  module.exports = defineConfig([ /* …generated blocks… */, eslintConfigPrettier ]);
  ```
  *(The `/flat` entry point is from the eslint-config-prettier README, which isn't one of the ticket's listed source domains. I've linked it because both angular-eslint [S10] and Prettier [S12] point to it. I didn't execute this exact import.)*
- **Angular template parser**: Prettier's `"angular"` parser is "same parser as `html`, but also formats angular-specific syntax via angular-estree-parser" [S13]. Prettier only **infers** it for `*.component.html` files. For 2025-style `app.html` it infers plain `html` unless configured [O7]:
  - `prettier --no-config --file-info a.component.html` → `"inferredParser": "angular"`
  - `prettier --no-config --file-info app.html` → `"inferredParser": "html"`
  - with the generated `.prettierrc` → `app.html` → `"angular"`

  So **keep the generated override** (`{ "files": "*.html", "options": { "parser": "angular" } }`).
- **Scripts to add**: `"format": "prettier --write ."`, `"format:check": "prettier --check ."`. Add a `.prettierignore` for `dist/`, `.angular/`, `coverage/` (Prettier also respects `.gitignore` by default, but that's from Prettier's CLI docs, which I didn't re-fetch for this ticket).
- **Gotcha**: the CLI's generated files are **not** Prettier-clean. `prettier --check "src/**/*.{ts,html,css}"` flagged 7 files on a fresh `--ssr` scaffold (`main.ts`, `app.config.ts`, `index.html`…) [O6]. Run `prettier --write .` once in the scaffolding PR.

## 5. Deploying to GitHub Pages from a tag push

### Facts

- Project site URL: `https://<owner>.github.io/<repositoryname>` → **`https://dshijakovskitdl.github.io/game-dev-lab/`** [S17].
- Use **Source: GitHub Actions** for non-Jekyll builds [S15]. Workflow shape: checkout → build → `actions/upload-pages-artifact` → `actions/deploy-pages` [S14][S15].
- `deploy-pages` needs `pages: write` + `id-token: write` (OIDC is used to check the ref is allowed to deploy), should target environment `github-pages`, and should run in a job that `needs` the build job [S14][S22].
- **Environment protection vs. tags**: when Pages uses Actions as source, deploy-pages says GitHub will protect the environment "by default for you" [S22], and GitHub recommends a rule "so that only the default branch can deploy" [S15]. A tag-triggered run (ref `refs/tags/v…`) therefore needs a **tag** rule on the `github-pages` environment: Settings → Environments → `github-pages` → Deployment branches and tags → *Selected branches and tags* → Add rule → Ref type **Tag** → `v*` [S18]. Via API: `POST /repos/{owner}/{repo}/environments/github-pages/deployment-branch-policies` with `{"name":"v*","type":"tag"}` (needs `custom_branch_policies: true` on the environment) [S20].
- Current repo state: Pages **not enabled** (`gh api repos/dshijakovskiTDL/game-dev-lab/pages` → 404) and **no environments** (`total_count: 0`) [O12]. One-time enable: Settings → Pages → Source: GitHub Actions [S15], or `gh api -X POST repos/dshijakovskiTDL/game-dev-lab/pages -f build_type=workflow` [S21]. A workflow that references a missing environment creates it with no protection rules [S18].
- Tag filters: `on.push.tags` takes glob patterns, e.g. `v2*`, or `v[12].[0-9]+.[0-9]+` for semver [S19].
- Starter workflow conventions: `concurrency: { group: "pages", cancel-in-progress: false }` and `workflow_dispatch` [S25].
- **Action versions (latest releases on 2026-12-17)**: `actions/checkout@v7` (v7.0.1), `actions/setup-node@v7` (v7.2.0), `actions/configure-pages@v6` (v6.0.0, node24), `actions/upload-pages-artifact@v5` (v5.0.0, upload-artifact v7 + new `include-hidden-files` input), `actions/deploy-pages@v5` (v5.0.1, node24) [S26]. ⚠️ The docs.github.com page still shows `checkout@v6`/`configure-pages@v5`/`upload-pages-artifact@v4`/`deploy-pages@v4` [S14], and the READMEs show older examples. Use the release list, not the doc snippets.
- `upload-pages-artifact`: input `path` (required), artifact must be < 10 GB (1 GB officially supported), no symlinks. **Dot-files are excluded unless `include-hidden-files: true`** (implemented as `tar --exclude=.[^/]*`) [S23].
- `configure-pages` is optional for us: it's for enabling Pages (only with a non-`GITHUB_TOKEN` token, `enablement: true`) and exposing metadata such as `base_path` (`"/game-dev-lab"`, no trailing slash) [S24]. You could build with `--base-href "${{ steps.pages.outputs.base_path }}/"` instead of hard-coding, but hard-coding in `angular.json` is simpler and reproducible locally.

### Recommended workflow (`.github/workflows/deploy.yml`)

```yaml
name: Deploy to GitHub Pages

on:
  push:
    tags: ['v*']
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc        # e.g. "24"
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npx ng test --no-watch
      - run: npx ng build                  # production config → baseHref /game-dev-lab/, outputMode static
      - name: SPA fallback for non-prerendered URLs
        run: cp dist/game-dev-lab/browser/index.csr.html dist/game-dev-lab/browser/404.html
      - uses: actions/upload-pages-artifact@v5
        with:
          path: dist/game-dev-lab/browser

  deploy:
    needs: build
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
```

The PR check (`on: pull_request` into `main`) is the same build job minus upload/deploy. `ng build` already type-checks app code and templates [O8]. Spec files are type-checked by `ng test`, or separately with `npx tsc -p tsconfig.spec.json --noEmit` (exit 0 on the scaffold [O9]). Release tag format is still open (see map: *Release versioning*); the `v*` filter assumes a `v` prefix.

*I didn't run this workflow on GitHub (Pages isn't enabled on the repo yet). The steps and permissions are assembled from [S14][S22][S23][S25] and the local build [O3].*

## Gotchas

1. **Base href on a project site.** The app lives under `/game-dev-lab/`, so `<base href>` must be `/game-dev-lab/` in production, or every script/asset 404s. Put `"baseHref": "/game-dev-lab/"` in the **production** configuration (`ng build` defaults to production [S4]; angular.json uses camelCase for CLI options [S5]). Keep `<base href="/">` in `src/index.html` for `ng serve`. Observed: base href lands in `index.html`, `about/index.html` and `index.csr.html`, and prerendered route keys include the prefix [O3]. Angular docs: "Prefer `<base href>`" over `--deploy-url` [S4]. Use relative asset URLs (`favicon.ico`, not `/favicon.ico`) so they resolve against the base.
2. **404 / SPA fallback.** For `outputMode: "static"`, "configure your server to use `index.csr.html` as the fallback instead of `index.html`" because `index.html` is the *prerendered root route* [S4]. GitHub Pages has no rewrite config, but serves a custom `404.html` from the site root [S16], so **`cp index.csr.html 404.html`** in the workflow. If every route is prerendered (likely for GameDevLab, which may have just one route), this only matters for mistyped URLs. ⚠️ Not confirmed from a primary source: that Pages returns that `404.html` with HTTP status 404 (browsers still render and boot the app; crawlers see a 404).
3. **`.nojekyll`** is only meaningful for **branch** publishing ("external CI workflows… committing the build output to the `gh-pages` branch… typically include a `.nojekyll` file") [S15]. With an Actions artifact deploy, Jekyll doesn't process the upload. Also, `upload-pages-artifact` **excludes dot-files by default**, so a `.nojekyll` wouldn't even be uploaded without `include-hidden-files: true` [S23]. Angular's output has no `_`-prefixed files anyway (Jekyll skips files starting with `_`, `.`, `#` [S27]). → **Don't add it.**
4. **Prerender restrictions on `window`/`document`.** These are build-time failures, not runtime warnings [O4]. Any minigame code touching canvas, `requestAnimationFrame`, `matchMedia('(prefers-reduced-motion)')`, `navigator.clipboard` (the "Give Daniel an A" button) or global key listeners must run in `afterNextRender`, event handlers, or browser-only providers [S1]. Event handlers are fine: they only run in the browser.
5. **Hydration mismatches.** Don't render different markup on server vs. browser (e.g. `@if (isBrowser)`) [S1]. With SSG the HTML is built once at build time: viewport-dependent layout (desktop cabinet vs. small-viewport full-screen screen, per the map) should come from **CSS media/container queries**, not JS branching during render.
6. **`--ssr` ≠ static.** `ng new --ssr` defaults to `outputMode: "server"` + Express [O2]. Forgetting to switch gives you a `dist/<app>/server/` you can't use on Pages [S4].
7. **Trailing slashes.** With the default `prerender.format: "directory"`, `/game-dev-lab/about` is a folder with `index.html` [S1][O3]. ⚠️ Not confirmed from a primary source: that GitHub Pages redirects `/about` → `/about/`. If that matters, `prerender.format: "file"` emits `about.html` [S1]. Probably moot for a single-route game.
8. **Tag deploys and environment protection.** See §5. The first tag push will fail with an environment-protection error unless the `github-pages` environment allows tags [S18][S22]. ⚠️ I didn't confirm the exact default rule GitHub creates when Pages is switched to Actions: deploy-pages only says it protects the environment "by default", and docs recommend default-branch-only [S15][S22].
9. **Node version in CI/local.** Node 22.17 (the default nvm version on this machine) is rejected by CLI 22 [O10]. Pin `24` via `.nvmrc` + `engines`, and use `node-version-file` in setup-node [S26].
10. **CI and tests.** `ng test` detects `CI=true` (set on GitHub runners) and runs once, non-interactively [S3][O9]. Vitest test isolation is disabled by default (CLI 21.0.0) [S7], so avoid leaking global state between spec files.
11. **OnPush everywhere.** Plain mutable fields don't re-render after async work (timers, rAF) unless you use signals or `markForCheck()` [S2][S6]. Game loops should write to signals, or draw to canvas outside the template entirely. `TestBed` is zoneless by default too; prefer `await fixture.whenStable()` over `detectChanges()` [S2].

## Could not confirm from a primary source

- GitHub Pages returning `404.html` with HTTP 404 status, and its trailing-slash redirect behaviour for `dir/index.html` (Gotchas 2 & 7).
- The exact deployment-branch rule GitHub auto-creates on `github-pages` when the Pages source is set to "GitHub Actions" (Gotcha 8). The fix (add a `tag` rule) is documented either way [S18][S20].
- `eslint-config-prettier/flat` import path: from that package's README (github.com/prettier/eslint-config-prettier), which is outside the ticket's source list. Its CLI checker was run [O6], but I didn't run the import itself.
- The deploy workflow itself wasn't executed on GitHub (Pages isn't enabled yet).
- No Angular blog post was used. The "Announcing Angular v22" blog is linked from the changelog [S6] but wasn't read.

## Method: observed scaffold experiments

All runs on macOS (darwin arm64), Node **24.24.0** (via nvm, PATH-only), npm 11.21.3, `@angular/cli@22` → **22.3.2**, on 2026-12-17.

- **[O1]** `npx @angular/cli@22 new ng22probe --defaults --skip-git --ai-config=none`, then read `package.json`, `angular.json`, `tsconfig*.json`, `.prettierrc`, `src/**`, `node_modules/@schematics/angular/{ng-new,application}/schema.json`, `node_modules/@angular/*/package.json` (engines), and the `ChangeDetectionStrategy` typings in `@angular/core`. `npx @angular/cli@22 new --help` for flags and defaults.
- **[O2]** `npx @angular/cli@22 new ng22ssr --defaults --ssr --style=css --skip-git --ai-config=none`, diffed against O1.
- **[O3]** Copied O2, set `outputMode: "static"`, removed `ssr`/`security` options and `src/server.ts`, added lazy routes `''`/`about`/`** → ''`, ran `npx ng build --base-href /game-dev-lab/`, then inspected `dist/`.
- **[O4]** In O3: `npm uninstall express @types/express`, added `w = window.innerWidth` to a routed component → `ng build` exit 1 (`ReferenceError: window is not defined`). Rewrote it with `afterNextRender` + `signal` → "Prerendered 2 static routes", exit 0.
- **[O5]** In O3: `npx ng add angular-eslint --skip-confirmation`, then `npx ng lint` → "All files pass linting."
- **[O6]** `npm i -D eslint-config-prettier` (10.2.0); `npx eslint-config-prettier src/app/app.ts src/app/app.html`; `npx prettier --check "src/**/*.{ts,html,css}"` → 7 files flagged.
- **[O7]** `npx prettier [--no-config] --file-info <file>` for `app.html` and `a.component.html`.
- **[O8]** A file with `function probe(x)` and `const n: number = null` → `tsc -p tsconfig.app.json --noEmit` reports TS7006 + TS2322 (strict on by default). A component template `{{ missing.foo }}` → `ng build` fails with TS2339 (strict templates on by default).
- **[O9]** `CI=true npx ng test` on O1 → 2/2 passed (Vitest, ~0.6 s). `npx tsc -p tsconfig.spec.json --noEmit` → exit 0.
- **[O10]** `npx @angular/cli@22 version` under Node 22.17.0 → "The Angular CLI requires a minimum Node.js version of v22.22.3 or v24.15.0 or v26.0.0."
- **[O11]** In a non-empty git repo with `GLOSSARY.md` and `docs/`: `npx @angular/cli@22 new game-dev-lab --directory . --defaults --ssr --skip-install --ai-config=none` → files created alongside, existing files untouched, "Directory is already under version control. Skipping initialization of git."
- **[O12]** `gh api repos/dshijakovskiTDL/game-dev-lab/environments` → `{"total_count":0}`; `gh api repos/dshijakovskiTDL/game-dev-lab/pages` → 404.

## Sources

- **[S1]** Angular: Server and hybrid rendering (incl. "Generate a fully static application", `prerender.format`, authoring server-compatible components): https://angular.dev/guide/ssr (built at v22.3.4)
- **[S2]** Angular: Zoneless: https://angular.dev/guide/zoneless
- **[S3]** Angular: Unit testing (Vitest default, CI behaviour): https://angular.dev/guide/testing
- **[S4]** Angular: Deployment (static hosting dir, `index.csr.html` fallback, base href vs deploy-url): https://angular.dev/tools/cli/deployment
- **[S5]** Angular: `ng build` reference (`base-href`, `output-mode`, `prerender`, camelCase in config): https://angular.dev/cli/build
- **[S6]** angular/angular CHANGELOG, 22.0.0 (2026-06-03) breaking changes & features: https://github.com/angular/angular/blob/main/CHANGELOG.md
- **[S7]** angular/angular-cli CHANGELOG (22.3.0 testRunner deprecation; 22.0.0 Node minimums, OnPush, strict-template default, `@Service` in generate; 21.2.0 Prettier in new workspaces; 21.0.0 zoneless default + Vitest for new projects): https://github.com/angular/angular-cli/blob/main/CHANGELOG.md
- **[S8]** angular-eslint README (quick start, `ng add angular-eslint`, `--tseslint-preset`, version alignment, in-element comments): https://github.com/angular-eslint/angular-eslint/blob/main/README.md
- **[S9]** angular-eslint: Configuring ESLint (flat config only, ESLint v9/v10, rule sets, processors, inline styles): https://github.com/angular-eslint/angular-eslint/blob/main/docs/CONFIGURING_ESLINT.md
- **[S10]** angular-eslint: Formatting rules philosophy (Prettier + eslint-config-prettier): https://github.com/angular-eslint/angular-eslint/blob/main/docs/FORMATTING_RULES.md
- **[S11]** angular-eslint CHANGELOG (22.8.0 `no-global-document`; 22.7.0 inline styles): https://github.com/angular-eslint/angular-eslint/blob/main/CHANGELOG.md
- **[S12]** Prettier: Integrating with linters: https://prettier.io/docs/integrating-with-linters
- **[S13]** Prettier: Options › Parser (`angular` parser): https://prettier.io/docs/options#parser
- **[S14]** GitHub Docs: Using custom workflows with GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- **[S15]** GitHub Docs: Configuring a publishing source (Actions source, `.nojekyll` context, environment recommendation): https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- **[S16]** GitHub Docs: Creating a custom 404 page: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site
- **[S17]** GitHub Docs: What is GitHub Pages? (project site URL): https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages
- **[S18]** GitHub Docs: Managing environments for deployment (branch/tag deployment rules): https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments
- **[S19]** GitHub Docs: Workflow syntax (`on.push.tags`, filter patterns): https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax
- **[S20]** GitHub REST: Deployment branch policies (`type: tag`): https://docs.github.com/en/rest/deployments/branch-policies
- **[S21]** GitHub REST: Pages (`build_type: workflow`): https://docs.github.com/en/rest/pages/pages
- **[S22]** actions/deploy-pages README: https://github.com/actions/deploy-pages · releases: https://github.com/actions/deploy-pages/releases
- **[S23]** actions/upload-pages-artifact README + action.yml (`include-hidden-files`, tar excludes): https://github.com/actions/upload-pages-artifact · https://github.com/actions/upload-pages-artifact/blob/main/action.yml
- **[S24]** actions/configure-pages action.yml (`enablement`, `base_path`): https://github.com/actions/configure-pages/blob/main/action.yml
- **[S25]** actions/starter-workflows `pages/static.yml`: https://github.com/actions/starter-workflows/blob/main/pages/static.yml
- **[S26]** Latest releases (2026-12-17): https://github.com/actions/checkout/releases (v7.0.1), https://github.com/actions/setup-node/releases (v7.2.0), https://github.com/actions/configure-pages/releases (v6.0.0), https://github.com/actions/upload-pages-artifact/releases (v5.0.0), https://github.com/actions/deploy-pages/releases (v5.0.1)
- **[S27]** GitHub Docs: About GitHub Pages and Jekyll (files Jekyll skips): https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/about-github-pages-and-jekyll
